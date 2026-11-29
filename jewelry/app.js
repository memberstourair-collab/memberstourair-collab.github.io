/* GOLD & CO. demo app — vanilla JS, no dependencies */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var STORE_KEY = 'goldco-demo-v1';
  var B2B_CODE = 'GOLD2027';
  var FREE_SHIP = 50000;

  var SIZE_TYPE = {
    gb1: 'don', gb10: 'don', baby: 'ring', gnk: 'cm', gbang: 'cm',
    k18chain: 'cm', k18ring: 'ring', k18ear: 'none', k14neck: 'cm',
    k14hoop: 'none', k14ring: 'ring', couple: 'ring', promise: 'ring',
    lab1ct: 'ring', tennis: 'cm', studs: 'none'
  };

  var state = {
    lang: 'ko',
    cur: 'KRW',
    b2b: false,
    cat: 'all',
    sort: 'rec',
    unit: 'don',
    cart: [],
    wish: [],
    tfOn: false,
    pay: 'card',
    detail: null,
    detailColor: null,
    detailSize: null,
    detailQty: 1,
    checkoutOpen: false
  };

  /* ---------- storage ---------- */
  function load() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      var s = JSON.parse(raw);
      if (s.lang) state.lang = s.lang;
      if (s.cur) state.cur = s.cur;
      if (typeof s.b2b === 'boolean') state.b2b = s.b2b;
      if (Array.isArray(s.cart)) state.cart = s.cart;
      if (Array.isArray(s.wish)) state.wish = s.wish;
    } catch (e) { /* storage unavailable */ }
  }
  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        lang: state.lang, cur: state.cur, b2b: state.b2b, cart: state.cart, wish: state.wish
      }));
    } catch (e) { /* ignore */ }
  }

  /* ---------- i18n ---------- */
  function t(key, vars) {
    var d = I18N[state.lang] || I18N.ko;
    var s = d[key] != null ? d[key] : (I18N.ko[key] != null ? I18N.ko[key] : key);
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        s = s.replace(new RegExp('\\{' + k + '\\}', 'g'), vars[k]);
      });
    }
    return s;
  }
  function applyI18n() {
    $$('[data-i18n]').forEach(function (el) { el.textContent = t(el.getAttribute('data-i18n')); });
    $$('[data-i18n-html]').forEach(function (el) { el.innerHTML = t(el.getAttribute('data-i18n-html')); });
    $$('[data-i18n-ph]').forEach(function (el) { el.setAttribute('placeholder', t(el.getAttribute('data-i18n-ph'))); });
    $$('.lang-tabs button').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-lang') === state.lang ? 'true' : 'false');
    });
    document.documentElement.lang = state.lang;
    document.title = 'GOLD & CO. — ' + t('shop.title') + ' | MEMBERS GOLD DEMO';
  }

  /* ---------- money ---------- */
  function round100(v) { return Math.round(v / 100) * 100; }
  function convert(krw) { return krw * FX[state.cur]; }
  function fmt(krw) {
    var m = CUR_META[state.cur];
    var v = convert(krw);
    var n = v.toLocaleString('en-US', { minimumFractionDigits: m.dec, maximumFractionDigits: m.dec });
    return m.symbol + n;
  }
  function fmtG(g) {
    var s = (Math.round(g * 100) / 100).toString();
    return s.replace(/\.0+$/, '');
  }

  function goldPerG(purity) { return GOLD.perG[purity].sell; }
  function priceOf(p) {
    var gv = p.weight * goldPerG(p.purity);
    var b2c = round100((gv + p.stone + p.labor) * 1.1);
    var b2b = round100(gv * 0.97 + p.stone * 0.88 + p.labor * 0.35);
    var was = round100(b2c * (1 + p.disc / 100));
    var margin = b2c / 1.1 - b2b;
    var rate = Math.max(0, Math.round(margin / (b2c / 1.1) * 100));
    return { gv: gv, b2c: b2c, b2b: b2b, was: was, margin: margin, rate: rate };
  }
  function refundOf(krw) { return krw >= 30000 ? Math.floor(krw * 0.07 / 10) * 10 : 0; }

  /* ---------- toasts ---------- */
  var toastTimer = null;
  function toast(msg) {
    var box = $('#toasts');
    var el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    box.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('show'); });
    setTimeout(function () {
      el.classList.remove('show');
      setTimeout(function () { el.remove(); }, 260);
    }, 2300);
  }

  /* ---------- gold ticker & price board ---------- */
  function tickerItems() {
    var p24 = GOLD.perG['24'], p18 = GOLD.perG['18'], p14 = GOLD.perG['14'];
    return [
      { k: t('tk.24'), perDon: p24.sell * 3.75, g: p24.sell, buy: p24.buy, chg: p24.chg, cls: 'up' },
      { k: t('tk.18'), perDon: p18.sell * 3.75, g: p18.sell, buy: p18.buy, chg: p18.chg, cls: 'up' },
      { k: t('tk.14'), perDon: p14.sell * 3.75, g: p14.sell, buy: p14.buy, chg: p14.chg, cls: 'up' },
      { k: t('tk.ag'), perDon: GOLD.silver.sell * 3.75, g: GOLD.silver.sell, buy: GOLD.silver.buy, chg: GOLD.silver.chg, cls: 'down' }
    ];
  }
  function renderTicker() {
    var html = '';
    tickerItems().forEach(function (it) {
      html += '<div class="tk">' +
        '<span class="k">' + it.k + '</span>' +
        '<span class="v">' + fmt(it.perDon) + '</span>' +
        '<span class="u">' + t('tk.don') + '</span>' +
        '<span class="chg ' + it.cls + '">' + (it.chg > 0 ? '+' : '') + it.chg.toFixed(2) + '%</span>' +
        '<span class="u">' + t('tk.g') + ' ' + fmt(it.g) + '</span>' +
        '</div>';
    });
    html += '<div class="tk"><span class="live"><i></i>' + t('tk.live') + '</span></div>';
    $('#tickerTrack').innerHTML = html;
  }

  function renderPb() {
    var items = tickerItems();
    var labels = ['24K', '18K', '14K', '999.9'];
    var html = '';
    items.forEach(function (it, i) {
      var cls = it.chg > 0 ? 'up' : 'down';
      var donMode = state.unit === 'don';
      var main = donMode ? it.perDon : it.g;
      var mainLabel = donMode ? t('pb.don') : t('pb.g');
      var altLabel = donMode ? t('pb.g') : t('pb.don');
      var alt = donMode ? it.g : it.perDon;
      var buyMain = donMode ? it.buy * 3.75 : it.buy;
      html += '<div class="pb-card">' +
        '<div class="pk"><span class="name">' + it.k + '</span>' +
        '<span class="chg ' + cls + '">' + (it.chg > 0 ? '▲ ' : '▼ ') + Math.abs(it.chg).toFixed(2) + '%</span></div>' +
        '<div class="main">' + fmt(main) + '<small>/ ' + mainLabel + '</small></div>' +
        '<div class="sub"><span>' + altLabel + ' <b>' + fmt(alt) + '</b></span>' +
        '<span>' + t('pb.sell') + ' <b>' + fmt(buyMain) + '</b></span></div>' +
        '</div>';
    });
    $('#pbCards').innerHTML = html;
    $('#pbUpdated').textContent = GOLD.updated;
    $('#pbIntl').textContent = '$' + GOLD.intl.usdOz.toLocaleString('en-US', { minimumFractionDigits: 2 }) + '/oz (+' + GOLD.intl.chg.toFixed(2) + '%)';
  }

  /* ---------- calculator ---------- */
  function runCalc() {
    var w = parseFloat($('#calcWeight').value) || 0;
    var unit = $('#calcUnit').value;
    var g = unit === 'don' ? w * 3.75 : w;
    var purity = $('#calcPurity').value;
    var labor = parseFloat($('#calcLabor').value) || 0;
    var gv = g * goldPerG(purity);
    var b2c = round100((gv + labor) * 1.1);
    var b2b = round100(gv * 0.97 + labor * 0.35);
    var margin = b2c / 1.1 - b2b;
    var rate = margin / (b2c / 1.1) * 100;
    $('#calcGold').textContent = fmt(round100(gv));
    $('#calcB2B').textContent = fmt(b2b);
    $('#calcB2C').textContent = fmt(b2c);
    $('#calcMargin').textContent = fmt(round100(margin)) + ' · ' + Math.max(0, rate).toFixed(1) + '%';
  }

  /* ---------- products ---------- */
  function pname(p) { return (p.name[state.lang] || p.name.en || p.name.ko); }
  function pdesc(p) { return (p.desc[state.lang] || p.desc.en || p.desc.ko); }

  function colorName(c) { return t('color.' + c); }
  function sizeName(p, s) {
    var type = SIZE_TYPE[p.id] || 'ring';
    if (type === 'don') return t('size.don', { n: s.replace('don', '') });
    if (type === 'ring') return t('size.ho', { n: s.replace('ho', '') });
    return t('size.cm', { n: s });
  }

  function sortedProducts() {
    var list = PRODUCTS.filter(function (p) { return state.cat === 'all' || p.cat === state.cat; });
    if (state.sort === 'low') list = list.slice().sort(function (a, b) { return priceOf(a).b2c - priceOf(b).b2c; });
    if (state.sort === 'high') list = list.slice().sort(function (a, b) { return priceOf(b).b2c - priceOf(a).b2c; });
    if (state.sort === 'new') list = list.slice().sort(function (a, b) { return (b.badge.indexOf('new') > -1) - (a.badge.indexOf('new') > -1); });
    return list;
  }

  function renderGrid() {
    var list = sortedProducts();
    $('#shopCount').innerHTML = t('shop.count', { n: list.length });
    if (!list.length) {
      $('#productGrid').innerHTML = '<div class="empty">—</div>';
      return;
    }
    $('#productGrid').innerHTML = list.map(function (p, i) {
      var pr = priceOf(p);
      var badges = p.badge.map(function (b) { return '<span class="chip ' + (b === 'best' ? 'dark' : b === 'new' ? 'green' : b === 'limited' ? 'rose' : 'gold') + '">' + t('badge.' + b) + '</span>'; }).join('');
      var don = (p.weight / 3.75);
      return '<article class="card" data-id="' + p.id + '" data-cat="' + p.cat + '">' +
        '<div class="thumb">' +
        '<img src="' + p.img + '" alt="' + pname(p) + '" loading="' + (i < 4 ? 'eager' : 'lazy') + '" width="900" height="900">' +
        '<div class="badges">' + badges + '</div>' +
        '<button class="heart" type="button" aria-pressed="' + (state.wish.indexOf(p.id) > -1) + '" aria-label="Wishlist" data-wish="' + p.id + '">' +
        '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.6-7 9-7 9Z"/></svg></button>' +
        '<div class="quick"><button type="button" data-open="' + p.id + '">' + t('card.detail') + '</button>' +
        '<button type="button" data-add="' + p.id + '">' + t('card.add') + '</button></div>' +
        '</div>' +
        '<div class="body">' +
        '<div class="purity"><span class="sq ' + (p.purity === '24' ? 'g24' : p.purity === '18' ? 'g18' : 'g14') + '"></span>' +
        (p.purity === '24' ? '24K' : p.purity + 'K') + ' · ' + t('card.don', { d: fmtG(don), g: fmtG(p.weight) }) + '</div>' +
        '<h3>' + pname(p) + '</h3>' +
        '<div class="prices">' +
        '<div class="price"><span class="now">' + fmt(pr.b2c) + '</span><span class="was">' + fmt(pr.was) + '</span><span class="off">-' + p.disc + '%</span></div>' +
        '<div class="rate"><span class="star">★★★★★</span><span>' + p.rating.toFixed(1) + ' · ' + t('card.reviews', { n: p.reviews }) + '</span></div>' +
        '</div>' +
        '<div class="b2brow">' + t('card.b2b') + ' <b>' + fmt(pr.b2b) + '</b> · ' + pr.rate + '%</div>' +
        '</div></article>';
    }).join('');
  }

  /* ---------- detail ---------- */
  function openDetail(id) {
    var p = PRODUCTS.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    state.detail = p;
    state.detailColor = p.colors[0];
    state.detailSize = p.sizes.length ? p.sizes[0] : null;
    state.detailQty = 1;
    renderDetail();
    openModal('#detailModal');
  }

  function renderDetail() {
    var p = state.detail;
    if (!p) return;
    var pr = priceOf(p);
    $('#detailTitle').textContent = 'GOLD & CO.';
    var colors = p.colors.map(function (c) {
      return '<button class="opt" type="button" data-dcolor="' + c + '" aria-pressed="' + (state.detailColor === c) + '">' +
        '<span class="sw ' + c + '"></span>' + colorName(c) + '</button>';
    }).join('') || '';
    var sizes = p.sizes.map(function (s) {
      return '<button class="opt" type="button" data-dsize="' + s + '" aria-pressed="' + (state.detailSize === s) + '">' + sizeName(p, s) + '</button>';
    }).join('') || '';
    var badges = p.badge.map(function (b) { return '<span class="chip ' + (b === 'best' ? 'dark' : b === 'new' ? 'green' : b === 'limited' ? 'rose' : 'gold') + '">' + t('badge.' + b) + '</span>'; }).join('');
    var total = pr.b2c * state.detailQty;
    var refund = refundOf(total);

    $('#detailBody').innerHTML =
      '<div class="dimg"><img src="' + p.img + '" alt="' + pname(p) + '">' +
      '<div class="chips">' + badges + '<span class="chip line" style="background:rgba(255,255,255,.92)">' + t('detail.stock') + '</span></div></div>' +
      '<h2>' + pname(p) + '</h2>' +
      '<div class="spec"><span class="chip line">' + (p.purity === '24' ? '24K' : p.purity + 'K') + '</span>' +
      '<span class="chip line">' + fmtG(p.weight) + 'g · ' + fmtG(p.weight / 3.75) + t('calc.don') + '</span>' +
      '<span class="chip line">★ ' + p.rating.toFixed(1) + ' (' + p.reviews + ')</span></div>' +
      '<p style="font-size:12px;color:var(--muted);margin:0 0 10px;line-height:1.6">' + pdesc(p) + '</p>' +
      '<div class="dprices"><span class="now">' + fmt(pr.b2c) + '</span><span class="was">' + fmt(pr.was) + '</span><span class="off">-' + p.disc + '%</span></div>' +
      '<div style="font-size:10.5px;color:var(--muted);margin-top:3px">' + t('detail.delivery') + '</div>' +
      '<div class="b2bprice">' + t('card.b2b') + '<b>' + fmt(pr.b2b) + '</b><span style="font-size:10.5px;opacity:.85">' + t('detail.baseLabor') + ' ' + fmt(round100(p.labor * 0.35)) + ' · ' + t('calc.margin') + ' ' + pr.rate + '%</span></div>' +
      (colors ? '<div class="optgroup"><div class="olabel">' + t('detail.color') + '</div><div class="opts">' + colors + '</div></div>' : '') +
      (sizes ? '<div class="optgroup"><div class="olabel">' + t('detail.size') + '</div><div class="opts">' + sizes + '</div></div>' : '') +
      '<div class="qtyrow"><div><div class="olabel" style="margin-bottom:4px">' + t('detail.qty') + '</div>' +
      '<div class="qty"><button type="button" data-dq="-1" aria-label="minus">−</button>' +
      '<input id="detailQty" type="number" value="' + state.detailQty + '" min="1" max="99" inputmode="numeric" aria-label="Quantity">' +
      '<button type="button" data-dq="1" aria-label="plus">+</button></div></div>' +
      '<div class="tot">' + t('detail.total') + '<b id="detailTotal">' + fmt(total) + '</b></div></div>' +
      (refund > 0 ? '<div class="tf-mini"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3l7 3v5c0 4.4-3 7.6-7 9-4-1.4-7-4.6-7-9V6l7-3Z"/><path d="M9 12l2 2 4-4"/></svg><span>' + t('detail.tf', { v: '<b>' + fmt(refund) + '</b>' }) + '<br><span style="font-size:10px;opacity:.8">' + t('tf.air') + ': Incheon T1·T2 · Gimpo</span></span></div>' : '') +
      '<div class="cta"><button class="btn btn-ghost" type="button" id="detailAdd">' + t('detail.add') + '</button>' +
      '<button class="btn btn-gold" type="button" id="detailBuy">' + t('detail.buy') + '</button></div>';
  }

  function updateDetailTotal() {
    var el = $('#detailTotal');
    if (el && state.detail) el.textContent = fmt(priceOf(state.detail).b2c * state.detailQty);
  }

  /* ---------- cart ---------- */
  function cartKey(it) { return it.id + '|' + it.color + '|' + it.size; }
  function addToCart(p, color, size, qty) {
    var key = p.id + '|' + color + '|' + size;
    var found = state.cart.filter(function (c) { return cartKey(c) === key; })[0];
    if (found) found.qty += qty;
    else state.cart.push({ id: p.id, color: color, size: size, qty: qty });
    save(); updateCartCount(); renderCart();
    toast(t('toast.added'));
  }
  function updateCartCount() {
    var n = state.cart.reduce(function (a, c) { return a + c.qty; }, 0);
    $('#cartCount').textContent = n;
    $('#cartCount').classList.toggle('hide', n === 0);
  }
  function cartLines() {
    return state.cart.map(function (c) {
      var p = PRODUCTS.filter(function (x) { return x.id === c.id; })[0];
      return { item: c, p: p, price: priceOf(p).b2c };
    }).filter(function (l) { return l.p; });
  }
  function cartTotals() {
    var lines = cartLines();
    var sub = lines.reduce(function (a, l) { return a + l.price * l.item.qty; }, 0);
    var ship = sub === 0 ? 0 : (sub >= FREE_SHIP ? 0 : 3500);
    var refund = state.tfOn ? refundOf(sub) : 0;
    return { lines: lines, sub: sub, ship: ship, refund: refund, total: sub + ship - refund };
  }

  function renderCart() {
    var T = cartTotals();
    var body = $('#cartBody'), foot = $('#cartFoot');
    if (!T.lines.length) {
      body.innerHTML = '<div class="cart-empty">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M6 7h12l-1.2 12.2a2 2 0 0 1-2 1.8H9.2a2 2 0 0 1-2-1.8L6 7Z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>' +
        '<div>' + t('cart.empty') + '</div></div>';
      foot.innerHTML = '<button class="btn btn-ghost block" type="button" data-close>' + t('cart.cont') + '</button>';
      return;
    }
    body.innerHTML = T.lines.map(function (l, i) {
      var opts = [];
      if (l.item.color) opts.push(colorName(l.item.color));
      if (l.item.size) opts.push(sizeName(l.p, l.item.size));
      return '<div class="citem">' +
        '<img src="' + l.p.img + '" alt="' + pname(l.p) + '">' +
        '<div class="ci-body"><h4>' + pname(l.p) + '</h4>' +
        '<div class="ci-opt">' + opts.join(' · ') + '</div>' +
        '<div class="ci-row"><div class="qty">' +
        '<button type="button" data-cq="-1" data-i="' + i + '">−</button>' +
        '<input type="number" value="' + l.item.qty + '" min="1" max="99" data-ci="' + i + '" aria-label="qty">' +
        '<button type="button" data-cq="1" data-i="' + i + '">+</button></div>' +
        '<span class="ci-price">' + fmt(l.price * l.item.qty) + '</span></div>' +
        '<button class="rm" type="button" data-crm="' + i + '">' + t('cart.remove') + '</button></div></div>';
    }).join('') + (state.b2b ? '<div style="margin-top:12px;font-size:11px;color:#8C6A33;background:var(--gold-soft);border:1px dashed var(--gold-2);border-radius:10px;padding:9px 11px">' + t('cart.b2bNote') + '</div>' : '');

    var left = FREE_SHIP - T.sub;
    foot.innerHTML =
      (left > 0 ? '<div style="font-size:10.5px;color:var(--muted);margin-bottom:4px">' + t('cart.freeLeft', { v: fmt(left) }) + '</div><div class="free-bar"><i style="width:' + Math.min(100, T.sub / FREE_SHIP * 100) + '%"></i></div>' : '') +
      '<div class="sumline"><span>' + t('cart.subtotal') + '</span><b>' + fmt(T.sub) + '</b></div>' +
      '<div class="sumline"><span>' + t('cart.ship') + '</span><b>' + (T.ship ? fmt(T.ship) : t('cart.shipFree')) + '</b></div>' +
      '<label class="checkline tf"><input type="checkbox" id="tfToggle"' + (state.tfOn ? ' checked' : '') + '><span>' + t('cart.tfToggle') + '</span></label>' +
      (T.refund ? '<div class="sumline" style="color:#3E6B4F"><span>' + t('cart.refund') + '</span><b>- ' + fmt(T.refund) + '</b></div>' : '') +
      '<div class="sumline total"><span>' + t('cart.total') + '</span><b>' + fmt(T.total) + '</b></div>' +
      '<button class="btn btn-gold block" type="button" id="checkoutBtn" style="margin-top:11px">' + t('cart.checkout') + '</button>';
    var chk = $('#tfToggle');
    if (chk) chk.addEventListener('change', function () { state.tfOn = chk.checked; renderCart(); });
  }

  /* ---------- checkout ---------- */
  var PAYS = [
    ['card', 'co.card', '💳', ''], ['apple', 'co.apple', '', 'apple'],
    ['kakao', 'co.kakao', 'K', 'kakao'], ['ali', 'co.ali', 'A', 'ali'], ['pp', 'co.pp', 'P', 'pp']
  ];

  function openCheckout() {
    if (!state.cart.length) { toast(t('toast.cartEmpty')); return; }
    closeAll();
    state.checkoutOpen = true;
    renderCheckout();
    openModal('#checkoutModal');
  }

  function renderCheckout() {
    var T = cartTotals();
    var pays = PAYS.map(function (p) {
      var label = t(p[1]);
      return '<button class="pay" type="button" data-pay="' + p[0] + '" aria-pressed="' + (state.pay === p[0]) + '">' +
        '<span class="pico ' + [p[3]] + '">' + (p[2] || '') + '</span>' + label + '</button>';
    }).join('');
    $('#checkoutBody').innerHTML =
      '<div class="row" style="display:grid;gap:8px;margin-bottom:10px">' +
      '<label class="field"><span style="font-size:10.5px;color:var(--muted);font-weight:700">' + t('co.name') + '</span>' +
      '<input class="input" id="coName" type="text" autocomplete="name" required></label>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
      '<label class="field"><span style="font-size:10.5px;color:var(--muted);font-weight:700">' + t('co.email') + '</span>' +
      '<input class="input" id="coEmail" type="email" autocomplete="email" inputmode="email"></label>' +
      '<label class="field"><span style="font-size:10.5px;color:var(--muted);font-weight:700">' + t('co.phone') + '</span>' +
      '<input class="input" id="coPhone" type="tel" autocomplete="tel" inputmode="tel"></label></div></div>' +
      '<div style="font-size:10.5px;color:var(--muted);font-weight:700;margin:4px 0 2px">' + t('co.pay') + '</div>' +
      '<div class="pay-grid">' + pays + '</div>' +
      '<div style="border:1px solid var(--line);border-radius:12px;padding:12px;background:#FDFBF7;margin-top:12px">' +
      '<div class="sumline"><span>' + t('cart.subtotal') + '</span><b>' + fmt(T.sub) + '</b></div>' +
      '<div class="sumline"><span>' + t('cart.ship') + '</span><b>' + (T.ship ? fmt(T.ship) : t('cart.shipFree')) + '</b></div>' +
      (T.refund ? '<div class="sumline" style="color:#3E6B4F"><span>' + t('cart.refund') + '</span><b>- ' + fmt(T.refund) + '</b></div>' : '') +
      '<div class="sumline total"><span>' + t('cart.total') + '</span><b>' + fmt(T.total) + '</b></div></div>' +
      '<button class="btn btn-gold block" type="button" id="payBtn" style="margin-top:14px">' + t('co.payBtn', { v: fmt(T.total) }) + '</button>' +
      '<p style="font-size:10.5px;color:var(--muted);text-align:center;margin:9px 0 0">' + t('co.note') + '</p>';

    $$('#checkoutBody [data-pay]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.pay = b.getAttribute('data-pay');
        $$('#checkoutBody [data-pay]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      });
    });
    $('#payBtn').addEventListener('click', completeOrder);
  }

  function completeOrder() {
    var name = ($('#coName') || {}).value || '';
    var email = ($('#coEmail') || {}).value || '';
    if (!name.trim()) { toast(t('toast.form')); return; }
    var T = cartTotals();
    var no = 'GC' + Date.now().toString(36).toUpperCase().slice(-8);
    var payLabel = (PAYS.filter(function (p) { return p[0] === state.pay; })[0] || PAYS[0])[1];
    $('#doneBody').innerHTML =
      '<div class="order-done">' +
      '<div class="ok"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12l5 5L20 6"/></svg></div>' +
      '<h3>' + t('done.title') + '</h3>' +
      '<p>' + t('done.sub') + '</p>' +
      '<div class="no">' + no + '</div>' +
      '<div class="sum">' +
      '<div class="sumline"><span>' + t('co.name') + '</span><b>' + escapeHtml(name) + '</b></div>' +
      (email ? '<div class="sumline"><span>' + t('co.email') + '</span><b>' + escapeHtml(email) + '</b></div>' : '') +
      '<div class="sumline"><span>' + t('co.pay') + '</span><b>' + t(payLabel) + '</b></div>' +
      '<div class="sumline"><span>' + t('detail.qty') + '</span><b>' + T.lines.reduce(function (a, l) { return a + l.item.qty; }, 0) + '</b></div>' +
      '<div class="sumline total"><span>' + t('cart.total') + '</span><b>' + fmt(T.total) + '</b></div></div>' +
      '<button class="btn btn-dark block" type="button" data-close>' + t('done.home') + '</button>' +
      '</div>';
    state.cart = []; state.tfOn = false;
    save(); updateCartCount(); renderCart();
    closeAll();
    openModal('#doneModal');
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- b2b ---------- */
  function setB2B(on, silent) {
    state.b2b = on;
    document.body.classList.toggle('b2b-on', on);
    var st = $('#b2bStatus');
    if (st) st.innerHTML = '● <span>' + t(on ? 'b2b.unlocked' : 'b2b.locked') + '</span>';
    $('#b2bLockBtn').style.display = on ? 'block' : 'none';
    save();
    renderGrid();
    if (state.detail) renderDetail();
    renderCart();
    if (!silent) toast(t(on ? 'toast.codeOk' : 'toast.b2bOff'));
  }
  function tryUnlock(code, inputEl) {
    if (String(code || '').trim().toUpperCase() === B2B_CODE) {
      if (inputEl) inputEl.value = '';
      closeAll();
      setB2B(true);
      var b = $('#b2b');
      if (b && state.detail === null) setTimeout(function () { b.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 200);
      return true;
    }
    toast(t('toast.codeBad'));
    return false;
  }

  /* ---------- bulk order ---------- */
  function bulkRow() {
    var p = PRODUCTS.filter(function (x) { return x.id === $('#bulkProduct').value; })[0] || PRODUCTS[0];
    var qty = Math.max(1, parseInt($('#bulkQty').value, 10) || 1);
    var pr = priceOf(p);
    var unit = state.b2b ? pr.b2b : pr.b2c;
    var tier = qty >= 50 ? 0.9 : qty >= 20 ? 0.94 : qty >= 10 ? 0.97 : 1;
    return { p: p, qty: qty, pr: pr, unit: round100(unit * tier), tier: tier };
  }
  function bulkText() {
    var r = bulkRow();
    var biz = $('#bulkBiz').value || '-';
    var no = $('#bulkBizno').value || '-';
    var phone = $('#bulkPhone').value || '-';
    var memo = $('#bulkMemo').value || '-';
    var lines = [
      '[GOLD & CO. B2B 발주서] (데모)',
      '상호: ' + biz + ' / 사업자번호: ' + no,
      '연락처: ' + phone,
      '상품: ' + pname(r.p) + ' (' + (r.p.purity === '24' ? '24K' : r.p.purity + 'K') + ', ' + fmtG(r.p.weight) + 'g)',
      '수량: ' + r.qty + '개',
      '단가: ' + fmt(r.unit) + ' (수량 할인 ' + Math.round((1 - r.tier) * 100) + '%)',
      '합계: ' + fmt(r.unit * r.qty) + ' (VAT 별도)',
      '요청: ' + memo,
      '— 본 발주서는 데모이며 실제 주문이 아닙니다.'
    ];
    return lines.join('\n');
  }
  function bulkPreview() {
    var r = bulkRow();
    var biz = escapeHtml($('#bulkBiz').value || '—');
    var no = escapeHtml($('#bulkBizno').value || '—');
    var phone = escapeHtml($('#bulkPhone').value || '—');
    var memo = escapeHtml($('#bulkMemo').value || '—');
    var today = new Date().toISOString().slice(0, 10);
    var no2 = 'B2B-' + Date.now().toString(36).toUpperCase().slice(-6);
    $('#printLayer').innerHTML =
      '<div class="sheet">' +
      '<div class="phead"><div><h1>GOLD &amp; CO.</h1>' +
      '<div style="font-size:11px;letter-spacing:.18em;color:#8C6A33">WHOLESALE ORDER · MEMBERS GOLD ATELIER</div></div>' +
      '<div style="text-align:right;font-size:11px;line-height:1.7">발주번호 <b>' + no2 + '</b><br>' + today + '<br>데모 문서</div></div>' +
      '<table><tbody>' +
      '<tr><th style="width:120px">상호</th><td>' + biz + '</td><th style="width:110px">사업자번호</th><td>' + no + '</td></tr>' +
      '<tr><th>연락처</th><td>' + phone + '</td><th>결제조건</th><td>입금 확인 후 출고</td></tr>' +
      '</tbody></table>' +
      '<table><thead><tr><th>상품</th><th>함량</th><th>중량</th><th>수량</th><th>단가</th><th>금액</th></tr></thead><tbody>' +
      '<tr><td>' + escapeHtml(pname(r.p)) + '</td><td>' + (r.p.purity === '24' ? '24K' : r.p.purity + 'K') + '</td><td>' + fmtG(r.p.weight) + 'g</td><td>' + r.qty + '</td><td>' + fmt(r.unit) + '</td><td>' + fmt(r.unit * r.qty) + '</td></tr>' +
      '</tbody></table>' +
      '<div class="tot">합계 (VAT 별도): ' + fmt(r.unit * r.qty) + '</div>' +
      '<div style="font-size:12px;margin-top:8px">요청사항: ' + memo + '</div>' +
      '<div class="note">본 발주서는 GOLD &amp; CO. 데모 화면에서 생성된 예시 문서이며, 실제 주문·결제·출고가 이루어지지 않습니다. 표시 단가는 데모 금시세 기준입니다.<br>GOLD &amp; CO. · Seoul Jongno · B2B Desk</div>' +
      '</div>';
    window.print();
  }
  function bulkCopy() {
    var text = bulkText();
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); toast(t('toast.copied')); } catch (e) { toast(t('toast.copied')); }
      ta.remove();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(t('toast.copied')); }, fallback);
    } else fallback();
  }

  /* ---------- tax free ---------- */
  function runTaxFree() {
    var amt = Math.max(0, parseFloat($('#tfAmount').value) || 0);
    var refund = refundOf(amt);
    $('#tfRefund').textContent = fmt(refund);
    $('#tfNet').textContent = fmt(amt - refund);
  }

  /* ---------- booking ---------- */
  function initNations() {
    var sel = $('#bkNation');
    sel.innerHTML = '<option value="">' + t('inb.nationPh') + '</option>' +
      NATIONALITIES.map(function (n) { return '<option value="' + n[0] + '">' + n[1] + '</option>'; }).join('');
  }
  function initBulkProducts() {
    var sel = $('#bulkProduct');
    if (!sel) return;
    var keep = sel.value;
    sel.innerHTML = PRODUCTS.map(function (p) {
      return '<option value="' + p.id + '">' + (p.purity === '24' ? '24K' : p.purity + 'K') + ' · ' + pname(p) + '</option>';
    }).join('');
    if (keep && PRODUCTS.some(function (p) { return p.id === keep; })) sel.value = keep;
  }
  function submitBooking(e) {
    e.preventDefault();
    var name = $('#bkName').value.trim();
    var nation = $('#bkNation').value;
    var date = $('#bkDate').value;
    var time = $('#bkTime').value;
    var contact = $('#bkContact').value.trim();
    if (!name || !nation || !date || !contact) { toast(t('toast.form')); return; }
    var interests = $$('input[name="interest"]:checked').map(function (x) { return x.value; });
    var pickup = ($$('input[name="pickup"]:checked')[0] || {}).value || 'showroom';
    var no = 'GC' + Date.now().toString(36).toUpperCase().slice(-6);
    var rec = {
      no: no, name: name, nation: nation, date: date, time: time, contact: contact,
      interests: interests, pickup: pickup, notes: $('#bkNotes').value.trim(), at: new Date().toISOString()
    };
    try {
      var raw = localStorage.getItem('goldco-bookings');
      var arr = raw ? JSON.parse(raw) : [];
      arr.push(rec);
      localStorage.setItem('goldco-bookings', JSON.stringify(arr));
    } catch (err) { /* ignore */ }
    $('#bkDoneNo').textContent = no + ' · ' + date + ' ' + time;
    $('#bkDone').classList.add('show');
    toast(t('toast.booked'));
    $('#bkName').value = ''; $('#bkContact').value = '';
  }

  /* ---------- modal helpers ---------- */
  function openModal(sel) {
    var m = $(sel);
    if (!m) return;
    $('#scrim').classList.add('open');
    m.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeAll() {
    $$('.modal.open').forEach(function (m) { m.classList.remove('open'); });
    $('#cartDrawer').classList.remove('open');
    $('#scrim').classList.remove('open');
    document.body.style.overflow = '';
    state.checkoutOpen = false;
  }

  /* ---------- events ---------- */
  function bind() {
    $$('.lang-tabs button').forEach(function (b) {
      b.addEventListener('click', function () {
        state.lang = b.getAttribute('data-lang');
        save(); applyI18n(); initNations(); initBulkProducts(); renderTicker(); renderPb(); renderGrid();
        if (state.detail) renderDetail();
        if (state.checkoutOpen) renderCheckout();
        renderCart(); runCalc(); runTaxFree();
        $('#b2bStatus').innerHTML = '● <span>' + t(state.b2b ? 'b2b.unlocked' : 'b2b.locked') + '</span>';
      });
    });
    $('#curSelect').addEventListener('change', function () {
      state.cur = this.value; save();
      renderTicker(); renderPb(); renderGrid(); renderCart(); runCalc(); runTaxFree();
      if (state.detail) renderDetail();
      if (state.checkoutOpen) renderCheckout();
    });
    $('#calcRun').addEventListener('click', function () { runCalc(); toast(t('toast.calc')); });
    ['calcWeight', 'calcUnit', 'calcPurity', 'calcLabor'].forEach(function (id) {
      $('#' + id).addEventListener('change', runCalc);
    });
    $('#tfCalcBtn').addEventListener('click', function () { runTaxFree(); toast(t('toast.calc')); });
    $('#tfAmount').addEventListener('change', runTaxFree);

    $$('.cat').forEach(function (b) {
      b.addEventListener('click', function () {
        state.cat = b.getAttribute('data-cat');
        $$('.cat').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        renderGrid();
      });
    });
    $('#sortSel').addEventListener('change', function () { state.sort = this.value; renderGrid(); });
    $$('.unit-tabs button').forEach(function (b) {
      b.addEventListener('click', function () {
        state.unit = b.getAttribute('data-unit');
        $$('.unit-tabs button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        renderPb();
      });
    });

    $('#productGrid').addEventListener('click', function (e) {
      var el = e.target.closest('[data-add]');
      if (el) {
        var p = PRODUCTS.filter(function (x) { return x.id === el.getAttribute('data-add'); })[0];
        if (p) addToCart(p, p.colors[0], p.sizes.length ? p.sizes[0] : null, 1);
        return;
      }
      var w = e.target.closest('[data-wish]');
      if (w) {
        var id = w.getAttribute('data-wish');
        var i = state.wish.indexOf(id);
        if (i > -1) state.wish.splice(i, 1); else state.wish.push(id);
        w.setAttribute('aria-pressed', i === -1 ? 'true' : 'false');
        save();
        if (i === -1) toast(t('toast.wish'));
        return;
      }
      var card = e.target.closest('.card');
      if (card) openDetail(card.getAttribute('data-id'));
    });

    $('#detailBody').addEventListener('click', function (e) {
      var c = e.target.closest('[data-dcolor]');
      if (c) { state.detailColor = c.getAttribute('data-dcolor'); renderDetail(); return; }
      var s = e.target.closest('[data-dsize]');
      if (s) { state.detailSize = s.getAttribute('data-dsize'); renderDetail(); return; }
      var q = e.target.closest('[data-dq]');
      if (q) {
        state.detailQty = Math.max(1, Math.min(99, state.detailQty + parseInt(q.getAttribute('data-dq'), 10)));
        var inp = $('#detailQty');
        if (inp) inp.value = state.detailQty;
        updateDetailTotal();
        return;
      }
      if (e.target.id === 'detailAdd') {
        addToCart(state.detail, state.detailColor, state.detailSize, state.detailQty);
        return;
      }
      if (e.target.id === 'detailBuy') {
        addToCart(state.detail, state.detailColor, state.detailSize, state.detailQty);
        closeAll();
        openCart();
      }
    });
    $('#detailBody').addEventListener('change', function (e) {
      if (e.target.id === 'detailQty') {
        state.detailQty = Math.max(1, Math.min(99, parseInt(e.target.value, 10) || 1));
        updateDetailTotal();
      }
    });

    $('#cartBtn').addEventListener('click', openCart);
    $('#cartDrawer').addEventListener('click', function (e) {
      var q = e.target.closest('[data-cq]');
      if (q) {
        var i = parseInt(q.getAttribute('data-i'), 10);
        var d = parseInt(q.getAttribute('data-cq'), 10);
        var it = state.cart[i];
        if (it) {
          it.qty = Math.max(1, Math.min(99, it.qty + d));
          save(); updateCartCount(); renderCart();
        }
        return;
      }
      var rm = e.target.closest('[data-crm]');
      if (rm) {
        state.cart.splice(parseInt(rm.getAttribute('data-crm'), 10), 1);
        save(); updateCartCount(); renderCart(); toast(t('toast.removed'));
        return;
      }
      if (e.target.closest('#checkoutBtn')) { openCheckout(); }
    });
    $('#cartDrawer').addEventListener('change', function (e) {
      var ci = e.target.closest('[data-ci]');
      if (ci) {
        var i = parseInt(ci.getAttribute('data-ci'), 10);
        if (state.cart[i]) {
          state.cart[i].qty = Math.max(1, Math.min(99, parseInt(ci.value, 10) || 1));
          save(); updateCartCount(); renderCart();
        }
      }
    });

    $('#b2bUnlockBtn').addEventListener('click', function () { tryUnlock($('#b2bCode').value, $('#b2bCode')); });
    $('#b2bCode').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); tryUnlock(this.value, this); }
    });
    $('#b2bUnlockModalBtn').addEventListener('click', function () { tryUnlock($('#b2bCodeModal').value, $('#b2bCodeModal')); });
    $('#b2bCodeModal').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); tryUnlock(this.value, this); }
    });
    $('#b2bHeaderBtn').addEventListener('click', function () {
      if (state.b2b) setB2B(false);
      else openModal('#b2bModal');
    });
    $('#b2bLockBtn').addEventListener('click', function () { setB2B(false); });
    $('#bulkPreview').addEventListener('click', bulkPreview);
    $('#bulkCopy').addEventListener('click', bulkCopy);

    $('#bookingForm').addEventListener('submit', submitBooking);
    $('#bkDate').addEventListener('focus', function () { if (!this.value) this.value = isoDate(2); });

    $('#scrim').addEventListener('click', closeAll);
    document.addEventListener('click', function (e) {
      if (e.target.closest('[data-close]')) closeAll();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeAll();
    });

    $$('.bnav button').forEach(function (b) {
      b.addEventListener('click', function () {
        var n = b.getAttribute('data-nav');
        if (n === 'cart') { openCart(); return; }
        var el = document.getElementById(n);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        $$('.bnav button').forEach(function (x) { x.setAttribute('aria-current', x === b ? 'true' : 'false'); });
      });
    });
  }

  function openCart() { renderCart(); openModal('#cartDrawer'); }

  function isoDate(plusDays) {
    var d = new Date();
    d.setDate(d.getDate() + (plusDays || 0));
    return d.toISOString().slice(0, 10);
  }

  /* ---------- init ---------- */
  function init() {
    load();
    applyI18n();
    initNations();
    initBulkProducts();
    $('#curSelect').value = state.cur;
    document.body.classList.toggle('b2b-on', state.b2b);
    $('#b2bLockBtn').style.display = state.b2b ? 'block' : 'none';
    $('#b2bStatus').innerHTML = '● <span>' + t(state.b2b ? 'b2b.unlocked' : 'b2b.locked') + '</span>';
    $('#b2bCode').placeholder = 'GOLD2027';
    $('#bkDate').value = isoDate(2);
    renderTicker();
    renderPb();
    renderGrid();
    renderCart();
    updateCartCount();
    runCalc();
    runTaxFree();
    bind();

    // keep demo prices feeling live: gentle rotation of the change badge
    setInterval(function () {
      if (state.detail) return;
      var chg = document.querySelector('.tk .chg.up');
      if (chg) chg.textContent = '+' + (0.4 + Math.random() * 0.4).toFixed(2) + '%';
    }, 15000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
