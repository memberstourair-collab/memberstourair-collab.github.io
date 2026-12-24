/*
  MEMBERS Tour / MAN TO MAN Korea — proprietary file: bsp-console.js
  © 2026 MAN TO MAN Korea · MEMBERS Tour. All rights reserved.
  Unauthorized reproduction, distribution or automated collection is prohibited.
  https://memberstourkorea.com/rights.html
*/
/* ============================================================================
   ✈️ BSP 콘솔 Phase 1 — 프런트엔드 골격 (2026-12-25 · VERSION 20261225a)
   ----------------------------------------------------------------------------
   · mt 5메뉴(오늘·상품·예약·정산·설정)를 늘리지 않고 아래에 배치:
       예약 › ✈️ 항공 발권(BSP)   #bsp-tickets  (+ 관리자·직원: 🛫 발권 데스크 #bsp-desk)
       정산 › 💳 예치금·ADM        #bsp-wallet / #bsp-adm
       정산 › 📊 수수료 리포트     #bsp-reports
       오늘(파트너 홈) › 요약 카드 3개 (예치금 잔액·가용 한도 / 진행 중 발권 / ADM 마감 임박)
   · SQL 초안(bsp_console_phase1.sql) 실행 전에도 화면이 깨지지 않도록
     전부 [샘플 프리뷰] 정적 데모 상태로 동작합니다. 실DB 읽기·쓰기 0건.
   · SQL 실행 후 연결 지점은 window.BSP_CONSOLE.useApi(...) 훅으로 교체합니다(Phase 1.5).
   · 보안: 원가(cost_krw)는 관리자 뷰에서만 표시. 입금 계좌는 마스킹 표시 자리만.
   ========================================================================== */
(function (global) {
  'use strict';
  var VERSION = '20261225a';

  /* ------------------------------------------------------------------ util */
  function el(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function num(n) { return Math.round(Number(n) || 0).toLocaleString('ko-KR'); }
  function won(n) { var v = Math.round(Number(n) || 0); return (v < 0 ? '-' : '') + '₩' + Math.abs(v).toLocaleString('ko-KR'); }
  function wonTxt(n) { return num(n) + '원'; }
  function parseTs(s) { var d = new Date(s); return isNaN(d.getTime()) ? null : d; }
  function dtText(d) {
    try {
      return new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).format(d).replace(/\.$/g, '').replace(/\. /g, '-').replace(/\./g, '');
    } catch (e) { return String(d); }
  }
  function hhmm(d) {
    try { return new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hour12: false }).format(d); } catch (e) { return ''; }
  }
  function dDay(offset) {
    if (offset == null || isNaN(offset)) return { t: 'PBD —', c: 'na' };
    if (offset < 0) return { t: '기한 경과 ' + (-offset) + '일', c: 'over' };
    if (offset === 0) return { t: 'D-day', c: 'd0' };
    if (offset === 1) return { t: 'D-1', c: 'd1' };
    if (offset <= 3) return { t: 'D-' + offset, c: 'd3' };
    return { t: 'D-' + offset, c: 'd7' };
  }
  function slaText(deadline) {
    var ms = deadline.getTime() - Date.now();
    var mins = Math.round(ms / 60000);
    if (mins <= 0) return { t: 'SLA 초과 ' + Math.max(1, Math.round(-mins / 60)) + 'h', c: 'over' };
    if (mins < 60) return { t: 'SLA ' + mins + '분 남음', c: mins <= 30 ? 'soon' : '' };
    var h = Math.floor(mins / 60), m = mins % 60;
    return { t: 'SLA ' + h + 'h ' + (m < 10 ? '0' + m : m) + 'm', c: mins <= 120 ? 'soon' : '' };
  }
  function nextOpenKst() {
    var now = new Date();
    var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Seoul', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(now);
    var get = function (t) { for (var i = 0; i < parts.length; i++) if (parts[i].type === t) return parts[i].value; return ''; };
    var wd = get('weekday'), hh = Number(get('hour')), mm = Number(get('minute'));
    var isWeekday = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].indexOf(wd) >= 0;
    var minsNow = hh * 60 + mm;
    var add = 0;
    if (isWeekday && minsNow < 9 * 60) add = 9 * 60 - minsNow;
    else {
      var days = 1;
      if (isWeekday && minsNow < 18 * 60) days = 1;
      else if (wd === 'Fri') days = 3;
      else if (wd === 'Sat') days = 2;
      else days = 1;
      add = days * 1440 + 9 * 60 - minsNow;
    }
    return new Date(now.getTime() + add * 60000);
  }

  /* ---------------------------------------------------------------- i18n */
  var FALLBACK = {
    'bsp.preview': '샘플 프리뷰',
    'bsp.menu.tickets': '✈️ 항공 발권(BSP)',
    'bsp.menu.desk': '🛫 발권 데스크',
    'bsp.menu.wallet': '💳 예치금·ADM',
    'bsp.menu.reports': '📊 수수료 리포트'
  };
  function T(key, fallback) {
    try {
      if (global.MTA_PORTAL && typeof global.MTA_PORTAL.t === 'function') {
        var s = global.MTA_PORTAL.t(key);
        if (s && s !== key) return s;
      }
    } catch (e) { /* ignore */ }
    return fallback || FALLBACK[key] || key;
  }

  /* --------------------------------------------------------------- 상태 */
  var STA = { 'requested': 'gray', 'fare_review': 'blue', 'quoted': 'blue', 'held': 'orange', 'ticketed': 'green', 'reissue_requested': 'orange', 'reissued': 'green', 'refund_requested': 'purple', 'airline_refund_pending': 'purple', 'airline_refunded': 'purple', 'refund_settled': 'green', 'rejected': 'red', 'cancelled': 'red', 'expired': 'gray' };
  var STATUS_KO = { 'requested': '요청됨', 'fare_review': '운임확인', 'quoted': '견적발송', 'held': '홀드', 'ticketed': '발권완료', 'reissue_requested': '재발행 요청', 'reissued': '재발행 완료', 'refund_requested': '환불 요청', 'airline_refund_pending': '항공사 환불 신청', 'airline_refunded': '항공사 환불 수령', 'refund_settled': '환불 정산 완료', 'rejected': '반려', 'cancelled': '취소', 'expired': '견적 만료' };
  function stLabel(st) {
    var k = 'bsp.status.' + st;
    var s = T(k, STATUS_KO[st] || st);
    return s;
  }
  function stBadge(st) { return '<span class="bsp-badge bsp-st-' + (STA[st] || 'gray') + '">' + esc(stLabel(st)) + '</span>'; }
  var LEDGER_KO = { deposit: '입금', withdraw: '출금', hold: '홀드', hold_release: '홀드 해제', ticket_charge: '발권 차감', refund_credit: '차액 환급', fee_charge: '수수료', refund_paid: '환불 정산', adm_reserve: 'ADM 유보', adm_debit: 'ADM 상계', adm_release: 'ADM 유보 해제', adjust_in: '조정(+)', adjust_out: '조정(−)' };
  function ledLabel(t) { return T('bsp.ledger.' + t, LEDGER_KO[t] || t); }
  var ADM_TYPE_KO = { ADM: 'ADM', AGENCY_FINE: '에이전시 벌금', ADMIN_FEE: 'Admin Fee', CHARGEBACK: '차지백' };
  var PBD_KO = { not_required: '대상 아님', pending: '이의제기 가능', disputed: '이의제기 중', accepted: '확정', partially_accepted: '부분 인정', lapsed: '기한 경과' };
  var SETTLE_KO = { pending: '미처리', reserved: '유보', deducted: '상계 완료', waived: '면제', disputed: '분쟁' };
  var PRIORITY_KO = { normal: '일반', urgent: '긴급', emergency: '비상(당일·결항)' };

  /* ---------------------------------------------------------- 샘플 데이터 */
  var NOW = new Date();
  function isoMinAgo(m) { return new Date(NOW.getTime() - m * 60000).toISOString(); }

  var D = {
    settings: {
      flight_provider: 'manual', ticket_sla_hours: 24, ticket_sla_emergency_hours: 2, quote_valid_hours: 24,
      low_balance_threshold_krw: 500000, deposit_display_mask: '등록 후 표시'
    },
    wallet: {
      partner_code: 'AGT-KR001', partner_name: '하늘길여행사 (샘플)', credit_limit_krw: 0, bond_limit_krw: 0,
      bond_insurer: '', bond_no: '', bond_expires_at: '', postpaid_enabled: false, status: 'active'
    },
    partners: [
      { code: 'AGT-KR001', name: '하늘길여행사 (샘플)' },
      { code: 'AGT-KR014', name: '별빛투어 (샘플)' },
      { code: 'AGT-JP003', name: '사쿠라트래블 (샘플)' }
    ],
    feeSchedules: [
      { partner: '', type: 'TASF', mode: 'rate', rate_bp: 150, amount: 0, label: 'TASF 정산 1.5%' },
      { partner: '', type: 'ISSUE_FEE', mode: 'flat', amount: 25000, label: '발권 수수료 25,000원 (기본)' },
      { partner: 'AGT-KR001', type: 'ISSUE_FEE', mode: 'flat', amount: 15000, label: '발권 수수료 15,000원 (파트너 요율)' },
      { partner: '', type: 'REISSUE_FEE', mode: 'flat', amount: 20000, label: '재발행 수수료 20,000원' },
      { partner: '', type: 'REFUND_FEE', mode: 'flat', amount: 20000, label: '환불 수수료 20,000원' },
      { partner: '', type: 'CORP_HANDLING', mode: 'flat', amount: 30000, label: '기업 출장 처리 30,000원' }
    ],
    ledger: [
      { at: '2026-12-22T09:47:00+09:00', type: 'hold', amount: -990000, balance: 800000, memo: '견적 승인 홀드 · BSP-20261222-0005', refType: 'ticket_request', ref: 'BSP-20261222-0005', idem: 'hold:r22-0005' },
      { at: '2026-12-20T18:22:00+09:00', type: 'hold', amount: -2795000, balance: 1790000, memo: '견적 승인 홀드 · BSP-20261220-0004', refType: 'ticket_request', ref: 'BSP-20261220-0004', idem: 'hold:r20-0004' },
      { at: '2026-12-18T09:05:00+09:00', type: 'adm_release', amount: 220000, balance: 4585000, memo: 'ADM 유보 해제 · ADM-20261212-0001', refType: 'adm_case', ref: 'ADM-20261212-0001', idem: 'adm_release:a12-0001' },
      { at: '2026-12-15T15:10:00+09:00', type: 'fee_charge', amount: -20000, balance: 4365000, memo: '환불 수수료 · BSP-20261124-0001', refType: 'refund_case', ref: 'BSP-20261124-0001', idem: 'refund_fee:r24-0001' },
      { at: '2026-12-15T15:10:00+09:00', type: 'refund_paid', amount: 450000, balance: 4385000, memo: '환불 정산 입금 · BSP-20261124-0001', refType: 'refund_case', ref: 'BSP-20261124-0001', idem: 'refund_paid:r24-0001' },
      { at: '2026-12-12T13:40:00+09:00', type: 'adm_reserve', amount: -220000, balance: 3935000, memo: 'ADM 유보 · ADM-20261212-0001', refType: 'adm_case', ref: 'ADM-20261212-0001', idem: 'adm_reserve:a12-0001' },
      { at: '2026-12-09T07:50:00+09:00', type: 'fee_charge', amount: -25000, balance: 4155000, memo: '수수료 · BSP-20261208-0002', refType: 'ticket_request', ref: 'BSP-20261208-0002', idem: 'fee_charge:r08-0002:1' },
      { at: '2026-12-09T07:50:00+09:00', type: 'ticket_charge', amount: -930000, balance: 4180000, memo: '발권 차감(운임·세금) · BSP-20261208-0002', refType: 'ticket_request', ref: 'BSP-20261208-0002', idem: 'ticket_charge:r08-0002:1' },
      { at: '2026-12-09T07:50:00+09:00', type: 'hold_release', amount: 955000, balance: 5110000, memo: '홀드 해제 · BSP-20261208-0002', refType: 'ticket_request', ref: 'BSP-20261208-0002', idem: 'hold_release:r08-0002' },
      { at: '2026-12-08T10:15:00+09:00', type: 'hold', amount: -955000, balance: 4155000, memo: '견적 승인 홀드 · BSP-20261208-0002', refType: 'ticket_request', ref: 'BSP-20261208-0002', idem: 'hold:r08-0002' },
      { at: '2026-12-05T16:02:00+09:00', type: 'deposit', amount: 2000000, balance: 5110000, memo: '예치금 입금 확인 · 입금자 하늘길여행사', refType: 'manual', ref: '', idem: 'deposit:AGT-KR001:20261205:2000000' },
      { at: '2026-12-02T08:44:00+09:00', type: 'fee_charge', amount: -30000, balance: 3110000, memo: '수수료 · BSP-20261201-0001', refType: 'ticket_request', ref: 'BSP-20261201-0001', idem: 'fee_charge:r01-0001:1' },
      { at: '2026-12-02T08:44:00+09:00', type: 'ticket_charge', amount: -1240000, balance: 3140000, memo: '발권 차감(운임·세금) · BSP-20261201-0001', refType: 'ticket_request', ref: 'BSP-20261201-0001', idem: 'ticket_charge:r01-0001:1' },
      { at: '2026-12-02T08:44:00+09:00', type: 'hold_release', amount: 1270000, balance: 4380000, memo: '홀드 해제 · BSP-20261201-0001', refType: 'ticket_request', ref: 'BSP-20261201-0001', idem: 'hold_release:r01-0001' },
      { at: '2026-12-01T11:20:00+09:00', type: 'hold', amount: -1270000, balance: 3110000, memo: '견적 승인 홀드 · BSP-20261201-0001', refType: 'ticket_request', ref: 'BSP-20261201-0001', idem: 'hold:r01-0001' },
      { at: '2026-11-25T09:31:00+09:00', type: 'fee_charge', amount: -20000, balance: 4380000, memo: '수수료 · BSP-20261124-0001', refType: 'ticket_request', ref: 'BSP-20261124-0001', idem: 'fee_charge:r24-0001:1' },
      { at: '2026-11-25T09:31:00+09:00', type: 'ticket_charge', amount: -600000, balance: 4400000, memo: '발권 차감(운임·세금) · BSP-20261124-0001', refType: 'ticket_request', ref: 'BSP-20261124-0001', idem: 'ticket_charge:r24-0001:1' },
      { at: '2026-11-25T09:31:00+09:00', type: 'hold_release', amount: 620000, balance: 5000000, memo: '홀드 해제 · BSP-20261124-0001', refType: 'ticket_request', ref: 'BSP-20261124-0001', idem: 'hold_release:r24-0001' },
      { at: '2026-11-24T14:05:00+09:00', type: 'hold', amount: -620000, balance: 4380000, memo: '견적 승인 홀드 · BSP-20261124-0001', refType: 'ticket_request', ref: 'BSP-20261124-0001', idem: 'hold:r24-0001' },
      { at: '2026-11-20T10:12:00+09:00', type: 'deposit', amount: 5000000, balance: 5000000, memo: '예치금 입금 확인 · 입금자 하늘길여행사', refType: 'manual', ref: '', idem: 'deposit:AGT-KR001:20261120:5000000' }
    ],
    reqs: [],
    adms: [],
    reports: {}
  };

  /* 발권 요청 샘플 (시간은 화면 열 때 now 기준으로 계산) */
  var nextOpen = nextOpenKst();
  function mkReq(o) {
    o.events = o.events || [];
    if (!o.createdAt) o.createdAt = isoMinAgo(o.agoMin || 60);
    if (o.slaMin != null && !o.deadlineAt) o.deadlineAt = new Date(NOW.getTime() + o.slaMin * 60000).toISOString();
    if (o.quoteValidMin != null && !o.quoteValidUntil) o.quoteValidUntil = new Date(NOW.getTime() + o.quoteValidMin * 60000).toISOString();
    o.total = o.total != null ? o.total : (o.fare != null ? (o.fare + (o.tax || 0) + (o.fee || 0)) : null);
    o.hold = o.hold || 0;
    return o;
  }
  D.reqs = [
    mkReq({
      id: 'r8', no: 'BSP-20261225-0008', status: 'requested', priority: 'emergency', channel: 'partner',
      title: '김하준 — 당일 출발 ICN→GMP (결항 재발권)', pax: 1, names: '김하준', airlines: ['KE'], gds: 'MANUAL',
      routeTxt: 'ICN → GMP · KE1201 · 12/25 09:30', agoMin: 75, slaMin: 45,
      notes: '09:30 출발 — 결항 안내를 받아 긴급 재발권 요청. 야간·18시 보류 예외(비상).',
      events: [{ agoMin: 75, from: null, to: 'requested', by: 'partner', memo: '발권 요청 접수 · 긴급(emergency) — 야간 보류 예외' }]
    }),
    mkReq({
      id: 'r7', no: 'BSP-20261225-0007', status: 'requested', priority: 'normal', channel: 'corp',
      corp: '㈜한빛물산 (샘플)', corpCode: 'CORP-SAMPLE',
      meta: { dept: '영업1팀', project: 'PRJ-2701', costCenter: 'CC-1004', traveler: '박지훈 외 2명', policy: { budgetPerPerson: 450000, cabin: 'economy', budgetOk: true, cabinOk: true, approvalRequired: false } },
      title: '㈜한빛물산 — 부산→오사카 출장 3명', pax: 3, names: '박지훈 외 2명', airlines: ['7C'], gds: 'MANUAL',
      routeTxt: 'PUS → KIX · 7C1352 · 1/14 10:35', agoMin: 50, deadlineAt: new Date(nextOpen.getTime() + 24 * 3600000).toISOString(),
      notes: '기업(B2E) 상용 출장 · 부서/프로젝트 코드 필수 · 출장 규정 준수 확인',
      events: [{ agoMin: 50, from: null, to: 'requested', by: 'corp', memo: '기업 담당자 요청 접수 — 영업시간 외 → 다음 영업일 09:00 알림·SLA 시작' }]
    }),
    mkReq({
      id: 'r6', no: 'BSP-20261225-0006', status: 'quoted', priority: 'normal', channel: 'partner',
      title: '김도윤 외 1명 — 오사카 왕복 (2/12~2/15)', pax: 2, names: '김도윤, 이서아', airlines: ['7C', 'OA'], gds: 'MANUAL',
      routeTxt: 'ICN ⇄ KIX · 7C1302 / 7C1303 · 2/12~2/15', agoMin: 140, quoteValidMin: 740,
      fare: 1040000, tax: 180000, fee: 30000,
      events: [
        { agoMin: 140, from: null, to: 'requested', by: 'partner', memo: '발권 요청 접수' },
        { agoMin: 95, from: 'requested', to: 'fare_review', by: 'staff', memo: '운임 확인 시작' },
        { agoMin: 60, from: 'fare_review', to: 'quoted', by: 'staff', memo: '운임 1,040,000 + 세금 180,000 + 수수료 30,000 · 유효 12시간' }
      ]
    }),
    mkReq({
      id: 'r5', no: 'BSP-20261222-0005', status: 'held', priority: 'normal', channel: 'partner',
      title: '정하린 외 3명 — 후쿠오카 3박4일', pax: 4, names: '정하린 외 3명', airlines: ['7C'], gds: 'MANUAL',
      routeTxt: 'ICN → FUK · 7C1402 · 1/9 08:15', agoMin: 4300,
      fare: 870000, tax: 95000, fee: 25000, hold: 990000,
      events: [
        { agoMin: 4300, from: null, to: 'requested', by: 'partner', memo: '발권 요청 접수' },
        { agoMin: 4200, from: 'requested', to: 'fare_review', by: 'staff', memo: '운임 확인 시작' },
        { agoMin: 4210, from: 'fare_review', to: 'quoted', by: 'staff', memo: '견적 990,000원' },
        { agoMin: 4180, from: 'quoted', to: 'held', by: 'partner', memo: '견적 승인 → 예치금 홀드 −990,000원' }
      ]
    }),
    mkReq({
      id: 'r4', no: 'BSP-20261220-0004', status: 'held', priority: 'normal', channel: 'partner',
      title: '최은우 외 5명 — 다낭 5박6일 단체', pax: 6, names: '최은우 외 5명', airlines: ['VJ'], gds: 'MANUAL',
      routeTxt: 'ICN → DAD · VJ975 · 1/20 22:10', agoMin: 7200,
      fare: 2580000, tax: 155000, fee: 60000, hold: 2795000,
      events: [
        { agoMin: 7200, from: null, to: 'requested', by: 'partner', memo: '발권 요청 접수' },
        { agoMin: 7100, from: 'requested', to: 'fare_review', by: 'staff', memo: '운임 확인 시작' },
        { agoMin: 7060, from: 'fare_review', to: 'quoted', by: 'staff', memo: '견적 2,795,000원' },
        { agoMin: 7050, from: 'quoted', to: 'held', by: 'partner', memo: '견적 승인 → 예치금 홀드 −2,795,000원' }
      ]
    }),
    mkReq({
      id: 'r3', no: 'BSP-20261216-0004', status: 'refund_requested', priority: 'normal', channel: 'partner',
      title: '한지민 외 1명 — 푸껫 4박5일', pax: 2, names: '한지민, 오세훈', airlines: ['7C'], gds: 'MANUAL',
      routeTxt: 'ICN → HKT · 7C2203 · 2/3 19:40', agoMin: 12900,
      fare: 1010000, tax: 120000, fee: 50000, pnr: 'Q8M3ZP', tickets: ['7C 098-2411 3091', '7C 098-2411 3092'],
      events: [
        { agoMin: 12900, from: null, to: 'requested', by: 'partner', memo: '발권 요청 접수' },
        { agoMin: 12700, from: 'quoted', to: 'held', by: 'partner', memo: '견적 승인 → 홀드' },
        { agoMin: 12600, from: 'held', to: 'ticketed', by: 'staff', memo: '발권 완료 · PNR Q8M3ZP' },
        { agoMin: 600, from: 'ticketed', to: 'refund_requested', by: 'partner', memo: '고객 사정으로 환불 요청' }
      ]
    }),
    mkReq({
      id: 'r2', no: 'BSP-20261215-0003', status: 'reissue_requested', priority: 'normal', channel: 'partner',
      title: '윤서진 — 도쿄 출장 귀국일 변경', pax: 1, names: '윤서진', airlines: ['KE'], gds: 'MANUAL',
      routeTxt: 'GMP → HND · KE2101 · 12/28 09:05 (귀국 1/2 → 1/4 변경)', agoMin: 13500,
      fare: 640000, tax: 75000, fee: 25000, pnr: 'H2N6KD', tickets: ['180-2233 4411'],
      events: [
        { agoMin: 13500, from: null, to: 'requested', by: 'partner', memo: '발권 요청 접수' },
        { agoMin: 13300, from: 'quoted', to: 'held', by: 'partner', memo: '견적 승인 → 홀드' },
        { agoMin: 13200, from: 'held', to: 'ticketed', by: 'staff', memo: '발권 완료 · PNR H2N6KD' },
        { agoMin: 300, from: 'ticketed', to: 'reissue_requested', by: 'partner', memo: '귀국일 1/2 → 1/4 변경 요청' }
      ]
    }),
    mkReq({
      id: 'r1', no: 'BSP-20261208-0002', status: 'ticketed', priority: 'normal', channel: 'partner',
      title: '서유나 외 3명 — 오사카 2박3일', pax: 4, names: '서유나 외 3명', airlines: ['7C'], gds: 'MANUAL',
      routeTxt: 'ICN → KIX · 7C1302 · 12/20 08:40', agoMin: 23000,
      fare: 860000, tax: 70000, fee: 25000, pnr: 'R5T8WC', tickets: ['7C 098-2411 2087', '7C 098-2411 2088', '7C 098-2411 2089', '7C 098-2411 2090'],
      events: [
        { agoMin: 23000, from: null, to: 'requested', by: 'partner', memo: '발권 요청 접수' },
        { agoMin: 22800, from: 'quoted', to: 'held', by: 'partner', memo: '견적 승인 → 홀드 −955,000원' },
        { agoMin: 22700, from: 'held', to: 'ticketed', by: 'staff', memo: '발권 완료 · hold_release + ticket_charge + fee_charge' }
      ]
    }),
    mkReq({
      id: 'r0', no: 'BSP-20261201-0001', status: 'ticketed', priority: 'normal', channel: 'partner',
      title: '김서연 외 3명 — 도쿄 3박4일', pax: 4, names: '김서연 외 3명', airlines: ['KE'], gds: 'MANUAL',
      routeTxt: 'ICN → NRT · KE703 · 12/18 09:20', agoMin: 34000,
      fare: 1150000, tax: 90000, fee: 30000, pnr: 'K7X2QP', tickets: ['180-1122 3344', '180-1122 3345', '180-1122 3346', '180-1122 3347'],
      events: [
        { agoMin: 34000, from: null, to: 'requested', by: 'partner', memo: '발권 요청 접수' },
        { agoMin: 33800, from: 'quoted', to: 'held', by: 'partner', memo: '견적 승인 → 홀드 −1,270,000원' },
        { agoMin: 33700, from: 'held', to: 'ticketed', by: 'staff', memo: '발권 완료 · PNR K7X2QP' }
      ]
    }),
    mkReq({
      id: 'rm1', no: 'BSP-20261124-0001', status: 'refund_settled', priority: 'normal', channel: 'partner',
      title: '강민수 외 1명 — 후쿠오카 2박3일', pax: 2, names: '강민수, 이하은', airlines: ['KE'], gds: 'MANUAL',
      routeTxt: 'PUS → FUK · KE2133 · 12/6 10:10', agoMin: 46000,
      fare: 560000, tax: 40000, fee: 20000, pnr: 'M3Q7VD', tickets: ['180-5566 7788', '180-5566 7789'],
      refundAmount: 450000, refundFee: 20000,
      events: [
        { agoMin: 46000, from: null, to: 'requested', by: 'partner', memo: '발권 요청 접수' },
        { agoMin: 45000, from: 'held', to: 'ticketed', by: 'staff', memo: '발권 완료' },
        { agoMin: 20000, from: 'ticketed', to: 'refund_requested', by: 'partner', memo: '항공편 스케줄 변경으로 환불 요청' },
        { agoMin: 19000, from: 'refund_requested', to: 'airline_refund_pending', by: 'staff', memo: '항공사 환불 신청' },
        { agoMin: 15000, from: 'airline_refund_pending', to: 'airline_refunded', by: 'staff', memo: '항공사 환불 수령 450,000원' },
        { agoMin: 14500, from: 'airline_refunded', to: 'refund_settled', by: 'staff', memo: '환불 정산 완료 · refund_paid +450,000 / fee_charge −20,000' }
      ]
    }),
    mkReq({
      id: 'r9', no: 'BSP-20261207-0001', status: 'rejected', priority: 'normal', channel: 'partner',
      title: '이채원 — 타이베이 비즈니스 왕복', pax: 1, names: '이채원', airlines: ['BR'], gds: 'MANUAL',
      routeTxt: 'ICN ⇄ TPE · BR159 · 1/22', agoMin: 25000, fare: 0, tax: 0, fee: 0,
      events: [
        { agoMin: 25000, from: null, to: 'requested', by: 'partner', memo: '발권 요청 접수' },
        { agoMin: 24900, from: 'quoted', to: 'rejected', by: 'staff', memo: '비즈니스 운임 없음 — 이코노미 재견적 요청' }
      ]
    }),
    mkReq({
      id: 'r10', no: 'BSP-20261206-0001', status: 'expired', priority: 'normal', channel: 'partner',
      title: '조하늘 외 1명 — 타이베이 3박4일', pax: 2, names: '조하늘, 임도윤', airlines: ['BR'], gds: 'MANUAL',
      routeTxt: 'ICN → TPE · BR159 · 1/22 08:50', agoMin: 26000, fare: 720000, tax: 90000, fee: 30000,
      events: [
        { agoMin: 26000, from: null, to: 'requested', by: 'partner', memo: '발권 요청 접수' },
        { agoMin: 25900, from: 'fare_review', to: 'quoted', by: 'staff', memo: '견적 840,000원' },
        { agoMin: 24500, from: 'quoted', to: 'expired', by: 'auto', memo: '견적 유효기간 경과 → 자동 만료' }
      ]
    }),
    mkReq({
      id: 'r11', no: 'BSP-20261205-0001', status: 'cancelled', priority: 'normal', channel: 'partner',
      title: '백서아 외 1명 — 싱가포르 4박5일', pax: 2, names: '백서아, 정시우', airlines: ['SQ'], gds: 'MANUAL',
      routeTxt: 'ICN → SIN · SQ607 · 1/28 09:10', agoMin: 27000, fare: 1180000, tax: 150000, fee: 40000,
      events: [
        { agoMin: 27000, from: null, to: 'requested', by: 'partner', memo: '발권 요청 접수' },
        { agoMin: 26800, from: 'quoted', to: 'held', by: 'partner', memo: '견적 승인 → 홀드 −1,370,000원' },
        { agoMin: 26700, from: 'held', to: 'cancelled', by: 'partner', memo: '고객 일정 취소 → 홀드 해제' }
      ]
    })
  ];

  /* ADM 샘플 — pbdOffset(오늘 기준 일수) 로 D-day 계산 */
  D.adms = [
    { id: 'a1', no: 'ADM-20261225-0001', type: 'ADM', airline: 'KE', admNo: 'KE-ADM-2601-7781', amount: 1250000, raw: 'USD 900', receivedOffset: -7, pbdOffset: 3, pbd: 'pending', settle: 'reserved', evidence: 'bsp/AGT-KR001/BSP-20261201-0001/adm-ke-7781.pdf', reqNo: 'BSP-20261201-0001', desc: '운임 규정 위반(노쇼) ADM', assignee: '발권담당' },
    { id: 'a2', no: 'ADM-20261224-0002', type: 'AGENCY_FINE', airline: 'OZ', admNo: 'OZ-FINE-2612-031', amount: 320000, raw: '', receivedOffset: -1, pbdOffset: 7, pbd: 'pending', settle: 'pending', evidence: 'bsp/AGT-KR001/BSP-20261208-0002/oz-fine-031.pdf', reqNo: 'BSP-20261208-0002', desc: 'PTC 오기재 벌금', assignee: '발권담당' },
    { id: 'a3', no: 'ADM-20261225-0003', type: 'ADMIN_FEE', airline: '7C', admNo: '7C-AF-2612-500', amount: 60000, raw: '', receivedOffset: 0, pbdOffset: 1, pbd: 'pending', settle: 'pending', evidence: '', reqNo: 'BSP-20261216-0004', desc: '리이슈 어드민 피 (증빙 미첨부 — 상계 불가)', assignee: '발권담당' },
    { id: 'a4', no: 'ADM-20261225-0004', type: 'ADM', airline: 'JL', admNo: 'JL-ADM-2612-144', amount: 480000, raw: 'JPY 52,000', receivedOffset: -4, pbdOffset: 0, pbd: 'disputed', settle: 'disputed', evidence: 'bsp/AGT-KR001/BSP-20261215-0003/jl-adm-144.pdf', reqNo: 'BSP-20261215-0003', desc: '승객 이름 변경 미반영 — 이의제기 진행', assignee: '발권담당', disputeNote: '이름 변경 PNR 반영 확인 요청 — 항공사 답변 대기' },
    { id: 'a5', no: 'ADM-20261219-0005', type: 'ADM', airline: 'CA', admNo: 'CA-ADM-2612-067', amount: 2100000, raw: 'CNY 10,800', receivedOffset: -18, pbdOffset: -5, pbd: 'lapsed', settle: 'pending', evidence: 'bsp/AGT-KR001/BSP-20261201-0001/ca-adm-067.pdf', reqNo: 'BSP-20261201-0001', desc: '환불 후 미탑승 처리 누락', assignee: '발권담당' },
    { id: 'a6', no: 'ADM-20261221-0006', type: 'CHARGEBACK', airline: '—', admNo: 'CB-261221-01', amount: 150000, raw: '', receivedOffset: -4, pbdOffset: null, pbd: 'not_required', settle: 'deducted', evidence: 'bsp/AGT-KR001/chargeback/cb-261221-01.pdf', reqNo: 'BSP-20261208-0002', desc: '카드 결제 취소(차지백)', assignee: '발권담당' },
    { id: 'a7', no: 'ADM-20261220-0007', type: 'ADM', airline: 'VJ', admNo: 'VJ-ADM-2612-210', amount: 740000, raw: 'USD 530', receivedOffset: -5, pbdOffset: 6, pbd: 'pending', settle: 'waived', evidence: 'bsp/AGT-KR001/BSP-20261220-0004/vj-adm-210.pdf', reqNo: 'BSP-20261220-0004', desc: '좌석 변경 후 노쇼 — 항공사 면제 확인', assignee: '발권담당' }
  ];

  /* 리포트 샘플 */
  D.reports = {
    partner: {
      title: '파트너별 월 발권 실적', cols: ['파트너', '건수', '탑승객', '판매액', '수수료', 'ADM', '환불', '원가', '마진'],
      rows: [
        { ym: '2026-12', name: '하늘길여행사 (샘플)', code: 'AGT-KR001', mine: true, cnt: 7, pax: 22, gross: 11430000, fee: 185000, adm: 2770000, refund: 450000, cost: 10180000 },
        { ym: '2026-12', name: '별빛투어 (샘플)', code: 'AGT-KR014', cnt: 4, pax: 11, gross: 6240000, fee: 98000, adm: 320000, refund: 0, cost: 5420000 },
        { ym: '2026-12', name: '사쿠라트래블 (샘플)', code: 'AGT-JP003', cnt: 3, pax: 7, gross: 3980000, fee: 72000, adm: 0, refund: 120000, cost: 3460000 },
        { ym: '2026-12', name: '메콩투어 (샘플)', code: 'LND-VN002', cnt: 2, pax: 9, gross: 2950000, fee: 45000, adm: 480000, refund: 0, cost: 2560000 },
        { ym: '2026-11', name: '하늘길여행사 (샘플)', code: 'AGT-KR001', mine: true, cnt: 3, pax: 6, gross: 2140000, fee: 40000, adm: 0, refund: 0, cost: 1920000 },
        { ym: '2026-11', name: '별빛투어 (샘플)', code: 'AGT-KR014', cnt: 5, pax: 12, gross: 7480000, fee: 120000, adm: 150000, refund: 0, cost: 6390000 }
      ]
    },
    corp: {
      title: '기업별 월 출장 실적', cols: ['기업', '부서', '프로젝트', '건수', '탑승객', '사용액', '한도', '원가'],
      rows: [
        { ym: '2026-12', name: '㈜한빛물산 (샘플)', dept: '영업1팀', project: 'PRJ-2701', cnt: 3, pax: 5, gross: 4150000, limit: 8000000, cost: 3640000 },
        { ym: '2026-12', name: '㈜다온테크 (샘플)', dept: '개발팀', project: 'PRJ-2607', cnt: 2, pax: 2, gross: 1680000, limit: 5000000, cost: 1510000 },
        { ym: '2026-12', name: '㈜한빛물산 (샘플)', dept: '임원실', project: 'PRJ-2702', cnt: 1, pax: 1, gross: 1420000, limit: 8000000, cost: 1270000 },
        { ym: '2026-11', name: '㈜다온테크 (샘플)', dept: '개발팀', project: 'PRJ-2607', cnt: 2, pax: 3, gross: 2340000, limit: 5000000, cost: 2110000 }
      ]
    },
    airline: {
      title: '항공사별 월 발권 실적 (VI 추적)', cols: ['항공사', '건수', '구간', '탑승객', '판매액', '원가', '마진'],
      rows: [
        { ym: '2026-12', code: 'KE', cnt: 3, seg: 6, pax: 8, gross: 4120000, cost: 3690000 },
        { ym: '2026-12', code: '7C', cnt: 4, seg: 7, pax: 9, gross: 3480000, cost: 3090000 },
        { ym: '2026-12', code: 'VJ', cnt: 2, seg: 4, pax: 7, gross: 2795000, cost: 2460000 },
        { ym: '2026-12', code: 'OZ', cnt: 2, seg: 4, pax: 4, gross: 1960000, cost: 1720000 },
        { ym: '2026-12', code: 'TG', cnt: 1, seg: 2, pax: 2, gross: 1240000, cost: 1080000 },
        { ym: '2026-12', code: 'JL', cnt: 1, seg: 2, pax: 1, gross: 980000, cost: 860000 },
        { ym: '2026-11', code: 'KE', cnt: 2, seg: 4, pax: 4, gross: 2180000, cost: 1940000 },
        { ym: '2026-11', code: '7C', cnt: 3, seg: 5, pax: 6, gross: 2940000, cost: 2610000 }
      ]
    },
    adm: {
      title: 'ADM 현황', cols: ['ADM 번호', '유형', '항공사', '금액', 'PBD 마감', 'PBD 상태', '정산 상태'],
      rows: []   // 렌더 시 D.adms 로 채움
    },
    fee: {
      title: '수수료 매출', cols: ['월', 'TASF', '발권 수수료', '재발행 수수료', '환불 수수료', '기업 처리', '합계'],
      rows: [
        { ym: '2026-12', tasf: 120000, issue: 145000, reissue: 40000, refund: 20000, corp: 60000 },
        { ym: '2026-11', tasf: 86000, issue: 100000, reissue: 20000, refund: 20000, corp: 30000 }
      ]
    }
  };

  /* ------------------------------------------------------------- 상태(state) */
  var S = {
    walletTab: 'ledger', ledgerType: 'all', ledgerPage: 1, ledgerPageSize: 8,
    reqFilter: 'all', reqSearch: '', reqSel: 'r6',
    deskSel: 'r8', deskFilter: 'open',
    admFilter: 'all',
    repTab: 'partner', repMonth: '2026-12',
    view: 'partner', tab: 'bsp-wallet',
    newReq: null
  };

  function isAdminView() { return document.body.getAttribute('data-view') === 'admin'; }

  /* ---------------------------------------------------------- 지갑 계산 */
  function walletCalc() {
    var cash = 0, held = 0, monthUse = 0;
    var ym = new Date().toISOString().slice(0, 7);
    for (var i = 0; i < D.ledger.length; i++) {
      var l = D.ledger[i];
      cash += Number(l.amount) || 0;
      if (l.type === 'hold' || l.type === 'hold_release' || l.type === 'adm_reserve' || l.type === 'adm_release') held += Number(l.amount) || 0;
      if ((l.type === 'ticket_charge' || l.type === 'fee_charge') && String(l.at).slice(0, 7) === ym) monthUse += Math.abs(Number(l.amount) || 0);
    }
    held = Math.max(0, -held);
    var w = D.wallet;
    var active = w.status === 'active';
    var credit = (active && w.postpaid_enabled) ? Number(w.credit_limit_krw) || 0 : 0;
    var bondValid = w.bond_limit_krw > 0 && (!w.bond_expires_at || new Date(w.bond_expires_at + 'T23:59:59') >= NOW);
    var bond = (active && bondValid) ? Number(w.bond_limit_krw) || 0 : 0;
    return { cash: cash, held: held, credit: credit, bond: bond, available: cash + credit + bond, monthUse: monthUse, bondValid: bondValid };
  }
  function shortMsg(need) {
    var w = walletCalc();
    if (need <= w.available) return '';
    return '예치금 부족 — 필요 ' + num(need) + '원 / 사용 가능 ' + num(w.available) + '원 (부족 ' + num(need - w.available) + '원) · 입금 후 다시 시도해 주세요';
  }
  function addLedger(type, amount, memo, refType, ref, at) {
    var top = D.ledger.length ? D.ledger[0].balance : 0;
    D.ledger.unshift({ at: at || new Date().toISOString(), type: type, amount: amount, balance: top + amount, memo: memo, refType: refType || 'manual', ref: ref || '', idem: 'demo:' + Date.now() + ':' + Math.random().toString(36).slice(2, 7) });
  }

  /* --------------------------------------------------------------- 모달 */
  function modalOpen(html) {
    var root = el('bspModalRoot');
    if (!root) {
      root = document.createElement('div');
      root.id = 'bspModalRoot';
      document.body.appendChild(root);
    }
    root.innerHTML = '<div class="bsp-modal on" id="bspModal"><div class="bsp-modal-bg" data-bsp-close></div><div class="bsp-modal-sheet" role="dialog" aria-modal="true">' + html + '</div></div>';
    root.setAttribute('data-open', '1');
    try { document.body.classList.add('modal-open'); } catch (e) {}
  }
  function modalClose() {
    var root = el('bspModalRoot');
    if (root) { root.innerHTML = ''; root.removeAttribute('data-open'); }
    try { document.body.classList.remove('modal-open'); } catch (e) {}
  }
  function reqById(id) { for (var i = 0; i < D.reqs.length; i++) if (D.reqs[i].id === id) return D.reqs[i]; return null; }
  function admById(id) { for (var i = 0; i < D.adms.length; i++) if (D.adms[i].id === id) return D.adms[i]; return null; }
  function addEvent(req, from, to, by, memo) { req.events.push({ agoMin: 0, from: from, to: to, by: by || 'staff', memo: memo || '' }); }

  function toast(msg) {
    var t = el('toast');
    if (t) { t.textContent = msg; t.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('on'); }, 3200); }
  }

  /* ================================================================ 공통 조각 */
  function pvBadge() { return '<span class="bsp-pvbadge" title="SQL 초안 실행 전 정적 데모">[ ' + esc(T('bsp.preview', '샘플 프리뷰')) + ' ]</span>'; }
  function pvNote(extra) {
    return '<div class="bsp-pvnote"><b>[' + esc(T('bsp.preview', '샘플 프리뷰')) + ']</b> 이 화면은 <b>bsp_console_phase1.sql</b> 실행 전에도 동작하는 정적 데모입니다. ' +
      (extra || '실제 저장·차감은 대표 승인 후 SQL 실행과 RPC 연결(Phase 1.5)에서 이뤄집니다. 샘플 데이터 · 실DB 0건.') + '</div>';
  }
  function pageHead(eyebrow, title, lead) {
    return '<div class="phead"><div><div class="eyebrow">' + esc(eyebrow) + '</div><h1>' + title + ' ' + pvBadge() + '</h1><p>' + lead + '</p></div></div>';
  }
  function statusChips(counts) {
    var order = [['all', '전체'], ['requested', '요청됨'], ['fare_review', '운임확인'], ['quoted', '견적발송'], ['held', '홀드'], ['ticketed', '발권완료'], ['reissue_requested', '재발행'], ['refund_requested', '환불'], ['rejected', '반려·취소']];
    return order.map(function (o) {
      return '<button type="button" class="bsp-chip' + (S.reqFilter === o[0] ? ' on' : '') + '" data-bsp-act="req-filter" data-f="' + o[0] + '">' + esc(o[1]) + '<span class="n">' + counts[o[0]] + '</span></button>';
    }).join('');
  }
  function reqCounts(list) {
    var c = { all: list.length, requested: 0, fare_review: 0, quoted: 0, held: 0, ticketed: 0, reissue_requested: 0, refund_requested: 0, rejected: 0 };
    list.forEach(function (r) {
      if (c[r.status] != null) c[r.status]++;
      else if (r.status === 'reissued') c.ticketed++;
      else if (r.status.indexOf('refund') >= 0 || r.status.indexOf('airline') >= 0) c.refund_requested++;
      else if (r.status === 'rejected' || r.status === 'cancelled' || r.status === 'expired') c.rejected++;
    });
    return c;
  }
  function matchReqFilter(r, f) {
    if (f === 'all') return true;
    if (f === 'ticketed') return r.status === 'ticketed' || r.status === 'reissued';
    if (f === 'reissue_requested') return r.status === 'reissue_requested' || r.status === 'reissued';
    if (f === 'refund_requested') return ['refund_requested', 'airline_refund_pending', 'airline_refunded', 'refund_settled'].indexOf(r.status) >= 0;
    if (f === 'rejected') return r.status === 'rejected' || r.status === 'cancelled' || r.status === 'expired';
    return r.status === f;
  }
  function timelineHtml(r) {
    if (!r.events || !r.events.length) return '<div class="bsp-empty">이력 없음</div>';
    return '<ul class="bsp-tl">' + r.events.slice().reverse().map(function (e) {
      var d = new Date(NOW.getTime() - (e.agoMin || 0) * 60000);
      return '<li><div><b>' + esc(e.to ? stLabel(e.to) : '접수') + '</b> <small>' + esc(dtText(d)) + ' · ' + esc(e.by || '') + '</small>' +
        (e.memo ? '<div>' + esc(e.memo) + '</div>' : '') + '</div></li>';
    }).join('') + '</ul>';
  }
  function routeRow(r) { return (r.airlines && r.airlines.length ? '<span class="bsp-badge bsp-st-gray">' + r.airlines.map(esc).join(' · ') + '</span> ' : '') + '<span class="bsp-loc">' + esc(r.routeTxt || '') + '</span>'; }

  /* ================================================================ 1) 지갑·원장 */
  function renderWallet() {
    var root = el('bspWalletRoot'); if (!root) return;
    var w = walletCalc();
    var wl = D.wallet;
    var admin = isAdminView();
    var lastDep = null;
    for (var i = 0; i < D.ledger.length; i++) if (D.ledger[i].type === 'deposit') { lastDep = D.ledger[i]; break; }

    var html = pvNote() + pageHead('BSP-01 · WALLET · LEDGER', esc(T('bsp.nav.wallet', '💳 예치금·ADM')),
      '파트너 선불 예치금 원장입니다. 홀드·차감·환불·ADM 유보가 모두 수정 불가 원장(append-only)에 남고, 가용 한도를 넘으면 발권 승인이 자동 차단됩니다.');

    html += '<div class="bsp-subtabs">' +
      '<button type="button" class="bsp-subtab' + (S.tab === 'bsp-wallet' ? ' on' : '') + '" data-bsp-act="go" data-t="bsp-wallet">💳 예치금·원장</button>' +
      '<button type="button" class="bsp-subtab' + (S.tab === 'bsp-adm' ? ' on' : '') + '" data-bsp-act="go" data-t="bsp-adm">⚠️ ADM·PBD</button></div>';

    html += '<div class="bsp-cards">' +
      '<div class="bsp-card"><span class="k">' + esc(T('bsp.wallet.balance', '예치금 잔액')) + '</span><span class="v">' + won(w.cash) + '</span><span class="s">' + (wl.partner_code || '') + ' · ' + esc(wl.partner_name || '') + '</span></div>' +
      '<div class="bsp-card amber"><span class="k">' + esc(T('bsp.wallet.held', '홀드·유보 금액')) + '</span><span class="v">' + won(w.held) + '</span><span class="s">진행 중 발권 홀드 + ADM 유보</span></div>' +
      '<div class="bsp-card ok"><span class="k">' + esc(T('bsp.wallet.available', '사용 가능 한도')) + '</span><span class="v">' + won(w.available) + '</span><span class="s">예치금 + 후불 ' + won(w.credit) + ' + 보증보험 ' + won(w.bond) + '</span></div>' +
      '<div class="bsp-card"><span class="k">' + esc(T('bsp.wallet.monthUse', '이번 달 사용액')) + '</span><span class="v">' + won(w.monthUse) + '</span><span class="s">발권 차감 + 수수료 · 홀드 제외</span></div>' +
      '</div>';

    html += '<div class="bsp-grid2">' +
      '<div class="bsp-sec"><div class="bsp-sec-h"><h2>' + esc(T('bsp.wallet.guide', '입금 안내')) + '</h2><small>계좌는 bsp_settings 에서 마스킹 표시</small></div>' +
        '<div class="bsp-maskbox" id="bspDepositMask">' + esc(D.settings.deposit_display_mask || '등록 후 표시') + '</div>' +
        '<div class="bsp-copyrow" style="margin-top:8px">' +
          '<button type="button" class="bsp-btn sm" data-bsp-act="copy-mask">📋 표시 문구 복사</button>' +
          '<button type="button" class="bsp-btn sm teal" data-bsp-act="deposit-notice">🔔 입금 알림 등록</button>' +
        '</div>' +
        '<div class="bsp-loc" style="margin-top:6px">최근 입금: ' + (lastDep ? esc(dtText(new Date(lastDep.at))) + ' · ' + won(lastDep.amount) : '—') + '</div>' +
        (w.available <= D.settings.low_balance_threshold_krw ? '<div class="bsp-warnbox" style="margin-top:8px">잔액 경고 — 사용 가능 한도 ' + won(w.available) + ' ≤ 기준 ' + won(D.settings.low_balance_threshold_krw) + ' (bsp_low_balance 알림 대상)</div>' : '') +
      '</div>' +
      '<div class="bsp-sec"><div class="bsp-sec-h"><h2>한도·보증보험</h2><small>' + (admin ? '최고관리자 설정' : '설정은 최고관리자만') + '</small></div>' +
        '<div class="bsp-kv">' +
          '<div><dt>후불(여신) 한도</dt><dd>' + won(wl.credit_limit_krw) + (wl.postpaid_enabled ? ' · 후불 허용' : ' · 선불만') + '</dd></div>' +
          '<div><dt>인정 보증보험 한도</dt><dd>' + won(wl.bond_limit_krw) + (wl.bond_limit_krw > 0 ? (w.bondValid ? ' · 유효' : ' · 만기 지남(0 처리)') : '') + '</dd></div>' +
          '<div><dt>보험사·증권번호</dt><dd>' + esc(wl.bond_insurer || '—') + ' ' + esc(wl.bond_no || '') + '</dd></div>' +
          '<div><dt>증권 만기일</dt><dd>' + esc(wl.bond_expires_at || '—') + '</dd></div>' +
          '<div><dt>발권 SLA</dt><dd>일반 ' + D.settings.ticket_sla_hours + 'h · 긴급 ' + D.settings.ticket_sla_emergency_hours + 'h</dd></div>' +
          '<div><dt>Provider</dt><dd>' + esc(D.settings.flight_provider) + ' (ManualProvider)</dd></div>' +
        '</div>' +
        (admin ? '<div class="bsp-actions"><button type="button" class="bsp-btn sm primary" data-bsp-act="open-limits">⚙️ 한도·보증보험 설정</button><button type="button" class="bsp-btn sm" data-bsp-act="open-deposit">💰 입금 확인 등록</button><button type="button" class="bsp-btn sm warn" data-bsp-act="open-adjust">↩️ 반대 기표(정정)</button></div>' : '') +
      '</div>' +
    '</div>';

    /* 원장 이력 */
    var types = [['all', '전체 유형'], ['deposit', '입금'], ['hold', '홀드'], ['ticket_charge', '발권 차감'], ['fee_charge', '수수료'], ['refund_paid', '환불'], ['adm_reserve', 'ADM 유보'], ['adjust_in', '조정']];
    var rows = D.ledger.filter(function (l) { return S.ledgerType === 'all' || l.type === S.ledgerType || (S.ledgerType === 'hold' && (l.type === 'hold' || l.type === 'hold_release')); });
    var pgs = Math.max(1, Math.ceil(rows.length / S.ledgerPageSize));
    if (S.ledgerPage > pgs) S.ledgerPage = pgs;
    var pageRows = rows.slice((S.ledgerPage - 1) * S.ledgerPageSize, S.ledgerPage * S.ledgerPageSize);
    html += '<div class="bsp-sec"><div class="bsp-sec-h"><h2>' + esc(T('bsp.wallet.ledger', '원장 이력')) + '</h2><small>수정 불가(append-only) · 정정은 반대 기표 + reverses_id</small><span class="bsp-sp"></span>' +
      '<select class="bsp-input" style="width:auto;height:34px" id="bspLedgerType" data-bsp-change="ledger-type" aria-label="원장 유형 필터">' +
      types.map(function (t) { return '<option value="' + t[0] + '"' + (S.ledgerType === t[0] ? ' selected' : '') + '>' + t[1] + '</option>'; }).join('') + '</select></div>' +
      '<div class="bsp-list">' + (pageRows.length ? pageRows.map(function (l) {
        var plus = l.amount > 0;
        return '<div class="bsp-row"><div class="bsp-main"><b>' + esc(l.memo || ledLabel(l.type)) + '</b><small>' + esc(dtText(new Date(l.at))) + ' · ' + esc(ledLabel(l.type)) + (l.ref ? ' · ' + esc(l.ref) : '') + '</small></div>' +
          '<span class="bsp-badge bsp-st-' + ({ deposit: 'green', hold: 'orange', hold_release: 'blue', ticket_charge: 'gray', fee_charge: 'gray', refund_paid: 'purple', adm_reserve: 'orange', adm_release: 'blue', adm_debit: 'red', adjust_in: 'green', adjust_out: 'red' }[l.type] || 'gray') + '">' + esc(ledLabel(l.type)) + '</span>' +
          '<span class="bsp-amt ' + (plus ? 'plus' : 'minus') + '">' + (plus ? '+' : '') + num(l.amount) + '원</span>' +
          '<span class="bsp-loc" style="min-width:92px;text-align:right">잔액 ' + num(l.balance) + '원</span></div>';
      }).join('') : '<div class="bsp-empty">원장 이력이 없습니다.</div>') + '</div>' +
      '<div class="bsp-copyrow" style="margin-top:8px;justify-content:flex-end"><span class="bsp-loc">' + rows.length + '건 · ' + S.ledgerPage + ' / ' + pgs + '</span>' +
      '<button type="button" class="bsp-btn sm" data-bsp-act="ledger-prev"' + (S.ledgerPage <= 1 ? ' disabled' : '') + '>‹ 이전</button>' +
      '<button type="button" class="bsp-btn sm" data-bsp-act="ledger-next"' + (S.ledgerPage >= pgs ? ' disabled' : '') + '>다음 ›</button></div></div>';

    root.innerHTML = '<div class="bsp-wrap">' + html + '</div>';
  }

  /* ================================================================ 2) ADM */
  function admDday(a) { return a.pbdOffset == null ? { t: '—', c: 'na' } : dDay(a.pbdOffset); }
  function admOffsetTxt(o) {
    var d = new Date(NOW.getTime() + (o || 0) * 86400000);
    return new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', month: '2-digit', day: '2-digit' }).format(d).replace(/\. ?/g, '/').replace(/\/$/, '');
  }
  function renderAdm() {
    var root = el('bspAdmRoot'); if (!root) return;
    var admin = isAdminView();
    var filters = [['all', '전체'], ['urgent', '기한 임박(D-3 이내)'], ['pending', '미처리'], ['reserved', '유보'], ['disputed', '분쟁'], ['done', '상계·면제']];
    var list = D.adms.filter(function (a) {
      if (S.admFilter === 'urgent') return a.pbdOffset != null && a.pbdOffset >= 0 && a.pbdOffset <= 3 && a.pbd !== 'not_required' && a.settle !== 'deducted' && a.settle !== 'waived';
      if (S.admFilter === 'pending') return a.settle === 'pending' || a.settle === 'disputed';
      if (S.admFilter === 'reserved') return a.settle === 'reserved';
      if (S.admFilter === 'disputed') return a.pbd === 'disputed' || a.settle === 'disputed';
      if (S.admFilter === 'done') return a.settle === 'deducted' || a.settle === 'waived';
      return true;
    });
    var dueN = D.adms.filter(function (a) { return a.pbdOffset != null && a.pbdOffset >= 0 && a.pbdOffset <= 3 && a.pbd !== 'not_required' && a.settle !== 'deducted' && a.settle !== 'waived'; }).length;
    var pend = D.adms.filter(function (a) { return a.settle === 'pending' || a.settle === 'disputed'; }).reduce(function (s, a) { return s + a.amount; }, 0);

    var html = pvNote('ADM 유보·상계·면제는 같은 원장에 기록됩니다. 상계는 증빙 파일이 없으면 거부됩니다(AC-09).') +
      pageHead('BSP-03 · ADM · PBD D-DAY', '⚠️ ' + esc(T('bsp.adm.title', 'ADM·PBD 트래커')), '항공사 ADM·벌금·Admin Fee·차지백을 증빙과 함께 추적합니다. PBD 마감 D-7/D-3/D-1/D-day 알림, 기한 경과 lapsed 배지, 유보→상계(순변동 0)/면제 흐름.') +
      '<div class="bsp-subtabs"><button type="button" class="bsp-subtab" data-bsp-act="go" data-t="bsp-wallet">💳 예치금·원장</button>' +
      '<button type="button" class="bsp-subtab on" data-bsp-act="go" data-t="bsp-adm">⚠️ ADM·PBD</button></div>' +
      '<div class="bsp-cards">' +
      '<div class="bsp-card"><span class="k">이번 달 ADM</span><span class="v">' + won(D.adms.reduce(function (s, a) { return s + a.amount; }, 0)) + '</span><span class="s">' + D.adms.length + '건 (샘플)</span></div>' +
      '<div class="bsp-card amber"><span class="k">기한 임박 (D-3 이내)</span><span class="v">' + dueN + '건</span><span class="s">D-7 / D-3 / D-1 / D-day 알림</span></div>' +
      '<div class="bsp-card warn"><span class="k">미처리·분쟁 금액</span><span class="v">' + won(pend) + '</span><span class="s">유보 전 · 이의제기 중 포함</span></div>' +
      '<div class="bsp-card"><span class="k">기한 경과</span><span class="v">' + D.adms.filter(function (a) { return a.pbd === 'lapsed'; }).length + '건</span><span class="s">bsp_pbd_tick → lapsed</span></div>' +
      '</div>' +
      '<div class="bsp-sec"><div class="bsp-sec-h"><h2>ADM 목록</h2><small>D-day 는 pbd_deadline 기준</small><span class="bsp-sp"></span>' +
      (admin ? '<button type="button" class="bsp-btn sm primary" data-bsp-act="open-adm-new">＋ ADM 등록</button>' : '') + '</div>' +
      '<div class="bsp-filters">' + filters.map(function (f) { return '<button type="button" class="bsp-chip' + (S.admFilter === f[0] ? ' on' : '') + '" data-bsp-act="adm-filter" data-f="' + f[0] + '">' + f[1] + '</button>'; }).join('') + '</div>' +
      '<div class="bsp-list">' + (list.length ? list.map(function (a) {
        var dd = admDday(a);
        var ev = a.evidence ? '<button type="button" class="bsp-btn sm" data-bsp-act="adm-evidence" data-id="' + a.id + '">📎 증빙</button>' : '<span class="bsp-badge bsp-st-red">증빙 없음</span>';
        var acts = '';
        if (a.settle === 'pending' && !admin) acts += '<button type="button" class="bsp-btn sm warn" data-bsp-act="adm-dispute" data-id="' + a.id + '">✍️ ' + esc(T('bsp.adm.dispute', '이의제기')) + '</button>';
        if (admin) {
          if (a.settle === 'pending') acts += '<button type="button" class="bsp-btn sm primary" data-bsp-act="adm-reserve" data-id="' + a.id + '">' + esc(T('bsp.adm.reserve', '유보')) + '</button>';
          if (a.settle === 'reserved') acts += '<button type="button" class="bsp-btn sm ok" data-bsp-act="adm-deduct" data-id="' + a.id + '"' + (a.evidence ? '' : ' disabled title="증빙 없음 — 상계 불가"') + '>' + esc(T('bsp.adm.deduct', '상계')) + '</button><button type="button" class="bsp-btn sm" data-bsp-act="adm-waive" data-id="' + a.id + '">' + esc(T('bsp.adm.waive', '면제')) + '</button>';
        }
        acts += '<button type="button" class="bsp-btn sm" data-bsp-act="adm-notice" data-id="' + a.id + '">📄 상계 통지서</button>';
        return '<div class="bsp-row" style="flex-wrap:wrap"><div class="bsp-main" style="flex:1 1 240px">' +
          '<b>' + esc(a.no) + ' · ' + esc(ADM_TYPE_KO[a.type] || a.type) + ' · ' + esc(a.airline) + '</b>' +
          '<small>' + esc(a.desc || '') + ' · ' + esc(a.reqNo || '—') + (a.admNo ? ' · ADM ' + esc(a.admNo) : '') + '</small>' +
          '<small>수신 ' + admOffsetTxt(a.receivedOffset) + ' · PBD ' + (a.pbdOffset == null ? '대상 아님' : admOffsetTxt(a.pbdOffset)) + ' · ' + esc(PBD_KO[a.pbd] || a.pbd) + ' / ' + esc(SETTLE_KO[a.settle] || a.settle) + '</small>' +
          '<div class="bsp-actions">' + ev + acts + '</div></div>' +
          '<span class="bsp-dday ' + dd.c + '" title="PBD D-day">' + esc(dd.t) + '</span>' +
          '<span class="bsp-amt">' + num(a.amount) + '원</span>' +
          (a.raw ? '<span class="bsp-loc">' + esc(a.raw) + '</span>' : '') + '</div>';
      }).join('') : '<div class="bsp-empty">조건에 맞는 ADM 이 없습니다.</div>') + '</div></div>' +
      '<div class="bsp-infobox">PBD 마감일 자동 계산 규칙은 <b>bsp_settings.pbd_rules</b> 에서 설정합니다 — <b>[입력 필요]</b> 항공사·유형별 일수 (예: <code>{"default_days":14,"by_airline":{"KE":10},"by_type":{"AGENCY_FINE":7}}</code>). 설정 전에는 수동 입력 필수.</div>';

    root.innerHTML = '<div class="bsp-wrap">' + html + '</div>';
  }

  /* ================================================================ 3) 리포트 */
  function reportRows() {
    var t = S.repTab;
    if (t === 'adm') {
      return D.adms.map(function (a) {
        return { ym: '2026-12', no: a.no, type: ADM_TYPE_KO[a.type] || a.type, airline: a.airline, amount: a.amount, pbd: a.pbdOffset == null ? '—' : admOffsetTxt(a.pbdOffset), pbdStatus: PBD_KO[a.pbd] || a.pbd, settle: SETTLE_KO[a.settle] || a.settle };
      });
    }
    return D.reports[t].rows.filter(function (r) { return S.repMonth === 'all' || r.ym === S.repMonth; });
  }
  function reportMatrix() {
    var t = S.repTab, admin = isAdminView();
    var R = D.reports[t];
    if (t === 'adm') {
      var head = ['ADM 번호', '유형', '항공사', '금액', 'PBD 마감', 'PBD 상태', '정산 상태'];
      var rows = reportRows().map(function (r) { return [r.no, r.type, r.airline, r.amount, r.pbd, r.pbdStatus, r.settle]; });
      return { head: head, rows: rows, numCols: [3] };
    }
    if (t === 'partner') {
      var head2 = ['파트너', '코드', '건수', '탑승객', '판매액', '수수료', 'ADM', '환불'];
      if (admin) head2 = head2.concat(['원가', '마진']);
      var rows2 = reportRows().filter(function (r) { return admin || r.mine; }).map(function (r) {
        var row = [r.name, r.code, r.cnt, r.pax, r.gross, r.fee, r.adm, r.refund];
        if (admin) row = row.concat([r.cost, r.gross - r.cost]);
        return row;
      });
      return { head: head2, rows: rows2, numCols: [2, 3, 4, 5, 6, 7, 8, 9] };
    }
    if (t === 'corp') {
      var head3 = ['기업', '부서', '프로젝트', '건수', '탑승객', '사용액', '한도'];
      if (admin) head3 = head3.concat(['원가']);
      var rows3 = reportRows().map(function (r) {
        var row = [r.name, r.dept, r.project, r.cnt, r.pax, r.gross, r.limit];
        if (admin) row = row.concat([r.cost]);
        return row;
      });
      return { head: head3, rows: rows3, numCols: [3, 4, 5, 6, 7] };
    }
    if (t === 'airline') {
      var head4 = ['항공사', '건수', '구간', '탑승객', '판매액'];
      if (admin) head4 = head4.concat(['원가', '마진']);
      var rows4 = reportRows().map(function (r) {
        var row = [r.code, r.cnt, r.seg, r.pax, r.gross];
        if (admin) row = row.concat([r.cost, r.gross - r.cost]);
        return row;
      });
      return { head: head4, rows: rows4, numCols: [1, 2, 3, 4, 5, 6] };
    }
    /* fee */
    var rows5 = reportRows().map(function (r) { return [r.ym, r.tasf, r.issue, r.reissue, r.refund, r.corp, r.tasf + r.issue + r.reissue + r.refund + r.corp]; });
    return { head: ['월', 'TASF', '발권 수수료', '재발행 수수료', '환불 수수료', '기업 처리', '합계'], rows: rows5, numCols: [1, 2, 3, 4, 5, 6] };
  }
  function renderReports() {
    var root = el('bspReportsRoot'); if (!root) return;
    var admin = isAdminView();
    var tabs = [['partner', '파트너별'], ['corp', '기업별'], ['airline', '항공사별(VI)'], ['adm', 'ADM 현황'], ['fee', '수수료 매출']];
    var m = reportMatrix();
    var html = pvNote('파트너·기업 리포트에는 원가(cost_krw)·도매 입금가는 절대 포함되지 않습니다(AC-14). 관리자 뷰에서만 원가 열이 추가됩니다.') +
      pageHead('BSP-05 · REPORTS · CSV', '📊 ' + esc(T('bsp.report.title', '수수료·정산 리포트')), '파트너·기업·항공사별 월 발권 실적과 ADM·수수료 매출. CSV 다운로드는 UTF-8 BOM 으로 Excel 한글 깨짐을 막습니다.') +
      '<div class="bsp-sec"><div class="bsp-sec-h"><h2>' + esc(D.reports[S.repTab].title) + '</h2><small>' + (admin ? '원가 열 포함 (최고관리자·발권 담당)' : '파트너 뷰 — 본인 행만 · 원가 열 없음') + '</small><span class="bsp-sp"></span>' +
      '<select class="bsp-input" style="width:auto;height:34px" data-bsp-change="rep-month" aria-label="월 필터"><option value="2026-12"' + (S.repMonth === '2026-12' ? ' selected' : '') + '>2026-12</option><option value="all"' + (S.repMonth === 'all' ? ' selected' : '') + '>전체 월</option></select>' +
      '<button type="button" class="bsp-btn sm primary" data-bsp-act="csv">⬇️ ' + esc(T('bsp.report.csv', 'CSV 다운로드')) + '</button></div>' +
      '<div class="bsp-subtabs">' + tabs.map(function (t) { return '<button type="button" class="bsp-subtab' + (S.repTab === t[0] ? ' on' : '') + '" data-bsp-act="rep-tab" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' +
      '<div class="bsp-scroll" style="margin-top:10px"><table class="bsp-table" id="bspReportTable"><thead><tr>' + m.head.map(function (h, i) { return '<th' + (m.numCols.indexOf(i) >= 0 ? ' class="num"' : '') + '>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      (m.rows.length ? m.rows.map(function (r) {
        return '<tr>' + r.map(function (c, i) {
          if (typeof c === 'number') return '<td class="num">' + num(c) + '</td>';
          return '<td' + (m.numCols.indexOf(i) >= 0 ? ' class="num"' : '') + '>' + esc(c) + '</td>';
        }).join('') + '</tr>';
      }).join('') : '<tr><td colspan="' + m.head.length + '" style="text-align:center;color:var(--muted)">데이터 없음</td></tr>') +
      '</tbody></table></div>' +
      '<div class="bsp-loc" style="margin-top:6px">' + (S.repTab === 'adm' ? 'ADM 현황은 실시간 ADM 트래커와 같은 원본입니다.' : (S.repTab === 'fee' ? 'TASF · 건당 수수료 합계 — 요율은 bsp_fee_schedules [입력 필요].' : '다운로드 이력은 erp_audit_log 에 기록됩니다.')) + '</div></div>' +
      '<div class="bsp-infobox">수수료율·TASF 기준은 <b>bsp_fee_schedules</b> 에 등록합니다 — 현재 샘플: TASF 1.5% · 발권 수수료 15,000원(파트너)/25,000원(기본) · 재발행 20,000원 · 환불 20,000원. <b>[입력 필요]</b></div>';
    root.innerHTML = '<div class="bsp-wrap">' + html + '</div>';
  }
  function csvDown(filename, head, rows) {
    var lines = [head].concat(rows).map(function (r) {
      return r.map(function (c) {
        var s = String(c == null ? '' : c);
        return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
      }).join(',');
    }).join('\r\n');
    var blob = new Blob(['\uFEFF' + lines], { type: 'text/csv;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = filename; a.style.display = 'none';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); if (a.parentNode) a.parentNode.removeChild(a); }, 500);
    return lines;
  }

  /* ================================================================ 4) 내 발권 내역 */
  function renderTickets() {
    var root = el('bspTicketsRoot'); if (!root) return;
    var admin = isAdminView();
    var all = D.reqs.slice();
    var counts = reqCounts(all);
    var list = all.filter(function (r) {
      if (!matchReqFilter(r, S.reqFilter)) return false;
      var q = S.reqSearch.trim().toLowerCase();
      if (!q) return true;
      return [r.no, r.pnr || '', r.title, r.names || ''].join(' ').toLowerCase().indexOf(q) >= 0;
    });
    var html = pvNote('요청·승인·취소 버튼은 샘플 상태 안에서 동작합니다(실DB 저장 0건). 잔액 부족 시 승인 버튼이 자동 차단됩니다(AC-01).') +
      pageHead('BSP-02 · TICKET REQUESTS', esc(T('bsp.nav.tickets', '✈️ 항공 발권(BSP)')), '항공 발권 요청 → 운임/견적 → 예치금 홀드 → 발권 완료(PNR·e-티켓) → 재발행 → 환불까지 한 흐름으로 처리합니다.') +
      '<div class="bsp-sec"><div class="bsp-sec-h"><h2>내 발권 내역</h2><small>' + (admin ? '최고관리자 — 전체' : '파트너 — 내 요청만') + '</small><span class="bsp-sp"></span>' +
      '<button type="button" class="bsp-btn sm primary" data-bsp-act="new-req">＋ ' + esc(T('bsp.ticket.request', '발권 요청')) + '</button>' +
      (admin ? '<button type="button" class="bsp-btn sm teal" data-bsp-act="go" data-t="bsp-desk">🛫 발권 데스크</button>' : '') + '</div>' +
      '<div class="bsp-filters">' + statusChips(counts) + '</div>' +
      '<div class="bsp-filters"><input class="bsp-input" id="bspReqSearch" type="search" placeholder="요청번호 · PNR · 고객명 검색 (예: BSP-2026 / K7X2QP)" value="' + esc(S.reqSearch) + '" data-bsp-input="req-search" aria-label="발권 내역 검색" style="flex:1 1 220px"></div>' +
      '<div class="bsp-list">' + (list.length ? list.map(function (r) {
        var urgent = r.priority === 'emergency' ? ' <span class="bsp-emg">비상</span>' : (r.priority === 'urgent' ? ' <span class="bsp-badge bsp-st-orange">긴급</span>' : '');
        return '<button type="button" class="bsp-row" style="text-align:left;width:100%;cursor:pointer" data-bsp-act="req-open" data-id="' + r.id + '">' +
          '<div class="bsp-main"><b>' + esc(r.no) + urgent + ' ' + (r.channel === 'corp' ? '<span class="bsp-badge bsp-st-purple">' + esc(T('bsp.corp.badge', '기업(B2E)')) + '</span>' : '') + '</b>' +
          '<small>' + esc(r.title) + '</small><small>' + routeRow(r) + ' · ' + r.pax + '명' + (r.pnr ? ' · PNR ' + esc(r.pnr) : '') + '</small></div>' +
          stBadge(r.status) + '<span class="bsp-amt">' + (r.total ? num(r.total) + '원' : '견적 전') + '</span></button>';
      }).join('') : '<div class="bsp-empty">조건에 맞는 발권 요청이 없습니다.</div>') + '</div></div>' +
      '<div class="bsp-sec"><div class="bsp-sec-h"><h2>선택한 요청</h2><small>타임라인 · 원장 연동 · 액션</small></div><div id="bspReqDetail">' + reqDetailHtml(reqById(S.reqSel) || list[0]) + '</div></div>';
    root.innerHTML = '<div class="bsp-wrap">' + html + '</div>';
    var inp = el('bspReqSearch');
    if (inp && S.reqSearch) { try { inp.focus(); inp.setSelectionRange(S.reqSearch.length, S.reqSearch.length); } catch (e) {} }
  }

  function reqDetailHtml(r) {
    if (!r) return '<div class="bsp-empty">요청을 선택해 주세요.</div>';
    var admin = isAdminView();
    var w = walletCalc();
    var out = '<div class="bsp-kv">' +
      '<div><dt>요청번호</dt><dd>' + esc(r.no) + ' ' + stBadge(r.status) + '</dd></div>' +
      '<div><dt>우선순위</dt><dd>' + esc(PRIORITY_KO[r.priority] || r.priority) + (r.deadlineAt ? ' <span class="bsp-sla ' + slaText(new Date(r.deadlineAt)).c + '">' + esc(slaText(new Date(r.deadlineAt)).t) + '</span>' : '') + '</dd></div>' +
      '<div><dt>구간</dt><dd>' + routeRow(r) + '</dd></div>' +
      '<div><dt>탑승객</dt><dd>' + r.pax + '명 · ' + esc(r.names || '') + '</dd></div>' +
      '<div><dt>GDS</dt><dd>' + esc(r.gds || 'MANUAL') + ' · ManualProvider</dd></div>' +
      (r.pnr ? '<div><dt>PNR</dt><dd>' + esc(r.pnr) + '</dd></div><div><dt>e-티켓 번호</dt><dd>' + (r.tickets || []).map(esc).join(', ') + '</dd></div>' : '') +
      (r.fare != null ? '<div><dt>견적</dt><dd>' + num(r.fare) + ' + 세금 ' + num(r.tax || 0) + ' + 수수료 ' + num(r.fee || 0) + ' = <b>' + num(r.total) + '원</b></dd></div>' : '') +
      (r.hold ? '<div><dt>홀드 금액</dt><dd>' + num(r.hold) + '원</dd></div>' : '') +
      (r.quoteValidUntil ? '<div><dt>견적 유효</dt><dd>' + esc(dtText(new Date(r.quoteValidUntil))) + '까지</dd></div>' : '') +
      (r.channel === 'corp' && r.meta ? '<div><dt>기업(B2E)</dt><dd>' + esc(r.corp) + ' · ' + esc(r.meta.dept) + ' · ' + esc(r.meta.project) + ' · ' + esc(r.meta.costCenter) + '</dd></div>' : '') +
      (admin && r.fare != null ? '<div><dt>원가 (관리자 전용)</dt><dd>' + num(Math.round((r.fare + (r.tax || 0)) * 0.88)) + '원 (샘플)</dd></div>' : '') +
      '</div>';
    if (r.channel === 'corp' && r.meta && r.meta.policy) {
      var p = r.meta.policy;
      out += '<div class="bsp-infobox" style="margin-top:8px">🏢 <b>출장 규정 체크</b> — 1인 예산 ' + num(p.budgetPerPerson) + '원 · 좌석 ' + esc(p.cabin) + ' · ' +
        '<span class="bsp-checkline ' + (p.budgetOk ? 'ok' : 'bad') + '">' + (p.budgetOk ? '✔ 예산 내' : '✖ 예산 초과 — 사유 입력 필요') + '</span> · ' +
        '<span class="bsp-checkline ' + (p.cabinOk ? 'ok' : 'bad') + '">' + (p.cabinOk ? '✔ 좌석 등급 준수' : '✖ 좌석 등급 초과') + '</span> · ' +
        '사전 승인 ' + (p.approvalRequired ? '필요' : '불필요') + '</div>';
    }
    if (r.notes) out += '<div class="bsp-loc" style="margin-top:6px">메모: ' + esc(r.notes) + '</div>';

    /* 액션 */
    var acts = '';
    if (r.status === 'quoted') {
      var sm = shortMsg(r.total || 0);
      var isCorp = r.channel === 'corp';
      acts += '<button type="button" class="bsp-btn primary" data-bsp-act="approve-quote" data-id="' + r.id + '"' + (sm ? ' disabled' : '') + '>견적 승인 → 홀드</button>' +
        '<button type="button" class="bsp-btn sm" data-bsp-act="cancel-req" data-id="' + r.id + '">요청 취소</button>';
      if (admin) acts += '<button type="button" class="bsp-btn sm" data-bsp-act="reject-req" data-id="' + r.id + '">반려</button>';
      out += '<div class="bsp-actions">' + acts + '</div>';
      if (sm) out += '<div class="bsp-warnbox" style="margin-top:8px" id="bspShortMsg">' + esc(sm) + '</div>';
      else out += '<div class="bsp-okbox" style="margin-top:8px">가용 한도 ' + won(w.available) + ' — 승인 가능합니다.</div>';
      if (isCorp) out += '<div class="bsp-loc" style="margin-top:4px">기업(B2E) — 후불 한도로 승인합니다.</div>';
    } else if (r.status === 'requested' || r.status === 'fare_review') {
      acts += '<button type="button" class="bsp-btn sm" data-bsp-act="cancel-req" data-id="' + r.id + '">요청 취소</button>';
      out += '<div class="bsp-actions">' + acts + '</div>';
    } else if (r.status === 'held') {
      acts += '<button type="button" class="bsp-btn sm" data-bsp-act="cancel-req" data-id="' + r.id + '">요청 취소(홀드 해제)</button>' +
        (admin ? '<button type="button" class="bsp-btn sm primary" data-bsp-act="open-issue" data-id="' + r.id + '">🛫 발권 완료 등록 (데스크)</button>' : '<span class="bsp-loc">발권 완료는 발권 담당 데스크에서 등록합니다.</span>');
      out += '<div class="bsp-actions">' + acts + '</div>';
    } else if (r.status === 'ticketed' || r.status === 'reissued') {
      acts += '<button type="button" class="bsp-btn sm" data-bsp-act="reissue-req" data-id="' + r.id + '">변경·재발행 요청</button>' +
        '<button type="button" class="bsp-btn sm warn" data-bsp-act="refund-req" data-id="' + r.id + '">환불 요청</button>';
      if (admin) acts += '<button type="button" class="bsp-btn sm" data-bsp-act="open-reissue" data-id="' + r.id + '">재발행 처리</button>';
      out += '<div class="bsp-actions">' + acts + '</div>';
    } else if (r.status === 'reissue_requested') {
      if (admin) acts += '<button type="button" class="bsp-btn sm primary" data-bsp-act="open-reissue" data-id="' + r.id + '">재발행 처리</button>';
      out += '<div class="bsp-actions">' + acts + '</div>';
    } else if (r.status === 'refund_requested') {
      if (admin) acts += '<button type="button" class="bsp-btn sm primary" data-bsp-act="refund-apply" data-id="' + r.id + '">항공사 환불 신청</button>';
      out += '<div class="bsp-actions">' + acts + '</div>';
    } else if (r.status === 'airline_refund_pending') {
      if (admin) acts += '<button type="button" class="bsp-btn sm primary" data-bsp-act="open-refund-receive" data-id="' + r.id + '">환불 수령일·금액 입력</button>';
      out += '<div class="bsp-actions">' + acts + '</div>';
    } else if (r.status === 'airline_refunded') {
      if (admin) acts += '<button type="button" class="bsp-btn sm ok" data-bsp-act="open-refund-settle" data-id="' + r.id + '">환불 정산 완료</button>';
      out += '<div class="bsp-actions">' + acts + '</div>';
    }
    /* 원장 연동 내역 */
    var rel = D.ledger.filter(function (l) { return l.ref === r.no; });
    out += '<div class="bsp-sec-h" style="margin-top:12px"><h2>원장 연동 내역</h2><small>' + (rel.length ? rel.length + '건' : '없음') + '</small></div>';
    out += rel.length ? '<div class="bsp-list">' + rel.map(function (l) {
      return '<div class="bsp-row"><div class="bsp-main"><b>' + esc(ledLabel(l.type)) + ' · ' + esc(l.memo) + '</b><small>' + esc(dtText(new Date(l.at))) + '</small></div><span class="bsp-amt ' + (l.amount > 0 ? 'plus' : 'minus') + '">' + (l.amount > 0 ? '+' : '') + num(l.amount) + '원</span></div>';
    }).join('') + '</div>' : '<div class="bsp-empty">연동된 원장 기록이 없습니다.</div>';
    out += '<div class="bsp-sec-h" style="margin-top:12px"><h2>진행 타임라인</h2><small>bsp_ticket_events (append-only)</small></div>' + timelineHtml(r);
    return out;
  }

  /* ================================================================ 5) 발권 데스크 (관리자·직원) */
  function deskList() {
    var open = ['requested', 'fare_review', 'quoted', 'held', 'reissue_requested', 'refund_requested', 'airline_refund_pending', 'airline_refunded'];
    return D.reqs.filter(function (r) { return S.deskFilter === 'all' ? true : open.indexOf(r.status) >= 0; }).sort(function (a, b) {
      var pa = a.priority === 'emergency' ? 0 : (a.priority === 'urgent' ? 1 : 2), pb = b.priority === 'emergency' ? 0 : (b.priority === 'urgent' ? 1 : 2);
      if (pa !== pb) return pa - pb;
      return (new Date(a.createdAt).getTime() || 0) - (new Date(b.createdAt).getTime() || 0);
    });
  }
  function renderDesk() {
    var root = el('bspDeskRoot'); if (!root) return;
    if (!isAdminView()) {
      root.innerHTML = '<div class="bsp-wrap">' + pageHead('BSP-02 · TICKETING DESK', esc(T('bsp.nav.desk', '🛫 발권 데스크')), '발권 담당자·최고관리자 전용입니다.') +
        '<div class="bsp-warnbox">관리자 뷰에서만 열립니다. 「👑 최고관리자」로 전환해 주세요.</div></div>';
      return;
    }
    var list = deskList();
    if (!reqById(S.deskSel) || !list.some(function (r) { return r.id === S.deskSel; })) S.deskSel = list.length ? list[0].id : null;
    var sel = reqById(S.deskSel);
    var openN = list.length;
    var emgN = list.filter(function (r) { return r.priority === 'emergency'; }).length;
    var html = pvNote('발권 데스크 인박스·견적 입력·발권 완료(PNR·e-티켓 필수)·재발행·환불 처리가 샘플 상태에서 동작합니다.') +
      pageHead('BSP-02 · TICKETING DESK', '🛫 발권 데스크', '우선순위·SLA 카운트다운·긴급(비상) 표시. 좌측 인박스에서 선택 → 우측 상세에서 견적·발권·재발행·환불을 처리합니다.') +
      '<div class="bsp-cards">' +
      '<div class="bsp-card"><span class="k">처리 대기</span><span class="v">' + openN + '건</span><span class="s">요청·운임확인·견적·홀드·재발행·환불</span></div>' +
      '<div class="bsp-card warn"><span class="k">비상(당일·결항)</span><span class="v">' + emgN + '건</span><span class="s">야간·18시 보류 예외 · SLA ' + D.settings.ticket_sla_emergency_hours + 'h</span></div>' +
      '<div class="bsp-card"><span class="k">발권 SLA</span><span class="v">' + D.settings.ticket_sla_hours + 'h</span><span class="s">영업시간(09~18) 기준 · 견적 배차 SLA와 별도</span></div>' +
      '<div class="bsp-card ok"><span class="k">Provider</span><span class="v">' + esc(D.settings.flight_provider) + '</span><span class="s">ManualProvider · Phase 2 교체 지점</span></div>' +
      '</div>' +
      '<div class="bsp-desk"><div><div class="bsp-filters"><button type="button" class="bsp-chip' + (S.deskFilter === 'open' ? ' on' : '') + '" data-bsp-act="desk-filter" data-f="open">처리 대기</button><button type="button" class="bsp-chip' + (S.deskFilter === 'all' ? ' on' : '') + '" data-bsp-act="desk-filter" data-f="all">전체</button></div>' +
      '<div class="bsp-inbox" id="bspInbox">' + list.map(function (r) {
        var sl = r.deadlineAt ? slaText(new Date(r.deadlineAt)) : null;
        return '<button type="button" class="bsp-ib' + (r.id === S.deskSel ? ' on' : '') + '" data-bsp-act="desk-sel" data-id="' + r.id + '">' +
          '<span class="l1"><b>' + esc(r.no) + '</b>' + stBadge(r.status) + (r.priority === 'emergency' ? '<span class="bsp-emg">비상</span>' : '') + (r.channel === 'corp' ? '<span class="bsp-badge bsp-st-purple">B2E</span>' : '') + '</span>' +
          '<span class="l2">' + esc(r.title) + '</span>' +
          '<span class="l3">' + esc((r.airlines || []).join('/')) + ' · ' + r.pax + '명' + (r.total ? ' · ' + num(r.total) + '원' : '') +
          (sl ? ' <span class="bsp-sla ' + sl.c + '">' + esc(sl.t) + '</span>' : '') + '</span></button>';
      }).join('') + '</div></div>' +
      '<div class="bsp-sec bsp-detail" id="bspDeskDetail">' + deskDetailHtml(sel) + '</div></div>';
    root.innerHTML = '<div class="bsp-wrap">' + html + '</div>';
  }
  function deskDetailHtml(r) {
    if (!r) return '<div class="bsp-empty">선택된 요청이 없습니다.</div>';
    var h = '<div class="bsp-sec-h"><h2>' + esc(r.no) + ' ' + stBadge(r.status) + (r.priority === 'emergency' ? ' <span class="bsp-emg">비상(당일·결항)</span>' : '') + '</h2><span class="bsp-sp"></span>' +
      (r.deadlineAt ? '<span class="bsp-sla ' + slaText(new Date(r.deadlineAt)).c + '">' + esc(slaText(new Date(r.deadlineAt)).t) + '</span>' : '') + '</div>';
    h += '<div class="bsp-kv">' +
      '<div><dt>제목</dt><dd>' + esc(r.title) + '</dd></div>' +
      '<div><dt>파트너</dt><dd>' + esc(r.channel === 'corp' ? (r.corp || '기업') : (D.wallet.partner_code + ' · ' + D.wallet.partner_name)) + '</dd></div>' +
      '<div><dt>구간</dt><dd>' + routeRow(r) + '</dd></div>' +
      '<div><dt>탑승객</dt><dd>' + r.pax + '명 · ' + esc(r.names || '') + '</dd></div>' +
      (r.fare != null ? '<div><dt>견적</dt><dd>운임 ' + num(r.fare) + ' + 세금 ' + num(r.tax || 0) + ' + 수수료 ' + num(r.fee || 0) + ' = <b>' + num(r.total) + '원</b></dd></div>' : '<div><dt>견적</dt><dd>아직 없음</dd></div>') +
      (r.pnr ? '<div><dt>PNR</dt><dd>' + esc(r.pnr) + '</dd></div><div><dt>e-티켓 번호</dt><dd>' + (r.tickets || []).map(esc).join(', ') + '</dd></div>' : '') +
      '</div>';
    if (r.notes) h += '<div class="bsp-loc" style="margin-top:6px">메모: ' + esc(r.notes) + '</div>';
    var acts = '';
    if (r.status === 'requested') acts += '<button type="button" class="bsp-btn sm" data-bsp-act="fare-review" data-id="' + r.id + '">운임 확인 시작</button>';
    if (r.status === 'requested' || r.status === 'fare_review') acts += '<button type="button" class="bsp-btn sm primary" data-bsp-act="open-quote" data-id="' + r.id + '">💬 견적 입력</button>';
    if (r.status === 'quoted') acts += '<div class="bsp-infobox" style="flex:1 1 100%">파트너·기업 승인 대기 중입니다. (승인 시 서버가 가용 한도를 확인하고 홀드합니다.)</div>' +
      '<button type="button" class="bsp-btn sm" data-bsp-act="reject-req" data-id="' + r.id + '">반려</button>';
    if (r.status === 'held') acts += '<button type="button" class="bsp-btn sm primary" data-bsp-act="open-issue" data-id="' + r.id + '">🛫 발권 완료 등록</button>';
    if (r.status === 'reissue_requested' || r.status === 'ticketed' || r.status === 'reissued') acts += '<button type="button" class="bsp-btn sm" data-bsp-act="open-reissue" data-id="' + r.id + '">재발행 처리</button>';
    if (r.status === 'refund_requested') acts += '<button type="button" class="bsp-btn sm primary" data-bsp-act="refund-apply" data-id="' + r.id + '">항공사 환불 신청</button>';
    if (r.status === 'airline_refund_pending') acts += '<button type="button" class="bsp-btn sm primary" data-bsp-act="open-refund-receive" data-id="' + r.id + '">환불 수령일·금액 입력</button>';
    if (r.status === 'airline_refunded') acts += '<button type="button" class="bsp-btn sm ok" data-bsp-act="open-refund-settle" data-id="' + r.id + '">환불 정산 완료</button>';
    if (r.status === 'ticketed' || r.status === 'reissued' || r.status === 'refund_requested' || r.status === 'airline_refund_pending' || r.status === 'airline_refunded' || r.status === 'refund_settled') {
      acts += '<button type="button" class="bsp-btn sm teal" data-bsp-act="open-adm-new" data-id="' + r.id + '">＋ ADM 등록</button>';
    }
    if (acts) h += '<div class="bsp-actions">' + acts + '</div>';
    h += '<div class="bsp-sec-h" style="margin-top:12px"><h2>진행 타임라인</h2><small>bsp_ticket_events</small></div>' + timelineHtml(r);
    var rel = D.ledger.filter(function (l) { return l.ref === r.no; });
    if (rel.length) h += '<div class="bsp-sec-h" style="margin-top:12px"><h2>원장 연동</h2><small>' + rel.length + '건</small></div><div class="bsp-list">' + rel.map(function (l) {
      return '<div class="bsp-row"><div class="bsp-main"><b>' + esc(ledLabel(l.type)) + ' · ' + esc(l.memo) + '</b><small>' + esc(dtText(new Date(l.at))) + '</small></div><span class="bsp-amt ' + (l.amount > 0 ? 'plus' : 'minus') + '">' + (l.amount > 0 ? '+' : '') + num(l.amount) + '원</span></div>';
    }).join('') + '</div>';
    return h;
  }

  /* ================================================================ 대시보드 카드 3개 */
  function dashCardsHtml() {
    var w = walletCalc();
    var openN = D.reqs.filter(function (r) { return ['requested', 'fare_review', 'quoted', 'held', 'reissue_requested', 'refund_requested', 'airline_refund_pending', 'airline_refunded'].indexOf(r.status) >= 0; }).length;
    var due = D.adms.filter(function (a) { return a.pbdOffset != null && a.pbdOffset >= 0 && a.pbdOffset <= 3 && a.pbd !== 'not_required' && a.settle !== 'deducted' && a.settle !== 'waived'; });
    var minD = due.length ? Math.min.apply(null, due.map(function (a) { return a.pbdOffset; })) : null;
    return '<div class="bsp-dash-g">' +
      '<button type="button" class="bsp-dash-c" data-bsp-act="go" data-t="bsp-wallet"><span class="k">💳 ' + esc(T('bsp.dash.wallet', '예치금 잔액·가용 한도')) + '<span class="pv">샘플</span></span><span class="v">' + won(w.available) + '</span><span class="s">잔액 ' + won(w.cash) + ' · 홀드 ' + won(w.held) + '</span></button>' +
      '<button type="button" class="bsp-dash-c" data-bsp-act="go" data-t="bsp-tickets"><span class="k">✈️ ' + esc(T('bsp.dash.open', '진행 중 발권')) + '<span class="pv">샘플</span></span><span class="v">' + openN + '건</span><span class="s">요청·견적·홀드·환불 진행</span></button>' +
      '<button type="button" class="bsp-dash-c" data-bsp-act="go" data-t="bsp-adm"><span class="k">⚠️ ' + esc(T('bsp.dash.adm', 'ADM 마감 임박')) + '<span class="pv">샘플</span></span><span class="v">' + due.length + '건' + (minD != null ? ' · ' + dDay(minD).t : '') + '</span><span class="s">PBD D-3 이내 · 미처리</span></button>' +
      '</div>';
  }
  function renderDashCards() {
    var slot = el('bspDashCards');
    if (slot) slot.innerHTML = dashCardsHtml();
  }

  /* ================================================================ 액션 처리 */
  function doGo(t) { try { if (global.MTA_PORTAL && global.MTA_PORTAL.setTab) global.MTA_PORTAL.setTab(t); else location.hash = '#' + t; } catch (e) { location.hash = '#' + t; } }

  function approveQuote(id) {
    var r = reqById(id); if (!r || r.status !== 'quoted') return;
    var sm = shortMsg(r.total || 0);
    if (sm) { toast(sm); return; }
    if (r.channel === 'partner') {
      addLedger('hold', -(r.total || 0), '견적 승인 홀드 · ' + r.no, 'ticket_request', r.no);
    }
    r.hold = r.total || 0; r.status = 'held';
    addEvent(r, 'quoted', 'held', isAdminView() ? 'admin' : 'partner', '견적 승인' + (r.channel === 'partner' ? ' → 예치금 홀드 −' + num(r.total) + '원' : ' → 기업 후불 한도'));
    toast('홀드 완료 — ' + r.no + ' · ' + num(r.total) + '원');
    renderAll();
  }
  function cancelReq(id) {
    var r = reqById(id); if (!r) return;
    if (['requested', 'fare_review', 'quoted', 'held'].indexOf(r.status) < 0) { toast('취소할 수 없는 상태입니다.'); return; }
    if (r.status === 'held' && r.channel === 'partner' && r.hold > 0) {
      addLedger('hold_release', r.hold, '취소로 홀드 해제 · ' + r.no, 'ticket_request', r.no);
    }
    addEvent(r, r.status, 'cancelled', 'partner', '요청 취소' + (r.status === 'held' ? ' → 홀드 해제 +' + num(r.hold) + '원' : ''));
    r.status = 'cancelled'; r.hold = 0;
    toast('취소 완료 — ' + r.no);
    renderAll();
  }
  function fareReview(id) {
    var r = reqById(id); if (!r || r.status !== 'requested') return;
    addEvent(r, 'requested', 'fare_review', 'staff', '운임 확인 시작'); r.status = 'fare_review'; toast('운임 확인 시작 — ' + r.no); renderAll();
  }
  function reissueReq(id) {
    var r = reqById(id); if (!r || ['ticketed', 'reissued'].indexOf(r.status) < 0) return;
    addEvent(r, r.status, 'reissue_requested', 'partner', '변경·재발행 요청'); r.status = 'reissue_requested'; toast('재발행 요청 — ' + r.no); renderAll();
  }
  function refundReq(id) {
    var r = reqById(id); if (!r || ['ticketed', 'reissued'].indexOf(r.status) < 0) return;
    addEvent(r, r.status, 'refund_requested', 'partner', '환불 요청'); r.status = 'refund_requested'; toast('환불 요청 — ' + r.no); renderAll();
  }
  function refundApply(id) {
    var r = reqById(id); if (!r || r.status !== 'refund_requested') return;
    addEvent(r, 'refund_requested', 'airline_refund_pending', 'staff', '항공사 환불 신청'); r.status = 'airline_refund_pending'; toast('항공사 환불 신청 — ' + r.no); renderAll();
  }

  function openQuoteModal(id) {
    var r = reqById(id); if (!r) return;
    var fs = D.feeSchedules.filter(function (f) { return f.type === 'ISSUE_FEE' && (f.partner === 'AGT-KR001' || f.partner === '') ; });
    var feeDef = fs.length ? fs[0].amount : 25000;
    modalOpen('<div class="bsp-modal-hd"><h3>💬 견적 입력 — ' + esc(r.no) + '</h3><button type="button" class="bsp-x" data-bsp-close aria-label="닫기">×</button></div>' +
      '<div class="bsp-grid3"><div class="bsp-field"><label>운임 (원)</label><input class="bsp-input" id="bspQFare" type="number" min="0" value="' + (r.fare || 1040000) + '"></div>' +
      '<div class="bsp-field"><label>세금 (원)</label><input class="bsp-input" id="bspQTax" type="number" min="0" value="' + (r.tax != null ? r.tax : 180000) + '"></div>' +
      '<div class="bsp-field"><label>수수료 (원) <small>auto</small></label><input class="bsp-input" id="bspQFee" type="number" min="0" value="' + (r.fee != null ? r.fee : feeDef) + '"></div></div>' +
      '<div class="bsp-grid2" style="margin-top:8px"><div class="bsp-field"><label>견적 유효시간</label><select class="bsp-input" id="bspQValid"><option value="12">12시간</option><option value="24" selected>24시간</option><option value="6">6시간</option></select></div>' +
      '<div class="bsp-field"><label>메모</label><input class="bsp-input" id="bspQMemo" value=""></div></div>' +
      '<div class="bsp-okbox" style="margin-top:8px" id="bspQTotal">총액 —</div>' +
      '<div class="bsp-loc" style="margin-top:4px">수수료 기본값은 bsp_fee_schedules 자동 계산(ISSUE_FEE)입니다. [샘플]</div>' +
      '<div class="bsp-actions"><button type="button" class="bsp-btn primary" data-bsp-act="quote-save" data-id="' + id + '">견적 발송 (quoted)</button><button type="button" class="bsp-btn" data-bsp-close>취소</button></div>');
    bindQuoteTotal();
  }
  function bindQuoteTotal() {
    var f = el('bspQFare'), t = el('bspQTax'), e = el('bspQFee'), out = el('bspQTotal');
    if (!out) return;
    var upd = function () { out.textContent = '총액 ' + num((Number(f.value) || 0) + (Number(t.value) || 0) + (Number(e.value) || 0)) + '원 (운임+세금+수수료)'; };
    [f, t, e].forEach(function (x) { x.addEventListener('input', upd); }); upd();
  }
  function saveQuote(id) {
    var r = reqById(id); if (!r) return;
    var fare = Number(el('bspQFare').value) || 0, tax = Number(el('bspQTax').value) || 0, fee = Number(el('bspQFee').value) || 0;
    if (fare + tax + fee <= 0) { toast('견적 총액이 0원입니다.'); return; }
    r.fare = fare; r.tax = tax; r.fee = fee; r.total = fare + tax + fee;
    r.quoteValidUntil = new Date(Date.now() + (Number(el('bspQValid').value) || 24) * 3600000).toISOString();
    if (r.status === 'requested') addEvent(r, 'requested', 'fare_review', 'staff', '운임 확인 시작');
    addEvent(r, 'fare_review', 'quoted', 'staff', el('bspQMemo').value || ('견적 ' + num(r.total) + '원 · 유효 ' + el('bspQValid').value + '시간'));
    r.status = 'quoted';
    modalClose();
    toast('견적 발송 — ' + r.no + ' · ' + num(r.total) + '원');
    renderAll();
  }
  function openIssueModal(id) {
    var r = reqById(id); if (!r) return;
    if (r.status !== 'held') { toast('홀드 상태에서만 발권 완료할 수 있습니다.'); return; }
    modalOpen('<div class="bsp-modal-hd"><h3>🛫 발권 완료 등록 — ' + esc(r.no) + '</h3><button type="button" class="bsp-x" data-bsp-close aria-label="닫기">×</button></div>' +
      '<div class="bsp-infobox">발권 완료 저장 시 원장에 <b>hold_release(+' + num(r.hold) + ') · ticket_charge(−' + num((r.fare || 0) + (r.tax || 0)) + ') · fee_charge(−' + num(r.fee || 0) + ')</b> 가 한 트랜잭션으로 기록됩니다(AC-06).</div>' +
      '<div class="bsp-grid2" style="margin-top:8px"><div class="bsp-field"><label>PNR (필수)</label><input class="bsp-input" id="bspIPnr" placeholder="예: K7X2QP" value=""></div>' +
      '<div class="bsp-field"><label>발권일시</label><input class="bsp-input" id="bspIIssued" value="' + esc(dtText(new Date())) + '" readonly></div></div>' +
      '<div class="bsp-field" style="margin-top:8px"><label>e-티켓 번호 (필수 · 쉼표 구분)</label><input class="bsp-input" id="bspITk" placeholder="예: 7C 098-2411 2087, 7C 098-2411 2088"></div>' +
      '<div class="bsp-field" style="margin-top:8px"><label>항공권 PDF / Itinerary 경로 (선택 · signed URL)</label><input class="bsp-input" id="bspIPdf" placeholder="bsp/AGT-KR001/' + esc(r.no) + '/ticket.pdf"></div>' +
      '<div class="bsp-field" style="margin-top:8px"><label>메모</label><input class="bsp-input" id="bspIMemo" value=""></div>' +
      '<div class="bsp-warnbox" style="margin-top:8px">PNR 과 e-티켓 번호가 없으면 저장되지 않습니다(AC-05).</div>' +
      '<div class="bsp-actions"><button type="button" class="bsp-btn primary" data-bsp-act="issue-save" data-id="' + id + '">발권 완료 (ticketed)</button><button type="button" class="bsp-btn" data-bsp-close>취소</button></div>');
  }
  function saveIssue(id) {
    var r = reqById(id); if (!r) return;
    var pnr = (el('bspIPnr').value || '').trim().toUpperCase();
    var tks = (el('bspITk').value || '').split(/[,;\n]/).map(function (s) { return s.trim(); }).filter(Boolean);
    if (!pnr || !tks.length) { toast('발권 완료에는 PNR과 e-티켓 번호가 필요합니다.'); return; }
    r.pnr = pnr; r.tickets = tks;
    var pdf = (el('bspIPdf').value || '').trim(); if (pdf) r.ticketPdf = pdf;
    if (r.channel === 'partner') {
      if (r.hold > 0) addLedger('hold_release', r.hold, '홀드 해제 · ' + r.no, 'ticket_request', r.no);
      if ((r.fare || 0) + (r.tax || 0) > 0) addLedger('ticket_charge', -((r.fare || 0) + (r.tax || 0)), '발권 차감(운임·세금) · ' + r.no, 'ticket_request', r.no);
      if ((r.fee || 0) > 0) addLedger('fee_charge', -(r.fee || 0), '수수료 · ' + r.no, 'ticket_request', r.no);
    }
    r.hold = 0; r.issuedAt = new Date().toISOString();
    addEvent(r, 'held', 'ticketed', 'staff', '발권 완료 · PNR ' + pnr + ' · e-티켓 ' + tks.length + '매' + (el('bspIMemo').value ? ' · ' + el('bspIMemo').value : ''));
    r.status = 'ticketed';
    modalClose();
    toast('발권 완료 — ' + r.no + ' · PNR ' + pnr);
    renderAll();
  }
  function openReissueModal(id) {
    var r = reqById(id); if (!r) return;
    if (['reissue_requested', 'ticketed', 'reissued'].indexOf(r.status) < 0) { toast('재발행 처리할 수 없는 상태입니다.'); return; }
    modalOpen('<div class="bsp-modal-hd"><h3>✈️ 재발행 처리 — ' + esc(r.no) + '</h3><button type="button" class="bsp-x" data-bsp-close aria-label="닫기">×</button></div>' +
      '<div class="bsp-field"><label>새 구간 · 변경 내용</label><input class="bsp-input" id="bspRSeg" placeholder="예: GMP→HND 1/4 09:05 로 변경"></div>' +
      '<div class="bsp-grid2" style="margin-top:8px"><div class="bsp-field"><label>차액 (원, +추가 / −환급)</label><input class="bsp-input" id="bspRDiff" type="number" value="120000"></div>' +
      '<div class="bsp-field"><label>재발행 수수료 (원)</label><input class="bsp-input" id="bspRFee" type="number" value="20000"></div></div>' +
      '<div class="bsp-loc" style="margin-top:6px">차액 > 0 → ticket_charge(−), 차액 < 0 → refund_credit(+), 수수료 → fee_charge(−)</div>' +
      '<div class="bsp-actions"><button type="button" class="bsp-btn primary" data-bsp-act="reissue-save" data-id="' + id + '">재발행 완료 (reissued)</button><button type="button" class="bsp-btn" data-bsp-close>취소</button></div>');
  }
  function saveReissue(id) {
    var r = reqById(id); if (!r) return;
    var seg = (el('bspRSeg').value || '').trim();
    var diff = Number(el('bspRDiff').value) || 0, fee = Number(el('bspRFee').value) || 0;
    if (r.status === 'ticketed' || r.status === 'reissued') addEvent(r, r.status, 'reissue_requested', 'partner', '변경·재발행 요청');
    if (diff > 0) addLedger('ticket_charge', -diff, '재발행 차액 차감 · ' + r.no, 'ticket_request', r.no);
    else if (diff < 0) addLedger('refund_credit', -diff, '재발행 차액 환급 · ' + r.no, 'ticket_request', r.no);
    if (fee > 0) addLedger('fee_charge', -fee, '재발행 수수료 · ' + r.no, 'ticket_request', r.no);
    if (seg) r.routeTxt = seg;
    r.total = (r.total || 0) + diff; r.fee = (r.fee || 0) + fee;
    addEvent(r, 'reissue_requested', 'reissued', 'staff', '재발행 완료' + (seg ? ' · ' + seg : '') + ' · 차액 ' + (diff >= 0 ? '+' : '') + num(diff) + '원 · 수수료 ' + num(fee) + '원');
    r.status = 'reissued';
    modalClose(); toast('재발행 완료 — ' + r.no); renderAll();
  }
  function openRefundReceive(id) {
    var r = reqById(id); if (!r) return;
    modalOpen('<div class="bsp-modal-hd"><h3>💸 항공사 환불 수령 입력 — ' + esc(r.no) + '</h3><button type="button" class="bsp-x" data-bsp-close aria-label="닫기">×</button></div>' +
      '<div class="bsp-grid2"><div class="bsp-field"><label>환불 수령 금액 (원, 필수)</label><input class="bsp-input" id="bspRfAmt" type="number" value="' + Math.round((r.fare || 0) + (r.tax || 0) - 50000) + '"></div>' +
      '<div class="bsp-field"><label>수령일</label><input class="bsp-input" id="bspRfAt" type="date" value="' + new Date().toISOString().slice(0, 10) + '"></div></div>' +
      '<div class="bsp-loc" style="margin-top:6px">환불 수령(airline_refunded) 없이 정산(refund_settled)으로 넘어갈 수 없습니다(AC-07).</div>' +
      '<div class="bsp-actions"><button type="button" class="bsp-btn primary" data-bsp-act="refund-receive-save" data-id="' + id + '">환불 수령 (airline_refunded)</button><button type="button" class="bsp-btn" data-bsp-close>취소</button></div>');
  }
  function saveRefundReceive(id) {
    var r = reqById(id); if (!r) return;
    var amt = Number(el('bspRfAmt').value) || 0, at = el('bspRfAt').value || new Date().toISOString().slice(0, 10);
    if (amt <= 0) { toast('항공사 환불 수령 금액을 입력해 주세요.'); return; }
    r.refundAmount = amt; r.airlineRefundedAt = at;
    addEvent(r, 'airline_refund_pending', 'airline_refunded', 'staff', '항공사 환불 수령 ' + num(amt) + '원 (' + at + ')');
    r.status = 'airline_refunded'; modalClose(); toast('환불 수령 기록 — ' + r.no); renderAll();
  }
  function openRefundSettle(id) {
    var r = reqById(id); if (!r) return;
    if (r.status !== 'airline_refunded') { toast('항공사 환불 수령 후에만 정산할 수 있습니다.'); return; }
    modalOpen('<div class="bsp-modal-hd"><h3>✅ 환불 정산 완료 — ' + esc(r.no) + '</h3><button type="button" class="bsp-x" data-bsp-close aria-label="닫기">×</button></div>' +
      '<div class="bsp-grid2"><div class="bsp-field"><label>파트너 지급(예치금 입금) 금액</label><input class="bsp-input" id="bspRsAmt" type="number" value="' + (r.refundAmount || 0) + '"></div>' +
      '<div class="bsp-field"><label>환불 수수료</label><input class="bsp-input" id="bspRsFee" type="number" value="' + (r.fee || 20000) + '"></div></div>' +
      '<div class="bsp-loc" style="margin-top:6px">원장: refund_paid(+) · fee_charge(−) — 같은 트랜잭션.</div>' +
      '<div class="bsp-actions"><button type="button" class="bsp-btn ok" data-bsp-act="refund-settle-save" data-id="' + id + '">환불 정산 완료 (refund_settled)</button><button type="button" class="bsp-btn" data-bsp-close>취소</button></div>');
  }
  function saveRefundSettle(id) {
    var r = reqById(id); if (!r) return;
    var amt = Number(el('bspRsAmt').value) || 0, fee = Number(el('bspRsFee').value) || 0;
    if (amt <= 0) { toast('환불 정산 금액이 없습니다.'); return; }
    if (r.channel === 'partner') {
      addLedger('refund_paid', amt, '환불 정산 입금 · ' + r.no, 'refund_case', r.no);
      if (fee > 0) addLedger('fee_charge', -fee, '환불 수수료 · ' + r.no, 'refund_case', r.no);
    }
    r.refundAmount = amt; r.refundFee = fee;
    addEvent(r, 'airline_refunded', 'refund_settled', 'staff', '환불 정산 완료 · refund_paid +' + num(amt) + ' / fee_charge −' + num(fee));
    r.status = 'refund_settled'; modalClose(); toast('환불 정산 완료 — ' + r.no); renderAll();
  }
  function rejectReq(id) {
    var r = reqById(id); if (!r || r.status !== 'quoted') return;
    modalOpen('<div class="bsp-modal-hd"><h3>반려 — ' + esc(r.no) + '</h3><button type="button" class="bsp-x" data-bsp-close aria-label="닫기">×</button></div>' +
      '<div class="bsp-field"><label>반려 사유 (필수)</label><textarea class="bsp-input" id="bspRjMemo" rows="3" placeholder="예: 해당 날짜 좌석 없음 — 다른 편으로 재요청해 주세요"></textarea></div>' +
      '<div class="bsp-actions"><button type="button" class="bsp-btn danger" data-bsp-act="reject-save" data-id="' + id + '">반려 (rejected)</button><button type="button" class="bsp-btn" data-bsp-close>취소</button></div>');
  }
  function saveReject(id) {
    var r = reqById(id); var memo = (el('bspRjMemo').value || '').trim();
    if (!memo) { toast('반려 사유를 입력해 주세요.'); return; }
    addEvent(r, 'quoted', 'rejected', 'staff', memo); r.status = 'rejected'; modalClose(); toast('반려 — ' + r.no); renderAll();
  }

  /* 발권 요청 폼 */
  function openNewReqModal() {
    var w = walletCalc();
    modalOpen('<div class="bsp-modal-hd"><h3>＋ 항공 발권 요청</h3><button type="button" class="bsp-x" data-bsp-close aria-label="닫기">×</button></div>' +
      '<div class="bsp-okbox">가용 한도 미리보기 — <b>' + won(w.available) + '</b> (예치금 ' + won(w.cash) + ' + 보증보험 ' + won(w.bond) + ')</div>' +
      '<div class="bsp-field" style="margin-top:8px"><label>요청 제목</label><input class="bsp-input" id="bspNTitle" placeholder="예: 김하늘 외 1명 — 도쿄 3박4일"></div>' +
      '<div class="bsp-grid2" style="margin-top:8px"><div class="bsp-field"><label>항공사 코드</label><input class="bsp-input" id="bspNAir" placeholder="KE, 7C…"></div>' +
      '<div class="bsp-field"><label>구간 (출발→도착 · 편명 · 일시)</label><input class="bsp-input" id="bspNRoute" placeholder="ICN → NRT · KE703 · 1/18 09:20"></div></div>' +
      '<div class="bsp-grid3" style="margin-top:8px"><div class="bsp-field"><label>탑승객 수</label><input class="bsp-input" id="bspNPax" type="number" min="1" value="1"></div>' +
      '<div class="bsp-field"><label>좌석 등급</label><select class="bsp-input" id="bspNCabin"><option value="Y">이코노미 (Y)</option><option value="W">프리미엄 (W)</option><option value="C">비즈니스 (C)</option><option value="F">퍼스트 (F)</option></select></div>' +
      '<div class="bsp-field"><label>긴급 여부</label><select class="bsp-input" id="bspNPri"><option value="normal">일반</option><option value="urgent">긴급</option><option value="emergency">비상(당일 출발·결항)</option></select></div></div>' +
      '<div class="bsp-field" style="margin-top:8px"><label>탑승객 이름 (쉼표 구분)</label><input class="bsp-input" id="bspNNames" placeholder="예: 김하늘, 이서준"></div>' +
      '<label class="bsp-checkline" style="margin-top:8px"><input type="checkbox" id="bspNCorp"> 🏢 기업(B2E) 요청 — 부서·프로젝트 코드 필수</label>' +
      '<div id="bspNCorpBox" hidden><div class="bsp-grid3" style="margin-top:6px"><div class="bsp-field"><label>부서 코드</label><input class="bsp-input" id="bspNDept" placeholder="영업1팀"></div>' +
      '<div class="bsp-field"><label>프로젝트 코드</label><input class="bsp-input" id="bspNProj" placeholder="PRJ-2701"></div>' +
      '<div class="bsp-field"><label>1인 예산 (원)</label><input class="bsp-input" id="bspNBudget" type="number" value="450000"></div></div>' +
      '<select class="bsp-input" id="bspNPolicyCabin" style="margin-top:6px"><option value="economy">규정 좌석 — 이코노미</option><option value="business">규정 좌석 — 비즈니스</option></select></div>' +
      '<div class="bsp-field" style="margin-top:8px"><label>요청사항</label><textarea class="bsp-input" id="bspNNotes" rows="2" placeholder="예: 환승 1회 가능 · 수하물 포함 희망"></textarea></div>' +
      '<div class="bsp-warnbox" style="margin-top:8px" id="bspNShort" hidden></div>' +
      '<div class="bsp-actions"><button type="button" class="bsp-btn primary" data-bsp-act="new-req-save" id="bspNSave">발권 요청 접수 (requested)</button><button type="button" class="bsp-btn" data-bsp-close>취소</button></div>');
  }
  function saveNewReq() {
    var title = (el('bspNTitle').value || '').trim();
    if (!title) { toast('요청 제목을 입력해 주세요.'); return; }
    var corp = el('bspNCorp').checked;
    if (corp) {
      if (!(el('bspNDept').value || '').trim() || !(el('bspNProj').value || '').trim()) { toast('기업(B2E) 요청은 부서 코드·프로젝트 코드가 필수입니다.'); return; }
    }
    var pax = Math.max(1, Number(el('bspNPax').value) || 1);
    var seq = D.reqs.length + 1;
    var no = 'BSP-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' + ('000' + seq).slice(-4);
    var r = mkReq({
      id: 'rn' + Date.now(), no: no, status: 'requested', priority: el('bspNPri').value || 'normal',
      channel: corp ? 'corp' : 'partner',
      corp: corp ? '㈜한빛물산 (샘플)' : '', corpCode: corp ? 'CORP-SAMPLE' : '',
      meta: corp ? { dept: el('bspNDept').value.trim(), project: el('bspNProj').value.trim(), costCenter: '—', traveler: (el('bspNNames').value || ''), policy: { budgetPerPerson: Number(el('bspNBudget').value) || 0, cabin: el('bspNPolicyCabin').value === 'business' ? 'business' : 'economy', budgetOk: true, cabinOk: el('bspNPolicyCabin').value !== 'business' || el('bspNCabin').value === 'C' || el('bspNCabin').value === 'F', approvalRequired: false } } : null,
      title: title, pax: pax, names: (el('bspNNames').value || '').trim() || '탑승객',
      airlines: (el('bspNAir').value || '').toUpperCase().split(/[,\s/]+/).filter(Boolean),
      gds: 'MANUAL', routeTxt: (el('bspNRoute').value || '').trim(), notes: (el('bspNNotes').value || '').trim(),
      createdAt: new Date().toISOString(),
      deadlineAt: new Date(Date.now() + (el('bspNPri').value === 'emergency' ? D.settings.ticket_sla_emergency_hours : D.settings.ticket_sla_hours) * 3600000).toISOString(),
      events: [{ agoMin: 0, from: null, to: 'requested', by: corp ? 'corp' : 'partner', memo: '발권 요청 접수 [샘플]' }]
    });
    D.reqs.unshift(r); S.reqSel = r.id; S.deskSel = r.id;
    modalClose();
    toast('발권 요청 접수 [샘플] — ' + r.no);
    renderAll();
  }

  /* ADM 액션 */
  function admReserve(id) {
    var a = admById(id); if (!a || a.settle !== 'pending') return;
    addLedger('adm_reserve', -a.amount, 'ADM 유보 · ' + a.no, 'adm_case', a.no);
    a.settle = 'reserved'; toast('ADM 유보 — ' + a.no + ' · ' + num(a.amount) + '원'); renderAll();
  }
  function admDeduct(id) {
    var a = admById(id); if (!a || a.settle !== 'reserved') return;
    if (!a.evidence) { toast('증빙 파일이 없는 ADM 은 상계할 수 없습니다.'); return; }
    addLedger('adm_release', a.amount, 'ADM 유보 해제(상계) · ' + a.no, 'adm_case', a.no);
    addLedger('adm_debit', -a.amount, 'ADM 상계 · ' + a.no, 'adm_case', a.no);
    a.settle = 'deducted'; toast('ADM 상계 완료 — ' + a.no); renderAll();
  }
  function admWaive(id) {
    var a = admById(id); if (!a || a.settle !== 'reserved') return;
    addLedger('adm_release', a.amount, 'ADM 면제 · ' + a.no, 'adm_case', a.no);
    a.settle = 'waived'; a.pbd = a.pbd === 'pending' ? 'accepted' : a.pbd; toast('ADM 면제 — ' + a.no); renderAll();
  }
  function admDispute(id) {
    var a = admById(id); if (!a) return;
    modalOpen('<div class="bsp-modal-hd"><h3>✍️ ADM 이의제기 요청 — ' + esc(a.no) + '</h3><button type="button" class="bsp-x" data-bsp-close aria-label="닫기">×</button></div>' +
      '<div class="bsp-field"><label>이의제기 사유 (필수)</label><textarea class="bsp-input" id="bspDisputeNote" rows="3" placeholder="예: 승객 이름 변경이 PNR 에 반영되어 있었습니다. 재확인 요청드립니다."></textarea></div>' +
      '<div class="bsp-actions"><button type="button" class="bsp-btn warn" data-bsp-act="adm-dispute-save" data-id="' + id + '">이의제기 제출 (disputed)</button><button type="button" class="bsp-btn" data-bsp-close>취소</button></div>');
  }
  function admDisputeSave(id) {
    var a = admById(id); var note = (el('bspDisputeNote').value || '').trim();
    if (!note) { toast('이의제기 사유를 입력해 주세요.'); return; }
    a.disputeNote = note; a.pbd = 'disputed'; if (a.settle === 'pending') a.settle = 'disputed';
    modalClose(); toast('이의제기 제출 — ' + a.no); renderAll();
  }
  function openAdmNew(reqId) {
    var r = reqId ? reqById(reqId) : null;
    modalOpen('<div class="bsp-modal-hd"><h3>＋ ADM 등록</h3><button type="button" class="bsp-x" data-bsp-close aria-label="닫기">×</button></div>' +
      '<div class="bsp-grid2"><div class="bsp-field"><label>항공사</label><input class="bsp-input" id="bspAdmAir" value="' + (r && r.airlines && r.airlines[0] ? esc(r.airlines[0]) : 'KE') + '"></div>' +
      '<div class="bsp-field"><label>유형</label><select class="bsp-input" id="bspAdmType"><option value="ADM">ADM</option><option value="AGENCY_FINE">에이전시 벌금</option><option value="ADMIN_FEE">Admin Fee</option><option value="CHARGEBACK">차지백</option></select></div></div>' +
      '<div class="bsp-grid2" style="margin-top:8px"><div class="bsp-field"><label>금액 (원)</label><input class="bsp-input" id="bspAdmAmt" type="number" value="480000"></div>' +
      '<div class="bsp-field"><label>ADM 번호</label><input class="bsp-input" id="bspAdmNo" placeholder="항공사 ADM 번호"></div></div>' +
      '<div class="bsp-grid2" style="margin-top:8px"><div class="bsp-field"><label>수신일</label><input class="bsp-input" id="bspAdmRecv" type="date" value="' + new Date().toISOString().slice(0, 10) + '"></div>' +
      '<div class="bsp-field"><label>PBD 마감일 <small>비우면 pbd_rules 자동</small></label><input class="bsp-input" id="bspAdmPbd" type="date"></div></div>' +
      '<div class="bsp-field" style="margin-top:8px"><label>사유</label><input class="bsp-input" id="bspAdmDesc" placeholder="예: 운임 규정 위반(노쇼) ADM"></div>' +
      '<div class="bsp-field" style="margin-top:8px"><label>증빙 파일 경로 (Storage bsp-documents)</label><input class="bsp-input" id="bspAdmEv" placeholder="bsp/AGT-KR001/BSP-.../adm.pdf"></div>' +
      '<div class="bsp-warnbox" style="margin-top:8px">증빙이 없으면 상계할 수 없습니다(AC-09). PBD 규칙 미설정 시 마감일 수동 입력 필수.</div>' +
      '<div class="bsp-actions"><button type="button" class="bsp-btn primary" data-bsp-act="adm-new-save" data-id="' + (reqId || '') + '">ADM 등록</button><button type="button" class="bsp-btn" data-bsp-close>취소</button></div>');
  }
  function saveAdmNew(reqId) {
    var amt = Number(el('bspAdmAmt').value) || 0;
    if (amt <= 0) { toast('ADM 금액은 0원보다 커야 합니다.'); return; }
    var pbd = el('bspAdmPbd').value || '';
    if (!pbd) { toast('PBD 마감일을 입력해 주세요 (bsp_settings.pbd_rules 미설정).'); return; }
    var seq = D.adms.length + 1;
    var no = 'ADM-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' + ('000' + seq).slice(-4);
    var off = Math.round((new Date(pbd + 'T00:00:00') - new Date(new Date().toISOString().slice(0, 10) + 'T00:00:00')) / 86400000);
    var r = reqId ? reqById(reqId) : null;
    D.adms.unshift({ id: 'an' + Date.now(), no: no, type: el('bspAdmType').value, airline: (el('bspAdmAir').value || '').toUpperCase(), admNo: (el('bspAdmNo').value || '').trim(), amount: amt, raw: '', receivedOffset: 0, pbdOffset: off, pbd: 'pending', settle: 'pending', evidence: (el('bspAdmEv').value || '').trim(), reqNo: r ? r.no : '', desc: (el('bspAdmDesc').value || '').trim(), assignee: '발권담당' });
    modalClose(); toast('ADM 등록 — ' + no); renderAll();
  }
  function admEvidence(id) {
    var a = admById(id); if (!a) return;
    modalOpen('<div class="bsp-modal-hd"><h3>📎 ADM 증빙 — ' + esc(a.no) + '</h3><button type="button" class="bsp-x" data-bsp-close aria-label="닫기">×</button></div>' +
      '<div class="bsp-maskbox">' + esc(a.evidence || '증빙 없음') + '</div>' +
      '<div class="bsp-loc" style="margin-top:6px">Storage bucket <b>bsp-documents</b> (private) · 다운로드는 signed URL(5분). [샘플 경로]</div>' +
      '<div class="bsp-kv" style="margin-top:8px"><div><dt>항공사 ADM 번호</dt><dd>' + esc(a.admNo || '—') + '</dd></div><div><dt>원금(외화)</dt><dd>' + esc(a.raw || '—') + '</dd></div><div><dt>관련 요청</dt><dd>' + esc(a.reqNo || '—') + '</dd></div><div><dt>담당</dt><dd>' + esc(a.assignee || '—') + '</dd></div></div>' +
      (a.disputeNote ? '<div class="bsp-infobox" style="margin-top:8px">이의제기 메모: ' + esc(a.disputeNote) + '</div>' : '') +
      '<div class="bsp-actions"><button type="button" class="bsp-btn" data-bsp-close>닫기</button></div>');
  }
  function admNotice(id) {
    var a = admById(id); if (!a) return;
    var txt = ['멤버스투어 ADM 상계 통지서 (샘플)', '====================================',
      'ADM 번호 : ' + a.no, '유형 : ' + (ADM_TYPE_KO[a.type] || a.type), '항공사 : ' + a.airline, '금액 : ' + num(a.amount) + '원' + (a.raw ? ' (' + a.raw + ')' : ''),
      '수신일 : ' + admOffsetTxt(a.receivedOffset), 'PBD 마감 : ' + (a.pbdOffset == null ? '대상 아님' : admOffsetTxt(a.pbdOffset)),
      '정산 상태 : ' + (SETTLE_KO[a.settle] || a.settle), '사유 : ' + (a.desc || ''),
      '관련 발권 요청 : ' + (a.reqNo || '—'), '', '※ 본 통지서는 샘플 프리뷰입니다. 실제 상계는 발권 담당·최고관리자 확인 후 원장에 기록됩니다.'].join('\r\n');
    csvDown('BSP_ADM_notice_' + a.no + '.txt', ['ADM 상계 통지서'], [[txt]]);
    toast('상계 통지서 다운로드 (샘플) — ' + a.no);
  }

  /* 지갑 관리자 액션 */
  function openDepositModal() {
    modalOpen('<div class="bsp-modal-hd"><h3>💰 입금 확인 등록 <small>최고관리자 전용</small></h3><button type="button" class="bsp-x" data-bsp-close aria-label="닫기">×</button></div>' +
      '<div class="bsp-grid2"><div class="bsp-field"><label>파트너</label><select class="bsp-input" id="bspDepPartner">' + D.partners.map(function (p) { return '<option value="' + p.code + '">' + esc(p.code + ' · ' + p.name) + '</option>'; }).join('') + '</select></div>' +
      '<div class="bsp-field"><label>금액 (원)</label><input class="bsp-input" id="bspDepAmt" type="number" value="2000000"></div></div>' +
      '<div class="bsp-grid2" style="margin-top:8px"><div class="bsp-field"><label>입금일</label><input class="bsp-input" id="bspDepAt" type="date" value="' + new Date().toISOString().slice(0, 10) + '"></div>' +
      '<div class="bsp-field"><label>멱등키 (중복 방지)</label><input class="bsp-input" id="bspDepKey" placeholder="비우면 deposit:파트너:날짜:금액 자동"></div></div>' +
      '<div class="bsp-field" style="margin-top:8px"><label>메모</label><input class="bsp-input" id="bspDepMemo" placeholder="예: 12/25 계좌이체 확인"></div>' +
      '<div class="bsp-loc" style="margin-top:6px">같은 idempotency_key 로 다시 등록하면 1건만 반영됩니다(AC-03). 감사 로그 erp_audit_log 기록.</div>' +
      '<div class="bsp-actions"><button type="button" class="bsp-btn primary" data-bsp-act="deposit-save">입금 확인 등록</button><button type="button" class="bsp-btn" data-bsp-close>취소</button></div>');
  }
  function saveDeposit() {
    var amt = Number(el('bspDepAmt').value) || 0;
    if (amt <= 0) { toast('입금 금액은 0원보다 커야 합니다.'); return; }
    var code = el('bspDepPartner').value, at = el('bspDepAt').value, memo = (el('bspDepMemo').value || '').trim() || '예치금 입금 확인';
    var key = (el('bspDepKey').value || '').trim() || ('deposit:' + code + ':' + at.replace(/-/g, '') + ':' + amt);
    if (D.ledger.some(function (l) { return l.idem === key; })) { toast('같은 멱등키가 이미 있습니다 — 중복 반영 없음'); modalClose(); return; }
    if (code !== D.wallet.partner_code) { toast('[샘플] ' + code + ' 지갑은 미리보기에서 1개 파트너만 표시합니다.'); modalClose(); return; }
    addLedger('deposit', amt, memo + ' · 입금자 ' + D.wallet.partner_name.replace(' (샘플)', ''), 'manual', '', new Date(at + 'T10:00:00+09:00').toISOString());
    D.ledger[0].idem = key;
    modalClose(); toast('입금 확인 등록 — ' + num(amt) + '원'); renderAll();
  }
  function openLimitsModal() {
    var w = D.wallet;
    modalOpen('<div class="bsp-modal-hd"><h3>⚙️ 한도·보증보험 설정 <small>최고관리자 전용</small></h3><button type="button" class="bsp-x" data-bsp-close aria-label="닫기">×</button></div>' +
      '<div class="bsp-grid2"><div class="bsp-field"><label>후불(여신) 한도 (원)</label><input class="bsp-input" id="bspLimCredit" type="number" value="' + (w.credit_limit_krw || 0) + '"></div>' +
      '<div class="bsp-field"><label>보증보험 한도 (원)</label><input class="bsp-input" id="bspLimBond" type="number" value="' + (w.bond_limit_krw || 0) + '"></div></div>' +
      '<div class="bsp-grid3" style="margin-top:8px"><div class="bsp-field"><label>보험사</label><input class="bsp-input" id="bspLimIns" value="' + esc(w.bond_insurer || '') + '"></div>' +
      '<div class="bsp-field"><label>증권번호</label><input class="bsp-input" id="bspLimNo" value="' + esc(w.bond_no || '') + '"></div>' +
      '<div class="bsp-field"><label>만기일</label><input class="bsp-input" id="bspLimExp" type="date" value="' + esc(w.bond_expires_at || '') + '"></div></div>' +
      '<label class="bsp-checkline" style="margin-top:8px"><input type="checkbox" id="bspLimPost" ' + (w.postpaid_enabled ? 'checked' : '') + '> 후불 사용 허용 (postpaid_enabled)</label>' +
      '<div class="bsp-loc" style="margin-top:4px">후불은 여신·보증보험 한도가 모두 0이면 저장이 거부됩니다(AC-10). 만기 지난 보증보험은 0으로 계산합니다.</div>' +
      '<div class="bsp-actions"><button type="button" class="bsp-btn primary" data-bsp-act="limits-save">저장</button><button type="button" class="bsp-btn" data-bsp-close>취소</button></div>');
  }
  function saveLimits() {
    var credit = Number(el('bspLimCredit').value) || 0, bond = Number(el('bspLimBond').value) || 0;
    if (credit < 0 || bond < 0) { toast('한도는 0원 이상이어야 합니다.'); return; }
    if (el('bspLimPost').checked && credit <= 0 && bond <= 0) { toast('후불 불가 — 보증보험·여신 한도를 먼저 등록해 주세요.'); return; }
    D.wallet.credit_limit_krw = credit; D.wallet.bond_limit_krw = bond;
    D.wallet.bond_insurer = el('bspLimIns').value.trim(); D.wallet.bond_no = el('bspLimNo').value.trim();
    D.wallet.bond_expires_at = el('bspLimExp').value; D.wallet.postpaid_enabled = el('bspLimPost').checked;
    modalClose(); toast('한도·보증보험 저장 — 후불 ' + (D.wallet.postpaid_enabled ? '허용' : '선불만')); renderAll();
  }
  function openAdjustModal() {
    modalOpen('<div class="bsp-modal-hd"><h3>↩️ 반대 기표(정정) <small>최고관리자 전용</small></h3><button type="button" class="bsp-x" data-bsp-close aria-label="닫기">×</button></div>' +
      '<div class="bsp-loc">원장은 UPDATE·DELETE·TRUNCATE 가 트리거로 차단됩니다(AC-02). 정정은 반대 기표 + reverses_id + 사유 필수.</div>' +
      '<div class="bsp-grid2" style="margin-top:8px"><div class="bsp-field"><label>금액 (원, + 입금 / − 차감)</label><input class="bsp-input" id="bspAdjAmt" type="number" value="-50000"></div>' +
      '<div class="bsp-field"><label>되돌릴 원장 ID (reverses_id)</label><input class="bsp-input" id="bspAdjRev" type="number" placeholder="예: 12"></div></div>' +
      '<div class="bsp-field" style="margin-top:8px"><label>사유 (필수)</label><input class="bsp-input" id="bspAdjMemo" placeholder="예: 수수료 과다 차감 정정"></div>' +
      '<div class="bsp-actions"><button type="button" class="bsp-btn warn" data-bsp-act="adjust-save">반대 기표 등록</button><button type="button" class="bsp-btn" data-bsp-close>취소</button></div>');
  }
  function saveAdjust() {
    var amt = Number(el('bspAdjAmt').value) || 0, memo = (el('bspAdjMemo').value || '').trim();
    if (!amt) { toast('정정 금액은 0원일 수 없습니다.'); return; }
    if (!memo) { toast('정정 사유(memo)를 입력해 주세요.'); return; }
    addLedger(amt > 0 ? 'adjust_in' : 'adjust_out', amt, '정정 · ' + memo, 'manual', '');
    modalClose(); toast('반대 기표 등록 — ' + num(amt) + '원'); renderAll();
  }

  /* ---------------------------------------------------------------- render all */
  function renderAll() {
    try { renderWallet(); } catch (e) { }
    try { renderAdm(); } catch (e) { }
    try { renderReports(); } catch (e) { }
    try { renderTickets(); } catch (e) { }
    try { renderDesk(); } catch (e) { }
    try { renderDashCards(); } catch (e) { }
  }

  /* ---------------------------------------------------------------- events */
  function onClick(e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-bsp-act],[data-bsp-close]') : null;
    if (!t) return;
    if (t.hasAttribute('data-bsp-close') && !t.hasAttribute('data-bsp-act')) { modalClose(); return; }
    var act = t.getAttribute('data-bsp-act');
    var id = t.getAttribute('data-id') || '';
    switch (act) {
      case 'go': doGo(t.getAttribute('data-t')); break;
      case 'copy-mask': {
        var txt = D.settings.deposit_display_mask || '등록 후 표시';
        try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt); } catch (x) { }
        toast('복사됨 — ' + txt); break;
      }
      case 'deposit-notice': toast('[샘플] 입금 알림 등록 — 입금 확인 시 알림톡·메일 발송 예정'); break;
      case 'ledger-prev': if (S.ledgerPage > 1) { S.ledgerPage--; renderWallet(); } break;
      case 'ledger-next': S.ledgerPage++; renderWallet(); break;
      case 'open-deposit': openDepositModal(); break;
      case 'deposit-save': saveDeposit(); break;
      case 'open-limits': openLimitsModal(); break;
      case 'limits-save': saveLimits(); break;
      case 'open-adjust': openAdjustModal(); break;
      case 'adjust-save': saveAdjust(); break;
      case 'req-filter': S.reqFilter = t.getAttribute('data-f'); S.reqSel = null; renderTickets(); break;
      case 'req-open': S.reqSel = id; renderTickets(); break;
      case 'new-req': openNewReqModal(); break;
      case 'new-req-save': saveNewReq(); break;
      case 'approve-quote': approveQuote(id); break;
      case 'cancel-req': cancelReq(id); break;
      case 'reject-req': rejectReq(id); break;
      case 'reject-save': saveReject(id); break;
      case 'fare-review': fareReview(id); break;
      case 'reissue-req': reissueReq(id); break;
      case 'refund-req': refundReq(id); break;
      case 'refund-apply': refundApply(id); break;
      case 'open-quote': openQuoteModal(id); break;
      case 'quote-save': saveQuote(id); break;
      case 'open-issue': openIssueModal(id); break;
      case 'issue-save': saveIssue(id); break;
      case 'open-reissue': openReissueModal(id); break;
      case 'reissue-save': saveReissue(id); break;
      case 'open-refund-receive': openRefundReceive(id); break;
      case 'refund-receive-save': saveRefundReceive(id); break;
      case 'open-refund-settle': openRefundSettle(id); break;
      case 'refund-settle-save': saveRefundSettle(id); break;
      case 'desk-filter': S.deskFilter = t.getAttribute('data-f'); renderDesk(); break;
      case 'desk-sel': S.deskSel = id; renderDesk(); break;
      case 'adm-filter': S.admFilter = t.getAttribute('data-f'); renderAdm(); break;
      case 'adm-reserve': admReserve(id); break;
      case 'adm-deduct': admDeduct(id); break;
      case 'adm-waive': admWaive(id); break;
      case 'adm-dispute': admDispute(id); break;
      case 'adm-dispute-save': admDisputeSave(id); break;
      case 'adm-evidence': admEvidence(id); break;
      case 'adm-notice': admNotice(id); break;
      case 'open-adm-new': openAdmNew(id); break;
      case 'adm-new-save': saveAdmNew(id); break;
      case 'rep-tab': S.repTab = t.getAttribute('data-t'); renderReports(); break;
      case 'csv': {
        var m = reportMatrix();
        var fname = 'bsp_report_' + S.repTab + '_' + (S.repMonth === 'all' ? 'all' : S.repMonth) + '.csv';
        csvDown(fname, m.head, m.rows);
        toast('CSV 다운로드 — ' + fname + ' (UTF-8 BOM)');
        break;
      }
      default: break;
    }
  }
  function onChange(e) {
    var t = e.target; if (!t || !t.getAttribute) return;
    var k = t.getAttribute('data-bsp-change');
    if (k === 'ledger-type') { S.ledgerType = t.value; S.ledgerPage = 1; renderWallet(); }
    else if (k === 'rep-month') { S.repMonth = t.value; renderReports(); }
  }
  function onInput(e) {
    var t = e.target; if (!t || !t.getAttribute) return;
    if (t.getAttribute('data-bsp-input') === 'req-search') {
      S.reqSearch = t.value; renderTickets();
    } else if (t.id === 'bspNCorp') {
      var box = el('bspNCorpBox'); if (box) box.hidden = !t.checked;
    }
  }
  function bindOnce() {
    if (bindOnce.done) return; bindOnce.done = true;
    document.addEventListener('click', onClick);
    document.addEventListener('change', onChange);
    document.addEventListener('input', onInput);
    /* 언어 변경(html[lang]) 시 다시 그림 */
    try {
      var mo = new MutationObserver(function () { renderAll(); });
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
    } catch (e) { }
    /* 파트너 홈 히어로가 다시 그려지면 카드 3개 재주입 */
    try {
      var host = el('slimPartnerHero');
      if (host) {
        var mo2 = new MutationObserver(function () { if (el('bspDashCards') && !el('bspDashCards').childNodes.length) renderDashCards(); });
        mo2.observe(host, { childList: true, subtree: true });
      }
    } catch (e) { }
  }

  /* ---------------------------------------------------------------- public */
  function onShow(tab) {
    S.tab = tab || S.tab;
    bindOnce();
    renderAll();
  }
  function onView() { renderAll(); }
  function onLang() { renderAll(); }
  function init() {
    bindOnce();
    S.tab = (location.hash || '').replace(/^#/, '') || S.tab;
    renderAll();
  }

  global.BSP_CONSOLE = {
    VERSION: VERSION,
    init: init,
    onShow: onShow,
    onView: onView,
    onLang: onLang,
    renderAll: renderAll,
    // 데모 상태(테스트·검증용 읽기 전용 핸들)
    _demo: D,
    _state: S,
    _calc: walletCalc
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(init, 0); });
  else setTimeout(init, 0);
})(typeof window !== 'undefined' ? window : this);
