"""Exercise the mock account UI with synthetic profiles only."""
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium')
    p=b.new_page()
    p.set_default_timeout(9000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    for w,h in [(320,568),(390,844),(1440,900)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.goto('http://localhost:3000/'+sys.argv[1]+'/')
        click=p.click
        fill=p.fill
        username='trial_'+str(w)
        click('#switch')
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth && welcome.scrollWidth<=welcome.clientWidth')
        fill('#nick','가상');fill('#username',username)
        fill('#pass','Test-7451');fill('#confirm','Test-7452')
        click('#reveal')
        assert p.get_attribute('#confirm','type')=='text'
        click('#submit')
        assert p.evaluate("document.activeElement.id==='confirm'")
        fill('#confirm','Test-7451')
        click('#submit')
        p.wait_for_function("!!document.querySelector('iframe')?.contentWindow?.exportLedger")
        click('#exit')
        assert p.get_attribute('#pass','type')=='password'
        click('#reset');fill('#lookup',username);p.press('#lookup','Enter')
        def btn(t):p.locator('#popup button').filter(has_text=t).first.click()
        btn('관리자');btn('모의 재설정')
        fill('#pass','Reset-121');fill('#confirm','Reset-121')
        click('#submit');p.wait_for_function('document.querySelector("#submit").textContent==="로그인"')
        fill('#pass','Test-7451');click('#submit')
        p.wait_for_selector('#pass[aria-invalid=true]')
        fill('#pass','Reset-121');click('#submit')
        p.wait_for_function("!!document.querySelector('iframe')?.contentWindow?.exportLedger")
        assert not errors,errors
        print('PASS',w)
