"""Two independent browser contexts against the temporary local database."""
import subprocess,shutil,json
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
        def count(p):
            return p.frames[-1].evaluate('getCurrentMonth().transactions.length')
        def add(p,text):
            f=p.frames[-1]
            f.fill('#exp-note',text)
            f.fill('#exp-amount','4300')
            f.locator('#expense-form [type=submit]').click()
        def status(p,text):
            try:p.locator('#state').filter(has_text=text).wait_for()
            except Exception:
                print('status',p.inner_text('#state'))
                raise
        def reopen(p):
            p.reload()
            ready(p)
        pc=page(1440)
        mobile=page(390)
        other=page(320)
        signup(pc,'tester_83')
        pc.evaluate("""() => {
          history.replaceState(null, '', '/?book#private');
          Object.defineProperty(navigator,'clipboard',{value:{writeText:async link=>window.copied=link}});
          Object.defineProperty(navigator,'share',{configurable:true,value:async data=>window.shared=data});
          Object.defineProperty(navigator,'canShare',{value:()=>true});
        }""")
        for width in (320,390,768,1440):
            pc.set_viewport_size({'width':width,'height':840})
            pc.click('#openShare')
            assert pc.is_visible('#sendHome')
            assert pc.evaluate('shareHome.scrollWidth<=shareHome.clientWidth && copyHome.offsetTop===sendHome.offsetTop && document.documentElement.scrollWidth<=innerWidth')
            pc.keyboard.press('Escape')
        pc.click('#openShare')
        pc.click('#sendHome')
        assert pc.evaluate('shared')=={
            'title':'월간 가계부',
            'text':'이번 달, 어디에 얼마나 썼을까요?',
            'url':origin+'/share'
        }
        pc.evaluate('delete navigator.share')
        pc.click('#openShare')
        assert pc.is_hidden('#sendHome')
        pc.click('#copyHome')
        assert pc.evaluate('copied')==origin+'/share'
        pc.evaluate("()=>{navigator.clipboard.writeText=async()=>{throw Error('denied')}}")
        pc.click('#openShare')
        pc.click('#copyHome')
        assert pc.input_value('#manualLink')==origin+'/share'
        pc.click('#closeShare')
        pc.evaluate("history.replaceState(null,'','/')")
        print('PASS sharing only /share, unsupported share, manual copy',flush=True)
        f=pc.frames[-1]
        assert f.inner_text('h1')=='연습의 가계부'
        assert f.locator('#exp-category option').count()==13
        assert f.locator('#exp-category option:checked').inner_text()=='[생활비] 식비'
        # Save a legacy grouped book, then verify another device keeps that list.
        f.evaluate('() => {appState=createCleanInitialState();recalculateAll();saveState()}')
        status(pc,'계정에 저장')
        f.click('#organize')
        f.click('#organizer .icon-edit')
        assert f.locator('#icon-picker .choices button').count()==66
        assert not f.inner_text('#icon-picker .choices').strip()
        assert not f.locator('#icon-picker button[aria-label="행성"]').count()
        # Retired designs must survive import and remain selectable for their owners.
        assert f.evaluate("""() => {
            const original = appState.categories;
            const backup = structuredClone(exportLedger());
            try {
                for (const key of Object.keys(groupArt)) {
                    backup.categories[0].groupIcon = key;
                    backup.categories[1].itemIcon = key;
                    appState.categories = normalizeBackup(backup).categories;
                    if (appState.categories[0].groupIcon !== key || appState.categories[1].itemIcon !== key ||
                        !pickerIcons('none').includes(key)) {
                        throw Error('Icon lost on restore: ' + key);
                    }
                }
                return true;
            } finally {
                appState.categories = original;
            }
        }""")
        f.click('#icon-picker button[aria-label="강아지"]')
        def item_icon(id, name):
            f.click(f'#organizer [data-item="{id}"]')
            assert f.inner_text('#icon-picker .none')=='대분류 아이콘 사용'
            f.click(f'#icon-picker button[aria-label="{name}"]' if name else '#icon-picker .none')
        # An explicit choice equal to the parent must stay pinned when the parent changes.
        item_icon('cat_sub_yt','강아지')
        f.click('#organizer .group-line .icon-edit')
        f.click('#icon-picker button[aria-label="고양이"]')
        item_icon('cat_sub_jp','피자')
        item_icon('cat_sub_jp',None)
        item_icon('cat_lv_fd','피자')
        assert f.evaluate('''() => {
          const group = '[구독]';
          const row = getBudgetDisplayItems().find(i => i.group === group);
          return budgetSticker(row) === sticker('cat') &&
            groupSticker(group, 'cat_sub_yt') === sticker('dog') &&
            groupSticker(group, 'cat_sub_jp') === sticker('cat') &&
            !appState.categories.find(c=>c.id==='cat_sub_jp').itemIcon &&
            !validItemIcon('none') && !validItemIcon('__proto__');
        }''')
        f.click('#organizer form button')
        status(pc,'계정에 저장')
        f.click('#btn-add-category')
        f.fill('#category-inline-input','[여행] 숙소')
        f.click('#inline-icon')
        f.click('#icon-picker button[aria-label="숙박"]')
        f.click('#btn-confirm-category')
        status(pc,'계정에 저장')
        def icons(page):
            cats=page.frames[-1].evaluate('exportLedger().categories')
            assert cats[-1]['itemIcon']=='bed' and cats[-1]['label']=='[여행] 숙소'
            assert [c.get('itemIcon') for c in cats if c['label'].startswith('[구독]')]==['dog',None]
            assert [c.get('groupIcon') for c in cats if c['label'].startswith('[구독]')]==['cat','cat']
        login(mobile,'tester_83')
        icons(mobile)
        print('PASS custom group and synced icons',flush=True)
        assert count(pc)==count(mobile)==0
        f.select_option('#exp-category','cat_sub_yt')
        add(pc,'PC 장보기')
        for selector in ['#category-table-body tr', '#category-chart-wrapper article']:
            row=f.locator(selector).filter(has_text='식비')
            assert row.locator('.group-art').count()==1
            assert row.locator('.group-art path').get_attribute('d')==f.evaluate('groupArt.pizza[2]')
        assert f.locator('#tx-table-body .group-art').count()==1
        assert f.locator('#tx-table-body .group-art path').get_attribute('d')==f.evaluate('groupArt.dog[2]')
        status(pc,'계정에 저장')
        add(mobile,'모바일 교통비')
        status(mobile,'다른 기기')
        mobile.on('dialog',lambda d:d.accept())
        reopen(mobile)
        assert count(mobile)==1
        add(mobile,'모바일 교통비')
        status(mobile,'계정에 저장')
        reopen(pc)
        assert count(pc)==2
        pc.goto(origin)
        ready(pc)
        assert count(pc)==2
        icons(pc)
        icons(mobile)
        assert mobile.frames[-1].locator('#tx-table-body .group-art path').first.count()
        mobile.route('**/api/book-version',lambda r:r.fulfill(json={'writerVersion':'next'}))
        mobile.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
        status(mobile,'새 버전')
        assert mobile.locator('iframe').evaluate('el=>el.inert')
        mobile.unroute('**/api/book-version')
        reopen(mobile)
        mobile.frames[-1].evaluate('document.querySelector("meta[name=ledger-writer]").content="stale"')
        add(mobile,'구버전 입력')
        status(mobile,'저장을 멈췄어요')
        assert mobile.locator('#quick-backup').is_visible()
        reopen(mobile)
        assert count(mobile)==2
        icons(mobile)
        print('PASS two devices and stale version',flush=True)
        # An account without a manual backup is reminded after 30 days.
        def age(route):
            response=route.fetch()
            payload=response.json()
            payload['joined_at']='2000-01-01T00:00:00Z'
            route.fulfill(response=response,json=payload)
        pc.route('**/api/book',age)
        reopen(pc)
        pc.locator('#reminder').wait_for()
        pc.unroute('**/api/book',age)
        pc.click('#exit')
        with pc.expect_download() as event:pc.click('#download')
        pc.locator('#summary').filter(has_text='다운로드 폴더').wait_for()
        assert '아직' not in pc.inner_text('#recent')
        assert not pc.is_visible('#reminder')
        pc.click('#close')
        reopen(mobile)
        mobile.click('#exit')
        assert mobile.inner_text('#recent')==pc.text_content('#recent')
        mobile.click('#close')
        print('PASS backup date across devices and reminder',flush=True)
        backup=event.value.path().read_bytes()
        assert 'PC 장보기' in backup.decode()
        signup(other,'tester_two')
        assert count(other)==0
        def upload(data):
            other.click('#exit')
            with other.expect_file_chooser() as chooser:other.click('#restore')
            chooser.value.set_files({'name':'backup.json','mimeType':'application/json','buffer':data})
        upload(b'{}')
        status(other,'장부는 변경하지')
        other.on('dialog',lambda d:d.accept())
        with other.expect_download():upload(backup)
        status(other,'계정에 복원')
        reopen(other)
        assert count(other)==2
        icons(other)
        print('PASS isolated user, JSON backup and restore',flush=True)
        other.context.set_offline(True)
        add(other,'전송 실패')
        status(other,'다시 시도')
        with other.expect_download() as emergency:other.click('#quick-backup')
        assert '전송 실패' in emergency.value.path().read_text()
        other.context.set_offline(False)
        other.click('#retry')
        status(other,'계정에 저장')
        reopen(other)
        assert count(other)==3
        reopen(pc)
        assert count(pc)==2
        assert pc.evaluate('localStorage.length+sessionStorage.length')==0
        print('PASS retry and account isolation')
        pc.frames[-1].evaluate("createRecoveryPoint('테스트')")
        pc.click('#exit')
        with pc.expect_download() as tmp:pc.select_option('#points','0')
        pc.click('#close')
        assert 'PC 장보기' in tmp.value.path().read_text()
        with open('tests/preview/sample.json','rb') as source:sample=source.read()
        with other.expect_download():upload(sample)
        status(other,'계정에 복원')
        reopen(other)
        original=other.frames[-1].evaluate('exportLedger().months')
        assert len(original)==3
        with other.expect_request(lambda r:r.url.endswith('/api/book') and r.method=='POST') as outgoing:
            add(other,'한 달 저장')
        packet=outgoing.value.post_data_json
        assert packet.get('partial') and len(packet['body']['months'])==1
        status(other,'계정에 저장')
        reopen(other)
        actual=other.frames[-1].evaluate('exportLedger().months')
        for key in original:
            if key not in packet['body']['months']:assert actual[key]==original[key]
            else:assert actual[key]['transactions'][-1]['note']=='한 달 저장' or any(t['note']=='한 달 저장' for t in actual[key]['transactions'])
        print('PASS partial save after full JSON restore')
        assert not errors,errors
        print('PASS temporary recovery export')
finally:
    print('stop',file=proc.stdin,flush=True)
    proc.stdin.close()
    proc.wait(timeout=10)
