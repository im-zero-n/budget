import {
  theme,
  seasons,
  pet,
  svg,
  at,
  el,
  flat,
  cottage,
  villageGift,
} from "./model.mjs";
import {
  times,
  milestone,
  sceneryIcon,
  drawTown,
  townLayout,
  portrait,
  stages,
} from "./town.mjs";

export function createSocial({
  call,
  practice,
  candyIcon,
  openToday,
  getRoom,
  getState,
  button,
  go,
  scene,
  modal,
  title,
  panel,
  say,
  escapeText: esc,
  box,
  refresh,
}) {
  let state, visit, peer, reviewStyle, photo, visitedDay;
  const localDay = () =>
    new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
  const id = (k) => document.getElementById(k);
  const control = (label, verb, i, cls = "mini", disabled = false) =>
    button(
      label,
      "community('" + verb + "'" + (i == null ? "" : "," + i) + ")",
      cls,
      disabled,
    );
  const actions = (...buttons) =>
    '<div class="socialActions">' + buttons.join("") + "</div>";
  const consent =
    "친구가 되면 서로 닉네임과 꾸민 방을 보고 함께 찍은 사진을 저장할 수 있어요. 가계부 기록과 별사탕 잔액은 나만 볼 수 있어요.";
  const townConsent =
    "주민끼리 닉네임과 캐릭터, 집을 보고 단체 사진도 저장할 수 있어요. 친구가 되어야 방에 들어올 수 있어요. 참여 횟수는 마을 전체 합계만 보여요.";
  const cheer = ["오늘도 수고했어!", "늘 응원할게", "따뜻한 하루 보내!"];
  const goHome = () => control("내 방으로", "home");
  const primary = "primary mini";
  const changeMap = matchMedia("(min-width:781px)");
  changeMap.addEventListener("change", () => {
    if (id("townMap")) id("townMap").innerHTML = map();
  });
  document.addEventListener("keydown", (e) => {
    if (e.target.matches?.("g[data-do]") && ["Enter", " "].includes(e.key)) {
      e.preventDefault();
      e.target.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    }
  });
  function stats() {
    const town = state.town,
      people = town.people;
    const steps = stages(
      theme.season,
      town.starters || Math.max(people.length, 2),
    );
    const level = steps.filter((x) => x.goal <= town.total).length;
    return { people, steps, level, next: steps[level], total: town.total };
  }
  function map() {
    const { people, level } = stats();
    const layout = townLayout(people.length);
    const hit = layout.homes
      .map(({ x, y, left, right, top, bottom, index: i }) => {
        const person = people[i],
          label = person.self ? "내 방" : person.name;
        const short =
          Array.from(label).length > 5
            ? Array.from(label).slice(0, 4).join("") + "…"
            : label;
        return `<g role="button" tabindex="0" class="house" data-do="community('resident',${i})" aria-label="${esc(label).replaceAll('"', "&quot;")}"><rect x="${left}" y="${top}" width="${right - left}" height="${bottom - top}" fill="transparent" stroke="none"/><rect class="sign" x="${x - 47}" y="${y + 11}" width="94" height="27" rx="13" stroke="${i ? "#dbd2df" : "#a687bd"}" fill="${i ? "#fffdf9" : "#f6edff"}"/><text x="${x}" y="${y + 30}" font-size="16" text-anchor="middle" fill="#594962" stroke="none">${esc(short)}</text></g>`;
      })
      .join("");
    return drawTown(people, level, theme, layout).replace(
      /<\/svg>$/,
      () => hit + "</svg>",
    );
  }
  function welcome() {
    const hasFriends = state.friends.some(f => f.state === "friend");
    const showAdd = !hasFriends && !state.friends.some(f => f.state === "in");
    return (
      '<div class="meeting">' +
      svg(
        at(83, 106, cottage(getRoom(), false, theme.season)) +
          pet(getRoom(), 114, 67, 0.81),
        205,
        137,
      ) +
      "<div><h2>" +
      (state.town ? "첫 이웃을 초대해 볼까요?" : "친구와 작은 마을을 가꿔요") +
      "</h2><p>" +
      (showAdd
        ? "내 코드를 보내거나 친구의 코드로 신청해 보세요. 상대가 수락하면 서로의 방에 놀러 가거나 마을에 초대할 수 있어요."
        : state.town
        ? "친구를 마을에 초대해 보세요. 두 명부터 함께 마을을 키울 수 있어요."
        : "친구가 되면 서로 방에 놀러 갈 수 있어요. 함께 마을을 키우려면 마을을 만들어 친구를 초대하거나 친구의 초대를 수락해 주세요.") +
      "</p>" +
      actions(
        showAdd ? control("친구 추가", "add", null, primary) : "",
        state.town
          ? (hasFriends ? control("친구 초대", "friends", null, primary) : "")
          : control("마을 만들기", "createAsk", null, hasFriends ? primary : "mini"),
      ) +
      "</div></div>"
    );
  }
  function view() {
    if (visit) return visiting();
    const t = state.town,
      joined = !!t,
      active = t?.people.length > 1,
      requests = state.friends.filter(
        (f) => f.state === "in" || f.invited,
      ).length;
    let content = welcome();
    if (active) {
      const { level, next, total } = stats();
      content =
        '<div id="townMap" role="group" aria-label="마을 지도">' +
        map() +
        '</div><div class="progressRow"><b>' +
        (level ? level + "단계" : "마을의 시작") +
        " · 다 함께 " +
        total +
        "회</b>" +
        control("단계 보기", "stages") +
        "</div>" +
        '<progress max="' +
        (next?.goal || total) +
        '" value="' +
        total +
        '"></progress><div class="progressRow"><small>' +
        (next
          ? '<span class="rewardIcon">' +
            milestone(level, theme.season) +
            "</span><span><b>" +
            next.name +
            "</b><br>다음 단계까지 " +
            (next.goal - total) +
            "회 남았어요.</span>"
          : state.frame
            ? "우리 마을 기념 액자를 받았어요."
            : "우리 마을 축제가 열렸어요!") +
        '</small><small class="participation">' +
        (t.today
          ? "✓ 오늘 참여 완료"
          : "지출을 기록하거나 무지출을 표시해 보세요.") +
        "</small></div>" +
        actions(
          control(t.today ? "오늘 내역" : "오늘 기록", "today", null, t.today ? "" : primary),
          control("단체 사진", "group"),
          control("참여 방법", "how"),
        );
    }
    return (
      '<div class="villagePage">' +
      title(
        joined ? "우리 마을" : "친구와 마을",
        practice ? "가상 친구들과 함께하는 체험 마을이에요." :
          joined ? "주민 " + t.people.length + "명 · 최대 10명" : "",
        goHome(),
      ) +
      '<div class="villageBar">' +
      actions(
        control(
          "친구" +
            (requests
              ? '<span class="requestCount">' + requests + "</span>"
              : ""),
          "friends",
        ),
        control("풍경", "scenery"),
        control("설정", "settings"),
        control(
          '<svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><path d="M16 8a6.5 6.5 0 1 0 0 4M16 3v5h-5"/></svg>',
          "list",
          null,
          "mini reload",
        ).replace(
          "<button ",
          '<button aria-label="새로고침" title="새로고침" ',
        ),
      ) +
      "</div>" +
      (requests
        ? '<div class="requests">' +
          control("받은 요청 " + requests + "건 확인하기", "friendTab", 1) +
          "</div>"
        : "") +
      panel("", content, "townView") +
      "</div>"
    );
  }
  function friends(tab = 0) {
    const full = state.town?.full || state.town?.people.length >= 10;
    const incoming = state.friends.filter(
      (f) => f.state === "in" || f.invited,
    ).length;
    const labels = [
      "내 친구",
      "받은 요청" + (incoming ? " " + incoming : ""),
      "보낸 요청",
    ];
    const rows = state.friends
      .map((f, i) => {
        const member = state.town?.people.some((p) => p.peer === f.peer);
        const controls = [];
        let caption;
        if (tab === 0 && f.state === "friend") {
          caption = member
            ? "우리 마을 주민"
            : f.invited
              ? "마을 초대 도착"
              : f.sent
                ? "초대 중"
                : f.canInvite
                  ? "마을 미가입"
                  : "다른 마을 주민";
          controls.push(control("방 방문", "visit", i, primary));
          if (f.invited) controls.push(control("초대 확인", "joinAsk", i));
          else if (state.town && f.canInvite && !f.sent && !full)
            controls.push(control("마을 초대", "invite", i));
          controls.push(control("관리", "manage", i));
        } else if (tab === 1 && f.state === "in") {
          caption = "친구 신청";
          controls.push(
            control("수락", "accept", i, primary),
            control("거절", "remove", i),
            control("차단", "blockAsk", i),
          );
        } else if (tab === 1 && f.invited) {
          caption = "마을 초대";
          controls.push(
            control("초대 확인", "joinAsk", i, primary),
            control("거절", "decline", i),
          );
        } else if (tab === 2 && (f.state === "out" || f.sent)) {
          caption = f.sent
            ? "마을 초대 · 수락 대기 중"
            : "친구 신청 · 수락 대기 중";
          if (!f.sent) controls.push(control("신청 취소", "remove", i));
          if (practice && (!f.sent || !full))
            controls.push(control("상대가 수락하는 모습 보기", "simulate", i));
        } else return "";
        return (
          '<div class="friendRow"><b>' +
          esc(f.name) +
          "</b><small>" +
          caption +
          "</small>" +
          actions(...controls) +
          "</div>"
        );
      })
      .join("");
    const info =
      tab === 0
        ? full
          ? "마을 정원이 차서 지금은 초대할 수 없어요."
          : state.town
            ? "서로 친구가 되면 마을에 초대할 수 있어요."
            : "친구가 된 뒤 마을을 만들어 초대할 수 있어요."
        : tab === 1
          ? consent
          : "상대가 수락하면 요청 목록에서 사라지고 내 친구에 표시돼요.";
    modal(
      "친구",
      '<div class="friendTabs">' +
        labels
          .map((l, i) =>
            control(l, "friendTab", i, i === tab ? "mini on" : "mini"),
          )
          .join("") +
        '</div><div class="friendIntro"><small>' +
        info +
        "</small>" +
        control("친구 추가", "add") +
        "</div>" +
        (rows ||
          "<p>" +
            [
              "친구 추가를 눌러 내 코드를 보내거나 친구의 코드를 입력해 보세요.",
              "받은 요청이 없어요.",
              "보낸 요청이 없어요.",
            ][tab] +
            "</p>"),
    );
  }
  function add(code) {
    const explanation = practice
      ? "체험용 코드예요. 실제 친구 추가에는 쓸 수 없어요."
      : "이 코드는 여러 친구에게 보내도 돼요. 직접 바꾸기 전까지 만료되지 않아요.";
    const request = practice
      ? "<h3>가상 친구와 연습하기</h3>" +
        actions(control("신청 받아 보기", "practiceIn"), control("신청 보내 보기", "practiceOut", null, primary))
      : '<h3>친구에게 받은 코드</h3><p>친구가 신청을 수락하면 서로 방에 놀러 갈 수 있어요.</p>' +
        '<div class="codeRow"><input id="friendCode" maxlength="24" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="친구 코드" placeholder="친구 코드 12자리">' +
        control("신청", "request", null, primary) +
        '</div><p id="codeError" role="alert"></p>';
    modal(
      "친구 추가",
      "<p>" + consent + "</p>" +
        '<div class="split"><h3>내 친구 코드</h3>' +
        control("코드 바꾸기", "rotateAsk") +
        "</div><p>" + explanation + "</p>" +
        '<div class="codeRow"><input id="myCode" aria-label="내 친구 코드" readonly value="' +
        code + '">' + control("복사", "copy") +
        '</div><div id="changeCode" hidden>' +
        '<p>새 코드를 만들면 이전 코드는 더 이상 쓸 수 없어요. 친구 목록과 주고받은 신청은 그대로예요.</p>' +
        actions(control("취소", "rotateCancel"), control("새 코드 만들기", "rotate", null, primary)) +
        '</div><p id="copyStatus" role="status"></p>' + request,
    );
  }
  function settings() {
    modal(
      "공개 범위와 설정",
      "<p>" +
        consent +
        "</p><p>" +
        townConsent +
        "</p><p>기념사진에는 닉네임과 방명록이 담기지 않아요. 상대가 저장한 사진은 회수할 수 없어요.</p>" +
        (state.blocked.length
          ? "<h3>차단한 친구</h3>" +
            state.blocked
              .map((f, i) =>
                actions(esc(f.name), control("차단 해제", "unblock", i)),
              )
              .join("")
          : "") +
        (state.town ? "<hr>" + control("마을 나가기", "leaveAsk") : ""),
    );
  }
  function ask(heading, detail, ok, action, i) {
    modal(
      heading,
      "<p>" +
        detail +
        "</p>" +
        actions(button("취소", "dismiss()"), control(ok, action, i, primary)),
    );
  }
  function scenery() {
    const set = (values, key, v) =>
      actions(
        ...values.map((n, i) =>
          control(
            '<span aria-hidden="true" class="sceneryIcon">' +
              sceneryIcon(key, i) +
              "</span>" +
              n,
            key,
            i,
            i === v ? "on mini" : "mini",
          ),
        ),
      );
    const people = state.town?.people;
    const preview =
      people?.length > 1
        ? drawTown(people, stats().level, reviewStyle)
        : drawTown(
            [getRoom(), { ...getRoom(), pet: 2, roof: "#efaf98" }],
            0,
            reviewStyle,
          );
    modal(
      "풍경 바꾸기",
      '<div class="skyDemo">' +
        preview +
        "</div><p>내가 보는 마을의 풍경만 바뀌어요.</p><h3>계절</h3>" +
        set(seasons, "season", reviewStyle.season) +
        "<h3>시간대</h3>" +
        set(times, "sky", reviewStyle.time) +
        control("적용", "theme", null, "primary wide"),
    );
  }
  function pair() {
    const f = visit.layout;
    const base = scene({ ...f, items: f.items.filter((p) => p.id !== -1) });
    const actors = [getRoom(), f]
      .map((c, i) =>
        at(
          i ? 279 : 181,
          236,
          flat(el(0, 0, 35, 6, "#76456820")) + pet(c, -51, -98, 1.31),
        ),
      )
      .join("");
    return base.replace(/<\/svg>$/, actors + "</svg>");
  }
  function visiting() {
    return (
      '<div class="home">' +
      title(esc(visit.name) + "의 방", "", control("돌아가기", "list")) +
      panel(
        "",
        '<div class="visitScene">' +
          pair() +
          '<span class="visitorMark" aria-label="왼쪽이 내 캐릭터예요">나</span></div>' +
          actions(
            control("방명록", "notes", null, primary),
            control("응원·선물", "cheer"),
            control("사진 찍기", "pair"),
          ),
        "townView",
      ) +
      "</div>"
    );
  }
  function notes() {
    const text = visit.notes
      .map(
        (n, i) =>
          '<div class="friendRow"><small>' +
          (n.mine ? "나" : esc(visit.name)) +
          "</small><span>" +
          (n.kind === "candy"
            ? candyIcon +
              (n.mine ? "별사탕 5개를 보냈어요." : "별사탕 5개를 받았어요.")
            : esc(n.text)) +
          "</span>" +
          control("삭제", "eraseAsk", i) +
          "</div>",
      )
      .join("");
    modal(
      "둘만의 방명록",
      "<p>둘이 주고받은 글과 응원, 선물 알림은 최근 40개만 남아요. 글과 응원은 하루 한 번씩 보낼 수 있어요.</p>" +
        '<input id="greeting" placeholder="짧은 인사를 남겨 주세요" aria-label="인사" maxlength="50" autocomplete="off">' +
        control("남기기", "note", null, "wide primary") +
        '<p id="noteError" role="alert"></p>' +
        text,
    );
  }
  function snapshot(group) {
    const t = state.town;
    photo = group
      ? portrait(t.people, theme.season, theme.time, stats().level)
      : pair();
    modal(
      "기념사진",
      photo +
        "<p>닉네임과 방명록은 사진에 나오지 않아요. 이 기기에 그림 파일(.svg)로 저장해요.</p>" +
        control("사진 저장", "download", group ? 1 : 0, "primary wide"),
    );
  }
  function savePhoto() {
    const file = new Blob(
      [photo.replace("<svg ", '<svg width="1380" height="810" ')],
      { type: "image/svg+xml" },
    );
    const a = document.createElement("a");
    a.download = "기념사진-" + getState().today + ".svg";
    a.href = URL.createObjectURL(file);
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  async function run(action, i) {
    const f = state?.friends[i],
      target = f?.peer;
    const load = async (verb, extra = {}) => {
      state = await call({ action: verb, ...extra });
      if (state.season != null)
        Object.assign(theme, { season: state.season, time: state.sky });
      if (state.frame && !getState().owned.includes(villageGift))
        await refresh();
      visit = peer = photo = null;
      go(3);
    };
    const enter = async (verb, extra = {}) => {
      visit = await call({ action: verb, peer, ...extra });
      visitedDay = localDay();
      go(3);
    };
    switch (action) {
      case "home":
        await refresh(undefined, true);
        return go(1);
      case "list":
        return load("list");
      case "practiceIn":
      case "practiceOut":
      case "simulate":
        if (!practice) return;
        await load(action, { peer: target });
        return friends(
          action === "practiceIn" ? 1 : action === "practiceOut" ? 2 : 0,
        );
      case "friendTab":
        return friends(i);
      case "friends":
        return friends();
      case "add":
        return add((await call({ action: "myCode" })).code);
      case "settings":
        return settings();
      case "rotateAsk":
        id("copyStatus").textContent = "";
        id("changeCode").hidden = false;
        id("changeCode").scrollIntoView({ block: "nearest" });
        return;
      case "rotateCancel":
        id("changeCode").hidden = true;
        return;
      case "rotate": {
        const { code } = await call({ action: "rotateCode", code: id("myCode").value });
        id("myCode").value = code;
        id("changeCode").hidden = true;
        id("copyStatus").textContent = "새 코드를 만들었어요.";
        return;
      }
      case "copy": {
        try {
          await navigator.clipboard.writeText(id("myCode").value);
          id("copyStatus").textContent = "코드를 복사했어요.";
        } catch {
          document.body.inert = false;
          id("myCode").select();
          id("copyStatus").textContent = "선택한 코드를 복사해 주세요.";
        }
        return;
      }
      case "request": {
        const code = id("friendCode").value.trim();
        if (!/^[\w-]{12}$/.test(code)) {
          id("codeError").textContent = "받은 코드 12자리를 입력해 주세요.";
          return;
        }
        if (code === id("myCode").value) {
          id("codeError").textContent = "내 코드예요. 친구에게 받은 코드를 입력해 주세요.";
          return;
        }
        try {
          await load("request", { code });
        } catch (error) {
          if (error !== 403) throw error;
          id("codeError").textContent = "신청할 수 없어요. 코드가 맞는지, 이미 신청했거나 친구가 된 사이인지 확인해 주세요.";
          return;
        }
        return friends(2);
      }
      case "createAsk":
        return ask("마을을 만들까요?", townConsent, "만들기", "create");
      case "joinAsk":
        return ask(
          esc(f.name) + "의 초대",
          townConsent + " 한 번에 한 마을에만 가입할 수 있어요.",
          "가입",
          "join",
          i,
        );
      case "leaveAsk":
        return ask(
          "마을에서 나갈까요?",
          "주민 목록에서 사라져요. 마을에 남긴 기여와 받은 아이템은 그대로예요. 친구 관계도 유지돼요.",
          "나가기",
          "leave",
        );
      case "create":
        await load("create");
        return friends();
      case "leave":
        return load("leave");
      case "join":
        return load("join", { peer: target });
      case "manage":
        return modal(
          esc(f.name) + " 관리",
          actions(
            control("친구 삭제", "removeAsk", i),
            control("차단", "blockAsk", i),
            f.invited ? control("초대 거절", "decline", i) : "",
          ),
        );
      case "removeAsk":
        return ask(
          "친구에서 삭제할까요?",
          "같은 마을이면 집은 계속 보이지만 서로 방문할 수 없어요.</p><p>두 사람의 방명록이 모두 지워져요. 다시 친구가 돼도 복구할 수 없어요.",
          "삭제",
          "remove",
          i,
        );
      case "blockAsk":
        return ask(
          "차단할까요?",
          f.state === "friend"
            ? "서로 친구 목록과 마을 지도에서 사라져요.</p><p>두 사람의 방명록이 모두 지워져요. 차단을 풀어도 복구할 수 없어요."
            : "친구 신청을 거절하고 새 신청도 차단해요.",
          "차단",
          "block",
          i,
        );
      case "remove":
      case "block":
        await load(action, { peer: target, link: f.link });
        return friends();
      case "accept":
      case "decline":
      case "invite":
        await load(action, { peer: target });
        return friends(action === "invite" ? 2 : action === "decline" ? 1 : 0);
      case "unblock":
        await load(action, { peer: state.blocked[i].peer });
        return settings();
      case "resident": {
        const person = state.town.people[i];
        if (person.self) return run("home");
        const match = state.friends.findIndex(
          (x) => x.peer === person.peer && x.state === "friend",
        );
        if (match === -1)
          return modal(
            esc(person.name),
            "친구가 되면 방에 놀러 갈 수 있어요." +
              control("친구 추가", "add", null, "wide"),
          );
        return run("visit", match);
      }
      case "visit":
        peer = target;
        return enter("visit");
      case "notes":
        await enter("visit");
        return notes();
      case "candySend":
      case "candyBack":
        if (!visit || (action === "candyBack" && !practice)) return;
        try {
          await enter(action);
        } catch (code) {
          // A gift may already have been sent from another device.
          if (code !== 429 || action !== "candySend") throw code;
          await enter("visit");
          if (!visit.candySent) throw code;
        }
        if (action === "candyBack") {
          await refresh();
          return modal(
            "별사탕이 도착했어요",
            "<p>" +
              esc(visit.name) +
              "님이 별사탕 5개를 보냈어요. 상점에서 쓸 수 있어요.</p>" +
              button("확인", "dismiss()", "wide primary"),
          );
        }
        return run("cheer");
      case "cheer":
        if (visitedDay !== localDay()) await enter("visit");
        return modal(
          "응원과 별사탕",
          actions(...cheer.map((s, j) => control(s, "sendCheer", j))) +
            "<h3>" +
            candyIcon +
            " 오늘의 별사탕 선물</h3>" +
            (visit.candySent
              ? ""
              : "<p>하루 한 명에게 선물할 수 있어요.<br>내 별사탕은 줄어들지 않아요.</p>") +
            (visit.candySent
              ? practice && visit.canReply
                ? "<p>" +
                  esc(visit.name) +
                  "님에게 보냈어요!</p>" +
                  control(
                    "친구가 보내는 모습 보기",
                    "candyBack",
                    null,
                    "wide primary",
                  )
                : visit.candyHere
                  ? "<p class='giftSent' role='status'>" +
                    esc(visit.name) +
                    "님에게 별사탕 5개를 보냈어요!</p>"
                  : "<p>오늘은 이미 선물을 보냈어요.</p>"
              : control(
                  "별사탕 5개 보내기",
                  "candySend",
                  null,
                  "wide primary",
                )) +
            "<small>" +
            (visit.candySent
              ? "한국 시간 자정이 지나면 다시 보낼 수 있어요."
              : "친구가 따로 받을 필요 없이 바로 적립돼요.") +
            (practice ? " 체험판에서는 가상 친구와만 주고받아요." : "") +
            "</small>",
        );
      case "sendCheer":
      case "note": {
        const body = action === "note" ? id("greeting").value.trim() : cheer[i];
        if (
          !body ||
          /[<>\p{Cc}\p{Cf}]|:\/\/|www\.|[^\s.]+\.[a-z]{2,}\b/iu.test(body)
        ) {
          id("noteError").textContent = "링크와 태그 없이 인사를 적어 주세요.";
          return;
        }
        await enter("send", {
          kind: action === "sendCheer" ? "cheer" : action,
          body,
        });
        return notes();
      }
      case "eraseAsk":
        return ask(
          "글을 삭제할까요?",
          visit.notes[i]?.kind === "candy"
            ? "두 사람의 방명록에서 지워져요. 받은 별사탕과 오늘의 선물 횟수는 그대로예요."
            : "두 사람의 방명록에서 사라져요.",
          "삭제",
          "erase",
          i,
        );
      case "erase":
        await enter("erase", { message: visit.notes[i].id });
        return notes();
      case "scenery":
        reviewStyle = { ...theme };
        return scenery();
      case "season":
        reviewStyle.season = i;
        return scenery();
      case "sky":
        reviewStyle.time = i;
        return scenery();
      case "theme":
        return load("theme", {
          season: reviewStyle.season,
          sky: reviewStyle.time,
        });
      case "how":
        return modal(
          "우리 마을을 함께 키워요",
          "<p>주민이 두 명 이상이면 함께 마을을 키울 수 있어요. 아래에서 한 가지만 해도 하루 한 번 참여로 기록돼요.</p>" +
            '<dl class="howTo"><dt>지출 기록</dt><dd>오늘 쓴 돈을 적거나 빠뜨린 날의 첫 기록을 채워 보세요.</dd>' +
            "<dt>무지출 표시</dt><dd>돈을 쓰지 않은 날은 기록 달력에서 날짜를 누르고 무지출을 표시해 주세요.</dd>" +
            "<dt>월말 결산</dt><dd>그달 마지막 날부터 기록 달력에서 한 달을 돌아보고 ‘결산 마치기’를 눌러 주세요.</dd></dl>" +
            "<h3>마을은 어떻게 달라지나요?</h3><p>참여가 쌓이면 울타리와 연못이 생겨요. 6단계를 달성할 때 함께한 주민은 방에 놓을 기념 액자를 받아요.</p>" +
            "<small>한국 시간 기준으로 하루 한 번, 여러 날을 채워도 한 번만 더해져요. 이미 보상받은 날짜와 백업 복원은 제외돼요. 친구에게 지출 금액이나 내역은 보이지 않아요.</small>" +
            control("단계 보기", "stages", null, "wide"),
        );
      case "stages":
        return modal(
          "함께 만드는 풍경",
          stats()
            .steps.map(
              (s, j) =>
                '<div class="friendRow"><span class="rewardIcon">' +
                milestone(j, theme.season) +
                "</span><b>" +
                (j + 1) +
                "단계 · " +
                s.name +
                "</b><span>" +
                s.goal +
                "회" +
                (j < stats().level ? " ✓" : "") +
                "</span></div>",
            )
            .join("") +
            "<p>목표는 처음 기여할 때의 주민 수로 정해요. 마지막 단계에서 주민 모두 기념 액자를 받아요.</p>",
        );
      case "today": {
        const day = getState().today;
        if (getState().month !== day.slice(0, 7))
          await refresh(day.slice(0, 7));
        return openToday();
      }
      case "group":
        await load("list");
        if (state.town) return snapshot(true);
        return;
      case "pair":
        await enter("visit");
        return snapshot(false);
      case "download":
        if (i) {
          await load("list");
          if (!state.town) return;
          snapshot(true);
        } else {
          await enter("visit");
          snapshot(false);
        }
        return savePhoto();
    }
  }
  return {
    view,
    run,
    visiting: () => !!visit,
    clear() {
      visit = peer = state = photo = null;
      box.replaceChildren();
    },
  };
}
