"""Exercise real controls against synthetic accounts on loopback only."""
import json
import shutil
import subprocess
from playwright.sync_api import sync_playwright

server = subprocess.Popen(['node','--input-type=module','-e',"""
import {server} from './server/http.mjs';
const app=server({origin:'https://budget.example'});
app.listen(0,'127.0.0.1',()=>console.log('http://127.0.0.1:'+app.address().port));
"""], stdout=subprocess.PIPE, text=True)
try:
    origin=server.stdout.readline().strip()
    assert origin.startswith('http://127.0.0.1:')
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        for width in (390,1440):
            p=browser.new_page(viewport=dict(width=width,height=820),has_touch=width==390)
            p.set_default_timeout(9000)
            errors, posts=[], []
            p.on('pageerror',lambda e:errors.append(str(e)))
            with open('tests/preview/sample.json',encoding='utf8') as file:
                sample=json.load(file)
            sample['uiState'].update(categoryTableCollapsed=True,fixedPlanExpanded=True,budgetViewMode='chart')
            sample['selectedCompareMonths']=None
            key='a'*64
            def route(r):
                if not r.request.url.startswith(origin+'/'):return r.abort()
                if r.request.url==origin+'/api/book':
                    if r.request.method=='POST':
                        posts.append(r.request.post_data_json)
                        return r.fulfill(json=dict(revision=2))
                    return r.fulfill(json=dict(viewKey=key,welcomed=True,nickname='연습',revision=1,body=sample))
                return r.continue_()
            p.route('**/*',route)
            def load():
                p.goto(origin,wait_until='commit')
                p.frame_locator('iframe').locator('#exp-note').wait_for()
                p.locator('#opening').wait_for(state='hidden')
                return p.frames[-1]
            def state():
                return f.evaluate("""() => {
                  const b=exportLedger(), u=b.uiState;
                  return [u.categoryTableCollapsed,u.budgetViewMode,u.fixedPlanExpanded,
                    b.txDateSortOrder,b.selectedCompareMonths,document.querySelector('#compare-category-select').value];
                }""")
            f=load()
            initial=state()
            assert initial==[True,'chart',True,'desc',None,'ALL'],initial
            def click(selector):
                if width==390:f.tap(selector)
                else:f.click(selector)
            click('#btn-toggle-category-table')
            f=load()
            assert state()[0] is False
            click('#btn-view-budget-table')
            click('#btn-toggle-budget-plan')
            if not f.is_visible('#btn-sort-date'):click('#tx-filter-toggle')
            click('#btn-sort-date')
            click('#compare-month-selector input')
            f.select_option('#compare-category-select',index=1)
            saved=state()
            assert saved[:4]==[False,'table',False,'asc'] and saved[4] and saved[5]!='ALL',saved
            f=load()
            assert state()==saved,(state(),saved,errors)
            click('#btn-toggle-category-table')
            f=load()
            assert state()==[True,*saved[1:]]
            key='b'*64
            f=load()
            assert state()==initial
            key='a'*64
            f=load()
            assert state()==[True,*saved[1:]] and not posts
            f.fill('#exp-note','연습')
            f.fill('#exp-amount','2300')
            click('#expense-form [type=submit]')
            p.locator('#state').filter(has_text='계정에 저장').wait_for()
            body=posts[-1]['body']
            assert body['uiState']['budgetViewMode']=='chart' and body['txDateSortOrder']=='desc'
            assert body['selectedCompareMonths'] is None
            prefs=p.evaluate('Object.values(localStorage).map(v=>JSON.parse(v))')
            assert len(prefs)==1 and set(prefs[0])<={'collapsed','mode','plan','sort','months','comparison'}
            p.evaluate("localStorage.setItem(Object.keys(localStorage)[0], 'broken')")
            f=load()
            assert state()==initial
            p.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw Error('disabled')}})")
            f=load()
            click('#btn-toggle-category-table')
            assert not state()[0]
            assert not errors,errors
            print('PASS view persistence, account isolation, no preference POST',width)
            p.close()
        browser.close()
finally:
    server.terminate()
    server.wait()
