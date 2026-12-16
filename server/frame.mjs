import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
let page=read('index.html');
// Fail the build on template drift, especially if legacy persistence changes.
function replace(start,end,body){
  const i=page.indexOf(start),j=end?page.indexOf(end,i):i+start.length;
  if(i<0||j<i||page.lastIndexOf(start)!==i)throw Error('Ledger template changed: '+start);
  page=page.slice(0,i)+body+page.slice(j);
}
replace('</style>\n</head>',null,`</style><style>#first-visit,#budget-settings-wrap,#sheet-settings-panel,.save-details,#save-indicator,#sheet-saved-time-badge,#btn-sync-retry,#btn-resume-recovery{display:none!important}</style></head>`);
replace('    const isDemo = window.parent',null,`    const lab=parent.lab,box=lab.store();
    Object.defineProperties(window,{localStorage:{value:box},sessionStorage:{value:box}});
    const isDemo = window.parent`);
replace('createBrowserStorage(window, isolated)',null,'createBrowserStorage({name:"",localStorage:box}, isolated)');
replace('    function recoveryDB()', '    async function createRecoveryPoint',`    async function recoveryTransaction(point=null){
      const rows=JSON.parse(box.getItem('recovery')||'[]');
      if(point)rows.push(point);
      const kept=recoveryRetention(rows);
      box.setItem('recovery',JSON.stringify(kept));
      lab.recovery?.(kept);
      return kept;
    }
`);
replace('먼저 이 브라우저에 백업해요. 백업에 실패하면 작업을 중단해요.',null,'이 화면에 변경 전 기록을 임시 보관해요. 새로고침하거나 나가기 전에 필요한 기록을 JSON으로 내려받으세요.');
replace('    function renderUnifiedSave() {',null,'    function renderUnifiedSave() { return;');
replace('      sync(options) {','    });','      sync() {lab.put(appState);}\n');
replace('        persistLedger(appState, options);',null,'        persistLedger(appState, options);\n        if(options.localOnly)lab.view(appState);');
replace('    // Startup reads','</script>','    closeStart();\n'+read('src/book-bootstrap.js'));
const hashes=[...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>"'sha256-"+createHash('sha256').update(m[1]).digest('base64')+"'");
export const policy="default-src 'none';script-src "+hashes.join(' ')+";style-src 'unsafe-inline';font-src 'self';img-src data:;connect-src 'none';form-action 'none';base-uri 'none'";
export const frame=page.replace('<head>',`<head><meta http-equiv="Content-Security-Policy" content="${policy}">`);
