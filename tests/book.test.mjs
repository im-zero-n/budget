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
   await service.signup({...credentials(name),nickname:'연습',invite:(await service.invite()).split('=').at(-1)});
 }
 const a=await service.login(credentials('book_one'));
 const b=await service.login(credentials('book_two'));
 const mobile=await service.login(credentials('book_one'));
 async function api(token,data,status=200){
  const res=await fetch(origin+'/api/book',{method:data?'POST':'GET',
   headers:{Origin:origin,'Content-Type':'application/json',Cookie:'__Host-ledger='+token},body:data?JSON.stringify(data):undefined});
  assert.equal(res.status,status);
  return res.json();
 }
 await api('',null,401);
 const {binding}=await api(a);
 const first={expected:0,request:randomUUID(),binding,body};
 await api(b,first,401);
 await api(a,{...first,body:{}},400);
 assert.equal((await api(a,first)).revision,1);
 assert.equal((await api(a,first)).revision,1);
 assert.deepEqual((await api(mobile)).body,body);
 assert.equal((await api(b)).body,null);
 const writes=[a,mobile].map(async token=>{
  const state=await api(token);
  const res=await fetch(origin+'/api/book',{method:'POST',headers:{Origin:origin,
    'Content-Type':'application/json',Cookie:'__Host-ledger='+token},
    body:JSON.stringify({...first,binding:state.binding,expected:1,request:randomUUID()})});
  return res.status;
 });
 assert.deepEqual((await Promise.all(writes)).sort(),[200,409]);
 await api(a,first,409);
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
