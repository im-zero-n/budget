# 회원 관리

계정 관리에서 관리자로 지정된 사용자만 회원 관리를 열 수 있다. 최초에는 관리자가 없다.
메뉴 표시와 무관하게 서버는 매 요청에서 세션, 계정 상태, 세션 바인딩, 관리자 UID를 검사한다.
관리자 API는 회원 통계, 제한된 목록과 가입 설정만 다룬다. 회원의 장부를 조회하는 기능은 없다.

- 등록 계정은 비활성 계정을 포함한다. 남은 자리는 SIGNUP_LIMIT(기본 20)에서 등록 계정을 뺀 값이다.
- 이용 가능은 활성 계정 수다. 최근 접속자 수는 수집하지 않는다.
- 이번 달 가입은 한국 시각 기준으로 집계한다.
- 회원 목록은 관리자가 요청할 때만 닉네임, 가입일(한국 시각), 이용 상태를 반환한다. 목록을 접거나 화면을 닫거나 숨기면 행을 비운다. 앱의 관리자 권한과 DB 소유자 권한은 별개다.
- 가입 중지는 기존 로그인과 저장에 영향을 주지 않는다. 재개해도 기존 가입 한도는 적용된다.
- 가입 중지와 최종 등록은 같은 트랜잭션 잠금을 사용한다. 설정이 동시에 변경되면 새로고침해야 한다.

## 배포 순서

1. 운영 반영 승인 후 005까지 적용된 대상 DB에 supabase/006_admin.sql을 먼저 적용한다.
   서버가 새 테이블을 참조하므로 순서가 바뀌면 세션 조회와 가입이 실패한다.
2. DB 관리자가 확인한 회원의 고유 UID를 아래 바인드 변수에 넣어 최초 1회 지정한다.
   결과가 정확히 한 행인지 확인한다. 실제 식별자는 저장소에 기록하지 않는다.

```sql
update ledger_private.registration r
set owner_uid = m.uid, revision = r.revision + 1
from ledger_private.members m
where m.uid = $1::uuid and m.active and r.owner_uid is null
returning r.singleton;
```

3. 서버를 배포하고 새로고침 후 계정 관리에서 표시 여부를 확인한다.
   운영에서 가입을 실제로 차단하는 테스트는 하지 않는다.
4. 권한 해제는 DB 관리자가 owner_uid를 NULL로 바꾸고 revision을 올린다.
   중지 설정은 별도이므로 현재 상태를 먼저 확인한다. 구버전으로 롤백하면 중지가 무시되므로
   중지를 유지해야 할 때는 롤백 전 SIGNUP_LIMIT을 0으로 설정한다. 새 테이블은 남겨 둔다.

## 로컬 회귀 검사

- npm run check
- npm run test:auth
- npm run test:auth-ui
- python tests/admin_ui.py
- npm run test:db
- npm run test:book
- npm run test:runtime
