// Only static paths go into SVG markup. Group names stay separate from icons.
const groupArt = {
  cup: ['카페', '#ffdbab', 'M4 10h15v4c0 10-15 10-15 0z M19 11c6-1 5 6 0 6 M8 7q-2-2 0-4 M13 7q-2-2 0-4'],
  home: ['집', '#ffc1bc', 'M4 10v11h16V10L12 3z M2 12L12 3l10 9 M10 21v-7h4v7'],
  heart: [
    '하트',
    '#ffaec1',
    'M12 21C8 18 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-6 10-10 13Z',
  ],
  star: ['별', '#ffe395', 'M12 2l3.2 6.1 6.8 1-5 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5-5 6.8-1z'],
  bag: ['쇼핑', '#c9bbf3', 'M5 8h14l2 13H3z M9 11V6a3 3 0 0 1 6 0v5'],
  leaf: ['새싹', '#b6e4b5', 'M12 21v-7Q2 15 2 5q10 0 10 9Q11 3 22 3q0 10-10 11'],
  play: ['구독', '#c0dcff', 'M6 4h12q4 0 4 4v8q0 4-4 4H6q-4 0-4-4V8q0-4 4-4Z M10 8l6 4-6 4z'],
  bus: [
    '교통',
    '#a4e5e0',
    'M4 18V7q0-4 4-4h8q4 0 4 4v11z M7 18v3 M17 18v3 M4 12h16 M8 15h1 M15 15h1 M10 6h4',
  ],
  gift: ['선물', '#ffb3d5', 'M4 10v11h16V10z M2 7h20v4H2z M12 7c-9 0-6-10 0 0 6-10 9 0 0 0v14'],
  coin: [
    '저축',
    '#ffda7e',
    'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M7 9l2.5 7 2.5-7 2.5 7 2.5-7 M6 12h12',
  ],
  cat: [
    '고양이',
    '#ffce9f',
    'M3 12V4l5 3q4-2 8 0l5-3v8c4 13-22 13-18 0Z M8 12v1 M16 12v1 M11 15q1 2 2 0',
  ],
  flower: [
    '꽃',
    '#e6c5f5',
    'M8 7a4 4 0 0 1 8 0 4 4 0 0 1 3 8 4 4 0 0 1-7 4 4 4 0 0 1-7-4 4 4 0 0 1 3-8Z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  ],
  moon: ['달', '#ffdf97', 'M14 2a10 10 0 1 0 8 14Q10 19 14 2Z M19 3v6 M16 6h6'],
  cloud: ['구름', '#cae4ff', 'M6 19a5 5 0 0 1-1-10 7 7 0 0 1 14 1 4.5 4.5 0 0 1-1 9Z M9 13v1 M14 13v1'],
  sun: [
    '해',
    '#ffcb80',
    'M18 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0 M12 1v2 M12 21v2 M1 12h2 M21 12h2 M4 4l1 1 M19 19l1 1 M4 20l1-1 M19 5l1-1',
  ],
  planet: ['행성', '#c2b3ef', 'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0 M4 13Q-3 18 6 17C16 15 29 5 19 7'],
  clover: [
    '네잎클로버',
    '#a4e0bf',
    'M12 6C10-2 0 3 5 9C-2 11 4 20 11 14C11 23 22 19 18 13C27 10 20 0 12 6Z M12 10Q13 18 7 22 M9 8l6 4 M15 8l-6 4',
  ],
  tree: [
    '나무',
    '#aed9ad',
    'M12 22v-8 M7 17a5 5 0 0 1-2-9 7 7 0 0 1 14 0 5 5 0 0 1-2 9Z M12 17v-7 M9 12l3 3 3-3',
  ],
  cherry: [
    '체리',
    '#ff9ba6',
    'M10 16a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M22 17a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M6 12Q12 7 12 3Q16 6 18 13 M12 3Q6 2 4 6Q10 7 12 3Z',
  ],
  bread: ['식빵', '#ffdbab', 'M5 10C-5 0 29 0 19 10v10H5Z M9 12v1 M15 12v1 M11 15q1 2 2 0'],
  cake: [
    '케이크',
    '#f7b8cf',
    'M3 10h18v10H3z M3 14q3 4 6 0 3 4 6 0 3 4 6 0 M12 10V7 M12 7q-4-1 0-5 4 4 0 5',
  ],
  ice: [
    '아이스크림',
    '#ffcfdf',
    'M6 12l6 10 6-10z M5 9a7 7 0 0 1 14 0q4 3-1 4H6Q1 12 5 9Z M8 7l1-1 M14 8h1',
  ],
  egg: [
    '달걀',
    '#fff4d7',
    'M9 3q7-3 10 5c1 5 5 4 3 10-2 5-8 2-12 3-8 2-10-6-6-10Q4 5 9 3Z M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  ],
  apple: [
    '사과',
    '#ffa598',
    'M12 8C-1 1 1 22 10 21h4C23 22 25 1 12 8Z M12 8l-2-5 M12 7q0-6 7-5-1 5-7 5 M7 11l-1 2',
  ],
  rabbit: [
    '토끼',
    '#ffdfeb',
    'M6 10C0 0 10-2 10 9h4c0-11 10-9 4 1 10 15-22 15-12 0Z M9 14v1 M15 14v1 M11 17h2',
  ],
  bear: [
    '곰',
    '#ebc49f',
    'M5 9C-2 5 7 0 9 6q3-1 6 0 4-6 7 0 0 2-3 3c11 16-25 16-14 0Z M8 12v1 M16 12v1 M11 15h2l-1 1Z',
  ],
  fish: ['물고기', '#a1ddeb', 'M17 10Q8 0 2 12q6 12 15 2l5 4V6Z M7 11v1 M10 7q5 5 0 10'],
  butterfly: [
    '나비',
    '#c5b4f2',
    'M12 11C-2-6 1 12 6 13-1 21 9 24 12 15 15 24 25 21 18 13 23 12 26-6 12 11Z M12 15V8l-2-4 M12 8l2-4',
  ],
  bow: [
    '리본',
    '#ffb9d7',
    'M10 10C-1 0 1 20 10 14h4C23 20 25 0 14 10Z M10 9h4v6h-4z M10 15l-3 6 M14 15l3 6',
  ],
  crown: ['왕관', '#ffda75', 'M5 20L2 6l6 5 4-8 4 8 6-5-3 14Z M5 16h14'],
  camera: ['카메라', '#b2cef1', 'M3 7h5l2-3h5l2 3h4v13H3Z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M18 9h1'],
  music: [
    '음표',
    '#dbb8f2',
    'M9 16a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0V5l12-3v12a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0 M9 9l12-3',
  ],
  book: ['책', '#9cded3', 'M12 7Q7 3 2 5v14q5-2 10 2 5-4 10-2V5q-5-2-10 2v14 M5 9l4 1 M15 10l4-1'],
  plane: ['비행기', '#abd7fc', 'M9 15l-7-4 2-2 8 1 6-6q5-3 3 2l-6 6 1 8-2 2-4-7-5 5-2-2z'],
  pill: ['알약', '#f6b4b8', 'M4 12l8-8a5.6 5.6 0 0 1 8 8l-8 8a5.6 5.6 0 0 1-8-8Z M8 8l8 8 M14 7l2-1'],
  gem: ['보석', '#b2d7ff', 'M2 9l5-5h10l5 5-10 12z M2 9h20 M12 21L8 9l4-5 4 5-4 12'],
  meal: ['식비', '#ffc48d', 'M2 11h20q-1 9-10 9T2 11Z M8 21h8 M5 11q2-6 7-6t7 6 M8 9h.1 M12 7.5h.1 M15 9h.1'],
  cart: ['장보기', '#abe1c2', 'M2 3h3l3 13h11l3-10H6 M11 9v4 M16 9v4 M11 20a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0 M20 20a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0'],
  delivery: ['배달', '#ffae90', 'M5 8h14l-1 13H6Z M4 5h16v3H4Z M10 5V3h4v2 M14 10l-4 4h4l-4 4'],
  power: ['전기요금', '#ffe38e', 'M14 2L4 14h7l-1 8 10-13h-7z'],
  water: ['수도요금', '#9bdbfb', 'M12 2C10 6 4 11 4 15a8 7 0 0 0 16 0C20 11 14 5 12 2Z M8 14q-1 3 2 4'],
  phone: ['휴대폰 요금', '#c2bbf8', 'M8 2h8q3 0 3 3v14q0 3-3 3H8q-3 0-3-3V5q0-3 3-3Z M10 5h4 M11 19h2'],
  wifi: ['인터넷', '#9fddd8', 'M2 8Q12-1 22 8l-2 2Q12 3 4 10Z M6 13q6-6 12 0l-2 2q-4-4-8 0Z M14 19a2 2 0 1 1-4 0 2 2 0 1 1 4 0'],
  soap: ['생필품', '#ace2db', 'M9 9h6q4 0 4 4v7q0 2-2 2H7q-2 0-2-2v-7q0-4 4-4Z M9 9V6h6v3 M12 6V2 M8 2h9l2 2 M9 15h6 M12 12v6'],
  rail: ['지하철·기차', '#bdccfc', 'M8 2h8q4 0 4 4v8q0 4-4 4H8q-4 0-4-4V6q0-4 4-4Z M4 11h16 M12 3v8 M8 14h.4 M16 14h-.4 M8 18l-3 4 M16 18l3 4 M7 20h10'],
  taxi: ['택시', '#ffdb79', 'M3 12l3-6h12l3 6v7H3Z M9 6V3h6v3 M3 12h18 M7 15h1 M17 15h-1 M6 19v2 M18 19v2'],
  car: ['차량 유지비', '#a5d7fa', 'M2 17v-5l4-1 3-5h7l3 5q3 0 3 3v3Z M6 11h13 M13 6v5 M9 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0 M20 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0'],
  fuel: ['주유', '#ffb0a4', 'M4 21V4q0-2 2-2h7q2 0 2 2v17Z M2 21h15 M7 6h5v5H7Z M15 13q3-1 3 2v2a2 2 0 0 0 4 0V8l-4-4 M19 6v3h3'],
  parking: ['주차', '#a6c6ff', 'M7 3h10q4 0 4 4v10q0 4-4 4H7q-4 0-4-4V7q0-4 4-4Z M9 18V7h4a3.5 3.5 0 0 1 0 7H9'],
  bank: ['은행·대출', '#c7c6ef', 'M2 8l10-6 10 6v1H2Z M5 9v9 M10 9v9 M14 9v9 M19 9v9 M3 18h18v3H3Z'],
  card: ['카드 대금', '#a0d6ed', 'M5 5h14q3 0 3 3v9q0 2-3 2H5q-3 0-3-2V8q0-3 3-3Z M2 9h20v2H2Z M6 15h4'],
  shield: ['보험', '#a5dfc4', 'M12 2L3 6q0 12 9 16 9-4 9-16Z M8 12l3 3 5-6'],
  invest: ['투자', '#93dec6', 'M3 14h4v7H3Z M10 11h4v10h-4Z M17 8h4v13h-4Z M3 10l6-5 4 2 7-5 M16 2h4v3'],
  wallet: ['용돈·현금', '#ecb181', 'M4 7l13-4v5 M5 7h14q2 0 2 2v10q0 2-2 2H5q-3 0-3-3v-8q0-3 3-3Z M21 11h-5a3 3 0 1 0 0 6h5 M16 14h.4'],
  hospital: ['병원·진료', '#ffabb6', 'M5 7h14q3 0 3 3v8q0 3-3 3H5q-3 0-3-3v-8q0-3 3-3Z M8 7V4h8v3 M12 10v8 M8 14h8'],
  gym: ['헬스·운동', '#b7b6f2', 'M5 5h4v14H5Z M15 5h4v14h-4Z M2 8h3v8H2Z M19 8h3v8h-3Z M9 10h6v4H9Z'],
  shirt: ['의류', '#f1b0d4', 'M8 3q4 6 8 0l6 4-3 5-2-1v10H7V11l-2 1-3-5Z M7 18h10'],
  lipstick: ['화장품·미용', '#fa99b0', 'M7 12h10v10H7Z M8 12V9h8v3 M9 9V5l6-3v7 M7 15h10'],
  game: ['게임', '#c9b9f2', 'M8 6h8q4 0 5 6l1 5q-1 5-6-1H8q-5 6-6 1l1-5q1-6 5-6Z M5 11h5 M7.5 9v4 M15 12h.3 M18 10h.3'],
  skate: ['피겨·빙상', '#bdddfa', 'M5 3h8l1 8q8 1 8 5v1H4Z M10 7h3 M11 10h3 M7 17v4 M17 17v4 M2 20q0 1 2 1h15l2-1'],
  suitcase: ['여행 경비', '#ffc68d', 'M7 6h10q3 0 3 3v9q0 2-3 2H7q-3 0-3-2V9q0-3 3-3Z M9 6V2h6v4 M9 10v6 M15 10v6 M8 20v2 M16 20v2'],
  bed: ['숙박', '#c4bdf8', 'M2 19V5 M2 16h20v3 M2 12h20v4H2Z M5 12V9q0-3 5 0v3 M11 12V7h6q5 0 5 5'],
  paw: ['반려동물', '#efbe94', 'M12 11c-4 0-11 12-3 10q3-1 6 0c8 2 1-10-3-10Z M6 10a2 2.5 0 1 1-4 0 2 2.5 0 1 1 4 0 M12 6a2 3 0 1 1-4 0 2 3 0 1 1 4 0 M18 6a2 3 0 1 1-4 0 2 3 0 1 1 4 0 M22 11a2 2.5 0 1 1-4 0 2 2.5 0 1 1 4 0'],
  baby: ['육아', '#ffe0aa', 'M5 10Q6 4 12 4t7 6c5-1 5 6 1 6q-8 11-16 0c-4 0-4-7 1-6Z M12 4q-5 6 1 4 M8 12v1 M16 12v1 M10 16q2 2 4 0'],
  school: ['학비·교육', '#adcbf7', 'M1 9l11-6 11 6-11 6Z M5 11v6q7 5 14 0v-6 M22 10v7'],
  receipt: ['기타 지출', '#e1d0fa', 'M5 2l3 2 4-2 4 2 3-2v20l-3-2-4 2-4-2-3 2Z M9 8h6 M9 12h6 M9 16h3'],
};

// Keep every legacy path for existing ledgers and JSON imports. The picker
// only offers retired designs that this ledger already uses.
const expenseIcons = [
  'meal', 'cart', 'delivery', 'cup', 'bread', 'ice',
  'home', 'power', 'water', 'phone', 'wifi', 'soap',
  'bus', 'rail', 'taxi', 'car', 'fuel', 'parking',
  'coin', 'bank', 'card', 'shield', 'invest', 'wallet',
  'pill', 'hospital', 'gym', 'shirt', 'lipstick', 'bag',
  'play', 'music', 'camera', 'game', 'skate', 'book',
  'plane', 'suitcase', 'bed', 'gift', 'cake', 'heart',
  'cat', 'paw', 'baby', 'school', 'apple', 'receipt',
];
function pickerIcons(current) {
  const keys = new Set(expenseIcons);
  for (const key of [current, ...appState.categories.map(c => c.groupIcon)]) {
    if (key !== 'none' && validArt(key)) keys.add(key);
  }
  return [...keys];
}
function validArt(key) {
  return typeof key === 'string' && (key === 'none' || Object.hasOwn(groupArt, key));
}
function sticker(key) {
  if (!Object.hasOwn(groupArt, key)) return '';
  const [, color, path] = groupArt[key];
  return (
    '<svg class="group-art" aria-hidden="true" viewBox="0 0 24 24"><path fill="' +
    color +
    '" stroke="#604e69" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round" fill-rule="evenodd" d="' +
    path +
    '"/></svg>'
  );
}
function groupChoice(group) {
  const chosen = appState.categories.find((c) => groupOf(c) === group && validArt(c.groupIcon));
  return (
    chosen?.groupIcon ||
    {
      '[생활비]': 'home',
      '[필수]': 'star',
      '[구독]': 'play',
      '[취미]': 'heart',
      '[기타 지출]': 'flower',
    }[group] ||
    'none'
  );
}
function groupSticker(group) {
  return sticker(groupChoice(group));
}
function setGroupIcon(group, key) {
  for (const c of appState.categories) if (groupOf(c) === group) c.groupIcon = key;
}
function pickIcon(group, current, choose) {
  const picker = $('icon-picker');
  picker.querySelector('h2').textContent = group + ' 아이콘';
  const grid = picker.querySelector('.choices');
  grid.replaceChildren();
  function bind(b, key) {
    b.setAttribute('aria-pressed', String(key === current));
    b.onclick = () => {
      picker.close();
      choose(key);
    };
  }
  for (const key of pickerIcons(current)) {
    const [name] = groupArt[key];
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = sticker(key);
    b.setAttribute('aria-label', name);
    b.title = name;
    bind(b, key);
    grid.append(b);
  }
  bind(picker.querySelector('.none'), 'none');
  picker.querySelector('.cancel').onclick = () => picker.close();
  picker.showModal();
  picker.querySelector('[aria-pressed=true]').focus({ preventScroll: true });
}
function organizerIcon(line, title, group) {
  title.insertAdjacentHTML('afterbegin', groupSticker(group));
  const edit = makeButton('아이콘', () =>
    pickIcon(group, groupChoice(group), (key) => {
      if (key === groupChoice(group)) return;
      setGroupIcon(group, key);
      saveState();
      recalculateAll();
      renderOrganizer();
      Array.from($('organizer-list').querySelectorAll('.icon-edit'))
        .find((b) => b.dataset.group === group)
        ?.focus({ preventScroll: true });
    }),
  );
  edit.className = 'icon-edit';
  edit.dataset.group = group;
  edit.setAttribute('aria-label', group + ' 아이콘 변경');
  line.append(edit);
}
let pendingIcon;
function inlineGroup() {
  return extractGroupAndItem($('category-inline-input').value).group;
}
function updateInlineIcon(reset = false) {
  const edit = $('inline-icon');
  edit.hidden = categoryEditMode === 'delete';
  if (reset) pendingIcon = null;
  const group = inlineGroup();
  edit.innerHTML = sticker(pendingIcon || groupChoice(group)) + '아이콘';
  edit.onclick = () =>
    pickIcon(group, pendingIcon || groupChoice(group), (key) => {
      pendingIcon = key;
      updateInlineIcon();
    });
}
function commitIcon(cat, previous) {
  if (!pendingIcon && previous === groupOf(cat)) return;
  const group = groupOf(cat);
  delete cat.groupIcon;
  if (pendingIcon) setGroupIcon(group, pendingIcon);
  else {
    const peer = appState.categories.find(
      (c) => c !== cat && groupOf(c) === group && validArt(c.groupIcon),
    );
    if (peer) cat.groupIcon = peer.groupIcon;
  }
}
$('category-inline-input').addEventListener('input', () => updateInlineIcon());
