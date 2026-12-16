"""Offline responsive layout and keyboard checks with a synthetic ledger."""

from pathlib import Path
import shutil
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
            else r.abort()
        ),
    )
    p.goto(site)
    ev = p.evaluate
    click = p.click

    def check(name, expr):
        assert ev(expr), (name, errors)
        print("PASS", name)

    ev(
        """()=>{closeStart();appState=createSampleState();const m=getCurrentMonth();m.budgetsById.demo_0=0;m.budgetsById.demo_4=40000;appState.uiState.categoryTableCollapsed=false;recalculateAll()}"""
    )
    check("new chart default", "appState.uiState.budgetViewMode==='chart'")
    click("#btn-view-budget-chart")
    check(
        "zero and excess",
        """$('btn-view-budget-chart').getAttribute('aria-pressed')==='true' &&
    [...document.querySelectorAll('.bars article:has(.excess)')].some(e=>e.innerText.includes('120.0%')&&e.innerText.includes('8,000')&&e.querySelector('.column i').style.backgroundImage.includes('rgb(227, 76, 89)')) &&
    [...document.querySelectorAll('.bars article')].some(e=>e.innerText.includes('예산 미설정')&&!e.innerText.includes('%'))""",
    )
    ev("document.fonts.ready")
    check("both fonts loaded", """['Digits','Gowun'].every(name=>[...document.fonts].some(f=>f.family===name && f.status==='loaded'))""")
    click("#tx-filter-toggle")
    check("mobile consistency", """['exp-category','exp-note','exp-amount','filter-search'].every(id=>getComputedStyle($(id)).fontSize==='14px' && $(id).offsetHeight===36)""")
    click("#tx-filter-toggle")
    click("#btn-view-budget-table")
    ev(
        """()=>{const tx=getCurrentMonth().transactions[0];tx.note='long'.repeat(50);tx.amount=123456789;recalculateAll();
    for(const selector of ['#category-table-body td','#tx-table-body td:nth-child(2)'])document.querySelector(selector).append('항목'.repeat(50))}"""
    )
    for w in [320, 360, 390, 430, 640, 768, 1280]:
        p.set_viewport_size(dict(width=w, height=844))
        p.wait_for_timeout(100)
        for sel in ["#tx-table-body", "#category-table-body"]:
            sizes = p.locator(sel).evaluate(
                "e=>[e.scrollWidth,e.closest('table').parentElement.clientWidth,e.closest('table').scrollWidth]"
            )
            assert max(sizes[0], sizes[2]) <= sizes[1] + 1, (w, sel, sizes)
        if w < 640:
            check(
                str(w) + " mobile",
                """document.querySelector('[data-edit-tx]').offsetHeight>=44 &&
            document.querySelector('#plan-table thead tr').cells.length===3 &&
            getComputedStyle($('kpi-grid')).gridTemplateColumns.split(' ').length===(innerWidth<340?1:2)""",
            )
        print("PASS width", w)
    p.set_viewport_size(dict(width=390, height=844))
    p.emulate_media(reduced_motion="reduce")
    check(
        "reduced motion",
        "getComputedStyle($('budget-settings-toggle')).transitionDuration==='0s'",
    )
    press = p.keyboard.press
    click("#budget-settings-toggle")
    press("Tab")
    press("Escape")
    check(
        "menu escape",
        "$('budget-settings-menu').hidden && document.activeElement.id==='budget-settings-toggle'",
    )
    click("[data-edit-tx]")
    check("read-only record time", "$('edit-created-at').readOnly && $('edit-created-at').value.includes('KST')")
    check("edit focus", "document.activeElement.id==='edit-note'")
    p.focus("#btn-cancel-edit")
    press("Shift+Tab")
    check(
        "wrap backward",
        """$('edit-modal').contains(document.activeElement)&&document.activeElement.id!=='btn-cancel-edit'""",
    )
    press("Tab")
    check("wrap forward", "document.activeElement.id==='btn-cancel-edit'")
    p.fill("#edit-note", "변경")
    press("Escape")
    p.wait_for_selector("#common-confirm[open]")
    click("#common-confirm-cancel")
    check(
        "preserve change",
        """$('edit-note').value==='변경' && $('edit-modal').contains(document.activeElement)""",
    )
    press("Escape")
    click("#common-confirm-ok")
    check(
        "return focus",
        """document.activeElement.matches('[data-edit-tx]') && !getCurrentMonth().transactions.some(t=>t.note==='변경')""",
    )
    ev(
        """()=>{$('filter-search').value='noresults';$('filter-search').dispatchEvent(new Event('input'))}"""
    )
    click(".tx-empty button")
    check(
        "reset filter",
        "!$('filter-search').value && !!document.querySelector('[data-edit-tx]')",
    )
    click("#organize")
    handles = p.locator("#organizer-list .group-line .grab")
    handles.first.scroll_into_view_if_needed()
    first, second = (handles.nth(i).bounding_box() for i in range(2))
    p.mouse.move(first["x"] + 10, first["y"] + 10)
    p.mouse.down()
    p.mouse.move(second["x"] + 10, second["y"] + 15, steps=8)
    p.mouse.up()
    check("pointer reorder", "getSortedCategories()[0].id==='demo_1'")
    click("#organizer form button")
    ev("()=>{getCurrentMonth().transactions=[];recalculateAll()}")
    click(".tx-empty button")
    check("first expense", "document.activeElement.id==='exp-note'")
    p.clock.set_fixed_time("2035-12-15T12:00:00Z")
    for width in (390, 1280):
        p.set_viewport_size(dict(width=width, height=844))
        ev("""() => {
            delete appState.months['2035-12'];
            delete appState.months['2036-01'];
        }""")
        for existing, expected in [(None, "2035-12"), ("2035-12", "2036-01"), ("2036-01", "2036-01")]:
            if existing:
                ev("key => {appState.months[key] = createEmptyMonth(key, appState.categories)}", existing)
            before = ev("JSON.stringify(appState)")
            click("#btn-toggle-new-month")
            assert p.input_value("#new-month-input") == expected
            p.fill("#new-month-input", "2037-03")
            click("#btn-cancel-new-month")
            assert ev("JSON.stringify(appState)") == before
        print("PASS month picker defaults without creating or selecting a month", width)
    assert not errors, errors
    b.close()
