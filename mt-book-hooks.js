/*
  MEMBERS Tour — proprietary file: mt-book-hooks.js
  © 2026 MAN TO MAN Korea · MEMBERS Tour. All rights reserved.
  「내 예약」 통합 장바구니 ↔ 멤버스투어 화면 연결 (2026-12-16)
  · 상품 상세(투어 모달)에 「🛒 내 예약에 담기」를 붙입니다 (DOM 주입)
  · #bookings 화면 위에 통합 장바구니 안내·열기 버튼을 붙입니다
  · 지니 AI 답변 아래에 실제 상품 추천 카드(담기·상세보기·모아보기)를 붙입니다
*/
(function () {
  'use strict';
  if (!window.MTA_BOOK) return;
  var MB = window.MTA_BOOK;

  function cat() {
    try { return (window.__MK && window.__MK.catalog) ? window.__MK.catalog() : []; } catch (e) { return []; }
  }
  window.MTA_BOOK_CATALOG = function () {
    return cat().map(function (x) {
      var d = x.days ? (x.days + '일' + (x.nights ? ' ' + x.nights + '박' : '')) : '';
      return {
        id: x.id, code: x.code, cat: 'tour', title: x.title, titleEn: '',
        region: x.region, sub: d, price: x.price, tags: x.cat || '',
        detail: { fn: 'tour', id: x.id }
      };
    });
  };

  /* --------------------------------------------- 상품 상세에 담기 버튼 */
  function paintTourAdd() {
    var modal = document.getElementById('modal');
    if (!modal) return;
    var foot = modal.querySelector('.m-footer');
    if (!foot || foot.querySelector('[data-mbk-add]')) return;
    var hit = foot.querySelector('[data-act="book-tour"]') || foot.querySelector('[data-act="p-inquire"]');
    var id = hit ? hit.getAttribute('data-id') : '';
    if (!id) return;
    var x = null;
    cat().forEach(function (c) { if (c.id === id) x = c; });
    if (!x) return;
    var wrap = document.createElement('div');
    wrap.className = 'mbk-addrow';
    wrap.style.cssText = 'display:flex;flex-direction:column;gap:6px;flex:0 0 auto';
    wrap.innerHTML = MB.addBtn({
      cat: 'tour', code: x.code, title: x.title, sub: (x.days ? x.days + '일' : ''),
      price: x.price, pax: 1, qty: 1
    });
    foot.insertBefore(wrap, hit);
    MB.badge();
  }

  /* --------------------------------------------- #bookings 위 장바구니 안내 */
  function paintBookings() {
    var view = document.getElementById('view-bookings');
    if (!view || view.hidden) return;
    var host = view.querySelector('.container');
    if (!host || host.querySelector('[data-mbk-band]')) return;
    var n = MB.count();
    var band = document.createElement('div');
    band.setAttribute('data-mbk-band', '1');
    band.style.cssText = 'display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;' +
      'border:1px solid #CDE9E4;background:linear-gradient(160deg,#F3FBF9,#FFFFFF 70%);border-radius:14px;padding:11px 13px;margin:0 0 14px';
    band.innerHTML = '<div style="font-size:12px;line-height:1.45"><b style="font-size:12.5px">🧺 ' + MB.t('myBook') +
      '</b><br><span style="color:#5C7089">' + MB.t('cartEmptySub') + '</span></div>' +
      '<button type="button" class="btn btn-primary" data-mbk-open style="white-space:nowrap">🧺 ' + MB.t('myBook') +
      ' <b data-mbk-badge style="display:none">' + n + '</b></button>';
    host.insertBefore(band, host.firstChild);
    MB.badge();
  }

  /* -------------------------------------------------- 지니 AI 추천 카드 */
  var lastAsk = null;
  function paintReco() {
    var box = document.getElementById('genieMsgs');
    if (!box) return;
    var users = box.querySelectorAll('.gmsg--user .gbub');
    if (!users.length) return;
    var ask = users[users.length - 1].textContent || '';
    var old = box.querySelector('.gm-reco');
    if (old && old.getAttribute('data-ask') === ask) return;   /* 같은 질문 — 다시 그리지 않음(무한 렌더 방지) */
    if (old) old.parentNode.removeChild(old);
    lastAsk = ask;
    var list = MB.recoFor(ask);
    if (!list || !list.length) return;
    var bots = box.querySelectorAll('.gmsg--genie');
    var last = bots[bots.length - 1];
    var d = document.createElement('div');
    d.className = 'gmsg gmsg--genie gm-reco';
    d.setAttribute('data-ask', ask);
    d.style.alignItems = 'flex-start';
    d.innerHTML = '<span class="gav" style="visibility:hidden">·</span><div class="gbody" style="min-width:0">' + MB.recoHTML(list) + '</div>';
    if (last && last.parentNode) last.parentNode.insertBefore(d, last.nextSibling);
    else box.appendChild(d);
    box.scrollTop = box.scrollHeight;
  }

  /* -------------------------------------------- 지니 AI 실행 칩 (빠른 실행) */
  function chips() {
    var form = document.getElementById('genieForm');
    if (!form || document.getElementById('mbkGenieChips')) return;
    var row = document.createElement('div');
    row.id = 'mbkGenieChips';
    row.style.cssText = 'display:flex;gap:6px;overflow-x:auto;padding:0 12px 6px;scrollbar-width:none';
    row.innerHTML =
      '<button type="button" data-mbk-open style="flex:none">🧺 ' + MB.t('myBook') + '</button>' +
      '<button type="button" data-ga="talk" style="flex:none">💬 Mtalk</button>' +
      '<button type="button" data-ga="reco" style="flex:none">✨ ' + MB.t('reco') + '</button>' +
      '<button type="button" data-ga="partner" style="flex:none">🤝 partner</button>';
    var st = 'flex:none;border:1px solid #CDE9E4;background:#F1FBFA;color:#067B78;font-weight:800;font-size:11.5px;' +
      'border-radius:999px;padding:6px 11px;cursor:pointer;font-family:inherit';
    Array.prototype.forEach.call(row.querySelectorAll('button'), function (b) { b.style.cssText = st + ';flex:none'; });
    form.parentNode.insertBefore(row, form);
    row.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button[data-ga]') : null;
      if (!b) return;
      var a = b.getAttribute('data-ga');
      if (a === 'reco') {
        var inp = document.getElementById('genieInput');
        var f = document.getElementById('genieForm');
        if (inp && f) { inp.value = '지금 인기 있는 상품 3개 추천해줘'; f.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true })); }
        return;
      }
      if (a === 'partner') { location.hash = '#partner'; return; }
      if (a === 'talk') {
        var hist = [];
        try { hist = JSON.parse(localStorage.getItem('mta_mybook_hist_v1') || '[]'); } catch (err) { hist = []; }
        if (hist && hist.length && hist[0].code) location.assign('talk.html?room=' + encodeURIComponent(hist[0].code));
        else MB.open();
      }
    });
  }

  var OBS = [];
  function watch(el, fn) {
    if (!el || el.__mbkObs) return;
    el.__mbkObs = 1;
    var ob = new MutationObserver(function () { setTimeout(fn, 40); });
    ob.observe(el, { childList: true, subtree: true });
    OBS.push(ob);
  }
  function attach() {
    watch(document.getElementById('modal'), paintTourAdd);
    watch(document.getElementById('view-bookings'), paintBookings);
    watch(document.getElementById('genieMsgs'), paintReco);
    watch(document.getElementById('genieRoot'), chips);
    paintTourAdd(); paintBookings(); paintReco();
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('[data-act="book-tour"]') || t.closest('[data-act="p-inquire"]') || t.closest('[data-act="tour-open"]')) setTimeout(paintTourAdd, 260);
    }, true);
    window.addEventListener('hashchange', function () { setTimeout(function () { paintBookings(); paintTourAdd(); }, 300); });
    chips();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(attach, 120); });
  else setTimeout(attach, 120);
  setTimeout(function () { attach(); paintReco(); paintBookings(); }, 1500);
})();
