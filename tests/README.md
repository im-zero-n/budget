# 가계부 브라우저 테스트

Python 3.10 이상과 Playwright, Chromium을 사용합니다. 시스템에 Chromium이 없으면 `python -m playwright install chromium`으로 설치하세요.

저장소 루트에서 실행합니다. `TAILWIND_JS`에는 앱이 사용하는 Tailwind Play CDN 스크립트를 로컬에 내려받은 경로를 지정하세요. 브라우저 테스트가 실행되는 동안 외부 요청은 차단됩니다.

```sh
python -m pip install playwright
export TAILWIND_JS=/tmp/budget-tailwind.js
curl --fail --location https://cdn.tailwindcss.com --output "$TAILWIND_JS"
python tests/regression.py
python tests/connections.py
python tests/capacity.py
python tests/demo.py
python tests/phase3.py
python tests/start.py
python tests/ui6.py
```

- `regression.py`는 저장, 복원, 동기화, 파일, 로딩, 화면, 기존 기능을 검사합니다.
- `connections.py`는 PC와 모바일 크기의 독립 Chromium 프로필에서 같은 가상 시트를 사용합니다. 최초 연결, 재접속, 자동 저장 끄기, 연결 테스트, 북마크, 복원 후 일시 중지를 검사합니다.

- `capacity.py`는 시트 용량 경고 경계값과 초과 시 전송 차단, 파일 백업을 검사합니다.
- `demo.py`는 체험 모드에서 지출, 월, 예산, 카테고리를 편집하고 저장소와 시트 요청, 파일, 종료, 새로고침, 다른 탭 변경을 검사합니다.
- `phase3.py`는 카테고리 숨기기와 순서, 선택적 예산 반영, 백업 실패, 계산기, 저축 구분, CSV 중복, 날짜와 모바일 너비를 검사합니다.
- `start.py`는 첫 방문 안내, 연결 설정, 사용법 안내를 검사합니다.
- `ui6.py`는 320~1280px에서 표와 지출 목록의 너비, 세로 그래프 초과분, 모바일 입력 크기, 포인터와 키보드 조작, 수정창과 필터를 검사합니다. 저장소의 `fonts/`에서 두 글꼴을 읽어 실제 로드 여부도 확인합니다.

모든 테스트는 매번 새 프로필과 가상의 데이터로 실행합니다. 실제 Apps Script 배포나 휴대폰 기종별 동작, 두 기기의 동시 쓰기 안전성은 별도 검증이 필요합니다.
