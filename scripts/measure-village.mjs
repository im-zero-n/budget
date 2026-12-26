// Offline sizing only. Use the table definitions directly from the pending migrations.
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { defaultRoom, catalog } from "../server/public/room/model.mjs";
const db = new PGlite();
const definitions = (file) =>
  readFileSync("supabase/" + file, "utf8")
    .split("begin;")[1]
    .split("alter table")[0];
await db.exec(`
 create schema ledger_private;
 set search_path=ledger_private,public;
 create table members(uid uuid primary key default gen_random_uuid());
 ${definitions("007_personal_room.sql")}
 ${definitions("008_village.sql")}
 insert into members select gen_random_uuid() from generate_series(1,20);
 insert into towns(total,starters) values (200,10),(200,10);
 create temporary table roster as select uid,row_number() over(order by uid)::int as i from members;
 insert into neighbors(uid,town,joined_at) select uid, t.id,now() from roster
 join (select id,row_number() over(order by id) as num from towns)t on num=(i-1)/10+1;
 insert into pairs(sender,recipient,accepted) select a.uid,b.uid,true from roster a,roster b where a.i<b.i;
`);
const profile = {
  version: 1500,
  start: "2026-01-01",
  points: 340,
  layout: defaultRoom(),
  owned: catalog.map((_, i) => i),
  likes: [20, 33],
  history: Array.from({ length: 40 }, (_, i) => ["월간 기록 " + i, 10]),
  months: Object.fromEntries(
    Array.from({ length: 60 }, (_, i) => [
      new Date(Date.UTC(2026, i, 1)).toISOString().slice(0, 7),
      {
        zero: [1, 14],
        paid: Array.from({ length: 28 }, (_, d) => d + 1),
        excluded: [],
        closed: true,
      },
    ]),
  ),
};
await db.query("insert into personal_rooms select uid,$1::jsonb from members", [
  JSON.stringify(profile),
]);
async function sizes(scenario) {
  const { rows } =
    await db.query(`select relname,pg_total_relation_size(oid)::int as bytes from pg_class
 where relnamespace='ledger_private'::regnamespace and relkind='r' and relname<>'members'`);
  console.log(
    JSON.stringify({
      entries: (await db.query("select count(*)::int as n from greetings")).rows[0].n,
      scenario,
      bytes: rows.reduce((sum, r) => sum + r.bytes, 0),
      tables: rows,
    }),
  );
}
// Estimate retained rows separately from transient space used by updates and vacuum.
await sizes("empty");
for (const pairs of [20, 190]) {
  await db.exec("truncate greetings");
  await db.query(
    `insert into greetings(author,recipient,kind,sent_day,sent_at,body)
     select sender,recipient,'note',date '2026-01-01'+d,date '2026-01-01'+d,repeat('가',50)
     from (select sender,recipient from pairs order by sender,recipient limit $1) p
     cross join generate_series(1,40) d`,
    [pairs],
  );
  await sizes(pairs + " pairs x 40");
}
// Same-day erasures keep limits for notes, cheers and one candy per sender.
await db.exec(`
 insert into greetings(author,recipient,kind,sent_day,sent_at)
 select a.uid,b.uid,k,date '2026-03-01',date '2026-03-01'
 from roster a join roster b on a.uid<>b.uid
 cross join (values ('note'),('cheer'),('candy')) kinds(k)
 where k<>'candy' or b.i=a.i%20+1
`);
await sizes("190 pairs x 40 plus daily limits");
const dir = "server/public/room/";
const files = Object.fromEntries(
  readdirSync(dir).map((f) => [f, gzipSync(readFileSync(dir + f)).length]),
);
console.log(
  JSON.stringify({
    files,
    gzipBytes: Object.values(files).reduce((a, b) => a + b, 0),
  }),
);
await db.close();
