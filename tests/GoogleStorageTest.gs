// 전용 테스트 프로젝트에서 runBudgetStorageTest 한 번 실행. 웹 앱으로 배포하지 마세요.
// 기존 문서 주소를 받지 않습니다. 실행할 때마다 새 테스트 문서 1개를 만듭니다.
function runBudgetStorageTest() {
  const fresh = SpreadsheetApp.create('월간 가계부 저장 테스트 ' + new Date().toISOString());
  const TAB = 'BudgetTrackerChunks';
  const LIMIT = 2000000;
  const WIDTH = 40000;

  function digest_(text) {
    return Utilities.base64EncodeWebSafe(Utilities.computeDigest(
      Utilities.DigestAlgorithm.SHA_256, text, Utilities.Charset.UTF_8));
  }

  function locked_(action) {
    const lock = LockService.getScriptLock();
    lock.waitLock(15000);
    try { return action(fresh); }
    finally { lock.releaseLock(); }
  }

  function legacy_(book) {
    const sheet = book.getSheetByName('BudgetTrackerData');
    const raw = sheet ? sheet.getRange('A1').getValue() : '';
    if (raw !== '') parse_(raw);
    return raw;
  }

  function parse_(text) {
    const data = JSON.parse(text);
    if (!data || !data.months || typeof data.months !== 'object' ||
        Array.isArray(data.months) || !Object.keys(data.months).length) throw Error('INVALID');
    return data;
  }

  // 이미 있는 탭은 덮어쓰지 않습니다.
  function initializeBudget() {
    locked_(book => {
      if (book.getSheetByName(TAB)) throw Error('이미 분할 저장 탭이 있습니다.');
      const legacy = digest_(legacy_(book));
      book.insertSheet(TAB).getRange('A1').setValue(JSON.stringify({
        format:2, legacy, slot:0, revision:Utilities.getUuid()
      }));
      SpreadsheetApp.flush();
    });
  }

  function readParts_(sheet, meta) {
    if (![2,3].includes(meta.slot) || !Number.isInteger(meta.count) ||
        meta.count < 1 || meta.count > Math.ceil(LIMIT / (WIDTH - 1))) throw Error('INVALID');
    const text = sheet.getRange(2, meta.slot, meta.count, 1).getValues().map((row,i) => {
      const prefix = 'J' + i + '|';
      if (typeof row[0] !== 'string' || !row[0].startsWith(prefix)) throw Error('INVALID');
      return row[0].slice(prefix.length);
    }).join('');
    if (text.length !== meta.length || digest_(text) !== meta.hash) throw Error('INVALID');
    return parse_(text);
  }

  function request_(event) {
    let result;
    try {
      result = locked_(book => {
        const sheet = book.getSheetByName(TAB);
        const pointer = sheet.getRange('A1');
        const meta = JSON.parse(pointer.getValue());
        const raw = legacy_(book);
        if (meta.format !== 2 || !meta.revision || meta.legacy !== digest_(raw)) throw Error('INVALID');
        const data = meta.slot === 0 ? (raw ? parse_(raw) : null) : readParts_(sheet,meta);
        if (!event) return {ok:true, storage:'chunks-v2', revision:meta.revision, data};
        const body = JSON.parse(event.postData.contents);
        if (body.expectedRevision !== meta.revision) return {ok:false,error:'CONFLICT'};
        const text = JSON.stringify(body.payload);
        if (text.length > LIMIT) return {ok:false,error:'SIZE_LIMIT'};
        parse_(text);
        const parts = [];
        for (let start = 0; start < text.length;) {
          let end = Math.min(text.length, start + WIDTH);
          const last = text.charCodeAt(end - 1);
          if (last >= 55296 && last <= 56319) end--;
          parts.push(['J' + parts.length + '|' + text.slice(start,end)]);
          start = end;
        }
        const next = {format:2, legacy:meta.legacy, slot:meta.slot === 2 ? 3 : 2,
          revision:Utilities.getUuid(), count:parts.length, length:text.length,
          hash:digest_(text), updatedAt:new Date().toISOString()};
        sheet.getRange(2,next.slot,parts.length,1).setValues(parts);
        SpreadsheetApp.flush();
        readParts_(sheet,next);
        pointer.setValue(JSON.stringify(next));
        SpreadsheetApp.flush();
        return {ok:true, storage:'chunks-v2', revision:next.revision, updatedAt:next.updatedAt};
      });
    } catch (_) { result = {ok:false,error:'STORAGE_CHECK_FAILED'}; }
    return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
  }
  function read(){
    const result=JSON.parse(request_(null).getContent());
    if(!result.ok) throw Error('읽기 실패');
    return result;
  }
  function write(payload,expectedRevision){
    const contents=JSON.stringify({payload,expectedRevision});
    return JSON.parse(request_({postData:{contents}}).getContent());
  }
  initializeBudget();
  const first=read();
  if(first.data!==null)throw Error('빈 시트 검사 실패');
  const sizes=[];
  for(const length of [50001,845112,2000000,1200]){
    const payload={months:{'2026-01':{transactions:[]}},fixedPlan:{notesText:''}};
    const n=length-JSON.stringify(payload).length;
    payload.fixedPlan.notesText='한글🌱'.repeat(Math.floor(n/4))+'x'.repeat(n%4);
    const before=read();
    const start=Date.now();
    const saved=write(payload,before.revision);
    if(!saved.ok)throw Error('저장 실패 '+length);
    const after=read();
    const elapsed=Date.now()-start;
    if(after.revision!==saved.revision || JSON.stringify(after.data)!==JSON.stringify(payload))throw Error('복원 불일치');
    if(write({months:{'2000-01':{transactions:[]}}},before.revision).error!=='CONFLICT')throw Error('버전 충돌 검사 실패');
    const verified=read();
    if(verified.revision!==after.revision || JSON.stringify(verified.data)!==JSON.stringify(payload))throw Error('기존 값 손상');
    sizes.push({length,elapsedMs:elapsed});
  }
  console.log(JSON.stringify({ok:true,sizes}));
}
