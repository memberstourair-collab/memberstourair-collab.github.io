/*
  MAN TO MAN Korea / MEMBERS Tour — proprietary file: mkmart.js
  Origin: MTM-ORIGIN-20261209-CAB98972
  © 2026 MAN TO MAN Korea · MEMBERS Tour. All rights reserved.
  Unauthorized reproduction, distribution or automated collection is prohibited.
  https://mantomankorea.com/rights.html
*/
/* ==========================================================================
   엠샵 (M-Shop · 멤버스샵) — 여행 기어 · K-뷰티·특산물 · 남대문·동대문 · 전통시장 · 바우처 · B2E
   (2026-12-30 엠샵 전환 · MEMBERS GOLD(#gold)는 별도 독립 채널)
   Self-contained shop module shared by both sites.
     · mantomankorea.com    → consumer shop, full-screen overlay (#mshop · #mkmart legacy · #mkkfood)
     · memberstourkorea.com → partner seller centre (엠샵 상품 등록 · 입점), overlay (#mshop · #mkmart)
   All DOM hooks are data-mk* attributes, so nothing collides with either site's
   own handlers. Cart / seller products / applications are kept in localStorage
   and, when the Supabase tables exist, in the shared database as well
   (mart_products · mart_sellers · mart_orders). The local copy is the fallback,
   so the shop keeps working before the SQL has been run.
   v20261230mshop2 — B2B→B2C 실연동 수정: 파트너 센터(memberstour) 등록 상품 site:'both' 저장 + 맨투맨 sbPull 이 both·mantoman·members(≠none) 허용 → 맨투맨 엠샵 실시간 노출 · DB 재조회 시 shipMode 를 delivery 문구에서 역추론(숙소 배송→sukbak · 공항 수령→gonghang · 해외 직배송/EMS→jikgu · 모바일→mobile · 그 외→kuknae) + tracks 를 cat 에서 매핑 → 새 브라우저에서도 배지·특화관 유지 · 상품 등록 폼 「정가(선택)」 입력칸(list_price 저장) · 셀러 매뉴얼 하자·오배송 환불 문구 전자상거래법 제17조 기준(수령 후 3개월 이내 또는 사실을 안 날부터 30일 이내)
   v20261230mshop — 엠샵 전환: 6개 특화관(여행 기어 · K-뷰티·특산물 · 남대문·동대문 · 전통시장·도매시장 ·
     모바일 바우처·체험권 · 회원·기업(B2E) 특가관) · 배송 방식 배지(국내택배/숙소 배송/공항 수령/해외 직배송) ·
     엠샵 입점 · 상품 등록(사업자등록번호·통신판매업 신고번호 확인 · 배송 방식 선택 · 4개 국어 노출 안내) ·
     통신판매중개 고지 · #mshop/#mkmart 호환 · window.MSHOP 별칭 · 🍜 K-FOOD MALL 전용관 유지
   ========================================================================== */
(function () {
  'use strict';
  if (window.MKMART && window.MKMART.v === '20261230mshop2') return;

  var IMG = 'images/mkmart/';
  var K = { cart: 'mk_cart_v1', mine: 'mk_seller_v1', join: 'mk_join_v1', order: 'mk_order_v1' };

  /* ------------------------------------------------------- shared database */
  var DB = {
    url: 'https://bbrdnbmhdpkxvzoqtbjs.supabase.co',
    key: 'sb_publishable_KRQt77DpmURpjOVdbA8Qpg_plVaDsHT',   /* publishable key 만 (공개 가능) */
    tables: { products: 'mart_products', sellers: 'mart_sellers', orders: 'mart_orders' }
  };
  var SITE = (function () {
    try {
      var h = String(location.hostname || '');
      if (h.indexOf('mantoman') >= 0) return 'mantoman';
      if (h.indexOf('memberstour') >= 0) return 'members';
    } catch (e) { /* file:// */ }
    return 'both';
  })();
  function sbReq(table, method, q, body, prefer) {
    if (!window.fetch) return Promise.reject(new Error('no fetch'));
    var h = { 'apikey': DB.key, 'Authorization': 'Bearer ' + DB.key, 'Content-Type': 'application/json' };
    if (prefer) h['Prefer'] = prefer;
    return fetch(DB.url + '/rest/v1/' + table + (q || ''), {
      method: method, headers: h, body: body ? JSON.stringify(body) : undefined
    }).then(function (r) {
      if (!r.ok) return r.text().then(function (x) { throw new Error('supabase ' + r.status + ' ' + String(x).slice(0, 160)); });
      if (r.status === 204) return null;
      return r.text().then(function (x) { try { return x ? JSON.parse(x) : null; } catch (e) { return null; } });
    });
  }
  /* mart_products 에는 ship_mode·tracks 컬럼이 없다 — 배송 안내 문구(delivery)와 카테고리(cat)에서 역추론해
     DB 에서 다시 읽어도(새 브라우저) 배송 방식 배지·특화관 배지가 그대로 유지되게 한다 */
  function shipModeFromRow(r) {
    if (r && r.ship_mode && SHIPMODES[r.ship_mode]) return r.ship_mode;   /* 컬럼이 생기면 그 값을 우선 */
    var d = String((r && r.delivery) || '');
    if (d.indexOf('숙소') >= 0) return 'sukbak';
    if (d.indexOf('공항') >= 0) return 'gonghang';
    if (d.indexOf('직배송') >= 0 || d.toUpperCase().indexOf('EMS') >= 0) return 'jikgu';
    if (d.indexOf('모바일') >= 0) return 'mobile';
    return 'kuknae';
  }
  var HALL_IDS = { gear: 1, kbeauty: 1, namdaemun: 1, market: 1, voucher: 1, b2e: 1 };
  function tracksFromRow(r) {
    if (r && Object.prototype.toString.call(r.tracks) === '[object Array]' && r.tracks.length) return r.tracks;
    var c = String((r && r.cat) || '');
    return HALL_IDS[c] ? [c] : null;
  }
  function rowToProduct(r) {
    if (!r || !r.id) return null;
    return {
      id: String(r.id), name: r.name || '', seller: r.seller || '엠샵',
      cat: r.cat || 'etc', ship: r.ship || '국내배송', origin: r.origin || '대한민국',
      price: Number(r.price) || 0, list: Number(r.list_price) || 0, whole: Number(r.whole_price) || 0,
      moq: Number(r.moq) || 1, delivery: r.delivery || '', desc: r.description || '',
      img: r.img || '', remote: true, mine: false,
      shipMode: shipModeFromRow(r), tracks: tracksFromRow(r)
    };
  }
  function productToRow(p) {
    return {
      id: String(p.id), name: p.name, seller: p.seller || '엠샵', seller_ref: p.sellerRef || null,
      cat: p.cat || 'etc', ship: p.ship || '국내배송', origin: p.origin || '대한민국',
      price: Number(p.price) || 0, list_price: Number(p.list) || 0, whole_price: Number(p.whole) || 0,
      moq: Number(p.moq) || 1, delivery: p.delivery || '', description: p.desc || '',
      img: p.img || '', status: 'live', site: 'both'   /* 파트너 센터(memberstour) 등록 상품도 맨투맨(mantomankorea) 엠샵에 노출 */
    };
  }

  /* ---------------------------------------------------------------- storage */
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }

  /* ------------------------------------------------------------------ data */
  var CATS = [
    { id: 'all', label: '전체' },
    { id: 'jikgu', label: '해외직구' },
    { id: 'dome', label: '수출입 도소매' },
    { id: 'beauty', label: '뷰티·건강' },
    { id: 'food', label: '국내 특산·식품' },
    { id: 'life', label: '생활·가전' },
    { id: 'gear', label: '🧳 여행 기어' },
    { id: 'kbeauty', label: '💄 K-뷰티·특산물' },
    { id: 'namdaemun', label: '👕 남대문·동대문' },
    { id: 'market', label: '🎪 전통시장·도매시장' },
    { id: 'voucher', label: '🎟️ 바우처·체험권' },
    { id: 'b2e', label: '🏢 회원·기업 B2E' }
  ];
  var CAT_LABEL = {
    beauty: '뷰티·건강', food: '국내 특산·식품', life: '생활·가전', etc: '기타', gear: '여행 기어',
    fashion: 'K-패션·잡화', kbeauty: 'K-뷰티·특산물', namdaemun: '남대문·동대문 특화관',
    market: '전통시장·도매시장관', voucher: '모바일 바우처·체험권', b2e: '회원·기업(B2E) 특가관'
  };
  var SHIP_CLASS = { '해외직구': 'jikgu', '국내배송': 'kuknae', '수출입도매': 'dome' };
  /* 배송 방식 배지 — 국내택배 / 숙소 배송 / 공항 수령 / 해외 직배송 (+ 모바일 발송) */
  var SHIPMODES = {
    kuknae: { label: '국내택배', ic: '🚚' },
    sukbak: { label: '숙소 배송', ic: '🏨' },
    gonghang: { label: '공항 수령', ic: '🛫' },
    jikgu: { label: '해외 직배송', ic: '✈️' },
    mobile: { label: '모바일 발송', ic: '📱' }
  };
  var SHIP_DELIVERY = {
    kuknae: '국내 택배 · 1~2일', sukbak: '숙소 배송 · 1~2일', gonghang: '인천공항 수령 · 1~2일',
    jikgu: '해외 직배송 · 7~14일', mobile: '모바일 발송 · 즉시'
  };
  function shipModeOf(p) {
    if (p && p.shipMode && SHIPMODES[p.shipMode]) return p.shipMode;
    if (!p) return 'kuknae';
    if (p.ship === '해외직구') return 'jikgu';
    if (p.ship === '국내배송') return 'kuknae';
    return '';
  }
  function shipModeLabel(p) {
    var sm = shipModeOf(p);
    if (sm) return SHIPMODES[sm].ic + ' ' + SHIPMODES[sm].label;
    return p && p.ship ? p.ship : '국내택배';
  }
  /* 엠샵 6개 특화관 — 카테고리 칩과 연결되는 대표 트랙 */
  var HALLS = [
    { id: 'gear', ic: '🧳', t: '여행 기어', s: 'eSIM · 어댑터 · 캐리어 · 촬영용품' },
    { id: 'kbeauty', ic: '💄', t: 'K-뷰티 · 특산물', s: '숙소 배송 · 공항 수령 · 해외 직배송' },
    { id: 'namdaemun', ic: '👕', t: '남대문 · 동대문 특화관', s: '아동복 · 액세서리 · K-패션 · 잡화' },
    { id: 'market', ic: '🎪', t: '전통시장 · 도매시장관', s: '광장시장 · 망원시장 · 부산 국제시장' },
    { id: 'voucher', ic: '🎟️', t: '모바일 바우처 · 체험권', s: 'eSIM · 한복 · 쿠킹클래스 · 리무진' },
    { id: 'b2e', ic: '🏢', t: '회원 · 기업체(B2E) 특가관', s: '단체 웰컴키트 · 명절 선물세트' }
  ];
  var TRACK_BADGE = {
    gear: '🧳 여행 기어', kbeauty: '💄 K-뷰티·특산물', namdaemun: '👕 남대문·동대문',
    market: '🎪 전통시장', voucher: '🎟️ 바우처·체험권', b2e: '🏢 B2E 특가'
  };

  var SEED = [
    { id: 'p01', name: '데일리 멀티비타민 500정 (미국 정품 직구)', seller: '엠샵 글로벌 · 미국',
      cat: 'beauty', ship: '해외직구', origin: '미국', price: 29900, list: 39900, moq: 1,
      delivery: '미국 발송 · 7~10일', img: IMG + 'p01.jpg',
      desc: '하루 한 정으로 챙기는 종합 비타민·미네랄 23종. 미국 현지 정품 매장 발송 후 국내 검수 없이 직배송되며, 통관 시 개인통관고유부호가 필요합니다.' },
    { id: 'p02', name: '마누카 허니 MGO 250+ 500g (호주 직구)', seller: '호주건강마트',
      cat: 'beauty', ship: '해외직구', origin: '호주', price: 42000, list: 58000, moq: 1,
      delivery: '호주 발송 · 7~10일', img: IMG + 'p02.jpg',
      desc: '호주산 마누카 원액을 그대로 담은 500g 자·병 제품입니다. 항공 직배송으로 신선도를 지키고, 통관 완료 후 국내 택배로 전달됩니다.' },
    { id: 'p03', name: '무선 미니 마사지건 4단계 진동 (일본 직구)', seller: '도쿄셀렉트',
      cat: 'life', ship: '해외직구', origin: '일본', price: 39800, list: 69000, moq: 1,
      delivery: '일본 발송 · 5~8일', img: IMG + 'p03.jpg',
      desc: '한 손에 들어오는 무게 480g 미니 마사지건. 4단계 진동과 4종 헤드로 어깨·종아리·발바닥까지 사용할 수 있고, USB-C로 충전합니다.' },
    { id: 'p04', name: 'USB 충전식 LED 스탠드 (중국 도매 · MOQ 50)', seller: '이우무역',
      cat: 'life', ship: '수출입도매', origin: '중국', price: 6900, list: 12000, moq: 50,
      delivery: '중국 선적 · 12~18일', img: IMG + 'p04.jpg',
      desc: '3단계 밝기·색온도 조절이 되는 접이식 LED 스탠드. 사무실·매장 납품용으로 최소 50개부터 공급하며, 수량에 따라 단가를 다시 협의합니다.' },
    { id: 'p05', name: '프리미엄 캐슈넛 500g (베트남 도매 · MOQ 20)', seller: '하노이푸드',
      cat: 'food', ship: '수출입도매', origin: '베트남', price: 8900, list: 13000, moq: 20,
      delivery: '베트남 선적 · 10~15일', img: IMG + 'p05.jpg',
      desc: '베트남 빈프억산 캐슈넛 W240 등급. 무염 로스팅으로 고소하며, 과자·베이커리·카페 납품용 박스 단위 공급도 가능합니다.' },
    { id: 'p06', name: '한우 사골곰탕 10팩 (강원 횡성)', seller: '횡성한우축산',
      cat: 'food', ship: '국내배송', origin: '대한민국', price: 32000, list: 45000, moq: 1,
      delivery: '국내 택배 · 1~2일', img: IMG + 'p06.jpg',
      desc: '횡성 한우 사골을 12시간 고아낸 진한 곰탕. 1팩 400g, 10팩 세트로 데우기만 하면 됩니다. 방부제·MSG 무첨가입니다.' },
    { id: 'p07', name: '제주 유채꿀 500g (무농약)', seller: '제주벌꿀농원',
      cat: 'food', tracks: ['kbeauty'], ship: '국내배송', origin: '대한민국', price: 18500, list: 24000, moq: 1,
      delivery: '국내 택배 · 1~2일', img: IMG + 'p07.jpg',
      desc: '제주 4월 유채꽃에서 딴 단일 화종 꿀. 향이 은은하고 단맛이 깔끔해 차·요거트에 잘 어울립니다. 무농약 재배지에서 채밀했습니다.' },
    { id: 'p08', name: '완도 활전복 1kg (당일 손질 · 8~10미)', seller: '완도바다수산',
      cat: 'food', tracks: ['kbeauty'], ship: '국내배송', origin: '대한민국', price: 39000, list: 52000, moq: 1,
      delivery: '국내 택배 · 1일(새벽)', img: IMG + 'p08.jpg',
      desc: '완도 청정해역에서 자란 활전복을 주문 당일 손질해 아이스팩으로 보냅니다. 1kg 기준 8~10미, 회·구이·죽 모두 좋습니다.' },
    { id: 'p09', name: 'K-뷰티 저자극 세럼 2종 세트 (수출용 · MOQ 30)', seller: 'K-뷰티랩',
      cat: 'beauty', tracks: ['kbeauty'], ship: '수출입도매', origin: '대한민국', price: 12500, list: 19000, moq: 30,
      delivery: '국내 출고 · 해외 선적 7~12일', img: IMG + 'p09.jpg',
      desc: '히알루론산·나이아신아마이드 세럼 2종 세트. 해외 유통사·면세 채널 공급용으로 영어·중국어 라벨과 수출 서류를 함께 준비합니다.' },
    { id: 'p10', name: '국내산 홍삼 스틱 30포 (6년근)', seller: '금산인삼영농',
      cat: 'beauty', tracks: ['kbeauty'], ship: '국내배송', origin: '대한민국', price: 26900, list: 38000, moq: 1,
      delivery: '국내 택배 · 1~2일', img: IMG + 'p10.jpg',
      desc: '6년근 금산 홍삼 농축액을 한 포에 담았습니다. 물 없이 바로 먹는 스틱형 30포, 선물 포장도 가능합니다.' },

    /* ---- 엠샵 특화관 데모 라인업 (2026-12-30) · 실제 입점 셀러 상품으로 순차 교체 ---- */
    { id: 'g01', name: '한국 eSIM 5일 무제한 데이터 (QR 즉시 발송)', seller: '엠샵 디지털 라운지',
      cat: 'gear', tracks: ['gear', 'voucher'], ship: '국내배송', shipMode: 'mobile', origin: '대한민국', price: 17900, list: 24900, moq: 1,
      delivery: '주문 접수 후 QR · 설치 안내 발송', img: '', emoji: '📱', tint: '#EAF6FF',
      desc: '인천공항 도착 즉시 쓸 수 있는 한국 eSIM 5일 무제한 데이터입니다. QR 코드로 바로 설치하며, 주문·상담 접수 후 담당자가 설치 안내를 보내드립니다.' },
    { id: 'g02', name: '여행용 멀티 어댑터 65W USB-C (한·미·영·EU)', seller: '엠샵 트래블 기어',
      cat: 'gear', tracks: ['gear'], ship: '국내배송', shipMode: 'kuknae', origin: '대한민국', price: 21900, list: 32000, moq: 1,
      delivery: '국내 택배 · 1~2일', img: '', emoji: '🔌', tint: '#FFF4E3',
      desc: '65W PD 고속충전을 지원하는 4구 멀티 어댑터. 한국·미국·영국·유럽형 플러그를 한 몸에 담아 노트북·스마트폰을 동시에 충전합니다.' },
    { id: 'g03', name: '접이식 하드 캐리어 20인치 (기내 반입)', seller: '엠샵 트래블 기어',
      cat: 'gear', tracks: ['gear'], ship: '국내배송', shipMode: 'kuknae', origin: '대한민국', price: 89000, list: 129000, moq: 1,
      delivery: '국내 택배 · 1~2일', img: '', emoji: '🧳', tint: '#EEF9EC',
      desc: '기내 반입 규격 20인치 하드 캐리어. TSA 잠금장치와 360° 저소음 바퀴, 접이식 손잡이를 갖춰 보관이 간편합니다.' },
    { id: 'g04', name: '스마트폰 짐벌 셀카봉 4단 삼각대', seller: '엠샵 트래블 기어',
      cat: 'gear', tracks: ['gear'], ship: '국내배송', shipMode: 'sukbak', origin: '대한민국', price: 34900, list: 49000, moq: 1,
      delivery: '서울 숙소 배송 · 1~2일', img: '', emoji: '📸', tint: '#F3F0FF',
      desc: '여행 브이로그용 4단 접이식 짐벌 셀카봉. 블루투스 리모컨과 삼각대를 기본 포함하고, 숙소 주소로 바로 받아볼 수 있습니다.' },
    { id: 'kb01', name: 'K-뷰티 데일리 시트마스크 10매 (숙소 배송)', seller: 'K-뷰티랩',
      cat: 'beauty', tracks: ['kbeauty'], ship: '국내배송', shipMode: 'sukbak', origin: '대한민국', price: 14900, list: 22000, moq: 1,
      delivery: '서울 숙소 배송 · 1~2일', img: '', emoji: '🧴', tint: '#EAF6FF',
      desc: '히알루론산 수분 시트마스크 10매 세트. 호텔 프런트·에어비앤비로 배송되어 여행 중에도 매일 촉촉하게 케어할 수 있습니다.' },
    { id: 'nd01', name: '남대문 아동복 상하 세트 (2~7세)', seller: '남대문 키즈마켓',
      cat: 'fashion', tracks: ['namdaemun'], ship: '국내배송', shipMode: 'sukbak', origin: '대한민국', price: 18900, list: 26000, moq: 1,
      delivery: '서울 숙소 배송 · 1~2일', img: '', emoji: '🧸', tint: '#FFF0F3',
      desc: '남대문 도소매 브랜드의 아동복 상하 세트입니다. 면 100% 소재로 부드럽고, 외국인 여행객은 숙소 배송·공항 수령 중 선택할 수 있습니다.' },
    { id: 'nd02', name: '동대문 K-패션 니트 가디건 (남녀공용)', seller: '동대문 패션랩',
      cat: 'fashion', tracks: ['namdaemun'], ship: '해외직구', shipMode: 'jikgu', origin: '대한민국', price: 32900, list: 45000, moq: 1,
      delivery: '해외 직배송 · 7~10일', img: '', emoji: '🧥', tint: '#F2F7FF',
      desc: '동대문 도매 브랜드의 남녀공용 니트 가디건. 해외 바이어·여행객 모두 주문할 수 있고 해외 직배송으로 보내드립니다.' },
    { id: 'nd03', name: '남대문 액세서리 5종 세트 (헤어핀·귀걸이)', seller: '남대문 액세서리상회',
      cat: 'fashion', tracks: ['namdaemun'], ship: '국내배송', shipMode: 'gonghang', origin: '대한민국', price: 12900, list: 18000, moq: 1,
      delivery: '인천공항 수령 · 1~2일', img: '', emoji: '💍', tint: '#FFF7E3',
      desc: '남대문 도소매 상회의 헤어핀·귀걸이 5종 세트. 출국 전 인천공항 수령 데스크에서 찾아 갈 수 있어 짐이 늘지 않습니다.' },
    { id: 'mk01', name: '광장시장 전통 유기그릇 2인 세트', seller: '광장시장 상인회',
      cat: 'food', tracks: ['market'], ship: '국내배송', shipMode: 'sukbak', origin: '대한민국', price: 34900, list: 46000, moq: 1,
      delivery: '서울 숙소 배송 · 1~2일', img: '', emoji: '🍚', tint: '#F5F1E8',
      desc: '광장시장 상인회가 고른 전통 유기그릇 2인 세트(밥그릇·국그릇·반찬그릇). 안전 포장 후 숙소로 배송됩니다.' },
    { id: 'mk02', name: '망원시장 수제 떡볶이 밀키트 2인분', seller: '망원시장 상회',
      cat: 'food', tracks: ['market'], ship: '국내배송', shipMode: 'kuknae', origin: '대한민국', price: 11900, list: 15000, moq: 1,
      delivery: '국내 택배 · 1~2일', img: '', emoji: '🌶️', tint: '#FFEFEC',
      desc: '망원시장 인기 떡볶이집 레시피를 그대로 담은 2인분 밀키트. 떡·어묵·양념이 함께 들어 있어 냄비 하나면 완성됩니다.' },
    { id: 'mk03', name: '부산 국제시장 수제 어묵 모둠 1kg (냉동)', seller: '부산 국제시장',
      cat: 'food', tracks: ['market'], ship: '국내배송', shipMode: 'kuknae', origin: '대한민국', price: 19900, list: 27000, moq: 1,
      delivery: '국내 택배 · 1~2일 (아이스팩)', img: '', emoji: '🍢', tint: '#EAF6FF',
      desc: '부산 국제시장 수제 어묵 5종을 모둠으로 담았습니다. 냉동 아이스팩 포장으로 신선하게 도착합니다.' },
    { id: 'vc01', name: '한복 대여 체험권 (2시간 · 경복궁 인근)', seller: '엠샵 체험단',
      cat: 'voucher', tracks: ['voucher'], ship: '국내배송', shipMode: 'mobile', origin: '대한민국', price: 25000, list: 35000, moq: 1,
      delivery: '모바일 바우처 · 주문 후 발송', img: '', emoji: '👘', tint: '#FFF0F3',
      desc: '경복궁 인근 대여점에서 2시간 동안 한복을 빌릴 수 있는 모바일 체험권입니다. 주문 접수 후 바우처 코드를 보내드립니다.' },
    { id: 'vc02', name: 'K-푸드 쿠킹클래스 체험권 (김치·김밥 2인)', seller: '엠샵 체험단',
      cat: 'voucher', tracks: ['voucher'], ship: '국내배송', shipMode: 'mobile', origin: '대한민국', price: 59000, list: 79000, moq: 1,
      delivery: '모바일 바우처 · 주문 후 발송', img: '', emoji: '🍳', tint: '#FFF7E3',
      desc: '외국인 여행객을 위한 K-푸드 쿠킹클래스 2인 체험권(김치·김밥). 한국어·영어 진행, 주문 접수 후 일정을 확정합니다.' },
    { id: 'vc03', name: '인천공항 리무진 왕복 모바일 바우처', seller: '엠샵 디지털 라운지',
      cat: 'voucher', tracks: ['voucher'], ship: '국내배송', shipMode: 'mobile', origin: '대한민국', price: 22000, list: 30000, moq: 1,
      delivery: '모바일 바우처 · 주문 후 발송', img: '', emoji: '🚌', tint: '#EAF6FF',
      desc: '인천공항과 서울 시내를 오가는 리무진 왕복 모바일 바우처입니다. 주문 접수 후 탑승 방법과 바우처 코드를 보내드립니다.' },
    { id: 'be01', name: '기업·단체 웰컴 키트 (K-스낵·머그컵)', seller: '엠샵 B2E 파트너',
      cat: 'b2e', tracks: ['b2e'], ship: '국내배송', shipMode: 'kuknae', origin: '대한민국', price: 15900, list: 21000, moq: 20,
      delivery: '국내 택배 · 수량별 일정 협의', img: '', emoji: '🎁', tint: '#F3F0FF',
      desc: '기업체·단체 행사용 웰컴 키트. K-스낵·머그컵·안내 카드를 한 박스에 담았고, 20세트부터 주문할 수 있습니다.' },
    { id: 'be02', name: '회원 전용 K-FOOD 선물세트 (홍삼·김·전통차)', seller: '엠샵 B2E 파트너',
      cat: 'b2e', tracks: ['b2e'], ship: '국내배송', shipMode: 'kuknae', origin: '대한민국', price: 45900, list: 62000, moq: 1,
      delivery: '국내 택배 · 1~2일', img: '', emoji: '🎀', tint: '#FFF1E4',
      desc: '회원·기업체 전용 K-FOOD 선물세트. 홍삼 스틱·김·전통차를 고급 보자기에 담아 명절·답례품으로 보내기 좋습니다.' }
  ];

  /* ========================================================== 🍜 K-FOOD MALL
     2026-12-15 — 한국 음식을 두 갈래 배송으로:
       ① 🇰🇷 국내 배달 (서울·전국 숙소/자택, 당일~익일)
       ② ✈️ 해외 직구 (EMS 항공특송, 중량별 예상 배송비 + 통관 주의)
     UI 라벨·배송 안내는 13개 국어 자체 사전(KFT), 상품명은 ko/en 폴백.
     EMS 요금은 우체국 고시요금(비서류 · 2026.7.1 적용) 표를 그대로 담았습니다. */
  var KFB_KEY = 'mk_kfood_bag_v1';
  var KFO_KEY = 'mk_kfood_orders_v1';
  var KLANGS = ['ko', 'en', 'zh', 'zh-TW', 'ja', 'ru', 'es', 'vi', 'th', 'id', 'fr', 'ar', 'hi'];

  function kfLang() {
    try { if (window.MM_I18N && typeof window.MM_I18N.lang === 'function') { var l = window.MM_I18N.lang(); if (l) return l; } } catch (e) { }
    try { var s = window.localStorage.getItem('mm_lang'); if (s) return s; } catch (e) { }
    return 'ko';
  }
  function kfSame(s) { var a = [], i; for (i = 0; i < KLANGS.length; i++) a.push(s); return a; }

  /* 한국어 · English · 中文 · 繁體中文 · 日本語 · Русский · Español · Tiếng Việt · ไทย · Indonesia · Français · العربية · हिन्दी */
  var KFT = {
    tab: kfSame('K-FOOD MALL'),
    kicker: ['K-FOOD MALL · 국내 배달 + 해외 직구', 'K-FOOD MALL · delivery in Korea + EMS worldwide', 'K-FOOD MALL · 韩国配送 + 海外直邮', 'K-FOOD MALL · 韓國配送 + 海外直購', 'K-FOOD MALL・韓国配送＋海外直送', 'K-FOOD MALL · доставка по Корее + EMS за рубеж', 'K-FOOD MALL · entrega en Corea + EMS internacional', 'K-FOOD MALL · giao trong Hàn Quốc + EMS quốc tế', 'K-FOOD MALL · ส่งในเกาหลี + EMS ต่างประเทศ', 'K-FOOD MALL · kirim di Korea + EMS internasional', 'K-FOOD MALL · livraison en Corée + EMS international', 'K-FOOD MALL · توصيل داخل كوريا + EMS دولي', 'K-FOOD MALL · कोरिया डिलीवरी + विदेश EMS'],
    title: ['한국의 맛, 숙소까지 · 전 세계까지', 'Korean flavour — to your stay, to the world', '韩国味道，送到住处，送到全世界', '韓國好味，送到住宿，送到全世界', '韓国の味を、滞在先へ。世界へ。', 'Вкус Кореи — до вашего жилья и по всему миру', 'Sabor de Corea — hasta tu alojamiento y todo el mundo', 'Hương vị Hàn Quốc — đến chỗ ở và khắp thế giới', 'รสชาติเกาหลี ส่งถึงที่พัก และทั่วโลก', 'Rasa Korea — sampai ke penginapan dan seluruh dunia', 'Les saveurs de Corée — jusqu’à votre logement, et partout', 'نكهات كوريا — إلى مكان إقامتك وإلى العالم', 'कोरिया का स्वाद — आपके ठहरने की जगह से दुनिया तक'],
    sub: ['라면·김치·김·홍삼·장류·전통차까지, 외국인 고객과 재외교포·바이어가 찾는 대표 K-푸드. 국내는 당일~익일 배달, 해외는 EMS 항공특송으로 보냅니다.', 'Ramyeon, kimchi, laver, red ginseng, pastes and traditional teas — the K-food visitors, overseas Koreans and buyers ask for. Same-day to next-day in Korea, EMS air express worldwide.', '方便面、泡菜、紫菜、红参、酱类与传统茶 — 外国顾客、海外同胞和采购商最常寻找的代表性韩食。韩国境内当日~次日送达，海外以EMS航空特快寄送。', '泡麵、泡菜、海苔、紅蔘、醬料與傳統茶 — 外國旅客、海外僑胞與採購買家最常尋找的代表性韓食。韓國境內當日～次日送達，海外以EMS航空快遞寄送。', 'ラーメン・キムチ・海苔・紅参・醬類・伝統茶まで。外国人客・在外同胞・バイヤーに人気の代表的なK-フード。韓国国内は当日〜翌日、海外はEMS航空特送でお届けします。', 'Рамен, кимчи, нори, красный женьшень, соусы и традиционные чаи — то, что ищут иностранные гости, зарубежные корейцы и закупщики. По Корее — от дня заказа до следующего дня, за рубеж — авиа EMS.', 'Ramyeon, kimchi, alga, ginseng rojo, salsas y tés tradicionales: la comida coreana que buscan los visitantes, los coreanos en el exterior y los compradores. En Corea, de mismo día a siguiente día; al exterior, EMS aéreo.', 'Mì, kimchi, rong biển, hồng sâm, các loại tương và trà truyền thống — món Hàn mà khách nước ngoài, kiều bào và nhà mua hàng tìm kiếm. Trong Hàn Quốc giao trong ngày đến hôm sau, ra nước ngoài bằng EMS hàng không.', 'รามยอน คิมชี สาหร่าย โสมแดง เครื่องปรุง และชาต่างๆ อาหารเกาหลีที่ชาวต่างชาติ โคเรียนโพ้นทะเล และผู้ซื้อมองหา ส่งในเกาหลีภายในวันเดียวถึงวันถัดไป ต่างประเทศส่ง EMS ทางอากาศ', 'Ramyeon, kimchi, rumput laut, ginseng merah, pasta dan teh tradisional — makanan Korea yang dicari wisatawan, diaspora, dan pembeli. Di Korea tiba hari yang sama hingga besok, ke luar negeri lewat EMS udara.', 'Ramyeon, kimchi, algues, ginseng rouge, pâtes de piment et thés traditionnels : la cuisine coréenne que recherchent visiteurs, Coréens de l’étranger et acheteurs. En Corée, du jour au lendemain ; à l’étranger, EMS aérien.', 'الراميون، الكيمتشي، الأعشاب البحرية، الجينسنغ الأحمر، المعاجين والشاي التقليدي — طعام كوري يبحث عنه الزوار والمغتربون والمشترون. داخل كوريا في نفس اليوم أو اليوم التالي، وخارجها عبر EMS الجوي.', 'राम्योन, किमची, समुद्री साग, लाल जिनसेंग, पेस्ट और पारंपरिक चाय — विदेशी मेहमानों, प्रवासी कोरियाई लोगों और खरीदारों की पसंद। कोरिया में उसी दिन से अगले दिन तक, विदेश में EMS एयर एक्सप्रेस से।'],
    statLineup: ['대표 라인업', 'product lines', '代表商品', '代表商品', '代表ライン', 'позиций', 'productos', 'sản phẩm', 'รายการสินค้า', 'produk', 'produits', 'منتجات', 'उत्पाद'],
    statTracks: ['배송 트랙', 'delivery tracks', '配送方式', '配送方式', '配送トラック', 'способа доставки', 'formas de envío', 'cách giao hàng', 'ช่องทางส่ง', 'jalur kirim', 'modes de livraison', 'مسارا التوصيل', 'डिलीवरी माध्यम'],
    statLangs: ['언어 지원', 'languages', '语言支持', '語言支援', '言語対応', 'языков', 'idiomas', 'ngôn ngữ', 'ภาษา', 'bahasa', 'langues', 'لغات', 'भाषाएँ'],
    domTitle: ['국내 배달', 'Delivery in Korea', '韩国境内配送', '韓國境內配送', '韓国国内配送', 'Доставка по Корее', 'Entrega en Corea', 'Giao trong Hàn Quốc', 'ส่งภายในเกาหลี', 'Kirim di Korea', 'Livraison en Corée', 'التوصيل داخل كوريا', 'कोरिया में डिलीवरी'],
    domSub: ['서울·전국 숙소/자택', 'Seoul & nationwide, hotel or home', '首尔及全国，住处或自宅', '首爾及全國，住宿或自宅', 'ソウル・全国、滞在先やご自宅へ', 'Сеул и вся Корея — в отель или домой', 'Seúl y todo el país, hotel o casa', 'Seoul và toàn quốc, khách sạn hoặc nhà', 'โซลและทั่วประเทศ โรงแรมหรือบ้าน', 'Seoul & seluruh negeri, hotel atau rumah', 'Séoul et toute la Corée, hôtel ou domicile', 'سيول وجميع أنحاء البلاد، فندق أو منزل', 'सियोल और पूरे देश में, होटल या घर'],
    domB1: ['호텔 프런트 · 에어비앤비 · 자택 수령', 'Hotel front desk · Airbnb · home', '酒店前台 · 民宿 · 自宅收货', '飯店櫃檯 · 民宿 · 自宅收貨', 'ホテルフロント・Airbnb・自宅受け取り', 'Ресепшн отеля · Airbnb · дом', 'Recepción del hotel · Airbnb · casa', 'Lễ tân khách sạn · Airbnb · nhà', 'เคาน์เตอร์โรงแรม · Airbnb · บ้าน', 'Resepsionis hotel · Airbnb · rumah', 'Réception d’hôtel · Airbnb · domicile', 'استقبال الفندق · إير بي إن بي · المنزل', 'होटल रिसेप्शन · Airbnb · घर'],
    domB2: ['당일~익일 배송 · 냉장/상온 구분', 'Same-day to next-day · chilled or ambient', '当日~次日送达 · 冷藏/常温区分', '當日～次日送達 · 冷藏／常溫區分', '当日〜翌日配送・冷蔵／常温の区別', 'От дня заказа до следующего дня · охлаждённое или обычное', 'De mismo día a siguiente · refrigerado o ambiente', 'Trong ngày đến hôm sau · mát hoặc thường', 'ส่งวันเดียวถึงวันถัดไป · แช่เย็น/อุณหภูมิห้อง', 'Hari sama hingga besok · dingin atau suhu ruang', 'Du jour au lendemain · frais ou tempéré', 'من نفس اليوم إلى اليوم التالي · مبرّد أو عادي', 'उसी दिन से अगले दिन · ठंडा या सामान्य'],
    domB3: ['부피·중량 확인 후 배송비 안내', 'Delivery fee quoted after size and weight check', '确认体积·重量后告知运费', '確認體積與重量後告知運費', 'サイズ・重量を確認して送料をご案内', 'Стоимость доставки — после проверки объёма и веса', 'Envío calculado tras revisar volumen y peso', 'Phí giao sau khi kiểm tra thể tích và trọng lượng', 'แจ้งค่าส่งหลังตรวจขนาดและน้ำหนัก', 'Ongkir setelah cek volume dan berat', 'Frais de port après vérification du volume et du poids', 'تُحدَّد أجرة التوصيل بعد فحص الحجم والوزن', 'आकार और वज़न जाँचने के बाद डिलीवरी शुल्क'],
    domCta: ['국내 배달로 주문', 'Order for delivery in Korea', '按韩国境内配送下单', '以韓國境內配送下單', '韓国国内配送で注文', 'Заказать доставку по Корее', 'Pedir con entrega en Corea', 'Đặt giao trong Hàn Quốc', 'สั่งแบบส่งในเกาหลี', 'Pesan kirim di Korea', 'Commander en livraison Corée', 'اطلب التوصيل داخل كوريا', 'कोरिया डिलीवरी से ऑर्डर करें'],
    emsTitle: ['해외 직구 (EMS)', 'International shipping (EMS)', '海外直邮（EMS）', '海外直購（EMS）', '海外直送（EMS）', 'Международная отправка (EMS)', 'Envío internacional (EMS)', 'Gửi quốc tế (EMS)', 'ส่งต่างประเทศ (EMS)', 'Kirim internasional (EMS)', 'Envoi international (EMS)', 'الشحن الدولي (EMS)', 'अंतरराष्ट्रीय शिपिंग (EMS)'],
    emsSub: ['전 세계 주요국 항공특송', 'Air express to major countries worldwide', '寄往全球主要国家的航空特快', '寄往全球主要國家的航空快遞', '世界主要国へ航空特送', 'Авиаэкспресс в основные страны мира', 'Expréss aéreo a los principales países', 'Chuyển phát nhanh hàng không đến các nước chính', 'ขนส่งทางอากาศด่วนไปประเทศหลักทั่วโลก', 'Ekspres udara ke negara utama dunia', 'Expréss aérien vers les principaux pays', 'شحن جوي سريع إلى الدول الرئيسية', 'दुनिया के प्रमुख देशों तक एयर एक्सप्रेस'],
    emsB1: ['중량별 예상 배송비 가이드', 'Weight-based postage guide', '按重量估算运费指南', '依重量估算運費指南', '重量別の送料目安', 'Ориентир по стоимости по весу', 'Guía de tarifas por peso', 'Bảng phí theo trọng lượng', 'อัตราค่าส่งตามน้ำหนัก', 'Panduan ongkir per berat', 'Guide des tarifs selon le poids', 'دليل أجرة الشحن حسب الوزن', 'वज़न के अनुसार शुल्क मार्गदर्शिका'],
    emsB2: ['개인통관고유부호(PCCC) 필요', 'Personal customs code (PCCC) required', '需提供个人通关唯一编号（PCCC）', '需提供個人通關唯一編號（PCCC）', '個人通関固有番号（PCCC）が必要', 'Нужен личный таможенный номер (PCCC)', 'Se requiere código personal de aduana (PCCC)', 'Cần mã hải quan cá nhân (PCCC)', 'ต้องมีรหัสศุลกากรส่วนบุคคล (PCCC)', 'Perlu kode bea cukai pribadi (PCCC)', 'Code douanier personnel (PCCC) requis', 'مطلوب الرمز الجمركي الشخصي (PCCC)', 'व्यक्तिगत सीमा शुल्क कोड (PCCC) आवश्यक'],
    emsB3: ['육가공·유제품 등 통관 제한 품목 확인', 'Check restricted items — meats, dairy and more', '请确认肉类加工品、乳制品等通关限制品', '請確認肉類加工品、乳製品等通關限制品', '肉加工品・乳製品など通関制限品を確認', 'Проверьте ограничения: мясные изделия, молочное', 'Revisa artículos restringidos: cárnicos, lácteos', 'Kiểm tra hàng hạn chế: thịt chế biến, sữa', 'ตรวจสอบของต้องห้าม เช่น เนื้อแปรรูป นม', 'Cek barang dibatasi: olahan daging, susu', 'Vérifiez les produits restreints : viandes, laitages', 'تحقق من المواد المقيّدة: اللحوم المصنّعة والألبان', 'प्रतिबंधित वस्तुएँ जाँचें: प्रसंस्कृत मांस, डेयरी'],
    emsCta: ['해외 직구로 견적', 'Get an international quote', '按海外直邮询价', '以海外直購詢價', '海外直送で見積もり', 'Запросить цену международной отправки', 'Pedir cotización internacional', 'Yêu cầu báo giá quốc tế', 'ขอใบเสนอราคาต่างประเทศ', 'Minta penawaran internasional', 'Demander un devis international', 'اطلب عرض سعر دولي', 'अंतरराष्ट्रीय कोटेशन लें'],
    lineup: ['대표 K-푸드 라인업', 'Signature K-food line-up', '代表性韩食阵容', '代表性韓食陣容', '代表K-フードラインナップ', 'Основная линейка K-food', 'Selección de comida coreana', 'Dòng sản phẩm K-food tiêu biểu', 'สินค้า K-food แนะนำ', 'Lini K-food unggulan', 'Sélection K-food', 'تشكيلة الطعام الكوري', 'प्रमुख K-food लाइनअप'],
    lineupSub: ['가격·중량·배송 구분을 카드마다 표시했습니다. 표시 가격은 데모 기준입니다.', 'Price, weight and shipping track are on every card. Prices are demo values.', '每张卡片标有价格、重量与配送方式。标示价格为演示价。', '每張卡片標有價格、重量與配送方式。標示價格為示範價。', '価格・重量・配送区分をカードに表示しています。価格はデモ用です。', 'На карточке указаны цена, вес и способ доставки. Цены демонстрационные.', 'Cada tarjeta muestra precio, peso y forma de envío. Los precios son de demostración.', 'Mỗi thẻ ghi giá, trọng lượng và cách giao. Giá là giá demo.', 'การ์ดแต่ละใบแสดงราคา น้ำหนัก และช่องทางส่ง ราคาเป็นเพียงตัวอย่าง', 'Setiap kartu menampilkan harga, berat, dan jalur kirim. Harga hanya contoh.', 'Chaque fiche indique prix, poids et mode d’envoi. Prix de démonstration.', 'كل بطاقة تعرض السعر والوزن ومسار الشحن. الأسعار تجريبية.', 'हर कार्ड पर मूल्य, वज़न और शिपिंग माध्यम है। मूल्य डेमो हैं।'],
    bKuk: ['🚚 국내', '🚚 Korea', '🚚 韩国', '🚚 韓國', '🚚 韓国', '🚚 Корея', '🚚 Corea', '🚚 Hàn Quốc', '🚚 เกาหลี', '🚚 Korea', '🚚 Corée', '🚚 كوريا', '🚚 कोरिया'],
    bEms: kfSame('✈️ EMS'),
    bKukOnly: ['🚚 국내 전용', '🚚 Korea only', '🚚 仅限韩国', '🚚 僅限韓國', '🚚 韓国のみ', '🚚 только Корея', '🚚 solo Corea', '🚚 chỉ Hàn Quốc', '🚚 เฉพาะเกาหลี', '🚚 hanya Korea', '🚚 Corée seulement', '🚚 كوريا فقط', '🚚 केवल कोरिया'],
    weight: ['중량', 'Weight', '重量', '重量', '重量', 'Вес', 'Peso', 'Trọng lượng', 'น้ำหนัก', 'Berat', 'Poids', 'الوزن', 'वज़न'],
    add: ['+ 담기', '+ Add', '+ 加入', '+ 加入', '+ 追加', '+ Добавить', '+ Añadir', '+ Thêm', '+ เพิ่ม', '+ Tambah', '+ Ajouter', '+ أضف', '+ जोड़ें'],
    added: ['상품을 담았습니다', 'Added to your list', '已加入清单', '已加入清單', 'リストに追加しました', 'Добавлено в список', 'Añadido a la lista', 'Đã thêm vào danh sách', 'เพิ่มในรายการแล้ว', 'Ditambahkan ke daftar', 'Ajouté à votre liste', 'أُضيف إلى قائمتك', 'सूची में जोड़ा गया'],
    bagTitle: ['담은 상품', 'Your selection', '已选商品', '已選商品', '選択した商品', 'Выбранные товары', 'Tu selección', 'Sản phẩm đã chọn', 'รายการที่เลือก', 'Pilihan Anda', 'Votre sélection', 'اختياراتك', 'आपका चयन'],
    bagEmpty: ['아직 담은 상품이 없습니다. 위 라인업에서 담아 주세요.', 'Nothing selected yet — add from the line-up above.', '还没有选择商品。请在上方阵容中挑选。', '尚未選擇商品。請在上方陣容中挑選。', 'まだ商品がありません。上のラインナップから追加してください。', 'Пока ничего не выбрано — добавьте из линейки выше.', 'Aún no hay nada. Añade desde la selección de arriba.', 'Chưa chọn sản phẩm. Hãy thêm ở danh sách phía trên.', 'ยังไม่ได้เลือกสินค้า เลือกจากรายการด้านบน', 'Belum ada pilihan. Tambahkan dari daftar di atas.', 'Aucune sélection. Ajoutez depuis la liste ci-dessus.', 'لم تختر شيئًا بعد — أضف من القائمة أعلاه.', 'अभी कुछ नहीं चुना — ऊपर की सूची से जोड़ें।'],
    totalGoods: ['상품 합계', 'Items total', '商品合计', '商品合計', '商品合計', 'Сумма товаров', 'Total de artículos', 'Tổng sản phẩm', 'รวมสินค้า', 'Total barang', 'Total articles', 'إجمالي المنتجات', 'कुल वस्तु मूल्य'],
    totalWeight: ['총 중량', 'Total weight', '总重量', '總重量', '総重量', 'Общий вес', 'Peso total', 'Tổng trọng lượng', 'น้ำหนักรวม', 'Total berat', 'Poids total', 'الوزن الإجمالي', 'कुल वज़न'],
    totalShip: ['예상 배송비', 'Est. shipping', '预估运费', '預估運費', '送料目安', 'Ориент. доставка', 'Envío aprox.', 'Phí giao ước tính', 'ค่าส่งประมาณ', 'Ongkir perkiraan', 'Port estimé', 'أجرة تقديرية', 'अनुमानित शुल्क'],
    guide: ['중량별 예상 배송비 가이드', 'Estimated EMS postage by weight', '按重量估算EMS运费', '依重量估算EMS運費', '重量別EMS送料の目安', 'Оценка стоимости EMS по весу', 'Tarifa EMS estimada por peso', 'Phí EMS ước tính theo trọng lượng', 'ค่าส่ง EMS ตามน้ำหนัก', 'Perkiraan ongkir EMS per berat', 'Tarif EMS estimé selon le poids', 'أجرة EMS التقديرية حسب الوزن', 'वज़न के अनुसार अनुमानित EMS शुल्क'],
    guideSub: ['우체국 EMS 고시요금(비서류 · 2026.7.1 적용) 기준 예상치입니다. 추가운송수수료·부가취급수수료·방문접수수수료는 별도입니다.', 'Based on Korea Post EMS published rates (non-document, effective 1 Jul 2026). Extra transport, handling and pickup fees are not included.', '依据韩国邮政EMS公告资费（非文件类，2026.7.1起施行）估算。附加运输费、附加处理费、上门取件费另计。', '依韓國郵政EMS公告資費（非文件類，2026.7.1起實施）估算。附加運輸費、附加處理費、到府收件費另計。', '韓国郵便EMS公表料金（非書類・2026.7.1適用）による目安です。追加運送料・付加取扱料・訪問受付料は別途です。', 'Оценка по тарифам EMS Korea Post (не документы, с 01.07.2026). Доп. транспортные, обработка и выезд не включены.', 'Estimación según tarifas publicadas de Korea Post EMS (no documentos, desde 1/7/2026). No incluye recargos de transporte, manipulación ni recogida.', 'Ước tính theo biểu giá EMS của Bưu chính Hàn Quốc (không phải tài liệu, áp dụng 1/7/2026). Chưa gồm phụ phí vận chuyển, xử lý và lấy hàng.', 'ประเมินจากอัตรา EMS ของไปรษณีย์เกาหลี (ไม่ใช่เอกสาร เริ่ม 1 ก.ค. 2026) ไม่รวมค่าขนส่งเพิ่ม ค่าดำเนินการ และค่ามารับ', 'Perkiraan menurut tarif EMS Korea Post (bukan dokumen, berlaku 1 Jul 2026). Belum termasuk biaya angkut tambahan, penanganan, dan penjemputan.', 'Estimation d’après les tarifs EMS de Korea Post (hors documents, en vigueur au 1er juil. 2026). Hors surcharges de transport, de manutention et d’enlèvement.', 'تقدير وفق أسعار EMS المعلنة من بريد كوريا (غير المستندات، ساري من 1/7/2026). لا يشمل رسوم النقل الإضافية والمناولة والاستلام.', 'कोरिया पोस्ट EMS प्रकाशित दरों (गैर-दस्तावेज़, 1 जुलाई 2026 से) पर आधारित अनुमान। अतिरिक्त परिवहन, हैंडलिंग और पिकअप शुल्क अलग हैं।'],
    country: ['국가', 'Country', '国家', '國家', '国', 'Страна', 'País', 'Quốc gia', 'ประเทศ', 'Negara', 'Pays', 'الدولة', 'देश'],
    estOver: ['5kg 초과 · 담당자 별도 견적', 'Over 5 kg — quoted by our staff', '超过5kg · 由专员单独报价', '超過5公斤 · 由專員另行報價', '5kg超・担当者が個別見積もり', 'Свыше 5 кг — отдельный расчёт', 'Más de 5 kg — cotización aparte', 'Trên 5kg — báo giá riêng', 'เกิน 5 กก. — ประเมินแยก', 'Di atas 5 kg — penawaran terpisah', 'Plus de 5 kg — devis séparé', 'أكثر من 5 كجم — عرض سعر منفصل', '5 किग्रा से अधिक — अलग कोटेशन'],
    estNote: ['실제 요금은 포장 후 실제·부피 중량 중 큰 값으로 확정됩니다.', 'The final rate uses the greater of actual or volumetric weight after packing.', '实际运费按包装后实重与体积重中较大者确定。', '實際運費按包裝後實重與體積重中較大者計算。', '実際の送料は梱包後の実重量と容積重量の大きい方で確定します。', 'Итоговая стоимость — по большему из фактического и объёмного веса после упаковки.', 'La tarifa final usa el mayor entre peso real y volumétrico tras el embalaje.', 'Phí cuối cùng tính theo trọng lượng thực hoặc thể tích, lấy giá trị lớn hơn sau khi đóng gói.', 'ค่าส่งจริงคิดจากน้ำหนักจริงหรือน้ำหนักปริมาตร (ค่าที่มากกว่า) หลังบรรจุ', 'Tarif akhir memakai berat aktual atau volumetrik, mana yang lebih besar setelah dikemas.', 'Le tarif final retient le plus élevé du poids réel ou volumétrique après emballage.', 'تُحسب الأجرة النهائية على الأكبر بين الوزن الفعلي والحجمي بعد التغليف.', 'अंतिम शुल्क पैकिंग के बाद वास्तविक या आयतन भार में से बड़े के अनुसार तय होगा।'],
    custTitle: ['통관 주의 품목', 'Customs watch-outs', '通关注意事项', '通關注意事項', '通関の注意品目', 'Таможенные ограничения', 'Atención en aduanas', 'Lưu ý hải quan', 'ข้อควรระวังศุลกากร', 'Perhatian bea cukai', 'Attention douane', 'تنبيهات جمركية', 'सीमा शुल्क सावधानियाँ'],
    cust1: ['육가공품(육포·햄·소시지) — 대부분 국가 반입 금지', 'Processed meat (jerky, ham, sausage) — banned in most countries', '肉类加工品（肉干、火腿、香肠）— 多数国家禁止入境', '肉類加工品（肉乾、火腿、香腸）— 多數國家禁止入境', '肉加工品（ビーフジャーキー・ハム・ソーセージ）— 多くの国で持ち込み禁止', 'Мясные изделия (джерки, ветчина, колбаса) — запрещены в большинстве стран', 'Cárnicos procesados (cecina, jamón, salchicha): prohibidos en la mayoría de países', 'Thịt chế biến (khô bò, giăm bông, xúc xích) — nhiều nước cấm', 'เนื้อแปรรูป (เนื้อแห้ง แฮม ไส้กรอก) — หลายประเทศห้ามนำเข้า', 'Olahan daging (dendeng, ham, sosis) — dilarang di banyak negara', 'Viandes transformées (jerky, jambon, saucisse) — interdites dans la plupart des pays', 'اللحوم المصنّعة (القديد، اللحم المقدد، النقانق) — ممنوعة في معظم الدول', 'प्रसंस्कृत मांस (जर्की, हैम, सॉसेज) — अधिकांश देशों में प्रतिबंधित'],
    cust2: ['유제품·신선 과일·채소·씨앗 — 검역 대상', 'Dairy, fresh fruit, vegetables, seeds — subject to quarantine', '乳制品、生鲜水果、蔬菜、种子 — 检疫对象', '乳製品、生鮮水果、蔬菜、種子 — 檢疫對象', '乳製品・生鮮果物・野菜・種子 — 検疫対象', 'Молочное, свежие фрукты, овощи, семена — карантинный контроль', 'Lácteos, fruta fresca, verduras, semillas: sujetos a cuarentena', 'Sữa, trái cây tươi, rau, hạt — thuộc diện kiểm dịch', 'นม ผลไม้สด ผัก เมล็ด — ต้องผ่านการกักกัน', 'Susu, buah segar, sayur, biji — wajib karantina', 'Produits laitiers, fruits frais, légumes, graines — soumis à quarantaine', 'الألبان والفواكه الطازجة والخضروات والبذور — خاضعة للحجر', 'डेयरी, ताज़े फल, सब्ज़ियाँ, बीज — संगरोध के अधीन'],
    cust3: ['김치·장류(액체) — 파손 방지 포장, 일부 국가 제한', 'Kimchi and pastes (liquid) — leak-proof packing; restricted in some countries', '泡菜、酱类（液体）— 需防漏包装，部分国家限制', '泡菜、醬料（液體）— 需防漏包裝，部分國家限制', 'キムチ・醬類（液体）— 漏れ防止梱包、一部の国で制限', 'Кимчи и соусы (жидкости) — герметичная упаковка, в ряде стран ограничены', 'Kimchi y salsas (líquidos): embalaje a prueba de fugas; restringidos en algunos países', 'Kimchi và các loại tương (lỏng) — đóng gói chống rò, một số nước hạn chế', 'คิมชีและเครื่องปรุง (ของเหลว) — ต้องกันรั่ว บางประเทศจำกัด', 'Kimchi dan pasta (cairan) — kemasan anti bocor; dibatasi di sebagian negara', 'Kimchi et pâtes (liquides) — emballage étanche ; restreints dans certains pays', 'الكيمتشي والمعاجين (سوائل) — تغليف مانع للتسرب، ومقيّدة في بعض الدول', 'किमची और पेस्ट (तरल) — रिसाव-रोधी पैकिंग; कुछ देशों में प्रतिबंधित'],
    cust4: ['홍삼·건강기능식품 — 성분표·원산지 표시 필요', 'Red ginseng and supplements — ingredient and origin labelling required', '红参、保健功能食品 — 需标示成分与原产地', '紅蔘、保健食品 — 需標示成分與原產地', '紅参・健康機能食品 — 成分表・原産地表示が必要', 'Красный женьшень и БАДы — нужна маркировка состава и происхождения', 'Ginseng rojo y suplementos: se exige etiquetado de ingredientes y origen', 'Hồng sâm và thực phẩm bổ sung — cần nhãn thành phần và xuất xứ', 'โสมแดงและอาหารเสริม — ต้องมีฉลากส่วนประกอบและแหล่งกำเนิด', 'Ginseng merah dan suplemen — wajib label komposisi dan asal', 'Ginseng rouge et compléments — étiquetage composition et origine requis', 'الجينسنغ الأحمر والمكمّلات — يلزم بيان المكوّنات والمنشأ', 'लाल जिनसेंग और सप्लीमेंट — सामग्री और मूल स्थान का लेबल आवश्यक'],
    ordTitle: ['주문 · 견적 요청', 'Order or quote request', '订购 · 报价请求', '訂購 · 報價請求', '注文・見積もり依頼', 'Заказ или запрос цены', 'Pedido o solicitud de cotización', 'Đặt hàng · yêu cầu báo giá', 'สั่งซื้อ · ขอใบเสนอราคา', 'Pesan atau minta penawaran', 'Commande ou demande de devis', 'طلب شراء أو عرض سعر', 'ऑर्डर या कोटेशन अनुरोध'],
    ordSub: ['배송 방식을 고르면 필요한 항목만 입력하시면 됩니다. 담당자가 확인 후 연락드립니다. (데모 접수)', 'Choose a delivery track and fill in only what it needs. Our staff will confirm and contact you. (Demo submission)', '选择配送方式，只需填写相应项目。专员确认后与您联系。（演示提交）', '選擇配送方式，只需填寫相應項目。專員確認後與您聯繫。（示範提交）', '配送方法を選ぶと必要な項目だけ入力できます。担当者が確認してご連絡します。（デモ受付）', 'Выберите способ доставки и заполните только нужное. Мы проверим и свяжемся с вами. (Демо)', 'Elige la forma de envío y completa solo lo necesario. Nuestro equipo confirmará y te contactará. (Demostración)', 'Chọn cách giao hàng và chỉ điền mục cần thiết. Nhân viên sẽ xác nhận và liên hệ. (Bản demo)', 'เลือกช่องทางส่ง แล้วกรอกเฉพาะที่จำเป็น เจ้าหน้าที่จะตรวจสอบและติดต่อกลับ (ตัวอย่าง)', 'Pilih jalur kirim dan isi yang perlu saja. Staf kami akan mengonfirmasi dan menghubungi Anda. (Demo)', 'Choisissez un mode d’envoi et ne remplissez que le nécessaire. Notre équipe confirme et vous contacte. (Démo)', 'اختر مسار التوصيل واملأ ما يلزم فقط. سيتحقق فريقنا ويتواصل معك. (تجريبي)', 'डिलीवरी माध्यम चुनें और केवल ज़रूरी जानकारी भरें। हमारी टीम पुष्टि कर संपर्क करेगी। (डेमो)'],
    oDom: ['🚚 국내 배달', '🚚 Korea delivery', '🚚 韩国配送', '🚚 韓國配送', '🚚 韓国配送', '🚚 Доставка по Корее', '🚚 Entrega en Corea', '🚚 Giao trong Hàn Quốc', '🚚 ส่งในเกาหลี', '🚚 Kirim di Korea', '🚚 Livraison Corée', '🚚 توصيل داخل كوريا', '🚚 कोरिया डिलीवरी'],
    oEms: ['✈️ 해외 직구', '✈️ International (EMS)', '✈️ 海外直邮', '✈️ 海外直購', '✈️ 海外直送', '✈️ За рубеж (EMS)', '✈️ Internacional (EMS)', '✈️ Quốc tế (EMS)', '✈️ ต่างประเทศ (EMS)', '✈️ Internasional (EMS)', '✈️ International (EMS)', '✈️ دولي (EMS)', '✈️ अंतरराष्ट्रीय (EMS)'],
    fName: ['이름', 'Name', '姓名', '姓名', 'お名前', 'Имя', 'Nombre', 'Họ tên', 'ชื่อ', 'Nama', 'Nom', 'الاسم', 'नाम'],
    fContact: ['연락처 (전화·메신저)', 'Contact (phone or messenger)', '联系方式（电话·聊天软件）', '聯絡方式（電話·通訊軟體）', '連絡先（電話・メッセンジャー）', 'Контакт (телефон или мессенджер)', 'Contacto (teléfono o mensajería)', 'Liên hệ (điện thoại hoặc messenger)', 'ติดต่อ (โทรศัพท์หรือแชท)', 'Kontak (telepon atau messenger)', 'Contact (téléphone ou messagerie)', 'بيانات التواصل (هاتف أو تطبيق)', 'संपर्क (फ़ोन या मैसेंजर)'],
    fPlace: ['배송지 유형', 'Delivery place', '收件地点类型', '收件地點類型', '届け先の種類', 'Тип адреса', 'Tipo de destino', 'Loại nơi nhận', 'ประเภทที่อยู่', 'Jenis tujuan', 'Type de lieu', 'نوع المكان', 'डिलीवरी स्थान का प्रकार'],
    fPlace1: ['호텔 프런트', 'Hotel front desk', '酒店前台', '飯店櫃檯', 'ホテルフロント', 'Ресепшн отеля', 'Recepción del hotel', 'Lễ tân khách sạn', 'เคาน์เตอร์โรงแรม', 'Resepsionis hotel', 'Réception d’hôtel', 'استقبال الفندق', 'होटल रिसेप्शन'],
    fPlace2: ['에어비앤비·숙소', 'Airbnb / guesthouse', '民宿·住宿', '民宿·住宿', 'Airbnb・宿泊先', 'Airbnb / гостевой дом', 'Airbnb / alojamiento', 'Airbnb / nơi lưu trú', 'Airbnb / ที่พัก', 'Airbnb / penginapan', 'Airbnb / hébergement', 'إير بي إن بي / مكان الإقامة', 'Airbnb / गेस्टहाउस'],
    fPlace3: ['자택·사무실', 'Home / office', '自宅·办公室', '自宅·辦公室', '自宅・オフィス', 'Дом / офис', 'Casa / oficina', 'Nhà / văn phòng', 'บ้าน / ออฟฟิศ', 'Rumah / kantor', 'Domicile / bureau', 'المنزل / المكتب', 'घर / ऑफ़िस'],
    fAddress: ['주소', 'Address', '地址', '地址', '住所', 'Адрес', 'Dirección', 'Địa chỉ', 'ที่อยู่', 'Alamat', 'Adresse', 'العنوان', 'पता'],
    fAddressPh: ['예: 서울 종로구 새문안로 00, 000호', 'e.g. 00 Saemunan-ro, Jongno-gu, Seoul, #000', '例：首尔钟路区新门安路00，000号', '例：首爾鐘路區新門安路00，000號', '例：ソウル鐘路区セムナン路00、000号', 'напр., Сеул, Чонно-гу, Сэмунан-ро 00, кв. 000', 'Ej.: 00 Saemunan-ro, Jongno-gu, Seúl, nº 000', 'VD: 00 Saemunan-ro, Jongno-gu, Seoul, số 000', 'เช่น 00 Saemunan-ro, Jongno-gu, โซล ห้อง 000', 'Mis. 00 Saemunan-ro, Jongno-gu, Seoul, No. 000', 'ex. 00 Saemunan-ro, Jongno-gu, Séoul, n° 000', 'مثال: 00 سايمونان-رو، جونغنو-غو، سيول، رقم 000', 'जैसे 00 Saemunan-ro, Jongno-gu, सियोल, कमरा 000'],
    fCountrySel: ['배송 국가', 'Destination country', '配送国家', '配送國家', '配送国', 'Страна доставки', 'País de destino', 'Quốc gia nhận', 'ประเทศปลายทาง', 'Negara tujuan', 'Pays de destination', 'دولة الوصول', 'गंतव्य देश'],
    fIntlAddr: ['해외 주소 (영문)', 'Address (in English)', '海外地址（英文）', '海外地址（英文）', '海外住所（英語）', 'Адрес (на английском)', 'Dirección (en inglés)', 'Địa chỉ (tiếng Anh)', 'ที่อยู่ (ภาษาอังกฤษ)', 'Alamat (bahasa Inggris)', 'Adresse (en anglais)', 'العنوان (بالإنجليزية)', 'पता (अंग्रेज़ी में)'],
    fIntlAddrPh: kfSame('123 Main St, Apt 4, Los Angeles, CA 90015'),
    fPccc: ['개인통관고유부호 (PCCC)', 'Personal customs code (PCCC)', '个人通关唯一编号（PCCC）', '個人通關唯一編號（PCCC）', '個人通関固有番号（PCCC）', 'Личный таможенный номер (PCCC)', 'Código personal de aduana (PCCC)', 'Mã hải quan cá nhân (PCCC)', 'รหัสศุลกากรส่วนบุคคล (PCCC)', 'Kode bea cukai pribadi (PCCC)', 'Code douanier personnel (PCCC)', 'الرمز الجمركي الشخصي (PCCC)', 'व्यक्तिगत सीमा शुल्क कोड (PCCC)'],
    fPcccPh: ['P로 시작하는 13자리 · 모르면 비워 두세요', 'Starts with P, 13 characters — leave blank if unknown', '以P开头的13位 · 不清楚可留空', '以P開頭的13碼 · 不清楚可留空', 'Pで始まる13桁・不明なら空欄で', '13 знаков, начинается с P — можно оставить пустым', 'Empieza por P, 13 caracteres; déjalo en blanco si no lo sabes', 'Bắt đầu bằng P, 13 ký tự — để trống nếu chưa biết', 'ขึ้นต้นด้วย P 13 หลัก เว้นว่างได้หากไม่ทราบ', 'Diawali P, 13 karakter — kosongkan jika belum tahu', 'Commence par P, 13 caractères — laissez vide si inconnu', 'يبدأ بحرف P من 13 خانة — اتركه فارغًا إن لم تعرفه', 'P से शुरू, 13 अक्षर — न पता हो तो खाली छोड़ें'],
    fNote: ['요청사항', 'Notes', '备注', '備註', 'ご要望', 'Пожелания', 'Observaciones', 'Yêu cầu', 'หมายเหตุ', 'Catatan', 'Remarques', 'ملاحظات', 'टिप्पणी'],
    fNotePh: ['예: 선물 포장, 희망 도착일, 냉장 포장 여부', 'e.g. gift wrapping, arrival date, chilled packing', '例：礼盒包装、希望到达日期、是否冷藏包装', '例：禮盒包裝、希望到貨日、是否冷藏包裝', '例：ギフト包装、希望到着日、冷蔵梱包の有無', 'напр., подарочная упаковка, дата, охлаждение', 'Ej.: envoltorio de regalo, fecha de llegada, refrigerado', 'VD: gói quà, ngày cần nhận, đóng gói mát', 'เช่น ห่อของขวัญ วันที่ต้องการรับ แพ็กแช่เย็น', 'Mis. bungkus kado, tanggal tiba, kemasan dingin', 'ex. emballage cadeau, date d’arrivée, emballage frais', 'مثال: تغليف هدية، تاريخ الوصول، تغليف مبرّد', 'जैसे उपहार पैकिंग, पहुँचने की तारीख, ठंडी पैकिंग'],
    submit: ['주문 · 견적 요청 보내기', 'Send order / quote request', '发送订购/报价请求', '送出訂購／報價請求', '注文・見積もりを送る', 'Отправить заявку', 'Enviar pedido o cotización', 'Gửi đơn / yêu cầu báo giá', 'ส่งคำสั่งซื้อ/ขอใบเสนอราคา', 'Kirim pesanan / permintaan penawaran', 'Envoyer la demande', 'أرسل الطلب أو طلب العرض', 'ऑर्डर / कोटेशन भेजें'],
    errName: ['이름을 입력해 주세요.', 'Please enter your name.', '请输入姓名。', '請輸入姓名。', 'お名前を入力してください。', 'Укажите имя.', 'Escribe tu nombre.', 'Vui lòng nhập họ tên.', 'กรุณากรอกชื่อ', 'Mohon isi nama.', 'Indiquez votre nom.', 'يرجى إدخال الاسم.', 'कृपया नाम भरें।'],
    errContact: ['연락처를 입력해 주세요.', 'Please enter a contact.', '请输入联系方式。', '請輸入聯絡方式。', '連絡先を入力してください。', 'Укажите контакт.', 'Escribe un contacto.', 'Vui lòng nhập liên hệ.', 'กรุณากรอกข้อมูลติดต่อ', 'Mohon isi kontak.', 'Indiquez un contact.', 'يرجى إدخال بيانات التواصل.', 'कृपया संपर्क भरें।'],
    errAddress: ['주소를 입력해 주세요.', 'Please enter the address.', '请输入地址。', '請輸入地址。', '住所を入力してください。', 'Укажите адрес.', 'Escribe la dirección.', 'Vui lòng nhập địa chỉ.', 'กรุณากรอกที่อยู่', 'Mohon isi alamat.', 'Indiquez l’adresse.', 'يرجى إدخال العنوان.', 'कृपया पता भरें।'],
    doneTitle: ['요청이 접수되었습니다', 'Your request is in', '请求已受理', '請求已受理', 'ご依頼を受け付けました', 'Заявка принята', 'Solicitud recibida', 'Đã nhận yêu cầu', 'รับคำขอแล้ว', 'Permintaan diterima', 'Demande reçue', 'تم استلام طلبك', 'अनुरोध प्राप्त हुआ'],
    doneSub: ['담당자가 배송비와 일정을 확인해 연락드립니다. (데모 접수)', 'Our staff will confirm postage and timing and contact you. (Demo)', '专员确认运费与日程后与您联系。（演示受理）', '專員確認運費與時程後與您聯繫。（示範受理）', '担当者が送料と日程を確認してご連絡します。（デモ受付）', 'Мы проверим стоимость и сроки и свяжемся с вами. (Демо)', 'Confirmaremos el envío y los plazos y te contactaremos. (Demostración)', 'Nhân viên sẽ xác nhận phí và thời gian rồi liên hệ. (Demo)', 'เจ้าหน้าที่จะยืนยันค่าส่งและกำหนดการแล้วติดต่อกลับ (ตัวอย่าง)', 'Staf akan mengonfirmasi ongkir dan jadwal lalu menghubungi Anda. (Demo)', 'Nous vérifions les frais et les délais puis vous contactons. (Démo)', 'سيتحقق فريقنا من الأجرة والمواعيد ويتواصل معك. (تجريبي)', 'हम शुल्क और समय की पुष्टि कर संपर्क करेंगे। (डेमो)'],
    doneRef: ['접수번호', 'Reference', '受理编号', '受理編號', '受付番号', 'Номер заявки', 'Número', 'Số phiếu', 'เลขที่รับ', 'Nomor', 'Référence', 'رقم الطلب', 'संदर्भ संख्या'],
    doneAgain: ['다시 요청하기', 'Send another', '再次申请', '再次申請', 'もう一度依頼', 'Отправить ещё', 'Enviar otra', 'Gửi yêu cầu khác', 'ส่งอีกครั้ง', 'Kirim lagi', 'Envoyer à nouveau', 'إرسال طلب آخر', 'फिर भेजें'],
    promoTitle: ['K-FOOD MALL — 국내 배달 · 해외 직구 EMS', 'K-FOOD MALL — Korea delivery · worldwide EMS', 'K-FOOD MALL — 韩国配送 · 海外直邮EMS', 'K-FOOD MALL — 韓國配送 · 海外直購EMS', 'K-FOOD MALL — 韓国配送・海外EMS', 'K-FOOD MALL — доставка по Корее · EMS за рубеж', 'K-FOOD MALL — entrega en Corea · EMS internacional', 'K-FOOD MALL — giao trong Hàn Quốc · EMS quốc tế', 'K-FOOD MALL — ส่งในเกาหลี · EMS ต่างประเทศ', 'K-FOOD MALL — kirim di Korea · EMS internasional', 'K-FOOD MALL — livraison Corée · EMS international', 'K-FOOD MALL — توصيل كوريا · EMS دولي', 'K-FOOD MALL — कोरिया डिलीवरी · विदेश EMS'],
    promoSub: ['라면·김치·김·홍삼·장류·전통차 — 숙소 배달부터 EMS 직구까지', 'Ramyeon, kimchi, laver, ginseng, pastes, teas — from hotel delivery to EMS', '方便面·泡菜·紫菜·红参·酱类·传统茶 — 从住处配送到EMS直邮', '泡麵·泡菜·海苔·紅蔘·醬料·傳統茶 — 從住宿配送到EMS直購', 'ラーメン・キムチ・海苔・紅参・醬類・伝統茶 — 滞在先配送からEMSまで', 'Рамен, кимчи, нори, женьшень, соусы, чаи — от доставки в отель до EMS', 'Ramyeon, kimchi, alga, ginseng, salsas y tés: de la entrega al hotel al EMS', 'Mì, kimchi, rong biển, sâm, tương, trà — từ giao khách sạn đến EMS', 'รามยอน คิมชี สาหร่าย โสม เครื่องปรุง ชา — ตั้งแต่ส่งที่พักถึง EMS', 'Ramyeon, kimchi, rumput laut, ginseng, pasta, teh — dari kirim hotel hingga EMS', 'Ramyeon, kimchi, algues, ginseng, pâtes, thés — de la livraison à l’hôtel à l’EMS', 'الراميون والكيمتشي والأعشاب والجينسنغ والمعاجين والشاي — من توصيل الفندق إلى EMS', 'राम्योन, किमची, साग, जिनसेंग, पेस्ट, चाय — होटल डिलीवरी से EMS तक'],
    chillNote: ['❄️ 냉장 상품이 포함되어 있어 아이스팩으로 포장합니다.', '❄️ Includes a chilled item — packed with ice packs.', '❄️ 含冷藏商品 — 将使用冰袋包装。', '❄️ 含冷藏商品 — 將使用冰袋包裝。', '❄️ 冷蔵商品を含むため、保冷剤で梱包します。', '❄️ Есть охлаждённый товар — упакуем с хладоэлементами.', '❄️ Incluye un producto refrigerado: se embala con placas de hielo.', '❄️ Có sản phẩm mát — đóng gói kèm đá gel.', '❄️ มีสินค้าแช่เย็น — บรรจุพร้อมเจลความเย็น', '❄️ Ada produk dingin — dikemas dengan gel pendingin.', '❄️ Contient un produit frais — emballé avec pains de glace.', '❄️ يشمل منتجًا مبرّدًا — يُعبّأ مع أكياس تبريد.', '❄️ इसमें ठंडा उत्पाद है — आइस पैक के साथ पैक किया जाएगा।'],
    promoCta: ['전용관 열기', 'Open the hall', '打开专区', '開啟專區', '特設館を開く', 'Открыть раздел', 'Abrir la sección', 'Mở gian hàng', 'เปิดโซนสินค้า', 'Buka gerai', 'Ouvrir l’espace', 'افتح القسم', 'सेक्शन खोलें']
  };

  function kT(key) {
    var row = KFT[key];
    if (!row) return key;
    var i = KLANGS.indexOf(kfLang());
    return row[i < 0 ? 0 : i] || row[1] || row[0];
  }
  function kfKo() { return kfLang() === 'ko'; }
  function kfWon(n) {
    n = Math.max(0, Math.round(Number(n) || 0));
    return (kfKo() ? n.toLocaleString('ko-KR') + '원' : '₩' + n.toLocaleString('en-US'));
  }

  /* ---- 대표 K-푸드 라인업 ------------------------------------------------- */
  var KFP = [
    { id: 'kf01', ic: '🍜', tint: '#FFF1E4', ko: '프리미엄 라면 세트 — 신라면 5입 + 불닭볶음면 5입', en: 'Premium ramyeon set — Shin 5 + Buldak 5',
      unit: { ko: '10개입', en: '10 packs' }, n: 10, w: '1.2kg', kg: 1.2, price: 16900, list: 21000, kuk: true, ems: true },
    { id: 'kf02', ic: '🥬', tint: '#EEF9EC', ko: '종가 포기김치 3kg (냉장)', en: 'Jongga whole cabbage kimchi 3kg (chilled)',
      unit: { ko: '1통', en: '1 tub' }, n: 1, w: '3kg', kg: 3, price: 32900, list: 39000, kuk: true, ems: false, chill: true },
    { id: 'kf03', ic: '🌿', tint: '#EFF6EE', ko: '비비고 전통 김 도시락김 12봉', en: 'Bibigo roasted laver · 12 packs',
      unit: { ko: '12봉', en: '12 packs' }, n: 12, w: '60g', kg: 0.2, price: 12900, list: 16000, kuk: true, ems: true },
    { id: 'kf04', ic: '🧧', tint: '#FFF3EE', ko: '정관장 홍삼정 스틱 30포 (6년근)', en: 'Cheong Kwan Jang red ginseng sticks · 30',
      unit: { ko: '30포', en: '30 sticks' }, n: 30, w: '300g', kg: 0.6, price: 54000, list: 69000, kuk: true, ems: true },
    { id: 'kf05', ic: '🌶️', tint: '#FFEFEC', ko: '고추장 · 쌈장 · 참기름 3종 세트', en: 'Gochujang · ssamjang · sesame oil set',
      unit: { ko: '3병', en: '3 jars' }, n: 3, w: '1.5kg', kg: 1.5, price: 21900, list: 27000, kuk: true, ems: true },
    { id: 'kf06', ic: '🍫', tint: '#FFF6E8', ko: 'K-스낵 선물세트 10종', en: 'K-snack gift box · 10 kinds',
      unit: { ko: '10종', en: '10 kinds' }, n: 10, w: '900g', kg: 0.9, price: 24900, list: 32000, kuk: true, ems: true },
    { id: 'kf07', ic: '🍋', tint: '#FFFBE6', ko: '유자차 · 대추차 전통차 선물세트', en: 'Yuja & jujube traditional tea set',
      unit: { ko: '2병', en: '2 jars' }, n: 2, w: '2.2kg', kg: 2.2, price: 27900, list: 35000, kuk: true, ems: true },
    { id: 'kf08', ic: '🌱', tint: '#EFF8F2', ko: '인삼차 분말 스틱 50포', en: 'Ginseng tea powder · 50 sticks',
      unit: { ko: '50포', en: '50 sticks' }, n: 50, w: '500g', kg: 0.7, price: 18900, list: 24000, kuk: true, ems: true },
    { id: 'kf09', ic: '🔥', tint: '#FFEEE9', ko: '불닭볶음면 5입 번들', en: 'Buldak hot chicken ramyeon · 5-pack',
      unit: { ko: '5개입', en: '5 packs' }, n: 5, w: '700g', kg: 0.7, price: 8900, list: 11000, kuk: true, ems: true }
  ];
  function kfFind(id) { for (var i = 0; i < KFP.length; i++) if (KFP[i].id === id) return KFP[i]; return null; }
  function kfUnit(p) { return kfKo() ? p.unit.ko : ('×' + p.n); }   /* 한국어는 '10개입', 그 밖은 숫자형 ×10 */
  function kfName(p) { return kfKo() ? p.ko : p.en; }

  /* ---- EMS 요금 (우체국 고시 비서류 · 2026.7.1 적용, 원) -------------------- */
  var EMS_W = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.5, 3, 3.5, 4, 4.5, 5];
  var EMS_RATE = {
    US: [39000, 42500, 46000, 51000, 57000, 62500, 68500, 76500, 86000, 96500, 107000, 117500, 128500],
    JP: [26000, 27000, 28500, 30000, 31500, 33500, 35500, 37000, 38000, 39000, 40500, 42000, 43500],
    CN: [17500, 19000, 20000, 21500, 23000, 24500, 26500, 28000, 30000, 32000, 34000, 36500, 39000],
    TW: [22500, 23500, 25500, 27000, 29000, 30000, 32000, 33500, 36000, 39000, 41500, 43500, 45500],
    HK: [26000, 27000, 28000, 29000, 30000, 31000, 32000, 33000, 34000, 35000, 36000, 37500, 39000],
    SG: [14000, 15500, 16500, 18000, 19500, 21000, 22500, 25000, 27500, 30000, 33000, 36000, 38500],
    VN: [18000, 18500, 19500, 20500, 21500, 22500, 23500, 25500, 28000, 30500, 32500, 34500, 36000],
    TH: [20500, 21000, 22000, 22500, 23500, 24500, 25500, 26500, 28000, 30000, 32000, 34500, 37000],
    PH: [22500, 24000, 25500, 26500, 27500, 28500, 30000, 32500, 34500, 37000, 39500, 42000, 44500],
    MY: [20500, 22000, 23000, 24000, 25500, 26500, 27500, 29500, 31500, 33500, 37000, 40000, 43500],
    ID: [23000, 24500, 26500, 28500, 30500, 32000, 34000, 37000, 39500, 42500, 45000, 47500, 50000],
    AU: [33500, 37000, 40500, 44000, 47500, 51000, 55000, 59000, 63000, 67000, 71500, 76000, 81000],
    NZ: [31500, 34500, 36500, 40500, 43500, 47500, 51500, 55500, 62000, 69000, 75000, 81000, 86500],
    GB: [39500, 42000, 44500, 47500, 50000, 53000, 55500, 61000, 66500, 72000, 79000, 85000, 91000],
    FR: [31500, 34000, 36000, 38500, 40500, 43000, 45000, 50000, 54500, 59000, 63500, 68500, 73500],
    DE: [43500, 47000, 50000, 53000, 55000, 57500, 60500, 64500, 69000, 74000, 79000, 83500, 88500],
    ES: [27500, 30500, 33500, 36500, 39500, 43000, 45500, 51500, 57000, 62500, 70000, 77500, 85000],
    CA: [30000, 32500, 36000, 39000, 42500, 46000, 49500, 56000, 62000, 68500, 75500, 82500, 89500],
    RU: [30500, 35000, 39500, 44500, 48500, 53000, 57000, 66500, 74500, 83000, 92000, 100500, 110000],
    BR: [42000, 47500, 52500, 57000, 62500, 67500, 72500, 79500, 88000, 95500, 103500, 111000, 118500]
  };
  var EMS_CO = [
    { c: 'US', ko: '미국', en: 'United States' }, { c: 'JP', ko: '일본', en: 'Japan' },
    { c: 'CN', ko: '중국', en: 'China' }, { c: 'TW', ko: '대만', en: 'Taiwan' },
    { c: 'HK', ko: '홍콩', en: 'Hong Kong' }, { c: 'SG', ko: '싱가포르', en: 'Singapore' },
    { c: 'VN', ko: '베트남', en: 'Vietnam' }, { c: 'TH', ko: '태국', en: 'Thailand' },
    { c: 'PH', ko: '필리핀', en: 'Philippines' }, { c: 'MY', ko: '말레이시아', en: 'Malaysia' },
    { c: 'ID', ko: '인도네시아', en: 'Indonesia' }, { c: 'AU', ko: '호주', en: 'Australia' },
    { c: 'NZ', ko: '뉴질랜드', en: 'New Zealand' }, { c: 'GB', ko: '영국', en: 'United Kingdom' },
    { c: 'FR', ko: '프랑스', en: 'France' }, { c: 'DE', ko: '독일', en: 'Germany' },
    { c: 'ES', ko: '스페인', en: 'Spain' }, { c: 'CA', ko: '캐나다', en: 'Canada' },
    { c: 'RU', ko: '러시아', en: 'Russia' }, { c: 'BR', ko: '브라질', en: 'Brazil' }
  ];
  function kfCoName(c) {
    for (var i = 0; i < EMS_CO.length; i++) if (EMS_CO[i].c === c) return kfKo() ? EMS_CO[i].ko : EMS_CO[i].en;
    return c;
  }
  function kfEstimate(cc, kg) {
    var arr = EMS_RATE[cc];
    if (!arr) return null;
    kg = Number(kg) || 0;
    if (kg <= 0) return { w: 0, krw: 0 };
    var w = Math.ceil(kg * 4) / 4;          /* 0.25kg 단위 올림 */
    if (w < 0.5) w = 0.5;
    var i = EMS_W.indexOf(w);
    if (i < 0) {                       /* 0.25kg 단위 올림 → 다음 고시 구간 사용 */
      for (i = 0; i < EMS_W.length; i++) if (EMS_W[i] >= w) break;
      if (i >= EMS_W.length) return { over: true, w: w };
    }
    return { w: EMS_W[i], krw: arr[i] };
  }
  function kfKgText(kg) {
    var s = Number(kg || 0).toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
    return s + ' kg';
  }

  /* ---- 담은 상품 ---------------------------------------------------------- */
  function kfBagCount() { return S.kf.bag.reduce(function (n, i) { return n + (Number(i.qty) || 0); }, 0); }
  function kfBagKg() {
    return S.kf.bag.reduce(function (n, i) { var p = kfFind(i.id); return n + (p ? p.kg * i.qty : 0); }, 0);
  }
  function kfBagTotal() {
    return S.kf.bag.reduce(function (n, i) { var p = kfFind(i.id); return n + (p ? p.price * i.qty : 0); }, 0);
  }
  function kfSaveBag() { lsSet(KFB_KEY, S.kf.bag); }
  function kfAddToBag(id, qty) {
    var i;
    for (i = 0; i < S.kf.bag.length; i++) if (S.kf.bag[i].id === id) { S.kf.bag[i].qty += (qty || 1); kfSaveBag(); return; }
    S.kf.bag.push({ id: id, qty: qty || 1 });
    kfSaveBag();
  }

  /* ---- 화면 -------------------------------------------------------------- */
  function kfHero() {
    return '<header class="kf-hero">' +
      '<span class="kf-kick">🍜 ' + esc(kT('kicker')) + '</span>' +
      '<h2>' + esc(kT('title')) + '</h2>' +
      '<p class="kf-lead">' + esc(kT('sub')) + '</p>' +
      '<div class="kf-stats">' +
        '<div><b>' + KFP.length + '</b><span>' + esc(kT('statLineup')) + '</span></div>' +
        '<div><b>2</b><span>' + esc(kT('statTracks')) + '</span></div>' +
        '<div><b>13</b><span>' + esc(kT('statLangs')) + '</span></div>' +
      '</div>' +
    '</header>';
  }

  function kfTracks() {
    function track(cls, ic, title, sub, b1, b2, b3, cta, ship) {
      return '<article class="kf-track ' + cls + '">' +
        '<span class="kf-t-ic" aria-hidden="true">' + ic + '</span>' +
        '<h3>' + esc(title) + '</h3><small>' + esc(sub) + '</small>' +
        '<ul><li>' + esc(b1) + '</li><li>' + esc(b2) + '</li><li>' + esc(b3) + '</li></ul>' +
        '<button type="button" class="kf-t-cta" data-mk="kf-track" data-ship="' + ship + '">' + esc(cta) + ' →</button>' +
      '</article>';
    }
    return '<div class="kf-tracks">' +
      track('kuk', '🚚', kT('domTitle'), kT('domSub'), kT('domB1'), kT('domB2'), kT('domB3'), kT('domCta'), 'kuknae') +
      track('ems', '✈️', kT('emsTitle'), kT('emsSub'), kT('emsB1'), kT('emsB2'), kT('emsB3'), kT('emsCta'), 'ems') +
    '</div>';
  }

  function kfCard(p) {
    var badges = p.ems
      ? '<i class="kf-b kuk">' + esc(kT('bKuk')) + '</i><i class="kf-b ems">' + esc(kT('bEms')) + '</i>'
      : '<i class="kf-b no">' + esc(kT('bKukOnly')) + '</i>';
    return '<article class="kf-card" data-kfid="' + esc(p.id) + '">' +
      '<div class="kf-ph" style="--kf-tint:' + p.tint + '"><span class="kf-emo" aria-hidden="true">' + p.ic + '</span>' + badges + '</div>' +
      '<div class="kf-bd">' +
        '<h3>' + esc(kfName(p)) + '</h3>' +
        '<span class="kf-meta"><b>' + esc(kT('weight')) + '</b> ' + esc(p.w) + ' · ' + esc(kfUnit(p)) + '</span>' +
        '<span class="kf-price"><b>' + kfWon(p.price) + '</b>' + (p.list > p.price ? '<s>' + kfWon(p.list) + '</s>' : '') + '</span>' +
        '<button type="button" class="kf-add" data-mk="kf-add" data-id="' + esc(p.id) + '">' + esc(kT('add')) + '</button>' +
      '</div></article>';
  }
  function kfGrid() {
    return '<section class="kf-sec">' +
      '<div class="kf-sec-h"><h3>' + esc(kT('lineup')) + '</h3><p>' + esc(kT('lineupSub')) + '</p></div>' +
      '<div class="kf-grid">' + KFP.map(kfCard).join('') + '</div>' +
    '</section>';
  }

  function kfEmsGuide() {
    var co = EMS_CO.map(function (c) {
      return '<option value="' + c.c + '"' + (c.c === S.kf.country ? ' selected' : '') + '>' + esc(kfKo() ? c.ko : c.en) + '</option>';
    }).join('');
    var w = EMS_W.map(function (k) {
      return '<option value="' + k + '"' + (k === 1 ? ' selected' : '') + '>' + k + ' kg</option>';
    }).join('') + '<option value="9">5 kg +</option>';
    return '<section class="kf-sec kf-guide">' +
      '<div class="kf-sec-h"><h3>' + esc(kT('guide')) + '</h3><p>' + esc(kT('guideSub')) + '</p></div>' +
      '<div class="kf-calc">' +
        '<label class="kf-f"><span>' + esc(kT('country')) + '</span><select data-kf-country>' + co + '</select></label>' +
        '<label class="kf-f"><span>' + esc(kT('totalWeight')) + '</span><select data-kf-weight>' + w + '</select></label>' +
        '<div class="kf-out" data-kf-out></div>' +
      '</div>' +
      '<div class="kf-cust"><h4>' + esc(kT('custTitle')) + '</h4><ul>' +
        '<li>' + esc(kT('cust1')) + '</li><li>' + esc(kT('cust2')) + '</li>' +
        '<li>' + esc(kT('cust3')) + '</li><li>' + esc(kT('cust4')) + '</li>' +
      '</ul></div>' +
    '</section>';
  }

  function kfBagHTML() {
    if (!S.kf.bag.length) return '<div class="kf-bag-empty">' + esc(kT('bagEmpty')) + '</div>';
    var rows = S.kf.bag.map(function (it) {
      var p = kfFind(it.id);
      if (!p) return '';
      return '<div class="kf-bag-row">' +
        '<span class="kf-bi" aria-hidden="true">' + p.ic + '</span>' +
        '<span class="kf-bt"><b>' + esc(kfName(p)) + '</b><small>' + esc(p.w) + ' · ' + kfWon(p.price) + '</small></span>' +
        '<span class="kf-qty"><button type="button" data-mk="kf-qty" data-id="' + esc(p.id) + '" data-d="-1" aria-label="-">−</button>' +
        '<span>' + it.qty + '</span>' +
        '<button type="button" data-mk="kf-qty" data-id="' + esc(p.id) + '" data-d="1" aria-label="+">+</button></span>' +
        '<button type="button" class="kf-del" data-mk="kf-del" data-id="' + esc(p.id) + '" aria-label="' + esc(kT('add')) + '">✕</button>' +
      '</div>';
    }).join('');
    var kg = kfBagKg();
    var est = '';
    if (S.kf.ship === 'ems') {
      var r = kfEstimate(S.kf.country, kg);
      est = '<div class="kf-sum"><span>' + esc(kT('totalShip')) + '</span><b>' +
        (r && !r.over ? kfWon(r.krw) : esc(kT('estOver'))) + '</b></div>';
    }
    var chilled = S.kf.bag.some(function (it) { var p = kfFind(it.id); return !!(p && p.chill); });
    return rows +
      (chilled ? '<p class="kf-chill">' + esc(kT('chillNote')) + '</p>' : '') +
      '<div class="kf-sum"><span>' + esc(kT('totalGoods')) + '</span><b>' + kfWon(kfBagTotal()) + '</b></div>' +
      '<div class="kf-sum"><span>' + esc(kT('totalWeight')) + '</span><b>' + kfKgText(kg) + '</b></div>' +
      est;
  }

  function kfOrder() {
    var co = EMS_CO.map(function (c) {
      return '<option value="' + c.c + '"' + (c.c === S.kf.country ? ' selected' : '') + '>' + esc(kfKo() ? c.ko : c.en) + '</option>';
    }).join('');
    var kukOn = S.kf.ship !== 'ems';
    return '<section class="kf-sec kf-ord" id="kfOrder">' +
      '<div class="kf-sec-h"><h3>' + esc(kT('ordTitle')) + '</h3><p>' + esc(kT('ordSub')) + '</p></div>' +
      '<div class="mk-done" data-mk-done="kfood"><span class="ic">✓</span><div>' +
        '<b>' + esc(kT('doneTitle')) + '</b><p>' + esc(kT('doneSub')) + '</p>' +
        '<span class="mk-ref" data-kf-ref></span>' +
        '<button type="button" class="mk-btn sm primary" data-mk="kf-again" style="margin-top:8px">' + esc(kT('doneAgain')) + '</button>' +
      '</div></div>' +
      '<form class="mk-form kf-form" data-mk-form="kfood" novalidate>' +
        '<div class="kf-switch" role="group">' +
          '<button type="button" class="kf-sw' + (kukOn ? ' on' : '') + '" data-mk="kf-ship" data-ship="kuknae">' + esc(kT('oDom')) + '</button>' +
          '<button type="button" class="kf-sw' + (kukOn ? '' : ' on') + '" data-mk="kf-ship" data-ship="ems">' + esc(kT('oEms')) + '</button>' +
        '</div>' +
        '<div class="mk-field"><label for="kfName">' + esc(kT('fName')) + '<em>*</em></label>' +
          '<input id="kfName" name="name" type="text" maxlength="40" autocomplete="name" placeholder="NGUYEN VAN AN"><span class="mk-err"></span></div>' +
        '<div class="mk-field"><label for="kfContact">' + esc(kT('fContact')) + '<em>*</em></label>' +
          '<input id="kfContact" name="contact" type="text" maxlength="80" autocomplete="tel" placeholder="+82 10-0000-0000"><span class="mk-err"></span></div>' +
        '<div class="kf-dom" data-kf-domwrap' + (kukOn ? '' : ' hidden') + '>' +
          '<div class="mk-field"><label for="kfPlace">' + esc(kT('fPlace')) + '</label>' +
            '<select id="kfPlace" name="place"><option value="hotel">' + esc(kT('fPlace1')) + '</option>' +
            '<option value="airbnb">' + esc(kT('fPlace2')) + '</option><option value="home">' + esc(kT('fPlace3')) + '</option></select></div>' +
          '<div class="mk-field full"><label for="kfAddress">' + esc(kT('fAddress')) + '<em>*</em></label>' +
            '<input id="kfAddress" name="address" type="text" maxlength="120" placeholder="' + esc(kT('fAddressPh')) + '"><span class="mk-err"></span></div>' +
        '</div>' +
        '<div class="kf-ems" data-kf-emswrap' + (kukOn ? ' hidden' : '') + '>' +
          '<div class="mk-field"><label for="kfCo">' + esc(kT('fCountrySel')) + '<em>*</em></label>' +
            '<select id="kfCo" name="country" data-kf-country>' + co + '</select></div>' +
          '<div class="mk-field full"><label for="kfIntl">' + esc(kT('fIntlAddr')) + '<em>*</em></label>' +
            '<input id="kfIntl" name="intlAddress" type="text" maxlength="140" placeholder="' + esc(kT('fIntlAddrPh')) + '"><span class="mk-err"></span></div>' +
          '<div class="mk-field full"><label for="kfPccc">' + esc(kT('fPccc')) + '</label>' +
            '<input id="kfPccc" name="pccc" type="text" maxlength="20" placeholder="' + esc(kT('fPcccPh')) + '"><span class="mk-err"></span></div>' +
        '</div>' +
        '<div class="mk-field full"><label for="kfNote">' + esc(kT('fNote')) + '</label>' +
          '<textarea id="kfNote" name="note" maxlength="300" placeholder="' + esc(kT('fNotePh')) + '"></textarea></div>' +
        '<div class="kf-bag-wrap full"><span class="kf-bag-h">' + esc(kT('bagTitle')) + '</span>' +
          '<div class="kf-bag" data-kf-bag>' + kfBagHTML() + '</div></div>' +
        '<div class="mk-submit full"><button type="submit" class="mk-btn primary">' + esc(kT('submit')) + '</button></div>' +
      '</form>' +
    '</section>';
  }

  function kfPane() {
    return '<section class="mk-pane mk-kf" data-pane="kfood"' + (S.pane === 'kfood' ? '' : ' hidden') + ' role="tabpanel" aria-label="K-FOOD MALL">' +
      '<div class="mk-wrap">' + kfHero() + kfTracks() + kfGrid() + kfEmsGuide() + kfOrder() + '</div>' +
    '</section>';
  }

  /* ---- 상태 반영 ---------------------------------------------------------- */
  function kfCalcOut(el) {
    var out = el.querySelector('[data-kf-out]');
    if (!out) return;
    var ws = el.querySelector('[data-kf-weight]');
    var kg = ws ? Number(ws.value) : 1;
    var r = kfEstimate(S.kf.country, kg);
    var val = (r && !r.over) ? kfWon(r.krw) : kT('estOver');
    out.innerHTML = '<span class="kf-out-k">' + esc(kT('totalShip')) + '</span>' +
      '<b class="kf-out-v">' + esc(val) + '</b>' +
      '<small class="kf-out-n">' + esc(kT('estNote')) + '</small>';
  }
  function kfSync(el) {
    if (!el) return;
    Array.prototype.forEach.call(el.querySelectorAll('.kf-sw'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-ship') === S.kf.ship);
    });
    var dw = el.querySelector('[data-kf-domwrap]'); if (dw) { if (S.kf.ship === 'ems') dw.setAttribute('hidden', ''); else dw.removeAttribute('hidden'); }
    var ew = el.querySelector('[data-kf-emswrap]'); if (ew) { if (S.kf.ship === 'ems') ew.removeAttribute('hidden'); else ew.setAttribute('hidden', ''); }
    var bag = el.querySelector('[data-kf-bag]'); if (bag) bag.innerHTML = kfBagHTML();
    Array.prototype.forEach.call(el.querySelectorAll('[data-kf-country]'), function (s) { if (s.value !== S.kf.country) s.value = S.kf.country; });
    kfCalcOut(el);
  }

  /* 사이트 공통 접수함(inquiries) — mart_orders 가 아직 없어도 주문이 대표에게 도착한다 */
  function kfPostInquiry(kind, rec, message) {
    if (!window.fetch) return Promise.reject(new Error('no-fetch'));
    var contact = String(rec.contact || rec.phone || '');
    var email = contact.indexOf('@') > 0 ? contact : '';
    return fetch(String(DB.url).replace(/\/+$/, '') + '/rest/v1/inquiries', {
      method: 'POST',
      headers: {
        'apikey': DB.key, 'Authorization': 'Bearer ' + DB.key,
        'Content-Type': 'application/json', 'Prefer': 'return=minimal'
      },
      body: JSON.stringify({
        kind: kind, site: SITE, name: rec.name || '',
        email: email, phone: email ? '' : contact,
        message: message, status: 'new', lang: rec.lang || kfLang(),
        created_at: rec.at || new Date().toISOString()
      })
    });
  }

  /* ---- 주문 · 견적 접수 ---------------------------------------------------- */
  function submitKfood(el) {
    var form = el.querySelector('[data-mk-form="kfood"]');
    if (!form) return;
    var ok = true, firstBad = null;
    function chk(input, bad, key) {
      var f = fieldOf(input);
      setBad(f, bad, kT(key));
      if (bad) { ok = false; if (!firstBad) firstBad = input; }
    }
    chk(form.elements.name, !formValue(form, 'name'), 'errName');
    chk(form.elements.contact, !formValue(form, 'contact'), 'errContact');
    if (S.kf.ship === 'ems') chk(form.elements.intlAddress, !formValue(form, 'intlAddress'), 'errAddress');
    else chk(form.elements.address, !formValue(form, 'address'), 'errAddress');
    if (!ok) { if (firstBad) firstBad.focus(); return; }
    if (!S.kf.bag.length) {
      toast(el, kT('bagEmpty'));
      var g = el.querySelector('.kf-grid');
      if (g) g.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    var kg = kfBagKg();
    var est = (S.kf.ship === 'ems') ? kfEstimate(S.kf.country, kg) : null;
    var order = {
      ref: ref('KFF'), at: new Date().toISOString(),
      name: formValue(form, 'name'), contact: formValue(form, 'contact'),
      ship: S.kf.ship, country: S.kf.ship === 'ems' ? S.kf.country : 'KR',
      place: S.kf.ship === 'ems' ? '' : formValue(form, 'place'),
      address: S.kf.ship === 'ems' ? formValue(form, 'intlAddress') : formValue(form, 'address'),
      pccc: formValue(form, 'pccc'), note: formValue(form, 'note'),
      items: S.kf.bag.slice(), kg: kg, total: kfBagTotal(),
      shipFee: (est && !est.over) ? est.krw : null, lang: kfLang()
    };
    lsSet(KFO_KEY, [order].concat(lsGet(KFO_KEY, [])).slice(0, 30));
    var note = '[K-FOOD] ' + (order.ship === 'ems' ? ('해외직구 ' + order.country) : ('국내배달 ' + order.place)) +
      ' · ' + kfKgText(kg) + ' · ' + order.items.map(function (i) {
        var p = kfFind(i.id); return p ? (p.ko + ' x' + i.qty) : i.id;
      }).join(', ') +
      ' · 주소 ' + order.address + (order.pccc ? ' · PCCC ' + order.pccc : '') +
      (order.note ? ' · 요청 ' + order.note : '');
    /* 접수번호·합계까지 한 통으로 — 대표가 읽는 inquiries(kind='kfood_order')로 보낸다 */
    kfPostInquiry('kfood_order', order,
      '[K-FOOD ' + order.ref + '] ' + note + ' · 합계 ' + won(order.total) +
      (order.shipFee ? ' · 예상배송비 ' + won(order.shipFee) : '') + ' · 담은수량 ' + kfBagCount())
      .catch(function () { /* 접수함이 막혀 있으면 이 기기 저장본(kfood_orders)이 남는다 */ });

    var refNo = order.ref;
    S.kf.bag = []; kfSaveBag();
    var done = el.querySelector('[data-mk-done="kfood"]');
    if (done) {
      var rf = done.querySelector('[data-kf-ref]');
      if (rf) rf.textContent = kT('doneRef') + ' ' + refNo;
      done.classList.add('on');
    }
    form.setAttribute('hidden', '');
    var bag = el.querySelector('[data-kf-bag]'); if (bag) bag.innerHTML = kfBagHTML();
    toast(el, '🍜 ' + kT('doneTitle'));
  }

  /* ----------------------------------------------------------------- utils */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function won(n) {
    n = Math.max(0, Math.round(Number(n) || 0));
    return n.toLocaleString('ko-KR') + '원';
  }
  function off(p) { return (p.list && p.list > p.price) ? Math.round((1 - p.price / p.list) * 100) : 0; }
  function today() {
    var d = new Date();
    function z(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + z(d.getMonth() + 1) + z(d.getDate());
  }
  function ref(prefix) {
    return prefix + '-' + today() + '-' + String(Math.floor(Math.random() * 9000) + 1000);
  }
  function allProducts() {
    var seen = {}, out = [];
    function push(x) { if (!x || !x.id || seen[x.id]) return; seen[x.id] = 1; out.push(x); }
    lsGet(K.mine, []).forEach(push);
    (S.remote || []).forEach(push);
    SEED.forEach(push);
    return out;
  }
  function findProduct(id) {
    var list = allProducts();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function matchChip(p, chip) {
    if (chip === 'all') return true;
    if (chip === 'jikgu') return p.ship === '해외직구';
    if (chip === 'dome') return p.ship === '수출입도매';
    if (p.tracks && p.tracks.indexOf(chip) >= 0) return true;
    return p.cat === chip;
  }

  /* ----------------------------------------------------------------- state */
  var S = {
    pane: 'shop',
    chip: 'all',
    cart: lsGet(K.cart, []),
    remote: [],         /* rows pulled from Supabase mart_products */
    roots: [],
    sheet: null,        /* {kind:'detail'|'cart'|'done', id} */
    toastT: null,
    /* 🍜 K-FOOD MALL — 배송 트랙(국내/EMS) · 국가 · 담은 상품 */
    kf: { ship: 'kuknae', country: 'US', bag: lsGet(KFB_KEY, []) }
  };

  /* ------------------------------------------------------------------ html */
  function imgHTML(p, cls) {
    if (p.img) return '<img src="' + esc(p.img) + '" alt="' + esc(p.name) + '" decoding="async"' + (cls ? ' class="' + cls + '"' : '') + '>';
    if (p.emoji) return '<span class="mk-noimg mk-emoji' + (cls ? ' ' + cls : '') + '" style="--mk-tint:' + esc(p.tint || '#EAF6FF') + '" aria-hidden="true">' + p.emoji + '</span>';
    return '<span class="mk-noimg" aria-hidden="true">🛍️</span>';
  }

  function cardHTML(p) {
    var o = off(p);
    var sm = shipModeOf(p);
    var badge = sm
      ? '<span class="mk-badge ' + sm + '">' + SHIPMODES[sm].ic + ' ' + SHIPMODES[sm].label + '</span>'
      : '<span class="mk-badge ' + (SHIP_CLASS[p.ship] || 'kuknae') + '">' + esc(p.ship) + '</span>';
    var hallTag = (p.tracks && p.tracks.length && TRACK_BADGE[p.tracks[0]]) ? '<span class="mk-halltag">' + TRACK_BADGE[p.tracks[0]] + '</span>' : '';
    return '<article class="mk-card' + (p.fresh ? ' fresh' : '') + '" data-pid="' + esc(p.id) + '">' +
      '<button type="button" class="mk-ph" data-mk="detail" data-id="' + esc(p.id) + '" aria-label="' + esc(p.name) + ' 상세 보기">' +
        imgHTML(p) + badge + hallTag +
        (o ? '<span class="mk-off">-' + o + '%</span>' : '') +
        (p.mine ? '<span class="mk-newtag">셀러 신규등록</span>' : '') +
      '</button>' +
      '<div class="mk-bd">' +
        '<span class="mk-seller">' + esc(p.seller || '엠샵') + '</span>' +
        '<h3>' + esc(p.name) + '</h3>' +
        '<span class="mk-meta">' + esc(p.origin || '대한민국') + ' · ' + esc(p.delivery || '') + '</span>' +
        '<span class="mk-price"><b>' + won(p.price) + '</b>' + (p.list > p.price ? '<s>' + won(p.list) + '</s>' : '') +
          (p.moq > 1 ? '<span class="mk-moq">MOQ ' + p.moq + '</span>' : '') + '</span>' +
        '<span class="mk-card-act">' +
          '<button type="button" data-mk="add" data-id="' + esc(p.id) + '">장바구니</button>' +
          '<button type="button" class="buy" data-mk="detail" data-id="' + esc(p.id) + '">상세 보기</button>' +
        '</span>' +
      '</div>' +
    '</article>';
  }

  function gridHTML() {
    var list = allProducts().filter(function (p) { return matchChip(p, S.chip); });
    if (!list.length) return '<div class="mk-empty">이 카테고리에 상품이 아직 없습니다. <b>📦 엠샵 상품 등록 · 입점</b>에서 첫 상품을 올려 보세요.</div>';
    return list.map(cardHTML).join('');
  }

  function chipsHTML() {
    return CATS.map(function (c) {
      return '<button type="button" class="mk-chip' + (S.chip === c.id ? ' on' : '') + '" data-mk="chip" data-chip="' + c.id + '">' + c.label + '</button>';
    }).join('');
  }

  function hallsInner() {
    return HALLS.map(function (h) {
      var n = allProducts().filter(function (p) { return matchChip(p, h.id); }).length;
      return '<button type="button" class="mk-hall' + (S.chip === h.id ? ' on' : '') + '" data-mk="chip" data-chip="' + h.id + '">' +
        '<span class="mk-hall-ic" aria-hidden="true">' + h.ic + '</span>' +
        '<b>' + h.t + '</b><small>' + h.s + '</small>' +
        '<span class="mk-hall-n">' + n + '종</span></button>';
    }).join('');
  }
  function hallsHTML() {
    return '<section class="mk-halls-wrap" aria-label="엠샵 특화관">' +
      '<div class="mk-halls-h"><b>🛍️ 엠샵 특화관</b><small>특화관을 누르면 해당 상품만 모아서 보여드려요</small></div>' +
      '<div class="mk-halls" data-mk-halls>' + hallsInner() + '</div>' +
    '</section>';
  }
  function shipLegend() {
    return '<div class="ms-shiprow" role="note" aria-label="배송 방식 안내">' +
      '<span class="ms-shiprow-h">🚚 배송 방식</span>' +
      '<span class="ms-ship kuknae">🚚 국내택배</span>' +
      '<span class="ms-ship sukbak">🏨 숙소 배송</span>' +
      '<span class="ms-ship gonghang">🛫 공항 수령</span>' +
      '<span class="ms-ship jikgu">✈️ 해외 직배송</span>' +
    '</div>';
  }

  function cartCount() {
    return S.cart.reduce(function (n, i) { return n + i.qty; }, 0);
  }
  function cartTotal() {
    return S.cart.reduce(function (n, i) {
      var p = findProduct(i.id);
      return n + (p ? p.price * i.qty : 0);
    }, 0);
  }

  /* 🍜 K-FOOD MALL 전용관 바로가기 — 상품 쇼핑 맨 위에 크게 */
  function kfPromo() {
    return '<button type="button" class="kf-promo" data-mk="kf-open">' +
      '<span class="kf-promo-ic" aria-hidden="true">🍜</span>' +
      '<span class="kf-promo-tx"><b>' + esc(kT('promoTitle')) + '</b><small>' + esc(kT('promoSub')) + '</small></span>' +
      '<span class="kf-promo-go">' + esc(kT('promoCta')) + ' →</span>' +
    '</button>';
  }

  function shopPane() {
    return '<section class="mk-pane" data-pane="shop"' + (S.pane === 'shop' ? '' : ' hidden') + ' role="tabpanel" aria-label="상품 쇼핑">' +
      '<div class="mk-wrap">' +
        kfPromo() +
        hallsHTML() +
        shipLegend() +
        '<div class="mk-shop-head"><h2>지금 엠샵 (M-Shop)에서</h2><p data-mk-shop-count>' + allProducts().length + '개 상품 · 실시간 갱신</p></div>' +
        '<div class="mk-chips" role="group" aria-label="카테고리">' + chipsHTML() + '</div>' +
        '<p class="mk-note"><i>ⓘ</i><span>※ 데모 상품가입니다. 실제 결제(PG)는 오픈 준비 중이며, 장바구니·주문·입점은 접수 후 담당자가 안내드립니다. 입점 셀러의 실제 상품으로 순차 교체됩니다.</span></p>' +
        '<p class="mk-note mk-comm"><i>ⓘ</i><span>엠샵은 통신판매중개자이며, 상품의 판매·배송·환불 책임은 입점 판매자에게 있습니다. 입점사는 사업자등록번호·통신판매업 신고번호 확인 후 게시됩니다.</span></p>' +
        '<div class="mk-grid" data-mk-grid>' + gridHTML() + '</div>' +
      '</div>' +
    '</section>';
  }

  /* small help banner — partners who cannot upload can ask head office to do it */
  function assistBanner() {
    return '<div class="mk-assist" role="note">' +
      '<span class="mk-assist-ic" aria-hidden="true">✨</span>' +
      '<div class="mk-assist-tx"><b>직접 등록이 어려우신가요?</b>' +
      '<p>일정표 파일(엑셀·PDF·워드)과 상품 사진만 보내주시면 본사(지니 AI)가 대신 세팅·등록해 드립니다.</p></div>' +
      '<button type="button" class="mk-btn sm primary" data-mk="assist">지니 AI / 본사에 대행 세팅 요청</button>' +
      '</div>';
  }

  function sellerPane() {
    return '<section class="mk-pane" data-pane="seller"' + (S.pane === 'seller' ? '' : ' hidden') + ' role="tabpanel" aria-label="엠샵 상품 등록 · 입점">' +
      '<div class="mk-wrap">' +
        assistBanner() +
        '<div class="mk-sec">' +
          '<h3><i>📦</i>엠샵 상품 등록 · 입점</h3>' +
          '<p class="mk-sub">등록하면 <b>엠샵 (M-Shop) 목록에 즉시 반영</b>됩니다. 입점 전에도 상품 초안을 만들어 둘 수 있어요. (데모 저장소 · 이 기기에만 저장 · 실제 결제는 오픈 준비 중)</p>' +
          '<div class="mk-verify">' +
            '<b>🔎 입점사 확인 항목</b>' +
            '<ul>' +
              '<li><b>사업자등록번호</b> — 국세청 진위확인 후 게시 (입점 신청 탭에서 제출)</li>' +
              '<li><b>통신판매업 신고번호</b> — 관할 구청 신고 완료분 확인</li>' +
              '<li><b>배송 방식</b> — 국내택배 · 숙소 배송 · 공항 수령 · 해외 직배송 중 선택</li>' +
              '<li><b>4개 국어 번역</b> — 상품명·설명이 한·영·일·중 상품 페이지로 자동 노출(오픈 준비 중)</li>' +
            '</ul>' +
            '<button type="button" class="mk-btn sm mk-verify-go" data-mk="tab" data-pane="join">📝 엠샵 입점 신청서 작성 →</button>' +
          '</div>' +
          '<p class="mk-sub mk-comm">ⓘ 엠샵은 <b>통신판매중개자</b>입니다. 상품의 판매·배송·환불 책임은 입점 판매자에게 있으며, 사업자등록번호·통신판매업 신고번호 확인을 통과한 입점사만 판매합니다.</p>' +
          '<form class="mk-form" data-mk-form="seller" novalidate>' +
            '<div class="mk-field full"><label for="mkPName">상품명<em>*</em></label>' +
              '<input id="mkPName" name="name" type="text" maxlength="80" placeholder="예: 제주 감귤 초콜릿 20개입" autocomplete=" off">' +
              '<span class="mk-err">상품명을 입력해 주세요.</span></div>' +
            '<div class="mk-field"><label for="mkPCat">카테고리 · 특화관<em>*</em></label>' +
              '<select id="mkPCat" name="cat">' +
                '<option value="beauty">뷰티·건강</option><option value="food">국내 특산·식품</option>' +
                '<option value="life">생활·가전</option><option value="gear">🧳 여행 기어</option>' +
                '<option value="kbeauty">💄 K-뷰티·특산물</option><option value="namdaemun">👕 남대문·동대문</option>' +
                '<option value="market">🎪 전통시장·도매시장</option><option value="voucher">🎟️ 모바일 바우처·체험권</option>' +
                '<option value="b2e">🏢 회원·기업(B2E) 특가</option><option value="etc">기타</option>' +
              '</select><span class="mk-err">카테고리를 선택해 주세요.</span></div>' +
            '<div class="mk-field"><label for="mkPShip">유통구분<em>*</em></label>' +
              '<select id="mkPShip" name="ship">' +
                '<option value="해외직구">해외직구</option><option value="국내배송" selected>국내유통 (국내배송)</option>' +
                '<option value="수출입도매">수출입도매</option>' +
              '</select><span class="mk-err">유통구분을 선택해 주세요.</span></div>' +
            '<div class="mk-field"><label for="mkPShipMode">배송 방식<em>*</em></label>' +
              '<select id="mkPShipMode" name="shipMode">' +
                '<option value="kuknae" selected>🚚 국내택배</option><option value="sukbak">🏨 숙소 배송</option>' +
                '<option value="gonghang">🛫 공항 수령</option><option value="jikgu">✈️ 해외 직배송</option>' +
                '<option value="mobile">📱 모바일 발송 (eSIM·바우처)</option>' +
              '</select><span class="mk-hint">고객이 받는 방식 — 카드에 배지로 표시됩니다</span><span class="mk-err">배송 방식을 선택해 주세요.</span></div>' +
            '<div class="mk-field"><label for="mkPPrice">판매가 (원)<em>*</em></label>' +
              '<input id="mkPPrice" name="price" type="number" inputmode="numeric" min="100" step="100" placeholder="29900">' +
              '<span class="mk-hint">손님이 사는 가격 · 부가세 포함</span><span class="mk-err">판매가를 100원 이상 입력해 주세요.</span></div>' +
            '<div class="mk-field"><label for="mkPList">정가 (선택)</label>' +
              '<input id="mkPList" name="list" type="number" inputmode="numeric" min="0" step="100" placeholder="19900">' +
              '<span class="mk-hint">할인 전 정가 · 판매가보다 크면 카드에 할인율(%) 표시</span><span class="mk-err">정가는 판매가보다 크거나 같게 입력해 주세요.</span></div>' +
            '<div class="mk-field"><label for="mkPWhole">도매/공급가 (원)</label>' +
              '<input id="mkPWhole" name="whole" type="number" inputmode="numeric" min="0" step="100" placeholder="18000">' +
              '<span class="mk-hint">정산 기준가 · 비워 두어도 됩니다</span><span class="mk-err"></span></div>' +
            '<div class="mk-field"><label for="mkPMoq">최소주문수량 (MOQ)</label>' +
              '<input id="mkPMoq" name="moq" type="number" inputmode="numeric" min="1" step="1" value="1">' +
              '<span class="mk-hint">1개부터 팔면 1</span><span class="mk-err">1 이상의 숫자를 입력해 주세요.</span></div>' +
            '<div class="mk-field"><label for="mkPOrigin">원산지</label>' +
              '<input id="mkPOrigin" name="origin" type="text" maxlength="30" value="대한민국" placeholder="대한민국 / 미국 / 베트남">' +
              '<span class="mk-err"></span></div>' +
            '<div class="mk-field"><label for="mkPBiz">사업자등록번호</label>' +
              '<input id="mkPBiz" name="biz" type="text" inputmode="numeric" maxlength="12" placeholder="123-45-67890">' +
              '<span class="mk-hint">입점 심사에서 확인 · 입점 신청 탭에서도 제출</span><span class="mk-err">사업자등록번호 10자리를 확인해 주세요.</span></div>' +
            '<div class="mk-field"><label for="mkPMail">통신판매업 신고번호</label>' +
              '<input id="mkPMail" name="mailorder" type="text" maxlength="40" placeholder="제2026-서울중구-0000호">' +
              '<span class="mk-hint">관할 구청 신고번호 · 심사에서 확인</span><span class="mk-err"></span></div>' +
            '<div class="mk-field full"><label for="mkPDesc">상품 설명 <span class="mk-fl-note">— 한·영·일·중 4개 국어 자동 번역 노출</span></label>' +
              '<textarea id="mkPDesc" name="desc" maxlength="400" placeholder="중량·규격·배송기간·주의사항을 적어 주세요. (4개 국어 번역은 오픈 준비 중)"></textarea>' +
              '<span class="mk-err"></span></div>' +
            '<div class="mk-submit full"><button type="submit" class="mk-btn primary">📦 엠샵 상품 등록하기</button>' +
              '<button type="reset" class="mk-btn ghost">입력 지우기</button></div>' +
          '</form>' +
          '<div class="mk-done" data-mk-done="seller"><span class="ic">✓</span><div>' +
            '<b>상품이 등록되었습니다</b><p>엠샵 쇼핑 목록 맨 앞에 바로 올라갔습니다. 실제 판매 전에는 사업자·통신판매업 서류 심사가 필요하며, 결제는 오픈 준비 중입니다.</p>' +
            '<button type="button" class="mk-btn sm primary" data-mk="goto-shop" style="margin-top:8px">목록에서 보기 →</button>' +
          '</div></div>' +
        '</div>' +
        '<div class="mk-sec">' +
          '<h3><i>🗂️</i>내가 등록한 상품 <span data-mk-mine-count style="font-size:12px;font-weight:800;color:#7B96A1"></span></h3>' +
          '<p class="mk-sub">이 브라우저에 저장된 데모 상품입니다. 삭제하면 쇼핑 목록에서도 빠집니다.</p>' +
          '<div class="mk-mylist" data-mk-mine>' + mineHTML() + '</div>' +
        '</div>' +
      '</div>' +
    '</section>';
  }

  function mineHTML() {
    var mine = lsGet(K.mine, []);
    if (!mine.length) return '<div class="mk-empty" style="padding:22px 12px">아직 등록한 상품이 없습니다.</div>';
    return mine.map(function (p) {
      return '<div class="mk-myitem" data-pid="' + esc(p.id) + '">' +
        (p.img ? '<img src="' + esc(p.img) + '" alt="">' : '<span class="mk-noimg" style="width:46px;height:46px;border-radius:9px;display:grid;place-items:center;background:#EAF5F3;font-size:20px">🛍️</span>') +
        '<span class="tx"><b>' + esc(p.name) + '</b><small>' + esc(shipModeLabel(p)) + ' · ' + won(p.price) + ' · MOQ ' + (p.moq || 1) + '</small></span>' +
        '<button type="button" data-mk="del-mine" data-id="' + esc(p.id) + '" aria-label="삭제">✕</button>' +
      '</div>';
    }).join('');
  }

  function joinPane() {
    return '<section class="mk-pane" data-pane="join"' + (S.pane === 'join' ? '' : ' hidden') + ' role="tabpanel" aria-label="엠샵 입점 신청">' +
      '<div class="mk-wrap">' +
        '<div class="mk-sec">' +
          '<h3><i>📝</i>엠샵 입점 신청</h3>' +
          '<p class="mk-sub">입점비 <b>0원</b> · 월 고정비 <b>0원</b> · 판매 수수료 <b>6~8%</b>(카드 PG 포함). 서류 확인 후 <b>1~2 영업일</b> 안에 담당자가 연락드립니다. (데모 접수 · 실제 전송은 되지 않습니다)</p>' +
          '<form class="mk-form" data-mk-form="join" novalidate>' +
            '<div class="mk-field"><label for="mkJCo">상호<em>*</em></label><input id="mkJCo" name="company" type="text" maxlength="60" placeholder="예: 엠샵 파트너" autocomplete="organization"><span class="mk-err">상호를 입력해 주세요.</span></div>' +
            '<div class="mk-field"><label for="mkJBiz1">사업자등록번호<em>*</em></label><input id="mkJBiz1" name="biz" type="text" inputmode="numeric" maxlength="12" placeholder="123-45-67890"><span class="mk-err">사업자등록번호를 입력해 주세요.</span></div>' +
            '<div class="mk-field"><label for="mkJCeo">대표자명<em>*</em></label><input id="mkJCeo" name="ceo" type="text" maxlength="30" placeholder="대표자 성명"><span class="mk-err">대표자명을 입력해 주세요.</span></div>' +
            '<div class="mk-field"><label for="mkJTel">통신판매업 신고번호<em>*</em></label><input id="mkJTel" name="tel" type="text" maxlength="40" placeholder="제2026-서울중구-0000호"><span class="mk-err">신고번호를 입력해 주세요.</span></div>' +
            '<div class="mk-field"><label for="mkJPhone">연락처<em>*</em></label><input id="mkJPhone" name="phone" type="tel" inputmode="tel" maxlength="20" placeholder="010-0000-0000"><span class="mk-err">연락처를 입력해 주세요.</span></div>' +
            '<div class="mk-field"><label for="mkJShipMode">주력 배송 방식</label><select id="mkJShipMode" name="shipMode"><option value="kuknae">🚚 국내택배</option><option value="sukbak">🏨 숙소 배송</option><option value="gonghang">🛫 공항 수령</option><option value="jikgu">✈️ 해외 직배송</option><option value="mobile">📱 모바일 발송</option></select><span class="mk-err"></span></div>' +
            '<div class="mk-field"><label for="mkJAcct">정산 계좌<em>*</em></label><input id="mkJAcct" name="account" type="text" maxlength="60" placeholder="은행명 · 계좌번호 · 예금주"><span class="mk-err">정산 계좌를 입력해 주세요.</span></div>' +
            '<div class="mk-field full"><label for="mkJItems">주력 품목<em>*</em></label><input id="mkJItems" name="items" type="text" maxlength="120" placeholder="예: 남대문·동대문 K-패션, 국내 특산품, 해외직구 건강기능식품"><span class="mk-err">주력 품목을 입력해 주세요.</span></div>' +
            '<label class="mk-check full"><input type="checkbox" name="agree"><span>입점 조건(수수료 6~8% · 구매확정 후 영업일 +3일 정산 · 환불·반품 규정 · 통신판매중개 고지)을 확인했고, 사업자등록증·통신판매업 신고증을 제출할 수 있습니다.</span></label>' +
            '<div class="mk-submit full"><button type="submit" class="mk-btn primary">📝 엠샵 입점 신청 접수하기</button></div>' +
          '</form>' +
          '<div class="mk-done" data-mk-done="join"><span class="ic">✓</span><div>' +
            '<b>엠샵 입점 신청이 접수되었습니다</b><p>담당자가 사업자등록번호·통신판매업 신고번호 서류를 확인한 뒤 1~2 영업일 안에 연락드립니다. 접수번호를 보관해 주세요.</p>' +
            '<span class="mk-ref" data-mk-join-ref></span></div></div>' +
          '<p class="mk-comm">ⓘ <b>통신판매중개 고지</b> — 엠샵(M-Shop)은 통신판매중개자이며 상품의 판매·배송·환불 책임은 입점 판매자에게 있습니다. 입점사는 사업자등록번호·통신판매업 신고번호 확인 후 게시되며, 등록 상품은 한·영·일·중 4개 국어 상품 페이지로 자동 번역 노출됩니다(오픈 준비 중).</p>' +
        '</div>' +
        '<div class="mk-sec">' +
          '<h3><i>📄</i>가입 조건 · 제출 서류</h3>' +
          '<div class="mk-doc">' +
            '<ul>' +
              '<li><b>정상 사업자등록증</b> — 개인·법인 모두 가능 (업종에 유통·무역·소매 포함)</li>' +
              '<li><b>통신판매업 신고증</b> — 관할 구청 신고 완료분</li>' +
              '<li><b>정산용 대표자/법인 계좌</b> — 사업자 명의 계좌 (타인 명의 불가)</li>' +
              '<li><b>해외직구 셀러</b> — 구매대행·수입통관 요건 준수 확인서 (관세사·통관대행 계약서 사본)</li>' +
              '<li><b>식품·건강기능식품</b> — 품목제조보고서 또는 수입신고필증</li>' +
            '</ul>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</section>';
  }

  function docsPane() {
    return '<section class="mk-pane" data-pane="docs"' + (S.pane === 'docs' ? '' : ' hidden') + ' role="tabpanel" aria-label="엠샵 셀러 매뉴얼·정산·환불규정">' +
      '<div class="mk-wrap">' +
        '<div class="mk-sec mk-doc">' +
          '<h3><i>📖</i>엠샵 셀러 매뉴얼 · 이용조건 · 정산 · 환불규정</h3>' +
          '<p class="mk-sub">엠샵 (M-Shop)에 입점해 상품을 파는 셀러가 알아야 할 조건을 한 장에 정리했습니다. 계약 시 이 내용이 기준이 됩니다.</p>' +

          '<h4><span>1</span>이용료 · 판매 수수료</h4>' +
          '<div class="mk-table-scroll"><table class="mk-table">' +
            '<thead><tr><th>항목</th><th>조건</th><th>비고</th></tr></thead><tbody>' +
            '<tr><td><b>입점비</b></td><td class="free">0원</td><td>가입·심사 비용 없음</td></tr>' +
            '<tr><td><b>월 고정비</b></td><td class="free">0원</td><td>판매가 없어도 청구 없음</td></tr>' +
            '<tr><td><b>판매 수수료</b></td><td><b>6~8%</b></td><td>카드 PG 수수료 포함 · 판매 건에만 부과</td></tr>' +
            '<tr><td><b>상품 노출·기획전</b></td><td class="free">무료</td><td>기본 노출은 추가 비용 없음</td></tr>' +
            '</tbody></table></div>' +
            '<p style="margin-top:10px">수수료는 <b>결제 금액(배송비 제외) 기준</b>으로 계산하며, 정산서에 건별로 표시됩니다.</p>' +
            '<div class="mk-fee">' +
              '<div class="mk-field"><label for="mkFeeIn">판매가로 수수료 계산해 보기 (원)</label>' +
                '<input id="mkFeeIn" type="number" inputmode="numeric" min="0" step="100" value="30000" data-mk-fee></div>' +
              '<div class="mk-fee-out" data-mk-fee-out></div>' +
            '</div>' +

          '<h4><span>2</span>정산 기준</h4>' +
          '<ul>' +
            '<li><b>정산 시점</b> — 구매확정 후 <b>영업일 +3일</b> 지급, 또는 <b>주 1회 일괄 정산</b> 중 선택</li>' +
            '<li><b>세금계산서</b> — 정산 금액 기준으로 발행하며, 발행일 다음 정산 주기에 반영</li>' +
            '<li><b>차감 항목</b> — 판매 수수료(6~8%), 고객 환불·반품 처리 금액, 셀러 부담 배송비</li>' +
            '<li><b>정산 계좌</b> — 사업자(대표자/법인) 명의 계좌로만 지급</li>' +
          '</ul>' +

          '<h4><span>3</span>가입 조건</h4>' +
          '<ul>' +
            '<li><b>정상 사업자등록증</b> + <b>통신판매업 신고증</b> 제출</li>' +
            '<li><b>정산용 대표자/법인 계좌</b> 등록 (타인 명의 불가)</li>' +
            '<li><b>해외직구</b> — 구매대행·수입통관 요건 준수 (개인통관고유부호 안내, 관세·부가세 고지)</li>' +
            '<li><b>식품·건강기능식품·화장품</b> — 관련 법령상 표시·광고 기준 준수</li>' +
          '</ul>' +

          '<h4><span>4</span>상품 등록 · 판매 규정</h4>' +
          '<ul>' +
            '<li>상품명·이미지·원산지·배송기간을 실제와 같게 표시해야 합니다.</li>' +
            '<li>해외직구 상품은 <b>배송 예정일과 국제 반송 조건</b>을 상세페이지에 반드시 표기합니다.</li>' +
            '<li>도매(수출입도매) 상품은 <b>MOQ·공급가·선적 기간</b>을 함께 적습니다.</li>' +
            '<li>재고가 없을 때는 판매 중지로 전환해 주문 취소를 막습니다.</li>' +
          '</ul>' +

          '<h4><span>5</span>환불 · 반품 · 해지 규정</h4>' +
          '<div class="mk-table-scroll"><table class="mk-table">' +
            '<thead><tr><th>구분</th><th>기간·조건</th><th>비용 부담</th></tr></thead><tbody>' +
            '<tr><td><b>단순 변심</b></td><td>수령 후 <b>7일 이내</b> (상품 미개봉·사용 전)</td><td>왕복 배송비 <b>고객 부담</b></td></tr>' +
            '<tr><td><b>해외직구 반품</b></td><td>수령 후 7일 이내 · 국제 반송 필요</td><td>국제 반송비를 주문 전에 <b>고지</b>, 고객 부담</td></tr>' +
            '<tr><td><b>상품 하자 · 오배송</b></td><td>확인 즉시 · <b>수령 후 3개월 이내</b> 또는 사실을 안 날부터 30일 이내 (전자상거래법 제17조)</td><td><b>셀러 100% 부담</b> (반품·재배송비 포함)</td></tr>' +
            '<tr><td><b>입점 해지</b></td><td>해지 신청 후 진행 중 주문·CS 종료 시점</td><td>미정산 대금은 <b>정산 주기에 맞춰 지급 후</b> 종료</td></tr>' +
            '</tbody></table></div>' +
            '<p style="margin-top:10px">환불은 결제 수단으로 원복되며, 카드사·PG 처리 기간에 따라 3~7 영업일이 더 걸릴 수 있습니다.</p>' +

          '<h4><span>6</span>입점 절차</h4>' +
          '<div class="mk-steps">' +
            '<div class="mk-step"><i>1</i><b>신청 접수</b><small>입점 신청서 + 서류 제출</small></div>' +
            '<div class="mk-step"><i>2</i><b>서류 심사</b><small>1~2 영업일 · 사업자·통신판매업 확인</small></div>' +
            '<div class="mk-step"><i>3</i><b>상품 등록</b><small>셀러 상품등록 탭에서 바로 올리기</small></div>' +
            '<div class="mk-step"><i>4</i><b>판매 · 정산</b><small>구매확정 후 영업일 +3일 정산</small></div>' +
          '</div>' +
          '<h4><span>7</span>배송 방식 · 4개 국어 노출</h4>' +
          '<ul>' +
            '<li><b>🚚 국내택배</b> — 전국 택배 · 1~2일</li>' +
            '<li><b>🏨 숙소 배송</b> — 서울·수도권 숙소(호텔 프런트·에어비앤비)로 배송</li>' +
            '<li><b>🛫 공항 수령</b> — 인천공항 수령 데스크에서 출국 전 픽업</li>' +
            '<li><b>✈️ 해외 직배송</b> — 해외 고객에게 항공 직배송(EMS 등) · 개인통관고유부호 필요</li>' +
            '<li><b>📱 모바일 발송</b> — eSIM·체험권·교통권은 QR·바우처 코드로 발송</li>' +
            '<li><b>4개 국어</b> — 상품 페이지가 한국어·영어·일본어·중국어로 자동 번역 노출됩니다(오픈 준비 중).</li>' +
          '</ul>' +

          '<h4><span>8</span>통신판매중개 고지 · 판매자 책임</h4>' +
          '<ul>' +
            '<li><b>엠샵 (M-Shop)</b>은 입점 판매자와 구매자를 연결하는 <b>통신판매중개자</b>입니다.</li>' +
            '<li><b>상품의 판매·배송·환불·교환</b>에 대한 책임은 입점 판매자에게 있습니다.</li>' +
            '<li>입점사는 <b>사업자등록번호·통신판매업 신고번호</b>를 제출하고 심사·확인 후 게시됩니다.</li>' +
            '<li><b>결제(PG)</b>는 오픈 준비 중이며, 현재는 주문·상담 접수 후 담당자가 안내드립니다.</li>' +
            '<li>기존 여행업 약관과 별도로 엠샵 전용 <b>교환·환불 약관</b>이 적용됩니다.</li>' +
          '</ul>' +

          '<hr class="mk-hr">' +
          '<p style="font-size:11.5px;color:#7B96A1;font-weight:700">※ 위 조건은 2026-12-30 기준 데모 화면이며, 실제 입점 계약서의 조항이 우선합니다. 문의: memberstour@kakao.com · 070-7547-5947</p>' +
        '</div>' +
      '</div>' +
    '</section>';
  }

  function shell() {
    var isMem = (SITE === 'members');
    return '<div class="mk-hero"><div class="mk-wrap"><div class="mk-hero-in"><div class="mk-hero-main">' +
        '<span class="mk-kicker"><i>🛍️</i>' + (isMem ? '엠샵 파트너 센터 · M-Shop Partner' : '엠샵 (M-Shop) · 멤버스샵') + '</span>' +
        '<div class="mk-brand"><h1>엠샵 (M-Shop)</h1><span>' + (isMem ? '파트너 셀러 상품 등록 · 입점' : '여행 기어 · K-뷰티·특산물 · 남대문·동대문 · 전통시장 · 바우처 · B2E') + '</span></div>' +
        '<p class="mk-lead">' + (isMem
          ? '파트너·판매사가 엠샵 상품을 등록하고 입점·정산을 관리하는 파트너 센터입니다. 등록한 상품은 맨투맨(mantomankorea.com) 엠샵 쇼핑관과 한·영·일·중 4개 국어 상품 페이지에 노출됩니다.'
          : '여행 기어부터 K-뷰티·특산물, 남대문·동대문 특화관, 전통시장·도매시장, 모바일 바우처·체험권, 회원·기업(B2E) 특가까지 — 한눈에 보고 사이트 안에서 주문·상담까지 끝납니다.') + '</p>' +
        '<div class="mk-stats">' +
          '<div class="mk-stat"><b>' + allProducts().length + '종</b><small>진열 상품</small></div>' +
          '<div class="mk-stat"><b>0원</b><small>입점비·월 고정비</small></div>' +
          '<div class="mk-stat"><b>6~8%</b><small>판매 수수료</small></div>' +
          '<div class="mk-stat"><b>+3일</b><small>구매확정 후 정산</small></div>' +
        '</div>' +
      '</div></div></div></div>' +
      '<div class="mk-bar"><div class="mk-wrap"><div class="mk-bar-in">' +
        '<div class="mk-tabs" role="tablist" aria-label="엠샵 메뉴">' +
          tabBtn('shop', '🛍️', '상품 쇼핑', '상품') + tabBtn('kfood', '🍜', kT('tab'), 'K-FOOD') +
          tabBtn('seller', '📦', '엠샵 상품 등록 · 입점', '상품등록') +
          tabBtn('join', '📝', '입점 신청', '입점') + tabBtn('docs', '📖', '셀러 매뉴얼·정산·환불규정', '매뉴얼') +
        '</div>' +
        '<button type="button" class="mk-cartbtn" data-mk="cart-open" aria-label="장바구니">🛒 <span class="mk-cart-lbl">장바구니</span> <b data-mk-cart-n>' + cartCount() + '</b></button>' +
      '</div></div></div>' +
      shopPane() + kfPane() + sellerPane() + joinPane() + docsPane() +
      '<div data-mk-sheets></div>' +
      '<div class="mk-toast" data-mk-toast role="status" aria-live="polite"></div>';
  }
  function tabBtn(id, ico, label, short) {
    return '<button type="button" class="mk-tab' + (S.pane === id ? ' on' : '') + '" role="tab" aria-selected="' + (S.pane === id ? 'true' : 'false') +
      '" data-mk="tab" data-pane="' + id + '" aria-label="' + label + '"><i>' + ico + '</i>' +
      '<span class="mk-t-full">' + label + '</span><span class="mk-t-short">' + short + '</span></button>';
  }

  /* --------------------------------------------------------------- sheets */
  function detailSheet(id) {
    var p = findProduct(id);
    if (!p) return '';
    var o = off(p);
    return '<div class="mk-sheet on" data-mk-sheet="detail" role="dialog" aria-modal="true" aria-label="' + esc(p.name) + ' 상세">' +
      '<div class="mk-dim" data-mk="sheet-close"></div>' +
      '<div class="mk-sc">' +
        '<div class="mk-sc-h"><b>상품 상세</b><button type="button" class="mk-sc-x" data-mk="sheet-close" aria-label="닫기">✕</button></div>' +
        '<div class="mk-sc-b">' +
          '<div class="mk-det-img">' + imgHTML(p) + '</div>' +
          '<div class="mk-det">' +
            '<span class="mk-seller">' + esc(p.seller || '엠샵') + ' · ' + esc(CAT_LABEL[p.cat] || '기타') + '</span>' +
            '<h3>' + esc(p.name) + '</h3>' +
            '<span class="mk-price"><b>' + won(p.price) + '</b>' + (p.list > p.price ? '<s>' + won(p.list) + '</s><em>' + o + '% 할인</em>' : '') + '</span>' +
            '<dl>' +
              '<dt>유통구분</dt><dd>' + esc(p.ship) + (p.moq > 1 ? ' · MOQ ' + p.moq + '개' : '') + '</dd>' +
              '<dt>배송 방식</dt><dd>' + esc(shipModeLabel(p)) + '</dd>' +
              '<dt>원산지</dt><dd>' + esc(p.origin || '대한민국') + '</dd>' +
              '<dt>배송</dt><dd>' + esc(p.delivery || '국내 택배 · 1~2일') + '</dd>' +
              '<dt>판매자</dt><dd>' + esc(p.seller || '엠샵') + '</dd>' +
            '</dl>' +
            '<p class="mk-desc">' + esc(p.desc || '상품 설명이 준비 중입니다.') + '</p>' +
            '<p class="mk-demo-line">※ 데모 상품가입니다. 실제 결제(PG)는 오픈 준비 중이며, 장바구니·주문 문의 접수 후 담당자가 견적·배송 일정을 안내드립니다.</p>' +
          '</div>' +
        '</div>' +
        '<div class="mk-sc-f">' +
          '<button type="button" class="mk-btn" data-mk="add-close" data-id="' + esc(p.id) + '">🛒 장바구니 담기</button>' +
          '<button type="button" class="mk-btn primary" data-mk="order-one" data-id="' + esc(p.id) + '">주문 문의</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function cartSheet() {
    var rows = S.cart.map(function (it) {
      var p = findProduct(it.id);
      if (!p) return '';
      return '<div class="mk-cart-row" data-pid="' + esc(p.id) + '">' +
        (p.img ? '<img src="' + esc(p.img) + '" alt="">' : '<span class="mk-noimg" style="width:56px;height:56px;border-radius:10px;display:grid;place-items:center;background:#EAF5F3;font-size:22px">🛍️</span>') +
        '<span class="tx"><b>' + esc(p.name) + '</b><small>' + esc(p.ship) + ' · ' + won(p.price) + '</small></span>' +
        '<span class="mk-qty"><button type="button" data-mk="qty" data-id="' + esc(p.id) + '" data-d="-1" aria-label="수량 줄이기">−</button>' +
          '<span>' + it.qty + '</span>' +
          '<button type="button" data-mk="qty" data-id="' + esc(p.id) + '" data-d="1" aria-label="수량 늘리기">+</button></span>' +
      '</div>';
    }).join('');
    var empty = !S.cart.length;
    return '<div class="mk-sheet on" data-mk-sheet="cart" role="dialog" aria-modal="true" aria-label="장바구니">' +
      '<div class="mk-dim" data-mk="sheet-close"></div>' +
      '<div class="mk-sc">' +
        '<div class="mk-sc-h"><b>장바구니' + (empty ? '' : ' · ' + cartCount() + '개') + '</b><button type="button" class="mk-sc-x" data-mk="sheet-close" aria-label="닫기">✕</button></div>' +
        '<div class="mk-sc-b">' +
          (empty ? '<div class="mk-cart-empty">장바구니가 비어 있습니다.<br>상품 쇼핑에서 마음에 드는 상품을 담아 보세요.</div>'
                 : rows +
                   '<div class="mk-cart-total"><span>상품 합계</span><b>' + won(cartTotal()) + '</b></div>' +
                   '<form class="mk-form" data-mk-form="order" style="padding:14px" novalidate>' +
                     '<div class="mk-field"><label for="mkOName">이름<em>*</em></label><input id="mkOName" name="name" type="text" maxlength="30" placeholder="홍길동"><span class="mk-err">이름을 입력해 주세요.</span></div>' +
                     '<div class="mk-field"><label for="mkOPhone">연락처<em>*</em></label><input id="mkOPhone" name="phone" type="tel" inputmode="tel" maxlength="20" placeholder="010-0000-0000"><span class="mk-err">연락처를 입력해 주세요.</span></div>' +
                     '<div class="mk-field full"><label for="mkONote">요청사항</label><textarea id="mkONote" name="note" maxlength="200" placeholder="배송지·수량·납기 등" style="min-height:70px"></textarea><span class="mk-err"></span></div>' +
                   '</form>') +
        '</div>' +
        '<div class="mk-sc-f">' +
          (empty
            ? '<button type="button" class="mk-btn primary" data-mk="goto-shop">상품 보러 가기</button>'
            : '<button type="button" class="mk-btn" data-mk="sheet-close">계속 쇼핑</button>' +
              (SITE === 'members' ? '' : '<button type="button" class="mk-btn" data-mk="to-mybook">🧺 내 예약에 담기</button>') +
              '<button type="button" class="mk-btn primary" data-mk="order-submit">주문 문의 보내기</button>') +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function doneSheet(order) {
    return '<div class="mk-sheet on" data-mk-sheet="done" role="dialog" aria-modal="true" aria-label="주문 문의 접수">' +
      '<div class="mk-dim" data-mk="sheet-close"></div>' +
      '<div class="mk-sc">' +
        '<div class="mk-sc-h"><b>주문 문의 접수</b><button type="button" class="mk-sc-x" data-mk="sheet-close" aria-label="닫기">✕</button></div>' +
        '<div class="mk-sc-b"><div class="mk-det" style="text-align:center;padding:26px 18px">' +
          '<div style="width:56px;height:56px;border-radius:50%;background:#0FA36B;color:#fff;display:grid;place-items:center;font-size:26px;margin:0 auto 12px">✓</div>' +
          '<h3 style="text-align:center">문의가 접수되었습니다</h3>' +
          '<p class="mk-desc" style="text-align:center">장바구니에 담긴 ' + order.qty + '개 상품(' + won(order.total) + ')으로 주문 문의를 남겼습니다.<br>실제 결제는 오픈 준비 중이며, 담당자가 연락처로 견적·배송 일정을 안내드립니다. (접수 후 안내)</p>' +
          '<span class="mk-ref">접수번호 ' + esc(order.ref) + '</span>' +
        '</div></div>' +
        '<div class="mk-sc-f"><button type="button" class="mk-btn primary" data-mk="sheet-close">확인</button></div>' +
      '</div>' +
    '</div>';
  }

  /* ------------------------------------------------------------- rendering */
  function renderSheets(el) {
    var host = el.querySelector('[data-mk-sheets]');
    if (!host) return;
    if (!S.sheet) { host.innerHTML = ''; return; }
    if (S.sheet.kind === 'detail') host.innerHTML = detailSheet(S.sheet.id);
    else if (S.sheet.kind === 'cart') host.innerHTML = cartSheet();
    else if (S.sheet.kind === 'done') host.innerHTML = doneSheet(S.sheet.order);
  }

  function syncBadge(el) {
    var n = cartCount();
    Array.prototype.forEach.call(el.querySelectorAll('[data-mk-cart-n]'), function (b) { b.textContent = n; });
  }

  function renderGrid(el) {
    var g = el.querySelector('[data-mk-grid]');
    if (g) g.innerHTML = gridHTML();
    var hs = el.querySelector('[data-mk-halls]');
    if (hs) hs.innerHTML = hallsInner();
    var n = allProducts().length;
    var st = el.querySelectorAll('.mk-stat b');
    if (st && st[0]) st[0].textContent = n + '종';
    var head = el.querySelector('[data-mk-shop-count]');
    if (head) head.textContent = n + '개 상품 · 실시간 갱신';
  }

  function renderChip(el) {
    var c = el.querySelector('.mk-chips');
    if (c) c.innerHTML = chipsHTML();
    Array.prototype.forEach.call(el.querySelectorAll('.mk-hall'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-chip') === S.chip);
    });
  }

  function mount(el) {
    if (!el) return;
    el.classList.add('mk');
    el.innerHTML = shell();
    if (S.roots.indexOf(el) < 0) S.roots.push(el);
    renderSheets(el);
    syncBadge(el);
    var fee = el.querySelector('[data-mk-fee]');
    if (fee) feeCalc(el);
  }

  function setPane(el, pane) {
    S.pane = pane;
    Array.prototype.forEach.call(el.querySelectorAll('.mk-tab'), function (b) {
      var on = b.getAttribute('data-pane') === pane;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    Array.prototype.forEach.call(el.querySelectorAll('.mk-pane'), function (p) {
      p.hidden = p.getAttribute('data-pane') !== pane;
    });
    if (pane === 'seller') {
      var mine = el.querySelector('[data-mk-mine]');
      if (mine) mine.innerHTML = mineHTML();
      var cnt = el.querySelector('[data-mk-mine-count]');
      if (cnt) cnt.textContent = '(' + lsGet(K.mine, []).length + ')';
      var fee2 = el.querySelector('[data-mk-fee]');
      if (fee2) feeCalc(el);
    }
    var top = el.getBoundingClientRect().top + window.pageYOffset - 8;
    if (window.pageYOffset > top) window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  }

  function toast(el, msg) {
    var t = el.querySelector('[data-mk-toast]');
    if (!t) { t = document.querySelector('[data-mk-toast]'); }
    if (!t) return;
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(S.toastT);
    S.toastT = setTimeout(function () { t.classList.remove('on'); }, 2200);
  }

  /* ------------------------------------------------------------------ cart */
  function saveCart() { lsSet(K.cart, S.cart); }
  function addToCart(id, qty) {
    var i;
    for (i = 0; i < S.cart.length; i++) if (S.cart[i].id === id) { S.cart[i].qty += (qty || 1); saveCart(); return; }
    S.cart.push({ id: id, qty: qty || 1 });
    saveCart();
  }

  /* ------------------------------------------------------------------ fee */
  function feeCalc(el) {
    var inp = el.querySelector('[data-mk-fee]');
    var out = el.querySelector('[data-mk-fee-out]');
    if (!inp || !out) return;
    var v = Math.max(0, Math.round(Number(inp.value) || 0));
    function line(rate) {
      var fee = Math.round(v * rate / 100);
      return '<span>수수료 ' + rate + '%: <b>' + won(fee) + '</b> → 정산 <b>' + won(v - fee) + '</b></span>';
    }
    out.innerHTML = line(6) + line(7) + line(8);
  }

  /* -------------------------------------------------------------- handlers */
  function formValue(form, name) {
    var el = form.elements[name];
    return el ? String(el.value || '').trim() : '';
  }
  function setBad(field, bad, msg) {
    if (!field) return;
    field.classList.toggle('bad', !!bad);
    if (msg) {
      var e = field.querySelector('.mk-err');
      if (e) e.textContent = msg;
    }
  }
  function fieldOf(input) { return input.closest ? input.closest('.mk-field') : null; }

  function submitSeller(el, form) {
    var nameF = form.elements.name, priceF = form.elements.price, moqF = form.elements.moq;
    var ok = true, firstBad = null;
    function check(input, bad, msg) {
      var f = fieldOf(input);
      setBad(f, bad, msg);
      if (bad) { ok = false; if (!firstBad) firstBad = input; }
    }
    check(nameF, !formValue(form, 'name'), '상품명을 입력해 주세요.');
    check(priceF, !(Number(formValue(form, 'price')) >= 100), '판매가를 100원 이상 입력해 주세요.');
    check(moqF, !(Number(formValue(form, 'moq')) >= 1), '1 이상의 숫자를 입력해 주세요.');
    var bizV = formValue(form, 'biz').replace(/[^0-9]/g, '');
    check(form.elements.biz, !!(bizV && bizV.length !== 10), '사업자등록번호 10자리를 확인해 주세요.');
    var listV = Math.max(0, Number(formValue(form, 'list')) || 0);
    check(form.elements.list, !!(listV && listV < Number(formValue(form, 'price'))), '정가는 판매가보다 크거나 같게 입력해 주세요.');
    if (!ok) { if (firstBad) firstBad.focus(); return; }

    var shipMode = formValue(form, 'shipMode') || 'kuknae';
    var catV = formValue(form, 'cat') || 'etc';
    var track = (catV === 'gear' || catV === 'kbeauty' || catV === 'namdaemun' || catV === 'market' || catV === 'voucher' || catV === 'b2e') ? [catV] : null;
    var p = {
      id: 'S' + Date.now(),
      name: formValue(form, 'name'),
      seller: '내 스토어 (셀러 등록)',
      cat: catV,
      tracks: track,
      ship: formValue(form, 'ship') || '국내배송',
      shipMode: shipMode,
      origin: formValue(form, 'origin') || '대한민국',
      price: Number(formValue(form, 'price')),
      whole: Number(formValue(form, 'whole')) || 0,
      list: listV,
      moq: Number(formValue(form, 'moq')) || 1,
      delivery: SHIP_DELIVERY[shipMode] || '국내 택배 · 1~2일',
      bizNo: formValue(form, 'biz'),
      mailOrderNo: formValue(form, 'mailorder'),
      desc: formValue(form, 'desc'),
      img: '', mine: true, fresh: true
    };
    var mine = lsGet(K.mine, []);
    mine.unshift(p);
    lsSet(K.mine, mine);
    sbReq(DB.tables.products, 'POST', '?on_conflict=id', productToRow(p), 'resolution=merge-duplicates,return=minimal')
      .catch(function () { /* mart_products not created yet — the local copy stands */ });
    form.reset();
    var done = el.querySelector('[data-mk-done="seller"]');
    if (done) done.classList.add('on');
    var cnt = el.querySelector('[data-mk-mine-count]');
    if (cnt) cnt.textContent = '(' + mine.length + ')';
    var list = el.querySelector('[data-mk-mine]');
    if (list) list.innerHTML = mineHTML();
    /* hero stat + shop grid follow immediately */
    var stats = el.querySelectorAll('.mk-stat b');
    if (stats && stats[0]) stats[0].textContent = allProducts().length + '종';
    S.chip = 'all';
    renderChip(el);
    renderGrid(el);
    toast(el, '📦 상품이 쇼핑 목록에 바로 등록되었습니다');
  }

  function submitJoin(el, form) {
    var required = [['company', '상호를 입력해 주세요.'], ['biz', '사업자등록번호를 입력해 주세요.'],
      ['ceo', '대표자명을 입력해 주세요.'], ['tel', '통신판매업 신고번호를 입력해 주세요.'],
      ['phone', '연락처를 입력해 주세요.'], ['account', '정산 계좌를 입력해 주세요.'],
      ['items', '주력 품목을 입력해 주세요.']];
    var ok = true, firstBad = null;
    required.forEach(function (r) {
      var input = form.elements[r[0]];
      var f = fieldOf(input);
      var bad = !formValue(form, r[0]);
      setBad(f, bad, r[1]);
      if (bad) { ok = false; if (!firstBad) firstBad = input; }
    });
    if (!ok) { if (firstBad) firstBad.focus(); return; }

    var app = { ref: ref('MSJ'), at: new Date().toISOString(), shipMode: formValue(form, 'shipMode') || 'kuknae' };
    required.forEach(function (r) { app[r[0]] = formValue(form, r[0]); });
    var list = lsGet(K.join, []);
    list.unshift(app);
    lsSet(K.join, list);
    sbReq(DB.tables.sellers, 'POST', '?on_conflict=ref', {
      ref: app.ref, company: app.company, biz_no: app.biz, ceo: app.ceo,
      mail_order_no: app.tel, phone: app.phone, account: app.account, items: app.items,
      agree: true, status: 'pending', site: SITE
    }, 'resolution=merge-duplicates,return=minimal')
      .catch(function () { /* mart_sellers not created yet — the local copy stands */ });
    form.reset();
    var done = el.querySelector('[data-mk-done="join"]');
    if (done) {
      done.classList.add('on');
      var rf = done.querySelector('[data-mk-join-ref]');
      if (rf) rf.textContent = '접수번호 ' + app.ref;
    }
    toast(el, '📝 입점 신청이 접수되었습니다');
  }

  function submitOrder(el) {
    var form = el.querySelector('[data-mk-form="order"]');
    if (!form) return;
    var ok = true, firstBad = null;
    [['name', '이름을 입력해 주세요.'], ['phone', '연락처를 입력해 주세요.']].forEach(function (r) {
      var input = form.elements[r[0]];
      var bad = !formValue(form, r[0]);
      setBad(fieldOf(input), bad, r[1]);
      if (bad) { ok = false; if (!firstBad) firstBad = input; }
    });
    if (!ok) { if (firstBad) firstBad.focus(); return; }
    var order = {
      ref: ref('MSO'), at: new Date().toISOString(),
      name: formValue(form, 'name'), phone: formValue(form, 'phone'), note: formValue(form, 'note'),
      items: S.cart.slice(), total: cartTotal(), qty: cartCount()
    };
    var list = lsGet(K.order, []);
    list.unshift(order);
    lsSet(K.order, list);
    sbReq(DB.tables.orders, 'POST', '?on_conflict=ref', {
      ref: order.ref, name: order.name, phone: order.phone, note: order.note,
      items: order.items, qty: order.qty, total: order.total, status: 'new', site: SITE
    }, 'resolution=merge-duplicates,return=minimal')
      .catch(function () {
        /* mart_orders not created yet — 주문이 사라지지 않도록 공통 접수함에도 남긴다 */
        kfPostInquiry('mart_order', { name: order.name, contact: order.phone, lang: kfLang(), at: order.at },
          '[엠샵 ' + order.ref + '] ' + order.qty + '개 · ' + won(order.total) +
          ' · ' + (order.note || '') + ' · ' + order.items.map(function (i) { return i.id + ' x' + i.qty; }).join(', '))
          .catch(function () { });
      });
    S.cart = []; saveCart(); syncBadge(el);
    S.sheet = { kind: 'done', order: order };
    renderSheets(el);
  }

  function onClick(e, el) {
    var t = e.target.closest ? e.target.closest('[data-mk]') : null;
    if (!t || !el.contains(t)) return;
    var act = t.getAttribute('data-mk');
    var id = t.getAttribute('data-id');

    if (act === 'tab') { e.preventDefault(); setPane(el, t.getAttribute('data-pane')); return; }
    if (act === 'assist') { e.preventDefault(); assistRequest(); return; }
    if (act === 'chip') { e.preventDefault(); S.chip = t.getAttribute('data-chip'); renderChip(el); renderGrid(el); return; }
    if (act === 'detail') { e.preventDefault(); S.sheet = { kind: 'detail', id: id }; renderSheets(el); return; }
    if (act === 'sheet-close') { e.preventDefault(); S.sheet = null; renderSheets(el); return; }
    if (act === 'cart-open') { e.preventDefault(); S.sheet = { kind: 'cart' }; renderSheets(el); return; }
    if (act === 'to-mybook') {
      e.preventDefault();
      if (!window.MTA_BOOK) { toast(el, '잠시 후 다시 시도해 주세요'); return; }
      var n = 0;
      S.cart.forEach(function (it) {
        var p = findProduct(it.id);
        if (!p) return;
        window.MTA_BOOK.add({
          cat: 'food', code: p.id, title: p.name, sub: p.ship || '',
          price: Number(p.price) > 0 ? Number(p.price) : null, pax: 1, qty: it.qty || 1
        }, true);
        n++;
      });
      S.sheet = null; renderSheets(el);
      if (n) { window.MTA_BOOK.open(); }
      else toast(el, '담을 상품이 없습니다');
      return;
    }
    if (act === 'add' || act === 'add-close') {
      e.preventDefault(); addToCart(id, 1); syncBadge(el);
      toast(el, '🛒 장바구니에 담았습니다');
      if (act === 'add-close') { S.sheet = null; renderSheets(el); }
      return;
    }
    if (act === 'order-one') {
      e.preventDefault(); addToCart(id, 1); syncBadge(el);
      S.sheet = { kind: 'cart' }; renderSheets(el);
      return;
    }
    if (act === 'qty') {
      e.preventDefault();
      var d = Number(t.getAttribute('data-d')) || 0;
      for (var i = 0; i < S.cart.length; i++) {
        if (S.cart[i].id === id) {
          S.cart[i].qty += d;
          if (S.cart[i].qty <= 0) S.cart.splice(i, 1);
          break;
        }
      }
      saveCart(); syncBadge(el); renderSheets(el);
      return;
    }
    if (act === 'order-submit') { e.preventDefault(); submitOrder(el); return; }
    if (act === 'goto-shop') {
      e.preventDefault(); S.sheet = null; renderSheets(el); setPane(el, 'shop');
      var g = el.querySelector('[data-mk-grid]');
      if (g) { g.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      return;
    }
    if (act === 'kf-open') {
      e.preventDefault(); setPane(el, 'kfood');
      var top = el.getBoundingClientRect().top + window.pageYOffset - 8;
      if (window.pageYOffset > top) window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      return;
    }
    if (act === 'kf-track') {
      e.preventDefault();
      S.kf.ship = t.getAttribute('data-ship') === 'ems' ? 'ems' : 'kuknae';
      kfSync(el);
      var fo = el.querySelector('#kfOrder');
      if (fo) fo.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (act === 'kf-ship') { e.preventDefault(); S.kf.ship = t.getAttribute('data-ship') === 'ems' ? 'ems' : 'kuknae'; kfSync(el); return; }
    if (act === 'kf-add') {
      e.preventDefault(); kfAddToBag(id, 1); kfSync(el); toast(el, '🍜 ' + kT('added'));
      return;
    }
    if (act === 'kf-qty') {
      e.preventDefault();
      var kd = Number(t.getAttribute('data-d')) || 0;
      for (var ki = 0; ki < S.kf.bag.length; ki++) {
        if (S.kf.bag[ki].id === id) {
          S.kf.bag[ki].qty += kd;
          if (S.kf.bag[ki].qty <= 0) S.kf.bag.splice(ki, 1);
          break;
        }
      }
      kfSaveBag(); kfSync(el);
      return;
    }
    if (act === 'kf-del') {
      e.preventDefault();
      S.kf.bag = S.kf.bag.filter(function (b) { return b.id !== id; });
      kfSaveBag(); kfSync(el);
      return;
    }
    if (act === 'kf-again') {
      e.preventDefault();
      var dn = el.querySelector('[data-mk-done="kfood"]');
      if (dn) dn.classList.remove('on');
      var fm = el.querySelector('[data-mk-form="kfood"]');
      if (fm) fm.removeAttribute('hidden');
      var nm = el.querySelector('#kfName');
      if (nm) nm.focus();
      return;
    }
    if (act === 'del-mine') {
      e.preventDefault();
      var mine = lsGet(K.mine, []).filter(function (p) { return p.id !== id; });
      lsSet(K.mine, mine);
      var list = el.querySelector('[data-mk-mine]');
      if (list) list.innerHTML = mineHTML();
      var cnt = el.querySelector('[data-mk-mine-count]');
      if (cnt) cnt.textContent = '(' + mine.length + ')';
      var stats = el.querySelectorAll('.mk-stat b');
      if (stats && stats[0]) stats[0].textContent = allProducts().length + '종';
      renderGrid(el);
      toast(el, '상품을 삭제했습니다');
      return;
    }
  }

  document.addEventListener('click', function (e) {
    var root = e.target.closest ? e.target.closest('.mk') : null;
    if (root) onClick(e, root);
  }, false);

  document.addEventListener('submit', function (e) {
    var form = e.target.closest ? e.target.closest('[data-mk-form]') : null;
    if (!form) return;
    var root = form.closest('.mk');
    if (!root) return;
    e.preventDefault();
    var kind = form.getAttribute('data-mk-form');
    if (kind === 'seller') submitSeller(root, form);
    else if (kind === 'join') submitJoin(root, form);
    else if (kind === 'kfood') submitKfood(root);
  }, false);

  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t && t.hasAttribute && t.hasAttribute('data-mk-fee')) {
      var root = t.closest('.mk');
      if (root) feeCalc(root);
    }
  }, false);

  document.addEventListener('change', function (e) {
    var t = e.target;
    if (!t || !t.hasAttribute || !t.closest) return;
    var root = t.closest('.mk');
    if (!root) return;
    if (t.hasAttribute('data-kf-country')) { S.kf.country = t.value; kfSync(root); return; }
    if (t.hasAttribute('data-kf-weight')) { kfCalcOut(root); return; }
  }, false);

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var open = document.querySelector('.mk-sheet.on');
    if (open) {
      var root = open.closest('.mk');
      S.sheet = null;
      if (root) renderSheets(root);
    }
  }, false);

  /* --------------------------------------------- 대행 세팅 요청 (지니 AI/본사) */
  var ASSIST_MSG = '대행 상품 세팅 요청합니다. 일정표 파일(엑셀·PDF·워드)과 상품 사진을 보내드리겠습니다.';
  function assistRequest() {
    var opened = false;
    var panel = document.getElementById('geniePanel');
    if (panel) panel.style.zIndex = '1200';   /* 화면 위로 — 엠샵 오버레이(z-index 1100)보다 위 */
    try {
      if (window.MTA_GENIE && typeof window.MTA_GENIE.open === 'function') { window.MTA_GENIE.open(); opened = true; }
      else if (typeof window.genieOpen === 'function') { window.genieOpen(true); opened = true; }
    } catch (e) { opened = false; }
    if (opened) {
      setTimeout(function () {
        var input = document.getElementById('genieInput');
        if (!input) return;
        try {
          input.value = ASSIST_MSG;
          input.dispatchEvent(new Event('input', { bubbles: true }));
          if (window.innerWidth > 760) input.focus();
        } catch (e) { input.value = ASSIST_MSG; }
      }, 80);
      return;
    }
    try {
      window.location.href = 'mailto:memberstour@kakao.com?subject=' + encodeURIComponent('[파트너 대행 세팅 요청]') +
        '&body=' + encodeURIComponent(ASSIST_MSG);
    } catch (e) { /* no mail app */ }
  }

  /* pull the shared catalogue (silently keeps the local list if the table is absent) */
  function sbPull() {
    if (!window.fetch) return Promise.resolve(false);
    return sbReq(DB.tables.products, 'GET', '?select=*&order=created_at.desc&limit=200')
      .then(function (rows) {
        if (!Array.isArray(rows)) return false;
        S.remote = rows.filter(function (r) {
          if (!r || r.status === 'hidden') return false;
          var st = String(r.site || 'both').toLowerCase();
          if (!st || st === 'both') return true;
          if (st === 'none') return false;
          /* 맨투맨(B2C)은 파트너 센터(members)에서 등록한 상품도 그대로 노출 (site !== 'none' 허용) */
          if (SITE === 'members') return st === 'members';
          return st === 'mantoman' || st === 'members';
        }).map(rowToProduct).filter(Boolean);
        S.roots.forEach(function (el) { renderGrid(el); });
        return true;
      }).catch(function () { return false; });
  }

  /* ------------------------------------------------------- overlay (manto · members) */
  function overlay() {
    var ov = document.getElementById('mkOverlay');
    if (ov) return ov;
    var isMem = (SITE === 'members');
    ov = document.createElement('div');
    ov.id = 'mkOverlay';
    ov.className = 'mk-overlay';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', '엠샵 (M-Shop)');
    ov.innerHTML = '<div class="mk-obar"><span class="ic">🛍️</span><span class="tx"><b>' + (isMem ? '엠샵 (M-Shop) 파트너 센터' : '엠샵 (M-Shop)') + '</b><small>' + (isMem ? '파트너 셀러 상품 등록 · 입점' : '멤버스샵 · 여행 기어 · K-뷰티·특산물 · 바우처') + '</small></span>' +
      '<button type="button" data-mk-close>닫기</button></div><div class="mk-obody"></div>';
    document.body.appendChild(ov);
    ov.addEventListener('click', function (e) {
      if (e.target.closest('[data-mk-close]')) close();
    });
    return ov;
  }
  function shopHashOf() {
    var h = String(location.hash || '').toLowerCase();
    if (h === '#mshop' || h === '#mkmart' || h === '#mkkfood') return h;
    return '';
  }
  function open(pane) {
    var ov = overlay();
    ov.classList.add('on');
    /* 멤버스투어 입장 게이트(inert) 안에 있던 경우에도 엠샵 오버레이는 항상 열려야 한다 */
    try { ov.removeAttribute('inert'); ov.removeAttribute('aria-hidden'); } catch (e) {}
    if (SITE === 'members') { try { if (window.MTA_ENTRY && window.MTA_ENTRY.close) window.MTA_ENTRY.close(); } catch (e2) {} }
    document.documentElement.classList.add('mk-lock');
    var def = (SITE === 'members') ? 'seller' : 'shop';
    S.pane = (pane === 'kfood') ? 'kfood' : (pane || def);
    mount(ov.querySelector('.mk-obody'));
    var hash = (S.pane === 'kfood') ? '#mkkfood' : '#mshop';
    var cur = String(location.hash || '').toLowerCase();
    try {
      if (cur !== hash) {
        if (cur === '#mkmart') history.replaceState({ mk: 1 }, '', hash);   /* 옛 북마크 주소는 #mshop 으로 정규화 */
        else history.pushState({ mk: 1 }, '', hash);
      }
    } catch (err) { location.hash = hash.slice(1); }
    if (S.pane === 'kfood') {
      setTimeout(function () {
        var h = document.querySelector('#mkOverlay .kf-hero');
        if (h) h.scrollIntoView({ behavior: 'auto', block: 'start' });
      }, 40);
    }
  }
  function close() {
    var ov = document.getElementById('mkOverlay');
    if (ov) ov.classList.remove('on');
    document.documentElement.classList.remove('mk-lock');
    S.sheet = null;
    if (shopHashOf()) {
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { location.hash = ''; }
    }
    /* 멤버스투어(엠샵 파트너 센터) — 입장 선택 전이면 닫을 때 입장 화면을 띄운다 */
    if (SITE === 'members') {
      try {
        if (!sessionStorage.getItem('mta_entry_v1') && window.MTA_ENTRY && window.MTA_ENTRY.open) window.MTA_ENTRY.open();
      } catch (e) {}
    }
  }
  window.addEventListener('popstate', function () {
    if (!shopHashOf()) {
      var ov = document.getElementById('mkOverlay');
      if (ov && ov.classList.contains('on')) {
        ov.classList.remove('on');
        document.documentElement.classList.remove('mk-lock');
        S.sheet = null;
      }
    }
  });
  /* the ☰ menu links to #mshop / #mkmart / #mkkfood on hosts that use the overlay */
  window.addEventListener('hashchange', function () {
    var h = shopHashOf();
    if (!h) return;
    if (document.getElementById('view-mkmart')) return;
    var ov = document.getElementById('mkOverlay');
    if (!ov || !ov.classList.contains('on')) open(h === '#mkkfood' ? 'kfood' : undefined);
    else if (h === '#mkkfood' && S.pane !== 'kfood') { S.pane = 'kfood'; mount(ov.querySelector('.mk-obody')); }
  });
  document.addEventListener('click', function (e) {
    var op = e.target.closest ? e.target.closest('[data-mk-open]') : null;
    if (op) { e.preventDefault(); open(); }
  }, false);

  /* ------------------------------------------------------------------ api */
  window.MKMART = {
    v: '20261230mshop2',
    mount: mount,
    pull: sbPull,
    open: open,
    close: close,
    renderGrid: renderGrid,
    kfood: function () { open('kfood'); },
    seller: function () { open('seller'); },
    state: S
  };
  window.MSHOP = window.MKMART;   /* 엠샵 별칭 — window.MKMART 호환 유지 */

  /* 언어를 바꾸면 K-FOOD 전용관 라벨도 함께 바뀝니다 */
  document.addEventListener('click', function (e) {
    var el2 = e.target && e.target.closest ? e.target.closest('[data-lang]') : null;
    if (!el2) return;
    setTimeout(function () {
      S.roots.forEach(function (r) {
        if (!r.querySelector('.mk-kf')) return;
        var pane = S.pane;
        mount(r);
        setPane(r, pane === 'kfood' ? 'kfood' : pane);
      });
    }, 320);
  }, true);

  /* a host page that is opened with #mshop / #mkmart / #mkkfood opens the overlay by itself */
  function boot() {
    sbPull();
    var view = document.getElementById('view-mkmart');
    if (view) {
      /* legacy host view (not used by the current portal) — paint inside the view section */
      if (location.hash.indexOf('#mkkfood') === 0) { S.pane = 'kfood'; mount(view); return; }
      if (location.hash.indexOf('#mshop') === 0 || location.hash.indexOf('#mkmart') === 0) mount(view);
      return;
    }
    var h = shopHashOf();
    if (h) {
      if (SITE === 'members') {
        /* 멤버스투어 B2B 포털 — 엠샵 파트너 센터가 입장 선택 화면보다 먼저 열립니다 */
        try { if (window.MTA_ENTRY && window.MTA_ENTRY.close) window.MTA_ENTRY.close(); } catch (e) {}
      }
      open(h === '#mkkfood' ? 'kfood' : undefined);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);
})();
