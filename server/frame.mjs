import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const read = (name) => readFileSync(new URL('../' + name, import.meta.url), 'utf8');
let page = read('index.html');
// Fail the build on template drift, especially if legacy persistence changes.
function replace(start, end, body) {
  const i = page.indexOf(start),
    j = end ? page.indexOf(end, i) : i + start.length;
  if (i < 0 || j < i || page.lastIndexOf(start) !== i) throw Error('Ledger template changed: ' + start);
  page = page.slice(0, i) + body + page.slice(j);
}
replace(
  '</style>\n</head>',
  null,
  `</style><style>#first-visit,#budget-settings-wrap,#sheet-settings-panel,.save-details,#save-indicator,#sheet-saved-time-badge,#btn-sync-retry,#btn-resume-recovery{display:none!important}#toast-container{width:max-content;max-width:calc(100% - 28px);right:max(14px,env(safe-area-inset-right));transform:none;bottom:max(14px,env(safe-area-inset-bottom))}
#toast-container{width:max-content;max-width:calc(100% - 24px);left:auto;right:14px;align-items:flex-end}
#toast-container .feedback-toast[data-type=success]{padding:5px 12px;align-items:center;border:1px solid #d4c5e5;background:#f6efff;color:#5f4179;border-radius:22px;font-size:13px}
.feedback-toast[data-type=success]:before{content:'✓'}
#toast-container .feedback-undo{padding:6px 12px;min-width:230px}
@media(max-width:520px){#toast-container .feedback-toast[data-type=success]{font-size:12px;padding:3px 10px}}
html.over-calendar,html.over-calendar body{background:transparent!important;overflow:hidden!important}
.over-calendar body>:not(#edit-modal,#toast-container,#common-confirm){visibility:hidden!important}
/* When navigation is available, its desktop heading replaces the inline title. */
.space-title body .max-w-6xl {padding-top:15px}
.space-title header.bg-white h1 {display:none}
.space-title header.bg-white>div:first-child {width:100%;gap:0}
.space-title header.bg-white>div:first-child>div:has(#previous-ledger[hidden]) {display:none}
.space-title header.bg-white .relative:has(>.month-navigation) {width:100%;margin:0}
.space-title .month-navigation {margin-right:auto}
${read('src/group-icons.css')}
${read('src/record-day.css')}</style></head>`,
);
replace(
  '    const isDemo = window.parent',
  null,
  `    const lab=parent.lab,box=lab.store();
    document.querySelector('header h1').textContent=lab.heading();
    Object.defineProperties(window,{localStorage:{value:box},sessionStorage:{value:box}});
    const isDemo = window.parent`,
);
replace(
  'createBrowserStorage(window, isolated)',
  null,
  'createBrowserStorage({name:"",localStorage:box}, isolated)',
);
replace(
  '    function recoveryDB()',
  '    async function createRecoveryPoint',
  `    async function recoveryTransaction(point=null){
      const rows=JSON.parse(box.getItem('recovery')||'[]');
      if(point)rows.push(point);
      const kept=recoveryRetention(rows);
      box.setItem('recovery',JSON.stringify(kept));
      lab.recovery?.(kept);
      return kept;
    }
`,
);
replace(
  '먼저 이 브라우저에 백업해요. 백업에 실패하면 작업을 중단해요.',
  null,
  '이 화면에 변경 전 기록을 임시 보관해요. 새로고침하거나 나가기 전에 필요한 기록은 백업 파일(.json)로 받아 주세요.',
);
replace('    function renderUnifiedSave() {', null, '    function renderUnifiedSave() { return;');
replace('      sync(options) {', '    });', '      sync() {lab.put(appState);}\n');
replace(
  '        persistLedger(appState, options);',
  null,
  '        persistLedger(appState, options);\n        if(options.localOnly)lab.view(appState);',
);
replace('    // Startup reads', '</script>', '    closeStart();\n' + read('src/record-day.js') + '\n' + read('src/book-bootstrap.js'));
replace(
  '    function getStatusInfo(budget, remaining) {\n      if (remaining < 0) {',
  null,
  '    function getStatusInfo(budget, remaining) {\n      if (budget>0 && remaining < 0) {',
);
replace("          label: '예산 0원',", null, "          label: '미설정',");
replace(
  '      const over=rowsData.filter(r=>r.remaining<0).sort((a,b)=>a.remaining-b.remaining);',
  null,
  '      const over=rowsData.filter(r=>r.budget>0&&r.remaining<0).sort((a,b)=>a.remaining-b.remaining);',
);
replace(
  "          <td class=\"py-2 px-3.5 text-right font-normal tabular-nums whitespace-nowrap ${remaining < 0 ? 'text-[#b91c1c]' : 'text-slate-900'}\">${formatKRW(remaining)}</td>",
  null,
  "          <td class=\"py-2 px-3.5 text-right font-normal tabular-nums whitespace-nowrap ${budget && remaining < 0 ? 'text-[#b91c1c]' : 'text-slate-900'}\">${budget?formatKRW(remaining):'—'}</td>",
);
replace(
  '            <div><div class="type-caption text-[11px] text-slate-500">잔여</div><div class="font-medium mt-0.5 ${remaining < 0 ? \'text-[#b91c1c]\' : \'text-[#2563eb]\'}">${formatKRW(remaining)}</div></div>',
  null,
  "            <div><div class=\"type-caption text-[11px] text-slate-500\">잔여</div><div class=\"font-medium mt-0.5 ${budget && remaining < 0 ? 'text-[#b91c1c]' : 'text-[#2563eb]'}\">${budget?formatKRW(remaining):'—'}</div></div>",
);
replace(
  "          <td class=\"py-2.5 px-3.5 text-right font-medium tabular-nums whitespace-nowrap ${remaining < 0 ? 'text-[#b91c1c]' : 'text-[#2563eb]'}\">${formatKRW(remaining)}</td>",
  null,
  "          <td class=\"py-2.5 px-3.5 text-right font-medium tabular-nums whitespace-nowrap ${budget && remaining < 0 ? 'text-[#b91c1c]' : 'text-[#2563eb]'}\">${budget?formatKRW(remaining):'—'}</td>",
);
replace(
  '        remEl.textContent = formatKRW(metrics.remainingBudget);',
  null,
  "        remEl.textContent = metrics.totalBudget?formatKRW(Math.abs(metrics.remainingBudget)):'—';",
);
replace(
  "        remEl.className = `text-lg sm:text-xl font-bold tabular-nums mt-1 ${metrics.remainingBudget < 0 ? 'text-[#b91c1c]' : 'text-[#2563eb]'}`;",
  null,
  "        remEl.className = `text-lg sm:text-xl font-bold tabular-nums mt-1 ${metrics.totalBudget && metrics.remainingBudget < 0 ? 'text-[#b91c1c]' : 'text-[#2563eb]'}`;",
);
replace(
  '        dailyEl.textContent = metrics.dailyAvg === null ? "—" : formatKRW(metrics.dailyAvg);',
  null,
  `        dailyEl.textContent = overLimit ? formatKRW(0) : !metrics.totalBudget || metrics.dailyAvg === null ? "—" : formatKRW(metrics.dailyAvg);
        dailyEl.nextElementSibling.textContent = overLimit ? '예산을 다 썼어요.' : '잔여 예산 ÷ 남은 일수';`,
);
replace(
  "        dailyEl.className = `text-lg sm:text-xl font-bold tabular-nums mt-1 ${metrics.dailyAvg < 0 ? 'text-[#b91c1c]' : 'text-slate-900'}`;",
  null,
  "        dailyEl.className = `text-lg sm:text-xl font-bold tabular-nums mt-1 ${metrics.totalBudget && metrics.dailyAvg < 0 ? 'text-[#b91c1c]' : 'text-slate-900'}`;",
);
replace(
  "      showToast('지출을 수정했습니다.', 'success');",
  null,
  "      parent.toast('지출을 수정했어요.');",
);
replace("showToast('지출을 추가했습니다.', 'success');", null,
  "if(lab.added)lab.added();else parent.toast('지출을 추가했어요.');");
replace('>잔여 예산<span class="metric-info"', null, '><span id="budgetDesc">잔여 예산</span><span class="metric-info"');
replace("      const daysInput = $('input-days-remaining');", null,
  `      const overLimit = metrics.totalBudget>0 && metrics.remainingBudget<0;
      setText('budgetDesc',overLimit?'예산 초과':'잔여 예산');
      remEl.nextElementSibling.textContent=overLimit?'총 지출 − 총 예산':'총 예산 − 총 지출';
      $('kpi-remain-rate').style.color=overLimit?'#b91c1c':'';
      if(overLimit)setText('kpi-remain-rate',Math.abs(remRate).toFixed(1)+'% 초과');
      const daysInput = $('input-days-remaining');`);
for(const signature of ['getCurrentMonthKey(', 'getTodayDateString(', 'computeRemainingDaysForMonth(monthKey, ']){
  replace('function '+signature+'refDate = new Date()',null,
    'function '+signature+'refDate = parent.lab.demoDate || new Date()');
}
replace(
  "      const avg=computeMetrics(m).dailyAvg;\n      setText('kpi-daily-avg',avg===null?'—':formatKRW(avg));",
  null,
  `      const {totalBudget, remainingBudget, dailyAvg}=computeMetrics(m);
      setText('kpi-daily-avg',!totalBudget?'—':remainingBudget<0?formatKRW(0):dailyAvg===null?'—':formatKRW(dailyAvg));`,
);
replace('    function refreshDay(){',null,
  '    function refreshDay(){\n      if(lab.demoDate)return;');
replace('      let targetLedger = getCurrentMonth();', null,
  '      if (!(await window.confirmEntryMonth(date))) return;\n      let targetLedger = getCurrentMonth();');
replace('      renderMonthlyComparison(sortedKeys);\n      renderFixedPlanSection();', null,
  '      renderMonthlyComparison(sortedKeys);\n      renderFixedPlanSection();\n      window.paintDay?.(lab.activity);');
replace('      lastDate=today;', null, '      lastDate=today;\n      window.paintDay?.(lab.activity);');
// Normalize only the bundled template, before CSP hashing and before loading any user data.
replace(
  '<dialog class="ledger-tool" id="organizer"',
  null,
  '<dialog id="icon-picker" aria-labelledby="icon-title">\n  <h2 id="icon-title"></h2><p></p>\n  <div class="choices"></div>\n  <div class="actions"><button type="button" class="none">아이콘 없음</button><button type="button" class="cancel">취소</button></div>\n</dialog>\n<dialog class="ledger-tool" id="organizer"',
);
replace(
  '<button type="button" id="btn-confirm-category"',
  null,
  '<button type="button" class="icon-edit" id="inline-icon">아이콘</button>\n        <button type="button" id="btn-confirm-category"',
);
replace(
  'const groupOf = c => extractGroupAndItem(c.label).group;',
  null,
  'const groupOf = c => extractGroupAndItem(c.label).group;\n' + read('src/group-icons.js'),
);
replace(
  'label: extractGroupAndItem(rawLbl).formatted,',
  null,
  'label: extractGroupAndItem(rawLbl).formatted,\n            ...(validArt(c.groupIcon)?{groupIcon:c.groupIcon}:{}),\n            ...(validItemIcon(c.itemIcon)?{itemIcon:c.itemIcon}:{}),',
);
replace(
  '왼쪽 손잡이를 끌어 그룹이나 같은 그룹 안의 항목 순서를 바꿔요.',
  null,
  '항목 앞의 아이콘을 눌러 바꾸거나 왼쪽 손잡이를 끌어 순서를 바꿔요.',
);
replace(
  'title.textContent = name;\n        line.append(title);',
  null,
  'title.textContent = name;\n        line.append(title);\n        organizerIcon(line,title,name,cat);',
);
replace(
  '        sel.focus();\n      }\n    }\n\n    function closeCategoryMode() {',
  null,
  '        sel.focus();\n      }\n      updateInlineIcon(true);\n    }\n\n    function closeCategoryMode() {',
);
replace(
  "$('category-inline-input').value = extractGroupAndItem(found.label).formatted;",
  null,
  "$('category-inline-input').value = extractGroupAndItem(found.label).formatted;\n          updateInlineIcon(true);",
);
replace(
  'appState.categories.push(newCat);',
  null,
  'appState.categories.push(newCat);\n        commitIcon(newCat);',
);
replace(
  'catObj.label=nextLabel;',
  null,
  'const previousGroup=groupOf(catObj);catObj.label=nextLabel;\n        commitIcon(catObj,previousGroup);',
);
replace('function renderGroupBadge(groupName)', null, 'function renderGroupBadge(groupName, categoryId)');
replace('function renderSplitCategoryLabel(rawLabel)', null, 'function renderSplitCategoryLabel(rawLabel, categoryId)');
page = page.replaceAll('renderGroupBadge(parsed.group)', 'renderGroupBadge(parsed.group, categoryId)');
replace('renderSplitCategoryLabel(catLabel)', null, 'renderSplitCategoryLabel(catLabel, tx.categoryId)');
replace('renderSplitCategoryLabel(item.label)', null, 'renderSplitCategoryLabel(item.label, item.isGroup ? null : item.primaryCatId)');
replace(
  'border ${style}">${escapeHtml(text)}</span>',
  null,
  'border ${style}">${groupSticker(text,categoryId)}${escapeHtml(text)}</span>',
);
replace(
  "a.append(col, node('div', '', item.label), node('small', '', formatKRW(spent)));",
  null,
  "const caption=node('div', '', item.label); caption.insertAdjacentHTML('afterbegin',budgetSticker(item)); a.append(col,caption,node('small','',formatKRW(spent)));",
);
replace(
  '${escapeHtml(a.item.label)}</span>',
  null,
  '${budgetSticker(a.item)}${escapeHtml(a.item.label)}</span>',
);
const copy = {
  '총 예산에서 총 지출을 뺀 금액이에요. 마이너스면 예산을 초과한 거예요.': '예산이 남으면 남은 금액을, 초과하면 더 쓴 금액을 보여 줘요.',
  '남은 예산을 남은 일수로 나눈 금액이에요. 남은 날이 없으면 표시하지 않아요.': '남은 예산을 남은 일수로 나눈 금액이에요. 예산을 넘기면 0원으로 표시해요.',
  'CSV 합계가 너무 큽니다': 'CSV 합계가 너무 커요. 금액을 확인해 주세요',
  '빈 시트입니다': '빈 시트예요',
  '"${catObj.label}"(으)로 변경되었습니다': '카테고리 이름을 바꿨어요',
  누르세요: '눌러 주세요',
  저장하세요: '저장해 주세요',
  백업하세요: '백업해 주세요',
  '카테고리가 추가되었습니다': '카테고리를 추가했어요',
  '최소 1개 이상의 카테고리는 유지되어야 합니다': '카테고리는 하나 이상 남겨 주세요',
  '자동 백업을 진행하고 있습니다': '변경 전 기록을 잠시 보관하고 있어요',
  '계산할 수 없는 수식입니다': '수식을 계산할 수 없어요. 숫자와 기호를 확인해 주세요',
  '금액이 너무 큽니다': '금액이 너무 커요. 입력한 숫자를 확인해 주세요',
  건너뜁니다: '건너뛰어요',
  빠집니다: '빠져요',
  다릅니다: '달라요',
  열었습니다: '열었어요',
  않았습니다: '않았어요',
  않습니다: '않아요',
  왔습니다: '왔어요',
  있습니다: '있어요',
  없습니다: '없어요',
  되었습니다: '됐어요',
  됩니다: '돼요',
  했습니다: '했어요',
  합니다: '해요',
  입니다: '이에요',
  입력하세요: '입력해 주세요',
  확인하세요: '확인해 주세요',
  선택하세요: '선택해 주세요',
  '다시 시도하세요': '다시 시도해 주세요',
};
for (const [from, to] of Object.entries(copy)) page = page.replaceAll(from, to);
const hashes = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(
  (m) => "'sha256-" + createHash('sha256').update(m[1]).digest('base64') + "'",
);
export const policy =
  "default-src 'none';script-src " +
  hashes.join(' ') +
  ";style-src 'unsafe-inline';font-src 'self';img-src data:;connect-src 'none';form-action 'none';base-uri 'none'";
// Bind writes to the scripts that loaded and normalized this ledger, not to
// the newest server response. CSS-only releases don't invalidate open tabs.
export const writerVersion = createHash('sha256').update(hashes.join(' ')).digest('hex');
export const frame = page.replace(
  '<head>',
  `<head><meta http-equiv="Content-Security-Policy" content="${policy}"><meta name="ledger-writer" content="${writerVersion}">`,
);
