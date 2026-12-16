"""Run from repo root. All network is restricted to the ephemeral loopback server."""
import shutil
import subprocess
import time
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

proc = subprocess.Popen(['node','tests/auth-console.mjs'],text=True,stdin=subprocess.PIPE,stdout=subprocess.PIPE)
def command(value):
    print(value,flush=True,file=proc.stdin)
    return proc.stdout.readline().strip()

def mail():
    for _ in range(50):
        value=command('mail')
        if value!='pending':return value
        time.sleep(.05)
    raise RuntimeError('No mock email')

try:
    origin=proc.stdout.readline().strip()
    assert origin.startswith('http://127.0.0.1:')
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=shutil.which('chromium'))
        for width in [320,390,1440]:
            name='user_'+str(width)
            p=b.new_page(viewport={'width':width,'height':820})
            errors=[]
            p.on('pageerror',lambda e:errors.append(str(e)))
            p.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin+'/') else route.abort())
            p.set_default_timeout(6000)
            def capture(step):
                if 'AUTH_SCREENSHOTS' in os.environ:
                    p.screenshot(path=Path(os.environ['AUTH_SCREENSHOTS']) / f'{step}-{width}.png')
            def visit(link):
                p.goto('about:blank')
                p.goto(link)
                assert p.url==origin+'/'
                assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
            def expect(text):
                p.locator('#result').filter(has_text=text).wait_for()
            def login(password):
                p.fill('#username',name)
                p.fill('#password',password)
                p.click('#submit')
                p.locator('#exit').wait_for()
                assert p.evaluate("document.cookie==='' && localStorage.length===0 && sessionStorage.length===0")
            visit(command('invite'))
            capture('invite')
            p.fill('#nickname','연습용')
            p.fill('#username',name)
            p.fill('#password','trial-example-12')
            p.fill('#again','trial-example-13')
            p.click('#submit')
            expect('서로 달라요')
            p.fill('#again','trial-example-12')
            if width!=320:p.fill('#email',name+'@example.test')
            p.click('#submit')
            expect('가입했어요')
            if width!=320:
                visit(mail())
                p.click('#submit')
                expect('확인했어요')
            capture('login')
            login('trial-example-12')
            p.reload()
            p.click('#exit')
            p.locator('#logout').wait_for()
            p.click('#logout')
            expect('로그아웃')
            if width==320:
                visit(command('admin '+name))
            else:
                p.click('#recover')
                p.fill('#username',name)
                p.click('#submit')
                expect('등록된 주소')
                visit(mail())
            capture('reset')
            p.fill('#password','trial-example-14')
            p.fill('#again','trial-example-14')
            p.click('#submit')
            expect('새 비밀번호')
            login('trial-example-14')
            assert not errors,errors
            print('PASS',width)
            p.close()
finally:
    if proc.poll() is None:
        print('stop',flush=True,file=proc.stdin)
        proc.stdin.close()
        proc.wait(timeout=10)
