// Synthetic data only. Compare a transaction edit with an otherwise unchanged book.
import {pack,unpack} from '../server/packing.mjs';
import {prepare} from '../server/public/changes.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {performance} from 'node:perf_hooks';
import {PGlite} from '@electric-sql/pglite';
const sample=JSON.parse(readFileSync('tests/preview/sample.json','utf8'));
const db=new PGlite();
await db.exec('create table measurements(id int primary key, data jsonb);');
let seed=383;
const random=()=>((seed=seed*16807%2147483647)/2147483647);
const size=obj=>Buffer.byteLength(JSON.stringify(obj));
const zip=obj=>gzipSync(JSON.stringify(obj),{level:6}).length;
for(const length of [1,12,36,60,120]){
 const {months:examples,...meta}=sample;
 const months={};
 for(let j=0;j<length;j++){
   const month=new Date(Date.UTC(2020,j,1)).toISOString().slice(0,7);
   const source=examples[sample.activeMonth];
   const transactions=Array.from({length:100},(_,i)=>{
    const template=source.transactions[Math.floor(random()*source.transactions.length)];
    return {...template,id:'tx_'+month+'_'+random().toString(36).slice(2),date:month+'-'+String(1+Math.floor(i*28/100)).padStart(2,'0'),
      amount:100*Math.ceil(random()*800),createdAt:Date.UTC(2020,j,1)+Math.floor(random()*2400000000)};
   });
   months[month]={...source,month,label:month,transactions};
   meta.activeMonth=month;
 }
 meta.selectedCompareMonths=null;
 const book={...meta,months};
 const start=performance.now();
 zip(book);
 const ms=performance.now()-start;
 await db.query('insert into measurements values(1,$1)',[JSON.stringify(book)]);
 const stored=(await db.query('select pg_column_size(data) as bytes from measurements')).rows[0].bytes;
 await db.exec('truncate measurements');
 await db.query('insert into measurements select row_number() over (),value from jsonb_each($1::jsonb)',[JSON.stringify({...months,meta})]);
 const split=(await db.query('select sum(pg_column_size(data)) as bytes from measurements')).rows[0].bytes;
 await db.exec('truncate measurements');
 const old=structuredClone(book);
 old.months[meta.activeMonth].transactions.pop();
 const base={body:old,revision:1,binding:'0'.repeat(64),monthWrites:true};
 const request='11111111-1111-4111-8111-111111111111';
 const full=prepare({...base,monthWrites:false},book,request);
 const next=prepare(base,book,request);
 const started=performance.now();
 const packed=await pack(book);
 const packMs=performance.now()-started;
 await db.query('insert into measurements values(1,$1)',[JSON.stringify(packed)]);
 const row=(await db.query('select pg_column_size(data) as bytes,data from measurements')).rows[0];
 assert.deepEqual(await unpack(row.data),book);
 await db.exec('truncate measurements');
 if(length===60||length===120){
   // Include PostgreSQL heap, TOAST and indexes for 20 separate copies.
   await db.exec('create temporary table group_books(owner_id uuid primary key,revision bigint,request_id uuid,body jsonb)');
   await db.query('insert into group_books select gen_random_uuid(),1,gen_random_uuid(),$1::jsonb from generate_series(1,20)',[JSON.stringify(packed)]);
   const sizes=await db.query("select count(*) as accounts,sum(pg_column_size(body)) as payload,pg_total_relation_size('group_books') as allocated from group_books");
   assert.equal(Number(sizes.rows[0].accounts),20);
   console.log(JSON.stringify({months:length,...sizes.rows[0]}));
   await db.exec('drop table group_books');
 }
 const read={binding:base.binding,revision:1,username:'sample',body:book};
 console.log(JSON.stringify({months:length,beforeWrite:size(full),afterWrite:size(next),beforeRead:size(read),afterRead:zip({...read,monthWrites:true}),stored,split:Number(split),packed:row.bytes,dbRead:size(packed),packMs:+packMs.toFixed(1),gzipMs:+ms.toFixed(1)}));
}
await db.close();
