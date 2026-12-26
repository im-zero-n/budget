import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { fixture } from "./auth-fixture.mjs";
import { writerVersion } from "../server/frame.mjs";

test("consent, private visits, account isolation, contribution caps and ten seats", async (t) => {
  let day = 1,
    hour = 0;
  const { origin, service, db, close } = await fixture(
    true,
    () => Date.UTC(2026, 11, day, hour),
    true,
  );
  t.after(close);
  async function member(i) {
    const cred = { username: "local_" + i, password: "only-for-test-235" };
    await service.signup({
      ...cred,
      nickname: "연습" + i,
      again: cred.password,
    });
    const token = await service.login(cred);
    const headers = {
      Origin: origin,
      "Content-Type": "application/json",
      Cookie: "__Host-ledger=" + token,
      "X-Ledger-Writer": writerVersion,
    };
    const { binding } = await (
      await fetch(origin + "/api/book", { headers })
    ).json();
    let revision = 0,
      version;
    async function post(path, args, expected = 200) {
      const r = await fetch(origin + "/api/" + path, {
        method: "POST",
        headers,
        body: JSON.stringify({ revision, binding, ...args }),
      });
      assert.equal(r.headers.get("Cache-Control"), "no-store");
      assert.equal(
        r.status,
        Array.isArray(expected) && expected.includes(r.status)
          ? r.status
          : expected,
        path + " " + args.action + " " + r.status + " for " + i,
      );
      const data = await r.json();
      if (path === "room" && r.ok) version = data.version;
      if (path === "book" && r.ok) revision = data.revision;
      return Array.isArray(expected) ? r.status : data;
    }
    const social = (action = "list", props = {}, status) =>
      post("village", { action, ...props }, status);
    const room = (action = "read", args = {}) =>
      post("room", { version, action, ...args });
    const write = (body, restore = false) =>
      post("book", {
        expected: revision,
        request: randomUUID(),
        body,
        restore,
      });
    await room();
    await social();
    return { social, room, write, binding };
  }
  const a = await member(0),
    b = await member(1),
    c = await member(2);
  await db.exec(
    "update ledger_private.registration set owner_uid=(select uid from ledger_private.members where username='local_2')",
  );
  for (const role of [
    "anon",
    "authenticated",
    "service_role",
    "budget_auth_api",
  ]) {
    const {
      rows: [r],
    } = await db.query(
      "select has_table_privilege($1,'ledger_private.greetings','select') as direct,has_function_privilege($1,'ledger_private.social_action(bytea,text,jsonb,date)','execute') as fn",
      [role],
    );
    assert.equal(r.direct, false);
    assert.equal(r.fn, role === "budget_auth_api");
  }
  await a.social("list", { binding: b.binding }, 401);
  await a.social("earn", {}, 400);
  // Simulate an outstanding code from 008. Only its hash is stored.
  async function oldCode(value, hours) {
    await db.query(
      `update ledger_private.neighbors set code_hash=$1, until_at=now()+$2::int * interval '1 hour'
       where uid=(select uid from ledger_private.members where username='local_0')`,
      [createHash("sha256").update(value).digest("hex"), hours],
    );
  }
  await oldCode("old_expired1", -1);
  await c.social("request", { code: "old_expired1" }, 403);
  await oldCode("old_pending1", 1);
  const [first, second] = await Promise.all([a.social("myCode"), a.social("myCode")]);
  assert.deepEqual(Object.keys(first), ["code"]);
  assert.match(first.code, /^[\w-]{12}$/);
  assert.deepEqual(first, second);
  assert.notEqual((await b.social("myCode")).code, first.code);
  const legacy = (await c.social("request", { code: "old_pending1" })).friends[0];
  await c.social("remove", { peer: legacy.peer, link: legacy.link });
  await c.social("request", { code: "old_pending1" }, 403);
  await oldCode("old_pending2", 1);
  await a.social("request", first, 403);
  await b.social("rotateCode", first, 409);
  await a.social("rotateCode", {}, 400);
  const { code } = await a.social("rotateCode", first);
  assert.notEqual(code, first.code);
  await c.social("request", { code: "old_pending2" }, 403);
  await a.social("rotateCode", first, 409); // stale confirmation on another device
  await b.social("request", first, 403);
  assert.equal((await a.social("myCode")).code, code);
  let r = await b.social("request", { code });
  const A = r.friends[0].peer;
  const pending = r.friends[0].link;
  const linkFor = async (user, peer) =>
    (await user.social()).friends.find((f) => f.peer === peer).link;
  const greetings = async () =>
    (await db.query("select body,kind from ledger_private.greetings")).rows;
  await b.social("request", { code }, 403);
  const extra = (await c.social("request", { code })).friends[0];
  assert.equal(extra.state, "out");
  assert.equal(extra.peer, A);
  assert.equal((await a.social()).friends.length, 2);
  const inbox = async user => (await user.room("read", { inbox: true })).scenery;
  assert.equal((await inbox(a)).pending, 2);
  assert.equal((await inbox(b)).pending, 0);
  assert.equal((await a.room()).scenery.pending, undefined);
  assert.deepEqual(Object.keys(await inbox(a)).sort(), ["frame", "pending", "season", "sky"]);
  await c.social("visit", { peer: A }, 403);
  const rotated = await a.social("rotateCode", { code });
  await c.social("remove", { peer: A, link: extra.link });
  await c.social("request", { code }, 403);
  assert.equal(JSON.stringify(await b.social()).includes(rotated.code), false);
  const B = (await a.social()).friends[0].peer;
  await b.social("visit", { peer: A }, 403);
  await b.social("accept", { peer: A }, 403);
  await b.social("candySend", { peer: A }, 403);
  await b.social("candySend", { peer: B }, 403);
  await b.social("candySend", { peer: randomUUID() }, 403);
  await b.social("candyBack", { peer: A }, 400);
  await a.social("accept", { peer: B });
  assert.equal((await inbox(a)).pending, 0);
  const visited = await b.social("visit", { peer: A });
  assert.deepEqual(Object.keys(visited).sort(), [
    "candyHere",
    "candySent",
    "layout",
    "name",
    "notes",
  ]);
  await a.social("photo", { allow: true }, 400);
  await b.social("send", { peer: A, kind: "note", body: "<script>" }, 400);
  await b.social("send", { peer: A, kind: "note", body: "좋은 하루 보내!" });
  await b.social("send", { peer: A, kind: "note", body: "두 번째" }, 429);
  const note = (await a.social("visit", { peer: B })).notes[0];
  assert.equal(note.text, "좋은 하루 보내!");
  await c.social("visit", { peer: A }, 403);
  await c.social("erase", { peer: A, message: note.id }, 403);
  await a.social("erase", { peer: B, message: note.id });
  await b.social("send", { peer: A, kind: "note", body: "중복" }, 429);
  assert.equal((await a.social("visit", { peer: B })).notes.length, 0);
  // The app admin is not a friend and has no read or gift exception.
  await c.social("candySend", { peer: B }, 403);
  await b.social("candySend", { peer: A, binding: a.binding }, 401);
  await b.social("candySend", { peer: A, amount: 500 }, 400);
  await b.social("candySend", { peer: A, day: "2030-12-01" }, 400);
  await b.social("send", { peer: A, kind: "candy", body: "5" }, 400);
  await b.social("send", { peer: A, kind: "gift", body: "별" }, 400);
  // Force a write failure after the greeting insert in this disposable DB.
  await db.exec(
    "alter table ledger_private.personal_rooms add constraint no_credit_test check ((profile->>'points')::int=0)",
  );
  await b.social("candySend", { peer: A }, 503);
  await db.exec(
    "alter table ledger_private.personal_rooms drop constraint no_credit_test",
  );
  const rolledBack = await b.social("visit", { peer: A });
  assert.equal(rolledBack.candySent, false);
  assert.equal(rolledBack.notes.length, 0);
  const stale = await a.room();
  assert.equal(stale.points, 0);
  const send = () => b.social("candySend", { peer: A }, [200, 429]);
  assert.deepEqual((await Promise.all([send(), send()])).sort(), [200, 429]);
  assert.equal((await b.room()).points, 0);
  const inRoom = await a.room("save", { layout: { ...stale.layout, pet: 2 } });
  assert.equal(inRoom.points, 5);
  assert.equal(inRoom.layout.pet, 2);
  assert.deepEqual(inRoom.history[0], ["2026-12-01 · 친구 선물", 5]);
  const result = await b.social("visit", { peer: A });
  assert.ok(result.candySent && result.candyHere);
  assert.doesNotMatch(
    JSON.stringify(result),
    /points|history|owned|balance|username|revision|binding/,
  );
  assert.equal(result.notes.length, 1);
  await b.social("erase", { peer: A, message: result.notes[0].id });
  await a.social("send", { peer: B, kind: "note", body: "첫 방명록" });
  await b.social("send", { peer: A, kind: "cheer", body: "늘 응원할게" });
  await b.social("remove", { peer: A }, 400);
  await b.social("remove", { peer: A, link: pending }, 409);
  assert.equal((await b.social("visit", { peer: A })).notes.length, 2);
  const firstLink = await linkFor(b, A);
  await b.social("remove", { peer: A, link: firstLink });
  assert.equal((await greetings()).length, 4);
  assert((await greetings()).every((g) => g.body === null));
  await b.social("candySend", { peer: A }, 403);
  await a.social("request", { code: (await b.social("myCode")).code });
  await b.social("accept", { peer: A });
  await b.social("block", { peer: A, link: firstLink }, 409);
  for (const [user, peer] of [[b, A], [a, B]]) {
    const visit = await user.social("visit", { peer });
    assert.deepEqual(visit.notes, []);
    assert.equal(visit.candyHere, false);
  }
  await a.social("send", { peer: B, kind: "note", body: "다시" }, 429);
  await b.social("send", { peer: A, kind: "cheer", body: "늘 응원할게" }, 429);
  hour = 14;
  await b.social("candySend", { peer: A }, 429);
  assert.equal((await a.room()).points, 5);
  hour = 15; // Midnight in Korea, still Dec 1 UTC.
  const [fromA, fromB] = await Promise.all([
    a.social("candySend", { peer: B }),
    b.social("candySend", { peer: A }),
  ]);
  assert.ok(fromA.candyHere && fromB.candyHere);
  assert.equal((await greetings()).length, 2); // yesterday's deleted entries were purged
  const bought = await a.room("buy", { id: 38 });
  assert.equal(bought.points, 0);
  assert.ok(bought.owned.includes(38));
  assert.equal((await b.room()).points, 5);
  hour = 0;
  await a.social("create");
  await c.social("join", { peer: A }, 403);
  await a.social("invite", { peer: B });
  assert.equal((await b.social()).town, null);
  r = await b.social("join", { peer: A });
  assert.equal(r.town.people.length, 2);
  assert(
    !/local_|points|balance|month|layout|transaction|owner_id|username|paid/.test(
      JSON.stringify(r),
    ),
  );
  const data = {
    activeMonth: "2026-12",
    categories: [{ id: "c", label: "연습용" }],
    fixedPlan: { expectedIncome: 0, breakdownRows: [] },
    months: { "2026-12": { budgetsById: { c: 50000 }, transactions: [] } },
  };
  const add = (d) =>
    data.months["2026-12"].transactions.push({
      id: "e" + d,
      date: "2026-12-" + String(d).padStart(2, "0"),
      amount: 3200,
      note: "비공개",
      categoryId: "c",
    });
  add(1);
  await a.write(data, true);
  assert.equal((await a.social()).town.total, 0);
  await a.social("review", {}, 400);
  assert.equal((await a.social()).town.total, 0);
  await b.room("zero", { day: 1, active: true });
  assert.equal((await a.social()).town.total, 1);
  day = 2;
  add(2);
  await a.write(data);
  assert.equal((await a.social()).town.total, 2);
  await a.social("theme", { season: 2, sky: 3 });
  assert.equal((await b.social()).season, null);
  // This account has been active for more than a day. A separate login
  // must still be able to read the same code, independent of session.
  const token = await service.login({ username:"local_0", password:"only-for-test-235" });
  const headers = { Origin:origin, "Content-Type":"application/json", Cookie:"__Host-ledger=" + token };
  const { binding, revision } = await (await fetch(origin + "/api/book", { headers })).json();
  const otherDevice = await fetch(origin + "/api/village", {
    method:"POST", headers, body: JSON.stringify({ binding, revision, action:"myCode" }),
  });
  assert.deepEqual(await otherDevice.json(), rotated);
  const friends = [];
  for (let i = 2; i <= 10; i++) {
    const u = i === 2 ? c : await member(i);
    const f = await u.social("request", rotated);
    const peer = (await a.social()).friends.find((x) => x.state === "in").peer;
    if (i === 2) await a.social("invite", { peer }, 403);
    await a.social("accept", { peer });
    await a.social("invite", { peer });
    friends.push({ u, peer, inviter: f.friends[0].peer });
  }
  for (const { u, inviter } of friends.slice(0, 8))
    await u.social("join", { peer: inviter });
  await friends.at(-1).u.social("join", { peer: A }, 409);
  assert.equal((await a.social()).town.people.length, 10);
  await c.social("visit", { peer: B }, 403);
  await c.social("send", { peer: B, body: "인사", kind: "note" }, 403);
  const C = friends[0].peer;
  await c.social("send", { peer: A, kind: "note", body: "다른 친구의 글" });
  await a.social("candySend", { peer: C }, 429);
  assert.equal((await a.social("visit", { peer: C })).candyHere, false);
  await c.social("candySend", { peer: A });
  assert.equal((await a.social()).town.total, 2);
  await a.room(); // Refresh the version after the restored book and subsequent write.
  // sent_at uses the database clock even when the test advances its Korean day.
  await db.exec("update ledger_private.greetings set sent_at=now()-interval '21 days'");
  // Seed prior days in the disposable DB. Do not spend the 10-minute HTTP
  // request budget replaying weeks of traffic. Cross the limit via real API calls.
  await db.query(
    `insert into ledger_private.greetings(author,recipient,kind,body,sent_day,sent_at)
       select x.uid,y.uid,'note',v.label||d,date '2026-12-01'+(d-1),
              now()-(22-d)*interval '1 day'+v.delay
       from (values ($1::uuid,$2::uuid,'A',interval '0 hours'),
                    ($2::uuid,$1::uuid,'B',interval '1 hour')) v(src,dst,label,delay)
       join ledger_private.neighbors x on x.handle=v.src
       join ledger_private.neighbors y on y.handle=v.dst
       cross join generate_series(3,21) d`,
    [A,B],
  );
  for (day = 3; day <= 22; day++) {
    if (day === 22) {
      await a.social("send", { peer: B, kind: "note", body: "A22" });
      await b.social("send", { peer: A, kind: "note", body: "B22" });
    }
    await a.room("zero", { day, active: true });
    await b.room("zero", { day, active: true });
  }
  r = await b.social();
  assert.equal(r.town.starters, 2);
  assert.equal(r.town.total, 42);
  assert.equal((await b.room()).owned.filter((n) => n === 155).length, 1);
  const full = (await b.social("visit", { peer: A })).notes;
  assert.equal(full.length, 40);
  assert.equal(full[0].text, "B22");
  assert.equal(full.at(-1).text, "A3");
  assert.equal((await greetings()).length, 42); // A/B 40, A/C 2
  const initial = await a.room();
  await Promise.all([
    b.social("candySend", { peer: A }),
    c.social("candySend", { peer: A }),
  ]);
  const received = await a.room();
  assert.equal(received.points, initial.points + 10);
  assert.equal((await a.social()).town.total, 42);
  assert.equal(
    received.history.length,
    Math.min(40, initial.history.length + 2),
  );
  const visible = (await a.social("visit", { peer: B })).notes;
  assert.equal(visible.length, 40);
  assert.equal(visible[0].kind, "candy");
  assert.equal(visible.at(-1).text, "B3");
  assert.equal((await greetings()).length, 43);
  const other = (await a.social("visit", { peer: C })).notes;
  assert.ok(other.some((g) => g.text === "다른 친구의 글"));
  await a.social("erase", { peer: C, message: visible.at(-1).id }, 403);
  await a.social("erase", { peer: B, message: visible.at(-1).id });
  assert.equal((await greetings()).length, 42);
  assert.equal((await b.social("visit", { peer: A })).notes.length, 39);
  await b.social("block", { peer: A, link: await linkFor(b, A) });
  assert.deepEqual((await a.social("visit", { peer: C })).notes, other);
  assert.equal((await greetings()).length, 4);
  assert.equal((await greetings()).filter((g) => !g.body).length, 1);
  assert.equal((await a.room()).points, received.points);
  await a.social("candySend", { peer: B }, 403);
  await b.social("candySend", { peer: A }, 403);
  await a.social("visit", { peer: B }, 403);
  await b.social("visit", { peer: A }, 403);
  assert(!(await a.social()).town.people.some((x) => x.peer === B));
  assert.deepEqual(await a.social("myCode"), rotated);
  await b.social("request", rotated, 403);
  await a.social("request", await b.social("myCode"), 403);
  await b.social("unblock", { peer: A });
  await a.social("request", { code: (await b.social("myCode")).code });
  await b.social("accept", { peer: A });
  assert.deepEqual((await a.social("visit", { peer: B })).notes, []);
  const fresh = await b.social("visit", { peer: A });
  assert.deepEqual(fresh.notes, []);
  assert.ok(fresh.candySent && !fresh.candyHere);
  await b.social("candySend", { peer: A }, 429);
  await b.social("send", { peer: A, kind: "note", body: "새로운 인사" });
  assert.equal((await greetings()).length, 5);
  await b.social("leave");
  assert.equal((await b.social()).town, null);
  assert.equal((await a.social()).town.total, 42);
  assert((await b.room()).owned.includes(155));
});

import { drawTown, portrait, townLayout } from "../server/public/room/town.mjs";
import { defaultRoom } from "../server/public/room/model.mjs";
test("two to ten residents across both layouts, all seasons and times", () => {
  for (let n = 2; n <= 10; n++)
    for (const wide of [true, false])
      for (let season = 0; season < 4; season++)
        for (let time = 0; time <= 4; time++) {
          const people = Array.from({ length: n }, (_, i) => ({
            ...defaultRoom(),
            pet: i,
            self: i === 0,
          }));
          const layout = townLayout(n, wide);
          assert.equal(layout.homes.length, n);
          for (const h of layout.homes) {
            assert.equal(Math.abs(h.x - h.ax), 58);
            assert.equal(h.ay - h.y, 15);
            assert(h.ax >= 24 && h.ax <= layout.w - 24);
            for (const other of layout.homes)
              if (other !== h) {
                assert(Math.hypot(other.ax - h.ax, other.ay - h.ay) > 51);
                assert(Math.hypot(other.x - h.ax, other.y - h.ay) > 75);
              }
          }
          const pic =
            drawTown(people, 6, { season, time }, layout) +
            portrait(people, season, time, 6);
          assert.doesNotMatch(pic, /NaN|undefined|onclick=/);
        }
});
