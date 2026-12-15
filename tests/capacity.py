"""Check A1 boundaries and protect the original sheet without external requests."""

from pathlib import Path
import json, shutil
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=shutil.which("chromium"))
    p = b.new_page(service_workers="block")
    p.route(
        "**/*",
        lambda r: (
            r.fulfill(path=Path(__file__).resolve().parents[1] / "index.html")
            if r.request.url == "https://test.invalid/"
            else (
                r.fulfill(
                    body="window.tailwind={}", content_type="application/javascript"
                )
                if r.request.resource_type == "script"
                else r.abort()
            )
        ),
    )
    p.goto("https://test.invalid/")
    p.evaluate("closeStart()")
    ev = p.evaluate
    ev(
        """()=>{sheetSyncConfig.endpointUrl='https://script.google.com/macros/s/fake/exec';
 sheetSyncConfig.autoSync=true;
 window.calls=[];
 window.resizePayload=n=>{appState.fixedPlan.notesText='한글🌱"';appState.fixedPlan.notesText+='x'.repeat(n-JSON.stringify(buildBackupPayload()).length);renderUnifiedSave()};
 window.saved=null;
 window.fetch=async(url,opt)=>{
   calls.push(opt.method||'GET');
   if(opt.method==='POST')saved=JSON.parse(opt.body).payload;
   return {ok:true,json:async()=>({ok:true,data:saved})};
 };
 }"""
    )
    for n, phrase in [
        (34999, None),
        (35000, "가까워"),
        (44999, "가까워"),
        (45000, "거의"),
        (50000, "거의"),
        (50001, "중단"),
    ]:
        ev("n=>resizePayload(n)", n)
        assert ev("!$('capacity-warning').hidden") == bool(phrase)
        if phrase:
            assert phrase in p.text_content("#capacity-message")
        print(n, "PASS")
    ev("resizePayload(50000)")
    ev("pushToGoogleSheet(true)")
    assert ev("calls.join()") == "GET,POST"
    ev("()=>{calls=[];resizePayload(50001);saveState()}")
    p.wait_for_timeout(1100)
    ev("pushToGoogleSheet(false)")
    ev("pushToGoogleSheet(false,true,true)")
    assert ev(
        "!calls.length&&syncMeta().pending&&JSON.parse(localStorage.getItem(STORAGE_KEY)).fixedPlan.notesText===appState.fixedPlan.notesText"
    )
    print("oversized auto, manual and restore blocked; local retained PASS")
    with p.expect_download() as download:
        p.click("#capacity-export")
    assert json.loads(download.value.path().read_text())["fixedPlan"][
        "notesText"
    ] == ev("appState.fixedPlan.notesText")
    print("file backup PASS")
    ev(
        """async()=>{resizePayload(49999);window.fetch=async()=>{calls.push('GET');resizePayload(50001);return {ok:true,json:async()=>({ok:true,data:saved})}};await pushToGoogleSheet(true)}"""
    )
    assert ev("calls.join()") == "GET" and ev("!syncBlocked && syncMeta().pending")
    print("growth during request PASS")
    ev("""async()=>{
        sheetSyncConfig.endpointUrl='https://script.google.com/macros/s/fake-chunks/exec';
        window.snapshot={ok:true,data:null,storage:'chunks-v2',revision:'a'};
        window.fetch=async(url,opt)=>{
          if(opt.method==='POST'){
            const body=JSON.parse(opt.body);
            if(body.expectedRevision!==snapshot.revision)throw Error('revision missing');
            if(window.race)return {ok:true,json:async()=>({ok:false,error:'CONFLICT'})};
            snapshot={...snapshot,revision:'b',data:body.payload};
          }
          return {ok:true,json:async()=>snapshot};
        };
        await pullFromGoogleSheet(true);
        resizePayload(728024);
        await pushToGoogleSheet(true);
    }""")
    assert ev(
        """sheetLimit()===2000000 && syncMeta().revision==='b' && !syncMeta().pending &&
      JSON.stringify(snapshot.data).length===728024 && $('capacity-warning').hidden"""
    )
    print("multi-cell push and revision PASS")
    ev(
        """async()=>{window.race=true;resizePayload(728025);await pushToGoogleSheet(true)}"""
    )
    assert ev("syncBlocked && syncMeta().pending && !sheetAutoPushTimer")
    ev(
        """async()=>{window.race=false;syncBlocked=false;snapshot.revision='c';await pushToGoogleSheet(true)}"""
    )
    assert ev("syncBlocked && snapshot.revision==='c' && syncMeta().pending")
    print("concurrent POST and changed revision with identical timestamps blocked PASS")
    ev(
        """async()=>{window.fetch=async()=>({ok:true,json:async()=>({ok:true,data:null})});
        await pullFromGoogleSheet(true);}"""
    )
    assert ev("sheetLimit()===50000 && syncBlocked && syncMeta().pending")
    print("legacy downgrade blocked PASS")
