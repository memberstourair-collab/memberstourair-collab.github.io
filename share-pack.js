/*
  MAN TO MAN Korea / MEMBERS Tour — proprietary file: share-pack.js
  Origin: MTM-ORIGIN-20261209-CAB98972
  © 2026 MAN TO MAN Korea · MEMBERS Tour. All rights reserved.
  Unauthorized reproduction, distribution or automated collection is prohibited.
  https://mantomankorea.com/rights.html
*/
/* ============================================================================
   📲 5대 메신저 공유팩 + 1장 일정표 저장/인쇄 (2026-12-27)
   · 두 사이트(mantomankorea.com · memberstourkorea.com) 공통 파일입니다.
   · 카카오톡 · 위챗 · 라인 · 왓츠앱 · 텔레그램 · 링크 복사 + 「1장 일정표 저장 · 인쇄」(A4 1쪽)
   · 15개 국어 (ko · en · zh · zh-TW · ja · ru · es · vi · th · id · fr · ar · hi · el · he)
   · 외부 공유 문구·인쇄물에는 안전한 필드만 씁니다:
       제목 · 기간 · 지역 · 출발일 · 주요 일정 · 포함/불포함 · 공식 연락처(070-7547-5947 · booking@memberstourkorea.com)
       B2B 입금가(원가) · 커미션 · 등록처/공급사명 · 내부 코드 · 개인 휴대폰 번호는 넣지 않습니다.
   · 카카오톡: 모바일에서 navigator.share 가 있으면 제목+요약+URL 기본 공유,
       데스크톱·미지원은 문구+링크를 클립보드에 복사하고 「카카오톡에 붙여넣기」 토스트 안내.
   · 위챗: 문구+링크 자동 복사 후 「위챗에 붙여넣기」 토스트 안내.
   · 라인·왓츠앱·텔레그램: 공식 공유 주소(href) 새 창.
   ========================================================================== */
(function () {
  'use strict';
  if (window.SharePack && window.SharePack.v === '20261227a') return;

  var V = '20261227a';
  var TEL = '070-7547-5947';
  var EMAIL = 'booking@memberstourkorea.com';

  /* ---- 15개 국어 ---------------------------------------------------------- */
  var ORD = ['ko', 'en', 'zh', 'zh-TW', 'ja', 'ru', 'es', 'vi', 'th', 'id', 'fr', 'ar', 'hi', 'el', 'he'];
  var D = {
    share: ['공유하기', 'Share', '分享', '分享', '共有', 'Поделиться', 'Compartir', 'Chia sẻ', 'แชร์', 'Bagikan', 'Partager', 'مشاركة', 'साझा करें', 'Κοινοποίηση', 'שיתוף'],
    kakao: ['카카오톡', 'KakaoTalk', 'KakaoTalk', 'KakaoTalk', 'カカオトーク', 'KakaoTalk', 'KakaoTalk', 'KakaoTalk', 'KakaoTalk', 'KakaoTalk', 'KakaoTalk', 'KakaoTalk', 'KakaoTalk', 'KakaoTalk', 'KakaoTalk'],
    wechat: ['위챗', 'WeChat', '微信', '微信', 'WeChat', 'WeChat', 'WeChat', 'WeChat', 'WeChat', 'WeChat', 'WeChat', 'WeChat', 'WeChat', 'WeChat', 'WeChat'],
    line: ['라인', 'LINE', 'LINE', 'LINE', 'LINE', 'LINE', 'LINE', 'LINE', 'LINE', 'LINE', 'LINE', 'LINE', 'LINE', 'LINE', 'LINE'],
    whatsapp: ['왓츠앱', 'WhatsApp', 'WhatsApp', 'WhatsApp', 'WhatsApp', 'WhatsApp', 'WhatsApp', 'WhatsApp', 'WhatsApp', 'WhatsApp', 'WhatsApp', 'WhatsApp', 'WhatsApp', 'WhatsApp', 'WhatsApp'],
    telegram: ['텔레그램', 'Telegram', 'Telegram', 'Telegram', 'Telegram', 'Telegram', 'Telegram', 'Telegram', 'Telegram', 'Telegram', 'Telegram', 'Telegram', 'Telegram', 'Telegram', 'Telegram'],
    copy: ['링크 복사', 'Copy link', '复制链接', '複製連結', 'リンクをコピー', 'Копировать ссылку', 'Copiar enlace', 'Sao chép liên kết', 'คัดลอกลิงก์', 'Salin tautan', 'Copier le lien', 'نسخ الرابط', 'लिंक कॉपी करें', 'Αντιγραφή συνδέσμου', 'העתק קישור'],
    paper: ['1장 일정표 저장 · 인쇄', 'Save · print 1-page itinerary', '保存·打印一页行程', '儲存·列印一頁行程', '1ページ日程表を保存・印刷', 'Сохранить · печать программы на 1 странице', 'Guardar · imprimir itinerario de 1 página', 'Lưu · in lịch trình 1 trang', 'บันทึก · พิมพ์กำหนดการ 1 หน้า', 'Simpan · cetak itinerary 1 halaman', 'Enregistrer · imprimer l’itinéraire (1 page)', 'حفظ · طباعة البرنامج في صفحة واحدة', '1-पेज यात्रा क्रम सहेजें · प्रिंट करें', 'Αποθήκευση · εκτύπωση προγράμματος (1 σελίδα)', 'שמור · הדפס תוכנית עמוד אחד'],
    copied: ['링크를 복사했습니다.', 'Link copied.', '已复制链接。', '已複製連結。', 'リンクをコピーしました。', 'Ссылка скопирована.', 'Enlace copiado.', 'Đã sao chép liên kết.', 'คัดลอกลิงก์แล้ว', 'Tautan disalin.', 'Lien copié.', 'تم نسخ الرابط.', 'लिंक कॉपी हो गया।', 'Ο σύνδεσμος αντιγράφηκε.', 'הקישור הועתק.'],
    copyFail: ['복사하지 못했습니다. 주소를 길게 눌러 복사해 주세요.', 'Couldn’t copy — press and hold the address to copy.', '复制失败，请长按地址进行复制。', '複製失敗，請長按網址複製。', 'コピーできませんでした。アドレスを長押ししてコピーしてください。', 'Не удалось скопировать — удерживайте адрес, чтобы скопировать.', 'No se pudo copiar: mantén pulsada la dirección para copiar.', 'Không sao chép được — nhấn giữ địa chỉ để sao chép.', 'คัดลอกไม่สำเร็จ — แตะค้างที่ที่อยู่เพื่อคัดลอก', 'Gagal menyalin — tekan lama alamat untuk menyalin.', 'Copie impossible — appuyez longuement sur l’adresse pour copier.', 'تعذّر النسخ — اضغط مطولاً على العنوان لنسخه.', 'कॉपी नहीं हो सका — पता दबाकर रखें और कॉपी करें।', 'Δεν ήταν δυνατή η αντιγραφή — κρατήστε πατημένη τη διεύθυνση για αντιγραφή.', 'לא ניתן להעתיק — לחצו לחיצה ארוכה על הכתובת כדי להעתיק.'],
    kakaoCopy: ['카카오톡에 붙여넣기 하세요 — 복사했습니다.', 'Paste into KakaoTalk — copied.', '已复制 — 请粘贴到 KakaoTalk。', '已複製 — 請貼上到 KakaoTalk。', 'コピーしました — カカオトークに貼り付けてください。', 'Скопировано — вставьте в KakaoTalk.', 'Copiado — pégalo en KakaoTalk.', 'Đã sao chép — dán vào KakaoTalk.', 'คัดลอกแล้ว — วางใน KakaoTalk', 'Tersalin — tempel di KakaoTalk.', 'Copié — collez dans KakaoTalk.', 'تم النسخ — الصقه في KakaoTalk.', 'कॉपी हो गया — KakaoTalk में पेस्ट करें।', 'Αντιγράφηκε — επικολλήστε στο KakaoTalk.', 'הועתק — הדביקו ב-KakaoTalk.'],
    wechatCopy: ['위챗에 붙여넣기 하세요 — 복사했습니다.', 'Paste into WeChat — copied.', '已复制 — 请粘贴到微信。', '已複製 — 請貼上到微信。', 'コピーしました — WeChat に貼り付けてください。', 'Скопировано — вставьте в WeChat.', 'Copiado — pégalo en WeChat.', 'Đã sao chép — dán vào WeChat.', 'คัดลอกแล้ว — วางใน WeChat', 'Tersalin — tempel di WeChat.', 'Copié — collez dans WeChat.', 'تم النسخ — الصقه في WeChat.', 'कॉपी हो गया — WeChat में पेस्ट करें।', 'Αντιγράφηκε — επικολλήστε στο WeChat.', 'הועתק — הדביקו ב-WeChat.'],
    popup: ['팝업이 차단되었습니다. 브라우저 설정에서 허용해 주세요.', 'Pop-up blocked — allow pop-ups in your browser.', '弹窗被拦截，请在浏览器设置中允许弹出窗口。', '彈出視窗被封鎖，請在瀏覽器設定中允許。', 'ポップアップがブロックされました。ブラウザ設定で許可してください。', 'Всплывающее окно заблокировано — разрешите его в настройках браузера.', 'Ventana emergente bloqueada: actívala en tu navegador.', 'Cửa sổ bật lên bị chặn — hãy cho phép trong trình duyệt.', 'หน้าต่างป๊อปอัปถูกบล็อก — อนุญาตในการตั้งค่าเบราว์เซอร์', 'Pop-up diblokir — izinkan di pengaturan browser.', 'Fenêtre surgissante bloquée — autorisez-la dans le navigateur.', 'تم حظر النافذة المنبثقة — اسمح بها في إعدادات المتصفح.', 'पॉप-अप ब्लॉक हो गया — ब्राउज़र सेटिंग में अनुमति दें।', 'Αποκλείστηκε το αναδυόμενο παράθυρο — επιτρέψτε το στις ρυθμίσεις του προγράμματος περιήγησης.', 'חלון קופץ נחסם — אפשרו חלונות קופצים בדפדפן.'],
    docItin: ['주요 일정', 'Itinerary', '主要行程', '主要行程', '主な日程', 'Программа', 'Itinerario', 'Lịch trình chính', 'กำหนดการหลัก', 'Itinerary utama', 'Programme', 'البرنامج', 'मुख्य यात्रा क्रम', 'Πρόγραμμα', 'תוכנית'],
    docInc: ['포함 사항', 'Included', '包含', '包含', '含むもの', 'Включено', 'Incluye', 'Bao gồm', 'รวม', 'Termasuk', 'Inclus', 'المشمول', 'शामिल', 'Περιλαμβάνεται', 'כלול'],
    docExc: ['불포함 사항', 'Not included', '不含', '不含', '含まないもの', 'Не включено', 'No incluye', 'Không gồm', 'ไม่รวม', 'Tidak termasuk', 'Non inclus', 'غير المشمول', 'शामिल नहीं', 'Δεν περιλαμβάνεται', 'לא כלול'],
    docDepart: ['출발일', 'Departures', '出发日', '出發日', '出発日', 'Даты выезда', 'Salidas', 'Ngày khởi hành', 'วันออกเดินทาง', 'Keberangkatan', 'Départs', 'مواعيد المغادرة', 'प्रस्थान', 'Αναχωρήσεις', 'תאריכי יציאה'],
    docPrice: ['판매가 (1인 기준)', 'Price per person', '每人价格', '每人價格', '料金（1名）', 'Цена за человека', 'Precio por persona', 'Giá mỗi khách', 'ราคาต่อท่าน', 'Harga per orang', 'Prix par personne', 'السعر للشخص', 'प्रति व्यक्ति मूल्य', 'Τιμή ανά άτομο', 'מחיר לאדם'],
    docContact: ['문의 · 예약', 'Contact · Booking', '咨询·预订', '諮詢·預訂', 'お問い合わせ・予約', 'Контакты · бронирование', 'Contacto · reservas', 'Liên hệ · Đặt chỗ', 'ติดต่อ · จอง', 'Kontak · pemesanan', 'Contact · réservation', 'التواصل · الحجز', 'संपर्क · बुकिंग', 'Επικοινωνία · κράτηση', 'יצירת קשר · הזמנה'],
    docPrint: ['인쇄 · PDF 저장', 'Print · Save PDF', '打印·保存PDF', '列印·儲存PDF', '印刷・PDF保存', 'Печать · PDF', 'Imprimir · Guardar PDF', 'In · Lưu PDF', 'พิมพ์ · บันทึก PDF', 'Cetak · Simpan PDF', 'Imprimer · PDF', 'طباعة · حفظ PDF', 'प्रिंट · PDF सहेजें', 'Εκτύπωση · PDF', 'הדפסה · שמירת PDF'],
    tbd: ['상담 후 확정가', 'Final price after consultation', '咨询后确定价格', '諮詢後確認價格', 'ご相談後に確定', 'Цена после консультации', 'Precio tras consulta', 'Giá chốt sau tư vấn', 'ราคายืนยันหลังปรึกษา', 'Harga final setelah konsultasi', 'Prix confirmé après consultation', 'السعر النهائي بعد الاستشارة', 'परामर्श के बाद अंतिम मूल्य', 'Τελική τιμή κατόπιν συνεννόησης', 'מחיר סופי לאחר ייעוץ'],
    docNote: ['일정·요금은 출발일과 인원에 따라 달라질 수 있습니다.', 'Itinerary and price may vary by departure date and group size.', '行程与价格可能因出发日期和人数而异。', '行程與價格可能因出發日期與人數而異。', '日程・料金は出発日や人数により変わる場合があります。', 'Программа и цена могут зависеть от даты выезда и числа участников.', 'El itinerario y el precio pueden variar según la fecha y el número de viajeros.', 'Lịch trình và giá có thể thay đổi theo ngày khởi hành và số khách.', 'กำหนดการและราคาอาจเปลี่ยนตามวันออกเดินทางและจำนวนผู้เดินทาง', 'Itinerary dan harga dapat berbeda menurut tanggal keberangkatan dan jumlah peserta.', 'Le programme et le prix peuvent varier selon la date et le nombre de participants.', 'قد يتغير البرنامج والسعر حسب تاريخ المغادرة وعدد المشاركين.', 'यात्रा क्रम और मूल्य प्रस्थान तिथि व समूह आकार के अनुसार बदल सकते हैं।', 'Το πρόγραμμα και η τιμή μπορεί να διαφέρουν ανά ημερομηνία αναχώρησης και μέγεθος ομάδας.', 'התוכנית והמחיר עשויים להשתנות לפי תאריך היציאה ומספר המשתתפים.'],
    durDN: ['{d}일 · {n}박', '{d} days · {n} nights', '{d}天 · {n}晚', '{d}天 · {n}晚', '{d}日 · {n}泊', '{d} дн. · {n} ноч.', '{d} días · {n} noches', '{d} ngày · {n} đêm', '{d} วัน · {n} คืน', '{d} hari · {n} malam', '{d} jours · {n} nuits', '{d} يوم · {n} ليلة', '{d} दिन · {n} रातें', '{d} ημέρες · {n} νύχτες', '{d} ימים · {n} לילות'],
    durD: ['{d}일', '{d} days', '{d}天', '{d}天', '{d}日', '{d} дн.', '{d} días', '{d} ngày', '{d} วัน', '{d} hari', '{d} jours', '{d} يوم', '{d} दिन', '{d} ημέρες', '{d} ימים'],
    durH: ['{h}시간 {m}분', '{h} h {m} m', '{h}小时{m}分', '{h}小時{m}分', '{h}時間{m}分', '{h} ч {m} мин', '{h} h {m} min', '{h} giờ {m} phút', '{h} ชม. {m} น.', '{h} j {m} mnt', '{h} h {m} min', '{h} س {m} د', '{h} घं {m} मि', '{h} ώ {m} λ', '{h} ש׳ {m} דק׳'],
    durH0: ['{h}시간', '{h} h', '{h}小时', '{h}小時', '{h}時間', '{h} ч', '{h} h', '{h} giờ', '{h} ชม.', '{h} j', '{h} h', '{h} س', '{h} घं', '{h} ώ', '{h} ש׳'],
    depEvery: ['매주 {d} 출발', 'Every {d}', '每周 {d} 出发', '每週 {d} 出發', '毎週 {d} 出発', 'Кажд. {d}', 'Cada {d}', 'Mỗi {d}', 'ทุก {d}', 'Setiap {d}', 'Chaque {d}', 'كل {d}', 'हर {d}', 'Κάθε {d}', 'כל {d}']
  };
  var DOW = {
    ko: ['일', '월', '화', '수', '목', '금', '토'], en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    zh: ['日', '一', '二', '三', '四', '五', '六'], 'zh-TW': ['日', '一', '二', '三', '四', '五', '六'],
    ja: ['日', '月', '火', '水', '木', '金', '土'], ru: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
    es: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'], vi: ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'],
    th: ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'], id: ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'],
    fr: ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'], ar: ['أحد', 'إثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت'],
    hi: ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'], el: ['Κυρ', 'Δευ', 'Τρι', 'Τετ', 'Πεμ', 'Παρ', 'Σάβ'],
    he: ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש']
  };

  function normLang(l) {
    var s = String(l == null ? '' : l).trim().toLowerCase().replace(/_/g, '-');
    if (!s) return 'ko';
    if (s === 'zh-tw' || s === 'zh-hk' || s === 'zh-hant' || s === 'tw' || s === 'cht') return 'zh-TW';
    if (s === 'zh' || s === 'zh-cn' || s === 'zh-hans' || s === 'cn' || s === 'chs') return 'zh';
    var base = s.split('-')[0];
    if (base === 'zh') return 'zh';
    if (base === 'iw') return 'he';
    if (base === 'gr') return 'el';
    for (var i = 0; i < ORD.length; i++) if (ORD[i] === base) return ORD[i];
    return 'en';
  }
  function tr(lang, key, vars) {
    var row = D[key];
    if (!row) return key;
    var i = ORD.indexOf(lang);
    var s = row[i < 0 ? 1 : i];
    if (s == null) s = (row[1] != null ? row[1] : row[0]);
    if (vars) s = String(s).replace(/\{(\w+)\}/g, function (_, k) { return vars[k] != null ? vars[k] : ''; });
    return s;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function enc(s) { return encodeURIComponent(String(s == null ? '' : s)); }
  function hasHang(s) { return /[\uac00-\ud7a3]/.test(String(s || '')); }
  function clip(s, n) { s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).trim() + '…' : s; }
  function localNum(n) { n = Number(n) || 0; return n.toLocaleString('en-US'); }

  /* ---- 기간 문구 ---------------------------------------------------------- */
  function durStr(d, n, h, l) {
    d = Number(d) || 0; n = Number(n) || 0; h = Number(h) || 0;
    if (h > 0) {
      var hh = Math.floor(h), mm = Math.round((h - hh) * 60);
      if (mm > 0) return tr(l, 'durH', { h: hh, m: mm });
      return tr(l, 'durH0', { h: hh });
    }
    if (d <= 0 && n > 0) d = n + 1;
    if (d <= 0) return '';
    if (n > 0) return tr(l, 'durDN', { d: d, n: n });
    if (l === 'en' && d === 1) return '1 day';
    return tr(l, 'durD', { d: d });
  }

  /* ====================================================================== *
   *  mm (mantomankorea.com) — 상품 상세 시트 공유 바
   * ====================================================================== */
  var PSUF = { ko: '', en: 'En', zh: 'Zh', 'zh-TW': 'ZhTw', ja: 'Ja', ru: 'Ru', es: 'Es', vi: 'Vi', th: 'Th', id: 'Id', fr: 'Fr', ar: 'Ar', hi: 'Hi' };
  function mmNameFor(p, l) {
    if (!p) return '';
    if (p[l]) return p[l];
    if (l !== 'ko' && p.en) return p.en;
    return p.ko || p.en || '';
  }
  function mmSumFor(p, l) {
    if (!p) return '';
    var su = PSUF[l];
    if (su === undefined) su = 'En';
    if (!su) return p.sum || p.sumEn || '';
    return p['sum' + su] || p.sumEn || p.sum || '';
  }
  function mmRegionEn(r) {
    var R = window.REGIONS || [], i;
    for (i = 0; i < R.length; i++) if (R[i][0] === r) return R[i][2] || R[i][1];
    var LG = window.LEGACY_REGIONS || {};
    if (LG[r]) return LG[r][1] || LG[r][0];
    return '';
  }
  function mmRegion(p, l) {
    var ko = '';
    try { ko = window.regionName ? window.regionName(p.region) : ''; } catch (e) { ko = ''; }
    if (!ko) ko = p.region || '';
    if (l === 'ko') return ko;
    var Dt = window.MM_I18N_DATA || {};
    var row = Dt[ko];
    if (row && (row[l] || row.en)) return row[l] || row.en;
    return mmRegionEn(p.region) || ko;
  }
  function mmPrice(p, l) {
    var n = Number(p && p.price);
    if (n > 0) return (l === 'ko' ? n.toLocaleString('ko-KR') + '원~' : localNum(n) + ' KRW~');
    var sn = p && p.saleNote ? String(p.saleNote) : '';
    if (sn && (l === 'ko' || !hasHang(sn))) return sn;
    return tr(l, 'tbd');
  }
  function mmUrl(code, l) {
    return location.origin + location.pathname + '?tour=' + enc(code) + (l && l !== 'ko' ? '&lang=' + enc(l) : '') + '#products';
  }

  function mmDoc(p, lang) {
    var l = normLang(lang);
    var M = null;
    try { if (window.MMDetail && window.MMDetail.build) M = window.MMDetail.build(p, l); } catch (e) { M = null; }
    var days = [];
    if (M && M.days && M.days.length) {
      days = M.days.map(function (d) {
        var it = [];
        (d.blocks || []).forEach(function (b) { var t = String((b && (b.text || b.title)) || '').trim(); if (t) it.push(t); });
        return { n: d.n, title: String(d.title || ''), sub: String(d.sub || ''), items: it };
      });
    } else if (p && p.it && p.it.length) {
      var src = (l !== 'ko' && p.itEn && p.itEn.length) ? p.itEn : p.it;
      days = src.map(function (s, i) {
        var t = String(s || '').trim().replace(/^(?:제\s*)?\d{1,2}\s*일차\s*[·:\-–—]?\s*/, '').replace(/^day\s*\d{1,2}\s*[·:\-–—]?\s*/i, '');
        return { n: i + 1, title: t, items: [] };
      }).filter(function (d) { return d.title; });
    }
    var title = mmNameFor(p, l) || (p && p.code) || '';
    var summary = mmSumFor(p, l) || '';
    var dep = '';
    if (p && p.dep) dep = l === 'ko' ? (p.dep.ko || '') : (p.dep[l] || p.dep.en || '');
    var daysN = Number(p && p.days) || days.length || 0;
    var nights = (p && p.nights != null) ? Number(p.nights) : Math.max(0, daysN - 1);
    var inc = (M && M.inc && M.inc.length) ? M.inc : ((p && p.inc) ? ((l !== 'ko' && p.incEn && p.incEn.length) ? p.incEn : p.inc) : []);
    var exc = (M && M.exc && M.exc.length) ? M.exc : ((p && p.exc) ? ((l !== 'ko' && p.excEn && p.excEn.length) ? p.excEn : p.exc) : []);
    return {
      site: 'mm', code: (p && p.code) || '', lang: l,
      title: title, summary: summary,
      region: mmRegion(p || {}, l),
      duration: durStr(daysN, nights, p && p.hours, l),
      depart: dep, price: mmPrice(p || {}, l),
      days: days, inc: inc || [], exc: exc || [],
      url: mmUrl((p && p.code) || '', l),
      brand: 'MAN TO MAN KOREA · MEMBERS TOUR', home: 'mantomankorea.com'
    };
  }

  /* ====================================================================== *
   *  mt (memberstourkorea.com) — 상품 상세 · 공유 시트 (안전한 필드만)
   * ====================================================================== */
  function mtRegion(p, l) {
    var TX = window.MTA_TAX;
    if (TX && p && p.g) {
      try {
        if (p.g === 'korea') {
          var kl = TX.label ? TX.label('g.korea', l) : '';
          var ms = (p.s && p.s !== 'all' && TX.marketLabel) ? TX.marketLabel(p.s, l) : '';
          if (kl) return (ms && ms !== p.s) ? (kl + ' › ' + ms) : kl;
        } else if (p.g !== 'travel') {
          var gl = TX.groupLabel(p.g, l) || '';
          var sl = (p.s && TX.subLabel) ? TX.subLabel(p.g, p.s, l) : '';
          if (gl && gl !== p.g) return (sl && sl !== p.s) ? (gl + ' › ' + sl) : gl;
        }
      } catch (e) { /* fall through */ }
    }
    var biz = (p && p.biz) || 'travel';
    if (l === 'ko') return ({ travel: '여행', dist: '유통·마트', live: '엠라이브', living: '글로벌 라이프' })[biz] || '여행';
    return ({ travel: 'Travel', dist: 'Shopping & Mart', live: 'M-Live', living: 'Global Life' })[biz] || 'Travel';
  }
  function mtDays(p) {
    var out = [];
    (p && p.itinerary ? p.itinerary : []).forEach(function (s, i) {
      var t = String(s || '').trim();
      if (!t) return;
      var n = i + 1;
      var m = /^(\d{1,2})\s*(?:일차|일)\s*[·:.\-–—]?\s*/.exec(t) || /^day\s*(\d{1,2})\s*[·:.\-–—]?\s*/i.exec(t);
      if (m) { n = parseInt(m[1], 10) || n; t = t.slice(m[0].length).trim(); }
      if (t) out.push({ n: n, title: t, items: [] });
    });
    return out;
  }
  function mtDepart(p, l) {
    var d = (p && p.departures) || {};
    var Dd = DOW[l] || DOW.en;
    var parts = [];
    (d.weekday || []).forEach(function (x) {
      var ds = Array.isArray(x.days) ? x.days.map(Number).sort(function (a, b) { return a - b; }) : [];
      if (ds.length) parts.push(tr(l, 'depEvery', { d: ds.map(function (i) { return Dd[i % 7]; }).join('·') }));
    });
    (d.range || []).slice(0, 2).forEach(function (x) { if (x.from && x.to) parts.push(x.from + ' ~ ' + x.to); });
    (d.month || []).slice(0, 3).forEach(function (x) { if (x.month) parts.push(x.month); });
    (d.date || []).slice(0, 5).forEach(function (x) { if (x.date) parts.push(x.date); });
    if ((d.date || []).length > 5) parts.push('+' + ((d.date || []).length - 5));
    return clip(parts.join(' / '), 150);
  }
  function mtUrl(p, l) {
    var code = (p && p.code) || '';
    if (p && p.sync) return 'https://mantomankorea.com/?tour=' + enc(code) + (l && l !== 'ko' ? '&lang=' + enc(l) : '') + '#products';
    return location.origin + location.pathname + '?tour=' + enc(code) + '#product';
  }
  function mtDoc(p, lang) {
    var l = normLang(lang);
    var title = (l !== 'ko' && p.title_en) ? p.title_en : (p.name || p.title_en || p.code || '');
    var days = mtDays(p);
    var daysN = Number(p.days) || days.length || 0;
    var nights = (p.nights != null) ? Number(p.nights) : Math.max(0, daysN - 1);
    var b2c = Number(p.b2c);
    var price = b2c > 0 ? (l === 'ko' ? b2c.toLocaleString('ko-KR') + '원~' : localNum(b2c) + ' KRW~') : tr(l, 'tbd');
    return {
      site: 'mt', code: p.code || '', lang: l,
      title: title, summary: l === 'ko' ? (p.summary || '') : '',
      region: mtRegion(p, l),
      duration: durStr(daysN, nights, 0, l),
      depart: mtDepart(p, l), price: price,
      days: days,
      inc: (p.includes || []).slice(0, 20), exc: (p.excludes || []).slice(0, 20),
      url: mtUrl(p, l),
      brand: 'MEMBERS TOUR · MEMBERS ALL-IN-ONE', home: 'memberstourkorea.com'
    };
  }

  /* ---- 공유 문구 · 주소 ---------------------------------------------------- */
  function shareText(doc, l) {
    var lines = [];
    lines.push(doc.title);
    var meta = [doc.region, doc.duration].filter(Boolean).join(' · ');
    if (meta) lines.push(meta);
    if (doc.depart) lines.push(tr(l, 'docDepart') + ' ' + doc.depart);
    if (doc.summary) {
      var sm = clip(doc.summary, 140);
      if (l === 'ko' || !hasHang(sm)) lines.push(sm);
    }
    return lines.join('\n');
  }

  /* ---- 공유 바 HTML -------------------------------------------------------- */
  var REG = {}, SEQ = 0;
  function reg(doc) { SEQ += 1; var id = 'sp' + SEQ; REG[id] = doc; return id; }

  function barHTML(id, doc, l) {
    var url = doc.url;
    var txt = shareText(doc, l);
    var lineHref = 'https://social-plugins.line.me/lineit/share?url=' + enc(url) + '&text=' + enc(txt);
    var waHref = 'https://wa.me/?text=' + enc(txt + '\n' + url);
    var tgHref = 'https://t.me/share/url?url=' + enc(url) + '&text=' + enc(txt);
    var dq = esc(id);
    return '<div class="sp-pack" data-sp-pack="' + dq + '">' +
      '<button type="button" class="sp-paper" data-sp="paper" data-sp-doc="' + dq + '">' +
        '<span class="sp-ic" aria-hidden="true">📄</span><span>' + esc(tr(l, 'paper')) + '</span></button>' +
      '<div class="sp-row" role="group" aria-label="' + esc(tr(l, 'share')) + '">' +
        '<button type="button" class="sp-btn sp-k" data-sp="kakao" data-sp-doc="' + dq + '"><span>' + esc(tr(l, 'kakao')) + '</span></button>' +
        '<button type="button" class="sp-btn sp-w" data-sp="wechat" data-sp-doc="' + dq + '"><span>' + esc(tr(l, 'wechat')) + '</span></button>' +
        '<a class="sp-btn sp-l" data-sp="line" data-sp-doc="' + dq + '" href="' + esc(lineHref) + '" target="_blank" rel="noopener"><span>' + esc(tr(l, 'line')) + '</span></a>' +
        '<a class="sp-btn sp-wa" data-sp="whatsapp" data-sp-doc="' + dq + '" href="' + esc(waHref) + '" target="_blank" rel="noopener"><span>' + esc(tr(l, 'whatsapp')) + '</span></a>' +
        '<a class="sp-btn sp-tg" data-sp="telegram" data-sp-doc="' + dq + '" href="' + esc(tgHref) + '" target="_blank" rel="noopener"><span>' + esc(tr(l, 'telegram')) + '</span></a>' +
        '<button type="button" class="sp-btn sp-copy" data-sp="copy" data-sp-doc="' + dq + '"><span>' + esc(tr(l, 'copy')) + '</span></button>' +
      '</div>' +
    '</div>';
  }

  function bar(p, lang) {
    var l = normLang(lang);
    var doc = mmDoc(p, l);
    var id = reg(doc);
    return barHTML(id, doc, l);
  }

  /* ---- mt 상품 상세 + 공유 시트 본문 --------------------------------------- */
  function detailHTML(id, doc, l) {
    var h = '<div class="sp-detail">';
    h += '<h3 class="sp-t">' + esc(doc.title) + '</h3>';
    var meta = [doc.region, doc.duration].filter(Boolean).join(' · ');
    if (meta) h += '<div class="sp-m">' + esc(meta) + '</div>';
    if (doc.depart) h += '<div class="sp-kv"><b>' + esc(tr(l, 'docDepart')) + '</b><span>' + esc(doc.depart) + '</span></div>';
    if (doc.price) h += '<div class="sp-kv"><b>' + esc(tr(l, 'docPrice')) + '</b><span>' + esc(doc.price) + '</span></div>';
    if (doc.days && doc.days.length) {
      h += '<div class="sp-sec"><h4>' + esc(tr(l, 'docItin')) + '</h4><ol class="sp-days">';
      doc.days.forEach(function (d) {
        h += '<li><b>D' + esc(d.n) + '</b><span>' + esc(clip(d.title, 220)) +
          (d.items && d.items.length ? '<small>' + esc(clip(d.items.join(' · '), 220)) + '</small>' : '') + '</span></li>';
      });
      h += '</ol></div>';
    }
    if ((doc.inc && doc.inc.length) || (doc.exc && doc.exc.length)) {
      h += '<div class="sp-ie">';
      if (doc.inc && doc.inc.length) h += '<div class="sp-inc"><h4>' + esc(tr(l, 'docInc')) + '</h4><ul>' +
        doc.inc.map(function (x) { return '<li>✓ ' + esc(clip(x, 120)) + '</li>'; }).join('') + '</ul></div>';
      if (doc.exc && doc.exc.length) h += '<div class="sp-exc"><h4>' + esc(tr(l, 'docExc')) + '</h4><ul>' +
        doc.exc.map(function (x) { return '<li>✕ ' + esc(clip(x, 120)) + '</li>'; }).join('') + '</ul></div>';
      h += '</div>';
    }
    h += '<div class="sp-contact"><b>' + esc(tr(l, 'docContact')) + '</b> ' + esc(TEL) + ' · ' + esc(EMAIL) + '</div>';
    h += barHTML(id, doc, l);
    h += '</div>';
    return h;
  }

  function mtSheet(p, lang) {
    var l = normLang(lang);
    var doc = mtDoc(p, l);
    var id = reg(doc);
    return detailHTML(id, doc, l);
  }

  /* ---- A4 1쪽 인쇄용 일정표 ------------------------------------------------ */
  function onePageHTML(doc, lang) {
    var l = normLang(lang || doc.lang);
    var rtl = (l === 'ar' || l === 'he');
    var days = (doc.days || []).slice();
    var compact = days.length > 8 || ((doc.inc || []).length + (doc.exc || []).length) > 14;
    var rows = days.map(function (d) {
      var bits = [];
      if (d.title) bits.push(String(d.title).trim());
      if (d.sub && d.sub !== d.title) bits.push(String(d.sub).trim());
      if (d.items && d.items.length) bits.push(d.items.slice(0, 3).join(' · '));
      return '<li><b>D' + esc(d.n) + '</b><span>' + esc(clip(bits.join(' — '), compact ? 96 : 132)) + '</span></li>';
    }).join('');
    var inc = (doc.inc || []).slice(0, 10).map(function (x) { return '<li>' + esc(clip(x, 80)) + '</li>'; }).join('');
    var exc = (doc.exc || []).slice(0, 10).map(function (x) { return '<li>' + esc(clip(x, 80)) + '</li>'; }).join('');
    var metaBits = [doc.region, doc.duration].filter(Boolean);
    var css =
      '@page{size:A4 portrait;margin:10mm 11mm}' +
      '*{box-sizing:border-box}' +
      'body{font-family:-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif;color:#102A28;margin:0;padding:18px 18px 48px;line-height:1.42;font-size:12pt}' +
      '.brand{font-size:9pt;letter-spacing:.12em;color:#0A8F8B;font-weight:800}' +
      'h1{font-size:21pt;margin:3px 0 3px;line-height:1.2;letter-spacing:-.02em}' +
      '.meta{font-size:11pt;color:#41615E;font-weight:700}' +
      '.kv{font-size:10.8pt;margin-top:2px}.kv b{color:#067B78;margin-right:4px}' +
      'h2{font-size:11pt;color:#067B78;border-bottom:1px solid #CDEDE9;margin:12px 0 5px;padding-bottom:2px;letter-spacing:.02em}' +
      'ol{margin:0;padding:0;list-style:none}' +
      'li.day,ol li{display:flex;gap:8px;padding:4px 0;border-bottom:1px dashed #E2EFEC;font-size:10.8pt;line-height:1.38;page-break-inside:avoid}' +
      'ol li b{flex:0 0 30px;color:#067B78}' +
      'ol li span{min-width:0;overflow-wrap:anywhere}' +
      '.ie{display:flex;gap:16px}' +
      '.ie>div{flex:1;min-width:0}' +
      '.ie ul{margin:0;padding:0 0 0 2px;list-style:none;font-size:10.4pt;line-height:1.5}' +
      '.ft{margin-top:12px;padding-top:7px;border-top:1.6px solid #0A8F8B;font-size:10.8pt;page-break-inside:avoid}' +
      '.ft .ct b{color:#067B78;margin-right:4px}' +
      '.ft .u{font-size:9pt;color:#4F6E6B;word-break:break-all;margin-top:2px}' +
      '.ft .nt{font-size:9pt;color:#62807D;margin-top:3px}' +
      '.print{position:fixed;right:14px;bottom:14px;padding:10px 16px;border:0;border-radius:10px;background:#0A8F8B;color:#fff;font-size:13px;font-weight:800;cursor:pointer;font-family:inherit}' +
      'body.compact{font-size:10.5pt;padding-top:12px}' +
      'body.compact h1{font-size:16pt}' +
      'body.compact ol li{font-size:9.4pt;padding:2px 0}' +
      'body.compact .ie ul{font-size:9.4pt}' +
      '@media print{body{padding:0}.print{display:none}}';
    return '<!DOCTYPE html><html lang="' + esc(l) + '"' + (rtl ? ' dir="rtl"' : '') + '><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(doc.title) + ' · ' + esc(doc.brand) + '</title>' +
      '<style>' + css + '</style></head><body' + (compact ? ' class="compact"' : '') + '>' +
      '<div class="brand">' + esc(doc.brand) + '</div>' +
      '<h1>' + esc(doc.title) + '</h1>' +
      '<div class="meta">' + esc(metaBits.join(' · ')) + '</div>' +
      (doc.depart ? '<div class="kv"><b>' + esc(tr(l, 'docDepart')) + '</b>' + esc(doc.depart) + '</div>' : '') +
      (doc.price ? '<div class="kv"><b>' + esc(tr(l, 'docPrice')) + '</b>' + esc(doc.price) + '</div>' : '') +
      (rows ? '<h2>' + esc(tr(l, 'docItin')) + '</h2><ol>' + rows + '</ol>' : '') +
      ((inc || exc) ? '<div class="ie"><div><h2>' + esc(tr(l, 'docInc')) + '</h2><ul>' + (inc || '<li>—</li>') + '</ul></div>' +
        '<div><h2>' + esc(tr(l, 'docExc')) + '</h2><ul>' + (exc || '<li>—</li>') + '</ul></div></div>' : '') +
      '<div class="ft"><div class="ct"><b>' + esc(tr(l, 'docContact')) + '</b>' + esc(TEL) + ' · ' + esc(EMAIL) + '</div>' +
      '<div class="u">' + esc(doc.url) + '</div>' +
      '<div class="nt">' + esc(tr(l, 'docNote')) + '</div></div>' +
      '<button type="button" class="print" onclick="window.print()">' + esc(tr(l, 'docPrint')) + '</button>' +
      '</body></html>';
  }

  /* ---- 토스트 · 복사 ------------------------------------------------------- */
  function toast(l, msg) {
    var el = document.getElementById('spToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'spToast'; el.className = 'sp-toast';
      el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.classList.remove('on'); }, 3200);
  }
  function copyText(txt, done) {
    function fb() {
      try {
        var ta = document.createElement('textarea');
        ta.value = txt; ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
        document.body.appendChild(ta); ta.select();
        try { ta.setSelectionRange(0, txt.length); } catch (e2) {}
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (e3) { ok = false; }
        document.body.removeChild(ta);
        done(!!ok);
      } catch (e) { done(false); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { done(true); }, fb);
      return;
    }
    fb();
  }

  /* ---- 1장 일정표 새 창 + 인쇄 --------------------------------------------- */
  function openOnePage(doc, l) {
    var html = onePageHTML(doc, l);
    var w = null;
    try { w = window.open('', '_blank'); } catch (e) { w = null; }
    if (!w) { toast(l, tr(l, 'popup')); return; }
    try {
      w.document.open(); w.document.write(html); w.document.close();
      setTimeout(function () { try { w.focus(); w.print(); } catch (e) {} }, 500);
    } catch (e2) { toast(l, tr(l, 'popup')); }
  }

  /* ---- 클릭 처리 (문서에 한 번만) ------------------------------------------ */
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-sp]') : null;
    if (!b) return;
    var act = b.getAttribute('data-sp');
    var id = b.getAttribute('data-sp-doc');
    var doc = REG[id];
    if (!doc) return;
    var l = doc.lang || 'ko';
    if (act === 'line' || act === 'whatsapp' || act === 'telegram') return;   /* 공식 공유 주소(href) 새 창 */
    e.preventDefault();
    if (act === 'paper') { openOnePage(doc, l); return; }
    if (act === 'copy') {
      copyText(doc.url, function (ok) { toast(l, ok ? tr(l, 'copied') : tr(l, 'copyFail')); });
      return;
    }
    if (act === 'kakao') {
      var ua = navigator.userAgent || '';
      var mobile = /Mobi|Android|iPhone|iPad|iPod/i.test(ua);
      if (navigator.share && mobile) {
        try {
          var pr = navigator.share({ title: doc.title, text: shareText(doc, l), url: doc.url });
          if (pr && pr.catch) pr.catch(function () {});
          return;
        } catch (err) { /* 복사로 */ }
      }
      copyText(shareText(doc, l) + '\n' + doc.url, function (ok) { toast(l, ok ? tr(l, 'kakaoCopy') : tr(l, 'copyFail')); });
      return;
    }
    if (act === 'wechat') {
      copyText(shareText(doc, l) + '\n' + doc.url, function (ok) { toast(l, ok ? tr(l, 'wechatCopy') : tr(l, 'copyFail')); });
      return;
    }
  }, false);

  /* ---- 스타일 -------------------------------------------------------------- */
  function injectCSS() {
    if (document.getElementById('sp-pack-css')) return;
    var st = document.createElement('style');
    st.id = 'sp-pack-css';
    st.textContent =
      '.sp-pack{margin:14px 0 4px}' +
      '.sp-paper{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:46px;border:0;border-radius:14px;background:#0A8F8B;color:#fff;font-family:inherit;font-size:13.5px;font-weight:800;letter-spacing:-.01em;cursor:pointer;padding:10px 12px;line-height:1.3;text-align:center}' +
      '.sp-paper:active{transform:translateY(1px)}' +
      '.sp-row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:8px}' +
      '@media(min-width:560px){.sp-row{grid-template-columns:repeat(6,minmax(0,1fr))}}' +
      '.sp-btn{display:flex;align-items:center;justify-content:center;min-height:40px;min-width:0;padding:7px 4px;border-radius:11px;border:1px solid transparent;font-family:inherit;font-size:11.5px;font-weight:800;line-height:1.2;text-decoration:none;cursor:pointer;text-align:center;word-break:keep-all;overflow-wrap:anywhere}' +
      '.sp-btn.sp-k{background:#FEE500;color:#191600;border-color:#F0D800}' +
      '.sp-btn.sp-w{background:#07C160;color:#fff}' +
      '.sp-btn.sp-l{background:#06C755;color:#fff}' +
      '.sp-btn.sp-wa{background:#25D366;color:#fff}' +
      '.sp-btn.sp-tg{background:#229ED9;color:#fff}' +
      '.sp-btn.sp-copy{background:#F1F7F6;color:#0B4F4C;border-color:#CDE9E4}' +
      '.sp-btn:active{filter:brightness(.96)}' +
      '.sp-toast{position:fixed;left:50%;bottom:84px;transform:translate(-50%,12px);background:rgba(12,38,36,.94);color:#fff;font-size:12.5px;font-weight:700;padding:10px 16px;border-radius:12px;max-width:min(92vw,420px);text-align:center;z-index:9999;opacity:0;pointer-events:none;transition:opacity .18s,transform .18s;line-height:1.4}' +
      '.sp-toast.on{opacity:1;transform:translate(-50%,0)}' +
      '.sp-detail h3.sp-t{margin:0 0 4px;font-size:16px;line-height:1.3}' +
      '.sp-detail .sp-m{font-size:12px;color:#5C7089;font-weight:700}' +
      '.sp-detail .sp-kv{font-size:12px;margin-top:5px;display:flex;gap:6px}' +
      '.sp-detail .sp-kv b{color:#0A6F6B;flex:none}' +
      '.sp-sec{margin-top:10px}' +
      '.sp-sec h4,.sp-ie h4{margin:0 0 5px;font-size:12px;color:#0A6F6B}' +
      '.sp-days{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:5px}' +
      '.sp-days li{display:flex;gap:7px;font-size:12.3px;line-height:1.45;color:#22343C}' +
      '.sp-days li b{flex:0 0 30px;color:#0A8F8B;font-weight:800}' +
      '.sp-days li small{display:block;font-size:11.5px;color:#5C7089}' +
      '.sp-ie{display:flex;gap:10px;margin-top:10px}' +
      '.sp-ie>div{flex:1;min-width:0;border:1px solid #DCEAE7;border-radius:11px;padding:8px 10px;background:#F7FCFB}' +
      '.sp-ie ul{margin:0;padding:0;list-style:none;font-size:11.8px;line-height:1.5;color:#22343C}' +
      '.sp-contact{margin-top:10px;font-size:11.8px;color:#3A5A57}' +
      '.sp-contact b{color:#0A6F6B;margin-right:4px}';
    (document.head || document.documentElement).appendChild(st);
  }
  injectCSS();

  window.SharePack = {
    v: V,
    bar: bar,                 /* mm 상품 상세 공유 바 */
    mtSheet: mtSheet,         /* mt 상품 상세 · 공유 시트 본문 */
    mmDoc: mmDoc, mtDoc: mtDoc,
    text: function (doc, lang) { return shareText(doc, normLang(lang)); },
    label: function (lang, key) { return tr(normLang(lang), key); },
    onePage: onePageHTML,
    normLang: normLang
  };
})();
