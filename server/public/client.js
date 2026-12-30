import { prepare } from './changes.mjs';
async function guide() {
  await task(
    '사용법을 열고 있어요.',
    async () => {
      const manual = await import('/guide.js');
      manual.guide();
    },
    () => window.toast('사용법을 열지 못했어요. 다시 시도해 주세요.'),
    { inline: main.hidden ? $('state') : $('result') },
  );
}
const $ = (id) => document.getElementById(id);
const main = document.querySelector('main');
const form = $('entry');
const value = (id) => $(id).value;
const text = (id, msg) => ($(id).textContent = msg);
const waiting = $('waiting');
waiting.oncancel = (e) => e.preventDefault();
let mode,
  busy = false,
  toastTimer;
function clearToast() {
  clearTimeout(toastTimer);
  $('state').querySelector('.recordHint')?.remove();
  $('notice').removeAttribute('aria-label');
  text('notice', '');
}
window.toast = (message) => {
  clearToast();
  text('notice', message);
  toastTimer = setTimeout(clearToast, 1800);
};
function recordNotice(label, earned = 0) {
  const reward = Number.isSafeInteger(earned) && earned > 0 ? earned : 0;
  const message = label === '지출' ? '지출을 추가했어요.' : '무지출을 기록했어요.';
  window.toast(message);
  if (reward) {
    const balance = $('balance');
    balance.classList.add('earned');
    setTimeout(() => balance.classList.remove('earned'), 700);
  }
  // Use the status slot on small screens without hiding the keyboard or quick amounts.
  const hint = document.createElement('span');
  hint.className = 'recordHint';
  hint.setAttribute('aria-hidden', 'true');
  hint.textContent = '✓ ' + label + (reward ? '' : ' 완료');
  if (reward) {
    const mark = $('candyMark').content.firstElementChild.cloneNode(true);
    $('notice').append(mark, '+' + reward);
    $('notice').setAttribute('aria-label', message + ' 별사탕 ' + reward + '개를 받았어요.');
    hint.append(mark.cloneNode(true), '+' + reward);
  }
  $('state').append(hint);
}
async function request(path, body) {
  const options = body
    ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
    : {};
  if (path === 'book' && body) options.headers['X-Ledger-Writer'] = writer();
  const response = await fetch('/api/' + path, { ...options, signal: AbortSignal.timeout(25000) });
  if (!response.ok) throw response.status;
  return response.json();
}
function message(code) {
  return (
    {
      400: '입력한 정보와 글자 수를 확인해 주세요.',
      401: '로그인이 변경되거나 만료됐어요. 다시 로그인해 주세요.',
      403: '지금은 가입 인원이 다 찼어요. 기존 계정으로 로그인해 주세요.',
      409: '이미 사용 중인 아이디예요.',
      423: '신규 가입을 잠시 쉬고 있어요. 기존 계정으로 로그인해 주세요.',
      429: '요청이 많아요. 잠시 후 다시 시도해 주세요.',
    }[code] || '결과를 확인하지 못했어요. 연결을 확인한 뒤 다시 시도해 주세요.'
  );
}
// A pending operation owns its indicator only until a newer result replaces it.
function pendingStatus(target, label) {
  if (target.querySelector('.recordHint')) clearToast();
  const indicator = document.createElement('span');
  indicator.className = 'working';
  indicator.textContent = label;
  let previous;
  const timer = setTimeout(() => {
    if (target.querySelector('.working')) return;
    previous = Array.from(target.childNodes);
    target.replaceChildren(indicator);
  }, 300);
  return () => {
    clearTimeout(timer);
    if (indicator.parentNode === target) target.replaceChildren(...previous);
  };
}
let spaceFadeTimer;
// The workspace is inert until commit. Keep the live announcement outside it.
function pendingSpace(destination) {
  if ($('state').querySelector('.recordHint')) clearToast();
  const nav = $('spaces');
  const label = destination.textContent.trim();
  const delay = label + (destination.dataset.space === 'book' ? '를' : '을') +
    ' 여는 데 조금 더 걸리고 있어요.';
  clearTimeout(spaceFadeTimer);
  nav.classList.remove('settled');
  destination.setAttribute('aria-busy', 'true');
  const cue = setTimeout(() => {
    nav.classList.add('loading');
    text('spaceStatus', label + ' 여는 중');
  }, 250);
  const slow = setTimeout(() => {
    text('spaceDelay', delay);
    text('spaceStatus', delay);
  }, 2000);
  return () => {
    clearTimeout(cue);
    clearTimeout(slow);
    destination.removeAttribute('aria-busy');
    nav.classList.remove('loading');
    // Even a one-frame return to the ledger gets feedback. Never delay interaction.
    if (destination.getAttribute('aria-pressed') === 'true') {
      nav.classList.add('settled');
      spaceFadeTimer = setTimeout(() => nav.classList.remove('settled'), 450);
    }
    text('spaceDelay', '');
    text('spaceStatus', '');
  };
}
// Inline jobs never escalate. Only a slow, blocking screen change or restore gets a dialog.
async function task(label, work, fail = (code) => text('result', message(code)), { inline, destination } = {}) {
  if (busy) return;
  busy = true;
  const root = document.querySelector('dialog[open]') || $('stage');
  if (root !== $('stage')) root.inert = true;
  else {
    main.inert = true;
    $('workspace').inert = true;
  }
  const blocking = !inline && !destination;
  if (blocking) text('delay', '');
  const early = root === $('account') ? $('accountResult') : main.hidden ? $('state') : $('result');
  const finish = destination ? pendingSpace(destination) : pendingStatus(inline || early, label);
  const timers = !blocking ? [] : [
    setTimeout(() => {
      finish();
      text('progress', label);
      waiting.showModal();
    }, 1200),
    setTimeout(() => text('delay', '조금만 기다려 주세요.'), 3000),
    setTimeout(() => text('delay', '응답이 늦어지고 있어요. 잠시 후 결과를 알려 드릴게요.'), 8000),
  ];
  try {
    await work();
  } catch (code) {
    fail(code);
  } finally {
    timers.forEach(clearTimeout);
    finish();
    if (waiting.open) waiting.close();
    busy = false;
    root.inert = main.inert = $('workspace').inert = false;
  }
}
function conceal(input, show = false) {
  input.type = show ? 'text' : 'password';
  const button = input.nextElementSibling;
  button.setAttribute('aria-pressed', String(show));
  button.setAttribute('aria-label', input.labels[0].textContent + (show ? ' 숨기기' : ' 보기'));
}
for (const input of document.querySelectorAll('.pass input')) {
  const eye = document.createElement('button');
  eye.type = 'button';
  eye.className = 'eye';
  eye.innerHTML =
    '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/><path class="slash" d="M3 3L21 21"/></svg>';
  input.after(eye);
  eye.onclick = () => conceal(input, input.type === 'password');
  conceal(input);
}
function display(next, msg = '') {
  mode = next;
  main.hidden = false;
  $('workspace').hidden = true;
  const signup = mode === 'signup',
    login = mode === 'login',
    welcome = mode === 'welcome';
  form.reset();
  text(
    'title',
    {
      login: '월간 가계부',
      signup: '회원가입',
      lost: '비밀번호를 잊으셨나요?',
      welcome: welcome ? '반가워요, ' + base.nickname + '님!' : '',
    }[mode],
  );
  text(
    'sub',
    signup
      ? '이메일 없이 나만의 가계부를 만들어요.'
      : login
        ? '로그인하고 내 가계부를 열어 보세요.'
        : welcome
          ? '월간 가계부를 어떻게 시작할까요?'
          : '',
  );
  $('idHint').hidden = !signup;
  $('welcome').hidden = !welcome;
  $('auth').hidden = welcome;
  $('lost').hidden = mode !== 'lost';
  form.hidden = !login && !signup;
  $('againField').hidden = $('again').disabled = $('nickname').disabled = !signup;
  $('guest').hidden = $('keepField').hidden = $('links').hidden = !login;
  $('back').hidden = login;
  $('open').hidden = $('duration').hidden = true;
  $('password').autocomplete = signup ? 'new-password' : 'current-password';
  conceal($('password'));
  conceal($('again'));
  text('submit', signup ? '가입하고 시작하기' : '로그인');
  text('available', '');
  text('confirmHint', '');
  text('result', msg);
}
$('signup').onclick = $('create').onclick = () => display('signup');
$('recover').onclick = () => display('lost');
$('back').onclick = () => display('login');
$('keep').onchange = () => ($('duration').hidden = !$('keep').checked);
$('username').oninput = () => text('available', '');
$('username').onblur = async () => {
  const username = value('username').trim();
  if (mode !== 'signup' || !username) return;
  let msg,
    ok = false;
  if (!/^[A-Za-z0-9_]{3,24}$/.test(username)) msg = '영문, 숫자, 밑줄로 3~24자를 입력해 주세요.';
  else
    try {
      ok = (await request('available', { username })).available;
      msg = ok ? '사용할 수 있는 아이디예요.' : message(409);
    } catch (code) {
      msg = message(code);
    }
  if (mode === 'signup' && value('username').trim() === username) {
    text('available', msg);
    $('available').className = ok ? 'good' : 'bad';
  }
};
$('password').oninput = $('again').oninput = () => {
  const ok = value('again') === value('password');
  text('confirmHint', !value('again') ? '' : ok ? '비밀번호가 일치해요.' : '비밀번호가 서로 달라요.');
  $('confirmHint').className = ok ? 'good' : 'bad';
};
form.onsubmit = (e) => {
  e.preventDefault();
  const signup = mode === 'signup',
    username = value('username').trim(),
    password = value('password');
  if (signup) {
    if (password.trim().length < 8) return text('result', '비밀번호는 8자 이상 입력해 주세요.');
    if (password !== value('again')) return text('result', '비밀번호가 서로 달라요.');
  }
  text('result', '');
  task(
    signup ? '계정을 만들고 있어요.' : '로그인하고 있어요.',
    async () => {
      if (signup)
        await request('signup', {
          username,
          password,
          again: value('again'),
          nickname: value('nickname'),
        });
      try {
        await request('login', { username, password, keep: !signup && $('keep').checked });
      } catch (code) {
        if (signup) return display('login', '가입했어요. 아이디와 비밀번호로 로그인해 주세요.');
        throw code;
      }
      form.reset();
      await openBook();
    },
    (code) => text('result', code === 401 ? '아이디와 비밀번호를 확인해 주세요.' : message(code)),
  );
};
let frame,
  base,
  draft,
  pending,
  draftAdded = false,
  saving = false,
  blocked = false,
  practice = false;
const dirty = () => !!(pending || draft || saving);
const status = (text) => {
  if ($('state').querySelector('.recordHint')) clearToast();
  $('state').textContent = $('summary').textContent = text;
  $('quick-backup').hidden = true;
};
const contents = () => frame.contentWindow;
const writer = () => frame?.contentDocument?.querySelector('meta[name="ledger-writer"]')?.content || 'unknown';
function requireUpdate() {
  blocked = true;
  frame.inert = true;
  $('restore').disabled = true;
  $('retry').hidden = true;
  status(dirty()
    ? '새 버전이 있어 저장을 멈췄어요. 변경 내용을 따로 남긴 뒤 새로고침해 주세요.'
    : '새 버전이 있어요. 새로고침한 뒤 입력해 주세요.');
  $('quick-backup').hidden = !dirty();
}
let checkedAt = 0;
document.addEventListener('visibilitychange', async () => {
  if (document.hidden || practice || blocked || !frame?.isConnected || frame.inert ||
      !contents().bookReady || Date.now() - checkedAt < 60000) return;
  checkedAt = Date.now();
  const current = frame;
  try {
    const info = await request('book-version');
    if (frame === current && current.isConnected && !practice && !blocked && !saving &&
        !current.inert && info.writerVersion !== writer()) requireUpdate();
  } catch {
    // Offline or slow connection. The server still checks every write.
  }
});
const bookTitle = () => (practice ? '예시 가계부' : base.nickname + '의 가계부');
// Use the outer viewport for both headings. WebKit deducts the scrollbar
// from iframe media queries, so two independent breakpoints can disagree.
const compactMenu = matchMedia('(max-width:760px)');
function syncBookHeading() {
  const inMenu = !$('spaces').hidden && !compactMenu.matches;
  $('space-title').hidden = !inMenu;
  frame?.contentDocument?.documentElement?.classList.toggle('space-title', inMenu);
}
compactMenu.addEventListener('change', syncBookHeading);
function updateBookTitle() {
  const title = bookTitle();
  frame.title = title;
  text('space-name', title);
  const heading = frame.contentDocument?.querySelector('header h1');
  if (heading) heading.textContent = title;
}
// Only these view options may persist on this browser. Never store a ledger snapshot.
function deviceView(key) {
  const storageKey = 'ledger-view-v1:' + key;
  const read = () => {
    try {
      const value = JSON.parse(localStorage.getItem(storageKey));
      return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    } catch {
      return {};
    }
  };
  const write = (options) => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(options));
    } catch {
      // Storage may be unavailable in private browsing. Keep the current view usable.
    }
  };
  const pick = (state) => ({
    collapsed: state.uiState.categoryTableCollapsed,
    mode: state.uiState.budgetViewMode,
    plan: state.uiState.fixedPlanExpanded,
    sort: state.txDateSortOrder,
    months: state.selectedCompareMonths?.filter(m => /^\d{4}-(0[1-9]|1[0-2])$/.test(m)) ?? null,
  });
  let previous, original;
  return {
    // Ordinary amount edits must not publish this device's view to other devices.
    forAccount(payload) {
      const uiState = { ...payload.uiState, categoryTableCollapsed: original.collapsed,
        budgetViewMode: original.mode, fixedPlanExpanded: original.plan };
      const months = original.months?.filter(m => Object.hasOwn(payload.months, m));
      return { ...payload, uiState, txDateSortOrder: original.sort,
        selectedCompareMonths: months?.length ? months : null };
    },
    apply(state) {
      original = pick(state);
      const saved = read();
      const ui = state.uiState;
      if (typeof saved.collapsed === 'boolean') ui.categoryTableCollapsed = saved.collapsed;
      if (typeof saved.plan === 'boolean') ui.fixedPlanExpanded = saved.plan;
      if (['table', 'chart'].includes(saved.mode)) ui.budgetViewMode = saved.mode;
      if (['asc', 'desc'].includes(saved.sort)) state.txDateSortOrder = saved.sort;
      if (saved.months === null) state.selectedCompareMonths = null;
      if (Array.isArray(saved.months)) {
        const valid = saved.months.filter(m => typeof m === 'string' && Object.hasOwn(state.months, m));
        state.selectedCompareMonths = valid.length ? valid : null;
      }
      previous = pick(state);
    },
    save(state) {
      const next = pick(state);
      const changes = Object.keys(next).filter(k => JSON.stringify(next[k]) !== JSON.stringify(previous[k]));
      if (!changes.length) return;
      const saved = read();
      for (const k of changes) saved[k] = next[k];
      write(saved);
      previous = next;
    },
    connectComparison(win) {
      const select = win.document.getElementById('compare-category-select');
      const id = read().comparison;
      const row = id && win.getBudgetDisplayItems().find(r => r.memberCatIds.includes(id));
      if (row) {
        select.value = row.rowId;
        select.dispatchEvent(new win.Event('change'));
      }
      select.addEventListener('change', () => {
        // Group row IDs contain labels, so use an underlying category ID instead.
        const selected = win.getBudgetDisplayItems().find(r => r.rowId === select.value);
        write({ ...read(), comparison: selected?.primaryCatId ?? null });
      });
    },
  };
}
$('balance').prepend($('candyMark').content.firstElementChild.cloneNode(true));
function showActivity(info) {
  if (!window.lab) return;
  if (info) {
    const ledger = practice ? contents().exportLedger() : base?.body;
    const month = ledger?.months?.[info.today.slice(0, 7)];
    info = {...info, recorded: !!month?.transactions.some(t => t.date === info.today)};
  }
  window.lab.activity = info;
  if (!practice && base) base.activity = info;
  $('balance').hidden = !info;
  if (info) {
    text('candies', info.points.toLocaleString('ko-KR'));
    $('balance').setAttribute('aria-label', '별사탕 ' + info.points + '개');
  }
  contents()?.paintDay?.(info);
}
async function zeroToday(context, date) {
  if (busy || roomFrame || context !== window.lab ||
      date !== context.activity?.today || context.activity.zero) return;
  if (blocked || dirty()) return window.toast('가계부 저장을 마친 뒤 무지출을 표시해 주세요.');
  const before = context.activity.points;
  await task('무지출 저장 중', async () => {
    const data = {action:'zero', month:date.slice(0,7), day:Number(date.slice(-2)), active:true};
    let result;
    if (practice) {
      const { practiceSpace } = await import('/practice/practice.mjs');
      result = practiceSpace(context.trial, contents().exportLedger()).call(data);
    } else {
      result = await bound('room', {...data, revision:base.revision, version:context.activity.version});
    }
    if (context !== window.lab) return;
    showActivity(result.activity);
    recordNotice('무지출', result.points - before);
  }, code => window.toast(code === 409 ? '다른 기기의 기록을 먼저 불러와 주세요.' :
    '무지출을 표시하지 못했어요. 기록 달력을 확인해 주세요.'), {inline:$('state')});
}
function mount(body, restored = false) {
  resetSpace();
  const prefs = !practice && /^[a-f0-9]{64}$/.test(base.viewKey) ? deviceView(base.viewKey) : null;
  frame?.remove();
  const box = new Map();
  $('points').hidden = true;
  $('points').onchange = null;
  $('points').replaceChildren();
  const now = new Date();
  const context = (window.lab = {
    restored,
    zero: date => zeroToday(context, date),
    demoDate: practice ? new Date(now.getFullYear(),now.getMonth()+1,0) : null,
    async added() {
      if (window.lab !== context) return;
      if (!practice) {
        // saveState has synchronously queued this change, possibly behind a write.
        if (draft) draftAdded = true;
        else if (pending) pending.added = true;
        return;
      }
      const sample = contents().exportLedger();
      let earned = 0;
      try {
        const { practiceSpace } = await import('/practice/practice.mjs');
        if (window.lab !== context || !practice || frame.hidden) return;
        const demo = practiceSpace(context.trial, sample);
        earned = demo.earned;
        showActivity(demo.call({action:'read'}).activity);
      } catch { /* The next practice tab can reconcile the sample. */ }
      if (window.lab === context && practice && !frame.hidden) recordNotice('지출', earned);
    },
    heading: bookTitle,
    store: () => ({
      getItem: (k) => box.get(k) ?? null,
      setItem: (k, v) => box.set(k, v),
      removeItem: (k) => box.delete(k),
    }),
    start(sample, empty) {
      if (practice) {
        // Snapshot only the original sample days. Edits before the first tab
        // switch should also earn rewards, without touching an account.
        context.trial = {
          month: sample.activeMonth,
          initial: Object.fromEntries(Object.entries(sample.months).map(([m, data]) =>
            [m, data.transactions.map(t => Number(t.date.slice(-2)))])),
        };
        return sample;
      }
      const state = body ? contents().normalizeBackup(body) : empty;
      prefs?.apply(state);
      return state;
    },
    view(state) {
      if (window.lab === context) prefs?.save(state);
    },
    recovery(rows) {
      if (practice || window.lab !== context) return;
      const list = $('points');
      list.hidden = !rows.length;
      list.replaceChildren(new Option('변경 전 백업 받기', ''));
      rows.forEach((row, i) =>
        list.add(
          new Option(new Date(row.createdAt).toLocaleTimeString('ko-KR') + ' ' + row.reason, String(i)),
        ),
      );
      list.onchange = () => {
        if (list.value !== '') download(rows[Number(list.value)].snapshot);
        list.value = '';
      };
    },
    put() {
      if (practice || window.lab !== context) return;
      const payload = contents().exportLedger();
      draft = prefs ? prefs.forAccount(payload) : payload;
      if (!blocked && $('retry').hidden) lastWrite = flush();
    },
  });
  frame = document.createElement('iframe');
  frame.title = bookTitle();
  frame.onload = () => {
    if (window.lab !== context) return;
    updateBookTitle();
    if (contents().bookReady && !practice && writer() === 'unknown') return requireUpdate();
    $('spaces').hidden=(!practice && !base?.personalRoom) || !contents().bookReady;
    syncBookHeading();
    if (contents().bookReady) prefs?.connectComparison(contents());
    if (!contents().bookReady) {
      $('reminder').hidden = true;
      frame.remove();
      status('가계부를 열 수 없어요. 원본은 유지했어요.');
      $('restore').disabled = $('download').disabled = true;
    }
  };
  frame.src = '/frame';
  return new Promise((resolve) => {
    const check = frame.onload;
    frame.onload = async () => {
      check();
      if (context === window.lab && contents().bookReady) {
        if (!practice) showActivity(base.activity);
        else try {
          const { practiceSpace } = await import('/practice/practice.mjs');
          if (context === window.lab) {
            const trial = practiceSpace(context.trial, contents().exportLedger());
            showActivity(trial.call({action:'read'}).activity);
          }
        } catch { /* The ledger remains usable without the optional practice artwork. */ }
      }
      resolve();
    };
    $('workspace').append(frame);
  });
}
const bound = (path, data = {}) => request(path, { ...data, binding: base.binding });
const menu = $('manage');
const account = $('account');
function updateBackup() {
  const date = base.backup_at;
  text('recent', '최근 백업 요청 · ' + (date ? new Date(date).toLocaleString('ko-KR') : '아직 없어요'));
  $('reminder').hidden =
    practice || !base.body || Date.now() - Date.parse(date || base.joined_at) < 30 * 86400000;
}
$('guest').onclick = () => {
  form.reset();
  task('예시 가계부를 준비하고 있어요.', () => workspace(true, true));
};
function leaveGuest(next) {
  if (!leaveSpace()) return;
  resetSpace();
  frame.remove();
  frame = window.lab = null;
  practice = false;
  display(next);
}
$('guestLogin').onclick = () => leaveGuest('login');
$('guestSignup').onclick = () => leaveGuest('signup');
async function workspace(demo, guest = false) {
  practice = demo;
  blocked = false;
  $('retry').hidden = true;
  $('guestLogin').hidden = $('guestSignup').hidden = !guest;
  $('exit').hidden = $('openShare').hidden = guest;
  text('owner', guest ? '' : base.nickname);
  const returning = demo && !guest && base.welcomed && !intro;
  text('exit', !demo ? '데이터 관리' : returning ? '내 가계부로 돌아가기' : '내 가계부 시작하기');
  $('profile').hidden = demo;
  $('room-backup-note').hidden = demo || !base?.personalRoom;
  if(base?.village)text('room-backup-note','무지출 표시, 별사탕, 내 방과 친구·마을 정보는 계정에만 저장돼요. 다른 계정으로 복원할 수 없어요.');
  $('exit').disabled = false;
  $('download').disabled = $('restore').disabled = demo;
  main.hidden = true;
  $('workspace').hidden = false;
  status(
    demo
      ? '체험 중 · 저장되지 않아요'
      : base.body
        ? '최신 기록을 불러왔어요.'
        : '입력하면 자동 저장돼요.',
  );
  if (guest) $('reminder').hidden = true;
  else updateBackup();
  await mount(demo ? null : base.body);
  if (guest) return;
  runClock();
}
// Only retry this idempotent read. Never replay a login, edit, restore or save.
async function readBook(initial) {
  const delays = [1500, 3500, 7000];
  for (let i = 0; ; i++) {
    try {
      return await request('book');
    } catch (error) {
      const temporary = [502, 503, 504].includes(error) ||
        error instanceof TypeError || error?.name === 'TimeoutError';
      if (!temporary || i >= delays.length || !navigator.onLine) throw error;
      text(initial ? 'openingHint' : 'delay', '연결이 늦어져 다시 시도하고 있어요. (' + (i + 1) + '/3)');
      await new Promise((resolve) => setTimeout(resolve, delays[i]));
    }
  }
}
async function openBook(initial = false) {
  try {
    base = await readBook(initial);
    if (!base.welcomed) return display('welcome');
    if (initial && readPractice()) return await workspace(true);
    await workspace(false);
  } catch (code) {
    if (initial && code !== 401) throw code;
    display(
      'login',
      code === 401 ? (initial ? '' : message(code)) : '가계부를 불러오지 못했어요. 연결을 확인해 주세요.',
    );
    $('open').hidden = code === 401;
  }
}
$('open').onclick = () => task('가계부를 불러오고 있어요.', () => openBook());
$('manual').onclick = () => guide();
$('read').onclick = () => {
  $('learn').close();
  guide();
};
// Only share the public entry link, never the current path, query, hash or account.
const homeLink = new URL('/share', location.origin).href;
const shareDialog = $('shareHome');
const shareData = {
  title: '월간 가계부',
  text: document.querySelector('meta[property="og:description"]').content,
  url: homeLink,
};
$('openShare').onclick = () => {
  text('shareStatus', '');
  $('manualLink').hidden = true;
  $('sendHome').hidden = typeof navigator.share !== 'function' ||
    (typeof navigator.canShare === 'function' && !navigator.canShare(shareData));
  shareDialog.showModal();
};
$('closeShare').onclick = () => shareDialog.close();
$('copyHome').onclick = async () => {
  try {
    await navigator.clipboard.writeText(homeLink);
    shareDialog.close();
    window.toast('링크를 복사했어요.');
  } catch {
    const input = $('manualLink');
    text('shareStatus', '아래 주소를 직접 복사해 주세요.');
    input.value = homeLink;
    input.hidden = false;
    input.focus();
    input.select();
  }
};
$('sendHome').onclick = async () => {
  try {
    await navigator.share(shareData);
    shareDialog.close();
  } catch (error) {
    if (error.name !== 'AbortError') text('shareStatus', '공유 메뉴를 열지 못했어요. 링크를 복사해 주세요.');
  }
};
$('help').onclick = () => {
  if (practice) return guide();
  text('helpResult', '');
  $('learn').showModal();
};
$('hideLearn').onclick = () => $('learn').close();
$('try').onclick = () => {
  if (!leaveSpace()) return;
  if (dirty() || frame.inert) return text('helpResult', '기록을 저장한 뒤 체험해 주세요.');
  $('learn').close();
  task('예시 가계부를 준비하고 있어요.', () => workspace(true));
};
function welcome(demo) {
  task(demo ? '예시 가계부를 준비하고 있어요.' : '내 가계부를 열고 있어요.', async () => {
    // Only the isolated sample may start while the server checks the session.
    if (demo) {
      const results = await Promise.allSettled([bound('welcome'), workspace(true)]);
      const failure = results.find((result) => result.status === 'rejected');
      if (failure) {
        frame?.remove();
        practice = false;
        return display(failure.reason === 401 ? 'login' : 'welcome', message(failure.reason));
      }
      intro = { elapsed: 0, shown: 0 };
      savePractice();
      runClock();
    } else {
      await bound('welcome');
      await workspace(false);
    }
    base.welcomed = true;
  });
}
$('demo').onclick = () => welcome(true);
$('start').onclick = () => welcome(false);
let intro,
  lastTick = performance.now();
const sessionKey = () => 'demo-' + base.binding;
function savePractice() {
  try {
    if (intro) sessionStorage.setItem(sessionKey(), JSON.stringify(intro));
    else sessionStorage.removeItem(sessionKey());
  } catch {}
}
function readPractice() {
  try {
    const stored = JSON.parse(sessionStorage.getItem(sessionKey()));
    if (stored && Number.isFinite(stored.elapsed) && [0, 1, 2].includes(stored.shown)) intro = stored;
  } catch {}
  return !!intro;
}
function tick() {
  const now = performance.now(),
    delta = now - lastTick;
  lastTick = now;
  if (!intro || intro.shown >= 2) {
    clearInterval(practiceTimer);
    return;
  }
  if (!practice || document.hidden || busy) return;
  intro.elapsed += delta;
  if (intro.elapsed < 120000 * (intro.shown + 1)) return;
  if (intro.elapsed >= 240000 && $('ask').open) {
    intro.shown = 2;
    savePractice();
    return;
  }
  const doc = (roomFrame || frame).contentDocument;
  if (
    roomFrame?.contentWindow.spaceDirty?.() ||
    roomFrame?.contentWindow.spaceBusy?.() ||
    document.querySelector('dialog[open]') ||
    !doc ||
    doc.activeElement?.matches('input,select,textarea,[contenteditable=true]') ||
    doc.querySelector('dialog[open],[role=dialog]:not([hidden]):not(.hidden)')
  )
    return;
  intro.shown = intro.elapsed >= 240000 ? 2 : intro.shown + 1;
  savePractice();
  text(
    'question',
    intro.shown === 1 ? '오늘 쓴 돈을 한 번 적어 볼까요?' : '이제 내 가계부도 열어 볼까요?',
  );
  text(
    'invitation',
    intro.shown === 1
      ? '천천히 더 둘러봐도 좋아요.\n예시 기록은 내 가계부에 남지 않아요.'
      : '언제든 사용법에서 다시 체험할 수 있어요.\n예시 기록은 내 가계부에 남지 않아요.',
  );
  text('stay', intro.shown === 1 ? '더 둘러보기' : '계속 체험하기');
  $('ask').showModal();
}
let practiceTimer;
function runClock() {
  clearInterval(practiceTimer);
  lastTick = performance.now();
  if (practice && intro && intro.shown < 2) practiceTimer = setInterval(tick, 1000);
}
document.addEventListener('visibilitychange', () => {
  lastTick = performance.now();
  if (intro) savePractice();
});
window.addEventListener('pagehide', () => {
  if (intro) savePractice();
});
$('stay').onclick = () => $('ask').close();
$('go').onclick = () => {
  if (!leaveSpace()) return;
  $('ask').close();
  intro = null;
  savePractice();
  runClock();
  task('내 가계부를 열고 있어요.', () => openBook());
};
$('exit').onclick = () => (practice ? $('go').click() : menu.showModal());
$('close').onclick = () => menu.close();
$('dismiss').onclick = () => ($('reminder').hidden = true);
function clearSecrets() {
  $('change').reset();
  for (const input of document.querySelectorAll('#change .pass input')) conceal(input);
  $('security').open = false;
}
$('profile').onclick = () => {
  text('identity', base.nickname + '님 · ' + base.username);
  $('loginId').value = base.username;
  $('name').value = base.nickname;
  text('accountResult', '');
  $('openAdmin').hidden = base.admin !== true || practice;
  account.showModal();
};
$('hideAccount').onclick = () => account.close();
account.onclose = clearSecrets;
const panel = $('serviceAdmin');
let registration;
function forgetMembers() {
  $('members').hidden = true;
  $('memberRows').replaceChildren();
  $('showMembers').setAttribute('aria-expanded', 'false');
  text('showMembers', '회원 목록 보기');
}
function clearAdmin() {
  forgetMembers();
  registration = undefined;
  $('stats').hidden = true;
  text('adminResult', '');
}
function loadAdmin(action = 'summary', change) {
  if (busy) return;
  clearAdmin();
  task(
    change ? '가입 설정을 저장하고 있어요.' : '회원 현황을 확인하고 있어요.',
    async () => {
      const info = await bound('admin/' + action, change);
      if (!panel.open || document.hidden) return;
      const { total, enabled, capacity, recent, paused, revision } = info;
      registration = { paused, revision };
      text('registered', total + ' / ' + capacity);
      text('places', Math.max(0, capacity - total) + '개');
      text('enabledCount', enabled + '개');
      text('monthCount', recent + '개');
      text('gateStatus', paused ? '신규 가입 중지 중' : total >= capacity ? '가입 한도 도달' : '신규 가입 가능');
      text('gateToggle', paused ? '가입 재개' : '가입 중지');
      $('gateToggle').disabled = !paused && total >= capacity;
      text('policy', '비활성 계정 ' + (total-enabled) + '개도 한도에 포함돼요. 가입을 중지해도 기존 회원은 로그인할 수 있어요.');
      if (info.members) {
        for (const member of info.members) {
          const tr = $('memberRows').insertRow();
          tr.insertCell().textContent = member.nickname;
          tr.insertCell().textContent = member.joined ?? '—';
          tr.insertCell().textContent = member.active ? '이용 가능' : '비활성';
        }
        $('members').hidden = false;
        $('showMembers').setAttribute('aria-expanded', 'true');
        text('showMembers', '회원 목록 접기');
      }
      $('stats').hidden = false;
      if (change) text('adminResult', paused ? '신규 가입을 중지했어요.' : '가입 중지를 해제했어요.');
    },
    code => {
      text('adminResult', code === 409 ? '다른 기기에서 설정이 바뀌었어요. 새로고침해 주세요.'
        : code === 403 ? '관리자 권한이 필요해요.' : message(code));
    },
    { inline: $('adminResult') },
  );
}
$('openAdmin').onclick = () => {
  account.close();
  panel.showModal();
  loadAdmin();
};
$('hideAdmin').onclick = () => panel.close();
panel.onclose = clearAdmin;
document.addEventListener('visibilitychange', () => {
  if (document.hidden && panel.open) panel.close();
});
$('refreshAdmin').onclick = () => loadAdmin();
$('showMembers').onclick = () => $('members').hidden ? loadAdmin('members') : forgetMembers();
$('gateToggle').onclick = () => {
  if (!registration) return;
  const { paused, revision } = registration;
  if (confirm(paused ? '한도 내에서 신규 가입을 다시 받을까요?' : '신규 가입을 잠시 중지할까요?'))
    loadAdmin('registration', { paused: !paused, revision });
};
const accountError = (code) =>
  text('accountResult', code === 403 ? '현재 비밀번호를 확인해 주세요.' : message(code));
$('rename').onsubmit = (e) => {
  e.preventDefault();
  const nickname = value('name').trim();
  task(
    '닉네임을 변경하고 있어요.',
    async () => {
      await bound('nickname', { nickname });
      base.nickname = nickname;
      updateBookTitle();
      text('owner', nickname);
      text('identity', nickname + '님 · ' + base.username);
      text('accountResult', '닉네임을 변경했어요.');
    },
    accountError,
    { inline: $('accountResult') },
  );
};
$('change').onsubmit = (e) => {
  e.preventDefault();
  const password = value('next'),
    current = value('current'),
    again = value('confirmNew');
  if (password !== again) return text('accountResult', '새 비밀번호가 서로 달라요.');
  if (current === password) return text('accountResult', '현재와 다른 비밀번호로 입력해 주세요.');
  task(
    '비밀번호를 변경하고 있어요.',
    async () => {
      await bound('password', { password, current, again });
      clearSecrets();
      text('accountResult', '비밀번호를 변경했어요. 다른 기기에서는 다시 로그인해 주세요.');
    },
    accountError,
    { inline: $('accountResult') },
  );
};
function logout(all) {
  if (!leaveSpace()) return;
  if (saving) return text('accountResult', '저장이 끝난 뒤 다시 시도해 주세요.');
  if (dirty() && !confirm('저장하지 못한 변경 내용이 사라져요. 백업 없이 로그아웃할까요?')) return;
  if (all && !confirm('이 기기를 포함해 모든 기기에서 로그아웃할까요?')) return;
  task(
    '로그아웃하고 있어요.',
    async () => {
      await bound(all ? 'logout-all' : 'logout');
      draft = pending = null;
      draftAdded = false;
      clearToast();
      account.close();
      $('workspace').hidden = true;
      location.replace('/');
    },
    () => text('accountResult', '로그아웃 결과를 확인하지 못했어요. 연결을 확인해 주세요.'),
  );
}
$('logout').onclick = () => logout(false);
$('all').onclick = () => logout(true);
async function flush() {
  if (saving || blocked || !dirty()) return;
  saving = true;
  $('restore').disabled = true;
  $('retry').hidden = true;
  status('저장 중…');
  let added = false, earned = 0;
  try {
    while (pending || draft) {
      if (!pending) {
        const snapshot = structuredClone(draft);
        pending = { snapshot, added: draftAdded, wire: JSON.stringify(prepare(base, snapshot, crypto.randomUUID())) };
        draftAdded = false;
        draft = null;
      }
      const res = await fetch('/api/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Ledger-Writer': writer() },
        body: pending.wire,
        signal: AbortSignal.timeout(25000),
      });
      if (!res.ok) throw res.status;
      const saved = await res.json();
      base.revision = saved.revision;
      if (pending.added) {
        added = true;
        earned += saved.candyEarned || 0;
      }
      base.body = pending.snapshot;
      if (base.personalRoom) showActivity(saved.activity);
      base.monthWrites = true;
      pending = null;
    }
    status('계정에 저장했어요.');
    if (added) recordNotice('지출', earned);
    $('restore').disabled = false;
  } catch (code) {
    if (code === 412) return requireUpdate();
    blocked = [400, 401, 409, 413].includes(code);
    $('retry').hidden = blocked;
    status(
      {
        400: '입력한 내용을 확인해 주세요.',
        401: '로그인이 변경되거나 만료됐어요.',
        409: '다른 기기에서 먼저 저장했어요.',
        413: '저장 가능한 크기를 넘었어요.',
        423: '신규 가입을 잠시 쉬고 있어요. 기존 계정으로 로그인해 주세요.',
      429: '잠시 후 다시 시도해 주세요.',
      }[code] || '연결을 확인하고 다시 시도해 주세요.',
    );
    $('state').append(
      blocked
        ? '\n저장하지 못했어요. 백업 파일을 받은 뒤 새로고침해 주세요.'
        : '\n창을 닫으면 변경 내용이 사라질 수 있어요.',
    );
    $('summary').textContent = $('state').textContent;
    $('quick-backup').hidden = false;
  } finally {
    saving = false;
  }
}
$('retry').onclick = flush;
window.addEventListener('beforeunload', (e) => {
  if (dirty() || roomFrame?.contentWindow.spaceBusy?.() || roomFrame?.contentWindow.spaceDirty?.()) {
    e.preventDefault();
    e.returnValue = true;
  }
});
window.addEventListener('pageshow', (e) => {
  if (e.persisted) location.reload();
});
function download(payload) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(payload)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = '가계부_백업_' + payload.activeMonth + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
$('quick-backup').onclick =
  $('backupNow').onclick =
  $('download').onclick =
    async () => {
      if (practice || !contents()?.bookReady) return;
      download(contents().exportLedger());
      try {
        const { backup_at } = await bound('backup');
        base.backup_at = backup_at;
        updateBackup();
        text('summary', '다운로드 폴더에 파일이 있는지 확인해 주세요.');
      } catch {
        text(
          'summary',
          '파일을 요청했지만 요청 날짜를 저장하지 못했어요. 다운로드 폴더를 확인해 주세요.',
        );
      }
    };
$('restore').onclick = () => { if(leaveSpace()) $('file').click(); };
$('file').onchange = async () => {
  const file = $('file').files[0];
  $('file').value = '';
  if (!file || dirty() || practice || blocked) return;
  menu.close();
  const revision = base.revision,
    source = frame;
  try {
    if (file.size > 8 * 1024 * 1024) throw Error();
    const data = contents().normalizeBackup(JSON.parse((await file.text()).replace(/^\uFEFF/, '')));
    if (blocked || dirty() || revision !== base.revision || frame !== source || practice || busy) return;
    const months = Object.values(data.months);
    const count = months.reduce((n, m) => n + m.transactions.length, 0);
    const keys = Object.keys(data.months).sort();
    if (
      !confirm(
        file.name +
          ' / ' +
          keys[0] +
          ' ~ ' +
          keys.at(-1) +
          ' / ' +
          months.length +
          '개월, 지출 ' +
          count +
          '건\n현재 장부의 백업 파일을 먼저 요청하고 모든 기기의 기록을 교체할까요? 파일은 암호화되지 않아요.' +
          (base.personalRoom ? '\n별사탕과 내 방은 그대로예요. 복원한 지출과 겹치는 무지출 표시는 사라져요.' : ''),
      )
    )
      return;
    download(contents().exportLedger());
    frame.inert = true;
    $('restore').disabled = true;
    $('exit').disabled = true;
    await task('기록을 복원하고 있어요.', async () => {
      try {
        const requestId = crypto.randomUUID();
        const saved = await request('book', {
          expected: revision,
          binding: base.binding,
          request: requestId,
          ...(base.personalRoom?{restore:true}:{}),
          body: data,
        });
        base.revision = saved.revision;
        base.body = structuredClone(data);
        base.monthWrites = true;
        base.activity = saved.activity;
        await mount(data, true);
        if (!frame.isConnected) return;
        status('계정에 복원했어요.');
        $('restore').disabled = false;
      } catch (code) {
        if (code === 412) return requireUpdate();
        if (code === 400 || code === 413) {
          status('파일 형식이나 용량을 확인해 주세요. 장부는 변경하지 않았어요.');
          frame.inert = false;
          $('restore').disabled = false;
        } else {
          status(
            code === 409
              ? '다른 기기의 기록을 보호하기 위해 복원을 중단했어요. 새로고침해 주세요.'
              : '복원 결과를 확인할 수 없어요. 새로고침해서 계정 기록을 확인해 주세요.',
          );
        }
      } finally {
        $('exit').disabled = false;
      }
    });
  } catch {
    status('백업 파일의 형식과 크기를 확인해 주세요. 장부는 변경하지 않았어요.');
  }
};

const opening = $('opening');
$('openingArt').append(document.querySelector('main .art').cloneNode(true));
async function connectBook() {
  $('reconnect').hidden = true;
  opening.querySelector('.connecting').hidden = false;
  text('openingTitle', '가계부를 준비하고 있어요.');
  text('openingHint', '');
  const hint = setTimeout(() => {
    if (!$('openingHint').textContent) text('openingHint', '오랜만에 열면 조금 더 걸릴 수 있어요.');
  }, 3500);
  try {
    await openBook(true);
    opening.hidden = true;
  } catch (error) {
    text('openingTitle', '가계부에 연결하지 못했어요.');
    text('openingHint', error === 429 ? message(429) : '인터넷 연결을 확인한 뒤 다시 시도해 주세요.');
    opening.querySelector('.connecting').hidden = true;
    $('reconnect').hidden = false;
  } finally {
    clearTimeout(hint);
  }
}
$('reconnect').onclick = connectBook;

// Keep the live ledger mounted. No account values or session keys in URLs or storage.
let roomFrame, calendarEditor, lastWrite;
// Keep one same-URL entry for nested views. No ledger, month or user data in history.
let layerActive = false, removingLayer = false;
function syncRoomHistory() {
  if (removingLayer) return;
  const nested = !!roomFrame?.contentWindow.hasRoomLayer?.();
  if (nested && !layerActive) {
    history.pushState({ roomLayer: true }, "");
    layerActive = true;
  } else if (!nested && layerActive) {
    layerActive = false;
    removingLayer = true;
    history.back();
  }
}
window.addEventListener("popstate", event => {
  const hadLayer = layerActive;
  layerActive = !!event.state?.roomLayer;
  if (removingLayer) removingLayer = false;
  else if (hadLayer && !layerActive && !busy) {
    const dialog = document.querySelector("dialog[open]");
    if (dialog) {
      if (!dialog.inert) dialog.requestClose?.();
    } else if (calendarEditor && !frame.hidden) {
      const confirm = frame.contentDocument.querySelector("dialog[open]");
      if (confirm) confirm.requestClose?.();
      else contents().requestCloseEdit();
    } else if (!calendarEditor) roomFrame?.contentWindow.backInRoom?.();
  }
  syncRoomHistory();
});
function markSpace(space){
  for (const b of $('spaces').querySelectorAll('button'))
    b.setAttribute('aria-pressed', String(b.dataset.space===space));
}
function resetSpace(){
  calendarEditor = null;
  roomFrame?.remove();
  roomFrame=null;
  syncRoomHistory();
  $('spaces').hidden=true;
  text('space-name', '');
  $('balance').hidden=true;
  markSpace('book');
}
function canLeaveSpace(){
  if (!roomFrame) return true;
  const ui=roomFrame.contentWindow;
  if(ui.spaceBusy?.())return false;
  if(ui.spaceDirty?.()&&!confirm('적용하지 않은 방 꾸미기를 취소할까요?'))return false;
  return true;
}
// Commit the frame and its selected button together, after preparation succeeds.
function showSpace(space, view){
  roomFrame?.remove();
  roomFrame=view===frame ? null : view;
  frame.hidden=view!==frame;
  view.hidden=false;
  markSpace(space);
  syncRoomHistory();
}
function leaveSpace(){
  if (!canLeaveSpace()) return false;
  if (roomFrame) showSpace('book',frame);
  return true;
}
$('spaces').onclick=event=>switchSpace(event.target.closest('[data-space]')?.dataset.space);
async function switchSpace(space, returnDate) {
  if(!space || busy || calendarEditor || (!practice && !base?.personalRoom))return;
  const book=space==='book';
  if(book && !roomFrame)return;
  // Always allow a return to a ledger that needs a save or conflict resolution.
  if(!book && (blocked||dirty()||frame.inert)){window.toast('기록을 먼저 저장해 주세요.');return}
  if(!canLeaveSpace())return;
  const view=book ? frame : document.createElement('iframe');
  const context=window.lab;
  const demo=practice;
  const currentView=()=>view.isConnected && context===window.lab && demo===practice;
  const rev=demo ? null : base.revision;
  function checkRevision(){
    if(!demo && (dirty() || blocked || base?.revision!==rev))throw 409;
  }
  async function prepareSpace(){
    view.title='기록 달력과 내 방';
    view.hidden=true;
    view.src=demo ? '/practice/index.html' : '/room/index.html';
    const current=contents().exportLedger();
    const call=async (data,path='room')=>{
      if(demo || !currentView() || dirty() || blocked || base.revision!==rev)throw 409;
      if(view!==roomFrame && (path!=='room'||data.action!=='read'))throw 409;
      const state=await bound(path,{...data,revision:rev});
      if(!currentView())throw 401;
      return state;
    };
    // A demo frame receives no account callbacks, credentials, or saved book.
    const source = demo
      ? {practice:true, trial:context.trial, ledger:current, hasBook:true, nickname:'다솜'}
      : {call:data=>call(data), social:base.village?data=>call(data,'village'):null,
         nickname:base.nickname, ledger:base.body||current, hasBook:!!base.body};
    // Fetch exactly one fresh snapshot alongside the hidden frame, never on hover.
    // The guest frame builds its own data locally and never receives an account read.
    const active=source.hasBook && Object.hasOwn(source.ledger.months,current.activeMonth)
      ? current.activeMonth : undefined;
    const read={
      action:'read',
      month:space==='calendar' ? returnDate?.slice(0,7) || active : undefined,
      inbox:space==='room' && !!source.social,
    };
    let timer, initial;
    const loaded=new Promise((resolve,reject)=>{
      timer=setTimeout(()=>reject(503),15000);
      view.onload=()=>typeof view.contentWindow.openSpace==='function' ? resolve() : reject(503);
    });
    try {
      $('workspace').append(view);
      [,initial]=await Promise.all([loaded, demo ? null : call(read)]);
    } finally {
      clearTimeout(timer);
      view.onload=null;
    }
    if(!currentView())return;
    checkRevision();
    await view.contentWindow.openSpace({
      ...source, space, returnDate, breakdown:contents().calendarBreakdown, active:current.activeMonth,
      activity(info) {
        if (currentView() && info) {
          if (roomFrame === view) showActivity(info);
          else view.initialActivity = info;
        }
      },
      layersChanged(){if(view===roomFrame)syncRoomHistory();},
      editExpense: contents().editFromCalendar && function(date, id){
        if (busy || calendarEditor || view !== roomFrame || !currentView()) return;
        if (blocked || dirty() || frame.inert || (!demo && base.revision !== rev)) {
          window.toast('가계부에서 저장 상태를 먼저 확인해 주세요.');
          return;
        }
        // Overlay the existing ledger editor without changing the selected month or the draft.
        calendarEditor = view;
        view.contentDocument.body.classList.add("editingExpense");
        view.inert = true;
        frame.classList.add('calendar-editor');
        frame.contentDocument.documentElement.classList.add('over-calendar');
        frame.hidden = false;
        const previousWrite = lastWrite;
        async function finish(saved) {
          if (!currentView() || calendarEditor !== view) return;
          frame.hidden = true;
          view.contentDocument.body.classList.remove("editingExpense");
          frame.classList.remove('calendar-editor');
          frame.contentDocument.documentElement.classList.remove('over-calendar');
          if (saved && !demo) {
            $('workspace').inert = true;
            try { await lastWrite; }
            finally { $('workspace').inert = false; }
          }
          if (!currentView() || calendarEditor !== view) return;
          calendarEditor = null;
          view.inert = false;
          if (!saved) {
            view.contentDocument.activeElement?.focus({preventScroll:true});
            return;
          }
          // Only rebuild from the committed revision. On conflict keep recovery controls accessible.
          if (!demo && previousWrite === lastWrite) {
            window.toast('수정한 내역이 저장됐는지 가계부에서 확인해 주세요.');
            return showSpace('book',frame);
          }
          if (blocked || dirty() || frame.inert) return showSpace('book',frame);
          window.toast('지출을 수정했어요.');
          await switchSpace('calendar', date);
          if (view === roomFrame) showSpace('book',frame);
        }
        if (!contents().editFromCalendar(id, date.slice(0,7), finish)) {
          finish(false);
          window.toast('해당 내역을 찾을 수 없어요. 가계부에서 확인해 주세요.');
        }
      },
      markTab(tab){if(view===roomFrame)markSpace(tab);},
      recordNotice(earned){
        if(view===roomFrame && currentView())recordNotice('무지출',earned);
      },
      progress(label){
        if(view===roomFrame && currentView())return pendingStatus($('state'),label);
      },
      draftDate(){
        if(view!==roomFrame)return null;
        const value=id=>frame.contentDocument.getElementById(id).value;
        return value('exp-note') || value('exp-amount') || value('exp-expression')
          ? value('exp-date') : null;
      },
      showBook(date, create=false){
        if(view!==roomFrame || !currentView())return;
        const field=id=>frame.contentDocument.getElementById(id);
        const key=date?.slice(0,7);
        const select=field('month-select');
        const exists=key && Array.from(select.options).some(o=>o.value===key);
        if(key && !exists && !create)return;
        if(!leaveSpace())return;
        if(key && !exists){
          // The calendar asks for confirmation before creating a missing month.
          field('new-month-input').value=key;
          field('btn-create-month').click();
        }else if(key && select.value!==key){
          select.value=key;
          select.dispatchEvent(new Event('change',{bubbles:true}));
        }
        if(date){
          field('exp-date').value=date;
          field('exp-date').dispatchEvent(new Event('change',{bubbles:true}));
        }
        field('expense-form').scrollIntoView({block:'center'});
        field('exp-note').focus({preventScroll:true});
      }
    },initial);
  }
  const destination = $('spaces').querySelector('[data-space="'+space+'"]');
  await task(destination.textContent.trim()+' 여는 중',async()=>{
    // Reuse the live ledger so unfinished entries and scroll position survive.
    if(!book) await prepareSpace();
    await new Promise(requestAnimationFrame);
    if(!currentView()){
      if(!book)view.remove();
      return;
    }
    if(!book)checkRevision();
    showSpace(space,view);
    if (!book && view.initialActivity) showActivity(view.initialActivity);
  },code=>{
    if(!book)view.remove();
    window.toast(code===409?'다른 기기에서 저장했어요. 새로고침해 주세요.':code===401?message(code):'화면을 열지 못했어요. 탭을 다시 눌러 주세요.');
  },{destination});
}
await connectBook();
