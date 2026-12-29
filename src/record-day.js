// Calendar labels come from the active book. This panel never creates a month on load.
(() => {
  const strip = document.createElement('section');
  strip.id = 'day-strip';
  $('kpi-grid').before(strip);
  const label = document.createElement('small');
  label.id = 'entry-date-label';
  $('expense-form').before(label);
  let continued = '', confirmedMonth = '';
  const keyNow = () => getCurrentMonthKey();
  const mark = '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M15 25v-8q0-3-3-5m3 8q0-4 5-8" fill="none" stroke="#44705c" stroke-width="2"/><path d="M14 15Q4 17 3 6q11-1 11 9Z" fill="#a6d4a3" stroke="#528465" stroke-width="1.6"/><path d="M16 15Q16 4 27 4q0 11-11 11Z" fill="#d3e8a8" stroke="#528465" stroke-width="1.6"/></svg>';
  function dateLabel() {
    const value = $('exp-date').value;
    label.hidden = !value || value === getTodayDateString();
    if (!label.hidden) {
      const [year, month, day] = value.split('-').map(Number);
      label.textContent = year + '년 ' + month + '월 ' + day + '일 지출로 기록해요.';
    }
  }
  $('exp-date').addEventListener('change', dateLabel);
  $('exp-date').addEventListener('input', dateLabel);
  $('use-visible-month').addEventListener('click', dateLabel);
  function button(title, action, primary = false) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = title;
    b.onclick = action;
    if (primary) b.className = 'day-primary';
    strip.append(b);
  }
  function chooseMonth(key) {
    strip.replaceChildren();
    const header = document.createElement('b');
    header.textContent = formatMonthLabel(key) + ' 예산을 어떻게 시작할까요?';
    const source = document.createElement('select');
    source.setAttribute('aria-label', '새 월 예산 선택');
    const prev = adjacentMonth(key, -1);
    if (appState.months[prev]) source.add(new Option('지난달 예산 가져오기', prev));
    source.add(new Option('고정 예산 계획에서 가져오기', 'plan'));
    source.add(new Option('빈 예산으로 시작', 'empty'));
    if (!appState.months[prev]) source.value = 'empty';
    strip.append(header,source);
    button('취소', () => paint(lab.activity));
    button('새 월 만들기', () => {
      if (key !== keyNow() || appState.months[key]) return paint(lab.activity);
      const created = createEmptyMonth(key, appState.categories);
      for (const id of Object.keys(created.budgetsById)) created.budgetsById[id] = 0;
      appState.months[key] = created;
      appState.activeMonth = key;
      saveState();
      recalculateAll();
      if (source.value !== 'empty') {
        $('copy-budget').click();
        $('budget-source').value = source.value;
        previewBudget();
      }
    }, true);
    source.focus();
  }
  function paint(info) {
    dateLabel();
    const key = keyNow(), today = getTodayDateString();
    strip.hidden = true;
    delete strip.dataset.entry;
    strip.replaceChildren();
    if (!appState.months[key] && continued !== key) {
      strip.hidden = false;
      strip.innerHTML = mark + '<b>새로운 달이 시작됐어요.</b>';
      button(Number(key.slice(-2)) + '월 시작하기', () => chooseMonth(key), true);
      button('계속 보기', () => { continued = key; confirmedMonth = appState.activeMonth; paint(info); });
      return;
    }
    if (!info || info.today !== today || appState.activeMonth !== key) return;
    const recorded = lab.demoDate ? appState.months[key].transactions.some(t => t.date === today) : info.recorded;
    const complete = recorded || info.zero;
    const returning = info.last && Date.parse(today) - Date.parse(info.last) >= 7 * 86400000;
    const heading = complete ? recorded ? '오늘 기록 완료' : '오늘은 무지출' :
      returning ? '반가워요! 오늘부터 다시 시작해요.' : '오늘의 기록';
    strip.hidden = false;
    strip.innerHTML = mark + '<b>' + heading + '</b>';
    if (!complete) {
      strip.dataset.entry = 'true';
      button('지출 입력', () => {
        if (!$('exp-note').value && !$('exp-amount').value && !$('exp-expression').value) {
          $('exp-date').value = today;
          syncExpenseDateDisplay();
          showExpenseTarget();
          dateLabel();
        }
        $('quick-jump').click();
      }, true);
      button('무지출', () => lab.zero(today));
    }
  }
  window.paintDay = paint;
  window.confirmEntryMonth = async date => {
    const key = date.slice(0, 7);
    if (key === keyNow() || key !== appState.activeMonth || confirmedMonth === key) return true;
    const ok = await askConfirmation('오늘은 ' + getTodayDateString() + '이에요. 선택한 날짜에 기록할까요?',
      {title:date + ' 지출로 추가할까요?', action:'이 날짜로 추가'});
    if (ok) confirmedMonth = key;
    return ok;
  };
})();
