import { randomBytes, createHash, createHmac } from 'node:crypto';

export class Rejected extends Error {
  constructor(status = 400) {
    super('request rejected');
    this.status = status;
  }
}
const check = (ok, status) => {
  if (!ok) throw new Rejected(status);
};
const token = () => randomBytes(32).toString('base64url');
const hash = (t) => createHash('sha256').update(t).digest();
const username = (s) => (typeof s === 'string' ? s.trim().toLowerCase() : '');
const validId = (id) => /^[a-z0-9_]{3,24}$/.test(id);
const validSecret = (t) => typeof t === 'string' && /^[\w-]{43}$/.test(t);
const validPassword = (p) =>
  typeof p === 'string' && p.length >= 8 && p.length <= 80 && p.trim().length >= 8;
const first = async (db, sql, params) => (await db.query(sql, params)).rows[0];
const cols = 'm.uid,m.username,m.nickname,i.auth_alias,i.epoch,i.resetting';
const lookup = `select ${cols} from ledger_private.members m join ledger_private.identities i using(uid)
 where m.username=$1 and m.active`;

export function accounts({ db, provider, key, aliasDomain, capacity = 20 }) {
  check(Buffer.isBuffer(key) && key.length === 32);
  check(Number.isSafeInteger(capacity) && capacity >= 0);
  async function throttle(category, subject, max) {
    const bucket = createHmac('sha256', key)
      .update(category + '|' + subject)
      .digest();
    const { hits } = await first(
      db,
      `insert into ledger_private.throttles as t(bucket,expires_at)
      values($1,now()+interval '10 minutes') on conflict(bucket) do update set
      hits=case when t.expires_at<=now() then 1 else t.hits+1 end,
      expires_at=case when t.expires_at<=now() then excluded.expires_at else t.expires_at end
      returning hits`,
      [bucket],
    );
    check(hits <= max, 429);
  }
  async function available(raw, client = db) {
    const id = username(raw);
    check(validId(id));
    const row = await first(
      client,
      'select count(*) as total,count(*) filter(where username=$1) as taken, (select paused from ledger_private.registration) as paused from ledger_private.members',
      [id],
    );
    check(row.paused === false, 423);
    check(Number(row.total) < capacity, 403);
    return { available: Number(row.taken) === 0 };
  }
  async function signup(body) {
    const id = username(body.username),
      name = typeof body.nickname === 'string' ? body.nickname.trim() : '';
    check(
      name.length > 0 &&
        name.length <= 12 &&
        validPassword(body.password) &&
        body.password === body.again,
    );
    check(!Object.hasOwn(body, 'email') && !Object.hasOwn(body, 'invite'));
    check((await available(id)).available, 409);
    const alias = randomBytes(24).toString('hex') + '@' + aliasDomain;
    const uid = await provider.create(alias, body.password);
    try {
      await db.transaction(async (tx) => {
        // Serialize only the final capacity check + registration across all replicas.
        await tx.query('select pg_advisory_xact_lock(930012)');
        check((await available(id, tx)).available, 409);
        await tx.query('insert into ledger_private.members(uid,username,nickname) values($1,$2,$3)', [
          uid,
          id,
          name,
        ]);
        await tx.query('insert into ledger_private.identities(uid,auth_alias) values($1,$2)', [
          uid,
          alias,
        ]);
      });
    } catch (error) {
      if (error instanceof Rejected || error.code === '23505') {
        if (!(await first(db, 'select uid from ledger_private.members where uid=$1', [uid])))
          await provider.remove(uid);
        throw error instanceof Rejected ? error : new Rejected(409);
      }
      throw error;
    }
    return { ok: true };
  }
  async function login(body) {
    const id = username(body.username);
    check(validId(id) && validPassword(body.password), 401);
    await throttle('login', id, 10);
    const m = await first(db, lookup, [id]);
    // Make the same provider request even when the account is missing.
    const alias = m?.auth_alias ?? randomBytes(24).toString('hex') + '@' + aliasDomain;
    const uid = await provider.authenticate(alias, body.password);
    check(m && !m.resetting && uid === m.uid, 401);
    const t = token();
    const created = await first(
      db,
      `insert into ledger_private.sessions(digest,uid,epoch,expires_at)
      select $1,i.uid,i.epoch,now()+$4::int*interval '1 second' from ledger_private.identities i
      join ledger_private.members m using(uid) where i.uid=$2 and i.epoch=$3
      and m.active and not i.resetting returning uid`,
      [hash(t), uid, m.epoch, body.keep === true ? 2592000 : 43200],
    );
    check(created, 401);
    return t;
  }
  async function session(t) {
    check(validSecret(t), 401);
    const m = await first(
      db,
      `select m.uid,m.username,m.nickname,i.welcomed,i.backup_at,i.joined_at,s.expires_at,
      exists(select 1 from ledger_private.registration where owner_uid=m.uid) as admin
      from ledger_private.sessions s join ledger_private.members m using(uid)
      join ledger_private.identities i using(uid) where s.digest=$1 and s.epoch=i.epoch
      and s.expires_at>now() and m.active and not i.resetting`,
      [hash(t)],
    );
    check(m, 401);
    return m;
  }
  async function logout(t) {
    if (validSecret(t)) await db.query('delete from ledger_private.sessions where digest=$1', [hash(t)]);
  }

  async function edit(t, action, data) {
    const user = await session(t);
    const digest = hash(t);
    check(data.binding === createHash('sha256').update('book:').update(digest).digest('hex'), 401);
    if (action === 'password') {
      check(
        validPassword(data.current) &&
          validPassword(data.password) &&
          data.again === data.password &&
          data.password !== data.current,
      );
      await throttle('password', user.uid, 6);
    }
    return db.transaction(async (tx) => {
      const row = await first(
        tx,
        `select i.auth_alias,i.epoch from ledger_private.identities i
        join ledger_private.sessions s using(uid) join ledger_private.members m using(uid)
        where s.digest=$1 and i.uid=$2 and i.epoch=s.epoch and s.expires_at>clock_timestamp()
        and m.active and not i.resetting for update of i,s`,
        [digest, user.uid],
      );
      check(row, 401);
      if (action === 'backup') {
        return first(
          tx,
          'update ledger_private.identities set backup_at=now() where uid=$1 returning backup_at',
          [user.uid],
        );
      } else if (action === 'welcome') {
        await tx.query('update ledger_private.identities set welcomed=true where uid=$1', [user.uid]);
      } else if (action === 'nickname') {
        const name = typeof data.nickname === 'string' ? data.nickname.trim() : '';
        check(name.length > 0 && name.length <= 12);
        await tx.query('update ledger_private.members set nickname=$1 where uid=$2', [name, user.uid]);
      } else {
        check(action === 'password' || action === 'logout-all');
        const keep = action === 'password';
        if (keep) check((await provider.authenticate(row.auth_alias, data.current)) === user.uid, 403);
        await tx.query('update ledger_private.identities set epoch=epoch+1 where uid=$1', [user.uid]);
        await tx.query(
          'delete from ledger_private.sessions where uid=$1 and (not $2::boolean or digest<>$3)',
          [user.uid, keep, digest],
        );
        if (keep) {
          await tx.query('update ledger_private.sessions set epoch=epoch+1 where digest=$1', [digest]);
          await provider.changePassword(user.uid, data.password);
        }
      }
      return { ok: true };
    });
  }
  async function admin(t, action, data) {
    check(['summary', 'registration', 'members'].includes(action), 404);
    const user = await session(t);
    check(user.admin, 403);
    check(data.binding === createHash('sha256').update('book:').update(hash(t)).digest('hex'), 401);
    return db.transaction(async tx => {
      if (action === 'registration') {
        check(typeof data.paused === 'boolean' && Number.isSafeInteger(data.revision));
        // The final signup quota check takes this same lock.
        await tx.query('select pg_advisory_xact_lock(930012)');
      }
      const config = await first(tx, `select r.paused,r.revision
        from ledger_private.registration r join ledger_private.members m on m.uid=r.owner_uid
        join ledger_private.identities i on i.uid=m.uid join ledger_private.sessions s on s.uid=m.uid
        where m.uid=$1 and s.digest=$2 and s.epoch=i.epoch and s.expires_at>clock_timestamp()
        and m.active and not i.resetting for update of r`, [user.uid, hash(t)]);
      check(config, 403);
      if (action === 'registration') {
        check(config.revision === data.revision, 409);
        await tx.query('update ledger_private.registration set paused=$1,revision=revision+1 where owner_uid=$2',
          [data.paused, user.uid]);
        config.paused = data.paused;
        config.revision++;
      }
      const stats = await first(tx, `select count(*)::int as total,
        count(*) filter(where m.active)::int as enabled,
        count(*) filter(where i.joined_at >= date_trunc('month',now(),'Asia/Seoul'))::int as recent
        from ledger_private.members m left join ledger_private.identities i using(uid)`);
      const result = {
        paused: config.paused, revision: config.revision, capacity,
        total: stats.total, enabled: stats.enabled, recent: stats.recent,
      };
      if (action === 'members') {
        const { rows } = await tx.query(`select m.nickname,m.active,
          to_char(i.joined_at at time zone 'Asia/Seoul','YYYY.MM.DD') as joined
          from ledger_private.members m left join ledger_private.identities i using(uid)
          order by i.joined_at desc nulls last,m.uid`);
        // Keep the response allowlist independent of future query changes.
        result.members = rows.map(({ nickname, joined, active }) => ({ nickname, joined, active }));
      }
      return result;
    });
  }
  async function pruneExpired() {
    for (const table of ['sessions', 'throttles']) {
      await db.query('delete from ledger_private.' + table + ' where expires_at<=now()');
    }
  }
  // Domain-separated from throttle buckets. Only a server-generated nonce is used.
  function friendCode(nonce) {
    return createHmac('sha256', key).update('friend-code-v1:' + nonce)
      .digest().subarray(0, 9).toString('base64url');
  }
  return { admin, available, signup, login, session, logout, edit, throttle, pruneExpired, friendCode };
}
