import { test } from 'node:test';
import assert from 'node:assert/strict';
import { practiceSpace } from '../server/public/room/practice.mjs';
import { monthGifts, villageGift } from '../server/public/room/model.mjs';
import { server } from '../server/http.mjs';

function sample() {
  const month = '2028-02';
  const trial = { month, initial: { [month]: [1, 4, 7, 10, 13, 16, 19, 22] } };
  const transactions = trial.initial[month].map(d => ({ date: month + '-' + String(d).padStart(2,'0') }));
  const ledger = { months: { [month]: { transactions } } };
  return { open: () => practiceSpace(trial, ledger), transactions };
}

test('sample edits, leap-month close, daily participation and fresh start', () => {
  const { open, transactions } = sample();
  // An expense entered before opening either tab replaces a sample no-spend day.
  transactions.push({ date:'2028-02-03' }, { date:'2028-02-20' });
  const { call, social } = open();
  const read = () => call({action:'read'});
  const first = read();
  assert.equal(first.today,'2028-02-29');
  assert.deepEqual(first.progress.zero,[12]);
  assert.equal(first.points,131);
  assert.ok(first.owned.includes(villageGift));
  assert.equal(social({action:'list'}).town.total,80);
  for (const active of [true,false,true]) call({action:'zero',day:21,active});
  assert.equal(read().points,141);
  for (let i = 0; i < 2; i++) call({action:'close'});
  const again = open().call({action:'read'});
  assert.equal(again.points,191);
  assert.ok(again.owned.includes(monthGifts[1]));
  assert.equal(open().social({action:'list'}).town.total,80);
  assert.equal(call({action:'read',month:'2028-03'}).eligible,false);
  assert.throws(() => call({action:'close',month:'2028-03'}), e => e===400);
  const fresh = sample().open().call({action:'read'});
  assert.equal(fresh.progress.closed,false);
  assert.equal(fresh.points,121);
});

test('virtual friend requests, blocks, village transitions and gift limits', () => {
  const { open } = sample();
  const { social, call } = open();
  const run = (action, peer) => social({action,peer});
  const incoming = run('practiceIn').friends.at(-1).peer;
  assert.throws(() => run('visit',incoming),e => e===403);
  run('accept',incoming);
  run('invite',incoming);
  assert.equal(run('simulate',incoming).town.people.length,5);
  const friend = run('list').friends[0].peer;
  run('candySend',friend);
  run('candyBack',friend);
  assert.throws(() => run('candyBack',friend),e => e===429);
  assert.throws(() => run('candySend',incoming),e => e===429);
  assert.equal(call({action:'read'}).points,126);
  assert.equal(run('list').town.today,false);
  run('remove',incoming);
  assert.throws(() => run('visit',incoming),e => e===403);
  assert.equal(run('list').town.people.length,5);
  run('block',friend);
  assert.equal(run('list').town.people.length,4);
  assert.equal(run('unblock',friend).town.people.length,5);
  assert.throws(() => run('visit',friend),e => e===403);
  const host = run('leave').friends.find(f=>f.invited);
  assert.equal(run('join',host.peer).town.people.length,2);
  run('leave');
  assert.equal(run('create').town.people.length,1);
  assert.equal(open().social({action:'list'}).town.people.length,1);
});

test('practice assets require no account feature, owner database or session', async t => {
  const app = server({origin:'https://example.invalid'});
  await new Promise(resolve => app.listen(0,'127.0.0.1',resolve));
  t.after(()=>app.close());
  const url = 'http://127.0.0.1:' + app.address().port;
  for (const name of ['index.html','room.css','model.mjs','screen.mjs','practice.mjs','social.css','social.mjs','town.mjs']) {
    const response = await fetch(url+'/practice/'+name);
    assert.equal(response.status,200);
    assert.equal(response.headers.get('set-cookie'),null);
    assert.match(response.headers.get('content-security-policy'),/frame-ancestors 'self'/);
    await response.arrayBuffer();
  }
  assert.equal((await fetch(url+'/room/index.html')).status,403);
});
