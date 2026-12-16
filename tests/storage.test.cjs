const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const {createBrowserStorage,createLedgerWriter} = vm.runInNewContext(
  fs.readFileSync('src/ledger-storage.js','utf8')+'\n({createBrowserStorage,createLedgerWriter})');
function fixture(){
  const map=new Map();
  const host={name:'',localStorage:{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}};
  const storage=createBrowserStorage(host,()=>false);
  return {map,host,storage};
}
test('strict failure never promotes an unverified restore',()=>{
  const {host,storage}=fixture();
  assert.equal(storage.write('a','old',true),'durable');
  host.localStorage.setItem=()=>{};
  assert.equal(storage.write('a','new',true),false);
  assert.equal(storage.read('a'),'old');
  assert.equal(storage.write('a','pending'),'temporary');
  assert.equal(storage.read('a'),'pending');
  assert.equal(storage.durableRead('a'),'old');
});
test('memory-only write wins until durable retry',()=>{
  const {host,storage}=fixture();
  const saved=host.localStorage;
  Object.freeze(host.localStorage);
  host.localStorage=null;
  Object.defineProperty(host,'name',{get(){throw Error('blocked')}});
  assert.equal(storage.write('key','new'),'memory');
  assert.equal(storage.read('key'),'new');
  host.localStorage=saved;
  assert.equal(storage.write('key','new'),'durable');
  assert.equal(storage.isVolatile('key'),false);
});
test('isolated preview cannot touch host or send writes',()=>{
  const isolated=()=>true;
  const storage=createBrowserStorage(new Proxy({},{get:assert.fail}),isolated);
  assert.equal(storage.read('a'),null);
  assert.equal(storage.write('a','new',true),false);
  createLedgerWriter({storage,key:'a',isolated,report:assert.fail,sync:assert.fail})({});
});
test('view changes stay local, edited ledger reaches sync once after persistence',()=>{
  const {storage}=fixture(),calls=[];
  const writer=createLedgerWriter({storage,key:'a',isolated:()=>false,report:r=>calls.push(r),
    sync:opts=>calls.push([opts.immediateSheetSync,storage.read('a')])});
  writer({n:1},{localOnly:true});writer({n:2},{immediateSheetSync:true});
  assert.deepEqual(calls,['durable','durable',[true,'{"n":2}']]);
});
test('disconnect does not delete ledger or revive a saved address',()=>{
  const {storage,host,map}=fixture();
  storage.write('ledger','v1');storage.write('backup','old');map.clear();
  storage.disconnected('cfg','backup','off');
  const reopened=createBrowserStorage(host,()=>false);
  assert.equal(reopened.read('cfg'),'off');
  assert.equal(reopened.read('ledger'),'v1');
  assert.equal(reopened.read('backup'),null);
});
