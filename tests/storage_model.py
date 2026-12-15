"""Synthetic size measurements and failure cases. No Google API requests."""

import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright


def measure():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        page = browser.new_page(service_workers="block")
        page.route(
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
        page.goto("https://test.invalid/")
        return page.evaluate("""()=>{
    const out=[];
    for(const count of [1,3,6,12,36,60]){
      appState=createCleanInitialState();
      appState.months={};
      for(let i=0;i<count;i++){
        const key=adjacentMonth('2026-01',i);
        const month=createEmptyMonth(key,appState.categories);
        appState.months[key]=month;
        appState.activeMonth=key;
        for(let j=0;j<90;j++){
          const createdAt=1700000000000+i*100+j;
          month.transactions.push({id:'tx_'+createdAt+'_demo',date:key+'-'+String(j%28+1).padStart(2,'0'),categoryId:'cat_lv_fd',note:'점심 식사',amount:12000,createdAt});
        }
      }
      const data=JSON.stringify(buildBackupPayload());
      out.push([count,count*90,data.length,new TextEncoder().encode(data).length]);
    }
    return out;
  }""")


def model():
    # Two clients read the same version before either writes. This is a model, not Drive API behavior.
    current = "base"
    pc = phone = current
    if pc == current:
        current = "pc"
    if phone == current:
        current = "mobile"
    assert current == "pc"  # atomic compare and write on one server
    history = {"base": ()}

    def append(key, parents):
        if key in history:
            return
        assert all(parent in history for parent in parents)
        history[key] = parents

    def heads():
        return set(history).difference(*history.values())

    append("pc", (pc,))
    append("mobile", (phone,))
    append("pc", (pc,))  # retry same operation ID
    assert heads() == {"pc", "mobile"}
    append("resolved", ("pc", "mobile"))
    assert heads() == {"resolved"} and len(history) == 4
    print(
        "PASS: serial version check, independent snapshots, retry and explicit resolution"
    )


if __name__ == "__main__":
    for row in measure():
        print(*row)
    model()
