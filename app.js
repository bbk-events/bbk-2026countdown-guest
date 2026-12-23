/* =============================================================
   2026 BILLBOARD KOREA NIGHT : COUNTDOWN — 초대권 티켓 등록
   Vanilla JS, no dependencies. All settings live in config.js.
   ============================================================= */
(function () {
  'use strict';

  var CFG = window.COUNTDOWN_GUEST_CONFIG || {};
  var FORM_ENDPOINT = String(CFG.endpoint || CFG.formEndpoint || '').trim();
  var FORM_MODE = String(CFG.formMode || 'no-cors').toLowerCase();
  var EVENT_START = new Date(CFG.eventStart || '2026-12-31T19:00:00+09:00');
  var DEADLINE = new Date(CFG.deadline || '2026-12-31T13:00:00+09:00');
  if (isNaN(DEADLINE.getTime())) DEADLINE = new Date('2026-12-31T13:00:00+09:00');

  var EVENT_NAME = '2026 BILLBOARD KOREA NIGHT : COUNTDOWN';

  var $ = function (id) { return document.getElementById(id); };

  /* ── 0. state ─────────────────────────────────────────────── */
  var STATE = { closed: false };

  function isClosedNow() {
    return STATE.closed || Date.now() >= DEADLINE.getTime();
  }

  var deadlineBox = $('deadlineBox');
  var countdownGrid = $('countdownGrid');
  var closedNotice = $('closedNotice');
  var rsvpOpenBtn = $('rsvpOpen');
  var rsvpOpenLabel = $('rsvpOpenLabel');
  var rsvpBarNote = $('rsvpBarNote');

  /* ── 1. deadline countdown + closed state ─────────────────── */
  var cdDays = $('cdDays'), cdHours = $('cdHours'), cdMins = $('cdMins'), cdSecs = $('cdSecs');
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };

  function applyClosedUI() {
    if (STATE.closed) return;
    STATE.closed = true;
    document.body.classList.add('is-closed');
    if (deadlineBox) deadlineBox.hidden = true;
    if (closedNotice) closedNotice.hidden = false;
    if (rsvpOpenLabel) rsvpOpenLabel.textContent = '접수 마감';
    if (rsvpOpenBtn) rsvpOpenBtn.setAttribute('data-closed', 'true');
    if (rsvpBarNote) rsvpBarNote.textContent = '접수가 마감되었습니다';

    if (modal && modal.getAttribute('data-open') === 'true' && viewForm && !viewForm.hidden) {
      showClosed();
    }
  }

  function startCountdown() {
    if (!countdownGrid) return;
    function render() {
      if (STATE.closed) return;
      var diff = DEADLINE.getTime() - Date.now();
      if (diff <= 0) {
        applyClosedUI();
        return;
      }
      var s = Math.floor(diff / 1000);
      cdDays.textContent = pad(Math.floor(s / 86400));
      cdHours.textContent = pad(Math.floor((s % 86400) / 3600));
      cdMins.textContent = pad(Math.floor((s % 3600) / 60));
      cdSecs.textContent = pad(s % 60);
    }
    render();
    window.setInterval(render, 1000);
  }

  /* ── 2. scroll reveal ─────────────────────────────────────── */
  (function reveal() {
    var items = document.querySelectorAll('.reveal');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(items, function (el) { el.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    Array.prototype.forEach.call(items, function (el) { io.observe(el); });

    /* safety net: never leave a section invisible if the observer misfires */
    window.setTimeout(function () {
      Array.prototype.forEach.call(items, function (el) { el.classList.add('is-visible'); });
    }, 2600);
  })();

  /* ── 3. Registration sheet ────────────────────────────────────────── */
  var modal = $('rsvpModal');
  if (!modal) {
    if (isClosedNow()) applyClosedUI(); else startCountdown();
    return;
  }

  var sheet = modal.querySelector('.rsvp__sheet');
  var openBtn = rsvpOpenBtn;
  var form = $('rsvpForm');
  var viewForm = $('rsvpViewForm');
  var viewDone = $('rsvpViewDone');
  var viewClosed = $('rsvpViewClosed');
  var submitBtn = $('rsvpSubmit');
  var notice = $('rsvpNotice');
  var summary = $('rsvpSummary');
  var doneTitle = $('rsvpDoneTitle');
  var doneDesc = $('rsvpDoneDesc');
  var lastFocus = null;

  var FIELDS = ['name', 'birth', 'phone4', 'consent'];
  var INPUTS = {
    name: $('guestName'),
    birth: $('birth'),
    phone4: $('phone4'),
    consent: $('consent')
  };

  function fieldWrap(key) {
    return modal.querySelector('[data-field="' + key + '"]');
  }

  function setInvalid(key, bad, message) {
    var wrap = fieldWrap(key);
    if (!wrap) return;
    wrap.setAttribute('data-invalid', bad ? 'true' : 'false');
    if (bad && message) {
      var p = wrap.querySelector('.field__err');
      if (p) p.textContent = message;
    }
  }

  function clearErrors() {
    FIELDS.forEach(function (k) { setInvalid(k, false); });
  }

  function openSheet() {
    lastFocus = document.activeElement;
    if (isClosedNow()) applyClosedUI();
    hideNotice();

    viewDone.hidden = true;
    viewClosed.hidden = !STATE.closed;
    viewForm.hidden = !!STATE.closed;

    modal.setAttribute('data-open', 'true');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    window.setTimeout(function () {
      var first = STATE.closed ? viewClosed.querySelector('button') : INPUTS.name;
      if (first && first.focus) first.focus();
    }, 260);
  }

  function closeSheet() {
    modal.setAttribute('data-open', 'false');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  if (openBtn) openBtn.addEventListener('click', function () { openSheet(); });

  modal.addEventListener('click', function (e) {
    if (e.target.closest('[data-close]')) closeSheet();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal.getAttribute('data-open') === 'true') closeSheet();

    /* keep keyboard focus inside the sheet while it is open */
    if (e.key === 'Tab' && modal.getAttribute('data-open') === 'true') {
      var focusables = sheet.querySelectorAll('button, input, [href], summary');
      var list = Array.prototype.filter.call(focusables, function (el) {
        return !el.disabled && el.offsetParent !== null && el.tabIndex !== -1;
      });
      if (!list.length) return;
      var first = list[0], last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ── 4. input behaviour ───────────────────────────────────── */
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function isRealDate(y, m, d) {
    if (!y || !m || !d) return false;
    if (y < 1900 || y > new Date().getFullYear()) return false;
    if (m < 1 || m > 12 || d < 1 || d > 31) return false;
    var probe = new Date(y, m - 1, d);
    return probe.getFullYear() === y && probe.getMonth() === m - 1 && probe.getDate() === d;
  }

  /* "19950504" / "1995-05-04" -> "1995-05-04" (or "" when invalid) */
  function parseBirth(raw) {
    var digits = String(raw || '').replace(/\D/g, '');
    if (digits.length !== 8) return '';
    var y = Number(digits.slice(0, 4));
    var m = Number(digits.slice(4, 6));
    var d = Number(digits.slice(6, 8));
    if (!isRealDate(y, m, d)) return '';
    return y + '-' + pad2(m) + '-' + pad2(d);
  }

  if (INPUTS.phone4) {
    INPUTS.phone4.addEventListener('input', function () {
      this.value = this.value.replace(/\D/g, '').slice(0, 4);
      setInvalid('phone4', false);
    });
  }

  if (INPUTS.birth) {
    INPUTS.birth.addEventListener('input', function () {
      this.value = this.value.replace(/[^\d-]/g, '').slice(0, 10);
      setInvalid('birth', false);
    });
    INPUTS.birth.addEventListener('blur', function () {
      var iso = parseBirth(this.value);
      if (iso) this.value = iso;
    });
  }

  if (INPUTS.name) {
    INPUTS.name.addEventListener('input', function () { setInvalid('name', false); });
  }
  if (INPUTS.consent) {
    INPUTS.consent.addEventListener('change', function () { setInvalid('consent', false); });
  }

  /* ── 5. validation + submit ───────────────────────────────── */
  function collect() {
    return {
      name: (INPUTS.name.value || '').trim().replace(/\s+/g, ' '),
      birth: parseBirth(INPUTS.birth.value),
      phone4: (INPUTS.phone4.value || '').replace(/\D/g, ''),
      consent: !!INPUTS.consent.checked
    };
  }

  function validate(payload) {
    clearErrors();
    var firstBad = null;
    function fail(key, message) {
      setInvalid(key, true, message);
      if (!firstBad) firstBad = key;
    }
    if (!payload.name) fail('name', '이름을 입력해 주세요.');
    else if (payload.name.length > 30) fail('name', '이름은 30자 이내로 입력해 주세요.');

    if (!payload.birth) fail('birth', '생년월일 8자리(YYYYMMDD)를 정확히 입력해 주세요.');

    if (!/^\d{4}$/.test(payload.phone4)) fail('phone4', '숫자 4자리를 입력해 주세요.');

    if (!payload.consent) fail('consent', '개인정보 수집·이용에 동의해 주세요.');

    return firstBad;
  }

  function showNotice(message, kind) {
    notice.textContent = message;
    notice.setAttribute('data-kind', kind || 'error');
    notice.hidden = false;
  }
  function hideNotice() {
    notice.hidden = true;
    notice.textContent = '';
  }

  function setLoading(on) {
    submitBtn.disabled = on;
    submitBtn.classList.toggle('is-loading', on);
    submitBtn.querySelector('.btn-submit__label').textContent = on ? '보내는 중…' : '초대권 티켓 등록하기';
  }

  /**
   * Send one registration to the configured endpoint.
   * Resolves with the endpoint's response (or {} for no-cors), rejects with an Error
   * carrying .code ("ENDPOINT_NOT_CONFIGURED" | "TIMEOUT" | "HTTP_4xx" | "NETWORK").
   */
  function submitRsvp(payload) {
    if (!FORM_ENDPOINT) {
      var cfgErr = new Error('registration endpoint is not configured');
      cfgErr.code = 'ENDPOINT_NOT_CONFIGURED';
      return Promise.reject(cfgErr);
    }

    var headers = { Accept: 'application/json' };
    var opts = { method: 'POST', headers: headers };

    if (FORM_MODE === 'form' || FORM_MODE === 'no-cors') {
      headers['Content-Type'] = 'application/x-www-form-urlencoded;charset=UTF-8';
      opts.body = new URLSearchParams(payload).toString();
    } else {
      headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(payload);
    }
    if (FORM_MODE === 'no-cors') opts.mode = 'no-cors';

    var timer = null;
    if (typeof AbortController !== 'undefined') {
      var controller = new AbortController();
      opts.signal = controller.signal;
      timer = window.setTimeout(function () { controller.abort(); }, 15000);
    }

    return fetch(FORM_ENDPOINT, opts).then(function (res) {
      if (timer) window.clearTimeout(timer);
      if (FORM_MODE === 'no-cors') return { opaque: true };
      if (!res.ok) {
        var httpErr = new Error('Request failed with HTTP ' + res.status);
        httpErr.code = 'HTTP_' + res.status;
        throw httpErr;
      }
      return res.json().catch(function () { return {}; });
    }).catch(function (err) {
      if (timer) window.clearTimeout(timer);
      if (err && err.name === 'AbortError') {
        var timeoutErr = new Error('Request timed out');
        timeoutErr.code = 'TIMEOUT';
        throw timeoutErr;
      }
      if (!err.code) err.code = 'NETWORK';
      throw err;
    });
  }

  var MARK_CHECK = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5 9.5 18 20 6.5"/></svg>';

  function showDone(payload, note) {
    summary.innerHTML = '';
    var rows = [
      ['이름', payload.name],
      ['생년월일', payload.birth],
      ['휴대폰 번호 뒤 4자리', '****-' + payload.phone4]
    ];
    rows.forEach(function (row) {
      var wrap = document.createElement('div');
      var dt = document.createElement('dt');
      var dd = document.createElement('dd');
      dt.textContent = row[0];
      dd.textContent = row[1];
      wrap.appendChild(dt);
      wrap.appendChild(dd);
      summary.appendChild(wrap);
    });

    var mark = modal.querySelector('#rsvpViewDone .done__mark');
    if (mark) mark.innerHTML = MARK_CHECK;

    doneTitle.textContent = '초대권 티켓 등록이 완료되었습니다';
    doneDesc.textContent = note || '2026년의 마지막 밤, DDP에서 뵙겠습니다.';

    viewForm.hidden = true;
    viewClosed.hidden = true;
    viewDone.hidden = false;
    sheet.scrollTop = 0;
    modal.setAttribute('data-open', 'true');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    form.reset();
    clearErrors();
  }

  function showClosed() {
    viewForm.hidden = true;
    viewDone.hidden = true;
    viewClosed.hidden = false;
    sheet.scrollTop = 0;
    modal.setAttribute('data-open', 'true');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    hideNotice();

    if (isClosedNow()) {
      applyClosedUI();
      showClosed();
      return;
    }

    var payload = collect();

    /* honeypot: a filled trap field means a bot — show the normal result, send nothing */
    if (($('companyUrl') || {}).value) {
      showDone(payload);
      return;
    }

    var firstBad = validate(payload);
    if (firstBad) {
      var input = INPUTS[firstBad];
      if (input && input.focus) input.focus();
      return;
    }

    var body = {
      name: payload.name,
      birth: payload.birth,
      phone4: payload.phone4,
      consent: payload.consent ? 'true' : 'false',
      _event: EVENT_NAME,
      _submitted_at: new Date().toISOString(),
      _page: window.location.href
    };

    setLoading(true);
    submitRsvp(body).then(function (resp) {
      setLoading(false);
      if (resp && resp.ok === false) {
        if (resp.error === 'closed') {
          applyClosedUI();
          showClosed();
          return;
        }
        showNotice(resp.message || '등록 정보를 보내지 못했습니다. 잠시 후 다시 시도해 주세요.');
        return;
      }
      if (resp && resp.duplicate) {
        showDone(payload, '이미 등록된 정보로 접수가 확인되었습니다.');
        return;
      }
      showDone(payload);
    }).catch(function (err) {
      setLoading(false);
      if (err.code === 'ENDPOINT_NOT_CONFIGURED') {
        showNotice('지금은 접수 연결이 준비 중이어서 등록 정보를 보낼 수 없습니다. 잠시 후 다시 시도해 주세요.', 'info');
        return;
      }
      if (err.code === 'TIMEOUT') {
        showNotice('응답이 지연되어 등록 정보를 보내지 못했습니다. 잠시 후 다시 시도해 주세요.');
      } else if (err.code === 'NETWORK') {
        showNotice('네트워크 연결을 확인한 뒤 다시 시도해 주세요.');
      } else {
        showNotice('등록 정보를 보내지 못했습니다 (' + err.code + '). 잠시 후 다시 시도해 주세요.');
      }
    });
  });

  /* ── 6. optional server-side closed state check ───────────── */
  function refreshStatus() {
    if (!FORM_ENDPOINT) return;
    var url = FORM_ENDPOINT + (FORM_ENDPOINT.indexOf('?') === -1 ? '?action=status' : '&action=status');
    var controller = null;
    var timer = null;
    try { controller = new AbortController(); } catch (e) { /* old browser */ }
    if (controller) timer = window.setTimeout(function () { controller.abort(); }, 6000);

    fetch(url, { method: 'GET', headers: { Accept: 'application/json' }, signal: controller ? controller.signal : undefined })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        if (timer) window.clearTimeout(timer);
        if (!data || data.ok === false) return;
        if (data.closed === true) applyClosedUI();
      })
      .catch(function () {
        if (timer) window.clearTimeout(timer);
        /* status is optional: keep the normal form if the state cannot be read */
      });
  }

  /* ── 7. boot ──────────────────────────────────────────────── */
  if (isClosedNow()) applyClosedUI(); else startCountdown();
  refreshStatus();

  /* open the sheet straight away for kakao/sms deep links: ?rsvp=1 */
  if (/[?&]rsvp=1/.test(window.location.search)) openSheet();

  /* expose for debugging in the console */
  window.COUNTDOWN_GUEST = {
    config: {
      endpoint: FORM_ENDPOINT,
      formMode: FORM_MODE,
      eventStart: EVENT_START.toISOString(),
      deadline: DEADLINE.toISOString()
    },
    state: STATE,
    submitRsvp: submitRsvp,
    openRsvp: openSheet,
    refreshStatus: refreshStatus,
    isClosedNow: isClosedNow
  };
})();
