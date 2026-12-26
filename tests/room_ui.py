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
            p=browser.new_page(viewport={'width':width,'height':840})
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
            ui=p.frame_locator('iframe[src="/room/index.html"]')
            ui.locator('.calendar' if mode=='calendar' else '.roomLinks').wait_for()
            return ui
        def click(ui,action):
            ui.locator(f'[data-do="{action}"]').first.click()
        def capture(p,name):
            if os.getenv('ROOM_SHOTS'):
                p.screenshot(path=os.path.join(os.environ['ROOM_SHOTS'],name+'.png'))
        def fits(p):
            assert all(f.evaluate('document.documentElement.scrollWidth<=innerWidth') for f in p.frames)
        try:
            p=page(390,True)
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
            assert 0<ui.locator('[data-sample]').count()<153
            ui.locator('#kind-0').click()
            ui.locator('#filter-sort').select_option(label='테마순')
            assert ui.locator('.themeHeading').count()>5
            click(ui,'browse(1)')
            assert ui.locator('#filter-sort').count()==0
            for i in range(ui.locator('.themes button').count()):
                click(ui,'selectCollection('+str(i)+')')
                assert ui.locator('[data-sample]').count()>0
                fits(p)
            capture(p,'themes')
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
            ui.get_by_text('무지출 표시',exact=True).click()
            ui.locator('.today.zero').wait_for()
            assert ui.locator('.zero .sprout').count()==1
            pc=page(1440)
            u=space(pc,'room')
            assert '10개' in u.locator('.wallet').inner_text()
            click(u,'go(2)')
            click(u,'browse(0)')
            assert u.locator('[data-sample]').count()==153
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
            click(u,'buy(38)')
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
            click(u,'startEdit()')
            click(u,'setPane(1)')
            click(u,"choose('pet',6)")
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
