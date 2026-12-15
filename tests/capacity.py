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
 window.fetch=async(url,opt)=>{calls.push(opt.method||'GET');return {ok:true,json:async()=>({ok:true,data:null})}};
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
        """async()=>{resizePayload(49999);window.fetch=async()=>{calls.push('GET');resizePayload(50001);return {ok:true,json:async()=>({ok:true,data:null})}};await pushToGoogleSheet(true)}"""
    )
    assert ev("calls.join()") == "GET"
    print("growth during request PASS")
