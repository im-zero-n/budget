import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { fixture } from "./auth-fixture.mjs";
import { writerVersion } from "../server/frame.mjs";
import {
  catalog,
  newDisplays,
  names,
  themeRoom,
  tile,
  shopPlacement,
  souvenirs,
  defaultRoom,
  startingItems,
  layouts,
  monthGifts,
  earnedCandy,
  recordProgress,
} from "../server/public/room/model.mjs";
import { validateLayout } from "../server/room.mjs";

test("only complete rooms with owned, compatible, nonoverlapping items can be saved", () => {
  assert.equal(catalog.length, 204);
  assert.equal(earnedCandy(30), 384);
  const valid = (c) => validateLayout(c, startingItems);
  const c = defaultRoom();
  for (const l of layouts) valid({ ...c, ...l });
  for (const override of [
    { pet: 16 },
    { coat: 11 },
    { hat: 38 },
    { pattern: 999 },
    { floor: "url(bad)" },
    { items: [] },
    { items: [...c.items, c.items[0]] },
    { items: [{ id: -1, slot: 90, flip: true }] },
    { items: c.items.filter((p) => p.id !== 16) },
  ]) {
    assert.throws(
      () => valid({ ...c, ...override }),
      { status: 400 },
      JSON.stringify(override).slice(0, 50),
    );
  }
});

test("theme previews dress the saved animal without changing the room or theme", () => {
  const displays = newDisplays();
  const originals = structuredClone(displays);
  const me = { ...defaultRoom(), coat: null, hat: null, gesture: 6 };
  for (const pet of names.keys()) {
    me.pet = pet;
    const saved = structuredClone(me);
    for (const display of displays) {
      for (const alternate of [false, true]) {
        const preview = themeRoom(me, display, alternate);
        assert.equal(preview.pet, pet);
        assert.equal(preview.hat, display.hat);
        assert.equal(preview.gesture, display.gesture);
        assert.equal(preview.coat, (alternate && display.secondCoat) || display.coat);
        assert.deepEqual(preview.items, display.layout.items);
      }
    }
    assert.deepEqual(me, saved);
  }
  assert.deepEqual(displays, originals);
});

test("neighborhood themes display all 36 products in valid, independently purchasable sets", () => {
  const displays = newDisplays().filter((d) =>
    ["#post", "#laundry", "#teahouse", "#citrus", "#station", "#lagoon"].includes(d.route),
  );
  assert.equal(displays.length, 6);
  const ids = displays.flatMap((d) => d.ids);
  assert.deepEqual(
    ids,
    Array.from({ length: 36 }, (_, i) => 168 + i),
  );
  for (const display of displays) {
    const { ids, coat, hat } = display;
    const room = themeRoom(defaultRoom(), display);
    const visible = [...room.items.map((p) => p.id), coat, hat].filter(
      (id) => id !== -1,
    );
    validateLayout(room, visible);
    assert.equal(ids.length, 6);
    for (const id of ids) {
      assert.ok(visible.includes(id));
      assert.ok(
        catalog[id][1] > 0 && !startingItems.includes(id) && !souvenirs.has(id),
      );
      assert.doesNotMatch(tile(id), /undefined|NaN/);
      assert.throws(
        () =>
          validateLayout(
            room,
            visible.filter((i) => i !== id),
          ),
        { status: 400 },
      );
    }
  }
});

test("shop selections are independent, compatible and never silently equip an unowned support", () => {
  const base = defaultRoom();
  const empty = { ...base, items: base.items.filter((p) => p.id === -1) };
  assert.equal(shopPlacement(empty, 23, new Set([23])), null);
  assert.equal(shopPlacement(empty, 23, new Set(startingItems)).support, 16);
  for (const room of [
    base,
    empty,
    ...layouts.map((l) => ({ ...base, ...l })),
  ]) {
    const before = structuredClone(room);
    const stock = new Set(startingItems);
    for (const [id] of catalog.entries()) {
      if (souvenirs.has(id) || [13, 14].includes(id)) continue;
      const trial = shopPlacement(room, id, stock);
      assert.ok(trial, "preview " + id);
      for (const plan of [
        trial,
        ...trial.choices.map(({ i }) => shopPlacement(room, id, stock, i)),
      ]) {
        validateLayout(plan.next, [...stock, id]);
        assert.ok(
          plan.next.items.some((p) => p.id === id) ||
            [plan.next.hat, plan.next.coat].includes(id),
        );
        assert.deepEqual(
          plan.stored,
          room.items
            .filter((p) => !plan.next.items.some((q) => q.id === p.id))
            .map((p) => p.id),
        );
      }
    }
    assert.deepEqual(room, before);
  }
});

test("per-member rewards, concurrent purchase, calendar, backup and privileges", async (t) => {
  const { service, origin, db, close } = await fixture(true, () =>
    Date.UTC(2026, 11, day, 2),
  );
  t.after(close);
  const creds = (username) => ({ username, password: "room-test-password" });
  for (const user of ["room_pc", "room_other"])
    await service.signup({
      ...creds(user),
      again: creds(user).password,
      nickname: "연습",
    });
  async function api(token, path, data, status = 200) {
    const r = await fetch(origin + "/api/" + path, {
      method: data ? "POST" : "GET",
      headers: {
        Origin: origin,
        "X-Ledger-Writer": writerVersion,
        "Content-Type": "application/json",
        Cookie: "__Host-ledger=" + token,
      },
      body: data ? JSON.stringify(data) : undefined,
    });
    assert.equal(
      r.status,
      status,
      path + " " + data?.action + " HTTP " + r.status,
    );
    assert.equal(r.headers.get("cache-control"), "no-store");
    return r.json();
  }
  const a = await service.login(creds("room_pc")),
    b = await service.login(creds("room_other")),
    mobile = await service.login(creds("room_pc"));
  const state = await api(a, "book"),
    other = await api(b, "book"),
    second = await api(mobile, "book");
  assert.equal(state.personalRoom, true);
  let revision = 0,
    current;
  const read = (token = a, binding = state.binding) =>
    api(token, "room", { binding, revision, action: "read" });
  const run = async (action, more = {}, status = 200) => {
    const r = await api(
      a,
      "room",
      {
        binding: state.binding,
        revision,
        version: current?.version,
        action,
        ...more,
      },
      status,
    );
    if (status === 200) current = r;
    return r;
  };
  let day = 1;

  await api("", "room", { action: "read" }, 401);
  await api(
    b,
    "room",
    { action: "read", binding: state.binding, revision },
    401,
  );
  for (const role of [
    "anon",
    "authenticated",
    "service_role",
    "budget_auth_api",
  ]) {
    const {
      rows: [row],
    } = await db.query(
      "select has_table_privilege($1,'ledger_private.personal_rooms','SELECT') as direct,has_function_privilege($1,'ledger_private.room_state(bytea,jsonb)','EXECUTE') as fn",
      [role],
    );
    assert.equal(row.direct, false);
    assert.equal(row.fn, role === "budget_auth_api");
  }
  current = await read();
  assert.equal(current.points, 0);
  await run("zero", { day: 2, active: true }, 400);
  await run("buy", { id: 38, price: 0 }, 422);
  await run("zero", { day, active: true });
  await run("zero", { day, active: true });
  assert.equal(current.points, 10);
  const prev = current.version;
  await run("buy", { id: 38, price: -100 });
  await api(
    mobile,
    "room",
    { action: "buy", binding: second.binding, revision, version: prev, id: 42 },
    409,
  );
  await run("buy", { id: 38 });
  assert.equal(current.points, 0);
  await run("save", { layout: { ...current.layout, hat: 38 } });
  assert.equal((await read(mobile, second.binding)).layout.hat, 38);
  assert.equal((await read(b, other.binding)).layout.hat, 11);
  await run("save", { layout: { ...current.layout, hat: 42 } }, 400);
  await run("buy", { id: monthGifts[11] }, 400);
  await run("close", {}, 400);
  const body = {
    categories: [{ id: "test", label: "식사" }],
    activeMonth: "2026-12",
    fixedPlan: { expectedIncome: 0, breakdownRows: [] },
    months: { "2026-12": { budgetsById: { test: 10000 }, transactions: [] } },
  };
  const rows = body.months["2026-12"].transactions;
  const row = (n) => ({
    date: "2026-12-" + String(n).padStart(2, "0"),
    categoryId: "test",
    id: "id" + n,
    amount: 300,
  });
  const write = async (restore) => {
    const r = await api(a, "book", {
      expected: revision,
      binding: state.binding,
      request: randomUUID(),
      body,
      restore,
    });
    revision = r.revision;
    return r.candyEarned;
  };
  day = 7;
  for (let i = 1; i <= 7; i++) rows.push(row(i));
  assert.equal(await write(false), 81);
  await run("read", { revision: 0 }, 409);
  await run("read");
  assert.equal(current.points, 81);
  assert.deepEqual(current.progress.zero, []);
  await run("zero", { day: 1, active: true }, 400);
  day = 31;
  rows.push(row(8));
  await write(true);
  await run("read");
  assert.equal(current.points, 81);
  await run("close");
  await run("close");
  assert.equal(current.points, 131);
  assert.equal(current.owned.filter((i) => i === monthGifts[11]).length, 1);
  assert.deepEqual((await api(a, "book")).body, body);
  assert.equal((await api(b, "book")).body, null);
  const buy = (token, binding, id) =>
    fetch(origin + "/api/room", {
      method: "POST",
      headers: {
        Origin: origin,
        "Content-Type": "application/json",
        Cookie: "__Host-ledger=" + token,
      },
      body: JSON.stringify({
        binding,
        revision,
        version: current.version,
        action: "buy",
        id,
      }),
    });
  const purchases = await Promise.all([
    buy(a, state.binding, 42),
    buy(mobile, second.binding, 58),
  ]);
  assert.deepEqual(purchases.map((r) => r.status).sort(), [200, 409]);
  assert.equal((await read()).points, 121);
  // Saving, then removing a real expense before reopening the calendar must
  // not silently reactivate the old no-spend marker.
  current = await read();
  await run("zero", { day: 9, active: true });
  rows.push(row(9));
  assert.equal(await write(false), undefined);
  rows.pop();
  assert.equal(await write(false), undefined);
  current = await read();
  assert.deepEqual(current.progress.zero, []);
  const balance = current.points;
  // A separate rewards outage cannot turn a successful book write into a retry.
  await db.exec(
    "revoke execute on function ledger_private.room_state(bytea,jsonb) from budget_auth_api",
  );
  rows.push(row(10));
  assert.equal(await write(false), undefined);
  assert.deepEqual((await api(a, "book")).body, body);
  await db.exec(
    "grant execute on function ledger_private.room_state(bytea,jsonb) to budget_auth_api",
  );
  assert.equal((await read()).points, balance + 10);
  assert.equal((await read()).points, balance + 10);
  // Restore into another account: no transfer of ownership or reward days.
  const copy = await api(b, "book", {
    expected: 0,
    binding: other.binding,
    request: randomUUID(),
    body,
    restore: true,
  });
  const imported = await api(b, "room", {
    binding: other.binding,
    revision: copy.revision,
    action: "read",
  });
  assert.equal(imported.points, 0);
  assert.deepEqual(imported.owned, startingItems);
  assert.equal(imported.progress.closed, false);
  // Start without loading the calendar or room. Only the first saved record
  // for today earns candy, including after removal and re-entry.
  const newcomer = creds("room_new");
  await service.signup({ ...newcomer, again: newcomer.password, nickname: "처음" });
  const c = await service.login(newcomer);
  const fresh = await api(c, "book");
  assert.equal(fresh.activity.points, 0);
  let rev = fresh.revision;
  async function saveNew(transactions) {
    const saved = await api(c, "book", {
      expected: rev, binding: fresh.binding, request: randomUUID(),
      body: { ...body, months: { "2026-12": { budgetsById: { test: 10000 }, transactions } } },
    });
    rev = saved.revision;
    return saved;
  }
  assert.equal((await saveNew([row(30)])).activity.points, 0);
  const first = await saveNew([row(30), row(31)]);
  assert.equal(first.candyEarned, 10);
  assert.equal(first.activity.points, 10);
  assert.equal((await api(c, "book")).activity.points, 10);
  assert.equal((await saveNew([])).activity.points, 10);
  assert.equal((await saveNew([row(31)])).candyEarned, undefined);
  const welcome = await api(c, "room", { binding: fresh.binding, revision: rev, action: "read" });
  assert.equal(welcome.start, "2026-12-31");
  assert.deepEqual(welcome.progress.paid, [31]);
  assert.equal(welcome.points, 10);
  await service.logout(mobile);
  await api(
    mobile,
    "room",
    { action: "read", revision, binding: second.binding },
    401,
  );
});

test("feature defaults to off and requires no database for disabled routes", async (t) => {
  const { server } = await import("../server/http.mjs");
  const origin = "https://ledger.example",
    app = server({ origin });
  await new Promise((resolve) => app.listen(0, "127.0.0.1", resolve));
  t.after(() => app.close());
  const url = "http://127.0.0.1:" + app.address().port;
  for (const route of [
    "/room/index.html",
    "/room/screen.mjs",
    "/room/model.mjs",
    "/room/room.css",
  ]) {
    assert.equal((await fetch(url + route)).status, 403);
  }
  const response = await fetch(url + "/api/room", {
    method: "POST",
    body: "{}",
    headers: { Origin: origin, "Content-Type": "application/json" },
  });
  assert.equal(response.status, 404);
});

test("monthly progress respects enrollment, restored dates and nonconsecutive credits", () => {
  const progress = (paid, start = "2028-02-01", excluded = [], eligible = true) =>
    recordProgress({ month: start.slice(0, 7), start, eligible, progress: { paid, excluded } });
  assert.equal(progress([], "2028-02-23").remaining, 7);
  assert.equal(progress([], "2027-02-23").remaining, null);
  assert.equal(progress([], "2028-02-23", [25]).remaining, null);
  assert.equal(progress([23], "2028-02-23", [23]).remaining, 6);
  assert.equal(progress([], "2028-02-01", [], false).remaining, null);
  assert.equal(progress([1, 3, 5, 7, 9, 13]).remaining, 1);
  for (const count of [7,14,21,28]) {
    const days = Array.from({length:count}, (_,i)=>i+1);
    assert.deepEqual(progress(days), {count, remaining:count===28 ? null : 7, completed:true});
  }
  assert.equal(progress(Array.from({length:29}, (_,i)=>i+1)).remaining, null);
  assert.equal(recordProgress({month:"2026-12",eligible:true,progress:{paid:[1,2,3]}}).remaining,4);
});
