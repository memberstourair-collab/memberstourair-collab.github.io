/*
  MEMBERS Tour / MAN TO MAN Korea — proprietary file: jewelry/app.js
  Origin: MTA-ORIGIN-20261209-62B21139
  © 2026 MAN TO MAN Korea · MEMBERS Tour. All rights reserved.
  Unauthorized reproduction, distribution or automated collection is prohibited.
  https://memberstourkorea.com/rights.html
*/
/* MEMBERS GOLD demo app — vanilla JS, no dependencies */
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
    checkoutOpen: false,
    masterTab: 'new',
    msEditId: null,
    msImg: '',
    msStone: 0,
    msAuto: null,
    pendingMaster: false,
    lastAdded: null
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
    document.title = 'MEMBERS GOLD — ' + t('shop.title') + ' | MEMBERS GOLD ATELIER';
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

  function goldPerG(purity) {
    var g = GOLD.perG[purity];
    if (!g && GOLD.pt && GOLD.pt[purity]) g = GOLD.pt[purity];
    return (g || GOLD.perG['24']).sell;
  }
  function priceOf(p) {
    var gv = p.weight * goldPerG(p.purity);
    var stone = p.stone || 0;
    var calcB2C = round100((gv + stone + p.labor) * 1.1);
    var calcB2B = round100(gv * 0.97 + stone * 0.88 + p.labor * 0.35);
    var ov = p.ov || {};
    var b2c = ov.b2c > 0 ? ov.b2c : calcB2C;
    var b2b = ov.b2b > 0 ? ov.b2b : calcB2B;
    var was = ov.was > 0 ? ov.was : round100(b2c * (1 + (p.disc || 0) / 100));
    if (was < b2c) was = b2c;
    var margin = b2c / 1.1 - b2b;
    var rate = Math.max(0, Math.round(margin / (b2c / 1.1) * 100));
    var off = was > b2c ? Math.round((1 - b2c / was) * 100) : 0;
    return { gv: gv, b2c: b2c, b2b: b2b, was: was, margin: margin, rate: rate, off: off };
  }
  function refundOf(krw) { return krw >= 15000 ? Math.floor(krw * 0.07 / 10) * 10 : 0; }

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

  /* ============================================================
     CATALOG — the 16 demo products plus whatever the shop owner
     adds or edits in the product master (kept in localStorage)
     ============================================================ */
  var CAT_KEY = 'goldco-catalog-v1';
  var BASE_PRODUCTS = [];
  var CATALOG = [];
  var MASTER_STATE = { v: 1, patches: {}, custom: [], deleted: [] };
  var MS_IMG = {
    gold24: 'assets/web/p05-gold-bangle.jpg', k18: 'assets/web/p06-18k-chain.jpg',
    k14: 'assets/web/p10-14k-hoops.jpg', couple: 'assets/web/p12-couple-rings.jpg', lab: 'assets/web/p14-lab-solitaire.jpg'
  };

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function krw(v) { return '₩' + Math.round(v || 0).toLocaleString('en-US'); }
  function parseNum(v) { return parseFloat(String(v == null ? '' : v).replace(/[^0-9.]/g, '')) || 0; }
  function setMoney(el, v) {
    if (!el) return;
    var n = Math.round(v || 0);
    el.value = n ? n.toLocaleString('en-US') : '0';
  }
  function moneyInput(e) {
    var el = e.target;
    var digits = String(el.value).replace(/[^0-9]/g, '');
    el.value = digits ? Number(digits).toLocaleString('en-US') : '';
  }

  function loadCatalog() {
    BASE_PRODUCTS = clone(PRODUCTS);
    try {
      var raw = localStorage.getItem(CAT_KEY);
      if (raw) {
        var s = JSON.parse(raw);
        if (s && typeof s === 'object') {
          MASTER_STATE = {
            v: 1,
            patches: (s.patches && typeof s.patches === 'object') ? s.patches : {},
            custom: Array.isArray(s.custom) ? s.custom : [],
            deleted: Array.isArray(s.deleted) ? s.deleted : []
          };
        }
      }
    } catch (e) {
      MASTER_STATE = { v: 1, patches: {}, custom: [], deleted: [] };
    }
    rebuildCatalog();
  }

  function saveMaster() {
    try {
      localStorage.setItem(CAT_KEY, JSON.stringify(MASTER_STATE));
      return true;
    } catch (e) {
      toast(t('ms.storageFull'));
      return false;
    }
  }

  function rebuildCatalog() {
    var list = [];
    // products added in the master come first (newest first) so a new item is seen at the top of the shop
    MASTER_STATE.custom.slice().reverse().forEach(function (c) {
      if (MASTER_STATE.deleted.indexOf(c.id) > -1) return;
      var p = clone(c);
      p._custom = true;
      list.push(p);
    });
    BASE_PRODUCTS.forEach(function (b) {
      if (MASTER_STATE.deleted.indexOf(b.id) > -1) return;
      var p = clone(b);
      p._base = true;
      var patch = MASTER_STATE.patches[b.id];
      if (patch) {
        Object.keys(patch).forEach(function (k) { p[k] = clone(patch[k]); });
      }
      list.push(p);
    });
    CATALOG = list;
  }

  function findCat(id) { return CATALOG.filter(function (p) { return p.id === id; })[0]; }
  function isCustomId(id) { return MASTER_STATE.custom.some(function (c) { return c.id === id; }); }

  function setMasterField(id, key, val) {
    if (isCustomId(id)) {
      var c = MASTER_STATE.custom.filter(function (x) { return x.id === id; })[0];
      if (c) c[key] = val;
    } else {
      var patch = MASTER_STATE.patches[id] || {};
      patch[key] = val;
      MASTER_STATE.patches[id] = patch;
    }
    saveMaster();
  }

  function renderAll() {
    renderGrid();
    initBulkProducts();
    renderCart();
    if (state.detail) {
      var d = findCat(state.detail.id);
      if (d && !d.hidden) { state.detail = d; renderDetail(); } else { closeAll(); state.detail = null; }
    }
  }

  function priceFor(weight, purity, stone, labor) {
    var gv = weight * goldPerG(purity);
    var b2c = round100((gv + stone + labor) * 1.1);
    var b2b = round100(gv * 0.97 + stone * 0.88 + labor * 0.35);
    var was = round100(b2c * 1.1);
    return { gv: gv, b2c: b2c, b2b: b2b, was: was };
  }

  function purityLabel(p) {
    var v = String(p.purity || '24');
    return v === '24' ? '24K' : (v === '18' || v === '14') ? v + 'K' : v;
  }

  function defaultSizes(cat) {
    if (cat === 'gold24') return ['1don'];
    if (cat === 'couple') return ['11', '13', '15', '17'];
    if (cat === 'lab') return ['11', '13', '15'];
    return ['11', '13', '15', '17'];
  }

  /* ============================================================
     PRODUCT MASTER (admin drawer) — GOLD2027 wholesale mode only
     ============================================================ */
  function openMaster() {
    if (!state.b2b) {
      state.pendingMaster = true;
      closeAll();
      openModal('#b2bModal');
      toast(t('ms.needAuth'));
      return;
    }
    state.pendingMaster = false;
    resetMsForm();
    setMsTab('new');
    renderMsList();
    openModal('#masterDrawer');
  }

  function setMsTab(tab) {
    state.msTab = tab;
    $$('#masterDrawer [data-mstab]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-mstab') === tab ? 'true' : 'false');
    });
    $('#msPanelNew').hidden = tab !== 'new';
    $('#msPanelList').hidden = tab !== 'list';
    var body = $('#masterDrawer .mbody');
    if (body) body.scrollTop = 0;
    if (tab === 'list') renderMsList();
  }

  function setEditHint(p) {
    var el = $('#msEditHint');
    if (!p) { if (el) el.remove(); return; }
    if (!el) {
      el = document.createElement('div');
      el.id = 'msEditHint';
      el.className = 'medithint';
      $('#msForm').insertBefore(el, $('#msForm').firstChild);
    }
    el.innerHTML = '<span>' + t('ms.editHint', { name: escapeHtml(pname(p)) }) + '</span>';
  }

  function resetMsForm() {
    state.msEditId = null;
    state.msImg = '';
    state.msStone = 0;
    state.msAuto = null;
    var f = $('#msForm');
    if (f) f.reset();
    $('#msNameKo').value = ''; $('#msNameEn').value = ''; $('#msNameJa').value = ''; $('#msNameZh').value = ''; $('#msNameVi').value = '';
    $('#msCat').value = 'gold24';
    $('#msPurity').value = '24';
    $('#msWeight').value = '3.75';
    $('#msWeightUnit').value = 'g';
    setMoney($('#msLabor'), 80000);
    $('#msSizes').value = '';
    $$('#msBadges input').forEach(function (c) { c.checked = c.value === 'today'; syncMchk(c); });
    $$('#msColors input').forEach(function (c) { c.checked = c.value === 'y'; syncMchk(c); });
    $('#msTaxFree').checked = true;
    $('#msSubmit').setAttribute('data-i18n', 'ms.submit');
    $('#msSubmit').textContent = t('ms.submit');
    $('#msCancelEdit').hidden = true;
    setEditHint(null);
    renderMsPhoto();
    updateWeightHint();
    autoPrice(true);
  }

  function fillMsForm(p) {
    state.msEditId = p.id;
    state.msStone = p.stone || 0;
    state.msImg = p.img || '';
    var n = p.name || {};
    $('#msNameKo').value = n.ko || '';
    $('#msNameEn').value = n.en || '';
    $('#msNameJa').value = n.ja || '';
    $('#msNameZh').value = n.zh || '';
    $('#msNameVi').value = n.vi || '';
    $('#msCat').value = p.cat || 'gold24';
    $('#msPurity').value = String(p.purity || '24');
    $('#msWeight').value = p.weight;
    $('#msWeightUnit').value = 'g';
    setMoney($('#msLabor'), p.labor);
    var pr = priceOf(p);
    setMoney($('#msB2C'), pr.b2c);
    setMoney($('#msWas'), pr.was);
    setMoney($('#msB2B'), pr.b2b);
    state.msAuto = { b2c: pr.b2c, was: pr.was, b2b: pr.b2b };
    $$('#msBadges input').forEach(function (c) { c.checked = (p.badge || []).indexOf(c.value) > -1; syncMchk(c); });
    $$('#msColors input').forEach(function (c) { c.checked = (p.colors || []).indexOf(c.value) > -1; syncMchk(c); });
    $('#msSizes').value = (p.sizes || []).join(',');
    $('#msTaxFree').checked = p.taxfree !== false;
    $('#msSubmit').textContent = t('ms.save');
    $('#msCancelEdit').hidden = false;
    setEditHint(p);
    renderMsPhoto();
    updateWeightHint();
    updateAutoHint();
    setMsTab('new');
    $('#masterDrawer .mbody').scrollTop = 0;
  }

  function syncMchk(input) {
    var lab = input.closest('.mchk');
    if (lab) lab.classList.toggle('on', !!input.checked);
  }

  function renderMsPhoto() {
    var box = $('#msPhotoGrid');
    if (!box) return;
    var imgs = [];
    BASE_PRODUCTS.forEach(function (p) {
      if (p.img && imgs.indexOf(p.img) < 0 && !/^data:/.test(p.img)) imgs.push(p.img);
    });
    box.innerHTML = imgs.slice(0, 16).map(function (src) {
      return '<button type="button" class="mshot" data-msimg="' + src + '" aria-pressed="' + (state.msImg === src) + '">' +
        '<img src="' + src + '" alt="" loading="lazy"></button>';
    }).join('');
    var prev = $('#msPhotoPrev');
    if (state.msImg) prev.innerHTML = '<img src="' + state.msImg + '" alt="">';
    else prev.innerHTML = '<span>' + t('ms.photoNone') + '</span>';
  }

  function readWeight() {
    var v = parseFloat($('#msWeight').value) || 0;
    return $('#msWeightUnit').value === 'don' ? v * 3.75 : v;
  }

  function updateWeightHint() {
    var g = readWeight();
    var el = $('#msWeightHint');
    if (el) el.textContent = t('ms.weightHint', { g: fmtG(g), d: fmtG(g / 3.75) });
  }

  function updateAutoHint() {
    var g = readWeight() || 3.75;
    var purity = $('#msPurity').value;
    var labor = Math.max(0, parseNum($('#msLabor').value));
    var el = $('#msAutoHint');
    if (!el) return;
    el.textContent = t('ms.autoNote', {
      purity: purityLabel({ purity: purity }), rate: krw(goldPerG(purity)),
      gold: krw(round100(g * goldPerG(purity))), labor: krw(labor)
    });
  }

  function autoPrice(silent) {
    var g = readWeight() || 3.75;
    var purity = $('#msPurity').value;
    var labor = Math.max(0, parseNum($('#msLabor').value));
    var base = priceFor(g, purity, state.msStone || 0, labor);
    setMoney($('#msB2C'), base.b2c);
    setMoney($('#msWas'), base.was);
    setMoney($('#msB2B'), base.b2b);
    state.msAuto = { b2c: base.b2c, was: base.was, b2b: base.b2b };
    updateAutoHint();
    if (!silent) toast(t('toast.calc'));
  }

  function handlePhoto(file) {
    if (!file) return;
    if (!/^image\//.test(file.type)) { toast(t('ms.photoReadFail')); return; }
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      try {
        var max = 600;
        var s = Math.min(1, max / Math.max(img.width, img.height));
        var cw = Math.max(1, Math.round(img.width * s));
        var ch = Math.max(1, Math.round(img.height * s));
        var c = document.createElement('canvas');
        c.width = cw; c.height = ch;
        var ctx = c.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, cw, ch);
        ctx.drawImage(img, 0, 0, cw, ch);
        var out = c.toDataURL('image/webp', 0.78);
        if (out.indexOf('data:image/webp') !== 0) out = c.toDataURL('image/jpeg', 0.8);
        state.msImg = out;
        renderMsPhoto();
      } catch (e) {
        toast(t('ms.photoReadFail'));
      }
      URL.revokeObjectURL(url);
    };
    img.onerror = function () { URL.revokeObjectURL(url); toast(t('ms.photoReadFail')); };
    img.src = url;
  }

  function saveMsForm(e) {
    if (e) e.preventDefault();
    var nameKo = $('#msNameKo').value.trim();
    if (!nameKo) { toast(t('ms.needName')); $('#msNameKo').focus(); return; }
    var weight = Math.round(readWeight() * 100) / 100;
    if (!(weight > 0)) { toast(t('toast.form')); $('#msWeight').focus(); return; }
    var cat = $('#msCat').value;
    var purity = $('#msPurity').value;
    var labor = Math.max(0, parseNum($('#msLabor').value));
    var name = { ko: nameKo };
    [['en', '#msNameEn'], ['ja', '#msNameJa'], ['zh', '#msNameZh'], ['vi', '#msNameVi']].forEach(function (pair) {
      var v = $(pair[1]).value.trim();
      if (v) name[pair[0]] = v;
    });
    var colors = $$('#msColors input:checked').map(function (c) { return c.value; });
    if (!colors.length) colors = ['y'];
    var badge = $$('#msBadges input:checked').map(function (c) { return c.value; });
    var sizesRaw = $('#msSizes').value.trim();
    var sizes = sizesRaw ? sizesRaw.split(',').map(function (s) { return s.trim(); }).filter(Boolean) : defaultSizes(cat);
    var base = priceFor(weight, purity, state.msStone || 0, labor);
    var b2c = Math.max(0, parseNum($('#msB2C').value));
    var was = Math.max(0, parseNum($('#msWas').value));
    var b2b = Math.max(0, parseNum($('#msB2B').value));
    var editing = state.msEditId;
    var cur = editing ? findCat(editing) : null;
    var prev = state.msAuto || {};
    var priceTouched = (b2c !== prev.b2c) || (was !== prev.was) || (b2b !== prev.b2b);
    /* Prices typed by hand are kept as they are; untouched prices keep following
       weight / purity / labour, as they did before the edit. */
    var ov;
    if (!editing || priceTouched) {
      ov = (b2c > 0) ? { b2c: b2c, was: was > b2c ? was : base.was, b2b: b2b > 0 ? b2b : base.b2b } : null;
    } else {
      ov = cur ? (cur.ov || null) : null;
    }
    var rec = {
      name: name, cat: cat, purity: purity, weight: weight,
      labor: labor, img: state.msImg || MS_IMG[cat] || 'assets/web/p01-goldbar-1don.jpg',
      badge: badge, colors: colors, sizes: sizes,
      taxfree: $('#msTaxFree').checked, ov: ov,
      updatedAt: new Date().toISOString()
    };
    if (editing && isCustomId(editing)) {
      var idx = -1;
      MASTER_STATE.custom.forEach(function (c, i) { if (c.id === editing) idx = i; });
      if (idx > -1) {
        var keep = MASTER_STATE.custom[idx];
        MASTER_STATE.custom[idx] = Object.assign(clone(keep), rec);
      }
    } else if (editing) {
      var patch = MASTER_STATE.patches[editing] || {};
      Object.keys(rec).forEach(function (k) { patch[k] = rec[k]; });
      MASTER_STATE.patches[editing] = patch;
    } else {
      rec.id = 'c' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
      rec.rating = 5.0;
      rec.reviews = 0;
      rec.stone = 0;
      rec.createdAt = rec.updatedAt;
      rec.desc = {
        ko: '상품 마스터에서 직접 등록한 상품입니다. (데모)',
        en: 'Product added in the product master. (demo)',
        ja: '商品マスターで登録した商品です。（デモ）',
        zh: '在商品管理中直接添加的商品。（演示）',
        vi: 'Sản phẩm được thêm trong quản lý sản phẩm. (demo)'
      };
      MASTER_STATE.custom.push(rec);
    }
    if (!saveMaster()) return;
    rebuildCatalog();
    renderAll();
    renderMsList();
    toast(t(editing ? 'ms.saved' : 'ms.registered'));
    if (!editing) state.lastAdded = rec.id;
    resetMsForm();
    setMsTab('list');
  }

  function renderMsList() {
    var box = $('#msList');
    if (!box) return;
    var q = ($('#msSearch').value || '').trim().toLowerCase();
    var f = $('#msFilter').value;
    var list = CATALOG.filter(function (p) {
      if (f === 'custom' && !p._custom) return false;
      if (f === 'hidden' && !p.hidden) return false;
      if (f === 'sold' && !p.soldout) return false;
      if (!q) return true;
      var names = Object.keys(p.name || {}).map(function (k) { return p.name[k] || ''; }).join(' ').toLowerCase();
      return names.indexOf(q) > -1 || String(p.id).toLowerCase().indexOf(q) > -1;
    });
    $('#msCount').textContent = t('ms.count', { n: list.length });
    if (!list.length) { box.innerHTML = '<p class="mempty">' + t('ms.empty') + '</p>'; return; }
    box.innerHTML = list.map(function (p) {
      var pr = priceOf(p);
      var chips = '';
      if (p._custom) chips += '<span class="chip gold">' + t('ms.custom') + '</span>';
      var patch = p._base ? MASTER_STATE.patches[p.id] : null;
      if (patch && Object.keys(patch).some(function (k) { return k !== 'hidden' && k !== 'soldout'; })) {
        chips += '<span class="chip line">' + t('ms.modified') + '</span>';
      }
      if (p.hidden) chips += '<span class="chip line">' + t('ms.fHidden') + '</span>';
      if (p.soldout) chips += '<span class="chip rose">' + t('ms.soldoutChip') + '</span>';
      return '<div class="mrow' + (p.hidden ? ' is-hidden' : '') + '" data-id="' + p.id + '">' +
        '<img src="' + p.img + '" alt="" loading="lazy">' +
        '<div class="minfo">' +
        '<div class="mname">' + escapeHtml(pname(p)) + chips + '</div>' +
        '<div class="mmeta">' + purityLabel(p) + ' · ' + fmtG(p.weight) + 'g · ' + fmtG(p.weight / 3.75) + t('calc.don') + ' · ' + t('ms.laborShort') + ' ' + krw(p.labor) + '</div>' +
        '<div class="mprices"><b>' + krw(pr.b2c) + '</b>' + (pr.was > pr.b2c ? '<s>' + krw(pr.was) + '</s>' : '') + '<span>B2B ' + krw(pr.b2b) + '</span></div>' +
        '<div class="macts">' +
        '<button type="button" data-msedit="' + p.id + '">' + t('ms.edit') + '</button>' +
        '<button type="button" data-msvis="' + p.id + '" class="' + (p.hidden ? 'on' : '') + '">' + (p.hidden ? t('ms.show') : t('ms.hide')) + '</button>' +
        '<button type="button" data-mssold="' + p.id + '" class="' + (p.soldout ? 'on' : '') + '">' + (p.soldout ? t('ms.soldOff') : t('ms.soldOn')) + '</button>' +
        (p._custom ? '<button type="button" data-msdel="' + p.id + '">' + t('ms.del') + '</button>' : '') +
        '</div></div></div>';
    }).join('');
  }

  function toggleHidden(id) {
    var p = findCat(id);
    if (!p) return;
    var on = !p.hidden;
    setMasterField(id, 'hidden', on);
    rebuildCatalog();
    renderAll();
    renderMsList();
    toast(t(on ? 'ms.hidden' : 'ms.shown'));
  }

  function toggleSold(id) {
    var p = findCat(id);
    if (!p) return;
    setMasterField(id, 'soldout', !p.soldout);
    rebuildCatalog();
    renderAll();
    renderMsList();
  }

  function deleteProduct(id) {
    if (!isCustomId(id)) return;
    if (!confirm(t('ms.delConfirm'))) return;
    MASTER_STATE.custom = MASTER_STATE.custom.filter(function (c) { return c.id !== id; });
    if (MASTER_STATE.deleted.indexOf(id) < 0) MASTER_STATE.deleted.push(id);
    state.cart = state.cart.filter(function (c) { return c.id !== id; });
    saveMaster();
    save();
    rebuildCatalog();
    renderAll();
    updateCartCount();
    renderMsList();
    if (state.msEditId === id) resetMsForm();
    toast(t('ms.deleted'));
  }

  function resetMaster() {
    if (!confirm(t('ms.resetConfirm'))) return;
    MASTER_STATE = { v: 1, patches: {}, custom: [], deleted: [] };
    try { localStorage.removeItem(CAT_KEY); } catch (e) { /* ignore */ }
    state.cart = state.cart.filter(function (c) {
      return BASE_PRODUCTS.some(function (b) { return b.id === c.id; });
    });
    save();
    rebuildCatalog();
    renderAll();
    updateCartCount();
    resetMsForm();
    renderMsList();
    toast(t('ms.resetDone'));
  }

  /* ---------- products ---------- */
  function pname(p) { return (p.name[state.lang] || p.name.ko || p.name.en || ''); }
  function pdesc(p) { return (p.desc && (p.desc[state.lang] || p.desc.en || p.desc.ko)) || ''; }

  function colorName(c) { return t('color.' + c); }
  function sizeName(p, s) {
    var type = SIZE_TYPE[p.id];
    if (!type) {
      if (String(s).indexOf('don') === 0) type = 'don';
      else if (String(s).indexOf('ho') === 0 || /^[0-9]{1,2}$/.test(String(s))) type = 'ring';
      else type = 'cm';
    }
    if (type === 'don') return t('size.don', { n: s.replace('don', '') });
    if (type === 'ring') return t('size.ho', { n: s.replace('ho', '') });
    return t('size.cm', { n: s });
  }

  function sortedProducts() {
    var list = CATALOG.filter(function (p) { return !p.hidden && (state.cat === 'all' || p.cat === state.cat); });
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
      var badges = (p.badge || []).map(function (b) { return '<span class="chip ' + (b === 'best' ? 'dark' : b === 'new' ? 'green' : b === 'limited' ? 'rose' : 'gold') + '">' + t('badge.' + b) + '</span>'; }).join('');
      if (p.soldout) badges += '<span class="chip rose">' + t('ms.soldoutChip') + '</span>';
      var don = (p.weight / 3.75);
      return '<article class="card' + (p.soldout ? ' soldout' : '') + '" data-id="' + p.id + '" data-cat="' + p.cat + '">' +
        '<div class="thumb">' +
        '<img src="' + p.img + '" alt="' + pname(p) + '" loading="' + (i < 4 ? 'eager' : 'lazy') + '" width="900" height="900">' +
        '<div class="badges">' + badges + '</div>' +
        '<button class="heart" type="button" aria-pressed="' + (state.wish.indexOf(p.id) > -1) + '" aria-label="Wishlist" data-wish="' + p.id + '">' +
        '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.6-7 9-7 9Z"/></svg></button>' +
        '<div class="quick"><button type="button" data-open="' + p.id + '">' + t('card.detail') + '</button>' +
        (p.soldout ? '<button type="button" disabled>' + t('ms.soldoutChip') + '</button>' : '<button type="button" data-add="' + p.id + '">' + t('card.add') + '</button>') + '</div>' +
        '</div>' +
        '<div class="body">' +
        '<div class="purity"><span class="sq ' + (p.purity === '24' ? 'g24' : p.purity === '18' ? 'g18' : p.purity === '14' ? 'g14' : 'dia') + '"></span>' +
        purityLabel(p) + ' · ' + t('card.don', { d: fmtG(don), g: fmtG(p.weight) }) + '</div>' +
        '<h3>' + pname(p) + '</h3>' +
        '<div class="prices">' +
        '<div class="price"><span class="now">' + fmt(pr.b2c) + '</span>' + (pr.off > 0 ? '<span class="was">' + fmt(pr.was) + '</span><span class="off">-' + pr.off + '%</span>' : '') + '</div>' +
        '<div class="rate"><span class="star">★★★★★</span><span>' + p.rating.toFixed(1) + ' · ' + t('card.reviews', { n: p.reviews }) + '</span></div>' +
        '</div>' +
        '<div class="b2brow">' + t('card.b2b') + ' <b>' + fmt(pr.b2b) + '</b> · ' + pr.rate + '%</div>' +
        '</div></article>';
    }).join('');
  }

  /* ---------- detail ---------- */
  function openDetail(id) {
    var p = CATALOG.filter(function (x) { return x.id === id; })[0];
    if (!p || p.hidden) return;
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
    $('#detailTitle').textContent = 'MEMBERS GOLD';
    var colors = p.colors.map(function (c) {
      return '<button class="opt" type="button" data-dcolor="' + c + '" aria-pressed="' + (state.detailColor === c) + '">' +
        '<span class="sw ' + c + '"></span>' + colorName(c) + '</button>';
    }).join('') || '';
    var sizes = p.sizes.map(function (s) {
      return '<button class="opt" type="button" data-dsize="' + s + '" aria-pressed="' + (state.detailSize === s) + '">' + sizeName(p, s) + '</button>';
    }).join('') || '';
    var badges = (p.badge || []).map(function (b) { return '<span class="chip ' + (b === 'best' ? 'dark' : b === 'new' ? 'green' : b === 'limited' ? 'rose' : 'gold') + '">' + t('badge.' + b) + '</span>'; }).join('');
    if (p.soldout) badges += '<span class="chip rose">' + t('ms.soldoutChip') + '</span>';
    var total = pr.b2c * state.detailQty;
    var refund = refundOf(total);

    $('#detailBody').innerHTML =
      '<div class="dimg"><img src="' + p.img + '" alt="' + pname(p) + '">' +
      '<div class="chips">' + badges + '<span class="chip line" style="background:rgba(255,255,255,.92)">' + t(p.soldout ? 'ms.soldoutChip' : 'detail.stock') + '</span></div></div>' +
      '<h2>' + pname(p) + '</h2>' +
      '<div class="spec"><span class="chip line">' + purityLabel(p) + '</span>' +
      '<span class="chip line">' + fmtG(p.weight) + 'g · ' + fmtG(p.weight / 3.75) + t('calc.don') + '</span>' +
      '<span class="chip line">★ ' + p.rating.toFixed(1) + ' (' + p.reviews + ')</span></div>' +
      '<p style="font-size:12px;color:var(--muted);margin:0 0 10px;line-height:1.6">' + pdesc(p) + '</p>' +
      '<div class="dprices"><span class="now">' + fmt(pr.b2c) + '</span>' + (pr.off > 0 ? '<span class="was">' + fmt(pr.was) + '</span><span class="off">-' + pr.off + '%</span>' : '') + '</div>' +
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
      '<div class="cta"><button class="btn btn-ghost" type="button" id="detailAdd"' + (p.soldout ? ' disabled' : '') + '>' + t('detail.add') + '</button>' +
      '<button class="btn btn-gold" type="button" id="detailBuy"' + (p.soldout ? ' disabled' : '') + '>' + t('detail.buy') + '</button></div>';
  }

  function updateDetailTotal() {
    var el = $('#detailTotal');
    if (el && state.detail) el.textContent = fmt(priceOf(state.detail).b2c * state.detailQty);
  }

  /* ---------- cart ---------- */
  function cartKey(it) { return it.id + '|' + it.color + '|' + it.size; }
  function addToCart(p, color, size, qty) {
    if (!p || p.hidden) return;
    if (p.soldout) { toast(t('ms.soldoutChip')); return; }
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
      var p = findCat(c.id);
      return { item: c, p: p, price: p ? priceOf(p).b2c : 0 };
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
    if (!on) {
      state.pendingMaster = false;
      var md = $('#masterDrawer');
      if (md && md.classList.contains('open')) closeAll();
    }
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
      if (state.pendingMaster) {
        setTimeout(function () { openMaster(); }, 320);
        return true;
      }
      var b = $('#b2b');
      if (b && state.detail === null) setTimeout(function () { b.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 200);
      return true;
    }
    toast(t('toast.codeBad'));
    return false;
  }

  /* ---------- bulk order ---------- */
  function bulkRow() {
    var p = CATALOG.filter(function (x) { return x.id === $('#bulkProduct').value; })[0] || CATALOG[0];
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
      '[MEMBERS GOLD B2B 발주서] (데모)',
      '상호: ' + biz + ' / 사업자번호: ' + no,
      '연락처: ' + phone,
      '상품: ' + pname(r.p) + ' (' + purityLabel(r.p) + ', ' + fmtG(r.p.weight) + 'g)',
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
      '<div class="phead"><div><h1>MEMBERS GOLD</h1>' +
      '<div style="font-size:11px;letter-spacing:.18em;color:#8C6A33">WHOLESALE ORDER · MEMBERS GOLD ATELIER</div></div>' +
      '<div style="text-align:right;font-size:11px;line-height:1.7">발주번호 <b>' + no2 + '</b><br>' + today + '<br>데모 문서</div></div>' +
      '<table><tbody>' +
      '<tr><th style="width:120px">상호</th><td>' + biz + '</td><th style="width:110px">사업자번호</th><td>' + no + '</td></tr>' +
      '<tr><th>연락처</th><td>' + phone + '</td><th>결제조건</th><td>입금 확인 후 출고</td></tr>' +
      '</tbody></table>' +
      '<table><thead><tr><th>상품</th><th>함량</th><th>중량</th><th>수량</th><th>단가</th><th>금액</th></tr></thead><tbody>' +
      '<tr><td>' + escapeHtml(pname(r.p)) + '</td><td>' + purityLabel(r.p) + '</td><td>' + fmtG(r.p.weight) + 'g</td><td>' + r.qty + '</td><td>' + fmt(r.unit) + '</td><td>' + fmt(r.unit * r.qty) + '</td></tr>' +
      '</tbody></table>' +
      '<div class="tot">합계 (VAT 별도): ' + fmt(r.unit * r.qty) + '</div>' +
      '<div style="font-size:12px;margin-top:8px">요청사항: ' + memo + '</div>' +
      '<div class="note">본 발주서는 MEMBERS GOLD 데모 화면에서 생성된 예시 문서이며, 실제 주문·결제·출고가 이루어지지 않습니다. 표시 단가는 데모 금시세 기준입니다.<br>MEMBERS GOLD 멤버스 골드 · Seoul Jongno · B2B Desk</div>' +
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
    var list = CATALOG.filter(function (p) { return !p.hidden; });
    sel.innerHTML = list.map(function (p) {
      return '<option value="' + p.id + '">' + purityLabel(p) + ' · ' + escapeHtml(pname(p)) + (p.soldout ? ' (' + t('ms.soldoutChip') + ')' : '') + '</option>';
    }).join('');
    if (keep && list.some(function (p) { return p.id === keep; })) sel.value = keep;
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
    $$('.drawer.open').forEach(function (d) { d.classList.remove('open'); });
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
        if ($('#masterDrawer').classList.contains('open')) {
          renderMsList(); renderMsPhoto(); updateWeightHint(); updateAutoHint();
          $('#msSubmit').textContent = t(state.msEditId ? 'ms.save' : 'ms.submit');
        }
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
        var p = findCat(el.getAttribute('data-add'));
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

    /* ---- product master ---- */
    ['#masterFab', '#masterHeaderBtn', '#masterCardBtn'].forEach(function (sel) {
      var b = $(sel);
      if (b) b.addEventListener('click', openMaster);
    });
    $('#masterLockBtn').addEventListener('click', function () { setB2B(false); closeAll(); });
    $('#masterDrawer').addEventListener('click', function (e) {
      var img = e.target.closest('[data-msimg]');
      if (img) { state.msImg = img.getAttribute('data-msimg'); renderMsPhoto(); return; }
      var tab = e.target.closest('[data-mstab]');
      if (tab) { setMsTab(tab.getAttribute('data-mstab')); return; }
      var eb = e.target.closest('[data-msedit]');
      if (eb) { var p = findCat(eb.getAttribute('data-msedit')); if (p) fillMsForm(p); return; }
      var vb = e.target.closest('[data-msvis]');
      if (vb) { toggleHidden(vb.getAttribute('data-msvis')); return; }
      var sb = e.target.closest('[data-mssold]');
      if (sb) { toggleSold(sb.getAttribute('data-mssold')); return; }
      var db = e.target.closest('[data-msdel]');
      if (db) { deleteProduct(db.getAttribute('data-msdel')); return; }
      if (e.target.closest('#msPhotoClear')) { state.msImg = ''; renderMsPhoto(); return; }
    });
    $('#masterDrawer').addEventListener('change', function (e) {
      var inp = e.target.closest('.mchk input');
      if (inp) syncMchk(inp);
    });
    $('#msForm').addEventListener('submit', saveMsForm);
    $('#msAuto').addEventListener('click', function () { autoPrice(); });
    ['msWeight', 'msPurity', 'msLabor'].forEach(function (id) {
      $('#' + id).addEventListener('input', updateWeightHint);
      $('#' + id).addEventListener('change', updateWeightHint);
    });
    ['msB2C', 'msWas', 'msB2B', 'msLabor'].forEach(function (id) {
      $('#' + id).addEventListener('input', moneyInput);
    });
    $('#msLabor').addEventListener('input', updateAutoHint);
    $('#msWeightUnit').addEventListener('change', updateWeightHint);
    $('#msPhotoFile').addEventListener('change', function () { handlePhoto(this.files && this.files[0]); this.value = ''; });
    $('#msSearch').addEventListener('input', renderMsList);
    $('#msFilter').addEventListener('change', renderMsList);
    $('#msReset').addEventListener('click', resetMaster);
    $('#msCancelEdit').addEventListener('click', function () { resetMsForm(); setMsTab('list'); });
    window.addEventListener('hashchange', function () {
      if (location.hash.replace('#', '') === 'master') openMaster();
    });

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
    loadCatalog();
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
    if (location.hash.replace('#', '') === 'master') setTimeout(openMaster, 400);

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
