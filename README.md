# 2026 BILLBOARD KOREA NIGHT : COUNTDOWN — 초대권 티켓 등록

《2026 BILLBOARD KOREA NIGHT : COUNTDOWN》 **초대권 티켓 등록 페이지**입니다.
빌드 도구 없이 정적 파일만으로 동작하고, GitHub Pages에 그대로 올리면 됩니다.

- 행사: **2026 BILLBOARD KOREA NIGHT : COUNTDOWN**
- 일시: `2026. 12. 31 (THU) 19:00 — 2027. 01. 01 (FRI) 03:00`
- 장소: **DDP 아트홀 1관** (동대문디자인플라자), 서울특별시 중구 을지로 281
- 등록 필드: 이름 · 생년월일 · 휴대폰 번호 뒤 4자리 (+ 개인정보 수집·이용 동의)
- 등록 마감: **2026년 12월 31일(목) 오후 1시** (`2026-12-31T13:00:00+09:00`) — 마감 후 폼이 닫히고 `접수가 마감되었습니다` 안내만 보입니다.
- 입장: 만 19세 이상 입장 가능 (신분증 지참)

## 폴더

| 파일 | 설명 |
| --- | --- |
| `index.html` | 페이지 본문 (히어로·타임테이블·공연 안내·오시는 길·푸터·등록 시트) |
| `styles.css` | 다크 네온 테마, 모바일 우선(360~480px), 데스크톱은 480px 컬럼 중앙 정렬 |
| `app.js` | 마감 카운트다운, 마감 시 폼 닫힘, 스크롤 리빌, 등록 시트 열기/닫기, 3항목 검증, `submitRsvp()` 전송 |
| `config.js` | **설정 파일** — `eventStart`, `deadline`, `endpoint`, `formMode` |
| `assets/poster.jpg` | 공식 포스터 — 2026. 12. 31. THU 날짜 표기 포함 (1521×2048) |
| `assets/timetable.jpg` | 최종 타임테이블 (1080×1350) |
| `assets/og.jpg` | 카톡·문자 링크 미리보기 카드 1200×630 (새 공식 포스터 기준) |
| `assets/ddp_ticket_booth_map.png` | A2 게이트·티켓부스 찾아오는 길 사이트맵 1080×1350 — 두 동선을 한 장에: **지상 동선**(민트 실선 · 상시 이용: 동대문역사문화공원역 1번 출구 → 서쪽 보행로 → DDP 북단 우회 → 동쪽 보행로 → 한양도성 남단 U턴 → 디자인장터 옆 오르막길 슬로프 → A2 게이트, 약 640m · 도보 약 10~11분) + **지하 동선**(주황 점선: 어울림광장(B2) → A1 게이트 → 지하 내부 직진 → A2 게이트 · 서울라이트 행사로 오후 8시(20:00) 이후 봉쇄) |
| `assets/ddp_slope_guide.jpg` | 현장 참고 사진 — 디자인장터 옆 오르막길 슬로프(경사로) (594×225 와이드 배너, 2026-12-23 편집: 전경 포스터 거치대 제거·세로 크롭) |
| `assets/favicon.png` | 파비콘 64×64 |
| `robots.txt`, `.nojekyll` | 검색엔진 수집 차단 + GitHub Pages 정적 서빙 |
| `tools/build_assets.py` | 포스터·타임테이블·OG·파비콘 다시 만들기 (Pillow) |
| `tools/make_sitemap.py` | A2 게이트·티켓부스 사이트맵(`assets/ddp_ticket_booth_map.png`) 그리기 (Pillow, OSM 지오메트리) |
| `tools/verify.py` | 정적 검사: 경로·중복 id·JS 문법·필수 문구·금지 문구·폼 필드 |
| `tools/shoot.py` | 실제 브라우저로 390/360/1280px 렌더 + 등록 시트·마감 상태 스크린샷 (`tools/shots/`) |
| `tools/test_submit.py` | 로컬 스텁 서버로 등록 성공·미설정·마감·검증·중복·실패 경로 테스트 |
| `tools/deploy_pages.sh` | 새 저장소 생성부터 GitHub Pages까지 |
| `tools/deploy_pages_existing.sh` | 이미 만든 저장소에 push + Pages 켜기 |

## 로컬에서 보기

```bash
cd work/countdown_guest_invite/web
python3 -m http.server 8000      # → http://localhost:8000
```

`?rsvp=1`로 열면 등록 시트가 바로 뜹니다(카톡 안내용 딥링크). 이미 나간 링크 호환을 위해 주소 파라미터 이름 `rsvp`는 그대로 둡니다(화면에는 표시되지 않음).

## 설정 (`config.js`)

```js
window.COUNTDOWN_GUEST_CONFIG = {
  eventStart: "2026-12-31T19:00:00+09:00",
  deadline: "2026-12-31T13:00:00+09:00",
  endpoint: "https://script.google.com/macros/s/AKfy.../exec",   // Apps Script 웹 앱 /exec
  formMode: "no-cors"
};
```

- `endpoint`가 **비어 있으면 미리보기 모드**입니다. 손님이 등록 버튼을 누르면
  "지금은 접수 연결이 준비 중이어서 등록 정보를 보낼 수 없습니다"라는 안내만 보이고
  **어떤 내용도 전송·저장되지 않습니다** (성공한 척하지 않음).
- `formMode: "no-cors"`는 Google Apps Script 웹 앱(`/exec`)에 맞춘 전송 방식입니다.
  응답을 읽지 않으므로, 마감·중복 차단은 페이지(`deadline` 기준)와 Apps Script(`doPost`) 양쪽에서 처리합니다.
- `deadline`을 바꾸면 화면의 마감 시각 표시와 자동 닫힘이 함께 바뀝니다. 문구 자체는 `index.html`에서 관리합니다.

## 전송 데이터

```json
{ "name": "홍길동", "birth": "1995-05-04", "phone4": "0123", "consent": "true",
  "_event": "2026 BILLBOARD KOREA NIGHT : COUNTDOWN",
  "_submitted_at": "2026-12-31T03:00:00.000Z", "_page": "https://..." }
```

- 생년월일은 8자리(`19950504`) 또는 `YYYY-MM-DD`로 입력받아 항상 `YYYY-MM-DD`로 정규화합니다.
- 휴대폰 번호 뒤 4자리는 숫자 4자리만 받습니다 (`0000`–`9999`).
- 화면에 보이는 입력란은 이름·생년월일·휴대폰 번호 뒤 4자리·동의 체크박스 4개뿐입니다.
  (`company_url`은 사람에게는 보이지 않는 스팸 방지용 숨김 칸입니다.)

## GitHub Pages 배포

```bash
cd work/countdown_guest_invite/web
tools/deploy_pages_existing.sh bbk-events/bbk-2026countdown-guest
```

- 사이트 파일(`index.html`, `styles.css`, `app.js`, `config.js`, `assets/`, `robots.txt`, `.nojekyll`, `README.md`)만 저장소 루트로 올라갑니다. `tools/`는 올라가지 않습니다.
- 저장소 **Settings → Pages → Source: Deploy from a branch → `main` / `(root)` → Save** 로 Pages를 켭니다.
- 공개 주소: `https://bbk-events.github.io/bbk-2026countdown-guest/`
- `index.html`의 `og:image` / `twitter:image`는 위 주소 기준 **절대 URL**로 맞춰 두었습니다.
  저장소 이름이 달라지면 두 URL만 바꿔 주세요.
- `robots.txt` + `<meta name="robots" content="noindex, nofollow">`로 검색 노출을 막아 두었습니다.

## 문구·디자인 바꾸기

- 행사 정보, 타임테이블, 공연 안내, 오시는 길: `index.html`
- 색·간격·타이포: `styles.css` 상단 `:root` 변수 (`--mint`, `--bg`, `--shell` …)
- 포스터·타임테이블 교체: `../source/poster_full.jpg`, `../source/timetable.jpg`를 바꾼 뒤
  ```bash
  python3 tools/build_assets.py
  ```

## 검증

```bash
python3 tools/verify.py       # 정적 검사
python3 tools/test_submit.py  # 등록 전송 경로 기능 테스트 (playwright 필요)
python3 tools/shoot.py        # 스크린샷 → tools/shots/
```

- 브라우저 실행 팁(이 환경): `PLAYWRIGHT_BROWSERS_PATH=/workspace/.browsers LD_LIBRARY_PATH=/workspace/.libs/root/usr/lib/x86_64-linux-gnu python3 tools/shoot.py`
