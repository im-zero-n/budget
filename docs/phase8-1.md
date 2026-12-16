# PHASE 8-1 · 계정별 가계부 준비

## 현재 경계

- 기준 커밋은 c3a6df1이다. 기존 앱의 저장 키, 시작 시 시트 확인, 자동 저장 설정, 보존 기간과 계산 규칙을 유지한다.
- src/ledger-storage.js는 브라우저 저장과 시트 동기화 요청을 분리한다. 화면 설정 변경은 장부 버전을 올리거나 시트 전송을 예약하지 않는다. 복원은 브라우저에 쓴 값이 일치하는 경우에만 성공한다. 일반 저장은 기존 임시 저장과 메모리 대체 동작을 유지한다.
- 브라우저에 있는 예전 장부, window.name 대체 저장소, IndexedDB 복원 이력은 계정 서비스에 자동으로 연결하지 않는다. 기존 시트 통신과 IndexedDB 관련 코드 일부는 아직 index.html에 있다. 로그인 서비스에서는 계정별 저장소와 복원 API로 교체해야 한다.
- scripts/build.cjs로 정적 CSS와 저장 모듈을 index.html에 넣는다. 외부 Tailwind 실행 스크립트를 불러오지 않는다. 클래스나 모듈을 변경한 뒤 빌드를 다시 실행하고 결과물도 함께 커밋한다.
- tests/preview는 가상 데이터만 쓰는 UI 실험이다. 실제 인증을 대체할 수 없다. 브라우저 탭에 연습용 계정과 장부가 저장된다. 체험 모드는 별도 메모리만 사용한다. 내려받은 JSON은 평문이다.

## 로컬 실행

저장소 루트에서 Node.js 22 이상, Python 3, Playwright 및 Chromium을 사용한다.

```sh
npm ci --ignore-scripts
npm run build
npm run check
npm run test:db
python scripts/preview.py build/phase81
python -m http.server 3000 --bind 127.0.0.1 --directory build
```

브라우저에서 http://localhost:3000/phase81/ 을 연다. 별도 터미널에서 다음 검사를 실행한다. 예제 파일을 읽는 check.py는 tests/preview 폴더에서 실행한다.

```sh
cd tests/preview
python check.py phase81
python flow.py phase81
```

## 테스트용 Supabase 설정

1. 새 테스트 전용 프로젝트를 만든다. 조직과 요금제를 확인하고 데이터 보관 지역과 DB 암호를 결정한다. 암호와 서버 비밀 키는 비밀 관리 도구에만 보관한다. 채팅, Git, 브라우저 빌드에 넣지 않는다.
2. Auth에서 일반 공개 가입, 익명 가입, 미사용 인증 제공자를 끈다. 승인한 callback 경로만 허용한다. 브라우저용 가상 가입 폼과 실제 Auth를 연결하지 않는다.
3. 새 빈 프로젝트에 한해 supabase/001_ledger.sql의 권한과 스키마를 검토하고 SQL Editor에서 한 번 실행한다. ledger_private는 Data API 노출 목록에서 제외한다. 기존 운영 DB에는 실행하지 않는다. 새 빈 테스트 프로젝트를 폐기하고 다시 만드는 방법을 롤백 계획으로 둔다.
4. 서버 배포 환경에서 SUPABASE_URL과 SUPABASE_PUBLISHABLE_KEY를 설정한다. 별도 관리자 처리기에만 SUPABASE_SECRET_KEY를 둔다. 일반 장부 조회와 저장에는 사용자의 JWT를 적용한다. 서버 비밀 키는 RLS를 우회할 수 있다.
5. 아래 가입 처리기와 계정 복구 처리기를 구현한 뒤 가상 사용자 두 명으로 브라우저와 서버 검사를 반복한다. 실제 친구를 초대하기 전에 관리자 복구 절차, 인증 요청 제한, 로그 마스킹, 복원 훈련을 검증한다.

## 아이디 인증 설계안

아이디와 비밀번호로 로그인한다. 닉네임은 표시용이다. Supabase 인증에 필요한 내부 식별 주소는 서버에서 생성한다.

1. 운영자가 256비트 난수 초대 링크를 발급한다. 서버는 SHA-256 해시와 만료 시각만 보관한다. 초대값은 로그에서 제거하고 브라우저 주소에서 즉시 지운다. 테스트용 SQL은 발급용 UI와 API를 포함하지 않는다.
2. 서버는 초대와 요청 빈도를 확인하고 아이디를 소문자로 정규화한다. 임의 식별 주소로 내부 계정을 만든다.
3. 관리자 처리기가 claim_invite를 호출한다. 초대 소비, 아이디 중복 검증과 UID 연결은 한 트랜잭션이다. Auth 사용자 생성은 별도의 작업이다. 실패하면 새로 만든 미연결 계정만 정리한다. 응답이 유실되면 UID 연결을 다시 확인한 후 정리한다.
4. 로그인 시 서버 전용 조회로 username을 UID와 내부 식별 주소에 연결한 뒤 사용자 권한의 비밀번호 인증을 수행한다. 서버 전용 조회 처리기는 다음 개발 범위다. 비밀번호 자체를 별도 DB에 저장하지 않는다. 존재하지 않는 계정과 틀린 비밀번호의 응답을 통일하고 IP와 아이디 단위 요청 제한을 적용한다.
5. 앱에는 Secure, HttpOnly, SameSite 속성을 적용한 세션 쿠키만 전달한다. 서버가 세션과 토큰 갱신을 관리한다. 상태를 변경하는 요청에는 CSRF 방어를 적용한다. 초대를 철회하면 DB에서 active를 먼저 해제하고 해당 세션을 무효화한다.
6. 운영자가 본인 확인 후 발급한 일회용 링크로 비밀번호를 재설정한다.
7. 초기 설정과 복구가 필요한 사용자에게 DB 관리자 열람 가능성, 평문 JSON 보관 위험, 탈퇴와 백업 삭제 시점을 설명한다. 보존 기간은 실제 적용 전 확정한다.

## 데이터 계약과 남은 검증

- ledger_documents의 키는 소유자와 연월 또는 settings, categories, plan이다. 소유자는 인증된 UID에서 결정한다. 레코드 최상위는 JSON 객체다. 실제 배포 전 월·금액·카테고리 참조 검증 및 크기 제한을 추가한다.
- save_document는 생성 시 예상 버전 0, 변경 시 마지막으로 읽은 버전과 고유 요청 UUID를 받는다. 재전송은 동일 응답을 반환한다. 다른 내용으로 같은 UUID를 재사용하면 거절한다. 충돌하면 덮어쓰지 않고 두 기록을 비교한다. 요청 이력의 정리 주기는 아직 미정이다.
- 전체 JSON 복원, 여러 달에 걸친 변경, 자동 사본 생성은 각각 하나의 트랜잭션으로 처리해야 한다. 현재 SQL은 문서 한 건의 저장과 본인 사본 조회를 제공한다. 여러 문서를 반복 저장하는 방식으로 전체 복원을 구현하지 않는다.
- tests/policies.mjs는 로컬 PostgreSQL 엔진 PGlite에서 auth.uid와 역할을 대신 만든다. 실제 Supabase의 JWT 서명, 서비스 키 권한, 동시 요청 경합, 배포 프로젝트 설정은 별도 시험한다.
- 새 주소에서 기존 브라우저 자료를 자동으로 읽을 수 없다. 사용자가 선택한 JSON만 검증·비교 후 가져온다. 실제 장부와 시트는 전환 전까지 유지한다.

공식 참고 문서 · [비밀번호 인증](https://supabase.com/docs/guides/auth/passwords) · [관리자 계정 생성](https://supabase.com/docs/reference/javascript/auth-admin-createuser) · [API 키](https://supabase.com/docs/guides/api/api-keys) · [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security)
