/*
  MAN TO MAN Korea / MEMBERS Tour — proprietary file: pp-tools.js
  © 2026 MAN TO MAN Korea · MEMBERS Tour. All rights reserved.
  https://mantomankorea.com/rights.html

  AI 통역 · AI 맞춤 설계 · 단체 견적 · 택스리펀드 · 긴급 SOS (2026-12-17)
  · 두 사이트(mantomankorea.com · memberstourkorea.com) 공통 파일입니다.
    사이트 구분은 window.PP_SITE ('mm' | 'mt') 또는 호스트 이름으로 판단합니다.
  · 화면 왼쪽 아래 도구 두 개(통역 · AI 맞춤 설계)를 띄우고,
    Korea Pass·World Pass 안에서도 같은 화면을 엽니다(PPTOOLS.translator / PPTOOLS.planner).
  · 통역: 고른 언어 ↔ 한국어 18문장 · 듣기(기기 TTS) · 크게 보기 · 상황 검색
  · 맞춤 설계: 국내/해외 · 도시 · 기간 · 스타일 → 일자별 일정 + 실제 상품 「내 예약 담기」/Mtalk 상담 전달
  · 상품·장바구니는 사이트의 MTA_BOOK(통합 장바구니)만 사용합니다. 결제는 하지 않습니다.
*/
(function () {
  'use strict';
  if (window.PPTOOLS && window.PPTOOLS.v === '20261217b') return;

  var D = window.PP_TOOLS_DATA;
  if (!D) return;

  var SITE = window.PP_SITE || (/mantomankorea/.test(location.hostname) ? 'mm' : 'mt');
  var LS_LANG = 'pp_tr_lang';
  var LS_PLAN = 'pp_plan_v1';

  var S = {
    lang: 'ko',           /* 화면(사이트) 언어 — 통역 대상 언어의 기본값이 됩니다 */
    pick: 'en',           /* 통역에서 고른 상대 언어 */
    cat: 'all',
    q: '',
    idx: 0,
    mode: 'in',           /* in: 방한 인바운드 · out: 해외 아웃바운드 */
    open: '',             /* '' | 'tr' | 'pl' */
    full: false,
    plan: { mode: 'in', dest: 'seoul', dur: 2, style: 'kcul', pax: 2 },
    /* 2026-12-17 — 단체·워크숍 간편 견적 · 택스리펀드 · 긴급 SOS */
    qt: { brand: '', area: 'jeju', os: 'japan', dur: 2, pax: 20, per: '' },
    qdoc: false,
    tax: { amt: 300000 },
    sos: { mode: 'in' },
    built: null,          /* 만들어진 일정 */
    busy: false
  };

  /* ---------------------------------------------------------- 작은 도구 */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function siteLang() {
    var lg = '';
    try { if (window.MM_I18N && typeof window.MM_I18N.lang === 'function') lg = window.MM_I18N.lang(); } catch (e) { }
    if (!lg) { try { lg = localStorage.getItem('mm_lang') || ''; } catch (e) { } }
    if (!lg) { try { lg = document.documentElement.getAttribute('lang') || ''; } catch (e) { } }
    if (lg === 'zh-Hant' || lg === 'zh-TW') lg = 'zh-TW';
    if (lg && lg.indexOf('zh') === 0) lg = /TW|HK|Hant/i.test(lg) ? 'zh-TW' : 'zh';
    lg = String(lg).split('-')[0] === 'zh' ? String(lg) : String(lg).split('-')[0];
    return D.LANGS.indexOf(lg) >= 0 ? lg : 'ko';
  }
  /* 화면 문구 — 없는 언어는 영어, 그것도 없으면 한국어 */
  function t(k) {
    var row = D.I[k];
    if (!row) return k;
    return row[S.lang] || row.en || row.ko || k;
  }
  function nl(o) {
    if (!o) return '';
    return o[S.lang] || o.en || o.ko || '';
  }
  function catLabel(k) {
    for (var i = 0; i < D.CATS.length; i++) if (D.CATS[i].k === k) return nl(D.CATS[i].l);
    return '';
  }
  function money(n) {
    n = Number(n) || 0;
    return n.toLocaleString('ko-KR');
  }
  var toastEl = null, toastT = 0;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'pt-toast';
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('on'); }, 2400);
  }

  /* ------------------------------------------------------------- 음성(TTS) */
  var voiceCache = null;
  function voices() {
    try {
      if (!voiceCache) voiceCache = window.speechSynthesis.getVoices() || [];
      if (!voiceCache.length) voiceCache = window.speechSynthesis.getVoices() || [];
    } catch (e) { voiceCache = []; }
    return voiceCache;
  }
  function speak(text, lang) {
    text = String(text || '').trim();
    if (!text) return;
    if (!('speechSynthesis' in window)) { toast(t('tr.tts')); return; }
    var code = D.TTS[lang] || 'en-US';
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = code;
      u.rate = lang === 'ko' ? 0.96 : 0.92;
      var list = voices(), hit = null, base = code.split('-')[0].toLowerCase();
      for (var i = 0; i < list.length; i++) {
        var vl = String(list[i].lang || '').replace('_', '-').toLowerCase();
        if (vl === code.toLowerCase()) { hit = list[i]; break; }
        if (!hit && vl.split('-')[0] === base) hit = list[i];
      }
      if (hit) u.voice = hit;
      u.onerror = function () { };
      window.speechSynthesis.speak(u);
      /* 소리가 실제로 안 나는 기기는 첫 발화가 바로 끝납니다 — 안내만 남깁니다 */
      setTimeout(function () {
        try { if (!window.speechSynthesis.speaking && !window.speechSynthesis.pending) { /* 조용히 */ } } catch (e) { }
      }, 1200);
    } catch (e) { toast(t('tr.tts')); }
  }

  /* ------------------------------------------------------------- 상태 저장 */
  function savePick() { try { localStorage.setItem(LS_LANG, S.pick); } catch (e) { } }
  function loadPick() {
    try {
      var v = localStorage.getItem(LS_LANG);
      if (v && D.LANGS.indexOf(v) >= 0 && v !== 'ko') S.pick = v;
      else if (S.lang !== 'ko') S.pick = S.lang;
    } catch (e) { if (S.lang !== 'ko') S.pick = S.lang; }
    if (S.pick === 'ko') S.pick = 'en';
  }

  /* --------------------------------------------------------------- 껍데기 */
  function ensureShell() {
    if (document.getElementById('ptScrim')) return;
    var scrim = document.createElement('div');
    scrim.className = 'pt-scrim';
    scrim.id = 'ptScrim';
    scrim.innerHTML = '<div class="pt-sheet" id="ptSheet" role="dialog" aria-modal="true"></div>';
    document.body.appendChild(scrim);

    var full = document.createElement('div');
    full.className = 'pt-full';
    full.id = 'ptFull';
    document.body.appendChild(full);

    scrim.addEventListener('click', function (e) {
      if (e.target && e.target.id === 'ptScrim') close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' || e.keyCode === 27) {
        if (S.full) { S.full = false; paintFull(); return; }
        if (S.open) close();
      }
    });
  }

  function ensureDock() {
    if (document.getElementById('ptDock')) return;
    var d = document.createElement('div');
    d.className = 'pt-dock';
    d.id = 'ptDock';
    d.innerHTML =
      '<button type="button" class="pt-fab" data-pt-open="tr" aria-label="' + esc(t('dock.tr')) + '">' +
      '<i aria-hidden="true">🗣</i><span data-pt-lbl="tr"></span></button>' +
      '<button type="button" class="pt-fab plan" data-pt-open="pl" aria-label="' + esc(t('dock.pl')) + '">' +
      '<i aria-hidden="true">✨</i><span data-pt-lbl="pl"></span></button>';
    document.body.appendChild(d);
    d.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-pt-open]') : null;
      if (!b) return;
      var k = b.getAttribute('data-pt-open');
      if (k === 'tr') openTranslator({ mode: guessMode() });
      else openPlanner({ mode: guessMode() });
    });
  }
  /* 패스 안에 같은 도구 줄(.pp-tools)이 보이면 플로팅 도구를 숨겨 겹침·중복을 없앱니다 */
  function watchPass() {
    var raf = 0;
    function check() {
      raf = 0;
      var d = document.getElementById('ptDock');
      if (!d) return;
      var bands = document.querySelectorAll('.pp-wrap, .pp-tools');
      var hide = false, vh = window.innerHeight || 800;
      for (var i = 0; i < bands.length; i++) {
        var r = bands[i].getBoundingClientRect();
        if (r.height && r.bottom > 70 && r.top < vh - 30) { hide = true; break; }
      }
      if (d.classList.contains('off') !== hide) d.classList.toggle('off', hide);
    }
    function kick() { if (!raf) { try { raf = requestAnimationFrame(check); } catch (e) { check(); } } }
    window.addEventListener('scroll', kick, true);
    window.addEventListener('resize', kick);
    setInterval(check, 900);
    check();
  }

  function paintDockLabels() {
    var a = document.querySelector('[data-pt-lbl="tr"]');
    var b = document.querySelector('[data-pt-lbl="pl"]');
    if (a) a.textContent = t('dock.tr');
    if (b) b.textContent = t('dock.pl');
  }
  /* 지금 보고 있는 화면이 인바운드인지 아웃바운드인지 — 한국어 화면이면 인바운드가 기본 */
  function guessMode() {
    function vis(el) {
      try { return !!(el && (el.offsetWidth || el.offsetHeight || el.getClientRects().length)); } catch (e) { return false; }
    }
    try {
      var k = document.getElementById('ppKorea'), w = document.getElementById('ppWorld');
      if (vis(k) && !vis(w)) return 'in';
      if (vis(w) && !vis(k)) return 'out';
      if (!k && !w) {
        if (window.PP && PP.state && PP.state.ctx && PP.state.ctx.kind === 'world') return 'out';
        if (window.PP && PP.state && PP.state.ctx && PP.state.ctx.kind === 'korea') return 'in';
      }
    } catch (e) { }
    return S.lang === 'ko' ? 'out' : 'in';
  }

  function lockBody(on) {
    try {
      if (on) {
        if (!document.body.getAttribute('data-pt-lock')) {
          document.body.setAttribute('data-pt-lock', document.body.style.overflow || ' ');
          document.body.style.overflow = 'hidden';
        }
      } else {
        var prev = document.body.getAttribute('data-pt-lock');
        if (prev != null) {
          document.body.style.overflow = prev === ' ' ? '' : prev;
          document.body.removeAttribute('data-pt-lock');
        }
      }
    } catch (e) { }
  }

  /* ------------------------------------------------------------ 통역 화면 */
  function phraseList() {
    var q = String(S.q || '').trim().toLowerCase();
    return D.PHRASES.map(function (p, i) { return { p: p, i: i }; }).filter(function (x) {
      var p = x.p;
      if (S.cat !== 'all' && p.c !== S.cat) return false;
      if (!q) return true;
      var hay = [p.ko, p.rm, p.t.en, p.t[S.pick] || '', p.t.ko || '', catLabel(p.c)].join(' ').toLowerCase();
      return hay.indexOf(q) >= 0;
    });
  }
  function cur() {
    var p = D.PHRASES[S.idx] || D.PHRASES[0];
    return { ko: p.ko, rm: p.rm, for: p.t[S.pick] || p.t.en || p.ko, c: p.c, idx: S.idx };
  }

  function faceHTML() {
    var c = cur();
    var mine = D.LNAME[S.pick] || 'English';
    if (S.mode === 'out') {
      return '<div class="pt-face">' +
        '<div class="pt-face-top"><p class="pt-f-l">' + esc(t('tr.ko')) + '</p>' +
        '<p class="pt-f-t">' + esc(c.ko) + '</p></div>' +
        '<div class="pt-face-bot"><p class="pt-f-l">' + esc(mine) + ' · ' + esc(t('tr.showHint')) + '</p>' +
        '<p class="pt-f-t">' + esc(c.for) + '</p></div></div>';
    }
    return '<div class="pt-face">' +
      '<div class="pt-face-top"><p class="pt-f-l">' + esc(t('tr.mine')) + ' · ' + esc(mine) + '</p>' +
      '<p class="pt-f-t">' + esc(c.for) + '</p></div>' +
      '<div class="pt-face-bot"><p class="pt-f-l">' + esc(t('tr.ko')) + ' · ' + esc(t('tr.showHint')) + '</p>' +
      '<p class="pt-f-t">' + esc(c.ko) + '</p></div></div>';
  }

  function cardHTML(p, i) {
    var forTxt = p.t[S.pick] || p.t.en || p.ko;
    return '<div class="pt-card" data-pt-card="' + i + '">' +
      '<div class="pt-card-h"><span class="pt-cat">' + esc(catLabel(p.c)) + '</span></div>' +
      '<p class="pt-ko">' + esc(p.ko) + '</p>' +
      '<p class="pt-for">' + esc(forTxt) + '</p>' +
      '<p class="pt-rm"><b>' + esc(t('tr.roman')) + '</b> · ' + esc(p.rm) + '</p>' +
      '<div class="pt-but">' +
      '<button type="button" class="pt-btn ko" data-pt-speak="ko" data-pt-i="' + i + '">🔊 ' + esc(t('tr.ko')) + '</button>' +
      '<button type="button" class="pt-btn mine" data-pt-speak="mine" data-pt-i="' + i + '">🔊 ' + esc(D.LNAME[S.pick] || '') + '</button>' +
      '<button type="button" class="pt-btn big" data-pt-big="' + i + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px;flex:none"><path d="M9 3H3v6M15 3h6v6M15 21h6v-6M9 21H3v-6"/></svg> ' + esc(t('tr.big')) + '</button>' +
      '</div></div>';
  }

  function trHTML() {
    var LC = { en: 'EN', zh: '简', 'zh-TW': '繁', ja: '日', ru: 'RU', es: 'ES', vi: 'VI', th: 'TH', id: 'ID', fr: 'FR', de: 'DE', ar: 'AR', hi: 'HI' };
    var langs = D.LANGS.filter(function (l) { return l !== 'ko'; }).map(function (l) {
      return '<button type="button" class="pt-lang' + (l === S.pick ? ' on' : '') + '" data-pt-lang="' + l + '">' +
        '<span class="pt-langc" aria-hidden="true">' + (LC[l] || l.toUpperCase()) + '</span>' + esc(D.LNAME[l]) + '</button>';
    }).join('');
    var cats = D.CATS.map(function (c) {
      return '<button type="button" class="pt-chip' + (c.k === S.cat ? ' on' : '') + '" data-pt-cat="' + c.k + '">' +
        esc(nl(c.l)) + '</button>';
    }).join('');
    var list = phraseList();
    var cards = list.length ? list.map(function (x) { return cardHTML(x.p, x.i); }).join('')
      : '<p class="pt-empty">' + esc(t('tr.none')) + '</p>';
    return '' +
      '<div class="pt-head">' +
      '<span class="pt-ico" aria-hidden="true">🗣</span>' +
      '<span class="pt-ht"><b>' + esc(t('tr.title')) + '</b><small>' + esc(t('tr.sub')) + '</small></span>' +
      '<button type="button" class="pt-x" data-pt-close aria-label="' + esc(t('tr.close')) + '">✕</button>' +
      '</div>' +
      '<div class="pt-body">' +
      '<div class="pt-lab">' + esc(t('tr.mine')) + '</div>' +
      '<div class="pt-langs" role="group" aria-label="' + esc(t('tr.mine')) + '">' + langs + '</div>' +
      faceHTML() +
      '<p class="pt-note">' + esc(S.mode === 'out' ? t('tr.hintOut') : t('tr.hintIn')) + '</p>' +
      '<div class="pt-search">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>' +
      '<input type="search" id="ptQ" autocomplete="off" inputmode="search" placeholder="' + esc(t('tr.search')) + '" value="' + esc(S.q) + '">' +
      '</div>' +
      '<div class="pt-chips" role="group">' + cats + '</div>' +
      cards +
      '<button type="button" class="pt-go ghost" data-pt-ask>💬 ' + esc(t('tr.ask')) + '</button>' +
      '<p class="pt-note" style="text-align:center;margin-top:10px">' + esc(t('tr.tts')) + '</p>' +
      '</div>';
  }

  function paintFull() {
    var host = document.getElementById('ptFull');
    if (!host) return;
    if (!S.full) { host.classList.remove('on'); host.innerHTML = ''; return; }
    var c = cur();
    var mine = D.LNAME[S.pick] || '';
    host.classList.add('on');
    host.innerHTML = '<div class="pt-full-top"><b>' + esc(mine) + ' ↔ ' + esc(t('tr.ko')) + '</b>' +
      '<button type="button" class="pt-x" data-pt-full-close aria-label="' + esc(t('tr.close')) + '">✕</button></div>' +
      '<div class="pt-full-body">' +
      '<p class="pt-fbig">' + esc(c.ko) + '</p>' +
      '<p class="pt-ffor">' + esc(c.for) + '</p>' +
      '<p class="pt-frm"><b>' + esc(t('tr.roman')) + '</b> · ' + esc(c.rm) + '</p>' +
      '</div>' +
      '<div class="pt-full-foot">' +
      '<button type="button" class="pt-btn ko" data-pt-speak="ko" data-pt-i="' + c.idx + '">🔊 ' + esc(t('tr.ko')) + '</button>' +
      '<button type="button" class="pt-btn mine" data-pt-speak="mine" data-pt-i="' + c.idx + '">🔊 ' + esc(mine) + '</button>' +
      '</div>';
  }

  /* ------------------------------------------------------- 맞춤 설계 화면 */
  function dests() { return S.plan.mode === 'out' ? D.DEST_OUT : D.DEST_IN; }
  function styles() { return S.plan.mode === 'out' ? D.STYLE_OUT : D.STYLE_IN; }
  function durInfo() {
    for (var i = 0; i < D.DUR.length; i++) if (D.DUR[i].d === S.plan.dur) return D.DUR[i];
    return D.DUR[2];
  }

  function destOptions() {
    var key = S.plan.mode === 'out' ? 'out' : 'in';
    var order = key === 'out'
      ? ['japan', 'vietnam', 'thailand', 'china', 'taiwan', 'europe', 'america', 'oceania', 'africa']
      : ['seoul', 'busan', 'gyeongju', 'jeju', 'gangwon', 'incheon'];
    var src = dests();
    return order.filter(function (k) { return src[k]; }).map(function (k) {
      return '<button type="button" class="pt-chip' + (k === S.plan.dest ? ' on' : '') + '" data-pt-dest="' + k + '">' +
        esc(nl(src[k].nm)) + '</button>';
    }).join('');
  }
  function styleOptions() {
    var src = styles();
    var order = S.plan.mode === 'out' ? ['free', 'pack', 'golf', 'honeymoon', 'biz'] : ['free', 'pack', 'medical', 'kcul', 'golf', 'biz'];
    return order.filter(function (k) { return src[k]; }).map(function (k) {
      return '<button type="button" class="pt-chip' + (k === S.plan.style ? ' on' : '') + '" data-pt-style="' + k + '">' +
        esc(nl(src[k].nm)) + '</button>';
    }).join('');
  }
  function durOptions() {
    return D.DUR.map(function (d) {
      return '<button type="button" class="pt-chip' + (d.d === S.plan.dur ? ' on' : '') + '" data-pt-dur="' + d.d + '">' +
        esc(nl(d.l)) + '</button>';
    }).join('');
  }

  function plannerFormHTML() {
    return '' +
      '<div class="pt-lab">' + esc(S.plan.mode === 'out' ? t('tr.hintOut') : t('tr.hintIn')) + '</div>' +
      '<div class="pt-chips" role="group">' +
      '<button type="button" class="pt-chip' + (S.plan.mode === 'in' ? ' on' : '') + '" data-pt-mode="in">🇰🇷 ' + esc(t('pl.title')) + ' · IN</button>' +
      '<button type="button" class="pt-chip' + (S.plan.mode === 'out' ? ' on' : '') + '" data-pt-mode="out">✈️ ' + esc(t('pl.title')) + ' · OUT</button>' +
      '</div>' +
      '<div class="pt-lab">' + esc(t('pl.city')) + '</div>' +
      '<div class="pt-chips" role="group">' + destOptions() + '</div>' +
      '<div class="pt-lab">' + esc(t('pl.days')) + '</div>' +
      '<div class="pt-chips" role="group">' + durOptions() + '</div>' +
      '<div class="pt-lab">' + esc(t('pl.style')) + '</div>' +
      '<div class="pt-chips" role="group">' + styleOptions() + '</div>' +
      '<div class="pt-lab">' + esc(t('pl.pax')) + '</div>' +
      '<div class="pt-row"><span class="pt-step">' +
      '<button type="button" data-pt-pax="-1" aria-label="minus">−</button>' +
      '<b>' + S.plan.pax + '</b>' +
      '<button type="button" data-pt-pax="1" aria-label="plus">+</button></span></div>' +
      '<button type="button" class="pt-go" data-pt-build>✨ ' + esc(t('pl.go')) + '</button>';
  }

  /* ------------------------------------------------------------ 일정 생성 */
  var STYLE_KW = {
    pack: ['패키지', '가이드', '전용차량', 'Package', 'guided'],
    medical: ['의료', '뷰티', '클리닉', '성형', '피부', 'Medical', 'beauty'],
    kcul: ['K-컬처', 'K컬처', '케이팝', 'K팝', 'K-POP', '한복', '클래스', '체험', 'K-culture'],
    golf: ['골프', 'Golf', '라운드', '18홀'],
    biz: ['MICE', '기업', '인센티브', '세미나', '출장', 'Business'],
    honeymoon: ['허니문', '리조트', '하와이', 'Honeymoon'],
    free: ['자유', 'Free']
  };

  function catalog() {
    try {
      if (typeof window.MTA_BOOK_CATALOG === 'function') {
        var r = window.MTA_BOOK_CATALOG();
        return Array.isArray(r) ? r : [];
      }
    } catch (e) { }
    return [];
  }
  function matchProducts(destKey, styleKey, n) {
    var list = catalog();
    if (!list.length) return [];
    var kw = (D.MATCH && D.MATCH[destKey]) || [];
    var st = STYLE_KW[styleKey] || [];
    var scored = [];
    for (var i = 0; i < list.length; i++) {
      var it = list[i];
      var hay = [it.title, it.titleEn, it.region, it.sub, it.tags, it.code].join(' ');
      var s = 0, j;
      for (j = 0; j < kw.length; j++) if (kw[j] && hay.indexOf(kw[j]) >= 0) { s += 10; break; }
      for (j = 0; j < st.length; j++) if (st[j] && hay.indexOf(st[j]) >= 0) { s += 6; break; }
      if (Number(it.price) > 0) s += 2;
      if (!it.title) continue;
      if (s > 2) scored.push({ s: s, it: it });
    }
    scored.sort(function (a, b) { return b.s - a.s; });
    var out = [], seen = {};
    for (var k = 0; k < scored.length && out.length < (n || 4); k++) {
      var id = scored[k].it.id || scored[k].it.code || scored[k].it.title;
      if (seen[id]) continue;
      seen[id] = 1;
      out.push(scored[k].it);
    }
    return out;
  }

  function buildPlan() {
    var mode = S.plan.mode;
    var destKey = dests()[S.plan.dest] ? S.plan.dest : Object.keys(dests())[0];
    var src = dests()[destKey];
    if (!src) return null;
    var styleKey = styles()[S.plan.style] ? S.plan.style : 'free';
    var st = styles()[styleKey];
    var dur = durInfo();
    var nights = dur.n, days = dur.d;
    var days_ = [];
    var tmpl = src.days || [];

    for (var d = 1; d <= days; d++) {
      var block;
      if (d === 1 && nights > 0) {
        /* 첫날 — 도착 */
        var arrive = mode === 'out'
          ? { t: '13:00', n: { ko: '공항 도착 · 입국', en: 'Airport arrival' }, k: 'flight' }
          : { t: '14:00', n: { ko: '인천공항 도착 · 입국', en: 'Arrive Incheon Airport' }, k: 'flight' };
        var d1 = [
          arrive,
          { t: mode === 'out' ? '15:30' : '16:00', n: mode === 'out'
              ? { ko: '공항 → 호텔 이동', en: 'Airport to hotel transfer' }
              : { ko: '공항철도·리무진으로 서울', en: 'AREX or limousine to Seoul' }, k: 'move' },
          { t: '18:00', n: { ko: '호텔 체크인 · 짐 정리', en: 'Hotel check-in' }, k: 'stay' }
        ];
        /* 1박2일처럼 짧으면 스타일 하루를 첫날 저녁에 넣습니다(둘째 날은 출발뿐) */
        if (days === 2 && st && st.add && st.add[0]) {
          d1.push({ t: '18:40', n: st.add[0].n, k: st.add[0].k });
        }
        d1.push({ t: '19:40', n: { ko: '첫 저녁 · 주변 산책', en: 'First dinner and a walk nearby' }, k: 'meal' });
        block = { th: { ko: '도착', en: 'Arrival' }, it: d1 };
      } else if (d === days && nights > 0) {
        block = { th: { ko: '출발', en: 'Departure' }, it: [
          { t: '08:30', n: { ko: '조식 · 체크아웃', en: 'Breakfast and check-out' }, k: 'meal' },
          { t: mode === 'out' ? '10:30' : '11:00', n: { ko: '공항으로 이동', en: 'Transfer to the airport' }, k: 'move' },
          { t: mode === 'out' ? '13:00' : '13:30', n: { ko: '출국 수속 · 면세점', en: 'Departure formalities and duty free' }, k: 'shop' },
          { t: mode === 'out' ? '15:30' : '16:00', n: { ko: '출발', en: 'Departure' }, k: 'flight' }
        ] };
      } else {
        /* 해외 템플릿의 첫 장은 「도착일」이라 중간 날은 한 칸 뒤부터 씁니다 */
        var span = Math.max(1, tmpl.length);
        var tplIdx = (mode === 'out' && tmpl.length > 1) ? ((d - 1) % span) : ((d - 2) % span);
        var tpl = tmpl[tplIdx] || tmpl[0];
        block = { th: tpl.th, it: tpl.it.slice() };
        if (d === 2 && st && st.add && st.add.length) {
          /* 스타일 하루는 첫 자유일(둘째 날) 일정에 끼워 넣습니다 */
          block.it = block.it.concat(st.add);
          block.it.sort(function (a, b) { return String(a.t).localeCompare(String(b.t)); });
        }
      }
      days_.push(block);
    }

    var prods = matchProducts(destKey, styleKey, 4);
    return {
      mode: mode, destKey: destKey, dest: src.nm, styleKey: styleKey, style: st ? st.nm : { ko: '', en: '' },
      dur: dur, days_: days_, prods: prods, pax: S.plan.pax,
      lang: S.lang, at: new Date().toISOString()
    };
  }

  function planText(pl) {
    if (!pl) return '';
    var L = [];
    L.push('[AI 맞춤 설계] ' + nl(pl.dest) + ' · ' + nl(pl.dur.l) + ' · ' + nl(pl.style) + ' · ' + pl.pax + ' ' + t('pl.unit'));
    pl.days_.forEach(function (d, i) {
      L.push('');
      L.push(t('pl.day').replace('{n}', i + 1) + ' · ' + nl(d.th));
      d.it.forEach(function (x) { L.push('  ' + x.t + '  ' + nl(x.n)); });
    });
    if (pl.prods && pl.prods.length) {
      L.push('');
      L.push('[' + t('pl.products') + ']');
      pl.prods.forEach(function (p) {
        L.push('  - ' + p.title + (p.price ? ' · ' + money(p.price) + '원' : ' · ' + t('pl.priceAsk')));
      });
    }
    return L.join('\n');
  }

  function planHTML(pl) {
    if (!pl) return '';
    var days = pl.days_.map(function (d, i) {
      var items = d.it.map(function (x) {
        return '<div class="pt-it"><time>' + esc(x.t) + '</time><div class="pt-it-b">' +
          '<p class="pt-it-n">' + esc(nl(x.n)) + '</p>' +
          '<div class="pt-it-k">' + esc(t('tag.' + x.k)) + '</div></div></div>';
      }).join('');
      return '<div class="pt-day"><div class="pt-day-h"><span class="pt-day-n">' +
        esc(t('pl.day').replace('{n}', i + 1)) + '</span><span class="pt-day-t">' + esc(nl(d.th)) + '</span></div>' +
        items + '</div>';
    }).join('');

    var prods = pl.prods && pl.prods.length ? pl.prods.map(function (p, i) {
      return '<div class="pt-prod"><div class="pt-pb"><b>' + esc(p.title) + '</b>' +
        '<span>' + esc(p.sub || p.region || '') + '</span></div>' +
        '<div class="pt-pp"><em>' + (Number(p.price) > 0 ? '₩' + money(p.price) : esc(t('pl.priceAsk'))) + '</em>' +
        (Number(p.price) > 0 ? '<small>' + esc(t('pl.from')) + '</small>' : '') + '</div>' +
        '<button type="button" class="pt-add" data-pt-addp="' + i + '">＋ ' + esc(t('pl.add')) + '</button></div>';
    }).join('') : '<p class="pt-note">' + esc(t('pl.none')) + '</p>';

    return '' +
      '<div class="pt-plan"><div class="pt-plan-h"><b>' + esc(nl(pl.dest)) + '</b>' +
      '<span>' + esc(nl(pl.dur.l)) + ' · ' + esc(nl(pl.style)) + ' · ' + esc(pl.pax + ' ' + t('pl.unit')) + '</span></div>' +
      days + '</div>' +
      '<div class="pt-lab">' + esc(t('pl.products')) + '</div>' + prods +
      '<div class="pt-actions">' +
      '<button type="button" class="pt-btn" data-pt-pl-addall>🧺 ' + esc(t('pl.addAll')) + '</button>' +
      '<button type="button" class="pt-btn mine" data-pt-pl-talk>💬 ' + esc(t('pl.talk')) + '</button>' +
      '<button type="button" class="pt-btn" data-pt-pl-copy>📋 ' + esc(t('pl.copy')) + '</button>' +
      '<button type="button" class="pt-btn" data-pt-pl-again>✎ ' + esc(t('pl.again')) + '</button>' +
      '</div>' +
      '<p class="pt-note">' + esc(t('pl.note')) + '</p>';
  }

  function plHTML() {
    var body = S.built ? planHTML(S.built) : plannerFormHTML();
    return '' +
      '<div class="pt-head">' +
      '<span class="pt-ico" aria-hidden="true">✨</span>' +
      '<span class="pt-ht"><b>' + esc(t('pl.title')) + '</b><small>' + esc(t('pl.sub')) + '</small></span>' +
      '<button type="button" class="pt-x" data-pt-close aria-label="' + esc(t('tr.close')) + '">✕</button>' +
      '</div>' +
      '<div class="pt-body">' + body + '</div>';
  }

  /* ------------------------------------------------------------- 그리기 */

  /* ======================================================================
     2026-12-17 — 실속 3대 기능
     ① 단체·워크숍 간편 견적 : 지역·일정·인원 → 45인승 차량 자동 계산 → 견적서(인쇄/PDF)
     ② 택스리펀드 계산기 & QR 환급 안내
     ③ 24시간 긴급 SOS (국내 1330·112·119·120 / 해외 영사콜센터·주요국 번호)
     ====================================================================== */
  var QT_AREAS = [
    ['jeju', { ko: '제주', en: 'Jeju', zh: '济州', ja: '済州', el: 'Τζέτζου', he: 'צ׳ג׳ו' }],
    ['gangwon', { ko: '강원', en: 'Gangwon', zh: '江原', ja: '江原', el: 'Γκάνγκουον', he: 'קאנגוון' }],
    ['busan', { ko: '부산', en: 'Busan', zh: '釜山', ja: '釜山', el: 'Πουσάν', he: 'פוסאן' }],
    ['gyeongju', { ko: '경주', en: 'Gyeongju', zh: '庆州', ja: '慶州', el: 'Γκιόνγκτζου', he: 'קיונגג׳ו' }],
    ['yeosu', { ko: '여수', en: 'Yeosu', zh: '丽水', ja: '麗水', el: 'Γιόσου', he: 'יוסו' }],
    ['namhae', { ko: '남해', en: 'Namhae', zh: '南海', ja: '南海', el: 'Ναμφέ', he: 'נמהה' }],
    ['seoul', { ko: '서울', en: 'Seoul', zh: '首尔', ja: 'ソウル', el: 'Σεούλ', he: 'סיאול' }]
  ];
  var QT_OS = [
    ['japan', { ko: '일본', en: 'Japan', zh: '日本', ja: '日本', el: 'Ιαπωνία', he: 'יפן' }],
    ['vietnam', { ko: '베트남', en: 'Vietnam', zh: '越南', ja: 'ベトナム', el: 'Βιετνάμ', he: 'וייטנאם' }],
    ['thailand', { ko: '태국', en: 'Thailand', zh: '泰国', ja: 'タイ', el: 'Ταϊλάνδη', he: 'תאילנד' }],
    ['china', { ko: '중국', en: 'China', zh: '中国', ja: '中国', el: 'Κίνα', he: 'סין' }],
    ['taiwan', { ko: '대만', en: 'Taiwan', zh: '台湾', ja: '台湾', el: 'Ταϊβάν', he: 'טאיוואן' }],
    ['europe', { ko: '유럽', en: 'Europe', zh: '欧洲', ja: 'ヨーロッパ', el: 'Ευρώπη', he: 'אירופה' }],
    ['america', { ko: '미주', en: 'Americas', zh: '美洲', ja: '米州', el: 'Αμερική', he: 'אמריקה' }],
    ['sea', { ko: '동남아', en: 'Southeast Asia', zh: '东南亚', ja: '東南アジア', el: 'ΝΑ Ασία', he: 'דרום־מזרח אסיה' }]
  ];
  var QT_DUR = [2, 3, 4];
  function qtL(obj) { return obj ? (obj[S.lang] || obj.en || obj.ko) : ''; }
  function qtAreaName() {
    var a = S.qt.area, i;
    if (a === 'overseas') {
      for (i = 0; i < QT_OS.length; i++) if (QT_OS[i][0] === S.qt.os) return qtL(QT_OS[i][1]);
      return qtL(QT_OS[0][1]);
    }
    for (i = 0; i < QT_AREAS.length; i++) if (QT_AREAS[i][0] === a) return qtL(QT_AREAS[i][1]);
    return qtL(QT_AREAS[0][1]);
  }
  function qtBus(n) { return Math.max(1, Math.ceil((Number(n) || 1) / 45)); }
  function qtDurLabel(d) {
    var n = Number(d) || 2;
    return (n - 1) + '박' + n + '일';
  }
  function qtTotal() {
    var per = Number(String(S.qt.per).replace(/[^0-9]/g, '')) || 0;
    return per * (Number(S.qt.pax) || 1);
  }
  function qtSummary() {
    var pax = Number(S.qt.pax) || 1;
    return (S.qt.brand ? S.qt.brand + ' · ' : '') + qtAreaName() + ' · ' + qtDurLabel(S.qt.dur) + ' · ' + pax + ' ' + t('pl.unit') + ' · ' + t('qt.busN').replace('{n}', qtBus(pax));
  }
  function qtHTML() {
    if (S.qdoc) return qtDocHTML();
    var pax = Number(S.qt.pax) || 1;
    var per = Number(String(S.qt.per).replace(/[^0-9]/g, '')) || 0;
    var total = per * pax;
    var areas = QT_AREAS.map(function (a) {
      return '<button type="button" class="pt-chip' + (S.qt.area === a[0] ? ' on' : '') + '" data-pt-qt-area="' + a[0] + '">' + esc(qtL(a[1])) + '</button>';
    }).join('') +
      '<button type="button" class="pt-chip' + (S.qt.area === 'overseas' ? ' on' : '') + '" data-pt-qt-area="overseas">✈️ ' + esc(t('qt.overseas')) + '</button>';
    var osRow = S.qt.area === 'overseas'
      ? '<div class="pt-chips pt-chips-sub">' + QT_OS.map(function (a) {
          return '<button type="button" class="pt-chip' + (S.qt.os === a[0] ? ' on' : '') + '" data-pt-qt-os="' + a[0] + '">' + esc(qtL(a[1])) + '</button>';
        }).join('') + '</div>'
      : '';
    var durs = QT_DUR.map(function (d) {
      return '<button type="button" class="pt-chip' + (Number(S.qt.dur) === d ? ' on' : '') + '" data-pt-qt-dur="' + d + '">' + esc(qtDurLabel(d)) + '</button>';
    }).join('');
    return '<div class="pt-head"><div class="pt-brand">' +
      '<span class="pt-mark" aria-hidden="true">🧭</span>' +
      '<span class="pt-tt"><b>' + esc(t('qt.title')) + '</b><span>' + esc(t('qt.sub')) + '</span></span></div>' +
      '<button type="button" class="pt-x" data-pt-close aria-label="' + esc(t('tr.close')) + '">✕</button></div>' +
      '<div class="pt-body">' +
      '<div class="pt-lab">' + esc(t('qt.brand')) + '</div>' +
      '<input type="text" class="pt-in" id="ptQtBrand" maxlength="60" value="' + esc(S.qt.brand) + '" placeholder="' + esc(t('qt.brandPh')) + '">' +
      '<div class="pt-lab">' + esc(t('qt.area')) + '</div>' +
      '<div class="pt-chips" role="group">' + areas + '</div>' + osRow +
      '<div class="pt-lab">' + esc(t('qt.dur')) + '</div>' +
      '<div class="pt-chips" role="group">' + durs + '</div>' +
      '<div class="pt-lab">' + esc(t('qt.pax')) + '</div>' +
      '<div class="pt-row"><span class="pt-step">' +
      '<button type="button" data-pt-qt-pax="-5" aria-label="minus 5">−</button>' +
      '<b id="ptQtPax">' + pax + '</b>' +
      '<button type="button" data-pt-qt-pax="5" aria-label="plus 5">+</button></span>' +
      '<span class="pt-bus" id="ptQtBus">' + esc(t('qt.busN').replace('{n}', qtBus(pax))) + '</span></div>' +
      '<p class="pt-busnote" id="ptQtBusNote">' + esc(t('qt.busNote').replace('{n}', pax).replace('{b}', qtBus(pax))) + '</p>' +
      '<div class="pt-lab">' + esc(t('qt.perPrice')) + '</div>' +
      '<input type="text" class="pt-in" id="ptQtPer" inputmode="numeric" maxlength="12" value="' + esc(per ? money(per) : '') + '" placeholder="' + esc(t('qt.perPricePh')) + '">' +
      (total ? '<div class="pt-total"><span>' + esc(t('qt.total')) + '</span><b>' + money(total) + '원</b></div>' : '') +
      '<button type="button" class="pt-go" data-pt-qt-doc>📄 ' + esc(t('qt.doc')) + '</button>' +
      '<button type="button" class="pt-go ghost" data-pt-qt-send>💬 ' + esc(t('qt.talk')) + '</button>' +
      '<p class="pt-note">' + esc(t('qt.note')) + '</p>' +
      '</div>';
  }
  function qtDocHTML() {
    var pax = Number(S.qt.pax) || 1, bus = qtBus(pax);
    var per = Number(String(S.qt.per).replace(/[^0-9]/g, '')) || 0;
    var total = per * pax;
    var d = new Date();
    var ymd = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    var no = 'QT-' + ymd.replace(/-/g, '') + '-' + String(Math.floor(Math.random() * 9000) + 1000);
    var rows = [
      [t('qt.brand'), S.qt.brand || '-'],
      [t('qt.area'), qtAreaName()],
      [t('qt.dur'), qtDurLabel(S.qt.dur) + ' (' + (Number(S.qt.dur) - 1) + '박)'],
      [t('qt.pax'), pax + ' ' + t('pl.unit')],
      [t('qt.coach'), t('qt.busN').replace('{n}', bus)],
      [t('qt.guide'), '1'],
      [t('qt.perPrice'), per ? money(per) + '원' : esc(t('pl.priceAsk'))],
      [t('qt.total'), total ? money(total) + '원' : esc(t('pl.priceAsk'))],
      [t('qt.date'), ymd]
    ];
    S.qdocNo = no;
    return '<div class="pt-head"><div class="pt-brand">' +
      '<span class="pt-mark" aria-hidden="true">📄</span>' +
      '<span class="pt-tt"><b>' + esc(t('qt.title')) + '</b><span>' + esc(t('qt.qNo')) + ' ' + esc(no) + '</span></span></div>' +
      '<button type="button" class="pt-x" data-pt-close aria-label="' + esc(t('tr.close')) + '">✕</button></div>' +
      '<div class="pt-body"><div class="pt-doc" id="ptQuoteDoc">' +
      '<div class="pt-doc-h"><b>MEMBERS TOUR · MAN TO MAN</b><span>' + esc(t('qt.title')) + '</span></div>' +
      '<table class="pt-doc-t">' + rows.map(function (r) {
        return '<tr><th>' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>';
      }).join('') + '</table>' +
      '<p class="pt-doc-n">' + esc(t('qt.note')) + '</p>' +
      '<p class="pt-doc-c">070-7547-5947 · memberstour@kakao.com</p>' +
      '</div>' +
      '<button type="button" class="pt-go" data-pt-qt-print>🖨 ' + esc(t('qt.print')) + '</button>' +
      '<button type="button" class="pt-go ghost" data-pt-qt-copy>⧉ ' + esc(t('qt.copy')) + '</button>' +
      '<button type="button" class="pt-go ghost" data-pt-qt-send>💬 ' + esc(t('qt.talk')) + '</button>' +
      '</div>';
  }
  function qtDocText() {
    var pax = Number(S.qt.pax) || 1, bus = qtBus(pax);
    var per = Number(String(S.qt.per).replace(/[^0-9]/g, '')) || 0;
    return '[' + t('qt.title') + ']\n' +
      t('qt.brand') + ': ' + (S.qt.brand || '-') + '\n' +
      t('qt.area') + ': ' + qtAreaName() + '\n' +
      t('qt.dur') + ': ' + qtDurLabel(S.qt.dur) + '\n' +
      t('qt.pax') + ': ' + pax + ' ' + t('pl.unit') + '\n' +
      t('qt.coach') + ': ' + t('qt.busN').replace('{n}', bus) + '\n' +
      t('qt.perPrice') + ': ' + (per ? money(per) + '원' : t('pl.priceAsk')) + '\n' +
      t('qt.total') + ': ' + (per ? money(per * pax) + '원' : t('pl.priceAsk')) + '\n' +
      'MEMBERS TOUR · 070-7547-5947';
  }
  function qtPrint() {
    var html = '<!doctype html><meta charset="utf-8"><title>' + esc(t('qt.title')) + '</title>' +
      '<style>body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;padding:28px;color:#123}' +
      'h1{font-size:18px;margin:0 0 4px}table{width:100%;border-collapse:collapse;margin-top:14px}' +
      'th,td{border-bottom:1px solid #dfe7e6;padding:9px 4px;text-align:left;font-size:13px}' +
      'th{color:#5a7472;width:34%;font-weight:700}p{font-size:11px;color:#6b8481;line-height:1.6;margin-top:14px}</style>' +
      '<h1>MEMBERS TOUR · MAN TO MAN</h1><div>' + esc(t('qt.title')) + ' · ' + esc(S.qdocNo || '') + '</div>' +
      '<table>' + qtDocText().split('\n').slice(1).map(function (line) {
        var m = line.split(': ');
        return '<tr><th>' + esc(m[0]) + '</th><td>' + esc(m.slice(1).join(': ')) + '</td></tr>';
      }).join('') + '</table><p>' + esc(t('qt.note')) + '</p>';
    try {
      var w = window.open('', '_blank');
      if (w && w.document) { w.document.write(html); w.document.close(); setTimeout(function () { try { w.print(); } catch (e) { } }, 300); return; }
    } catch (e) { }
    /* 팝업이 막히면 견적서를 복사해 두고 안내합니다 */
    copyText(qtDocText());
    toast(t('qt.copied'));
  }
  function copyText(txt) {
    function done() { }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(txt).then(done).catch(fb); }
      else fb();
    } catch (e) { fb(); }
    function fb() {
      try {
        var ta = document.createElement('textarea');
        ta.value = txt; ta.style.position = 'fixed'; ta.style.left = '-9999px';
        document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
      } catch (e) { }
    }
  }
  function qtSend() {
    var pax = Number(S.qt.pax) || 1;
    var memo = qtSummary();
    if (!window.MTA_BOOK) { copyText(qtDocText()); toast(t('qt.copied')); return; }
    try {
      window.MTA_BOOK.add({
        cat: 'ground', code: 'QT-' + S.qt.area + '-' + S.qt.dur + 'D',
        title: t('qt.title') + ' · ' + qtAreaName(),
        sub: qtDurLabel(S.qt.dur) + ' · ' + pax + ' ' + t('pl.unit') + ' · ' + t('qt.busN').replace('{n}', qtBus(pax)),
        price: Number(String(S.qt.per).replace(/[^0-9]/g, '')) || null, pax: pax, qty: 1
      }, true);
      window.MTA_BOOK.open();
      setTimeout(function () {
        var el = document.getElementById('mbkMemo');
        if (el && !el.value) {
          el.value = memo.slice(0, 118);
          el.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }, 260);
      toast(t('qt.sent'));
      close();
    } catch (e) { }
  }

  /* ---- 택스리펀드 계산기 ------------------------------------------------ */
  function taxHTML() {
    var amt = Math.max(0, Number(String(S.tax.amt).replace(/[^0-9]/g, '')) || 0);
    var vat = Math.round(amt * 10 / 110);
    var rate = amt >= 30000 ? 7.3 : 0;
    var refund = Math.round(amt * rate / 100);
    var over = amt > 1000000;
    return '<div class="pt-head"><div class="pt-brand">' +
      '<span class="pt-mark" aria-hidden="true">🧾</span>' +
      '<span class="pt-tt"><b>' + esc(t('tax.title')) + '</b><span>' + esc(t('tax.sub')) + '</span></span></div>' +
      '<button type="button" class="pt-x" data-pt-close aria-label="' + esc(t('tr.close')) + '">✕</button></div>' +
      '<div class="pt-body">' +
      '<div class="pt-lab">' + esc(t('tax.amt')) + '</div>' +
      '<input type="text" class="pt-in" id="ptTaxAmt" inputmode="numeric" maxlength="12" value="' + money(amt) + '" aria-label="' + esc(t('tax.amt')) + '">' +
      '<div class="pt-calc">' +
      '<div class="pt-calc-r"><span>' + esc(t('tax.vat')) + '</span><b>' + money(vat) + '원</b></div>' +
      '<div class="pt-calc-r big"><span>' + esc(t('tax.refund')) + '</span><b id="ptTaxRefund">' + money(refund) + '원</b></div>' +
      '</div>' +
      '<p class="pt-note" id="ptTaxRate">' + esc(t('tax.rate').replace('{r}', rate || 0)) + '</p>' +
      '<div class="pt-info' + (over ? ' warn' : '') + '"><b>⚡ ' + esc(t('tax.instant')) + '</b><p>' + esc(t('tax.instantL')) + '</p></div>' +
      '<div class="pt-info"><b>🛫 ' + esc(t('tax.airport')) + '</b><p>' + esc(t('tax.airportL')) + '</p></div>' +
      '<div class="pt-info qr"><b>📱 ' + esc(t('tax.qr')) + '</b><p>' + esc(t('tax.qrL')) + '</p></div>' +
      '<p class="pt-note">' + esc(t('tax.note')) + '</p>' +
      '</div>';
  }

  /* ---- 24시간 긴급 SOS -------------------------------------------------- */
  var SOS_IN = [
    ['1330', { ko: '관광통역안내 (24시간 · 8개 언어)', en: 'Tourist interpretation (24h · 8 languages)', zh: '旅游翻译咨询（24小时·8种语言）', ja: '観光通訳案内（24時間・8言語）', el: 'Τουριστική διερμηνεία (24/7)', he: 'תרגום לתיירים (24 שעות)' }, '1330'],
    ['112', { ko: '경찰 (범죄·분실)', en: 'Police (crime · lost items)', zh: '警察（犯罪·遗失）', ja: '警察（犯罪・紛失）', el: 'Αστυνομία', he: 'משטרה' }, '112'],
    ['119', { ko: '구급 · 소방 (생명이 위급할 때)', en: 'Ambulance & fire (life-threatening)', zh: '急救·消防（生命危急）', ja: '救急・消防（生命の危険）', el: 'Ασθενοφόρο & πυροσβεστική', he: 'אמבולנס וכיבוי אש' }, '119'],
    ['120', { ko: '서울시 다산콜센터 (외국어 상담)', en: 'Seoul Dasan Call Center (foreign languages)', zh: '首尔市茶山呼叫中心（外语咨询）', ja: 'ソウル市ダサンコールセンター（外国語）', el: 'Κέντρο Dasan Σεούλ (ξένες γλώσσες)', he: 'מוקד דסאן סיאול (שפות זרות)' }, '120'],
    ['010-6321-5945', { ko: '멤버스투어 긴급 연락 (24시간)', en: 'MEMBERS Tour emergency line (24h)', zh: 'MEMBERS Tour 紧急联络（24小时）', ja: 'MEMBERS Tour 緊急連絡（24時間）', el: 'Γραμμή έκτακτης ανάγκης MEMBERS Tour', he: 'קו חירום MEMBERS Tour' }, '+821063215945']
  ];
  var SOS_OUT = [
    ['+82-2-3210-0404', { ko: '외교부 영사콜센터 (24시간)', en: 'Korea MFA consular call centre (24h)', zh: '韩国外交部领事呼叫中心（24小时）', ja: '韓国外交部 領事コールセンター（24時間）', el: 'Προξενικό κέντρο Κορέας (24/7)', he: 'מוקד קונסולרי קוריאה (24 שעות)' }, '+822232100404'],
    ['010-6321-5945', { ko: '멤버스투어 긴급 연락 (24시간)', en: 'MEMBERS Tour emergency line (24h)', zh: 'MEMBERS Tour 紧急联络（24小时）', ja: 'MEMBERS Tour 緊急連絡（24時間）', el: 'Γραμμή έκτακτης ανάγκης MEMBERS Tour', he: 'קו חירום MEMBERS Tour' }, '+821063215945'],
    ['112', { ko: '유럽 공통 긴급 (EU)', en: 'Europe common emergency (EU)', zh: '欧洲通用紧急（EU）', ja: 'ヨーロッパ共通緊急（EU）', el: 'Ευρωπαϊκός κοινός αριθμός (ΕΕ)', he: 'מספר חירום אירופי (EU)' }, '112'],
    ['911', { ko: '미국 · 캐나다', en: 'USA & Canada', zh: '美国·加拿大', ja: 'アメリカ・カナダ', el: 'ΗΠΑ & Καναδάς', he: 'ארה״ב וקנדה' }, '911'],
    ['110 / 119', { ko: '일본 (경찰 / 구급·소방)', en: 'Japan (police / ambulance)', zh: '日本（警察/急救）', ja: '日本（警察／救急）', el: 'Ιαπωνία (αστυνομία / ασθενοφόρο)', he: 'יפן (משטרה / אמבולנס)' }, '110'],
    ['113 / 115', { ko: '베트남 (경찰 / 구급)', en: 'Vietnam (police / ambulance)', zh: '越南（警察/急救）', ja: 'ベトナム（警察／救急）', el: 'Βιετνάμ (αστυνομία / ασθενοφόρο)', he: 'וייטנאם (משטרה / אמבולנס)' }, '113'],
    ['191 / 1669', { ko: '태국 (관광경찰 / 구급)', en: 'Thailand (tourist police / ambulance)', zh: '泰国（旅游警察/急救）', ja: 'タイ（観光警察／救急）', el: 'Ταϊλάνδη (τουριστική αστυνομία)', he: 'תאילנד (משטרת תיירים)' }, '191'],
    ['110 / 120', { ko: '중국 (경찰 / 구급)', en: 'China (police / ambulance)', zh: '中国（警察/急救）', ja: '中国（警察／救急）', el: 'Κίνα (αστυνομία / ασθενοφόρο)', he: 'סין (משטרה / אמבולנס)' }, '110']
  ];
  function sosHTML() {
    var mode = S.sos.mode === 'out' ? 'out' : 'in';
    var rows = (mode === 'out' ? SOS_OUT : SOS_IN).map(function (r) {
      return '<div class="pt-sos-row">' +
        '<a class="pt-sos-n" href="tel:' + esc(r[2]) + '"><b>' + esc(r[0]) + '</b><span>' + esc(qtL(r[1])) + '</span></a>' +
        '<button type="button" class="pt-sos-c" data-pt-sos-copy="' + esc(r[0]) + '" aria-label="' + esc(t('sos.copy')) + '">⧉</button>' +
        '</div>';
    }).join('');
    return '<div class="pt-head"><div class="pt-brand">' +
      '<span class="pt-mark sos" aria-hidden="true">🆘</span>' +
      '<span class="pt-tt"><b>' + esc(t('sos.title')) + '</b><span>' + esc(t('sos.sub')) + '</span></span></div>' +
      '<button type="button" class="pt-x" data-pt-close aria-label="' + esc(t('tr.close')) + '">✕</button></div>' +
      '<div class="pt-body">' +
      '<div class="pt-chips" role="group">' +
      '<button type="button" class="pt-chip' + (mode === 'in' ? ' on' : '') + '" data-pt-sos-mode="in">🇰🇷 ' + esc(t('sos.in')) + '</button>' +
      '<button type="button" class="pt-chip' + (mode === 'out' ? ' on' : '') + '" data-pt-sos-mode="out">✈️ ' + esc(t('sos.out')) + '</button>' +
      '</div>' +
      '<div class="pt-sos">' + rows + '</div>' +
      '<p class="pt-note">' + esc(t('sos.note')) + '</p>' +
      '</div>';
  }

  function paint() {
    ensureShell();
    var scrim = document.getElementById('ptScrim');
    var sheet = document.getElementById('ptSheet');
    if (!scrim || !sheet) return;
    if (!S.open) {
      scrim.classList.remove('on');
      sheet.innerHTML = '';
      lockBody(false);
      return;
    }
    scrim.classList.add('on');
    sheet.innerHTML = S.open === 'tr' ? trHTML()
      : S.open === 'pl' ? plHTML()
      : S.open === 'qt' ? qtHTML()
      : S.open === 'tax' ? taxHTML()
      : sosHTML();
    /* 히브리어(he)도 아랍어(ar)처럼 오른쪽에서 왼쪽으로 읽습니다 */
    sheet.setAttribute('dir', (S.lang === 'ar' || S.lang === 'he') ? 'rtl' : 'ltr');
    lockBody(true);
    var q = document.getElementById('ptQ');
    if (q && S.q) {
      try { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } catch (e) { }
    }
  }

  function openTranslator(opt) {
    ensureShell();
    S.lang = siteLang();
    loadPick();
    if (opt && opt.mode) S.mode = opt.mode === 'out' ? 'out' : 'in';
    if (opt && opt.lang && D.LANGS.indexOf(opt.lang) >= 0 && opt.lang !== 'ko') S.pick = opt.lang;
    S.open = 'tr';
    S.built = null;
    paintDockLabels();
    paint();
  }
  function openPlanner(opt) {
    ensureShell();
    S.lang = siteLang();
    S.open = 'pl';
    if (opt && opt.mode) {
      S.plan.mode = opt.mode === 'out' ? 'out' : 'in';
      S.plan.dest = S.plan.mode === 'out' ? 'japan' : 'seoul';
      S.plan.style = S.plan.mode === 'out' ? 'pack' : 'kcul';
    }
    S.built = null;
    paintDockLabels();
    paint();
  }
  function openQuote(opt) {
    ensureShell();
    S.lang = siteLang();
    S.open = 'qt';
    S.qdoc = false;
    if (opt && opt.pax) S.qt.pax = Math.max(1, Math.min(500, Number(opt.pax) || 20));
    if (opt && opt.area && (opt.area === 'overseas' || QT_AREAS.some(function (a) { return a[0] === opt.area; }))) S.qt.area = opt.area;
    if (opt && opt.dur) S.qt.dur = Number(opt.dur) || 2;
    paintDockLabels();
    paint();
  }
  function openTax() {
    ensureShell();
    S.lang = siteLang();
    S.open = 'tax';
    paintDockLabels();
    paint();
  }
  function openSos(opt) {
    ensureShell();
    S.lang = siteLang();
    S.open = 'sos';
    S.sos.mode = (opt && (opt.mode === 'out' || opt.mode === 'in')) ? opt.mode : guessMode();
    paintDockLabels();
    paint();
  }
  function close() {
    if (S.full) { S.full = false; paintFull(); }
    S.open = '';
    S.built = null;
    paint();
  }

  /* --------------------------------------------------------------- 이벤트 */
  function onDoc(e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-pt-close],[data-pt-lang],[data-pt-cat],[data-pt-speak],[data-pt-big],[data-pt-full-close],[data-pt-mode],[data-pt-dest],[data-pt-dur],[data-pt-style],[data-pt-pax],[data-pt-build],[data-pt-addp],[data-pt-pl-addall],[data-pt-pl-talk],[data-pt-pl-copy],[data-pt-pl-again],[data-pt-card],[data-pt-ask],[data-pt-qt-area],[data-pt-qt-os],[data-pt-qt-dur],[data-pt-qt-pax],[data-pt-qt-doc],[data-pt-qt-print],[data-pt-qt-copy],[data-pt-qt-send],[data-pt-sos-mode],[data-pt-sos-copy]') : null;
    if (!el) return;
    var at;

    if (el.hasAttribute('data-pt-close')) { e.preventDefault(); close(); return; }
    if (el.hasAttribute('data-pt-full-close')) { e.preventDefault(); S.full = false; paintFull(); return; }

    if ((at = el.getAttribute('data-pt-lang'))) {
      e.preventDefault(); S.pick = at; savePick(); paint(); return;
    }
    if (el.hasAttribute('data-pt-ask')) {
      e.preventDefault();
      close();
      setTimeout(function () {
        var g = document.getElementById('genieFab');
        if (g && !g.classList.contains('hidden')) { g.click(); return; }
        location.href = (SITE === 'mm' ? '/talk.html' : '/talk.html');
      }, 220);
      return;
    }
    if ((at = el.getAttribute('data-pt-cat'))) {
      e.preventDefault(); S.cat = at; paint(); return;
    }
    if ((at = el.getAttribute('data-pt-speak'))) {
      e.preventDefault();
      var i = Number(el.getAttribute('data-pt-i')) || 0;
      var p = D.PHRASES[i]; if (!p) return;
      if (at === 'ko') speak(p.ko, 'ko');
      else speak(p.t[S.pick] || p.t.en, S.pick);
      return;
    }
    if ((at = el.getAttribute('data-pt-big'))) {
      e.preventDefault();
      S.idx = Number(at) || 0;
      S.full = true;
      paint();
      paintFull();
      return;
    }
    if (el.hasAttribute('data-pt-card')) {
      S.idx = Number(el.getAttribute('data-pt-card')) || 0;
      paint();
      return;
    }
    if ((at = el.getAttribute('data-pt-mode'))) {
      e.preventDefault();
      S.plan.mode = at === 'out' ? 'out' : 'in';
      S.plan.dest = at === 'out' ? 'japan' : 'seoul';
      S.plan.style = at === 'out' ? 'pack' : 'kcul';
      S.built = null;
      paint(); return;
    }
    if ((at = el.getAttribute('data-pt-dest'))) {
      e.preventDefault(); S.plan.dest = at; S.built = null; paint(); return;
    }
    if ((at = el.getAttribute('data-pt-dur'))) {
      e.preventDefault(); S.plan.dur = Number(at) || 2; S.built = null; paint(); return;
    }
    if ((at = el.getAttribute('data-pt-style'))) {
      e.preventDefault(); S.plan.style = at; S.built = null; paint(); return;
    }
    if ((at = el.getAttribute('data-pt-pax'))) {
      e.preventDefault();
      var d = Number(at) || 0;
      S.plan.pax = Math.max(1, Math.min(20, (S.plan.pax || 2) + d));
      S.built = null;
      paint(); return;
    }
    if (el.hasAttribute('data-pt-build')) {
      e.preventDefault();
      S.built = buildPlan();
      paint();
      try {
        var b = document.getElementById('ptSheet');
        if (b) b.querySelector('.pt-body').scrollTop = 0;
      } catch (x) { }
      return;
    }
    if ((at = el.getAttribute('data-pt-addp'))) {
      e.preventDefault();
      addProduct(Number(at) || 0);
      return;
    }
    if (el.hasAttribute('data-pt-pl-addall')) { e.preventDefault(); addAll(false); return; }
    if (el.hasAttribute('data-pt-pl-talk')) { e.preventDefault(); addAll(true); return; }
    if (el.hasAttribute('data-pt-pl-copy')) { e.preventDefault(); copyPlan(); return; }
    if (el.hasAttribute('data-pt-pl-again')) { e.preventDefault(); S.built = null; paint(); return; }

    /* ---- 단체·워크숍 견적 ---- */
    if ((at = el.getAttribute('data-pt-qt-area'))) { e.preventDefault(); S.qt.area = at; S.qdoc = false; paint(); return; }
    if ((at = el.getAttribute('data-pt-qt-os'))) { e.preventDefault(); S.qt.os = at; S.qt.area = 'overseas'; paint(); return; }
    if ((at = el.getAttribute('data-pt-qt-dur'))) { e.preventDefault(); S.qt.dur = Number(at) || 2; paint(); return; }
    if ((at = el.getAttribute('data-pt-qt-pax'))) {
      e.preventDefault();
      S.qt.pax = Math.max(1, Math.min(500, (Number(S.qt.pax) || 1) + (Number(at) || 0)));
      paint();
      return;
    }
    if (el.hasAttribute('data-pt-qt-doc')) { e.preventDefault(); S.qdoc = true; paint(); return; }
    if (el.hasAttribute('data-pt-qt-print')) { e.preventDefault(); qtPrint(); return; }
    if (el.hasAttribute('data-pt-qt-copy')) { e.preventDefault(); copyText(qtDocText()); toast(t('qt.copied')); return; }
    if (el.hasAttribute('data-pt-qt-send')) { e.preventDefault(); qtSend(); return; }

    /* ---- 긴급 SOS ---- */
    if ((at = el.getAttribute('data-pt-sos-mode'))) { e.preventDefault(); S.sos.mode = at === 'out' ? 'out' : 'in'; paint(); return; }
    if ((at = el.getAttribute('data-pt-sos-copy'))) { e.preventDefault(); copyText(at); toast(t('sos.copied') + ' · ' + at); return; }
  }

  function onInput(e) {
    var el = e.target;
    if (!el) return;
    /* 단체 견적 — 다시 그려도 입력값이 남도록 상태에 먼저 담습니다 */
    if (el.id === 'ptQtBrand') { S.qt.brand = el.value; return; }
    if (el.id === 'ptQtPer') {
      var digits = String(el.value || '').replace(/[^0-9]/g, '').slice(0, 9);
      S.qt.per = digits;
      var pax = Number(S.qt.pax) || 1;
      var box = document.querySelector('#ptSheet .pt-total b');
      if (digits) {
        if (!box) {
          var body = document.querySelector('#ptSheet .pt-body');
          var go = body ? body.querySelector('[data-pt-qt-doc]') : null;
          if (go && go.parentNode) go.insertAdjacentHTML('beforebegin',
            '<div class="pt-total"><span>' + esc(t('qt.total')) + '</span><b></b></div>');
          box = document.querySelector('#ptSheet .pt-total b');
        }
        if (box) box.textContent = money(Number(digits) * pax) + '원';
      } else if (box && box.parentNode) {
        box.parentNode.parentNode.removeChild(box.parentNode);
      }
      return;
    }
    /* 택스리펀드 — 금액을 넣으면 환급액이 바로 바뀝니다 */
    if (el.id === 'ptTaxAmt') {
      var amt = Math.max(0, Number(String(el.value || '').replace(/[^0-9]/g, '')) || 0);
      S.tax.amt = amt;
      var rate = amt >= 30000 ? 7.3 : 0;
      var out = document.getElementById('ptTaxRefund');
      if (out) out.textContent = money(Math.round(amt * rate / 100)) + '원';
      var vatEl = document.querySelector('#ptSheet .pt-calc-r b');
      if (vatEl) vatEl.textContent = money(Math.round(amt * 10 / 110)) + '원';
      var rateEl = document.getElementById('ptTaxRate');
      if (rateEl) rateEl.textContent = t('tax.rate').replace('{r}', rate || 0);
      return;
    }
    if (el.id !== 'ptQ') return;
    S.q = el.value || '';
    var body = document.getElementById('ptSheet');
    if (!body) return;
    /* 입력 중에는 목록·큰 카드만 다시 그립니다(포커스 유지) */
    var list = phraseList();
    var cards = list.length ? list.map(function (x) { return cardHTML(x.p, x.i); }).join('')
      : '<p class="pt-empty">' + esc(t('tr.none')) + '</p>';
    var host = body.querySelector('.pt-body');
    if (!host) return;
    var nodes = host.querySelectorAll('.pt-card,.pt-empty');
    for (var i = 0; i < nodes.length; i++) nodes[i].parentNode.removeChild(nodes[i]);
    host.insertAdjacentHTML('beforeend', cards);
  }

  /* ------------------------------------------------------ 장바구니·상담 */
  function cartItemOf(p) {
    return {
      cat: 'tour', code: p.code || p.id, title: p.title,
      sub: (p.sub || p.region || ''), price: Number(p.price) > 0 ? Number(p.price) : null,
      pax: S.plan.pax || 1, qty: 1
    };
  }
  function addProduct(i) {
    var pl = S.built; if (!pl) return;
    var p = pl.prods[i]; if (!p) return;
    if (!window.MTA_BOOK) { toast(t('pl.note')); return; }
    try {
      window.MTA_BOOK.add(cartItemOf(p), true);
      toast(t('pl.added') + ' · ' + p.title);
    } catch (e) { }
  }
  function addAll(openTalk) {
    var pl = S.built; if (!pl) return;
    if (!window.MTA_BOOK) { toast(t('pl.note')); return; }
    var added = 0;
    try {
      var head = {
        cat: 'ground', code: 'AIPLAN-' + pl.destKey + '-' + pl.dur.d,
        title: 'AI 맞춤 설계 · ' + nl(pl.dest) + ' ' + nl(pl.dur.l),
        sub: nl(pl.style) + ' · ' + pl.pax + ' ' + t('pl.unit'),
        price: null, pax: pl.pax, qty: 1
      };
      window.MTA_BOOK.add(head, true); added++;
      pl.prods.forEach(function (p) { window.MTA_BOOK.add(cartItemOf(p), true); added++; });
      window.MTA_BOOK.open();
      if (openTalk) {
        setTimeout(function () {
          var memo = document.getElementById('mbkMemo');
          if (memo && !memo.value) {
            /* 장바구니 메모는 한 줄 120자까지 — 일정 요약만 넣고 전체 일정은 「일정 복사」로 */
            var sum = 'AI 맞춤 설계 · ' + nl(pl.dest) + ' · ' + nl(pl.dur.l) + ' · ' + nl(pl.style) + ' · ' + pl.pax + ' ' + t('pl.unit');
            if (pl.prods && pl.prods.length) sum += ' · ' + pl.prods[0].title;
            memo.value = sum.slice(0, 118);
            memo.dispatchEvent(new Event('input', { bubbles: true }));
          }
          var note = document.getElementById('mbkMemo');
          if (note && note.scrollIntoView) { try { note.scrollIntoView({ block: 'center' }); } catch (e) { } }
        }, 260);
      }
      toast(t('pl.added') + (added > 1 ? ' · ' + added : ''));
      close();
    } catch (e) { }
  }
  function copyPlan() {
    var txt = planText(S.built);
    if (!txt) return;
    function done() { toast(t('pl.copied')); }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(done).catch(fallback);
      } else fallback();
    } catch (e) { fallback(); }
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = txt;
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        done();
      } catch (e) { }
    }
  }

  /* ---------------------------------------------------------------- 시작 */
  function boot() {
    S.lang = siteLang();
    loadPick();
    ensureDock();
    paintDockLabels();
    watchPass();
    document.addEventListener('click', onDoc, true);
    document.addEventListener('input', onInput, true);
    /* 사이트 언어가 바뀌면 도구 이름도 따라갑니다 */
    document.addEventListener('click', function (e) {
      var el = e.target && e.target.closest ? e.target.closest('[data-lang],[data-act="lang"],#langSel') : null;
      if (!el) return;
      setTimeout(function () {
        S.lang = siteLang();
        paintDockLabels();
        if (S.open) paint();
      }, 320);
    }, true);
    /* 기기 음성 목록은 늦게 도착합니다 — 미리 받아 둡니다 */
    try { if ('speechSynthesis' in window) { window.speechSynthesis.getVoices(); window.speechSynthesis.onvoiceschanged = function () { voiceCache = null; }; } } catch (e) { }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.PPTOOLS = {
    v: '20261217b',
    translator: openTranslator,
    planner: openPlanner,
    quote: openQuote,
    tax: openTax,
    sos: openSos,
    close: close,
    state: S,
    t: t,
    speak: speak
  };
})();
