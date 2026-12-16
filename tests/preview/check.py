from playwright.sync_api import sync_playwright
import sys,json
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 p=b.new_page()
 p.set_default_timeout(6500)
 errs=[]
 p.on('pageerror',lambda e:(print(e),errs.append(e)))
 p.goto('http://localhost:3000/'+sys.argv[1]+'/')
 c=p.click;fill=p.fill
 def btn(t):p.locator('#popup button').filter(has_text=t).first.click()
 def check(n):
  p.wait_for_function('!!document.querySelector("iframe")?.contentWindow?.exportLedger')
  f=p.frames[-1]
  assert f.evaluate('getCurrentMonth().transactions.length')==n
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  return f
 def add(n):
  f=check(n);f.fill('#exp-note','장부 구분 확인');f.fill('#exp-amount','4300');f.locator('#expense-form [type=submit]').click();check(n+1)
 def signup(uid,mail=''):
  c('#switch');fill('#nick','테스트');fill('#username',uid);fill('#pass','trial-812');fill('#confirm','trial-812')
  if mail:fill('#email',mail)
  c('#submit')
 def reset(uid,mail=False):
  fill('#username',uid);c('#reset')
  if mail:btn('모의 복구 메일')
  else:
   assert '모의 복구 메일' not in p.inner_text('#popup')
   btn('관리자');btn('모의 재설정')
  for i in ['#pass','#confirm']:fill(i,'changed-82')
  c('#submit');p.wait_for_function('document.querySelector("#submit").textContent==="로그인"')
  fill('#pass','changed-82');c('#submit')
 for w,h in [(320,568),(390,844),(1440,900)]:
  p.set_viewport_size(dict(width=w,height=h))
  assert p.locator('#demo').bounding_box()['y']<h*0.42 and p.evaluate("document.documentElement.scrollWidth<=innerWidth")

  c('#demo');add(8);c('#exit')
  assert p.evaluate('sessionStorage.length')==0
  print('demo',w)
 signup('test1');add(0);c('#exit')
 p.reload();c('#demo');check(8);c('#exit')
 reset('Test1');check(1)
 c('#manage')
 with p.expect_download() as dl:btn('다운로드')
 data=dl.value.path().read_text()
 assert 'test1' not in data and 'changed-82' not in data
 c('#exit')
 p.set_viewport_size(dict(width=390,height=844))
 signup('test2','me@example.test');btn('모의 이메일 확인');check(0);c('#exit');reset('test2',True);check(0)
 c('#manage')
 with p.expect_file_chooser() as fc:btn('불러오기')
 fc.value.set_files('sample.json');btn('보관 후 복원');check(8)
 c('#exit');fill('#username','test1');fill('#pass','changed-82');check_before=p.locator('#submit');check_before.click();check(1)
 c('#manage');btn('복구 이메일 등록');btn('확인하기');btn('모의 이메일 확인');btn('닫기');c('#exit')
 reset('test1',True);check(1)
 assert not errs
 print('PASS')
