"""Run with a local Tailwind JS bundle. Every page request is intercepted."""

import os, shutil
from pathlib import Path
from urllib.parse import quote
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
CSS_SCRIPT = Path(os.environ["TAILWIND_JS"]).resolve()
assert CSS_SCRIPT.is_file()
site = "https://test.invalid/"
endpoint = "https://script.google.com/macros/s/mock/exec"
other = endpoint.replace("/mock/", "/other/")
calls = []
errors = []
remote = None
results = []


def check(name, value):
    assert value, name
    results.append(name)
    print("PASS", name)


def route(r):
    global remote
    url = r.request.url
    if url.startswith(site):
        r.fulfill(path=ROOT / "index.html")
    elif url == "https://cdn.tailwindcss.com/":
        r.fulfill(path=CSS_SCRIPT)
    elif url.startswith(endpoint + "?") or url == endpoint:
        calls.append(r.request.method)
        if r.request.method == "POST":
            remote = r.request.post_data_json["payload"]
        r.fulfill(
            json={"ok": True, "data": remote},
            headers={"Access-Control-Allow-Origin": "*"},
        )
    elif url.startswith(other):
        calls.append("OTHER")
        r.fulfill(json={"ok": True}, headers={"Access-Control-Allow-Origin": "*"})
    else:
        r.abort()


def device(width, suffix=""):
    p = b.new_page(viewport={"width": width, "height": 850}, service_workers="block")
    p.on("pageerror", lambda e: errors.append(e.stack))
    p.route("**/*", route)
    p.goto(site + suffix)
    p.evaluate("closeStart()")
    p.wait_for_function("!syncBusy")
    return p


def click(p, id):
    p.evaluate("id=>document.getElementById(id).click()", id)


def target(p, url):
    p.evaluate(
        """url=>{const el=$('sheet-webapp-url');el.value=url;el.dispatchEvent(new Event('input'))}""",
        url,
    )


def connect(p):
    click(p, "sheet-auto-sync")
    click(p, "btn-save-sheet-config")
    click(p, "common-confirm-ok")
    p.wait_for_function("!syncBusy && sheetSyncConfig.autoSync")


def add(p, note):
    p.evaluate(
        """note=>{$('exp-date').value=appState.activeMonth+'-01';$('exp-note').value=note;$('exp-amount').value='9100';$('expense-form').requestSubmit()}""",
        note,
    )


def reload(p):
    p.reload()
    p.wait_for_function("!syncBusy")


def notes(p):
    return p.evaluate("getCurrentMonth().transactions.map(t=>t.note)")


with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=shutil.which("chromium"))
    pc = device(1280)
    ev = pc.evaluate
    target(pc, endpoint)
    click(pc, "btn-test-sheet-config")
    pc.wait_for_function("!sheetTestWorking")
    check(
        "read-only test",
        calls == ["GET"]
        and ev(
            "!localStorage.getItem(SHEET_CONFIG_KEY)&&!sheetSyncConfig.endpointUrl&&$('sheet-test-result').textContent.includes('성공')"
        ),
    )
    connect(pc)
    add(pc, "PC")
    pc.wait_for_function("!syncBusy&&!syncMeta().pending")
    check("desktop writes once", calls.count("POST") == 1)
    link = ev("buildBookmarkUrlWithSheet(sheetSyncConfig.endpointUrl)")
    before = calls.copy()
    mobile = device(390, link.split(site)[1])
    check(
        "new link needs consent",
        before == calls
        and mobile.evaluate(
            "!sheetSyncConfig.endpointUrl&&!location.hash&&!!sheetDraft"
        ),
    )
    click(mobile, "btn-save-sheet-config")
    click(mobile, "common-confirm-cancel")
    check(
        "cancel leaves device unlinked",
        before == calls and mobile.evaluate("!sheetSyncConfig.endpointUrl"),
    )
    connect(mobile)
    check("mobile reads PC on first link", notes(mobile) == ["PC"])
    add(mobile, "mobile")
    mobile.wait_for_function("!syncBusy&&!syncMeta().pending")
    reload(pc)
    check("desktop reads mobile on reload", notes(pc) == ["PC", "mobile"])
    click(pc, "sheet-auto-sync")
    click(pc, "btn-save-sheet-config")
    check(
        "settings preserve off",
        ev(
            "!sheetSyncConfig.autoSync&&!JSON.parse(localStorage.getItem(SHEET_CONFIG_KEY)).autoSync"
        ),
    )
    add(mobile, "second")
    mobile.wait_for_function("!syncBusy&&!syncMeta().pending")
    calls.clear()
    reload(pc)
    check(
        "off still reads clean ledger", calls == ["GET"] and notes(pc)[-1] == "second"
    )
    add(pc, "local")
    pc.wait_for_timeout(1200)
    check(
        "off does not upload",
        calls == ["GET"]
        and ev("$('save-indicator').textContent.includes('이 브라우저에만')"),
    )
    reload(pc)
    check(
        "off protects local expense after reload",
        notes(pc)[-1] == "local" and calls == ["GET", "GET"] and ev("syncBlocked"),
    )
    prev = ev("JSON.stringify(localStorage)")
    target(pc, other)
    click(pc, "btn-test-sheet-config")
    pc.wait_for_function("!sheetTestWorking")
    check(
        "invalid response does not persist",
        prev == ev("JSON.stringify(localStorage)")
        and ev("$('sheet-test-result').textContent.includes('실패')"),
    )
    ev(
        '()=>{window.copied="";copyTextToClipboard=async text=>{window.copied=text;return true}}'
    )
    click(pc, "btn-copy-bookmark-url")
    check(
        "copy leaves existing target unchanged",
        prev == ev("JSON.stringify(localStorage)")
        and ev("copied.includes('#sheetUrl=')&&!sheetSyncConfig.autoSync"),
    )
    calls.clear()
    pc.goto(site + "?sheetUrl=" + quote(other, safe=""))
    pc.wait_for_function("!syncBusy")
    check(
        "legacy link no automatic switch",
        calls == ["GET"]
        and ev(
            "!location.search&&!sheetSyncConfig.autoSync&&sheetSyncConfig.endpointUrl!==sheetDraft"
        ),
    )
    click(pc, "btn-save-sheet-config")
    click(pc, "common-confirm-cancel")
    check("cancel switch", ev("sheetSyncConfig.endpointUrl") == endpoint)
    ev(
        """()=>{durableRecoveryWrite('budget_recovery_pause_v1','1');syncLabel('failed',true)}"""
    )
    check(
        "paused error visible",
        ev(
            "$('save-indicator').textContent.includes('확인 필요')&&!$('btn-resume-recovery').hidden"
        ),
    )
    reload(pc)
    check(
        "pause survives reload without GET", calls == ["GET"] and ev("recoveryPaused()")
    )
    mobile.evaluate(
        """()=>{window.requests=[];window.fetch=async (url,opt={})=>{requests.push(opt.method||'GET');await new Promise(r=>window.release=r);return {ok:true,json:async()=>({ok:true,data:null})}};void pushToGoogleSheet(true)}"""
    )
    click(mobile, "sheet-auto-sync")
    mobile.evaluate("()=>release()")
    mobile.wait_for_function("!syncBusy")
    check(
        "disable during preflight prevents POST",
        mobile.evaluate("requests.join()==='GET'&&!sheetSyncConfig.autoSync"),
    )
    check("no page errors", not errors)
    print("TOTAL", len(results))
