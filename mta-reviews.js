/*
  MEMBERS Tour / MAN TO MAN Korea — proprietary file: mta-reviews.js
  © 2026 MAN TO MAN Korea · MEMBERS Tour. All rights reserved.
  Unauthorized reproduction, distribution or automated collection is prohibited.
  https://memberstourkorea.com/rights.html · https://mantomankorea.com/rights.html

  상품 후기 · 별점 — 두 사이트 공용 (2026-12-16)
  · Supabase product_reviews 에 저장·조회 (표가 없거나 권한이 아직이면 이 기기에 저장)
  · 맨투맨(B2C): 상품 상세 시트에 「여행자 후기」 블록 + 상품 카드에 평균 별점
  · 멤버스투어(B2B): 기존 모달의 후기 블록과 연결(같은 표·같은 별점) + 카드에 별점
  · 후기 작성: 별점 1~5 · 한줄평(제목) · 후기 · 여행 시기 · 접수번호(뒤 4자리만 보관)
  13개 국어 UI. 개인정보: 이메일·연락처는 저장하지 않습니다.
*/
(function () {
  'use strict';
  var V = '20261216a';
  if (window.MTA_REVIEWS && window.MTA_REVIEWS.v === V) return;

  var SB = {
    url: 'https://bbrdnbmhdpkxvzoqtbjs.supabase.co',
    key: 'sb_publishable_KRQt77DpmURpjOVdbA8Qpg_plVaDsHT'
  };
  var HN = String(location.hostname || '');
  var SITE = window.MTA_BOOK_SITE ||
    (document.documentElement.getAttribute('data-site') || '') ||
    (/mantoman|mm\./i.test(HN) ? 'mm' : (/memberstour|mt\./i.test(HN) ? 'mt' : '')) || 'mt';
  SITE = (SITE === 'mm') ? 'mm' : 'mt';
  var IS_MM = SITE === 'mm';

  var K = { cache: 'mta_rev_cache_v1', pend: 'mta_rev_pending_v1', mine: 'mta_rev_mine_v1' };

  /* ---------------------------------------------------------------- i18n */
  var LANGS = ['ko', 'en', 'zh', 'ja', 'ru', 'es', 'vi', 'th', 'id', 'zh-TW', 'fr', 'ar', 'hi'];
  var STR = {
    title: ['여행자 후기', 'Traveller reviews', '旅客评价', '旅行者のレビュー', 'Отзывы путешественников', 'Opiniones de viajeros', 'Đánh giá của du khách', 'รีวิวจากนักท่องเที่ยว', 'Ulasan wisatawan', '旅客評論', 'Avis des voyageurs', 'تقييمات المسافرين', 'यात्रियों की समीक्षाएँ'],
    sub: ['실제로 다녀오신 분들이 남긴 별점과 후기입니다.', 'Ratings and reviews from travellers who joined this trip.', '这是参加过的旅客留下的评分与评价。', '実際に参加された方の評価とレビューです。', 'Оценки и отзывы тех, кто уже съездил.', 'Valoraciones y opiniones de quienes ya viajaron.', 'Điểm và nhận xét từ người đã đi.', 'คะแนนและรีวิวจากผู้ที่ไปมาแล้ว', 'Nilai dan ulasan dari yang sudah berangkat.', '實際參加過的旅客留下的評分與評論。', 'Notes et avis de voyageurs déjà partis.', 'تقييمات ومراجعات من سافروا فعلاً.', 'उन यात्रियों के स्कोर और समीक्षाएँ जो जा चुके हैं।'],
    count: ['후기 {n}건', '{n} reviews', '{n} 条评价', '{n}件のレビュー', '{n} отзывов', '{n} opiniones', '{n} đánh giá', '{n} รีวิว', '{n} ulasan', '{n} 則評論', '{n} avis', '{n} تقييم', '{n} समीक्षाएँ'],
    none: ['아직 후기가 없습니다. 첫 후기가 되어 주세요.', 'No reviews yet. Be the first.', '还没有评价，欢迎成为第一个。', 'まだレビューはありません。最初の一人に。', 'Отзывов пока нет. Станьте первым.', 'Aún no hay opiniones. Sé el primero.', 'Chưa có đánh giá. Hãy là người đầu tiên.', 'ยังไม่มีรีวิว มาเป็นคนแรกกัน', 'Belum ada ulasan. Jadilah yang pertama.', '尚無評論，歡迎成為第一位。', 'Pas encore d’avis. Soyez le premier.', 'لا توجد مراجعات بعد. كن الأول.', 'अभी कोई समीक्षा नहीं। पहले बनें।'],
    write: ['후기 쓰기', 'Write a review', '写评价', 'レビューを書く', 'Написать отзыв', 'Escribir opinión', 'Viết đánh giá', 'เขียนรีวิว', 'Tulis ulasan', '寫評論', 'Écrire un avis', 'اكتب تقييماً', 'समीक्षा लिखें'],
    close: ['닫기', 'Close', '关闭', '閉じる', 'Закрыть', 'Cerrar', 'Đóng', 'ปิด', 'Tutup', '關閉', 'Fermer', 'إغلاق', 'बंद करें'],
    stars: ['별점', 'Rating', '评分', '評価', 'Оценка', 'Valoración', 'Điểm', 'คะแนน', 'Nilai', '評分', 'Note', 'التقييم', 'रेटिंग'],
    one: ['한줄평', 'One-line review', '一句话评价', 'ひとこと', 'Коротко', 'Una línea', 'Một dòng', 'หนึ่งบรรทัด', 'Satu baris', '一句話', 'En une ligne', 'سطر واحد', 'एक पंक्ति'],
    onePh: ['예: 가이드가 친절하고 일정이 여유로웠어요', 'e.g. Kind guide and a relaxed pace', '例如：导游亲切，行程宽松', '例：ガイドが親切で余裕のある旅程', 'напр.: добрый гид и спокойный темп', 'p. ej. Guía amable y ritmo tranquilo', 'VD: HDV thân thiện, lịch trình thoải mái', 'เช่น ไกด์ใจดี กำหนดการไม่เร่ง', 'mis. Pemandu ramah dan santai', '例如：導遊親切、行程寬鬆', 'ex. guide aimable et rythme détendu', 'مثال: مرشد لطيف ووتيرة مريحة', 'जैसे: गाइड मिलनसार, यात्रा आरामदेह'],
    body: ['후기', 'Review', '评价内容', 'レビュー', 'Отзыв', 'Opinión', 'Nhận xét', 'รีวิว', 'Ulasan', '評論內容', 'Avis', 'المراجعة', 'समीक्षा'],
    bodyPh: ['어떤 점이 좋았는지 10자 이상 적어 주세요.', 'Tell us what you liked (10+ characters).', '请写下您的感受（10字以上）。', '良かった点を10文字以上で。', 'Напишите, что понравилось (10+ символов).', 'Cuéntanos qué te gustó (10+ caracteres).', 'Hãy kể điều bạn thích (10+ ký tự).', 'เล่าสิ่งที่ประทับใจ (10 ตัวอักษรขึ้นไป)', 'Ceritakan yang Anda sukai (10+ karakter).', '請寫下您的感受（10字以上）。', 'Dites ce qui vous a plu (10+ caractères).', 'اكتب ما أعجبك (10 أحرف فأكثر).', 'क्या अच्छा लगा लिखें (10+ अक्षर)।'],
    name: ['이름', 'Name', '姓名', 'お名前', 'Имя', 'Nombre', 'Họ tên', 'ชื่อ', 'Nama', '姓名', 'Nom', 'الاسم', 'नाम'],
    namePh: ['공개할 이름 (예: 김민지)', 'Name to show (e.g. Minji K.)', '公开的姓名（例：金敏智）', '公開するお名前', 'Имя для публикации', 'Nombre a mostrar', 'Tên hiển thị', 'ชื่อที่แสดง', 'Nama tampil', '公開姓名', 'Nom affiché', 'الاسم المعروض', 'दिखने वाला नाम'],
    when: ['여행 시기', 'Travel month', '出行月份', '旅行時期', 'Месяц поездки', 'Mes del viaje', 'Tháng đi', 'เดือนที่เดินทาง', 'Bulan berangkat', '旅遊月份', 'Mois du voyage', 'شهر السفر', 'यात्रा माह'],
    rc: ['접수번호 (선택)', 'Booking no. (optional)', '预订号（可选）', '予約番号（任意）', 'Номер брони (необяз.)', 'Nº de reserva (opcional)', 'Mã đặt chỗ (tùy chọn)', 'เลขการจอง (ไม่บังคับ)', 'No. pesanan (opsional)', '預訂號（選填）', 'N° de réservation (facultatif)', 'رقم الحجز (اختياري)', 'बुकिंग नंबर (वैकल्पिक)'],
    rcPh: ['MTA-000000-0000', 'MTA-000000-0000', 'MTA-000000-0000', 'MTA-000000-0000', 'MTA-000000-0000', 'MTA-000000-0000', 'MTA-000000-0000', 'MTA-000000-0000', 'MTA-000000-0000', 'MTA-000000-0000', 'MTA-000000-0000', 'MTA-000000-0000', 'MTA-000000-0000'],
    send: ['후기 등록', 'Post review', '提交评价', 'レビューを投稿', 'Отправить', 'Publicar', 'Đăng đánh giá', 'โพสต์รีวิว', 'Kirim ulasan', '送出評論', 'Publier', 'نشر', 'समीक्षा भेजें'],
    done: ['후기를 등록했습니다. 감사합니다!', 'Review posted. Thank you!', '已提交评价，谢谢！', 'レビューを投稿しました。ありがとうございます！', 'Отзыв опубликован. Спасибо!', 'Opinión publicada. ¡Gracias!', 'Đã đăng đánh giá. Cảm ơn bạn!', 'โพสต์รีวิวแล้ว ขอบคุณ!', 'Ulasan terkirim. Terima kasih!', '已送出評論，謝謝！', 'Avis publié. Merci !', 'نُشر التقييم. شكراً!', 'समीक्षा भेजी गई। धन्यवाद!'],
    saved: ['이 기기에 저장했습니다. 서버가 연결되면 자동으로 등록됩니다.', 'Saved on this device; it will sync when the server is reachable.', '已保存在本机，服务器连接后会自动同步。', 'この端末に保存しました。接続時に自動同期します。', 'Сохранено на устройстве, синхронизируется при подключении.', 'Guardado en este dispositivo; se sincroniza al conectar.', 'Đã lưu trên máy; sẽ đồng bộ khi kết nối.', 'บันทึกในเครื่อง จะซิงก์เมื่อเชื่อมต่อ', 'Disimpan di perangkat; tersinkron saat terhubung.', '已存在本機，連線後會自動同步。', 'Enregistré sur l’appareil, synchronisé dès connexion.', 'حُفظ على الجهاز وسيُزامن عند الاتصال.', 'डिवाइस में सहेजा; कनेक्ट होने पर सिंक होगा।'],
    needName: ['이름을 적어 주세요.', 'Please enter your name.', '请填写姓名。', 'お名前を入力してください。', 'Укажите имя.', 'Escribe tu nombre.', 'Vui lòng nhập tên.', 'กรุณากรอกชื่อ', 'Isi nama Anda.', '請填寫姓名。', 'Indiquez votre nom.', 'أدخل اسمك.', 'कृपया नाम लिखें।'],
    needBody: ['후기를 10자 이상 적어 주세요.', 'Please write at least 10 characters.', '请写10字以上。', '10文字以上で書いてください。', 'Не короче 10 символов.', 'Escribe al menos 10 caracteres.', 'Viết ít nhất 10 ký tự.', 'เขียนอย่างน้อย 10 ตัวอักษร', 'Tulis minimal 10 karakter.', '請寫10字以上。', '10 caractères minimum.', '10 أحرف على الأقل.', 'कम से कम 10 अक्षर लिखें।'],
    needStars: ['별점을 골라 주세요.', 'Please choose a rating.', '请选择评分。', '評価を選んでください。', 'Выберите оценку.', 'Elige una valoración.', 'Chọn điểm.', 'เลือกคะแนน', 'Pilih nilai.', '請選擇評分。', 'Choisissez une note.', 'اختر تقييماً.', 'रेटिंग चुनें।'],
    privacy: ['이름과 접수번호 뒤 4자리만 공개됩니다. 이메일·연락처는 저장하지 않습니다.', 'Only your name and the last 4 digits of the booking number are shown. We do not store email or phone.', '仅公开姓名和预订号后4位，不保存邮箱和电话。', 'お名前と予約番号の下4桁のみ公開します。メール・電話は保存しません。', 'Публикуются имя и последние 4 цифры брони. E-mail и телефон не храним.', 'Solo se muestran tu nombre y los últimos 4 dígitos de la reserva. No guardamos email ni teléfono.', 'Chỉ hiển thị tên và 4 số cuối mã đặt chỗ. Không lưu email/số điện thoại.', 'แสดงชื่อและเลขท้าย 4 หลักของการจองเท่านั้น ไม่เก็บอีเมล/เบอร์', 'Hanya nama dan 4 digit terakhir nomor pesanan. Email/telepon tidak disimpan.', '僅公開姓名與預訂號後4位，不儲存電子郵件與電話。', 'Seuls le nom et les 4 derniers chiffres sont publiés. E-mail et téléphone non stockés.', 'يُعرض الاسم وآخر 4 أرقام فقط. لا نحفظ البريد أو الهاتف.', 'केवल नाम और बुकिंग नंबर के अंतिम 4 अंक दिखते हैं। ईमेल/फ़ोन नहीं रखे जाते।'],
    verified: ['다녀온 후기', 'Verified trip', '已出行', '参加済み', 'Поездка состоялась', 'Viaje realizado', 'Đã đi', 'เดินทางแล้ว', 'Sudah berangkat', '已出行', 'Voyage effectué', 'رحلة مؤكدة', 'यात्रा पूरी'],
    mine: ['내 후기', 'My review', '我的评价', '自分のレビュー', 'Мой отзыв', 'Mi opinión', 'Đánh giá của tôi', 'รีวิวของฉัน', 'Ulasan saya', '我的評論', 'Mon avis', 'تقييمي', 'मेरी समीक्षा'],
    syncWait: ['동기화 대기', 'Not synced yet', '待同步', '同期待ち', 'Ожидает синхронизации', 'Pendiente de sincronizar', 'Chờ đồng bộ', 'รอซิงก์', 'Menunggu sinkron', '待同步', 'À synchroniser', 'بانتظار المزامنة', 'सिंक बाकी'],
    syncNote: ['서버 연결 대기 중인 후기 {n}건', '{n} review(s) waiting to sync', '{n} 条评价等待同步', '同期待ちのレビュー {n}件', 'Отзывов в ожидании синхронизации: {n}', '{n} opinión(es) pendientes de sincronizar', '{n} đánh giá chờ đồng bộ', 'รีวิวรอซิงก์ {n} รายการ', '{n} ulasan menunggu sinkron', '等待同步的評論 {n} 則', '{n} avis en attente', '{n} تقييم بانتظار المزامنة', '{n} समीक्षाएँ सिंक की प्रतीक्षा में']
  };
  var LANG = 'ko';
  function langOfPage() {
    var l = '';
    if (window.MM_I18N && window.MM_I18N.lang) { l = window.MM_I18N.lang(); }
    if (!l) l = document.documentElement.getAttribute('lang') || '';
    if (!l) { try { l = localStorage.getItem(IS_MM ? 'mm_lang' : 'mta_lang') || 'ko'; } catch (e) { l = 'ko'; } }
    l = String(l).replace('_', '-');
    if (/^zh-(tw|hant|hk)/i.test(l)) return 'zh-TW';
    if (/^zh/i.test(l)) return 'zh';
    var base = l.split('-')[0].toLowerCase();
    return LANGS.indexOf(base) >= 0 ? base : 'ko';
  }
  function T(k, vars) {
    var row = STR[k];
    var s = row ? (row[LANGS.indexOf(LANG)] || row[0]) : k;
    if (vars) for (var key in vars) s = s.split('{' + key + '}').join(vars[key]);
    return s;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function lsGet(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
  function nowISO() { return new Date().toISOString(); }
  function today() { var d = new Date(); return d.getFullYear() + '.' + ('0' + (d.getMonth() + 1)).slice(-2) + '.' + ('0' + d.getDate()).slice(-2); }

  /* --------------------------------------------------------------- store */
  var S = { rows: {}, at: 0, pending: [], mine: [], busy: false, draft: {}, live: true, cur: { id: '', code: '' } };

  function codeOf(id) {
    if (!id) return '';
    if (/^MTA-/i.test(id)) return String(id);
    if (S.cur.id && S.cur.id === id && S.cur.code) return S.cur.code;
    /* 카드에서 상품코드를 찾아 연결 (멤버스투어 카드 커버의 .code) */
    var sel = '.tour-card[data-id="' + String(id).replace(/"/g, '') + '"]';
    var card = document.querySelector(sel);
    if (card) {
      var c = card.querySelector('.code');
      if (c && /^[A-Z]{2,4}-/.test(String(c.textContent || '').trim())) return String(c.textContent).trim();
    }
    return String(id);
  }
  function bucket(list, row) {
    var code = row.product_code || '';
    if (!code) return;
    if (!list[code]) list[code] = [];
    list[code].push(row);
  }
  function index(rows) {
    var out = {};
    (rows || []).forEach(function (r) { bucket(out, r); });
    return out;
  }
  function listFor(code) {
    var out = (S.rows[code] || []).slice();
    S.pending.forEach(function (p) {
      if (p.product_code === code) {
        var copy = {};
        for (var k in p) if (Object.prototype.hasOwnProperty.call(p, k)) copy[k] = p[k];
        copy.pending = true;
        out.push(copy);
      }
    });
    out.sort(function (a, b) { return String(b.created_at || '').localeCompare(String(a.created_at || '')); });
    return out;
  }
  function statsOf(code) {
    var list = listFor(code);
    if (!list.length) return { avg: 0, n: 0 };
    var s = 0;
    list.forEach(function (r) { s += Number(r.rating) || 0; });
    return { avg: Math.round(s / list.length * 10) / 10, n: list.length };
  }

  function load() {
    var c = lsGet(K.cache, null);
    var offAt = 0;
    try { offAt = Number(localStorage.getItem('mta_rev_off_at_v1') || 0) || 0; } catch (e) { offAt = 0; }
    var skipFetch = offAt && (Date.now() - offAt) < 300000;
    if (c && c.rows) { S.rows = index(c.rows); S.at = Number(c.at) || 0; }
    S.pending = lsGet(K.pend, []) || [];
    S.mine = lsGet(K.mine, []) || [];
    S.pending.forEach(function (p) { if (!p.pending) p.pending = true; });
    if (skipFetch) { paint(); return Promise.resolve(false); }
    return fetch(SB.url + '/rest/v1/product_reviews?select=id,product_code,site,rating,title,body,author_name,travel_period,receipt_tail,created_at,lang&hidden=eq.false&order=created_at.desc&limit=300', {
      headers: { 'apikey': SB.key, 'Authorization': 'Bearer ' + SB.key }, cache: 'no-store'
    }).then(function (res) {
      if (!res.ok) throw new Error('sb ' + res.status);
      return res.json();
    }).then(function (rows) {
      S.live = true;
      S.rows = index(Array.isArray(rows) ? rows : []);
      S.at = Date.now();
      lsSet(K.cache, { at: S.at, rows: Array.isArray(rows) ? rows : [] });
      flush();
      paint();
      paintSoon(600);
    }).catch(function () {
      S.live = false;
      try { localStorage.setItem('mta_rev_off_at_v1', String(Date.now())); } catch (e) { /* ignore */ }
      paint();
    });
  }

  function post(row) {
    return fetch(SB.url + '/rest/v1/product_reviews', {
      method: 'POST', cache: 'no-store',
      headers: {
        'apikey': SB.key, 'Authorization': 'Bearer ' + SB.key,
        'Content-Type': 'application/json', 'Prefer': 'return=minimal'
      },
      body: JSON.stringify([row])
    }).then(function (res) {
      if (!res.ok) throw new Error('sb ' + res.status);
      return true;
    });
  }
  function flush() {
    if (!S.pending.length) return;
    var left = [];
    var jobs = S.pending.map(function (p) {
      return post(p).then(function () {
        S.rows[p.product_code] = (S.rows[p.product_code] || []).concat([p]);
        return true;
      }).catch(function () { left.push(p); return false; });
    });
    Promise.all(jobs).then(function () {
      S.pending = left;
      lsSet(K.pend, left);
      if (!left.length) lsSet(K.cache, { at: S.at, rows: flatten() });
      paint();
    });
  }
  function flatten() {
    var out = [];
    for (var c in S.rows) if (Object.prototype.hasOwnProperty.call(S.rows, c)) out = out.concat(S.rows[c]);
    return out;
  }

  function add(rec) {
    var code = String(rec.code || rec.product_code || '').trim();
    if (!code) return Promise.resolve(false);
    var rating = Math.max(1, Math.min(5, parseInt(rec.rating || rec.stars, 10) || 5));
    var body = String(rec.body || '').trim().slice(0, 900);
    var title = String(rec.title || rec.one || '').trim().slice(0, 90);
    var name = String(rec.name || rec.author || '').trim().slice(0, 40) || (IS_MM ? '고객' : '고객');
    var rc = String(rec.receipt || '').replace(/\s+/g, '');
    var tail = rc ? rc.slice(-4) : '';
    var row = {
      product_code: code, site: SITE, rating: rating, title: title, body: body,
      author_name: name, travel_period: String(rec.when || rec.travel_period || '').slice(0, 20),
      receipt_tail: tail, lang: LANG, created_at: nowISO()
    };
    if (!title && !body) return Promise.resolve(false);
    return post(row).then(function () {
      S.live = true;
      try { localStorage.removeItem('mta_rev_off_at_v1'); } catch (e) { /* ignore */ }
      S.rows[code] = (S.rows[code] || []).concat([row]);
      S.mine = S.mine.concat([{ code: code, at: row.created_at, body: body }]);
      lsSet(K.mine, S.mine.slice(-50));
      lsSet(K.cache, { at: S.at, rows: flatten() });
      paint();
      return 'server';
    }).catch(function () {
      S.pending = S.pending.concat([Object.assign({}, row, { pending: true })]);
      lsSet(K.pend, S.pending);
      paint();
      return 'local';
    });
  }

  /* ----------------------------------------------------------- mm 상세 블록 */
  var CSS = '' +
    '.mtaR{margin:16px 0 6px;border:1px solid #DDF0EC;border-radius:16px;background:linear-gradient(160deg,#F6FCFB 0%,#fff 60%);padding:13px 13px 12px}' +
    '.mtaR-h{display:flex;align-items:center;gap:9px;flex-wrap:wrap;margin:0 0 4px}' +
    '.mtaR-h b{font-size:14px;color:#0B2239;letter-spacing:-.02em}' +
    '.mtaR-avg{display:inline-flex;align-items:baseline;gap:4px;background:#fff;border:1px solid #DDF0EC;border-radius:10px;padding:3px 8px}' +
    '.mtaR-avg b{font-size:16px;color:#0B8F8C}' +
    '.mtaR-avg span{font-size:10.5px;color:#6C8684;font-weight:800}' +
    '.mtaR-st{color:#F0A400;font-size:12.5px;letter-spacing:-1px}' +
    '.mtaR-sub{margin:0 0 10px;font-size:11px;color:#6C8684;line-height:1.5}' +
    '.mtaR-list{display:grid;gap:8px;margin:0 0 10px}' +
    '.mtaR-it{background:#fff;border:1px solid #E7F1F0;border-radius:12px;padding:9px 11px}' +
    '.mtaR-top{display:flex;align-items:center;gap:7px;flex-wrap:wrap;font-size:11px;color:#6C8684}' +
    '.mtaR-top b{color:#0D2E2C;font-size:11.5px}' +
    '.mtaR-tag{background:#EAF7F3;color:#0A6B55;border-radius:999px;padding:1px 7px;font-size:9.5px;font-weight:800}' +
    '.mtaR-tag.mine{background:#FFF4DC;color:#946200}' +
    '.mtaR-date{margin-left:auto;font-size:10px;color:#93ABA9}' +
    '.mtaR-one{display:block;margin:5px 0 2px;font-size:12.5px;color:#0B2239;font-weight:800;letter-spacing:-.02em}' +
    '.mtaR-body{margin:0;font-size:11.5px;color:#3F5B59;line-height:1.6;white-space:pre-wrap;word-break:break-word}' +
    '.mtaR-when{display:inline-block;margin-top:4px;font-size:10px;color:#7C9391}' +
    '.mtaR-empty{margin:0 0 10px;font-size:11.5px;color:#6C8684}' +
    '.mtaR-btn{height:38px;border:1px solid #D5E4E2;background:#fff;border-radius:11px;padding:0 13px;font-size:12px;font-weight:800;color:#0D6E6B;cursor:pointer}' +
    '.mtaR-form{display:grid;gap:8px;margin:10px 0 0;padding:11px;border:1px dashed #CFE6E2;border-radius:13px;background:#fff}' +
    '.mtaR-form label{display:block;font-size:10.5px;font-weight:800;color:#4A6563}' +
    '.mtaR-form input,.mtaR-form textarea{width:100%;border:1px solid #DDE7E6;border-radius:10px;padding:8px 10px;font-size:16px;color:#0D2E2C;background:#fff;margin-top:3px}' +
    '.mtaR-form textarea{font-size:13px;min-height:70px;resize:vertical}' +
    '.mtaR-two{display:grid;grid-template-columns:1fr 1fr;gap:8px}' +
    '.mtaR-stars{display:flex;gap:4px}' +
    '.mtaR-star{width:34px;height:34px;border:1px solid #DDE7E6;border-radius:9px;background:#fff;color:#C9D8D6;font-size:16px;line-height:1;cursor:pointer}' +
    '.mtaR-star.on{color:#F0A400;border-color:#F6D9A0;background:#FFF9EC}' +
    '.mtaR-send{height:42px;border:0;border-radius:11px;background:linear-gradient(135deg,#0B8F8C,#12AFAB);color:#fff;font-weight:900;font-size:12.5px;cursor:pointer}' +
    '.mtaR-note{font-size:10px;color:#8AA3A1;line-height:1.5;margin:2px 0 0}' +
    '.mtaR-chip{display:inline-flex;align-items:center;gap:3px;margin:5px 0 0;background:#FFF8E8;border:1px solid #F6E3B8;color:#8A5A00;border-radius:999px;padding:2px 8px;font-size:10.5px;font-weight:800}' +
    '.mtaR-chip.mut{background:#F4F8F8;border-color:#E4EDEC;color:#6C8684}' +
    '.mtaR-chip b{color:#B8730A}';

  function css() {
    if (document.getElementById('mtaRevCss')) return;
    var st = document.createElement('style');
    st.id = 'mtaRevCss';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }
  function starRow(n) {
    var s = '';
    for (var i = 1; i <= 5; i++) s += (i <= Math.round(n) ? '★' : '☆');
    return s;
  }
  function fmtDate(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return String(iso || '').slice(0, 10);
    return d.getFullYear() + '.' + ('0' + (d.getMonth() + 1)).slice(-2) + '.' + ('0' + d.getDate()).slice(-2);
  }

  function blockHTML(code) {
    var list = listFor(code);
    var st = statsOf(code);
    var h = '<div class="mtaR" data-mta-rev="' + esc(code) + '">' +
      '<div class="mtaR-h"><b>⭐ ' + esc(T('title')) + '</b>' +
      (st.n ? '<span class="mtaR-avg"><b>' + st.avg.toFixed(1) + '</b><span>/ 5</span></span><span class="mtaR-st">' + starRow(st.avg) + '</span><span style="font-size:10.5px;color:#6C8684;font-weight:800">' + esc(T('count', { n: st.n })) + '</span>'
        : '<span class="mtaR-avg"><b>—</b><span>/ 5</span></span><span style="font-size:10.5px;color:#6C8684;font-weight:800">' + esc(T('count', { n: 0 })) + '</span>') +
      '</div><p class="mtaR-sub">' + esc(T('sub')) + '</p>';
    if (!list.length) h += '<p class="mtaR-empty">' + esc(T('none')) + '</p>';
    else {
      h += '<div class="mtaR-list">' + list.slice(0, 8).map(function (r) {
        return '<div class="mtaR-it">' +
          '<div class="mtaR-top"><b>' + esc(r.author_name || '—') + '</b>' +
          '<span class="mtaR-st" style="font-size:11px">' + starRow(Number(r.rating) || 0) + '</span>' +
          (r.pending ? '<span class="mtaR-tag">' + esc(T('syncWait')) + '</span>' : (r.receipt_tail ? '<span class="mtaR-tag">' + esc(T('verified')) + '</span>' : '')) +
          (r.mine ? '<span class="mtaR-tag mine">' + esc(T('mine')) + '</span>' : '') +
          '<span class="mtaR-date">' + esc(fmtDate(r.created_at)) + '</span></div>' +
          (r.title ? '<b class="mtaR-one">' + esc(r.title) + '</b>' : '') +
          '<p class="mtaR-body">' + esc(r.body || '') + '</p>' +
          (r.travel_period ? '<span class="mtaR-when">🗓 ' + esc(T('when')) + ' ' + esc(r.travel_period) + '</span>' : '') +
          '</div>';
      }).join('') + '</div>';
    }
    h += '<button type="button" class="mtaR-btn" data-mta-rev-open="' + esc(code) + '">✏️ ' + esc(T('write')) + '</button>' +
      revFormHTML(code) + '</div>';
    return h;
  }

  function revFormHTML(code) {
    var d = S.draft[code] || {};
    var stars = Number(d.stars) || 5;
    var who = {};
    try { who = JSON.parse(localStorage.getItem('mta_mybook_who_v1') || '{}') || {}; } catch (e) { who = {}; }
    var me = (window.MTA_ACCOUNT && window.MTA_ACCOUNT.profile) ? window.MTA_ACCOUNT.profile() : {};
    var nm = who.name || me.name || '';
    var s = '';
    for (var i = 1; i <= 5; i++) s += '<button type="button" class="mtaR-star' + (i <= stars ? ' on' : '') + '" data-mta-rev-star="' + i + '" aria-label="' + i + '">★</button>';
    return '<div class="mtaR-form" data-mta-rev-form="' + esc(code) + '" hidden>' +
      '<div><label>' + esc(T('stars')) + '</label><div class="mtaR-stars" data-mta-rev-pick="' + esc(code) + '">' + s + '</div>' +
      '<input type="hidden" data-mta-rev-rating value="' + stars + '"></div>' +
      '<label>' + esc(T('name')) + '<input data-mta-rev-name maxlength="40" value="' + esc(nm) + '" placeholder="' + esc(T('namePh')) + '"></label>' +
      '<label>' + esc(T('one')) + '<input data-mta-rev-one maxlength="90" placeholder="' + esc(T('onePh')) + '" value="' + esc(d.one || '') + '"></label>' +
      '<label>' + esc(T('body')) + '<textarea data-mta-rev-body maxlength="900" placeholder="' + esc(T('bodyPh')) + '">' + esc(d.body || '') + '</textarea></label>' +
      '<div class="mtaR-two"><label>' + esc(T('when')) + '<input data-mta-rev-when type="month" value="' + esc(d.when || '') + '"></label>' +
      '<label>' + esc(T('rc')) + '<input data-mta-rev-rc maxlength="24" placeholder="' + esc(T('rcPh')) + '" value="' + esc(d.rc || '') + '"></label></div>' +
      '<button type="button" class="mtaR-send" data-mta-rev-send="' + esc(code) + '">' + esc(T('send')) + '</button>' +
      '<p class="mtaR-note">' + esc(T('privacy')) + '</p></div>';
  }

  function chipHTML(code) {
    var st = statsOf(code);
    if (!st.n) return '<span class="mtaR-chip mut">☆ ' + esc(T('none')) + '</span>';
    return '<span class="mtaR-chip">★ <b>' + st.avg.toFixed(1) + '</b> (' + st.n + ')</span>';
  }

  /* ------------------------------------------------------------- 그리기 */
  var painting = false, paintTimer = null, dirty = false;
  function paint() {
    if (painting) { dirty = true; return; }
    painting = true;
    try {
      css();
      if (IS_MM) paintMM(); else paintMT();
    } finally {
      painting = false;
      if (dirty) { dirty = false; paintSoon(80); }
    }
  }
  function paintSoon(ms) {
    if (paintTimer) clearTimeout(paintTimer);
    paintTimer = setTimeout(function () { paintTimer = null; paint(); }, ms == null ? 90 : ms);
  }
  function paintMM() {
    /* 카드 별점 */
    Array.prototype.forEach.call(document.querySelectorAll('article.card[data-code]'), function (card) {
      if (card.querySelector('[data-mta-rev-chip]')) return;
      var code = card.getAttribute('data-code'); if (!code) return;
      var st = statsOf(code); if (!st.n) return;
      var bd = card.querySelector('.bd'); if (!bd) return;
      var el = document.createElement('span');
      el.setAttribute('data-mta-rev-chip', '1');
      el.className = 'mtaR-chip';
      el.style.cssText = 'align-self:flex-start;width:auto;margin:6px 0 0';
      el.innerHTML = '★ <b>' + st.avg.toFixed(1) + '</b> (' + st.n + ')';
      var rg = bd.querySelector('.rg');
      if (rg && rg.nextSibling) bd.insertBefore(el, rg.nextSibling);
      else bd.insertBefore(el, bd.firstChild);
    });
    /* 상세 시트 */
    var panel = document.querySelector('#sheet .panel');
    if (!panel) return;
    var mdt = panel.querySelector('.mdt[data-code]');
    var code = (mdt && mdt.getAttribute('data-code')) || panel.getAttribute('data-code') || '';
    if (!code) return;
    var host = panel.querySelector('[data-mta-rev]');
    if (host) {
      if (host.getAttribute('data-mta-rev') !== code) { host.parentNode.removeChild(host); host = null; }
      else {
        /* 같은 상품 — 후기 수·최신 시각이 그대로면 다시 그리지 않습니다(무한 반복 방지) */
        var sig = code + '|' + listFor(code).length + '|' + ((listFor(code)[0] || {}).created_at || '');
        if (host.getAttribute('data-sig') === sig) return;
        /* 새 후기가 생겼을 수 있으니 내용만 다시 그립니다(작성 중이던 칸은 유지) */
        var box2 = document.createElement('div');
        box2.innerHTML = blockHTML(code);
        var fresh = box2.firstChild;
        var oldForm = host.querySelector('[data-mta-rev-form]');
        var newForm = fresh.querySelector('[data-mta-rev-form]');
        if (oldForm && newForm && !oldForm.hidden) {
          newForm.hidden = false;
          ['name', 'one', 'body', 'when', 'rc'].forEach(function (k) {
            var a = oldForm.querySelector('[data-mta-rev-' + k + ']');
            var b = newForm.querySelector('[data-mta-rev-' + k + ']');
            if (a && b && a.value) b.value = a.value;
          });
          var rt = oldForm.querySelector('[data-mta-rev-rating]');
          var rt2 = newForm.querySelector('[data-mta-rev-rating]');
          if (rt && rt2) rt2.value = rt.value;
        }
        fresh.setAttribute('data-sig', sig);
        host.parentNode.replaceChild(fresh, host);
        return;
      }
    }
    if (!host) {
      var box = document.createElement('div');
      box.innerHTML = blockHTML(code);
      var node = box.firstChild;
      node.setAttribute('data-sig', code + '|' + listFor(code).length + '|' + ((listFor(code)[0] || {}).created_at || ''));
      var pr = panel.querySelector('.price-box');
      if (pr && pr.parentNode) pr.parentNode.insertBefore(node, pr);
      else panel.appendChild(node);
    }
  }
  function paintMT() {
    Array.prototype.forEach.call(document.querySelectorAll('.tour-card[data-id]'), function (card) {
      if (card.querySelector('[data-mta-rev-chip]')) return;
      var cEl = card.querySelector('.code');
      var code = cEl ? String(cEl.textContent || '').trim() : '';
      if (!code || !/^[A-Z]{2,4}-/.test(code)) return;
      var st = statsOf(code); if (!st.n) return;
      var body = card.querySelector('.card-body');
      if (!body) return;
      var el = document.createElement('span');
      el.setAttribute('data-mta-rev-chip', '1');
      el.className = 'mtaR-chip';
      el.style.cssText = 'align-self:flex-start;margin:3px 0 0;width:auto';
      el.innerHTML = '★ <b>' + st.avg.toFixed(1) + '</b> (' + st.n + ')';
      /* 카드에 이미 예시 별점이 있으면 그 자리를 실제 후기 별점으로 바꿔 하나만 보이게 */
      var rating = body.querySelector('.rating');
      if (rating && rating.parentNode) {
        rating.setAttribute('data-mta-real', '1');
        rating.style.display = 'none';
        rating.parentNode.insertBefore(el, rating);
      } else {
        body.insertBefore(el, body.firstChild);
      }
    });
  }

  function paintSilentSoon() { setTimeout(paint, 60); }

  /* ------------------------------------------------------------ events */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var op = t.closest('[data-mta-rev-open]');
    if (op) {
      e.preventDefault();
      var code = op.getAttribute('data-mta-rev-open');
      var form = document.querySelector('[data-mta-rev-form="' + code + '"]');
      if (form) { form.hidden = !form.hidden; if (!form.hidden) { var i = form.querySelector('[data-mta-rev-one]'); if (i) i.focus(); } }
      return;
    }
    var st = t.closest('[data-mta-rev-star]');
    if (st) {
      e.preventDefault();
      var box = st.parentNode;
      var v = parseInt(st.getAttribute('data-mta-rev-star'), 10) || 5;
      Array.prototype.forEach.call(box.querySelectorAll('[data-mta-rev-star]'), function (b) {
        b.classList.toggle('on', parseInt(b.getAttribute('data-mta-rev-star'), 10) <= v);
      });
      var hid = box.parentNode.querySelector('[data-mta-rev-rating]');
      if (hid) hid.value = String(v);
      return;
    }
    var sd = t.closest('[data-mta-rev-send]');
    if (sd) {
      e.preventDefault();
      var code2 = sd.getAttribute('data-mta-rev-send');
      var f = document.querySelector('[data-mta-rev-form="' + code2 + '"]');
      if (!f || S.busy) return;
      var nm = String((f.querySelector('[data-mta-rev-name]') || {}).value || '').trim();
      var one = String((f.querySelector('[data-mta-rev-one]') || {}).value || '').trim();
      var bd = String((f.querySelector('[data-mta-rev-body]') || {}).value || '').trim();
      var wh = String((f.querySelector('[data-mta-rev-when]') || {}).value || '').trim();
      var rc = String((f.querySelector('[data-mta-rev-rc]') || {}).value || '').trim();
      var rt = String((f.querySelector('[data-mta-rev-rating]') || {}).value || '5');
      if (!nm) { say(f, T('needName')); return; }
      if (bd.length < 10) { say(f, T('needBody')); return; }
      S.busy = true;
      sd.disabled = true;
      add({ code: code2, name: nm, rating: rt, title: one, body: bd, when: wh, receipt: rc }).then(function (how) {
        S.busy = false;
        sd.disabled = false;
        S.draft[code2] = {};
        paint();
        toast(how === 'server' ? T('done') : T('saved'));
      });
      return;
    }
  }, false);

  function say(scope, msg) {
    var old = scope.querySelector('.mtaR-note');
    if (!old) return;
    var was = old.textContent;
    old.textContent = msg;
    old.style.color = '#B4413A';
    setTimeout(function () { old.textContent = was; old.style.color = ''; }, 2600);
  }
  function toast(msg) {
    var el = document.getElementById('mtaRevToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'mtaRevToast';
      el.setAttribute('role', 'status');
      el.style.cssText = 'position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147482001;background:#0B2239;color:#fff;border-radius:999px;padding:10px 16px;font-size:12px;font-weight:800;max-width:min(92vw,420px);text-align:center;box-shadow:0 10px 26px rgba(8,26,40,.3);display:none';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.display = 'block';
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.style.display = 'none'; }, 3400);
  }

  /* --------------------------------------------------------------- boot */
  function boot() {
    LANG = langOfPage();
    css();
    load();
    /* 카드·목록이 늦게 그려지는 화면이라 몇 번 더 확인합니다 */
    paintSoon(250); paintSoon(900); paintSoon(2000);
    window.addEventListener('load', function () { paintSoon(300); });
    setInterval(paint, 2500);
    try {
      new MutationObserver(function () { paintSoon(120); })
        .observe(document.body, { childList: true, subtree: true });
    } catch (e) { /* older browsers */ }
    try {
      new MutationObserver(function () {
        var l = langOfPage();
        if (l !== LANG) { LANG = l; paint(); }
      }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
    } catch (e) { /* older browsers */ }
    document.addEventListener('mta:account', function () { paintSilentSoon(); });
    /* 상세 시트·모달은 한 번에 다시 그려지므로, 연 뒤 몇 번 더 확인해 붙입니다 */
    function kick() { [180, 520, 1100].forEach(function (ms) { setTimeout(paint, ms); }); }
    document.addEventListener('click', function () { kick(); }, true);
    window.addEventListener('hashchange', kick);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.MTA_REVIEWS = {
    v: V,
    T: T,
    setCurrent: function (id, code) { S.cur = { id: String(id || ''), code: String(code || '') }; paintSilentSoon(); },
    currentCode: function () { return S.cur.code || codeOf(S.cur.id); },
    rowsFor: function (id) {
      var code = codeOf(id);
      return (S.rows[code] || []).slice();
    },
    rowsCached: function (code) { return (S.rows[code] || []).slice(); },
    stats: function (code) { return statsOf(code); },
    add: add,
    reload: load,
    block: blockHTML,
    pending: function () { return S.pending.length; }
  };
})();
