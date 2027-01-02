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
var CACHE = 'mta-pwa-v133';  /* 2027-01-02 v133 — 🎬 #product 「영상으로 상품 초안 (베타)」 — A안 3번째 콤팩트 카드 · 영상 60초(±0.5초 여유)·30MB 이하 가드 · 대표 컷 3장 자동 추출(긴 변 960px·JPEG 0.78 · 원본 영상 미업로드 thumbnail_only_beta) · 대표 컷 탭 → 기존 슬림 멀티 사진 대표 자동 추가 · 캡션 「초안 자동 채우기」(기존 30초 자동 정리 재사용 + 특가·유효기간·환불 메모·불릿 포함 보완) · 판매가 기본 상담 후 확정가 · 저작권 확인 필수(__mta.video_draft) · 크리에이터·인플루언서 업로드 안내 5줄 접이식 · ← 다른 방법 선택 시 Object URL 해제 · .abd-t 가로 스크롤 래퍼 */  /* 2027-01-02 v132 — 🚀 파트너 첫 화면 단순화(승인 견본 mt-home-redesign-preview-20270102 그대로) · 인사 + 실제 DB 상태 1줄(승인 대기 N건 등 실숫자) · 핵심 카드 3(상품 올리기→#product · 견적·일정표→문서 스튜디오 · 정산·내 상품 관리→등록 상품) · 바로가기 4(항공/BSP·호텔·골프 예약관·SL 휴먼타임즈) · 전달·협업 3(맨투맨 링크 복사·파트너 초대 복사·비회원 상담 창) · 전체 기능 더보기 4그룹 40개 전부 실제 화면 연결 · 헤더 공유/전체 메뉴 서랍 · 모바일 하단 내비(홈·상품·견적·정산·더보기) + AI 실무 FAB 회피(aiFabDodge) · 최고관리자 화면·게이트·권한 분리·#product v131 무수정 */  /* 2027-01-02 v131 — 🔧 #product 버그 5건 수정(상담 후 확정 토글 판매가 복원 · 승인 대기 행 모바일 390 레이아웃 · 수정 시 site 보존 · 목록 기본 필터 전체 · 상품명 기간 자동 파싱) · 슬림 멀티 사진(최대 8장 · 58px 정사각 썸네일 · 대표 배지 · × 삭제) · 사진 저작권 확인 체크 → __mta.photo_rights 기록 · 뒤로가기/수정 취소 보강 · AI 실무 FAB 가림 방지 확장 */  /* 2026-12-30 v130 — ✂️ #product A안(초간단 10초 등록)+B안(상세 3단계 정리) — 상단 세그먼트 탭 2개(새 상품 등록 / 등록된 상품 N) · A안 선택 카드 2개(📎 파일·카톡 던지고 끝 → #aiGo 자동 정리 → 본사 검수 요청 원클릭 / ✍️ 3칸만 직접 적기 = 상품명·지역·판매가(또는 상담 후 확정)+사진 1장 → 등록 요청, 기존 #fTitle·#fGroup/#fSub·#fB2c·#fB2cConsult·#fPhotos 와 양방향 동기화) · B안 = ＋ 상세 입력(3단계) 토글 → 기존 3단계 위저드 그대로 + 중복 제출 버튼 정리(단계별 주 1+보조 1, 모바일 하단 고정 바는 3단계에서만) · 필터 4줄 → 검색+상태+「필터 더보기 ▾」 · 기존 DOM id·파서·양식·저장 로직 무수정 · p130-css/p130-js 인라인 · sw mta-pwa-v130 */  /* 2026-12-30 v129 — ✅ 여행 서류 체크리스트 자동 생성기 (#checklist) — checklist.css?v=20261230a · checklist.js?v=20261230a (멤버스투어·맨투맨 바이트 동일) · 입력 4개 → 즉시 자동 생성 · 여권 권장 만료일(출발일+6개월)·D-Day·D-7/D-3/D-1 타임라인 · 가이드·인솔자용 기본 · localStorage 저장 · 카톡/메모 복사·인쇄/PDF(A4 1장)·초기화 · 외부 링크 0(내부 #insurance·#sos) · KO/EN/JA/ZH · 진입 사이드바·푸터·입장 화면 */  /* 2026-12-30 v128 — 🛍️ 엠샵 (M-Shop) 파트너 센터 B2B→B2C 실연동 수정: 파트너 센터(memberstour) 등록 상품 site:'both' 저장 + 맨투맨 sbPull 이 both·mantoman·members(≠none) 허용 → 맨투맨 엠샵 실시간 노출 · DB 재조회 시 shipMode 를 delivery 문구에서 역추론(숙소→sukbak·공항→gonghang·직배송/EMS→jikgu·모바일→mobile·그 외→kuknae) + tracks 를 cat 에서 매핑 → 새 브라우저에서도 배지·특화관 유지 · 상품 등록 폼 「정가(선택)」 입력칸(list_price 저장) · 셀러 매뉴얼 하자·오배송 환불 문구 전자상거래법 제17조 기준(수령 후 3개월 이내 또는 사실을 안 날부터 30일 이내) · mkmart.js?v=20261230mshop2 */  /* 2026-12-30 v127 — 🛡️ 승인센터 「현장 리포트 검수함」(2차 사람 승인 필수 · SL 휴먼타임즈 /news/ 연동) — 승인센터 서브탭 data-ap="reports" · 1차 자동 예비 검수 결과 배지(정상 / 🔴 고위험 확인 필요 / 중복 의심 / 외부 URL 감지 / 금지어·스팸) · 고위험 건은 「외교부 해외안전여행 경보·공식 발표 확인」 체크박스 없이는 승인 버튼 잠금(UI+DB 이중) · 승인/반려는 RPC field_reports_admin_review(x-erp-pin) · 조회는 RPC field_reports_admin_list · field_reports 테이블 미연결 시 로컬 미리보기(화면 확인용 예시 · 실제 제보 아님)로 정직 안내 · 딥링크 #field-reports/#reports · sw mta-pwa-v127 */  /* 2026-12-30 v126 — 🧭 GEO·SEO 보완 — 루트 /llms.txt(마크다운 요약) · JSON-LD(Organization·WebSite) · canonical 유지 · sw mta-pwa-v126 */  /* 2026-12-30 v125 — 🛍️ 엠샵 (M-Shop · 멤버스샵) 파트너 센터: mkmart.js?v=20261230mshop · mkmart.css?v=20261230mshop · #mshop · #mkmart(legacy) · #mkkfood → 엠샵 오버레이(입장 선택 화면보다 먼저 엠샵 열림 · #product 빠른 실행 「🛍️ 엠샵 상품 등록 · 입점」 버튼) · 사업부 select 라벨 「유통·마트 · 엠샵 (M-Shop) · K-FOOD」 · 통신판매중개 고지 · 배송 방식 배지 · 6개 특화관 · MEMBERS GOLD(#gold) 무수정 · sw mta-pwa-v125 */  /* 2026-12-29 v124 — #product 파트너 30초 초간편 등록: ① 「그냥 던지기」 1칸 입력 강조(한글·워드·엑셀·PDF·카톡 텍스트) + 필수 3칸 요약 바(상품명·출발 기간·B2B 입금가) + 「초안으로 본사 검수 요청」(빈칸 있어도 통과·DB 저장 없음) + 「지난 상품 복제」 · 대표 사진 오사카성 고정 제거(빈 상태 카드·사진 추가 유도) · Day N일차 중복/호텔 앞당김 수정 · 「1월 15일 출발」 한글 날짜 파싱 · 미리보기 4탭(상세일정·호텔·식사·포함·불포함) 실제 전환 + 핵심 정보(항공·객실·식사·최소인원·취소규정·Day 날짜/요일 배지) · 호텔 「·/」 분할 정리 · 여행 기간 중복 제거(칩 하나로) + 출발지 핵심 7개 + 더보기 토글 + 상시 출발 + 최소 2인 고정 배지 제거 · 페이스북 릴스(facebook.com/reel·share/r·fb.watch) 영상 URL 지원 · ncMailCard('본사') memberstour@kakao.com 통일 */  /* 2026-12-28 v123 — #product 3단계 슬림 마법사(① 파일 올리기·자동 정리 → ② 상품 정보·일정 확인 → ③ 요금·공개·등록) + 상단 단계 탭 「미입력 N」 빨간 배지 + 스마트 출발일·기간·운항요일 선택기(출발일 → 종료일·요일·기간 자동 계산 · 일차별 2/13(토) 배지) + 빨간불 필수 입력 체크(연한 빨간 배경·인라인 「필수 입력 필요」·요약 바 항목 칩 클릭 점프) + 미입력 시 정식 등록 하드 게이트 + 임시저장(브라우저 localStorage) + 미지원 양식 안전 폴백(접힘 참고 메모) + AI 만능 읽기 비활성 훅(MT_AI_DOC_PARSER_ENDPOINT=null) */  /* 2026-12-28 v122 — #product 간격·정렬 수정: 2·3열 그리드 안 .fld 위쪽 여백 0 + align-items:end 로 B2B 입금가·B2C 판매가·파트너 커미션 input 상단·하단 Y좌표 일치(10px 계단 현상 제거) · 상품코드/여행기간·여행구분/국가/세부지역·식사 3칸·달별/기간/특정일/요일별 요금 행(dep-grid) 정렬 통일 · B2C 판매가 placeholder 「미입력 시 상담 후 확정가」 · 모바일 390px AI 실무 플로팅 버튼이 양식/업로드 버튼 가리지 않게 자동 비켜섬 · 한글(.hwpx) 표준 상품 등록 양식 배포(📥 한글 양식 버튼) + browsers 내장 .hwpx(ZIP→Contents/section0.xml→hp:tbl) 파서 → 유형 S 자동 인식 100% · B2B 내부정보 0건 유출 · v121 유형 A/B/S 유지 */  /* 2026-12-28 v121 — 📥 표준 상품 등록 양식 2종(.xlsx·.docx) 배포 + #product 업로드 버튼 옆 다운로드 버튼 2개(📥 엑셀 양식·📥 워드 양식) · 유형 S(표준 양식) 전용 파서: 상품기본정보 13칸(고객 공개)·6칸(🔒 내부 전용) + 일차별일정_호텔 표(엑셀 8열·워드 4열) → 상품명·기간·복수 출발지·도착지·항공편·호텔(일차별)·식사·포함/불포함·요약·특전·참고 판매가 배지 100% 자동 매핑 · B2B 내부 6칸은 원가 배지+접힘 details 내부 메모로만 격리(공개 0건) · v120 유형 A/B 파서 100% 유지 */  /* 2026-12-28 v120 — 🛠️ Word(.docx) 파서 유형 B(일반·행사 전체일정표) 지원: 날짜|일정|호텔/식사 요약표 + 1일차~N일차 상세 문단 + 포함내역/불포함내역 통합 파싱(1개 상품) · 오르도스 DSN·후허하오트 HET 공항 사전 추가 · 인천·청주 복수 출발지(ICN+CJJ) 자동 선택 · 호텔 추출(혹은 동급→동급, 게르·리조트) 및 연속 같은 호텔 Day 2~3 묶음(3곳·4박) · 항공편 KN870 22:10→00:20+1 · 식사 일차별(조식·석식, 중식 불포함) · 부속 표(대회순서) 일차 참고 흡수 · 원화 참가비용 배지(참가·동반자·싱글차지)+B2C 판매가 적용 버튼(자동 확정 안 함) · 견적서 6개 상품(유형 A) 100% 유지 */  /* 2026-12-28 v119 — 🛠️ Word(.docx) 표 구조 보존 자동 파서 전면 개편: mammoth HTML 표(tr/td·병합·문단)에서 상품별 자동 분리(6개 상품) · 슬림 감지 카드 클릭 적용 · 상품명 정리(★·견적서 제거, 0Z→OZ) · HTL: 숙박 호텔 일차별 추출 · 출발/도착 공항 매칭(HGH 항주 등)·ICNP 오매칭 수정 · 포함/불포함 띄어쓰기 대응 · B2B 원가(지상비/쇼핑/노쇼핑/식사요금) 1줄 배지 + 접힘 내부 메모 격리 · B2C 판매가 직접 입력(상담 후 확정가) · B2C 미리보기 실시간 반영(호텔·포함/불포함·일차별 일정·노출) */  /* 2026-12-28 v118 — 💍 맨투맨 #honeymoon 허니문 3갈래(해외·국내·방한 9코스) 상담 연결: KIND_LABEL honeymoon '💍 허니문' · [HM_META] 파서(hm_scope·region_key·region_label·region_nodes·routing_policy='hq_plus_verified_partner'·k_wedding_link) · 오더 카드 💍 허니문 + 갈래(🌏 해외 / 🇰🇷 국내 / ✈️ 방한) + 📍 대상 지역/국가 배지 · 견적 필터「💍 허니문」 · 통합검색·알림 요약 */  /* 2026-12-28 v117 — 🏛️ 관공서·의전(/gov/) 문의 연결: KIND_LABEL gov_inquiry '🏛️ 관공서·의전' · [GOV_META] 파서(region_scope·region_key·region_label·routing_policy='hq_plus_verified_partner') · 오더 카드 ⭐ 본사 최우선 + 📍 대상 지역/국가 배지 · 견적 필터「🏛️ 관공서·의전」 · 일반 판매사 자동 배정 제외(ROUTE_SKIP_KINDS) */  /* 2026-12-27 v116 — 🧹 전수 점검 🟠·🟡 8건 일괄 정리: 사이드바 「SL 휴먼타임즈」 · 쿠칭 팸투어 4박6일·골프 3회 54홀 통일(에어아시아 코타키나발루 경유·운항편 확정 후 안내) · 사업자 관광사업 등록일 2023.7.26 표기 통일 · 이메일 공식 수신 memberstour@kakao.com 통일(booking@ 발신 전용) · loadTalk() 게이트 통과 전 talk_rooms 호출 스킵 · mta-vouchers.js?v=20261227a(샘플 트윈 1실) · share-pack.js?v=20261227b */
var CORE = ['./', './index.html', './manifest.json', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
  './haikou-products.js', './ferry-products.js', './robot-products.js', './airblock-series.js', './pus-products.js', './pilgrimage-products.js', './school-products.js', './honeymoon-products.js', './mta-taxonomy.js', './region-routing-v2.js', './copy-guard.css',
  './mta-regionmap.js', './mta-regionmap.css', './mta-regionmap-data.js', './mta-regionmap-kr.js', './share-pack.js?v=20261227b',
  './bsp-console.css?v=20261225a', './bsp-flight-provider.js?v=20261225a', './bsp-console.js?v=20261225a',
  './mta-vouchers.css?v=20261225a', './mta-vouchers.js?v=20261227a',
  './hotels-live.js?v=20261222b', './mt-flight-live.js?v=20261227a',
  './checklist.css?v=20261230a', './checklist.js?v=20261230a',
  './vendor/leaflet/leaflet.js', './vendor/leaflet/leaflet.css'];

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
