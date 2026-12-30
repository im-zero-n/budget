"""Offline sample from all three entry points, including a signed-in account."""
import calendar, os, shutil, subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

proc = subprocess.Popen(['node','tests/auth-console.mjs','--room','--social'],
                        text=True, stdin=subprocess.PIPE, stdout=subprocess.PIPE)
try:
    origin = proc.stdout.readline().strip()
    assert origin.startswith('http://127.0.0.1:')
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
        p = browser.new_page(viewport={'width':390,'height':850})
        p.set_default_timeout(8000)
        calls, errors = [], []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.on('request', lambda r: calls.append(r.url) if '/api/' in r.url or not r.url.startswith((origin+'/', 'blob:', 'data:')) else None)
        p.on('console',lambda e:errors.append(e.text[:120]) if e.type=='error' and '401' not in e.text else None)
        p.goto(origin+'/share')
        ui = p.frame_locator('iframe[src="/practice/index.html"]')
        book = p.frame_locator('iframe[src="/frame"]')
        def tab(name):
            p.click(f'[data-space="{name}"]')
            p.locator('#workspace:not([inert])').wait_for()
            if name=='book':
                book.locator('#exp-note').wait_for()
            else:
                ui.locator('.calendar' if name=='calendar' else '.roomLinks').wait_for()
        def button(label):
            ui.get_by_role('button',name=label,exact=True).first.click()
        def action(name):
            ui.locator(f'[data-do="{name}"]').first.click()
        def close():
            ui.locator('dialog .closer').click()
        def candies(locator):
            # Compare rendered SVGs, including the paths and colours, across frames.
            icons=locator.locator('.candyIcon').evaluate_all('els=>els.map(el=>el.outerHTML)')
            assert icons and all(icon==mark for icon in icons)
        def shots(label):
            for w in (320,390,780,781,1440,390):
                p.set_viewport_size({'width':w,'height':850})
                assert all(f.evaluate('document.documentElement.scrollWidth<=innerWidth') for f in p.frames), (label,w)
                if os.getenv('ROOM_SHOTS') and w in (390,1440):
                    p.screenshot(path=Path(os.environ['ROOM_SHOTS'])/f'{label}-{w}.png')
        def demo(entry):
            p.click('#'+entry)
            book.locator('#exp-note').wait_for()
            p.locator('#spaces').wait_for()
            expect(p.locator('#space-name')).to_have_text('예시 가계부')
            assert '저장되지 않아요' in p.inner_text('#state')
        try:
            p.locator('#guest').wait_for()
            calls.clear()
            demo('guest')
            mark=p.locator('#candyMark').evaluate('el=>el.content.firstElementChild.outerHTML')
            candies(p.locator('#balance'))
            # The count is a separate, read-only label. Large balances must not
            # distort the targets or push the calendar onto a second line.
            for w in (320,390,760,761,1024,1440,390):
                p.set_viewport_size({'width':w,'height':850})
                expect(p.locator('#space-title')).to_be_visible(visible=w>760)
                expect(book.locator('header h1')).to_be_visible(visible=w<=760)
                assert p.locator('#spaces').evaluate('''nav=>{
                    const count=nav.querySelector('#candies'), saved=count.textContent;
                    try {
                        count.textContent='100,000';
                        const tabs=[...nav.querySelectorAll('button')];
                        const box=nav.querySelector('#balance').getBoundingClientRect();
                        const room=tabs[2].getBoundingClientRect();
                        return nav.offsetHeight===(innerWidth<=760 ? 44 : 48)
                            && tabs.length===3 && nav.querySelector('[data-space=room] + #balance')
                            && nav.clientWidth>=nav.scrollWidth && box.right<=innerWidth
                            && box.left-room.right>=6 && box.left-room.right<=12
                            && tabs.every(t=>Math.abs(t.getBoundingClientRect().width-room.width)<1
                                && t.getBoundingClientRect().top===room.top && t.scrollWidth<=t.clientWidth);
                    } finally { count.textContent=saved }
                }'''), w
            month=book.locator('#month-select').input_value()
            last=calendar.monthrange(*map(int,month.split('-')))[1]
            assert book.locator('#exp-date').input_value()==f'{month}-{last}'
            other=book.locator('#month-select option:not(:checked)').first.get_attribute('value')
            book.locator('#exp-date').fill(other+'-05')
            expect(book.locator('#entry-date-label')).to_be_visible()
            book.locator('#use-visible-month').click()
            expect(book.locator('#exp-date')).to_have_value(f'{month}-{last}')
            expect(book.locator('#entry-date-label')).to_be_hidden()
            tab('calendar')
            ui.locator('.gapNotice button').click()
            missing=ui.locator('.missGrid button')
            assert missing.count()==last-11
            day=int(missing.first.inner_text()[:-1])
            missing.first.click()
            expect(ui.locator('#caption')).to_contain_text(f'{month}-{day:02d}')
            close()
            expect(ui.locator('.zero .sprout')).to_have_count(2)
            expect(ui.locator('.report')).to_contain_text('다음 보너스까지 4일 · 3/7일 · 별사탕 21개')
            candies(ui.locator('.recordGoal'))
            shots('calendar')
            current=book.locator('#month-select').input_value()
            ui.locator('#recordMonth').select_option(index=1)
            ui.locator('[aria-label^="5일 "]').click()
            ui.get_by_role('button',name='월 지출 입력').click()
            previous=book.locator('#month-select').input_value()
            assert previous!=current and book.locator('#exp-date').input_value()==previous+'-05'
            book.locator('#exp-note').fill('차 한 잔')
            book.locator('#exp-amount').fill('3400')
            for keep in (True,False):
                tab('calendar')
                ui.locator('#recordMonth').select_option(index=0)
                ui.locator('[aria-label^="7일 "]').click()
                ui.get_by_role('button',name='월 지출 추가').click()
                expect(ui.locator('dialog')).to_contain_text('지출 날짜를 바꿀까요?')
                if keep: shots('date-choice')
                button('기존 날짜 유지' if keep else '날짜 변경')
                assert book.locator('#exp-date').input_value()==(previous+'-05' if keep else current+'-07')
                assert book.locator('#month-select').input_value()==(previous if keep else current)
                assert book.locator('#exp-note').input_value()=='차 한 잔'
                assert book.locator('#exp-amount').input_value().replace(',','')=='3400'
            book.locator('#exp-note').fill('')
            book.locator('#exp-amount').fill('')
            tab('calendar')
            ui.locator('.today').click()
            button('무지출 표시')
            ui.locator('.today.zero').wait_for()
            expect(p.locator('#notice')).to_have_attribute('aria-label','무지출을 기록했어요. 별사탕 10개를 받았어요.')
            candies(p.locator('#notice'))
            button('결산 마치기')
            expect(ui.locator('.recap')).to_contain_text('181개')
            expect(ui.locator('.recap')).to_contain_text('11일')
            expect(ui.locator('.gapNotice')).to_have_count(0)
            expect(ui.locator('.recordGoal')).to_have_count(0)
            expect(ui.locator('section [role=status]')).to_contain_text('별사탕 50개를 받았어요')
            expect(ui.locator('#toast')).to_be_empty()
            candies(ui.locator('.recap'))
            shots('closed')
            button('기념품 보기')
            expect(ui.locator('[data-gift]')).to_have_count(13)
            tab('room')
            expect(p.locator('#candies')).to_have_text('423')
            candies(ui.locator('.wallet'))
            shots('room')
            action('go(2)')
            candies(ui.locator('.shopBalance'))
            candies(ui.locator('.cost'))
            assert ui.locator('.cost').evaluate_all(r'''prices=>prices.every(el=>
                !/\d/.test(el.textContent) || el.querySelectorAll('.candyIcon').length===1)''')
            shots('shop-landing')
            action('browse(0)')
            action('preview(38)')
            candies(ui.locator('[data-do="buy(38)"]'))
            for w,h in ((320,568),(375,667),(390,844)):
                p.set_viewport_size({'width':w,'height':h})
                ui.locator('[data-sample]').nth(70).evaluate('el=>el.scrollIntoView({block:"center"})')
                scene=ui.locator('.shopScene').bounding_box()
                fitting=ui.locator('#fitting').bounding_box()
                assert scene['height']>100 and scene['y']>=0 and fitting['y']+fitting['height']<h-140
                assert ui.locator('body').evaluate('el=>el.scrollWidth<=innerWidth')
                if os.getenv('ROOM_SHOTS'):
                    p.screenshot(path=Path(os.environ['ROOM_SHOTS'])/f'preview-{w}.png')
            p.set_viewport_size({'width':390,'height':850})
            action('like(38)')
            action('buy(38)')
            action('placeFromShop(38)')
            ui.locator('.undoShop').wait_for()
            action('go(1)')
            action('startEdit()')
            action('setPane(1)')
            action("choose('pet',6)")
            action('editDone(true)')
            tab('calendar')
            ui.locator('.today.zero').wait_for()
            ui.locator('.today').click()
            button('지출 입력')
            book.locator('#exp-note').fill('연습용 지출')
            book.locator('#exp-amount').fill('2300')
            book.locator('#expense-form [type=submit]').click()
            tab('calendar')
            ui.locator('.today.checked').wait_for()
            expect(ui.locator('.zero .sprout')).to_have_count(2)
            tab('room')
            expect(p.locator('#candies')).to_have_text('413')
            action('startEdit()')
            action('setPane(1)')
            expect(ui.locator("""[data-do="choose('pet',6)"]""")).to_have_class('chosen')
            action('editDone(false)')
            button('친구·마을')
            expect(ui.locator('.house')).to_have_count(4)
            ui.get_by_text('우리 마을 기념 액자를 받았어요.').wait_for()
            button('풍경')
            button('봄')
            button('아침')
            button('적용')
            ui.locator('dialog').wait_for(state='hidden')
            shots('town')
            button('다온')
            button('방명록')
            ui.locator('#greeting').fill('가상 친구야 안녕')
            button('남기기')
            ui.get_by_text('가상 친구야 안녕').wait_for()
            close()
            button('응원·선물')
            candies(ui.locator('dialog[open]'))
            button('별사탕 5개 보내기')
            button('친구가 보내는 모습 보기')
            button('확인')
            button('방명록')
            expect(ui.locator('dialog .friendRow .candyIcon')).to_have_count(2)
            candies(ui.locator('dialog .friendRow'))
            close()
            button('사진 찍기')
            with p.expect_download() as photo:
                button('사진 저장')
            assert '가상 친구야' not in photo.value.path().read_text()
            close()
            button('돌아가기')
            button('친구')
            button('친구 추가')
            assert ui.locator('#myCode').input_value()=='DEMO.0000001'
            button('코드 바꾸기')
            button('새 코드 만들기')
            expect(ui.locator('#myCode')).to_have_value('DEMO.0000002')
            button('신청 보내 보기')
            button('상대가 수락하는 모습 보기')
            button('마을 초대')
            button('상대가 수락하는 모습 보기')
            close()
            expect(ui.locator('.house')).to_have_count(5)
            tab('room')
            expect(p.locator('#candies')).to_have_text('418')
            button('친구·마을')
            expect(ui.locator('.house')).to_have_count(5)
            button('다온')
            button('방명록')
            ui.get_by_text('가상 친구야 안녕').wait_for()
            close()
            p.click('#guestSignup')
            assert not p.locator('iframe').count()
            assert not calls,calls
            print('PASS guest sample, tab continuity, pretend friends, village and no API calls',flush=True)
            p.fill('#nickname','테스트')
            p.fill('#username','practice_test')
            for field in ('password','again'):
                p.fill('#'+field,'trial-test-235')
            p.click('#submit')
            p.locator('#demo').wait_for()
            demo('demo')
            expect(p.locator('#exit')).to_have_text('내 가계부 시작하기')
            calls.clear()
            tab('room')
            expect(p.locator('#candies')).to_have_text('363')
            button('친구·마을')
            button('오늘 기록')
            ui.locator('dialog[open]').wait_for()
            button('무지출 표시')
            ui.locator('.today.zero').wait_for()
            assert not calls,calls
            p.click('#exit')
            p.locator('#profile').wait_for()
            book.locator('#exp-note').wait_for()
            real = p.frame_locator('iframe[src="/room/index.html"]')
            p.click('[data-space=room]')
            expect(p.locator('#candies')).to_have_text('0')
            expect(p.locator('#space-name')).to_have_text('테스트의 가계부')
            real.locator('.wallet').wait_for()
            candies(p.locator('#balance'))
            candies(real.locator('.wallet'))
            p.click('#help')
            demo('try')
            expect(p.locator('#exit')).to_have_text('내 가계부로 돌아가기')
            shots('return')
            calls.clear()
            tab('calendar')
            expect(ui.locator('.zero')).to_have_count(2)
            tab('room')
            button('친구·마을')
            expect(ui.locator('.house')).to_have_count(4)
            # Remove the sample's current month in memory to exercise explicit creation.
            tab('book')
            book.locator('#month-prev').click()
            book.locator('#exp-note').evaluate('(_,key)=>{delete appState.months[key];recalculateAll()}',current)
            tab('calendar')
            ui.locator('#recordMonth').select_option(index=0)
            for confirm in (False, True):
                ui.locator('.today').click()
                button('새 월 만들기')
                button('만들고 입력하기' if confirm else '취소')
                if not confirm:
                    assert book.locator('#month-select').input_value()==previous
                    assert not book.locator('#exp-note').evaluate('(_,key)=>!!appState.months[key]',current)
            expect(book.locator('#month-select')).to_have_value(current)
            assert book.locator('#exp-date').input_value().startswith(current+'-')
            assert not calls,calls
            p.click('#exit')
            p.locator('#profile').wait_for()
            book.locator('#exp-note').wait_for()
            p.click('[data-space=calendar]')
            real.locator('.calendar').wait_for()
            expect(real.locator('.zero')).to_have_count(0)
            assert not errors,errors
            print('PASS first-login and help samples; separate signed-in ledger and room')
        except Exception:
            print(errors, calls, flush=True)
            for f in p.frames: print(f.url,f.locator('body').inner_text()[:300],flush=True)
            raise
finally:
    proc.communicate('stop\n')
