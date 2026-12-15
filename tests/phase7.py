"""Offline responsive layout and keyboard checks with a synthetic ledger."""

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
            r.fulfill(path=root / "fonts" / r.request.url.split("/")[-1])
            if r.request.url in (site+"fonts/gowun.woff2",site+"fonts/round.woff2")
            else r.fulfill(path=root / "index.html")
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

    ev("""()=>{closeStart();appState=createSampleState();getCurrentMonth().budgetsById.demo_4=40000;
    recalculateAll();window.initialMonth=appState.activeMonth;}""")
    check('compact mobile action', "$('quick-jump').offsetHeight>=30 && $('quick-jump').offsetHeight<=36")
    click('#quick-jump')
    check('mobile shortcut',"document.activeElement.id==='exp-note'")
    click('#jump-over')
    check('over-budget row',"document.activeElement.querySelector('[data-budget-row-id]')!==null")
    p.fill('#exp-note','테스트')
    p.fill('#exp-amount','1500')
    click('#month-prev')
    check('draft date preserved',"!$('expense-target').hidden && $('exp-date').value.startsWith(initialMonth)")
    click('#expense-form [type=submit]')
    click('#common-confirm-cancel')
    check('cancel keeps draft',"$('exp-note').value==='테스트' && getCurrentMonth().transactions.length===8")
    click('#use-visible-month')
    ev("""()=>{$('filter-search').value='검색중';$('filter-search').dispatchEvent(new Event('input'))}""")
    click('#expense-form [type=submit]')
    check('filtered entry',"!$('filtered-expense').hidden && getCurrentMonth().transactions.length===9")
    click('#filtered-expense')
    check('clear filters',"$('filtered-expense').hidden && !$('filter-search').value")
    ev("""()=>{showToast('하나','success');showToast('둘','success')}""")
    check('one success',"document.querySelectorAll('#feedback-messages [data-type=success]').length===1")
    p.reload()
    click('#previous-ledger')
    check('open previous month','appState.activeMonth===adjacentMonth(getCurrentMonthKey(),-1)')
    p.set_viewport_size(dict(width=1440,height=900))
    click('#btn-view-budget-table')
    row=p.locator('[data-budget-row-id]')
    row.nth(0).fill('30000')
    p.keyboard.press('Tab')
    check('next input after rerender',"document.activeElement===document.querySelectorAll('[data-budget-row-id]')[1]")
    row.nth(1).fill('10000')
    p.keyboard.press('Shift+Tab')
    check('reverse tab',"document.activeElement===document.querySelector('[data-budget-row-id]')")
    ev("""()=>{appState.categories[0].archived=true;appState.categories[1].label='[필수] 적금';recalculateAll()}""")
    p.select_option('#exp-category','demo_1')
    check('suggest only',"!$('exp-hint').hidden && !$('exp-saving-check').checked && $('exp-savings').value==='auto'")
    check('hidden amount',"""budgetProposal(getCurrentMonthKey(),true).skipped.some(s=>s.includes('12,000')&&s.includes('음악'))""")
    check('compare both ledgers',"""compareLedgers(createSampleState()).includes('9건')&&compareLedgers(createSampleState()).includes('8건')""")
    ev("""()=>{sheetSyncConfig.endpointUrl='https://script.google.com/macros/s/mock/exec';sheetSyncConfig.autoSync=false;
      setSyncMeta({base:appState.updatedAt,pending:false});syncLabel('test',false,true);renderUnifiedSave()}""")
    check('manual verified',"""$('save-indicator').textContent.includes('수동 저장')""")
    ev("setSyncMeta({pending:true});renderUnifiedSave()")
    check('manual pending',"""$('save-indicator').textContent.includes('브라우저에만')""")
    ev("""()=>{const list=getCurrentMonth().transactions;
    for(let i=0;i<15;i++)list.push({...list[0],id:'later'+i,date:appState.activeMonth+'-20'});
    txDateSortOrder='desc';$('filter-search').value='검색중';
    $('exp-date').value=appState.activeMonth+'-01';$('exp-note').value='이전 날짜 추가';
    $('exp-amount').value='1000';$('expense-form').requestSubmit()}""")
    click('#filtered-expense')
    check('reveal matching page',"txCurrentPage>1 && $('tx-table-body').textContent.includes('이전 날짜 추가')")
    ev('window.revealedPage=txCurrentPage')
    click('#btn-tx-prev-page')
    check('page navigation unlocked', 'txCurrentPage===window.revealedPage-1')
    assert not errors,errors
