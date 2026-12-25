"""Run only on a loopback HTTP server. Simulate a cached shell with a sleeping API."""
import os
import shutil
import subprocess
from playwright.sync_api import sync_playwright, expect

server = subprocess.Popen(['node','--input-type=module','-e',"""
import {server} from './server/http.mjs';
const app=server({origin:'https://budget.example'});
app.listen(0,'127.0.0.1',()=>console.log('http://127.0.0.1:'+app.address().port));
"""], stdout=subprocess.PIPE, text=True)
try:
    origin = server.stdout.readline().strip()
    assert origin.startswith('http://127.0.0.1:')
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
        for width in (320, 390, 1440):
            p = browser.new_page(viewport={'width': width,'height': 760}, reduced_motion='reduce')
            errors, requests, plan = [], [], [502, 503, 504, 401]
            p.on('pageerror', lambda e: errors.append(str(e)))
            def route(r):
                req = r.request
                if not req.url.startswith(origin+'/'):
                    errors.append('external URL')
                    return r.abort()
                path = req.url[len(origin):]
                if path.startswith('/api/'):
                    requests.append((path,req.method))
                    code = plan.pop(0) if plan else 500
                    if not code:
                        return r.abort()
                    return r.fulfill(status=code,json={'ok':False})
                if path in ('/','/share','/share/'):
                    return r.continue_()
                # No other origin resource is available during the cold start.
                return r.abort()
            p.route('**/*',route)
            p.clock.install()
            p.goto(origin+'/share',wait_until='commit')
            def advance(index):
                expect(p.locator('#openingHint')).to_contain_text(f'({index}/3)')
                assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
                p.clock.fast_forward(7100)
            expect(p.locator('#opening')).to_be_visible()
            if os.environ.get('SCREEN_DIR'):
                p.screenshot(path=os.path.join(os.environ['SCREEN_DIR'],f'wait{width}.png'))
            for j in range(1,4):
                advance(j)
            expect(p.locator('#submit')).to_be_visible()
            assert requests == [('/api/book','GET')]*4
            requests.clear()
            plan[:] = [502]
            p.fill('#username','sample_user')
            p.fill('#password','only-for-tests')
            p.click('#submit')
            expect(p.locator('#result')).not_to_be_empty()
            p.clock.fast_forward(30000)
            assert requests == [('/api/login','POST')], requests
            requests.clear()
            plan[:] = [0,502,503,504,401]
            p.goto(origin+'/',wait_until='commit')
            for j in range(1,4):
                advance(j)
            expect(p.locator('#reconnect')).to_be_visible()
            if os.environ.get('SCREEN_DIR'):
                p.screenshot(path=os.path.join(os.environ['SCREEN_DIR'],f'retry{width}.png'))
            p.clock.fast_forward(60000)
            assert len(requests)==4
            p.click('#reconnect')
            expect(p.locator('#submit')).to_be_visible()
            assert len(requests)==5
            for status in (403,429):
                plan[:] = [status]
                requests.clear()
                p.reload(wait_until='commit')
                expect(p.locator('#reconnect')).to_be_visible()
                assert len(requests)==1
            assert not errors,errors
            p.close()
            print('PASS cold entry, bounded retries, manual reconnect, no POST replay',width)
        browser.close()
finally:
    server.terminate()
    server.wait()
