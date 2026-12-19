"""Two independent browser contexts against the temporary local database."""
import subprocess,shutil
from playwright.sync_api import sync_playwright
proc=subprocess.Popen(['node','tests/auth-console.mjs'],text=True,stdin=subprocess.PIPE,stdout=subprocess.PIPE)
def read():
    return proc.stdout.readline().strip()
try:
    origin=read()
    assert origin.startswith('http://127.0.0.1:')
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        errors=[]
        def page(width):
            p=browser.new_page(viewport={'width':width,'height':840})
            p.set_default_timeout(5000)
            p.on('pageerror',lambda e:errors.append(str(e)))
            return p
        def signup(p,user):
            p.goto(origin + "/share")
            p.click('#signup')
            p.fill('#nickname','연습')
            p.fill('#username',user)
            for i in ['password','again']:p.fill('#'+i,'test-83-synthetic')
            p.click('#submit')
            p.click('#start')
            ready(p)
        def login(p,user):
            p.goto(origin)
            p.fill('#username',user)
            p.fill('#password','test-83-synthetic')
            p.click('#submit')
            ready(p)
        def ready(p):
            p.frame_locator('iframe').locator('#exp-note').wait_for()
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
            assert p.locator('#file').is_hidden()
            assert p.locator('iframe').bounding_box()['width']==p.viewport_size['width']
            assert p.locator('header').bounding_box()['height']<120
        def status(p,text):
            try:p.locator('#state').filter(has_text=text).wait_for()
            except Exception:
                print('status',p.inner_text('#state'))
                raise
        def reopen(p):
            p.reload()
            ready(p)
        p=browser.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
        p.set_default_timeout(12000)
        signup(p,'probe_123')
        f=p.frames[-1]
        f.click('#btn-view-budget-table')
        p.on('pageerror',lambda e: errors.append(str(e)))
        def settled():
            status(p,"계정에 저장")
        def budget(frame):
            return frame.evaluate("computeMetrics(getCurrentMonth()).budgetByRowId[getBudgetDisplayItems()[0].rowId]")
        def plan(frame):
            return frame.evaluate('appState.fixedPlan.breakdownRows[0].items[0].amount')
        for selector,value,get in [('[data-budget-row-id]',123456,budget),('[data-fp-field=amount]',234567,plan)]:
            if 'fp-' in selector:f.tap('#btn-edit-budget-plan')
            a=f.locator(selector).first
            b=f.locator(selector).nth(1)
            a.tap()
            a.fill(str(value))
            assert get(f)==value
            b.tap()
            assert b.evaluate('x=>document.activeElement===x')
            settled()
            a.tap()
            a.fill('')
            p.wait_for_timeout(450)
            assert get(f)==value
            with p.expect_response(lambda r:r.url==origin+'/api/book' and r.request.method=='POST') as save:
                a.press_sequentially('345678')
            assert save.value.ok
            assert get(f)==345678 and a.input_value()=='345,678'
            assert a.evaluate('x=>document.activeElement===x')
            settled()
            a.fill('12x')
            assert get(f)==345678 and not a.evaluate('x=>x.validity.valid')
            a.fill('0')
            b.tap()
            settled()
            assert get(f)==0
            a.fill(str(value))
            if 'fp-' in selector:
                f.tap('#btn-edit-budget-plan')
                settled()
                f.tap('#btn-edit-budget-plan')
            else:
                f.tap('#btn-view-budget-chart')
                settled()
                f.tap('#btn-view-budget-table')
            assert get(f)==value
            print('PASS touch focus, clear, retype, rejected text, zero, immediate switch',selector)
        f.fill('#plan-expected-income','2100000')
        f.fill('#plan-sheet-notes','offline test')
        f.locator('[data-fp-field=label]').first.fill("연습 항목")
        f.locator('[data-fp-field=amount]').first.fill('98765')
        f.evaluate("document.querySelector('#btn-edit-budget-plan').click()")
        settled()
        assert plan(f)==98765
        f.fill('#exp-note','연습')
        f.tap('.calcOpen')
        f.fill('#exp-expression','1000+2400')
        f.tap('#exp-eval')
        assert f.input_value('#exp-amount')=='3,400'
        f.locator('.quick-amt').first.tap()
        assert f.input_value('#exp-amount')=='4,400'
        f.tap('#expense-form [type=submit]')
        settled()
        f.locator('[data-edit-tx]').first.tap()
        f.fill('#edit-amount','7654')
        f.tap('#edit-form [type=submit]')
        settled()
        def verify(p):
            f=p.frames[-1]
            assert budget(f)==123456 and plan(f)==98765
            assert f.evaluate("appState.fixedPlan.expectedIncome===2100000 && appState.fixedPlan.notesText==='offline test' && appState.fixedPlan.breakdownRows[0].items[0].label==='연습 항목'")
            assert f.evaluate('getCurrentMonth().transactions[0].amount===7654')
        f.tap("#btn-edit-budget-plan")
        for width in (320,375,430,768):
            p.set_viewport_size({'width':width,'height':810})
            for selector in ('[data-budget-row-id]', '[data-fp-field=amount]'):
                inputs=f.locator(selector)
                inputs.first.tap()
                assert inputs.first.evaluate('x=>document.activeElement===x && x.getBoundingClientRect().width>40')
                inputs.nth(1).tap()
                assert inputs.nth(1).evaluate('x=>document.activeElement===x')
            assert f.evaluate('document.documentElement.scrollWidth<=innerWidth')
            print('PASS touch layout',width)
        reopen(p)
        verify(p)
        pc=page(1440)
        login(pc,'probe_123')
        verify(pc)
        assert not errors,errors
        print('PASS mobile reload and independent PC account read')
finally:
    print('stop',file=proc.stdin,flush=True)
    proc.stdin.close()
    proc.wait(timeout=10)
