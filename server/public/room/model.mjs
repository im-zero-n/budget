// Personal room art, catalog and deterministic placement rules. No persistence or DOM.
const art = {
  items: [
    '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M8 7a4 4 0 0 1 8 0 4 4 0 0 1 3 8 4 4 0 0 1-7 4 4 4 0 0 1-7-4 4 4 0 0 1 3-8Z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0" stroke="#604e69" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" fill-rule="evenodd" fill="#e6c5f5"/></svg>',
    '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M12 21v-7Q2 15 2 5q10 0 10 9Q11 3 22 3q0 10-10 11" stroke="#604e69" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" fill-rule="evenodd" fill="#b6e4b5"/></svg>',
    '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M12 2l3.2 6.1 6.8 1-5 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5-5 6.8-1z" stroke="#604e69" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" fill-rule="evenodd" fill="#ffe395"/></svg>',
    '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M12 21C8 18 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-6 10-10 13Z" stroke="#604e69" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" fill-rule="evenodd" fill="#ffaec1"/></svg>',
  ],
  faces: [
    '<svg width="36" height="36" viewBox="0 0 24 24" stroke-linejoin="round" stroke-linecap="round"><g transform="translate(-.48 1.4) scale(1.04 .93)"><path d="M4 12C0 0 9-1 10 9H14C15-1 24 0 20 12C27 25 -3 25 4 12Z" stroke="#604e69" stroke-width="1.35" fill="#ffdfeb"/><ellipse stroke="none" cx="8.4" cy="13.8" rx="0.76" ry="1.06" fill="#604e69"/><ellipse stroke="none" cx="15.6" cy="13.8" rx="0.76" ry="1.06" fill="#604e69"/><ellipse stroke="none" cx="6.3" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="17.7" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="12" cy="15.7" rx="0.88" ry="0.72" fill="#604e69"/><g transform="translate(12 17.18)"><path d="M-2.2 0Q-1 1.5 0 0Q1 1.5 2.2 0M0 0V-.85" stroke="#604e69" stroke-width="1.1" fill="none"/></g></g></svg>',
    '<svg width="36" height="36" viewBox="0 0 24 24" stroke-linejoin="round" stroke-linecap="round"><g transform="translate(-.48 1.4) scale(1.04 .93)"><path d="M3 11Q1 0 8 7Q12 6 16 7Q23 0 21 11C26 25 -2 25 3 11Z" stroke="#604e69" stroke-width="1.35" fill="#ffce9f"/><ellipse stroke="none" cx="8" cy="12.1" rx="0.76" ry="1.06" fill="#604e69"/><ellipse stroke="none" cx="16" cy="12.1" rx="0.76" ry="1.06" fill="#604e69"/><ellipse stroke="none" cx="6.3" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="17.7" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="12" cy="14" rx="1.11" ry="0.72" fill="#604e69"/><g transform="translate(12 15.48)"><path d="M-2.2 0Q-1 1.5 0 0Q1 1.5 2.2 0M0 0V-.85" stroke="#604e69" stroke-width="1.1" fill="none"/></g></g></svg>',
    '<svg width="36" height="36" viewBox="0 0 24 24" stroke-linejoin="round" stroke-linecap="round"><g transform="translate(-.48 1.4) scale(1.04 .93)"><path d="M4 10C-2 6 6 0 9 6Q12 5 15 6C18 0 26 6 20 10C27 25 -3 25 4 10Z" stroke="#604e69" stroke-width="1.35" fill="#ebc49f"/><ellipse stroke="none" cx="8" cy="12.1" rx="0.76" ry="1.06" fill="#604e69"/><ellipse stroke="none" cx="16" cy="12.1" rx="0.76" ry="1.06" fill="#604e69"/><ellipse stroke="none" cx="6.3" cy="15" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="17.7" cy="15" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="12" cy="14" rx="1.11" ry="0.72" fill="#604e69"/><g transform="translate(12 15.48)"><path d="M-1.6 0Q0 1.65 1.6 0" stroke="#604e69" stroke-width="1.1" fill="none"/></g></g></svg>',
    '<svg width="36" height="36" viewBox="0 0 24 24" stroke-linejoin="round" stroke-linecap="round"><g transform="translate(-.48 1.4) scale(1.04 .93)"><path d="M6 6Q12 2 18 6C22 5 26 19 20 17L18 16C17 22 7 22 6 16L4 17C-2 19 2 5 6 6Z M6 6L5 16 M18 6L19 16" stroke="#604e69" stroke-width="1.5" fill="#d5c6f5"/><ellipse stroke="none" cx="8.8" cy="11.7" rx="0.76" ry="1.06" fill="#604e69"/><ellipse stroke="none" cx="15.2" cy="11.7" rx="0.76" ry="1.06" fill="#604e69"/><ellipse stroke="none" cx="6.3" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="17.7" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="12" cy="13.6" rx="1.11" ry="0.72" fill="#604e69"/><g transform="translate(12 15.08)"><path d="M-1.6 0Q0 1.65 1.6 0" stroke="#604e69" stroke-width="1.1" fill="none"/></g></g></svg>',
    '<svg width="36" height="36" viewBox="0 0 24 24" stroke-linejoin="round" stroke-linecap="round"><g transform="translate(-.48 1.4) scale(1.04 .93)"><path d="M5 9C1 3 8 2 9 6Q12 5 15 6C16 2 23 3 19 9Q26 18 17 20Q12 21 7 20Q-2 18 5 9Z" stroke="#604e69" stroke-width="1.5" fill="#ffe4a5"/><ellipse stroke="none" cx="8" cy="11.9" rx="0.76" ry="1.06" fill="#604e69"/><ellipse stroke="none" cx="16" cy="11.9" rx="0.76" ry="1.06" fill="#604e69"/><ellipse stroke="none" cx="6.3" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="17.7" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="12" cy="14" rx="1.11" ry="0.72" fill="#604e69"/><g transform="translate(12 15.48)"><path d="M-2.2 0Q-1 1.5 0 0Q1 1.5 2.2 0M0 0V-.85" stroke="#604e69" stroke-width="1.1" fill="none"/></g></g></svg>',
    '<svg width="36" height="36" viewBox="0 0 24 24" stroke-linejoin="round" stroke-linecap="round"><g transform="translate(-.48 1.4) scale(1.04 .93)"><path d="M4 11L3 3Q7 4 9 7Q12 6 15 7Q17 4 21 3L20 11L22 14Q19 18 12 21Q5 18 2 14Z" stroke="#604e69" stroke-width="1.5" fill="#ffb39a"/><ellipse stroke="none" cx="8" cy="11.9" rx="0.76" ry="1.06" fill="#604e69"/><ellipse stroke="none" cx="16" cy="11.9" rx="0.76" ry="1.06" fill="#604e69"/><ellipse stroke="none" cx="6.3" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="17.7" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><path d="M3 14Q6 14 8 16 M21 14Q18 14 16 16" stroke="#604e69" stroke-width="1.1" fill="none"/><ellipse stroke="none" cx="12" cy="13.9" rx="1.11" ry="0.72" fill="#604e69"/><g transform="translate(12 15.38)"><path d="M-1.6 0Q0 1.65 1.6 0" stroke="#604e69" stroke-width="1.1" fill="none"/></g></g></svg>',
    '<svg width="36" height="36" viewBox="0 0 24 24" stroke-linejoin="round" stroke-linecap="round"><g transform="translate(-.48 1.4) scale(1.04 .93)"><path d="M4 11C0 8 4 5 6 8Q12 3 18 8C20 5 24 8 20 11C26 24 -2 24 4 11Z" stroke="#604e69" stroke-width="1.5" fill="#b8dce8"/><ellipse stroke="none" cx="8" cy="11.6" rx="0.76" ry="1.06" fill="#604e69"/><ellipse stroke="none" cx="16" cy="11.6" rx="0.76" ry="1.06" fill="#604e69"/><ellipse stroke="none" cx="6.3" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="17.7" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><path d="M2 14h2.5M19.5 14H22M2 17l2.5-1M22 17l-2.5-1" stroke="#604e69" stroke-width="1.1" fill="none"/><ellipse stroke="none" cx="12" cy="13.6" rx="1.11" ry="0.72" fill="#604e69"/><g transform="translate(12 15.08)"><path d="M-2.2 0Q-1 1.5 0 0Q1 1.5 2.2 0M0 0V-.85" stroke="#604e69" stroke-width="1.1" fill="none"/></g></g></svg>',
    '<svg width="36" height="36" viewBox="0 0 24 24" stroke-linejoin="round" stroke-linecap="round"><g transform="translate(-.48 1.4) scale(1.04 .93)"><path d="M10 6Q6 1 11 3L13 5Q18 1 15 6C22 8 26 21 12 21C-2 21 2 7 10 6Z" stroke="#604e69" stroke-width="1.5" fill="#ffdf78"/><ellipse stroke="none" cx="8" cy="12.1" rx="0.76" ry="1.06" fill="#604e69"/><ellipse stroke="none" cx="16" cy="12.1" rx="0.76" ry="1.06" fill="#604e69"/><ellipse stroke="none" cx="6.3" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="17.7" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><path d="M10 15L12 14L14 15L12 16.7Z" stroke="#604e69" stroke-width="1.1" fill="#ffb665"/></g></svg>',
    '<svg width="36" height="36" viewBox="0 0 24 24" stroke-linejoin="round" stroke-linecap="round"><g transform="translate(-.48 1.4) scale(1.04 .93)"><path d="M4 10C-1 6 6 1 9 6Q12 5 15 6C18 1 25 6 20 10Q26 22 12 21Q-2 22 4 10Z" stroke="#604e69" stroke-width="1.5" fill="#fffaf2"/><ellipse stroke="none" cx="6.1" cy="7.2" rx="3" ry="2.8" fill="#604e69"/><ellipse stroke="none" cx="17.9" cy="7.2" rx="3" ry="2.8" fill="#604e69"/><ellipse stroke="none" cx="8" cy="13" rx="2.3" ry="2.8" fill="#604e69"/><ellipse stroke="none" cx="16" cy="13" rx="2.3" ry="2.8" fill="#604e69"/><ellipse stroke="none" cx="8.5" cy="12.6" rx="0.65" ry="0.8" fill="white"/><ellipse stroke="none" cx="15.5" cy="12.6" rx="0.65" ry="0.8" fill="white"/><ellipse stroke="none" cx="6.3" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="17.7" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="12" cy="15.3" rx="1.11" ry="0.72" fill="#604e69"/><g transform="translate(12 16.78)"><path d="M-1.6 0Q0 1.65 1.6 0" stroke="#604e69" stroke-width="1.1" fill="none"/></g></g></svg>',
    '<svg width="36" height="36" viewBox="0 0 24 24" stroke-linejoin="round" stroke-linecap="round"><g transform="translate(-.48 1.4) scale(1.04 .93)"><path d="M6 8C1 4 -2 16 5 15C3 23 21 23 19 15C26 16 23 4 18 8Q12 4 6 8Z" stroke="#604e69" stroke-width="1.5" fill="#b6cce6"/><path d="M6 8Q4 11 5 15M18 8Q20 11 19 15" stroke="#604e69" stroke-width="1.2" fill="none"/><ellipse stroke="none" cx="8" cy="13" rx="0.83" ry="1.18" fill="#604e69"/><ellipse stroke="none" cx="16" cy="13" rx="0.83" ry="1.18" fill="#604e69"/><ellipse stroke="none" cx="6.3" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="17.7" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="12" cy="14.4" rx="1.5" ry="1.9" fill="#604e69"/><g transform="translate(12 16.95)"><path d="M-1.6 0Q0 1.65 1.6 0" stroke="#604e69" stroke-width="1.1" fill="none"/></g></g></svg>',
    '<svg width="36" height="36" viewBox="0 0 24 24" stroke-linejoin="round" stroke-linecap="round"><g transform="translate(-.48 1.4) scale(1.04 .93)"><path d="M3 11C1 4 9 3 10 8H14C15 3 23 4 21 11C26 23 -2 23 3 11Z" stroke="#604e69" stroke-width="1.5" fill="#c0e395"/><ellipse stroke="none" cx="6.4" cy="9" rx="0.83" ry="1.18" fill="#604e69"/><ellipse stroke="none" cx="17.6" cy="9" rx="0.83" ry="1.18" fill="#604e69"/><path d="M8 14Q12 18 16 14" stroke="#604e69" stroke-width="1.25" fill="none"/><ellipse stroke="none" cx="6.3" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="17.7" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/></g></svg>',
    '<svg width="36" height="36" viewBox="0 0 24 24" stroke-linejoin="round" stroke-linecap="round"><g transform="translate(-.48 1.4) scale(1.04 .93)"><path d="M3 14C3 0 21 0 21 14C21 24 3 24 3 14Z" stroke="#604e69" stroke-width="1.5" fill="#ada8d9"/><path d="M4.2 15Q5 7 12 11Q19 7 19.8 15C20 22 4 22 4.2 15" stroke="#604e69" stroke-width="0" fill="#fffcf2"/><ellipse stroke="none" cx="8.5" cy="13" rx="0.83" ry="1.18" fill="#604e69"/><ellipse stroke="none" cx="15.5" cy="13" rx="0.83" ry="1.18" fill="#604e69"/><path d="M10 15L12 14L14 15L12 17Z" stroke="#604e69" stroke-width="1" fill="#ffca65"/><ellipse stroke="none" cx="6.3" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="17.7" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/></g></svg>',
    '<svg width="36" height="36" viewBox="0 0 24 24" stroke-linejoin="round" stroke-linecap="round"><g transform="translate(-.48 1.4) scale(1.04 .93)"><path d="M4 11Q0 10 4 5Q6 4 9 7Q12 6 15 7Q18 4 20 5Q24 10 20 11C26 24 -2 24 4 11Z" stroke="#604e69" stroke-width="1.5" fill="#ffbac6"/><ellipse stroke="none" cx="8" cy="11.6" rx="0.83" ry="1.18" fill="#604e69"/><ellipse stroke="none" cx="16" cy="11.6" rx="0.83" ry="1.18" fill="#604e69"/><path d="M8.6 15a3.4 2.1 0 1 0 6.8 0a3.4 2.1 0 1 0-6.8 0" stroke="#604e69" stroke-width="1.15" fill="#ff9bac"/><ellipse stroke="none" cx="10.8" cy="15" rx="0.5" ry="0.85" fill="#604e69"/><ellipse stroke="none" cx="13.2" cy="15" rx="0.5" ry="0.85" fill="#604e69"/><ellipse stroke="none" cx="6.3" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="17.7" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><path d="M10.8 18Q12 19 13.2 18" stroke="#604e69" stroke-width="1.1" fill="none"/></g></svg>',
    '<svg width="36" height="36" viewBox="0 0 24 24" stroke-linejoin="round" stroke-linecap="round"><g transform="translate(-.48 1.4) scale(1.04 .93)"><path d="M5 8Q5 4 9 5Q12 1 15 5Q19 4 19 8Q25 9 21 14Q23 18 18 19Q16 23 12 21Q8 23 6 19Q1 19 3 14Q-1 9 5 8Z" stroke="#604e69" stroke-width="1.5" fill="#fff4d7"/><ellipse stroke="none" cx="12" cy="14" rx="6.45" ry="5.5" fill="#f3c8ad"/><ellipse stroke="none" cx="9" cy="13" rx="0.83" ry="1.18" fill="#604e69"/><ellipse stroke="none" cx="15" cy="13" rx="0.83" ry="1.18" fill="#604e69"/><ellipse stroke="none" cx="6.3" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="17.7" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="12" cy="14.9" rx="1.11" ry="0.72" fill="#604e69"/><g transform="translate(12 16.38)"><path d="M-1.6 0Q0 1.65 1.6 0" stroke="#604e69" stroke-width="1.1" fill="none"/></g></g></svg>',
    '<svg width="36" height="36" viewBox="0 0 24 24" stroke-linejoin="round" stroke-linecap="round"><g transform="translate(-.48 1.4) scale(1.04 .93)"><path d="M5 12C-3 9 5 -1 10 8H14C19 -1 27 9 19 12C26 24 -2 24 5 12Z" stroke="#604e69" stroke-width="1.5" fill="#dbc6eb"/><ellipse stroke="none" cx="5.7" cy="8" rx="1.9" ry="1.9" fill="#f8aaba"/><ellipse stroke="none" cx="18.3" cy="8" rx="1.9" ry="1.9" fill="#f8aaba"/><ellipse stroke="none" cx="8" cy="14" rx="0.83" ry="1.18" fill="#604e69"/><ellipse stroke="none" cx="16" cy="14" rx="0.83" ry="1.18" fill="#604e69"/><ellipse stroke="none" cx="6.3" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="17.7" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="12" cy="15.6" rx="1.11" ry="0.72" fill="#604e69"/><g transform="translate(12 17.08)"><path d="M-1.6 0Q0 1.65 1.6 0" stroke="#604e69" stroke-width="1.1" fill="none"/></g></g></svg>',
    '<svg width="36" height="36" viewBox="0 0 24 24" stroke-linejoin="round" stroke-linecap="round"><g transform="translate(-.48 1.4) scale(1.04 .93)"><path d="M3 14C3 3 21 3 21 14Q22 21 12 21Q2 21 3 14Z" stroke="#604e69" stroke-width="1.5" fill="#c9e8ed"/><ellipse stroke="none" cx="8" cy="12" rx="0.83" ry="1.18" fill="#604e69"/><ellipse stroke="none" cx="16" cy="12" rx="0.83" ry="1.18" fill="#604e69"/><path d="M1 14l4 1M1 18l4-1M23 14l-4 1M23 18l-4-1" stroke="#604e69" stroke-width="1.15" fill="none"/><ellipse stroke="none" cx="6.3" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="17.7" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="12" cy="14.1" rx="1.11" ry="0.72" fill="#604e69"/><g transform="translate(12 15.58)"><path d="M-2.2 0Q-1 1.5 0 0Q1 1.5 2.2 0M0 0V-.85" stroke="#604e69" stroke-width="1.1" fill="none"/></g></g></svg>',
  ],
  bodies: [
    '<svg width="78" height="78" viewBox="-4 0 32 33" stroke-linejoin="round" stroke-linecap="round"><path d="M6 24a2.6 2.6 0 1 1 .01 0" stroke="#604e69" stroke-width="1.2" fill="#ffdfeb"/><path d="M7 18Q4 23 6 28Q4 32 10 31L11 30H13L14 31Q20 32 18 28Q20 23 17 18Z" stroke="#604e69" stroke-width="1.35" fill="#ffdfeb"/><ellipse stroke="none" cx="12" cy="25.5" rx="3.8" ry="3.5" fill="#fff6e9"/><path d="M7 20Q2 24 5 26Q7 27 9 24" stroke="#604e69" stroke-width="1.25" fill="#ffdfeb"/><path d="M17 20Q23 16 22 21Q21 24 17 24" stroke="#604e69" stroke-width="1.25" fill="#ffdfeb"/><path d="M6 24L0 21L-1 22L5 27V29H12V23H5Z M12 24q5 0 0 4" stroke="#604e69" stroke-width="1" fill="#9cd7ee"/><g transform="translate(-.48 1.4) scale(1.04 .93)"><path d="M4 12C0 0 9-1 10 9H14C15-1 24 0 20 12C27 25 -3 25 4 12Z" stroke="#604e69" stroke-width="1.35" fill="#ffdfeb"/><ellipse stroke="none" cx="8.4" cy="13.8" rx="0.76" ry="1.06" fill="#604e69"/><ellipse stroke="none" cx="15.6" cy="13.8" rx="0.76" ry="1.06" fill="#604e69"/><ellipse stroke="none" cx="6.3" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="17.7" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="12" cy="15.7" rx="0.88" ry="0.72" fill="#604e69"/><g transform="translate(12 17.18)"><path d="M-2.2 0Q-1 1.5 0 0Q1 1.5 2.2 0M0 0V-.85" stroke="#604e69" stroke-width="1.1" fill="none"/></g></g></svg>',
    '<svg width="78" height="78" viewBox="-4 0 32 33" stroke-linejoin="round" stroke-linecap="round"><path d="M16 27Q25 16 23 24Q22 29 16 29Z" stroke="#604e69" stroke-width="1.2" fill="#ffce9f"/><path d="M7 18Q4 23 6 28Q4 32 10 31L11 30H13L14 31Q20 32 18 28Q20 23 17 18Z" stroke="#604e69" stroke-width="1.35" fill="#ffce9f"/><ellipse stroke="none" cx="12" cy="25.5" rx="3.8" ry="3.5" fill="#fff6e9"/><path d="M7 20Q2 24 5 26Q7 27 9 24" stroke="#604e69" stroke-width="1.25" fill="#ffce9f"/><path d="M17 20Q22 24 19 26Q17 27 15 24" stroke="#604e69" stroke-width="1.25" fill="#ffce9f"/><path d="M13 23h6l-1 5h-4ZM19 24q4-1 0 2" stroke="#604e69" stroke-width="1" fill="#bbe0f9"/><g transform="translate(-.48 1.4) scale(1.04 .93)"><path d="M3 11Q1 0 8 7Q12 6 16 7Q23 0 21 11C26 25 -2 25 3 11Z" stroke="#604e69" stroke-width="1.35" fill="#ffce9f"/><ellipse stroke="none" cx="8" cy="12.1" rx="0.76" ry="1.06" fill="#604e69"/><ellipse stroke="none" cx="16" cy="12.1" rx="0.76" ry="1.06" fill="#604e69"/><ellipse stroke="none" cx="6.3" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="17.7" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="12" cy="14" rx="1.11" ry="0.72" fill="#604e69"/><g transform="translate(12 15.48)"><path d="M-2.2 0Q-1 1.5 0 0Q1 1.5 2.2 0M0 0V-.85" stroke="#604e69" stroke-width="1.1" fill="none"/></g></g></svg>',
    '<svg width="78" height="78" viewBox="-4 0 32 33" stroke-linejoin="round" stroke-linecap="round"><path d="M7 18Q4 23 6 28Q4 32 10 31L11 30H13L14 31Q20 32 18 28Q20 23 17 18Z" stroke="#604e69" stroke-width="1.35" fill="#ebc49f"/><ellipse stroke="none" cx="12" cy="25.5" rx="3.8" ry="3.5" fill="#fff6e9"/><path d="M7 20Q2 24 5 26Q7 27 9 24" stroke="#604e69" stroke-width="1.25" fill="#ebc49f"/><path d="M17 20Q22 24 19 26Q17 27 15 24" stroke="#604e69" stroke-width="1.25" fill="#ebc49f"/><path d="M12 24c-3-3-6 1 0 4q6-5 0-4" stroke="#604e69" stroke-width="1" fill="#ffafbf"/><g transform="translate(-.48 1.4) scale(1.04 .93)"><path d="M4 10C-2 6 6 0 9 6Q12 5 15 6C18 0 26 6 20 10C27 25 -3 25 4 10Z" stroke="#604e69" stroke-width="1.35" fill="#ebc49f"/><ellipse stroke="none" cx="8" cy="12.1" rx="0.76" ry="1.06" fill="#604e69"/><ellipse stroke="none" cx="16" cy="12.1" rx="0.76" ry="1.06" fill="#604e69"/><ellipse stroke="none" cx="6.3" cy="15" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="17.7" cy="15" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="12" cy="14" rx="1.11" ry="0.72" fill="#604e69"/><g transform="translate(12 15.48)"><path d="M-1.6 0Q0 1.65 1.6 0" stroke="#604e69" stroke-width="1.1" fill="none"/></g></g></svg>',
    '<svg width="78" height="78" viewBox="-4 0 32 33" stroke-linejoin="round" stroke-linecap="round"><path d="M16 27Q25 16 23 24Q22 29 16 29Z" stroke="#604e69" stroke-width="1.2" fill="#d5c6f5"/><path d="M7 18Q4 23 6 28Q4 32 10 31L11 30H13L14 31Q20 32 18 28Q20 23 17 18Z" stroke="#604e69" stroke-width="1.35" fill="#d5c6f5"/><ellipse stroke="none" cx="12" cy="25.5" rx="3.8" ry="3.5" fill="#fff6e9"/><path d="M7 20Q2 24 5 26Q7 27 9 24" stroke="#604e69" stroke-width="1.25" fill="#d5c6f5"/><path d="M17 20Q22 24 19 26Q17 27 15 24" stroke="#604e69" stroke-width="1.25" fill="#d5c6f5"/><g transform="translate(-.48 1.4) scale(1.04 .93)"><path d="M6 6Q12 2 18 6C22 5 26 19 20 17L18 16C17 22 7 22 6 16L4 17C-2 19 2 5 6 6Z M6 6L5 16 M18 6L19 16" stroke="#604e69" stroke-width="1.5" fill="#d5c6f5"/><ellipse stroke="none" cx="8.8" cy="11.7" rx="0.76" ry="1.06" fill="#604e69"/><ellipse stroke="none" cx="15.2" cy="11.7" rx="0.76" ry="1.06" fill="#604e69"/><ellipse stroke="none" cx="6.3" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="17.7" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="12" cy="13.6" rx="1.11" ry="0.72" fill="#604e69"/><g transform="translate(12 15.08)"><path d="M-1.6 0Q0 1.65 1.6 0" stroke="#604e69" stroke-width="1.1" fill="none"/></g></g></svg>',
    '<svg width="78" height="78" viewBox="-4 0 32 33" stroke-linejoin="round" stroke-linecap="round"><path d="M7 18Q4 23 6 28Q4 32 10 31L11 30H13L14 31Q20 32 18 28Q20 23 17 18Z" stroke="#604e69" stroke-width="1.35" fill="#ffe4a5"/><ellipse stroke="none" cx="12" cy="25.5" rx="3.8" ry="3.5" fill="#fff6e9"/><path d="M7 20Q2 24 5 26Q7 27 9 24" stroke="#604e69" stroke-width="1.25" fill="#ffe4a5"/><path d="M17 20Q22 24 19 26Q17 27 15 24" stroke="#604e69" stroke-width="1.25" fill="#ffe4a5"/><g transform="translate(-.48 1.4) scale(1.04 .93)"><path d="M5 9C1 3 8 2 9 6Q12 5 15 6C16 2 23 3 19 9Q26 18 17 20Q12 21 7 20Q-2 18 5 9Z" stroke="#604e69" stroke-width="1.5" fill="#ffe4a5"/><ellipse stroke="none" cx="8" cy="11.9" rx="0.76" ry="1.06" fill="#604e69"/><ellipse stroke="none" cx="16" cy="11.9" rx="0.76" ry="1.06" fill="#604e69"/><ellipse stroke="none" cx="6.3" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="17.7" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="12" cy="14" rx="1.11" ry="0.72" fill="#604e69"/><g transform="translate(12 15.48)"><path d="M-2.2 0Q-1 1.5 0 0Q1 1.5 2.2 0M0 0V-.85" stroke="#604e69" stroke-width="1.1" fill="none"/></g></g></svg>',
    '<svg width="78" height="78" viewBox="-4 0 32 33" stroke-linejoin="round" stroke-linecap="round"><path d="M16 27Q25 16 23 24Q22 29 16 29Z" stroke="#604e69" stroke-width="1.2" fill="#ffb39a"/><path d="M7 18Q4 23 6 28Q4 32 10 31L11 30H13L14 31Q20 32 18 28Q20 23 17 18Z" stroke="#604e69" stroke-width="1.35" fill="#ffb39a"/><ellipse stroke="none" cx="12" cy="25.5" rx="3.8" ry="3.5" fill="#fff6e9"/><path d="M7 20Q2 24 5 26Q7 27 9 24" stroke="#604e69" stroke-width="1.25" fill="#ffb39a"/><path d="M17 20Q23 16 22 21Q21 24 17 24" stroke="#604e69" stroke-width="1.25" fill="#ffb39a"/><g transform="translate(-.48 1.4) scale(1.04 .93)"><path d="M4 11L3 3Q7 4 9 7Q12 6 15 7Q17 4 21 3L20 11L22 14Q19 18 12 21Q5 18 2 14Z" stroke="#604e69" stroke-width="1.5" fill="#ffb39a"/><ellipse stroke="none" cx="8" cy="11.9" rx="0.76" ry="1.06" fill="#604e69"/><ellipse stroke="none" cx="16" cy="11.9" rx="0.76" ry="1.06" fill="#604e69"/><ellipse stroke="none" cx="6.3" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="17.7" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><path d="M3 14Q6 14 8 16 M21 14Q18 14 16 16" stroke="#604e69" stroke-width="1.1" fill="none"/><ellipse stroke="none" cx="12" cy="13.9" rx="1.11" ry="0.72" fill="#604e69"/><g transform="translate(12 15.38)"><path d="M-1.6 0Q0 1.65 1.6 0" stroke="#604e69" stroke-width="1.1" fill="none"/></g></g></svg>',
    '<svg width="78" height="78" viewBox="-4 0 32 33" stroke-linejoin="round" stroke-linecap="round"><path d="M7 18Q4 23 6 28Q4 32 10 31L11 30H13L14 31Q20 32 18 28Q20 23 17 18Z" stroke="#604e69" stroke-width="1.35" fill="#b8dce8"/><ellipse stroke="none" cx="12" cy="25.5" rx="3.8" ry="3.5" fill="#fff6e9"/><path d="M7 20Q2 24 5 26Q7 27 9 24" stroke="#604e69" stroke-width="1.25" fill="#b8dce8"/><path d="M17 20Q22 24 19 26Q17 27 15 24" stroke="#604e69" stroke-width="1.25" fill="#b8dce8"/><g transform="translate(-.48 1.4) scale(1.04 .93)"><path d="M4 11C0 8 4 5 6 8Q12 3 18 8C20 5 24 8 20 11C26 24 -2 24 4 11Z" stroke="#604e69" stroke-width="1.5" fill="#b8dce8"/><ellipse stroke="none" cx="8" cy="11.6" rx="0.76" ry="1.06" fill="#604e69"/><ellipse stroke="none" cx="16" cy="11.6" rx="0.76" ry="1.06" fill="#604e69"/><ellipse stroke="none" cx="6.3" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="17.7" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><path d="M2 14h2.5M19.5 14H22M2 17l2.5-1M22 17l-2.5-1" stroke="#604e69" stroke-width="1.1" fill="none"/><ellipse stroke="none" cx="12" cy="13.6" rx="1.11" ry="0.72" fill="#604e69"/><g transform="translate(12 15.08)"><path d="M-2.2 0Q-1 1.5 0 0Q1 1.5 2.2 0M0 0V-.85" stroke="#604e69" stroke-width="1.1" fill="none"/></g></g></svg>',
    '<svg width="78" height="78" viewBox="-4 0 32 33" stroke-linejoin="round" stroke-linecap="round"><path d="M7 18Q4 23 6 28Q4 32 10 31L11 30H13L14 31Q20 32 18 28Q20 23 17 18Z" stroke="#604e69" stroke-width="1.35" fill="#ffdf78"/><ellipse stroke="none" cx="12" cy="25.5" rx="3.8" ry="3.5" fill="#fff6e9"/><path d="M7 20Q2 24 5 26Q7 27 9 24" stroke="#604e69" stroke-width="1.25" fill="#ffdf78"/><path d="M17 20Q22 24 19 26Q17 27 15 24" stroke="#604e69" stroke-width="1.25" fill="#ffdf78"/><g transform="translate(-.48 1.4) scale(1.04 .93)"><path d="M10 6Q6 1 11 3L13 5Q18 1 15 6C22 8 26 21 12 21C-2 21 2 7 10 6Z" stroke="#604e69" stroke-width="1.5" fill="#ffdf78"/><ellipse stroke="none" cx="8" cy="12.1" rx="0.76" ry="1.06" fill="#604e69"/><ellipse stroke="none" cx="16" cy="12.1" rx="0.76" ry="1.06" fill="#604e69"/><ellipse stroke="none" cx="6.3" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="17.7" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><path d="M10 15L12 14L14 15L12 16.7Z" stroke="#604e69" stroke-width="1.1" fill="#ffb665"/></g></svg>',
    '<svg width="78" height="78" viewBox="-4 0 32 33" stroke-linejoin="round" stroke-linecap="round"><path d="M7 18Q4 23 6 28Q4 32 10 31L11 30H13L14 31Q20 32 18 28Q20 23 17 18Z" stroke="#604e69" stroke-width="1.35" fill="#fffaf2"/><ellipse stroke="none" cx="12" cy="25.5" rx="3.8" ry="3.5" fill="#fff6e9"/><path d="M7 20Q2 24 5 26Q7 27 9 24" stroke="#604e69" stroke-width="1.25" fill="#fffaf2"/><path d="M17 20Q22 24 19 26Q17 27 15 24" stroke="#604e69" stroke-width="1.25" fill="#fffaf2"/><g transform="translate(-.48 1.4) scale(1.04 .93)"><path d="M4 10C-1 6 6 1 9 6Q12 5 15 6C18 1 25 6 20 10Q26 22 12 21Q-2 22 4 10Z" stroke="#604e69" stroke-width="1.5" fill="#fffaf2"/><ellipse stroke="none" cx="6.1" cy="7.2" rx="3" ry="2.8" fill="#604e69"/><ellipse stroke="none" cx="17.9" cy="7.2" rx="3" ry="2.8" fill="#604e69"/><ellipse stroke="none" cx="8" cy="13" rx="2.3" ry="2.8" fill="#604e69"/><ellipse stroke="none" cx="16" cy="13" rx="2.3" ry="2.8" fill="#604e69"/><ellipse stroke="none" cx="8.5" cy="12.6" rx="0.65" ry="0.8" fill="white"/><ellipse stroke="none" cx="15.5" cy="12.6" rx="0.65" ry="0.8" fill="white"/><ellipse stroke="none" cx="6.3" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="17.7" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="12" cy="15.3" rx="1.11" ry="0.72" fill="#604e69"/><g transform="translate(12 16.78)"><path d="M-1.6 0Q0 1.65 1.6 0" stroke="#604e69" stroke-width="1.1" fill="none"/></g></g></svg>',
    '<svg width="78" height="78" viewBox="-4 0 32 33" stroke-linejoin="round" stroke-linecap="round"><path d="M7 18Q4 23 6 28Q4 32 10 31L11 30H13L14 31Q20 32 18 28Q20 23 17 18Z" stroke="#604e69" stroke-width="1.35" fill="#b6cce6"/><ellipse stroke="none" cx="12" cy="25.5" rx="3.8" ry="3.5" fill="#fff6e9"/><path d="M7 20Q2 24 5 26Q7 27 9 24" stroke="#604e69" stroke-width="1.25" fill="#b6cce6"/><path d="M17 20Q22 24 19 26Q17 27 15 24" stroke="#604e69" stroke-width="1.25" fill="#b6cce6"/><g transform="translate(-.48 1.4) scale(1.04 .93)"><path d="M6 8C1 4 -2 16 5 15C3 23 21 23 19 15C26 16 23 4 18 8Q12 4 6 8Z" stroke="#604e69" stroke-width="1.5" fill="#b6cce6"/><path d="M6 8Q4 11 5 15M18 8Q20 11 19 15" stroke="#604e69" stroke-width="1.2" fill="none"/><ellipse stroke="none" cx="8" cy="13" rx="0.83" ry="1.18" fill="#604e69"/><ellipse stroke="none" cx="16" cy="13" rx="0.83" ry="1.18" fill="#604e69"/><ellipse stroke="none" cx="6.3" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="17.7" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="12" cy="14.4" rx="1.5" ry="1.9" fill="#604e69"/><g transform="translate(12 16.95)"><path d="M-1.6 0Q0 1.65 1.6 0" stroke="#604e69" stroke-width="1.1" fill="none"/></g></g></svg>',
    '<svg width="78" height="78" viewBox="-4 0 32 33" stroke-linejoin="round" stroke-linecap="round"><path d="M7 18Q4 23 6 28Q4 32 10 31L11 30H13L14 31Q20 32 18 28Q20 23 17 18Z" stroke="#604e69" stroke-width="1.35" fill="#c0e395"/><ellipse stroke="none" cx="12" cy="25.5" rx="3.8" ry="3.5" fill="#fff6e9"/><path d="M7 20Q2 24 5 26Q7 27 9 24" stroke="#604e69" stroke-width="1.25" fill="#c0e395"/><path d="M17 20Q22 24 19 26Q17 27 15 24" stroke="#604e69" stroke-width="1.25" fill="#c0e395"/><g transform="translate(-.48 1.4) scale(1.04 .93)"><path d="M3 11C1 4 9 3 10 8H14C15 3 23 4 21 11C26 23 -2 23 3 11Z" stroke="#604e69" stroke-width="1.5" fill="#c0e395"/><ellipse stroke="none" cx="6.4" cy="9" rx="0.83" ry="1.18" fill="#604e69"/><ellipse stroke="none" cx="17.6" cy="9" rx="0.83" ry="1.18" fill="#604e69"/><path d="M8 14Q12 18 16 14" stroke="#604e69" stroke-width="1.25" fill="none"/><ellipse stroke="none" cx="6.3" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="17.7" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/></g></svg>',
    '<svg width="78" height="78" viewBox="-4 0 32 33" stroke-linejoin="round" stroke-linecap="round"><path d="M7 18Q4 23 6 28Q4 32 10 31L11 30H13L14 31Q20 32 18 28Q20 23 17 18Z" stroke="#604e69" stroke-width="1.35" fill="#ada8d9"/><ellipse stroke="none" cx="12" cy="25.5" rx="3.8" ry="3.5" fill="#fff6e9"/><path d="M7 20Q2 24 5 26Q7 27 9 24" stroke="#604e69" stroke-width="1.25" fill="#ada8d9"/><path d="M17 20Q22 24 19 26Q17 27 15 24" stroke="#604e69" stroke-width="1.25" fill="#ada8d9"/><g transform="translate(-.48 1.4) scale(1.04 .93)"><path d="M3 14C3 0 21 0 21 14C21 24 3 24 3 14Z" stroke="#604e69" stroke-width="1.5" fill="#ada8d9"/><path d="M4.2 15Q5 7 12 11Q19 7 19.8 15C20 22 4 22 4.2 15" stroke="#604e69" stroke-width="0" fill="#fffcf2"/><ellipse stroke="none" cx="8.5" cy="13" rx="0.83" ry="1.18" fill="#604e69"/><ellipse stroke="none" cx="15.5" cy="13" rx="0.83" ry="1.18" fill="#604e69"/><path d="M10 15L12 14L14 15L12 17Z" stroke="#604e69" stroke-width="1" fill="#ffca65"/><ellipse stroke="none" cx="6.3" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="17.7" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/></g></svg>',
    '<svg width="78" height="78" viewBox="-4 0 32 33" stroke-linejoin="round" stroke-linecap="round"><path d="M7 18Q4 23 6 28Q4 32 10 31L11 30H13L14 31Q20 32 18 28Q20 23 17 18Z" stroke="#604e69" stroke-width="1.35" fill="#ffbac6"/><ellipse stroke="none" cx="12" cy="25.5" rx="3.8" ry="3.5" fill="#fff6e9"/><path d="M7 20Q2 24 5 26Q7 27 9 24" stroke="#604e69" stroke-width="1.25" fill="#ffbac6"/><path d="M17 20Q23 16 22 21Q21 24 17 24" stroke="#604e69" stroke-width="1.25" fill="#ffbac6"/><g transform="translate(-.48 1.4) scale(1.04 .93)"><path d="M4 11Q0 10 4 5Q6 4 9 7Q12 6 15 7Q18 4 20 5Q24 10 20 11C26 24 -2 24 4 11Z" stroke="#604e69" stroke-width="1.5" fill="#ffbac6"/><ellipse stroke="none" cx="8" cy="11.6" rx="0.83" ry="1.18" fill="#604e69"/><ellipse stroke="none" cx="16" cy="11.6" rx="0.83" ry="1.18" fill="#604e69"/><path d="M8.6 15a3.4 2.1 0 1 0 6.8 0a3.4 2.1 0 1 0-6.8 0" stroke="#604e69" stroke-width="1.15" fill="#ff9bac"/><ellipse stroke="none" cx="10.8" cy="15" rx="0.5" ry="0.85" fill="#604e69"/><ellipse stroke="none" cx="13.2" cy="15" rx="0.5" ry="0.85" fill="#604e69"/><ellipse stroke="none" cx="6.3" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="17.7" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><path d="M10.8 18Q12 19 13.2 18" stroke="#604e69" stroke-width="1.1" fill="none"/></g></svg>',
    '<svg width="78" height="78" viewBox="-4 0 32 33" stroke-linejoin="round" stroke-linecap="round"><path d="M7 18Q4 23 6 28Q4 32 10 31L11 30H13L14 31Q20 32 18 28Q20 23 17 18Z" stroke="#604e69" stroke-width="1.35" fill="#fff4d7"/><ellipse stroke="none" cx="12" cy="25.5" rx="3.8" ry="3.5" fill="#fff6e9"/><path d="M7 20Q2 24 5 26Q7 27 9 24" stroke="#604e69" stroke-width="1.25" fill="#fff4d7"/><path d="M17 20Q22 24 19 26Q17 27 15 24" stroke="#604e69" stroke-width="1.25" fill="#fff4d7"/><g transform="translate(-.48 1.4) scale(1.04 .93)"><path d="M5 8Q5 4 9 5Q12 1 15 5Q19 4 19 8Q25 9 21 14Q23 18 18 19Q16 23 12 21Q8 23 6 19Q1 19 3 14Q-1 9 5 8Z" stroke="#604e69" stroke-width="1.5" fill="#fff4d7"/><ellipse stroke="none" cx="12" cy="14" rx="6.45" ry="5.5" fill="#f3c8ad"/><ellipse stroke="none" cx="9" cy="13" rx="0.83" ry="1.18" fill="#604e69"/><ellipse stroke="none" cx="15" cy="13" rx="0.83" ry="1.18" fill="#604e69"/><ellipse stroke="none" cx="6.3" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="17.7" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="12" cy="14.9" rx="1.11" ry="0.72" fill="#604e69"/><g transform="translate(12 16.38)"><path d="M-1.6 0Q0 1.65 1.6 0" stroke="#604e69" stroke-width="1.1" fill="none"/></g></g></svg>',
    '<svg width="78" height="78" viewBox="-4 0 32 33" stroke-linejoin="round" stroke-linecap="round"><path d="M16 27Q25 16 23 24Q22 29 16 29Z" stroke="#604e69" stroke-width="1.2" fill="#dbc6eb"/><path d="M7 18Q4 23 6 28Q4 32 10 31L11 30H13L14 31Q20 32 18 28Q20 23 17 18Z" stroke="#604e69" stroke-width="1.35" fill="#dbc6eb"/><ellipse stroke="none" cx="12" cy="25.5" rx="3.8" ry="3.5" fill="#fff6e9"/><path d="M7 20Q2 24 5 26Q7 27 9 24" stroke="#604e69" stroke-width="1.25" fill="#dbc6eb"/><path d="M17 20Q23 16 22 21Q21 24 17 24" stroke="#604e69" stroke-width="1.25" fill="#dbc6eb"/><g transform="translate(-.48 1.4) scale(1.04 .93)"><path d="M5 12C-3 9 5 -1 10 8H14C19 -1 27 9 19 12C26 24 -2 24 5 12Z" stroke="#604e69" stroke-width="1.5" fill="#dbc6eb"/><ellipse stroke="none" cx="5.7" cy="8" rx="1.9" ry="1.9" fill="#f8aaba"/><ellipse stroke="none" cx="18.3" cy="8" rx="1.9" ry="1.9" fill="#f8aaba"/><ellipse stroke="none" cx="8" cy="14" rx="0.83" ry="1.18" fill="#604e69"/><ellipse stroke="none" cx="16" cy="14" rx="0.83" ry="1.18" fill="#604e69"/><ellipse stroke="none" cx="6.3" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="17.7" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="12" cy="15.6" rx="1.11" ry="0.72" fill="#604e69"/><g transform="translate(12 17.08)"><path d="M-1.6 0Q0 1.65 1.6 0" stroke="#604e69" stroke-width="1.1" fill="none"/></g></g></svg>',
    '<svg width="78" height="78" viewBox="-4 0 32 33" stroke-linejoin="round" stroke-linecap="round"><path d="M7 18Q4 23 6 28Q4 32 10 31L11 30H13L14 31Q20 32 18 28Q20 23 17 18Z" stroke="#604e69" stroke-width="1.35" fill="#c9e8ed"/><ellipse stroke="none" cx="12" cy="25.5" rx="3.8" ry="3.5" fill="#fff6e9"/><path d="M7 20Q2 24 5 26Q7 27 9 24" stroke="#604e69" stroke-width="1.25" fill="#c9e8ed"/><path d="M17 20Q22 24 19 26Q17 27 15 24" stroke="#604e69" stroke-width="1.25" fill="#c9e8ed"/><g transform="translate(-.48 1.4) scale(1.04 .93)"><path d="M3 14C3 3 21 3 21 14Q22 21 12 21Q2 21 3 14Z" stroke="#604e69" stroke-width="1.5" fill="#c9e8ed"/><ellipse stroke="none" cx="8" cy="12" rx="0.83" ry="1.18" fill="#604e69"/><ellipse stroke="none" cx="16" cy="12" rx="0.83" ry="1.18" fill="#604e69"/><path d="M1 14l4 1M1 18l4-1M23 14l-4 1M23 18l-4-1" stroke="#604e69" stroke-width="1.15" fill="none"/><ellipse stroke="none" cx="6.3" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="17.7" cy="15.6" rx="1.5" ry="0.82" fill="#fa8d9c"/><ellipse stroke="none" cx="12" cy="14.1" rx="1.11" ry="0.72" fill="#604e69"/><g transform="translate(12 15.58)"><path d="M-2.2 0Q-1 1.5 0 0Q1 1.5 2.2 0M0 0V-.85" stroke="#604e69" stroke-width="1.1" fill="none"/></g></g></svg>',
  ],
};
const names =
  "토끼 고양이 곰 강아지 햄스터 여우 수달 병아리 판다 코알라 개구리 펭귄 돼지 양 쥐 물범".split(
    " ",
  );
const ink = "#614e66";
function svg(body, w = 460, h = 270) {
  return (
    '<svg class="hero" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
    w +
    " " +
    h +
    '" fill="none" stroke="' +
    ink +
    '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    body +
    "</svg>"
  );
}
function rect(x, y, w, h, c, r = 6) {
  return (
    '<rect x="' +
    x +
    '" y="' +
    y +
    '" width="' +
    w +
    '" height="' +
    h +
    '" rx="' +
    r +
    '" fill="' +
    c +
    '"/>'
  );
}
function el(x, y, w, h, c) {
  return (
    '<ellipse cx="' +
    x +
    '" cy="' +
    y +
    '" rx="' +
    w +
    '" ry="' +
    h +
    '" fill="' +
    c +
    '"/>'
  );
}
function path(d, c = "none") {
  return '<path d="' + d + '" fill="' + c + '"/>';
}
function at(x, y, body, k = 1) {
  return (
    '<g transform="translate(' +
    x +
    " " +
    y +
    ") scale(" +
    k +
    ')">' +
    body +
    "</g>"
  );
}
function flat(body) {
  return '<g stroke="none">' + body + "</g>";
}
function repeat(n, fn) {
  return Array.from({ length: n }, (_, i) => fn(i)).join("");
}

// Optical weights in a 460 × 270 room, before responsive scaling.
// Scale the pen independently of each drawing, including in 70 × 61 thumbnails.
const roomPen = Object.freeze({
  ink: "#67546a",
  animal: 1.8,
  furniture: 1.6,
  object: 1.3,
  detail: 1,
  tile: 1.45,
  selection: 2,
  petScale: 1.31,
});
function withPen(body, weight, scale = 1) {
  return (
    '<g stroke="' +
    roomPen.ink +
    '" stroke-width="' +
    (weight / scale).toFixed(3) +
    '">' +
    body +
    "</g>"
  );
}
// Flag secondary linework until the overall scale (room or thumbnail) is known.
const fine = (body, k = 1) => '<g data-fine="' + k + '">' + body + "</g>";
function drawObject(body, weight, scale) {
  return withPen(
    body.replace(
      /<g data-fine="([.\d]+)">/g,
      (_, k) =>
        '<g stroke-width="' +
        (roomPen.detail / (Number(k) * scale)).toFixed(3) +
        '">',
    ),
    weight,
    scale,
  );
}
function blossom(color = "#e6c5f5") {
  return (
    path(
      "M0-6C2-12 10-9 8-3C14 0 9 8 5 6C3 12-5 11-5 6C-11 8-14 0-8-3C-10-9-2-12 0-6Z",
      color,
    ) + flat(el(0, 0, 3.25, 3.25, "#ffe199") + el(-0.8, -0.8, 1, 1, "#fff6d9"))
  );
}
// The bloom and its centre are opaque, even when placed over hair or stems.
art.items[0] =
  '<svg width="22" height="22" viewBox="0 0 22 22" stroke-linejoin="round">' +
  withPen(at(11, 11, blossom()), roomPen.object) +
  "</svg>";
const lamp =
  rect(-1.8, -47, 3.6, 43, "#c88969", 1.8) +
  rect(-13, -5, 26, 5, "#b59182", 2.5) +
  fine(path("M11-45V-32") + el(11, -31, 2, 2, "#ffd482")) +
  el(0, -45, 7, 7, "#ffe8a0") +
  path("M-12-65H12L20-45H-20Z", "#ffc786") +
  flat(
    path("M-8-62H-4L-7-48H-13Z", "#fff3c685") +
      rect(-16, -49, 32, 2, "#ea925a", 1),
  );
const pot =
  path("M-12-18H12L9 0H-9Z", "#efa684") +
  rect(-14, -21, 28, 6, "#ffd2ae") +
  path("M0-21Q-22-19-21-40Q-1-40 0-21Q-1-48 21-47Q22-24 0-21Z", "#91c59f");
const pine =
  rect(-6, -21, 12, 21, "#c7987b") +
  path("M0-86L-22-55H-12L-30-31H-19L-35-12H35L19-31H30L12-55H22Z", "#86b9a2") +
  at(-12, -94, art.items[2]) +
  el(-11, -39, 4, 4, "#ffacaa") +
  el(6, -62, 3.4, 3.4, "#ffedab") +
  el(15, -25, 5, 5, "#d4b1ea");

const vase =
  fine(path("M0-14Q4-27 4-39M-3-13Q-2-21-10-32")) +
  path("M0-18Q6-29 14-28Q12-21 0-18Z", "#8ec2a4") +
  repeat(2, (i) =>
    at(
      i ? 4 : -10,
      i ? -37 : -31,
      path(
        "M-6-8L-3-5L0-9L3-5L6-8Q8 1 0 2Q-8 1-6-8Z",
        i ? "#f7a6b2" : "#cba9ea",
      ),
    ),
  ) +
  path("M-6-19Q-21-1-6 0H6Q21-1 6-19Z", "#c4dcf3") +
  rect(-7, -21, 14, 4, "#e2f0fc", 2) +
  flat(el(-7, -9, 1.5, 3, "#ffffffa8"));
const flowerpot =
  fine(path("M0-17Q0-41 0-46M0-17L-15-37M1-19L15-36")) +
  path("M0-18Q-16-14-23-27Q-9-31 0-18Q10-33 23-28Q18-15 0-18Z", "#8fc3a3") +
  path("M-14-18H14L11-3Q10 0 7 0H-7Q-10 0-11-3Z", "#eaa18a") +
  rect(-16, -20, 32, 6, "#ffd0af", 3) +
  flat(path("M-10-13L-8-3H-5L-7-13Z", "#fff5dc50")) +
  at(-15, -37, blossom("#f3c3de")) +
  at(15, -37, blossom("#f3c3de")) +
  at(0, -46, blossom()) +
  at(0, -30, blossom("#d6b6f2"));

// The cushion stays inside the gap between the two armrests in either slot.
const pillow =
  flat(el(0, -1, 18, 2.1, "#77557522")) +
  path(
    "M-15-27Q-8-25 1-27C18-31 17-26 16-20Q15-14 17-6Q19 1 11 0Q2-1-9 .1Q-18 2-16-6Q-15-14-17-21Q-19-28-15-27Z",
    "#fbbbc9",
  ) +
  flat(path("M-13-6Q0-3 14-7L15-2Q2-3-14-2Z", "#d5829850")) +
  fine(
    path(
      "M0-6.5C-2-9-10-13-8-18Q-5-24 0-18Q5-24 8-18C10-13 2-9 0-6.5Z",
      "#fff4ed",
    ),
  );
const books = repeat(3, (i) =>
  at(
    [0, 2, -1][i],
    -i * 8,
    rect(-16, -8, 32, 8, ["#f7c07f", "#c8b0e9", "#94cbb8"][i], 2.5) +
      flat(
        rect(-12, -6, 2, 4, "#fff9df", 0.5) +
          rect(-8, -6, 1.3, 4, "#fff9df", 0.5) +
          rect(3, -5, 8, 2, "#fff9debb", 1),
      ),
  ),
);
const rug = (c, thread = "#fffefa") =>
  el(0, -13, 59, 15, c) +
  flat(
    el(0, -13, 55, 13, thread) +
      el(0, -13, 52, 11, c) +
      repeat(16, (i) =>
        el(
          42 * Math.cos((i * Math.PI) / 8),
          -13 + 8 * Math.sin((i * Math.PI) / 8),
          1.35,
          0.8,
          thread,
        ),
      ),
  );

const couch = (c) =>
  repeat(2, (i) => rect(i ? 51 : -60, -11, 9, 11, "#c38e6b", 2)) +
  path("M-63-16V-36Q-63-53-44-53H44Q63-53 63-36V-16Z", c) +
  flat(
    path(
      "M-58-34Q-58-49-42-49H42Q57-49 58-34Q54-46 42-46H-42Q-54-46-58-34Z",
      "#ffffff59",
    ),
  ) +
  rect(-62, -21, 124, 16, c, 6) +
  flat(rect(-56, -13, 112, 7, "#73446524", 2)) +
  path("M-53-21Q-51-24-43-24H43Q51-24 53-21V-14H-53Z", c) +
  flat(path("M-48-20Q-46-22-39-22H39Q46-22 48-20V-18H-48Z", "#ffffff45")) +
  repeat(2, (i) =>
    at(
      i ? 60 : -60,
      0,
      rect(-9, -34, 18, 29, c, 8) + flat(rect(-5, -30, 10, 5, "#ffffff42", 3)),
    ),
  );
// Rounded toes with a visible foot opening and a contrasting sole.
function bunnySlipper(side) {
  const shell = "#fff6ed",
    lining = "#ebabb9";
  return (
    '<g transform="translate(' +
    side * 12 +
    " -15) rotate(" +
    side * 7 +
    ')">' +
    path("M-9 5V-6A9 9 0 0 1 9-6V5A9 9 0 0 1-9 5Z", shell) +
    flat(path("M-8.3 5H8.3Q8.3 13.3 0 13.3Q-8.3 13.3-8.3 5Z", "#eaa7b8")) +
    flat(el(0, -6.5, 6, 6.4, lining) + el(0, -5, 5.2, 5.5, "#f5c3cb")) +
    path(
      "M-9 4Q-9 .5-5-.8C-7-10-2-10-1.6-2Q0-2.4 1.6-2C2-10 7-10 5-.8Q9 .5 9 4C9 13-9 13-9 4Z",
      shell,
    ) +
    flat(
      el(-3.6, 3, 0.86, 1.04, roomPen.ink) +
        el(3.6, 3, 0.86, 1.04, roomPen.ink) +
        path("M-1.35 4.6Q0 4.1 1.35 4.6Q0 7-1.35 4.6Z", roomPen.ink) +
        el(-5.3, 5.2, 1.5, 0.9, "#fa95a8") +
        el(5.3, 5.2, 1.5, 0.9, "#fa95a8"),
    ) +
    "</g>"
  );
}
const slippers = bunnySlipper(-1) + bunnySlipper(1);
// One continuous canopy and a closed front hem. Nothing protrudes past the crown.
const starTent =
  path(
    "M-48-6Q-27-48-8-83Q0-97 8-83Q27-48 48-6Q50-1 45-1H-45Q-50-1-48-6Z",
    "#fff2d9",
  ) +
  flat(
    path(
      "M-42-7L-14-65Q-14-38-26-22L-34-7ZM42-7L14-65Q14-38 26-22L34-7Z",
      "#f9d8b1",
    ),
  ) +
  path("M-30-5Q-7-26 0-53Q7-26 30-5Z", "#a492c7") +
  flat(path("M-27-6Q-12-20 0-21Q12-20 27-6Z", "#cdbce4")) +
  fine(path("M-10-57Q-9-35-24-22L-34-6M10-57Q9-35 24-22L34-6")) +
  repeat(2, (i) => rect(i ? 20 : -29, -24, 9, 5, "#e7a8b4", 2)) +
  rect(-43, -8, 86, 7, "#eeb5be", 3.5) +
  flat(rect(-39, -6, 78, 2, "#ffdee2", 1)) +
  path("M0-78L3-71L10-70L5-65L6-58L0-61L-6-58L-5-65L-10-70L-3-71Z", "#ffda73") +
  flat(el(-2, -68, 1.4, 1.4, "#fff9cb"));
const catalog = [
  ["새싹 화분", 0, "장식", pot],
  ["라일락 소파", 0, "소파", couch("#cab7e4")],
  ["크림 러그", 0, "러그", rug("#fff4df", "#edcf9c")],
  ["책 더미", 10, "장식", books],
  ["노을 조명", 25, "장식", lamp],
  ["복숭아 소파", 45, "소파", couch("#ffbcae")],
  ["민트 러그", 20, "러그", rug("#b4ded1")],
  ["하트 쿠션", 15, "쿠션", pillow],
  ["숲빛 소파", 55, "소파", couch("#96cbb2")],
  ["딸기 러그", 25, "러그", rug("#f9c7ce")],
  ["별 머리핀", 15, "머리핀", at(-11, -24, art.items[2])],
  ["꽃 머리핀", 10, "머리핀", at(0, -13, blossom())],
  [
    "리본",
    20,
    "머리핀",
    path("M0-13Q-20-31-17-12Q-20 6 0-9Q20 6 17-12Q20-31 0-13Z", "#ef92a5") +
      el(0, -11, 4, 4, "#ffd1cc"),
  ],
  ["튤립 화병", 0, "장식", vase],
  ["겨울 트리", 0, "장식", pine],
];

const snow = flat(
  repeat(48, (i) => el((i * 77) % 459, (i * i * 13) % 157, 1.8, 1.8, "white")),
);
let roomSerial = 0;
function roomWindow() {
  const glass = "glass" + ++roomSerial;
  const { time: t, season: s } = theme,
    p = landscapes[s];
  const view =
    skyWash(t, 39, 30, 122, 98) +
    (t === 4 || t === 0
      ? repeat(10, (i) =>
          el(49 + i * 10, 40 + ((i * 19) % 36), 1, 1, "#fff8de"),
        )
      : path("M48 60Q48 55 56 55C56 45 72 42 75 54Q87 52 88 60Z", "#fffdf5")) +
    skyDisk(t, 132, t === 3 ? 85 : 55, 12) +
    path("M34 96Q90 70 173 111V140H34Z", p.hill) +
    path("M36 116Q115 83 165 96V140H36Z", p.field) +
    (s === 3
      ? repeat(25, (i) =>
          el(43 + ((i * 37) % 113), 34 + ((i * i * 7) % 83), 1.1, 1.1, "#fff"),
        )
      : repeat(8, (i) =>
          at(
            52 + i * 14,
            112 + ((i * 7) % 10),
            s === 0 ? blossom("#fff") : path("M-7 2Q-6-8 6-6Q7 4-7 2", p.low),
            0.4,
          ),
        )) +
    rect(39, 30, 122, 98, tintFor(t), 0);
  return (
    '<g stroke="' +
    roomPen.ink +
    '" stroke-width="' +
    roomPen.furniture +
    '">' +
    flat(rect(33, 27, 135, 111, "#73556920", 12)) +
    rect(33, 24, 134, 110, "#fff9eb", 12) +
    '<defs><clipPath id="' +
    glass +
    '">' +
    rect(40, 31, 120, 96, "white", 7) +
    "</clipPath></defs>" +
    '<g clip-path="url(#' +
    glass +
    ')">' +
    flat(view) +
    "</g>" +
    rect(40, 31, 120, 96, "none", 7) +
    '<g stroke-width="5">' +
    path("M100 32V126M41 78H159") +
    "</g>" +
    '<g stroke="#fff9eb" stroke-width="3">' +
    path("M100 31V127M40 78H160") +
    "</g>" +
    rect(25, 130, 150, 8, "#f5d1aa", 3) +
    flat(rect(28, 131, 144, 2, "#fff3db", 1)) +
    withPen(path("M15 0Q106 44 192 0"), roomPen.detail) +
    repeat(7, (i) =>
      el(
        31 + i * 24,
        9 + Math.sin((i * Math.PI) / 6) * 15,
        3.6,
        4.35,
        i % 2 ? "#ffdea2" : "#fff5c3",
      ),
    ) +
    "</g>"
  );
}
function backdrop(c) {
  const w = finishes.wall[c.wall];
  return (
    flat(
      rect(0, 0, 460, 270, w, 0) +
        wallpaper(c) +
        rect(0, 170, 460, 100, c.floor || "#efcfaf", 0),
    ) +
    '<g stroke="#694236" stroke-opacity=".16" stroke-width="1">' +
    repeat(10, (i) => path("M" + i * 52 + " 178l" + (i * 12 - 52) + " 93")) +
    path("M0 209H460M0 246H460") +
    "</g>" +
    '<g stroke="#927381" stroke-width="1.3">' +
    rect(-4, 166, 468, 12, "#fff9ee", 1) +
    "</g>" +
    flat(rect(0, 179, 460, 3, "#81545412", 0)) +
    roomWindow()
  );
}
// Accessory anchors in each animal's own 32 × 33 drawing.
const anchors = [
  [17, 9, 21, 8.45],
  [18, 8, -8, 6.7],
  [18, 8, 17, 5.9],
  [17, 7, 12, 5.25],
  [18, 8, 17, 6],
  [18, 8, 14, 6.9],
  [17, 8, 15, 6.6],
  [17, 8, 15, 6.6],
  [18, 8, 19, 6],
  [17, 8, 10, 7.1],
  [13, 9, 0, 8.4],
  [17, 8, 22, 4.6],
  [18, 9, 10, 7],
  [18, 9, 10, 5.3],
  [18, 9, 20, 7.4],
  [17, 9, 19, 6.85],
];
// All garments and paws use the body's coordinate system.
const clothes = {
  190: ["귤밭 앞치마", "#fff1b7", "#4f9c7b", "citrus"],
  196: ["역무원 제복", "#4b638d", "#ffcf75", "rail"],
  202: ["파도 줄무늬 티", "#5a99bc", "#ace7ea", "lagoon"],
  172: ["우편배달부 재킷", "#4f739b", "#fff4cd", "post"],
  178: ["물빛 멜빵바지", "#ffdf85", "#59a6b5", "suds"],
  184: ["꽃고름 한복", "#9acfb6", "#fc9cac", "hanbok"],
  132: ["달빛 자수 예복", "#7169a7", "#ffe5a0", "lunar"],
  139: ["체크 케이프", "#d66c7d", "#ffe1bd", "plaid"],
  146: ["도토리 망토", "#6c9782", "#f9d696", "acorn"],
  152: ["패딩 조끼", "#c16362", "#fce3ad", "puffer"],
  153: ["구름 솜옷", "#a9cee6", "#fffaf0", "clouds"],
  109: ["떡볶이 코트", "#c47759", "#fff2d7", "duffle"],
  117: ["포켓 데님 재킷", "#668eae", "#c6e3e3", "denim"],
  125: ["수박 줄무늬 티", "#ff9a97", "#77bc99", "melon"],
  30: ["민트 니트", "#83cdbc", "#e7fff1", "stripe"],
  31: ["살구 가디건", "#ffa88c", "#fff3d9", "cardigan"],
  37: ["라벤더 조끼", "#b39bdb", "#fff4db", "vest"],
  46: ["딸기 우유 니트", "#ec8ba7", "#ffe0e5", "heart"],
  47: ["바다 세일러복", "#f5f9ff", "#5477a5", "sailor"],
  48: ["레몬 우비", "#ffcf53", "#fff1ad", "rain"],
  49: ["숲속 멜빵바지", "#78af93", "#fff2cb", "overalls"],
  50: ["별빛 잠옷", "#8984cc", "#fff1a1", "stars"],
  51: ["체리 코트", "#bb5169", "#fff2e2", "coat"],
  52: ["소다 야구 점퍼", "#659abf", "#fff9e7", "varsity"],
  53: ["말차 카디건", "#8eaf68", "#fff7d6", "cardigan"],
  93: ["세일러 카디건", "#fff3dc", "#7d8caa", "ribbon"],
  101: ["정원사 작업복", "#659d88", "#ffefa8", "gardener"],
  73: ["세 줄 배색 니트", "#6d9eb5", "#ffeabe", "trio"],
  74: ["빵집 앞치마", "#cc7460", "#fff5dc", "apron"],
  75: ["작은 꽃 잠옷", "#c1a7db", "#fff3d1", "bouquet"],
  54: ["구름 후드", "#a6cdf0", "#f5fcff", "hood"],
};
const headwear = [
  [
    "체리 핀",
    path("M-8-10Q0-13 1-24Q7-18 9-8") +
      path("M1-23Q-9-31-13-21Q-6-17 1-23Z", "#88bc87") +
      el(-8, -8, 6, 6, "#fa738b") +
      el(8, -7, 6, 6, "#f44968"),
  ],
  [
    "새싹",
    path("M0-5V-17Q-16-13-16-26Q-3-29 0-17Q3-30 17-28Q17-16 0-17", "#92d182"),
  ],
  [
    "포근한 털모자",
    el(0, -32, 5, 5, "#fff9ed") +
      path("M-17-11Q-16-31 0-29Q16-29 17-11Z", "#d7789b") +
      rect(-20, -15, 40, 10, "#ffe1e9", 5) +
      flat(
        rect(-11, -13, 2.2, 6, "#db98b2", 1.1) +
          rect(-1, -13, 2.2, 6, "#db98b2", 1.1) +
          rect(9, -13, 2.2, 6, "#db98b2", 1.1),
      ),
  ],
  [
    "산책 모자",
    path("M-19-9L-14-26Q0-30 14-26L19-9Z", "#ffe099") +
      rect(-16, -18, 32, 8, "#9bc6ad", 1) +
      el(0, -9, 27, 5, "#ffe8b0"),
  ],
  [
    "달빛 핀",
    path("M5-26C-19-26-16 6 10-4Q-6-11 5-26Z", "#ffd966") +
      at(2, -21, art.items[2], 0.68),
  ],
  [
    "파란 야구모자",
    path("M-20-9C-20-36 18-36 19-9Z", "#81b4ef") +
      path("M0-29Q-10-20-8-9") +
      el(0, -29, 3, 2, "#ffe0ac") +
      path("M-8-10Q-4-1 26-6Q29-13-8-10Z", "#d0e7ff"),
  ],
  [
    "나비 핀",
    path(
      "M0-14C-23-38-19-8-10-12C-17-1-2 4 0-12C4 4 16-3 10-12C20-8 22-36 0-14Z",
      "#c39afa",
    ) + el(0, -12, 2, 5, "#ffecb4"),
  ],
  [
    "푸딩",
    path("M-16-7L-11-23H11L16-7Q0-2-16-7Z", "#ffe79c") +
      path("M-12-18L-11-24H11L13-17Q6-12 2-18Q-8-12-12-18Z", "#cf815b") +
      el(1, -28, 5, 5, "#ff8495"),
  ],
];
const gestures = ["기본", "차렷", "손인사", "만세", "하트", "차 한 잔", "독서"];
// The animal's 32 × 33 drawing fits a 78 × 78 viewport in the room.
const bodyUnit = (78 / 33) * roomPen.petScale;
const animalEdge = roomPen.animal / bodyUnit;
const seam = roomPen.furniture / bodyUnit;
const accessory = roomPen.object / bodyUnit;
const outline = (body, w = seam) => withPen(body, w);
function outfit(id) {
  if (!clothes[id]) return "";
  const [, cloth, trim, type] = clothes[id];
  let pattern = "";
  switch (type) {
    case "citrus":
      pattern = flat(
        path("M8 20H9.7V23H14.3V20H16V23L18 28Q12 29.7 6 28L8 23Z", trim) +
          repeat(2, (i) => el(8.8 + 6.4 * i, 23, 0.43, 0.43, "#ffecab")) +
          el(12, 26, 1.75, 1.5, "#ffab3f") +
          path("M12 24.8Q12 23.2 14 23.6Q13.8 25 12 24.8Z", "#4b7154"),
      );
      break;
    case "rail":
      pattern = flat(
        path("M7 21L12 23L17 21L15 24L12 23.4L9 24Z", "#fff6d9") +
          path("M12 23L9.7 22V24.6L12 23.6L14.3 24.6V22Z", "#ef7468") +
          repeat(2, (i) =>
            repeat(2, (j) => el(10.5 + i * 3, 25.5 + j * 2, 0.45, 0.45, trim)),
          ) +
          path("M6 27.4Q12 29 18 27.4V28Q12 30 6 28Z", trim),
      );
      break;
    case "lagoon":
      pattern = flat(
        path("M6 21Q12 24 18 21L17 22Q12 25 7 22Z", trim) +
          repeat(3, (i) =>
            at(
              0,
              i * 1.68,
              path(
                "M6 23Q8 24.2 10 23.5T14 23.5T18 23V24Q16 25.2 14 24.5T10 24.5T6 24Z",
                trim,
              ),
            ),
          ) +
          el(12, 25.8, 2, 2, "#fffbea") +
          path(
            "M12 24.1L12.55 25.1L13.7 25.4L12.9 26.1L13 27.2L12 26.7L11 27.2L11.1 26.1L10.3 25.4L11.45 25.1Z",
            "#f38a86",
          ),
      );
      break;
    case "post":
      pattern = flat(
        path("M6 21L12 23L18 21L16 24L12 23.5L8 24Z", trim) +
          path("M11 23H13L12.7 24L13.2 26L12 27L10.8 26L11.3 24Z", "#ff9575") +
          path("M6 26L17 21H18L18 22L6 27.8Z", "#b86c42") +
          rect(6, 25.6, 4.8, 3, "#f7b868", 0.7) +
          el(8.4, 26.6, 0.42, 0.42, ink),
      );
      break;
    case "suds":
      pattern = flat(
        rect(6, 24, 12, 4.4, trim, 1) +
          repeat(
            2,
            (i) =>
              rect(8 + i * 6.6, 21, 1.4, 4, trim, 0.6) +
              el(8.7 + i * 6.6, 24, 0.53, 0.53, "#fff4a3"),
          ) +
          path("M10 25H14V26Q12 28.7 10 26Z", "#fff9db") +
          el(12, 25.9, 0.65, 0.65, "#ffb156"),
      );
      break;
    case "hanbok":
      pattern = flat(
        path("M6 25Q12 24 18 25L18 28Q13 30 6 28Z", trim) +
          path("M7 20L13 24L17 20L18 21L13 25L6 21Z", "#fff9eb") +
          path(
            "M7 24H17V25H7ZM13.5 24L16.7 22Q19 24 14 24.5L16.5 27H15L13.5 25L12 28H10.5Z",
            "#c04f68",
          ) +
          el(13.5, 24.2, 0.68, 0.68, "#ffd98a"),
      );
      break;
    case "lunar":
      pattern = flat(
        path("M6 21Q12 25 18 21L16 24L12 23L8 24Z", trim) +
          path("M13 24A1.8 1.8 0 1 0 14 26Q11 26 13 24", trim) +
          repeat(4, (i) => el(7.5 + i * 3, 27.3, 0.4, 0.4, trim)),
      );
      break;
    case "plaid":
      pattern = flat(
        repeat(3, (i) => rect(7.6 + i * 4, 21, 1.1, 7, "#f2a4a5", 0)) +
          repeat(2, (i) => rect(6.2, 23 + i * 3, 11.6, 1, trim, 0)) +
          path("M6.5 20L12 23L17.5 20L18 21.5Q16 25 12 23Q8 25 6 21Z", trim) +
          el(12, 23, 0.85, 0.85, "#91525b"),
      );
      break;
    case "acorn":
      pattern =
        flat(
          path("M6 22Q12 25 18 22L16 21H8Z", "#acce8e") +
            path("M11.6 23L8 28L15 28L12.4 23Z", "#57726c"),
        ) +
        el(12, 24, 1.5, 1.65, trim) +
        path("M10 23Q12 20 14 23Z", "#b87755");
      break;
    case "puffer":
      pattern = flat(
        repeat(2, (i) => rect(6.1, 23 + i * 2.8, 11.8, 0.54, "#9f474a", 0.2)) +
          rect(11.65, 21, 0.7, 7.7, trim, 0.1) +
          rect(12.4, 23, 1, 1.5, trim, 0.3) +
          path("M6.2 20Q12 23 17.8 20L17 22Q12 23.5 7 22Z", trim),
      );
      break;
    case "clouds":
      pattern = flat(
        repeat(5, (i) =>
          el(7.6 + i * 2.2, 21.2 + Math.sin(i * 0.76), 1.35, 1.3, trim),
        ) +
          repeat(2, (i) =>
            at(
              9 + i * 6,
              25 + i,
              el(0, 0, 2.2, 1, trim) + el(0, -0.65, 1.22, 1.2, trim),
            ),
          ),
      );
      break;
    case "duffle":
      pattern = flat(
        path("M6.6 20Q12 23 17.4 20L18 22Q16 24 12 22Q8 24 6 22Z", trim) +
          rect(11.7, 22, 0.6, 6.6, "#934940", 0.2) +
          repeat(2, (i) =>
            at(
              0,
              2.65 * i,
              rect(8, 23.4, 8, 1.5, "#965142", 0.6) +
                rect(10, 23.55, 4, 1.1, trim, 0.45),
            ),
          ),
      );
      break;
    case "denim":
      pattern = flat(
        path("M6.8 20L12 22L9 24L6.5 22ZM17.2 20L12 22L15 24L17.5 22Z", trim) +
          rect(11.7, 22, 0.6, 6.8, "#aed1d4", 0.2) +
          [6.9, 13.6]
            .map(
              (x) =>
                rect(x, 24, 3.5, 3.1, "#456d91", 0.7) +
                rect(x, 24, 3.5, 1, trim, 0.3) +
                el(x + 1.75, 25.5, 0.36, 0.36, "#ffce85"),
            )
            .join(""),
      );
      break;
    case "melon":
      pattern = flat(
        path(
          "M5.65 25.5Q12 26.6 18.35 25.5L18.2 26.6Q12 27.7 5.8 26.6Z",
          "#fff5e6",
        ) +
          path("M5.8 26.6Q12 27.7 18.2 26.6L18 28.25Q12 29.7 6 28.25Z", trim) +
          [8.5, 12, 15.5]
            .map((x, i) => el(x, i === 1 ? 24.15 : 23.55, 0.5, 0.8, "#773e50"))
            .join(""),
      );
      break;
    case "ribbon":
      pattern = flat(
        path("M6.5 20Q12 23 17.5 20L17.8 22.5L12 25L6.2 22.5Z", trim) +
          path("M7 21.3L12 23.5L17 21.3V22L12 24.2L7 22Z", cloth) +
          path("M12 24Q7 21.5 9 25.5L12 24.8Q16 27 15.7 23L12 24Z", "#d76462") +
          el(12, 27.3, 0.78, 0.78, trim),
      );
      break;
    case "gardener":
      pattern = flat(
        path("M6.8 20H17.2L17.8 23.8H6.2Z", trim) +
          rect(7.8, 20, 1.7, 6, cloth, 0.4) +
          rect(14.5, 20, 1.7, 6, cloth, 0.4) +
          el(8.6, 23, 0.55, 0.55, "#fff9ee") +
          el(15.4, 23, 0.55, 0.55, "#fff9ee") +
          path("M9.5 24.5H14.5V27.3L12 28L9.5 27.3Z", "#ffe6c9") +
          path(
            "M12 26.8Q9 26.2 10.4 25Q11.8 25.1 12 26Q12.4 24.5 13.8 25Q14 26.7 12 26.8",
            cloth,
          ),
      );
      break;
    case "trio":
      pattern = flat(
        ["#fff1bb", "#eb9f88", "#d5efda"]
          .map((color, i) =>
            at(
              0,
              1.7 * i,
              path("M5.6 22.3Q12 23.2 18.4 22.3V23.7Q12 24.6 5.6 23.7Z", color),
            ),
          )
          .join(""),
      );
      break;
    case "apron":
      pattern = flat(
        path("M6.7 20H17.3L18 28H6Z", trim) +
          path(
            "M8.3 20L9.2 23.3H14.8L15.7 20H17L16.3 24L18 28Q12 29 6 28L7.6 24L7 20Z",
            cloth,
          ) +
          rect(9, 24.6, 6, 2.9, "#ffce89", 1) +
          el(12, 26, 1, 0.7, trim),
      );
      break;
    case "bouquet":
      pattern = flat(
        [
          [8, 23],
          [12, 26.3],
          [16, 23],
        ]
          .map(([x, y]) => at(x, y, blossom(trim), 0.16))
          .join("") +
          path("M7 20L12 22L17 20Q17 24 12 22Q7 24 7 20Z", "#faf4ff"),
      );
      break;
    case "rain":
      pattern =
        path("M7 20Q12 24 17 20L16 23L12 22L8 23Z", trim) +
        flat(rect(8, 25, 3, 2.3, trim, 0.6) + rect(13, 25, 3, 2.3, trim, 0.6));
      break;
    case "varsity":
      pattern =
        path("M12 22V29") +
        flat(
          path("M13 23L14.5 26L16 23H15L14.5 24L14 23Z", trim) +
            rect(7, 27, 10, 0.8, trim, 0.3),
        );
      break;
    case "stripe":
      pattern = flat(
        path(
          "M5.4 24Q12 25 18.6 24V25Q12 26 5.4 25ZM5.5 26Q12 27 18.5 26V27Q12 28 5.5 27Z",
          trim,
        ),
      );
      break;
    case "heart":
      pattern = flat(path("M12 28C3 23 11 20 12 24C14 20 21 23 12 28", trim));
      break;
    case "stars":
      pattern = flat(
        repeat(3, (i) =>
          at(
            8 + 4 * i,
            i === 1 ? 23 : 26,
            path("M0-1.7L.5-.4L1.7 0L.5.5L0 1.8L-.5.5L-1.7 0L-.5-.5Z", trim),
          ),
        ),
      );
      break;
    case "sailor":
      pattern = flat(
        path("M6.8 20L12 23L17.2 20L17 23L12 25L7 23Z", trim) +
          path("M12 23L14 27L12 28L10 27Z", "#f67475"),
      );
      break;
    case "overalls":
      pattern =
        path("M6.8 20H17.2L18.3 23.8H5.7Z", trim) +
        path("M7 19L8 25H16L17 19", "none") +
        flat(el(8, 24, 1, 1, "#ffdd77") + el(16, 24, 1, 1, "#ffdd77"));
      break;
    case "hood":
      pattern =
        path("M6.8 20Q12 25.8 17.2 20L16.9 19H7.1Z", trim) +
        path("M11 23V26M14 23V25");
      break;
    case "coat":
      pattern =
        el(9, 21, 3, 2, trim) +
        el(15, 21, 3, 2, trim) +
        flat(el(12, 24.6, 0.9, 0.9, trim) + el(12, 27.4, 0.9, 0.9, trim));
      break;
    default:
      pattern =
        path("M8 20L12 24L16 20Z", trim) +
        path("M12 24V28.8") +
        flat(el(13.7, 25, 0.72, 0.72, trim) + el(13.7, 27.2, 0.72, 0.72, trim));
  }
  const hem = flat(
    path("M5.8 27Q12 28.7 18.2 27L18 28.2Q12 29.6 6 28.2Z", "#654a701a"),
  );

  const torso =
    "M7 19Q12 22 17 19Q19.8 24 18.2 28.4Q12 30 5.8 28.4Q4.2 24 7 19Z";
  return (
    '<g data-garment="' +
    id +
    '">' +
    flat(path(torso, cloth)) +
    hem +
    outline(pattern, accessory) +
    '<g data-edge="torso">' +
    outline(path(torso), seam) +
    "</g></g>"
  );
}
// Paws and cuffs follow the bend of the elbow. The two raised poses
// use separate paths instead of rotating or stretching a straight arm.
function arm(fur, id, shape, mirror) {
  const [, main, trim, type] = clothes[id] || [];
  const sleeve = main && type !== "vest";
  const cloth =
    type === "puffer" ||
    type === "gardener" ||
    type === "apron" ||
    type === "overalls" ||
    type === "varsity"
      ? trim
      : main;
  if (!fur && !sleeve) return "";
  const [suit, cuff, x, y, bare] = {
    rest: [
      "M6.5 20Q3.2 21.2 4.6 24.9Q5.1 26.4 8.2 27L10 23.6Q8.6 22.9 8 21.6L7.6 20.1Z",
      "M6.9 25.8L8.1 23.6",
      9.55,
      25.9,
      "M6.4 20Q2 24.9 8.8 27.4Q11 27.9 11.4 25.7Q11.6 24.4 8.4 23.3L8 22.4",
    ],
    down: [
      "M6.6 19.9Q3.7 20.3 3.3 25.6Q4.6 26.6 7 26.1L7.4 20.4Z",
      "M3.65 24.5Q5.2 25.2 6.95 24.9",
      5.25,
      26.3,
      "M6.6 20Q3.8 20.8 3.7 25.9Q3.9 29.3 6.8 27.3L7.6 22",
    ],
    wave: [
      "M7.3 20.2Q4 19.5 3.2 17.4L-.5 18.1C-.3 22.8 4.8 26.1 7.3 23.1Q6.9 21.6 7.3 20.2Z",
      "M-.1 19.4L3.6 18.8",
      2.05,
      16.7,
      "M7.3 20Q3.6 19.4 2.8 16.75L-.25 17C-.1 23 5.4 25.7 7.6 22.7",
    ],
    up: [
      "M7 20Q3.2 19.2 2.65 15.3L-1.05 15.2Q-1 22.4 6.4 23.1L7 20Z",
      "M-.75 16.7L2.75 16.8",
      1.7,
      14.1,
      "M7 20Q3.3 19 2.45 14.6L-.75 14.6Q-1 21.7 6.3 23.1",
    ],
    hold: [
      "M6.9 20Q3.5 20.9 4 24.4Q4 25.7 6.8 26.6L8.6 23.1L7.7 20Z",
      "M6 25.6L7.3 23.2",
      7.3,
      25.7,
      "M6.9 20Q2.7 22 4.3 25.3Q5.4 27.1 7.5 26.7L8 22.3",
    ],
  }[shape];
  // Raised paws and the paws clasping a book or cup are painted in front, once.
  const paw =
    fur && (shape === "rest" || shape === "down")
      ? el(x, y, 1.64, 1.64, fur)
      : "";
  const drawing = sleeve
    ? paw +
      flat(path(suit, cloth)) +
      '<g stroke="' +
      (type === "varsity" || type === "apron" ? main : trim) +
      '" stroke-width="' +
      accessory +
      '">' +
      path(cuff) +
      '</g><g data-edge="sleeve">' +
      path(suit) +
      "</g>"
    : path(bare, fur);
  return (
    '<g data-arm="' +
    shape +
    '" transform="' +
    (mirror ? "translate(24 0) scale(-1 1)" : "translate(0 0)") +
    '">' +
    outline(drawing, seam) +
    "</g>"
  );
}
const postures = [
  ["rest", "rest"],
  ["down", "down"],
  ["down", "wave"],
  ["up", "up"],
  ["hold", "hold"],
  ["hold", "hold"],
  ["hold", "hold"],
];
function gesture(c, fur) {
  const pose = c.gesture ?? 0;
  const [left, right] = postures[pose];
  const prop = [
    "",
    "",
    "",
    "",
    path("M12 28.6C2 23.6 10 20.3 12 23.5C14 20.3 22 23.6 12 28.6Z", "#ff97a9"),
    path("M15 24q5-1 1 3M8 23H16L15 28Q12 30 9 28Z", "#fffbe6") +
      el(12, 23, 4, 0.9, "#b87d5e") +
      flat(el(12, 26, 1, 1, "#f38d8d")),
    path(
      "M6 23Q9 22 12 24Q15 22 18 23V29Q15 28 12 30Q9 28 6 29Z M12 24V30",
      "#9fd7c2",
    ) + flat(path("M14 23V27L15 26L16 27V23Z", "#ffd795")),
  ][pose];
  return (
    '<g data-gesture="' +
    pose +
    '">' +
    arm(fur, c.coat, left, false) +
    arm(fur, c.coat, right, true) +
    (prop
      ? '<g data-held="true">' +
        outline(prop, accessory) +
        outline(
          [0, 1]
            .map((side) =>
              el(
                side ? (pose === 6 ? 17.9 : 16.4) : pose === 6 ? 6.1 : 7.6,
                25.9,
                1.36,
                1.55,
                fur,
              ),
            )
            .join(""),
          seam,
        ) +
        "</g>"
      : "") +
    "</g>"
  );
}

function headdress(c) {
  if (c.hat == null) return "";
  const [x, y, angle, top] = anchors[c.pet],
    h = c.hat;
  if (h === 154) {
    const sx = [
      0.392, 0.41, 0.414, 0.39, 0.432, 0.424, 0.39, 0.398, 0.448, 0.38, 0.493,
      0.39, 0.432, 0.442, 0.418, 0.442,
    ][c.pet];
    return outline(at(12, 15.6, catalog[h][3], sx), accessory / sx);
  }
  const large = [
    32, 36, 39, 40, 41, 43, 45, 77, 78, 94, 102, 110, 118, 133, 197,
  ].includes(h);
  const scale =
    c.pet === 10 && (h === 94 || h === 102 || h === 110 || h === 118)
      ? h === 94 || h === 110
        ? 0.205
        : 0.163
      : large
        ? [0, 10].includes(c.pet)
          ? 0.24
          : [3, 6, 7, 9, 11, 13].includes(c.pet)
            ? 0.305
            : 0.275
        : [12, 38, 44, 76, 86, 126, 140, 147, 173, 179, 185, 191, 203].includes(
              h,
            )
          ? 0.215
          : 0.285;
  // A deeper band covers the gap between tall ears. Leave room for raised eyes.
  const brim =
    h === 94 || h === 110 || h === 118 || h === 197
      ? { 0: 1.12, 14: 0.94, 10: -0.35 }[c.pet] || 0
      : h === 102 && c.pet === 10
        ? 0.16
        : 0;
  const tilt = large ? { 32: -12, 39: 8, 43: 8, 78: -7 }[h] || 0 : angle;
  return (
    '<g stroke="' +
    roomPen.ink +
    '" stroke-width="' +
    (accessory / (0.96 * scale)).toFixed(3) +
    '" transform="translate(' +
    (large ? 12 : x + (c.pet === 1 ? 0.7 : 0)) +
    " " +
    (large
      ? top +
        brim +
        ({ 36: -0.6, 39: -0.3, 40: 0.4, 41: 0.1, 43: 0.25, 45: -0.3 }[h] || 0)
      : y + ([10, 11, 42].includes(h) ? 0.45 : 0)) +
    ") rotate(" +
    tilt +
    ") scale(" +
    scale +
    ") translate(0 " +
    (large ? 8 : 12) +
    ')">' +
    catalog[h][3] +
    "</g>"
  );
}
const chinAdjust = [
  -0.58, 0.15, -0.15, 0.38, -0.08, 0, 0.4, -0.1, 0.05, 0.19, 0.55, 0.02, 0.02,
  -0.15, 0.1, 0.04,
];

function animalLines(s, scale = 1) {
  return s
    .replaceAll('stroke="#604e69"', 'stroke="' + roomPen.ink + '"')
    .replace(
      /stroke-width="([.0-9]+)"/g,
      (_, w) =>
        'stroke-width="' +
        ((Number(w) >= 1.2 ? animalEdge : accessory) / scale).toFixed(3) +
        '"',
    );
}
// Standalone face buttons need a slightly stronger outline at icon size.
art.faces = art.faces.map((s) => animalLines(s, 0.76));
const animalParts = art.bodies.map((s) => {
  const armStart = s.indexOf('<path d="M7 20'),
    headStart = s.indexOf("<g transform=");
  const arms = s.slice(armStart, headStart);
  return {
    base: animalLines(s.slice(0, armStart)).replace(
      "<svg ",
      '<svg overflow="visible" ',
    ),
    fur: arms.match(/fill="([^"]+)"/)[1],

    face: animalLines(s.slice(headStart, -6), 0.96),
  };
});
function liftedPaws(c, fur) {
  if (c.gesture !== 2 && c.gesture !== 3) return "";
  const both = c.gesture === 3;
  const palm = outline(
    el(both ? 0.85 : 1.1, both ? 14.25 : 16.7, 1.64, 1.64, fur),
    seam,
  );
  return (
    (both ? palm : "") +
    '<g transform="translate(24 0) scale(-1 1)">' +
    palm +
    "</g>"
  );
}
function pet(c, x, y, k = 1) {
  const { base, fur, face } = animalParts[c.pet];
  return at(
    x,
    y,
    flat(
      base +
        flat(el(12, 20.6, 5.4, 1.3, "#74546516")) +
        outfit(c.coat) +
        gesture(c, fur) +
        at(0.48, 0.82 + chinAdjust[c.pet], face + headdress(c), 0.96) +
        liftedPaws(c, fur) +
        "</svg>",
    ),
    k,
  );
}
function cottage(c, night, season = 3) {
  const light = night ? "#ffe793" : "#dcf2ff";
  return (
    flat(el(0, 0, 53, 6, "#796f9b32")) +
    rect(-39, -54, 78, 54, "#fff3de", 5) +
    rect(17, -77, 12, 27, "#dda083", 2) +
    rect(14, -80, 18, 6, "#fffaff", 3) +
    path(
      "M-48-48L-29-79H29L48-48Q41-42 34-48Q27-42 20-48Q10-42 0-48Q-10-42-20-48Q-27-42-34-48Q-41-42-48-48Z",
      c.roof,
    ) +
    (season !== 3
      ? flat(rect(-26, -77, 52, 3, "#ffffff64", 1))
      : path(
          "M-36-69L-30-79Q-29-82-21-81H27L36-68Q31-64 23-69Q19-63 10-69Q2-63-6-69Q-14-64-21-69Q-30-65-36-69Z",
          "#fffaff",
        )) +
    path("M-28 0V-22A11 11 0 0 1-6-22V0Z", c.roof) +
    el(-12, -12, 1.35, 1.35, "#fff6dd") +
    rect(6, -34, 24, 22, light, 4) +
    path("M18-34V-12M6-23H30") +
    rect(3, -13, 30, 4, "#fffdf9", 2) +
    rect(-32, -3, 30, 5, "#f5d9bf", 2) +
    flat(el(-16, -23, 3, 3, light))
  );
}
const seasons = ["봄", "여름", "가을", "겨울"];
const times = ["새벽", "아침", "낮", "저녁", "밤"];
const theme = { season: 3, time: 2 };
// Scenery and the view from the room share the same five palettes.
const skies = [
  ["#908cc7", "#e5c5e5", "#ffe0ce"],
  ["#a9d8f6", "#fff1cf", "#ffddaa"],
  ["#91d2fb", "#cceefe", "#effafa"],
  ["#a39bdc", "#f7bead", "#ffe4ab"],
  ["#353660", "#53588d", "#9a91c7"],
];
const landscapes = [
  {
    field: "#d9edb3",
    hill: "#aad19f",
    far: "#c4ddba",
    shade: "#aacc81",
    foliage: "#a6d580",
    low: "#86bc72",
  },
  {
    field: "#afe0a5",
    hill: "#76bb94",
    far: "#a2d6b7",
    shade: "#70be82",
    foliage: "#61bc89",
    low: "#439e78",
  },
  {
    field: "#f7d99a",
    hill: "#e39967",
    far: "#edb88c",
    shade: "#e4ae60",
    foliage: "#ef9857",
    low: "#d57550",
  },
  {
    field: "#f8fbff",
    hill: "#c6d8eb",
    far: "#dce6f6",
    shade: "#d5e4f3",
    foliage: "#8abbad",
    low: "#689fa0",
  },
];
function skyWash(t, x, y, w, h) {
  const id = "sky" + ++roomSerial;
  return (
    '<defs><linearGradient id="' +
    id +
    '" x1="0" y1="0" x2="0" y2="1">' +
    skies[t]
      .map(
        (color, i) =>
          '<stop offset="' + [0, 0.61, 1][i] + '" stop-color="' + color + '"/>',
      )
      .join("") +
    "</linearGradient></defs>" +
    rect(x, y, w, h, "url(#" + id + ")", 0)
  );
}
function skyDisk(t, x, y, r) {
  const moon = t === 4 || t === 0;
  return flat(
    el(x, y, r * 1.75, r * 1.75, "#fff2c11c") +
      el(x, y, r * 1.3, r * 1.3, "#fff2c132") +
      (moon
        ? at(
            x,
            y,
            path("M4-14A15 15 0 1 0 14 5A13 13 0 0 1 4-14Z", "#fff3bb"),
            r / 15,
          )
        : el(x, y, r, r, t === 3 ? "#fff4ce" : "#fff1b0")),
  );
}
const tintFor = (t) =>
  ["#7360ac30", "#ffd88111", "transparent", "#a9577720", "#34356363"][t];

// First 24 additions. The id is permanent; shelf, scaled bounds and colour story
// stay with the drawing, so the store and the editor use the same inventory.
function firstCollection() {
  const honey = "#eaa561",
    toast = "#f6c580",
    milk = "#fff5d9",
    chalk = "#fffcf3",
    jam = "#db6267",
    tea = "#ad7151",
    leaf = "#79b597",
    aqua = "#9ed9d8",
    lilac = "#c4afe1",
    peach = "#f4a3a2",
    oat = "#efd9ad";
  const both = (x, fn) => fn(-x) + fn(x);
  const dot = (x, y, r, c) => el(x, y, r, r, c);
  const stitch = (d, c, w = 1.2) =>
    '<g stroke="' + c + '" stroke-width="' + w + '">' + path(d) + "</g>";
  const sprig = (x, y) =>
    at(x, y, flat(path("M0 0Q-7 1-8-5Q-2-6 0 0Q1-8 7-7Q8-1 0 0", leaf)));
  const check = (x, y, w, h, n, m, c) =>
    flat(
      repeat(n, (i) => rect(x + (i * w) / n, y, (w / n) * 0.5, h, c, 0)) +
        repeat(m, (i) => rect(x, y + (i * h) / m, w, (h / m) * 0.5, c, 0)),
    );
  const slice =
    "M-14-17C-21-23-14-30-6-29Q0-33 7-29C16-30 20-21 14-17V-5Q14-1 10-1H-10Q-14-1-14-5Z";
  const bread =
    path(slice, honey) + flat(at(0, -2.45, path(slice, milk), 0.82));
  const toastPillow =
    bread +
    flat(
      both(6, (x) => dot(x, -15, 1.45, ink)) +
        both(9, (x) => el(x, -12, 2.1, 1.45, peach)),
    ) +
    fine(path("M-2-12Q0-9 2-12"));
  const kitten =
    path("M-4-4Q-1-23 12-19C22-17 23-6 15-4Z", oat) +
    flat(path("M6-18Q10-10 13-18L10-19Z", honey)) +
    path("M16-11Q21-4 11-2H-2Q-6-5-1-7Q12-5 10-10Q13-14 16-11Z", toast) +
    path(
      "M-18-17L-18-26Q-17-29-10-23Q-6-24-2-22L4-26Q7-26 5-17C10-5 1-3-7-3C-21-3-23-10-18-17Z",
      milk,
    ) +
    flat(
      path("M-17-23L-13-20L-17-19ZM3-23L0-20L3-19Z", peach) +
        path("M-11-22Q-9-16-6-22L-3-22Q-4-17-1-21Q-5-24-11-22", honey),
    ) +
    fine(path("M-16-13Q-13-10-10-13M-4-13Q-1-10 2-13M-9-10Q-7-8-5-10")) +
    both(6, (x) => el(x - 7, -3, 4, 2.5, chalk));
  const throwRug =
    rect(-20, -10, 40, 9, "#92b5ad", 4) +
    rect(-21, -18, 40, 10, "#badcd0", 4) +
    path("M-10-18Q-9-21-4-21H11Q8-20 8-16V-6H-10Z", milk) +
    flat(rect(-10, -11, 18, 2, peach, 0) + rect(-10, -15, 18, 1, peach, 0)) +
    fine(repeat(5, (i) => path("M" + (-9 + i * 4) + "-6v3")));
  const diary =
    path("M-22-19Q-14-23 0-19Q10-23 22-19V-2Q10-4 0 0Q-12-4-22-2Z", leaf) +
    path("M-20-22Q-10-26 0-21Q10-26 20-22V-5Q9-8 0-3Q-10-8-20-5Z", chalk) +
    fine(path("M0-21V-4")) +
    flat(
      rect(-17, -19, 10, 2, peach, 1) +
        rect(4, -19, 9, 2, leaf, 1) +
        repeat(3, (i) =>
          both(10, (x) => rect(x - 6, -15 + 3 * i, 12, 1.1, "#d3bfd1", 0.5)),
        ) +
        path("M3-22H6V-13L4.5-15L3-13Z", jam),
    ) +
    '<g transform="translate(15 -8) rotate(32)">' +
    fine(
      rect(-2, -12, 4, 16, gold, 1) +
        path("M-2 4L0 8L2 4Z", oat) +
        rect(-2, -14, 4, 4, peach, 1),
    ) +
    "</g>";
  const soda =
    path("M-12-29H12L9-4Q9-1 0-1Q-9-1-9-4Z", "#eefffa") +
    flat(
      path("M-10-24H10L7-4Q0-2-7-4Z", "#70cfd4") +
        [-5, 2, -2, 6, 1, -5]
          .map((x, i) => dot(x, -6 - i * 3, 1.15, chalk))
          .join("") +
        rect(-8, -22, 1.7, 9, "#ffffffbb", 1),
    ) +
    fine(path("M5-20L9-40H15")) +
    path(
      "M-12-27Q-17-31-10-34C-8-45 8-43 8-34Q16-35 12-28Q10-25 6-27Q3-22-2-26Q-7-23-12-27Z",
      milk,
    ) +
    fine(path("M-4-43Q-4-50 3-51")) +
    dot(-5, -42, 4.5, jam) +
    flat(dot(-6, -43, 1.35, chalk));
  const pig =
    both(10, (x) => rect(x - 3, -7, 6, 7, "#e9949f", 2)) +
    fine(path("M15-15Q23-14 21-19Q18-21 18-17Q20-14 23-17")) +
    el(0, -14, 18, 13, "#f8acb4") +
    path("M-13-22L-13-29Q-8-28-6-23", peach) +
    el(-15, -12, 7, 5, "#ffd1c8") +
    flat(
      dot(-17, -12, 1, ink) +
        dot(-13, -12, 1, ink) +
        dot(-7, -17, 1.4, ink) +
        el(-4, -12, 2.5, 1.7, "#eb818d"),
    ) +
    dot(4, -28, 6, gold) +
    flat(dot(4, -28, 3.2, honey)) +
    path("M-2-24H10");
  const radio =
    fine(path("M7-27L20-39") + path("M-12-27V-32H3V-27")) +
    rect(-21, -27, 42, 26, aqua, 5) +
    dot(-8, -14, 9, milk) +
    fine(
      repeat(3, (i) => path("M-13 " + (-17 + i * 3) + "h10")) +
        rect(4, -22, 13, 6, milk, 1.5) +
        path("M9-22V-16"),
    ) +
    dot(7, -9, 3, peach) +
    dot(15, -9, 2.6, chalk);
  const rack =
    path("M-18-4L-23-35L16-39L20-6Z", honey) +
    path("M-19-19L-23-44L-7-47L-4-25Z", leaf) +
    path("M-9-20L-8-42H9V-18Z", milk) +
    path("M4-21L9-47L21-43L15-19Z", peach) +
    flat(path("M-17-38L-10-39L-10-36L-17-35Z", milk) + dot(13, -36, 3, milk)) +
    path("M-22-27H22L18-2Q0 2-18-2Z", toast) +
    rect(-23, -29, 46, 6, oat, 3) +
    flat(
      repeat(3, (i) =>
        repeat(6, (j) =>
          rect(
            -18 + j * 6 + (i % 2) * 1.5,
            -20 + i * 6,
            4.5,
            2.7,
            tea + "75",
            1,
          ),
        ),
      ),
    );
  const feet = both(48, (x) => rect(x - 4, -13, 8, 13, tea, 2));
  const rattan =
    feet +
    rect(-63, -58, 126, 43, toast, 20) +
    rect(-57, -52, 114, 34, oat, 15) +
    flat(
      repeat(21, (i) =>
        rect(
          -50 + i * 5,
          -49 + Math.max(0, Math.abs(i - 10) - 7) * 1.2,
          2.2,
          25,
          honey,
          1,
        ),
      ),
    ) +
    rect(-60, -35, 120, 28, honey, 9) +
    rect(-52, -35, 104, 19, "#a6c6a0", 8) +
    flat(rect(-48, -31, 96, 10, "#dbe7b5", 5)) +
    fine(path("M-48-12H48")) +
    both(
      60,
      (x) =>
        rect(x - 10, -39, 20, 29, toast, 9) +
        rect(x - 11, -41, 22, 10, "#f5d09d", 5) +
        flat(
          repeat(3, (i) => rect(x - 6 + i * 5, -28, 2.2, 14, tea + "82", 1)),
        ),
    );
  const daybed =
    feet +
    rect(-66, -53, 132, 44, wood, 13) +
    path("M-58-28Q-65-47-50-47H-22Q-14-43-21-26Z", chalk) +
    rect(-66, -30, 132, 21, milk, 9) +
    path("M-24-31Q-21-36-16-36H52Q64-36 64-26V-12H-24Z", "#fff1df") +
    check(-19, -34, 78, 21, 6, 2, "#e880776c") +
    rect(-29, -37, 13, 27, "#ef9f92", 4) +
    rect(-67, -15, 134, 9, wood, 4) +
    both(62, (x) => dot(x, -10, 1.8, milk));
  const desk =
    both(53, (x) => rect(x - 4, -52, 8, 52, wood, 3)) +
    rect(-55, -52, 110, 7, milk, 3) +
    rect(10, -50, 39, 42, "#f5deb9", 3) +
    repeat(
      2,
      (i) =>
        rect(13, -48 + 19 * i, 33, 17, milk, 3) +
        dot(29.5, -39 + 19 * i, 2.3, honey),
    ) +
    rect(-44, -49, 45, 13, chalk, 2) +
    fine(path("M-26-42H-17")) +
    rect(-62, -62, 124, 12, "#edbe90", 4) +
    flat(rect(-58, -60, 116, 3, "#ffdfa8", 1));
  const spines = (x, y) =>
    at(
      x,
      y,
      ["#e18a82", gold, "#81b0bc", milk, "#90b58b"]
        .map((c, i) => {
          const h = [19, 22, 17, 21, 16][i];
          return (
            rect(i * 9, -h, 9, h, c, 1) +
            flat(rect(2 + 9 * i, -h + 3, 5, 2, "#ffffffb0", 0.5))
          );
        })
        .join(""),
    );
  const shelf =
    feet +
    rect(-59, -69, 118, 62, "#dda16f", 6) +
    rect(-53, -63, 106, 50, "#b47d63", 3) +
    fine(
      spines(-50, -40) +
        spines(2, -13) +
        rect(-48, -22, 34, 8, "#efb3ad", 2) +
        rect(-40, -30, 36, 8, "#91cdbb", 2),
    ) +
    rect(-54, -40, 108, 5, toast, 2) +
    rect(-61, -72, 122, 8, "#f1c090", 3) +
    at(
      26,
      -49,
      path("M-11-3L0-12L11-3V9H-11Z", milk) + rect(-3, 0, 6, 9, leaf, 2),
    );

  const calendar =
    rect(-22, -44, 44, 43, oat, 4) +
    rect(-22, -47, 44, 42, chalk, 4) +
    rect(-22, -47, 44, 11, peach, 3) +
    both(11, (x) => rect(x - 2, -51, 4, 9, milk, 2)) +
    flat(
      repeat(20, (i) =>
        dot(
          -14 + (i % 5) * 7,
          -30 + Math.floor(i / 5) * 6,
          1.55,
          i % 5 === 0 ? jam : "#958698",
        ),
      ),
    ) +
    fine(path("M7-15Q-2-21 4-23Q6-24 7-21Q10-26 12-22Q13-19 7-15Z", jam));
  const mirror =
    dot(0, -26, 25, wood) +
    dot(0, -26, 20.5, "#bee2e8") +
    flat(
      path(
        "M-18-25L0-44Q6-44 9-41L-15-16Q-18-19-18-25M-11-12L13-37L15-34L-8-10Z",
        "#fffefa9e",
      ),
    ) +
    at(17, -10, blossom(milk), 0.81);
  const pendant =
    path("M0-75V-35") +
    rect(-6, -39, 12, 12, honey, 3) +
    dot(0, -11, 10, gold) +
    path(
      "M-28-13Q-24-32 0-32Q24-32 28-13Q24-7 17-11Q12-6 6-11Q0-5-6-11Q-13-6-18-11Q-24-7-28-13Z",
      milk,
    ) +
    fine(
      path(
        "M-18-11Q-16-24-4-31M18-11Q16-24 4-31M-6-11Q-5-27-1-31M6-11Q5-27 1-31",
      ),
    ) +
    flat(el(0, -6, 4, 1.8, chalk));
  const picnic =
    rect(-58, -28, 116, 27, "#f3c779", 7) +
    flat(rect(-55, -26, 110, 23, "#fff8db", 5)) +
    check(-52, -25, 105, 21, 9, 4, "#edaa4580");
  // Project the scallops directly to floor coordinates to keep an even pen.
  const petalPt = (i, r) =>
    [
      r * Math.cos((i * Math.PI) / 6),
      -15 + 0.244 * r * Math.sin((i * Math.PI) / 6),
    ]
      .map((n) => n.toFixed(2))
      .join(" ");
  const flowerEdge =
    "M" +
    petalPt(0, 40) +
    repeat(
      12,
      (i) =>
        "C" +
        petalPt(i - 0.04, 65) +
        " " +
        petalPt(i + 1.04, 65) +
        " " +
        petalPt(i + 1, 40),
    ) +
    "Z";
  const daisy =
    path(flowerEdge, milk) +
    flat(
      at(0, -2.25, path(flowerEdge, chalk), 0.85) +
        el(0, -15, 22, 6, "#ecaa4a") +
        el(0, -15.5, 19, 5, "#ffda75") +
        repeat(7, (i) =>
          el(
            12 * Math.cos((i * 2 * Math.PI) / 7),
            -15 + 3 * Math.sin((i * 2 * Math.PI) / 7),
            1.65,
            0.77,
            "#ebae49",
          ),
        ),
    );
  const wavy =
    "M-52-27Q-44-31-36-27T-20-27T-4-27T12-27T28-27T44-27Q62-30 56-16Q62-4 49-3Q40 1 32-3T16-3T0-3T-16-3T-32-3T-48-3Q-62-3-56-15Q-60-24-52-27Z";
  const ripple =
    path(wavy, "#78b6b0") +
    flat(
      '<g transform="translate(0 -4.5) scale(.9 .7)">' +
        path(wavy, "#cdf1dd") +
        "</g>" +
        repeat(7, (i) =>
          at(
            (i - 3) * 12,
            -15,
            path("M-4 0L0-3L4 0L0 3Z", i % 2 ? chalk : leaf),
          ),
        ),
    );
  const pin =
    at(0, -1, bread, 0.85) +
    rect(-5, -19, 10, 8, gold, 2) +
    flat(rect(-3, -18, 5, 2, chalk, 1));
  const scarf =
    path("M12-11Q11-25 23-20Q27-15 19-12Q29-10 22-4L12-7Z", peach) +
    path("M-21-5Q-18-23 0-23Q17-24 21-5Q3-12-21-5Z", "#cc7063") +
    flat(
      rect(-11, -17, 5, 7, "#fff5db9a", 1) +
        rect(-2, -21, 5, 11, "#fff5db9a", 1) +
        rect(7, -17, 5, 7, "#fff5db9a", 1) +
        rect(-14, -15, 28, 3, "#fff5db99", 1),
    ) +
    path("M-20-6Q0-14 20-6L20-2Q0-8-20-2Z", milk);
  const sleep =
    path("M-18-8Q-12-35 12-25Q23-21 24-10L16-14L15-6Z", lilac) +
    flat(dot(-7, -15, 2, milk) + dot(2, -21, 2, milk) + dot(8, -15, 2, milk)) +
    path("M-19-10Q0-15 17-10L18-3Q0-8-19-3Z", milk) +
    dot(23, -9, 5, chalk);
  // id, department, price, artwork, bounds, scene scale
  return {
    55: ["식빵 쿠션", "소파", 15, toastPillow, 36, 32, 1],
    56: ["졸린 고양이 인형", "소파", 25, kitten, 44, 29, 1],
    57: ["접어 둔 담요", "소파", 20, throwRug, 44, 22, 1],
    58: ["펼친 가계부", "책상", 10, diary, 46, 27, 1],
    59: ["체리 소다", "책상", 15, soda, 32, 52, 0.88],
    60: ["돼지 저금통", "선반", 15, pig, 46, 35, 0.94],
    61: ["작은 라디오", "선반", 25, radio, 44, 40, 1],
    62: ["라탄 잡지꽂이", "바닥", 25, rack, 48, 49, 1],
    63: ["라탄 소파", "가구", 55, rattan, 144, 59, 1],
    64: ["체크 낮잠 침대", "가구", 55, daybed, 136, 54, 1],
    65: ["크림 서랍 책상", "가구", 40, desk, 126, 63, 1],
    66: ["낮은 그림책장", "가구", 45, shelf, 124, 73, 0.87],
    67: ["한 장 달력", "벽", 10, calendar, 46, 52, 1],
    68: ["둥근 거울", "벽", 20, mirror, 54, 52, 1],
    69: ["꽃잎 펜던트등", "천장", 30, pendant, 58, 75, 1],
    70: ["버터 체크 러그", "러그", 25, picnic, 119, 30, 1.83],
    71: ["데이지 러그", "러그", 25, daisy, 119, 30, 1.83],
    72: ["물결 테두리 매트", "러그", 20, ripple, 119, 30, 1.83],
    73: ["세 줄 배색 니트", "옷", 20, ""],
    74: ["빵집 앞치마", "옷", 20, ""],
    75: ["작은 꽃 잠옷", "옷", 20, ""],
    76: ["버터 토스트 핀", "머리", 10, pin],
    77: ["체크 두건", "머리", 15, scarf],
    78: ["포근한 수면모", "머리", 20, sleep],
  };
}

// Moonlit study. Local coordinates use the same baseline as the original furniture.
function moonStudy() {
  const sky = "#7878ad",
    midnight = "#525580",
    mist = "#c0c4ee",
    butter = "#ffe094",
    paper = "#fff5dc",
    plum = "#b29acb",
    wood = "#cd997c",
    rose = "#f2b1ab",
    sea = "#93c6be";
  const sparkle = (x, y, r = 1, c = butter) =>
    at(x, y, path("M0-5Q1-1 4 0Q1 1 0 5Q-1 1-4 0Q-1-1 0-5Z", c), r);
  const moon = path(
    "M4-30C-3-24-2-14 6-11Q10-9 16-12C10 4-14 2-16-15C-17-25-7-34 4-30Z",
    butter,
  );
  const spines = (x, y, n) =>
    repeat(n, (i) => {
      const h = [18, 21, 15, 20, 17][i % 5],
        c = [rose, mist, paper, sea, butter][i % 5];
      return at(
        x + 8 * i,
        y,
        rect(0, -h, 8, h, c, 1.6) +
          flat(
            rect(2, -h + 3, 4, 2, paper, 1) +
              rect(2, -5, 4, 1.5, midnight, 0.7),
          ),
      );
    });
  const bookcase =
    rect(-51, -13, 9, 12, wood, 2) +
    rect(42, -13, 9, 12, wood, 2) +
    path("M-56-8V-60Q-54-66-36-66H-22Q0-80 22-66H36Q54-66 56-60V-8Z", wood) +
    flat(sparkle(0, -65, 1.25)) +
    rect(-50, -59, 100, 22, midnight, 2) +
    rect(-50, -33, 100, 20, midnight, 2) +
    spines(-49, -37, 4) +
    spines(9, -37, 5) +
    rect(-11, -52, 15, 15, plum, 5) +
    flat(sparkle(-3.5, -45, 0.94, paper)) +
    rect(-47, -32, 41, 19, paper, 2) +
    rect(-32, -28, 11, 4, butter, 2) +
    spines(-3, -13, 3) +
    rect(24, -20, 23, 7, sea, 2) +
    rect(22, -27, 24, 7, rose, 2) +
    flat(rect(26, -25, 20, 3, paper, 1) + rect(25, -18, 18, 3, paper, 1));
  const telescope =
    path("M-6-32L-21-3Q-19 1-15-1L0-26 15-1Q19 1 21-3L6-32Z", wood) +
    rect(-2.6, -31, 5.2, 29, butter, 2) +
    el(0, -33, 6, 6, sky) +
    '<g transform="translate(0 -40) rotate(28)">' +
    rect(13, -3, 14, 6, midnight, 2) +
    rect(24, -5, 5, 10, butter, 2) +
    path("M-23-10L18-6V6L-23 10Z", mist) +
    rect(-26, -12, 8, 24, sky, 3) +
    rect(9, -7, 5, 14, butter, 1) +
    flat(rect(-16, -6, 19, 3, paper, 1.5)) +
    "</g>";
  const moonPillow =
    moon +
    flat(el(-10, -14, 2, 1.3, rose) + path("M-10-19q2 3 4 0", midnight)) +
    sparkle(11, -23, 1.25, paper);
  const starChart =
    rect(-29, -44, 58, 43, wood, 4) +
    rect(-25, -40, 50, 35, midnight, 2) +
    flat(path("M-23-12Q-14-24-5-14Q5-24 23-11V-7H-23Z", sky)) +
    '<path stroke="#ffe3ac" stroke-width="1" d="M-17-26L-9-31L-2-23L7-27L16-19"/>' +
    flat(
      sparkle(-17, -26, 0.82) +
        sparkle(-9, -31, 0.55, paper) +
        sparkle(-2, -23, 0.85) +
        sparkle(7, -27, 0.55, paper) +
        sparkle(16, -19, 0.92) +
        sparkle(16, -34, 0.5),
    );
  const lamp =
    rect(-3, -29, 6, 25, wood, 2) +
    rect(-13, -7, 26, 6, sky, 3) +
    el(0, -25, 8, 8, butter) +
    path(
      "M-18-23L-9-45Q0-48 9-45L18-23Q14-19 9-22Q5-18 0-22Q-5-18-9-22Q-14-19-18-23Z",
      mist,
    ) +
    flat(sparkle(0, -33, 1.42, paper)) +
    path("M12-21v9") +
    el(12, -11, 2.1, 2.1, butter);
  const journal =
    rect(-18, -11, 36, 10, sky, 3) +
    flat(rect(-14, -9, 31, 6, paper, 2)) +
    rect(-16, -20, 30, 9, rose, 2) +
    flat(rect(-15, -18, 24, 5, paper, 1)) +
    path("M-9-16H-4V-4L-6.5-7-9-4Z", butter) +
    el(1, -25, 7, 6, paper) +
    path("M-3-29Q-1-37 1-30Q7-36 5-28", sea);
  const rug =
    el(0, -15, 59, 14, sky) +
    flat(
      el(0, -15, 53, 11, mist) +
        el(0, -15, 50, 9, midnight) +
        repeat(7, (i) =>
          sparkle(
            (i - 3) * 12,
            -15 + (i % 2 ? 2 : -1),
            i === 3 ? 1.22 : 0.74,
            i % 2 ? paper : butter,
          ),
        ),
    );
  const pin =
    rect(-13, -14, 27, 7, plum, 3) +
    at(-4, -1, moon, 0.82) +
    sparkle(10, -18, 1.15, paper);
  return {
    79: ["밤하늘 책장", "가구", 45, bookcase, 114, 74, 0.86],
    80: [
      "별 관측 망원경",
      "바닥",
      30,
      '<g transform="scale(-1 1)">' + telescope + "</g>",
      62,
      65,
      0.66,
    ],
    81: ["초승달 쿠션", "소파", 15, moonPillow, 36, 33, 1],
    82: ["별자리 액자", "벽", 15, starChart, 60, 45, 1],
    83: ["별빛 독서등", "책상", 20, lamp, 38, 48, 0.94],
    84: ["책갈피와 책", "선반", 15, journal, 38, 35, 1],
    85: ["은하수 러그", "러그", 25, rug, 120, 30, 1.83],
    86: ["달과 별 핀", "머리", 15, pin],
  };
}

// Display pieces and clothing use stable catalog keys, independent of the shop order.
function bakeryAndPlants() {
  const ivory = "#fff7e5",
    biscuit = "#f3bc72",
    honey = "#ffda8c",
    crust = "#ce8151",
    cherry = "#de6e68",
    blush = "#f4a998",
    teal = "#6da497",
    glass = "#e2f3eb",
    sage = "#90c19b",
    olive = "#608c78",
    sprout = "#bfd58d",
    lilac = "#bfa8df",
    cocoa = "#996d60",
    walnut = "#c98f6a",
    moss = "#49726a",
    dark = "#5c5266";
  const dot = (x, y, r, c) => el(x, y, r, r, c);
  const shine = (x, y, k = 1) =>
    flat(at(x, y, path("M0 0L8-12H12L4 0ZM7 0L15-12H17L9 0Z", "#ffffffa6"), k));
  const loaf = (c) =>
    path("M-10 0V-9Q-13-15-6-16Q0-19 6-16Q13-15 10-9V0Z", c) +
    flat(rect(-7, -13, 14, 11, honey, 3));
  const roll =
    el(0, -5.5, 11, 6.3, biscuit) +
    flat(repeat(3, (i) => at(i * 5 - 6, -7, path("M0 0L2-4H4L2 0Z", ivory))));
  const cake =
    rect(-8, -11, 16, 11, ivory, 2) +
    flat(rect(-8, -6, 16, 3, blush, 0)) +
    dot(0, -13, 3.6, cherry);
  const vitrine =
    rect(-55, -12, 10, 11, cocoa, 2) +
    rect(45, -12, 10, 11, cocoa, 2) +
    rect(-64, -70, 128, 62, walnut, 7) +
    rect(-58, -64, 116, 43, glass, 3) +
    fine(
      at(-41, -44, loaf(crust)) +
        at(-14, -44, roll) +
        at(14, -44, roll) +
        at(41, -44, loaf(crust)) +
        at(-43, -21, cake) +
        at(-20, -21, cake) +
        at(7, -21, roll) +
        at(35, -21, roll),
    ) +
    rect(-58, -44, 116, 4, ivory, 1) +
    shine(-52, -29, 2.6) +
    shine(13, -43, 1.55) +
    flat(
      rect(-58, -18, 116, 6, biscuit, 2) +
        rect(-11, -18, 22, 6, ivory, 2) +
        repeat(3, (i) => dot(-5 + 5 * i, -15, 1.25, cherry)),
    ) +
    rect(-66, -74, 132, 8, ivory, 3);
  const toast =
    el(0, -6, 22, 5, ivory) +
    path("M-14-6L-17-18Q-21-29-10-29Q0-34 10-29Q21-29 17-18L14-6Z", crust) +
    flat(
      path("M-11-9L-14-19Q-17-26-8-26Q0-31 8-26Q17-26 14-19L11-9Z", honey) +
        el(0, -17, 9, 5, biscuit),
    ) +
    fine(path("M-7-20L4-23L8-17L-3-14Z", "#fff7a5"));
  const matD =
    "M-45-1Q-50-1-50-5V-16C-70-24-48-32-24-28Q0-33 24-28C48-32 70-24 50-16V-5Q50-1 45-1Z";
  const breadMat =
    path(matD, crust) +
    flat(
      at(0, -1.9, path(matD, biscuit), 0.89) +
        at(0, -3.6, path(matD, ivory), 0.77) +
        path("M-16-14L-5-22L16-18L6-10Z", honey) +
        path("M-16-16L-5-24L16-20L6-12Z", "#ffec91") +
        repeat(4, (i) =>
          el([-27, -22, 27, 22][i], [-12, -16, -17, -11][i], 1.5, 0.9, biscuit),
        ),
    );
  const camera =
    rect(-10, -30, 19, 9, cocoa, 2) +
    rect(-18, -28, 6, 5, walnut, 1) +
    rect(-21, -25, 42, 24, ivory, 5) +
    flat(rect(-20, -19, 40, 13, teal, 1)) +
    dot(0, -13, 10.5, ivory) +
    dot(0, -13, 7, dark) +
    flat(dot(-2, -15, 2.4, "#aedce5") + rect(11, -22, 6, 3, cocoa, 1));
  const sweet =
    path(
      "M-11-13L-23-21Q-26-18-23-12Q-26-6-23-3L-10-9ZM11-13L23-21Q26-18 23-12Q26-6 23-3L10-9Z",
      blush,
    ) +
    rect(-15, -23, 30, 22, ivory, 10) +
    flat(
      path(
        "M-14-10L-5-22H1L-11-4Q-14-6-14-10ZM-5-2L8-21Q11-20 12-18L1-2ZM7-2L14-13Q15-5 7-2Z",
        cherry,
      ),
    );
  const clock =
    rect(-12, -38, 24, 36, walnut, 10) +
    rect(-8, -34, 16, 28, cocoa, 7) +
    path("M0-29V-14") +
    dot(0, -13, 5, honey) +
    dot(0, -43, 20, walnut) +
    dot(0, -43, 16, ivory) +
    path("M-7-49L0-43L8-51") +
    flat(
      repeat(4, (i) =>
        dot([0, -12, 0, 12][i], [-55, -43, -31, -43][i], 1.55, cocoa),
      ) + dot(0, -43, 2, cherry),
    );
  const berry =
    path("M-19-6Q-19-25 0-25Q19-25 19-6Q0-12-19-6Z", cherry) +
    flat(
      repeat(5, (i) =>
        el(-13 + 6.5 * i, -13 - (i % 2 ? 5 : 1), 1.25, 1.85, ivory),
      ),
    ) +
    path(
      "M-12-23Q-10-28-3-27L0-32L3-27Q10-28 12-23L5-22L2-18L-2-22L-8-20L-6-23Z",
      sage,
    ) +
    path("M-20-8Q0-14 20-8L20-3Q0-9-20-3Z", blush);
  const leaves = (c) =>
    path("M0-4Q-15-5-13-17Q-1-17 0-4Q0-20 13-20Q15-5 0-4Z", c);
  const plant = (c, base) => leaves(c) + path("M-9-9H9L7 0H-7Z", base);
  const bloom = (x, y, k, c) => at(x, y, blossom(c), k);
  const greenHouse =
    path("M-60-9V-75L0-108L60-75V-9Z", glass) +
    flat(
      path("M-59-74L0-107L59-74Z", "#b6dfd3") +
        path("M-59-10V-55Q-36-74-14-52Q17-82 59-55V-10Z", "#c7e5cf"),
    ) +
    fine(
      path("M0-107L-23-74V-9M0-107L23-74V-9") +
        at(-42, -48, plant(olive, ivory)) +
        at(41, -48, plant(sprout, blush)) +
        at(-41, -11, plant(sage, walnut), 1.18) +
        at(42, -11, plant(olive, ivory)) +
        bloom(40, -68, 0.55, ivory) +
        bloom(-41, -33, 0.57, blush),
    ) +
    rect(-60, -48, 37, 4, teal, 1) +
    rect(23, -48, 37, 4, teal, 1) +
    path("M-20-10V-47C-20-72 20-72 20-47V-10Z", teal) +
    rect(-14, -47, 28, 23, glass, 4) +
    shine(-12, -28, 1.4) +
    path("M0-61V-10") +
    dot(-5, -20, 2.2, honey) +
    dot(5, -20, 2.2, honey) +
    path("M-64-76L0-112L64-76V-71H-64ZM-50-76H50L0-104Z", teal).replace(
      "<path ",
      '<path fill-rule="evenodd" ',
    ) +
    dot(0, -89, 7, ivory) +
    flat(dot(0, -89, 3.6, honey)) +
    shine(-55, -50, 0.92) +
    shine(45, -19, 0.76) +
    rect(-63, -11, 126, 10, olive, 2);
  const bouquet = (c) =>
    fine(
      leaves(olive) +
        bloom(-8, -21, 0.62, c) +
        bloom(7, -21, 0.65, ivory) +
        bloom(0, -29, 0.68, c),
    ) +
    path("M-10-12H10L7 0H-7Z", ivory) +
    flat(rect(-7, -10, 14, 3, sage, 1));
  const rack =
    rect(-51, -43, 8, 42, walnut, 2) +
    rect(43, -43, 8, 42, walnut, 2) +
    rect(-52, -39, 104, 34, teal, 2) +
    flat(rect(-40, -32, 80, 21, glass, 2)) +
    flat(
      repeat(3, (i) => bloom(18 * i - 18, -21, 0.68, [blush, ivory, lilac][i])),
    ) +
    at(-35, -39, bouquet(honey), 0.85) +
    at(0, -39, bouquet(blush)) +
    at(35, -39, bouquet(lilac), 0.85) +
    rect(-58, -41, 116, 7, ivory, 3);
  const daisy =
    repeat(
      8,
      (i) =>
        '<g transform="rotate(' +
        45 * i +
        ' 0 -17)">' +
        el(0, -27, 6.5, 7.5, ivory) +
        "</g>",
    ) +
    dot(0, -17, 9, honey) +
    flat(el(-2, -20, 3, 1.4, ivory));
  const dome =
    path("M-18-6V-23C-18-48 18-48 18-23V-6Z", glass) +
    path("M0-6V-23") +
    flat(at(0, -3, leaves(olive), 0.7)) +
    bloom(0, -24, 0.86, blush) +
    shine(-15, -22, 0.68) +
    rect(-20, -7, 40, 6, walnut, 2);
  const bundle =
    path("M-6-56L9-14M5-56L-11-14M0-54V-11") +
    path("M1-30Q17-37 17-23Q6-20 1-30ZM-2-27Q-19-36-20-22Q-9-18-2-27Z", sage) +
    bloom(-12, -15, 0.88, lilac) +
    bloom(12, -15, 0.88, ivory) +
    bloom(0, -10, 0.9, honey) +
    path("M0-43C-18-57-17-31 0-43C18-57 17-31 0-43Z", blush) +
    dot(0, -43, 3, cherry);
  const lemon =
    el(0, -15, 59, 14, honey) +
    flat(
      el(0, -15, 54, 12.5, ivory) +
        '<g transform="translate(0 -15) scale(1 .222)">' +
        repeat(
          9,
          (i) =>
            '<g transform="rotate(' +
            40 * i +
            ')">' +
            path("M-1-7L-15-46Q0-52 15-46L1-7Z", "#ffdb65") +
            el(0, -34, 2.4, 5.2, "#ffedab") +
            "</g>",
        ) +
        "</g>",
    );
  const straw =
    path("M-18-6Q-18-26 0-26Q18-26 18-6Z", honey) +
    path("M-18-14Q0-18 18-14V-7H-18Z", teal) +
    path("M-28-6Q0-16 28-6Q30 1 17-1Q0-4-17-1Q-30 1-28-6Z", honey) +
    flat(el(13, -12, 4.8, 4.8, ivory) + dot(13, -12, 2.2, blush));
  return {
    87: ["빵집 쇼케이스", "가구", 80, vitrine, 134, 75, 0.86],
    88: ["버터 토스트", "책상", 15, toast, 46, 33, 0.96],
    89: ["식빵 발매트", "러그", 20, breadMat, 120, 32, 1.83],
    90: ["필름 카메라", "선반", 20, camera, 44, 31, 1],
    91: ["긴 사탕 쿠션", "소파", 20, sweet, 52, 24, 0.94],
    92: ["나무 진자시계", "벽", 35, clock, 42, 64, 1],
    93: ["세일러 카디건", "옷", 25, ""],
    94: ["딸기 꼭지 모자", "머리", 20, berry],
    95: ["유리 온실", "가구", 120, greenHouse, 129, 113, 0.81],
    96: ["꽃집 진열대", "가구", 65, rack, 118, 77, 0.85],
    97: ["데이지 방석", "소파", 20, daisy, 38, 36, 0.86],
    98: ["유리돔 꽃장식", "선반", 25, dome, 42, 44, 1],
    99: ["말린 꽃다발", "벽", 15, bundle, 46, 58, 1],
    100: ["레몬 단면 러그", "러그", 25, lemon, 120, 30, 1.83],
    101: ["정원사 작업복", "옷", 25, ""],
    102: ["정원사 밀짚모자", "머리", 25, straw],
  };
}

// Coordinates share the existing floor, shelf and cushion baselines.
function atticPieces() {
  const milk = "#fff5df",
    wool = "#f2d7b4",
    pine = "#dda174",
    bark = "#a36b56",
    jam = "#b85e54",
    apricot = "#ffb991",
    honey = "#ffdb82",
    sage = "#91b89e",
    plum = "#b59ac8",
    latte = "#c38c66";
  const pair = (x, f) => f(-x) + f(x);
  const stitch = (d, c) =>
    '<path d="' + d + '" stroke="' + c + '" stroke-width="1.45" fill="none"/>';
  const bedding =
    rect(-53, -89, 102, 17, milk, 7) +
    rect(-48, -98, 32, 12, "#fffaf1", 6) +
    path("M-13-92H44Q53-92 53-83V-73H-20V-85Q-20-92-13-92Z", apricot) +
    flat(
      repeat(6, (i) => rect(-14 + 11 * i, -91, 4, 16, "#fff4d98c", 1)) +
        rect(-19, -86, 71, 4, "#fff4d989", 1),
    );
  const loft =
    pair(55, (x) => rect(x - 4, -104, 8, 103, pine, 3)) +
    rect(-52, -72, 104, 65, "#ebc095", 3) +
    flat(
      rect(-47, -67, 94, 54, "#f9dfb9", 3) +
        rect(-47, -67, 94, 8, "#cb967041", 2),
    ) +
    bedding +
    rect(-62, -78, 124, 10, pine, 3) +
    fine(
      path("M-47-59Q-12-39 27-60") +
        [-38, -23, -8, 7, 22]
          .map((x, i) =>
            at(
              x,
              [-55, -51, -50, -52, -57][i],
              path("M-6 0H6L0 10Z", [jam, honey, sage, milk, apricot][i]),
            ),
          )
          .join(""),
    ) +
    rect(-46, -26, 83, 18, apricot, 8) +
    path("M-40-25Q-47-41-34-39L-20-36Q-14-34-19-23Z", milk) +
    rect(-49, -16, 98, 10, pine, 3) +
    at(
      7,
      -15,
      flat(el(0, -3, 15, 4, "#b7796166")) +
        rect(-11, -7, 24, 6, sage, 1) +
        rect(-13, -13, 19, 6, milk, 1),
    ) +
    '<g transform="translate(38 -81) rotate(8)">' +
    repeat(5, (i) => rect(-11, 11 + i * 14, 22, 5, wool, 1.5)) +
    pair(12, (x) => rect(x - 3, 0, 6, 81, pine, 2)) +
    "</g>";
  const bear =
    pair(14, (x) => el(x, -28, 6, 6, latte)) +
    flat(pair(14, (x) => el(x, -28, 3.6, 3.6, apricot))) +
    rect(-19, -29, 38, 28, "#e8b683", 13) +
    flat(
      el(0, -10, 8, 6, milk) +
        pair(8, (x) => el(x, -16, 1.6, 1.8, ink)) +
        pair(12, (x) => el(x, -12, 2.6, 1.5, "#ed9787")) +
        el(0, -12, 2.6, 1.7, ink),
    ) +
    fine(path("M0-11V-9Q-2-7-4-9M0-9Q2-7 4-9"));
  const yarn = (x, y, color) =>
    at(
      x,
      y,
      el(0, 0, 10.6, 10.6, color) +
        flat(
          path(
            "M-9-1Q0-1 3 10L6 8Q3-2-8-4ZM-7 4Q-3 4-1 10L1 10Q-2 2-8 2ZM-4-7Q3-3 8-6L6-8Q3-6-2-9Z",
            "#ffffff85",
          ),
        ),
    );
  const basket =
    fine(
      path("M-13-27L4-52M-6-28L-15-51") +
        el(4, -52, 2.3, 2.3, pine) +
        el(-15, -51, 2.3, 2.3, pine),
    ) +
    yarn(0, -34, plum) +
    yarn(-12, -28, apricot) +
    yarn(12, -28, sage) +
    path("M-23-23H23L19-7Q18-1 12-1H-12Q-18-1-19-7Z", pine) +
    flat(
      repeat(2, (i) =>
        repeat(6, (j) => rect(-18 + j * 6, -17 + 7 * i, 4.4, 4, wool, 1)),
      ),
    ) +
    rect(-25, -26, 50, 7, wool, 3);
  const rug =
    el(0, -15, 59, 14, "#c17c62") +
    flat(
      el(0, -15, 56, 12.5, wool) +
        repeat(40, (i) => {
          const t = (i * Math.PI) / 20;
          return at(
            49 * Math.cos(t),
            -15 + 10 * Math.sin(t),
            '<g transform="scale(1 .206) rotate(' +
              9 * i +
              ')">' +
              path("M-4-2Q0-4 4 2Q0 4-4-2Z", i % 2 ? milk : jam) +
              "</g>",
          );
        }) +
        el(0, -15, 41, 7.6, apricot) +
        el(0, -15, 37, 6, milk) +
        el(0, -15, 32, 4.7, wool) +
        repeat(7, (i) =>
          path("M" + (-26 + i * 8) + "-15l3-1.7 3 1.7-3 1.7Z", milk),
        ),
    );
  const chest =
    pair(34, (x) => rect(x - 4, -11, 8, 10, bark, 2)) +
    path("M-43-7V-49L-40-71L-22-60Q0-64 22-60L40-71L43-49V-7Z", pine) +
    flat(
      path("M-38-54L-37-65L-28-59ZM38-54L37-65L28-59Z", "#f9c4a7") +
        pair(15, (x) => el(x, -49, 2.3, 2.6, ink)) +
        pair(22, (x) => el(x, -45, 4, 1.9, apricot)) +
        path("M-3-49H3L0-46Z", ink),
    ) +
    fine(
      path(
        "M0-47Q-4-42-7-46M0-47Q4-42 7-46M-26-48L-33-49M-26-45L-33-43M26-48L33-49M26-45L33-43",
      ),
    ) +
    repeat(
      2,
      (i) =>
        rect(-37, -39 + 15 * i, 74, 14, milk, 3) +
        rect(-7, -35 + 15 * i, 14, 5, pine, 2),
    );
  const photos =
    path("M-52-43Q0-14 52-43") +
    pair(52, (x) => el(x, -43, 2.5, 2.5, bark)) +
    [-32, 0, 32]
      .map((x, i) =>
        at(
          x,
          i === 1 ? -29 : -34,
          '<g transform="rotate(' +
            [8, -4, -9][i] +
            ')">' +
            rect(-11, 0, 22, 25, milk, 1.6) +
            flat(
              rect(-8, 3, 16, 16, [sage, plum, apricot][i], 0.5) +
                path(
                  "M-8 16L-2 9L2 15L5 12L8 16V19H-8Z",
                  i === 1 ? "#8d79aa" : "#64957e",
                ) +
                el(4, 7, 2.5, 2.5, honey),
            ) +
            fine(rect(-2, -4, 4, 9, pine, 1)) +
            "</g>",
        ),
      )
      .join("");
  const cap =
    path("M-2-23L1-30L6-28L2-22Z", bark) +
    path("M-21-9Q-24-19-8-23Q3-27 15-20Q24-15 19-8Q0-5-21-9Z", latte) +
    flat(repeat(3, (i) => el(-8 + i * 7, -17 + (i - 1) ** 2, 1.3, 2, wool))) +
    path("M-20-10Q0-14 20-10L18-4Q0-8-18-4Z", bark);
  return {
    103: ["다락 침대", "가구", 110, loft, 126, 106, 0.94],
    104: ["곰돌이 안방석", "소파", 25, bear, 42, 36, 1],
    105: ["둥근 털실 바구니", "바닥", 20, basket, 52, 56, 0.9],
    106: ["뜨개 타원 러그", "러그", 30, rug, 120, 30, 1.83],
    107: ["고양이 서랍장", "가구", 50, chest, 88, 73, 0.91],
    108: ["창가 사진 줄", "벽", 20, photos, 111, 47, 0.96],
    109: ["떡볶이 코트", "옷", 30, ""],
    110: ["도토리 베레모", "머리", 20, cap],
  };
}

function musicStudioPieces() {
  const walnut = "#a47462",
    dark = "#694f5b",
    oak = "#d4a174",
    chalk = "#fff8e9",
    amber = "#fbd486",
    rose = "#ea988a",
    blue = "#88a7c5",
    leaf = "#7eb7a1",
    foam = "#d4ebd9",
    cocoa = "#bf8161";
  const pair = (x, f) => f(-x) + f(x);
  const piano =
    rect(-60, -83, 120, 74, walnut, 4) +
    rect(-64, -87, 128, 8, oak, 3) +
    rect(-53, -73, 106, 24, cocoa, 2) +
    flat(
      rect(-48, -69, 96, 16, walnut, 1) +
        el(-40, -61, 3, 3, amber) +
        el(40, -61, 3, 3, amber),
    ) +
    path("M-23-52L-26-74Q-11-79 0-72Q11-79 26-74L23-52Z", chalk) +
    fine(path("M0-72V-52")) +
    flat(
      [-19, -14, -9, 6, 11, 16]
        .map((x, i) => rect(x, -68 + (i % 3), 3, 4, i % 2 ? leaf : rose, 0.8))
        .join("") +
        rect(-19, -61, 14, 1.7, "#d2bdac", 0.7) +
        rect(6, -61, 14, 1.7, "#d2bdac", 0.7),
    ) +
    rect(-31, -54, 62, 5, oak, 2) +
    rect(-61, -47, 122, 16, chalk, 2) +
    fine(repeat(20, (i) => path("M" + (-52.25 + i * 5.5) + "-47v16"))) +
    flat(
      repeat(20, (i) =>
        [2, 6].includes(i % 7)
          ? ""
          : rect(-54 + i * 5.5, -47, 3.5, 9, dark, 0.5),
      ),
    ) +
    rect(-64, -32, 128, 7, oak, 2) +
    pair(55, (x) => rect(x - 5, -25, 10, 24, walnut, 1.5)) +
    rect(-17, -14, 34, 8, dark, 2) +
    fine(repeat(3, (i) => rect(i * 10 - 13, -11, 6, 8, amber, 1.5)));
  const desk =
    pair(51, (x) => path("M" + (x - 4) + "-49h8V-2h-8Z", walnut)) +
    rect(-55, -56, 110, 23, walnut, 3) +
    pair(
      26,
      (x) =>
        rect(x - 24, -53, 48, 17, oak, 2) + rect(x - 6, -48, 12, 5, amber, 2),
    ) +
    rect(-62, -61, 124, 9, cocoa, 3) +
    flat(rect(-58, -60, 116, 2, "#ffdda3", 1));
  const bottle =
    path(
      "M-7-24H7V-19Q14-19 14-14V-5Q14-1 10-1H-10Q-14-1-14-5V-14Q-14-19-7-19Z",
      "#cde7ec",
    ) +
    flat(
      rect(-12, -14, 24, 11, "#557298", 2) +
        rect(-7, -13, 14, 8, chalk, 1) +
        el(0, -9, 2, 2, blue),
    ) +
    rect(-9, -26, 18, 6, oak, 1.6) +
    path("M4-24L13-44") +
    path("M8-33Q4-46 21-50Q22-36 8-33Z", leaf) +
    fine(path("M8-33L17-44"));
  const board =
    rect(-46, -57, 92, 56, oak, 4) +
    rect(-41, -52, 82, 46, "#eac690", 1) +
    [
      [-22, -37, -6, blue],
      [14, -37, 5, rose],
      [-17, -18, 4, leaf],
      [22, -17, -6, chalk],
    ]
      .map(([x, y, r, c], i) =>
        at(
          x,
          y,
          '<g transform="rotate(' +
            r +
            ')">' +
            fine(rect(-14, -9, 28, 18, chalk, 1)) +
            flat(
              rect(-12, -7, 24, 14, c, 1) +
                (i === 3
                  ? path("M-11-6L0 2L11-6ZM-9 6L-3 1H3L9 6Z", rose)
                  : el(6, -3, 2.5, 2.5, amber) +
                    path(
                      "M-12 2Q-4-5 1 2T12 1V7H-12Z",
                      i === 2 ? foam : "#668c92",
                    )),
            ) +
            el(0, -8, 1.8, 1.8, i % 2 ? blue : rose) +
            "</g>",
        ),
      )
      .join("");
  const bird = (c) =>
    path("M-17-6L-5-2L-8-16L5-6L11-12L17-8L12-8L6 1L1 5Z", c) +
    fine(path("M-5-2L5-6L1 5Z", "#fff2de"));
  const mobile =
    path("M0-88V-72M-31-65Q0-80 31-65") +
    fine(path("M-28-66V-33M0-72V-7M28-66V-43")) +
    el(0, -73, 4.5, 4.5, oak) +
    [
      [-28, -31, blue],
      [0, -7, rose],
      [28, -42, leaf],
    ]
      .map(([x, y, c], i) =>
        at(
          x,
          y,
          i === 2 ? '<g transform="scale(-1 1)">' + bird(c) + "</g>" : bird(c),
          0.85,
        ),
      )
      .join("") +
    flat(
      el(-28, -53, 3, 3, amber) +
        el(0, -39, 4, 4, amber) +
        el(28, -60, 2.5, 2.5, rose),
    );
  const squares =
    rect(-57, -28, 114, 26, foam, 4) +
    flat(
      repeat(18, (i) => {
        const x = (i % 6) * 18 - 54,
          y = Math.floor(i / 6) * 7.5 - 26.25;
        return (
          rect(
            x,
            y,
            18,
            7.5,
            [
              leaf,
              chalk,
              rose,
              amber,
              blue,
              foam,
              amber,
              rose,
              leaf,
              chalk,
              foam,
              blue,
              blue,
              foam,
              chalk,
              rose,
              leaf,
              amber,
            ][i],
            0.35,
          ) +
          (i % 2
            ? path("M" + x + " " + y + "h18l-9 7.5Z", "#ffffff9e")
            : path(
                "M" + (x + 9) + " " + (y + 0.5) + "l7 3.2-7 3.2-7-3.2Z",
                "#ffffff85",
              ))
        );
      }),
    );
  const teacup =
    path("M11-19Q27-22 21-12Q19-9 12-10", chalk) +
    path("M-16-20H16L13-11Q10-4 0-4Q-10-4-13-11Z", foam) +
    el(0, -20, 16, 4.5, walnut) +
    flat(el(-4, -21, 7, 1.4, "#edbf93") + el(0, -13, 2.4, 2.4, rose)) +
    path("M-19-7Q0-4 19-7L15-3H-15Z", leaf);
  return {
    111: ["업라이트 피아노", "가구", 90, piano, 130, 88, 0.9],
    112: ["월넛 책상", "가구", 45, desk, 126, 63, 1],
    113: ["유리 잉크병", "책상", 10, bottle, 46, 52, 0.88],
    114: ["여행 엽서판", "벽", 20, board, 94, 59, 1],
    115: ["종이학 모빌", "천장", 25, mobile, 90, 88, 0.84],
    116: ["패치워크 러그", "러그", 35, squares, 116, 30, 1.83],
    117: ["포켓 데님 재킷", "옷", 30, ""],
    118: ["작은 찻잔 모자", "머리", 25, teacup],
  };
}

function seasidePieces() {
  const cloud = "#fffaf0",
    mist = "#d7ecfa",
    blue = "#739fc7",
    sea = "#96d6d0",
    teal = "#519897",
    lilac = "#c2b6e9",
    sun = "#ffdf83",
    pink = "#ffc8bd",
    peach = "#eb9483",
    wood = "#e9bc89",
    drift = "#c18f70";
  const both = (x, f) => f(-x) + f(x);
  const shell = (c) =>
    path(
      "M0 0Q-22-9-17-17Q-16-20-12-20Q-10-27-4-25Q0-30 4-25Q10-27 12-20Q16-20 17-17Q22-9 0 0Z",
      c,
    ) + fine(path("M0-1L-12-20M0-1L-4-25M0-1L4-25M0-1L12-20"));
  const sofa =
    both(51, (x) => rect(x - 5, -15, 10, 14, drift, 2)) +
    path(
      "M-58-15Q-78-52-52-55Q-46-72-24-66Q0-85 24-66Q46-72 52-55Q78-52 58-15Z",
      mist,
    ) +
    fine(
      path(
        "M-52-55Q-43-53-31-29M-24-66Q-14-61-11-28M52-55Q43-53 31-29M24-66Q14-61 11-28",
      ),
    ) +
    rect(-61, -22, 122, 16, blue, 7) +
    rect(-59, -25, 118, 12, cloud, 6) +
    both(
      57,
      (x) =>
        rect(x - 11, -33, 22, 27, sea, 10) +
        flat(el(x - 1, -28, 6, 2, "#d7fff4")),
    );
  const cart =
    both(
      44,
      (x) =>
        el(x, -7, 6, 6, blue) +
        flat(el(x, -7, 2, 2, cloud)) +
        rect(x - 3, -57, 6, 44, wood, 1),
    ) +
    rect(-52, -22, 104, 9, drift, 3) +
    fine(
      rect(-33, -30, 36, 8, sea, 2) +
        rect(-31, -37, 30, 7, pink, 2) +
        path("M14-36L31-36L28-22H17Z", cloud) +
        flat(rect(15, -34, 15, 3, teal, 0)),
    ) +
    path("M45-56L59-56V-68H71") +
    rect(62, -71, 11, 6, blue, 2) +
    rect(-54, -61, 109, 9, wood, 3) +
    flat(rect(-48, -59, 97, 2, "#ffdeac", 0.6));
  const chandelier =
    path("M0-88V-65M-32-53Q0-81 32-53") +
    el(0, -66, 4.5, 4.5, wood) +
    fine(path("M-28-56V-22M28-56V-22M0-65V-3")) +
    [
      [-28, -25, pink],
      [0, -5, sea],
      [28, -25, lilac],
    ]
      .map(
        ([x, y, c]) => at(x, y, shell(c), 0.76) + el(x, y + 1, 3.6, 3.6, cloud),
      )
      .join("") +
    flat(
      el(-28, -52, 3, 3, sea) +
        el(28, -52, 3, 3, pink) +
        el(0, -43, 5, 5, sun) +
        el(0, -34, 2.7, 2.7, wood),
    );
  const pebbles = [
    [-46, -14, 12, 7, teal],
    [-28, -23, 16, 5, cloud],
    [-23, -9, 17, 7, mist],
    [1, -20, 12, 7, sea],
    [7, -7, 12, 5, wood],
    [25, -23, 10, 5, blue],
    [32, -11, 11, 7, pink],
    [48, -19, 10, 6, cloud],
  ]
    .map(
      ([x, y, rx, ry, c]) =>
        el(x, y, rx, ry, c) +
        flat(
          el(x - rx * 0.18, y - ry * 0.41, rx * 0.45, ry * 0.18, "#ffffff95"),
        ),
    )
    .join("");
  const boots =
    path("M8-45L14-65Q12-74 6-67") +
    path("M10-25L-3-53L11-50L22-48L18-25Z", pink) +
    fine(path("M11-50L14-30M-3-53L9-30")) +
    path("M-2-30H24L21-1H1Z", mist) +
    rect(-3, -34, 28, 7, blue, 3) +
    flat(rect(6, -24, 3, 16, cloud, 1)) +
    [-13, -2]
      .map((x, i) =>
        at(
          x,
          i ? -1 : -4,
          path("M-4-25H7L6-5Q6 0 1 0H-11Q-14-8-5-9Z", sun) +
            rect(-5, -26, 13, 5, peach, 1.5) +
            flat(rect(-10, -4, 15, 2, cloud, 0.8)),
        ),
      )
      .join("");
  const chime =
    path("M0-88V-69M0-49V-30") +
    path("M-15-45Q-15-69 0-69Q15-69 15-45Z", mist) +
    flat(
      path("M-13-52Q-7-56 0-52T13-52V-46H-13Z", sea) +
        el(-7, -59, 2, 4, cloud) +
        el(5, -61, 3, 3, pink),
    ) +
    el(0, -45, 15, 2.6, cloud) +
    el(0, -41, 3, 3, peach) +
    path("M-5-32L5-31Q12-21 2-2L-8-4Q1-18-5-32Z", cloud) +
    flat(path("M-2-23Q5-28 5-20Q0-15-2-23ZM-1-21L-3-17L2-18Z", blue));
  const wedge =
    path("M-17-9Q-8-33 15-20L0-4Z", sun) +
    flat(
      path("M-13-11Q-4-28 11-19L0-7Z", cloud) +
        path(
          "M-11-12Q-9-16-7-17L-2-9ZM-5-18Q-1-21 3-20L0-10ZM5-20L9-19L2-10Z",
          "#f5c642",
        ),
    ) +
    path("M0-5Q7-12 15-5Q8 1 0-5Z", teal);
  return {
    119: ["조개 소파", "가구", 65, sofa, 140, 78, 1],
    120: ["바퀴 달린 찻상", "가구", 45, cart, 148, 72, 1],
    121: ["조개 샹들리에", "천장", 60, chandelier, 84, 90, 1],
    122: ["조약돌 매트", "러그", 25, pebbles, 120, 30, 1.83],
    123: ["장화와 우산꽂이", "바닥", 30, boots, 54, 72, 0.84],
    124: ["유리 풍경", "천장", 20, chime, 32, 88, 0.94],
    125: ["수박 줄무늬 티", "옷", 15, ""],
    126: ["레몬 조각 핀", "머리", 10, wedge],
  };
}

function starryPieces() {
  const lilac = "#b8abdf",
    velvet = "#706ca1",
    night = "#504e7d",
    lilypad = "#cfe0f6",
    light = "#fff4d1",
    rose = "#f5c8cf",
    ice = "#f8f6ff",
    brass = "#f4bf74",
    gold = "#ffe497",
    sky = "#829dc3";
  const both = (x, f) => f(-x) + f(x);
  const twinkle = (x, y, k = 1, c = gold) =>
    at(
      x,
      y,
      path("M0-6L1.8-1.6L6 0L1.8 1.6L0 6L-1.8 1.6L-6 0L-1.8-1.6Z", c),
      k,
    );
  const bed =
    both(52, (x) => rect(x - 3, -90, 6, 89, brass, 2)) +
    rect(-56, -47, 112, 32, velvet, 10) +
    rect(-56, -32, 112, 17, ice, 8) +
    rect(-43, -43, 33, 17, light, 7) +
    rect(-5, -43, 33, 17, rose, 7) +
    rect(-54, -30, 108, 18, lilac, 5) +
    rect(-59, -17, 118, 9, sky, 3) +
    flat(
      repeat(6, (i) =>
        twinkle(-34 + i * 14, -23 + (i % 2 ? 2 : -1), 0.48, ice),
      ),
    ) +
    both(
      1,
      (d) =>
        '<g transform="scale(' +
        d +
        ' 1)">' +
        path(
          "M31-81Q31-54 45-44Q37-33 39-12Q48-7 59-11Q63-28 55-44L58-84Z",
          lilypad,
        ) +
        fine(path("M42-75Q41-56 50-43L47-18")) +
        rect(43, -46, 14, 5, brass, 2) +
        "</g>",
    ) +
    path(
      "M-61-79Q-45-89-10-101Q0-106 10-101Q40-91 61-79V-71Q48-61 31-72Q15-60 0-72Q-16-60-31-72Q-48-61-61-71Z",
      velvet,
    ) +
    fine(path("M-59-79Q0-72 59-79")) +
    flat(twinkle(0, -90, 1) + both(24, (x) => twinkle(x, -84, 0.55, ice))) +
    fine(both(30, (x) => path("M" + x + "-71v9") + twinkle(x, -59, 0.78))) +
    el(0, -105, 4, 4, brass);
  const bench =
    both(48, (x) => path("M" + (x - 3) + "-22h7l-1 21h-6Z", brass)) +
    rect(-58, -23, 116, 10, brass, 2) +
    rect(-57, -34, 114, 13, rose, 6) +
    rect(-38, -53, 30, 20, lilac, 5) +
    path("M3-35Q-3-48 5-53L24-56Q31-55 34-36Z", light) +
    fine(
      both(
        53,
        (x) => rect(x - 3, -44, 6, 25, brass, 2) + el(x, -45, 4, 4, gold),
      ),
    ) +
    flat(twinkle(-23, -43, 1, ice) + twinkle(16, -46, 0.76, brass));
  const phases =
    path("M-46-43Q0-19 46-43") +
    both(46, (x) => el(x, -43, 2, 2, brass)) +
    repeat(5, (i) =>
      at(
        (i - 2) * 19,
        [-38, -33, -31, -33, -38][i],
        path("M0 0V9") +
          el(0, 15, 7.7, 7.7, i === 2 ? gold : velvet) +
          (i === 2
            ? flat(twinkle(-1, 14, 0.7, ice))
            : '<g transform="scale(' +
              (i < 2 ? 1 : -1) +
              ' 1)">' +
              flat(
                path(
                  i === 0 || i === 4
                    ? "M-2 8Q-11 15-2 22Q5 16-2 8"
                    : "M0 8A7 7 0 0 0 0 22Z",
                  light,
                ),
              ) +
              "</g>"),
      ),
    ) +
    fine(twinkle(0, -4, 0.57));
  const lamp =
    path("M0-88V-62") +
    rect(-7, -63, 14, 10, brass, 2) +
    path("M-25-26Q-23-57 0-57Q23-57 25-26Z", night) +
    flat(
      twinkle(-12, -37, 0.72, ice) +
        twinkle(2, -46, 1) +
        twinkle(13, -35, 0.7, light) +
        el(-2, -33, 1.5, 1.5, ice),
    ) +
    el(0, -25, 25, 5, light) +
    fine(path("M0-24V-11") + twinkle(0, -8, 1.1)) +
    flat(
      both(25, (x) => twinkle(x, -11, 0.65, brass)) +
        both(31, (x) => twinkle(x, -44, 0.5, brass)),
    );
  const points = [
    [-43, -17],
    [-29, -22],
    [-13, -18],
    [-4, -13],
    [11, -20],
    [29, -19],
    [42, -14],
  ];
  const rug =
    el(0, -15, 60, 14.5, lilac) +
    fine(el(0, -15, 56, 12.4, night)) +
    '<path stroke="#d8d0ed" stroke-width=".8" d="M' +
    points.map((p) => p.join(" ")).join("L") +
    '"/>' +
    flat(
      points
        .map(([x, y], i) =>
          twinkle(x, y, i % 2 ? 0.75 : 0.43, i % 2 ? gold : ice),
        )
        .join("") +
        repeat(12, (i) =>
          el(-33 + 6 * i, -8 + Math.cos(i) * 1.5, 0.63, 0.63, ice),
        ),
    );
  const band =
    path("M-19-4Q0-30 19-4L20-10Q0-34-20-10Z", lilac) +
    path("M-13-31Q1-36 12-19Q-4-26-13-24Z", rose) +
    fine(twinkle(-12, -25, 1.24, light) + twinkle(9, -19, 1.85, gold));
  return {
    127: ["별자리 캐노피 침대", "가구", 100, bed, 124, 110, 0.96],
    128: ["창가 긴 의자", "가구", 45, bench, 118, 57, 1],
    129: ["달의 위상 장식", "벽", 25, phases, 98, 46, 1],
    130: ["별자리 투영등", "천장", 80, lamp, 72, 88, 1],
    131: ["별자리 원형 러그", "러그", 45, rug, 122, 31, 1.84],
    132: ["달빛 자수 예복", "옷", 45, ""],
    133: ["별똥별 머리띠", "머리", 30, band],
  };
}

function sewingPieces() {
  const oak = "#c68b68",
    maple = "#eaba88",
    milk = "#fff2dd",
    berry = "#aa5367",
    pink = "#ef9a9a",
    blush = "#ffccbd",
    blue = "#93bbca",
    green = "#83b298",
    gold = "#f6c968",
    dark = "#835971";
  const pair = (x, f) => f(-x) + f(x);
  const spool = (x, y, c) =>
    at(
      x,
      y,
      rect(-5, -14, 10, 12, c, 1) +
        rect(-7, -16, 14, 3, milk, 1) +
        rect(-7, -3, 14, 3, milk, 1) +
        fine(path("M-4-9L4-11M-4-6L4-8")),
    );
  const table =
    pair(49, (x) => rect(x - 4, -56, 8, 55, oak, 2)) +
    rect(-53, -53, 106, 11, maple, 2) +
    rect(14, -50, 39, 42, oak, 2) +
    repeat(
      2,
      (i) =>
        rect(17, -47 + 18 * i, 33, 17, maple, 2) +
        el(33, -39 + i * 18, 2, 2, milk),
    ) +
    path("M-46-51H4V-19Q-10-13-21-19T-46-19Z", blue) +
    flat(repeat(4, (i) => rect(-41 + i * 11, -50, 3, 30, "#d3ecec", 1))) +
    fine(path("M-43-24Q-33-20-21-24T1-24")) +
    rect(-60, -61, 120, 9, maple, 3);
  const craft =
    pair(44, (x) => path("M" + (x - 4) + "-34h8l2 33h-7Z", oak)) +
    rect(-47, -35, 94, 20, maple, 3) +
    rect(-51, -40, 102, 7, oak, 2) +
    rect(-30, -21, 60, 13, berry, 2) +
    flat(repeat(6, (i) => rect(-26 + i * 9, -17, 6, 5, blush, 1))) +
    rect(6, -93, 6, 53, oak, 2) +
    el(9, -70, 29, 29, maple) +
    el(9, -70, 25, 25, milk) +
    rect(4, -103, 10, 6, oak, 1) +
    flat(
      path(
        "M7-50Q9-70 25-76Q22-65 13-64Q25-62 24-57Q12-56 7-50M6-54Q-8-54-9-67Q1-68 6-54",
        green,
      ) +
        repeat(6, (i) =>
          el(
            5 + 7 * Math.cos(i * 1.047),
            -77 + 7 * Math.sin(i * 1.047),
            4,
            4,
            pink,
          ),
        ) +
        el(5, -77, 4, 4, gold),
    ) +
    fine(spool(-39, -41, blue) + spool(-23, -41, berry));
  const sofa =
    pair(47, (x) => rect(x - 5, -14, 10, 13, oak, 2)) +
    path("M-62-22Q-71-73 0-73Q71-73 62-22Z", pink) +
    fine(path("M-37-65Q-28-57-24-33M37-65Q28-57 24-33M0-72V-32")) +
    rect(-55, -23, 110, 14, berry, 6) +
    rect(-53, -32, 106, 17, blush, 7) +
    pair(
      56,
      (x) =>
        rect(x - 11, -39, 22, 29, pink, 10) + flat(el(x - 1, -33, 6, 2, blush)),
    );
  const picture =
    rect(-46, -63, 92, 62, oak, 4) +
    rect(-42, -59, 84, 54, milk, 2) +
    flat(
      rect(-37, -54, 74, 44, "#cef0ef", 2) +
        el(20, -43, 6, 6, gold) +
        path("M-37-33Q-23-52 0-34Q18-22 37-38V-10H-37Z", green) +
        path("M-37-19Q7-36 37-22V-10H-37Z", "#bad094") +
        path("M-11-10Q11-20 4-28Q24-18 9-10Z", milk),
    ) +
    fine(
      rect(-22, -35, 14, 12, milk, 1) + path("M-26-35L-15-45L-4-35Z", berry),
    ) +
    flat(
      repeat(6, (i) =>
        at(
          16 + 7 * (i % 3),
          -14 - Math.floor(i / 3) * 6,
          path("M-2-2L2 2M-2 2L2-2").replace("fill=", 'stroke="#fff7ea" fill='),
        ),
      ),
    );
  const stamp =
    rect(-58, -28, 116, 27, milk, 1) +
    flat(
      repeat(18, (i) =>
        pair(12, (y) => el(-55 + i * 6.5, -14 + y, 2, 1.4, blush)),
      ) + rect(-54, -24, 108, 19, pink, 1),
    ) +
    fine(path("M-28-22H27V-7H-28Z", milk) + path("M-28-22L0-11L27-22")) +
    flat(path("M0-9C-18-14-6-22 0-17C7-22 17-14 0-9", berry));
  const lily =
    path("M-12-5Q-10-33 12-25") +
    path("M-9-6Q-27-14-19-27Q-6-20-9-6Z", green) +
    path("M-7-12Q-6-24 3-19L9-11Q5-5 0-10Q-2-6-7-12", milk) +
    path("M5-21Q8-32 15-24L20-17Q15-11 12-16Q6-10 5-21", milk);
  return {
    134: ["수선 작업대", "가구", 55, table, 122, 62, 1],
    135: ["자수 공방", "가구", 65, craft, 106, 104, 1],
    136: ["둥근 등받이 소파", "가구", 50, sofa, 136, 74, 1],
    137: ["산책길 자수 액자", "벽", 25, picture, 94, 64, 1],
    138: ["우표 러그", "러그", 25, stamp, 118, 29, 1.8],
    139: ["체크 케이프", "옷", 25, ""],
    140: ["은방울꽃 핀", "머리", 15, lily],
  };
}

function grovePieces() {
  const bark = "#97634b",
    oak = "#ce9161",
    ash = "#edbe87",
    pine = "#6c9681",
    moss = "#a6c287",
    linen = "#fff1d2",
    clay = "#d37960",
    lake = "#619399",
    sun = "#ffd580",
    teal = "#356a76";
  const pair = (x, f) => f(-x) + f(x);
  const log = (x, y, w) =>
    rect(x, y, w, 11, oak, 5) +
    fine(el(x + 5, y + 5.5, 4, 5, ash) + el(x + 5, y + 5.5, 1.5, 2, bark)) +
    flat(
      rect(x + 13, y + 3, w * 0.3, 1.5, ash, 0.6) +
        rect(x + w * 0.6, y + 6, w * 0.27, 1.4, bark, 0.6),
    );
  const bed =
    pair(51, (x) => rect(x - 4, -36, 8, 35, bark, 1)) +
    rect(-58, -60, 12, 48, oak, 3) +
    el(-52, -60, 6, 3, ash) +
    rect(-52, -39, 104, 24, linen, 7) +
    path("M-48-40Q-53-57-41-54L-21-50Q-15-47-21-39Z", linen) +
    path("M-8-19V-37Q-8-45 1-45H44Q55-45 55-32V-19Z", pine) +
    flat(
      repeat(4, (i) =>
        at(i * 13 + 4, -30, path("M-5 0L-1-5H-4L0-11L4-5H2L6 0Z", moss)),
      ),
    ) +
    log(-60, -21, 120) +
    rect(47, -35, 10, 28, oak, 4) +
    el(52, -35, 5, 3, ash);
  const covers = [pine, clay, sun, linen, lake, ash];
  const books =
    rect(-54, -124, 108, 122, bark, 3) +
    rect(-58, -126, 116, 8, oak, 2) +
    repeat(4, (j) =>
      at(
        0,
        -13 - 27 * j,
        repeat(11, (i) => {
          let h = 15 + ((i * 7 + j * 4) % 9);
          let col = covers[(i * 5 + j) % 6];
          return at(
            -49 + i * 9,
            0,
            fine(rect(0, -h, 8.5, h, col, 1)) +
              flat(
                rect(2, -h + 4, 4.5, 1.8, linen, 0) +
                  rect(2, -4, 4.5, 1.4, bark, 0),
              ),
          );
        }) + rect(-53, 0, 106, 5, oak, 1.5),
      ),
    ) +
    pair(51, (x) => rect(x - 3, -118, 6, 114, oak, 2)) +
    '<g transform="translate(12 -98) skewX(12)">' +
    repeat(6, (i) => rect(0, 9 + i * 14, 26, 5, ash, 1)) +
    pair(14, (x) => rect(10 + x, -2, 6, 98, ash, 2)) +
    "</g>";
  const bunny =
    pair(27, (x) => path("M" + (x - 3) + "-32h6l5 24h-7Z", oak)) +
    path("M-46-16Q0 2 46-16L45-9Q0 11-45-9Z", ash) +
    pair(
      10,
      (x) => el(x, -77, 8, 21, linen) + flat(el(x, -77, 3.4, 15, "#f6b9a5")),
    ) +
    rect(-34, -70, 68, 48, linen, 21) +
    flat(
      pair(
        11,
        (x) => el(x, -54, 2, 2, ink) + el(x * 1.5, -49, 4, 2, "#f2a090"),
      ) + el(0, -50, 3, 1.8, bark),
    ) +
    fine(path("M0-49q-1 5-5 2M0-49q1 5 5 2")) +
    rect(-37, -40, 74, 20, moss, 9) +
    rect(-38, -26, 76, 8, oak, 3) +
    pair(34, (x) => rect(x - 6, -49, 12, 27, ash, 5));
  const wave =
    pair(39, (x) => rect(x - 4, -6, 8, 13, oak, 2)) +
    path(
      "M-56-11H56V-5Q49 7 38-2Q28 7 19-2Q10 7 0-2Q-10 7-19-2Q-28 7-38-2Q-49 7-56-5Z",
      pine,
    ) +
    rect(-56, -11, 112, 6, ash, 2);
  const pool =
    path(
      "M-56-12Q-63-23-30-25Q-9-32 14-26C29-26 65-25 57-13Q54-5 27-5Q0 3-21-3Q-50-1-56-12Z",
      teal,
    ) +
    flat(
      el(0, -15, 53, 11, lake) +
        el(0, -14, 40, 8, "#8bc6bd") +
        el(-10, -17, 5, 4.5, linen) +
        el(-8, -18.4, 4, 3.5, "#8bc6bd") +
        path("M-32-8a9 3 0 1 1 0-2l-7 1Z", moss) +
        path("M40-17a10 4 0 1 1 0-2l-8 1Z", moss) +
        repeat(4, (i) =>
          rect(-16 + 5 * (i % 2), -12 + i * 1.5, 12 - i * 2, 0.8, linen, 0.4),
        ) +
        path("M24-18Q21-22 28-21L30-24L32-21Q39-22 36-18Z", "#ffd4d6") +
        repeat(5, (i) =>
          el(-30 + i * 13, -19 + 4 * Math.cos(i * 2), 1.5, 0.7, linen),
        ),
    );
  const leaf =
    path(
      "M0-5L-13-5L-10-10L-20-18L-11-17L-13-25L-5-20L0-32L5-20L13-25L11-17L20-18L10-10L13-5Z",
      clay,
    ) + path("M0-1V-23M0-9L-10-15M0-9L10-15");
  return {
    141: ["통나무 침대", "가구", 60, bed, 122, 64, 1],
    142: ["사다리 도서관", "가구", 100, books, 118, 127, 0.95],
    143: ["토끼 흔들의자", "가구", 55, bunny, 96, 100, 0.95],
    144: ["물결 벽 선반", "벽", 25, wave, 114, 18, 1],
    145: ["달빛 연못 러그", "러그", 45, pool, 122, 31, 1.84],
    146: ["도토리 망토", "옷", 30, ""],
    147: ["빨간 단풍잎", "머리", 10, leaf],
  };
}

function snowPieces() {
  const spruce = "#4d8479",
    clay = "#c56e61",
    pink = "#da9283",
    red = "#a34755",
    milk = "#fff3d9",
    sky = "#a4cedd",
    snow = "#fffaff",
    twilight = "#58628c",
    pine = "#54859a",
    oak = "#c88c69",
    coal = "#60475e",
    gold = "#f8c45e";
  const pair = (x, f) => f(-x) + f(x);
  const screen =
    pair(52, (x) => rect(x - 4, -28, 8, 27, oak, 2)) +
    rect(-63, -110, 126, 101, coal, 5) +
    rect(-57, -105, 114, 78, twilight, 1) +
    flat(
      el(19, -76, 12, 12, milk) +
        el(15, -80, 10, 10, twilight) +
        repeat(13, (i) =>
          el(
            -39 + 6 * i,
            -91 + ((i * 17) % 29),
            i % 2 ? 1.2 : 0.85,
            i % 2 ? 1.2 : 0.85,
            snow,
          ),
        ) +
        path("M-56-44Q-22-62 6-48T56-52V-28H-56Z", sky) +
        path("M-56-32Q-1-50 56-36V-28H-56Z", snow),
    ) +
    fine(
      at(
        -9,
        -44,
        rect(-9, -11, 18, 12, milk, 1) +
          path("M-13-10L0-21L13-10Z", clay) +
          rect(-3, -8, 6, 9, oak, 1),
      ),
    ) +
    flat(
      pair(28, (x) =>
        at(
          x,
          -38,
          path("M-9 0L-3-10H-6L-2-17H-4L0-26L5-16H2L7-8H4L9 0Z", spruce),
        ),
      ),
    ) +
    pair(
      1,
      (d) =>
        '<g transform="scale(' +
        d +
        ' 1)">' +
        path("M55-103V-27H39Q35-40 47-57Q26-70 16-103Z", red) +
        flat(path("M50-60Q37-76 34-102H43Q41-84 50-60", clay)) +
        rect(45, -61, 12, 5, gold, 2) +
        "</g>",
    ) +
    rect(-64, -113, 128, 7, oak, 2) +
    repeat(5, (i) =>
      at(i * 24 - 48, -103, path("M-12-3V1Q0 17 12 1V-3Z", red)),
    ) +
    flat(repeat(9, (i) => el(i * 13 - 52, -18, 2.4, 2.4, gold)));
  const fireplace =
    rect(-50, -63, 100, 58, pink, 2) +
    fine(
      repeat(3, (i) =>
        at(0, -53 + 16 * i, path("M-49 0H49M-39 0V-10M39 0V-10")),
      ),
    ) +
    path("M-31-10V-34A31 23 0 0 1 31-34V-10Z", milk) +
    path("M-25-10V-34A25 17 0 0 1 25-34V-10Z", coal) +
    flat(
      path(
        "M-15-14Q-22-25-10-34Q-7-24-6-27Q1-32-1-44Q11-38 9-28L15-32Q23-15 7-13Z",
        "#f7804f",
      ) + path("M-9-15Q-9-24-2-24L-2-31Q12-20 5-15Z", gold),
    ) +
    rect(-21, -17, 42, 7, oak, 3) +
    rect(-56, -10, 112, 9, milk, 2) +
    rect(-55, -70, 110, 10, oak, 2) +
    fine(
      pair(
        38,
        (x) =>
          rect(x - 5, -83, 10, 13, milk, 1) +
          path("M" + x + "-83q-5-2 0-10q5 8 0 10Z", gold),
      ),
    ) +
    el(0, -69, 14, 14, spruce) +
    el(0, -69, 7, 7, oak) +
    flat(pair(6, (x) => el(x, -61, 3, 3, red)) + el(0, -60, 3, 3, pink));
  const cabinet =
    pair(40, (x) => rect(x - 4, -19, 8, 18, oak, 1)) +
    rect(-48, -92, 96, 82, spruce, 4) +
    rect(-51, -96, 102, 8, oak, 3) +
    pair(21, (x) =>
      at(
        x,
        0,
        rect(-19, -84, 38, 69, sky, 3) +
          flat(
            path("M-17-56L10-82H17V-76L-17-42Z", "#ffffff50") +
              repeat(2, (i) => rect(-18, -63 + i * 22, 36, 3, milk, 0)),
          ) +
          fine(
            repeat(3, (i) =>
              at(
                0,
                -64 + i * 22,
                path(
                  "M-10-10H7Q8 0 4 0H-6Q-9 0-10-10Z",
                  [milk, pink, gold][i],
                ) + path("M7-8Q16-10 9-3L7-3"),
              ),
            ),
          ),
      ),
    ) +
    pair(5, (x) => el(x, -45, 2.2, 2.2, gold));
  const rug =
    rect(-59, -29, 118, 28, coal, 4) +
    flat(
      rect(-57, -27, 114, 24, milk, 3) +
        repeat(8, (i) =>
          at(
            -49 + i * 14,
            -15,
            path("M-6 0L0-10L6 0L0 10Z", [clay, twilight, spruce, oak][i % 4]) +
              path("M-3 0L0-4L3 0L0 4Z", milk),
          ),
        ) +
        repeat(7, (i) =>
          at(
            -42 + i * 14,
            -15,
            pair(8, (y) => path("M-4 " + y + "l4-3 4 3-4 3Z", sky)),
          ),
        ),
    );
  const muffs =
    path("M-24-8Q-24-34 0-34Q24-34 24-8L20-8Q19-29 0-29Q-19-29-20-8Z", red) +
    pair(22, (x) => el(x, -8, 8, 10, milk) + flat(el(x, -8, 4.5, 6, pink)));
  return {
    148: ["미니 영화관", "가구", 95, screen, 130, 114, 1],
    149: ["벽난로", "가구", 85, fireplace, 114, 94, 1],
    150: ["유리문 찬장", "가구", 55, cabinet, 104, 98, 0.98],
    151: ["타일 모자이크 러그", "러그", 35, rug, 120, 30, 1.84],
    152: ["패딩 조끼", "옷", 20, ""],
    153: ["구름 솜옷", "옷", 25, ""],
    154: ["복슬 귀마개", "머리", 20, muffs],
  };
}

// Independent shop previews. The actual room, inventory and wallet never take
// on a display layout. Each set pairs the new pieces with items from the original shop.
function newDisplays() {
  return [
    {
      title: "소다 다방",
      route: "#new",
      ids: [63, 55, 70, 69, 59, 61, 74, 76],
      gesture: 1,
      hat: 76,
      coat: 74,
      layout: design(2, "#ebbd95", 0, [
        -1,
        70,
        63,
        55,
        [15, 2],
        16,
        61,
        0,
        [69, 1],
        59,
        26,
        34,
        29,
      ]),
    },
    {
      title: "작은 문구점",
      route: "#paper",
      ids: [65, 66, 58, 60, 67, 72, 73, 77],
      gesture: 2,
      hat: 77,
      coat: 73,
      layout: design(1, "#eccbb0", 2, [
        -1,
        72,
        66,
        [65, 2],
        16,
        60,
        3,
        [67, 0],
        35,
        58,
        21,
        [4, 0],
        [27, 4],
      ]),
    },
    {
      title: "꽃잠 정원",
      route: "#garden",
      ids: [64, 56, 57, 68, 71, 62, 75, 78],
      gesture: 0,
      hat: 78,
      coat: 75,
      layout: design(0, "#f2d5c1", 1, [
        -1,
        71,
        64,
        [8, 2],
        56,
        57,
        [68, 1],
        [20, 1],
        [29, 0],
        [62, 5],
        [16, 2],
        0,
        25,
      ]),
    },
    {
      title: "달빛 서재",
      route: "#study",
      ids: [79, 80, 81, 82, 83, 84, 85, 86],
      gesture: 2,
      hat: 86,
      coat: 73,
      layout: design(10, "#dcc3b9", 0, [
        [-1, 2],
        85,
        [79, 0],
        [8, 1],
        [81, 1],
        [65, 2],
        [83, 1],
        [58, 0],
        [16, 1],
        84,
        0,
        [82, 0],
        [35, 0],
        [80, 0],
      ]),
    },
    {
      title: "동네 빵집",
      route: "#bakery",
      ids: [87, 88, 89, 90, 91, 92, 93, 94],
      gesture: 0,
      hat: 94,
      coat: 93,
      layout: design(2, "#edcfab", 3, [
        [-1, 2],
        89,
        [87, 0],
        [5, 1],
        [65, 2],
        [91, 0],
        55,
        [88, 0],
        [59, 1],
        [16, 1],
        90,
        3,
        [92, 0],
        [69, 0],
      ]),
    },
    {
      title: "작은 온실",
      route: "#greenhouse",
      ids: [95, 96, 97, 98, 99, 100, 101, 102],
      gesture: 2,
      hat: 102,
      coat: 101,
      layout: design(1, "#f2d5c1", 0, [
        [-1, 2],
        100,
        [96, 0],
        [95, 1],
        [63, 2],
        [97, 1],
        [16, 2],
        98,
        0,
        [99, 0],
        [29, 0],
      ]),
    },
    {
      title: "포근한 다락방",
      route: "#attic",
      ids: [103, 104, 105, 106, 107, 108, 109, 110],
      gesture: 5,
      hat: 110,
      coat: 109,
      layout: design(2, "#deb78c", 4, [
        [-1, 2],
        106,
        [107, 0],
        [103, 1],
        [1, 2],
        [104, 1],
        [105, 0],
        [108, 2],
        [69, 1],
      ]),
    },
    {
      title: "취미 작업실",
      route: "#studio",
      ids: [111, 112, 113, 114, 115, 116, 117, 118],
      gesture: 1,
      hat: 118,
      coat: 117,
      layout: design(1, "#ecc9a6", 0, [
        [-1, 1],
        116,
        [66, 2],
        [111, 1],
        [112, 0],
        [113, 1],
        58,
        [114, 2],
        [115, 1],
        [22, 5],
      ]),
    },
    {
      title: "바닷가 별장",
      route: "#seaside",
      ids: [119, 120, 121, 122, 123, 124, 125, 126],
      gesture: 2,
      hat: 126,
      coat: 125,
      layout: design(6, "#fbebdb", 3, [
        [-1, 2],
        122,
        [120, 0],
        [119, 1],
        [121, 2],
        [123, 5],
        [124, 1],
        [59, 0],
        [21, 1],
        [7, 0],
        [16, 2],
        23,
        0,
      ]),
    },
    {
      title: "별빛 침실",
      route: "#starry",
      ids: [127, 128, 129, 130, 131, 132, 133],
      gesture: 4,
      coat: 132,
      hat: 133,
      layout: design(10, "#c8bad7", 0, [
        [-1, 1],
        131,
        [128, 0],
        [127, 1],
        [66, 2],
        [129, 2],
        [130, 1],
        [105, 0],
      ]),
    },
    {
      title: "바느질 공방",
      route: "#sewing",
      ids: [134, 135, 136, 137, 138, 139, 140],
      gesture: 1,
      coat: 139,
      hat: 140,
      layout: design(0, "#edcfab", 0, [
        [-1, 1],
        138,
        [136, 0],
        [135, 1],
        [134, 2],
        [137, 2],
        [69, 1],
        58,
        [113, 1],
        [104, 0],
        [105, 5],
      ]),
    },
    {
      title: "숲속 책방",
      route: "#grove",
      ids: [141, 142, 143, 144, 145, 146, 147],
      gesture: 6,
      coat: 146,
      hat: 147,
      layout: design(7, "#deb78c", 3, [
        [-1, 1],
        145,
        [141, 0],
        [142, 1],
        [143, 2],
        [144, 1],
        0,
        23,
        [124, 0],
        [105, 5],
      ]),
    },
    {
      title: "겨울 극장",
      route: "#cinema",
      ids: [148, 149, 150, 151, 152, 153, 154],
      gesture: 1,
      coat: 152,
      secondCoat: 153,
      hat: 154,
      layout: design(3, "#dcc3b9", 0, [
        [-1, 2],
        151,
        [150, 0],
        [148, 1],
        [149, 2],
        [108, 2],
        [124, 1],
      ]),
    },
    {
      title: "노을 우체국",
      route: "#post",
      ids: [168, 169, 170, 171, 172, 173],
      gesture: 2,
      coat: 172,
      hat: 173,
      layout: design(2, "#deb78c", 3, [
        -1,
        171,
        [168, 2],
        [169, 0],
        [170, 0],
        [65, 0],
        58,
        16,
        3,
        0,
        [69, 0],
        [62, 4],
      ]),
    },
    {
      title: "개구리 세탁소",
      route: "#laundry",
      ids: [174, 175, 176, 177, 178, 179],
      gesture: 0,
      coat: 178,
      hat: 179,
      layout: design(1, "#fbebdb", 4, [
        -1,
        177,
        [174, 2],
        [175, 3],
        [176, 1],
        [63, 0],
        57,
        [20, 0],
        [27, 1],
      ]),
    },
    {
      title: "달토끼 찻집",
      route: "#teahouse",
      ids: [180, 181, 182, 183, 184, 185],
      gesture: 5,
      coat: 184,
      hat: 185,
      layout: design(9, "#bd8d70", 5, [
        -1,
        106,
        [180, 2],
        [181, 1],
        [182, 2],
        [183, 1],
        [128, 0],
        [20, 0],
      ]),
    },
    {
      title: "귤빛 과일가게",
      route: "#citrus",
      ids: [186, 187, 188, 189, 190, 191],
      gesture: 2,
      coat: 190,
      hat: 191,
      layout: design(2, "#ecc9a6", 1, [
        -1,
        189,
        [186, 2],
        [187, 1],
        [188, 1],
        [15, 0],
        59,
        58,
        [20, 0],
        [18, 1],
      ]),
    },
    {
      title: "구름 간이역",
      route: "#station",
      ids: [192, 193, 194, 195, 196, 197],
      gesture: 1,
      coat: 196,
      hat: 197,
      layout: design(6, "#dcc3b9", 0, [
        -1,
        195,
        [192, 2],
        [193, 5],
        [194, 2],
        [128, 0],
        [29, 0],
        [69, 1],
      ]),
    },
    {
      title: "해파리 수족관",
      route: "#lagoon",
      ids: [198, 199, 200, 201, 202, 203],
      gesture: 0,
      coat: 202,
      hat: 203,
      layout: design(3, "#b7cdd7", 1, [
        -1,
        201,
        [198, 2],
        [199, 1],
        [200, 1],
        [119, 0],
        [7, 0],
        [124, 0],
        [68, 1],
      ]),
    },
  ];
}

// Use the latest saved animal even when the shop was opened before a room edit.
function themeRoom(me, display, alternate = false) {
  const { layout, gesture, hat, coat, secondCoat } = display;
  return {
    ...layout,
    roof: me.roof,
    pet: me.pet,
    gesture,
    hat,
    coat: alternate && secondCoat != null ? secondCoat : coat,
  };
}

// Only the reward rules grant these pieces. IDs remain stable across years.
const villageGift = 155;
const monthGifts = Array.from({ length: 12 }, (_, i) => 156 + i);
const souvenirs = new Set([villageGift, ...monthGifts]);
// One award, four views. The active village season controls the landscape.
function villagePortrait(season) {
  const [sky, ground, roof, leaves] = [
    ["#b6dff3", "#b4db94", "#f595ac", "#ffdaea"],
    ["#79cdda", "#59b9b0", "#f3ad58", "#469975"],
    ["#ffc998", "#eda24a", "#b65340", "#d96743"],
    ["#576195", "#edf6ff", "#ac93d6", "#436d75"],
  ][season];
  const snow = season === 3;
  const tree = (x, y, k) =>
    at(
      x,
      y,
      rect(-1.6, -8, 3.2, 8, "#ae7252", 1) +
        (snow
          ? path("M0-26L-7-15H-4L-10-6H10L4-15H7Z", leaves) +
            path("M0-26L-6-16L0-18L6-16Z", "#fff")
          : el(0, -16, 9, 11, leaves) +
            el(-5, -12, 6, 6, leaves) +
            el(6, -12, 6, 6, leaves) +
            (season === 0
              ? repeat(5, (i) =>
                  el(
                    [0, 6, -6, -3, 3][i],
                    [-22, -14, -13, -18, -10][i],
                    1.9,
                    1.9,
                    "#fff",
                  ),
                )
              : season === 1
                ? el(-4, -15, 2, 2, gold) + el(3, -19, 2, 2, gold)
                : el(-3, -18, 5, 7, "#ed8842"))),
      k,
    );
  return (
    rect(-34, -51, 68, 51, "#db9967", 5) +
    rect(-30, -47, 60, 43, cream, 3) +
    flat(
      rect(-27, -44, 54, 37, sky, 2) +
        el(13, -35, 6, 6, snow ? cream : "#fff3b2") +
        (snow
          ? repeat(6, (i) => el(-21 + i * 8, -41 + ((i * 7) % 11), 1, 1, cream))
          : el(-13, -36, 7, 2, cream) + el(-12, -38, 3, 2.8, cream)) +
        path("M-27-18Q-3-25 27-18V-7H-27Z", ground) +
        tree(-18, -13, 0.76) +
        tree(19, -12, 0.66),
    ) +
    fine(
      rect(-9, -22, 18, 12, cream, 1) +
        path("M-12-22L0-33L12-22Z", roof) +
        rect(-4, -18, 8, 8, snow ? gold : wood, 1),
    ) +
    flat(
      (snow ? path("M-12-22L0-33L12-22L7-23L0-29L-8-22Z", cream) : "") +
        (season === 1
          ? path("M-27-12Q-17-9-7-12T13-12T27-12V-7H-27Z", "#a3e8ea")
          : repeat(5, (i) =>
              el(
                [-23, -13, 10, 15, 24][i],
                -9 - (i % 2) * 2,
                1.4,
                1.1,
                snow ? "#bad6f7" : season === 0 ? "#fff" : "#ffee93",
              ),
            )),
    ) +
    path("M0-11L2-7L6-6L3-3L4 0L0-1L-4 0L-3-3L-6-6L-2-7Z", gold)
  );
}
const giftSeasons = [
  [3, 4, 5],
  [6, 7, 8],
  [9, 10, 11],
  [12, 1, 2],
];
function keepsakes() {
  const ivory = "#fff9ea",
    sun = "#ffcc72",
    peach = "#f29899",
    rasp = "#cd566c",
    leaf = "#70ac8b",
    pine = "#497f74",
    sea = "#bce2ea",
    bronze = "#d58b5a",
    golden = "#ffda89",
    cocoa = "#945845";
  const pair = (w, fn) => fn(-w) + fn(w);
  const dot = (x, y, r, c) => el(x, y, r, r, c);
  const turn = (a, s) => '<g transform="rotate(' + a + ')">' + s + "</g>";
  const star = (x, y, k = 1, c = sun) =>
    at(x, y, path("M0-6L2-2L6-1L3 2L4 6L0 4L-4 6L-3 2L-6-1L-2-2Z", c), k);
  const bow = (x, y, k) =>
    at(
      x,
      y,
      path("M-2 0L-9 10L-3 9L0 4L4 10L9 10L2 0", rasp) +
        path("M0 0Q-12-11-12-3T0 1Q12 7 12-2T0 0Z", peach) +
        rect(-2.7, -3, 5.4, 6, rasp, 2),
      k,
    );
  // A knitted scarf, and a cup with a melting snowman and two curls of steam.
  const bunny =
    pair(6, (x) =>
      at(
        x,
        -22,
        turn(
          x * 2.3,
          el(0, -5, 3.8, 8, "#fff") + flat(el(0, -6, 1.7, 5, "#ffbec8")),
        ),
      ),
    ) +
    el(0, -15, 14, 11, "#fff") +
    flat(
      pair(5, (x) => dot(x, -16, 1.5, ink)) +
        pair(9, (x) => el(x, -12, 2.4, 1.5, peach)),
    ) +
    fine(path("M-2-13Q0-10 2-13")) +
    path("M-12-9Q0-6 12-9L13-4Q0 0-13-4Z", "#78bcd9") +
    path("M4-8L9-9L13-2L7 0Z", sea) +
    flat(pair(4, (x) => rect(x - 5, -7, 1.8, 4, ivory, 0.4)));
  const cocoaCup =
    fine(path("M-8-28Q-11-31-8-34M-2-28Q-5-31-2-35")) +
    path("M12-19C27-23 26-5 11-6L11-10C21-10 21-17 12-15Z", ivory) +
    path("M-17-20H15L13-6Q12 0 5 0H-7Q-14 0-15-6Z", rasp) +
    el(-1, -20, 16, 4, ivory) +
    flat(
      el(-1, -20, 13, 2.6, cocoa) +
        path("M-1-4C-15-12-5-16-1-11C3-16 13-12-1-4", ivory),
    ) +
    fine(dot(7, -25, 6, "#fff")) +
    flat(
      pair(2, (x) => dot(7 + x, -26, 0.85, ink)) +
        path("M7-25L3-23H8Z", "#ef9942") +
        rect(-12, -23, 5, 4, ivory, 1.4) +
        rect(-6, -21, 4, 3.5, ivory, 1.4),
    );
  // Forsythia branches, a picnic among cherry blossoms, and May roses.
  const jar =
    path(
      "M-7-26H7V-22Q16-19 15-10L13-3Q12 0 8 0H-8Q-12 0-13-3L-15-10Q-16-19-7-22Z",
      "#ebfaf9",
    ) +
    flat(path("M-13-13Q-5-10 13-13L11-4Q10-2 7-2H-7Q-10-2-11-4Z", "#a2dcdb")) +
    fine(path("M1-5Q-2-26-13-39M-4-6Q-1-26 12-41M3-13L1-45")) +
    rect(-9, -27, 18, 4, ivory, 2) +
    flat(
      path("M-5-29Q-18-27-19-34Q-9-36-5-29M5-28Q16-28 19-36Q11-35 5-28", leaf) +
        el(-10, -12, 1.7, 4, "#fff"),
    ) +
    [
      [-12, -40],
      [1, -45],
      [12, -40],
      [-4, -34],
      [6, -32],
    ]
      .map(([x, y], i) =>
        at(
          x,
          y,
          turn(
            i * 25,
            flat(
              repeat(4, (j) => turn(90 * j, el(0, -3, 2.8, 3.5, "#ffcf38"))) +
                dot(0, 0, 2, "#e68e33"),
            ),
          ),
        ),
      )
      .join("");
  const basket =
    path("M-18-19C-17-57 17-57 18-19H14C13-50-13-50-14-19Z", wood) +
    path("M-24-21H24L20-3Q20 0 15 0H-15Q-20 0-20-3Z", "#f4bb75") +
    flat(
      repeat(3, (i) =>
        rect(-19 + i, -16 + i * 6, 38 - i * 2, 2, "#ffda9b", 1),
      ) + repeat(5, (i) => rect(-15 + i * 7, -16, 2, 14, bronze, 1)),
    ) +
    rect(-26, -23, 52, 5, golden, 2) +
    rect(-12, -21, 24, 15, ivory, 2) +
    flat(
      repeat(3, (i) => rect(-10 + 7 * i, -20, 3, 13, "#f6a0ae", 0)) +
        repeat(2, (i) => rect(-11, -17 + 6 * i, 22, 3, "#ec879999", 0)) +
        path(
          "M-6-23Q-24-23-25-35Q-12-36-6-23M5-24Q12-35 24-34Q22-23 5-24",
          leaf,
        ),
    ) +
    fine(
      at(-12, -27, blossom("#ffd4e2"), 0.87) +
        at(12, -27, blossom("#ffccdb"), 0.87) +
        at(0, -30, blossom("#fff5f7"), 1.05),
    );
  const rose = (x, y, c) =>
    at(
      x,
      y,
      fine(
        path("M-9 1Q-13-6-6-7Q-2-13 5-8Q12-8 10 0Q12 6 4 8Q-7 13-9 1Z", c) +
          path("M-9-3Q-2 4 4-2Q1-7-4-3M-4 1Q0 9 9 1"),
      ),
    );
  const bouquet =
    path("M-17-28L-7-1H7L17-28Z", "#ffe2a8") +
    path("M-5-15Q-24-15-23-31Q-8-30-5-15M5-16Q8-30 23-31Q24-15 5-16", leaf) +
    flat(
      path("M-5-32Q-18-35-19-47Q-5-44-5-32M4-32Q18-36 19-47Q6-45 4-32", pine),
    ) +
    rose(-11, -29, peach) +
    rose(11, -29, "#ef6f80") +
    rose(0, -39, "#ff95a3") +
    path("M-16-20L9-11L-7-1Z", ivory) +
    bow(0, -10, 0.78);
  const drop = (x, y, c) => at(x, y, path("M0-8Q-7 0 0 1Q7 0 0-8Z", c));
  const rainbow =
    at(
      0,
      -14,
      path("M-27-7A27 27 0 0 1 27-7H8A8 8 0 0 0-8-7Z", "#ff9989") +
        flat(
          [golden, "#76d3bc", "#70b8e9"]
            .map((c, i) => {
              const r = 22 - i * 5;
              return path(
                "M-" +
                  r +
                  "-7a" +
                  r +
                  " " +
                  r +
                  " 0 0 1 " +
                  r * 2 +
                  " 0H9A9 9 0 0 0-9-7Z",
                c,
              );
            })
            .join(""),
        ) +
        pair(20, (x) =>
          at(
            x,
            -1,
            path(
              "M-9 0C-17-1-15-11-8-10C-9-19 7-19 7-11C15-12 17 0 10 0Z",
              "#f3fbff",
            ) +
              flat(
                pair(4, (j) => dot(j, -7, 1.25, ink)) +
                  el(0, -5, 1.6, 1, peach),
              ),
          ),
        ),
    ) +
    fine(
      pair(20, (x) => path("M" + x + "-15v7") + drop(x, -1, "#72c9ea")) +
        path("M0-22V-14") +
        drop(0, -7, "#8abfea"),
    );
  const melon =
    path("M-20-23Q-20-26-16-26H16Q20-26 20-23C18 7-18 7-20-23Z", "#469c76") +
    flat(
      path("M-18-24H18C17 3-17 3-18-24Z", "#e7ffb7") +
        path("M-16-24H16C15-1-15-1-16-24Z", "#ff716a") +
        [-10, -4, 4, 10].map((x) => el(x, -21, 1.1, 1.7, ink)).join("") +
        pair(5, (x) => dot(x, -15, 1.55, ink)) +
        pair(8, (x) => el(x, -13, 2, 1, "#ffada2")),
    ) +
    fine(path("M-2-13Q0-10 2-13"));
  const shell =
    path("M0-88V-77M0-44V-22M-17-49V-31M17-52V-35") +
    dot(0, -73, 4, sea) +
    path(
      "M-23-53Q-24-68-8-68Q5-69 10-56Q15-63 24-60Q24-53 18-51Q23-48 22-42Q15-41 10-48Q-14-34-23-53Z",
      "#62bada",
    ) +
    flat(
      path("M-21-52Q-16-41 6-48Q-9-37-21-52", ivory) +
        el(-10, -61, 6, 2, "#9adfee") +
        dot(-15, -54, 1.8, ink) +
        el(-11, -51, 2.5, 1.5, "#ffb2ab"),
    ) +
    fine(path("M-8-49Q-8-42 0-43L-1-49", "#7ecbe2")) +
    star(-17, -29, 0.86) +
    dot(17, -32, 4, peach) +
    dot(0, -32, 3, ivory) +
    path(
      "M-4-1Q-20-10-12-14Q-10-19-5-17Q0-23 5-17Q10-19 12-14Q20-10 4-1Z",
      "#ffbca9",
    ) +
    fine(path("M-3-2L-11-13M-1-2L-5-16M1-2L5-16M3-2L11-13")) +
    rect(-5, -3, 10, 3, golden, 1);
  const lantern =
    dot(0, -25, 21, "#ffda7b") +
    flat(
      dot(-3, -28, 16, "#ffeaa6") +
        dot(9, -35, 2.4, "#f8ce76") +
        dot(13, -31, 1.7, "#f8ce76") +
        path(
          "M-19-21Q-12-16 0-18Q12-21 19-21Q13-5 0-6Q-13-6-19-21Z",
          "#f1b058",
        ),
    ) +
    fine(path("M-15-10Q-15-20-22-25M15-10Q15-20 22-25")) +
    pair(19, (x) =>
      at(
        x,
        -22,
        turn(
          x * 1.5,
          flat(
            repeat(4, (i) => el(i % 2 ? -1.4 : 1.4, -i * 2.9, 2.1, 3, bronze)),
          ),
        ),
      ),
    ) +
    pair(3.2, (x) => at(x, -21, turn(x * 3, el(0, -4, 2.2, 6, ivory)))) +
    el(0, -16, 9, 7, ivory) +
    flat(pair(3, (x) => dot(x, -17, 1, ink)) + el(0, -15, 1.1, 0.7, rasp)) +
    rect(-18, -9, 36, 5, bronze, 2) +
    rect(-21, -5, 42, 5, cocoa, 2) +
    flat(rect(-10, -4, 20, 2, gold, 1));
  const maple = (x, y, k) =>
    at(
      x,
      y,
      turn(
        -30,
        path(
          "M0-14L3-6L9-10L8-4L14-4L7 3L8 6H-8L-7 3L-14-4L-8-4L-9-10L-3-6Z",
          "#dd6441",
        ) + fine(path("M0-7V10M-6-2L0 3L6-2")),
      ),
      k,
    );
  const pumpkin =
    path("M-5-34Q-7-43 2-47L7-44Q1-38 5-32Z", leaf) +
    pair(11, (x) => el(x, -18, 14, 17, "#f9913a")) +
    el(0, -18, 15, 18, "#ffb044") +
    flat(
      pair(
        8,
        (x) => dot(x, -20, 2.7, ink) + dot(x - 0.6, -20.8, 0.85, "#fff7bb"),
      ) + pair(14, (x) => el(x, -15, 3, 2, peach)),
    ) +
    fine(path("M-6-13Q0-4 6-13Z", "#fff3a2")) +
    maple(10, -34, 0.87);
  const chestnut =
    path(
      "M0-32C-5-25-20-24-20-12Q-20 0 0 0Q20 0 20-12C20-24 6-24 0-32Z",
      "#b86a45",
    ) +
    path("M-19-10Q0-16 19-10Q17 0 0 0Q-17 0-19-10Z", "#ffc988") +
    flat(
      pair(6, (x) => dot(x, -17, 1.7, ink)) +
        pair(10, (x) => el(x, -15, 2.4, 1.4, peach)) +
        repeat(6, (i) => rect(-13 + i * 5, -8, 1.6, 3.8, "#df9958", 0.7)),
    ) +
    fine(
      path("M-2-16Q0-13 2-16") +
        path("M0-29Q5-38 16-33Q10-24 0-29Z", "#c5be64"),
    );
  const ring =
    path("M0-51A23 23 0 1 0 .01-51ZM0-40A12 12 0 1 1-.01-40Z", pine).replace(
      "<path ",
      '<path fill-rule="evenodd" ',
    ) +
    flat(
      at(
        0,
        -28,
        repeat(14, (i) =>
          turn(
            (i * 360) / 14,
            turn(13, el(-4, -18, 5, 7, i % 2 ? leaf : "#438567")) +
              dot(0, -17, 2.4, i % 3 ? "#d14652" : golden),
          ),
        ),
      ) +
        path(
          "M-24-35Q-18-51 0-50Q19-51 24-35Q15-41 13-38Q7-47-6-43Q-12-38-15-41Z",
          "#daedff",
        ),
    ) +
    bow(0, -47, 1.07) +
    dot(0, -3, 3, bronze) +
    path("M-8-3Q-5-7-5-12Q0-18 5-12Q5-7 8-3Z", golden);
  return {
    155: ["우리 마을 기념 액자", "벽", 0, villagePortraits[3], 70, 54, 0.98],
    156: ["목도리 눈토끼", "소파", 0, bunny, 32, 37, 0.83],
    157: ["눈사람 핫초코", "책상", 0, cocoaCup, 48, 37, 1],
    158: ["개나리 유리병", "선반", 0, jar, 41, 53, 0.87],
    159: ["벚꽃 소풍 바구니", "바닥", 0, basket, 54, 48, 1],
    160: ["오월의 장미 꽃다발", "선반", 0, bouquet, 48, 50, 0.91],
    161: ["여름비 무지개 모빌", "벽", 0, rainbow, 74, 50, 0.91],
    162: ["웃는 수박 쿠션", "소파", 0, melon, 40, 26, 1],
    163: ["고래와 조개 풍경", "천장", 0, shell, 56, 88, 0.95],
    164: ["보름달 토끼 등", "책상", 0, lantern, 54, 48, 1],
    165: ["단풍잎 호박 조명", "바닥", 0, pumpkin, 52, 50, 1],
    166: ["알밤 쿠션", "소파", 0, chestnut, 43, 36, 0.94],
    167: ["눈꽃 크리스마스 리스", "벽", 0, ring, 58, 56, 1],
  };
}
const wood = "#e5b186",
  cream = "#fff8e9",
  pink = "#ffa8b4",
  gold = "#ffcf74",
  blue = "#99c9dd",
  mint = "#9dcbb0";
const shirt = (c) =>
  path(
    "M-12-30L-24-24L-20-12L-15-15V-2H15V-15L20-12L24-24L12-30Q0-18-12-30Z",
    c,
  ) +
  path("M0-22V-3") +
  el(5, -16, 1, 1, cream) +
  el(5, -9, 1, 1, cream);
const cup =
  path("M9-19Q27-22 12-8", cream) +
  path("M-13-21H13L10-3Q0 3-10-3Z", cream) +
  el(0, -21, 13, 3, "#a2694b") +
  at(-6, -18, art.items[3], 0.58);
const disc =
  el(0, -22, 20, 20, ink) +
  flat(el(0, -22, 14, 14, "#877494") + el(0, -22, 13, 13, ink)) +
  el(0, -22, 8, 8, pink) +
  el(0, -22, 2, 2, cream);
const furniture = [
  [
    "원목 책상",
    30,
    "가구",
    rect(-43, -38, 6, 38, wood, 2) +
      rect(37, -38, 6, 38, wood, 2) +
      rect(-47, -47, 94, 11, wood, 4) +
      flat(rect(-44, -45, 88, 2, "#ffe4b8", 1)) +
      rect(0, -36, 34, 14, cream) +
      fine(path("M12-30H20")),
  ],
  [
    "벽 선반",
    15,
    "가구",
    rect(-46, -9, 92, 9, wood, 3) +
      flat(rect(-43, -8, 86, 2, "#ffe1b5", 1)) +
      path("M-36 0V6L-25 0M36 0V6L25 0"),
  ],
  [
    "레코드 플레이어",
    30,
    "소품",
    rect(-34, -46, 68, 46, "#ffbcae") +
      at(-8, -2, disc, 0.95) +
      fine(path("M23-37V-18L10-12")) +
      el(23, -37, 4, 4, cream),
  ],
  [
    "뻐꾸기 시계",
    15,
    "벽 장식",
    rect(-18, -47, 36, 35, wood) +
      path("M-24-47L0-64L24-47Z", pink) +
      el(0, -30, 12, 12, cream) +
      fine(path("M0-38V-30L6-27M0-12V-4")) +
      el(0, -3, 4, 4, gold),
  ],
  [
    "구름 침대",
    55,
    "가구",
    rect(-68, -65, 14, 65, wood) +
      rect(-64, -43, 132, 35, cream, 14) +
      rect(-57, -56, 38, 17, "#fffefe") +
      rect(-13, -47, 82, 36, "#b8cfee", 9) +
      flat(rect(-9, -43, 74, 4, "#dceafa", 2)) +
      rect(-69, -15, 139, 14, wood) +
      repeat(3, (i) => at(i * 23 - 6, -37, art.items[2], 0.8)),
  ],
  [
    "덩굴 화분",
    15,
    "벽 장식",
    fine(path("M0-88L-18-51H18Z")) +
      rect(-18, -54, 36, 20, wood) +
      repeat(3, (i) =>
        at(
          13 * i - 13,
          -49,
          fine(path("M0 1v" + (24 + i * 9))) +
            repeat(3 + i, (j) =>
              at(
                0,
                j * 9,
                fine(
                  path(
                    j % 2 ? "M0 7Q-9 7-8-1Q-1 0 0 7Z" : "M0 7Q9 7 8-1Q1 0 0 7Z",
                    j % 2 ? "#9ac9a7" : "#b6ddac",
                  ),
                ),
              ),
            ),
        ),
      ),
  ],
  ["라테", 10, "소품", cup],
  [
    "어쿠스틱 기타",
    35,
    "소품",
    at(
      -1,
      -1,
      '<g transform="rotate(14)">' +
        path(
          "M-14-5Q-21-15-12-24Q-8-27-11-33Q-14-46 0-45Q14-46 11-33Q8-27 12-24Q21-15 14-5Q0 5-14-5Z",
          wood,
        ) +
        rect(-3, -75, 6, 42, "#bc8868", 1) +
        rect(-6, -81, 12, 14, wood, 3) +
        flat(rect(-0.9, -66, 1.8, 31, "#f9d99c", 0.6)) +
        el(0, -24, 5.5, 5.5, ink) +
        rect(-6, -13, 12, 2.6, "#b57759", 1) +
        "</g>",
    ),
  ],
  [
    "금붕어 어항",
    25,
    "소품",
    path("M-18-39C-34-16-23-1-12 0H12C23-1 34-16 18-39Z", "#c5e9f5") +
      rect(-20, -43, 40, 6, cream) +
      path("M6-18L14-23V-13Z", gold) +
      el(-1, -18, 8, 5, "#ff946c") +
      flat(el(-5, -19, 1.15, 1.15, ink)) +
      el(-6, -29, 2, 2, "white"),
  ],
  [
    "달빛 액자",
    10,
    "벽 장식",
    rect(-24, -55, 48, 55, cream) +
      rect(-18, -49, 36, 43, "#8883b9") +
      flat(el(-3, -32, 10, 10, "#fff3b3") + el(1, -36, 10, 10, "#8883b9")) +
      at(3, -24, art.items[2], 0.58),
  ],
  [
    "버섯 스탠드",
    20,
    "소품",
    rect(-7, -28, 14, 28, cream) +
      path("M-21-20Q-17-62 14-39Q21-31 21-20Z", "#f4948c") +
      flat(
        el(-7, -32, 4, 4, cream) +
          el(8, -29, 3, 3, cream) +
          el(4, -37, 1.6, 1.6, cream),
      ),
  ],
  [
    "커피 머신",
    35,
    "소품",
    rect(-24, -53, 48, 53, mint) +
      rect(-18, -36, 36, 31, ink) +
      flat(rect(-6, -35, 9, 4, "#e6e3eb", 1)) +
      el(13, -44, 4, 4, gold) +
      path("M-16-44H0") +
      at(-2.5, -8, cup, 0.72),
  ],
  ["토끼 슬리퍼", 10, "소품", slippers],
  ["별 텐트", 45, "가구", starTent],
  ["벚꽃 화분", 25, "소품", flowerpot],
  ["민트 니트", 15, "옷", shirt(mint)],
  ["살구 가디건", 15, "옷", shirt("#ffb6a3")],
  [
    "베레모",
    20,
    "머리핀",
    el(0, -15, 17, 9, "#926894") +
      rect(-13, -12, 26, 6, "#bd98cc") +
      path("M0-24L3-29"),
  ],
  [
    "음악방 레코드",
    0,
    "벽 장식",
    rect(-26, -51, 52, 51, cream) + at(0, -3, disc),
  ],
  [
    "카페 입간판",
    0,
    "소품",
    repeat(2, (i) => rect(i ? 11 : -17, -49, 6, 49, wood, 2)) +
      rect(-22, -53, 44, 44, wood, 4) +
      rect(-18, -49, 36, 36, "#557769", 2) +
      at(-2, -22, cup, 0.78),
  ],
  [
    "별 모빌",
    15,
    "벽 장식",
    fine(path("M0-72V-58M-25-58H25M-25-58V-39M0-58V-23M25-58V-39")) +
      repeat(3, (i) => at(i * 25 - 36, i === 1 ? -25 : -42, art.items[2])),
  ],
  [
    "왕관",
    30,
    "머리핀",
    path("M-15-3L-19-24L-7-14L0-29L7-14L19-24L15-3Z", gold) +
      el(0, -11, 3, 3, pink),
  ],
  ["라벤더 조끼", 20, "옷", shirt("#c8b6ed")],
];
catalog.push(...furniture);
headwear.forEach(([n, d], i) =>
  catalog.push([n, [10, 10, 20, 20, 10, 20, 15, 15][i], "머리핀", d]),
);
for (let id = 46; id <= 54; id++) {
  const [n, cloth] = clothes[id];
  catalog.push([n, id === 51 ? 25 : 15, "옷", shirt(cloth)]);
}
const villagePortraits = seasons.map((_, s) => villagePortrait(s));
// Neighborhood collections. All illustrations share the room's optical pen sizes.
function postOfficePieces() {
  const navy = "#58789a",
    red = "#e66c60",
    ivory = "#fff5d9",
    oak = "#da9666",
    deep = "#a5634c";
  const letter = (paper) =>
    rect(-13, -9, 26, 18, paper, 2) +
    path("M-12-7L0 2L12-7") +
    flat(path("M0 6C-10 0-3-3 0 0C3-3 10 0 0 6Z", red));
  const sorter =
    repeat(2, (i) => rect(-48 + i * 86, -14, 10, 14, deep, 3)) +
    rect(-54, -78, 108, 70, oak, 5) +
    rect(-57, -84, 114, 9, "#efb881", 4) +
    path("M-30-84Q-30-102 0-102Q30-102 30-84Z", navy) +
    flat(
      at(0, -93, letter(ivory), 0.66) +
        repeat(2, (i) => el(i * 34 - 17, -91, 2, 2, "#ffce72")),
    ) +
    fine(
      repeat(6, (i) =>
        at(
          -33 + (i % 3) * 33,
          -60 + 22 * Math.floor(i / 3),
          rect(-14, -10, 28, 19, deep, 2) +
            (i === 1 || i === 5
              ? rect(-14, -10, 28, 19, navy, 2) + rect(-6, -4, 12, 6, ivory, 1)
              : '<g transform="rotate(' +
                (i % 2 ? 6 : -6) +
                ')">' +
                at(
                  0,
                  0,
                  letter([ivory, ivory, "#bfdbeb", "#ffbca3", ivory][i]),
                  0.82,
                ) +
                "</g>") +
            rect(-14, 5, 28, 5, "#eab37e", 1),
        ),
      ),
    ) +
    repeat(
      2,
      (i) =>
        rect(-47 + i * 49, -26, 45, 13, red, 2) +
        rect(-30 + i * 49, -22, 11, 4, ivory, 2),
    );
  const box =
    rect(-5, -32, 10, 30, navy, 2) +
    rect(-16, -6, 32, 6, navy, 3) +
    rect(-19, -61, 38, 39, red, 5) +
    path("M-22-59Q-21-72 0-72Q21-72 22-59Z", "#fb8b75") +
    rect(-13, -54, 26, 6, "#80434c", 2) +
    at(0, -36, letter(ivory), 0.84) +
    flat(rect(-16, -45, 2, 17, "#ffb695", 1));
  const clock =
    el(0, -30, 29, 29, navy) +
    el(0, -30, 24, 24, ivory) +
    flat(
      repeat(
        12,
        (i) =>
          '<g transform="rotate(' +
          i * 30 +
          ' 0 -30)">' +
          rect(
            -1.3,
            -51,
            2.6,
            i % 3 === 0 ? 5 : 2.5,
            i % 3 === 0 ? red : navy,
            1,
          ) +
          "</g>",
      ),
    ) +
    path("M-10-38L0-30L10-42") +
    flat(el(0, -30, 2.6, 2.6, red) + at(0, -20, letter("#f6be95"), 0.48));
  const mat =
    path(
      "M-52-29H52Q56-29 57-25L60-5Q61-1 55-1H-55Q-61-1-60-5L-57-25Q-56-29-52-29Z",
      ivory,
    ) +
    flat(
      repeat(2, (j) =>
        repeat(17, (i) =>
          at(
            -50 + i * 6.2,
            j ? -5 : -25,
            path("M-2 1.4L0-1.4H3L1 1.4Z", i % 2 ? navy : red),
          ),
        ),
      ) +
        path("M-55-21L0-12L55-21L0-10Z", "#d9a078") +
        el(0, -11, 8, 4, red) +
        path("M0-9Q-8-13 0-12Q8-13 0-9", ivory),
    );
  const pin =
    at(0, -13, letter("#fff7df")) +
    flat(path("M0-5C-13-14-4-17 0-13C4-17 13-14 0-5Z", red));
  return {
    168: ["편지 분류장", "가구", 65, sorter, 116, 103, 1],
    169: ["노을 우체통", "바닥", 30, box, 46, 73, 0.89],
    170: ["편지 시계", "벽", 25, clock, 60, 60, 0.93],
    171: ["항공우편 러그", "러그", 30, mat, 122, 30, 1.78],
    172: ["우편배달부 재킷", "옷", 25, ""],
    173: ["마음 한 통 핀", "머리", 10, pin],
  };
}
function laundryPieces() {
  const mint = "#8dd4be",
    leaf = "#98d585",
    cream = "#fffced",
    gold = "#ffc85f",
    sky = "#92cfe9",
    blue = "#588db1";
  const bubble = (x, y, r) =>
    el(x, y, r, r, "#e4fbff") +
    flat(
      el(x - r * 0.32, y - r * 0.34, r * 0.26, r * 0.23, "white") +
        el(x + r * 0.37, y + r * 0.29, r * 0.15, r * 0.13, sky),
    );
  const frog =
    path(
      "M-15 2Q-16-1-12-5C-13-13-4-13-3-8Q0-9 3-8C4-13 13-13 12-5Q16-1 15 2Q15 10 0 10Q-15 10-15 2Z",
      leaf,
    ) +
    flat(
      el(0, 5, 10, 4, cream) +
        repeat(
          2,
          (i) =>
            el(-7.5 + 15 * i, -5, 1.65, 2, ink) +
            el(-10 + 20 * i, 1, 2.2, 1.25, "#ff9999"),
        ),
    ) +
    path("M-3 0Q0 3 3 0");
  const washer =
    repeat(2, (i) => rect(-34 + 58 * i, -9, 10, 9, blue, 2)) +
    rect(-41, -94, 82, 89, mint, 10) +
    rect(-36, -89, 72, 17, cream, 6) +
    rect(-30, -84, 20, 6, sky, 2) +
    el(22, -80.5, 5, 5, gold) +
    flat(
      el(8, -81, 2, 2, "#65ad85") +
        el(1, -81, 2, 2, "#ffa793") +
        rect(-37, -64, 3, 46, "#c7f5e1", 1.5),
    ) +
    el(0, -38, 29, 29, cream) +
    el(0, -38, 23.5, 23.5, blue) +
    flat(
      path("M-22-39Q-18-53-4-49Q10-42 22-46Q25-30 13-21Q-16-9-22-39Z", sky) +
        path("M-22-34Q-18-39-8-34T20-30Q12-14-1-16Q-17-16-22-34Z", "#d1f6fb") +
        path("M-19-42Q-16-55 0-58L4-54Q-10-54-19-42Z", "#f0ffff"),
    ) +
    fine(bubble(-9, -28, 4) + bubble(-1, -23, 2) + bubble(15, -40, 3)) +
    at(0, -56, frog, 0.86) +
    rect(22, -42, 8, 10, cream, 3);
  const basket =
    path(
      "M-20-22Q-24-30-15-31Q-17-38-6-37Q0-45 8-35Q18-37 20-26L17-21Z",
      cream,
    ) +
    rect(-23, -34, 22, 11, "#ef9eac", 5) +
    path("M-25-25H25L21-4Q21-1 18-1H-18Q-21-1-21-4Z", gold) +
    flat(repeat(7, (i) => rect(-19 + i * 5.8, -21, 3.3, 16, "#ffebae", 1.6))) +
    rect(-27, -28, 54, 6, "#ffe398", 3) +
    path("M2-33Q10-39 18-32L16-13Q9-10 0-13Z", sky) +
    flat(path("M1-19L16-18L16-15L1-16Z", cream));
  const sock = (color) =>
    path("M-6 0H6V21Q6 29-6 29Q-19 29-15 21Q-14 18-6 17Z", color) +
    rect(-7, -1, 14, 6, cream, 1) +
    flat(path("M-5 8H5V11H-5Z", cream));
  const line =
    path("M-58-54Q0-32 58-54") +
    repeat(2, (i) => el(i * 116 - 58, -54, 3.5, 3.5, gold)) +
    '<g transform="translate(-36 -47) rotate(13)">' +
    sock("#fa9da3") +
    "</g>" +
    '<g transform="translate(36 -47) rotate(-13) scale(-1 1)">' +
    sock(sky) +
    "</g>" +
    path(
      "M-17-44L-7-46Q0-37 7-46L17-44L25-31L16-26L13-31V-6H-13V-31L-16-26L-25-31Z",
      cream,
    ) +
    at(0, -23, frog, 0.67) +
    fine(
      repeat(4, (i) =>
        rect(
          [-38, -15, 11, 34][i],
          i === 0 || i === 3 ? -54 : -50,
          4,
          10,
          gold,
          1,
        ),
      ),
    );
  const rug =
    path(
      "M-50-21C-46-31-21-27-16-26Q0-32 18-26Q45-30 49-21C67-19 61-8 46-8Q39 0 17-4Q0 2-20-4Q-45 0-48-9C-66-10-61-20-50-21Z",
      sky,
    ) +
    flat(
      el(0, -15, 48, 10, "#c9f3f5") +
        repeat(2, (i) =>
          at(
            i ? 42 : -42,
            -14,
            el(0, 0, 6, 3, cream) +
              el(i ? -9 : 9, 4, 2.7, 1.5, cream) +
              el(i ? -12 : 12, -3, 1.6, 1, cream),
          ),
        ),
    );
  return {
    174: ["뽀득 드럼 세탁기", "가구", 70, washer, 84, 95, 1],
    175: ["햇살 빨래 바구니", "바닥", 20, basket, 56, 42, 0.95],
    176: ["보송보송 빨랫줄", "벽", 30, line, 124, 58, 0.98],
    177: ["비눗방울 매트", "러그", 25, rug, 122, 30, 1.84],
    178: ["물빛 멜빵바지", "옷", 25, ""],
    179: ["청개구리 핀", "머리", 15, at(0, -13, frog)],
  };
}
function teaHousePieces() {
  const jade = "#86c1ad",
    pink = "#f28b9f",
    porcelain = "#fff6df",
    walnut = "#9d5f4c",
    brass = "#efba69",
    night = "#555682";
  const flower = flat(
    repeat(
      5,
      (i) =>
        '<g transform="rotate(' +
        i * 72 +
        ')">' +
        el(0, -7, 6.2, 7, pink) +
        "</g>",
    ) + el(0, 0, 5, 5, "#ffdf85"),
  );
  const tea =
    path("M-34-45Q-43-54-46-50Q-37-41-36-37H-26Z", jade) +
    path("M-14-49C3-61 3-34-11-40L-11-45C-1-39-3-54-13-45Z", jade) +
    path("M-34-53C-41-46-38-34-31-33H-16Q-6-40-13-53Z", jade) +
    el(-23, -53, 12, 3, porcelain) +
    el(-23, -57, 3, 2.6, brass) +
    flat(el(-32, -45, 1.5, 3, "#d7fff0")) +
    at(-23, -43, flower, 0.42);
  const table =
    repeat(2, (i) =>
      at(-41 + 82 * i, 0, path("M-8-25H8L4-3Q3 0 1 0H-2Q-6 0-6-4Z", walnut)),
    ) +
    path("M-50-28H50V-12Q41-21 26-16Q0-10-26-16Q-41-21-50-12Z", "#be7958") +
    rect(-58, -34, 116, 10, "#d29265", 4) +
    flat(
      rect(-51, -31, 102, 2, "#f6be87", 1) +
        repeat(3, (i) =>
          at(-12 + i * 12, -20, path("M-4 0L0-3L4 0L0 3Z", brass)),
        ),
    ) +
    tea +
    repeat(2, (i) =>
      at(
        14 + 22 * i,
        -34,
        path("M-8-9H8Q7 1 0 0Q-7 1-8-9Z", porcelain) +
          el(0, -9, 8, 2.2, "#cf9251") +
          flat(rect(-5, -6, 10, 1.6, jade, 1)),
      ),
    );
  const jar =
    path("M0-30Q-5-52 12-72M-2-42Q-18-48-18-64M3-55L20-60M9-65L4-75") +
    flat(
      path(
        "M-8-49Q-6-59-14-62Q-14-51-8-49M5-48Q16-46 20-53Q11-54 5-48",
        "#709976",
      ),
    ) +
    at(-18, -62, flower, 0.47) +
    at(11, -71, flower, 0.48) +
    at(20, -60, flower, 0.34) +
    at(-12, -49, flower, 0.32) +
    path(
      "M-10-36H10Q9-32 14-30C27-20 21-6 9-2H-9C-21-6-27-20-14-30Q-9-32-10-36Z",
      porcelain,
    ) +
    rect(-11, -38, 22, 4, jade, 2) +
    rect(-10, -4, 20, 4, jade, 2) +
    flat(path("M-19-23Q-21-6 4-6Q-14-11-11-29Z", "#eddcc7")) +
    at(5, -18, flower, 0.53);
  const moon =
    el(0, -40, 39, 39, walnut) +
    el(0, -40, 34, 34, night) +
    flat(
      el(5, -48, 18, 18, "#ffd27c") +
        repeat(4, (i) =>
          el(
            [-22, -15, 16, 26][i],
            [-48, -61, -65, -37][i],
            1.45,
            1.45,
            porcelain,
          ),
        ) +
        path("M-30-26Q-21-36-7-28T31-27Q24-9 0-7Q-19-6-30-26Z", "#9ca8d0") +
        path("M-24-17Q-8-15 0-22Q9-30 26-19Q16-6 0-6Q-14-6-24-17Z", "#799a98") +
        path(
          "M-8-21Q-10-30-6-32Q-9-44-5-43L-2-34Q1-46 4-43L2-32Q7-28 5-21Z",
          porcelain,
        ) +
        el(5, -23, 2.8, 2.8, porcelain) +
        el(-4, -29, 1.05, 1.05, night) +
        el(-1, -27, 1.4, 0.9, pink),
    ) +
    fine(
      path(
        "M-26-61V-19M26-61V-19M-20-68V-12M20-68V-12M-32-49H-20M20-49H32M-32-31H-20M20-31H32",
      ),
    );
  const lamp =
    path("M0-88V-69M-14-58L0-69L14-58") +
    rect(-17, -59, 34, 39, "#ce5362", 6) +
    path("M-17-40H17V-25Q17-20 11-20H-11Q-17-20-17-25Z", "#617ca9") +
    flat(
      rect(-10, -57, 5, 34, "#ffe6be", 2) + rect(5, -57, 5, 34, "#ffe6be", 2),
    ) +
    rect(-19, -62, 38, 6, walnut, 2) +
    rect(-19, -23, 38, 6, walnut, 2) +
    path("M0-16L-5-1H5Z", pink) +
    el(0, -14, 3.5, 3.5, brass) +
    at(0, -40, flower, 0.5);
  const pin = at(
    0,
    -14,
    repeat(
      5,
      (i) =>
        '<g transform="rotate(' +
        i * 72 +
        ')">' +
        el(0, -7, 6.2, 7, pink) +
        "</g>",
    ) +
      flower +
      el(0, 0, 4, 4, "#ffdb78"),
  );
  return {
    180: ["청자 다과상", "가구", 60, table, 118, 61, 1.06],
    181: ["매화 달항아리", "바닥", 30, jar, 56, 80, 0.8],
    182: ["달토끼 창호", "벽", 35, moon, 80, 80, 0.96],
    183: ["청사초롱", "천장", 25, lamp, 40, 88, 0.95],
    184: ["꽃고름 한복", "옷", 30, ""],
    185: ["홍매화 핀", "머리", 10, pin],
  };
}

function fruitMarketPieces() {
  const peel = "#ffac45",
    cream = "#fff6d7",
    leaf = "#7bb780",
    dark = "#4d8868",
    wood = "#d38c58",
    red = "#f47a6a";
  const fruit = (c) =>
    el(0, 0, 8, 7, c) +
    flat(
      el(-3, -2.5, 2, 1.3, "#fff7c3") + path("M-1-6Q-1-12 6-10Q5-5-1-6Z", dark),
    );
  const stand =
    repeat(2, (i) => rect(i ? 43 : -52, -89, 9, 89, wood, 2)) +
    rect(-51, -66, 102, 47, "#ab6551", 2) +
    repeat(2, (i) =>
      at(
        0,
        -56 + i * 20,
        repeat(6, (j) =>
          at(
            -41 + j * 16.4,
            0,
            fruit([peel, red, "#bace67"][(Math.floor(j / 2) + i) % 3]),
          ),
        ) + rect(-55, 4, 110, 7, "#f5bc82", 2),
      ),
    ) +
    rect(-51, -25, 102, 18, wood, 3) +
    flat(repeat(6, (i) => rect(-44 + 17 * i, -24, 2, 16, "#b5744a", 1))) +
    rect(-56, -30, 112, 6, "#ffce8c", 3) +
    rect(-19, -22, 38, 13, cream, 3) +
    at(0, -15.5, fruit(peel), 0.67) +
    flat(path("M-13-15H-7V-16H-13ZM7-15H13V-16H7Z", dark)) +
    repeat(7, (i) => {
      const x = -56 + i * 16;
      return at(
        x,
        0,
        path(
          "M0-85L" +
            (7 - i * 2) +
            "-104H" +
            (21 - i * 2) +
            "L16-85V-81C16-72 0-72 0-81Z",
          i % 2 ? cream : leaf,
        ) + fine(path("M0-85H16")),
      );
    });
  const crate =
    rect(-22, -32, 44, 26, wood, 2) +
    repeat(3, (i) => at((i - 1) * 14, -30, fruit(i === 1 ? red : peel), 0.89)) +
    repeat(2, (i) => rect(-25, -27 + 13 * i, 50, 12, "#f5b975", 2)) +
    flat(
      repeat(2, (i) =>
        repeat(2, (j) => el(i ? 20 : -20, -21 + 13 * j, 1.4, 1.4, "#a46845")),
      ),
    ) +
    rect(-11, -22, 22, 15, cream, 2) +
    at(0, -14, fruit(peel), 0.72);
  const light =
    path("M0-88V-45") +
    rect(-5, -51, 10, 11, "#c89154", 3) +
    el(0, -22, 23, 21, peel) +
    flat(
      path("M-20-24Q-20-35-8-38Q-19-28-14-15Z", "#ffe6a2") +
        el(3, -16, 15, 12, "#ffc763") +
        repeat(3, (i) => el(7 + i * 3, -15 - (i % 2) * 4, 1.1, 1.1, "#ea8739")),
    ) +
    path("M0-42Q9-55 23-46Q16-34 0-42Z", leaf);
  const mat =
    rect(-59, -28, 118, 26, cream, 8) +
    flat(
      repeat(2, (i) =>
        repeat(14, (j) => rect(-55 + j * 8, -26 + i * 20, 6, 2, leaf, 0.6)),
      ) +
        repeat(4, (i) =>
          at(
            [-43, -21, 21, 43][i],
            -15,
            el(0, 0, 7, 4.7, i % 2 ? red : peel) +
              path("M0-4Q1-9 7-6Q6-3 0-4Z", dark) +
              el(-3, -1, 1.5, 0.8, cream),
          ),
        ),
    );
  return {
    186: ["줄무늬 과일 가판대", "가구", 75, stand, 114, 105, 1.04],
    187: ["햇귤 한 상자", "바닥", 20, crate, 52, 41, 0.97],
    188: ["귤 한 알 조명", "천장", 25, light, 48, 88, 0.91],
    189: ["과수원 발매트", "러그", 30, mat, 120, 30, 1.75],
    190: ["귤밭 앞치마", "옷", 25, ""],
    191: ["풋귤 핀", "머리", 10, at(0, -12, fruit("#badb70"), 1.55)],
  };
}
function stationPieces() {
  const blue = "#5d83ab",
    navy = "#43557b",
    cream = "#fff3d4",
    aqua = "#95daeb",
    gold = "#ffc262",
    red = "#e77867";
  const cloud = path(
    "M-13 5C-20 4-19-6-10-5C-7-15 7-14 9-5C18-8 21 4 13 5Z",
    cream,
  );
  const tram =
    repeat(2, (i) =>
      at(i ? 35 : -35, -12, el(0, 0, 11, 11, navy) + el(0, 0, 5, 5, "#aaa9bb")),
    ) +
    path("M-16-83L0-94L16-83L0-72Z") +
    rect(-55, -77, 110, 64, blue, 12) +
    rect(-57, -79, 114, 9, navy, 5) +
    rect(-55, -65, 110, 32, cream, 5) +
    repeat(2, (i) =>
      at(
        i ? 34 : -34,
        -50,
        rect(-14, -11, 28, 22, aqua, 4) +
          flat(path("M-13 1L-3-10H4L-12 7ZM0 6L12-7V-3L4 6Z", "#e1fffa")),
      ),
    ) +
    rect(-15, -63, 30, 48, cream, 4) +
    rect(-11, -59, 22, 22, aqua, 3) +
    path("M0-60V-15") +
    rect(-16, -75, 32, 9, gold, 3) +
    flat(rect(-10, -72, 20, 3, "#f9f2d7", 1)) +
    repeat(2, (i) =>
      at(
        i ? 44 : -44,
        -23,
        el(0, 0, 5.4, 5.4, gold) + flat(el(-1, -1, 2, 2, cream)),
      ),
    ) +
    flat(at(-28, -22, cloud, 0.46) + at(28, -22, cloud, 0.46)) +
    rect(-50, -15, 100, 5, navy, 2);
  const bag =
    rect(-8, -44, 16, 12, navy, 4) +
    rect(-5, -41, 10, 8, cream, 1) +
    repeat(2, (i) => el(i ? 16 : -16, -3, 3, 3, navy)) +
    rect(-25, -36, 50, 31, "#d58c63", 6) +
    rect(-25, -34, 50, 26, "#eca16d", 5) +
    repeat(
      2,
      (i) =>
        rect(i ? 14 : -19, -36, 5, 31, "#ffda95", 1) +
        rect(i ? 13 : -20, -24, 7, 5, gold, 1),
    ) +
    '<g transform="translate(-3 -19) rotate(-12)">' +
    rect(-9, -7, 18, 13, cream, 2) +
    flat(path("M-8 4L-3-2L1 1L4-1L8 4Z", "#71b39e") + el(4, -3, 2, 2, red)) +
    "</g>";
  const sign =
    repeat(
      2,
      (i) =>
        path(i ? "M24-55V-38" : "M-24-55V-38") +
        el(i ? 24 : -24, -56, 2.6, 2.6, navy),
    ) +
    rect(-47, -40, 94, 35, navy, 6) +
    rect(-44, -37, 88, 29, blue, 4) +
    at(0, -21, cloud, 1.12) +
    flat(
      path(
        "M-37-23H-27L-30-26L-28-28L-22-22L-28-16L-30-18L-27-21H-37ZM24-23H34L31-26L33-28L39-22L33-16L31-18L34-21H24Z",
        gold,
      ),
    );
  const ticket =
    path(
      "M-56-29H56Q60-29 60-25V-20C52-19 52-11 60-10V-5Q60-1 56-1H-56Q-60-1-60-5V-10C-52-11-52-19-60-20V-25Q-60-29-56-29Z",
      cream,
    ) +
    flat(
      rect(-52, -25, 77, 20, "#aedbec", 4) +
        repeat(5, (i) => rect(29, -26 + i * 5, 1.2, 2.5, blue, 0.5)) +
        repeat(6, (i) =>
          rect(34 + 3 * i, -22, i % 2 ? 1 : 1.8, 14, navy, 0.4),
        ) +
        at(-38, -13, cloud, 0.67) +
        path("M-25-16H16L12-19H16L22-15L16-11H12L16-14H-25Z", blue),
    );
  const cap =
    path("M-19-17Q-23-26 0-31Q23-26 19-17L16-10H-16Z", blue) +
    rect(-17, -15, 34, 7, navy, 2) +
    flat(rect(-16, -14, 32, 2, gold, 1)) +
    path("M-17-8H17Q11 2-17-5Z", navy) +
    el(0, -19, 5, 5, gold) +
    flat(el(0, -19, 2, 2, cream));
  return {
    192: ["하늘빛 꼬마 전차", "가구", 80, tram, 116, 96, 1.05],
    193: ["여행 가방", "바닥", 20, bag, 52, 46, 1],
    194: ["구름역 표지판", "벽", 25, sign, 96, 60, 1],
    195: ["기차표 러그", "러그", 30, ticket, 122, 30, 1.78],
    196: ["역무원 제복", "옷", 30, ""],
    197: ["구름역 모자", "머리", 15, cap],
  };
}
function aquariumPieces() {
  const deep = "#535a95",
    water = "#71c5d8",
    sea = "#5195bd",
    pink = "#ffa9bd",
    sand = "#ffe5b2",
    mint = "#94e2cf",
    milk = "#fff9f3";
  const jelly = (c) =>
    repeat(3, (i) =>
      at(-7 + 7 * i, 0, path("M-1-11C-6-6 1-5-2-1Q1 2 2-2C4-6-1-5 2-11Z", c)),
    ) +
    path(
      "M-14-12C-14-34 14-34 14-12Q12-6 7-10Q4-5 0-10Q-4-5-7-10Q-12-6-14-12Z",
      c,
    ) +
    flat(
      el(-5, -23, 3, 1.5, milk) +
        repeat(
          2,
          (i) =>
            el(i ? 5 : -5, -16, 1.2, 1.6, deep) +
            el(i ? 8 : -8, -14, 2, 1, "#f67d98"),
        ),
    ) +
    path("M-2-14Q0-12 2-14");
  const tank =
    repeat(2, (i) => rect(i ? 41 : -50, -18, 9, 18, deep, 2)) +
    rect(-57, -94, 114, 85, deep, 10) +
    rect(-52, -89, 104, 68, sea, 8) +
    flat(
      path(
        "M-51-80Q-50-88-43-88H43Q51-88 51-79V-72Q29-79 0-71Q-34-65-51-73Z",
        water,
      ) +
        path("M-33-88H-20L-44-35H-50V-48ZM-14-88H-8L-37-30H-42Z", "#fff4ff32") +
        path(
          "M-51-37Q-41-43-22-36Q9-30 32-39Q45-42 51-35V-29Q51-22 43-22H-43Q-51-22-51-30Z",
          sand,
        ) +
        path(
          "M-45-30Q-51-51-46-60L-41-39Q-36-53-31-52L-38-30ZM27-27Q14-40 17-47L29-33L30-55Q37-52 34-33L44-45Q43-34 36-28Z",
          mint,
        ) +
        repeat(7, (i) =>
          el(-41 + i * 13, -27 - (i % 3) * 2, 2.1, 1.2, "#e9bb89"),
        ),
    ) +
    fine(
      at(-13, -41, jelly(pink), 1.38) +
        at(24, -55, jelly("#dbccff"), 0.9) +
        repeat(5, (i) =>
          el(
            [-38, -34, 9, 13, 41][i],
            [-74, -65, -44, -51, -71][i],
            i % 2 ? 2 : 3,
            i % 2 ? 2 : 3,
            "#cefaff",
          ),
        ),
    ) +
    flat(rect(-48, -17, 96, 3, "#939acc", 1.5) + rect(-9, -18, 18, 5, sand, 2));
  const shell =
    path(
      "M-6-6Q-36-24-22-29Q-23-39-13-38Q0-49 13-38Q23-39 22-29Q36-24 6-6Z",
      pink,
    ) +
    fine(path("M-20-28L-6-13M-12-37L-3-14M12-37L3-14M20-28L6-13")) +
    el(0, -8, 20, 7, "#f78da2") +
    el(0, -16, 11, 11, milk) +
    flat(
      path("M-9-15Q0-5 10-16Q8-6 0-6Q-9-6-9-15", "#edd8eb") +
        el(-4, -20, 3, 2, "white"),
    );
  const pendant =
    path("M0-88V-55") +
    rect(-5, -57, 10, 7, deep, 2) +
    at(0, -2, jelly("#ddbfff"), 1.83);
  const reef =
    path(
      "M-55-23Q-46-31-20-26Q2-32 26-26Q46-31 56-22C65-12 57-3 33-5Q5 1-18-4Q-45 1-55-10Q-62-16-55-23Z",
      sea,
    ) +
    flat(
      path(
        "M-55-18Q-40-29-20-22Q10-29 24-23Q45-27 54-19Q61-8 30-9Q2-3-17-8Q-51-3-55-18Z",
        water,
      ) +
        repeat(2, (i) =>
          at(
            i ? 39 : -39,
            -15,
            path(
              "M0-6L3-2L10-2L5 1L6 5L0 3L-6 5L-5 1L-10-2L-3-2Z",
              i ? sand : pink,
            ) +
              el(0, 0, 1.6, 0.9, milk) +
              el(i ? -13 : 13, -3, 2, 1, milk),
          ),
        ),
    );
  return {
    198: ["몽글 해파리 수조", "가구", 75, tank, 116, 96, 1.05],
    199: ["진주 조개등", "바닥", 25, shell, 54, 46, 0.96],
    200: ["해파리 펜던트등", "천장", 30, pendant, 54, 88, 0.95],
    201: ["불가사리 러그", "러그", 30, reef, 122, 30, 1.8],
    202: ["파도 줄무늬 티", "옷", 20, ""],
    203: ["아기 해파리 핀", "머리", 10, at(0, 0, jelly(pink), 0.94)],
  };
}
const batch = {
  ...firstCollection(),
  ...moonStudy(),
  ...bakeryAndPlants(),
  ...atticPieces(),
  ...musicStudioPieces(),
  ...seasidePieces(),
  ...starryPieces(),
  ...sewingPieces(),
  ...grovePieces(),
  ...snowPieces(),
  ...keepsakes(),
  ...postOfficePieces(),
  ...laundryPieces(),
  ...teaHousePieces(),
  ...fruitMarketPieces(),
  ...stationPieces(),
  ...aquariumPieces(),
};
for (const [key, [name, slot, price, artwork]] of Object.entries(batch)) {
  const id = Number(key);
  if (id !== catalog.length) throw Error("Unexpected item id " + id);
  catalog.push([name, price, slot === "머리" ? "머리핀" : slot, artwork]);
}
function wearable(id) {
  return catalog[id][2] === "머리핀"
    ? "hat"
    : catalog[id][2] === "옷"
      ? "coat"
      : null;
}
function dims(id) {
  if (batch[id]?.[4]) return batch[id].slice(4, 6);
  return id === -1
    ? [78, 78]
    : {
        0: [46, 48],
        3: [36, 25],
        4: [42, 66],
        7: [36, 29],
        13: [43, 48],
        18: [50, 66],
        21: [36, 25],
        23: [56, 44],
        24: [50, 57],
        25: [45, 45],
        26: [50, 54],
        27: [46, 32],
        29: [52, 57],
        33: [54, 53],
        34: [46, 54],
        1: [145, 55],
        2: [119, 30],
        5: [145, 55],
        6: [119, 30],
        8: [145, 55],
        9: [119, 30],
        14: [74, 94],
        15: [96, 48],
        16: [94, 16],
        17: [70, 48],
        19: [140, 67],
        20: [50, 88],
        22: [58, 90],
        28: [102, 92],
        35: [74, 76],
      }[id] || [52, 66];
}
const itemArt = (id) =>
  id === villageGift ? villagePortraits[theme.season] : catalog[id][3];
function tile(id) {
  if (wearable(id) === "coat")
    return svg(
      at(
        1.4,
        -37,
        outline(
          outfit(id) +
            arm(null, id, "down", false) +
            arm(null, id, "down", true),
        ),
        2.8,
      ),
      70,
      61,
    );
  const [w, h] = dims(id);
  const hat = wearable(id) === "hat";
  // The earmuffs span 60 units, including both ear pads.
  const scale = hat ? (id === 154 ? 1 : 1.15) : Math.min(1.35, 60 / w, 49 / h);
  const y = hat ? 48 : 30.5 + (h * scale) / 2;
  return svg(
    at(35, y, drawObject(itemArt(id), roomPen.tile, scale), scale),
    70,
    61,
  );
}
const finishes = {
  wall: [
    "#f5eaf2",
    "#e6f3ef",
    "#fff0d8",
    "#e6ebfa",
    "#f7c9d6",
    "#dbcaed",
    "#bbdcee",
    "#c3dfcd",
    "#f9e7a7",
    "#e9d5c5",
    "#c8c8df",
    "#ffdabd",
  ],
  floor: [
    "#ecc9a6",
    "#f2d5c1",
    "#edcfab",
    "#dcc3b9",
    "#fbebdb",
    "#deb78c",
    "#bd8d70",
    "#9e7768",
    "#debfca",
    "#c8bad7",
    "#b7cdd7",
    "#b9cdbb",
  ],
  roof: [
    "#bba4df",
    "#fbad99",
    "#edd18c",
    "#8bc7be",
    "#ce7596",
    "#9c80b6",
    "#729cd5",
    "#769b77",
    "#ef9b50",
    "#ab765f",
    "#6b729a",
    "#dd6e67",
  ],
  pattern: [
    "민무늬",
    "물방울",
    "다이아",
    "줄무늬",
    "체크",
    "꽃무늬",
    "별무늬",
    "하트",
  ],
};
const finishNames = {
  wall: [
    "라일락",
    "박하",
    "크림",
    "연보라",
    "장미",
    "라벤더",
    "하늘",
    "세이지",
    "레몬",
    "밀크티",
    "안개",
    "복숭아",
  ],
  floor: [
    "원목",
    "살구",
    "자작나무",
    "코코아",
    "아이보리",
    "꿀빛",
    "밤나무",
    "호두나무",
    "로즈",
    "보랏빛",
    "회청색",
    "연두",
  ],
  roof: [
    "라일락",
    "살구",
    "버터",
    "민트",
    "장미",
    "포도",
    "파랑",
    "숲",
    "귤",
    "밤색",
    "남색",
    "체리",
  ],
};
function finishValue(key, i) {
  return key === "wall" || key === "pattern" ? i : finishes[key][i];
}
const motifInk = [
  "#bf92aa",
  "#78b59f",
  "#cc974e",
  "#8396c5",
  "#c5728c",
  "#9571bc",
  "#5695b7",
  "#5e9879",
  "#bf8e39",
  "#ae795b",
  "#7d7aaa",
  "#cf7956",
];
function motifs(pattern, wall, width, height) {
  if (!pattern) return "";
  const tint = motifInk[wall],
    ivory = "#fffdf5",
    id = "fabric" + ++roomSerial;
  let w = 36,
    h = 36,
    unit = "";
  const fade = (a, body) => '<g opacity="' + a + '">' + body + "</g>";
  const scatter = (body) =>
    at(w / 4, h / 4, body) + at((3 * w) / 4, (3 * h) / 4, body);
  if (pattern === 1) {
    w = h = 32;
    unit = scatter(fade(0.82, el(0, 0, 2.2, 2.2, ivory)));
  } else if (pattern === 2) {
    w = 36;
    h = 48;
    unit =
      fade(0.16, path("M18 0L36 24L18 48L0 24Z", tint)) +
      '<g stroke="' +
      ivory +
      '" stroke-width="1.1" opacity=".82">' +
      path("M0 0L36 48M0 48L36 0") +
      "</g>" +
      fade(0.62, el(18, 24, 1.7, 1.7, ivory));
  } else if (pattern === 3) {
    w = 18;
    unit =
      fade(0.42, rect(0, 0, 6, h, ivory, 0)) +
      fade(0.2, rect(9, 0, 1, h, tint, 0));
  } else if (pattern === 4) {
    w = h = 24;
    unit =
      fade(0.38, rect(0, 0, w, h, ivory, 0)) +
      fade(0.22, rect(0, 0, 12, h, tint, 0)) +
      fade(0.22, rect(0, 0, w, 12, tint, 0));
  } else if (pattern === 5) {
    w = 54;
    h = 46;
    const bloom =
      fade(0.74, path("M0 7Q-7 7-7 3Q-2 3 0 7Q2 1 6 1Q6 6 0 7", "#8db79c")) +
      repeat(
        5,
        (i) =>
          '<g transform="rotate(' +
          i * 72 +
          ')">' +
          el(0, -3, 1.8, 2.5, ivory) +
          "</g>",
      ) +
      el(0, 0, 1.75, 1.75, "#eeb06d");
    unit =
      scatter(bloom) +
      fade(0.44, el(40, 11, 1.45, 1.45, tint) + el(13, 34, 1.45, 1.45, tint));
  } else if (pattern === 6) {
    w = 46;
    h = 40;
    const spark = path(
      "M0-6Q.6-.7 4.3 0Q.6.6 0 6Q-.6.6-4.3 0Q-.6-.7 0-6",
      ivory,
    );
    unit =
      at(11, 10, spark) +
      at(34, 30, spark, 0.62) +
      fade(0.5, el(37, 9, 1.3, 1.3, tint) + el(10, 29, 1, 1, tint));
  } else {
    w = 42;
    h = 38;
    unit = scatter(fade(0.43, path("M0 4C-10-2-3-7 0-3C3-7 10-2 0 4", tint)));
  }
  return (
    '<defs><pattern patternUnits="userSpaceOnUse" id="' +
    id +
    '" width="' +
    w +
    '" height="' +
    h +
    '">' +
    flat(unit) +
    "</pattern></defs>" +
    flat(rect(0, 0, width, height, "url(#" + id + ")", 0))
  );
}
function wallpaper(c) {
  return motifs(c.pattern, c.wall, 460, 166);
}
// Each piece has one physical support. Attached pieces follow their parent.
catalog[33][1] = 20;
catalog[34][1] = 20;

const kinds = {
  가구: [1, 5, 8, 15, 19, 28],
  러그: [2, 6, 9],
  바닥: [4, 14, 22, 27, 29, 34],
  벽: [16, 18, 24, 33],
  천장: [20, 35],
  선반: [0, 3, 13, 23, 25],
  책상: [17, 21, 26],
  소파: [7],
  머리: [10, 11, 12, 32, 36, ...headwear.map((_, i) => 38 + i)],
  옷: Object.keys(clothes).map(Number),
  캐릭터: [-1],
};
for (const [id, [, slot]] of Object.entries(batch)) {
  if (slot !== "옷") kinds[slot].push(Number(id));
}
function kind(id) {
  return Object.keys(kinds).find((k) => kinds[k].includes(id));
}
const host = {
  선반: [16, 144],
  책상: [15, 65, 112, 120, 134],
  소파: [1, 5, 8, 63, 119, 136],
};
const get = (c, id) => c.items.find((p) => p.id === id);
const sizeOf = (id) =>
  batch[id]?.[6] ||
  {
    [-1]: roomPen.petScale,
    2: 1.83,
    6: 1.83,
    9: 1.83,
    15: 1.33,
    16: 1.23,
    17: 0.79,
    20: 0.85,
    35: 0.95,
    14: 0.8,
    22: 0.88,
    29: 0.82,
    34: 0.84,
    4: 0.72,
    0: 0.84,
    13: 0.85,
    23: 0.83,
    25: 0.86,
    26: 0.9,
  }[id] ||
  1;
const isShelf = (id) => host.선반.includes(id);
function anchorsFor(c, id) {
  const k = kind(id),
    parent = c.items.find((p) => host[k]?.includes(p.id));
  if (host[k] && !parent) return [];
  const positions =
    {
      가구: [
        [85, 205],
        [230, 203],
        [375, 205],
      ],
      러그: [
        [230, 263],
        [119, 262],
        [341, 262],
      ],
      바닥: [
        [34, 249],
        [94, 245],
        [151, 246],
        [309, 246],
        [366, 245],
        [426, 249],
      ],
      벽: isShelf(id)
        ? [
            [310, 84],
            [310, 58],
            [380, 76],
            [240, 76],
          ]
        : [
            [207, 86],
            [278, 86],
            [348, 86],
            [417, 86],
            [207, 130],
            [278, 130],
            [348, 130],
            [417, 130],
          ],
      천장: [
        [420, (id === 69 ? 75 : id === 35 ? 72 : 88) * sizeOf(id)],
        [210, (id === 69 ? 75 : id === 35 ? 72 : 88) * sizeOf(id)],
        [278, (id === 69 ? 75 : id === 35 ? 72 : 88) * sizeOf(id)],
        [348, (id === 69 ? 75 : id === 35 ? 72 : 88) * sizeOf(id)],
      ],
      캐릭터: [
        [230, 239],
        [133, 239],
        [327, 239],
        [230, 257],
      ],
      선반: [
        [-28, -11],
        [28, -11],
      ],
      책상: [
        [-29, -62],
        [30, -62],
      ],
      소파: [
        [-28, [119, 136].includes(parent?.id) ? -23 : -19],
        [28, [119, 136].includes(parent?.id) ? -23 : -19],
      ],
    }[k] || [];
  const offset = parent ? place(c, parent) : { x: 0, y: 0 };

  return positions.map(([x, y], i) => ({
    x: x + offset.x,
    y: y + offset.y + (id === 4 ? 10 : [29, 34].includes(id) ? 6 : 0),
    i,
  }));
}
function place(c, p) {
  return anchorsFor(c, p.id)[p.slot];
}
const isSofa = (id) => host.소파.includes(id);
const matchingStyle = (id, other) =>
  id !== other &&
  ((kind(id) === "러그" && kind(other) === "러그") ||
    (isSofa(id) && isSofa(other)) ||
    (isShelf(id) && isShelf(other)) ||
    (host.책상.includes(id) && host.책상.includes(other)));
function conflicts(c, id, q) {
  const k = kind(id);
  return c.items.filter((p) => {
    if (p.id === id) return false;
    if (isShelf(id) && isShelf(p.id)) return true;
    const pk = kind(p.id);
    if (["천장", "벽"].includes(k) && ["천장", "벽"].includes(pk)) {
      const pos = place(c, p);
      const dx = Math.abs(pos.x - q.x);
      // A picture can fit underneath a short mobile, but keep the shelf clear for its contents.
      const upper = (n, y) => y - (isShelf(n) ? 58 : dims(n)[1] * sizeOf(n));
      const lower = (n, y) => y + (isShelf(n) ? 8 : 0);
      if (
        lower(p.id, pos.y) + 4 <= upper(id, q.y) ||
        lower(id, q.y) + 4 <= upper(p.id, pos.y)
      )
        return false;
      const half = (id) => (isShelf(id) ? 57 : (dims(id)[0] * sizeOf(id)) / 2);
      return dx < half(id) + half(p.id) + 2;
    }
    if ([k, pk].includes("바닥") && [k, pk].includes("캐릭터"))
      return Math.abs(place(c, p).x - q.x) < 66;
    return matchingStyle(id, p.id) || (pk === k && p.slot === q.i);
  });
}
// Empty destinations for initial layouts and unoccupied shop previews.
function slots(c, id) {
  return anchorsFor(c, id).filter((q) => !conflicts(c, id, q).length);
}
// Resolve on a copy so the drag preview, tap, keyboard and undo agree.
function planMove(c, id, i) {
  const q = anchorsFor(c, id)[i];
  if (!q) return null;
  const hits = conflicts(c, id, q);
  if (hits.some((p) => p.id === -1) || (id === -1 && hits.length)) return null;
  const next = { ...c, items: c.items.map((p) => ({ ...p })) };
  const original = get(c, id) || c.items.find((p) => matchingStyle(id, p.id));
  // Keep compatible attachments, e.g. cushion on a new sofa.
  if (original) Object.assign(get(next, original.id), { id, slot: i });
  else next.items.push({ id, slot: i, flip: false });
  const blockers = hits.filter((p) => p !== original);
  let swapped = false;
  if (original && blockers.length === 1 && kind(blockers[0].id) === kind(id)) {
    const other = get(next, blockers[0].id);
    const home = place(c, original);
    const spots = slots(next, other.id).sort(
      (a, b) =>
        Math.hypot(a.x - home.x, a.y - home.y) -
        Math.hypot(b.x - home.x, b.y - home.y),
    );
    if (spots.length && Math.abs(spots[0].x - home.x) < 45) {
      other.slot = spots[0].i;
      swapped = true;
    }
  }
  if (!swapped) for (const p of blockers) removePiece(next, p.id);
  const stored = c.items.filter((p) => !get(next, p.id)).map((p) => p.id);
  return { next, hits, stored, swapped };
}
function destinations(c, id) {
  return anchorsFor(c, id).flatMap((q) => {
    if (q.i === get(c, id)?.slot) return [];
    const plan = planMove(c, id, q.i);
    if (!plan) return [];
    const target = plan.hits.find(
      (p) => !matchingStyle(id, p.id) || p.slot === q.i,
    );
    const marker =
      target &&
      kind(target.id) === kind(id) &&
      !isShelf(id) &&
      !isShelf(target.id)
        ? target.id
        : id;
    const cy = q.y - Math.min(28, (dims(marker)[1] * sizeOf(marker)) / 2);
    return [{ ...q, cy, plan, target }];
  });
}

// Build each shop preview from the last saved room, never from another preview.
// A missing support can only be added from the user's inventory.
function shopPlacement(room, id, owned, slot = null) {
  const accessory = wearable(id);
  if (accessory)
    return { next: { ...room, [accessory]: id }, choices: [], stored: [] };
  if (get(room, id)) return { next: room, choices: [], stored: [] };
  let base = room,
    support;
  const supports = host[kind(id)];
  if (supports && !room.items.some((p) => supports.includes(p.id))) {
    support = supports.find((item) => owned.has(item));
    if (support == null) return null;
    const best = destinations(room, support).sort(
      (a, b) => a.plan.stored.length - b.plan.stored.length,
    )[0];
    if (!best) return null;
    base = best.plan.next;
  }
  const choices = destinations(base, id);
  const prior = base.items.find((p) => matchingStyle(id, p.id));
  const target =
    choices.find((q) => q.i === slot) ??
    choices.find((q) => q.i === prior?.slot) ??
    choices
      .slice()
      .sort((a, b) => a.plan.stored.length - b.plan.stored.length)[0];
  if (!target) return null;
  const next = target.plan.next;
  const stored = room.items.filter((p) => !get(next, p.id)).map((p) => p.id);
  return { next, choices, target, support, stored };
}

function put(c, id, i) {
  if (id !== -1 && wearable(id)) {
    c[wearable(id)] = id;
    return true;
  }
  const loc = slots(c, id).find((q) => i == null || q.i === i);
  if (!loc) return false;
  const p = get(c, id);
  if (p) p.slot = loc.i;
  else c.items.push({ id, slot: loc.i, flip: false });
  return true;
}
function removePiece(c, id) {
  if (id === -1) return;
  c.items = c.items.filter(
    (p) => p.id !== id && !host[kind(p.id)]?.includes(id),
  );
}
function design(wall, floor, pattern, items) {
  let c = { wall, floor, pattern, items: [] };
  for (let spec of items) {
    let [id, i] = Array.isArray(spec) ? spec : [spec];
    if (!put(c, id, i)) throw Error("layout " + id);
  }
  return c;
}
const layouts = [
  design(2, "#ecc9a6", 0, [
    -1,
    2,
    1,
    7,
    [15, 2],
    16,
    3,
    0,
    24,
    20,
    [27, 1],
    21,
    [4, 5],
  ]),
  design(0, "#f2d5c1", 1, [
    -1,
    2,
    [1, 2],
    7,
    15,
    [16, 0],
    0,
    3,
    21,
    [18, 0],
    35,
    [27, 1],
  ]),
  design(1, "#edcfab", 2, [
    [-1, 2],
    [2, 2],
    28,
    [1, 2],
    [7, 1],
    [16, 3],
    0,
    3,
    [18, 2],
    20,
    [29, 0],
    [27, 1],
  ]),
];

const startingItems = [
  0, 1, 2, 3, 7, 15, 16, 18, 20, 24, 27, 30, 31, 39, 47, 4, 11, 21, 28, 29, 35,
];
function defaultRoom() {
  return {
    ...structuredClone(layouts[1]),
    roof: finishes.roof[0],
    pet: 0,
    gesture: 0,
    hat: 11,
    coat: 30,
  };
}
export const stageGoals = [1, 3, 5, 9, 14, 20];
// Paid days survive edits. A restored date or one before enrollment
// cannot fill a bonus slot, even if the original entry is removed.
export function recordProgress({ month, progress, eligible, start }) {
  const count = progress.paid.length;
  const next = 7 * (Math.floor(count / 7) + 1);
  const last = new Date(Date.UTC(+month.slice(0, 4), +month.slice(5), 0)).getUTCDate();
  const unavailable = new Set([...progress.paid, ...(progress.excluded || [])]);
  let possible = count;
  for (let day = 1; day <= last; day++) {
    const date = month + "-" + String(day).padStart(2, "0");
    if ((!start || date >= start) && !unavailable.has(day)) possible++;
  }
  return {
    count,
    remaining: eligible && next <= possible ? next - count : null,
    completed: count > 0 && count % 7 === 0,
  };
}

const reward = { day: 10, extra: 21, close: 50 };
const earnedCandy = (n) => n * reward.day + Math.floor(n / 7) * reward.extra;

export {
  shopPlacement,
  pink,
  pine,
  ink,
  landscapes,
  skyWash,
  skyDisk,
  tintFor,
  repeat,
  blossom,
  anchorsFor,
  art,
  at,
  backdrop,
  batch,
  catalog,
  conflicts,
  cottage,
  defaultRoom,
  destinations,
  dims,
  drawObject,
  earnedCandy,
  el,
  finishNames,
  finishValue,
  finishes,
  flat,
  furniture,
  gesture,
  gestures,
  get,
  giftSeasons,
  host,
  isShelf,
  itemArt,
  kind,
  kinds,
  layouts,
  matchingStyle,
  monthGifts,
  motifs,
  names,
  newDisplays,
  themeRoom,
  outfit,
  path,
  pet,
  place,
  planMove,
  put,
  rect,
  removePiece,
  reward,
  roomPen,
  seasons,
  sizeOf,
  slots,
  souvenirs,
  startingItems,
  svg,
  theme,
  tile,
  villageGift,
  wearable,
};
