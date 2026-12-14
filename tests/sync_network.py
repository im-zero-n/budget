"""Offline changes, retries, cancellation and explicit disconnect. No external requests."""

from pathlib import Path
from playwright.sync_api import sync_playwright
import shutil

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=shutil.which("chromium"))
    c = b.new_context(service_workers="block")
    p = c.new_page()
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.set_default_timeout(6000)
    calls = []

    def route(r):
        url = r.request.url
        if url == "https://test.invalid/":
            r.fulfill(path=Path(__file__).resolve().parents[1] / "index.html")
        elif r.request.resource_type == "script":
            r.fulfill(body="window.tailwind={}", content_type="application/javascript")
        else:
            if "script.google.com" in url:
                calls.append("external")
            r.abort()

    c.route("**/*", route)
    p.goto("https://test.invalid/")
    ev = p.evaluate

    def check(label, expr):
        assert ev(expr), (label, errors)
        print("PASS", label)

    ev("""()=>{
  window.target='https://script.google.com/macros/s/fake-1/exec';
  persistSheetChoice({endpointUrl:target,autoSync:true,lastSyncedAt:''});
  updateSheetSyncUI();
  window.remote=null;window.requests=[];window.mode='ok';window.rev=1;
  window.fetch=async (url,opt)=>{
    requests.push(opt.method||'GET');
    if(opt.credentials!=='omit'||opt.referrerPolicy!=='no-referrer')throw Error('privacy');
    if(mode==='timeout')return new Promise((_,reject)=>opt.signal.addEventListener('abort',()=>reject(Error('timeout'))));
    if(mode==='fail')throw Error('failed');
    if(mode==='late')await new Promise(r=>window.release=r);
    if(mode==='missing')return {ok:true,json:async()=>({ok:true,data:null})};
    if(mode==='invalid')return {ok:true,json:async()=>({ok:true,data:{}})};
    if(opt.method==='POST'){
      remote=JSON.parse(opt.body).payload; rev++;
      if(mode==='lost')throw Error('lost');
    }
    return {ok:true,json:async()=>({ok:true,data:structuredClone(remote),storage:'chunks-v2',revision:String(rev)})};
  };
  window.edit=note=>{appState.fixedPlan.notesText=note;saveState();};
 }""")
    check(
        "reject wrong host and nested paths",
        """!isValidAppsScriptUrl(target.replace('google.com','google.com.invalid'))&&!isValidAppsScriptUrl(target.replace('fake-1','a/../b'))""",
    )
    ev(
        """async()=>{mode='timeout';try{await requestSheetJson(target,{},20)}catch(e){window.timeoutChecked=true}}"""
    )
    check("timeout releases request", "timeoutChecked&&!sheetRequests.size")
    ev(
        """()=>{mode='ok';requests=[];Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>window.net});window.net=false;window.dispatchEvent(new Event('offline'));edit('offline');renderUnifiedSave()}"""
    )
    check(
        "offline edit retained",
        """syncMeta().pending&&!requests.length&&!sheetAutoPushTimer&&$('save-indicator').textContent.includes('오프라인')""",
    )
    ev("()=>{net=true;window.dispatchEvent(new Event('online'))}")
    p.wait_for_function("!syncBusy&&!syncMeta().pending")
    check(
        "reconnect preflight and one write",
        "requests.join()==='GET,POST'&&remote.fixedPlan.notesText==='offline'",
    )
    ev(
        """async()=>{requests=[];mode='lost';edit('lost response');await pushToGoogleSheet(true);mode='ok';await pushToGoogleSheet(true)}"""
    )
    check(
        "lost response no duplicate write",
        """requests.join()==='GET,POST,GET'&&!syncMeta().pending&&!syncStatusError""",
    )
    ev(
        """async()=>{mode='fail';requests=[];edit('retry me');for(let i=0;i<4;i++)await pushToGoogleSheet(true)}"""
    )
    check(
        "bounded retries",
        "syncRetries===3&&requests.length===4&&!sheetAutoPushTimer&&syncMeta().pending",
    )
    ev("""async()=>{mode='invalid';await pullFromGoogleSheet(true)}""")
    check(
        "invalid read blocked",
        "syncBlocked&&syncMeta().pending&&appState.fixedPlan.notesText==='retry me'",
    )
    ev(
        """()=>{mode='ok';requests=[];syncBlocked=false;sheetSyncConfig.autoSync=false;net=false;window.dispatchEvent(new Event('offline'));edit('manual');net=true;window.dispatchEvent(new Event('online'))}"""
    )
    check(
        "disabled stays disabled",
        "!sheetAutoPushTimer&&!requests.length&&syncMeta().pending",
    )
    ev(
        """async()=>{sheetSyncConfig.autoSync=true;mode='missing';requests=[];await pushToGoogleSheet(true)}"""
    )
    check(
        "previously saved record missing",
        "syncBlocked&&syncMeta().pending&&requests.join()==='GET'",
    )
    ev("()=>{mode='ok';syncBlocked=false}")
    ev(
        """()=>{sheetSyncConfig.autoSync=true;edit('cancel');$('disconnect-sheet').click();$('common-confirm-cancel').click()}"""
    )
    check(
        "cancel preserves pending timer",
        "!!sheetAutoPushTimer&&sheetSyncConfig.endpointUrl===target",
    )
    ev(
        """()=>{window.local=localStorage.getItem(STORAGE_KEY);$('disconnect-sheet').click();$('common-confirm-ok').click()}"""
    )
    p.wait_for_function("!sheetSyncConfig.endpointUrl")
    check(
        "disconnect retains ledger and stops pending write",
        """!sheetAutoPushTimer&&localStorage.getItem(STORAGE_KEY)===local&&!readPersistedSheetUrl()&&!loadSheetConfig().autoSync&&!localStorage.getItem(SHEET_CONFIG_BACKUP_KEY)""",
    )
    ev("localStorage.setItem(SHEET_CONFIG_BACKUP_KEY,target)")
    p.reload()
    check(
        "stale backup ignored on reload",
        "!sheetSyncConfig.endpointUrl&&!syncBusy&&appState.fixedPlan.notesText==='cancel'",
    )
    assert not calls
    ev(
        """()=>{window.target='https://script.google.com/macros/s/fake-1/exec';persistSheetChoice({endpointUrl:target,autoSync:true,lastSyncedAt:''});
 window.fetch=async()=>{await new Promise(r=>window.release=r);return {ok:true,json:async()=>({ok:true,data:createSampleState()})}};
 void pullFromGoogleSheet(true)}"""
    )
    p.wait_for_function("!!window.release")
    other = c.new_page()
    other.goto("https://test.invalid/")
    other.evaluate(
        """()=>{localStorage.setItem(SHEET_CONFIG_KEY,JSON.stringify({disconnected:true,endpointUrl:'',autoSync:false,lastSyncedAt:''}))}"""
    )
    p.wait_for_function("!sheetSyncConfig.endpointUrl")
    ev("release()")
    p.wait_for_function("!syncBusy")
    check(
        "late response after cross-tab disconnect ignored",
        """appState.fixedPlan.notesText==='cancel'&&!syncStatusError&&!sheetSyncConfig.endpointUrl&&!sheetRequests.size""",
    )
    assert not errors, errors
    b.close()
