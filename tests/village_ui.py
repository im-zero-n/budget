"""Two real browser contexts. No production service or external message is involved."""
import os,subprocess,shutil
from playwright.sync_api import sync_playwright,expect
proc=subprocess.Popen(['node','tests/auth-console.mjs','--room','--social'],text=True,stdin=subprocess.PIPE,stdout=subprocess.PIPE)
try:
    origin=proc.stdout.readline().strip()
    assert origin.startswith('http://127.0.0.1:')
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
        errors=[]
        def create(width,num):
            p=browser.new_page(viewport={'width':width,'height':850})
            p.set_default_timeout(8000)
            p.on('pageerror',lambda e:errors.append(str(e)))
            p.on('console',lambda e:errors.append(e.text[:100]) if e.type=='error' and '401' not in e.text else None)
            calls=[]
            p.on('request',lambda r:calls.append(r.url) if '/api/village' in r.url or '/social.' in r.url else None)
            p.goto(origin)
            p.click('#signup')
            p.fill('#nickname',['단비','나비'][num])
            p.fill('#username','demo_friend_'+str(num))
            for k in ['password','again']:p.fill('#'+k,'test-83-synthetic')
            p.click('#submit')
            p.click('#start')
            p.frame_locator('iframe').locator('#exp-note').wait_for()
            p.click('[data-space=room]')
            p.frame_locator('iframe[src="/room/index.html"]').locator('.roomLinks').wait_for()
            f=p.frames[-1]
            assert not calls
            f.get_by_text('친구·마을',exact=True).click()
            f.locator('.villagePage').wait_for()
            return f
        def btn(f,text):
            f.get_by_role('button',name=text,exact=True).last.click()
        def close(f):
            f.locator('dialog .closer').click()
        def cap(f,key):
            f.evaluate('document.fonts.ready')
            assert f.evaluate('document.documentElement.scrollWidth<=innerWidth'),key
            if os.getenv('ROOM_SHOTS'):
                f.page.screenshot(path=os.path.join(os.environ['ROOM_SHOTS'],key+'.png'))
        def dump(f):
            print(f.locator('body').inner_text()[:430].replace('\n',' '),flush=True)
        a=b=None
        try:
            a=create(390,0)
            cap(a,'start')
            b=create(1440,1)
            a.locator('.meeting').get_by_role('button',name='친구 추가').click()
            original=a.input_value('#myCode')
            assert len(original)==12
            for w in (320,390,1440,390):
                a.page.set_viewport_size({'width':w,'height':850})
                assert a.locator('dialog').evaluate('e=>e.scrollWidth<=e.clientWidth')
                assert a.locator('#myCode').evaluate('e=>e.scrollWidth<=e.clientWidth')
                cap(a,'friend-code-'+str(w))
            a.page.context.grant_permissions(['clipboard-read','clipboard-write'],origin=origin)
            btn(a,'복사')
            a.get_by_text('코드를 복사했어요.').wait_for()
            assert a.evaluate('navigator.clipboard.readText()')==original
            a.fill('#friendCode', original)
            btn(a,'신청')
            assert '내 코드예요' in a.locator('#codeError').inner_text()
            btn(a,'코드 바꾸기')
            btn(a,'취소')
            assert a.input_value('#myCode')==original
            btn(a,'코드 바꾸기')
            btn(a,'새 코드 만들기')
            a.get_by_text('새 코드를 만들었어요.').wait_for()
            code=a.input_value('#myCode')
            assert len(code)==12 and code!=original
            close(a)
            btn(a,'친구')
            btn(a,'친구 추가')
            assert a.input_value('#myCode')==code
            close(a)
            btn(b,'친구')
            btn(b,'친구 추가')
            assert b.input_value('#myCode')!=code
            b.fill('#friendCode',code)
            btn(b,'신청')
            b.get_by_text('수락 대기 중').wait_for()
            close(b)
            btn(a,'내 방으로')
            expect(a.locator('.inboxBadge')).to_have_text('1')
            cap(a,'inbox-badge')
            a.locator('.roomLinks button').filter(has_text='친구·마을').click()
            a.locator('.requests button').click()
            btn(a,'수락')
            a.get_by_role('button',name='방 방문').wait_for()
            close(a)
            btn(a,'내 방으로')
            a.locator('.roomLinks').wait_for()
            expect(a.locator('.inboxBadge')).to_have_count(0)
            btn(a,'친구·마을')
            for action in ('친구 삭제','차단'):
                btn(a,'친구')
                btn(a,'관리')
                btn(a,action)
                dialog=a.locator('dialog')
                assert '두 사람의 방명록이 모두 지워져요.' in dialog.inner_text()
                assert '복구할 수 없어요.' in dialog.inner_text()
                assert dialog.evaluate('e=>e.scrollWidth<=e.clientWidth')
                cap(a,'confirm-'+action)
                btn(a,'취소')
            btn(a,'마을 만들기')
            btn(a,'만들기')
            btn(a,'마을 초대')
            a.get_by_text('마을 초대 · 수락 대기 중').wait_for()
            close(a)
            b.page.click('[data-space=room]')
            b.page.locator('#workspace:not([inert])').wait_for()
            b=b.page.frames[-1]
            expect(b.locator('.inboxBadge')).to_have_text('1')
            b.locator('.roomLinks button').filter(has_text='친구·마을').click()
            b.locator('.requests button').click()
            btn(b,'초대 확인')
            btn(b,'가입')
            b.locator('#townMap').wait_for()
            cap(b,'town-pc')
            btn(a,'새로고침')
            a.locator('#townMap').wait_for()
            cap(a,'town-mobile')
            for w in (320,390,767,780,781,1024,1440,390):
                a.page.set_viewport_size({'width':w,'height':850})
                expect(a.locator('.house')).to_have_count(2)
                cap(a,'town-'+str(w))
            btn(a,'풍경')
            btn(a,'봄')
            btn(a,'아침')
            btn(a,'적용')
            a.locator('dialog').wait_for(state='hidden')
            cap(a,'spring')
            assert '점검' not in a.locator('.villagePage').inner_text()
            btn(a,'참여 방법')
            a.locator('dialog .howTo').wait_for()
            assert '예산' not in a.locator('dialog').inner_text()
            cap(a,'how')
            btn(a,'단계 보기')
            assert a.locator('dialog .rewardIcon').count()==6
            close(a)
            btn(a,'단체 사진')
            with a.page.expect_download() as saved:
                btn(a,'사진 저장')
            group=saved.value.path().read_text()
            assert '나비' not in group and '단비' not in group and '<svg ' in group
            close(a)
            btn(a,'나비')
            a.get_by_text('나비의 방').wait_for()
            expect(a.get_by_role('button',name='사진 찍기')).to_be_enabled()
            btn(a,'응원·선물')
            assert '체험판' not in a.locator('dialog').inner_text()
            for w in [320,390,768,1440,390]:
                a.page.set_viewport_size({'width':w,'height':850})
                assert a.locator('dialog').evaluate('e=>e.scrollWidth<=e.clientWidth')
                cap(a,'gift-send-'+str(w))
            btn(a,'별사탕 5개 보내기')
            a.locator('.giftSent').wait_for()
            assert a.get_by_role('button',name='별사탕 5개 보내기').count()==0
            cap(a,'gift-sent')
            close(a)
            btn(a,'방명록')
            a.get_by_text('별사탕 5개를 보냈어요.',exact=True).wait_for()
            assert '최근 40개' in a.locator('dialog').inner_text()
            a.fill('#greeting','포근한 방이네!')
            btn(a,'남기기')
            a.get_by_text('포근한 방이네!').wait_for()
            close(a)
            btn(b,'단비')
            btn(b,'방명록')
            b.get_by_text('포근한 방이네!').wait_for()
            b.get_by_text('별사탕 5개를 받았어요.',exact=True).wait_for()
            for w in [320,390,1440]:
                b.page.set_viewport_size({'width':w,'height':850})
                assert b.locator('dialog').evaluate('e=>e.scrollWidth<=e.clientWidth')
                cap(b,'received-'+str(w))
            cap(b,'gift-notes')
            close(b)
            btn(b,'돌아가기')
            btn(b,'내 방으로')
            expect(b.page.locator('#candies')).to_have_text('5')
            b.locator('.wallet').click()
            assert '친구 선물' in b.locator('dialog').inner_text()
            cap(b,'gift-receipt')
            close(b)
            btn(a,'돌아가기')
            btn(a,'나비')
            expect(a.locator('.visitScene .visitorMark')).to_have_text('나')
            cap(a,'visit')
            btn(a,'사진 찍기')
            with a.page.expect_download() as saved:
                btn(a,'사진 저장')
            image=saved.value.path().read_text()
            assert 'visitorMark' not in image and '>나<' not in image
            assert '포근한 방' not in image and '나비' not in image and '<svg ' in image
            close(a)
            btn(a,'돌아가기')
            btn(a,'오늘 기록')
            a.locator('dialog[open]').wait_for()
            btn(a,'무지출 표시')
            a.locator('.today.zero').wait_for()
            a.page.click('[data-space=room]')
            a=a.page.frames[-1]
            btn(a,'친구·마을')
            a.get_by_text('오늘 참여 완료',exact=False).wait_for()
            btn(a,'친구')
            btn(a,'관리')
            btn(a,'친구 삭제')
            btn(a,'삭제')
            a.get_by_text('친구 추가',exact=True).last.wait_for()
            expect(a.get_by_role('button',name='방 방문')).to_have_count(0)
            assert not errors,errors
            print('PASS request, accept, invite, consent, map, visit, guestbook, photos and daily credit')
        except Exception:
            print(errors[:6])
            for frame in (a,b):
                if frame and not frame.is_detached():dump(frame)
            raise
finally:
    proc.communicate('stop\n')
