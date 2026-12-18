"""Offline Chromium regression for the owner-only account panel."""
import os
import shutil
import subprocess
from playwright.sync_api import sync_playwright, expect

proc = subprocess.Popen(['node','tests/auth-console.mjs','--admin'], text=True,
                        stdin=subprocess.PIPE, stdout=subprocess.PIPE)
try:
    origin = proc.stdout.readline().strip()
    assert origin.startswith('http://127.0.0.1:')
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
        page = browser.new_page()
        errors = []
        page.on('pageerror', lambda err: errors.append(str(err)))
        page.goto(origin)
        page.fill('#username','fixture_admin')
        page.fill('#password','test-password')
        page.click('#submit')
        page.click('#profile')
        page.click('#openAdmin')
        expect(page.locator('#registered')).to_have_text('2 / 20')
        expect(page.locator('#places')).to_have_text('18개')
        assert not page.locator('#memberRows tr').count()
        page.click('#showMembers')
        expect(page.locator('#memberRows tr')).to_have_count(2)
        expect(page.locator('#members th')).to_have_text(['닉네임','가입일','상태'])
        expect(page.locator('#memberRows td')).to_have_count(6)
        expect(page.locator('#memberRows')).not_to_contain_text('fixture_other')
        page.click('#showMembers')
        expect(page.locator('#memberRows tr')).to_have_count(0)
        page.click('#showMembers')
        expect(page.locator('#memberRows tr')).to_have_count(2)
        for width in [320, 390, 768, 1280]:
            page.set_viewport_size({'width':width,'height':710})
            assert page.locator('#serviceAdmin').evaluate('e=>e.scrollWidth<=e.clientWidth')
            if os.getenv('ADMIN_SCREENSHOTS'):
                page.locator('#serviceAdmin').screenshot(path=f'../admin-{width}.png')
        for title in ['가입 재개','가입 중지']:
            page.once('dialog',lambda d:d.accept())
            page.click('#gateToggle')
            expect(page.locator('#gateToggle')).to_have_text(title)
        page.click('#hideAdmin')
        expect(page.locator('#memberRows tr')).to_have_count(0)
        assert not errors, errors
        print('PASS admin panel, roster, 4 viewports, pause/resume')
        browser.close()
finally:
    print('stop',file=proc.stdin,flush=True)
    proc.stdin.close()
    proc.wait(timeout=12)
