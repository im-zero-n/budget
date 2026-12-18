import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fixture } from './auth-fixture.mjs';

test('local Auth REST adapter, DB and cookie API', async (t) => {
  const { db, service, origin, users, fail, close } = await fixture();
  t.after(close);
  const template = await fetch(origin + '/frame', { headers: { 'Accept-Encoding': 'gzip' } });
  assert.equal(template.headers.get('content-encoding'), 'gzip');
  assert.match(await template.text(), /window.bookReady/);
  for (const url of ['/guide/data.png', '/fonts/gowun.woff2']) {
    const asset = await fetch(origin + url);
    assert.equal(asset.headers.get('cache-control'), 'private, max-age=86400');
    await asset.arrayBuffer();
  }
  async function api(path, body, cookie = '', status = 200, from = origin) {
    const response = await fetch(origin + '/api/' + path, {
      method: body ? 'POST' : 'GET',
      headers: { Origin: from, 'Content-Type': 'application/json', Cookie: cookie },
      body: body ? JSON.stringify(body) : undefined,
    });
    assert.equal(response.status, status, path);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    return { body: await response.json(), cookie: response.headers.get('set-cookie') };
  }
  await assert.rejects(
    db.transaction(async (tx) => {
      await tx.exec('set local role budget_auth_api');
      await tx.exec('select * from public.ledger_documents');
    }),
    /permission denied/,
  );
  const legacy = await db.query(`
    select has_function_privilege('authenticated',
      'public.save_document(text,bigint,jsonb,uuid)', 'EXECUTE') as writable,
      has_table_privilege('authenticated','ledger_private.books','SELECT') as readable,
      has_function_privilege('budget_auth_api',
      'public.claim_invite(bytea,uuid,text,text)', 'EXECUTE') as can_invite`);
  assert.deepEqual(legacy.rows[0], { writable: false, readable: false, can_invite: false });
  const login = { username: 'Test_A', password: 'trial-only-991' };
  const fields = { ...login, nickname: '연습' };
  const signup = { ...fields, again: login.password };
  await api('signup', signup, '', 403, 'https://wrong.invalid');
  await api('signup', { ...signup, again: 'bad' }, '', 400);
  await api('signup', { ...signup, email: 'unused@example.test' }, '', 400);
  assert.equal(users.size, 0);
  await api('signup', signup, '', 201);
  await api('signup', { ...signup, username: 'test_a' }, '', 409);
  assert.equal((await api('available', login)).body.available, false);
  await api('login', { ...login, password: 'bad-login' }, '', 401);
  const first = await api('login', login);
  assert.match(first.cookie, /Secure; HttpOnly; SameSite=Strict/);
  assert.doesNotMatch(first.cookie, /Max-Age/);
  const cookie = first.cookie.split(';')[0];
  const remembered = await api('login', { ...login, keep: true });
  assert.match(remembered.cookie, /Max-Age=2592000/);
  const second = remembered.cookie.split(';')[0];
  const ages = await db.query(
    'select round(extract(epoch from expires_at-now())/3600) as hours from ledger_private.sessions order by expires_at',
  );
  assert.deepEqual(
    ages.rows.map((x) => Number(x.hours)),
    [12, 720],
  );
  const { binding, welcomed } = (await api('book', null, cookie)).body;
  assert.equal(welcomed, false);
  await api('welcome', { binding }, cookie);
  assert.equal((await api('book', null, second)).body.backup_at, null);
  await api('backup', { binding }, second, 401);
  const backup = (await api('backup', { binding }, cookie)).body;
  assert.ok(Date.parse(backup.backup_at) > 0);
  assert.equal((await api('book', null, second)).body.backup_at, backup.backup_at);
  await api('nickname', { binding, nickname: '친구' }, second, 401);
  await api('nickname', { binding, nickname: '봄이' }, cookie);
  assert.equal((await api('session', null, cookie)).body.nickname, '봄이');
  assert.equal((await api('book', null, second)).body.welcomed, true);
  const change = { binding, current: login.password, password: 'new-trial-234', again: 'new-trial-234' };
  await api('password', { ...change, current: 'wrong-password' }, cookie, 403);
  fail.reset = true;
  await api('password', change, cookie, 503);
  fail.reset = false;
  await api('session', null, second);
  await api('password', change, cookie);
  await api('session', null, second, 401);
  await api('session', null, cookie);
  await api('login', login, '', 401);
  const next = (await api('login', { ...login, password: change.password })).cookie.split(';')[0];
  await api('logout-all', { binding }, cookie);
  for (const c of [cookie, next]) await api('session', null, c, 401);
  await api('reset', {}, '', 404);
  for (let n = 0; n < 18; n++) await service.signup({ ...signup, username: 'user' + n });
  const race = await Promise.allSettled(
    ['last1', 'last2'].map((username) => service.signup({ ...signup, username })),
  );
  assert.equal(race.filter((r) => r.status === 'fulfilled').length, 1);
  assert.equal(users.size, 20);
  await api('signup', { ...signup, username: 'full' }, '', 403);
  const session = await service.login({ ...login, password: change.password });
  await db.exec("update ledger_private.members set active=false where username='test_a'");
  await assert.rejects(service.session(session));
  await db.exec("update ledger_private.members set active=true where username='test_a'");
  await assert.rejects(service.session(session));
  await db.exec("update ledger_private.sessions set expires_at=now()-interval '1 minute'");
  await service.pruneExpired();
  assert.equal((await db.query('select * from ledger_private.sessions')).rows.length, 0);
  await api('invite', {}, '', 404);
  for (let i = 0; i < 3; i++) await service.throttle('test', 'unit', 3);
  await assert.rejects(service.throttle('test', 'unit', 3), (e) => e.status === 429);
});

test('admin access, restricted roster, pause and stale edits', async t => {
  const { db, origin, service, close } = await fixture();
  t.after(close);
  const fields = username => ({ username, nickname: '가상 회원', password: 'fixture-only', again: 'fixture-only' });
  for (const id of ['owner','other']) await service.signup(fields(id));
  const a = await service.login(fields('owner')), b = await service.login(fields('other'));
  const cookie = token => '__Host-ledger=' + token;
  const book = async token => (await fetch(origin+'/api/book',{headers:{Cookie:cookie(token)}})).json();
  const post = async (token,action,data,status=200,source=origin) => {
    const r = await fetch(origin+'/api/admin/'+action,{method:'POST',headers:{
      Cookie:cookie(token), Origin:source, 'Content-Type':'application/json'
    },body:JSON.stringify(data)});
    assert.equal(r.status,status,action);
    assert.equal(r.headers.get('cache-control'),'no-store');
    return r.json();
  };
  assert.equal((await book(a)).admin,false);
  await db.exec("update ledger_private.registration set owner_uid=(select uid from ledger_private.members where username='owner')");
  const {binding,admin} = await book(a);
  assert.equal(admin,true);
  const other = await book(b);
  assert.equal(other.admin,false);
  for (const action of ['summary','registration','members']) {
    await post('',action,{},401);
    await post(b,action,{binding:other.binding,admin:true},403);
    await post(a,action,{binding:other.binding},401);
    await post(a,action,{binding},403,'https://invalid.example');
  }
  const stats = await post(a,'summary',{binding});
  assert.deepEqual(stats,{total:2,enabled:2,recent:2,capacity:20,paused:false,revision:0});
  const { members, ...summary } = await post(a,'members',{binding,fields:['username','body','uid']});
  assert.deepEqual(summary, stats);
  assert.equal(members.length, 2);
  for (const row of members) {
    assert.deepEqual(Object.keys(row).sort(), ['active','joined','nickname']);
    assert.equal(row.nickname, '가상 회원');
    assert.equal(row.active, true);
    assert.match(row.joined, /^\d{4}\.\d{2}\.\d{2}$/);
  }
  assert.deepEqual(await post(a,'summary',{binding,username:'other',includeMembers:true}),stats);

  await post(a,'registration',{binding,paused:'true',revision:0},400);
  const pause = {binding,paused:true,revision:0};
  assert.deepEqual(await post(a,'registration',pause),{...stats,paused:true,revision:1});
  await post(a,'registration',pause,409);
  await assert.rejects(service.signup(fields('third')), e=>e.status===423);
  await service.login(fields('other'));
  await post(a,'registration',{binding,paused:false,revision:1});
  await service.signup(fields('third'));
  await db.exec("update ledger_private.members set active=false where username='third'");
  const fresh = await post(a,'summary',{binding});
  assert.equal(fresh.total,3);
  assert.equal(fresh.enabled,2);
  await db.exec('update ledger_private.registration set owner_uid=null');
  await post(a,'summary',{binding},403);
  await post(a,'members',{binding},403);
  await assert.rejects(db.exec('set role budget_auth_api; update ledger_private.registration set owner_uid=null'),/permission denied/);
});
