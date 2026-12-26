import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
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
  const { code } = await a.social("code");
  let r = await b.social("request", { code });
  const A = r.friends[0].peer;
  await c.social("request", { code }, 403);
  const B = (await a.social()).friends[0].peer;
  await b.social("visit", { peer: A }, 403);
  await b.social("accept", { peer: A }, 403);
  await b.social("candySend", { peer: A }, 403);
  await b.social("candySend", { peer: B }, 403);
  await b.social("candySend", { peer: randomUUID() }, 403);
  await b.social("candyBack", { peer: A }, 400);
  await a.social("accept", { peer: B });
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
  await b.social("remove", { peer: A });
  await b.social("candySend", { peer: A }, 403);
  await a.social("request", { code: (await b.social("code")).code });
  await b.social("accept", { peer: A });
  hour = 14;
  await b.social("candySend", { peer: A }, 429);
  assert.equal((await a.room()).points, 5);
  hour = 15; // Midnight in Korea, still Dec 1 UTC.
  const [fromA, fromB] = await Promise.all([
    a.social("candySend", { peer: B }),
    b.social("candySend", { peer: A }),
  ]);
  assert.ok(fromA.candyHere && fromB.candyHere);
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
  const friends = [];
  for (let i = 2; i <= 10; i++) {
    const u = i === 2 ? c : await member(i);
    const f = await u.social("request", {
      code: (await a.social("code")).code,
    });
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
  await a.social("candySend", { peer: C }, 429);
  assert.equal((await a.social("visit", { peer: C })).candyHere, false);
  await c.social("candySend", { peer: A });
  assert.equal((await a.social()).town.total, 2);
  await a.room(); // Refresh the version after the restored book and subsequent write.
  for (day = 3; day <= 22; day++) {
    await a.room("zero", { day, active: true });
    await b.room("zero", { day, active: true });
  }
  r = await b.social();
  assert.equal(r.town.starters, 2);
  assert.equal(r.town.total, 42);
  assert.equal((await b.room()).owned.filter((n) => n === 155).length, 1);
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
  await b.social("block", { peer: A });
  await a.social("candySend", { peer: B }, 403);
  await b.social("candySend", { peer: A }, 403);
  await a.social("visit", { peer: B }, 403);
  await b.social("visit", { peer: A }, 403);
  assert(!(await a.social()).town.people.some((x) => x.peer === B));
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
