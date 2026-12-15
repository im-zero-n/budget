"""Synthetic ledger checks. Block all external requests including Apps Script."""

from pathlib import Path
from playwright.sync_api import sync_playwright
import os, shutil

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=shutil.which("chromium"))
    p = b.new_page(viewport={"width": 390, "height": 844}, service_workers="block")
    p.set_default_timeout(4500)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.route(
        "**/*",
        lambda r: (
            r.fulfill(path=Path(__file__).resolve().parents[1] / "index.html")
            if r.request.url == "https://test.invalid/"
            else (
                r.fulfill(path=os.environ["TAILWIND_JS"])
                if r.request.url == "https://cdn.tailwindcss.com/"
                else r.abort()
            )
        ),
    )
    p.goto("https://test.invalid/")
    p.evaluate("closeStart()")
    ev = p.evaluate
    click = p.click

    def test(name, expr):
        assert ev(expr), (name, errors)
        print("PASS", name)

    def capture(name):
        if os.getenv("CAPTURES"):
            p.wait_for_timeout(300)
            p.screenshot(path=Path(os.environ["CAPTURES"]) / (name + ".png"))

    ev(
        """()=>{appState=createSampleState();saveState();recalculateAll();window.original=JSON.stringify(appState.months);
    window.tx=getCurrentMonth().transactions[0];}"""
    )
    test(
        "historical data starts active",
        "sanitizeCategoriesList(['식비']).every(c=>!c.archived)",
    )
    click("#organize")
    p.locator(".group-line .grab").first.press("ArrowDown")
    test("group order", "getSortedCategories()[0].id==='demo_1'")
    p.locator("#organizer-list [data-sort=item0] .grab").first.press("ArrowDown")
    test("category order", 'getSortedCategories()[0].id==="demo_2"')
    click('#organizer-list button[aria-label="음악 숨기기"]')
    capture("archive")
    test(
        "archive preserves history and filter",
        """original===JSON.stringify(appState.months)&&!$('exp-category').querySelector('[value=demo_0]')&&!!$('filter-category').querySelector('[value=demo_0]')""",
    )
    assert p.locator("#organizer-list details .tool-row").count() == 1
    click("#organizer form button")
    test(
        "round trip metadata",
        "sameJson(sanitizeCategoriesList(JSON.parse(localStorage.getItem(STORAGE_KEY)).categories),appState.categories)",
    )
    test("normalized duplicate", "duplicateCategory('[구독]   음악')")
    ev("openEditModal(tx.id)")
    test("edit archived transaction", "$('edit-category').value==='demo_0'")
    ev("closeEditModal()")
    click("#organize")
    click('#organizer-list button:has-text("다시 사용")')
    click("#organizer form button")
    test("reactivate", "!!$('exp-category').querySelector('[value=demo_0]')")
    ev(
        """()=>{getCurrentMonth().budgetsById.demo_4=0;getCurrentMonth().budgetsById.demo_5=0;
    window.prev=adjacentMonth(appState.activeMonth,-1);window.source=JSON.stringify(appState.months[prev]);
    window.txs=JSON.stringify(getCurrentMonth().transactions);saveState();recalculateAll()}"""
    )
    click("#copy-budget")
    capture("budget")
    test("fill blanks", "$('budget-changes').children.length===2")
    p.uncheck("#budget-changes input >> nth=1")
    click("#apply-budget")
    click("#common-confirm-cancel")
    test("cancel", "getCurrentMonth().budgetsById.demo_4===0")
    click("#apply-budget")
    click("#common-confirm-ok")
    p.wait_for_function("!$('budget-transfer').open")
    test(
        "selected only by ID",
        "getCurrentMonth().budgetsById.demo_4===310000&&getCurrentMonth().budgetsById.demo_5===0&&JSON.stringify(appState.months[prev])===source&&JSON.stringify(getCurrentMonth().transactions)===txs",
    )
    test("repeat safe", "budgetProposal(prev,true).proposals.length===1")
    ev(
        """()=>{appState.fixedPlan.breakdownRows[0].items[0].amount=12345;saveState();window.plan=JSON.stringify(appState.fixedPlan)}"""
    )
    click("#copy-budget")
    p.select_option("#budget-source", "plan")
    test("unmatched plan", "$('budget-skipped').textContent.includes('생활비')")
    p.check("#budget-replace")
    test("overwrite opt in", """$('budget-changes').textContent.includes('12,345')""")
    ev(
        '()=>{window.backupFn=createRecoveryPoint;createRecoveryPoint=async()=>{throw Error("mock")}}'
    )
    click("#apply-budget")
    click("#common-confirm-ok")
    p.wait_for_function("$('budget-skipped').textContent.includes('백업')")
    test("backup failure stops", "getCurrentMonth().budgetsById.demo_0===12000")
    ev("()=>{createRecoveryPoint=backupFn}")
    click("#apply-budget")
    click("#common-confirm-ok")
    p.wait_for_function("!$('budget-transfer').open")
    test(
        "plan preserved",
        "getCurrentMonth().budgetsById.demo_0===12345&&JSON.stringify(appState.fixedPlan)===plan&&JSON.stringify(getCurrentMonth().transactions)===txs",
    )
    test(
        "arithmetic",
        """[['3*-2',-6],['-(1+4)*-2',10],['1,500÷(2+1)',500],['1+2*3',7],['2.5',3],['(3-1)×2',4]].every(([s,n])=>evaluateArithmeticExpression(s).value===n)""",
    )
    test(
        "invalid expressions",
        """['','1/0','1,2','1+','1 2','()','3(4)','2**3','NaN','1e6','Infinity','1.2.3','9007199254740992','(2','9'.repeat(251)].every(s=>!evaluateArithmeticExpression(s).ok)""",
    )
    for s in ["-100", "0.5", "9007199254740992"]:
        p.fill("#exp-amount", s)
        test("invalid amount " + s, "$('exp-amount').validity.customError")
    p.fill("#exp-note", "적금 안내문 인쇄")
    assert p.is_checked("#exp-saving-check")
    p.uncheck("#exp-saving-check")
    click(".calcOpen")
    p.fill("#exp-expression", "(3,000+500)*2")
    click("#exp-eval")
    test("calculator applied", "$('exp-amount').value==='7,000'")
    click("#expense-form button[type=submit]")
    test(
        "explicit ordinary expense",
        """getCurrentMonth().transactions.at(-1).isSavings===false&&sanitizeMonth(getCurrentMonth(),appState.activeMonth,appState.categories).transactions.at(-1).isSavings===false""",
    )
    ev("openEditModal(getCurrentMonth().transactions.at(-1).id)")
    ev(
        """()=>{if($('edit-calc-panel').classList.contains('hidden'))$('btn-toggle-edit-calc').click()}"""
    )
    click('[data-edit-quick="1000"]')
    test("quick increase comma", "$('edit-amount').value==='8,000'")
    p.fill("#edit-expression", "3,000 + 2 * -500")
    p.check("#edit-saving-check")
    ev("$('edit-form').requestSubmit()")
    test(
        "edit amount and savings",
        "getCurrentMonth().transactions.at(-1).amount===2000&&getCurrentMonth().transactions.at(-1).isSavings===true",
    )
    test(
        "metrics",
        """()=>{const m=computeMetrics({budgetsById:{demo_0:100},daysRemaining:2,transactions:[{categoryId:'demo_0',amount:20,note:'적금'},{categoryId:'demo_0',amount:10,note:'적금',isSavings:false},{categoryId:'demo_1',amount:30,isSavings:true}]});
    return m.totalSpent===60&&m.totalBudget===100&&m.pureSpent===10&&m.remainingBudget===40&&m.dailyAvg===20&&m.spentById.demo_0===30&&m.spentByRowId['group_[구독]']===30}""",
    )
    test(
        "leap year and December",
        """computeRemainingDaysForMonth('2024-02',new Date(2024,1,28))===2&&computeRemainingDaysForMonth('2024-02',new Date(2024,2,1))===0&&adjacentMonth('2026-12',1)==='2027-01'""",
    )
    test(
        "midnight no write",
        """()=>{const old=localStorage.getItem(STORAGE_KEY);lastDate='1999-12-31';getCurrentMonth().daysRemaining=99;refreshDay();return getCurrentMonth().daysRemaining===computeRemainingDaysForMonth(appState.activeMonth)&&old===localStorage.getItem(STORAGE_KEY)}""",
    )
    ev("()=>{txCurrentPage=4;}")
    click("#month-prev")
    test(
        "page and date",
        'txCurrentPage===1&&$("exp-date").value===appState.activeMonth+"-01"',
    )
    test(
        "malformed files",
        r"""()=>['2026-02-30,식비,A,1','2026-01-01,식비,A,1.5','2026-01-01,미등록,A,1','2026-01-01,식비, ,3'].every(row=>{try{parseExpenseCsv('날짜,분류,메모,금액\n'+row);return false}catch(e){return e.message.includes('2번째')}})""",
    )
    for include, count in [(False, 1), (False, 1), (True, 3)]:
        p.set_input_files(
            "#file-import-csv",
            dict(
                name="test.csv",
                mimeType="text/csv",
                buffer=(
                    "날짜,분류,메모,금액\n" + "2026-01-01,식비,중복테스트,42\n" * 2
                ).encode(),
            ),
        )
        p.wait_for_selector("#include-duplicates")
        if include:
            p.check("#include-duplicates")
        click("#common-confirm-ok")
        p.wait_for_function("!importWorking")
        test(
            "duplicate handling " + str(count),
            f"getCurrentMonth().transactions.filter(t=>t.note==='중복테스트').length==={count}",
        )
    for w in (320, 390, 1280):
        p.set_viewport_size(dict(width=w, height=844))
        click("#organize")
        test(
            "viewport " + str(w),
            "document.documentElement.scrollWidth<=innerWidth&&$('organizer').scrollWidth<=$('organizer').clientWidth",
        )
        click("#organizer form button")
    assert not errors, errors
    b.close()
