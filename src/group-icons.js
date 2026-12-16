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
};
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
  for (const [key, [name]] of Object.entries(groupArt)) {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = sticker(key);
    b.setAttribute('aria-label', name);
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
