const steps = [
  [
    'month',
    '월 선택',
    '이번 달부터 시작해요',
    '화면 위의 <strong>연도와 월</strong>을 눌러 기록할 달을 골라요.',
    '원하는 달이 없다면 <strong>새 월</strong>을 눌러 만들어요.',
    '이미 만든 달은 양옆 화살표로도 이동할 수 있어요.',
    '월 선택과 새 월 버튼',
  ],
  [
    'plan',
    '고정 예산',
    '매달 반복되는 금액은 한 번에',
    '아래로 내려가 <strong>월 고정 예산 계획 → 수정</strong>을 눌러 예상 수입과 고정 지출을 적어요.',
    '이번 달에도 쓰려면 <strong>항목별 예산 현황 → 예산 가져오기</strong>에서 고정 계획을 선택해요.',
    '처음엔 이 단계를 건너뛰고 필요한 항목만 직접 입력해도 돼요.',
    '월 고정 예산 계획과 수정 버튼',
  ],
  [
    'budget',
    '항목별 예산',
    '구독료 예산을 정해 볼까요?',
    '<strong>항목별 예산 현황 → 표로 보기</strong>를 눌러요. 표가 접혀 있다면 펼치기를 눌러요.',
    '구독 항목의 예산 칸에 <strong>12,000</strong>을 입력해요.',
    '예시처럼 구독료로 9,900원을 썼다면, 남은 예산은 2,100원이에요.',
    '구독 예산 입력칸과 잔액',
  ],
  [
    'category',
    '카테고리',
    '그룹에 아이콘을 달아 볼까요?',
    '<strong>카테고리 관리</strong>에서 그룹 옆의 <strong>아이콘</strong>을 눌러 원하는 그림을 골라요.',
    '왼쪽 손잡이를 끌어 순서를 바꾸고, 쓰지 않는 항목은 숨길 수 있어요.',
    '숨겨도 이미 기록한 내역은 남아요. 숨긴 항목에서 다시 표시할 수 있어요.',
    '그룹 아이콘 선택창',
  ],
  [
    'expense',
    '지출 입력',
    '카페에서 쓴 4,500원 기록하기',
    '<strong>빠른 지출 입력</strong>에서 날짜와 카테고리를 골라요. 예시에서는 생활비의 카페를 골랐어요.',
    '내역에 <strong>따뜻한 차</strong>, 금액에 <strong>4,500</strong>을 적고 지출 추가를 눌러요.',
    '적금이라면 저축·적금에 체크해요. 총지출에는 포함되고 저축 제외 지출에서는 빠져요.',
    '카페 지출을 입력한 모습',
  ],
  [
    'saving',
    '저축·적금',
    '적금도 지출로 적나요?',
    '날짜와 카테고리를 고르고 <strong>저축·적금</strong>을 체크해요.',
    '예를 들어 적금 10만 원을 넣었다면 금액에 100000을 입력하고 지출 추가를 눌러요.',
    '총지출에는 포함돼요. 생활비만 보려면 저축 제외 지출을 확인해요.',
    '저축·적금 체크 위치',
  ],
  [
    'list',
    '수정과 삭제',
    '잘못 적었다면 이렇게 고쳐요',
    '<strong>지출 내역</strong>에서 찾는 기록 옆의 수정을 눌러요. 예를 들어 생일 선물의 금액을 고칠 수 있어요.',
    '같은 지출을 두 번 적었다면 한 건만 <strong>삭제</strong>해요.',
    '실수로 삭제했을 땐 하단에 실행 취소가 보이는 동안 바로 되돌릴 수 있어요.',
    '지출 내역 옆의 수정과 삭제',
  ],
  [
    'graph',
    '그래프',
    '어디에 얼마나 썼을까요?',
    '<strong>세로 그래프</strong>를 선택하면 카테고리 색으로 예산 사용률이 표시돼요.',
    '구독 막대의 <strong>82.5%</strong>는 구독 예산 12,000원 중 9,900원을 썼다는 뜻이에요.',
    '점선은 예산의 100%예요. 초과한 부분만 빨간색으로 표시돼요.',
    '항목별 예산 사용률',
  ],
  [
    'compare',
    '월별 비교',
    '다른 달과 비교해 볼까요?',
    '<strong>월별 비교</strong>에서 비교할 달을 선택해요.',
    '각 달의 수입과 지출, 남은 금액을 비교해요.',
    '선택할 달이 없다면 먼저 다른 달의 기록을 추가해 주세요.',
    '월별 비교 예시',
  ],
  [
    'sync',
    '기기 이동',
    'PC에서 적고 휴대폰에서 보기',
    '기기를 옮기기 전에 상단에 <strong>계정에 저장했어요.</strong>가 보이는지 확인해요.',
    '다른 기기에서 같은 아이디로 로그인해요. 이미 열어 둔 화면은 <strong>새로고침</strong>하면 최신 기록을 볼 수 있어요.',
    '저장에 실패하면 먼저 다시 시도해 주세요. 계속 실패하면 창을 닫거나 새로고침하기 전에 백업 파일을 받아 두세요.',
    '상단의 저장 상태와 메뉴',
  ],
  [
    'data',
    '백업과 복원',
    '내 기록을 파일로 보관하기',
    '<strong>데이터 관리 → 백업 파일(.json) 받기</strong>를 눌러요. 내려받은 파일은 이름 끝의 .json을 그대로 두세요.',
    '복원이 필요할 때만 <strong>백업 파일(.json)로 복원하기</strong>에서 해당 파일을 선택해요.',
    '복원하면 모든 달의 기록이 바뀌어요. 먼저 현재 장부의 백업 파일을 받아 주세요.',
    '데이터 관리 메뉴',
  ],
  [
    'account',
    '계정 관리',
    '내 정보와 로그인 관리',
    '상단 <strong>계정 관리</strong>에서 닉네임이나 비밀번호를 변경해요.',
    '비밀번호를 바꾸려면 현재 비밀번호가 필요해요. 다른 기기는 다시 로그인해야 해요.',
    '분실하면 재설정할 수 없어요. 정기적으로 백업 파일을 받아 두세요.',
    '계정 관리 메뉴',
  ],
];
export function guide(index = 0) {
  const modal = document.getElementById('guide');
  const [key, , title, one, two, note, alt] = steps[index];
  const last = index === steps.length - 1;
  modal.className = 'manual' + (innerWidth <= 650 ? ' compact' : '');
  // Only static guide content is used for the markup.
  modal.innerHTML =
    '<div class="head"><b>가계부 사용법</b><button class="backZoom">‹ 설명으로</button><select aria-label="사용법 목차">' +
    steps.map((s, i) => '<option value="' + i + '">' + (i + 1) + '. ' + s[1] + '</option>').join('') +
    '</select><button class="end">닫기</button></div><div class="spread"><div><h2>' +
    title +
    '</h2><ol><li><span>' +
    one +
    '</span></li><li><span>' +
    two +
    '</span></li></ol><p class="fine">' +
    note +
    '</p></div><figure><button class="shot" aria-label="예시 화면 확대" aria-pressed="false"><img class="photo" alt="' +
    alt +
    '"></button><figcaption>화면을 누르면 확대하거나 줄일 수 있어요.</figcaption></figure></div><footer><button class="prev">이전</button><span class="counter">' +
    (index + 1) +
    ' / ' +
    steps.length +
    '</span><button class="end next">' +
    (last ? '완료' : '다음') +
    '</button></footer>';
  const find = (s) => modal.querySelector(s);
  find('img').src = '/guide/' + key + '.png';
  const select = find('select');
  select.value = String(index);
  select.onchange = () => guide(Number(select.value));
  find('.head .end').onclick = () => modal.close();
  find('.prev').disabled = !index;
  find('.prev').onclick = () => guide(index - 1);
  find('.next').onclick = () => (last ? modal.close() : guide(index + 1));
  const shot = find('.shot');
  shot.onclick = find('.backZoom').onclick = () => {
    const zoom = modal.classList.toggle('zoom');
    shot.setAttribute('aria-pressed', String(zoom));
    shot.setAttribute('aria-label', zoom ? '예시 화면 축소' : '예시 화면 확대');
    find('.spread').scrollTop = 0;
  };
  if (!modal.open) modal.showModal();
  select.focus({ preventScroll: true });
  find('.spread').scrollTop = 0;
}
