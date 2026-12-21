/*
  MEMBERS Tour — proprietary file: mta-regionmap.js
  Origin: MTA-ORIGIN-20261209-62B21139
  © 2026 MAN TO MAN Korea · MEMBERS Tour. All rights reserved.
  https://memberstourkorea.com/rights.html
*/
/* ============================================================================
   🛰️ 위성 지도 기반 여행지역 선택 (2026-12-21)
   · 상품·AI 제작(상품 등록) 폼의 「🛰️ 위성 지도로 지역 선택」 버튼 → 국내/해외 모달
   · Leaflet 1.9.4 (vendor/leaflet) + Esri World Imagery + World_Boundaries_and_Places
   · 국내: 대한민국 17개 시·도 경계(GeoJSON) + 전국통합 마커 + 시·군·구 + 직접 입력
   · 해외: 12개 권역 + 237개 국가 + 390여 개 도시 + 태평양/대서양 중심 전환
   · 선택 적용 → 상품 폼의 여행 구분(fScope) · 국가·권역(fGroup) · 세부지역(fSub) ·
     여행지역 태그(#fRegionTags) 에 자동 입력 (기존 수동 입력 · AI 자동 세팅과 호환)
   ========================================================================== */
(function () {
  'use strict';
  if (window.MTA_REGMAP) return;

  var LIB_LEAF = 'vendor/leaflet/leaflet.js';
  var LIB_DATA = 'mta-regionmap-data.js';
  var LIB_KR = 'mta-regionmap-kr.js';
  var TILE_IMG = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
  var TILE_LAB = 'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}';
  var MAX_PICK = 30;

  var D = null, KR_GEO = null, L = null;
  var byIso = {}, citiesByIso = {}, regionByKey = {};
  var libState = 0, libCbs = [];
  var toastTimer = 0;

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function normKey(s) {
    return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[\s.\-_'’/,()]/g, '');
  }
  function isoBadge(iso) {
    var s = String(iso || '').toUpperCase();
    if (!/^[A-Z]{2}$/.test(s)) return '<span class="rm-iso rm-iso-x">·</span>';
    return '<span class="rm-iso" aria-hidden="true">' + s + '</span>';
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function emptyState() {
    return {
      kr: { items: [], rep: null, active: null },
      os: { items: [], rep: null }
    };
  }

  /* ================================================================ toast */
  function topToast(msg) {
    var el = $('toast'); if (!el) return;
    el.textContent = msg; el.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('on'); }, 3200);
  }

  /* ================================================================ lazy load */
  function loadScript(src, cb) {
    var s = document.createElement('script');
    s.src = src; s.async = false;
    s.onload = function () { cb(null); };
    s.onerror = function () { cb(new Error('load failed: ' + src)); };
    document.head.appendChild(s);
  }
  function ensureLibs(cb) {
    if (libState === 2) { cb(null); return; }
    libCbs.push(cb);
    if (libState === 1) return;
    libState = 1;
    loadScript(LIB_LEAF, function (e1) {
      if (e1) { libState = 0; flush(e1); return; }
      loadScript(LIB_DATA, function (e2) {
        if (e2) { libState = 0; flush(e2); return; }
        loadScript(LIB_KR, function (e3) {
          if (e3) { libState = 0; flush(e3); return; }
          libState = 2; flush(null);
        });
      });
    });
  }
  function flush(err) {
    libState = err ? 0 : 2;
    if (!err) {
      D = window.MTA_RM_DATA; KR_GEO = window.MTA_RM_KR; L = window.L;
      indexData();
    }
    var cbs = libCbs.slice(); libCbs = [];
    cbs.forEach(function (cb) { try { cb(err); } catch (e) { /* ignore */ } });
  }
  function indexData() {
    byIso = {}; citiesByIso = {}; regionByKey = {};
    (D.regions || []).forEach(function (r) { regionByKey[r.key] = r; });
    (D.countries || []).forEach(function (c) {
      byIso[c[0]] = { iso: c[0], ko: c[1], en: c[2], lat: c[3], lng: c[4], reg: c[5], al: c[6] || [] };
    });
    (D.cities || []).forEach(function (c) {
      var iso = c[0];
      if (!byIso[iso]) return;
      (citiesByIso[iso] = citiesByIso[iso] || []).push({ iso: iso, ko: c[1], en: c[2], lat: c[3], lng: c[4], al: c[5] || [] });
    });
  }

  /* ================================================================ state */
  var st = {
    built: false, modal: null, mode: 'domestic',
    applied: emptyState(), draft: emptyState(), osRegionFilter: 'sea',
    map: null, img: null, ref: null, mapReady: false,
    krGroup: null, krGeo: null, krPins: {}, krAllPin: null,
    osGroup: null, osMarkers: {},
    ocean: 'pacific',
    krSuggest: [], osSuggest: []
  };

  /* ================================================================ modal DOM */
  function ensureModal() {
    if (st.built) return;
    var wrap = document.createElement('div');
    wrap.className = 'modal rm-modal';
    wrap.id = 'rmModal';
    wrap.hidden = true;
    wrap.innerHTML = '' +
      '<div class="modal-bg" data-close="rmModal"></div>' +
      '<div class="sheet rm-sheet" role="dialog" aria-modal="true" aria-labelledby="rmTitle">' +
        '<div class="rm-hd">' +
          '<div class="rm-hd-tx">' +
            '<span class="rm-eyebrow">🛰️ SATELLITE REGION PICKER · MEMBERS ALL-IN-ONE</span>' +
            '<h2 id="rmTitle">국내 여행지역 선택</h2>' +
          '</div>' +
          '<div class="rm-mode" role="tablist" aria-label="국내 · 해외 전환">' +
            '<button type="button" class="rm-mode-b on" data-rm-mode="domestic" role="tab" aria-selected="true">국내</button>' +
            '<button type="button" class="rm-mode-b" data-rm-mode="overseas" role="tab" aria-selected="false">해외</button>' +
          '</div>' +
          '<button type="button" class="x rm-x" data-close="rmModal" aria-label="닫기">×</button>' +
        '</div>' +
        '<div class="rm-body">' +
          '<div class="rm-left">' +
            '<div class="rm-search">' +
              '<span class="rm-search-ic" aria-hidden="true">🔍</span>' +
              '<input id="rmKrSearch" class="rm-inp" type="search" autocomplete="off" placeholder="시도 / 시군구 검색 또는 직접 입력" aria-label="시도 / 시군구 검색 또는 직접 입력">' +
              '<input id="rmOsSearch" class="rm-inp" type="search" autocomplete="off" placeholder="국가/도시명 통합검색 (한글 / 영문)" aria-label="국가/도시명 통합검색 (한글 / 영문)" hidden>' +
              '<div class="rm-sugg" id="rmSugg" hidden></div>' +
            '</div>' +
            '<div class="rm-map-wrap" id="rmMapWrap">' +
              '<div id="rmMap" class="rm-map" aria-label="위성 지도"></div>' +
              '<div class="rm-map-badge" id="rmMapBadge">🛰️ 실제 위성 지도 · Esri World Imagery</div>' +
              '<div class="rm-ocean" id="rmOcean" role="group" aria-label="지도 중심 전환" hidden>' +
                '<button type="button" data-rm-ocean="pacific" class="on" aria-pressed="true">태평양 중심</button>' +
                '<button type="button" data-rm-ocean="atlantic" aria-pressed="false">대서양 중심</button>' +
              '</div>' +
              '<div class="rm-map-hint" id="rmMapHint">지도에서 시·도를 선택하세요.</div>' +
              '<div class="rm-loading" id="rmLoading"><i></i><span>위성 지도 불러오는 중…</span></div>' +
            '</div>' +
            '<div class="rm-provbox" id="rmProvBox">' +
              '<div class="rm-sec-h"><b>지도에서 시·도를 선택하세요.</b><small>17개 시·도 + 전국통합 · 버튼으로도 선택</small></div>' +
              '<div class="rm-prov-grid" id="rmProvGrid"></div>' +
            '</div>' +
            '<div class="rm-regbox" id="rmRegBox" hidden>' +
              '<div class="rm-sec-h"><b>권역을 선택하거나 국가·도시명을 검색하세요.</b><small>국가만 선택해도 적용할 수 있습니다</small></div>' +
              '<div class="rm-reg-grid" id="rmRegGrid"></div>' +
            '</div>' +
          '</div>' +
          '<div class="rm-right">' +
            '<div class="rm-panel rm-selpanel">' +
              '<div class="rm-sec-h"><b>선택한 여행지역 (<span id="rmCount">0</span>/30)</b><small>여행지역을 여러 개 선택한 뒤 대표지역을 지정하세요.</small></div>' +
              '<div class="rm-chips" id="rmSelChips"></div>' +
              '<div class="rm-empty" id="rmSelEmpty">국내 여행지역을 선택하세요</div>' +
            '</div>' +
            '<div class="rm-panel rm-krmuni" id="rmMuniPanel">' +
              '<div class="rm-sec-h"><b id="rmMuniTitle">시·군·구 선택</b><small id="rmMuniSub">시·도를 먼저 선택하세요</small></div>' +
              '<div class="rm-muni" id="rmMuniChips"></div>' +
              '<div class="rm-dir">' +
                '<input id="rmKrCustom" class="rm-inp rm-inp-sm" type="text" maxlength="30" autocomplete="off" placeholder="직접 입력 (예: 설악산 · 한옥마을) 후 추가" aria-label="국내 여행지역 직접 입력">' +
                '<button type="button" class="rm-add" id="rmKrCustomAdd">＋ 추가</button>' +
              '</div>' +
            '</div>' +
            '<div class="rm-panel rm-oslistpanel" id="rmOsPanel" hidden>' +
              '<div class="rm-sec-h"><b id="rmOsListTitle">동남아 국가</b><small id="rmOsListCount">국가/도시명 통합검색 (한글 / 영문)</small></div>' +
              '<div class="rm-oslist" id="rmOsList"></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="rm-ft">' +
          '<div class="rm-rep" id="rmRepNote">대표지역 —</div>' +
          '<button type="button" class="btn btn-ghost" id="rmCancel" data-close="rmModal">취소</button>' +
          '<button type="button" class="btn btn-primary" id="rmApply">선택 적용</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(wrap);
    st.modal = wrap;
    st.built = true;
    bindModal(wrap);
  }

  function bindModal(wrap) {
    /* mode toggle (국내/해외) */
    wrap.addEventListener('click', function (e) {
      var mb = e.target.closest('[data-rm-mode]');
      if (mb) { setMode(mb.getAttribute('data-rm-mode')); return; }
      var ob = e.target.closest('[data-rm-ocean]');
      if (ob) { setOcean(ob.getAttribute('data-rm-ocean')); return; }
      var pb = e.target.closest('[data-rm-prov]');
      if (pb) { krPickProv(pb.getAttribute('data-rm-prov')); return; }
      var mb2 = e.target.closest('[data-rm-muni]');
      if (mb2) { krToggleCity(st.draft.kr.active, mb2.getAttribute('data-rm-muni')); return; }
      var rb = e.target.closest('[data-rm-osreg]');
      if (rb) { setRegion(rb.getAttribute('data-rm-osreg')); return; }
      var cb = e.target.closest('[data-rm-cty]');
      if (cb) { toggleCountry(cb.getAttribute('data-rm-cty'), true); return; }
      var ctb = e.target.closest('[data-rm-city]');
      if (ctb) { toggleCity(ctb.getAttribute('data-rm-city'), ctb.getAttribute('data-rm-cityen'), true); return; }
      var sb = e.target.closest('[data-rm-star]');
      if (sb) { setRep(sb.getAttribute('data-rm-star')); return; }
      var db = e.target.closest('[data-rm-del]');
      if (db) { removeItem(db.getAttribute('data-rm-del')); return; }
      var sg = e.target.closest('[data-rm-sugg]');
      if (sg) { pickSuggestion(sg); return; }
    });

    /* search inputs */
    $('rmKrSearch').addEventListener('input', function () { renderKrSugg(this.value); });
    $('rmKrSearch').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        var q = this.value.trim(); if (!q) return;
        var s = st.krSuggest[0];
        if (s && s.kind !== 'custom') { pickSuggestion({ getAttribute: function () { return s.attr; } }); }
        else { krAddCustom(q); this.value = ''; hideSugg(); }
      } else if (e.key === 'Escape') { hideSugg(); }
    });
    $('rmOsSearch').addEventListener('input', function () { renderOsList(); renderOsSugg(this.value); });
    $('rmOsSearch').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        var s = st.osSuggest[0];
        if (s) { pickSuggestion({ getAttribute: function () { return s.attr; } }); }
      } else if (e.key === 'Escape') { hideSugg(); }
    });

    $('rmKrCustomAdd').addEventListener('click', function () {
      var inp = $('rmKrCustom'); var v = inp.value.trim(); if (!v) { inp.focus(); return; }
      if (krAddCustom(v)) inp.value = '';
    });
    $('rmKrCustom').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); $('rmKrCustomAdd').click(); }
    });

    $('rmApply').addEventListener('click', applySelection);
    $('rmCancel').addEventListener('click', function () { closeModal(); });
    wrap.addEventListener('click', function (e) {
      if (e.target === $('rmModal') || e.target.classList.contains('modal-bg')) closeModal();
    });
  }

  function closeModal() {
    var m = $('rmModal'); if (!m || m.hidden) return;
    m.hidden = true;
    if (!document.querySelector('.modal:not([hidden])')) document.body.classList.remove('modal-open');
  }

  /* ================================================================ open / mode */
  function open(mode) {
    ensureModal();
    st.draft = clone(st.applied);
    if (!st.draft.kr) st.draft.kr = { items: [], rep: null, active: null };
    if (!st.draft.os) st.draft.os = { items: [], rep: null };
    if (!mode) {
      var fg = $('fGroup'), fsc = $('fScope');
      var g = fg ? fg.value : '';
      var sc = fsc ? fsc.value : '';
      mode = (g === 'korea' || sc === '국내' || sc === '인바운드') ? 'domestic' : 'overseas';
    }
    st.mode = (mode === 'overseas') ? 'overseas' : 'domestic';
    var m = $('rmModal');
    if (!st.applied.os.items.length) {
      /* 기본: 동남아 권역 (참고 사진과 같은 첫 화면) */
      setDraftRegion('sea', true);
    }
    $('rmKrSearch').value = ''; $('rmOsSearch').value = '';
    hideSugg();
    m.hidden = false;
    document.body.classList.add('modal-open');
    $('rmLoading').hidden = false;
    $('rmLoading').innerHTML = '<i></i><span>위성 지도 불러오는 중…</span>';
    renderModeUi();
    renderSelected();
    ensureLibs(function (err) {
      if (err) {
        $('rmLoading').hidden = false;
        $('rmLoading').innerHTML = '<span>🗺 지도 라이브러리를 불러오지 못했어요.<br>잠시 후 다시 열어 주세요.</span>';
        return;
      }
      $('rmLoading').hidden = true;
      initMapIfNeeded();
      renderModeUi();
      renderKrGrid();
      renderMuni();
      renderRegionGrid();
      renderOsList();
      renderSelected();
      applyModeToMap(true);
      setTimeout(function () { if (st.map) { st.map.invalidateSize(); if (st.mode === 'overseas' && !st._osFocused) mapOceanView(); } }, 80);
    });
  }

  function setMode(mode) {
    if (st.mode === mode) return;
    st.mode = mode;
    hideSugg();
    renderModeUi();
    if (st.mapReady) applyModeToMap(false);
    if (D) {
      if (mode === 'overseas') renderOsList();
      if (mode === 'domestic') renderMuni();
    }
  }

  function renderModeUi() {
    var dom = st.mode === 'domestic';
    var t = $('rmTitle'); if (t) t.textContent = dom ? '국내 여행지역 선택' : '해외 여행지역 선택';
    Array.prototype.forEach.call(document.querySelectorAll('#rmModal [data-rm-mode]'), function (b) {
      var on = b.getAttribute('data-rm-mode') === st.mode;
      b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if ($('rmKrSearch')) $('rmKrSearch').hidden = !dom;
    if ($('rmOsSearch')) $('rmOsSearch').hidden = dom;
    if ($('rmProvBox')) $('rmProvBox').hidden = !dom;
    if ($('rmRegBox')) $('rmRegBox').hidden = dom;
    if ($('rmMuniPanel')) $('rmMuniPanel').hidden = !dom;
    if ($('rmOsPanel')) $('rmOsPanel').hidden = dom;
    if ($('rmOcean')) $('rmOcean').hidden = dom;
    if ($('rmMapHint')) $('rmMapHint').textContent = dom ? '지도에서 시·도를 선택하세요.' : '지도에서 국가를 클릭하거나 검색하세요.';
    if ($('rmSelEmpty')) $('rmSelEmpty').textContent = dom ? '국내 여행지역을 선택하세요' : '해외 여행지역을 선택하세요 — 권역·국가·도시';
  }

  /* ================================================================ map */
  function initMapIfNeeded() {
    if (st.mapReady || !L) return;
    var map = L.map('rmMap', {
      zoomControl: false, attributionControl: true, minZoom: 0.5, maxZoom: 15,
      zoomSnap: 0.25, zoomDelta: 0.5, wheelPxPerZoomLevel: 90, worldCopyJump: true, preferCanvas: true
    });
    map.attributionControl.setPrefix(false);
    st.img = L.tileLayer(TILE_IMG, {
      maxZoom: 19, maxNativeZoom: 18, className: 'rm-tiles',
      attribution: 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics, USDA, USGS, AeroGRID, IGN, and the GIS User Community'
    });
    st.ref = L.tileLayer(TILE_LAB, { maxZoom: 19, maxNativeZoom: 18, pane: 'overlayPane', className: 'rm-tiles-lab' });
    st.img.addTo(map);
    st.ref.addTo(map);
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    st.map = map;
    st.mapReady = true;

    /* Map error fallback: keep the dark satellite-tone background clean */
    st.img.on('tileerror', function () { /* background fallback stays visible */ });

    map.on('click', function (e) {
      if (st.mode === 'overseas') {
        /* 빈 바다 클릭은 선택 해제 없음 — 국가 마커에만 반응 */
      }
    });
    window.addEventListener('resize', function () { try { if (st.map) st.map.invalidateSize(); } catch (e) {} });
  }

  function applyModeToMap(first) {
    if (!st.map) return;
    if (st.mode === 'domestic') {
      if (!st.krGroup) buildKrLayers();
      if (st.osGroup) st.map.removeLayer(st.osGroup);
      st.krGroup.addTo(st.map);
      var w = st.map.getSize().x;
      if (first || !st._krFit || st._krWrongSize !== w) {
        st._krFit = true; st._krWrongSize = w;
        st.map.fitBounds([[33.05, 124.2], [38.65, 131.05]], { padding: [22, 22], animate: false });
        st.map.setZoom(Math.min(st.map.getZoom(), 7.25));
      }
      paintKr();
    } else {
      if (!st.osGroup) buildOsLayers();
      if (st.krGroup) st.map.removeLayer(st.krGroup);
      st.osGroup.addTo(st.map);
      if (first || !st._osFocused) mapOceanView();
      paintOs();
    }
  }

  function mapOceanView() {
    if (!st.map) return;
    var z = worldZoom();
    var c = st.ocean === 'atlantic' ? [20, -28] : [20, 168];
    st.map.setView(c, z, { animate: false });
  }
  function worldZoom() {
    var w = st.map ? st.map.getSize().x : 600;
    var z = Math.log2(Math.max(w, 220) / 256 / 1.02);
    z = Math.round(z * 4) / 4;
    return Math.max(0.5, Math.min(2.25, z));
  }
  function setOcean(mode) {
    if (mode !== 'pacific' && mode !== 'atlantic') return;
    st.ocean = mode;
    Array.prototype.forEach.call(document.querySelectorAll('#rmOcean [data-rm-ocean]'), function (b) {
      var on = b.getAttribute('data-rm-ocean') === mode;
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    st._osFocused = false;
    mapOceanView();
  }

  /* ------------------------------------------------ domestic layers */
  function krProvOf(code) {
    for (var i = 0; i < D.kr.prov.length; i++) if (D.kr.prov[i].code === code) return D.kr.prov[i];
    return null;
  }
  function isKrSelected(id) {
    return st.draft.kr.items.some(function (x) { return x.id === id; });
  }
  function krProvSelected(code) { return isKrSelected('p:' + code); }

  function krStyleFor(feature) {
    var code = feature.properties.code;
    var sel = krProvSelected(code);
    var active = st.draft.kr.active === code;
    return {
      color: sel ? '#D6FFF8' : 'rgba(255,255,255,.78)',
      weight: sel ? 2.4 : 1.1,
      fillColor: sel ? '#38D3C2' : (active ? '#7CF0C8' : '#8FD6E8'),
      fillOpacity: sel ? 0.34 : (active ? 0.22 : 0.05),
      opacity: 1
    };
  }

  function buildKrLayers() {
    var group = L.layerGroup();
    st.krGeo = L.geoJSON(KR_GEO, {
      style: krStyleFor,
      onEachFeature: function (feature, layer) {
        layer.on('click', function (e) { if (e && e.originalEvent) L.DomEvent.stopPropagation(e); krPickProv(feature.properties.code); });
        layer.on('mouseover', function () {
          var sel = krProvSelected(feature.properties.code);
          if (!sel) layer.setStyle({ fillOpacity: 0.22, weight: 1.9, color: '#EFFFFB' });
        });
        layer.on('mouseout', function () { layer.setStyle(krStyleFor(feature)); });
      }
    });
    group.addLayer(st.krGeo);
    st.krPins = {};
    D.kr.prov.forEach(function (p) {
      var isAll = !!p.all;
      var icon = L.divIcon({
        className: 'rm-pin-wrap',
        html: '<span class="rm-pin' + (isAll ? ' all' : '') + '" data-rm-pin="' + esc(p.code) + '">' + (isAll ? '🇰🇷 ' : '') + esc(p.short) + '</span>',
        iconSize: [0, 0], iconAnchor: [0, 0]
      });
      var lat = p.lat, lng = p.lng;
      if (isAll) { lat = 34.55; lng = 124.15; }
      var mk = L.marker([lat, lng], { icon: icon, keyboard: false, zIndexOffset: isAll ? 700 : 600, interactive: true, title: p.name });
      mk.on('click', function () { krPickProv(p.code); });
      mk.addTo(group);
      st.krPins[p.code] = mk;
      if (isAll) st.krAllPin = mk;
    });
    st.krGroup = group;
  }

  function paintKr() {
    if (st.krGeo) {
      st.krGeo.eachLayer(function (ly) { if (ly.feature) ly.setStyle(krStyleFor(ly.feature)); });
    }
    Object.keys(st.krPins).forEach(function (code) {
      var mk = st.krPins[code];
      var el = mk.getElement && mk.getElement();
      if (el) {
        var pin = el.querySelector('.rm-pin');
        if (pin) pin.classList.toggle('on', code === 'all' ? isKrSelected('p:all') : (krProvSelected(code) || st.draft.kr.active === code));
      }
    });
  }

  /* ------------------------------------------------ overseas layers */
  function buildOsLayers() {
    var group = L.layerGroup();
    st.osMarkers = {};
    D.countries.forEach(function (c) {
      var iso = c[0], ko = c[1], en = c[2], lat = c[3], lng = c[4], reg = c[5];
      if (lat == null || lng == null) return;
      var m = L.circleMarker([lat, lng], {
        radius: 4, color: 'rgba(11,42,54,.85)', weight: 1.2,
        fillColor: '#5AD1C8', fillOpacity: 0.9, opacity: 0.95
      });
      m.bindTooltip(esc(ko) + ' · ' + esc(en), { direction: 'top', offset: [0, -3], className: 'rm-tip', sticky: false });
      m.on('click', function (e) {
        if (e && e.originalEvent) L.DomEvent.stopPropagation(e);
        /* 클릭한 국가의 권역으로 목록 동기화 */
        var cc = byIso[iso]; if (cc && st.osRegionFilter !== cc.reg) setRegion(cc.reg, true);
        toggleCountry(iso, true);
      });
      m.addTo(group);
      st.osMarkers[iso] = m;
    });
    st.osGroup = group;
  }

  function selectedCountrySet() {
    var s = {};
    st.draft.os.items.forEach(function (it) { s[it.iso] = 1; });
    return s;
  }
  function isCitySelected(iso, en) {
    return st.draft.os.items.some(function (x) { return x.kind === 'city' && x.iso === iso && x.en === en; });
  }

  function paintOs() {
    var sel = selectedCountrySet();
    var q = ($('rmOsSearch') && $('rmOsSearch').value || '').trim();
    var active = st.osRegionFilter || 'sea';
    Object.keys(st.osMarkers).forEach(function (iso) {
      var c = byIso[iso]; if (!c) return;
      var m = st.osMarkers[iso];
      var s = !!sel[iso];
      var inReg = q ? true : (c.reg === active);
      m.setStyle({
        radius: s ? 7.5 : (inReg ? 5 : 4),
        color: s ? '#FFFFFF' : (inReg ? 'rgba(11,42,54,.9)' : 'rgba(11,42,54,.45)'),
        weight: s ? 3 : 1.2,
        fillColor: s ? '#FFE08A' : (inReg ? '#5AD1C8' : '#7B93A0'),
        fillOpacity: s ? 1 : (inReg ? 0.92 : 0.32),
        opacity: s ? 1 : (inReg ? 0.95 : 0.32)
      });
      if (s) m.bringToFront();
    });
  }

  function flyTo(lat, lng, zoom) {
    if (!st.map || lat == null || lng == null) return;
    st.map.flyTo([lat, lng], zoom, { duration: 0.55 });
  }

  /* ================================================================ selection — domestic */
  function krPickProv(code) {
    if (!D) return;
    var p = krProvOf(code); if (!p) return;
    var items = st.draft.kr.items;
    st.draft.kr.active = code;
    if (code === 'all') {
      /* 전국통합 — 단독 선택 */
      st.draft.kr.items = [{ id: 'p:all', kind: 'prov', code: 'all', label: '전국통합' }];
      st.draft.kr.rep = 'p:all';
      renderKrAll();
      return;
    }
    /* 전국통합 제거 */
    st.draft.kr.items = items.filter(function (x) { return x.id !== 'p:all'; });
    if (st.draft.kr.rep === 'p:all') st.draft.kr.rep = null;
    var id = 'p:' + code;
    if (!isKrSelected(id)) {
      if (!pushLimit()) return;
      st.draft.kr.items.push({ id: id, kind: 'prov', code: code, label: p.name });
    }
    if (!st.draft.kr.rep) st.draft.kr.rep = id;
    renderKrAll();
    /* 지도에서 선택 → 해당 시·도로 부드럽게 포커스 (다른 시·도를 눌렀을 때도 그 지역으로 이동) */
    if (st.map && st.mode === 'domestic') {
      var cur = st.map.getZoom();
      var inView = st.map.getBounds().contains([p.lat, p.lng]);
      if (!inView || cur < 8.25) {
        var tz = cur < 8.5 ? 8.5 : (cur > 10 ? 10 : cur);
        st.map.flyTo([p.lat, p.lng], tz, { duration: 0.45 });
      }
    }
  }

  function krToggleCity(provCode, city) {
    if (!provCode || provCode === 'all' || !city) return;
    var p = krProvOf(provCode); if (!p) return;
    var id = 'c:' + provCode + ':' + city;
    if (isKrSelected(id)) {
      st.draft.kr.items = st.draft.kr.items.filter(function (x) { return x.id !== id; });
      if (st.draft.kr.rep === id) st.draft.kr.rep = st.draft.kr.items.length ? st.draft.kr.items[0].id : null;
    } else {
      if (!pushLimit()) return;
      /* 전국통합이 있으면 제거 */
      st.draft.kr.items = st.draft.kr.items.filter(function (x) { return x.id !== 'p:all'; });
      st.draft.kr.items.push({ id: id, kind: 'city', code: provCode, provCode: provCode, provName: p.name, city: city, label: p.name + ' · ' + city });
      if (!st.draft.kr.rep) st.draft.kr.rep = id;
    }
    st.draft.kr.active = provCode;
    renderKrAll();
  }

  function krAddCustom(label) {
    label = String(label || '').trim().replace(/\s+/g, ' ');
    if (!label || !D) return false;
    /* 시·도 이름과 정확히 일치하면 시·도 선택으로 */
    var hitProv = null;
    D.kr.prov.forEach(function (p) {
      if (p.all) return;
      if (p.name === label || p.short === label) hitProv = p;
    });
    if (hitProv) { krPickProv(hitProv.code); return true; }
    /* 시·군·구 이름과 정확히 일치하면 해당 시·군·구 선택 */
    var hitCity = null;
    D.kr.prov.forEach(function (p) {
      if (p.all || hitCity) return;
      (D.kr.muni[p.code] || []).forEach(function (c) { if (c === label) hitCity = { p: p, c: c }; });
    });
    if (hitCity) { krToggleCity(hitCity.p.code, hitCity.c); return true; }
    var id = 'u:' + normKey(label);
    if (isKrSelected(id)) { topToast('이미 선택한 여행지역이에요 — ' + label); return false; }
    if (!pushLimit()) return false;
    st.draft.kr.items = st.draft.kr.items.filter(function (x) { return x.id !== 'p:all'; });
    st.draft.kr.items.push({ id: id, kind: 'custom', label: label });
    if (!st.draft.kr.rep) st.draft.kr.rep = id;
    renderKrAll();
    return true;
  }

  function renderKrAll() {
    renderKrGrid();
    renderMuni();
    renderSelected();
    paintKr();
  }

  /* ================================================================ selection — overseas */
  function setDraftRegion(reg, silent) {
    st.osRegionFilter = reg;
  }
  function setRegion(reg, noFly) {
    if (!regionByKey[reg]) return;
    st.osRegionFilter = reg;
    st._osFocused = true;
    if ($('rmOsSearch')) $('rmOsSearch').value = '';
    hideSugg();
    renderRegionGrid();
    renderOsList();
    paintOs();
    if (!noFly) {
      var r = regionByKey[reg];
      if (st.map) st.map.flyTo([r.lat, r.lng], r.zoom, { duration: 0.55 });
    }
  }

  function countryItem(iso) {
    var c = byIso[iso]; if (!c) return null;
    return { id: 'k:' + iso, kind: 'country', iso: iso, ko: c.ko, en: c.en, lat: c.lat, lng: c.lng, reg: c.reg };
  }
  function cityItem(iso, cityEn) {
    var c = byIso[iso]; if (!c) return null;
    var list = citiesByIso[iso] || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].en === cityEn) {
        return { id: 'c:' + iso + ':' + cityEn, kind: 'city', iso: iso, ko: list[i].ko, en: cityEn, cityKo: list[i].ko, cityEn: cityEn, lat: list[i].lat, lng: list[i].lng, reg: c.reg };
      }
    }
    return null;
  }

  function toggleCountry(iso, fly) {
    var c = byIso[iso]; if (!c) return;
    var id = 'k:' + iso;
    var items = st.draft.os.items;
    if (st.draft.os.items.some(function (x) { return x.id === id; })) {
      st.draft.os.items = items.filter(function (x) { return x.iso !== iso; });
      if (st.draft.os.rep && st.draft.os.rep.indexOf(':' + iso) >= 0) {
        st.draft.os.rep = st.draft.os.items.length ? st.draft.os.items[0].id : null;
      }
    } else {
      if (!pushLimit()) return;
      st.draft.os.items.push(countryItem(iso));
      if (!st.draft.os.rep) st.draft.os.rep = id;
    }
    renderOsAfterChange();
    if (fly) flyTo(c.lat, c.lng, Math.max(st.map ? st.map.getZoom() : 3, 3.5));
  }

  function toggleCity(iso, cityEn, fly) {
    var it = cityItem(iso, cityEn); if (!it) return;
    var id = it.id;
    if (isCitySelected(iso, cityEn)) {
      st.draft.os.items = st.draft.os.items.filter(function (x) { return x.id !== id; });
      if (st.draft.os.rep === id) st.draft.os.rep = st.draft.os.items.length ? st.draft.os.items[0].id : null;
    } else {
      if (!pushLimit()) return;
      if (!st.draft.os.items.some(function (x) { return x.iso === iso; })) {
        st.draft.os.items.push(countryItem(iso));
      }
      st.draft.os.items.push(it);
      if (!st.draft.os.rep) st.draft.os.rep = id;
    }
    renderOsAfterChange();
    if (fly) flyTo(it.lat, it.lng, Math.max(st.map ? st.map.getZoom() : 4, 5));
  }

  function renderOsAfterChange() {
    renderOsList();
    renderSelected();
    paintOs();
  }

  /* ================================================================ shared selection actions */
  function pushLimit() {
    var list = st.mode === 'domestic' ? st.draft.kr.items : st.draft.os.items;
    if (list.length >= MAX_PICK) {
      topToast('여행지역은 최대 ' + MAX_PICK + '곳까지 선택할 수 있어요.');
      return false;
    }
    return true;
  }

  function removeItem(id) {
    if (st.mode === 'domestic') {
      st.draft.kr.items = st.draft.kr.items.filter(function (x) { return x.id !== id; });
      if (st.draft.kr.rep === id) st.draft.kr.rep = st.draft.kr.items.length ? st.draft.kr.items[0].id : null;
      if (!st.draft.kr.items.some(function (x) { return x.provCode === st.draft.kr.active || x.code === st.draft.kr.active; })) { /* keep active for muni browsing */ }
      renderKrAll();
    } else {
      st.draft.os.items = st.draft.os.items.filter(function (x) { return x.id !== id; });
      if (st.draft.os.rep === id) st.draft.os.rep = st.draft.os.items.length ? st.draft.os.items[0].id : null;
      renderOsAfterChange();
    }
  }

  function setRep(id) {
    var list = st.mode === 'domestic' ? st.draft.kr.items : st.draft.os.items;
    if (!list.some(function (x) { return x.id === id; })) return;
    if (st.mode === 'domestic') st.draft.kr.rep = id; else st.draft.os.rep = id;
    renderSelected();
  }

  /* ================================================================ render: grids / lists */
  function renderKrGrid() {
    var box = $('rmProvGrid'); if (!box) return;
    var html = D.kr.prov.map(function (p) {
      var sel = krProvSelected(p.code);
      var on = st.draft.kr.active === p.code;
      return '<button type="button" class="rm-pb' + (p.all ? ' all' : '') + (sel ? ' sel' : '') + (on ? ' on' : '') +
        '" data-rm-prov="' + esc(p.code) + '" aria-pressed="' + (sel ? 'true' : 'false') + '">' + esc(p.name) + '</button>';
    }).join('');
    box.innerHTML = html;
  }

  function renderMuni() {
    var box = $('rmMuniChips'); if (!box || !D) return;
    var active = st.draft.kr.active;
    var title = $('rmMuniTitle'), sub = $('rmMuniSub');
    if (!active) {
      title.textContent = '시·군·구 선택';
      sub.textContent = '시·도를 먼저 선택하세요';
      box.innerHTML = '<div class="rm-muni-empty">시·도(버튼·지도)를 누르면 주요 시·군·구가 여기에 나옵니다. · 시·도를 선택하면 하위 시·군·구를 골라 더 자세히 지정할 수 있어요.</div>';
      return;
    }
    if (active === 'all') {
      title.textContent = '전국통합';
      sub.textContent = '대한민국 전국 상품';
      box.innerHTML = '<div class="rm-muni-empty">🇰🇷 전국통합이 선택됐어요 — 시·도별로 나누려면 시·도를 눌러 주세요.</div>';
      return;
    }
    var p = krProvOf(active);
    var list = (D.kr.muni && D.kr.muni[active]) || [];
    title.textContent = p.name + ' 시·군·구';
    sub.textContent = list.length + '곳 · 여러 개 선택 가능';
    if (!list.length) { box.innerHTML = '<div class="rm-muni-empty">하위 시·군·구가 없습니다 — 직접 입력으로 추가하세요.</div>'; return; }
    box.innerHTML = list.map(function (c) {
      var on = isKrSelected('c:' + active + ':' + c);
      return '<button type="button" class="rm-mb' + (on ? ' on' : '') + '" data-rm-muni="' + esc(c) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(c) + '</button>';
    }).join('');
  }

  function renderRegionGrid() {
    var box = $('rmRegGrid'); if (!box) return;
    box.innerHTML = D.regions.map(function (r) {
      var on = st.osRegionFilter === r.key;
      var cnt = (D.countries || []).filter(function (c) { return c[5] === r.key; }).length;
      return '<button type="button" class="rm-pb' + (on ? ' sel' : '') + '" data-rm-osreg="' + esc(r.key) + '" aria-pressed="' + (on ? 'true' : 'false') + '" title="' + esc(r.en) + '">' + esc(r.name) + ' <small>' + cnt + '</small></button>';
    }).join('');
  }

  function searchCountries(q) {
    var nq = normKey(q); if (!nq) return [];
    var out = [];
    (D.countries || []).forEach(function (c) {
      var iso = c[0], ko = c[1], en = c[2], al = c[6] || [];
      if (normKey(ko) === nq || normKey(en) === nq) out.push({ c: byIso[iso], score: 0 });
      else if (normKey(ko).indexOf(nq) === 0 || normKey(en).indexOf(nq) === 0) out.push({ c: byIso[iso], score: 1 });
      else if (normKey(ko).indexOf(nq) >= 0 || normKey(en).indexOf(nq) >= 0) out.push({ c: byIso[iso], score: 2 });
      else {
        for (var i = 0; i < al.length; i++) {
          var a = normKey(al[i]);
          if (a && a.indexOf(nq) >= 0) { out.push({ c: byIso[iso], score: a.indexOf(nq) === 0 ? 1 : 2 }); break; }
        }
      }
    });
    out.sort(function (a, b) { return a.score - b.score || a.c.ko.localeCompare(b.c.ko, 'ko'); });
    return out.map(function (x) { return x.c; });
  }

  function searchCities(q) {
    var nq = normKey(q); if (!nq) return [];
    var out = [];
    (D.cities || []).forEach(function (c) {
      var iso = c[0], ko = c[1], en = c[2], al = c[5] || [];
      var ctry = byIso[iso]; if (!ctry) return;
      var score = -1;
      if (normKey(ko) === nq || normKey(en) === nq) score = 0;
      else if (normKey(ko).indexOf(nq) === 0 || normKey(en).indexOf(nq) === 0) score = 1;
      else if (normKey(ko).indexOf(nq) >= 0 || normKey(en).indexOf(nq) >= 0) score = 2;
      else {
        for (var i = 0; i < al.length; i++) {
          var a = normKey(al[i]);
          if (a && a.indexOf(nq) >= 0) { score = a.indexOf(nq) === 0 ? 1 : 2; break; }
        }
      }
      if (score >= 0) out.push({ iso: iso, ko: ko, en: en, lat: c[3], lng: c[4], ctry: ctry, score: score });
    });
    out.sort(function (a, b) { return a.score - b.score || a.ko.localeCompare(b.ko, 'ko'); });
    return out;
  }

  function renderOsList() {
    var box = $('rmOsList'); if (!box || !D) return;
    var q = ($('rmOsSearch') && $('rmOsSearch').value || '').trim();
    var title = $('rmOsListTitle'), cnt = $('rmOsListCount');
    var html = '';
    if (q) {
      var cs = searchCountries(q).slice(0, 12);
      var ct = searchCities(q).slice(0, 18);
      title.textContent = '검색 결과';
      cnt.textContent = '국가 ' + cs.length + ' · 도시 ' + ct.length;
      if (!cs.length && !ct.length) {
        box.innerHTML = '<div class="rm-list-empty">검색 결과가 없어요 — 다른 국가·도시명(한글 / 영문)으로 검색해 보세요.</div>';
        paintOs();
        return;
      }
      if (cs.length) {
        html += '<div class="rm-sugg-sect">국가</div>' + cs.map(countryRowHtml).join('');
      }
      if (ct.length) {
        html += '<div class="rm-sugg-sect">도시</div>' + ct.map(cityRowHtml).join('');
      }
      box.innerHTML = html;
      paintOs();
      return;
    }
    var reg = regionByKey[st.osRegionFilter] || D.regions[0];
    var list = (D.countries || []).filter(function (c) { return c[5] === reg.key; }).map(function (c) { return byIso[c[0]]; });
    title.textContent = reg.name + ' 국가';
    cnt.textContent = list.length + '개국 · ' + reg.en;
    if (!list.length) { box.innerHTML = '<div class="rm-list-empty">이 권역에 등록된 국가가 없습니다.</div>'; paintOs(); return; }
    box.innerHTML = list.map(countryRowHtml).join('');
    paintOs();
  }

  function countryRowHtml(c) {
    var iso = c.iso;
    var on = isCountrySelected(iso);
    var h = '<button type="button" class="rm-cty' + (on ? ' on' : '') + '" data-rm-cty="' + esc(iso) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
      isoBadge(iso) +
      '<span class="rm-cty-tx"><b>' + esc(c.ko) + '</b><small>' + esc(c.en) + ' · ' + esc((regionByKey[c.reg] || {}).name || '') + '</small></span>' +
      '<span class="rm-cty-ck" aria-hidden="true">✓</span></button>';
    if (on) {
      var cities = citiesByIso[iso] || [];
      if (cities.length) {
        h += '<div class="rm-cityrow">' + cities.map(function (ct) {
          var con = isCitySelected(iso, ct.en);
          return '<button type="button" class="rm-cityb' + (con ? ' on' : '') + '" data-rm-city="' + esc(iso) + '" data-rm-cityen="' + esc(ct.en) + '" aria-pressed="' + (con ? 'true' : 'false') + '">' +
            esc(ct.ko) + '<small>' + esc(ct.en) + '</small></button>';
        }).join('') + '</div>';
      }
    }
    return h;
  }
  function cityRowHtml(ct) {
    var on = isCitySelected(ct.iso, ct.en);
    return '<button type="button" class="rm-cty' + (on ? ' on' : '') + '" data-rm-cty="' + esc(ct.iso) + '">' +
      isoBadge(ct.iso) +
      '<span class="rm-cty-tx"><b>' + esc(ct.ko) + '</b><small>' + esc(ct.en) + ' · ' + esc(ct.ctry.ko) + '</small></span>' +
      '<span class="rm-cty-ck" aria-hidden="true">' + (on ? '✓' : '＋') + '</span></button>' +
      '';
  }

  function isCountrySelected(iso) {
    return st.draft.os.items.some(function (x) { return x.kind === 'country' && x.iso === iso; });
  }

  /* ================================================================ search suggestions */
  function hideSugg() { var s = $('rmSugg'); if (s) { s.hidden = true; s.innerHTML = ''; } st.krSuggest = []; st.osSuggest = []; }

  function renderKrSugg(q) {
    var box = $('rmSugg'); if (!box || !D) return;
    q = String(q || '').trim();
    if (!q) { hideSugg(); return; }
    var nq = normKey(q);
    var provs = [], cities = [];
    D.kr.prov.forEach(function (p) {
      if (p.all) return;
      if (normKey(p.name).indexOf(nq) >= 0 || normKey(p.short).indexOf(nq) >= 0) provs.push(p);
    });
    D.kr.prov.forEach(function (p) {
      if (p.all) return;
      (D.kr.muni[p.code] || []).forEach(function (c) {
        if (cities.length < 16 && normKey(c).indexOf(nq) >= 0) cities.push({ p: p, c: c });
      });
    });
    var exact = provs.some(function (p) { return p.name === q || p.short === q; }) || cities.some(function (x) { return x.c === q; });
    var html = '', sug = [];
    if (provs.length) {
      html += '<div class="rm-sugg-sect">시·도</div>';
      provs.forEach(function (p) {
        var attr = 'kp:' + p.code;
        sug.push({ kind: 'kp', attr: attr });
        html += '<button type="button" class="rm-sugg-i" data-rm-sugg="' + esc(attr) + '"><span class="rm-fl">📍</span><b>' + esc(p.name) + '</b><small>시·도</small></button>';
      });
    }
    if (cities.length) {
      html += '<div class="rm-sugg-sect">시·군·구</div>';
      cities.forEach(function (x) {
        var attr = 'kc:' + x.p.code + '|' + x.c;
        sug.push({ kind: 'kc', attr: attr });
        html += '<button type="button" class="rm-sugg-i" data-rm-sugg="' + esc(attr) + '"><span class="rm-fl">📌</span><b>' + esc(x.c) + '</b><small>' + esc(x.p.name) + '</small></button>';
      });
    }
    if (!exact) {
      var attr2 = 'ku:' + q;
      sug.push({ kind: 'custom', attr: attr2 });
      html += '<button type="button" class="rm-sugg-i is-add" data-rm-sugg="' + esc(attr2) + '"><span class="rm-fl">＋</span><b>직접 입력: “' + esc(q) + '”</b><small>여행지역으로 추가</small></button>';
    }
    if (!html) html = '<div class="rm-sugg-empty">검색 결과가 없어요</div>';
    box.innerHTML = html; box.hidden = false;
    st.krSuggest = sug;
  }

  function renderOsSugg(q) {
    var box = $('rmSugg'); if (!box || !D) return;
    q = String(q || '').trim();
    if (!q) { hideSugg(); return; }
    var cs = searchCountries(q).slice(0, 6);
    var ct = searchCities(q).slice(0, 8);
    var html = '', sug = [];
    if (cs.length) {
      html += '<div class="rm-sugg-sect">국가</div>';
      cs.forEach(function (c) {
        var attr = 'oc:' + c.iso;
        sug.push({ kind: 'oc', attr: attr });
        html += '<button type="button" class="rm-sugg-i" data-rm-sugg="' + esc(attr) + '">' + isoBadge(c.iso) + '<b>' + esc(c.ko) + '</b><small>' + esc(c.en) + ' · ' + esc((regionByKey[c.reg] || {}).name || '') + '</small></button>';
      });
    }
    if (ct.length) {
      html += '<div class="rm-sugg-sect">도시</div>';
      ct.forEach(function (t) {
        var attr = 'ot:' + t.iso + '|' + t.en;
        sug.push({ kind: 'ot', attr: attr });
        html += '<button type="button" class="rm-sugg-i" data-rm-sugg="' + esc(attr) + '">' + isoBadge(t.iso) + '<b>' + esc(t.ko) + '</b><small>' + esc(t.ctry.ko) + ' · ' + esc(t.en) + '</small></button>';
      });
    }
    if (!html) html = '<div class="rm-sugg-empty">검색 결과가 없어요 — 국가/도시명을 한글 또는 영문으로 입력하세요.</div>';
    box.innerHTML = html; box.hidden = false;
    st.osSuggest = sug;
  }

  function pickSuggestion(el) {
    var a = el.getAttribute('data-rm-sugg') || ''; if (!a) return;
    if (a.indexOf('kp:') === 0) {
      var code = a.slice(3);
      hideSugg(); $('rmKrSearch').value = '';
      krPickProv(code);
      var p = krProvOf(code); if (p && st.map) flyTo(p.lat, p.lng, p.zoom || 9);
    } else if (a.indexOf('kc:') === 0) {
      var v = a.slice(3).split('|');
      hideSugg(); $('rmKrSearch').value = '';
      st.draft.kr.active = v[0];
      krToggleCity(v[0], v[1]);
      var pp = krProvOf(v[0]); if (pp && st.map) flyTo(pp.lat, pp.lng, 9);
    } else if (a.indexOf('ku:') === 0) {
      var lab = a.slice(3);
      hideSugg(); $('rmKrSearch').value = '';
      krAddCustom(lab);
    } else if (a.indexOf('oc:') === 0) {
      var iso = a.slice(3);
      hideSugg(); $('rmOsSearch').value = '';
      var c = byIso[iso];
      if (c) {
        if (st.osRegionFilter !== c.reg) { st.osRegionFilter = c.reg; renderRegionGrid(); }
        toggleCountry(iso, true);
        renderOsList();
      }
    } else if (a.indexOf('ot:') === 0) {
      var vv = a.slice(3).split('|');
      hideSugg(); $('rmOsSearch').value = '';
      var cc = byIso[vv[0]];
      if (cc && st.osRegionFilter !== cc.reg) { st.osRegionFilter = cc.reg; renderRegionGrid(); }
      toggleCity(vv[0], vv[1], true);
      renderOsList();
    }
  }

  /* ================================================================ render: selected chips */
  function itemDisplay(it) {
    if (st.mode === 'domestic') {
      return { flag: '', label: it.label };
    }
    if (it.kind === 'city') return { flag: isoBadge(it.iso), label: ((byIso[it.iso] || {}).ko || it.ko) + ' · ' + it.cityKo };
    return { flag: isoBadge(it.iso), label: it.ko };
  }

  function renderSelected() {
    var dom = st.mode === 'domestic';
    var cur = dom ? st.draft.kr : st.draft.os;
    var items = cur.items || [];
    var rep = cur.rep;
    if (rep && !items.some(function (x) { return x.id === rep; })) { rep = items.length ? items[0].id : null; cur.rep = rep; }
    if ($('rmCount')) $('rmCount').textContent = String(items.length);
    var box = $('rmSelChips');
    if (box) {
      box.innerHTML = items.map(function (it) {
        var d = itemDisplay(it);
        var isRep = it.id === rep;
        return '<span class="rm-chip' + (isRep ? ' is-rep' : '') + '" data-rm-chip="' + esc(it.id) + '">' +
          '<button type="button" class="rm-star" data-rm-star="' + esc(it.id) + '" aria-label="대표지역 지정" title="대표지역(★) 지정" aria-pressed="' + (isRep ? 'true' : 'false') + '">' + (isRep ? '★' : '☆') + '</button>' +
          '<span class="rm-chip-tx">' + (d.flag ? d.flag + ' ' : '') + esc(d.label) + '</span>' +
          '<button type="button" class="rm-cx" data-rm-del="' + esc(it.id) + '" aria-label="선택 해제" title="선택 해제">×</button>' +
          '</span>';
      }).join('');
    }
    if ($('rmSelEmpty')) $('rmSelEmpty').hidden = items.length > 0;
    var note = $('rmRepNote');
    if (note) {
      var repIt = items.filter(function (x) { return x.id === rep; })[0];
      if (repIt) {
        var rd = itemDisplay(repIt);
        note.innerHTML = '대표지역 <b>' + (rd.flag ? rd.flag + ' ' : '') + esc(rd.label) + '</b> ★ — 적용하면 국가·권역과 세부지역이 이 지역으로 설정됩니다';
      } else {
        note.textContent = '대표지역 — 여행지역을 선택하면 첫 지역이 자동 지정됩니다';
      }
    }
  }

  /* ================================================================ apply → product form */
  function fmtKrTags(items, repId) {
    return items.map(function (it) { return (it.id === repId ? '★ ' : '') + it.label; }).join(', ');
  }
  function fmtOsTags(items, repId) {
    return items.map(function (it) {
      var c = byIso[it.iso];
      var lab = it.kind === 'city' ? (c.ko + ' · ' + it.cityKo) : c.ko;
      return (it.id === repId ? '★ ' : '') + lab;
    }).join(', ');
  }

  /* 해외 국가·도시 → 기존 taxonomy(국가·권역 group / 세부지역 sub) 매핑 */
  var EU_WEST = { FR: 1, DE: 1, NL: 1, BE: 1, LU: 1, CH: 1, AT: 1, MC: 1, LI: 1, GB: 1, IE: 1, ES: 1, PT: 1, IT: 1, MT: 1, AD: 1, SM: 1, VA: 1 };
  var EU_NORTH = { SE: 1, NO: 1, DK: 1, FI: 1, IS: 1, EE: 1, LV: 1, LT: 1, FO: 1, AX: 1, JE: 1, GG: 1, IM: 1 };
  var EU_EAST = { PL: 1, CZ: 1, SK: 1, HU: 1, RO: 1, BG: 1, UA: 1, BY: 1, MD: 1, RS: 1, HR: 1, SI: 1, BA: 1, ME: 1, MK: 1, AL: 1, XK: 1 };
  var EU_MED = { GR: 1, TR: 1, CY: 1 };
  var CASIA = { KZ: 1, UZ: 1, KG: 1, TJ: 1, TM: 1, GE: 1, AM: 1, AZ: 1 };

  function taxFor(iso, cityEn) {
    var c = byIso[iso];
    var reg = c ? c.reg : '';
    var ce = String(cityEn || '').toLowerCase();
    if (iso === 'KR') return ['korea', 'all'];
    if (iso === 'JP') {
      var sub = 'other';
      if (ce) {
        if (/(tokyo|yokohama|kamakura|nikko|fuji|hakone|shizuoka|niigata|nagano|matsumoto)/.test(ce)) sub = 'tokyo';
        else if (/(osaka|kyoto|kobe|nara|uji|himeji)/.test(ce)) sub = 'kansai';
        else if (/(fukuoka|kyushu|kumamoto|kagoshima|nagasaki|beppu|yufuin|oita|miyazaki|saga)/.test(ce)) sub = 'kyushu';
        else if (/(sapporo|hokkaido|hakodate|otaru|asahikawa|furano|biei)/.test(ce)) sub = 'hokkaido';
        else if (/(okinawa|naha|ishigaki|miyako)/.test(ce)) sub = 'okinawa';
      }
      return ['japan', sub];
    }
    if (iso === 'CN' || iso === 'HK' || iso === 'MO') {
      if (iso === 'HK' || iso === 'MO') return ['china', 'hongkong'];
      var s = 'other';
      if (ce) {
        if (/(shanghai|suzhou|hangzhou|wuxi|nanjing)/.test(ce)) s = 'shanghai';
        else if (/(beijing|tianjin)/.test(ce)) s = 'beijing';
        else if (/zhangjiajie/.test(ce)) s = 'zhangjiajie';
        else if (/huangshan/.test(ce)) s = 'huangshan';
        else if (/guilin/.test(ce)) s = 'guilin';
        else if (/(guangzhou|shenzhen|zhuhai|foshan)/.test(ce)) s = 'guangzhou';
        else if (/guizhou/.test(ce)) s = 'guizhou';
        else if (/(haikou|sanya)/.test(ce)) s = 'haikou';
        else if (/wuyishan/.test(ce)) s = 'wuyishan';
        else if (/(jingdezhen|jiangxi)/.test(ce)) s = 'jiangxi';
        else if (/yangzhou/.test(ce)) s = 'yangzhou';
        else if (/(chengdu|chongqing|kunming|lijiang)/.test(ce)) s = 'southwest';
        else if (/(xi'an|xian|urumqi|lhasa)/.test(ce)) s = 'silkroad';
      }
      return ['china', s];
    }
    if (iso === 'TW') {
      var t = 'other';
      if (ce) {
        if (/taipei/.test(ce)) t = 'taipei';
        else if (/(kaohsiung|tainan)/.test(ce)) t = 'kaohsiung';
      }
      return ['taiwan', t];
    }
    if (iso === 'MN' || iso === 'KP') return ['russia_ca', 'other'];
    if (reg === 'sea') {
      if (iso === 'VN') {
        if (ce) {
          if (/(da nang|hoi an|hue)/.test(ce)) return ['sea', 'danang'];
          if (/(hanoi|ha long|sapa)/.test(ce)) return ['sea', 'hanoi_sapa'];
          if (/(nha trang|phu quoc|da lat)/.test(ce)) return ['sea', 'nhatrang_phuquoc'];
        }
        return ['sea', 'vietnam_all'];
      }
      if (iso === 'TH') return ['sea', 'thailand'];
      if (iso === 'SG') return ['sea', 'bali_sg'];
      if (iso === 'ID') {
        if (!ce || /(bali|lombok)/.test(ce)) return ['sea', 'bali_sg'];
        return ['sea', 'other'];
      }
      if (iso === 'MY') return ['sea', 'malaysia'];
      if (iso === 'PH') return ['sea', 'philippines'];
      return ['sea', 'other'];
    }
    if (reg === 'eu') {
      if (iso === 'RU') {
        var rs = 'other';
        if (ce) {
          if (/(moscow|st\.? petersburg)/.test(ce)) rs = 'moscow';
          else if (/vladivostok/.test(ce)) rs = 'vladivostok';
        }
        return ['russia_ca', rs];
      }
      if (EU_WEST[iso]) return ['europe', 'west'];
      if (EU_NORTH[iso]) return ['europe', 'north'];
      if (EU_EAST[iso]) return ['europe', 'east'];
      if (EU_MED[iso]) return ['europe', 'caucasus_med'];
      return ['europe', 'other'];
    }
    if (reg === 'casia') {
      if (iso === 'KZ') return ['russia_ca', 'almaty'];
      if (iso === 'UZ') return ['russia_ca', 'uzbekistan'];
      if (iso === 'GE' || iso === 'AM' || iso === 'AZ') return ['russia_ca', 'caucasus'];
      return ['russia_ca', 'other'];
    }
    if (reg === 'namerica' || reg === 'latam') {
      if (iso === 'CA') return ['america', 'north_canada'];
      if (iso === 'US') {
        var as = 'other';
        if (ce) {
          if (/(honolulu|hawaii)/.test(ce)) as = 'hawaii';
          else if (/(new york|washington|boston|miami|orlando|chicago|philadelphia|atlanta|new orleans)/.test(ce)) as = 'useast';
          else if (/(los angeles|san francisco|las vegas|seattle|san diego|phoenix|denver|salt lake|anchorage)/.test(ce)) as = 'uswest';
        }
        return ['america', as];
      }
      return ['america', 'other'];
    }
    if (reg === 'oceania') {
      if (iso === 'NZ') return ['oceania', 'newzealand'];
      if (iso === 'GU' || iso === 'MP') return ['oceania', 'guam'];
      if (iso === 'AU') {
        var os = 'other';
        if (ce) {
          if (/sydney/.test(ce)) os = 'sydney';
          else if (/(gold coast|brisbane|cairns)/.test(ce)) os = 'goldcoast';
        }
        return ['oceania', os];
      }
      return ['oceania', 'other'];
    }
    if (reg === 'af') {
      if (iso === 'ZA') return ['africa', 'southafrica'];
      if (iso === 'KE' || iso === 'TZ') return ['africa', 'kenya_tanzania'];
      if (iso === 'NA' || iso === 'ZW' || iso === 'BW') return ['africa', 'namibia_zimbabwe'];
      if (iso === 'MG') return ['africa', 'madagascar'];
      return ['africa', 'other'];
    }
    return ['other', ''];
  }

  function setFormGroup(group, sub) {
    var fg = $('fGroup'), fs = $('fSub');
    if (!fg || !fs) return;
    var has = Array.prototype.some.call(fg.options, function (o) { return o.value === group; });
    if (!has) {
      var o = document.createElement('option');
      o.value = group;
      o.textContent = (group === 'other') ? '기타' : group;
      fg.appendChild(o);
    }
    fg.value = group;
    fg.dispatchEvent(new Event('change', { bubbles: true }));
    var okSub = sub && Array.prototype.some.call(fs.options, function (x) { return x.value === sub; });
    if (!okSub) {
      if (sub && sub !== 'all' && !fs.options.length) { /* no subs for this group (기타) */ }
      else if (Array.prototype.some.call(fs.options, function (x) { return x.value === 'other'; })) { sub = 'other'; okSub = true; }
      else if (fs.options.length) { sub = fs.options[0].value; okSub = true; }
    }
    if (okSub) fs.value = sub; else fs.value = '';
    fs.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function writeFormTags(tags) {
    var inp = $('fRegionTags');
    if (inp) { inp.value = tags; inp.classList.remove('err'); }
    syncFormChips();
  }

  function applySelection() {
    var dom = st.mode === 'domestic';
    var cur = dom ? st.draft.kr : st.draft.os;
    var items = cur.items || [];
    if (!items.length) {
      topToast(dom ? '국내 여행지역을 하나 이상 선택해 주세요' : '해외 여행지역을 하나 이상 선택해 주세요');
      return;
    }
    var repId = items.some(function (x) { return x.id === cur.rep; }) ? cur.rep : items[0].id;
    cur.rep = repId;
    var rep = items.filter(function (x) { return x.id === repId; })[0];
    var fScope = $('fScope');
    if (dom) {
      var prevSub = ($('fGroup') && $('fGroup').value === 'korea') ? ($('fSub') && $('fSub').value) : null;
      if (fScope) fScope.value = (fScope.value === '인바운드') ? '인바운드' : '국내';
      /* 기존 korea 세부지역(인바운드 시장)을 유지, 없으면 all(모든 시장) */
      setFormGroup('korea', 'all');
      if (prevSub && Array.prototype.some.call($('fSub').options, function (o) { return o.value === prevSub; })) {
        $('fSub').value = prevSub; $('fSub').dispatchEvent(new Event('change', { bubbles: true }));
      }
      var repLabel = rep.label;
      writeFormTags(fmtKrTags(items, repId));
      st.applied = clone(st.draft);
      topToast('🛰️ 국내 여행지역 ' + items.length + '곳 적용 — 대표지역 ★ ' + repLabel);
    } else {
      var iso = rep.iso;
      var tv = taxFor(iso, rep.kind === 'city' ? rep.cityEn : '');
      var grp = tv[0], sub = tv[1];
      if (fScope) fScope.value = (grp === 'korea') ? (fScope.value === '인바운드' ? '인바운드' : '국내') : '해외';
      setFormGroup(grp, sub);
      var repLab = rep.kind === 'city' ? (byIso[rep.iso].ko + ' · ' + rep.cityKo) : byIso[rep.iso].ko;
      writeFormTags(fmtOsTags(items, repId));
      st.applied = clone(st.draft);
      topToast('🛰️ 해외 여행지역 ' + items.length + '곳 적용 — 대표지역 ★ ' + repLab);
    }
    closeModal();
  }

  /* ================================================================ form-side chips */
  function syncFormChips() {
    var inp = $('fRegionTags'); if (!inp) return;
    var v = String(inp.value || '').trim();
    var box = $('rmFormBox'), chips = $('rmFormChips');
    if (!box || !chips) return;
    if (!v) { box.hidden = true; chips.innerHTML = ''; return; }
    box.hidden = false;
    chips.innerHTML = v.split(',').map(function (s) { return s.trim(); }).filter(Boolean).map(function (t) {
      var isRep = /^★/.test(t);
      var lab = t.replace(/^★\s*/, '');
      return '<span class="rmform-chip' + (isRep ? ' is-rep' : '') + '">' + (isRep ? '<span class="rmform-star">★</span>' : '') + esc(lab) + '</span>';
    }).join('');
  }

  function resetApplied() {
    st.applied = emptyState();
    st.draft = emptyState();
    st.krActive = null;
    st.osRegionFilter = 'sea';
  }

  /* ================================================================ boot wiring */
  function boot() {
    var btn = $('rmOpen');
    if (btn && !btn._rmBound) {
      btn._rmBound = true;
      btn.addEventListener('click', function () { open(); });
    }
    var inp = $('fRegionTags');
    if (inp && !inp._rmBound) {
      inp._rmBound = true;
      inp.addEventListener('input', syncFormChips);
    }
    syncFormChips();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  document.addEventListener('DOMContentLoaded', boot);

  window.MTA_REGMAP = {
    open: open,
    close: closeModal,
    syncFormChips: syncFormChips,
    resetApplied: resetApplied,
    getApplied: function () { return clone(st.applied); },
    _state: st
  };
})();
