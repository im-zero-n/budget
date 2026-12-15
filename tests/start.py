"""First visit, help and sheet setup using only intercepted requests."""

from pathlib import Path
import os, shutil
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
site = "https://test.invalid/"
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=shutil.which("chromium"))
    # No service worker scripts can load via the route below. Playwright’s block shim
    # tries to touch navigator.serviceWorker inside the opaque-origin demo frame.
    p = b.new_page(viewport={"width": 390, "height": 844})
    p.set_default_timeout(8000)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.route(
        "**/*",
        lambda r: (
            r.fulfill(path=root / "index.html")
            if r.request.url == site
            else (
                r.fulfill(path=Path(os.environ["TAILWIND_JS"]).resolve())
                if r.request.url == "https://cdn.tailwindcss.com/"
                else r.abort()
            )
        ),
    )
    p.goto(site)
    ev = p.evaluate
    click = p.click

    def check(name, expr):
        assert ev(expr), (name, errors)
        print("PASS", name)

    def capture(name):
        if os.environ.get("CAPTURES"):
            p.wait_for_timeout(250)
            p.screenshot(path=Path(os.environ["CAPTURES"]) / (name + ".png"))

    check(
        "fresh visit",
        """!$('first-visit').hidden&&!sheetSyncConfig.endpointUrl&&!appState.categories.some(c=>c.label.includes('피겨'))""",
    )
    capture("start")
    for w in [320, 390, 1280]:
        p.set_viewport_size({"width": w, "height": 844})
        check(
            "welcome fits " + str(w), "document.documentElement.scrollWidth<=innerWidth"
        )
    p.set_viewport_size({"width": 390, "height": 844})
    click("#welcome-demo")
    p.wait_for_function("demoOpen")
    p.frame_locator("iframe").locator("[data-edit-tx]").first.wait_for()
    click("#demo-exit")
    p.wait_for_function("!demoOpen")
    check(
        "demo isolation",
        "!$('first-visit').hidden&&!getCurrentMonth().transactions.length",
    )
    ev(
        """()=>{window.calls=[];window.copyTextToClipboard=async s=>{window.copied=s;return false};
 window.fetch=async(url,o)=>{calls.push(o.method||'GET');
 if(url.includes('slow'))await new Promise(r=>window.release=r);
 return {ok:true,json:async()=>({ok:true,data:url.includes('invalid')?{}:null})}}
 }"""
    )
    click("#welcome-sheet")
    click("#setup-next")
    for bad in [
        "https://docs.google.com.invalid/spreadsheets/d/" + "x" * 35,
        "https://docs.google.com/spreadsheets/d/e/123/pub",
        "x" * 24 + "';",
        "",
    ]:
        p.fill("#setup-sheet", bad)
        click("#setup-next")
        check("invalid id", "stage===2")
    sheet_id = "A_b-C12345678901234567890123456"
    p.fill(
        "#setup-sheet",
        "https://docs.google.com/spreadsheets/d/" + sheet_id + "/edit?gid=0#gid=0",
    )
    click("#setup-next")
    click("#setup-copy")
    check(
        "clipboard failure",
        """$('setup-result').textContent.includes('못했어요')&&copied.includes('A_b-C12345678901234567890123456')""",
    )
    ev("()=>{copyTextToClipboard=async()=>true}")
    click("#setup-copy")
    check(
        "clipboard success",
        """$('setup-result').textContent.includes('복사했어요')&&!JSON.stringify(localStorage).includes('A_b-C12345678901234567890123456')""",
    )
    click("#setup-next")
    capture("deploy")
    click("#setup-next")
    endpoint = "https://script.google.com/macros/s/"

    def attempt(name):
        p.fill("#setup-url", endpoint + name)
        click("#setup-test")

    attempt("demo/dev")
    check("reject dev", "calls.length===0&&$('setup-next').disabled")
    attempt("invalid/exec")
    check("reject invalid ledger", """calls.length===1&&$('setup-next').disabled""")
    attempt("slow/exec")
    p.fill("#setup-url", endpoint + "other/exec")
    ev("release()")
    check("late result ignored", "!verifiedUrl&&$('setup-next').disabled")
    attempt("demo/exec")
    check(
        "read only test",
        """!$('setup-next').disabled&&!sheetSyncConfig.endpointUrl&&!localStorage.getItem(SHEET_CONFIG_KEY)&&calls.every(c=>c==='GET')""",
    )
    capture("setup")
    click("#setup-next")
    click("#common-confirm-cancel")
    check(
        "cancel preserves settings",
        "!sheetSyncConfig.endpointUrl&&!localStorage.getItem(SHEET_CONFIG_KEY)",
    )
    click("#guide-launch")
    click("#skip-deploy")
    attempt("demo/exec")
    click("#setup-next")
    click("#common-confirm-ok")
    p.wait_for_function("!syncBusy&&!!sheetSyncConfig.endpointUrl")
    check(
        "explicit link off",
        "!sheetSyncConfig.autoSync&&calls.every(c=>c==='GET')&&$('first-visit').hidden",
    )
    ev("""()=>{window.old=localStorage.getItem(STORAGE_KEY);$('start-help').click()}""")
    for i in range(6):
        check(
            "tour " + str(i + 1),
            f"lesson==={i}&&document.querySelectorAll('.tour-focus').length===1",
        )
        if i == 2:
            capture("tour")
        click("#tour-next")
    check(
        "no ledger writes from tour",
        """startPrefs().done&&$('user-tour').hidden&&localStorage.getItem(STORAGE_KEY)===old""",
    )
    ev(
        """()=>{const data=JSON.parse(old);data.categories[0].label='[구독] 기존 항목';localStorage.setItem(STORAGE_KEY,JSON.stringify(data));localStorage.removeItem(startKey);localStorage.removeItem(SHEET_CONFIG_KEY);localStorage.removeItem(SHEET_CONFIG_BACKUP_KEY);window.name='';sessionStorage.clear()}"""
    )
    p.reload()
    check(
        "existing user unchanged",
        """$('first-visit').hidden&&appState.categories[0].label==='[구독] 기존 항목'""",
    )
    ev("()=>{localStorage.clear();window.name='';sessionStorage.clear()}")
    p.reload()
    click("#welcome-close")
    p.reload()
    check("closed for session", """$('first-visit').hidden""")
    ev("sessionStorage.clear()")
    p.reload()
    click("#welcome-hide")
    ev("sessionStorage.clear()")
    p.reload()
    check("hidden persists", """$('first-visit').hidden&&startPrefs().hidden""")
    assert not errors, errors
    b.close()
