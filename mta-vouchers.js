/*
  MEMBERS Tour / MAN TO MAN Korea — proprietary file: mta-vouchers.js
  © 2026 MAN TO MAN Korea · MEMBERS Tour. All rights reserved.
  https://memberstourkorea.com/rights.html

  📄 확정서 · 호텔 바우처 센터 (Phase ③ · 2026-12-25)
  · 예약(5메뉴 유지) › 📄 확정서·바우처 (#vouchers) 하위 화면
  · 작성 폼(파트너·관리자 공용) + 실시간 A4 미리보기 + 원클릭 5대 전달 도구
    ① 🖨️ 인쇄 / PDF 저장   ② 🔗 웹 링크 복사   ③ ✉️ 이메일 발송   ④ 💬 엠톡 전달   ⑤ 👁️ 고객 확인 현황
  · 시니어·단체 모드(A4 큰 글씨) 토글
  · DB(Supabase travel_confirmations) 미연결 시 localStorage 임시 저장 — SQL 실행 후 자동 저장
  · 개인정보 최소화: 여권번호·여권 사진·개인 QR·전체 연락처는 저장하지 않음 (조회용 뒷 4자리만)
*/
(function () {
  'use strict';
  var root = document.getElementById('voucherRoot');
  if (!root) return;

  var DB = { url: 'https://bbrdnbmhdpkxvzoqtbjs.supabase.co', key: 'sb_publishable_KRQt77DpmURpjOVdbA8Qpg_plVaDsHT' };
  var LS_KEY = 'mta_vouchers_v1';
  var SS_GATE_CODE = 'mta_site_code_v1';
  var SS_ADMIN = 'mta_erp_admin_ok_v1';
  var ENTRY_KEY = 'mta_entry_v1';
  var CONFIRM_URL = 'https://mantomankorea.com/confirm.html';
  var TALK_URL = 'https://memberstourkorea.com/talk.html';
  var HQ_TEL = '070-7547-5947';
  var KIND_LABEL = { confirmation: '최종 확정서', hotel_voucher: '호텔 바우처' };
  var KIND_EN = { confirmation: 'FINAL CONFIRMATION', hotel_voucher: 'HOTEL VOUCHER' };
  var LS_MAX = 40;
  var built = false;

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function gv(id) { var el = $(id); return el ? String(el.value == null ? '' : el.value).trim() : ''; }
  function setv(id, v) { var el = $(id); if (el) el.value = (v == null ? '' : String(v)); }
  function pad2(n) { return ('0' + n).slice(-2); }
  function safeUrl(u) {
    u = String(u || '').trim();
    if (!u) return '';
    if (/^https?:\/\//i.test(u)) return u;
    if (/^www\./i.test(u)) return 'https://' + u;
    return '';
  }
  function fmtD(v) {
    if (!v) return '';
    var m = String(v).match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? (m[1] + '.' + m[2] + '.' + m[3]) : String(v);
  }
  function fmtShortD(v) {
    if (!v) return '';
    var m = String(v).match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? (m[2] + '.' + m[3]) : String(v);
  }
  function fmtDT(v) {
    if (!v) return '';
    var s = String(v).replace('T', ' ');
    var m = s.match(/^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}:\d{2})/);
    if (m) return m[2] + '.' + m[3] + ' ' + m[4];
    return fmtShortD(s);
  }
  function fmtAck(iso) {
    if (!iso) return '';
    try {
      var d = new Date(iso);
      if (isNaN(d.getTime())) return String(iso).slice(0, 16).replace('T', ' ');
      return pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    } catch (e) { return ''; }
  }
  function dday(dep) {
    if (!dep) return '';
    var m = String(dep).match(/^(\d{4})-(\d{2})-(\d{2})/); if (!m) return '';
    var d0 = Date.UTC(+m[1], +m[2] - 1, +m[3]);
    var now = new Date(); var n0 = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    var diff = Math.round((d0 - n0) / 86400000);
    return diff === 0 ? 'D-DAY' : (diff > 0 ? 'D-' + diff : 'D+' + (-diff));
  }

  /* ---------- 토스트 ---------- */
  var toastTimer = null;
  function toast(msg) {
    var t = $('vcToast');
    if (!t) { t = document.createElement('div'); t.id = 'vcToast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('on'); }, 2600);
  }

  /* ---------- Supabase ---------- */
  function pin() { try { return sessionStorage.getItem(SS_GATE_CODE) || ''; } catch (e) { return ''; } }
  function sb(method, path, body, opt) {
    opt = opt || {};
    var h = { 'apikey': DB.key, 'Authorization': 'Bearer ' + DB.key, 'Content-Type': 'application/json' };
    var p = pin(); if (p) h['x-partner-pin'] = p;
    if (opt.prefer) h['Prefer'] = opt.prefer;
    return fetch(DB.url + '/rest/v1/' + path, {
      method: method, headers: h,
      body: body != null ? JSON.stringify(body) : undefined, cache: 'no-store'
    }).then(function (r) {
      if (!r.ok) return r.text().then(function (t) {
        var e = new Error('supabase ' + r.status + ' ' + String(t || '').slice(0, 140)); e.status = r.status; throw e;
      });
      if (r.status === 204) return null;
      return r.text().then(function (t) { try { return t ? JSON.parse(t) : null; } catch (e) { return null; } });
    });
  }

  /* ---------- localStorage 목록 ---------- */
  function loadLocal() {
    try { var v = JSON.parse(localStorage.getItem(LS_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }
  function saveLocal(list) {
    try { if (list.length > LS_MAX) list = list.slice(0, LS_MAX); localStorage.setItem(LS_KEY, JSON.stringify(list)); } catch (e) { }
  }
  function keyOf(o) { return String(o.kind || 'confirmation') + '|' + String(o.code || '').toUpperCase(); }
  function findRec(o) {
    var list = loadLocal(), k = keyOf(o);
    for (var i = 0; i < list.length; i++) if (list[i].key === k) return list[i];
    return null;
  }
  function upsertLocal(o, db, row) {
    var list = loadLocal(), k = keyOf(o), prev = null, idx = -1;
    for (var i = 0; i < list.length; i++) if (list[i].key === k) { prev = list[i]; idx = i; break; }
    var rec = {
      key: k, code: o.code, kind: o.kind, lead: o.lead || '', product: o.product || '',
      dep: o.dep || '', ret: o.ret || '', pax: o.pax || '', senior: !!o.senior, last4: o.last4 || '',
      updated_at: new Date().toISOString(), db: !!db,
      ack_at: prev ? (prev.ack_at || null) : null, ack_method: prev ? (prev.ack_method || null) : null,
      re_notice: prev ? !!prev.re_notice : false,
      doc: row || (prev ? prev.doc : null)
    };
    if (idx >= 0) list[idx] = rec; else list.unshift(rec);
    saveLocal(list);
    return rec;
  }
  function updateRec(o, patch) {
    var list = loadLocal(), k = keyOf(o);
    for (var i = 0; i < list.length; i++) if (list[i].key === k) {
      Object.keys(patch).forEach(function (x) { list[i][x] = patch[x]; });
      saveLocal(list); return list[i];
    }
    return null;
  }

  /* ---------- 만료: 귀국 후 D+3 ---------- */
  function expiresAt(ret) {
    if (ret) {
      var m = String(ret).match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (m) {
        var t = new Date(m[1] + '-' + m[2] + '-' + m[3] + 'T23:59:59+09:00').getTime() + 3 * 86400000;
        return new Date(t).toISOString();
      }
    }
    return new Date(Date.now() + 14 * 86400000).toISOString();
  }
  function expiresText(ret) {
    var iso = expiresAt(ret);
    var d = new Date(iso);
    return d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate());
  }

  /* ---------- 폼 읽기 ---------- */
  function collect() {
    var o = {};
    o.kind = gv('vcKind') || 'confirmation';
    o.code = gv('vcCode').toUpperCase().replace(/\s+/g, '');
    o.last4 = gv('vcLast4').toUpperCase().replace(/\s+/g, '');
    o.lead = gv('vcLead');
    o.dep = gv('vcDep'); o.ret = gv('vcRet'); o.pax = gv('vcPax'); o.product = gv('vcProduct');
    o.flight = {
      no: gv('vcFlightNo'), dep_at: gv('vcFlightDep'), arr_at: gv('vcFlightArr'),
      pnr: gv('vcPnr').toUpperCase(), eticket: gv('vcEticket'),
      ret_no: gv('vcRetNo'), ret_dep_at: gv('vcRetDep'), ret_arr_at: gv('vcRetArr')
    };
    o.hotel = {
      name: gv('vcHotelName'), address: gv('vcHotelAddr'), checkin: gv('vcCheckin'), checkout: gv('vcCheckout'),
      room: gv('vcRoom'), voucher_no: gv('vcHotelVno')
    };
    o.meeting = {
      dep_airport: gv('vcDepAirport'), arr_airport: gv('vcArrAirport'), terminal: gv('vcTerminal'),
      vendor: gv('vcVendor'), staff_name: gv('vcStaffName'), staff_contact: gv('vcStaffTel'),
      map_url: safeUrl(gv('vcMapUrl')), photo_url: safeUrl(gv('vcPhotoUrl')), inbound: gv('vcInbound')
    };
    o.cautions = gv('vcCautions');
    var qr = [];
    [[gv('vcQr1Lab'), gv('vcQr1Url')], [gv('vcQr2Lab'), gv('vcQr2Url')], [gv('vcQr3Lab'), gv('vcQr3Url')]].forEach(function (x) {
      var u = safeUrl(x[1]);
      if (u) qr.push({ label: x[0] || u, url: u });
    });
    o.qrs = qr;
    o.localName = gv('vcLocalName'); o.localTel = gv('vcLocalTel');
    o.senior = !!($('vcSenior') && $('vcSenior').checked);
    return o;
  }
  function anyOf(obj) {
    if (!obj) return false;
    for (var k in obj) if (Object.prototype.hasOwnProperty.call(obj, k) && obj[k]) return true;
    return false;
  }
  function validate(o) {
    if (!o.code) return '예약번호를 입력해 주세요.';
    if (!/^[0-9A-Za-z]{4}$/.test(o.last4)) return '조회용 뒷 4자리(영문·숫자 4자리)를 입력해 주세요.';
    if (!o.lead) return '대표 여행자명을 입력해 주세요.';
    return '';
  }
  function toRow(o) {
    var by = 'partner';
    try {
      if (sessionStorage.getItem(SS_ADMIN) === '1') by = 'admin';
      else { var e = JSON.parse(sessionStorage.getItem(ENTRY_KEY) || 'null'); if (e && e.partnerName) by = e.partnerName; }
    } catch (e2) { }
    return {
      code: o.code, kind: o.kind, last4: o.last4, booking_no: o.code,
      lead_name: o.lead || null, departure_date: o.dep || null, return_date: o.ret || null,
      pax: o.pax ? Number(o.pax) : null, product_title: o.product || null,
      flight: o.flight, hotel: o.hotel, meeting: o.meeting, cautions: o.cautions || null,
      safety_qr: o.qrs, emergency: { hq: HQ_TEL, local_name: o.localName || null, local: o.localTel || null },
      senior_large_print: !!o.senior, expires_at: expiresAt(o.ret), created_by: by
    };
  }
  function fillFormFromDoc(row) {
    if (!row) return;
    setv('vcKind', row.kind === 'hotel_voucher' ? 'hotel_voucher' : 'confirmation');
    setv('vcCode', row.code || row.booking_no || '');
    setv('vcLast4', row.last4 || '');
    setv('vcLead', row.lead_name || '');
    setv('vcDep', row.departure_date || ''); setv('vcRet', row.return_date || '');
    setv('vcPax', row.pax == null ? '' : row.pax); setv('vcProduct', row.product_title || '');
    var f = row.flight || {}, h = row.hotel || {}, m = row.meeting || {}, em = row.emergency || {};
    setv('vcFlightNo', f.no || ''); setv('vcFlightDep', f.dep_at || ''); setv('vcFlightArr', f.arr_at || '');
    setv('vcPnr', f.pnr || ''); setv('vcEticket', f.eticket || '');
    setv('vcRetNo', f.ret_no || ''); setv('vcRetDep', f.ret_dep_at || ''); setv('vcRetArr', f.ret_arr_at || '');
    setv('vcHotelName', h.name || ''); setv('vcHotelAddr', h.address || '');
    setv('vcCheckin', h.checkin || ''); setv('vcCheckout', h.checkout || '');
    setv('vcRoom', h.room || ''); setv('vcHotelVno', h.voucher_no || '');
    setv('vcDepAirport', m.dep_airport || ''); setv('vcArrAirport', m.arr_airport || '');
    setv('vcTerminal', m.terminal || ''); setv('vcVendor', m.vendor || '');
    setv('vcStaffName', m.staff_name || ''); setv('vcStaffTel', m.staff_contact || '');
    setv('vcMapUrl', m.map_url || ''); setv('vcPhotoUrl', m.photo_url || ''); setv('vcInbound', m.inbound || '');
    setv('vcCautions', row.cautions || '');
    var qr = row.safety_qr || [];
    for (var i = 0; i < 3; i++) {
      var q = qr[i] || {};
      setv('vcQr' + (i + 1) + 'Lab', q.label || ''); setv('vcQr' + (i + 1) + 'Url', q.url || '');
    }
    setv('vcLocalName', em.local_name || ''); setv('vcLocalTel', em.local || '');
    var cb = $('vcSenior'); if (cb) cb.checked = !!row.senior_large_print;
  }
  function clearForm() {
    ['vcCode', 'vcLast4', 'vcLead', 'vcDep', 'vcRet', 'vcPax', 'vcProduct',
      'vcFlightNo', 'vcFlightDep', 'vcFlightArr', 'vcPnr', 'vcEticket', 'vcRetNo', 'vcRetDep', 'vcRetArr',
      'vcHotelName', 'vcHotelAddr', 'vcCheckin', 'vcCheckout', 'vcRoom', 'vcHotelVno',
      'vcDepAirport', 'vcArrAirport', 'vcTerminal', 'vcVendor', 'vcStaffName', 'vcStaffTel', 'vcMapUrl', 'vcPhotoUrl', 'vcInbound',
      'vcCautions', 'vcLocalName', 'vcLocalTel', 'vcToEmail', 'vcTalkRoom', 'vcQr1Lab', 'vcQr1Url', 'vcQr2Lab', 'vcQr2Url', 'vcQr3Lab', 'vcQr3Url'
    ].forEach(function (id) { setv(id, ''); });
    setv('vcKind', 'confirmation');
    var cb = $('vcSenior'); if (cb) cb.checked = false;
    var st = $('vcSaveState'); if (st) st.textContent = '';
    syncAll();
  }
  function fillSample() {
    setv('vcKind', 'confirmation');
    setv('vcCode', 'MM-270115-AB12'); setv('vcLast4', '4821'); setv('vcLead', '김*수');
    setv('vcDep', '2027-01-15'); setv('vcRet', '2027-01-18'); setv('vcPax', '2');
    setv('vcProduct', '오사카·교토 3박4일 골든루트');
    setv('vcFlightNo', 'KE721'); setv('vcFlightDep', '2027-01-15T08:40'); setv('vcFlightArr', '2027-01-15T10:25');
    setv('vcPnr', 'KE7Q2M'); setv('vcEticket', '123-4567890123');
    setv('vcRetNo', 'OZ113'); setv('vcRetDep', '2027-01-18T13:10'); setv('vcRetArr', '2027-01-18T15:05');
    setv('vcHotelName', '오사카 난바 그랜드 호텔');
    setv('vcHotelAddr', '〒556-0011 大阪府大阪市浪速区難波中2-11-1');
    setv('vcCheckin', '2027-01-15'); setv('vcCheckout', '2027-01-18');
    setv('vcRoom', '트윈 2실 · 조식 포함 (07:00~09:30)'); setv('vcHotelVno', 'HTL-OSA-270115-001');
    setv('vcDepAirport', '인천국제공항 T1'); setv('vcArrAirport', '간사이국제공항 KIX');
    setv('vcTerminal', 'T1 3층 F 카운터 (KE 721)');
    setv('vcVendor', '오사카 익스프레스 샌딩');
    setv('vcStaffName', '다나카 하루 (일본어·영어)'); setv('vcStaffTel', '+81-6-5555-0101');
    setv('vcMapUrl', 'https://maps.google.com/?q=Kansai+International+Airport');
    setv('vcPhotoUrl', 'https://mantomankorea.com/map.html');
    setv('vcInbound', 'KIX 도착 후 1층 북쪽 2번 출구 — 「MEMBERS TOUR」 명패');
    setv('vcCautions', '1. 여권은 항상 소지하세요.\n2. 사진 촬영 금지 구역을 확인하세요.\n3. 귀중품은 호텔 세이프티박스에 보관하세요.\n4. 조식은 07:00~09:30, 1층 뷔페입니다.');
    setv('vcQr1Lab', 'Visit Japan Web'); setv('vcQr1Url', 'https://vjw-lp.digital.go.jp/');
    setv('vcQr2Lab', 'K-ETA'); setv('vcQr2Url', 'https://www.k-eta.go.kr/');
    setv('vcQr3Lab', 'ESTA'); setv('vcQr3Url', 'https://esta.cbp.dhs.gov/');
    setv('vcLocalName', '오사카 현지 랜드사 24시간'); setv('vcLocalTel', '+81-80-5555-0199');
    var cb = $('vcSenior'); if (cb) cb.checked = false;
    syncAll();
  }

  /* ---------- 미리보기 시트 (A4) ---------- */
  function dash(v) { return v ? esc(v) : '<span class="vc-sh-empty">—</span>'; }
  function sheetHTML(o) {
    var isHV = o.kind === 'hotel_voucher';
    var f = o.flight || {}, h = o.hotel || {}, m = o.meeting || {};
    var title = KIND_LABEL[o.kind] || '최종 확정서';
    var en = KIND_EN[o.kind] || 'FINAL CONFIRMATION';
    var hasFlight = anyOf(f), hasHotel = anyOf(h), hasMeeting = anyOf(m);
    var hd = '';

    hd += '<div class="vc-sh-top"><div class="vc-sh-brand"><b>MEMBERS TOUR</b><small>멤버스투어 · memberstourkorea.com</small></div>' +
      '<div class="vc-sh-doc"><b>' + esc(title) + '</b><small>' + esc(en) + '</small></div></div>';

    hd += '<div class="vc-sh-meta">' +
      '<div><span>예약번호</span><b>' + dash(o.code) + '</b></div>' +
      '<div><span>대표 여행자</span><b>' + dash(o.lead) + '</b></div>' +
      '<div><span>일정</span><b>' + (o.dep || o.ret ? esc(fmtD(o.dep) || '—') + ' ~ ' + esc(fmtD(o.ret) || '—') : '—') + (o.pax ? ' · ' + esc(o.pax) + '명' : '') + '</b></div>' +
      '<div><span>상품명</span><b>' + dash(o.product) + '</b></div>' +
      '</div>';

    function secFlight() {
      var s = '<div class="vc-sh-sec"><div class="vc-sh-hotel"><i>✈️</i> 항공 · E-ticket</div>';
      s += '<table class="vc-sh-table">';
      s += '<tr><th>가는편</th><td>' + dash(f.no) + (f.dep_at || f.arr_at ? ' · ' + esc(fmtDT(f.dep_at) || '—') + ' → ' + esc(fmtDT(f.arr_at) || '—') : '') + '</td></tr>';
      if (f.ret_no || f.ret_dep_at || f.ret_arr_at) {
        s += '<tr><th>오는편</th><td>' + dash(f.ret_no) + ' · ' + esc(fmtDT(f.ret_dep_at) || '—') + ' → ' + esc(fmtDT(f.ret_arr_at) || '—') + '</td></tr>';
      }
      s += '<tr><th>PNR</th><td>' + dash(f.pnr) + '</td></tr>';
      s += '<tr><th>E-ticket</th><td>' + dash(f.eticket) + '</td></tr>';
      s += '</table></div>';
      return s;
    }
    function secHotel() {
      var s = '<div class="vc-sh-sec"><div class="vc-sh-hotel"><i>🏨</i> 호텔 바우처</div>';
      s += '<div style="font-size:1.08em;font-weight:900;color:#14202B">' + dash(h.name) + '</div>';
      s += '<p class="vc-sh-sub">' + dash(h.address) + '</p>';
      s += '<table class="vc-sh-table">';
      s += '<tr><th>체크인 / 아웃</th><td>' + esc(fmtD(h.checkin) || '—') + ' ~ ' + esc(fmtD(h.checkout) || '—') + '</td></tr>';
      s += '<tr><th>객실 · 조식</th><td>' + dash(h.room) + '</td></tr>';
      s += '<tr><th>바우처 번호</th><td>' + dash(h.voucher_no) + '</td></tr>';
      s += '</table></div>';
      return s;
    }
    function secMeeting() {
      var s = '<div class="vc-sh-sec"><div class="vc-sh-hotel"><i>🛬</i> 공항 미팅 · 샌딩 &amp; 국내 인바운드 미팅</div>';
      s += '<table class="vc-sh-table">';
      s += '<tr><th>공항</th><td>' + dash(m.dep_airport) + ' → ' + dash(m.arr_airport) + '</td></tr>';
      s += '<tr><th>터미널 · 게이트 · 카운터</th><td>' + dash(m.terminal) + '</td></tr>';
      s += '<tr><th>미팅 · 샌딩 업체</th><td>' + dash(m.vendor) + '</td></tr>';
      s += '<tr><th>현장 담당자</th><td>' + dash(m.staff_name) + (m.staff_contact ? ' · <b>' + esc(m.staff_contact) + '</b>' : '') + '</td></tr>';
      if (m.inbound) s += '<tr><th>국내 인바운드 미팅</th><td>' + esc(m.inbound) + '</td></tr>';
      if (m.map_url) s += '<tr><th>지도</th><td><a class="vc-sh-link" href="' + esc(m.map_url) + '" target="_blank" rel="noopener">🗺 지도 열기</a> <span style="font-weight:600;color:#5A7285;font-size:.9em">' + esc(m.map_url) + '</span></td></tr>';
      if (m.photo_url) s += '<tr><th>사진 안내</th><td><a class="vc-sh-link" href="' + esc(m.photo_url) + '" target="_blank" rel="noopener">📷 사진 안내 보기</a></td></tr>';
      s += '</table></div>';
      return s;
    }
    function secCautions() {
      if (!o.cautions) return '';
      return '<div class="vc-sh-sec"><div class="vc-sh-hotel"><i>⚠️</i> 현지 주의사항</div><div class="vc-sh-caution">' + esc(o.cautions) + '</div></div>';
    }
    function secQr() {
      if (!o.qrs || !o.qrs.length) return '';
      var s = '<div class="vc-sh-sec"><div class="vc-sh-hotel"><i>🛂</i> 입출국 QR · 공식 가이드 링크</div><ul class="vc-sh-qr">';
      o.qrs.forEach(function (q) {
        s += '<li><b>' + esc(q.label) + '</b> <a href="' + esc(q.url) + '" target="_blank" rel="noopener">' + esc(q.url) + '</a></li>';
      });
      s += '</ul><p class="vc-sh-note">🔒 공식 사이트에서 본인이 직접 발급합니다 — 개인 QR·여권 원본은 저장하지 않습니다.</p></div>';
      return s;
    }
    function secEmergency() {
      return '<div class="vc-sh-sec"><div class="vc-sh-hotel"><i>☎️</i> 긴급 연락처</div><div class="vc-sh-emg">' +
        '<div><span>본사 · 멤버스투어</span><b>' + esc(HQ_TEL) + '</b></div>' +
        '<div><span>' + esc(o.localName || '현지 비상 연락처') + '</span><b>' + dash(o.localTel) + '</b></div>' +
        '</div></div>';
    }

    if (isHV) {
      hd += secHotel();
      hd += secMeeting();
      if (hasFlight) hd += secFlight();
    } else {
      if (hasFlight) hd += secFlight();
      if (hasHotel) hd += secHotel();
      if (hasMeeting) hd += secMeeting();
    }
    hd += secCautions();
    hd += secQr();
    hd += secEmergency();

    hd += '<div class="vc-sh-foot"><span>발급일 ' + esc(fmtD(new Date().toISOString())) + ' · 멤버스투어 memberstourkorea.com</span>' +
      '<span>이 확정서는 귀국 후 D+3 자동 만료' + (o.ret ? ' (만료일 ' + esc(expiresText(o.ret)) + ')' : '') + '</span></div>';

    return '<div class="vc-sheet' + (o.senior ? ' senior' : '') + '">' + hd + '</div>';
  }

  /* ---------- 전달 문구 ---------- */
  function linkFor(o) {
    var rec = findRec(o);
    var url = CONFIRM_URL + '?ref=' + encodeURIComponent(o.code || '');
    if (!rec || !rec.db) url += '&demo=1';
    return url;
  }
  function mailSubject(o) {
    return '[멤버스투어] ' + (KIND_LABEL[o.kind] || '최종 확정서') + ' — ' + (o.code || '') + (o.lead ? ' (' + o.lead + ')' : '');
  }
  function mailBody(o, link) {
    var L = [];
    L.push('[멤버스투어] ' + (KIND_LABEL[o.kind] || '최종 확정서') + ' 안내');
    L.push('');
    L.push('예약번호: ' + (o.code || '-'));
    L.push('대표 여행자: ' + (o.lead || '-'));
    if (o.dep || o.ret) L.push('일정: ' + (o.dep || '-') + ' ~ ' + (o.ret || '-') + (o.pax ? ' · ' + o.pax + '명' : ''));
    if (o.product) L.push('상품: ' + o.product);
    if (o.flight && o.flight.no) L.push('항공: ' + o.flight.no + (o.flight.pnr ? ' (PNR ' + o.flight.pnr + ')' : ''));
    if (o.hotel && o.hotel.name) L.push('호텔: ' + o.hotel.name + (o.hotel.room ? ' · ' + o.hotel.room : ''));
    if (o.meeting && (o.meeting.terminal || o.meeting.vendor)) L.push('미팅: ' + [o.meeting.dep_airport, o.meeting.arr_airport, o.meeting.terminal, o.meeting.vendor].filter(Boolean).join(' · '));
    L.push('');
    L.push('확정서 보기 (예약번호 + 뒷 4자리 입력):');
    L.push(link);
    L.push('');
    L.push('긴급 연락처: 본사 ' + HQ_TEL + (o.localTel ? ' · 현지 ' + o.localTel : ''));
    L.push('※ 이 확정서는 귀국 후 D+3일에 자동 만료됩니다.');
    L.push('멤버스투어 memberstourkorea.com');
    return L.join('\n');
  }
  function talkText(o, link, room) {
    var L = [];
    L.push('[멤버스투어 📄 ' + (KIND_LABEL[o.kind] || '최종 확정서') + '] ' + (o.code || '') + (o.lead ? ' · ' + o.lead : ''));
    if (o.dep || o.ret) L.push('일정: ' + (o.dep || '-') + ' ~ ' + (o.ret || '-') + (o.pax ? ' · ' + o.pax + '명' : ''));
    if (o.meeting && (o.meeting.terminal || o.meeting.vendor)) L.push('미팅: ' + [o.meeting.dep_airport, o.meeting.arr_airport, o.meeting.terminal, o.meeting.vendor].filter(Boolean).join(' · '));
    L.push('확정서 링크: ' + link);
    L.push('엠톡: ' + talkLink(o, room));
    return L.join('\n');
  }
  function talkLink(o, room) {
    var r = String(room || '').trim() || (o && o.code ? o.code : '');
    return TALK_URL + (r ? '?room=' + encodeURIComponent(r) : '');
  }

  /* ---------- 복사 ---------- */
  function fallbackCopy(txt) {
    try {
      var ta = document.createElement('textarea');
      ta.value = txt; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.left = '-9999px'; ta.style.top = '0';
      document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, txt.length);
      var ok = document.execCommand('copy'); document.body.removeChild(ta); return ok;
    } catch (e) { return false; }
  }
  function copyText(txt, okMsg) {
    var done = function (ok) { toast(ok ? (okMsg || '📋 복사했습니다') : '⚠️ 복사에 실패했습니다 — 링크 칸에서 직접 선택해 복사해 주세요'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { done(true); }).catch(function () { done(fallbackCopy(txt)); });
    } else done(fallbackCopy(txt));
  }

  /* ---------- 인쇄 ---------- */
  function doPrint() {
    var wrap = $('vcSheetWrap'); if (!wrap) return;
    var sheet = wrap.querySelector('.vc-sheet'); if (!sheet) return;
    var host = $('vcPrintHost');
    if (!host) { host = document.createElement('div'); host.id = 'vcPrintHost'; host.setAttribute('aria-hidden', 'true'); document.body.appendChild(host); }
    host.innerHTML = '';
    host.appendChild(sheet.cloneNode(true));
    document.documentElement.classList.add('vc-print');
    var cleaned = false;
    var cleanup = function () {
      if (cleaned) return; cleaned = true;
      document.documentElement.classList.remove('vc-print');
      host.innerHTML = '';
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    setTimeout(function () {
      try { window.print(); } catch (e) { }
      setTimeout(cleanup, 1200);
    }, 60);
  }

  /* ---------- 고객 확인 현황 ---------- */
  function needReNotice(o) {
    return !!o && (o.senior || Number(o.pax) >= 20);
  }
  function syncAck() {
    var o = collect();
    var rec = (o.code && o.last4) ? findRec(o) : null;
    var ackAt = rec ? rec.ack_at : null;
    var st = $('vcAckState'); var sub = $('vcAckToolSub');
    var hint = $('vcAckHint'); var wrap = $('vcReNoticeWrap'); var cb = $('vcReNotice');
    if (st) {
      st.className = 'vc-ackstate ' + (ackAt ? 'read' : 'unread');
      st.textContent = ackAt ? ('👁 읽음 · ' + fmtAck(ackAt)) : '미확인';
    }
    if (sub) sub.textContent = ackAt ? ('읽음 ' + fmtAck(ackAt)) : '미확인';
    var need = needReNotice(o) && !ackAt;
    if (hint) {
      if (ackAt) hint.textContent = '고객이 [안내 확인했어요]를 눌렀습니다 · 방식 ' + (rec.ack_method || 'web') + ' · 확인 시각 ' + fmtAck(ackAt);
      else hint.textContent = '고객이 확정서에서 [안내 확인했어요]를 누르면 읽음 시각이 표시됩니다.' + (need ? ' 시니어·단체 손님이라 미확인 시 D-2 재안내 대상입니다.' : '');
    }
    if (wrap) wrap.hidden = !need;
    if (cb) cb.checked = !!(rec && rec.re_notice);
  }
  function refreshAcks(silent) {
    var list = loadLocal();
    if (!list.length) { if (!silent) toast('표시할 발급 목록이 없습니다 — 먼저 「💾 저장 · 발급」을 눌러 주세요'); return Promise.resolve(); }
    var codes = [];
    list.forEach(function (r) { if (r.code && codes.indexOf(r.code) < 0) codes.push(r.code); });
    var q = 'travel_confirmations?select=code,kind,ack_at,ack_method&code=in.(' + codes.map(encodeURIComponent).join(',') + ')';
    return sb('GET', q).then(function (rows) {
      if (!Array.isArray(rows)) rows = [];
      var changed = 0;
      rows.forEach(function (r) {
        list.forEach(function (x) {
          if (x.code === r.code && x.kind === r.kind) {
            if (r.ack_at && x.ack_at !== r.ack_at) changed++;
            x.ack_at = r.ack_at || null; x.ack_method = r.ack_method || null; x.db = true;
          }
        });
      });
      saveLocal(list); renderList(); syncAck();
      if (!silent) toast(changed ? ('👁 새로 확인한 고객 ' + changed + '명을 반영했습니다') : '🔄 고객 확인 현황을 새로고침했습니다');
    }).catch(function () {
      if (!silent) toast('확인 현황을 불러오지 못했습니다 — SQL 실행 전에는 이 브라우저 기록만 표시됩니다');
    });
  }

  /* ---------- 발급 목록 ---------- */
  function renderList() {
    var box = $('vcList'); if (!box) return;
    var list = loadLocal();
    if (!list.length) {
      box.innerHTML = '<div class="vc-empty">아직 발급한 확정서가 없습니다 — 왼쪽 폼에서 작성하고 「💾 저장 · 발급」을 누르면 여기에 쌓입니다. 「🧪 샘플 채우기」로 먼저 미리 볼 수 있어요.</div>';
      return;
    }
    box.innerHTML = list.map(function (r, i) {
      var kindL = KIND_LABEL[r.kind] || r.kind;
      var ack = r.ack_at
        ? '<span class="vc-ackstate read">👁 읽음 ' + esc(fmtAck(r.ack_at)) + '</span>'
        : '<span class="vc-ackstate unread">미확인</span>';
      var re = (!r.ack_at && (r.senior || Number(r.pax) >= 20))
        ? '<span class="vc-pill red">D-2 재안내' + (r.re_notice ? ' ✓' : '') + '</span>' : '';
      return '<div class="vc-row" data-vrow="' + i + '">' +
        '<div class="vc-row-main">' +
          '<b><span class="vc-pill ' + (r.kind === 'hotel_voucher' ? 'teal' : '') + '">' + esc(kindL) + '</span> ' + esc(r.code) + (r.lead ? ' · ' + esc(r.lead) : '') + (r.senior ? ' <span class="vc-pill gray">🔠 큰글씨</span>' : '') + '</b>' +
          '<small>' + esc(r.product || '상품명 없음') + ' · ' + esc(fmtD(r.dep) || '출발일 —') + (r.ret ? ' ~ ' + esc(fmtD(r.ret)) : '') + (r.pax ? ' · ' + esc(r.pax) + '명' : '') + (dday(r.dep) ? ' · ' + esc(dday(r.dep)) : '') + ' · ' + (r.db ? 'DB' : '로컬 저장') + '</small>' +
        '</div>' +
        '<div class="vc-row-act">' + ack + re +
          '<button type="button" class="vc-btn sm" data-vact="load" data-vidx="' + i + '">불러오기</button>' +
          '<button type="button" class="vc-btn sm" data-vact="link" data-vidx="' + i + '">🔗 링크</button>' +
          '<button type="button" class="vc-btn sm" data-vact="del" data-vidx="' + i + '">삭제</button>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  /* ---------- 전체 동기화 ---------- */
  function syncAll() {
    if (!built) return;
    var o = collect();
    var wrap = $('vcSheetWrap');
    if (wrap) wrap.innerHTML = sheetHTML(o);
    var link = linkFor(o);
    var lo = $('vcLinkOut'); if (lo) lo.value = link;
    var kp = $('vcKindPill'); if (kp) kp.textContent = KIND_LABEL[o.kind] || '최종 확정서';
    var sp = $('vcSeniorPill'); if (sp) sp.hidden = !o.senior;
    var mail = 'mailto:' + encodeURIComponent(gv('vcToEmail')) + '?subject=' + encodeURIComponent(mailSubject(o)) + '&body=' + encodeURIComponent(mailBody(o, link));
    var mo = $('vcMailOpen'); if (mo) mo.setAttribute('href', mail);
    if (mo) mo.setAttribute('data-href', mail);
    var to = $('vcTalkOpen'); if (to) to.setAttribute('href', talkLink(o, gv('vcTalkRoom')));
    if (to) to.setAttribute('data-href', talkLink(o, gv('vcTalkRoom')));
    syncAck();
  }

  /* ---------- 저장 ---------- */
  function saveDoc() {
    var o = collect();
    var err = validate(o);
    if (err) { toast('⚠️ ' + err); return; }
    var row = toRow(o);
    upsertLocal(o, false, row);
    renderList(); syncAll();
    var btn = $('vcSaveBtn'); if (btn) btn.disabled = true;
    var st = $('vcSaveState'); if (st) st.textContent = '저장 중…';
    sb('POST', 'travel_confirmations?on_conflict=code,kind', row, { prefer: 'resolution=merge-duplicates,return=minimal' })
      .then(function () {
        upsertLocal(o, true, row);
        if (st) st.textContent = '💾 DB 저장 완료';
        toast('💾 저장 완료 — ' + (KIND_LABEL[o.kind] || '') + ' ' + o.code + ' · 고객 링크가 발급되었습니다');
      })
      .catch(function (e) {
        if (st) st.textContent = '📝 이 브라우저에 임시 저장' + (e && e.status ? ' (DB ' + e.status + ')' : '');
        toast('📝 이 브라우저에 임시 저장했습니다 — SQL 실행 후 다시 저장하면 서버에 보관됩니다');
      })
      .then(function () { if (btn) btn.disabled = false; renderList(); syncAll(); });
  }

  /* ---------- 껍데기 ---------- */
  function shellHTML() {
    var qr = function (n) {
      return '<div class="vc-qr-row"><input id="vcQr' + n + 'Lab" class="vc-inp" type="text" maxlength="40" placeholder="공식 사이트 이름 (예: Visit Japan Web)" aria-label="공식 링크 ' + n + ' 이름">' +
        '<input id="vcQr' + n + 'Url" class="vc-inp" type="url" maxlength="200" placeholder="https://… 공식 주소만" aria-label="공식 링크 ' + n + ' 주소"></div>';
    };
    return '' +
      '<div class="vc-wrap">' +
      '  <div class="phead"><div>' +
      '    <div class="eyebrow">VOUCHER &amp; CONFIRMATION CENTER · B2B</div>' +
      '    <h1>📄 확정서 · 호텔 바우처 센터 <span class="vc-pill teal">파트너 · 관리자 공용</span> <span class="vc-pill red">🔒 개인 QR · 여권 원본 저장 금지</span></h1>' +
      '    <p>최종 확정서 · 호텔 바우처를 한 장으로 작성해 <b>인쇄/PDF · 웹 링크 · 이메일 · 엠톡</b>으로 전달하고, 고객 <b>[안내 확인했어요]</b> 현황까지 봅니다. 출발 <b>D-3</b> 전에 확정서 · 미팅 장소 · 주의사항 · 공식 QR 링크를 입력해 주세요.</p>' +
      '  </div></div>' +
      '  <div class="vc-privacy">🔒 <b>개인정보 최소화</b> — 여권번호·여권 사진·개인 QR·개인 휴대폰 원문은 입력·저장하지 않습니다. 입출국 QR은 <b>공식 사이트 링크만</b> 넣고 고객이 공식 사이트에서 직접 발급합니다. 대표 여행자명은 <b>김*수</b>처럼 마스킹해 주세요.</div>' +
      '  <div class="vc-grid">' +
      '    <div class="vc-card" id="vcFormCard">' +
      '      <div class="vc-card-h"><h2>✍️ 확정서 · 호텔 바우처 작성</h2><small>파트너 · 관리자 공용</small><span class="vc-sp"></span><span class="vc-pill gray">출발 D-3 전 입력</span></div>' +
      '      <div class="vc-form" id="vcForm">' +
      '        <fieldset class="vc-fs"><legend>1 · 기본 정보</legend>' +
      '          <div class="vc-2">' +
      '            <label class="vc-fld"><span>문서 종류 <em>*</em></span><select id="vcKind" class="vc-inp"><option value="confirmation">최종 확정서 (FINAL CONFIRMATION)</option><option value="hotel_voucher">호텔 바우처 (HOTEL VOUCHER)</option></select></label>' +
      '            <label class="vc-fld"><span>예약번호 <em>*</em> <i>고객 조회 번호</i></span><input id="vcCode" class="vc-inp" type="text" maxlength="24" placeholder="예: MM-261225-AB12" autocomplete="off"></label>' +
      '          </div>' +
      '          <div class="vc-2">' +
      '            <label class="vc-fld"><span>대표 여행자명 <em>*</em> <i>마스킹 권장 (예: 김*수)</i></span><input id="vcLead" class="vc-inp" type="text" maxlength="40" placeholder="예: 김*수"></label>' +
      '            <label class="vc-fld"><span>조회용 뒷 4자리 <em>*</em> <i>고객이 입력</i></span><input id="vcLast4" class="vc-inp" type="text" maxlength="4" placeholder="예약자 연락처 뒤 4자리" autocomplete="off"></label>' +
      '          </div>' +
      '          <div class="vc-3">' +
      '            <label class="vc-fld"><span>출발일</span><input id="vcDep" class="vc-inp" type="date"></label>' +
      '            <label class="vc-fld"><span>귀국일 <i>만료 = 귀국 후 D+3</i></span><input id="vcRet" class="vc-inp" type="date"></label>' +
      '            <label class="vc-fld"><span>인원</span><input id="vcPax" class="vc-inp" type="number" min="1" inputmode="numeric" placeholder="2"></label>' +
      '          </div>' +
      '          <label class="vc-fld"><span>상품명</span><input id="vcProduct" class="vc-inp" type="text" maxlength="80" placeholder="예: 오사카·교토 3박4일 골든루트"></label>' +
      '          <p class="vc-hint">뒷 4자리는 <b>조회 비밀번호</b>로만 쓰이며 DB에는 4자리만 저장합니다 — 전체 연락처는 넣지 마세요.</p>' +
      '        </fieldset>' +
      '        <fieldset class="vc-fs"><legend>2 · 항공 / E-ticket</legend>' +
      '          <div class="vc-3">' +
      '            <label class="vc-fld"><span>가는편 편명</span><input id="vcFlightNo" class="vc-inp" type="text" maxlength="20" placeholder="KE721"></label>' +
      '            <label class="vc-fld"><span>출발 일시</span><input id="vcFlightDep" class="vc-inp" type="datetime-local"></label>' +
      '            <label class="vc-fld"><span>도착 일시</span><input id="vcFlightArr" class="vc-inp" type="datetime-local"></label>' +
      '          </div>' +
      '          <div class="vc-2">' +
      '            <label class="vc-fld"><span>PNR <i>예약번호 6자리</i></span><input id="vcPnr" class="vc-inp" type="text" maxlength="12" placeholder="KE7Q2M"></label>' +
      '            <label class="vc-fld"><span>E-ticket 번호</span><input id="vcEticket" class="vc-inp" type="text" maxlength="30" placeholder="123-4567890123"></label>' +
      '          </div>' +
      '          <div class="vc-3">' +
      '            <label class="vc-fld"><span>오는편 편명 <i>선택</i></span><input id="vcRetNo" class="vc-inp" type="text" maxlength="20" placeholder="OZ113"></label>' +
      '            <label class="vc-fld"><span>출발 일시 <i>선택</i></span><input id="vcRetDep" class="vc-inp" type="datetime-local"></label>' +
      '            <label class="vc-fld"><span>도착 일시 <i>선택</i></span><input id="vcRetArr" class="vc-inp" type="datetime-local"></label>' +
      '          </div>' +
      '        </fieldset>' +
      '        <fieldset class="vc-fs"><legend>3 · 호텔 정보</legend>' +
      '          <div class="vc-2">' +
      '            <label class="vc-fld"><span>호텔명</span><input id="vcHotelName" class="vc-inp" type="text" maxlength="80"></label>' +
      '            <label class="vc-fld"><span>호텔 바우처 번호</span><input id="vcHotelVno" class="vc-inp" type="text" maxlength="40" placeholder="HTL-…"></label>' +
      '          </div>' +
      '          <label class="vc-fld"><span>주소</span><input id="vcHotelAddr" class="vc-inp" type="text" maxlength="160"></label>' +
      '          <div class="vc-2">' +
      '            <label class="vc-fld"><span>체크인</span><input id="vcCheckin" class="vc-inp" type="date"></label>' +
      '            <label class="vc-fld"><span>체크아웃</span><input id="vcCheckout" class="vc-inp" type="date"></label>' +
      '          </div>' +
      '          <label class="vc-fld"><span>객실 / 조식</span><input id="vcRoom" class="vc-inp" type="text" maxlength="80" placeholder="예: 트윈 2실 · 조식 포함 (07:00~09:30)"></label>' +
      '        </fieldset>' +
      '        <fieldset class="vc-fs"><legend>4 · 공항 미팅·샌딩 &amp; 국내 인바운드 미팅</legend>' +
      '          <div class="vc-2">' +
      '            <label class="vc-fld"><span>출발 공항</span><input id="vcDepAirport" class="vc-inp" type="text" maxlength="60" placeholder="인천국제공항 T1"></label>' +
      '            <label class="vc-fld"><span>도착 공항</span><input id="vcArrAirport" class="vc-inp" type="text" maxlength="60" placeholder="간사이국제공항 KIX"></label>' +
      '          </div>' +
      '          <div class="vc-2">' +
      '            <label class="vc-fld"><span>터미널 · 게이트 · 카운터 번호</span><input id="vcTerminal" class="vc-inp" type="text" maxlength="80" placeholder="예: T1 3층 F 카운터 (KE 721)"></label>' +
      '            <label class="vc-fld"><span>미팅 · 샌딩 업체명</span><input id="vcVendor" class="vc-inp" type="text" maxlength="60" placeholder="예: 오사카 익스프레스 샌딩"></label>' +
      '          </div>' +
      '          <div class="vc-2">' +
      '            <label class="vc-fld"><span>현장 담당자 이름</span><input id="vcStaffName" class="vc-inp" type="text" maxlength="40" placeholder="예: 다나카 하루"></label>' +
      '            <label class="vc-fld"><span>현장 담당자 업무 연락처 <i>업무용만</i></span><input id="vcStaffTel" class="vc-inp" type="text" maxlength="40" placeholder="예: +81-6-5555-0101"></label>' +
      '          </div>' +
      '          <div class="vc-2">' +
      '            <label class="vc-fld"><span>지도 링크 (URL)</span><input id="vcMapUrl" class="vc-inp" type="url" maxlength="300" placeholder="https://maps.google.com/?q=…"></label>' +
      '            <label class="vc-fld"><span>사진 안내 URL <i>선택</i></span><input id="vcPhotoUrl" class="vc-inp" type="url" maxlength="300" placeholder="https://mantomankorea.com/map.html"></label>' +
      '          </div>' +
      '          <label class="vc-fld"><span>국내 인바운드 미팅 안내 <i>선택</i></span><input id="vcInbound" class="vc-inp" type="text" maxlength="120" placeholder="예: KIX 1층 북쪽 2번 출구 — 「MEMBERS TOUR」 명패"></label>' +
      '        </fieldset>' +
      '        <fieldset class="vc-fs"><legend>5 · 현지 주의사항 &amp; 입출국 QR 공식 가이드</legend>' +
      '          <label class="vc-fld"><span>현지 주의사항</span><textarea id="vcCautions" class="vc-inp" rows="4" maxlength="1200" placeholder="예: 1. 여권은 항상 소지하세요. …"></textarea></label>' +
      '          <div class="vc-card-h" style="margin:10px 0 4px"><b style="font-size:11.5px;color:var(--navy)">입출국 QR · 공식 링크만</b><span class="vc-pill red">🔒 개인 QR · 여권 원본 저장 금지</span></div>' +
      qr(1) + qr(2) + qr(3) +
      '          <p class="vc-hint">공식 사이트 주소만 입력하세요 — <b>개인 QR 이미지·여권 사진·여권번호</b>는 어디에도 저장하지 않습니다.</p>' +
      '        </fieldset>' +
      '        <fieldset class="vc-fs"><legend>6 · 긴급 연락처 &amp; 시니어·단체 모드</legend>' +
      '          <div class="vc-3">' +
      '            <label class="vc-fld"><span>본사 대표번호 <i>고정</i></span><input id="vcHq" class="vc-inp" type="text" value="' + HQ_TEL + '" readonly></label>' +
      '            <label class="vc-fld"><span>현지 비상 연락처 이름</span><input id="vcLocalName" class="vc-inp" type="text" maxlength="50" placeholder="예: 오사카 현지 랜드사 24시간"></label>' +
      '            <label class="vc-fld"><span>현지 비상 연락처 번호</span><input id="vcLocalTel" class="vc-inp" type="text" maxlength="40" placeholder="+81-80-5555-0199"></label>' +
      '          </div>' +
      '          <label class="vc-chk" style="margin-top:8px"><input type="checkbox" id="vcSenior"> <span>A4 큰 글씨 출력본 <b>(시니어 · 단체 모드)</b><small>글씨를 크게 키워 인쇄/PDF로 저장합니다 — 미확인 시니어·단체 손님은 D-2 재안내 대상입니다.</small></span></label>' +
      '        </fieldset>' +
      '        <div class="vc-form-foot">' +
      '          <button type="button" class="vc-btn primary" id="vcSaveBtn">💾 저장 · 발급</button>' +
      '          <button type="button" class="vc-btn teal" id="vcSampleBtn">🧪 샘플 채우기</button>' +
      '          <button type="button" class="vc-btn" id="vcClearBtn">🧹 비우기</button>' +
      '          <span class="vc-hint" id="vcSaveState"></span>' +
      '        </div>' +
      '      </div>' +
      '    </div>' +
      '    <div style="display:flex;flex-direction:column;gap:12px;min-width:0">' +
      '      <div class="vc-card" id="vcToolsCard">' +
      '        <div class="vc-card-h"><h2>⚡ 원클릭 5대 전달 도구</h2><small>판매사 · 관리자용</small><span class="vc-sp"></span><span class="vc-pill teal" id="vcKindPill">최종 확정서</span></div>' +
      '        <div class="vc-tools" id="vcTools" role="group" aria-label="5대 전달 도구">' +
      '          <button type="button" class="vc-tool" id="vcPrintBtn" data-vtool="print">🖨️ <b>인쇄 / PDF 저장</b><small>A4 · 큰 글씨 지원</small></button>' +
      '          <button type="button" class="vc-tool" id="vcLinkBtn" data-vtool="link">🔗 <b>웹 링크 복사</b><small>confirm.html?ref=…</small></button>' +
      '          <button type="button" class="vc-tool" id="vcMailBtn" data-vtool="mail">✉️ <b>이메일 발송</b><small>mailto · 본문 복사</small></button>' +
      '          <button type="button" class="vc-tool" id="vcTalkBtn" data-vtool="talk">💬 <b>엠톡 전달</b><small>talk.html 연결</small></button>' +
      '          <button type="button" class="vc-tool" id="vcAckTool" data-vtool="ack">👁️ <b>고객 확인 현황</b><small id="vcAckToolSub">미확인</small></button>' +
      '        </div>' +
      '        <div class="vc-deliver-row">' +
      '          <label class="vc-fld"><span>확정서 웹 링크 <i>복사해서 고객에게 전달</i></span><input id="vcLinkOut" class="vc-inp vc-linkout" type="text" readonly></label>' +
      '          <label class="vc-fld"><span>고객 이메일 <i>선택</i></span><input id="vcToEmail" class="vc-inp" type="email" maxlength="80" placeholder="customer@example.com"></label>' +
      '          <label class="vc-fld"><span>엠톡 방 코드 <i>선택</i></span><input id="vcTalkRoom" class="vc-inp" type="text" maxlength="30" placeholder="MTA-…"></label>' +
      '        </div>' +
      '        <div class="vc-form-foot">' +
      '          <a class="vc-btn sm" id="vcMailOpen" href="#" target="_blank" rel="noopener">📧 메일 앱으로 열기</a>' +
      '          <button type="button" class="vc-btn sm" id="vcMailCopyBtn">📋 메일 본문 복사</button>' +
      '          <a class="vc-btn sm" id="vcTalkOpen" href="' + TALK_URL + '" target="_blank" rel="noopener">💬 엠톡 열기</a>' +
      '        </div>' +
      '        <div class="vc-ackbox" id="vcAckBox">' +
      '          <div class="vc-ack-main"><b id="vcAckTitle">👁️ 고객 [안내 확인했어요] 현황</b><small id="vcAckHint">고객이 확정서에서 [안내 확인했어요]를 누르면 읽음 시각이 표시됩니다.</small></div>' +
      '          <span class="vc-ackstate unread" id="vcAckState">미확인</span>' +
      '          <label class="vc-renew" id="vcReNoticeWrap" hidden><input type="checkbox" id="vcReNotice"> D-2 재안내 체크</label>' +
      '          <button type="button" class="vc-btn sm" id="vcAckRefresh">🔄 새로고침</button>' +
      '        </div>' +
      '      </div>' +
      '      <div class="vc-card" id="vcPreviewCard">' +
      '        <div class="vc-card-h"><h2>👁 실시간 미리보기</h2><small>A4 1장 · 인쇄 전용 양식</small><span class="vc-sp"></span><span class="vc-pill" id="vcSeniorPill" hidden>🔠 시니어 큰 글씨</span></div>' +
      '        <div class="vc-sheet-wrap" id="vcSheetWrap"></div>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '  <div class="vc-card" id="vcListCard">' +
      '    <div class="vc-card-h"><h2>🗂 최근 발급 · 고객 확인 현황</h2><small>이 브라우저 + DB(SQL 실행 후) · 최근 ' + LS_MAX + '건</small><span class="vc-sp"></span><button type="button" class="vc-btn sm" id="vcListRefresh">🔄 새로고침</button></div>' +
      '    <div class="vc-list" id="vcList"></div>' +
      '  </div>' +
      '</div>';
  }

  /* ---------- 이벤트 ---------- */
  function bind() {
    var form = $('vcForm');
    if (form) {
      form.addEventListener('input', function (e) {
        if (e.target && e.target.id === 'vcLast4') e.target.value = e.target.value.replace(/[^0-9A-Za-z]/g, '').toUpperCase().slice(0, 4);
        syncAll();
      });
      form.addEventListener('change', syncAll);
    }
    ['vcToEmail', 'vcTalkRoom'].forEach(function (id) { var el = $(id); if (el) el.addEventListener('input', syncAll); });

    var b;
    if ((b = $('vcSaveBtn'))) b.addEventListener('click', saveDoc);
    if ((b = $('vcSampleBtn'))) b.addEventListener('click', function () { fillSample(); toast('🧪 샘플 확정서를 채웠습니다 — 오른쪽 미리보기를 확인하세요'); });
    if ((b = $('vcClearBtn'))) b.addEventListener('click', function () { clearForm(); toast('🧹 입력칸을 비웠습니다'); });
    if ((b = $('vcPrintBtn'))) b.addEventListener('click', doPrint);
    if ((b = $('vcLinkBtn'))) b.addEventListener('click', function () { var lo = $('vcLinkOut'); copyText(lo ? lo.value : '', '🔗 확정서 링크를 복사했습니다'); });
    if ((b = $('vcMailBtn'))) b.addEventListener('click', function () {
      var o = collect(), link = linkFor(o);
      var mail = 'mailto:' + encodeURIComponent(gv('vcToEmail')) + '?subject=' + encodeURIComponent(mailSubject(o)) + '&body=' + encodeURIComponent(mailBody(o, link));
      if (gv('vcToEmail')) { try { window.location.href = mail; } catch (e) { } toast('✉️ 메일 앱을 엽니다'); }
      else copyText(mailBody(o, link), '✉️ 고객 이메일이 비어 있어 메일 본문을 복사했습니다');
    });
    if ((b = $('vcMailCopyBtn'))) b.addEventListener('click', function () { var o = collect(); copyText(mailBody(o, linkFor(o)), '📋 메일 본문을 복사했습니다'); });
    if ((b = $('vcTalkBtn'))) b.addEventListener('click', function () { var o = collect(); copyText(talkText(o, linkFor(o), gv('vcTalkRoom')), '💬 엠톡 전달 문구를 복사했습니다 — 엠톡 방에 붙여넣으세요'); });
    if ((b = $('vcAckTool'))) b.addEventListener('click', function () { refreshAcks(); });
    if ((b = $('vcAckRefresh'))) b.addEventListener('click', function () { refreshAcks(); });
    if ((b = $('vcListRefresh'))) b.addEventListener('click', function () { refreshAcks(); });
    if ((b = $('vcReNotice'))) b.addEventListener('change', function () {
      var o = collect(); var rec = findRec(o);
      if (!rec) { toast('먼저 「💾 저장 · 발급」을 눌러 주세요'); b.checked = false; return; }
      updateRec(o, { re_notice: b.checked }); renderList();
      toast(b.checked ? '☑ D-2 재안내 대상으로 표시했습니다' : 'D-2 재안내 표시를 해제했습니다');
    });
    var list = $('vcList');
    if (list) list.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('[data-vact]') : null; if (!btn) return;
      var i = Number(btn.getAttribute('data-vidx')); var arr = loadLocal(); var rec = arr[i]; if (!rec) return;
      var act = btn.getAttribute('data-vact');
      if (act === 'load') {
        if (rec.doc) fillFormFromDoc(rec.doc); else { setv('vcCode', rec.code); setv('vcKind', rec.kind); setv('vcLast4', rec.last4); setv('vcLead', rec.lead); }
        syncAll(); toast('📄 ' + rec.code + ' — 폼에 불러왔습니다');
        try { $('vcFormCard').scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e2) { }
      } else if (act === 'link') {
        var lk = CONFIRM_URL + '?ref=' + encodeURIComponent(rec.code) + (rec.db ? '' : '&demo=1');
        copyText(lk, '🔗 ' + rec.code + ' 확정서 링크를 복사했습니다');
      } else if (act === 'del') {
        arr.splice(i, 1); saveLocal(arr); renderList(); syncAck(); toast('목록에서 지웠습니다 (DB 행은 유지)');
      }
    });
  }

  /* ---------- 공개 ---------- */
  window.MTA_VOUCHER = {
    onShow: function () {
      if (!built) { root.innerHTML = shellHTML(); built = true; bind(); }
      syncAll(); renderList(); refreshAcks(true);
    },
    fillSample: fillSample, collect: collect, save: saveDoc, link: linkFor,
    print: doPrint, refreshAcks: refreshAcks
  };

  /* 패널이 처음 열릴 때(onShow) 그립니다 — 이미 열려 있으면 바로 */
  if (document.body.getAttribute('data-tab') === 'vouchers') window.MTA_VOUCHER.onShow();
})();
