import {writerVersion} from '../server/frame.mjs';
import {prepare} from '../server/public/changes.mjs';
import {unpack} from '../server/packing.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {fixture} from './auth-fixture.mjs';

test('account session binding, retry, concurrent writes and revocation',async t=>{
 const {db,origin,service,close}=await fixture();
 t.after(close);
 const body=JSON.parse(readFileSync('tests/preview/sample.json','utf8'));
 const credentials=username=>({username,password:'test-only-1234'});
 for(const name of ['book_one','book_two']){
   await service.signup({...credentials(name),nickname:'연습',again:credentials(name).password});
 }
 const a=await service.login(credentials('book_one'));
 const b=await service.login(credentials('book_two'));
 const mobile=await service.login(credentials('book_one'));
 async function api(token,data,status=200,writer=writerVersion){
  const res=await fetch(origin+'/api/book',{method:data?'POST':'GET',
   headers:{Origin:origin,...(writer?{'X-Ledger-Writer':writer}:{}),'Content-Type':'application/json',Cookie:'__Host-ledger='+token},body:data?JSON.stringify(data):undefined});
  assert.equal(res.status,status);
  assert.equal(res.headers.get("cache-control"),"no-store");
  return res.json();
 }
 await api('',null,401);
 const {binding,viewKey}=await api(a);
 assert.match(viewKey,/^[a-f0-9]{64}$/);
 assert.equal((await api(mobile)).viewKey,viewKey);
 assert.notEqual((await api(b)).viewKey,viewKey);
 const entry = async token => {
   const r = await fetch(origin + '/share', {headers:{Cookie:'__Host-ledger='+token}});
   assert.equal(r.status,200);
   assert.equal(r.headers.get('set-cookie'),null);
   const html = await r.text();
   for (const secret of [a,b,binding,'book_one','book_two']) assert(!html.includes(secret));
   return html;
 };
 assert.equal(await entry(a),await entry(b));
 Object.assign(body.categories[0],{groupIcon:'cat',itemIcon:'dog',groupOrder:3,defaultBudget:5000});
 const first={expected:0,request:randomUUID(),binding,body};
 await db.exec("update ledger_private.registration set owner_uid=(select uid from ledger_private.members where username='book_two')");
 assert.equal((await api(b)).admin,true);
 await api(b,first,401);
 await api(a,{...first,body:{}},400);
 assert.equal((await api(a,first)).revision,1);
 assert.equal((await api(a,first)).revision,1);
 assert.deepEqual((await api(mobile)).body,body);
 assert.equal((await api(b)).body,null);
 const old=structuredClone(body);
 delete old.categories[0].itemIcon;
 delete old.categories[0].groupOrder;
 old.fixedPlan.expectedIncome=0;
 for(const partial of [false,true]){
   const stale={...first,expected:1,request:randomUUID(),body:old,partial};
   await api(a,stale,409,null);
   await api(a,stale,412,'obsolete');
 }
 const unchanged=await api(mobile);
 assert.equal(unchanged.revision,1);
 assert.deepEqual(unchanged.body,body);
 const writes=[a,mobile].map(async token=>{
  const state=await api(token);
  const res=await fetch(origin+'/api/book',{method:'POST',headers:{Origin:origin,'X-Ledger-Writer':writerVersion,
    'Content-Type':'application/json',Cookie:'__Host-ledger='+token},
    body:JSON.stringify({...first,binding:state.binding,expected:1,request:randomUUID()})});
  return res.status;
 });
 assert.deepEqual((await Promise.all(writes)).sort(),[200,409]);
 await api(a,first,409);
 const base=await api(a);
 const next=structuredClone(body);
 const month=next.months[next.activeMonth];
 month.transactions[0].amount+=50;
 const patch=prepare(base,next,randomUUID());
 assert.equal(patch.partial,true);
 assert.deepEqual(Object.keys(patch.body.months),[next.activeMonth]);
 await api(b,patch,401);
 await api(a,{...patch,body:{...patch.body,categories:patch.body.categories.map(c=>({...c,label:c.label+'!'}))}},409);
 const alien={...patch.body,months:{...patch.body.months,'2030-01':{transactions:[],budgetsById:{}}}};
 await api(a,{...patch,body:alien},409);
 assert.equal((await api(a,patch)).revision,3);
 assert.equal((await api(a,patch)).revision,3);
 await api(a,{...patch,request:randomUUID()},409);
 assert.deepEqual((await api(mobile)).body,next);
 const plain=await fetch(origin+'/api/book',{headers:{Cookie:'__Host-ledger='+a,'Accept-Encoding':'gzip;q=0'}});
 assert.equal(plain.headers.get('content-encoding'),null);
 assert.deepEqual((await plain.json()).body,next);
 const zipped=await fetch(origin+'/api/book',{headers:{Cookie:'__Host-ledger='+a,'Accept-Encoding':'gzip'}});
 assert.equal(zipped.headers.get('content-encoding'),'gzip');
 assert.deepEqual((await zipped.json()).body,next);
 const restored=structuredClone(body);
 delete restored.months[Object.keys(restored.months).find(k=>k!==body.activeMonth)];
 const full=prepare(await api(a),restored,randomUUID());
 assert.equal(full.partial,undefined);
 await api(a,full);
 assert.deepEqual((await api(mobile)).body,restored);
 // A pre-004 row stays readable and must convert via a full, versioned save.
 await db.query('update ledger_private.books set body=$1',[JSON.stringify(body)]);
 const legacy=await api(a);
 assert.deepEqual(legacy.body,body);
 assert.equal(legacy.monthWrites,false);
 const conversion=prepare(legacy,next,randomUUID());
 assert.equal(conversion.partial,undefined);
 await api(a,conversion);
 assert.equal((await api(mobile)).monthWrites,true);
 assert.deepEqual((await api(mobile)).body,next);
 await service.logout(a);
 await api(a,null,401);
 await api(a,first,401);
 await db.exec("update ledger_private.members set active=false where username='book_one'");
 await api(mobile,null,401);
 await assert.rejects(db.transaction(async tx=>{
   await tx.exec('set local role budget_auth_api');
   await tx.exec('select * from ledger_private.books');
 }),/permission denied/);
});

test('never silently substitute missing data on decompression failure',async()=>{
 await assert.rejects(unpack({meta:{},parts:{'2026-01':{bytes:10,data:'broken'}}}));
});
