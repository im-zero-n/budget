"""Exercise the sandbox with a connected synthetic ledger."""

import os, shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
site = "https://test.invalid/"
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=shutil.which("chromium"))
    p = b.new_context(viewport={"width": 375, "height": 812}).new_page()
    p.set_default_timeout(20000)
    errors = []
    requests = []
    downloads = []
    p.on("pageerror", lambda e: errors.append(e.stack))
    p.on("download", lambda d: downloads.append(d.suggested_filename))

    def route(r):
        if r.request.url == site:
            r.fulfill(path=ROOT / "index.html")
        elif r.request.url == "https://cdn.tailwindcss.com/":
            r.fulfill(path=Path(os.environ["TAILWIND_JS"]).resolve())
        else:
            requests.append(r.request.url)
            r.abort()

    p.route("**/*", route)
    p.goto(site, timeout=30000)
    p.evaluate("closeStart()")
    ev = p.evaluate
    ev(
        """async()=>{appState.fixedPlan.notesText='privateTestOnly';saveState();await createRecoveryPoint('before');
 sheetSyncConfig.endpointUrl='https://script.google.com/macros/s/mock/exec';sheetSyncConfig.autoSync=true;saveSheetConfig();
 window.calls=[];window.fetch=async(url,opt)=>{calls.push(opt.method||'GET');return {ok:true,json:async()=>({ok:true,data:null})}};
 window.snapshot=async()=>JSON.stringify([appState,localStorage,window.name,await recoveryTransaction(),sheetSyncConfig]);
 $('exp-note').value='draft';
 }"""
    )
    before = ev("snapshot()")

    def enter():
        p.click("#budget-settings-toggle")
        p.click("#btn-load-sample")
        p.wait_for_selector("#demo-dialog iframe")
        f = p.frames[-1]
        f.wait_for_selector("#tx-table-body [data-edit-tx]")
        return f

    requests.clear()
    f = enter()
    print(
        "demo",
        f.evaluate("[isDemo,document.documentElement.scrollWidth,innerWidth]"),
        errors,
    )
    assert f.evaluate(
        'isDemo && Object.keys(appState.months).length===3 && !document.body.innerHTML.includes("privateTestOnly")'
    )
    assert f.evaluate("document.documentElement.scrollWidth<=innerWidth")
    assert f.evaluate(
        "()=>{try{void localStorage.length;return false}catch{return true}}"
    )
    assert not f.is_visible("#budget-settings-toggle")
    f.click("#month-prev")
    f.click("#month-next")
    f.fill("#exp-note", "demo add")
    f.fill("#exp-amount", "12000")
    f.click("#expense-form button[type=submit]")
    assert f.evaluate("getCurrentMonth().transactions.some(t=>t.note==='demo add')")
    print("add PASS")
    f.locator("[data-edit-tx]").first.click()
    f.fill("#edit-note", "demo change")
    f.evaluate("()=>document.querySelector('#edit-form').requestSubmit()")
    assert f.evaluate("getCurrentMonth().transactions.some(t=>t.note==='demo change')")
    n = f.evaluate("getCurrentMonth().transactions.length")
    f.locator("[data-del-tx]").first.click()
    assert f.evaluate("getCurrentMonth().transactions.length") == n - 1
    f.click(".feedback-undo button")
    assert f.evaluate("getCurrentMonth().transactions.length") == n
    print("edit delete undo PASS")
    f.evaluate(
        """()=>{$('new-month-input').value='2030-02';$('btn-create-month').click()}"""
    )
    assert f.evaluate("appState.activeMonth==='2030-02'")
    f.click("#btn-delete-month")
    assert not f.is_visible("#common-confirm-backup")
    f.click("#common-confirm-ok")
    assert f.evaluate("!appState.months['2030-02']")
    print("month PASS")
    f.evaluate(
        """()=>{$('btn-edit-budget-plan').click();$('plan-sheet-notes').value='demo only';$('plan-sheet-notes').dispatchEvent(new Event('input'))}"""
    )
    assert f.evaluate("appState.fixedPlan.notesText") == "demo only"
    f.evaluate(
        """()=>{$('btn-add-category').click();$('category-inline-input').value='[생활비] 테스트';$('btn-confirm-category').click()}"""
    )
    assert f.evaluate("appState.categories.length===9")
    f.evaluate(
        """()=>{const input=document.querySelector('[data-budget-row-id]');input.value='27000';input.dispatchEvent(new Event('change'))}"""
    )
    assert f.evaluate("getCurrentMonth().budgetsById.demo_0===27000")
    print("plan, category, budget PASS")
    f.evaluate(
        """async()=>{window.outbound=0;window.fetch=()=>{outbound++;throw Error('unexpected request')};
 sheetSyncConfig.endpointUrl='https://script.google.com/macros/s/mock/exec';sheetSyncConfig.autoSync=true;
 saveState();saveSheetConfig();await pushToGoogleSheet();await pullFromGoogleSheet();exportJsonBackup();
 window.backupBlocked=false;try{await createRecoveryPoint('demo')}catch{backupBlocked=true}}"""
    )
    assert f.evaluate(
        "!outbound && backupBlocked && $('file-import').disabled && $('file-import-csv').disabled"
    )
    print("blocked PASS")
    p.click("#demo-reset")
    p.click("#common-confirm-ok")
    p.wait_for_function("document.querySelector('#demo-dialog iframe')!==null")
    p.frames[-1].wait_for_selector("#tx-table-body [data-edit-tx]")
    assert p.frames[-1].evaluate("getCurrentMonth().transactions.length===8")
    p.click("#demo-exit")
    p.wait_for_function("!demoOpen")
    assert ev("snapshot()") == before
    assert ev("!calls.length&&$('exp-note').value==='draft'")
    print("reset exit preserved PASS", errors, requests, downloads)
    assert not errors and not requests and not downloads
    p.set_viewport_size({"width": 1280, "height": 850})
    ev(
        """()=>{window.fetch=async()=>{await new Promise(r=>window.release=r);return {ok:true,json:async()=>({ok:true,data:null})}};void pullFromGoogleSheet(true);$('btn-load-sample').click()}"""
    )
    assert ev("syncBusy&&!demoOpen")
    ev("()=>release()")
    p.wait_for_function("!syncBusy")
    ev(
        """()=>{window.fetch=async(url,opt)=>{calls.push(opt.method||'GET');return {ok:true,json:async()=>({ok:true,data:null})}};saveState();$('btn-load-sample').click()}"""
    )
    assert ev("!demoOpen")
    p.wait_for_function("calls.includes('POST')&&!syncBusy")
    print("busy and scheduled entry protection, auto-save after exit PASS")
    f = enter()
    assert f.evaluate("document.documentElement.scrollWidth<=innerWidth")
    f.evaluate("()=>{$('exp-note').value='unsaved demo'}")
    p.add_init_script(
        """window.fetch=async()=>({ok:true,json:async()=>({ok:true,data:null})})"""
    )
    p.reload(timeout=30000)
    p.wait_for_function("!syncBusy")
    assert ev(
        "!isDemo&&!demoOpen&&appState.fixedPlan.notesText==='privateTestOnly'&&!document.querySelector('iframe')"
    )
    print("reload PASS")
    f = enter()
    other = p.context.new_page()
    other.route(
        "**/*", lambda r: r.fulfill(body="<html></html>", content_type="text/html")
    )
    other.goto(site)
    other.evaluate(
        """()=>{const key='kr_github_budget_tracker_v1';let data=JSON.parse(localStorage.getItem(key));data.fixedPlan.notesText='another tab';localStorage.setItem(key,JSON.stringify(data))}"""
    )
    p.wait_for_function("demoStale")
    with p.expect_navigation(timeout=30000):
        p.click("#demo-exit")
    p.wait_for_function("!syncBusy")
    assert ev("appState.fixedPlan.notesText==='another tab'&&!demoOpen")
    print("other tab preserved PASS")
    assert not errors and not downloads, errors
