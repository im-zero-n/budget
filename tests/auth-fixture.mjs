import {PGlite} from '@electric-sql/pglite';
import {readFileSync} from 'node:fs';
import {randomBytes, randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
import {accounts} from '../server/accounts.mjs';
import {supabase} from '../server/services.mjs';
import {server} from '../server/http.mjs';

// No external network. Simulated identities exist only for the lifetime of this test.
export async function fixture(personalRoom=false,roomClock=Date.now,social=false){
 const db=new PGlite(),users=new Map(),fail={};
 await db.exec(`create role anon;create role authenticated;create role service_role;
 create schema auth;create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql stable as $$select current_setting('request.jwt.claim.sub',true)::uuid$$;`);
 for(const file of ['001_ledger','002_auth','003_account_ledger','004_month_transfer','005_accounts','006_admin'])await db.exec(readFileSync('supabase/'+file+'.sql','utf8'));
 if(personalRoom)await db.exec(readFileSync("supabase/007_personal_room.sql","utf8"));
 if(social)for(const file of ['008_village','009_friend_codes'])await db.exec(readFileSync('supabase/'+file+'.sql','utf8'));
 const request=async (url,init)=>{
  const path=url.split('/auth/v1/')[1];
  const body=init.body?JSON.parse(init.body):{};
  assert.equal(init.redirect,'error');
  if(path==='token?grant_type=password'){
   assert.equal(init.headers.apikey,'mock-public');
   const user=[...users.values()].find(u=>u.email===body.email&&u.password===body.password);
   return user?Response.json({user:{id:user.id}}):Response.json({}, {status:400});
  }
  assert.equal(init.headers.apikey,'mock-server');
  if(path==='admin/users'&&init.method==='POST'){
   assert.equal(body.email_confirm,true);
   const id=randomUUID();
   await db.query('insert into auth.users values($1)',[id]);
   users.set(id,{id,...body});return Response.json({id});
  }
  const id=path.split('/').pop();
  assert.ok(users.has(id));
  if(init.method==='PUT'){
   if(fail.reset)return new Response(null,{status:503});
   users.get(id).password=body.password;return Response.json({id});
  }
  assert.equal(init.method,'DELETE');
  await db.query('delete from auth.users where id=$1',[id]);users.delete(id);
  return new Response(null,{status:204});
 };
 const provider=supabase({request,url:'https://offline.supabase.co',secret:'mock-server',publishable:'mock-public'});
 // Use the restricted backend role for API queries, not the database owner.
 const restricted={
  async transaction(fn){return db.transaction(async tx=>{
    await tx.exec('set local role budget_auth_api');
    return fn(tx);
  })},
  query(sql,params){return this.transaction(tx=>tx.query(sql,params))}
 };
 const settings={social,personalRoom,roomClock,db:restricted,provider,origin:'http://127.0.0.1',key:randomBytes(32),aliasDomain:'ledger.invalid'};
 const app=server(settings);
 await new Promise(resolve=>app.listen(0,'127.0.0.1',resolve));
 settings.origin+=':'+app.address().port;
 settings.service=accounts(settings);
 // Restart with the bound test origin for strict Origin checks.
 await new Promise(resolve=>app.close(resolve));
 const http=server(settings);
 const port=Number(new URL(settings.origin).port);
 await new Promise(resolve=>http.listen(port,'127.0.0.1',resolve));
 return {...settings,db,users,fail,close:async()=>{
   await new Promise(resolve=>http.close(resolve));await db.close();
 }};
}
