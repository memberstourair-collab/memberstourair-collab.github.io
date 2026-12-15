/*
  MEMBERS Tour / MAN TO MAN Korea — proprietary file: mkmart.js
  Origin: MTA-ORIGIN-20261209-62B21139
  © 2026 MAN TO MAN Korea · MEMBERS Tour. All rights reserved.
  Unauthorized reproduction, distribution or automated collection is prohibited.
  https://memberstourkorea.com/rights.html
*/
/* ==========================================================================
   MK MART — 멤버스코리아 마트 (해외직구 · 국내유통 · 수출입 도소매)
   Self-contained shop module shared by both sites.
     · memberstourkorea.com  → renders inside <section id="view-mkmart"> (tab #mkmart)
     · mantomankorea.com    → opens as a full-screen overlay (#mkmart deep link)
   All DOM hooks are data-mk* attributes, so nothing collides with either site's
   own handlers. Cart / seller products / applications are kept in localStorage
   and, when the Supabase tables exist, in the shared database as well
   (mart_products · mart_sellers · mart_orders). The local copy is the fallback,
   so the shop keeps working before the SQL has been run.
   v20261206b
   ========================================================================== */
(function () {
  'use strict';
  if (window.MKMART && window.MKMART.v === '20261206b') return;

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
  function rowToProduct(r) {
    if (!r || !r.id) return null;
    return {
      id: String(r.id), name: r.name || '', seller: r.seller || 'MK MART',
      cat: r.cat || 'etc', ship: r.ship || '국내배송', origin: r.origin || '대한민국',
      price: Number(r.price) || 0, list: Number(r.list_price) || 0, whole: Number(r.whole_price) || 0,
      moq: Number(r.moq) || 1, delivery: r.delivery || '', desc: r.description || '',
      img: r.img || '', remote: true, mine: false
    };
  }
  function productToRow(p) {
    return {
      id: String(p.id), name: p.name, seller: p.seller || 'MK MART', seller_ref: p.sellerRef || null,
      cat: p.cat || 'etc', ship: p.ship || '국내배송', origin: p.origin || '대한민국',
      price: Number(p.price) || 0, list_price: Number(p.list) || 0, whole_price: Number(p.whole) || 0,
      moq: Number(p.moq) || 1, delivery: p.delivery || '', description: p.desc || '',
      img: p.img || '', status: 'live', site: SITE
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
    { id: 'life', label: '생활·가전' }
  ];
  var CAT_LABEL = { beauty: '뷰티·건강', food: '국내 특산·식품', life: '생활·가전', etc: '기타' };
  var SHIP_CLASS = { '해외직구': 'jikgu', '국내배송': 'kuknae', '수출입도매': 'dome' };

  var SEED = [
    { id: 'p01', name: '데일리 멀티비타민 500정 (미국 정품 직구)', seller: 'MK GLOBAL · 미국',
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
      cat: 'food', ship: '국내배송', origin: '대한민국', price: 18500, list: 24000, moq: 1,
      delivery: '국내 택배 · 1~2일', img: IMG + 'p07.jpg',
      desc: '제주 4월 유채꽃에서 딴 단일 화종 꿀. 향이 은은하고 단맛이 깔끔해 차·요거트에 잘 어울립니다. 무농약 재배지에서 채밀했습니다.' },
    { id: 'p08', name: '완도 활전복 1kg (당일 손질 · 8~10미)', seller: '완도바다수산',
      cat: 'food', ship: '국내배송', origin: '대한민국', price: 39000, list: 52000, moq: 1,
      delivery: '국내 택배 · 1일(새벽)', img: IMG + 'p08.jpg',
      desc: '완도 청정해역에서 자란 활전복을 주문 당일 손질해 아이스팩으로 보냅니다. 1kg 기준 8~10미, 회·구이·죽 모두 좋습니다.' },
    { id: 'p09', name: 'K-뷰티 저자극 세럼 2종 세트 (수출용 · MOQ 30)', seller: 'K-뷰티랩',
      cat: 'beauty', ship: '수출입도매', origin: '대한민국', price: 12500, list: 19000, moq: 30,
      delivery: '국내 출고 · 해외 선적 7~12일', img: IMG + 'p09.jpg',
      desc: '히알루론산·나이아신아마이드 세럼 2종 세트. 해외 유통사·면세 채널 공급용으로 영어·중국어 라벨과 수출 서류를 함께 준비합니다.' },
    { id: 'p10', name: '국내산 홍삼 스틱 30포 (6년근)', seller: '금산인삼영농',
      cat: 'beauty', ship: '국내배송', origin: '대한민국', price: 26900, list: 38000, moq: 1,
      delivery: '국내 택배 · 1~2일', img: IMG + 'p10.jpg',
      desc: '6년근 금산 홍삼 농축액을 한 포에 담았습니다. 물 없이 바로 먹는 스틱형 30포, 선물 포장도 가능합니다.' }
  ];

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
    toastT: null
  };

  /* ------------------------------------------------------------------ html */
  function imgHTML(p, cls) {
    if (p.img) return '<img src="' + esc(p.img) + '" alt="' + esc(p.name) + '" decoding="async"' + (cls ? ' class="' + cls + '"' : '') + '>';
    return '<span class="mk-noimg" aria-hidden="true">🛍️</span>';
  }

  function cardHTML(p) {
    var o = off(p);
    var badge = '<span class="mk-badge ' + (SHIP_CLASS[p.ship] || 'kuknae') + '">' + esc(p.ship) + '</span>';
    return '<article class="mk-card' + (p.fresh ? ' fresh' : '') + '" data-pid="' + esc(p.id) + '">' +
      '<button type="button" class="mk-ph" data-mk="detail" data-id="' + esc(p.id) + '" aria-label="' + esc(p.name) + ' 상세 보기">' +
        imgHTML(p) + badge +
        (o ? '<span class="mk-off">-' + o + '%</span>' : '') +
        (p.mine ? '<span class="mk-newtag">셀러 신규등록</span>' : '') +
      '</button>' +
      '<div class="mk-bd">' +
        '<span class="mk-seller">' + esc(p.seller || 'MK MART') + '</span>' +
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
    if (!list.length) return '<div class="mk-empty">이 카테고리에 상품이 아직 없습니다. <b>📦 셀러 상품등록</b>에서 첫 상품을 올려 보세요.</div>';
    return list.map(cardHTML).join('');
  }

  function chipsHTML() {
    return CATS.map(function (c) {
      return '<button type="button" class="mk-chip' + (S.chip === c.id ? ' on' : '') + '" data-mk="chip" data-chip="' + c.id + '">' + c.label + '</button>';
    }).join('');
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

  function shopPane() {
    return '<section class="mk-pane" data-pane="shop"' + (S.pane === 'shop' ? '' : ' hidden') + ' role="tabpanel" aria-label="상품 쇼핑">' +
      '<div class="mk-wrap">' +
        '<div class="mk-shop-head"><h2>지금 MK MART에서</h2><p data-mk-shop-count>' + allProducts().length + '개 상품 · 실시간 갱신</p></div>' +
        '<div class="mk-chips" role="group" aria-label="카테고리">' + chipsHTML() + '</div>' +
        '<p class="mk-note"><i>ⓘ</i><span>※ 데모 상품가이며, 입점 셀러 실제 상품으로 순차 교체됩니다. 결제·배송은 데모로 동작합니다.</span></p>' +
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
    return '<section class="mk-pane" data-pane="seller"' + (S.pane === 'seller' ? '' : ' hidden') + ' role="tabpanel" aria-label="셀러 상품 등록">' +
      '<div class="mk-wrap">' +
        assistBanner() +
        '<div class="mk-sec">' +
          '<h3><i>📦</i>셀러 상품 등록</h3>' +
          '<p class="mk-sub">등록하면 <b>MK MART 목록에 즉시 반영</b>됩니다. 입점 전에도 상품 초안을 만들어 둘 수 있어요. (데모 저장소 · 이 기기에만 저장)</p>' +
          '<form class="mk-form" data-mk-form="seller" novalidate>' +
            '<div class="mk-field full"><label for="mkPName">상품명<em>*</em></label>' +
              '<input id="mkPName" name="name" type="text" maxlength="80" placeholder="예: 제주 감귤 초콜릿 20개입" autocomplete=" off">' +
              '<span class="mk-err">상품명을 입력해 주세요.</span></div>' +
            '<div class="mk-field"><label for="mkPCat">카테고리<em>*</em></label>' +
              '<select id="mkPCat" name="cat">' +
                '<option value="beauty">뷰티·건강</option><option value="food">국내 특산·식품</option>' +
                '<option value="life">생활·가전</option><option value="etc">기타</option>' +
              '</select><span class="mk-err">카테고리를 선택해 주세요.</span></div>' +
            '<div class="mk-field"><label for="mkPShip">유통구분<em>*</em></label>' +
              '<select id="mkPShip" name="ship">' +
                '<option value="해외직구">해외직구</option><option value="국내배송" selected>국내유통 (국내배송)</option>' +
                '<option value="수출입도매">수출입도매</option>' +
              '</select><span class="mk-err">유통구분을 선택해 주세요.</span></div>' +
            '<div class="mk-field"><label for="mkPPrice">판매가 (원)<em>*</em></label>' +
              '<input id="mkPPrice" name="price" type="number" inputmode="numeric" min="100" step="100" placeholder="29900">' +
              '<span class="mk-hint">손님이 사는 가격 · 부가세 포함</span><span class="mk-err">판매가를 100원 이상 입력해 주세요.</span></div>' +
            '<div class="mk-field"><label for="mkPWhole">도매/공급가 (원)</label>' +
              '<input id="mkPWhole" name="whole" type="number" inputmode="numeric" min="0" step="100" placeholder="18000">' +
              '<span class="mk-hint">정산 기준가 · 비워 두어도 됩니다</span><span class="mk-err"></span></div>' +
            '<div class="mk-field"><label for="mkPMoq">최소주문수량 (MOQ)</label>' +
              '<input id="mkPMoq" name="moq" type="number" inputmode="numeric" min="1" step="1" value="1">' +
              '<span class="mk-hint">1개부터 팔면 1</span><span class="mk-err">1 이상의 숫자를 입력해 주세요.</span></div>' +
            '<div class="mk-field"><label for="mkPOrigin">원산지</label>' +
              '<input id="mkPOrigin" name="origin" type="text" maxlength="30" value="대한민국" placeholder="대한민국 / 미국 / 베트남">' +
              '<span class="mk-err"></span></div>' +
            '<div class="mk-field full"><label for="mkPDesc">상품 설명</label>' +
              '<textarea id="mkPDesc" name="desc" maxlength="400" placeholder="중량·규격·배송기간·주의사항을 적어 주세요."></textarea>' +
              '<span class="mk-err"></span></div>' +
            '<div class="mk-submit full"><button type="submit" class="mk-btn primary">📦 상품 등록하기</button>' +
              '<button type="reset" class="mk-btn ghost">입력 지우기</button></div>' +
          '</form>' +
          '<div class="mk-done" data-mk-done="seller"><span class="ic">✓</span><div>' +
            '<b>상품이 등록되었습니다</b><p>MK MART 쇼핑 목록 맨 앞에 바로 올라갔습니다. 실제 판매 전에는 사업자·통신판매업 서류 심사가 필요합니다.</p>' +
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
        '<span class="tx"><b>' + esc(p.name) + '</b><small>' + esc(p.ship) + ' · ' + won(p.price) + ' · MOQ ' + (p.moq || 1) + '</small></span>' +
        '<button type="button" data-mk="del-mine" data-id="' + esc(p.id) + '" aria-label="삭제">✕</button>' +
      '</div>';
    }).join('');
  }

  function joinPane() {
    return '<section class="mk-pane" data-pane="join"' + (S.pane === 'join' ? '' : ' hidden') + ' role="tabpanel" aria-label="입점 신청">' +
      '<div class="mk-wrap">' +
        '<div class="mk-sec">' +
          '<h3><i>📝</i>MK MART 입점 신청</h3>' +
          '<p class="mk-sub">입점비 <b>0원</b> · 월 고정비 <b>0원</b> · 판매 수수료 <b>6~8%</b>(카드 PG 포함). 서류 확인 후 <b>1~2 영업일</b> 안에 담당자가 연락드립니다. (데모 접수 · 실제 전송은 되지 않습니다)</p>' +
          '<form class="mk-form" data-mk-form="join" novalidate>' +
            '<div class="mk-field"><label for="mkJCo">상호<em>*</em></label><input id="mkJCo" name="company" type="text" maxlength="60" placeholder="예: 멤버스코리아"><span class="mk-err">상호를 입력해 주세요.</span></div>' +
            '<div class="mk-field"><label for="mkJBiz">사업자등록번호<em>*</em></label><input id="mkJBiz1" name="biz" type="text" inputmode="numeric" maxlength="12" placeholder="123-45-67890"><span class="mk-err">사업자등록번호를 입력해 주세요.</span></div>' +
            '<div class="mk-field"><label for="mkJCeo">대표자명<em>*</em></label><input id="mkJCeo" name="ceo" type="text" maxlength="30" placeholder="이승우"><span class="mk-err">대표자명을 입력해 주세요.</span></div>' +
            '<div class="mk-field"><label for="mkJTel">통신판매업 신고번호<em>*</em></label><input id="mkJTel" name="tel" type="text" maxlength="40" placeholder="제2026-서울중구-0000호"><span class="mk-err">신고번호를 입력해 주세요.</span></div>' +
            '<div class="mk-field"><label for="mkJPhone">연락처<em>*</em></label><input id="mkJPhone" name="phone" type="tel" inputmode="tel" maxlength="20" placeholder="010-0000-0000"><span class="mk-err">연락처를 입력해 주세요.</span></div>' +
            '<div class="mk-field"><label for="mkJAcct">정산 계좌<em>*</em></label><input id="mkJAcct" name="account" type="text" maxlength="60" placeholder="은행명 · 계좌번호 · 예금주"><span class="mk-err">정산 계좌를 입력해 주세요.</span></div>' +
            '<div class="mk-field full"><label for="mkJItems">주력 품목<em>*</em></label><input id="mkJItems" name="items" type="text" maxlength="120" placeholder="예: 국내 특산품, 해외직구 건강기능식품"><span class="mk-err">주력 품목을 입력해 주세요.</span></div>' +
            '<label class="mk-check full"><input type="checkbox" name="agree"><span>입점 조건(수수료 6~8% · 구매확정 후 영업일 +3일 정산 · 환불·반품 규정)을 확인했고, 사업자등록증·통신판매업 신고증을 제출할 수 있습니다.</span></label>' +
            '<div class="mk-submit full"><button type="submit" class="mk-btn primary">입점 신청 접수하기</button></div>' +
          '</form>' +
          '<div class="mk-done" data-mk-done="join"><span class="ic">✓</span><div>' +
            '<b>입점 신청이 접수되었습니다</b><p>담당자가 서류를 확인한 뒤 1~2 영업일 안에 연락드립니다. 접수번호를 보관해 주세요.</p>' +
            '<span class="mk-ref" data-mk-join-ref></span></div></div>' +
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
    return '<section class="mk-pane" data-pane="docs"' + (S.pane === 'docs' ? '' : ' hidden') + ' role="tabpanel" aria-label="셀러 매뉴얼·정산·환불규정">' +
      '<div class="mk-wrap">' +
        '<div class="mk-sec mk-doc">' +
          '<h3><i>📖</i>셀러 매뉴얼 · 이용조건 · 정산 · 환불규정</h3>' +
          '<p class="mk-sub">MK MART에 입점해 상품을 파는 셀러가 알아야 할 조건을 한 장에 정리했습니다. 계약 시 이 내용이 기준이 됩니다.</p>' +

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
            '<tr><td><b>상품 하자 · 오배송</b></td><td>확인 즉시 (수령 후 30일 이내 접수)</td><td><b>셀러 100% 부담</b> (반품·재배송비 포함)</td></tr>' +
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
          '<hr class="mk-hr">' +
          '<p style="font-size:11.5px;color:#7B96A1;font-weight:700">※ 위 조건은 2026-12-06 기준 데모 화면이며, 실제 입점 계약서의 조항이 우선합니다. 문의: memberstour@kakao.com · 070-7547-5947</p>' +
        '</div>' +
      '</div>' +
    '</section>';
  }

  function shell() {
    return '<div class="mk-hero"><div class="mk-wrap"><div class="mk-hero-in"><div class="mk-hero-main">' +
        '<span class="mk-kicker"><i>🛒</i>MK MART · 멤버스코리아 마트</span>' +
        '<div class="mk-brand"><h1>MK MART</h1><span>직구 · 유통 · 수출입 도소매</span></div>' +
        '<p class="mk-lead">알리·테무·쿠팡처럼 한눈에 보는 쇼핑몰. 해외직구부터 국내 특산품, 수출입 도매까지 — 입점 셀러의 실제 상품으로 순차 교체됩니다.</p>' +
        '<div class="mk-stats">' +
          '<div class="mk-stat"><b>' + allProducts().length + '종</b><small>진열 상품</small></div>' +
          '<div class="mk-stat"><b>0원</b><small>입점비·월 고정비</small></div>' +
          '<div class="mk-stat"><b>6~8%</b><small>판매 수수료</small></div>' +
          '<div class="mk-stat"><b>+3일</b><small>구매확정 후 정산</small></div>' +
        '</div>' +
      '</div></div></div></div>' +
      '<div class="mk-bar"><div class="mk-wrap"><div class="mk-bar-in">' +
        '<div class="mk-tabs" role="tablist" aria-label="MK MART 메뉴">' +
          tabBtn('shop', '🛍️', '상품 쇼핑', '상품') + tabBtn('seller', '📦', '셀러 상품등록', '셀러') +
          tabBtn('join', '📝', '입점 신청', '입점') + tabBtn('docs', '📖', '셀러 매뉴얼·정산·환불규정', '매뉴얼') +
        '</div>' +
        '<button type="button" class="mk-cartbtn" data-mk="cart-open" aria-label="장바구니">🛒 <span class="mk-cart-lbl">장바구니</span> <b data-mk-cart-n>' + cartCount() + '</b></button>' +
      '</div></div></div>' +
      shopPane() + sellerPane() + joinPane() + docsPane() +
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
            '<span class="mk-seller">' + esc(p.seller || 'MK MART') + ' · ' + esc(CAT_LABEL[p.cat] || '기타') + '</span>' +
            '<h3>' + esc(p.name) + '</h3>' +
            '<span class="mk-price"><b>' + won(p.price) + '</b>' + (p.list > p.price ? '<s>' + won(p.list) + '</s><em>' + o + '% 할인</em>' : '') + '</span>' +
            '<dl>' +
              '<dt>유통구분</dt><dd>' + esc(p.ship) + (p.moq > 1 ? ' · MOQ ' + p.moq + '개' : '') + '</dd>' +
              '<dt>원산지</dt><dd>' + esc(p.origin || '대한민국') + '</dd>' +
              '<dt>배송</dt><dd>' + esc(p.delivery || '국내 택배 · 1~2일') + '</dd>' +
              '<dt>판매자</dt><dd>' + esc(p.seller || 'MK MART') + '</dd>' +
            '</dl>' +
            '<p class="mk-desc">' + esc(p.desc || '상품 설명이 준비 중입니다.') + '</p>' +
            '<p class="mk-demo-line">※ 데모 상품가입니다. 실제 결제·배송은 이루어지지 않으며, 입점 셀러의 실제 상품으로 순차 교체됩니다.</p>' +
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
              '<button type="button" class="mk-btn" data-mk="to-mybook">🧺 내 예약에 담기</button>' +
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
          '<p class="mk-desc" style="text-align:center">장바구니에 담긴 ' + order.qty + '개 상품(' + won(order.total) + ')으로 주문 문의를 남겼습니다.<br>담당자가 연락처로 견적·배송 일정을 안내드립니다. (데모 접수)</p>' +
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
    var n = allProducts().length;
    var st = el.querySelectorAll('.mk-stat b');
    if (st && st[0]) st[0].textContent = n + '종';
    var head = el.querySelector('[data-mk-shop-count]');
    if (head) head.textContent = n + '개 상품 · 실시간 갱신';
  }

  function renderChip(el) {
    var c = el.querySelector('.mk-chips');
    if (c) c.innerHTML = chipsHTML();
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
    if (!ok) { if (firstBad) firstBad.focus(); return; }

    var p = {
      id: 'S' + Date.now(),
      name: formValue(form, 'name'),
      seller: '내 스토어 (셀러 등록)',
      cat: formValue(form, 'cat') || 'etc',
      ship: formValue(form, 'ship') || '국내배송',
      origin: formValue(form, 'origin') || '대한민국',
      price: Number(formValue(form, 'price')),
      whole: Number(formValue(form, 'whole')) || 0,
      list: 0,
      moq: Number(formValue(form, 'moq')) || 1,
      delivery: (formValue(form, 'ship') === '해외직구') ? '해외 발송 · 7~14일'
        : (formValue(form, 'ship') === '수출입도매') ? '선적 후 10~20일' : '국내 택배 · 1~2일',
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

    var app = { ref: ref('MKJ'), at: new Date().toISOString() };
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
      ref: ref('MKO'), at: new Date().toISOString(),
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
      .catch(function () { /* mart_orders not created yet — the local copy stands */ });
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
      if (!window.MTA_BOOK) return;
      S.cart.forEach(function (it) {
        var p = findProduct(it.id);
        if (!p) return;
        window.MTA_BOOK.add({ cat: 'food', code: p.id, title: p.name, sub: p.ship || '',
          price: Number(p.price) > 0 ? Number(p.price) : null, pax: 1, qty: it.qty || 1 }, true);
      });
      S.sheet = null; renderSheets(el);
      window.MTA_BOOK.open();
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
  }, false);

  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t && t.hasAttribute && t.hasAttribute('data-mk-fee')) {
      var root = t.closest('.mk');
      if (root) feeCalc(root);
    }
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
    if (panel) panel.style.zIndex = '1200';   /* 화면 위로 — MK MART 오버레이(z-index 1100)보다 위 */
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
          return r && r.status !== 'hidden' && (!r.site || r.site === 'both' || r.site === SITE);
        }).map(rowToProduct).filter(Boolean);
        S.roots.forEach(function (el) { renderGrid(el); });
        return true;
      }).catch(function () { return false; });
  }

  /* ------------------------------------------------------- overlay (manto) */
  function overlay() {
    var ov = document.getElementById('mkOverlay');
    if (ov) return ov;
    ov = document.createElement('div');
    ov.id = 'mkOverlay';
    ov.className = 'mk-overlay';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', 'MK MART');
    ov.innerHTML = '<div class="mk-obar"><span class="ic">🛒</span><span class="tx"><b>MK MART</b><small>멤버스코리아 마트 · 직구/유통</small></span>' +
      '<button type="button" data-mk-close>닫기</button></div><div class="mk-obody"></div>';
    document.body.appendChild(ov);
    ov.addEventListener('click', function (e) {
      if (e.target.closest('[data-mk-close]')) close();
    });
    return ov;
  }
  function open() {
    var ov = overlay();
    ov.classList.add('on');
    document.documentElement.classList.add('mk-lock');
    S.pane = 'shop';
    mount(ov.querySelector('.mk-obody'));
    try { if (location.hash !== '#mkmart') history.pushState({ mk: 1 }, '', '#mkmart'); } catch (err) { location.hash = 'mkmart'; }
  }
  function close() {
    var ov = document.getElementById('mkOverlay');
    if (ov) ov.classList.remove('on');
    document.documentElement.classList.remove('mk-lock');
    S.sheet = null;
    if (location.hash === '#mkmart') {
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { location.hash = ''; }
    }
  }
  window.addEventListener('popstate', function () {
    if (location.hash !== '#mkmart') {
      var ov = document.getElementById('mkOverlay');
      if (ov && ov.classList.contains('on')) {
        ov.classList.remove('on');
        document.documentElement.classList.remove('mk-lock');
        S.sheet = null;
      }
    }
  });
  /* the ☰ menu links to #mkmart on hosts that use the overlay */
  window.addEventListener('hashchange', function () {
    if (location.hash !== '#mkmart') return;
    if (document.getElementById('view-mkmart')) return;
    var ov = document.getElementById('mkOverlay');
    if (!ov || !ov.classList.contains('on')) open();
  });
  document.addEventListener('click', function (e) {
    var op = e.target.closest ? e.target.closest('[data-mk-open]') : null;
    if (op) { e.preventDefault(); open(); }
  }, false);

  /* ------------------------------------------------------------------ api */
  window.MKMART = {
    v: '20261206b',
    mount: mount,
    pull: sbPull,
    open: open,
    close: close,
    renderGrid: renderGrid,
    state: S
  };

  /* a host page that is opened with #mkmart opens the overlay by itself */
  function boot() {
    sbPull();
    var view = document.getElementById('view-mkmart');
    if (view) {
      /* members site uses the tab; on a fresh load of #mkmart the site's router
         has already run before this file, so paint the view here */
      if (location.hash.indexOf('#mkmart') === 0) mount(view);
      return;
    }
    if (location.hash === '#mkmart') open();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);
})();
