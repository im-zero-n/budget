import { Rejected } from "./accounts.mjs";
import { book, bookSession } from "./book.mjs";
import {
  catalog,
  defaultRoom,
  startingItems,
  monthGifts,
  earnedCandy,
  reward,
  finishes,
  wearable,
  kind,
  place,
  conflicts,
  gestures,
  names,
  souvenirs,
  villageGift,
} from "./public/room/model.mjs";

function check(valid, status = 400) {
  if (!valid) throw new Rejected(status);
}
const index = (i, array) => Number.isInteger(i) && i >= 0 && i < array.length;
const dayInKorea = (clock) =>
  new Date(clock() + 9 * 3600000).toISOString().slice(0, 10);
const daysIn = (m) =>
  new Date(Date.UTC(+m.slice(0, 4), +m.slice(5), 0)).getUTCDate();
const dateOf = (m, d) => m + "-" + String(d).padStart(2, "0");
const chargeable = (id) =>
  index(id, catalog) &&
  catalog[id][1] > 0 &&
  !souvenirs.has(id) &&
  !startingItems.includes(id);
const emptyMonth = () => ({ zero: [], paid: [], excluded: [], closed: false });
const newProfile = () => ({
  version: 0,
  points: 0,
  owned: [...startingItems],
  likes: [],
  layout: defaultRoom(),
  months: {},
  history: [],
});

export function validateLayout(c, owned) {
  check(
    c &&
      index(c.pet, names) &&
      index(c.gesture, gestures) &&
      index(c.wall, finishes.wall) &&
      index(c.pattern, finishes.pattern),
  );
  check(finishes.floor.includes(c.floor) && finishes.roof.includes(c.roof));
  for (const k of ["hat", "coat"])
    check(c[k] === null || (owned.includes(c[k]) && wearable(c[k]) === k));
  check(Array.isArray(c.items) && c.items.length <= 40);
  const seen = new Set();
  const items = c.items.map((p) => {
    check(
      p &&
        Number.isInteger(p.id) &&
        !seen.has(p.id) &&
        Number.isInteger(p.slot) &&
        typeof p.flip === "boolean",
    );
    check(p.id === -1 || (owned.includes(p.id) && !wearable(p.id)));
    seen.add(p.id);
    return { id: p.id, slot: p.slot, flip: p.flip };
  });
  check(seen.has(-1));
  // Check supports before attached objects so a malformed parent can never be dereferenced.
  for (const p of [...items].sort(
    (a, b) =>
      Number(["소파", "선반", "책상"].includes(kind(a.id))) -
      Number(["소파", "선반", "책상"].includes(kind(b.id))),
  )) {
    check(place({ items }, p));
  }
  for (const p of items)
    check(!conflicts({ items }, p.id, place({ items }, p)).length);
  const { wall, pattern, roof, floor, pet, gesture, hat, coat } = c;
  return { wall, pattern, roof, floor, pet, gesture, hat, coat, items };
}

async function profile(tx, token, data = null) {
  const { digest } = bookSession(token);
  const {
    rows: [{ r }],
  } = await tx.query("select ledger_private.room_state($1,$2) r", [
    digest,
    data ? JSON.stringify(data) : null,
  ]);
  if (r.status) throw new Rejected(r.status);
  return r;
}
const recorded = (body, m) =>
  new Set((body?.months[m]?.transactions || []).map((t) => +t.date.slice(-2)));
function credit(p, label, amount) {
  p.points += amount;
  p.history.unshift([label, amount]);
  p.history.length = Math.min(40, p.history.length);
}
function reconcile(p, m, records, today) {
  const s = (p.months[m] ??= emptyMonth());
  s.zero = s.zero.filter((d) => !records.has(d));
  const n = s.paid.length;
  for (const d of [...records, ...s.zero]) {
    const date = dateOf(m, d);
    if (
      date >= p.start &&
      date <= today &&
      !s.excluded.includes(d) &&
      !s.paid.includes(d)
    )
      s.paid.push(d);
  }
  if (s.paid.length > n)
    credit(
      p,
      m + " · " + (s.paid.length - n) + "일 기록",
      earnedCandy(s.paid.length) - earnedCandy(n),
    );
  return s;
}

// Only the account owner receives this compact snapshot, never a visitor.
function activity(p, today) {
  const periods = Object.keys(p.months).sort().reverse();
  const latest = periods.find(m => p.months[m].paid.length);
  const current = p.months[today.slice(0, 7)];
  return {
    today, points: p.points, version: p.version,
    zero: !!current?.zero.includes(Number(today.slice(-2))),
    last: latest ? dateOf(latest, Math.max(...p.months[latest].paid)) : null,
  };
}
export async function bookActivity(db, token, clock) {
  const row = await profile(db, token);
  return activity(row.profile ?? newProfile(), dayInKorea(clock));
}

// After the ledger commit, reconcile just the submitted months. A failed secondary
// update must not turn an acknowledged book save into a retry of the same write.
export async function savedDays(db, t, write, revision, clock, participate) {
  return db.transaction(async (tx) => {
    const row = await profile(tx, t),
      p = row.profile ?? newProfile();
    if (row.revision !== revision) return;
    if (p.lastRevision === revision) return { activity: activity(p, dayInKorea(clock)) };
    const today = dayInKorea(clock),
      current = today.slice(0, 7),
      points = p.points;
    // A budget edit or historical entry alone doesn't enroll or back-credit an account.
    if (!p.start) {
      const day = Number(today.slice(-2));
      if (!recorded(write.body, current).has(day) || p.months[current]?.excluded.includes(day))
        return { activity: activity(p, today) };
      p.start = today;
    }
    for (const m of Object.keys(write.body.months)) {
      if (p.months[m] || (m >= p.start.slice(0, 7) && m <= current))
        reconcile(p, m, recorded(write.body, m), today);
    }
    if (
      !write.partial ||
      (p.lastRevision === revision - 1 && p.checked === today)
    ) {
      p.lastRevision = revision;
      p.checked = today;
    }
    p.version++;
    await profile(tx, t, p);
    if (participate && p.points > points)
      await participate(tx, t, today, revision);
    return { activity: activity(p, today), ...(p.points > points ? { candyEarned: p.points - points } : {}) };
  });
}

// Only explicit restores enter this path. The restored dates must not issue currency.
export function restoreBook(db, t, write, clock) {
  return db.transaction(async (tx) => {
    check(!write.partial);
    const result = await book(tx, t, write);
    const p = (await profile(tx, t)).profile ?? newProfile();
    const current = dayInKorea(clock).slice(0, 7);
    for (const m of Object.keys(write.body.months)) {
      if (m < current && (!p.start || m < p.start.slice(0, 7))) continue;
      const dates = recorded(write.body, m);
      if (!dates.size) continue;
      const s = (p.months[m] ??= emptyMonth());
      s.excluded = [...new Set([...s.excluded, ...dates])];
      s.zero = s.zero.filter((d) => !dates.has(d));
    }
    p.version++;
    await profile(tx, t, p);
    return { ...result, activity: activity(p, dayInKorea(clock)) };
  });
}

export function personalRoom(db, t, input, clock, social) {
  return db.transaction(async (tx) => {
    check(input.binding === bookSession(t).binding, 401);
    const row = await profile(tx, t);
    check(input.revision === row.revision, 409);
    const p = row.profile ?? newProfile();
    const before = JSON.stringify(p);
    const today = dayInKorea(clock),
      current = today.slice(0, 7);
    const { action, id } = input;
    const oldBalance = p.points;
    const m = input.month || current;
    check(typeof m === "string" && /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(m));
    // After syncing a saved book, shopping and decorating only need the locked revision.
    const refresh = p.lastRevision !== row.revision || p.checked !== today;
    const needsBook =
      refresh ||
      action === "zero" ||
      action === "close" ||
      (m !== current && !Object.hasOwn(p.months, m));
    const ledger = needsBook ? await book(tx, t) : {};
    check(
      m === current ||
        Object.hasOwn(ledger.body?.months || {}, m) ||
        Object.hasOwn(p.months, m),
    );
    if (action !== "read") check(input.version === p.version, 409);
    p.start ??= today;
    // Catch up once per saved revision, including a previous month first opened after midnight.
    if (refresh) {
      for (const key of Object.keys(ledger.body?.months || {})) {
        if (
          Object.hasOwn(p.months, key) ||
          (key >= p.start.slice(0, 7) && key <= current)
        )
          reconcile(p, key, recorded(ledger.body, key), today);
      }
      p.lastRevision = ledger.revision;
      p.checked = today;
    }
    const records = recorded(ledger.body, m);
    const s = p.months[m] ?? emptyMonth();
    const eligible = m >= p.start.slice(0, 7) && m <= current;
    const syncedBalance = p.points;
    switch (action) {
      case "read":
        break;
      case "zero": {
        const d = input.day;
        check(
          Number.isInteger(d) &&
            d >= 1 &&
            d <= daysIn(m) &&
            dateOf(m, d) <= today &&
            !records.has(d) &&
            typeof input.active === "boolean",
        );
        p.months[m] = s;
        s.zero = s.zero.filter((n) => n !== d);
        if (input.active) s.zero.push(d);
        reconcile(p, m, records, today);
        break;
      }
      case "close":
        check(eligible && dateOf(m, daysIn(m)) <= today && s.paid.length > 0);
        if (!s.closed) {
          check(s.paid.some((d) => records.has(d) || s.zero.includes(d)));
          s.closed = true;
          credit(p, m + " 결산", reward.close);
          const gift = monthGifts[+m.slice(5) - 1];
          if (!p.owned.includes(gift)) p.owned.push(gift);
          if (m.endsWith("-12") && !p.owned.includes(14)) p.owned.push(14);
        }
        break;
      case "save":
        p.layout = validateLayout(input.layout, p.owned);
        break;
      case "like":
        check(
          (chargeable(id) || startingItems.includes(id)) &&
            typeof input.active === "boolean",
        );
        p.likes = p.likes.filter((i) => i !== id);
        if (input.active) p.likes.push(id);
        break;
      case "buy":
        check(chargeable(id));
        if (!p.owned.includes(id)) {
          const [label, price] = catalog[id];
          check(p.points >= price, 422);
          credit(p, label, -price);
          p.owned.push(id);
        }
        break;
      default:
        throw new Rejected();
    }
    let scenery;
    if (social) {
      if (
        syncedBalance > oldBalance ||
        ((action === "zero" || action === "close") && p.points > syncedBalance)
      )
        await social.participate(
          tx,
          t,
          today,
          row.revision,
          p.points > syncedBalance ? "manual" : "record",
        );
      const inbox = action === "read" && input.inbox === true;
      scenery = await social.entitlements(tx, t, today, inbox ? row.revision : undefined);
      if (scenery.frame && !p.owned.includes(villageGift))
        p.owned.push(villageGift);
    }
    if (JSON.stringify(p) !== before) {
      p.version++;
      await profile(tx, t, p);
    }
    const { months, ...result } = p;
    const prior = new Date(Date.UTC(+m.slice(0, 4), +m.slice(5) - 2, 1)).toISOString().slice(0, 7);
    const priorZero = p.months[prior]?.zero ?? [];
    return { ...result, scenery, today, month: m, priorZero, progress: s, eligible, activity: activity(p, today) };
  });
}
