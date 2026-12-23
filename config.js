/* ─────────────────────────────────────────────────────────────
   2026 BILLBOARD KOREA NIGHT : COUNTDOWN — 초대권 티켓 등록 페이지 설정
   이 파일만 고치면 됩니다. 빌드 과정은 없습니다.

   eventStart   : 행사 시작 시각 (2026-12-31 19:00 KST)
   deadline     : 초대권 티켓 등록 마감 시각 (2026-12-31 13:00 KST)
                  이 시각 이후에는 폼이 닫히고 "접수가 마감되었습니다" 안내만 보입니다.
   endpoint     : 초대권 티켓 등록을 POST할 주소.
                  "" (비어 있음) = 미리보기 모드: 손님에게 "접수 연결이 준비 중" 안내만 보이고
                                    어떤 내용도 전송·저장되지 않습니다.
                  Google Apps Script "https://script.google.com/macros/s/AKfy.../exec" (formMode: "no-cors")
   formMode     : "json"    JSON 본문, 응답 읽음 (기본)
                  "form"    x-www-form-urlencoded, 응답 읽음
                  "no-cors" x-www-form-urlencoded, fire-and-forget (Apps Script 웹 앱)
   ───────────────────────────────────────────────────────────── */
window.COUNTDOWN_GUEST_CONFIG = {
  eventStart: "2026-12-31T19:00:00+09:00",
  deadline: "2026-12-31T13:00:00+09:00",
  endpoint: "https://script.google.com/macros/s/AKfycbydtYcvLUORYEwPFE-SPWMiWC6xNLe9FNBz4hXBhxmdyDLqjMUc9VX46JIJK3djbuB-/exec",
  formMode: "no-cors"
};
