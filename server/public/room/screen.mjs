import {
  earnedCandy,
  art,
  at,
  backdrop,
  batch,
  catalog,
  cottage,
  destinations,
  dims,
  drawObject,
  el,
  finishNames,
  finishValue,
  finishes,
  flat,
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
  path,
  pet,
  place,
  planMove,
  put,
  rect,
  removePiece,
  reward,
  recordProgress,
  roomPen,
  seasons,
  sizeOf,
  shopPlacement,
  slots,
  souvenirs,
  svg,
  theme,
  tile,
  villageGift,
  wearable,
} from "./model.mjs";
const $ = (id) => document.getElementById(id),
  box = $("box");
let link,
  snapshot,
  month,
  tab = 1,
  points = 0,
  owned,
  me,
  notice,
  sending = false;
const won = (n) => n.toLocaleString("ko-KR") + "원";
const iso = (d) => month + "-" + String(d).padStart(2, "0");
const dayCount = () =>
  new Date(Date.UTC(+month.slice(0, 4), +month.slice(5), 0)).getUTCDate();
const monthLabel = (m) => m.slice(0, 4) + "년 " + Number(m.slice(5)) + "월";
const bookMonth = () =>
  link.ledger.months[month] || { transactions: [], budgetsById: {} };
function button(label, cmd, cls = "", disabled = false) {
  return (
    '<button class="' +
    cls +
    '" data-do="' +
    cmd +
    '" ' +
    (disabled ? "disabled" : "") +
    ">" +
    label +
    "</button>"
  );
}
function apply(state) {
  snapshot = state;
  link.activity?.(state.activity);
  pendingRequests = state.scenery?.pending ?? pendingRequests;
  month = state.month;
  points = state.points;
  owned = new Set(state.owned);
  me = state.layout;
  liked.clear();
  for (const i of state.likes) liked.add(i);
  theme.season = (Math.floor((+state.today.slice(5, 7) % 12) / 3) + 3) % 4;
  const hour = (new Date().getUTCHours() + 9) % 24;
  theme.time =
    hour < 5
      ? 4
      : hour < 7
        ? 0
        : hour < 11
          ? 1
          : hour < 17
            ? 2
            : hour < 20
              ? 3
              : 4;
  if (state.scenery?.season != null) {
    theme.season = state.scenery.season;
    theme.time = state.scenery.sky;
  }
}
let social, pendingRequests = 0;
async function community(action = "list", index) {
  if (sending || !link.social) return;
  sending = true;
  document.body.inert = true;
  const finish = link.progress?.({
    list: "마을 여는 중", home: "내 방 여는 중", add: "코드 확인 중",
    request: "친구 신청 중", invite: "초대 중", visit: "방문 중", resident: "방문 중",
    candySend: "별사탕 보내는 중", note: "방명록 작성 중", sendCheer: "응원 보내는 중",
    theme: "풍경 저장 중", create: "마을 만드는 중", join: "마을 참여 중",
  }[action] || "처리 중");
  try {
    if (!social) {
      const style = document.createElement("link");
      style.rel = "stylesheet";
      style.href = "./social.css";
      document.head.append(style);
      const { createSocial } = await import("./social.mjs");
      social = createSocial({
        call: link.social,
        practice: link.practice,
        candyIcon,
        openToday,
        getRoom: () => me,
        getState: () => snapshot,
        button,
        go,
        scene,
        modal,
        title,
        panel,
        say,
        escapeText,
        box,
        refresh: async (key = month, inbox = false) =>
          apply(await link.call({ action: "read", month: key, inbox })),
      });
    }
    await social.run(action, index);
  } catch (e) {
    const message =
      {
        400: "입력한 내용을 확인해 주세요.",
        401: "로그인이 바뀌었어요. 다시 로그인해 주세요.",
        403: "초대가 만료됐거나 지금은 이용할 수 없어요. 친구 관계와 초대를 확인해 주세요.",
        409: "정원이 찼거나 다른 기기에서 정보가 바뀌었어요. 새로고침해서 확인해 주세요.",
        429: "오늘 이미 보냈거나 요청이 많아요. 잠시 후 다시 확인해 주세요.",
      }[e] || "연결을 확인하고 다시 열어 주세요.";
    if ((e === 401 || e === 403) && tab === 3) go(1);
    modal(
      "잠깐만요",
      "<p>" + message + "</p>" + button("닫기", "dismiss()", "wide"),
    );
  } finally {
    finish?.();
    sending = false;
    document.body.inert = false;
  }
}
window.spaceBusy = () => sending;
window.spaceDirty = () => !!draft && JSON.stringify(draft) !== JSON.stringify(me);
// Only nested screens and dialogs consume browser Back. Filter changes never do.
window.hasRoomLayer = () => box.open || !!draft || tab > 1;
window.backInRoom = () => {
  if (sending) return;
  if (box.open) return box.close();
  if (draft) {
    if (!window.spaceDirty() || confirm("적용하지 않은 방 꾸미기를 취소할까요?")) editDone(false);
  } else if (tab === 3) {
    community(social.visiting() ? "list" : "home");
  } else if (tab > 1) go(tab === 4 ? giftOrigin : 1);
};
const syncLayers = () => link?.layersChanged?.();
new MutationObserver(syncLayers).observe(box, { attributes: true, attributeFilter: ["open"] });
window.openSpace = async (context, initial) => {
  link = context;
  if (context.practice) {
    const { practiceSpace } = await import("./practice.mjs");
    link = { ...context, ...practiceSpace(context.trial, context.ledger) };
  }
  // Older cached entry pages still ask this frame to do the initial read.
  if (!initial || context.practice) {
    const active = link.hasBook && Object.hasOwn(link.ledger.months, link.active)
      ? link.active : undefined;
    initial = await link.call({
      action: "read",
      month: context.space === "calendar" ? context.returnDate?.slice(0, 7) || active : undefined,
      inbox: context.space === "room" && !!link.social,
    });
  }
  apply(initial);
  shownGift = monthGifts[+month.slice(5) - 1];
  go(context.space === "calendar" ? 0 : 1);
  if (context.returnDate) detail(Number(context.returnDate.slice(-2)));
};
async function update(action, data = {}) {
  if (sending) return false;
  const old = points;
  sending = true;
  document.body.inert = true;
  const finish = link.progress?.({
    read: "달력 여는 중", zero: "무지출 저장 중", close: "결산 중",
    buy: "구매 중", like: "찜 목록 저장 중", save: "내 방 저장 중",
  }[action] || "저장 중");
  try {
    apply(
      await link.call({ month, action, version: snapshot.version, ...data }),
    );
    if (action === "zero" && data.active && link.recordNotice)
      link.recordNotice(points - old);
    else if (action !== "close" && points > old) say("별사탕을 " + (points - old) + "개 받았어요.");
    else $("toast").textContent = "";
    return true;
  } catch (code) {
    $("toast").textContent = "";
    const reason =
      {
        400: "지금은 적용할 수 없어요. 항목과 날짜를 확인해 주세요.",
        401: "로그인이 바뀌었어요. 새로고침해 주세요.",
        409: "다른 화면에서 먼저 저장했어요. 변경 내용을 덮어쓰지 않았어요. 새로고침해 주세요.",
        422: "별사탕이 부족해요.",
        429: "잠시 후 다시 시도해 주세요.",
      }[code] ||
      "저장 결과를 확인할 수 없어요. 연결을 확인한 뒤 다시 열어 주세요.";
    modal(
      "변경 내용 확인",
      "<p>" + reason + "</p>" + button("확인", "dismiss()", "wide"),
    );
    return false;
  } finally {
    finish?.();
    sending = false;
    document.body.inert = false;
  }
}
function go(n, group = "전체") {
  if (tab === 2) {
    lastPlacement = null;
    purchased = null;
    shoppingDrag = null;
    shopSlot = null;
    $("toast").textContent = "";
  }
  box.close();
  if (tab === 3 && n !== 3) social?.clear();
  tab = n;
  trying = null;
  link.markTab(n === 0 ? "calendar" : "room");
  if (n === 2) resetShop(group);
  render();
  window.scrollTo(0, 0);
}
function render() {
  $("view").innerHTML = {
    0: calendar,
    1: home,
    2: storefront,
    3: () => social.view(),
    4: giftAlbum,
  }[tab]();
  syncLayers();
}
const candyIcon =
  '<svg class="candyIcon" aria-hidden="true" viewBox="0 0 26 26"><path d="M11 4Q13 0 15 4L17 7 21 7Q25 7 23 11L20.5 14 22 18Q23 22 19 21L15 20 12 23Q9 26 8.5 21L8 18 4 16Q0 14 4 11L7 9 7 5Q7 2 11 4Z" fill="#ffda82" stroke="#86586b" stroke-width="1.5" stroke-linejoin="round"/><path d="M9 13 12 9 16 11 15 16 11 17Z" fill="#fff0ae"/><path d="M10 8 9 10" stroke="#fff" stroke-linecap="round" stroke-width="2.4"/></svg>';
function recordGoal() {
  if (!snapshot.eligible) return "";
  const { count, remaining, completed } = recordProgress(snapshot);
  const label = completed
    ? count + "일 적립 완료 · 보너스 " + reward.extra + "개를 받았어요."
    : remaining
      ? "다음 보너스까지 " + remaining + "일 · " + (count % 7) + "/7일 · 별사탕 " + reward.extra + "개"
      : count >= 28
        ? "이번 달 누적 보상을 모두 받았어요."
        : "기록한 날마다 별사탕 " + reward.day + "개를 받아요.";
  const filled = completed ? 7 : count % 7;
  const strip = completed || remaining
    ? '<span class="candySteps" aria-hidden="true">' + candyIcon.repeat(filled) +
      '<span class="emptySteps">' + candyIcon.repeat(7 - filled) + "</span></span>"
    : "";
  return '<div class="recordGoal">' + strip + "<small>" + label + "</small></div>";
}

// Only forecast from daily records and attainable seven-day bonuses.
// A month change resets the bonus counter, but never the user's balance.
function wishDays(cost) {
  let left = cost - points, count = snapshot.progress.paid.length;
  if (left <= 0 || month !== snapshot.today.slice(0,7)) return "";
  let date = new Date(snapshot.today + "T00:00:00Z"), days = 0;
  for (let i = 0; i < 366; i++, date.setUTCDate(date.getUTCDate() + 1)) {
    const key = date.toISOString().slice(0, 7), d = date.getUTCDate();
    if (i && d === 1) count = 0;
    if (key === month && (snapshot.progress.paid.includes(d) || snapshot.progress.excluded?.includes(d))) continue;
    days++;
    left -= earnedCandy(count + 1) - earnedCandy(count);
    count++;
    if (left <= 0) return "하루 한 번 기록하면 약 " + days + "일";
  }
  return "";
}
function wishCard() {
  const id = [...liked]
    .filter(i => !owned.has(i) && !souvenirs.has(i) && catalog[i]?.[1] > 0)
    .sort((a, b) => catalog[a][1] - catalog[b][1])[0];
  if (id == null) return "";
  const [name, price] = catalog[id];
  const estimate = wishDays(price);
  return button(
    '<span class="wishArt">' + tile(id) + "</span><span><b>찜한 " + escapeText(name) +
    "</b><small>" + (price > points ? "별사탕 " + (price - points) + "개 더 모으면 돼요." : "이제 살 수 있어요!") +
    '</small><progress max="' + price + '" value="' + Math.min(price,points) + '" aria-label="구매까지 모은 별사탕"></progress>' +
    '<small>' + points + ' / ' + price + '개' + (estimate ? ' · ' + estimate : '') + '</small></span><span class="wishLink">상점 보기 ›</span>',
    "viewWish(" + id + ")", "wishCard",
  );
}
function viewWish(id) {
  go(2, "찜");
  preview(id);
}

function openToday() {
  go(0);
  const cell = document.querySelector(".calendar .today");
  cell?.focus({ preventScroll: true });
  cell?.scrollIntoView({ block: "center" });
  if (cell) detail(+snapshot.today.slice(-2));
}
async function todayEntry() {
  const key = snapshot.today.slice(0, 7);
  if (month !== key && !(await update("read", { month: key }))) return;
  openToday();
}

function recordCard() {
  const d = +snapshot.today.slice(-2);
  const current = month === snapshot.today.slice(0, 7);
  const zero = current && snapshot.progress.zero.includes(d);
  const recorded = zero || (current && spends(d).length > 0);
  const heading = current
    ? zero ? "오늘은 무지출" : recorded ? "오늘 기록 완료" : "오늘은 어땠나요?"
    : Number(month.slice(5)) + "월 기록";
  return panel(
    '<div class="split"><h2 class="mood">' + mascot(zero ? 4 : recorded ? 3 : 2) + heading + "</h2>" +
      button(recorded ? "오늘 내역" : "오늘 기록", "todayEntry()") + "</div>",
    "<small>" + Number(month.slice(5)) + "월 별사탕 적립 " + snapshot.progress.paid.length +
      "일</small>" + recordGoal() + wishCard(),
    "recordCard",
  );
}

function home() {
  if (draft) return editor();
  return (
    '<div class="home">' +
    title(
      escapeText(link.nickname) + "의 방",
      link.practice ? "예시 별사탕으로 방을 꾸며 보세요." : "",
      button(candyIcon + "별사탕 내역", "wallet()", "wallet"),
    ) +
    panel(
      "",
      '<div class="habitat">' +
        scene(me) +
        '</div><div class="roomLinks' +
        (link.social ? " withTown" : "") +
        '">' +
        [
          [1, "꾸미기", "startEdit()"],
          [87, "상점", "go(2)"],
          [
            monthGifts[+snapshot.today.slice(5, 7) - 1],
            "기념품",
            "openGifts()",
          ],
        ]
          .map(([id, n, cmd]) => button(tile(id) + n, cmd))
          .join("") +
        (link.social
          ? button(
              svg(at(60, 90, cottage(me, false, theme.season)), 120, 104) +
                "친구·마을" +
                (pendingRequests
                  ? '<span class="inboxBadge" aria-label="받은 요청 ' + pendingRequests + '건">' + pendingRequests + '</span>'
                  : ""),
              "community()",
            )
          : "") +
        "</div>",
      "roomHome",
    ) +
    recordCard() + "</div>"
  );
}
function wallet() {
  modal(
    "별사탕 " + points + "개",
    "<p>지출을 적거나 무지출로 표시한 날마다 " + reward.day + "개를 받아요. 한 달 안에 7일을 채울 때마다 " +
      reward.extra + "개를 더 받아요. 연속으로 쓰지 않아도 돼요.</p>" +
      "<p>월말 결산을 마치면 " + reward.close + "개와 기념품을 받아요." +
      (link.social ? "<br>친구가 보낸 별사탕은 자동으로 더해져요." : "") +
      "</p>" +
      button("상점 구경하기", "go(2)", "wide primary") +
      "<h3>최근 내역</h3>" +
      snapshot.history
        .map(
          ([why, n]) =>
            '<div class="line split">' +
            escapeText(why) +
            "<em>" +
            (n > 0 ? "+" : "") +
            n +
            "</em></div>",
        )
        .join(""),
  );
}
let shopSlot = null,
  purchased = null,
  lastPlacement = null,
  shoppingDrag = null;

// If a filter removes the purchased card, anchor a nearby product instead.
function redrawShop(onlyPreview = false) {
  const fittingBox = $("fitting");
  const top = fittingBox.getBoundingClientRect().bottom;
  const y = window.scrollY;
  const cards = [...document.querySelectorAll("[data-sample]")];
  const anchors = y
    ? cards
        .map((el) => [el.dataset.sample, el.getBoundingClientRect().top])
        .filter(([, t]) => t >= top - 1 && t < innerHeight)
    : [];
  if (onlyPreview) fittingBox.innerHTML = fitting();
  else render();
  if (y) {
    for (const [id, t] of anchors) {
      const el = document.querySelector('[data-sample="' + id + '"]');
      if (el) {
        window.scrollBy(0, el.getBoundingClientRect().top - t);
        return;
      }
    }
    window.scrollTo(0, y);
  }
}
async function buy(id) {
  if (
    tab !== 2 ||
    id !== trying ||
    owned.has(id) ||
    !(await update("buy", { id }))
  )
    return;
  purchased = id;
  redrawShop();
}
async function placeFromShop(id) {
  if (tab !== 2 || trying !== id || !owned.has(id) || current(id)) return;
  const plan = shopPlacement(me, id, owned, shopSlot);
  if (!plan) return;
  const previous = me;
  if (!(await update("save", { layout: plan.next }))) return;
  lastPlacement = { previous, id };
  purchased = null;
  shopSlot = null;
  redrawShop();
}
async function undoShop() {
  if (tab !== 2 || lastPlacement?.id !== trying || trying == null) return;
  if (!(await update("save", { layout: lastPlacement.previous }))) return;
  lastPlacement = null;
  trying = null;
  shopSlot = null;
  redrawShop();
  say("이전 배치로 되돌렸어요.");
}

// Keep the position marker clear of the character’s face.
function markerY(q, plan) {
  const actor = place(plan.next, get(plan.next, -1));
  return kind(trying) === "가구" &&
    q.i !== plan.target.i &&
    Math.abs(q.x - actor.x) < 44
    ? actor.y - 102
    : q.cy;
}
function shopScene(next, plan) {
  const marks =
    plan?.choices.length > 1
      ? plan.choices
          .map((q) => {
            const chosen = q.i === plan.target.i;
            const x = q.x,
              y = markerY(q, plan);
            const blocked = q.target != null;
            const width = Math.max(
              42,
              Math.min(128, dims(trying)[0] * sizeOf(trying) + 6),
            );
            const height = Math.max(
              36,
              Math.min(86, dims(trying)[1] * sizeOf(trying) + 4),
            );
            const msg =
              q.i +
              1 +
              "번 자리" +
              (blocked ? " · " + labelOf(q.target.id) + " 자리" : "");
            const shape = chosen
              ? '<rect x="' +
                -width / 2 +
                '" y="' +
                (q.y - y - height) +
                '" width="' +
                width +
                '" height="' +
                height +
                '" rx="8" stroke-dasharray="5 4" fill="transparent"/>'
              : '<circle r="15" fill="#fffdfaf2" ' +
                (blocked ? 'stroke-dasharray="4 3"' : "") +
                '/><path d="M-6 0H6M0-6V6"/>';
            return (
              '<g role="button" tabindex="0" aria-label="' +
              msg +
              '" aria-pressed="' +
              chosen +
              '" data-slot="' +
              q.i +
              '" transform="translate(' +
              x +
              " " +
              y +
              ')" stroke="#8053a6"><rect x="-21" y="-20" width="42" height="40" fill="transparent" stroke="none"/>' +
              shape +
              "</g>"
            );
          })
          .join("")
      : "";
  return (
    '<div class="shopScene">' +
    scene(next) +
    (marks ? svg(marks).replace('class="hero"', 'class="shopTargets"') : "") +
    "</div>"
  );
}
function pickShopSlot(i, keyboard = false) {
  shopSlot = i;
  redrawShop(true);
  if (keyboard)
    document
      .querySelector('[data-slot="' + i + '"]')
      ?.focus({ preventScroll: true });
}
document.addEventListener("keydown", (e) => {
  if (
    sending ||
    !e.target.matches?.("[data-slot]") ||
    !["Enter", " "].includes(e.key)
  )
    return;
  e.preventDefault();
  pickShopSlot(+e.target.dataset.slot, true);
});
document.addEventListener("pointerdown", (e) => {
  const spot = e.target.closest("[data-slot]");
  if (!spot || e.button !== 0 || sending || shoppingDrag || !e.isPrimary)
    return;
  const layer = spot.ownerSVGElement;
  layer.setPointerCapture(e.pointerId);
  shoppingDrag = {
    layer,
    pointer: e.pointerId,
    source: +spot.dataset.slot,
    plan: shopPlacement(me, trying, owned, shopSlot),
    x: e.clientX,
    y: e.clientY,
  };
});
function moveShop(e, finish = false, cancel = false) {
  const d = shoppingDrag;
  if (!d || d.pointer !== e.pointerId) return;
  if (!d.layer.isConnected || sending) {
    shoppingDrag = null;
    return;
  }
  const [x, y] = point(e, d.layer);
  const distance = (q) =>
    Math.min(
      Math.hypot(q.x - x, q.cy - y),
      Math.hypot(q.x - x, markerY(q, d.plan) - y),
    );
  const moved = Math.hypot(e.clientX - d.x, e.clientY - d.y) > 5;
  const choice = moved
    ? d.plan.choices
        .filter((q) => distance(q) < 44)
        .sort((a, b) => distance(a) - distance(b))[0]
    : d.plan.choices.find((q) => q.i === d.source);
  if (finish) {
    shoppingDrag = null;
    if (!cancel && choice) return pickShopSlot(choice.i);
    redrawShop(true);
    return;
  }
  if (d.hover !== choice?.i) {
    d.hover = choice?.i;
    d.layer.previousElementSibling.outerHTML = scene(
      choice?.plan.next ?? d.plan.next,
    );
    for (const el of d.layer.querySelectorAll("[data-slot]"))
      el.classList.toggle("hoverSpot", +el.dataset.slot === d.hover);
  }
}
document.addEventListener("pointermove", (e) => moveShop(e));
document.addEventListener("pointerup", (e) => moveShop(e, true));
document.addEventListener("pointercancel", (e) => moveShop(e, true, true));
function commitRoom() {
  return update("save", { layout: draft });
}
function restartLayout() {
  remember();
  draft = structuredClone(me);
  clearSelection();
}
function setPane(i) {
  pane = i;
  clearSelection();
}
function dismiss() {
  box.close();
}
const monthKeys = () =>
  [
    ...new Set([
      ...Object.keys(link.ledger.months),
      snapshot.today.slice(0, 7),
      month,
    ]),
  ]
    .filter((m) => /^\d{4}-(0[1-9]|1[0-2])$/.test(m))
    .sort()
    .reverse();
async function changeMonth(i) {
  if (await update("read", { month: monthKeys()[i] })) go(0);
  else render();
}
const spends = (d) => bookMonth().transactions.filter((t) => t.date === iso(d));
const sum = (arr) => arr.reduce((n, t) => n + t.amount, 0);
function compact(n) {
  if (n < 10000) return n.toLocaleString("ko-KR");
  return n >= 1e8
    ? +(n / 1e8).toFixed(1) + "억"
    : +(n / 1e4).toFixed(n >= 1e6 ? 0 : 1) + "만";
}

function missing() {
  return Array.from({ length: dayCount() }, (_, i) => i + 1).filter(
    d => (!snapshot.start || iso(d) >= snapshot.start) && iso(d) < snapshot.today && !spends(d).length && !snapshot.progress.zero.includes(d),
  );
}
function gapNotice() {
  if (snapshot.progress.closed) return "";
  const n = missing().length;
  if (!n) return "";
  return '<div class="gapNotice"><span>비어 있는 날짜 ' + n + "일</span>" +
    button("확인하기", "gaps()", "mini") + "</div>";
}
function gaps() {
  const dates = missing().map(d => button(d + "일", "detail(" + d + ")"));
  modal(
    Number(month.slice(5)) + "월의 빈 날짜",
    '<p>날짜를 골라 지출을 적거나 무지출로 표시해 보세요.</p><div class="missGrid">' +
      dates.join("") + "</div>",
  );
}
const isSaving = t => t.isSavings ?? String(t.note || "").includes("적금");
function mascot(gesture) {
  return '<svg aria-hidden="true" class="dayPet" viewBox="-5 -8 88 92">' +
    pet({...me, gesture}, 0, 0) + '</svg>';
}
function recap(days, p) {
  const rows = link.breakdown(bookMonth(), true).filter(c => c.target > 0);
  const byId = new Map();
  for (const t of bookMonth().transactions) {
    const flag = isSaving(t) ? 2 : 1;
    byId.set(t.categoryId, (byId.get(t.categoryId) || 0) | flag);
  }
  let spend = 0, within = 0, save = 0, met = 0, mixed = 0, unused = 0;
  for (const r of rows) {
    const kind = r.ids.reduce((bits,id) => bits | (byId.get(id) || 0), 0);
    if (kind === 3) mixed++;
    else if (kind === 2) { save++; if (r.spent >= r.target) met++; }
    else if (kind === 1) { spend++; if (r.spent <= r.target) within++; }
    else unused++;
  }
  const prior = new Date(Date.UTC(+month.slice(0,4), +month.slice(5)-2, 1)).toISOString().slice(0,7);
  const last = link.ledger.months[prior];
  const previous = new Set([...(snapshot.priorZero || []), ...(last?.transactions || []).map(t=>+t.date.slice(-2))]);
  const diff = days.size - previous.size;
  const earned = earnedCandy(p.paid.length) + reward.close;
  const summary = [
    ["기록한 날", days.size + "일"],
    ["무지출", p.zero.length + "일"],
    ...(spend ? [["예산을 지킨 소비 항목", within + " / " + spend + "개"]] : []),
    ...(save ? [["목표를 채운 저축 항목", met + " / " + save + "개"]] : []),
    ...(mixed ? [["소비와 저축이 섞인 항목", mixed + "개"]] : []),
    ...(unused ? [["기록이 없는 예산 항목", unused + "개"]] : []),
    ...(!rows.length ? [["항목별 예산", "미설정"]] : []),
    ["이달의 기록·결산 보상", candyIcon + earned + "개"],
  ];
  const comparison = previous.size && diff > 0 ? "지난달보다 " + diff + "일 더 기록했어요!" :
    "기록 " + earnedCandy(p.paid.length) + "개와 결산 " + reward.close + "개를 모았어요.";
  return '<div class="celebrate">' + mascot(3) + '<span>' + comparison + '</span></div><div class="recap">' +
    summary.map(([k, v]) => "<span>" + k + "</span><b>" + v + "</b>").join("") + "</div>";
}

function calendar() {
  const { today, progress: p, eligible } = snapshot,
    last = dayCount();
  const { transactions: rows, budgetsById: budgets } = bookMonth();
  const expense = sum(rows),
    budget = link.ledger.categories.reduce(
      (total, c) => total + (budgets[c.id] || 0),
      0,
    );
  const breakdown = link
    .breakdown(bookMonth())
    .map(({ label, icon, color, spent: n, target, ids, parts }) => {
      const transactions = rows.filter((t) => ids.includes(t.categoryId));
      const subrows = parts
        .map(
          (part) =>
            '<small class="closingPart">' +
            part.icon +
            "<span>" +
            escapeText(part.name) +
            "</span><span>" +
            won(part.amount) +
            "</span></small>",
        )
        .join("");
      const savings = sum(
        transactions.filter(
          (t) => isSaving(t),
        ),
      );
      const savedOnly = savings === n && n > 0;
      const note = savedOnly
        ? "저축"
        : savings
          ? "저축 " + won(savings) + " 포함"
          : "";
      const mixed = savings > 0 && !savedOnly;
      const over = target > 0 && n > target && !savedOnly && !mixed;
      const rate = target ? (n / target) * 100 : 0;
      const bar = target && !mixed
        ? '<svg class="usage" aria-hidden="true" viewBox="0 0 100 4" preserveAspectRatio="none"><rect width="100" height="4" fill="#f2edf4"/><rect width="' +
          Math.min(100, rate) +
          '" height="4" fill="' +
          (mixed ? "#9b83bb" : savedOnly ? (n >= target ? "#15803d" : "#9771b8") : color) +
          '"/></svg>'
        : "";
      return (
        '<div class="closingRow"><div class="closingName">' +
        icon +
        "<span>" +
        escapeText(label) +
        "</span></div><b>" +
        won(n) +
        "</b>" +
        "<small>" +
        [note, target ? (savedOnly ? "목표 " : "예산 ") + won(target) : ""]
          .filter(Boolean)
          .join(" · ") +
        "</small>" +
        (target && !mixed
          ? "<small" +
            (over ? ' class="over"' : "") +
            ">" +
            rate.toFixed(1) +
            (savedOnly ? "% 달성" : "%") +
            "</small>"
          : "") +
        bar +
        subrows +
        "</div>"
      );
    })
    .join("");
  const days = new Set([...p.zero, ...rows.map((t) => +t.date.slice(-2))]);
  const first = new Date(month + "-01T00:00:00Z").getUTCDay();
  const sprout =
    '<svg class="sprout" viewBox="0 0 24 22" aria-hidden="true" fill="none" stroke="#49795b" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="M12 20v-8"/><path d="M12 14C5 15 2 11 2 6c7-.6 10 2.6 10 8Z" fill="#94d39b"/><path d="M12 12C12 5 16 2 22 2c0 6.6-3 10-10 10Z" fill="#c6e892"/></svg>';
  const grid =
    '<div class="calendar">' +
    [..."일월화수목금토"].map((k) => "<small>" + k + "</small>").join("") +
    "<i></i>".repeat(first) +
    Array.from({ length: last }, (_, i) => {
      const d = i + 1,
        amount = sum(spends(d)),
        zero = p.zero.includes(d);
      const state = amount ? "checked" : zero ? "zero" : iso(d) < today && (!snapshot.start || iso(d) >= snapshot.start) ? "gapDay" : "";
      return button(
        d +
          '<span class="daily">' +
          (amount
            ? compact(amount)
            : zero
              ? sprout + "무지출"
              : iso(d) <= today && (!snapshot.start || iso(d) >= snapshot.start)
                ? "＋"
                : "") +
          "</span>",
        "detail(" + d + ")",
        state + (iso(d) === today ? " today" : ""),
        iso(d) > today && !amount,
      ).replace(
        "<button ",
        '<button aria-label="' +
          d +
          "일 " +
          (amount ? won(amount) : zero ? "무지출" : "미기록") +
          '" ',
      );
    }).join("") +
    "</div>";
  const gift = monthGifts[Number(month.slice(5)) - 1];
  const canClose = p.paid.some((d) => days.has(d));
  const note = p.closed
    ? `결산을 마치고 별사탕 ${reward.close}개를 받았어요. 기록은 계속 수정할 수 있어요.`
    : !eligible
      ? "참여 기간에 해당하는 달에만 보상을 받아요."
      : !canClose
        ? "별사탕을 받은 날의 기록이 하나 이상 있어야 결산할 수 있어요."
        : today < iso(last)
          ? last + "일부터 결산할 수 있어요."
          : "이번 달의 기록을 확인하고 선물을 받아 보세요.";
  const saved = sum(
    rows.filter((t) => isSaving(t)),
  );
  return (
    title(
      "기록 달력",
      link.practice ? "체험 기준일은 " + Number(today.slice(5, 7)) + "월 " + Number(today.slice(-2)) + "일이에요." : "",
      menuField(
        "기록 월",
        "recordMonth",
        monthKeys().map(monthLabel),
        monthLabel(month),
        "changeMonth(this.selectedIndex)",
      ),
    ) +
    '<div class="grid report"><div class="stack">' +
    panel(
      "",
      grid +
        '<p class="legend">날짜를 눌러 지출을 확인하거나 무지출로 표시해 보세요.</p>',
      "calendarCard",
    ) +
    panel(
      "<h2>이달의 기록 <em>" + days.size + "일</em></h2>",
      "<p>무지출 " + p.zero.length + "일 · 지출 " + rows.length + "건" +
        (eligible ? " · 별사탕 적립 " + p.paid.length + "일" : "") +
        "</p>" + (p.closed ? "" : recordGoal() + gapNotice()),
      "recordSummary",
    ) +
    panel(
      p.closed ? "<h2>" + Number(month.slice(5)) + "월 기록을 마쳤어요.</h2>" : "<h2>결산 선물</h2>",
      (p.closed ? recap(days, p) : "") +
        '<div class="row"><div class="little">' +
        tile(gift) +
        "</div><b>" +
        catalog[gift][0] +
        (p.closed ? "" : ` · 별사탕 ${reward.close}개`) +
        '</b></div><p role="status">' +
        note +
        "</p>" +
        (p.closed
          ? button("기념품 보기", "openGifts(" + gift + ")", "wide")
          : eligible && canClose && today >= iso(last)
            ? button("결산 마치기", "finishMonth()", "wide primary")
            : ""),
    ) +
    '</div><div class="stack">' +
    panel(
      "<h2>" + Number(month.slice(5)) + "월 결산</h2>",
      '<div class="sum' + (budget ? "" : " unbudgeted") + '">' +
        [
          ["예산", budget ? won(budget) : "미설정"],
          ["총지출", won(expense)],
          ...(budget ? [[
            expense > budget ? "초과 금액" : "남은 예산",
            won(Math.abs(budget - expense)),
          ]] : []),
        ]
          .map(([k, value]) => "<div><small>" + k + "</small><b" + (k==="초과 금액" ? ' class="over"' : "") + ">" + value + "</b></div>")
          .join("") +
        "</div>" +
        (saved
          ? "<small>저축 제외 지출 " + won(expense - saved) + "</small>"
          : "") +
        (breakdown || "<p>지출 내역이 없어요.</p>"),
    ) +
    "</div></div>"
  );
}
function detail(d) {
  const rows = spends(d),
    zero = snapshot.progress.zero.includes(d);
  const list = rows
    .map(
      (t, index) =>
        '<div class="line dayExpense"><span>' +
        escapeText(
          t.note ||
            link.ledger.categories.find((c) => c.id === t.categoryId)?.label ||
            "지출",
        ) +
        "</span><b>" +
        won(t.amount) +
        "</b>" +
        (link.editExpense ? button("수정", "editExpense(" + d + "," + index + ")", "mini") : "") +
        "</div>",
    )
    .join("");
  const hasMonth = Object.hasOwn(link.ledger.months, month);
  modal(
    iso(d),
    (list ||
      "<p>" +
        (zero ? "무지출로 표시했어요." : "아직 내역이 없어요.") +
        "</p>") +
      (!snapshot.progress.paid.includes(d) && snapshot.progress.excluded?.includes(d)
        ? "<p>백업에서 불러온 날짜라 별사탕은 적립되지 않아요.</p>"
        : snapshot.start && iso(d) < snapshot.start
          ? "<p>별사탕은 " + snapshot.start + "부터 기록한 날짜에 적립돼요.</p>"
          : "") +
      (snapshot.progress.paid.includes(d) && !rows.length && !zero
        ? "<p>이날의 별사탕은 이미 받았어요. 다시 기록해도 한 번만 적립돼요.</p>"
        : "") +
      '<div class="actions">' +
      (rows.length
        ? ""
        : button(zero ? "무지출 해제" : "무지출 표시", "markZero(" + d + ")")) +
      button(
        !hasMonth ? "새 월 만들기" : (month === link.active ? "" : +month.slice(5) + "월 ") + (rows.length ? "지출 추가" : "지출 입력"),
        "showLedger(" + d + ")",
        "primary",
      ) +
      "</div>",
  );
}
function editExpense(day, index) {
  const row = spends(day)[index];
  if (row && box.open) link.editExpense(iso(day), row.id);
}
function showLedger(d, confirmed = false) {
  const date = iso(d);
  if (!link.draftDate) {
    return modal("새로고침이 필요해요", "<p>새 버전에서 날짜를 선택할 수 있어요. 작성 중인 내역을 먼저 저장해 주세요.</p>" + button("확인", "dismiss()"));
  }
  const previous = link.draftDate();
  const create = !Object.hasOwn(link.ledger.months, month);
  const conflict = previous && previous !== date;
  if (!confirmed && (conflict || create)) {
    const label = value => monthLabel(value.slice(0, 7)) + " " + Number(value.slice(8)) + "일";
    return modal(
      create ? monthLabel(month) + " 장부를 만들까요?" : "지출 날짜를 바꿀까요?",
      (conflict ? "<p>" + label(previous) + "에 작성 중인 지출이 있어요. 내역과 금액은 그대로 남아요.</p>" : "") +
      "<p>" + label(date) + "로 " + (create ? "새 장부를 열고 지출을 입력해요." : "날짜만 바꿔요.") + "</p>" +
      '<div class="actions">' +
      (conflict ? button("기존 날짜 유지", "keepExpense()") : button("취소", "dismiss()")) +
      button(create ? "만들고 입력하기" : "날짜 변경", "showLedger(" + d + ",true)", "primary") +
      "</div>",
    );
  }
  link.showBook(date, create);
}
async function markZero(d) {
  const active = !snapshot.progress.zero.includes(d);
  box.close();
  if (await update("zero", { day: d, active })) render();
}
async function finishMonth() {
  if (await update("close")) {
    render();
    document.querySelector(".recap")?.scrollIntoView({block:"center"});
  }
}
function setFinish(key, i) {
  if (!draft || !Number.isInteger(i) || finishes[key]?.[i] == null) return;
  const value = finishValue(key, i);
  if (draft[key] !== value) choose(key, value);
}

function finishPicker(key, label) {
  const isPattern = key === "pattern";
  return (
    "<h3>" +
    label +
    "</h3>" +
    '<div class="finishes ' +
    (isPattern ? "patterns" : "") +
    '">' +
    finishes[key]
      .map((v, i) => {
        const chosen = draft[key] === finishValue(key, i);
        const name = isPattern ? v : finishNames[key][i];
        const sample = isPattern
          ? svg(
              flat(rect(0, 0, 96, 53, finishes.wall[draft.wall], 0)) +
                motifs(i, draft.wall, 96, 53),
              96,
              53,
            ) + name
          : '<i><svg width="100%" height="100%"><rect width="100%" height="100%" fill="' +
            v +
            '"/></svg></i>';
        return button(
          sample,
          "setFinish('" + key + "'," + i + ")",
          chosen ? "chosen" : "",
        ).replace(
          "<button",
          '<button aria-pressed="' +
            chosen +
            '" aria-label="' +
            label +
            " " +
            name +
            '" title="' +
            name +
            '"',
        );
      })
      .join("") +
    "</div>"
  );
}
function decorPanel() {
  return (
    finishPicker("wall", "벽지") +
    finishPicker("pattern", "무늬") +
    finishPicker("floor", "바닥") +
    '<div class="roofPicker"><div class="facade">' +
    svg(at(60, 93, cottage(draft, false, theme.season), 1.04), 120, 106) +
    "</div><div>" +
    finishPicker("roof", "지붕") +
    "</div></div>"
  );
}

function point(e, s) {
  const b = s.getBoundingClientRect();
  return [
    ((e.clientX - b.left) * 460) / b.width,
    ((e.clientY - b.top) * 270) / b.height,
  ];
}
function moveInfo(q) {
  const { stored, swapped } = q.plan;
  const swap = swapped
    ? [labelOf(selected), labelOf(q.target.id)].join(" · ")
    : "";
  const store = stored.map(labelOf).join(", ");
  return {
    lines: [
      swap && ["서로 자리 바꾸기", swap],
      store && !swap && ["놓을 물건", labelOf(selected)],
      store && ["보관할 물건", store],
    ].filter(Boolean),
    action:
      swap && store
        ? "이대로 배치"
        : swap
          ? "자리 맞바꾸기"
          : store
            ? "보관하고 놓기"
            : "여기에 놓기",
  };
}
function spotName(q) {
  const { lines, action } = moveInfo(q);
  return (
    q.i +
    1 +
    "번 자리 · " +
    (lines.length
      ? "미리보기 · " + lines.map((row) => row.join(" ")).join(" · ")
      : action)
  );
}
let pendingPlacement = null;
let draft = null,
  selected = null,
  drag = null,
  pane = 0,
  group = "가구",
  shopGroup = "전체";
const historySteps = [],
  liked = new Set();
function piece(c, p, active) {
  const { x, y } = place(c, p),
    id = p.id,
    [w, h] = dims(id),
    s = sizeOf(id);
  const major = ["가구", "러그"].includes(kind(id)) || isShelf(id);
  const sprite =
    id === -1
      ? pet(c, -39, -76)
      : drawObject(itemArt(id), major ? roomPen.furniture : roomPen.object, s);
  const border =
    active && selected === id
      ? '<rect x="' +
        (-w / 2 - 3) +
        '" y="' +
        (-h - 3) +
        '" width="' +
        (w + 6) +
        '" height="' +
        (h + 6) +
        '" rx="7" stroke="#7956ae" stroke-width="' +
        (roomPen.selection / s).toFixed(2) +
        '" fill="none"/>'
      : "";
  return (
    "<g " +
    (active ? 'data-object="' + id + '"' : "") +
    ' transform="translate(' +
    x +
    " " +
    y +
    ") scale(" +
    (p.flip ? -s : s) +
    " " +
    s +
    ')">' +
    (active ? flat(rect(-w / 2, -h, w, h, "transparent")) : "") +
    (["가구", "캐릭터", "바닥"].includes(kind(id))
      ? flat(el(0, -1, w * 0.43, id === -1 ? 3.6 : 4, "#72527223"))
      : "") +
    (id === -1 && !active ? '<g class="breathe">' + sprite + "</g>" : sprite) +
    border +
    "</g>"
  );
}

function marker(q) {
  const occupied = q.plan.swapped || q.plan.stored.length;
  // Show the furniture through the target. Larger hit area than the visible mark.
  const size =
    kind(selected) === "가구" ? 82 : kind(selected) === "러그" ? 58 : 43;
  const shape = occupied
    ? '<rect x="' +
      -size / 2 +
      '" y="-18" width="' +
      size +
      '" height="36" rx="9" fill="#efe4fc38" stroke="#77539f" stroke-width="2" stroke-dasharray="4 4"/>'
    : el(0, 0, 13, 13, "#fffdf9ee") + path("M-5 0H5M0-5V5");
  return (
    '<g data-spot="' +
    q.i +
    '" transform="translate(' +
    q.x +
    " " +
    q.cy +
    ')" stroke="#7956aa"><title>' +
    spotName(q) +
    "</title>" +
    flat(rect(-size / 2, -19, size, 38, "transparent", 8)) +
    shape +
    "</g>"
  );
}
function scene(c, active = false, showSpots = true) {
  const ordered = [
    "천장",
    "벽",
    "선반",
    "러그",
    "가구",
    "책상",
    "소파",
    "바닥",
    "캐릭터",
  ];
  const spots =
    active && showSpots && selected != null
      ? destinations(c, selected).map(marker).join("")
      : "";
  return svg(
    backdrop(c) +
      ordered
        .map((k) =>
          c.items
            .filter((p) => kind(p.id) === k)
            .map((p) => piece(c, p, active))
            .join(""),
        )
        .join("") +
      spots,
  );
}
const labelOf = (id) => (id === -1 ? names[draft.pet] : catalog[id][0]);
const current = (id, c = me) =>
  wearable(id) ? c[wearable(id)] === id : !!get(c, id);
const tabBar = (list, key, fn) =>
  '<div class="tabs">' +
  list.map((s, i) => button(s, fn(i), key === i ? "on" : "")).join("") +
  "</div>";
function startEdit(id = null) {
  pendingPlacement = null;
  box.close();
  tab = 1;
  draft = structuredClone(me);
  historySteps.length = 0;
  selected = null;
  pane = 0;
  group = "전체";
  hidePlaced = false;
  if (id != null) pick(id);
  else render();
  window.scrollTo(0, 0);
}
function remember() {
  pendingPlacement = null;
  historySteps.push(structuredClone(draft));
  if (historySteps.length > 40) historySteps.shift();
}
function undo() {
  pendingPlacement = null;
  if (historySteps.length) {
    draft = historySteps.pop();
    selected = null;
    render();
  }
}
async function editDone(save, to = 1) {
  pendingPlacement = null;
  if (save && !(await commitRoom())) return;
  draft = null;
  selected = null;
  drag = null;
  go(to);
  if (save) say("내 방을 저장했어요.");
}
function choose(key, val) {
  remember();
  draft[key] = val;
  render();
}
function preset(i) {
  remember();
  Object.assign(draft, structuredClone(layouts[i]));
  selected = null;
  render();
}
function clearSelection() {
  pendingPlacement = null;
  selected = null;
  render();
}
function pick(id) {
  pendingPlacement = null;
  if (selected === id) return clearSelection();
  if (id !== -1 && !owned.has(id)) return;
  if (id !== -1 && wearable(id)) {
    const key = wearable(id);
    selected = null;
    pane = 1;
    choose(key, draft[key] === id ? null : id);
    return;
  }
  selected = id;
  pane = id === -1 ? 1 : 0;
  if (group !== "전체" && id !== -1) group = kind(id);
  render();
}

function tapSpot(i) {
  if (selected == null || pendingPlacement) return;
  const target = destinations(draft, selected).find((q) => q.i === i);
  if (!target) return;
  if (!target.plan.swapped && !target.plan.stored.length) return moveTo(i);
  pendingPlacement = target;
  render();
  $("placementChoice").focus?.({ preventScroll: true });
}
function cancelPlacement() {
  pendingPlacement = null;
  render();
  document.querySelector("#stage")?.focus?.({ preventScroll: true });
}
function applyPlacement() {
  if (pendingPlacement) moveTo(pendingPlacement.i);
}
function reviewTools() {
  const { action, lines } = moveInfo(pendingPlacement);
  return (
    '<div class="placementReview" id="placementChoice" tabindex="-1" role="group" aria-label="배치 미리보기">' +
    '<div aria-live="polite">' +
    lines
      .map(
        ([key, list]) =>
          "<div><b>" + key + "</b><span>" + list + "</span></div>",
      )
      .join("") +
    '</div><div class="actions">' +
    button("다시 고르기", "cancelPlacement()") +
    button(action, "applyPlacement()", "primary") +
    "</div></div>"
  );
}
function moveTo(i) {
  if (selected == null) return false;
  const plan = planMove(draft, selected, i);
  if (!plan) return false;
  if (get(draft, selected)?.slot !== i) {
    remember();
    draft.items = plan.next.items;
  }
  clearSelection();
  if (plan.stored.length) {
    const list = plan.stored.map(labelOf).join(", ");
    say("보관함으로 이동 · " + list);
  } else if (plan.swapped) say("두 물건의 자리를 바꿨어요.");
  return true;
}
function changePiece(flip) {
  const p = get(draft, selected);
  if (!p || selected === -1) return;
  remember();
  if (flip) p.flip = !p.flip;
  else {
    removePiece(draft, p.id);
  }
  clearSelection();
}
function resetLayout() {
  remember();
  draft.items = [{ id: -1, slot: 0, flip: false }];
  selected = null;
  render();
}
function spotHint(id, c) {
  const k = kind(id);

  if (host[k] && !c.items.some((p) => host[k].includes(p.id)))
    return k + "부터 놓아 주세요.";
  const targets = destinations(c, id);
  if (!targets.length) return "지금은 옮길 자리가 없어요.";
  const review = targets.some((q) => q.plan.swapped || q.plan.stored.length);
  const free = targets.some((q) => !q.plan.swapped && !q.plan.stored.length);
  if (review && free)
    return "빈자리(+)에 바로 놓거나, 점선을 눌러 바뀔 모습을 먼저 보세요.";
  if (review) return "점선을 누르면 바뀔 모습을 먼저 볼 수 있어요.";
  return "빈자리(+)를 누르거나 물건을 끌어 옮겨요.";
}
function editTools() {
  if (selected == null)
    return "<p>물건을 끌어 옮기거나, 물건과 놓을 자리를 차례로 눌러 주세요.</p>";
  const p = get(draft, selected);
  return (
    '<div class="row controls"><b>' +
    labelOf(selected) +
    "</b>" +
    (p && selected !== -1
      ? ([
          15, 19, 22, 28, 64, 65, 66, 80, 103, 120, 123, 134, 135, 141, 142,
        ].includes(selected)
          ? button("좌우 반전", "changePiece(true)", "mini")
          : "") + button("보관", "changePiece(false)", "mini")
      : "") +
    "</div><small>" +
    spotHint(selected, draft) +
    "</small>" +
    '<div class="srSlots">' +
    destinations(draft, selected)
      .map((q) => button(spotName(q), "tapSpot(" + q.i + ")"))
      .join("") +
    "</div>"
  );
}
// The Set preserves acquisition order, including gifts. Never reorder the ledger of purchases.
function recentItems(ids, unusedOnly = false) {
  return [...owned]
    .reverse()
    .filter((id) => ids.includes(id) && (!unusedOnly || !current(id, draft)));
}
function itemsFor(ids, unusedOnly = false) {
  return options(
    recentItems(ids, unusedOnly).map((id) =>
      button(
        tile(id) +
          labelOf(id) +
          (current(id, draft) ? "<small>사용 중</small>" : ""),
        "pick(" + id + ")",
        selected === id || (wearable(id) && current(id, draft)) ? "chosen" : "",
      ),
    ),
  );
}
const groups = [
  "전체",
  ...Object.keys(kinds).filter(
    (k) => k !== "옷" && k !== "머리" && k !== "캐릭터",
  ),
];
const slotNames = {
  책상: "책상 위",
  선반: "선반 위",
  소파: "소파 위",
  머리: "머리 장식",
  바닥: "바닥 소품",
};
let hidePlaced = false;
function attachedGroup(id) {
  return Object.keys(host).find((k) => host[k].includes(id));
}
function openGroup(name) {
  group = name;
  hidePlaced = false;
  clearSelection();
}
function toggleButton(id, text, action, active) {
  return button(text, action, active ? "on" : "plain").replace(
    "<button",
    '<button id="' + id + '" aria-pressed="' + active + '"',
  );
}
function menuField(label, id, choices, active, action) {
  return (
    '<label class="catalogMenu"><select aria-label="' +
    label +
    '" id="' +
    id +
    '" data-change="' +
    action +
    '">' +
    choices
      .map(
        (k) =>
          "<option" +
          (k === active ? " selected" : "") +
          ' value="' +
          k +
          '">' +
          (slotNames[k] || k) +
          "</option>",
      )
      .join("") +
    "</select></label>"
  );
}
function showUnused() {
  hidePlaced = !hidePlaced;
  clearSelection();
  $("unused").focus?.({ preventScroll: true });
}
function inventory() {
  if (pane === 0) {
    const ids =
      group === "전체"
        ? groups.slice(1).flatMap((k) => kinds[k])
        : kinds[group];
    const matches = recentItems(ids, hidePlaced);
    const support = host[group];
    const missing = support && !draft.items.some((p) => support.includes(p.id));
    const compatible =
      selected != null &&
      selected !== -1 &&
      current(selected, draft) &&
      attachedGroup(selected);
    return (
      '<div class="catalogControls">' +
      menuField(
        "보관함 분류",
        "inventoryKind",
        groups,
        group,
        "openGroup(this.value)",
      ) +
      toggleButton("unused", "사용 중 숨기기", "showUnused()", hidePlaced) +
      '<small role="status">최근 받은 순 · ' +
      matches.length +
      "개</small></div>" +
      (compatible
        ? '<div class="pairing">' +
          button(
            slotNames[compatible] + " 소품 보기",
            "openGroup('" + compatible + "')",
            "mini",
          ) +
          "</div>"
        : "") +
      (missing
        ? "<p>" +
          group +
          "부터 놓으면 소품을 올릴 수 있어요.</p>" +
          itemsFor(support)
        : "") +
      (matches.length
        ? itemsFor(ids, hidePlaced)
        : "<p>" +
          (hidePlaced && recentItems(ids).length
            ? "모두 사용 중이에요."
            : "아직 보관한 아이템이 없어요.") +
          "</p>") +
      (support && !missing
        ? "<p>" + group + "을 옮기거나 보관하면 소품도 함께 움직여요.</p>"
        : "")
    );
  }
  if (pane === 1)
    return (
      '<div class="animalHeading"><h3>동물 친구</h3>' +
      button("자리 바꾸기", "pick(-1)", "mini") +
      "</div>" +
      options(
        art.faces.map((s, i) =>
          button(
            s,
            "choose('pet'," + i + ")",
            draft.pet === i ? "chosen" : "",
          ).replace(
            "<button",
            '<button aria-label="' + names[i] + '" title="' + names[i] + '"',
          ),
        ),
      ) +
      "<h3>포즈</h3>" +
      tabBar(
        gestures,
        draft.gesture || 0,
        (i) => "choose('gesture'," + i + ")",
      ) +
      "<h3>머리 장식</h3>" +
      itemsFor(kinds.머리) +
      "<h3>옷</h3>" +
      itemsFor(kinds.옷) +
      "<p>입은 옷이나 장식을 한 번 더 누르면 벗어요.</p>"
    );
  if (pane === 2) return decorPanel();
  return (
    '<p>기본 가구로 새롭게 꾸며 보세요. 옷과 캐릭터는 그대로예요.</p><div class="presets">' +
    layouts
      .map((l, i) =>
        button(
          scene({ ...draft, ...l }) +
            ["포근한 원목", "딸기 우유", "숲속 오후"][i],
          "preset(" + i + ")",
        ),
      )
      .join("") +
    button("방 비우기", "resetLayout()") +
    "</div>"
  );
}
function editor() {
  const reviewing = !!pendingPlacement;
  const stage = reviewing
    ? scene(pendingPlacement.plan.next, true, false)
    : scene(draft, true);
  return (
    title(
      "방 꾸미기",
      "완료를 누르면 내 방에 적용돼요.",
      '<div class="row">' +
        button("취소", "editDone(false)") +
        button("완료", "editDone(true)", "primary", reviewing) +
        "</div>",
    ) +
    '<div class="grid roomGrid">' +
    panel(
      '<div id="stage" tabindex="-1" aria-label="내 방"' +
        (reviewing ? ' class="reviewing"' : "") +
        ">" +
        stage +
        (reviewing ? '<span class="previewFlag">미리보기</span>' : "") +
        "</div>",
      reviewing
        ? reviewTools()
        : '<div class="split toolrow">' +
            button("되돌리기", "undo()", "mini", !historySteps.length) +
            button("처음 상태로", "restartLayout()", "mini") +
            "</div>" +
            editTools(),
      "workspace",
    ) +
    panel(
      tabBar(
        ["아이템", "캐릭터", "배경", "기본 배치"],
        pane,
        (i) => "setPane(" + i + ")",
      ),
      inventory(),
      "inventory",
    ) +
    "</div>"
  );
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && draft && !drag && !box.open && selected != null)
    pendingPlacement ? cancelPlacement() : clearSelection();
});
function nearSpot(x, y, id) {
  return destinations(draft, id)
    .map((q) => ({ ...q, d: Math.hypot(x - q.x, y - q.cy) }))
    .sort((a, b) => a.d - b.d)[0];
}
document.addEventListener("pointerdown", (e) => {
  const surface = e.target.closest("#stage");
  if (!surface || drag || pendingPlacement || e.button !== 0 || !draft) return;
  const spot = e.target.closest("[data-spot]"),
    obj = e.target.closest("[data-object]");
  const [x, y] = point(e, surface);
  if (spot || !obj) {
    if (selected == null) return;
    const nearest = spot ? null : nearSpot(x, y, selected);
    const index = spot
      ? +spot.dataset.spot
      : nearest?.d < 25
        ? nearest.i
        : null;
    if (index === null) return clearSelection();
    // A marker is a tap, never commit on contact or on an interrupted touch.
    drag = { surface, id: e.pointerId, x, y, spot: index, previous: selected };
    surface.setPointerCapture(e.pointerId);
    return;
  }
  const item = +obj.dataset.object;
  const previous = selected;
  selected = item;
  drag = { surface, id: e.pointerId, x, y, item, previous };
  surface.setPointerCapture(e.pointerId);
});
function movePiece(e, final) {
  if (!drag || drag.id !== e.pointerId) return;
  const { surface, x, y, item } = drag,
    [nx, ny] = point(e, surface);
  const tolerance = drag.spot != null ? 12 : 5;
  if (Math.hypot(nx - x, ny - y) > tolerance) drag.moved = true;
  if (drag.spot != null) {
    if (final) {
      const { spot, moved } = drag;
      drag = null;
      if (!moved) tapSpot(spot);
    }
    return;
  }
  const q = nearSpot(nx, ny, item),
    ok = q && q.d <= 34 && nx >= 0 && ny >= 0 && nx <= 460 && ny <= 270;
  if (final) {
    const { moved, previous } = drag;
    drag = null;
    if (!moved) {
      selected = previous ?? null;
      if (selected != null && selected !== item) {
        const pos = place(draft, get(draft, item));
        const choices = destinations(draft, selected).filter((q) =>
          q.plan.hits.some((p) => p.id === item),
        );
        choices.sort(
          (a, b) =>
            Math.hypot(a.x - pos.x, a.y - pos.y) -
            Math.hypot(b.x - pos.x, b.y - pos.y),
        );
        if (choices.length) return tapSpot(choices[0].i);
      }
      return pick(item);
    }
    if (!ok) {
      clearSelection();
      say("표시된 자리로 옮겨 주세요.");
      return;
    }
    moveTo(q.i);
    return;
  }
  if (drag.moved) {
    const preview = ok ? q.i : -1;
    if (drag.preview !== preview) {
      drag.preview = preview;
      surface.innerHTML = scene(ok ? q.plan.next : draft, true, !ok);
    }
  }
}
document.addEventListener("pointermove", (e) => movePiece(e, false));
document.addEventListener("pointerup", (e) => movePiece(e, true));
document.addEventListener("pointercancel", () => {
  if (drag) {
    drag = null;
    clearSelection();
  }
});
const backHome = () => button("내 방으로", "go(1)", "mini");
let trying = null;
const collections = newDisplays();
let collectionIndex = collections.findIndex((c) => c.route === "#starry");
let alternateLook = false;
function switchLook() {
  alternateLook = !alternateLook;
  $("fitting").innerHTML = collectionPreview();
  $("outfitSwitch").focus({ preventScroll: true });
}
function selectCollection(index) {
  const listTop = window.scrollY
    ? document.querySelector(".themePicker").getBoundingClientRect().top
    : null;
  alternateLook = false;
  collectionIndex = index;
  shopKind = "전체";
  trying = purchased = null;
  render();
  // Keep the same row under the pointer even if the new theme has fewer products.
  const list = document.querySelector(".themePicker");
  if (listTop !== null) {
    const panel = list.closest(".shopList");
    const offset = list.getBoundingClientRect().top - panel.getBoundingClientRect().top;
    panel.style.minHeight = innerHeight - listTop + offset + "px";
    window.scrollBy(0, list.getBoundingClientRect().top - listTop);
  }
  list.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
}
function collectionPreview() {
  const display = collections[collectionIndex];
  const { title, coat, secondCoat } = display;
  const room = themeRoom(me, display, alternateLook);
  const change = secondCoat
    ? button(
        catalog[room.coat === coat ? secondCoat : coat][0] + " 입혀 보기",
        "switchLook()",
        "mini",
      ).replace("<button ", '<button id="outfitSwitch" ')
    : "";
  return (
    '<div class="shopScene" role="img" aria-label="' +
    [title, names[room.pet], catalog[room.coat][0], catalog[room.hat][0]].join(" · ") +
    '">' +
    scene(room) +
    '</div><div class="trialDetails themeCaption"><b>' +
    title +
    "</b><small>테마에 맞춰 입어 봤어요. 상품을 누르면 내 방에서 미리 볼 수 있어요.</small>" +
    change +
    "</div>"
  );
}
let compactAnchor = collectionIndex;
function toggleThemes() {
  compactAnchor = compactAnchor === null ? collectionIndex : null;
  render();
  const toggle = $("themeToggle");
  toggle.focus({ preventScroll: true });
  if (compactAnchor !== null) window.scrollTo(0, 0);
  else {
    const selected = $("themeList").querySelector('[aria-pressed="true"]');
    if (selected.getBoundingClientRect().bottom > innerHeight)
      selected.scrollIntoView({ block: "center" });
  }
}
function themePicker() {
  // The last mobile cell toggles the grid. Keep the selected theme's group in view.
  const themesCompact = compactAnchor !== null;
  function inGroup(i, size) {
    if (!themesCompact) return false;
    // Keep nearby buttons in place. Clamp the group at either end of the list.
    const centered = compactAnchor - Math.floor(size / 2);
    const first = Math.max(0, collectionIndex - size + 1);
    const last = Math.min(collectionIndex, Math.max(0, collections.length - size));
    const start = Math.max(first, Math.min(centered, last));
    return i >= start && i < start + size;
  }
  const switches = collections
    .map((v, i) =>
      button(
        tile(v.ids[0]) + v.title,
        "selectCollection(" + i + ")",
        [
          i === collectionIndex ? "primary" : "plain",
          inGroup(i, 5) ? "near" : "",
          inGroup(i, 3) ? "nearSmall" : "",
        ].join(" "),
      ).replace(
        "<button ",
        '<button aria-pressed="' + (i === collectionIndex) + '" ',
      ),
    )
    .join("");
  return (
    '<div class="themePicker' + (themesCompact ? ' compact' : '') + '">' +
    '<div id="themeList" class="themes" role="group" aria-label="테마 선택">' +
    switches +
    '</div><button id="themeToggle" data-do="toggleThemes()" aria-controls="themeList" aria-expanded="' +
    !themesCompact + '">' + (themesCompact ? "전체 보기" : "목록 접기") +
    "</button></div>"
  );
}
const themeOrder = new Map();
collections.forEach((c, i) =>
  c.ids.forEach((id) => {
    if (!themeOrder.has(id)) themeOrder.set(id, i);
  }),
);
const filters = ["전체", "테마", "방 꾸미기", "캐릭터", "찜"];
const sortOrders = ["낮은 가격순", "테마순"];
let shopKind = "전체",
  shopSort = sortOrders[0],
  hideOwned = false,
  affordable = false;
function resetShop(group) {
  compactAnchor = collectionIndex;
  shopGroup = group;
  shopKind = "전체";
  shopSort = sortOrders[0];
  hideOwned = affordable = false;
}
function browse(i) {
  shopGroup = filters[i];
  shopKind = "전체";
  trying = purchased = null;
  render();
  window.scrollTo(0, 0);
}
function shopKinds() {
  if (shopGroup === "캐릭터") return ["전체", "옷", "머리"];
  if (shopGroup === "방 꾸미기") return groups;
  return [...groups, "옷", "머리"];
}
function shopResults() {
  const featured = shopGroup === "테마";
  const ids = featured
    ? collections[collectionIndex].ids
    : catalog.map((_, i) => i).reverse();
  const allowed = shopKinds();
  const matches = ids.filter((id) => {
    if (souvenirs.has(id) || id === 13 || id === 14) return false;
    if (shopGroup === "찜" && !liked.has(id)) return false;
    if (
      !allowed.includes(kind(id)) ||
      (shopKind !== "전체" && kind(id) !== shopKind)
    )
      return false;
    if ((hideOwned || affordable) && owned.has(id)) return false;
    const price = catalog[id][1];
    return !affordable || (price > 0 && price <= points);
  });
  matches.sort((a, b) => {
    if (!featured && shopSort === "테마순") {
      const diff =
        (themeOrder.get(a) ?? collections.length) -
        (themeOrder.get(b) ?? collections.length);
      if (diff) return diff;
    }
    return (catalog[a][1] || Infinity) - (catalog[b][1] || Infinity) || a - b;
  });
  return matches;
}
function refineShop(key, value) {
  if (key === "kind") shopKind = value;
  if (key === "sort") shopSort = value;
  if (key === "owned") hideOwned = !hideOwned;
  if (key === "price") affordable = !affordable;
  if (key === "clear") {
    shopKind = "전체";
    hideOwned = affordable = false;
  }
  if (!shopResults().includes(trying)) trying = null;
  render();
  $(
    key === "kind" || key === "clear"
      ? "kind-" + shopKinds().indexOf(shopKind)
      : "filter-" + key,
  )?.focus({
    preventScroll: true,
  });
}
function shopControls(count) {
  return (
    (shopGroup === "테마"
      ? themePicker()
      : '<div class="kinds" role="group" aria-label="아이템 종류">' +
        shopKinds()
          .map((k, i) =>
            toggleButton(
              "kind-" + i,
              k === "옷" ? "의상" : slotNames[k] || k,
              "refineShop('kind','" + k + "')",
              k === shopKind,
            ),
          )
          .join("") +
        "</div>") +
    '<div class="catalogControls">' +
    (shopGroup === "테마"
      ? "<b>" + collections[collectionIndex].title + "</b>"
      : menuField(
          "정렬",
          "filter-sort",
          sortOrders,
          shopSort,
          "refineShop('sort',this.value)",
        )) +
    toggleButton(
      "filter-owned",
      "보유 숨기기",
      "refineShop('owned')",
      hideOwned,
    ) +
    toggleButton(
      "filter-price",
      "구매 가능만",
      "refineShop('price')",
      affordable,
    ) +
    '<small role="status">' +
    count +
    "개</small></div>"
  );
}
function storeEmpty() {
  if (shopGroup === "찜" && liked.size === 0)
    return (
      '<div class="empty"><p>아이템을 미리 보고 하트를 누르면 여기에 모여요.</p>' +
      button("전체 보기", "browse(0)") +
      "</div>"
    );
  return (
    '<div class="empty"><p>조건에 맞는 아이템이 없어요.</p>' +
    button("필터 초기화", "refineShop('clear')") +
    "</div>"
  );
}
function storefront() {
  const isTheme = shopGroup === "테마";
  const listing = shopResults();
  const cards = listing
    .map((i, index) => {
      const [n, price] = catalog[i];
      const text = owned.has(i)
        ? current(i)
          ? "사용 중"
          : "보유 중"
        : price
          ? "✦ " + price
          : "월말 결산";
      const order = themeOrder.get(i);
      const heading =
        !isTheme &&
        shopSort === "테마순" &&
        (index === 0 || order !== themeOrder.get(listing[index - 1]))
          ? '<h3 class="themeHeading">' +
            (collections[order]?.title || "기본 아이템") +
            "</h3>"
          : "";
      return (
        heading +
        button(
          tile(i) +
            (liked.has(i)
              ? '<span class="savedHeart" aria-label="찜한 아이템">♥</span>'
              : "") +
            n +
            '<span class="cost">' +
            text +
            "</span>",
          "preview(" + i + ")",
          trying === i ? "chosen" : "",
        ).replace(
          "<button",
          '<button data-sample="' +
            i +
            '" aria-pressed="' +
            (trying === i) +
            '"',
        )
      );
    })
    .join("");
  return (
    title(
      "별사탕 상점",
      '<span class="shopBalance">' +
        candyIcon +
        "별사탕 " +
        points +
        "개 · 보유 아이템 " +
        owned.size +
        "개</span>",
      backHome(),
    ) +
    '<section class="fitting" id="fitting">' +
    fitting() +
    "</section>" +
    panel(
      tabBar(filters, filters.indexOf(shopGroup), (i) => "browse(" + i + ")"),
      shopControls(listing.length) +
        '<div class="options store">' +
        (cards || storeEmpty()) +
        "</div>",
      isTheme ? "shopList collectionList" : "shopList",
    )
  );
}
// Preview is disposable. Replace a conflicting item or supply a missing support only here.
const previewNote = "내 방에 미리 놓아 봤어요. 실제 배치는 그대로예요.";
function sampleRoom(id, base = me) {
  const next = structuredClone(base);
  let hint = "";
  function install(i) {
    if (current(i, next)) return;
    const k = kind(i);
    if (wearable(i)) {
      put(next, i);
      return;
    }
    const stand = host[k];
    if (stand && !next.items.some((p) => stand.includes(p.id))) {
      install(stand[0]);
      hint = "함께 놓은 가구 · " + catalog[stand[0]][0];
    }

    const old = next.items.find((p) => matchingStyle(i, p.id));
    if (!old && put(next, i)) return;
    const choice = destinations(next, i).sort(
      (a, b) =>
        Number(b.i === old?.slot) - Number(a.i === old?.slot) ||
        a.plan.stored.length - b.plan.stored.length,
    )[0];
    if (choice) {
      next.items = choice.plan.next.items;
    }
  }
  if (id != null && !current(id, base)) {
    install(id);
    // Only step aside for the temporary display, never in the saved layout.
    if (!wearable(id) && kind(id) !== "러그") {
      const item = get(next, id),
        actor = get(next, -1);
      if (item && actor) {
        const target = place(next, item);
        const gap = (dims(id)[0] * sizeOf(id)) / 2 + 36;
        if (target.y > 128 && Math.abs(target.x - place(next, actor).x) < gap) {
          const spot = slots(next, -1).find(
            (s) => Math.abs(target.x - s.x) >= Math.min(95, gap),
          );
          if (spot) actor.slot = spot.i;
        }
      }
    }
  }
  return { next, hint };
}
// Build only from the visible wishlist. Price sorting must not change the outfit.
function wishlistRoom() {
  const shown = new Set(shopResults());
  const ids = [...liked].filter((id) => shown.has(id));
  // Install the furniture before placing anything on top of it.
  ids.sort((a, b) => Number(!!host[kind(a)]) - Number(!!host[kind(b)]));
  let next = me;
  for (const id of ids) next = sampleRoom(id, next).next;
  return {
    next,
    total: ids.length,
    visible: ids.filter((id) => current(id, next)),
  };
}
function fitting() {
  if (shopGroup === "찜" && trying === null) {
    const { next, total, visible } = wishlistRoom();
    if (total)
      return (
        '<div class="shopScene">' +
        scene(next) +
        "</div>" +
        '<div class="trialDetails idle"><b>찜한 아이템 함께 보기 · ' +
        visible.length +
        "개</b><small>" +
        (total > visible.length
          ? "같은 자리에 겹치는 물건은 일부만 보여요."
          : "아이템을 누르면 하나씩 살펴볼 수 있어요.") +
        "</small></div>"
      );
  }
  const featured = shopGroup === "테마";
  if (featured && trying === null) return collectionPreview();
  const id = trying;
  if (id === null)
    return (
      shopScene(me) +
      '<div class="trialDetails idle"><small>아이템을 눌러 내 방에서 미리 보세요.</small></div>'
    );
  const [n, c] = catalog[id],
    has = owned.has(id),
    using = current(id),
    wear = wearable(id);
  const plan = shopPlacement(me, id, owned, shopSlot);
  const next = plan?.next ?? me;
  const justPlaced = using && lastPlacement?.id === id;
  const action = using
    ? justPlaced
      ? button(wear ? "착용 취소" : "배치 취소", "undoShop()", "undoShop")
      : button("사용 중", "", "mini", true)
    : has
      ? button(
          wear ? "착용하기" : "이 자리에 놓기",
          "placeFromShop(" + id + ")",
          "primary",
          !plan,
        )
      : !c
        ? button("결산 보기", "go(0)")
        : points < c
          ? button(c - points + "개 부족", "", "mini", true)
          : button("✦ " + c + "개로 구매", "buy(" + id + ")", "primary");
  const hints = [];
  if (!plan) hints.push("먼저 받침 가구를 놓아 주세요.");
  else if (using)
    hints.push(
      justPlaced
        ? wear
          ? "착용했어요."
          : "내 방에 놓았어요."
        : "다른 상품도 골라 보세요.",
    );
  else {
    if (plan.support != null)
      hints.push(labelOf(plan.support) + "도 함께 놓아요.");
    if (plan.target?.plan.swapped && plan.target.target)
      hints.push(labelOf(plan.target.target.id) + " 위치도 바뀌어요.");
    if (plan.stored.length)
      hints.push("배치 시 보관 · " + plan.stored.map(labelOf).join(", "));
    if (!hints.length)
      hints.push(
        wear ? "미리 입어 봤어요. 원래 차림은 그대로예요." : previewNote,
      );
  }
  return (
    shopScene(next, plan) +
    '<div class="trialDetails" aria-live="polite"><div class="trialSummary">' +
    (wear
      ? '<div class="closeup">' +
        svg(pet(next, 10, 13, 1.25), 118, 116) +
        "</div>"
      : "") +
    "<div><b>" +
    n +
    "</b><small>" +
    (purchased === id
      ? "구매 완료 · 남은 별사탕 " + points + "개"
      : using || !has
        ? "별사탕 " + points + "개 보유"
        : "보유 중") +
    (plan?.choices.length > 1 && purchased !== id
      ? " · 자리를 누르거나 끌어 보세요."
      : "") +
    "</small></div></div><small>" +
    hints.join(" ") +
    "</small>" +
    '<div class="trialActions">' +
    button(
      featured ? "테마 보기" : shopGroup === "찜" ? "함께 보기" : "미리보기 닫기",
      "preview(null)",
      "mini plain",
    ) +
    button(liked.has(id) ? "♥ 찜 해제" : "♡ 찜", "like(" + id + ")", "mini") +
    action +
    "</div></div>"
  );
}
function preview(id) {
  if (souvenirs.has(id)) return;
  if (tab !== 2) return;
  if (trying !== id) {
    shopSlot = null;
    purchased = null;
  }
  trying = id;
  redrawShop(true);
  for (const b of document.querySelectorAll(".store [data-sample]")) {
    const active = Number(b.dataset.sample) === id;
    b.classList.toggle("chosen", active);
    b.setAttribute("aria-pressed", String(active));
  }
}
async function like(id) {
  if (souvenirs.has(id)) return;
  if (!(await update("like", { id, active: !liked.has(id) }))) return;
  if (shopGroup === "찜" && !liked.has(id)) trying = null;
  redrawShop();
}

let shownGift = monthGifts[11], giftOrigin = 1;
function openGifts(id = shownGift) {
  if (!souvenirs.has(id)) return;
  giftOrigin = tab === 0 ? 0 : 1;
  shownGift = id;
  go(4);
}
function selectGift(id) {
  if (!souvenirs.has(id) || tab !== 4) return;
  shownGift = id;
  $("giftStage").innerHTML = giftScene();
  for (const item of document.querySelectorAll("[data-gift]")) {
    item.setAttribute("aria-pressed", String(+item.dataset.gift === id));
  }
}
function giftSource(id) {
  return id === villageGift
    ? "마을 기념품"
    : monthGifts.indexOf(id) + 1 + "월 결산";
}
function giftScene() {
  const id = shownGift,
    has = owned.has(id),
    name = catalog[id][0],
    showing = current(id);
  const { next } = sampleRoom(id);
  const ready =
    id === villageGift && link.social
      ? button("마을 보기", "community()", "mini")
      : id === monthGifts[Number(month.slice(5)) - 1]
        ? button("결산 보기", "go(0)", "mini")
        : "";
  const action = has
    ? button(
        showing ? "내 방 보기" : "자리 고르기",
        showing ? "go(1)" : "startEdit(" + id + ")",
        "primary",
      )
    : ready;
  return (
    '<div class="giftRoom" role="img" aria-label="' +
    name +
    ' 배치 미리보기">' +
    scene(next) +
    '</div><div class="giftLabel"><div aria-live="polite"><small>' +
    giftSource(id) +
    " · " +
    (slotNames[kind(id)] || kind(id)) +
    "</small><h2>" +
    name +
    "</h2></div>" +
    action +
    "</div><small>" +
    (showing ? "지금 내 방에 놓여 있어요." : previewNote) +
    "</small>"
  );
}
function giftAlbum() {
  const card = (id, label) => {
    const done = owned.has(id);
    return button(
      tile(id) +
        "<span>" +
        label +
        (done ? ' <b aria-hidden="true">✓</b>' : "") +
        "</span>",
      "selectGift(" + id + ")",
    ).replace(
      "<button ",
      '<button data-gift="' +
        id +
        '" aria-pressed="' +
        (shownGift === id) +
        '" aria-label="' +
        giftSource(id) +
        " · " +
        catalog[id][0] +
        (done ? " · 받음" : " · 미리보기") +
        '" ',
    );
  };
  return (
    title(
      "기념품 모음",
      [...souvenirs].filter((id) => owned.has(id)).length + " / 13개 모았어요",
      backHome(),
    ) +
    '<div class="grid giftAlbum">' +
    panel("", '<div id="giftStage">' + giftScene() + "</div>", "giftStage") +
    panel(
      "<h2>열두 달의 결산 선물</h2>",
      '<div class="giftMonths">' +
        giftSeasons
          .map(
            (months, i) =>
              '<div class="giftSeason" role="group" aria-label="' +
              seasons[i] +
              '"><b>' +
              seasons[i] +
              "</b>" +
              months.map((m) => card(monthGifts[m - 1], m + "월")).join("") +
              "</div>",
          )
          .join("") +
        '</div><div class="giftTown">' +
        card(villageGift, "마을") +
        "<div><b>우리 마을 기념 액자</b><small>" +
        (link.social
          ? "마을이 6단계가 되면 받아요."
          : "마을이 열리면 만날 수 있어요.") +
        "</small></div></div><small>월말에 결산을 마치면 그달의 기념품을 받아요.</small>",
    ) +
    "</div>"
  );
}
function say(msg) {
  clearTimeout(notice);

  $("toast").textContent = msg;
  notice = setTimeout(() => ($("toast").textContent = ""), 2800);
}
function modal(title, body) {
  box.innerHTML =
    '<h2 id="caption">' +
    title +
    button("×", "dismiss()", "closer") +
    "</h2>" +
    body;
  if (!box.open) box.showModal();
  box.scrollTop = 0;
}
function title(t, s, action = "") {
  return (
    "<div class=title><div><h1>" +
    t +
    "</h1><small>" +
    s +
    "</small></div>" +
    action +
    "</div>"
  );
}
function panel(t, b, cls = "") {
  return '<section class="' + cls + '">' + t + b + "</section>";
}
function options(a) {
  return "<div class=options>" + a.join("") + "</div>";
}
function escapeText(t) {
  return String(t)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

// Only fixed UI verbs and literal arguments are accepted. Never evaluate template strings.
const commands = {
  gaps,
  todayEntry,
  viewWish,
  community,
  applyPlacement,
  browse,
  buy,
  placeFromShop,
  undoShop,
  cancelPlacement,
  changePiece,
  choose,
  dismiss,
  editDone,
  go,
  like,
  openGroup,
  pick,
  preset,
  preview,
  refineShop,
  resetLayout,
  restartLayout,
  selectCollection,
  toggleThemes,
  selectGift,
  setFinish,
  setPane,
  showUnused,
  startEdit,
  switchLook,
  tapSpot,
  undo,
  openGifts,
  wallet,
  changeMonth,
  detail,
  editExpense,
  finishMonth,
  markZero,
  showLedger,
  keepExpense: () => link.showBook(null),
};
function run(el, key) {
  if (sending || !el) return;
  const match = /^(\w+)\(([^()]*)\)$/.exec(el.dataset[key]);
  if (!match || !Object.hasOwn(commands, match[1])) return;
  const args = match[2]
    ? match[2].split(",").map((v) => {
        if (v === "this.value") return el.value;
        if (v === "this.selectedIndex") return el.selectedIndex;
        if (/^'[^']*'$/.test(v)) return v.slice(1, -1);
        if (/^(true|false|null|-?\d+)$/.test(v)) return JSON.parse(v);
        throw Error("Invalid room control");
      })
    : [];
  return commands[match[1]](...args);
}
document.addEventListener("click", (e) =>
  run(e.target.closest("[data-do]"), "do"),
);
document.addEventListener("change", (e) =>
  run(e.target.closest("[data-change]"), "change"),
);
