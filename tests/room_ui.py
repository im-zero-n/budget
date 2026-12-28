"""Test local rooms with synthetic login and disposable Postgres."""
import os,subprocess,shutil
from playwright.sync_api import sync_playwright
proc=subprocess.Popen(['node','tests/auth-console.mjs','--room'],text=True,stdin=subprocess.PIPE,stdout=subprocess.PIPE)
try:
    origin=proc.stdout.readline().strip()
    assert origin.startswith('http://127.0.0.1:')
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        errors=[]
        def page(width,signup=False):
            p=browser.new_page(is_mobile=width<768,has_touch=width<768,viewport={'width':width,'height':840})
            p.set_default_timeout(7000)
            p.on('pageerror',lambda e:errors.append(str(e)))
            p.on('response',lambda r:errors.append(r.status) if r.status>=400 and not (r.status==401 and r.url==origin+'/api/book') else None)
            p.on('console',lambda e:errors.append(e.text[:120]) if e.type=="error" and not e.text.startswith("Failed to load resource") else None)
            p.goto(origin)
            if signup:
                p.click('#signup')
                p.fill('#nickname','연습')
                p.fill('#again','test-83-synthetic')
            p.fill('#username','room_demo')
            p.fill('#password','test-83-synthetic')
            p.click('#submit')
            if signup:p.click('#start')
            p.frame_locator('iframe').locator('#exp-note').wait_for()
            return p
        def space(p,mode):
            p.click(f'[data-space="{mode}"]')
            p.locator('#workspace:not([inert])').wait_for()
            ui=p.frame_locator('iframe[src="/room/index.html"]')
            ui.locator('.calendar' if mode=='calendar' else '.roomLinks').wait_for()
            return ui
        def click(ui,action):
            ui.locator(f'[data-do="{action}"]').first.click()
        def capture(p,name):
            if os.getenv('ROOM_SHOTS'):
                p.screenshot(path=os.path.join(os.environ['ROOM_SHOTS'],name+'.png'))
        def hold_room(p):
            # Pause one local request without delaying other app traffic.
            p.evaluate("""() => {
                const fetch = window.fetch;
                window.fetch = (...args) => {
                    if (args[0] !== '/api/room') return fetch(...args);
                    window.fetch = fetch;
                    return new Promise((resolve,reject) => {
                        window.finishRead = fail => fail ? reject(503) : resolve(fetch(...args));
                    });
                };
            }""")
        def transition(p,source,target,fail=False):
            if target=='book':
                # No network read on return. Hold the commit frame for a slow paint.
                p.evaluate("""() => {
                    document.querySelector('[data-space=book]').addEventListener('click', () => {
                        const raf=window.requestAnimationFrame;
                        window.requestAnimationFrame=callback=>{
                            window.requestAnimationFrame=raf;
                            window.finishRead=()=>requestAnimationFrame(callback);
                        };
                    },{once:true});
                }""")
            else:
                hold_room(p)
            original=p.locator('#workspace iframe:visible').element_handle()
            original.evaluate("""source => {
                window.tabProbe = { flashed: false };
                function probe() {
                    if (!window.tabProbe || !document.querySelector('#workspace').inert) return;
                    const visible = [...document.querySelectorAll('#workspace iframe')].filter(f=>f.getClientRects().length);
                    if (visible.length !== 1 || visible[0] !== source || document.querySelector('#waiting').open)
                        window.tabProbe.flashed = true;
                    requestAnimationFrame(probe);
                }
                const nav=document.querySelector('#spaces');
                nav.addEventListener('click',()=>{
                    const line=getComputedStyle(nav,'::after');
                    window.tabProbe.instant=line.content!=='none' && parseFloat(line.height)>0 &&
                        line.opacity==='1' && !nav.classList.contains('loading');
                    requestAnimationFrame(probe);
                },{once:true});
            }""")
            tab=p.locator(f'[data-space="{target}"]')
            requests=[]
            def read(r):
                if r.url==origin+'/api/room': requests.append(r)
            p.on('request',read)
            p.evaluate('document.fonts.ready')
            before=tab.bounding_box()
            if p.viewport_size['width']<768: tab.tap()
            else: tab.click()
            assert p.evaluate('window.tabProbe.instant')
            assert tab.get_attribute('aria-busy')=='true'
            p.locator('#spaces.loading').wait_for()
            assert not p.is_visible('#spaceDelay')
            assert not p.locator('#state .working').count()
            assert p.inner_text('#spaceStatus')==tab.inner_text()+' 여는 중'
            assert tab.bounding_box()==before,(before,tab.bounding_box())
            # Hold longer than the global dialog threshold. The source must stay
            # on screen for every animation frame, even on an unsuccessful read.
            p.wait_for_timeout(1300)
            assert not p.is_visible('#waiting')
            if fail:
                p.locator('#spaceDelay').wait_for()
                assert tab.inner_text() in p.inner_text('#spaceDelay')
                assert not p.is_visible('#waiting')
                capture(p,f'slow-{source}-{target}-{p.viewport_size["width"]}')
            assert p.evaluate("() => typeof window.finishRead === 'function'")
            assert original.is_visible() and p.locator('#workspace iframe:visible').count()==1
            assert p.locator('#spaces [aria-pressed=true]').get_attribute('data-space')==source
            assert not p.evaluate("() => window.tabProbe.flashed")
            p.evaluate("() => {delete window.tabProbe}")
            if not fail: capture(p,f'loading-{source}-{target}-{p.viewport_size["width"]}')
            p.evaluate("fail => {window.finishRead(fail); delete window.finishRead}",fail)
            p.locator('#workspace:not([inert])').wait_for()
            assert not p.locator('#waiting').is_visible()
            p.remove_listener('request',read)
            assert len(requests)==(0 if target=='book' or fail else 1)
            assert not p.locator('#spaces.loading, #spaces [aria-busy]').count()
            assert not p.inner_text('#spaceStatus') and not p.is_visible('#spaceDelay')
            assert p.locator('#workspace iframe').count()==(1 if target=='book' else 2)
            assert p.locator('#spaces [aria-pressed=true]').get_attribute('data-space')==(source if fail else target)
            if fail:
                assert p.evaluate("getComputedStyle(document.querySelector('#spaces'),'::after').content==='none'")
                assert original.is_visible() and '열지 못했어요' in p.inner_text('#notice')
            else:
                assert not original.is_visible()
                if target=='book':
                    assert p.locator('iframe[src="/frame"]').is_visible()
                    return
                ui=p.frame_locator('iframe[src="/room/index.html"]')
                ui.locator('.calendar' if target=='calendar' else '.roomLinks').wait_for()
        def check_transitions(p):
            transition(p,'book','calendar')
            transition(p,'calendar','book')
            transition(p,'book','room')
            transition(p,'room','book')
            transition(p,'book','calendar')
            transition(p,'calendar','room')
            transition(p,'room','calendar',fail=True)
            transition(p,'room','calendar')
            for source in ('calendar','room'):
                if source=='room': transition(p,'book','room')
                # Even a transient dialog over the ledger is a regression.
                assert p.locator('#spaces [aria-pressed=true]').get_attribute('data-space')==source
                capture(p,f'{source}-before-book-{p.viewport_size["width"]}')
                p.evaluate("""() => {
                    const dialog = document.querySelector('#waiting');
                    const book = document.querySelector('iframe[src="/frame"]');
                    const previous = document.querySelector('#spaces [aria-pressed=true]');
                    const source = document.querySelector('#workspace iframe:not([hidden])');
                    const probe = window.returnProbe = {dialog:dialog.open, frames:0, badFrame:false};
                    probe.observer = new MutationObserver(() => {probe.dialog=true});
                    probe.observer.observe(dialog, {attributes:true, attributeFilter:['open']});
                    document.querySelector('[data-space=book]').addEventListener('click', () => {
                        requestAnimationFrame(function sample() {
                            // The old view may still be visible before the commit callback.
                            // Never show the book early, show both, or revert after switching.
                            const active = document.querySelector('#spaces [aria-pressed=true]');
                            const visible = [...document.querySelectorAll('#workspace iframe')].filter(f=>f.getClientRects().length);
                            const ready = active.dataset.space==='book';
                            if (dialog.open || visible.length!==1 || visible[0] !== (ready ? book : source) ||
                                (!ready && (active!==previous || probe.frames>0))) probe.badFrame=true;
                            if (ready) {
                                const line=getComputedStyle(document.querySelector('#spaces'),'::after');
                                if (line.content!=='none' && parseFloat(line.height)>0 && Number(line.opacity)>0)
                                    probe.sawLine=true;
                            }
                            if (++probe.frames<3) requestAnimationFrame(sample);
                        });
                    }, {once:true});
                }""")
                if p.viewport_size['width']<768:
                    p.tap('[data-space=book]')
                else:
                    p.click('[data-space=book]')
                p.evaluate("() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve))))")
                capture(p,f'{source}-after-book-{p.viewport_size["width"]}')
                p.wait_for_timeout(1300)
                assert p.evaluate("""() => {
                    const probe = window.returnProbe;
                    probe.observer.disconnect();
                    delete window.returnProbe;
                    return probe.frames===3 && probe.sawLine && !probe.dialog && !probe.badFrame &&
                        getComputedStyle(document.querySelector('#spaces'),'::after').content==='none';
                }""")
                assert p.locator('iframe[src="/frame"]').is_visible()
                assert p.locator('#workspace iframe').count()==1
                assert not p.is_visible('#waiting') and not p.is_visible('#state .working')
                assert p.locator('#spaces [aria-pressed=true]').get_attribute('data-space')=='book'
                if p.viewport_size['width']<768:
                    assert p.locator(f'[data-space={source}]').evaluate("el=>getComputedStyle(el).backgroundColor==='rgba(0, 0, 0, 0)'")
        def fits(p):
            assert all(f.evaluate('document.documentElement.scrollWidth<=innerWidth') for f in p.frames)
        try:
            p=page(390,True)
            check_transitions(p)
            ledger=p.frame_locator('iframe[src="/frame"]')
            rates=ledger.locator('#exp-note').evaluate("""() => {
                const id = getBudgetDisplayItems()[0].memberCatIds[0];
                return [8499,8500,10000,10001].map(amount=>{
                    const [row] = calendarBreakdown({
                        ...appState.months[appState.activeMonth],
                        budgetsById:{[id]:10000}, transactions:[{categoryId:id,amount}]
                    });
                    return [row.color,getStatusInfo(10000,10000-amount).label];
                });
            }""")
            assert rates==[['#15803d','여유'],['#b45309','주의'],['#b45309','주의'],['#b91c1c','초과']],rates
            # Show a synthetic over-budget row without writing to the ledger.
            ledger.locator('#exp-note').evaluate("""() => {
                const original = window.calendarBreakdown;
                window.calendarBreakdown = month => {
                    const id = getBudgetDisplayItems()[0].memberCatIds[0];
                    const [row]=original({...month,budgetsById:{[id]:10000},
                        transactions:[{categoryId:id,amount:12000}]});
                    return [row,...Array.from({length:11},(_,i)=>({
                        ...row,label:'항목 '+i,spent:5000,color:'#15803d'
                    }))];
                };
                window.restoreBreakdown = () => {window.calendarBreakdown = original};
            }""")
            ui=space(p,'calendar')
            for width in (320,390,780,781,1440):
                p.set_viewport_size({'width':width,'height':840})
                assert ui.locator('.closingRow').count()==12
                gift=ui.get_by_role('heading',name='결산 선물').bounding_box()
                record=ui.get_by_role('heading',name='이달의 기록').bounding_box()
                report=ui.locator('.closingRow').first.bounding_box()
                assert gift['x']==record['x'] and gift['y']>record['y']
                if width>780: assert gift['x']<report['x']
                else: assert gift['y']<report['y']
                assert ui.locator('.closingRow .over').inner_text()=='120.0%'
                assert ui.locator('.closingRow .over + svg rect').last.get_attribute('fill')=='#b91c1c'
                fits(p)
            ledger.locator('#exp-note').evaluate("() => window.restoreBreakdown()")
            p.set_viewport_size({'width':390,'height':840})
            ui=space(p,'room')
            fits(p)
            assert not ui.locator('.wishCard').count()
            click(ui,'go(2)')
            click(ui,'preview(38)')
            click(ui,'like(38)')
            ui.locator('.savedHeart').first.wait_for()
            click(ui,'go(1)')
            assert '10개 더 모으면 돼요.' in ui.locator('.wishCard').inner_text()
            capture(p,'wish-mobile')
            p.set_viewport_size({'width':320,'height':680})
            fits(p)
            p.set_viewport_size({'width':390,'height':840})
            click(ui,'viewWish(38)')
            click(ui,'like(38)')
            ui.locator('.savedHeart').first.wait_for(state='hidden')
            click(ui,'go(1)')
            assert not ui.locator('.wishCard').count()
            click(ui,'todayEntry()')
            ui.locator('dialog[open]').wait_for()
            assert not ui.locator('.today.zero').count()
            click(ui,'dismiss()')
            ui=space(p,'room')
            click(ui,'openGifts()')
            ui.locator('.giftRoom').wait_for()
            for i in range(13):
                ui.locator('[data-gift]').nth(i).click()
                assert '내 방에 미리 놓아 봤어요. 실제 배치는 그대로예요.' in ui.locator('#giftStage').inner_text()
            for width in (320,390,639,640,767,768,780,781,1023,1024,1440,390):
                p.set_viewport_size({'width':width,'height':840})
                fits(p)
                title=ui.locator('h1').evaluate("el=>getComputedStyle(el).fontSize")
                assert title==('18px' if width<640 else '20px' if width<1024 else '23px'),(width,title)
            for gift in (163,167):
                ui.locator(f'[data-gift="{gift}"]').click()
                capture(p,'gift-'+str(gift))
            fits(p)
            click(ui,'go(1)')
            click(ui,'go(2)')
            fits(p)
            assert ui.locator('.shopBalance .candyIcon').count()==1
            assert '보유 아이템' in ui.locator('.shopBalance').inner_text()
            capture(p,'shop-check')
            ui.locator('#kind-1').click()
            assert 0<ui.locator('[data-sample]').count()<189
            ui.locator('#kind-0').click()
            ui.locator('#filter-sort').select_option(label='테마순')
            assert ui.locator('.themeHeading').count()>5
            click(ui,'browse(1)')
            assert ui.locator('#filter-sort').count()==0
            assert ui.locator('.themes button').count()==19
            toggle=ui.locator('#themeToggle')
            assert toggle.get_attribute('aria-expanded')=='false'
            assert ui.locator('.themes button:visible').count()==5
            assert ui.locator('.themes [aria-pressed=true]').is_visible()
            capture(p,'themes-default')
            toggle.click()
            assert toggle.get_attribute('aria-expanded')=='true'
            for width in (320,360,390,590,591,768,781,1440,390):
                p.set_viewport_size({'width':width,'height':840})
                assert toggle.is_visible()==(width<=590)
                assert ui.locator('.themePicker').evaluate("""e=>e.scrollWidth<=e.clientWidth &&
                    e.scrollHeight<=e.clientHeight && [...e.querySelectorAll('.themes button')].every(b=>
                    b.offsetHeight && b.scrollWidth<=b.clientWidth)"""),width
            capture(p,'themes-grid')
            for i in (18,16,17):
                item=ui.locator('.themes button').nth(i)
                before=item.evaluate('e=>{e.scrollIntoView({block:"center"});return e.getBoundingClientRect().top}')
                item.click()
                assert ui.locator('.themes button:visible').count()==19
                assert item.get_attribute('aria-pressed')=='true'
                assert abs(item.evaluate('e=>e.getBoundingClientRect().top')-before)<2
                assert item.inner_text().strip() in ui.locator('.shopScene').get_attribute('aria-label')
            toggle.click()
            assert toggle.get_attribute('aria-expanded')=='false'
            for width, count in ((390,5),(320,3),(1440,19),(390,5)):
                p.set_viewport_size({'width':width,'height':840})
                assert ui.locator('.themes button:visible').count()==count
                assert ui.locator('.themes [aria-pressed=true]').is_visible()
            click(ui,'browse(2)')
            click(ui,'browse(1)')
            assert ui.locator('.themes [aria-pressed=true]').inner_text().strip()=='구름 간이역'
            assert toggle.get_attribute('aria-expanded')=='false'
            toggle.click()
            assert toggle.get_attribute('aria-expanded')=='true'
            for i in range(ui.locator('.themes button').count()):
                click(ui,'selectCollection('+str(i)+')')
                assert ui.locator('[data-sample]').count()>0
                assert ' · 토끼 · ' in ui.locator('.shopScene').get_attribute('aria-label')
                fits(p)
            capture(p,'themes')
            click(ui,'go(1)')
            click(ui,'go(2)')
            click(ui,'browse(1)')
            assert toggle.get_attribute('aria-expanded')=='false'
            assert ui.locator('.themes [aria-pressed=true]').is_visible()
            click(ui,'browse(0)')
            click(ui,'preview(58)')
            fits(p)
            capture(p,'shop-item')
            p.set_viewport_size({'width':320,'height':680})
            fits(p)
            p.set_viewport_size({'width':390,'height':840})
            ui=space(p,'calendar')
            fits(p)
            capture(p,'cal-check')
            ui.locator('.today').click()
            before=p.inner_text('#state')
            hold_room(p)
            ui.get_by_text('무지출 표시',exact=True).click()
            p.locator('#state .working').wait_for()
            p.wait_for_timeout(1350)
            assert '무지출 저장 중' in p.inner_text('#state') and not p.is_visible('#waiting')
            assert not ui.locator('#toast').inner_text() and not p.inner_text('#notice')
            capture(p,'inline-save')
            p.evaluate('() => {window.finishRead(false); delete window.finishRead}')
            ui.locator('.today.zero').wait_for()
            assert p.inner_text('#state')==before
            assert ui.locator('.zero .sprout').count()==1
            pc=page(1440)
            check_transitions(pc)
            u=space(pc,'room')
            assert '10개' in u.locator('.wallet').inner_text()
            click(u,'go(2)')
            click(u,'browse(0)')
            assert u.locator('[data-sample]').count()==189
            # Use the item ID on the button. Some artwork contains nested SVGs.
            tight=u.locator('[data-sample]').evaluate_all('''cards=>cards.filter(card=>{
                const {x,y,width,height}=card.querySelector(':scope > svg').getBBox()
                return x<1 || y<1 || x+width>69 || y+height>60
            }).map(card=>card.dataset.sample)''')
            assert not tight,tight
            u.locator('[data-sample]').evaluate_all('(nodes)=>nodes.forEach(n=>n.click())')
            click(u,'preview(58)')
            assert '실제 배치는 그대로예요.' in u.locator('#fitting').inner_text()
            click(u,'preview(5)')
            u.locator('[data-slot="0"]').click()
            assert '원목 책상' in u.locator('#fitting').inner_text()
            assert u.locator('[data-slot="0"]').get_attribute('aria-pressed')=='true'
            u.locator('[data-slot="2"]').press('Enter')
            assert u.locator('[data-slot="2"]').get_attribute('aria-pressed')=='true'
            click(u,'preview(38)')
            click(u,'like(38)')
            u.locator('.savedHeart').first.wait_for()
            click(u,'go(1)')
            assert '오늘은 무지출' in u.locator('.recordCard').inner_text()
            assert '이제 살 수 있어요!' in u.locator('.wishCard').inner_text()
            capture(pc,'wish-pc')
            click(u,'viewWish(38)')
            assert u.locator('.store button.chosen').count()==1
            hold_room(pc)
            click(u,'buy(38)')
            pc.locator('#state .working').wait_for()
            assert pc.inner_text('#state')=='구매 중' and not pc.is_visible('#waiting')
            capture(pc,'inline-buy')
            pc.evaluate('() => {window.finishRead(false); delete window.finishRead}')
            u.locator('[data-do="placeFromShop(38)"]').wait_for()
            assert not u.locator('dialog').is_visible()
            assert u.locator('.store button.chosen').count()==1
            click(u,'placeFromShop(38)')
            u.locator('.undoShop').wait_for()
            click(u,'undoShop()')
            u.locator('.undoShop').wait_for(state='hidden')
            click(u,'preview(38)')
            click(u,'placeFromShop(38)')
            u.locator('.undoShop').wait_for()
            click(u,'go(1)')
            assert not u.locator('.wishCard').count()
            click(u,'startEdit()')
            click(u,'setPane(1)')
            assert u.locator('.inventory h3').all_text_contents()[:2]==['동물 친구','포즈']
            assert u.locator('.animalHeading button').inner_text()=='자리 바꾸기'
            click(u,"choose('pet',6)")
            pc.once('dialog',lambda dialog:dialog.dismiss())
            pc.click('[data-space=calendar]')
            assert pc.locator('#spaces [aria-pressed=true]').get_attribute('data-space')=='room'
            assert u.locator("""[data-do="choose('pet',6)"]""").get_attribute('class')=='chosen'
            click(u,"choose('gesture',1)")
            click(u,"setPane(2)")
            click(u,"setFinish('pattern',2)")
            click(u,"setPane(3)")
            click(u,"preset(1)")
            click(u,"setPane(0)")
            click(u,"pick(2)")
            click(u,"pick(2)")
            capture(pc,'editor-check')
            click(u,'editDone(true)')
            u.locator('.roomLinks').wait_for()
            assert '0개' in u.locator('.wallet').inner_text()
            click(u,'go(2)')
            click(u,'browse(1)')
            u.locator('.themes button').filter(has_text='겨울 극장').click()
            scene=u.locator('.shopScene')
            assert scene.get_attribute('aria-label')=='겨울 극장 · 수달 · 패딩 조끼 · 복슬 귀마개'
            click(u,'switchLook()')
            assert scene.get_attribute('aria-label')=='겨울 극장 · 수달 · 구름 솜옷 · 복슬 귀마개'
            click(u,'preview(152)')
            click(u,'preview(null)')
            assert scene.get_attribute('aria-label')=='겨울 극장 · 수달 · 구름 솜옷 · 복슬 귀마개'
            click(u,'go(1)')
            m=space(p,'room')
            click(m,'startEdit()')
            click(m,'setPane(1)')
            assert m.locator("""[data-do="choose('pet',6)"]""").get_attribute('class')=='chosen'
            fits(p)
            click(m,'editDone(false)')
            ui=space(p,'calendar')
            ui.locator('.today').click()
            ui.get_by_text('지출 입력',exact=True).click()
            book=p.frame_locator('iframe[src="/frame"]')
            book.locator('#exp-note').fill('테스트 적금')
            book.locator('#exp-amount').fill('4300')
            with p.expect_response(lambda r:r.url==origin+'/api/book' and r.request.method=='POST') as res:
                book.locator('#expense-form [type=submit]').click()
            assert res.value.status==200
            ui=space(p,'calendar')
            ui.locator('.today.checked').wait_for()
            assert '저축 제외 지출 0원' in ui.locator('#view').inner_text()
            totals=ui.locator('.sum').inner_text()
            assert '미설정' in totals and '4,300원' in totals and '초과' not in totals,totals
            fits(p)
            p.set_viewport_size({'width':320,'height':680})
            fits(p)
            u=space(p,'room')
            click(u,'wallet()')
            u.locator('dialog').wait_for()
            click(u,'dismiss()')
            assert not errors,errors
            print('PASS mobile and desktop room, shop, gallery, saving, calendar')
        except Exception:
            print(errors[:8])
            for f in p.frames:print(f.url,f.locator('body').inner_text()[:180])
            raise
finally:
    proc.communicate('stop\n')
