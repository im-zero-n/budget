import { createHash, randomUUID } from "node:crypto";
import { bookSession } from "./book.mjs";
import { Rejected } from "./accounts.mjs";

const verify = (valid, status = 400) => {
  if (!valid) throw new Rejected(status);
};
const uuid = (x) =>
  typeof x === "string" &&
  /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(x);
const digest = (s) => createHash("sha256").update(s).digest("hex");
const greetings = {
  cheer: ["오늘도 수고했어!", "늘 응원할게", "따뜻한 하루 보내!"],
};
const peerActions = [
  "accept",
  "remove",
  "block",
  "unblock",
  "invite",
  "join",
  "decline",
  "visit",
  "candySend",
  "send",
  "erase",
];
const verbs = [
  "list",
  "request",
  "myCode",
  "rotateCode",
  "create",
  "leave",
  "theme",
  ...peerActions,
];
async function invoke(tx, t, verb, args, date) {
  const {
    rows: [{ r }],
  } = await tx.query("select ledger_private.social_action($1,$2,$3,$4) r", [
    bookSession(t).digest,
    verb,
    JSON.stringify(args),
    date,
  ]);
  if (r?.status) throw new Rejected(r.status);
  return r;
}
export const participate = (tx, t, day, revision, event = "record") =>
  invoke(tx, t, "earn", { revision, event }, day);
export const entitlements = async (tx, t, day, inboxRevision) => {
  const scenery = await invoke(tx, t, "entitled", {}, day);
  // "list" enrolls first-time visitors. Only use it for existing neighbors.
  if (inboxRevision !== undefined && Object.hasOwn(scenery, "frame")) {
    const { friends } = await invoke(tx, t, "list", { revision: inboxRevision }, day);
    scenery.pending = friends.filter(f => f.state === "in" || f.invited).length;
  }
  return scenery;
};

export async function village(db, t, input, clock, friendCode) {
  const { binding, action, revision, peer, kind, body, message, season, sky } =
    input;
  verify(binding === bookSession(t).binding, 401);
  verify(
    verbs.includes(action) && Number.isSafeInteger(revision) && revision >= 0,
  );
  const args = { revision };
  const ownCode = action === "myCode" || action === "rotateCode";
  if (peerActions.includes(action)) {
    verify(uuid(peer));
    args.peer = peer;
  }
  if (action === "request" || action === "rotateCode") {
    verify(typeof input.code === "string" && /^[\w-]{12}$/.test(input.code));
    if (action === "request") args.hash = digest(input.code);
    else args.expected = digest(input.code);
  }
  if (ownCode) {
    args.nonce = randomUUID();
    args.hash = digest(friendCode(args.nonce));
  }
  if (action === "theme") {
    verify(
      Number.isInteger(season) &&
        season >= 0 &&
        season < 4 &&
        Number.isInteger(sky) &&
        sky >= 0 &&
        sky < 5,
    );
    Object.assign(args, { season, sky });
  }
  if (action === "candySend") {
    verify(
      Object.keys(input).every((key) =>
        ["action", "binding", "revision", "peer"].includes(key),
      ),
    );
  }
  if (action === "send") {
    verify(
      typeof body === "string" &&
        body.trim() &&
        body.length <= 50 &&
        !/[<>\p{Cc}\p{Cf}]|:\/\/|www\.|[^\s.]+\.[a-z]{2,}\b/iu.test(body),
    );
    verify(
      kind === "note" ||
        (Object.hasOwn(greetings, kind) && greetings[kind].includes(body)),
    );
    Object.assign(args, { kind, body: body.trim() });
  }
  if (action === "remove" || action === "block") {
    verify(uuid(input.link));
    args.link = input.link;
  }
  if (action === "erase") {
    verify(uuid(message));
    args.message = message;
  }
  const day = new Date(clock() + 9 * 3600000).toISOString().slice(0, 10);
  return db.transaction(async (tx) => {
    const data = await invoke(tx, t, action, args, day);
    if (!ownCode) return data;
    verify(uuid(data.nonce), 503);
    const code = friendCode(data.nonce);
    verify(digest(code) === data.hash, 503);
    return { code };
  });
}
