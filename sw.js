/*
  MEMBERS Tour / MAN TO MAN Korea — proprietary file: sw.js
  Origin: MTA-ORIGIN-20261209-62B21139
  © 2026 MAN TO MAN Korea · MEMBERS Tour. All rights reserved.
  Unauthorized reproduction, distribution or automated collection is prohibited.
  https://memberstourkorea.com/rights.html
*/
/* MEMBERS Tour — service worker.
   HTML is network-first (a fresh deploy shows immediately); images, icons and
   the manifest are cache-first so the installed app opens fast and offline. */
var CACHE = 'mta-pwa-v40';  /* 2026-12-17 v40 — 상품 올리기·삭제 상단 빠른 실행 + 모바일 상시 제출 바 + 국내/해외 엄격 분리 필터 */
var CORE = ['./', './index.html', './manifest.json', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
  './mta-taxonomy.js', './copy-guard.css'];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return c.addAll(CORE).catch(function () { /* a missing file must not block install */ });
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf('/sw.js') >= 0) return;

  var isHTML = req.mode === 'navigate' || url.pathname === '/' ||
    url.pathname.slice(-1) === '/' || url.pathname.slice(-5) === '.html';

  if (isHTML) {
    /* network-first: the live page always wins when there is a connection */
    e.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
        return res;
      }).catch(function () {
        return caches.match(req).then(function (hit) {
          return hit || caches.match('./index.html') || caches.match('./');
        });
      })
    );
    return;
  }

  /* cache-first for photographs, icons, the manifest and other assets */
  e.respondWith(
    caches.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
        }
        return res;
      });
    })
  );
});
