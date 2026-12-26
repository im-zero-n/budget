"""Real UI with isolated PostgreSQL and an offline authentication provider."""
import shutil
import subprocess
from playwright.sync_api import sync_playwright

proc = subprocess.Popen(['node','tests/auth-console.mjs'],text=True,stdin=subprocess.PIPE,stdout=subprocess.PIPE)
try:
    origin=proc.stdout.readline().strip()
    assert origin.startswith('http://127.0.0.1:')
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        p=browser.new_page(viewport={'width':390,'height':810})
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.on('request',lambda r:errors.append('external request') if not r.url.startswith((origin+'/','blob:','data:')) else None)
        p.set_default_timeout(6000)
        p.clock.install()
        p.goto(origin)
        def visible(selector):
            p.locator(selector).wait_for()
        def hold(path):
            p.evaluate("""path => {
              const send = window.fetch;
              window.fetch = (...args) => {
                if (args[0] !== '/api/' + path) return send(...args);
                window.fetch = send;
                return new Promise(resolve => {
                  window.resume = () => { delete window.resume; resolve(send(...args)) };
                });
              };
            }""",path)
        def ready():
            p.frame_locator('iframe').locator('#exp-note').wait_for()
        def fits():
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth && stage.scrollWidth<=stage.clientWidth')
        visible('#submit')
        for width in (320,390,767,768,1024,1280):
            p.set_viewport_size({'width':width,'height':820})
            sizes=p.evaluate("""async () => {
                const size = e => parseFloat(getComputedStyle(e).fontSize);
                const dialog = document.getElementById('waiting');
                const label = document.getElementById('progress');
                label.textContent = '예시 가계부를 준비하고 있어요.';
                dialog.showModal();
                await document.fonts.ready;
                const oneLine = label.offsetHeight <= parseFloat(getComputedStyle(label).lineHeight) + 1;
                const result = ['#title','#account h2','#ask h2','#progress','#delay'].map(
                    selector => size(document.querySelector(selector))
                );
                const style = getComputedStyle(label);
                result.push(style.fontWeight, style.webkitTextStrokeWidth);
                dialog.close();
                label.textContent = '';
                return [...result, oneLine];
            }""")
            expected=[20,17,17,15,13] if width<768 else [25,20,20,17,13]
            expected.extend(['400','0.1px',True])
            assert sizes==expected,(width,sizes)
        print('PASS entry, dialog and loading typography',flush=True)
        p.set_viewport_size({'width':390,'height':820})
        assert not p.is_checked('#keep') and not p.is_visible('#demo')
        calls=[]
        def track(r):
            if '/api/' in r.url: calls.append(r.url)
        p.on('request',track)
        for w,button in [(320,'#guestSignup'),(1280,'#guestLogin')]:
            p.set_viewport_size({'width':w,'height':820})
            p.click('#guest')
            ready()
            fits()
            assert not p.is_visible('#exit') and not p.is_visible('#profile')
            assert '저장되지 않아요' in p.inner_text('#state')
            f=p.frames[-1]
            assert f.evaluate('getCurrentMonth().transactions.length')==8
            f.fill('#exp-note','체험 기록')
            f.fill('#exp-amount','4300')
            f.locator('#expense-form [type=submit]').click()
            assert f.evaluate('getCurrentMonth().transactions.length')==9
            p.clock.fast_forward(250000)
            p.click(button)
            assert not p.locator('iframe').count()
            if button=='#guestSignup':
                visible('#nickname')
                p.click('#back')
            visible('#guest')
        assert not calls,calls
        p.remove_listener('request',track)
        print('PASS guest demo, no API calls, fresh sample and both exits',flush=True)
        p.set_viewport_size({'width':390,'height':820})
        p.check('#keep')
        visible('#duration')
        p.click('#recover')
        visible('#lost')
        p.click('#create')
        p.fill('#username','sample_20')
        p.fill('#password','only-for-testing')
        visible('#available.good')
        p.fill('#nickname','봄이')
        p.fill('#again','only-for-test')
        p.click('#submit')
        visible('#confirmHint.bad')
        p.fill('#again','only-for-testing')
        p.click('#submit')
        visible('#demo')
        for width in [320,390,1280]:
            p.set_viewport_size({'width':width,'height':820})
            fits()
            p.click('#manual')
            heading=p.locator('#guide h2:visible')
            heading.wait_for()
            assert heading.evaluate('e=>getComputedStyle(e).fontSize')==('17px' if width<768 else '22px')
            positions=set()
            for i in range(12):
                p.select_option('#guide select',str(i))
                p.eval_on_selector('.photo','img=>img.decode()')
                assert p.eval_on_selector('#guide','d=>d.scrollWidth<=d.clientWidth+1'),(width,i)
                positions.add(p.locator('#guide footer').bounding_box()['y'])
                assert p.eval_on_selector('.spread','el=>el.scrollWidth<=el.clientWidth+1')
            assert len(positions)==1,(width,positions)
            p.click('.shot')
            visible('.zoom')
            p.click('.backZoom')
            p.click('.next')
        print('PASS signup, confirmation, guide and zoom at 320, 390, 1280',flush=True)
        # A failed first-run request must not expose the book or leave a timer behind.
        p.route('**/api/welcome', lambda route:route.fulfill(status=503,json={'ok':False}),times=1)
        p.click('#demo')
        p.locator('#result').filter(has_text='결과를 확인하지 못했어요').wait_for()
        assert not p.locator('iframe').count()
        p.click('#demo')
        ready()
        f=p.frames[-1]
        assert f.inner_text('h1')=='예시 가계부'
        assert f.evaluate('getCurrentMonth().transactions.length')==8
        f.evaluate("""() => {
            const id=getCurrentMonth().transactions[0].categoryId;
            const cat=appState.categories.find(c=>c.id===id);
            cat.label='[자기계발] 온라인 영어 회화 수업';
            cat.groupIcon='none';
            recalculateAll();
        }""")
        f.evaluate("document.fonts.ready")
        for w in (320,360,390,430,640,767,768,900,1024,1440):
            p.set_viewport_size({'width':w,'height':820})
            fits()
            # Ledger roles in docs/typography.md. Measure the rendered frame, including its overrides.
            actual=f.evaluate("""() => [
                'header h1', '#month-select', '#btn-toggle-new-month', '#category-table-body td',
                '.bars article', '#exp-amount', '.keys button', '#tx-table-body td:nth-child(4)',
                '#compare-category-select', '#plan-expected-income-formatted', '#organizer-title',
                '#icon-picker h2', '#edit-title'
            ].map(s=>parseFloat(getComputedStyle(document.querySelector(s)).fontSize))""")
            if w < 768:
                expected=[18 if w<640 else 20,14,12,12,12,14,16,15,14,16 if w<640 else 18,17,17,16]
            elif w < 1024:
                expected=[20,12,12,12,13,12,16,13,12,18,17,18,16]
            else:
                expected=[23,14,14,15,15,15,17,15,14,20,18,18,18]
            assert actual==expected,(w,actual)
            assert f.evaluate("""() => {
              const badges=[...document.querySelectorAll('#tx-table-body td:nth-child(2) span.rounded-md')];
              return badges.some(b=>b.querySelector('svg')) && badges.some(b=>!b.querySelector('svg')) &&
                badges.every(b=>(getComputedStyle(b,'::before').content==='none')===!!b.querySelector('svg')) &&
                [...document.querySelectorAll('#plan-table .plan-group')].every(e=>e.scrollWidth<=e.clientWidth+1) &&
                (innerWidth<768 || [...document.querySelectorAll('#tx-table-body td:nth-child(2)>span')]
                  .every(e=>e.offsetHeight<32 && e.scrollWidth<=e.clientWidth+1));
            }"""),w
        print('PASS category wrapping and single markers',flush=True)
        f.fill('#exp-note','연습')
        p.clock.fast_forward(121000)
        assert not p.is_visible('#ask')
        f.eval_on_selector('#exp-note','el=>el.blur()')
        p.clock.fast_forward(1500)
        visible('#ask')
        assert '오늘 쓴 돈' in p.inner_text('#question')
        p.click('#stay')
        p.reload()
        ready()
        p.clock.fast_forward(121000)
        visible('#ask')
        assert '다시 체험' in p.inner_text('#invitation')
        assert p.inner_text('#stay')=='계속 체험하기'
        p.click('#go')
        visible('#profile')
        ready()
        assert p.frames[-1].evaluate('getCurrentMonth().transactions.length')==0
        p.click('#help')
        p.click('#try')
        ready()
        p.clock.fast_forward(250000)
        assert not p.is_visible('#ask')
        p.click('#exit')
        visible('#profile')
        ready()
        print('PASS two practice prompts, editing deferral and isolated re-entry',flush=True)
        p.click('#profile')
        assert not p.is_visible('#openAdmin')
        p.fill('#name','여름')
        hold('nickname')
        p.click('#rename button')
        p.clock.fast_forward(3200)
        assert p.is_visible('#accountResult .working') and not p.is_visible('#waiting')
        assert '변경하고 있어요' in p.inner_text('#accountResult')
        p.evaluate('window.resume()')
        p.locator('#accountResult').filter(has_text='닉네임을 변경했어요').wait_for()
        assert '여름' in p.inner_text('#identity')
        assert p.frames[-1].inner_text('h1')=='여름의 가계부'
        p.click('#security summary')
        for i in ['current','next','confirmNew']:
            p.click('#'+i+' + button')
            assert p.get_attribute('#'+i,'type')=='text'
            p.fill('#'+i,'only-for-testing' if i=='current' else 'only-for-testing-2')
        p.click('#change .primary')
        p.locator('#accountResult').filter(has_text='다른 기기').wait_for()
        p.click('#logout')
        visible('#submit')
        p.fill('#username','sample_20')
        p.fill('#password','only-for-testing-2')
        p.check('#keep')
        hold('login')
        p.click('#submit')
        p.clock.fast_forward(400)
        assert p.is_visible('#result .working') and not p.is_visible('#waiting')
        p.clock.fast_forward(1000)
        assert p.is_visible('#waiting') and not p.is_visible('#result .working')
        assert '로그인하고 있어요' in p.inner_text('#progress')
        p.evaluate('window.resume()')
        ready()
        p.locator('#waiting').wait_for(state='hidden')
        assert p.context.cookies()[0]['expires']>0
        p.set_viewport_size({'width':320,'height':760})
        fits()
        p.click('#profile')
        p.once('dialog',lambda d:d.accept())
        p.click('#all')
        visible('#submit')
        assert not p.context.cookies()
        assert not errors,errors
        print('PASS nickname, password change, login retention and all-device logout')
finally:
    print('stop',file=proc.stdin,flush=True)
    proc.stdin.close()
    proc.wait(timeout=12)
