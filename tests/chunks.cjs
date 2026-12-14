// Run the exact template in the app against in-memory Apps Script services.
const fs = require('node:fs');
const vm = require('node:vm');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const html = fs.readFileSync(__dirname + '/../index.html','utf8');
const code = html.split('const CHUNK_SCRIPT_TEMPLATE = `')[1].split('`;')[0];
let locked = false, fault = '';
const cells = new Map();
const old = JSON.stringify({months:{'2026-01':{}},note:'구버전'});
const tab = {
  getRange(row,col,n) {
    assert(locked);
    if(row === 'A1') return {
      getValue:()=>cells.get('head'),
      setValue:value=>{
        if(fault==='pointer') throw Error();
        cells.set('head',value);
      }
    };
    assert.equal(row,2);
    return {
      getValues:()=>Array.from({length:n},(_,i)=>[cells.get(col+'-'+i)]),
      setValues:rows=>rows.forEach(([s],i)=>{
        assert(s.length<=50000 && s.startsWith('J') && Buffer.from(s).toString()===s);
        cells.set(col+'-'+i, fault==='bad' ? s+'x' : s);
        if(fault==='partial') throw Error();
      })
    };
  }
};
let legacy=old, created=false;
const book={
  getSheetByName:name=>name==='BudgetTrackerData'?{getRange:()=>({getValue:()=>legacy})}:created?tab:null,
  insertSheet:()=>{created=true;return tab}
};
const ctx={
  SpreadsheetApp:{openById:()=>book,flush:()=>assert(locked)},
  Utilities:{getUuid:crypto.randomUUID, DigestAlgorithm:{},Charset:{},
    computeDigest:(_,text)=>crypto.createHash('sha256').update(text).digest(),
    base64EncodeWebSafe:b=>b.toString('base64url')},
  ContentService:{MimeType:{},createTextOutput:s=>({setMimeType:()=>JSON.parse(s)})},
  LockService:{getScriptLock:()=>({waitLock:()=>{assert(!locked);locked=true},releaseLock:()=>{locked=false}})}
};
vm.runInNewContext(code,ctx);
const get=ctx.doGet;
const put=(payload,expectedRevision)=>ctx.doPost({postData:{contents:JSON.stringify({payload,expectedRevision})}});
if(process.argv.includes('--smoke')){
  legacy='';
  const smoke=fs.readFileSync(__dirname+'/GoogleStorageTest.gs','utf8');
  let count=0, summary;
  vm.runInNewContext(smoke+';runBudgetStorageTest()',{
    ...ctx,
    SpreadsheetApp:{create:()=>{count++;return book},flush:ctx.SpreadsheetApp.flush},
    ContentService:{MimeType:{},createTextOutput:s=>({setMimeType:()=>({getContent:()=>s})})},
    console:{log:line=>{summary=JSON.parse(line)}}
  });
  assert.equal(count,1);
  assert(summary.ok && summary.sizes.length===4);
  console.log('offline rehearsal of GoogleStorageTest.gs PASS');
} else if(process.argv.includes('--serve')){
  // JSON lines over a private pipe, never a network listener.
  legacy='';
  ctx.initializeBudget();
  require('node:readline').createInterface({input:process.stdin}).on('line',line=>{
    const result=line==='GET'?get():ctx.doPost({postData:{contents:line}});
    console.log(JSON.stringify({result,meta:JSON.parse(cells.get('head'))}));
  });
} else {
  assert.equal(get().ok,false);
  ctx.initializeBudget();
  assert.throws(ctx.initializeBudget);
  assert.deepEqual(get().data,JSON.parse(old));
  const data={months:{'2026-12':{}},note:''};
  const fill=n=>{data.note='';data.note='한'.repeat(n-JSON.stringify(data).length)};
  const base=get().revision;
  assert.equal(put(data).error,'CONFLICT');
  data.note='a'.repeat(39999-JSON.stringify(data).indexOf('""')-1)+'💸=1+2\n한글';
  assert(put(data,base).ok);
  assert.equal(put(JSON.parse(old),base).error,'CONFLICT');
  assert.deepEqual(get().data,data);
  for(const n of [39999,40000,40001,50000,50001,146780,728024,2000000,2000001,100]){
    fill(n);
    const before=get();
    const res=put(data,before.revision);
    if(n>2000000){assert.equal(res.error,'SIZE_LIMIT');assert.deepEqual(get(),before)}
    else {assert(res.ok);assert.deepEqual(get().data,data)}
    console.log(n,'PASS');
  }
  fill(100000);
  const before=get();
  for(fault of ['partial','bad','pointer']){
    assert(!put(data,before.revision).ok);
    assert.deepEqual(get(),before);
  }
  fault='';
  assert(put(data,before.revision).ok);
  const key=JSON.parse(cells.get('head')).slot+'-1';
  const original=cells.get(key);
  for(const corrupt of [null,original+'x',original.replace('J1','J3')]){
    cells.set(key,corrupt);
    assert(!get().ok && !put(data,before.revision).ok);
  }
  cells.set(key,original);
  assert.deepEqual(get().data,data);
  legacy=JSON.stringify(data);
  assert(!get().ok);
  legacy=old;
  assert(get().ok && !locked);
  console.log('legacy, locking, stale writer, partial write, checksum, marker, damaged chunks PASS');
}
