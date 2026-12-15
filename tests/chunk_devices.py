"""Round-trip the embedded template through two separate Chromium profiles."""

import json
import os
import shutil
import subprocess
from pathlib import Path

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
site = "https://test.invalid/"
endpoint = "https://script.google.com/macros/s/mock/exec"
errors = []
writes = []


def route(r):
    url = r.request.url
    if url == site:
        r.fulfill(path=root / "index.html")
    elif url == "https://cdn.tailwindcss.com/":
        r.fulfill(path=Path(os.environ["TAILWIND_JS"]).resolve())
    elif url == endpoint or url.startswith(endpoint + "?"):
        proc.stdin.write((r.request.post_data or "GET") + "\n")
        proc.stdin.flush()
        item = json.loads(proc.stdout.readline())
        if r.request.method == "POST":
            writes.append(item["meta"])
        r.fulfill(json=item["result"], headers={"Access-Control-Allow-Origin": "*"})
    else:
        r.abort()


def device(width):
    p = browser.new_page(
        viewport={"width": width, "height": 850}, service_workers="block"
    )
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.route("**/*", route)
    p.goto(site)
    p.wait_for_function("!syncBusy")
    p.evaluate(
        """async url=>{
      sheetSyncConfig={endpointUrl:url,autoSync:true,lastSyncedAt:''};
      saveSheetConfig();
      await pullFromGoogleSheet(true);
    }""",
        endpoint,
    )
    return p


def state(p):
    return p.evaluate("""[appState.categories,computeMetrics(getCurrentMonth()),
      getCurrentMonth().transactions,appState.fixedPlan.notesText.length]""")


with subprocess.Popen(
    ["node", str(root / "tests/chunks.cjs"), "--serve"],
    stdin=subprocess.PIPE,
    stdout=subprocess.PIPE,
    text=True,
    encoding="utf-8",
) as proc, sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    pc = device(1280)
    pc.evaluate("""async ()=>{
      appState=createSampleState();
      if(typeof categoryGroups==='function'){
        appState.categories[0].archived=true;
        appState.categories[1].groupOrder=0;
        getCurrentMonth().transactions[1].note='적금 관련 서류';
        getCurrentMonth().transactions[1].isSavings=false;
      }
      appState.fixedPlan.notesText='가상 장부🍵'.repeat(120000);
      saveState();recalculateAll();await pushToGoogleSheet(true);
    }""")
    assert pc.evaluate("!syncMeta().pending&&sheetLimit()===2000000")
    assert len(writes) == 1 and writes[0]["count"] == 22
    mobile = device(390)
    assert state(pc) == state(mobile)
    assert mobile.evaluate(
        "appState.fixedPlan.notesText==='가상 장부🍵'.repeat(120000)"
    )
    print("PC to mobile PASS", writes[0]["length"], writes[0]["count"])
    mobile.evaluate("""()=>{
      $('exp-date').value=appState.activeMonth+'-01';
      $('exp-note').value='모바일 추가';
      $('exp-amount').value='9100';
      $('expense-form').requestSubmit();
    }""")
    mobile.wait_for_function("!syncBusy&&!syncMeta().pending")
    pc.reload()
    pc.wait_for_function("!syncBusy")
    assert len(writes) == 2 and writes[0]["slot"] != writes[1]["slot"]
    assert pc.evaluate("getCurrentMonth().transactions.at(-1).note==='모바일 추가'")
    assert state(pc) == state(mobile)
    assert not errors, errors
    print("mobile to PC refresh PASS", writes[1]["length"], writes[1]["count"])
    browser.close()
