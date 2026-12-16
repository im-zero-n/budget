import {randomBytes,createHash,createHmac} from 'node:crypto';

export class Rejected extends Error {
  constructor(status=400){super('request rejected');this.status=status}
}
const check=(ok,status)=>{if(!ok)throw new Rejected(status)};
const token=()=>randomBytes(32).toString('base64url');
const hash=t=>createHash('sha256').update(t).digest();
const username=s=>typeof s==='string'?s.trim().toLowerCase():'';
const validId=id=>/^[a-z0-9_]{3,24}$/.test(id);
const validSecret=t=>typeof t==='string'&&/^[\w-]{43}$/.test(t);
const validPassword=p=>typeof p==='string'&&p.length>=8&&p.length<=80&&p.trim().length>=8;
const first=async(db,sql,params)=>(await db.query(sql,params)).rows[0];
const cols='m.uid,m.username,m.nickname,i.auth_alias,i.epoch,i.resetting';
const lookup=`select ${cols} from ledger_private.members m join ledger_private.identities i using(uid)
 where m.username=$1 and m.active`;

export function accounts({db,provider,key,origin,aliasDomain}){
  check(Buffer.isBuffer(key)&&key.length===32);
  const link=(purpose,t)=>origin+'/#'+purpose+'='+t;
  async function throttle(category,subject,max){
    const bucket=createHmac('sha256',key).update(category+'|'+subject).digest();
    const {hits}=await first(db,`insert into ledger_private.throttles as t(bucket,expires_at)
      values($1,now()+interval '10 minutes') on conflict(bucket) do update set
      hits=case when t.expires_at<=now() then 1 else t.hits+1 end,
      expires_at=case when t.expires_at<=now() then excluded.expires_at else t.expires_at end
      returning hits`,[bucket]);
    check(hits<=max,429);
  }
  async function invite(){
    const t=token();
    await db.query("insert into ledger_private.invites(token_hash,expires_at) values($1,now()+interval '24 hours')",[hash(t)]);
    return link('invite',t);
  }
  async function action(uid,epoch){
    const t=token();
    await db.transaction(async tx=>{
      // Serialize with deactivation and resets.
      const row=await first(tx,`select i.epoch,i.resetting,
        (i.reset_started_at>now()-interval '2 minutes') as busy
        from ledger_private.members m join ledger_private.identities i using(uid)
        where m.uid=$1 and m.active for update of i`,[uid]);
      check(row&&(!row.resetting||!row.busy)&&String(row.epoch)===String(epoch));
      await tx.query(`insert into ledger_private.actions(uid,digest,expires_at)
        values($1,$2,clock_timestamp()+interval '15 minutes')
        on conflict(uid) do update set digest=excluded.digest,
        expires_at=excluded.expires_at`,[uid,hash(t)]);
    });
    return link('reset',t);
  }
  async function issueReset(id){
    const profile=await first(db,lookup,[username(id)]);
    check(profile);
    return action(profile.uid,profile.epoch);
  }
  async function signup(body){
    const id=username(body.username), name=typeof body.nickname==='string'?body.nickname.trim():'';
    check(validId(id)&&name.length>0&&name.length<=12&&validPassword(body.password)&&validSecret(body.invite));
    check(!Object.hasOwn(body,'email'));
    const digest=hash(body.invite);
    check(await first(db,`select 1 from ledger_private.invites where token_hash=$1
      and used_at is null and expires_at>now()`,[digest]));
    const alias=randomBytes(24).toString('hex')+'@'+aliasDomain;
    const uid=await provider.create(alias,body.password);
    try{
      await db.transaction(async tx=>{
        await tx.query('select public.claim_invite($1,$2,$3,$4)',[digest,uid,id,name]);
        await tx.query('insert into ledger_private.identities(uid,auth_alias) values($1,$2)',[uid,alias]);
      });
    }catch(error){
      // Never delete on ambiguous COMMIT. Only compensate a confirmed rollback.
      if(error.code==='23505'||error.code==='P0001'){
        const row=await first(db,'select uid from ledger_private.members where uid=$1',[uid]);
        if(!row)await provider.remove(uid);
        throw new Rejected();
      }
      throw error;
    }
    return {ok:true};
  }
  async function login(body){
    const id=username(body.username);
    check(validId(id)&&validPassword(body.password),401);
    await throttle('login',id,10);
    const m=await first(db,lookup,[id]);
    // Make the same provider request even when the account is missing.
    const alias=m?.auth_alias??randomBytes(24).toString('hex')+'@'+aliasDomain;
    const uid=await provider.authenticate(alias,body.password);
    check(m&&!m.resetting&&uid===m.uid,401);
    const t=token();
    const created=await first(db,`insert into ledger_private.sessions(digest,uid,epoch,expires_at)
      select $1,i.uid,i.epoch,now()+interval '7 days' from ledger_private.identities i
      join ledger_private.members m using(uid) where i.uid=$2 and i.epoch=$3
      and m.active and not i.resetting returning uid`,[hash(t),uid,m.epoch]);
    check(created,401);
    return t;
  }
  async function session(t){
    check(validSecret(t),401);
    const m=await first(db,`select m.uid,m.username,m.nickname
      from ledger_private.sessions s join ledger_private.members m using(uid)
      join ledger_private.identities i using(uid) where s.digest=$1 and s.epoch=i.epoch
      and s.expires_at>now() and m.active and not i.resetting`,[hash(t)]);
    check(m,401);return m;
  }
  async function logout(t){
    if(validSecret(t))await db.query('delete from ledger_private.sessions where digest=$1',[hash(t)]);
  }
  async function consume(tx,t){
    check(validSecret(t));
    const row=await first(tx,`select m.uid from ledger_private.members m join ledger_private.actions a using(uid) join ledger_private.identities i using(uid)
      where a.digest=$1 and m.active for update of i`,[hash(t)]);
    check(row);
    const ticket=await first(tx,`delete from ledger_private.actions where digest=$1 and uid=$2
      and expires_at>clock_timestamp() returning uid`,[hash(t),row.uid]);
    check(ticket);return ticket;
  }
  async function reset(t,password){
    check(validPassword(password));
    // Consume before calling the external provider. Failed resets require a fresh link.
    const {uid,epoch}=await db.transaction(async tx=>{
      const ticket=await consume(tx,t);
      await tx.query('delete from ledger_private.sessions where uid=$1',[ticket.uid]);
      await tx.query('delete from ledger_private.actions where uid=$1',[ticket.uid]);
      return first(tx,`update ledger_private.identities set epoch=epoch+1,resetting=true,reset_started_at=clock_timestamp()
        where uid=$1 returning uid,epoch`,[ticket.uid]);
    });
    await provider.changePassword(uid,password);
    check(await first(db,`update ledger_private.identities set resetting=false,reset_started_at=null
      where uid=$1 and epoch=$2 returning uid`,[uid,epoch]));
  }
  async function pruneExpired(){
    for(const table of ['sessions','actions','throttles']){
      await db.query('delete from ledger_private.'+table+' where expires_at<=now()');
    }
  }
  return {invite,issueReset,signup,login,session,logout,reset,throttle,pruneExpired};
}
