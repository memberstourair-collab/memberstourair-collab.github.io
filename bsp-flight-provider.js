/*
  MEMBERS Tour / MAN TO MAN Korea — proprietary file: bsp-flight-provider.js
  © 2026 MAN TO MAN Korea · MEMBERS Tour. All rights reserved.
  Unauthorized reproduction, distribution or automated collection is prohibited.
  https://memberstourkorea.com/rights.html
*/
/* ============================================================================
   ✈️ BSP 콘솔 — FlightProvider 어댑터 (Phase 2 대비 · 2026-12-25)
   ----------------------------------------------------------------------------
   · Phase 1 은 ManualProvider (수동 처리 대기) 로 동작합니다.
   · Phase 2 에서 NUUA Aggregator / 타이드스퀘어 Halo / 토파스·세이버 API 중
     1개만 갈아 끼우도록 동일한 인터페이스(FlightProvider)를 구현합니다.
   · ⚠️ 이 파일은 클라이언트 UI 골격입니다. 실제 API 호출은 Phase 2 에서
     서버 계층(Supabase Edge Function / Cloudflare Worker)만 수행합니다.
     provider API key·토큰은 서버 환경변수에만 두고, public 코드·저장소에
     절대 넣지 않습니다. (bsp_settings.flight_provider 기본값 'manual')
   · 모든 호출은 멱등키(idempotencyKey)를 받고, 원문 응답 로그는 서버에서
     비밀값을 제외하고 별도 로그 테이블에 남기는 것을 전제로 합니다.
   ========================================================================== */
(function (global) {
  'use strict';
  var VERSION = '20261225a';

  /**
   * @typedef {'Y'|'W'|'C'|'F'} CabinClass
   * @typedef {{ type:'ADT'|'CHD'|'INF', lastName:string, firstName:string, birthDate?:string, docNo?:string, nationality?:string }} PaxInput
   * @typedef {{ airline:string, flightNo:string, from:string, to:string, depAt:string, arrAt:string, cabin:CabinClass, rbd?:string }} SegmentInput
   * @typedef {{ segments:SegmentInput[], pax:PaxInput[] }} SearchRequest
   * @typedef {{ quoteId:string, provider:string, currency:string, fareKrw:number, taxKrw:number, totalKrw:number, fareRules?:string, expiresAt:string }} FareQuote
   * @typedef {{ ok:true, pnr:string, ticketNumbers:string[], documents?:Array<{kind:'ticket_pdf'|'itinerary'|'fare_breakdown', path:string}> }
   *         | { ok:false, code:string, message:string, needsManual?:boolean }} IssueResult
   * @typedef {{ pnr:string, ticketNumbers:string[], newSegments:SegmentInput[], reason?:string }} ReissueRequest
   * @typedef {{ pnr:string, ticketNumbers:string[], reason?:string }} RefundRequest
   * @typedef {{ ok:true, refundKrw:number, airlineRefundedAt?:string, pending?:boolean } | { ok:false, code:string, message:string }} RefundResult
   * @typedef {{ status:'pending'|'refunded'|'rejected', amountKrw?:number, at?:string }} RefundStatus
   * @typedef {{ admNo:string, pnr:string, airline:string, amountKrw:number, receivedAt:string, deadline?:string, evidenceUrl?:string }} AdmListItem
   * @typedef {{ ok:boolean, event?:string, refId?:string }} WebhookResult
   */

  /* --------------------------------------------------------------------------
     FlightProvider 인터페이스 (문서 겸용 — 구현 시 이 메서드 집합을 그대로 구현)
     --------------------------------------------------------------------------
     name        : string                       // 'manual' | 'nuua' | 'halo' | 'topas' | 'sabre'
     searchFare?(req: SearchRequest): Promise<FareQuote[]>
     priceFare(quoteId): Promise<FareQuote>
     holdSeat?(quoteId, pax: PaxInput[]): Promise<{ holdId, expiresAt }>
     issueTicket({ quoteId, pnr?, pax }): Promise<IssueResult>
     reissue(req: ReissueRequest): Promise<IssueResult>
     refund(req: RefundRequest): Promise<RefundResult>
     getRefundStatus(pnr): Promise<RefundStatus>
     getAdmList?(from, to): Promise<AdmListItem[]>
     handleWebhook?(payload, signature): Promise<WebhookResult>
     -------------------------------------------------------------------------- */

  /* Phase 1 기본 구현체 — 모든 메서드가 "수동 처리 대기" 결과를 돌려주고,
     직원이 발권 데스크(#bsp-desk)에서 운임·PNR·e-티켓 번호를 등록합니다. */
  function ManualProvider() {
    this.name = 'manual';
  }
  ManualProvider.prototype.searchFare = function () {
    return Promise.resolve([]);
  };
  ManualProvider.prototype.priceFare = function () {
    return Promise.reject(new Error('MANUAL: 직원이 견적을 입력합니다'));
  };
  ManualProvider.prototype.holdSeat = function (quoteId) {
    return Promise.resolve({ holdId: 'manual-hold:' + String(quoteId || ''), expiresAt: '' });
  };
  ManualProvider.prototype.issueTicket = function () {
    return Promise.resolve({ ok: false, code: 'MANUAL', message: '직원이 GDS에서 발권 후 등록합니다', needsManual: true });
  };
  ManualProvider.prototype.reissue = function () {
    return Promise.resolve({ ok: false, code: 'MANUAL', message: '직원 처리', needsManual: true });
  };
  ManualProvider.prototype.refund = function () {
    return Promise.resolve({ ok: false, code: 'MANUAL', message: '직원 처리', needsManual: true });
  };
  ManualProvider.prototype.getRefundStatus = function () {
    return Promise.resolve({ status: 'pending' });
  };
  ManualProvider.prototype.getAdmList = function () {
    return Promise.resolve([]);
  };
  ManualProvider.prototype.handleWebhook = function () {
    return Promise.resolve({ ok: true, event: 'manual_ignored' });
  };

  /* Phase 2 자리 — 아직 설정되지 않은 provider 는 동일 인터페이스로 "미설정" 을 돌려줍니다 */
  function notConfigured(name) {
    return function () {
      return Promise.resolve({ ok: false, code: 'PROVIDER_NOT_CONFIGURED', message: name + ' 어댑터는 Phase 2 에서 연결합니다', needsManual: true });
    };
  }
  function Phase2Provider(name) {
    this.name = name;
    this.priceFare = function () { return Promise.reject(new Error('PROVIDER_NOT_CONFIGURED: ' + name)); };
  }
  ['searchFare', 'issueTicket', 'reissue', 'refund', 'getRefundStatus', 'getAdmList', 'handleWebhook'].forEach(function (m) {
    Phase2Provider.prototype[m] = notConfigured('phase2');
  });

  var REGISTRY = {
    manual: function () { return new ManualProvider(); },
    nuua: function () { return new Phase2Provider('nuua'); },
    halo: function () { return new Phase2Provider('halo'); },
    topas: function () { return new Phase2Provider('topas'); },
    sabre: function () { return new Phase2Provider('sabre'); }
  };

  /** @param {string} name @returns {object} FlightProvider 구현체 */
  function getProvider(name) {
    var k = String(name || 'manual').toLowerCase();
    var f = REGISTRY[k];
    return f ? f() : new ManualProvider();
  }
  function registerProvider(name, factory) {
    REGISTRY[String(name || '').toLowerCase()] = factory;
  }
  function listProviders() {
    return ['manual', 'nuua', 'halo', 'topas', 'sabre'];
  }

  /* 상태 머신 정의 — 다른 모듈에서도 같은 표를 씁니다 (14단계) */
  var TICKET_STATUSES = [
    'requested', 'fare_review', 'quoted', 'held', 'ticketed',
    'reissue_requested', 'reissued', 'refund_requested',
    'airline_refund_pending', 'airline_refunded', 'refund_settled',
    'rejected', 'cancelled', 'expired'
  ];
  /* [from, to, who] — who: 'staff' | 'partner' | 'corp' | 'approver' | 'auto' */
  var TICKET_TRANSITIONS = [
    ['requested', 'fare_review', 'staff'],
    ['requested', 'quoted', 'staff'],
    ['fare_review', 'quoted', 'staff'],
    ['quoted', 'held', 'approver'],
    ['quoted', 'rejected', 'staff'],
    ['quoted', 'expired', 'auto'],
    ['held', 'ticketed', 'staff'],
    ['held', 'cancelled', 'any'],
    ['held', 'expired', 'auto'],
    ['requested', 'cancelled', 'any'],
    ['quoted', 'cancelled', 'any'],
    ['ticketed', 'reissue_requested', 'partner'],
    ['reissued', 'reissue_requested', 'partner'],
    ['reissue_requested', 'reissued', 'staff'],
    ['ticketed', 'refund_requested', 'partner'],
    ['reissued', 'refund_requested', 'partner'],
    ['refund_requested', 'airline_refund_pending', 'staff'],
    ['airline_refund_pending', 'airline_refunded', 'staff'],
    ['airline_refunded', 'refund_settled', 'staff']
  ];

  global.BSP_FLIGHT_PROVIDER = {
    VERSION: VERSION,
    ManualProvider: ManualProvider,
    Phase2Provider: Phase2Provider,
    getProvider: getProvider,
    registerProvider: registerProvider,
    listProviders: listProviders,
    TICKET_STATUSES: TICKET_STATUSES,
    TICKET_TRANSITIONS: TICKET_TRANSITIONS
  };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = global.BSP_FLIGHT_PROVIDER;
  }
})(typeof window !== 'undefined' ? window : this);
