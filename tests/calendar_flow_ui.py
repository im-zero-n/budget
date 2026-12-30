"""Calendar edits use the ledger form and the account's normal save path."""
import os
import shutil
import subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

proc = subprocess.Popen(['node', 'tests/auth-console.mjs', '--room', '--social'],
                        text=True, stdin=subprocess.PIPE, stdout=subprocess.PIPE)
try:
    origin = proc.stdout.readline().strip()
    assert origin.startswith('http://127.0.0.1:')
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
        for width, height in [(360, 720), (1440, 900)]:
            print('Checking', width, flush=True)
            p = browser.new_page(viewport={'width':width,'height':height}, is_mobile=width<760,
                                 has_touch=width<760, locale='ko-KR', timezone_id='Asia/Seoul')
            p.set_default_timeout(12000)
            errors = []
            p.on('pageerror', lambda e: errors.append(str(e)))
            p.route('**/*',lambda r:r.continue_() if r.request.url.startswith((origin+'/', 'blob:', 'data:')) else r.abort())
            p.goto(origin + '/share')
            book = p.frame_locator('iframe[src="/frame"]')
            ui = p.frame_locator('iframe[src="/room/index.html"]:not([hidden])')
            def snap(name):
                if os.getenv('ROOM_SHOTS'):
                    p.wait_for_timeout(160)
                    p.screenshot(path=Path(os.environ['ROOM_SHOTS'])/f'{name}-{width}.png')
                for f in p.frames:
                    assert f.evaluate('document.documentElement.scrollWidth <= innerWidth'), name
            def tab(key):
                p.click(f'[data-space="{key}"]')
                p.locator('#workspace:not([inert])').wait_for()
                if key != 'book':
                    ui.locator('h1').wait_for()
            def button(label):
                ui.get_by_role('button', name=label, exact=True).first.click()
            def back():
                p.evaluate('history.back()')
            p.click('#signup')
            p.fill('#nickname','이슬')
            p.fill('#again','test-83-synthetic')
            p.fill('#username','test_edit_'+str(width))
            p.fill('#password','test-83-synthetic')
            p.click('#submit')
            p.click('#start')
            book.locator('.budget-start button').wait_for()
            p.evaluate('document.fonts.ready')
            before=p.locator('#spaces').bounding_box()['y']
            snap('budget')
            book.locator('.budget-start button').click()
            expect(book.locator('[data-budget-row-id]').first).to_be_focused()
            book.locator('#exp-note').fill('아이스 라테')
            book.locator('#exp-amount').fill('12500')
            book.locator('#expense-form [type=submit]').click()
            p.locator('#state').filter(has_text='계정에 저장').wait_for()
            assert abs(before-p.locator('#spaces').bounding_box()['y'])<1
            book.locator('#exp-note').fill('다음 내역')
            book.locator('#exp-amount').fill('7200')
            tab('calendar')
            ui.locator('.today').click()
            snap('detail')
            button('수정')
            expect(book.locator('#edit-amount')).to_have_value('12,500')
            snap('editor')
            back()
            expect(book.locator('#edit-modal')).to_be_hidden()
            button('수정')
            book.locator('#edit-amount').fill('4500')
            with p.expect_response(lambda r:r.url==origin+'/api/book' and r.request.method=='POST') as res:
                book.locator('#edit-form [type=submit]').click()
            assert res.value.status==200
            expect(ui.locator('.dayExpense b')).to_have_text('4,500원', timeout=12000)
            snap('updated')
            back()
            expect(ui.locator('dialog')).to_be_hidden()
            expect(ui.locator('.today')).to_contain_text('4,500')
            tab('book')
            expect(book.locator('#exp-note')).to_have_value('다음 내역')
            expect(book.locator('#exp-amount')).to_have_value('7,200')
            p.click('#exit')
            expect(p.locator('#download')).to_contain_text('모든 달의 예산과 지출 내역')
            p.keyboard.press('Escape')
            tab('room')
            button('상점')
            ui.locator('[data-sample="38"]').wait_for()
            initial=p.evaluate('history.length')
            ui.locator('[data-sample="38"]').click()
            button('별사탕 10개로 구매')
            button('착용하기')
            expect(ui.locator('.undoShop')).to_have_text('착용 취소')
            snap('worn')
            button('미리보기 닫기')
            assert initial==p.evaluate('history.length')
            back()
            ui.locator('.roomLinks').wait_for()
            button('꾸미기')
            back()
            ui.locator('.roomLinks').wait_for()
            button('꾸미기')
            button('캐릭터')
            ui.locator("""[data-do="choose('pet',6)"]""").click()
            p.once('dialog',lambda d:d.dismiss())
            back()
            p.wait_for_function('history.state?.roomLayer')
            ui.locator("""[data-do="choose('pet',6)"].chosen""").wait_for()
            p.once('dialog',lambda d:d.accept())
            back()
            ui.locator('.roomLinks').wait_for()
            # Simulate a stale revision. No premature success or extra write.
            tab('calendar')
            ui.locator('.today').click()
            button('수정')
            book.locator('#edit-amount').fill('3200')
            failed = []
            def conflict(route):
                failed.append(route.request.method)
                route.fulfill(status=409, json={})
            p.route(origin+'/api/book', conflict)
            book.locator('#edit-form [type=submit]').click()
            expect(p.locator('#state')).to_contain_text('다른 기기')
            expect(p.locator('#quick-backup')).to_be_visible()
            expect(p.locator('#notice')).not_to_contain_text('수정했어요')
            expect(book.locator('#exp-note')).to_be_visible()
            assert failed == ['POST']
            assert not errors,errors
            p.close()
        browser.close()
finally:
    proc.communicate('stop\n')
