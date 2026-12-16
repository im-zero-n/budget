"""Build a local-only rehearsal against the same UI and ledger writer as index.html."""
from pathlib import Path
import shutil,sys
dest=Path(sys.argv[1])
dest.mkdir(exist_ok=True,parents=True)
for name in ('index.html','mock.js','plan.html','sample.json'):
    shutil.copyfile(Path('tests/preview')/name,dest/name)
shutil.copytree('fonts',dest/'fonts',dirs_exist_ok=True)
s=Path('index.html').read_text()
def change(old,new):
    global s
    assert s.count(old)==1, old
    s=s.replace(old,new)
change('<head>\n',"""<head>
<meta http-equiv="Content-Security-Policy" content="default-src 'none';script-src 'unsafe-inline';style-src 'unsafe-inline';font-src 'self';img-src data:;connect-src 'none';form-action 'none';base-uri 'none'">
""")
change('  </style>\n</head>' if '  </style>\n</head>' in s else '</style>\n</head>',"""</style>
<style>#first-visit,#budget-settings-wrap,#sheet-settings-panel,.save-details,#save-indicator,#sheet-saved-time-badge,#btn-sync-retry,#btn-resume-recovery{display:none!important}</style>
</head>""")
change('    const isDemo = window.parent',"""    if(window.parent===window||!window.parent.lab){
      document.body.textContent='미리보기 시작 화면에서 열어 주세요.';
      throw Error('Preview container required');
    }
    const lab=parent.lab,box=lab.store();
    Object.defineProperties(window,{localStorage:{value:box},sessionStorage:{value:box}});
    const isDemo = window.parent""")
change('createBrowserStorage(window, isolated)','createBrowserStorage({name:"",localStorage:box}, isolated)')
s=s[:s.index('    function recoveryDB()')]+"""    async function recoveryTransaction(point=null){
      const rows=JSON.parse(box.getItem('recovery')||'[]');
      if(point)rows.push(point);
      const kept=recoveryRetention(rows);
      box.setItem('recovery',JSON.stringify(kept));
      return kept;
    }
"""+s[s.index('    async function createRecoveryPoint'):]
change('    function renderUnifiedSave() {','    function renderUnifiedSave() { return;')
i=s.index('      sync(options) {',s.index('    const persistLedger'))
s=s[:i]+"""      sync() {lab.put(appState);}
"""+s[s.index('    });',i):]
change('        persistLedger(appState, options);',"""        persistLedger(appState, options);
        if(options.localOnly)lab.view(appState);""")
s=s[:s.index('    // Startup reads')]+'''    closeStart();
'''+Path('tests/preview/bootstrap.js').read_text()+'''</script></body></html>'''
(dest/'app.html').write_text(s)
