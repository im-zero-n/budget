from playwright.sync_api import sync_playwright
from pathlib import Path
import os, shutil

ROOT = Path(__file__).resolve().parents[1]
CSS_SCRIPT = Path(os.environ["TAILWIND_JS"]).resolve()
assert CSS_SCRIPT.is_file()

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=shutil.which("chromium"))
    p = b.new_page(viewport={"width": 375, "height": 812}, service_workers="block")
    p.set_default_timeout(30000)
    errors = []
    p.on("pageerror", lambda e: errors.append(e.stack))

    def route(r):
        if r.request.url == "https://test.invalid/":
            r.fulfill(path=ROOT / "index.html")
        elif r.request.url == "https://cdn.tailwindcss.com/":
            r.fulfill(path=CSS_SCRIPT)
        else:
            r.abort()

    p.route("**/*", route)
    p.goto("https://test.invalid/")
    p.evaluate("closeStart()")
    p.wait_for_timeout(350)
    ev = p.evaluate
    import json

    checks = {}

    def check(title, expr):
        value = ev(expr) if isinstance(expr, str) else expr
        checks.setdefault(group, []).append((title, bool(value)))
        print(group, len(checks[group]), title, "PASS" if value else "FAIL")

    def run(code):
        ev("async()=>{" + code + "}")

    def click(id):
        run("$('" + id + "').click()")

    wait = p.wait_for_function
    group = "browser"
    check("initial durable", 'browserSaveResult==="durable"')
    check("local indicator", """$('save-indicator').textContent==='이 브라우저에 저장됨'""")
    check("no sheet", "!sheetSyncConfig.endpointUrl")
    run("window.v=appState.updatedAt;txDateSortOrder='asc';saveState({localOnly:true})")
    check("display version", "v===appState.updatedAt")
    check(
        "sort persisted",
        'JSON.parse(localStorage.getItem(STORAGE_KEY)).txDateSortOrder==="asc"',
    )
    p.reload()
    check("reload status", 'browserSaveResult==="durable"')
    check("reload sort", 'txDateSortOrder==="asc"')
    run(
        "window.orig=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('test')};saveState()"
    )
    check("quota fallback", 'browserSaveResult==="temporary"')
    check(
        "fallback detail", """$('browser-save-detail').textContent.includes('임시')"""
    )
    check("file rescue", """!$('btn-storage-emergency').hidden""")
    run("reportBrowserSave('memory')")
    check("memory", """$('browser-save-detail').textContent.includes('새로고침하면 기록이 사라질 수 있어요')""")
    run("Storage.prototype.setItem=orig;saveState()")
    check(
        "quota resolved",
        """$('btn-storage-emergency').hidden&&browserSaveResult==='durable'""",
    )
    group = "sync"
    run("""window.mock={remote:null,posts:[],fail:false,wait:false};
 window.fetch=async (url,opt={})=>{
   if(mock.fail)throw Error('offline');
   if(opt.method==='POST'){
     const data=JSON.parse(opt.body).payload;mock.posts.push(data);
     if(mock.wait)await new Promise(r=>mock.release=r);
     if(mock.postFail)throw Error('write');
     mock.remote=data;
   }
   return {ok:true,json:async()=>({ok:true,data:structuredClone(mock.remote)})};
 };
 sheetSyncConfig.endpointUrl='https://script.google.com/macros/s/mock/exec';sheetSyncConfig.autoSync=true;renderUnifiedSave();
 window.label=()=>$('save-indicator').textContent;
 window.add=(note,amount)=>{$('exp-date').value=appState.activeMonth+'-01';$('exp-note').value=note;$('exp-amount').value=amount;$('expense-form').requestSubmit()};
 """)
    check("connection unverified", "label().includes('확인 대기')")
    run("add('demo',100)")
    check("pending", "syncMeta().pending&&label().includes('대기')")
    run("mock.wait=true;void pushToGoogleSheet(true)")
    wait("!!mock.release")
    check("in flight", "label().includes('저장 중')")
    run("add('more',200);mock.wait=false;mock.release()")
    wait("!syncBusy")
    check("older request", 'syncMeta().pending&&label()!=="브라우저와 시트에 저장됨"')
    wait("mock.posts.length===2&&!syncBusy")
    check("newest version", "mock.remote.updatedAt===appState.updatedAt")
    check(
        "rapid expenses",
        "mock.remote.months[appState.activeMonth].transactions.length===2",
    )
    check("verified", "label()==='브라우저와 시트에 저장됨'")
    run(
        "document.querySelector('[data-del-tx]').click();mock.release=null;mock.wait=true;void pushToGoogleSheet(true)"
    )
    wait("!!mock.release")
    run("undoExpense([...undoEntries.keys()][0]);mock.wait=false;mock.release()")
    wait("mock.posts.length===4&&!syncBusy")
    check(
        "undo in flight",
        "mock.remote.months[appState.activeMonth].transactions.length===2",
    )
    run("mock.fail=true;await pushToGoogleSheet(true);clearTimeout(sheetAutoPushTimer)")
    check("offline", "syncStatusError&&syncMeta().pending")
    check("retry visible", "!$('btn-sync-retry').hidden")
    run("saveState({localOnly:true})")
    check("error retained", "label().includes('확인 필요')")
    run("mock.fail=false;await pushToGoogleSheet(true)")
    check("retry", "!syncStatusError&&!syncMeta().pending")
    run(
        "mock.remote.updatedAt='other';window.count=mock.posts.length;await pushToGoogleSheet(true)"
    )
    check("conflict", "syncBlocked&&mock.posts.length===count")
    run(
        "mock.remote.updatedAt=appState.updatedAt;await pushToGoogleSheet(false);$('btn-sort-date').click()"
    )
    check(
        "display only",
        "!syncMeta().pending&&mock.remote.updatedAt===appState.updatedAt",
    )
    group = "restore"
    run(
        """window.point=await createRecoveryPoint('test');window.inc=()=>appState.fixedPlan.expectedIncome;
 window.restore=async(cloud,ok=true)=>{
  const task=restoreRecoveryPoint(point);
  if($('common-confirm').open){
   window.proposed=$('recovery-cloud').checked;
   if(proposed!==cloud)$('recovery-cloud').click();
   $(ok?'common-confirm-ok':'common-confirm-cancel').click();
  }
  await task;
 };
 appState.fixedPlan.expectedIncome=800;saveState();await pushToGoogleSheet(true)"""
    )
    check("snapshot isolated", "point.snapshot.fixedPlan.expectedIncome===0")
    check(
        "manual stored",
        "async()=> (await recoveryTransaction()).some(r=>r.id===point.id)",
    )
    run("await restore(true,false)")
    check("default cloud", "proposed")
    check("cancel", "inc()===800")
    run(
        "mock.remote.updatedAt='other';window.count=mock.posts.length;await restore(true)"
    )
    check("preflight", "inc()===800&&mock.posts.length===count")
    run(
        "mock.remote.updatedAt=appState.updatedAt;window.cp=createRecoveryPoint;createRecoveryPoint=async()=>{throw Error('backup')};await restore(false);createRecoveryPoint=cp"
    )
    check("backup failure", "inc()===800&&$('recovery-status').textContent==='backup'")
    run(
        "window.dw=durableRecoveryWrite;durableRecoveryWrite=(k,v)=>k!==STORAGE_KEY&&dw(k,v);await restore(false);durableRecoveryWrite=dw"
    )
    check("write failure", "inc()===800&&!recoveryPaused()")
    run(
        "window.raw=localStorage.getItem(STORAGE_KEY);localStorage.setItem(STORAGE_KEY,'{}');await restore(false);localStorage.setItem(STORAGE_KEY,raw)"
    )
    check(
        "stale tab", "inc()===800&&$('recovery-status').textContent.includes('다른 탭')"
    )
    run("await restore(false)")
    check("device restore", "inc()===0&&recoveryPaused()&&syncMeta().pending")
    check(
        "previous retained",
        "async()=> (await recoveryTransaction())[0].snapshot.fixedPlan.expectedIncome===800",
    )
    run("window.first=point;point=(await recoveryTransaction())[0];await restore(true)")
    check(
        "restore twice",
        "inc()===800&&!recoveryPaused()&&mock.remote.fixedPlan.expectedIncome===800",
    )
    run(
        "point=first;mock.postFail=true;await restore(true);clearTimeout(sheetAutoPushTimer)"
    )
    check(
        "cloud failure preserves local",
        "inc()===0&&recoveryPaused()&&syncMeta().pending&&syncStatusError",
    )
    run(
        "mock.postFail=false;await pushToGoogleSheet(false,true);sheetSyncConfig.autoSync=false;await restore(false)"
    )
    check("auto off", "!proposed&&!recoveryPaused()&&!sheetSyncConfig.autoSync")
    run("for(let i=0;i<11;i++)await createRecoveryPoint('test'+i)")
    check("ten retained", "async()=> (await recoveryTransaction()).length===10")
    check(
        "thirty days",
        "recoveryRetention([{createdAt:0},{createdAt:1}],30*86400000).length===1",
    )
    check("invalid snapshot", "!validRecoverySnapshot({months:{}})")
    run("sheetSyncConfig.autoSync=true;add('after',333)")
    wait("!syncBusy&&!syncMeta().pending")
    run(
        'window.saved=JSON.stringify(mock.remote);localStorage.removeItem(SHEET_CONFIG_KEY);localStorage.removeItem(SHEET_CONFIG_BACKUP_KEY);window.name=""'
    )
    p.reload()
    group = "regression"
    check(
        "restore twice add autosave reload",
        "getCurrentMonth().transactions.some(t=>t.note==='after'&&t.amount===333)",
    )
    group = "files"
    check(
        "split inputs",
        """$('file-import').accept==='.json'&&$('file-import-csv').accept==='.csv'""",
    )
    with p.expect_download() as dn:
        click("btn-export-json")
    data = json.loads(dn.value.path().read_text())
    check(
        "json download",
        data["months"] == ev("appState.months") and "endpointUrl" not in data,
    )

    def upload(name, body, action="ok", csv=False):
        p.set_input_files(
            "#file-import" + ("-csv" if csv else ""),
            dict(name=name, mimeType="text/plain", buffer=body.encode()),
        )
        wait("!importWorking||confirmationOpen")
        if ev("confirmationOpen"):
            click("common-confirm-" + action)
        wait("!importWorking")

    prev = ev("JSON.stringify(appState)")
    upload("bad.csv", "test")
    check(
        "extension",
        prev == ev("JSON.stringify(appState)")
        and "json" in p.inner_text("#feedback-messages"),
    )
    upload("bad.json", '{"months":{}}')
    check("invalid json", prev == ev("JSON.stringify(appState)"))
    data["fixedPlan"]["expectedIncome"] = 77
    upload("demo.json", json.dumps(data), "cancel")
    check("cancel json", prev == ev("JSON.stringify(appState)"))
    upload("demo.json", "\ufeff" + json.dumps(data))
    check("BOM json", "appState.fixedPlan.expectedIncome===77")
    check(
        "import backup",
        "async()=> (await recoveryTransaction())[0].reason.includes('파일')",
    )

    def csv(body):
        upload("demo.csv", "날짜,분류,메모,금액\r\n" + body, csv=True)

    csv('2026-12-01,기타,"연필, 2개","1,200"')
    check(
        "quoted comma",
        """getCurrentMonth().transactions.at(-1).note==='연필, 2개'&&getCurrentMonth().transactions.at(-1).amount===1200""",
    )
    csv('2026-12-02,기타,"A""B\nC",300')
    check(
        "escaped multiline",
        ev("getCurrentMonth().transactions.at(-1).note") == 'A"B\nC',
    )
    prev = ev("JSON.stringify(appState)")
    csv("2026-12-02,기타,test,300\n2026-02-30,기타,bad,1")
    check("atomic rejection", prev == ev("JSON.stringify(appState)"))
    group = "design"
    run(
        """window.css=q=>getComputedStyle(document.querySelector(q));$('btn-recovery-points').click();void askConfirmation('test')"""
    )
    check(
        "heading",
        "css('#common-confirm-title').fontSize==='16px'&&css('#common-confirm-title').fontWeight==='700'",
    )
    check("body", "css('#common-confirm-desc').fontSize==='14px'")
    check("secondary", "css('#recovery-dialog p').fontSize==='12px'")
    check(
        "popup geometry",
        "css('#common-confirm').padding==='20px'&&css('#recovery-dialog').borderRadius==='16px'",
    )
    check(
        "button",
        "css('#common-confirm-ok').fontSize==='13px'&&css('#common-confirm-ok').borderRadius==='8px'",
    )
    check(
        "touch",
        "$('common-confirm-ok').offsetHeight>=44&&$('recovery-close').offsetHeight>=44",
    )
    click("common-confirm-cancel")
    click("recovery-close")
    run("showToast('test','info')")
    check(
        "toast",
        "css('.feedback-toast').fontSize==='13px'&&css('.feedback-toast').borderRadius==='12px'",
    )
    check(
        "mobile month",
        "['month-prev','month-select','month-next'].every(id=>$(id).offsetHeight===36&&$(id).offsetWidth>=36)",
    )
    widths = []
    for w in (320, 360, 375, 390, 430, 768, 1280):
        p.set_viewport_size(dict(width=w, height=812))
        p.wait_for_timeout(150)
        widths.append(ev("document.documentElement.scrollWidth<=innerWidth"))
    check("viewport widths", all(widths))
    print(
        "desktop",
        ev(
            "['month-prev','month-select','btn-toggle-new-month'].map(id=>[$(id).offsetHeight,css('#'+id).fontSize])"
        ),
    )
    check(
        "desktop month",
        "$('month-prev').offsetHeight===$('btn-toggle-new-month').offsetHeight&&css('#month-prev').fontSize===css('#btn-toggle-new-month').fontSize",
    )
    click("btn-recovery-points")
    check("list width", """$('recovery-dialog').offsetWidth===480""")
    click("recovery-close")
    p.set_viewport_size(dict(width=568, height=320))
    click("budget-settings-toggle")
    check(
        "landscape menu",
        """$('budget-settings-menu').getBoundingClientRect().top>=0&&css('#budget-settings-menu').overflowY==='auto'""",
    )
    click("budget-settings-toggle")
    p.set_viewport_size(dict(width=390, height=844))
    group = "regression"
    check("menu groups", "document.querySelectorAll('.data-menu-heading').length===4")
    run(
        "window.cur=getCurrentMonth();window.n=cur.transactions.length;document.querySelector('[data-edit-tx]').click()"
    )
    check("edit popup", "!$('edit-modal').classList.contains('hidden')")
    run("$('edit-note').value='edited';$('edit-form').requestSubmit()")
    check("edit save", "cur.transactions.some(t=>t.note==='edited')")
    run("document.querySelector('[data-del-tx]').click()")
    check("delete", "cur.transactions.length===n-1")
    run("document.querySelector('.feedback-undo button').click()")
    check("undo", "cur.transactions.length===n")
    run(
        """window.stats=computeMetrics({...cur,budgetsById:{[appState.categories[0].id]:1000},transactions:[{amount:100,note:'test'},{amount:200,note:'적금'}],daysRemaining:7})"""
    )
    check("total", "stats.totalSpent===300")
    check("excluding savings", "stats.pureSpent===100")
    check("remaining", "stats.remainingBudget===700")
    check("daily", "stats.dailyAvg===100")
    run(
        "window.month=appState.activeMonth;window.stamp=appState.updatedAt;ensureMonth(adjacentMonth(month,-1));recalculateAll();$('month-prev').click()"
    )
    check("previous month", "appState.activeMonth===adjacentMonth(month,-1)")
    click("month-next")
    check("next month", "appState.activeMonth===month&&appState.updatedAt===stamp")
    click("btn-clear-all-data")
    check("reset lock", """$('common-confirm-ok').disabled""")
    click("common-confirm-cancel")
    check("cancel reset", "getCurrentMonth().transactions.length===n")
    check("no exceptions", not errors)
    group = "loading"
    run(
        """window.phases=[];window.oldOverlay=setSheetLoadingOverlay;setSheetLoadingOverlay=(visible,t,d)=>{if(visible)phases.push(d);oldOverlay(visible,t,d)};
 window.remote=structuredClone(buildBackupPayload());remote.fixedPlan.expectedIncome=123;remote.updatedAt='2026-02-02T12:01:00Z';
 sheetSyncConfig.endpointUrl='https://script.google.com/macros/s/mock/exec';setSyncMeta({base:appState.updatedAt,pending:false});
 window.fetch=async()=>{await new Promise(r=>window.release=r);return {ok:true,json:async()=>({ok:true,data:structuredClone(remote)})}};
 void pullFromGoogleSheet(true)"""
    )
    check("request", "phases[0]==='저장된 가계부를 확인하고 있어요.'")
    check(
        "animation", "css('.budget-loading-ring').animationName==='budgetLoadingSpin'"
    )
    p.emulate_media(reduced_motion="reduce")
    check("reduced motion", "css('.budget-loading-ring').animationName==='none'")
    wait("$('sheet-loading-desc').textContent.includes('평소보다')")
    check("delay", p.is_visible("#sheet-loading-overlay"))
    run("release()")
    wait("!syncBusy")
    check("validation", "phases.includes('가계부 내역을 확인하고 있어요.')")
    check("backup", "phases.includes('기존 가계부를 안전하게 보관하고 있어요.')")
    check(
        "render",
        "phases.includes('가계부를 준비하고 있어요.')&&appState.fixedPlan.expectedIncome===123&&!$('sheet-loading-overlay').offsetHeight",
    )
    run(
        "window.fetch=async()=>{throw Error('offline')};await pullFromGoogleSheet(true)"
    )
    check(
        "failure",
        """!$('sheet-loading-overlay').offsetHeight&&$('feedback-messages').textContent.includes('불러오지 못했어요')""",
    )
    print("errors", errors)
    print({k: len(v) for k, v in checks.items()})
    assert (
        not errors
        and sum(map(len, checks.values())) == 87
        and all(ok for cases in checks.values() for title, ok in cases)
    )
