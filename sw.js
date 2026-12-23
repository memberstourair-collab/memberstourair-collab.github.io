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
var CACHE = 'mta-pwa-v86';  /* 2026-12-23 v86 — 🧹 QA 후속 — 레거시 노출 파일 3종 삭제(푸터 견본 링크 제거) · 미사용 관리자 해시 상수 제거 · 최고관리자 코드 해시 분리 교체(입장 코드 유지) · 검색·오더 목록 가격 표기 「상담 후 확정가」 통일 · 이전 v85 — 🛡️ 전수 QA 즉시 수정 — 공개 HTML·JS 주석의 입장 코드 평문 삭제(값 교체 없음) · 상조 채널 상단 영문 라벨을 SANGJO로 교정 · 옛 해시 딥링크(#golf #parkgolf #mkmart #studio #live #partner #sellers #flights #tours #docs #relay #erp) 라우팅 → 현재 패널 연결 · 이전 v84 — 🕊️ 상조 · 라이프케어 제휴 채널 — #sangjo 패널(5메뉴 슬림 소통·승인 하위 칩 · 홈 빠른 실행 · 통합 검색 ㅅㅈ/상조 · 해시 라우팅) · 상조회사 B2B 입점 신청(실DB inquiries kind='sangjo_partner' · 공정위 선불식 등록번호·선수금 보전기관 확인) · 고객 상담 접수(kind='sangjo_inquiry') 관리자 전용 목록·상태(접수/검토중/승인/종료) · 법적 안전 문구(제휴·입점 상조회사 연결 · 플랫폼 직접 선불 모집 없음) · 코드 체계 [상조(SJ)] 필터 칩 · 외국인 생활관 #living 13번째 카드 「상조 · 장례 · 본국 송환」 · 이전 v83 — ✨ AI 일정표 → 오더·견적 원클릭 연동 — 목적지·기간·인원·유형·메모 입력 → genie-api /api/chat 실제 AI 일정 초안(실패·타임아웃 시 12초 안에 기본 템플릿으로 자동 폴백 · 배지로 AI/템플릿 솔직 표시) → 「📥 오더·견적에 바로 저장」 클릭 1번 → 「접수(초안)」 오더 생성(Supabase inquiries kind='ai_itinerary' 실DB 저장 · 실패 시 localStorage 폴백 · 오더 본문에 Day 1~N·포함·불포함 통째 저장 · ERP1.meta 메모·감사 로그 · 📋 견적·오더 상세 · 📱 모바일 HTML 일정표 미리보기·다운로드) · 🏠 외국인 생활관 #living 복원 — 5메뉴 슬림 하위 화면(소통·승인 › 🏠 생활관 · 홈 빠른 실행 · 통합 검색 ㅇㄱㅇ/ㅅㅎㄱ) · 12대 서비스 mm #living 동기화(교통 · 택시 · 렌터카 · 주거 · 숙소 · 이사) · 고객 화면 보기(mantomankorea.com/#living) · living_inquiry 관리자 전용 실DB 접수 목록 · 🏷️ 거래처·판매사 올인원 코드 체계 필터 칩 [전체][여행·판매사(AGT)][기업체(CORP)][생활관(LIV)][골드(GLD)] · 이전 v82 — 💱 정산·ERP 표시용 기준 환율을 맨투맨과 같은 실시간 환율 소스(genie-api /api/rates)로 통일 · 실패 시 같은 폴백 상수 USD 1,380 · CNY 195 · JPY 9.3 · EUR 1,500 · 안내 문구 「참고용 · 실제 정산은 정산일 고시환율 기준」 · pass.js REF 동기화 · 이전 v81 — 🔐 파트너·판매사 화면 「👑 최고관리자」 전환 버튼 숨김(관리자 입장은 입장 화면 「최고 관리자 입장」·코드 입력 경로 유지) · 🧹 정산·ERP 안내 문구에서 내부 기술 표기(x-erp-pin·localStorage) 제거 → 「서버 연결 후 자동 동기화됩니다」·「관리자 인증이 필요합니다」 · 🧹 파트너 대시보드 중복 배너·KPI 카드 4개 제거(슬림 히어로 1세트만) · 이전 v80 — 🌴 해구(하이커우) 3종 모바일 일정표 병행 배포 — /itineraries/haikou-2n3d.html(2박3일 에어텔) · haikou-3n4d.html(3박4일 관광) · haikou-4n5d.html(4박5일 관광) · 금액 0건·판매가 빈 기입란·노쇼핑·노옵션·노팁(노노노) 강조 · 상품 3종 신규 MTA-OB-HAK23E·HAK34·HAK45T (Supabase products site=both · saleNote · mta-taxonomy v20261223a sub haikou) · 상품 카드 「판매가 별도 기입 / 문의」· 노노노 태그 · 「📱 모바일 일정표 열기」 버튼 · 이전 v79 — 🧹 기업 전용 데모(CORP-DEMO) 표시 이름을 맨투맨(/corp/)과 동일하게 「샘플기업 (데모)」(Sample Corp (Demo)) 로 동기화(이전 법인명과 혼동되는 데모명 제거 · 사내 이메일 도메인 samplecorp.example) · 이전 v78 — 2026-12-22 v78 — ✈️🏨 멤버스 올인원 「상품 > 호텔·항공 조회」 — hotels-live.js 실시간 호텔 최저가(권역→나라→도시 · 한글 초성 ㅅㅇ → 서울 · 세금 포함 원화) + mt-flight-live.js 구글 플라이트 실시간 항공 최저가(왕복·편도·다구간 · 3자리 코드/공항명/한글 초성 ㅎㅍ 자동완성 · 직항만 · 성인/아동/유아) · 홈 빠른 실행·통합 검색(호텔/항공/ㅎㅌ/ㅎㄱ) 바로가기 · 이전 v77 — 🏨 hotels-live.js 공용 모듈 동기화(맨투맨·멤버스투어 공용) — 호텔 제휴·수수료·트립닷컴·부킹닷컴 문구 제거 · 전세계 권역(전체·한국·일본·중국·홍콩·대만·동남아·유럽·미주·중동·오세아니아)→나라→도시 2단 선택(69개 도시, 선택 시 자동 실시간 조회) · 도시·나라 한글 초성 검색(ㅅㅇ→서울·ㄷㅋ→도쿄·ㅇㅅㅋ→오사카·ㄷㄴ→다낭·ㅎㅍ→하이퐁·ㅎㅋ→홍콩/하이커우·ㅊㄷ→청두·ㅍㄹ→파리) · 이전 v76 — ✨ 5메뉴 슬림 개편 — 좌측(모바일 가로 탭) 10탭 → 5개 핵심 그룹(홈 · 상품 · 오더·견적 · 정산·ERP · 소통·승인) + 하위 칩(sub-chips) · 최고관리자 홈 🚨 지금 확인 필요한 것(승인 대기·원가 미입력 오더·연체 미수·미지급·골프·기업 신규 견적 실데이터) + 🔍 통합 검색(한글 초성 ㅇㅇㅁ → 에이맨컴퍼니/샘플기업 (데모) · AGT-/CORP-/LND-/오더번호) + 핵심 숫자 4개 + 최근 처리 · 파트너 홈 내 지표 4개 + 오늘 처리할 일 + 내 최근 오더 + 내 오더·내 상품 검색만(타사 정보 노출 0건) · 청록 #0c7c7b · 딥네이비 #0e2540 · 샴페인골드 #c9a96a · 기존 10탭 패널·기능·DB·권한 분리 유지 · 이전 v75 — 🔐 역할 분리 — 파트너·판매사 뷰는 내 실적만(대시보드 내 등록 상품·내 오더·내 정산 예정액·지급 완료액, dashPnl(총원가·순이익·마진율·판매사 커미션)·전사 매출·승인대기 심사 수치 비노출) · 정산·ERP는 파트너 전용 「내 정산」만(settlePnl·미수·미지급 원장(erp_*)·감사 로그·엑셀 다운로드·전체 판매사 코드 정산 비노출) · 거래처·판매사·승인센터 탭 파트너 모드 숨김 · 오더·Mtalk·알림 오더 선택도 내 코드만 · 원가·입금 버튼 최고관리자 전용 · 이전 v74 — ⛳ 맨투맨 골프·중국 11일 병행 동기화 — 골프 1분 간편 견적 문의(⛳ 골프 견적 · 🏢 기업 골프) 배지·필터·카운트 연동(예약·오더 · 기업 전용관 승인 큐 · Mtalk·문의 · 알림·메시징) · 중국 11일 상품 분류 MTA-OB-CN11(southwest) CODE_SUB 반영 · mta-taxonomy v20261222a · 이전 v73 — 📊 ERP 1단계 — 예약별 원가 5항목(랜드비·항공·호텔·가이드/차량·기타) 입력 → 순이익·마진 자동 계산 · 대시보드·정산 원장 손익 KPI(총매출·총원가·순이익·마진율) · 고객 입금(계약금·중도금·잔액) 기록+미수 잔액 · 오더 상태(접수→확정→행사중→정산완료→취소)·내부 메모·과세 구분(과세/영세율/면세) 라벨(총액÷1.1 계산 유지) · 변경 이력 감사 로그 · 미수·미지급 원장(erp_*) 신규 등록·수정·입금/지급 완료 처리 · 세무사 전달용 .xlsx(시트 6장) 다운로드 · 이전 v72 — 2026-12-21 v72 — 🛰️ 위성 지도 지역 선택 — 시·도 마커 위치 미세조정(부산·인천·세종·대전 라벨이 바다·옆 시로 벗어나던 것 보정) · 이전 v71 — 🛰️ 상품·AI 제작 「위성 지도로 지역 선택」 모달 — Leaflet + Esri World Imagery(실제 위성) + World_Boundaries_and_Places 라벨 · 국내 17개 시·도 경계·마커 + 전국통합 + 시·군·구 + 직접 입력 · 해외 12개 권역 + 237개국 + 390여 도시 + 태평양/대양 중심 전환 · 선택 최대 30곳 · 대표지역(★) · 선택 적용 시 여행 구분/국가·권역/세부지역/여행지역 태그(#fRegionTags) 자동 입력 · mta-regionmap.js/css · mta-regionmap-data.js · mta-regionmap-kr.js · vendor/leaflet · 이전 v70 — 🔔 알림·메시징 — 솔라피 알림톡 템플릿 8종 전체 카카오 승인 완료 반영(승인 8 · 반려 0 · 2026-12-21 14:14 기준) · 템플릿 카드 8종 모두 실제 KA01TP… Template ID + '승인 완료' 배지 · 최종 확정·D-1 2종 승인 완료로 편입('템플릿 검수 전' 배지 제거) · KPI '템플릿 승인 상태 8 / 8 — 8종 전체 승인 완료 · 카카오 검수 반려 0' · 미리보기 카톡 카드 '✓ 카카오 알림톡 · 승인 완료' · 이전 v69 — 💍 골드 파트너(멤버스 골드 무재고 판매사 프로그램) 메뉴 추가 — 멤버스 올인원 사이드바·탭에 💍 골드 파트너(#gold) · 히어로·본사 전담 vs 파트너 3가지 역할·금 4대 규칙·예상 수수료 시뮬레이터(24K 3%·18K 8%·14K 10%·랩다이아 8% · 2026-11-29 데모 금시세 기준)·FAQ 7문항·전용 링크 복사(AGT- 코드 연동)·사전 신청/문의(이 기기 저장 + 메일·카톡 연결) · 공개 /jewelry/ 미수정 · 이전 v68 — 🆘 SOS·상품 연락처에서 대표 휴대폰 번호 삭제 · 나라별 현지 경찰·구급·대사관·외교부 영사안전콜센터(+82-2-3210-0404) 안내 · 비긴급 문의는 카카오톡 채널(멤버스투어)·Mtalk 로 · talk.js v20261221a · 이전 v67 — 🔔 알림·메시징 KPI 카드 4개 클릭 이동(누적 발송 기록→발송 로그 전체 · 이메일→이메일 채널 필터 · 알림톡→알림톡 채널 필터 · 템플릿 검수 상태→템플릿 검수 카드) 부드러운 스크롤(데스크톱 고정 헤더 110px 오프셋 포함) · 발송 로그 채널 필터 칩(✉️ 이메일 · 💬 알림톡) 추가 · 이전 v66 — 기업 전용관 필터 바 가로 정렬 보정 · 이전 v65 — 🏢 기업 전용관(B2E) — 기업 고객 마스터(corp_clients · 1분 발급) · 원클릭 전용 링크·배너·iframe 생성기 · 출장 규정 실시간 판정(허용 캐빈·1박 상한·기준액 초과·임원실 외 비즈니스) · 기업 오더 & 승인/반려 큐 · 법인 후불 월말 통합 정산(공급가액·부가세 분리·부서별 지출 표)·기업 월말 통합 정산서 인쇄 · Supabase 미생성 시 localStorage 폴백 · 이전 2026-12-20 v64 — 🔔 알림·메시징 센터 — 실제 오더 선택·7단계(접수·예약금·잔액·확정·D-1·환불·정산) 알림 미리보기(dry_run)/실발송(Resend 이메일·Solapi 알림톡)·노란 카톡/이메일 미리보기·발송 로그(Supabase notification_logs ↔ localStorage)·정산 입금/환불/정산 버튼 자동 연동 · 이전 2026-12-20 v63 — 🏢 기업 전용(B2E) 코드 CORP- 지원 — 기업 전용 링크(mantomankorea.com/corp/) 예약·문의를 판매사 코드별 정산·오더에서 함께 집계(CORP-DEMO · 샘플기업 (데모) · [기업: …] 태그 인식) · 이전 2026-12-19 v62 — 🎬 엠라이브 일반 영상 파일(.mp4·.mov·.webm) 직접 올리기 — Supabase Storage 공개 버킷 mlive-videos 업로드(진행률·50MB 제한·원인별 안내) → #fVideoUrl 자동 채움, 영상 파일 URL 인식·정규화 · 이전 v61 — 🎬 엠라이브(M-Live) 영상 URL 지원 확장 — 유튜브 + 인스타그램 릴스·게시물(/reel/·/reels/·/p/·/tv/) + 틱톡(@user/video·단축 vt/vm.tiktok.com) 주소 인식·정규화(#fVideoUrl · AI 자동 추출) · 이전 v60 — 🎬 엠라이브(M-Live) 상품 올리기에 유튜브 · 라이브 영상 URL 입력칸(#fVideoUrl) 추가(일반·youtu.be·shorts·live 주소) · ✨ AI 자동 세팅이 본문의 유튜브 링크 자동 추출 · summary_ko 끝 [[mlive:URL]] 표식 저장(별도 컬럼 없음) · 이전 v59 — 🛡️ 2트랙 KYB 입점 신청(🇰🇷 국내 / 🌍 해외 + 증빙 첨부 5·4종) · 승인센터 실사 체크리스트 5단계 게이트(5개 체크 전 최종 승인 잠금) · 심사 메모 + 서류 보완 요청/반려 저장·표시 · 이전 v58 — 토스페이먼츠 심사 기준으로 입장 잠금 원복: 입장 잠금 저장소 sessionStorage → localStorage 복구, 입장 코드 유지(값 비공개) · 이전 v56 — 판매사 정산은 금액 있는 예약만(금액 미정 문의 제외) · 문의 제목에서 [판매사] 태그 정리 · 이전 v55 — 판매사 정산 입력 blur 중 innerHTML 교체 오류 수정(지연 렌더) · 이전 v54 — 판매사 정산: 첫 진입 시 AGT-AMEN 자동 선택 · 원장 커미션 반영 · 이전 v53 — 🏷️ 판매사(AGT-) 코드별 정산 — 예약·오더 판매사 코드 필터·배지, 정산·ERP 판매사 코드별 커미션(Com)·입금 확인·환불·패널티 차감 후 최종 정산액, 화이트라벨(에이맨컴퍼니 AGT-AMEN) 예약 자동 인식 · 이전 v52 — 단체·맞춤 문의 [지역] 태그를 오더 제목·요약·Mtalk 알림 목록에 표시 · 이전 v51 — 🌏 지역별 문의 알림·담당 배정 (거래처·판매사 배정표 · 오더 지역 필터 · [지역]→담당 배지 · 알림 문구 복사/메일/전화) · 이전 v50 — 크루즈 대권역(cruise) 분류·상품코드(MTA-CR-) 지원 · 이전 v49 — 세부지역 중국 '계림' 추가·복수 세부지역(광저우·계림) 동시 노출(mta-taxonomy v20261220a) · 이전 v48 — AI 자동 세팅: 어떤 파일(PDF·엑셀·워드·텍스트)을 올려도 「N일차 제목 — 시간 일정 · 식사 · 숙소」 표준 4탭 형식으로 저장(칸 쪼개짐·표 기호·숫자 조각 정리, 포함/불포함 대괄호 유지) · 이전 v47 — AI 자동 세팅 PDF·Excel(.xlsx/.xls)·Word(.docx) 본문 자동 읽기(vendor/pdf.js·SheetJS·mammoth) + 일정표 파서 보강 · 이전 v46 — 입장·관리자·파트너 코드 교체(값 비공개) */
var CORE = ['./', './index.html', './manifest.json', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
  './haikou-products.js', './mta-taxonomy.js', './copy-guard.css',
  './mta-regionmap.js', './mta-regionmap.css', './mta-regionmap-data.js', './mta-regionmap-kr.js',
  './hotels-live.js?v=20261222b', './mt-flight-live.js?v=20261222a',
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
