/*
  MAN TO MAN Korea / MEMBERS Tour — proprietary file: checklist.js
  © 2026 MAN TO MAN Korea · MEMBERS Tour. All rights reserved.
  https://mantomankorea.com/rights.html

  ✅ 여행 서류 체크리스트 자동 생성기 (#checklist) — 2026-12-30 (v20261230a)
  · 두 사이트 공통(mantomankorea.com · memberstourkorea.com) — 바이트 동일 배포
  · 입력 4개(목적지 · 여행자 · 여행 형태 · 출발일/인원) → 즉시 자동 생성
  · 용도 탭: 👤 손님용 / 🧭 가이드·인솔자용 (멤버스 올인원은 가이드·인솔자용 기본)
  · 여권 권장 만료일(출발일 + 6개월) · D-Day · D-7/D-3/D-1 타임라인 자동 계산
  · 체크박스 + 진행률 + localStorage 자동 저장 · 카톡/메모 복사 · 인쇄/PDF(A4 1장) · 초기화
  · 외부 링크 0건(내부 #insurance · #sos 연동만) · KO/EN/JA/ZH (그 외 언어는 EN 폴백)
  ========================================================================== */
(function () {
  'use strict';
  if (window.CHECKLIST && window.CHECKLIST.v === '20261230a') return;

  var VERSION = '20261230a';
  var SITE = (window.PP_SITE === 'mm' || window.PP_SITE === 'mt') ? window.PP_SITE
    : (/memberstour/i.test(location.hostname) ? 'mt'
      : (/mantoman/i.test(location.hostname) ? 'mm'
        : (document.getElementById('mtGate') ? 'mt' : 'mm')));

  /* ------------------------------------------------------------ helpers */
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()); }
  function iso(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function parseIso(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    if (!m) return null;
    var d = new Date(+m[1], +m[2] - 1, +m[3]);
    if (d.getFullYear() !== +m[1] || d.getMonth() !== +m[2] - 1 || d.getDate() !== +m[3]) return null;
    return d;
  }
  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function addMonths(d, n) {
    var y = d.getFullYear(), m = d.getMonth() + n, day = d.getDate();
    var last = new Date(y, m + 1, 0).getDate();
    if (day > last) day = last;
    return new Date(y, m, day);
  }
  function todayMid() { var t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); }
  function daysBetween(a, b) { return Math.round((b.getTime() - a.getTime()) / 86400000); }
  function fillT(s, map) {
    return String(s == null ? '' : s).replace(/\{(\w+)\}/g, function (m, k) {
      return (map && map[k] != null) ? String(map[k]) : m;
    });
  }
  function hasHangul(s) { return /[가-힣]/.test(String(s || '')); }

  /* ------------------------------------------------------------ 4개 국어 */
  function tr(o) { if (!o) return ''; var l = S.lang || 'ko'; return o[l] || o.en || o.ko || ''; }

  function rawSiteLang() {
    if (SITE === 'mt') {
      try { var h = (document.documentElement.getAttribute('lang') || '').toLowerCase(); if (h) return h; } catch (e) {}
      try { return (localStorage.getItem('mta_portal_lang') || 'ko').toLowerCase(); } catch (e2) { return 'ko'; }
    }
    try { if (window.MM_I18N && typeof window.MM_I18N.lang === 'function') { var l = window.MM_I18N.lang(); if (l) return String(l).toLowerCase(); } } catch (e3) {}
    try { var s = localStorage.getItem('mm_lang'); if (s) return String(s).toLowerCase(); } catch (e4) {}
    try { return (document.documentElement.getAttribute('lang') || 'ko').toLowerCase(); } catch (e5) { return 'ko'; }
  }
  function detectLang() {
    var l = rawSiteLang();
    if (l.indexOf('ko') === 0) return 'ko';
    if (l.indexOf('ja') === 0) return 'ja';
    if (l.indexOf('zh') === 0) return 'zh';
    if (l.indexOf('en') === 0) return 'en';
    /* 지원하지 않는 언어(러·아랍·히브리 등)는 영어로 폴백 — 한글 누수 0건 */
    return 'en';
  }

  var U = {
    brand: { ko: '여행 서류 체크리스트', en: 'Travel document checklist', ja: '旅行書類チェックリスト', zh: '旅行证件清单' },
    nav: { ko: '여행 서류 체크리스트', en: 'Travel document checklist', ja: '旅行書類チェックリスト', zh: '旅行证件清单' },
    navSub: { ko: '출발 전 서류 · 목적지별 확인 · 인쇄·카톡 복사', en: 'Pre-departure docs · destination checks · print & copy', ja: '出発前の書類・目的地別確認・印刷/コピー', zh: '出发前证件·目的地确认·打印/复制' },
    dock: { ko: '서류 체크', en: 'Docs', ja: '書類チェック', zh: '证件清单' },
    heroTitle: { ko: '출발 전, 빠진 서류 없게.', en: 'No missing documents before you go.', ja: '出発前、書類の抜け漏れなく。', zh: '出发前，一份都不落下。' },
    heroSub: { ko: '목적지와 출발일만 고르면 필요한 서류와 준비물을 자동으로 정리해 드려요.', en: 'Pick a destination and departure date — your documents and to-dos are sorted automatically.', ja: '目的地と出発日を選ぶだけ。必要な書類と準備物を自動で整理します。', zh: '只需选择目的地与出发日期，所需证件和准备事项自动整理。' },
    close: { ko: '닫기', en: 'Close', ja: '閉じる', zh: '关闭' },
    segLabel: { ko: '용도 선택', en: 'View for', ja: '用途の選択', zh: '选择用途' },
    formLabel: { ko: '여행 정보 입력', en: 'Trip details', ja: '旅行情報の入力', zh: '填写旅行信息' },
    stepDest: { ko: '어디로 가시나요?', en: 'Where are you going?', ja: 'どこへ行きますか？', zh: '去哪里？' },
    stepTraveler: { ko: '여행자는 누구인가요?', en: 'Who is travelling?', ja: '旅行者はどなたですか？', zh: '旅客是谁？' },
    stepTrip: { ko: '여행 형태', en: 'Trip type', ja: '旅行形態', zh: '出行类型' },
    stepWhen: { ko: '출발일 · 인원', en: 'Departure date · party size', ja: '出発日・人数', zh: '出发日期·人数' },
    departure: { ko: '출발일', en: 'Departure date', ja: '出発日', zh: '出发日期' },
    pax: { ko: '인원 (선택)', en: 'Guests (optional)', ja: '人数（任意）', zh: '人数（可选）' },
    paxPh: { ko: '예: 2', en: 'e.g. 2', ja: '例: 2', zh: '例：2' },
    inboundNote: { ko: '외국인 방한을 선택하면 목적지는 대한민국으로 적용됩니다.', en: 'For foreign visitors to Korea, the destination is fixed to Korea.', ja: '訪韓を選ぶと目的地は韓国になります。', zh: '选择访韩时，目的地固定为韩国。' },
    statDday: { ko: '출발까지', en: 'Until departure', ja: '出発まで', zh: '距出发' },
    statExp: { ko: '권장 여권 만료일', en: 'Recommended passport expiry', ja: '推奨パスポート有効期限', zh: '建议护照有效期' },
    statExpSub: { ko: '이 날짜 이후까지 유효', en: 'valid beyond this date', ja: 'この日以降まで有効', zh: '有效期需超过该日' },
    statPct: { ko: '준비 완료율', en: 'Ready', ja: '準備完了率', zh: '完成率' },
    statsLabel: { ko: '핵심 요약', en: 'Key figures', ja: '要点', zh: '关键摘要' },
    progress: { ko: '준비 진행률', en: 'Preparation', ja: '準備の進捗', zh: '准备进度' },
    doneN: { ko: '{n} / {m} 완료', en: '{n} / {m} done', ja: '{n} / {m} 完了', zh: '已完成 {n} / {m}' },
    done: { ko: '완료', en: 'Done', ja: '完了', zh: '完成' },
    copy: { ko: '📋 카톡/메모 복사', en: '📋 Copy for chat / notes', ja: '📋 コピー（チャット・メモ）', zh: '📋 复制到聊天/备忘录' },
    print: { ko: '🖨 인쇄 / PDF 저장', en: '🖨 Print / Save PDF', ja: '🖨 印刷 / PDF保存', zh: '🖨 打印 / 保存PDF' },
    reset: { ko: '↺ 체크 초기화', en: '↺ Reset checks', ja: '↺ チェックをリセット', zh: '↺ 重置勾选' },
    secReq: { ko: '필수 서류', en: 'Required documents', ja: '必須書類', zh: '必备证件' },
    secDest: { ko: '목적지 맞춤 확인', en: 'Destination checks', ja: '目的地別チェック', zh: '目的地专属确认' },
    secDestIn: { ko: '방한 맞춤 확인', en: 'Korea arrival checks', ja: '訪韓チェック', zh: '访韩专属确认' },
    secTrip: { ko: '여행 형태 맞춤 준비', en: 'Trip-type preparation', ja: '旅行形態別の準備', zh: '按出行类型准备' },
    secGuide: { ko: '가이드 · 인솔자용 추가', en: 'Guide · tour leader extras', ja: 'ガイド・添乗員用の追加', zh: '导游·领队额外事项' },
    secTl: { ko: '출발 전 타임라인', en: 'Before departure', ja: '出発前タイムライン', zh: '出发前时间线' },
    disc: { ko: '※ 2026년 기준 일반 안내 · 출발 전 대사관/공식 채널 최종 확인 필수', en: '※ General information as of 2026 · always confirm with the embassy or official channel before departure', ja: '※ 2026年時点の一般的なご案内 · 出発前に大使館・公式チャネルで最終確認が必要です', zh: '※ 2026年一般信息 · 出发前请务必向大使馆/官方渠道最终确认' },
    foot: { ko: '서류·입국 규정은 시기와 개인 상황에 따라 달라질 수 있습니다. 체크 상태는 이 기기에 자동 저장됩니다.', en: 'Document and entry rules may change by date and personal circumstances. Your checks are saved on this device.', ja: '書類・入国規定は時期や個人の状況により変わることがあります。チェック状態はこの端末に自動保存されます。', zh: '证件与入境规定可能因时期及个人情况而异。勾选状态会自动保存在本设备。' },
    btnIns: { ko: '🛡️ 여행자보험 안내', en: '🛡️ Travel insurance', ja: '🛡️ 旅行保険のご案内', zh: '🛡️ 旅行保险说明' },
    btnSos: { ko: '🆘 24시간 SOS 열기', en: '🆘 Open 24h SOS', ja: '🆘 24時間SOSを開く', zh: '🆘 打开24小时SOS' },
    insNote: { ko: '여행자보험은 담당 매니저 상담으로 안내해 드려요.', en: 'Travel insurance is arranged through your dedicated manager.', ja: '海外旅行保険は担当マネージャーがご案内します。', zh: '旅行保险由专属经理为您安排。' },
    copied: { ko: '✅ 체크리스트를 복사했어요 — 카톡·메모에 붙여넣기', en: '✅ Checklist copied — paste into chat or notes', ja: '✅ チェックリストをコピーしました — チャットやメモに貼り付け', zh: '✅ 已复制清单 — 粘贴到聊天或备忘录' },
    copyFail: { ko: '복사가 차단됐어요 — 직접 선택해 주세요', en: 'Copy was blocked — please select the text manually', ja: 'コピーがブロックされました — 手動で選択してください', zh: '复制被阻止 — 请手动选择文字' },
    resetDone: { ko: '체크를 모두 비웠어요', en: 'All checks cleared', ja: 'チェックをすべて解除しました', zh: '已清除所有勾选' },
    sosTitle: { ko: '24시간 긴급 SOS', en: '24-hour emergency SOS', ja: '24時間緊急SOS', zh: '24小时紧急求助' },
    sosNote: { ko: '번호를 누르면 복사됩니다. 해외 현지 경찰·구급 번호는 체류 국가의 공식 번호를 확인하세요.', en: 'Tap a number to copy it. For local police or ambulance abroad, check the official number of the country you are in.', ja: '番号をタップするとコピーされます。海外の現地警察・救急番号は滞在国の公式番号をご確認ください。', zh: '点击号码即可复制。海外当地警察·急救电话请确认所在国家的官方号码。' },
    sosCopied: { ko: '📋 번호가 복사되었어요', en: '📋 Number copied', ja: '📋 番号をコピーしました', zh: '📋 已复制号码' },
    sosClose: { ko: '닫기', en: 'Close', ja: '閉じる', zh: '关闭' },
    inboundName: { ko: '대한민국(방한)', en: 'Korea (inbound)', ja: '韓国（訪韓）', zh: '韩国（访韩）' },
    copy1: { ko: '{dest} · {traveler} · {trip}', en: '{dest} · {traveler} · {trip}', ja: '{dest}・{traveler}・{trip}', zh: '{dest}·{traveler}·{trip}' },
    copy2: { ko: '출발일 {date} ({dd}) · 여권 권장 만료일 {exp} 이후{paxPart} · {purpose}', en: 'Departure {date} ({dd}) · passport valid until {exp} or later{paxPart} · {purpose}', ja: '出発日 {date}（{dd}）・推奨パスポート有効期限 {exp} 以降{paxPart}・{purpose}', zh: '出发日期 {date}（{dd}）· 建议护照有效期至 {exp} 之后{paxPart}·{purpose}' },
    copy3: { ko: '진행률 {n}/{m} ({pct}%)', en: 'Progress {n}/{m} ({pct}%)', ja: '進捗 {n}/{m}（{pct}%）', zh: '进度 {n}/{m}（{pct}%）' },
    paxPart: { ko: ' · {pax}명', en: ' · {pax} pax', ja: '・{pax}名', zh: '·{pax}人' },
    printKicker: { ko: 'MEMBERS CARE · TRAVEL DOCUMENTS', en: 'MEMBERS CARE · TRAVEL DOCUMENTS', ja: 'MEMBERS CARE · TRAVEL DOCUMENTS', zh: 'MEMBERS CARE · TRAVEL DOCUMENTS' }
  };

  /* ------------------------------------------------------------ 선택지 */
  var DESTS = [
    { id: 'domestic', ic: '🚄', t: { ko: '국내여행', en: 'Korea (domestic)', ja: '韓国国内', zh: '韩国国内' } },
    { id: 'japan', ic: '🗾', t: { ko: '일본', en: 'Japan', ja: '日本', zh: '日本' } },
    { id: 'china', ic: '🐼', t: { ko: '중국(본토·하이난)', en: 'China (mainland · Hainan)', ja: '中国（本土・海南）', zh: '中国（大陆·海南）' } },
    { id: 'vietnam', ic: '🛵', t: { ko: '베트남', en: 'Vietnam', ja: 'ベトナム', zh: '越南' } },
    { id: 'thailand', ic: '🐘', t: { ko: '태국', en: 'Thailand', ja: 'タイ', zh: '泰国' } },
    { id: 'taiwan', ic: '🧋', t: { ko: '대만', en: 'Taiwan', ja: '台湾', zh: '台湾' } },
    { id: 'hkmacau', ic: '🌃', t: { ko: '홍콩·마카오', en: 'Hong Kong · Macau', ja: '香港・マカオ', zh: '香港·澳门' } },
    { id: 'sea', ic: '🌴', t: { ko: '동남아(싱가포르·말레이시아 등)', en: 'Southeast Asia (Singapore, Malaysia…)', ja: '東南アジア（シンガポール・マレーシア等）', zh: '东南亚（新加坡·马来西亚等）' } },
    { id: 'europe', ic: '🏰', t: { ko: '유럽(솅겐)', en: 'Europe (Schengen)', ja: 'ヨーロッパ（シェンゲン）', zh: '欧洲（申根）' } },
    { id: 'america', ic: '🗽', t: { ko: '미주(미국·캐나다)', en: 'North America (USA · Canada)', ja: '米州（米国・カナダ）', zh: '美洲（美国·加拿大）' } },
    { id: 'other', ic: '🌐', t: { ko: '기타 해외', en: 'Other destinations', ja: 'その他の海外', zh: '其他海外' } }
  ];
  var TRAVELERS = [
    { id: 'korean', ic: '🪪', t: { ko: '한국인(내국인)', en: 'Korean national', ja: '韓国人（国内居住者）', zh: '韩国人（本国人）' } },
    { id: 'inbound', ic: '🛬', t: { ko: '외국인 방한(인바운드)', en: 'Foreign visitor to Korea (inbound)', ja: '外国人 訪韓（インバウンド）', zh: '外国人访韩（入境）' } }
  ];
  var TRIPS = [
    { id: 'free', ic: '🎒', t: { ko: '자유여행', en: 'Independent travel', ja: '個人旅行', zh: '自由行' } },
    { id: 'group', ic: '🚌', t: { ko: '단체·패키지', en: 'Group · Package', ja: '団体・パッケージ', zh: '团体·跟团' } },
    { id: 'mice', ic: '💼', t: { ko: '기업 출장·MICE', en: 'Business trip · MICE', ja: '出張・MICE', zh: '企业出差·MICE' } },
    { id: 'student', ic: '🎓', t: { ko: '학생·수학여행', en: 'Student · School trip', ja: '学生・修学旅行', zh: '学生·修学旅行' } }
  ];
  var PURPOSES = [
    { id: 'guest', ic: '👤', t: { ko: '손님용', en: 'Traveler', ja: 'お客様用', zh: '旅客版' } },
    { id: 'guide', ic: '🧭', t: { ko: '가이드·인솔자용', en: 'Guide · tour leader', ja: 'ガイド・添乗員用', zh: '导游·领队版' } }
  ];
  function byId(arr, id) { for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i]; return null; }
  function mapById(arr) { var o = {}; arr.forEach(function (x) { o[x.id] = x; }); return o; }
  var DEST_MAP = mapById(DESTS), TRAV_MAP = mapById(TRAVELERS), TRIP_MAP = mapById(TRIPS), PURP_MAP = mapById(PURPOSES);

  /* ------------------------------------------------------------ 필수 서류 */
  var REQ = {
    passport: {
      t: { ko: '여권 원본 — 잔여 유효기간 6개월 이상', en: 'Original passport — at least 6 months validity remaining', ja: 'パスポート原本 — 残存有効期間6か月以上', zh: '护照原件 — 剩余有效期6个月以上' },
      s: { ko: '권장 만료일 {EXP} 이후 출발 · 6개월 미만이면 재발급 확인', en: 'Depart on or before {EXP} recommended expiry · renew if under 6 months', ja: '推奨有効期限 {EXP} 以降の出発 · 6か月未満なら再発行を確認', zh: '建议有效期至 {EXP} 之后出发 · 不足6个月请确认换发' }
    },
    visa: {
      t: { ko: '비자 / 전자여행허가 (ETA·ESTA 등)', en: 'Visa / e-travel authorisation (ETA, ESTA, etc.)', ja: 'ビザ／電子渡航認証（ETA・ESTA等）', zh: '签证／电子旅行许可（ETA·ESTA等）' }
    },
    flight: {
      t: { ko: '왕복 항공권 · E-티켓', en: 'Round-trip ticket · e-ticket', ja: '往復航空券・Eチケット', zh: '往返机票·电子客票' },
      s: { ko: '예약번호·영문 성명이 여권과 일치하는지 확인', en: 'Check the booking number and English name match the passport', ja: '予約番号・ローマ字氏名がパスポートと一致するか確認', zh: '确认预订号·英文姓名与护照一致' }
    },
    stay: {
      t: { ko: '숙소 바우처 · 예약 확인서', en: 'Accommodation voucher · booking confirmation', ja: '宿泊バウチャー・予約確認書', zh: '住宿凭证·预订确认单' },
      s: { ko: '호텔명·주소·체크인/아웃 날짜(영문) 저장', en: 'Save hotel name, address and check-in/out dates (in English)', ja: 'ホテル名・住所・チェックイン/アウト日を保存', zh: '保存酒店名称·地址·入住/退房日期（英文）' }
    },
    insDoc: {
      t: { ko: '여행자보험 증권', en: 'Travel insurance certificate', ja: '海外旅行保険の証明書', zh: '旅行保险凭证' },
      s: { ko: '가입 확인서·보장 내용·24시간 긴급 연락처', en: 'Policy confirmation, coverage and 24-hour emergency number', ja: '加入確認書・補償内容・24時間緊急連絡先', zh: '投保确认书·保障内容·24小时紧急联系电话' }
    }
  };

  /* 비자 / 전자여행허가 — 목적지별 핵심 확인 */
  var VISAS = {
    domestic: { ko: '국내여행 — 비자 불필요 · 신분증 지참', en: 'Domestic trip — no visa · bring ID', ja: '国内旅行 — ビザ不要・身分証携帯', zh: '国内旅行 — 无需签证·携带身份证件' },
    japan: { ko: '무비자 90일 이내 · 온라인 입국신고 확인', en: 'Visa-free up to 90 days · check online arrival registration', ja: 'ビザなし90日以内・オンライン入国登録を確認', zh: '免签90天以内·确认在线入境申报' },
    china: { ko: '무비자 대상·체류 기간·연장 여부 확인', en: 'Check visa-free eligibility, stay length and extension', ja: 'ビザ免除対象・滞在期間・延長の有無を確認', zh: '确认免签对象·停留期限及是否延长' },
    vietnam: { ko: '무비자 45일 이내 · 연장·재입국 규정 확인', en: 'Visa-free up to 45 days · check extension and re-entry rules', ja: 'ビザなし45日以内・延長・再入国規定を確認', zh: '免签45天以内·确认延期及再次入境规定' },
    thailand: { ko: '무비자 90일 이내 · TDAC 사전 제출', en: 'Visa-free up to 90 days · submit TDAC in advance', ja: 'ビザなし90日以内・TDAC事前提出', zh: '免签90天以内·提前提交TDAC' },
    taiwan: { ko: '무비자 90일 이내 · TWAC 사전 제출', en: 'Visa-free up to 90 days · submit TWAC in advance', ja: 'ビザなし90日以内・TWAC事前提出', zh: '免签90天以内·提前提交TWAC' },
    hkmacau: { ko: '무비자 체류 기간 확인(홍콩·마카오 각각)', en: 'Check visa-free stay period (Hong Kong and Macau separately)', ja: 'ビザなし滞在期間を確認（香港・マカオ別々）', zh: '确认免签停留期限（香港·澳门分别）' },
    sea: { ko: '국가별 무비자 기간·전자입국신고(SGAC·MDAC 등)', en: 'Per-country visa-free stay · e-arrival cards (SGAC, MDAC…)', ja: '国別のビザなし期間・電子入国申告（SGAC・MDAC等）', zh: '各国免签期限·电子入境申报（SGAC·MDAC等）' },
    europe: { ko: '솅겐 무비자 90일/180일 · EES·ETIAS 일정 확인', en: 'Schengen visa-free 90/180 days · check EES and ETIAS schedule', ja: 'シェンゲン ビザなし90日/180日・EES・ETIASの日程確認', zh: '申根免签90/180天·确认EES·ETIAS日程' },
    america: { ko: '미국 ESTA · 캐나다 eTA 사전 승인', en: 'US ESTA · Canada eTA pre-approval', ja: '米国ESTA・カナダeTAの事前承認', zh: '美国ESTA·加拿大eTA提前批准' },
    other: { ko: '대사관·공식 채널에서 비자·입국 조건 확인', en: 'Check visa and entry rules with the embassy / official channel', ja: '大使館・公式チャネルでビザ・入国条件を確認', zh: '向大使馆·官方渠道确认签证及入境条件' },
    inbound: { ko: 'K-ETA 또는 비자 대상 여부 확인', en: 'Check K-ETA or visa eligibility', ja: 'K-ETAまたはビザの対象か確認', zh: '确认是否适用K-ETA或签证' }
  };

  /* ------------------------------------------------------------ 목적지별 맞춤 확인 (외부 링크 0) */
  var DEST_ITEMS = {
    japan: [
      { t: { ko: '무비자 체류(90일 이내) 해당 여부 확인', en: 'Check visa-free stay (up to 90 days)', ja: 'ビザなし滞在（90日以内）の対象か確認', zh: '确认是否适用免签（90天以内）' },
        s: { ko: '초과 체류·취업 목적은 별도 비자 필요', en: 'Longer stays or work require a separate visa', ja: '90日超の滞在・就労目的は別途ビザが必要', zh: '超过90天或工作目的需另行办理签证' } },
      { t: { ko: '온라인 입국신고 · 세관신고 사전 등록(Visit Japan Web 등)', en: 'Register arrival & customs declaration online (Visit Japan Web etc.)', ja: 'オンライン入国申告・税関申告を事前登録（Visit Japan Web等）', zh: '提前在线登记入境·海关申报（Visit Japan Web等）' },
        s: { ko: '도착 후 QR 제시로 입국 심사 간소화', en: 'Show the QR on arrival for faster clearance', ja: '到着後にQRを提示すると入国審査がスムーズ', zh: '抵达后出示二维码，通关更快捷' } },
      { t: { ko: '숙소 주소 · 첫날 연락처 영문 메모', en: 'Note the hotel address and first-day contact in English', ja: '宿泊先住所・初日の連絡先を英語でメモ', zh: '用英文记下住宿地址·首日联系方式' },
        s: { ko: '입국심사에서 체류지·연락처를 물을 수 있음', en: 'Immigration may ask for your address and contact', ja: '入国審査で滞在先・連絡先を聞かれる場合あり', zh: '入境审查可能询问住宿地及联系方式' } },
      { t: { ko: '교통 패스 · JR 패스 수령 조건 확인', en: 'Check transport pass / JR Pass pickup rules', ja: '交通パス・JRパスの受け取り条件を確認', zh: '确认交通通票·JR Pass领取条件' },
        s: { ko: '여권 원본 지참 · 현지 교환·발권 조건 확인', en: 'Bring your original passport · check local exchange rules', ja: 'パスポート原本持参・現地交換条件を確認', zh: '携带护照原件·确认当地兑换规则' } }
    ],
    china: [
      { t: { ko: '한국인 무비자 대상 · 체류 기간(30일) 확인', en: 'Check visa-free eligibility for Koreans · stay (30 days)', ja: '韓国人のビザ免除対象・滞在期間（30日）を確認', zh: '确认韩国人免签对象·停留期限（30天）' },
        s: { ko: '시행 연장·변동 여부는 출발 전 공식 발표 확인', en: 'Confirm extension or changes via official notice before departure', ja: '延長・変更の有無は出発前に公式発表で確認', zh: '是否延长或变更，出发前请查官方公告' } },
      { t: { ko: '하이난 등 지역별 무비자 조건 · 입국 가능 공항 확인', en: 'Check regional visa-free rules (Hainan etc.) and eligible airports', ja: '海南など地域別のビザ免除条件・入国可能空港を確認', zh: '确认海南等地区免签条件·可入境机场' },
        s: { ko: '지역별 체류 범위·허용 공항이 다를 수 있음', en: 'Stay area and allowed airports may differ by region', ja: '地域により滞在範囲・利用空港が異なる場合あり', zh: '不同地区停留范围·可用机场可能不同' } },
      { t: { ko: '입국 후 체류 신고(호텔 대행 / 비호텔 24시간 내) 확인', en: 'Check accommodation registration after arrival (hotel handles it / within 24h if not a hotel)', ja: '入国後の滞在届出（ホテル代行／ホテル以外は24時間以内）を確認', zh: '确认入境后住宿登记（酒店代办／非酒店24小时内）' },
        s: { ko: '숙소 주소·연락처를 준비하세요', en: 'Prepare your address and contact', ja: '滞在先住所・連絡先を用意', zh: '请准备住宿地址·联系方式' } },
      { t: { ko: '온라인 입국신고서(해당 시) · 여권 잔여 6개월 확인', en: 'Online arrival card (if applicable) · 6 months passport validity', ja: 'オンライン入国申告書（該当時）・パスポート残存6か月確認', zh: '在线入境申报（如适用）·护照剩余6个月有效期' },
        s: { ko: '항공사·출입국 요청 시 제시', en: 'Show it if requested by airline or immigration', ja: '航空会社・入国審査の求めに応じて提示', zh: '航空公司或边检要求时出示' } },
      { t: { ko: '현지 결제 수단(알리페이·위챗페이) · 오프라인 결제 준비', en: 'Set up local payment (Alipay · WeChat Pay) and prepare offline payment', ja: '現地決済（Alipay・WeChat Pay）・オフライン決済の準備', zh: '准备当地支付（支付宝·微信支付）及线下付款' } }
    ],
    vietnam: [
      { t: { ko: '무비자 체류 기간(45일) · 연장·재입국 규정 확인', en: 'Check visa-free stay (45 days) · extension and re-entry rules', ja: 'ビザなし滞在期間（45日）・延長・再入国規定を確認', zh: '确认免签停留期限（45天）·延期及再次入境规定' },
        s: { ko: '2026년 기준 · 변경 가능성 있음', en: 'As of 2026 · subject to change', ja: '2026年時点・変更の可能性あり', zh: '2026年基准·可能变更' } },
      { t: { ko: '여권 잔여 유효기간 6개월 이상 권장', en: 'Passport valid for at least 6 months recommended', ja: 'パスポート残存有効期間6か月以上を推奨', zh: '建议护照剩余有效期6个月以上' },
        s: { ko: '입국 심사 시 요청 가능', en: 'May be requested at immigration', ja: '入国審査で求められる場合あり', zh: '入境审查时可能要求出示' } },
      { t: { ko: '출입국 신고 · 입국카드(해당 시) 작성 준비', en: 'Prepare entry declaration / arrival card (if applicable)', ja: '出入国申告・入国カード（該当時）の記入準備', zh: '准备出入境申报·入境卡（如适用）' } },
      { t: { ko: '첫 숙소 주소 · 현지 연락처 준비', en: 'First hotel address · local contact', ja: '最初の宿泊先住所・現地連絡先を用意', zh: '首晚住宿地址·当地联系方式' },
        s: { ko: '호텔 영문 주소 저장', en: 'Save the hotel address in English', ja: 'ホテルの英語住所を保存', zh: '保存酒店英文地址' } }
    ],
    thailand: [
      { t: { ko: '무비자 체류(90일 이내) 해당 여부 확인', en: 'Check visa-free stay (up to 90 days)', ja: 'ビザなし滞在（90日以内）の対象か確認', zh: '确认是否适用免签（90天以内）' } },
      { t: { ko: '태국 디지털 입국카드(TDAC) 사전 제출 확인', en: 'Submit Thailand Digital Arrival Card (TDAC) in advance', ja: 'タイ電子入国カード（TDAC）の事前提出を確認', zh: '确认提前提交泰国电子入境卡（TDAC）' },
        s: { ko: '도착 3일 전부터 온라인 제출', en: 'Submit online from 3 days before arrival', ja: '到着3日前からオンライン提出', zh: '抵达前3天起可在线提交' } },
      { t: { ko: '여권 잔여 유효기간 6개월 이상 권장', en: 'Passport valid for at least 6 months recommended', ja: 'パスポート残存有効期間6か月以上を推奨', zh: '建议护照剩余有效期6个月以上' } },
      { t: { ko: '체류 주소 · 출국 항공권 증빙 준비(요청 시)', en: 'Accommodation address · proof of onward ticket (if asked)', ja: '滞在先住所・出国航空券の証明（求められた場合）', zh: '停留地址·离境机票凭证（如被要求）' },
        s: { ko: '호텔 예약 확인서 캡처 저장', en: 'Save a screenshot of the hotel confirmation', ja: 'ホテル予約確認書のスクショを保存', zh: '保存酒店预订确认截图' } }
    ],
    taiwan: [
      { t: { ko: '무비자 체류(90일 이내) 해당 여부 확인', en: 'Check visa-free stay (up to 90 days)', ja: 'ビザなし滞在（90日以内）の対象か確認', zh: '确认是否适用免签（90天以内）' } },
      { t: { ko: '온라인 입국신고(TWAC) 사전 제출 확인', en: 'Submit Taiwan Online Arrival Card (TWAC) in advance', ja: '台湾オンライン入国申告（TWAC）の事前提出を確認', zh: '确认提前提交台湾在线入境申报（TWAC）' },
        s: { ko: '도착 전 온라인 작성 · QR 제시', en: 'Fill in online before arrival · show the QR', ja: '到着前にオンライン記入・QR提示', zh: '抵达前在线填写·出示二维码' } },
      { t: { ko: '여권 잔여 유효기간 6개월 이상 권장', en: 'Passport valid for at least 6 months recommended', ja: 'パスポート残存有効期間6か月以上を推奨', zh: '建议护照剩余有效期6个月以上' } },
      { t: { ko: '숙소 주소 · 왕복 항공권 증빙 준비(요청 시)', en: 'Accommodation address · return ticket proof (if asked)', ja: '宿泊先住所・往復航空券の証明（求められた場合）', zh: '住宿地址·往返机票凭证（如被要求）' } }
    ],
    hkmacau: [
      { t: { ko: '홍콩 · 마카오 각각 무비자 체류 기간 확인', en: 'Check visa-free stay separately for Hong Kong and Macau', ja: '香港・マカオそれぞれのビザなし滞在期間を確認', zh: '确认香港·澳门各自的免签停留期限' },
        s: { ko: '두 지역 입국 규정이 서로 다름', en: 'The two regions have different entry rules', ja: '両地域の入国規定は異なります', zh: '两地入境规定不同' } },
      { t: { ko: '여권 잔여 유효기간 6개월 이상 권장', en: 'Passport valid for at least 6 months recommended', ja: 'パスポート残存有効期間6か月以上を推奨', zh: '建议护照剩余有效期6个月以上' } },
      { t: { ko: '홍콩 ↔ 마카오 이동 수단 · 입국 신고 확인', en: 'Check Hong Kong ↔ Macau transport and entry declaration', ja: '香港 ↔ マカオの移動手段・入国申告を確認', zh: '确认香港↔澳门交通方式·入境申报' },
        s: { ko: '펄 강 다리·페리 시간표 저장', en: 'Save the bridge / ferry timetable', ja: '港珠澳大橋・フェリーの時刻表を保存', zh: '保存港珠澳大桥·渡轮时刻表' } },
      { t: { ko: '숙소 주소 · 왕복 항공권 증빙 준비(요청 시)', en: 'Accommodation address · return ticket proof (if asked)', ja: '宿泊先住所・往復航空券の証明（求められた場合）', zh: '住宿地址·往返机票凭证（如被要求）' } }
    ],
    sea: [
      { t: { ko: '국가별 무비자 체류 기간 확인', en: 'Check visa-free stay per country', ja: '国別のビザなし滞在期間を確認', zh: '确认各国免签停留期限' },
        s: { ko: '싱가포르·말레이시아 90일 등 · 필리핀·인도네시아는 별도 확인', en: 'Singapore & Malaysia 90 days etc. · check the Philippines & Indonesia separately', ja: 'シンガポール・マレーシア90日など・フィリピン・インドネシアは別途確認', zh: '新加坡·马来西亚90天等·菲律宾·印度尼西亚另行确认' } },
      { t: { ko: '전자입국신고(SGAC · MDAC 등) 사전 제출 확인', en: 'Submit e-arrival cards (SGAC · MDAC etc.) in advance', ja: '電子入国申告（SGAC・MDAC等）の事前提出を確認', zh: '确认提前提交电子入境申报（SGAC·MDAC等）' },
        s: { ko: '도착 3일 전부터 제출 가능', en: 'Submit from 3 days before arrival', ja: '到着3日前から提出可能', zh: '抵达前3天起可提交' } },
      { t: { ko: '여권 잔여 유효기간 6개월 이상 권장', en: 'Passport valid for at least 6 months recommended', ja: 'パスポート残存有効期間6か月以上を推奨', zh: '建议护照剩余有效期6个月以上' } },
      { t: { ko: '현지 유심·eSIM · 환전 · 호텔 주소 준비', en: 'Local SIM/eSIM · currency exchange · hotel address', ja: '現地SIM・eSIM・両替・ホテル住所の準備', zh: '准备当地SIM卡·eSIM·换汇·酒店地址' } }
    ],
    europe: [
      { t: { ko: '여권 유효기간 확인 — 출국 후 3개월 이상 · 발급 10년 이내', en: 'Passport validity — 3+ months after departure · issued within 10 years', ja: 'パスポート有効期間 — 出国後3か月以上・発行10年以内', zh: '确认护照有效期 — 离境后3个月以上·签发10年以内' },
        s: { ko: '권장 6개월 이상 · 솅겐 입국 규정', en: '6+ months recommended · Schengen entry rules', ja: '6か月以上推奨・シェンゲン入国規定', zh: '建议6个月以上·申根入境规定' } },
      { t: { ko: '솅겐 무비자 체류 90일/180일 기준 확인', en: 'Schengen visa-free stay: 90 days in any 180 days', ja: 'シェンゲン ビザなし滞在 90日/180日の基準を確認', zh: '确认申根免签停留 90天/180天规则' },
        s: { ko: '출국 후 솅겐 지역 재입국까지 90일 규칙', en: 'Applies across the whole Schengen area', ja: 'シェンゲン圏全体での90日ルール', zh: '适用于整个申根区' } },
      { t: { ko: 'EES(출입국 시스템) · ETIAS 시행 일정 확인', en: 'Check EES (entry/exit system) and ETIAS rollout schedule', ja: 'EES（出入国システム）・ETIASの施行日程を確認', zh: '确认EES（出入境系统）·ETIAS实施日程' },
        s: { ko: '시행 시기·등록 요건은 출발 전 공식 발표 확인', en: 'Confirm start date and registration requirements before departure', ja: '施行時期・登録要件は出発前に公式発表で確認', zh: '实施时间·登记要求出发前查官方公告' } },
      { t: { ko: '여행자보험 증권(의료 보장) · 숙소 증빙 · 왕복 항공권 지참', en: 'Travel insurance (medical cover) · accommodation proof · return ticket', ja: '海外旅行保険（医療補償）・宿泊証明・往復航空券を携帯', zh: '旅行保险（含医疗保障）·住宿证明·往返机票' } },
      { t: { ko: '입국 심사 대비 여행 목적 · 일정 설명 준비', en: 'Be ready to explain your purpose and itinerary at immigration', ja: '入国審査に備えて旅行目的・日程を説明できるように整理', zh: '准备向入境审查说明旅行目的·行程' },
        s: { ko: '첫 방문 시 심사 질문에 답할 수 있게 정리', en: 'Prepare answers for first-entry questions', ja: '初回入国時の質問に答えられるよう整理', zh: '首次入境时能回答审查提问' } }
    ],
    america: [
      { t: { ko: '미국 — ESTA 사전 승인 확인', en: 'USA — ESTA pre-approval', ja: '米国 — ESTAの事前承認を確認', zh: '美国 — 确认ESTA提前批准' },
        s: { ko: '항공 탑승 전 승인 필수 · 체류 90일 이내', en: 'Required before boarding · stay up to 90 days', ja: '搭乗前に承認必須・滞在90日以内', zh: '登机前必须获批·停留90天以内' } },
      { t: { ko: '캐나다 — eTA 사전 승인 확인', en: 'Canada — eTA pre-approval', ja: 'カナダ — eTAの事前承認を確認', zh: '加拿大 — 确认eTA提前批准' },
        s: { ko: '항공 입국 시 필수 · 유효기간 5년', en: 'Required for air travel · valid 5 years', ja: '航空入国時に必須・有効期間5年', zh: '航空入境必须·有效期5年' } },
      { t: { ko: '여권 유효기간 · 왕복 항공권 · 숙소 주소 확인', en: 'Passport validity · return ticket · accommodation address', ja: 'パスポート有効期間・往復航空券・宿泊先住所を確認', zh: '确认护照有效期·往返机票·住宿地址' } },
      { t: { ko: '미국 도착 후 체류지 주소 · 연락처 준비', en: 'Prepare your US address and contact after arrival', ja: '米国到着後の滞在先住所・連絡先を用意', zh: '准备抵达美国后的住址·联系方式' },
        s: { ko: '입국 심사에서 요청 가능', en: 'May be requested at immigration', ja: '入国審査で求められる場合あり', zh: '入境审查时可能要求' } }
    ],
    other: [
      { t: { ko: '목적지 국가의 비자 · 무비자 · 전자여행허가 조건 확인', en: 'Check visa / visa-free / e-travel authorisation rules for the destination', ja: '目的地のビザ・ビザなし・電子渡航認証の条件を確認', zh: '确认目的地的签证·免签·电子旅行许可条件' },
        s: { ko: '대사관·공식 채널 공지 기준', en: 'Based on embassy and official notices', ja: '大使館・公式チャネルの案内に基づく', zh: '以大使馆·官方渠道公告为准' } },
      { t: { ko: '여권 잔여 유효기간 6개월 이상 권장', en: 'Passport valid for at least 6 months recommended', ja: 'パスポート残存有効期間6か月以上を推奨', zh: '建议护照剩余有效期6个月以上' } },
      { t: { ko: '왕복 항공권 · 숙소 예약 · 여행자보험 증빙 준비', en: 'Return ticket · accommodation booking · travel insurance proof', ja: '往復航空券・宿泊予約・海外旅行保険の証明を用意', zh: '准备往返机票·住宿预订·旅行保险凭证' } },
      { t: { ko: '해외안전여행 정보 · 현지 대사관 연락처 확인', en: 'Check travel safety information and local embassy contact', ja: '海外安全情報・現地大使館の連絡先を確認', zh: '确认海外安全旅行信息·当地大使馆联系方式' } }
    ],
    domestic: [
      { t: { ko: '신분증 지참 — 주민등록증·운전면허증 또는 여권', en: "Bring ID — resident card, driver's licence or passport", ja: '身分証携帯 — 住民登録証・運転免許証またはパスポート', zh: '携带身份证件 — 居民登记证·驾驶证或护照' } },
      { t: { ko: '모바일 티켓 · 예약 확인서 저장', en: 'Save mobile tickets and booking confirmations', ja: 'モバイルチケット・予約確認書を保存', zh: '保存电子票·预订确认单' },
        s: { ko: '오프라인에서도 보이도록 캡처', en: 'Take screenshots so they work offline', ja: 'オフラインでも見られるようスクショ', zh: '截图保存以防离线无法查看' } },
      { t: { ko: '할인 · 감면 증빙(국가유공자·경로·학생 등 해당 시)', en: 'Discount / exemption proof (veterans, seniors, students, etc.)', ja: '割引・減免の証明（国家有功者・高齢者・学生など該当時）', zh: '优惠·减免凭证（国家有功者·老年人·学生等）' },
        s: { ko: '신분증·등록증 등 증빙 지참', en: 'Bring the relevant ID or certificate', ja: '身分証・登録証を持参', zh: '携带身份证件·证明' } },
      { t: { ko: '숙소 체크인 신분증 · 예약자 성명 확인', en: 'Check hotel check-in ID and booking name', ja: '宿泊チェックインの身分証・予約者氏名を確認', zh: '确认住宿入住身份证件·预订人姓名' } },
      { t: { ko: '교통 · 렌터카 예약 확인(운전 시 운전면허증)', en: "Check transport / rental car booking (driver's licence if driving)", ja: '交通・レンタカー予約確認（運転時は運転免許証）', zh: '确认交通·租车预订（驾车请带驾驶证）' } }
    ],
    inbound: [
      { t: { ko: '여권 원본 · 잔여 유효기간 6개월 이상 권장', en: 'Original passport · 6+ months validity recommended', ja: 'パスポート原本・残存有効期間6か月以上を推奨', zh: '护照原件·建议剩余有效期6个月以上' } },
      { t: { ko: 'K-ETA 또는 비자 대상 여부 확인', en: 'Check K-ETA or visa eligibility', ja: 'K-ETAまたはビザの対象か確認', zh: '确认是否适用K-ETA或签证' },
        s: { ko: '무비자 국가도 K-ETA 대상 여부 확인', en: 'Even visa-free countries may need K-ETA', ja: 'ビザ免除国でもK-ETA対象か確認', zh: '免签国家也可能需办K-ETA' } },
      { t: { ko: '숙소 주소 · 연락처(국문·영문) 메모', en: 'Note the hotel address and contact (Korean & English)', ja: '宿泊先住所・連絡先（韓国語・英語）をメモ', zh: '记下住宿地址·联系方式（韩文·英文）' } },
      { t: { ko: '긴급 연락처 저장 — 현지 가이드 · 본사 · 자국 대사관', en: 'Save emergency contacts — local guide, our office, your embassy', ja: '緊急連絡先を保存 — 現地ガイド・当社・自国大使館', zh: '保存紧急联系方式 — 当地导游·本社·本国大使馆' } },
      { t: { ko: '입국신고서 · 세관신고 준비', en: 'Arrival card · customs declaration', ja: '入国申告書・税関申告の準備', zh: '准备入境卡·海关申报' },
        s: { ko: '전자입국신고(e-Arrival Card)는 2027-01-06까지 점검 중 — 종이 입국신고서 작성(또는 K-ETA 소지 시 면제)', en: 'e-Arrival Card is under maintenance until 6 Jan 2027 — use the paper card (or exempt with K-ETA)', ja: '電子入国申告（e-Arrival Card）は2027-01-06まで点検中 — 紙の入国申告書を使用（K-ETA保有時は免除）', zh: '电子入境申报（e-Arrival Card）检修至2027-01-06 — 请填写纸质入境卡（持K-ETA可免）' } },
      { t: { ko: '교통카드 · 결제 수단 · 유심/eSIM 준비', en: 'Transport card · payment method · SIM/eSIM', ja: '交通カード・決済手段・SIM/eSIMの準備', zh: '准备交通卡·支付方式·SIM卡/eSIM' } }
    ]
  };

  /* ------------------------------------------------------------ 여행 형태별 */
  var TRIP_ITEMS = {
    free: [
      { t: { ko: '자유 일정표 · 교통 패스 예약 확인', en: 'Own itinerary · transport pass booking', ja: '自由日程表・交通パスの予約確認', zh: '自由行程表·交通通票预订确认' },
        s: { ko: '이동 순서·소요 시간 저장', en: 'Save the route order and travel times', ja: '移動順・所要時間を保存', zh: '保存移动顺序·所需时间' } },
      { t: { ko: '호텔 영문 주소 · 비상 연락처 메모', en: 'Hotel address in English · emergency contacts', ja: 'ホテルの英語住所・緊急連絡先をメモ', zh: '酒店英文地址·紧急联系方式' },
        s: { ko: '택시·길찾기에서 바로 보여주기', en: 'Show it directly to taxis or in maps', ja: 'タクシー・地図アプリですぐ見せられるように', zh: '方便直接给出租车或地图看' } }
    ],
    group: [
      { t: { ko: '집결지 · 집결 시간 · 인솔자 연락처 확인', en: 'Meeting point · meeting time · tour leader contact', ja: '集合場所・集合時間・添乗員の連絡先を確認', zh: '确认集合地点·集合时间·领队联系方式' },
        s: { ko: '출발 전날 재확인', en: 'Re-confirm the day before departure', ja: '出発前日に再確認', zh: '出发前一天再次确认' } },
      { t: { ko: '단체 일정표 · 식사 · 옵션 투어 포함 내역 확인', en: 'Group itinerary · meals · optional tours included', ja: '団体日程表・食事・オプショナルツアー包含内容を確認', zh: '确认团体行程表·餐饮·自选项目包含内容' } }
    ],
    mice: [
      { t: { ko: '출장 승인서 · 초청장(비자용) 준비', en: 'Business trip approval · invitation letter (for visa)', ja: '出張承認書・招聘状（ビザ用）を準備', zh: '准备出差批准书·邀请函（签证用）' },
        s: { ko: '회사·기관 담당자 연락처 저장', en: 'Save the company / host contact', ja: '会社・機関の担当者連絡先を保存', zh: '保存公司·机构负责人联系方式' } },
      { t: { ko: '법인카드 · 영수증 · 정산 증빙 서류 확인', en: 'Corporate card · receipts · expense documents', ja: '法人カード・領収書・精算証憑書類を確認', zh: '确认法人卡·收据·报销凭证材料' } }
    ],
    student: [
      { t: { ko: '보호자 동의서 · 학생 명단 준비', en: "Guardian consent · student roster", ja: '保護者同意書・生徒名簿を準備', zh: '准备监护人同意书·学生名单' },
        s: { ko: '개인정보 최소 수집 · 비공개 보관', en: 'Minimise personal data · keep it private', ja: '個人情報は最小限・非公開で保管', zh: '个人信息最小化收集·非公开保管' } },
      { t: { ko: '인솔 교사 · 담당 교사 연락처 · 비상 연락망 확인', en: 'Accompanying teacher contact · emergency contact tree', ja: '引率教員・担当教員の連絡先・緊急連絡網を確認', zh: '确认带队教师·负责教师联系方式·紧急联络网' } }
    ]
  };

  /* ------------------------------------------------------------ 가이드 · 인솔자용 추가 */
  var GUIDE_ITEMS = [
    { id: 'guide:rooming',
      t: { ko: '확정 룸잉 리스트', en: 'Final rooming list', ja: '確定ルーミングリスト', zh: '最终分房名单' },
      s: { ko: '호텔 · 객실 · 투숙객 배정 최종 확인', en: 'Hotel, room and guest allocation confirmed', ja: 'ホテル・客室・宿泊者の割当を最終確認', zh: '确认酒店·房间·入住人分配' } },
    { id: 'guide:passport',
      t: { ko: '여권 사본 · 명단 — 비공개 보관 원칙', en: 'Passport copies · roster — keep private', ja: 'パスポート写し・名簿 — 非公開保管が原則', zh: '护照复印件·名单 — 非公开保管原则' },
      s: { ko: '암호 걸린 파일 · 공유 채널 주의', en: 'Password-protected file · careful with sharing channels', ja: 'パスワード付きファイル・共有経路に注意', zh: '加密文件·注意分享渠道' } },
    { id: 'guide:sos', act: 'sos',
      t: { ko: '긴급 연락망 · 24시간 SOS', en: 'Emergency contacts · 24h SOS', ja: '緊急連絡網・24時間SOS', zh: '紧急联络网·24小时SOS' },
      s: { ko: '현지 경찰·구급·대사관 번호 저장', en: 'Save local police, ambulance and embassy numbers', ja: '現地の警察・救急・大使館番号を保存', zh: '保存当地警察·急救·大使馆电话' } },
    { id: 'guide:supply',
      t: { ko: '차량 · 기사 · 현지 수배 확정서', en: 'Confirmed vehicle, driver and local supply sheet', ja: '車両・ドライバー・現地手配の確定書', zh: '车辆·司机·当地地接确认单' },
      s: { ko: '기사 연락처 · 차량 번호 · 픽업 시간', en: 'Driver contact, plate number and pickup time', ja: 'ドライバー連絡先・車番・ピックアップ時間', zh: '司机联系方式·车牌号·接送时间' } },
    { id: 'guide:insurance',
      t: { ko: '단체 여행자보험 증권', en: 'Group travel insurance certificate', ja: '団体海外旅行保険の証明書', zh: '团体旅行保险凭证' },
      s: { ko: '인원 · 기간이 실제 일정과 일치하는지 확인', en: 'Confirm headcount and dates match the actual schedule', ja: '人数・期間が実際の日程と一致するか確認', zh: '确认人数·期间与实际行程一致' } },
    { id: 'guide:sheet',
      t: { ko: '일정표 · 큐시트 최신본', en: 'Latest itinerary · cue sheet', ja: '行程表・キューシートの最新版', zh: '行程表·执行单最新版' },
      s: { ko: '현지 연락처 · 식사 · 옵션 포함', en: 'Local contacts, meals and options included', ja: '現地連絡先・食事・オプションを含む', zh: '含当地联系方式·餐饮·自选项目' } },
    { id: 'guide:meet',
      t: { ko: '집결지 · 팀별 명단 · 인솔자 연락처 공유', en: 'Share meeting point, team rosters and leader contacts', ja: '集合場所・チーム別名簿・添乗員連絡先を共有', zh: '共享集合点·各队名单·领队联系方式' },
      s: { ko: '손님·기사·현지 가이드에게 동일본 전달', en: 'Send the same version to guests, drivers and local guides', ja: 'お客様・ドライバー・現地ガイドに同一版を共有', zh: '向旅客·司机·当地导游发送同一版本' } }
  ];

  /* ------------------------------------------------------------ 타임라인 */
  var TL = [
    { id: 'tl:d7', off: 7, pill: 'D-7',
      t: { ko: '여권 · 비자 · 보험 최종 점검', en: 'Final check: passport, visa, insurance', ja: 'パスポート・ビザ・保険の最終確認', zh: '最终检查护照·签证·保险' },
      s: { ko: '여권 유효기간·비자 승인·보험 가입 확인', en: 'Validity, approval status and policy confirmed', ja: '有効期間・承認状況・保険加入を確認', zh: '确认有效期·批准状态·投保情况' } },
    { id: 'tl:d3', off: 3, pill: 'D-3',
      t: { ko: '바우처 · 집결 · 날씨 확인', en: 'Vouchers · meeting point · weather', ja: 'バウチャー・集合・天気を確認', zh: '确认凭证·集合点·天气' },
      s: { ko: '호텔·항공 바우처 저장 · 현지 날씨·짐 준비', en: 'Save hotel/flight vouchers · check weather and pack', ja: 'ホテル・航空券バウチャー保存・現地天気と荷物準備', zh: '保存酒店/机票凭证·查看当地天气并打包' } },
    { id: 'tl:d1', off: 1, pill: 'D-1',
      t: { ko: '충전 · 보조배터리 · 환전/카드', en: 'Charge devices · power bank · cash/card', ja: '充電・モバイルバッテリー・両替/カード', zh: '充电·充电宝·换汇/银行卡' },
      s: { ko: '기기 충전 · 보조배터리 기내 반입 규정 확인 · 현지 통화/해외결제 카드', en: 'Charge devices · check cabin rules for power banks · local currency and overseas payment card', ja: '機器充電・バッテリーの機内持込規定確認・現地通貨/海外決済カード', zh: '设备充电·确认充电宝登机规定·当地货币/境外支付卡' } }
  ];

  /* ------------------------------------------------------------ SOS 내부 시트 (멤버스 올인원) */
  var SOS_ROWS = [
    { n: '112', t: { ko: '한국 · 경찰', en: 'Korea · Police', ja: '韓国・警察', zh: '韩国·警察' } },
    { n: '119', t: { ko: '한국 · 구급·화재', en: 'Korea · Ambulance / Fire', ja: '韓国・救急・消防', zh: '韩国·急救·火警' } },
    { n: '1330', t: { ko: '한국관광공사 · 관광통역안내(24시간)', en: 'Korea Tourism · travel helpline (24h)', ja: '韓国観光公社・観光通訳案内(24時間)', zh: '韩国观光公社·旅游翻译咨询（24小时）' } },
    { n: '+82-2-3210-0404', t: { ko: '외교부 영사콜센터(24시간)', en: 'MOFA consular call centre (24h)', ja: '外交部 領事コールセンター(24時間)', zh: '外交部领事呼叫中心（24小时）' } }
  ];

  /* ------------------------------------------------------------ 상태 */
  var S = {
    open: false, lang: 'ko',
    dest: 'japan', traveler: 'korean', trip: 'free', date: '', pax: '', purpose: 'guest',
    checked: {}, secs: [], toastT: 0
  };

  function defDate() { return iso(addDays(todayMid(), 30)); }
  function defPurpose() { return SITE === 'mt' ? 'guide' : 'guest'; }

  function loadInputs() {
    var o = {};
    try { o = JSON.parse(localStorage.getItem('ck_v1:in:' + SITE) || '{}') || {}; } catch (e) { o = {}; }
    S.dest = DEST_MAP[o.dest] ? o.dest : 'japan';
    S.traveler = (o.traveler === 'inbound') ? 'inbound' : 'korean';
    S.trip = TRIP_MAP[o.trip] ? o.trip : 'free';
    S.date = parseIso(o.date) ? o.date : defDate();
    S.pax = (/^\d{1,3}$/.test(String(o.pax || '')) && +o.pax > 0) ? String(+o.pax) : '';
    S.purpose = (o.purpose === 'guide' || o.purpose === 'guest') ? o.purpose : defPurpose();
  }
  function saveInputs() {
    try {
      localStorage.setItem('ck_v1:in:' + SITE, JSON.stringify({ dest: S.dest, traveler: S.traveler, trip: S.trip, date: S.date, pax: S.pax, purpose: S.purpose }));
    } catch (e) { }
  }
  function effDest() { return S.traveler === 'inbound' ? 'inbound' : S.dest; }
  function chkKey() { return 'ck_v1:chk:' + SITE + ':' + effDest() + ':' + S.traveler + ':' + S.trip + ':' + S.date + ':' + S.purpose; }
  function loadChecks() {
    var o = {};
    try {
      var a = JSON.parse(localStorage.getItem(chkKey()) || '[]');
      if (a && a.length) a.forEach(function (id) { if (typeof id === 'string') o[id] = 1; });
    } catch (e) { }
    return o;
  }
  function saveChecks() {
    try {
      var ids = Object.keys(S.checked).filter(function (k) { return S.checked[k]; });
      if (ids.length) localStorage.setItem(chkKey(), JSON.stringify(ids));
      else localStorage.removeItem(chkKey());
    } catch (e) { }
  }

  /* ------------------------------------------------------------ 섹션 빌더 */
  function reqItems() {
    var dep = parseIso(S.date) || addDays(todayMid(), 30);
    var exp = ymd(addMonths(dep, 6));
    var ed = effDest();
    return [
      { id: 'req:passport', t: tr(REQ.passport.t), s: fillT(tr(REQ.passport.s), { EXP: exp }) },
      { id: 'req:visa', t: tr(REQ.visa.t), s: tr(VISAS[ed] || VISAS.other) },
      { id: 'req:flight', t: tr(REQ.flight.t), s: tr(REQ.flight.s) },
      { id: 'req:stay', t: tr(REQ.stay.t), s: tr(REQ.stay.s) },
      { id: 'req:ins', t: tr(REQ.insDoc.t), s: tr(REQ.insDoc.s), act: 'insurance' }
    ];
  }
  function destItems(ed) {
    var arr = DEST_ITEMS[ed] || DEST_ITEMS.other;
    return arr.map(function (it, i) {
      return { id: 'dest:' + ed + ':' + i, t: tr(it.t), s: it.s ? tr(it.s) : '' };
    });
  }
  function tripItems() {
    var arr = TRIP_ITEMS[S.trip] || TRIP_ITEMS.free;
    return arr.map(function (it, i) {
      return { id: 'trip:' + S.trip + ':' + i, t: tr(it.t), s: it.s ? tr(it.s) : '' };
    });
  }
  function guideItems() {
    return GUIDE_ITEMS.map(function (it) {
      return { id: it.id, t: tr(it.t), s: it.s ? tr(it.s) : '', act: it.act || '' };
    });
  }
  function tlItems() {
    var dep = parseIso(S.date) || addDays(todayMid(), 30);
    var dl = daysBetween(todayMid(), dep);
    var best = 1e9, active = -1;
    var rows = TL.map(function (d, i) {
      var sd = dl - d.off;
      if (sd >= 0 && sd < best) { best = sd; active = i; }
      return { d: d, i: i, sd: sd };
    });
    return rows.map(function (r) {
      var dt = addDays(dep, -r.d.off);
      var cls = '';
      if (dl < 0) cls = 'past';
      else if (r.i === active) cls = 'now';
      else if (r.sd < 0) cls = 'past';
      return { id: r.d.id, pill: r.d.pill, date: ymd(dt), t: tr(r.d.t), s: tr(r.d.s), cls: cls };
    });
  }
  function buildSections() {
    var ed = effDest(), secs = [];
    secs.push({ key: 'req', ic: '📌', title: tr(U.secReq), items: reqItems() });
    secs.push({
      key: 'dest', ic: '🧭',
      title: ed === 'inbound' ? tr(U.secDestIn) : (tr(U.secDest) + ' · ' + tr(DEST_MAP[ed].t)),
      items: destItems(ed), disc: true
    });
    secs.push({ key: 'trip', ic: '🧳', title: tr(U.secTrip), items: tripItems() });
    if (S.purpose === 'guide') secs.push({ key: 'guide', ic: '🎒', title: tr(U.secGuide), items: guideItems() });
    secs.push({ key: 'tl', ic: '⏱️', title: tr(U.secTl), items: tlItems(), tl: true });
    return secs;
  }
  function counts() {
    var done = 0, total = 0;
    S.secs.forEach(function (sec) { sec.items.forEach(function (it) { total++; if (S.checked[it.id]) done++; }); });
    return { done: done, total: total, pct: total ? Math.round(done * 100 / total) : 0 };
  }
  function ddayText() {
    var dep = parseIso(S.date) || addDays(todayMid(), 30);
    var dl = daysBetween(todayMid(), dep);
    return dl > 0 ? ('D-' + dl) : (dl === 0 ? 'D-DAY' : ('D+' + (-dl)));
  }

  /* ------------------------------------------------------------ 렌더 */
  function itemHTML(it) {
    var done = !!S.checked[it.id];
    var cls = 'ck-item' + (done ? ' done' : '') + (it.cls ? ' ' + it.cls : '');
    var h = '<div class="' + cls + '" data-ck-row="' + esc(it.id) + '">';
    h += '<button type="button" class="ck-tick" role="checkbox" aria-checked="' + (done ? 'true' : 'false') + '" data-ck-id="' + esc(it.id) + '" aria-label="' + esc(it.t) + '"><span class="ck-box" aria-hidden="true">✓</span></button>';
    h += '<div class="ck-tx"><div class="ck-lb">' + (it.pill ? '<span class="ck-pill">' + esc(it.pill) + '</span>' : '') + (it.date ? '<span class="ck-date">' + esc(it.date) + '</span>' : '') + esc(it.t) + '</div>';
    if (it.s) h += '<div class="ck-sub">' + esc(it.s) + '</div>';
    if (it.act === 'insurance') h += '<button type="button" class="ck-mini" data-ck-act="insurance">' + esc(tr(U.btnIns)) + ' →</button>';
    if (it.act === 'sos') h += '<button type="button" class="ck-mini ck-mini--gold" data-ck-act="sos">' + esc(tr(U.btnSos)) + ' →</button>';
    h += '</div><span class="ck-done">' + esc(tr(U.done)) + '</span></div>';
    return h;
  }
  function secHTML(sec) {
    var done = 0;
    sec.items.forEach(function (it) { if (S.checked[it.id]) done++; });
    var h = '<section class="ck-card ck-sec" data-ck-sec="' + sec.key + '" aria-label="' + esc(sec.title) + '">';
    h += '<div class="ck-sec-hd"><span class="ck-sec-ic" aria-hidden="true">' + sec.ic + '</span><h2>' + esc(sec.title) + '</h2><span class="ck-sec-n" data-ck-secn="' + sec.key + '">' + done + ' / ' + sec.items.length + '</span></div>';
    h += '<div class="ck-items">' + sec.items.map(itemHTML).join('') + '</div>';
    if (sec.disc) h += '<p class="ck-disc">' + esc(tr(U.disc)) + '</p>';
    h += '</section>';
    return h;
  }
  function chipAttr(attr, id, on, dis) {
    return '<button type="button" class="ck-chip" ' + attr + '="' + esc(id) + '" aria-pressed="' + (on ? 'true' : 'false') + '"' + (dis ? ' aria-disabled="true"' : '') + '>';
  }
  function wrapHTML() {
    var inb = S.traveler === 'inbound';
    var h = '<header class="ck-hero"><span class="ck-kicker"><i aria-hidden="true">✦</i> TRAVEL DOCUMENTS</span><h1>' + esc(tr(U.heroTitle)) + '</h1><p>' + esc(tr(U.heroSub)) + '</p></header>';
    h += '<div class="ck-seg" role="tablist" aria-label="' + esc(tr(U.segLabel)) + '">';
    PURPOSES.forEach(function (p) {
      var on = S.purpose === p.id;
      h += '<button type="button" role="tab" class="ck-seg-b' + (on ? ' on' : '') + '" data-ck-purpose="' + p.id + '" aria-selected="' + (on ? 'true' : 'false') + '"><span aria-hidden="true">' + p.ic + '</span>' + esc(tr(p.t)) + '</button>';
    });
    h += '</div>';
    /* 입력 카드 */
    h += '<section class="ck-card ck-form" aria-label="' + esc(tr(U.formLabel)) + '">';
    h += '<div class="ck-grp"><div class="ck-glb"><i>1</i>' + esc(tr(U.stepDest)) + '</div><div class="ck-chips" role="group" aria-label="' + esc(tr(U.stepDest)) + '">';
    DESTS.forEach(function (d) {
      var on = !inb && S.dest === d.id;
      h += chipAttr('data-ck-dest', d.id, on, inb) + '<span class="ck-em" aria-hidden="true">' + d.ic + '</span>' + esc(tr(d.t)) + '</button>';
    });
    h += '</div>' + (inb ? '<p class="ck-note">' + esc(tr(U.inboundNote)) + '</p>' : '') + '</div>';
    h += '<div class="ck-grp"><div class="ck-glb"><i>2</i>' + esc(tr(U.stepTraveler)) + '</div><div class="ck-chips" role="group" aria-label="' + esc(tr(U.stepTraveler)) + '">';
    TRAVELERS.forEach(function (tv) {
      h += chipAttr('data-ck-traveler', tv.id, S.traveler === tv.id, false) + '<span class="ck-em" aria-hidden="true">' + tv.ic + '</span>' + esc(tr(tv.t)) + '</button>';
    });
    h += '</div></div>';
    h += '<div class="ck-grp"><div class="ck-glb"><i>3</i>' + esc(tr(U.stepTrip)) + '</div><div class="ck-chips ck-chips--trip" role="group" aria-label="' + esc(tr(U.stepTrip)) + '">';
    TRIPS.forEach(function (tp) {
      h += chipAttr('data-ck-trip', tp.id, S.trip === tp.id, false) + '<span class="ck-em" aria-hidden="true">' + tp.ic + '</span>' + esc(tr(tp.t)) + '</button>';
    });
    h += '</div></div>';
    h += '<div class="ck-grp"><div class="ck-glb"><i>4</i>' + esc(tr(U.stepWhen)) + '</div><div class="ck-row2">';
    h += '<label class="ck-fld"><span>' + esc(tr(U.departure)) + '</span><input type="date" id="ckDate" class="ck-input" value="' + esc(S.date) + '" required></label>';
    h += '<label class="ck-fld"><span>' + esc(tr(U.pax)) + '</span><input type="number" id="ckPax" class="ck-input" inputmode="numeric" min="1" max="999" step="1" placeholder="' + esc(tr(U.paxPh)) + '" value="' + esc(S.pax) + '"></label>';
    h += '</div></div></section>';
    /* D-Day 미니 숫자 카드 3칸 */
    h += '<div class="ck-stats" role="group" aria-label="' + esc(tr(U.statsLabel)) + '">';
    h += '<div class="ck-stat ck-stat--dday"><b id="ckStatDday">—</b><small>' + esc(tr(U.statDday)) + '</small><em id="ckStatDate"></em></div>';
    h += '<div class="ck-stat ck-stat--exp"><b id="ckStatExp">—</b><small>' + esc(tr(U.statExp)) + '</small><em>' + esc(tr(U.statExpSub)) + '</em></div>';
    h += '<div class="ck-stat ck-stat--pct"><b id="ckStatPct">0%</b><small>' + esc(tr(U.statPct)) + '</small><em id="ckStatCnt">0 / 0</em></div>';
    h += '</div>';
    /* 진행률 + 원클릭 버튼 3종 */
    h += '<section class="ck-card ck-prog-card"><div class="ck-prog-hd"><b>' + esc(tr(U.progress)) + '</b><span id="ckProgTx"></span></div>';
    h += '<div class="ck-bar" id="ckBar" role="progressbar" aria-label="' + esc(tr(U.progress)) + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i id="ckBarFill"></i></div>';
    h += '<div class="ck-acts"><button type="button" class="ck-btn ck-btn-primary" data-ck-act="copy">' + esc(tr(U.copy)) + '</button>';
    h += '<button type="button" class="ck-btn" data-ck-act="print">' + esc(tr(U.print)) + '</button>';
    h += '<button type="button" class="ck-btn ck-btn-ghost" data-ck-act="reset">' + esc(tr(U.reset)) + '</button></div></section>';
    /* 인쇄 전용 헤더 + 체크리스트 */
    h += '<div class="ck-print-hd"><div class="ph-k">' + esc(tr(U.printKicker)) + '</div><h1>' + esc(tr(U.heroTitle)) + '</h1><p class="ph-sum" id="ckPrintSum"></p><p class="ph-prog" id="ckPrintProg"></p></div>';
    h += '<div id="ckList"></div>';
    h += '<p class="ck-foot">' + esc(tr(U.foot)) + '</p>';
    return h;
  }

  function paintChrome() {
    var ov = $('ckOverlay');
    if (!ov) return;
    ov.setAttribute('data-ck-lang', S.lang);
    Array.prototype.forEach.call(ov.querySelectorAll('[data-ck-t]'), function (el) {
      var k = el.getAttribute('data-ck-t');
      var v = tr(U[k] || {});
      if (typeof v === 'string' && v) el.textContent = v;
    });
    var cl = ov.querySelector('[data-ck-close]');
    if (cl) cl.setAttribute('aria-label', tr(U.close));
    ov.setAttribute('aria-label', tr(U.brand));
    var sx = ov.querySelector('.ck-sos-x'); if (sx) sx.textContent = tr(U.sosClose);
    updateEntryLabels();
  }
  function updateEntryLabels() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-ck-label]'), function (el) {
      var k = el.getAttribute('data-ck-label');
      var v = k === 'dock' ? tr(U.dock) : (k === 'navSub' ? tr(U.navSub) : tr(U.nav));
      if (v && el.textContent !== v) el.textContent = v;
    });
  }

  function paintStats() {
    var dep = parseIso(S.date) || addDays(todayMid(), 30);
    var d = $('ckStatDday'); if (d) d.textContent = ddayText();
    var dt = $('ckStatDate'); if (dt) dt.textContent = ymd(dep);
    var ex = $('ckStatExp'); if (ex) ex.textContent = ymd(addMonths(dep, 6));
  }
  function printSummary() {
    var dep = parseIso(S.date) || addDays(todayMid(), 30);
    var ed = effDest();
    var destName = ed === 'inbound' ? tr(U.inboundName) : tr(DEST_MAP[ed].t);
    var paxPart = S.pax ? fillT(tr(U.paxPart), { pax: S.pax }) : '';
    var l1 = fillT(tr(U.copy1), { dest: destName, traveler: tr(TRAV_MAP[S.traveler].t), trip: tr(TRIP_MAP[S.trip].t) });
    var l2 = fillT(tr(U.copy2), { date: ymd(dep), dd: ddayText(), exp: ymd(addMonths(dep, 6)), paxPart: paxPart, purpose: tr(PURP_MAP[S.purpose].t) });
    var c = counts();
    var l3 = fillT(tr(U.copy3), { n: c.done, m: c.total, pct: c.pct });
    var sum = $('ckPrintSum'); if (sum) sum.textContent = l1 + ' · ' + l2;
    var pr = $('ckPrintProg'); if (pr) pr.textContent = l3;
    return [l1, l2, l3];
  }
  function paintProgress() {
    var c = counts();
    var fill = $('ckBarFill'); if (fill) fill.style.width = c.pct + '%';
    var bar = $('ckBar'); if (bar) bar.setAttribute('aria-valuenow', String(c.pct));
    var tx = $('ckProgTx'); if (tx) tx.textContent = fillT(tr(U.doneN), { n: c.done, m: c.total });
    var pct = $('ckStatPct'); if (pct) pct.textContent = c.pct + '%';
    var cnt = $('ckStatCnt'); if (cnt) cnt.textContent = c.done + ' / ' + c.total;
    S.secs.forEach(function (sec) {
      var d = 0;
      sec.items.forEach(function (it) { if (S.checked[it.id]) d++; });
      var el = document.querySelector('#ckOverlay [data-ck-secn="' + sec.key + '"]');
      if (el) el.textContent = d + ' / ' + sec.items.length;
    });
    printSummary();
  }
  function renderAll() {
    var ov = $('ckOverlay'); if (!ov) return;
    paintChrome();
    var wrap = $('ckWrap'); if (!wrap) return;
    wrap.innerHTML = wrapHTML();
    S.secs = buildSections();
    var list = $('ckList'); if (list) list.innerHTML = S.secs.map(secHTML).join('');
    paintStats();
    paintProgress();
    /* SOS 시트가 열려 있으면 현재 언어로 다시 그림 */
    var box = $('ckSos');
    if (box && !box.hidden) showSos();
  }

  /* ------------------------------------------------------------ 상호작용 */
  function toast(msg) {
    var el = $('ckToast'); if (!el) return;
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(S.toastT);
    S.toastT = setTimeout(function () { el.classList.remove('on'); }, 2400);
  }
  function toggle(id) {
    if (S.checked[id]) delete S.checked[id]; else S.checked[id] = 1;
    var on = !!S.checked[id];
    var row = null;
    try { row = document.querySelector('#ckOverlay [data-ck-row="' + id.replace(/"/g, '\\"') + '"]'); } catch (e) { row = null; }
    if (row) {
      row.classList.toggle('done', on);
      var b = row.querySelector('.ck-tick');
      if (b) b.setAttribute('aria-checked', on ? 'true' : 'false');
    }
    saveChecks();
    paintProgress();
  }
  function copyToClipboard(txt) {
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = txt; ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
        document.body.appendChild(ta);
        ta.focus(); ta.select(); try { ta.setSelectionRange(0, ta.value.length); } catch (e) { }
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
        document.body.removeChild(ta);
        return ok;
      } catch (e3) { return false; }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(txt).then(function () { return true; }, function () { return fallback(); });
    }
    return Promise.resolve(fallback());
  }
  function buildText() {
    var arr = [];
    arr.push('✅ ' + tr(U.brand));
    var ls = printSummary();
    arr.push(ls[0]); arr.push(ls[1]); arr.push(ls[2]);
    S.secs.forEach(function (sec) {
      arr.push('');
      arr.push('[' + sec.title + ']');
      sec.items.forEach(function (it) {
        var c = S.checked[it.id] ? '☑' : '☐';
        var pill = it.pill ? (it.pill + (it.date ? ' ' + it.date : '') + ' · ') : '';
        arr.push(c + ' ' + pill + it.t + (it.s ? ' — ' + it.s : ''));
      });
      if (sec.disc) arr.push(tr(U.disc));
    });
    arr.push('');
    arr.push('— ' + (SITE === 'mt' ? 'memberstourkorea.com' : 'mantomankorea.com'));
    return arr.join('\n');
  }
  function showSos() {
    var box = $('ckSos'); if (!box) return;
    var list = $('ckSosList');
    if (list) {
      list.innerHTML = SOS_ROWS.map(function (r) {
        return '<button type="button" class="ck-sos-row" data-ck-sos-num="' + esc(r.n) + '"><span class="ck-sos-num">' + esc(r.n) + '</span><span class="ck-sos-tx">' + esc(tr(r.t)) + '</span><span class="ck-sos-cp" aria-hidden="true">⧉</span></button>';
      }).join('');
    }
    box.hidden = false;
  }
  function hideSos() { var box = $('ckSos'); if (box) box.hidden = true; }

  function act(kind) {
    if (kind === 'copy') {
      copyToClipboard(buildText()).then(function (ok) { toast(ok ? tr(U.copied) : tr(U.copyFail)); });
      return;
    }
    if (kind === 'print') { try { window.print(); } catch (e) { } return; }
    if (kind === 'reset') {
      S.checked = {}; saveChecks();
      var list = $('ckList'); if (list) list.innerHTML = S.secs.map(secHTML).join('');
      paintProgress();
      toast(tr(U.resetDone));
      return;
    }
    if (kind === 'insurance') {
      if (SITE === 'mm') {
        try { location.hash = '#insurance'; } catch (e) { }
      } else {
        toast(tr(U.insNote));
      }
      return;
    }
    if (kind === 'sos') {
      if (SITE === 'mm') {
        try { location.hash = '#sos'; } catch (e) { }
      } else {
        showSos();
      }
      return;
    }
  }

  function onClick(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('[data-ck-close]')) { e.preventDefault(); close(); return; }
    if (t.closest('[data-ck-sos-close]')) { e.preventDefault(); hideSos(); return; }
    if (t.id === 'ckSos') { hideSos(); return; }
    var actEl = t.closest('[data-ck-act]');
    if (actEl) { e.preventDefault(); act(actEl.getAttribute('data-ck-act')); return; }
    var sosN = t.closest('[data-ck-sos-num]');
    if (sosN) {
      var num = sosN.getAttribute('data-ck-sos-num');
      copyToClipboard(num).then(function () { toast(tr(U.sosCopied) + ' · ' + num); });
      return;
    }
    var pb = t.closest('[data-ck-purpose]');
    if (pb) {
      var p = pb.getAttribute('data-ck-purpose');
      if (PURP_MAP[p] && p !== S.purpose) { S.purpose = p; saveInputs(); S.checked = loadChecks(); renderAll(); }
      return;
    }
    var dc = t.closest('[data-ck-dest]');
    if (dc) {
      var d = dc.getAttribute('data-ck-dest');
      if (!DEST_MAP[d]) return;
      if (S.traveler === 'inbound') { S.traveler = 'korean'; S.dest = d; }
      else if (S.dest !== d) { S.dest = d; }
      else return;
      saveInputs(); S.checked = loadChecks(); renderAll();
      return;
    }
    var tc = t.closest('[data-ck-traveler]');
    if (tc) {
      var tv = tc.getAttribute('data-ck-traveler');
      if (!TRAV_MAP[tv] || tv === S.traveler) return;
      S.traveler = tv; saveInputs(); S.checked = loadChecks(); renderAll();
      return;
    }
    var trp = t.closest('[data-ck-trip]');
    if (trp) {
      var tp = trp.getAttribute('data-ck-trip');
      if (!TRIP_MAP[tp] || tp === S.trip) return;
      S.trip = tp; saveInputs(); S.checked = loadChecks(); renderAll();
      return;
    }
    var tick = t.closest('[data-ck-id]');
    if (tick) { e.preventDefault(); toggle(tick.getAttribute('data-ck-id')); return; }
    var row = t.closest('[data-ck-row]');
    if (row) { toggle(row.getAttribute('data-ck-row')); return; }
  }

  /* ------------------------------------------------------------ 오버레이 생성 */
  function build() {
    var ov = document.createElement('div');
    ov.id = 'ckOverlay';
    ov.className = 'ck-overlay';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-hidden', 'true');
    ov.innerHTML = '<div class="ck-top"><div class="ck-top-l"><span class="ck-top-star" aria-hidden="true">✦</span><b data-ck-t="brand"></b><small>MEMBERS CARE</small></div>' +
      '<button type="button" class="ck-close" data-ck-close aria-label="Close"><span aria-hidden="true">✕</span></button></div>' +
      '<div class="ck-scroll" id="ckScroll"><div class="ck-wrap" id="ckWrap"></div></div>' +
      '<div class="ck-toast" id="ckToast" role="status" aria-live="polite"></div>' +
      '<div class="ck-sos" id="ckSos" hidden><div class="ck-sos-sheet" role="dialog" aria-modal="true">' +
      '<div class="ck-sos-hd"><b data-ck-t="sosTitle"></b><button type="button" class="ck-close ck-close--sm" data-ck-sos-close aria-label="Close"><span aria-hidden="true">✕</span></button></div>' +
      '<p class="ck-sos-note" data-ck-t="sosNote"></p><div class="ck-sos-list" id="ckSosList"></div>' +
      '<button type="button" class="ck-btn ck-btn-primary ck-sos-x" data-ck-sos-close></button></div></div>';
    document.body.appendChild(ov);
    ov.addEventListener('click', onClick);
    ov.addEventListener('change', function (e) {
      if (e.target && e.target.id === 'ckDate') {
        var v = e.target.value;
        if (parseIso(v)) { S.date = v; saveInputs(); S.checked = loadChecks(); renderAll(); }
        else { e.target.value = S.date; }
      }
    });
    ov.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'ckPax') {
        var raw = String(e.target.value || '').replace(/[^\d]/g, '').slice(0, 3);
        S.pax = (raw && +raw > 0) ? String(+raw) : '';
        saveInputs();
        printSummary();
      }
    });
    ov.addEventListener('keydown', function (e) {
      if ((e.key === 'Escape' || e.key === 'Esc') && S.open) {
        var box = $('ckSos');
        if (box && !box.hidden) { hideSos(); } else { close(); }
      }
    });
  }
  function ensureOverlay() { var ov = $('ckOverlay'); if (!ov) { build(); ov = $('ckOverlay'); } return ov; }

  /* ------------------------------------------------------------ 멤버스(맨투맨) 좌측 도구 도크 버튼 */
  function injectDock() {
    if (SITE !== 'mm') return true;
    var dock = $('ptDock');
    if (!dock) return false;
    if ($('ckDockBtn')) return true;
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'ckDockBtn';
    b.className = 'pt-fab ck-fab';
    b.setAttribute('data-ck-open', '');
    b.innerHTML = '<i aria-hidden="true">✅</i><span data-ck-label="dock">' + esc(tr(U.dock)) + '</span>';
    dock.insertBefore(b, dock.firstChild);
    return true;
  }
  /* pp-tools(#ptDock)는 뒤늦게 그려질 수 있어 잠깐 기다렸다가 한 번 붙입니다 */
  function watchDock() {
    if (SITE !== 'mm') return;
    if (injectDock()) return;
    var n = 0;
    var t = setInterval(function () {
      n++;
      if (injectDock() || n >= 30) clearInterval(t);
    }, 400);
  }

  /* ------------------------------------------------------------ 열기 / 닫기 */
  function closeMtEntryRetry() {
    if (SITE !== 'mt') return;
    [0, 120, 420, 900].forEach(function (ms) {
      setTimeout(function () {
        if (!S.open) return;
        try {
          var g = document.getElementById('entryGate');
          if (g && !g.hidden && window.MTA_ENTRY && window.MTA_ENTRY.close) window.MTA_ENTRY.close();
        } catch (e) { }
        try { var ov = $('ckOverlay'); if (ov) ov.removeAttribute('inert'); } catch (e2) { }
      }, ms);
    });
  }
  function open(opts) {
    var ov = ensureOverlay();
    /* 다른 전역 오버레이(엠샵 등)가 열려 있으면 닫는다 */
    try {
      if (SITE === 'mm' && window.MKMART && window.MKMART.close) {
        var mk = document.getElementById('mkOverlay');
        if (mk && mk.classList.contains('on')) window.MKMART.close();
      }
    } catch (e0) { }
    /* 맨투맨 전체 메뉴 열려 있으면 닫기 */
    try {
      var dr = document.getElementById('mmMenuDrawer');
      if (dr && dr.classList.contains('on')) {
        var mc = document.getElementById('mmMenuClose');
        if (mc) mc.click(); else { var sc = document.getElementById('mmMenuScrim'); if (sc) sc.click(); }
      }
    } catch (e1) { }
    S.lang = detectLang();
    S.checked = loadChecks();
    injectDock();
    renderAll();
    ov.classList.add('on');
    ov.removeAttribute('aria-hidden');
    try { ov.removeAttribute('inert'); } catch (e2) { }
    document.documentElement.classList.add('ck-on');
    document.documentElement.classList.add('ck-lock');
    S.open = true;
    if (SITE === 'mt') closeMtEntryRetry();
    if (!opts || !opts.silent) {
      if (String(location.hash || '').toLowerCase() !== '#checklist') {
        try { history.pushState({ ck: 1 }, '', location.pathname + location.search + '#checklist'); }
        catch (e3) { try { location.hash = '#checklist'; } catch (e4) { } }
      }
    }
    var sc = $('ckScroll'); if (sc) sc.scrollTop = 0;
  }
  function close(opts) {
    var ov = $('ckOverlay');
    if (!ov || !ov.classList.contains('on')) return;
    ov.classList.remove('on');
    ov.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('ck-on');
    document.documentElement.classList.remove('ck-lock');
    hideSos();
    S.open = false;
    var h = String(location.hash || '').toLowerCase();
    if (h === '#checklist') {
      try { history.replaceState(null, '', location.pathname + location.search); }
      catch (e) { try { location.hash = ''; } catch (e2) { } }
    }
    if (SITE === 'mt' && !(opts && opts.silent)) {
      try {
        var g = document.getElementById('entryGate');
        if (g && g.hidden && !sessionStorage.getItem('mta_entry_v1') && window.MTA_ENTRY && window.MTA_ENTRY.open) window.MTA_ENTRY.open();
      } catch (e3) { }
    }
  }
  window.CHECKLIST = {
    v: VERSION,
    site: SITE,
    open: function () { open(); },
    close: function () { close(); },
    state: S,
    lang: function () { return S.lang; }
  };

  /* ------------------------------------------------------------ 언어 변화 감시 */
  function checkLang() {
    var lg = detectLang();
    if (lg !== S.lang) {
      S.lang = lg;
      if (S.open) { S.checked = loadChecks(); renderAll(); }
      else paintChrome();
    } else if (!S.open) {
      updateEntryLabels();
    }
  }
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-lang]') : null;
    if (!el) return;
    setTimeout(checkLang, 320);
    setTimeout(checkLang, 900);
  }, true);
  try {
    new MutationObserver(function () { checkLang(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  } catch (e) { }

  /* ------------------------------------------------------------ 진입점 클릭 (푸터 · 메뉴 · 도크 · 입장 화면) */
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-ck-open], a[href="#checklist"]') : null;
    if (!t) return;
    if (t.closest && t.closest('#ckOverlay')) return;
    e.preventDefault();
    e.stopPropagation();
    if (S.open) { var sc = $('ckScroll'); if (sc) sc.scrollTop = 0; return; }
    open();
  }, true);

  /* ------------------------------------------------------------ 해시 · 뒤로가기 */
  function syncHash() {
    var h = String(location.hash || '').toLowerCase();
    if (h === '#checklist') { if (!S.open) open({ silent: true }); }
    else if (S.open) close({ silent: true });
  }
  window.addEventListener('hashchange', syncHash);
  window.addEventListener('popstate', syncHash);

  /* ------------------------------------------------------------ 부팅 */
  function boot() {
    S.lang = detectLang();
    loadInputs();
    S.checked = loadChecks();
    watchDock();
    updateEntryLabels();
    if (String(location.hash || '').toLowerCase() === '#checklist') open({ silent: true });
    setInterval(checkLang, 700);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
