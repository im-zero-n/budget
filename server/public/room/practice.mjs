// Owned by a single sample ledger. Only plain data crosses tab changes.
// The practice frame gets no transport, session, storage or account callbacks.
import {
  catalog, defaultRoom, earnedCandy, finishes, gestures, layouts,
  monthGifts, reward, stageGoals, startingItems, villageGift,
} from "./model.mjs";

const lastDay = m => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5), 0)).getUTCDate();
const progress = () => ({ zero: [], paid: [], closed: false });
const goal = n => n * stageGoals.at(-1);
function neighbor(i, name, state = "friend") {
  return {
    name, peer: "sample-" + i, state, joined: i < 3, notes: [], sentKinds: [],
    layout: {
      ...defaultRoom(), ...structuredClone(layouts[i % layouts.length]),
      pet: [6, 2, 9, 4, 12][i % 5], gesture: (i + 2) % gestures.length,
      hat: [38, 11, null][i % 3], coat: i % 2 ? 31 : 30,
      wall: (i + 1) % finishes.wall.length, roof: finishes.roof[(i + 1) % finishes.roof.length],
    },
  };
}

function createState({ month, initial }) {
  const friends = ["다온", "초롱", "모모", "소담", "단비"].map((name, i) => neighbor(i, name));
  friends[0].notes.push({ id: "hello", kind: "note", mine: false, text: "놀러 와 줘서 반가워!" });
  const months = {};
  let points = 0;
  for (const [key, days] of Object.entries(initial)) {
    const zero = [3, 12].filter(d => !days.includes(d));
    const paid = [...new Set([...days, ...zero])];
    months[key] = { ...progress(), zero, paid };
    points += earnedCandy(paid.length);
  }
  return {
    // Use the sample month's last day so closing is always possible.
    today: month + "-" + lastDay(month), months,
    points, history: [["예시 기록으로 모은 별사탕", points]],
    layout: defaultRoom(), owned: [...startingItems], likes: [], scenery: {},
    friends, blocked: [], sequence: friends.length, codeNumber: 1,
    town: { total: goal(4) - 1, starters: 4, today: false },
  };
}

export function practiceSpace(trial, ledger) {
  // Drop references to any previously detached document.
  const s = trial.state = trial.state ? structuredClone(trial.state) : createState(trial);
  const owns = id => s.owned.includes(id);
  const grant = id => { if (!owns(id)) s.owned.push(id); };
  const residents = () => s.friends.filter(f => f.joined);
  const participants = () => 1 + residents().length;
  function contribute() {
    if (!s.town || s.town.today || participants() < 2) return;
    s.town.today = true;
    s.town.starters ??= participants();
    if (++s.town.total >= goal(s.town.starters)) grant(villageGift);
  }
  function credit(label, amount) {
    s.points += amount;
    s.history.unshift([label, amount]);
    s.history = s.history.slice(0, 40);
  }
  const records = m => new Set((ledger.months[m]?.transactions ?? []).map(t => +t.date.slice(-2)));
  function reconcile(m) {
    const p = s.months[m] ??= progress();
    const days = records(m);
    p.zero = p.zero.filter(d => !days.has(d));
    if (m > trial.month) return;
    const before = p.paid.length;
    p.paid = [...new Set([...p.paid, ...days, ...p.zero])];
    if (p.paid.length > before) {
      credit(m + " · 기록", earnedCandy(p.paid.length) - earnedCandy(before));
      contribute();
    }
  }
  const beforeRecords = s.points;
  for (const m of Object.keys(ledger.months)) reconcile(m);

  function call({ action, month = trial.month, day, active, id, layout }) {
    const p = s.months[month] ??= progress();
    switch (action) {
      case "read": break;
      case "zero":
        if (month > trial.month || records(month).has(day) || day < 1 || day > lastDay(month)) throw 400;
        p.zero = p.zero.filter(d => d !== day);
        if (active) p.zero.push(day);
        reconcile(month);
        break;
      case "close":
        if (month > trial.month || !(p.zero.length || records(month).size)) throw 400;
        if (!p.closed) {
          p.closed = true;
          credit(month + " 결산", reward.close);
          grant(monthGifts[+month.slice(5) - 1]);
          if (month.endsWith("-12")) grant(14);
          contribute();
        }
        break;
      case "like":
        s.likes = s.likes.filter(i => i !== id);
        if (active) s.likes.push(id);
        break;
      case "buy":
        if (!owns(id)) {
          const [name, price] = catalog[id];
          if (s.points < price) throw 422;
          credit(name, -price);
          grant(id);
        }
        break;
      case "save": s.layout = structuredClone(layout); break;
      default: throw 400;
    }
    const { today, points, history, owned, likes, scenery } = s;
    const prior = new Date(Date.UTC(+month.slice(0, 4), +month.slice(5) - 2, 1)).toISOString().slice(0, 7);
    return structuredClone({
      today, month, points, history, owned, likes, layout: s.layout,
      scenery: { ...scenery, pending: s.friends.filter(f => f.state === "in" || f.invited).length },
      progress: p, priorZero: s.months[prior]?.zero ?? [], eligible: month <= trial.month,
      activity: { points, today, zero: !!s.months[trial.month]?.zero.includes(+today.slice(-2)) },
    });
  }

  function list() {
    const people = [{ self: true, name: "나", ...s.layout },
      ...residents().filter(f => !f.hidden).map(f => ({ name: f.name, peer: f.peer, ...f.layout }))];
    return structuredClone({
      ...s.scenery, frame: owns(villageGift), blocked: s.blocked,
      town: s.town && { ...s.town, people, full: participants() >= 10 },
      friends: s.friends.filter(f => f.state).map(({ name, peer, state, sent, invited, joined }) =>
        ({ name, peer, state, sent, invited, canInvite: state === "friend" && !joined })),
    });
  }
  function visit(f, { action, body, kind, message }) {
    if (f?.state !== "friend") throw 403;
    const note = (kind, text, mine) =>
      f.notes.unshift({ id: String(++s.sequence), mine, kind, text });
    if (action === "send") {
      if (f.sentKinds.includes(kind)) throw 429;
      f.sentKinds.push(kind);
      note(kind, body, true);
    } else if (action === "erase") {
      f.notes = f.notes.filter(n => n.id !== message);
    } else if (action === "candySend") {
      if (s.candyTo) throw 429;
      s.candyTo = f.peer;
      note("candy", "별사탕 5개를 보냈어요.", true);
    } else if (action === "candyBack") {
      if (s.candyTo !== f.peer || s.replied) throw 429;
      s.replied = true;
      credit(f.name + "님의 선물", 5);
      note("candy", "별사탕 5개를 보냈어요.", false);
    }
    f.notes = f.notes.slice(0, 40);
    return structuredClone({
      name: f.name, layout: f.layout, notes: f.notes, candySent: !!s.candyTo,
      candyHere: s.candyTo === f.peer, canReply: s.candyTo === f.peer && !s.replied,
    });
  }
  function social(input) {
    const { action, peer, sky, season } = input;
    const f = s.friends.find(x => x.peer === peer);
    switch (action) {
      case "list": break;
      // The dot keeps demo codes outside the real friend code alphabet.
      case "myCode": case "rotateCode":
        if (action === "rotateCode") s.codeNumber++;
        return { code: "DEMO." + String(s.codeNumber).padStart(7, "0") };
      case "theme": s.scenery = { season, sky }; break;
      case "practiceIn":
      case "practiceOut":
        s.friends.push(neighbor(++s.sequence, "새 친구 " + s.sequence, action === "practiceIn" ? "in" : "out"));
        break;
      case "accept": f.state = "friend"; break;
      case "invite":
        if (!s.town || f.state !== "friend" || f.joined || participants() >= 10) throw 409;
        f.sent = true;
        break;
      case "simulate":
        if (f.state === "out") f.state = "friend";
        else if (f.sent && participants() < 10) {
          f.sent = false;
          f.joined = true;
        } else throw 409;
        break;
      case "remove":
      case "block":
        f.notes = [];
        f.state = null;
        f.sent = f.invited = false;
        if (action === "block") {
          s.blocked.push({ peer, name: f.name });
          f.hidden = true;
        }
        break;
      case "unblock":
        s.blocked = s.blocked.filter(x => x.peer !== peer);
        f.hidden = false;
        break;
      case "leave":
      case "create":
      case "join": {
        for (const x of s.friends) x.invited = x.joined = x.sent = false;
        s.town = action === "leave" ? null : { total: 0, today: false, starters: null };
        if (action === "join") f.joined = true;
        const host = s.friends.find(x => x.state === "friend");
        if (!s.town && host) host.invited = true;
        break;
      }
      case "decline": f.invited = false; break;
      case "visit": case "send": case "erase": case "candySend": case "candyBack":
        return visit(f, input);
      default: throw 400;
    }
    return list();
  }
  return { call, social, earned: s.points - beforeRecords };
}
