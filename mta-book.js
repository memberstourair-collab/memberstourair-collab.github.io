/*
  MEMBERS Tour / MAN TO MAN Korea — proprietary file: mta-book.js
  © 2026 MAN TO MAN Korea · MEMBERS Tour. All rights reserved.
  Unauthorized reproduction, distribution or automated collection is prohibited.
  https://memberstourkorea.com/rights.html · https://mantomankorea.com/rights.html

  「내 예약」 통합 장바구니 — 두 사이트 공용 (2026-12-16)
  · 투어 · 항공 · 호텔 · K-FOOD · 글로벌 라이프관 · 지상(픽업/수배)을 한 바구니에
  · localStorage 공용 키(mta_mybook_v1) → 「내 예약」 한 화면에서 카테고리 배지와 함께
  · 「한꺼번에 예약·상담 확정하기」 → Supabase inquiries 접수 + Mtalk 방·메시지 자동 전달
  · 완료 시트에서 「💬 엠톡 대화방 바로 열기」 · 「💛 카카오톡으로 이 예약서 보내기」
  · 지니 AI 추천 카드(담기·상세보기·모아보기) 렌더러
  13개 국어 UI. 결제는 하지 않습니다 — 접수·상담까지입니다.
*/
(function () {
  'use strict';
  var V = '20261216b';
  if (window.MTA_BOOK && window.MTA_BOOK.v === V) return;

  var DS = document.documentElement.getAttribute('data-site') ||
    (document.body && document.body.getAttribute('data-site')) || '';
  var HN = String(location.hostname || '');
  var SITE = window.MTA_BOOK_SITE || DS ||
    (/mantoman|mm\./i.test(HN) ? 'mm' : (/memberstour|mt\./i.test(HN) ? 'mt' : '')) ||
    'mt';
  SITE = (SITE === 'mm') ? 'mm' : 'mt';
  var IS_MM = SITE === 'mm';

  var SB = {
    url: 'https://bbrdnbmhdpkxvzoqtbjs.supabase.co',
    key: 'sb_publishable_KRQt77DpmURpjOVdbA8Qpg_plVaDsHT'
  };
  var WORKER = 'https://genie-api.memberstourair.workers.dev';
  var TEL = '070-7547-5947';
  var KAKAO = 'https://pf.kakao.com/_Uxjjen';
  var MAIL = 'memberstour@kakao.com';

  /* ---------------------------------------------------------------- i18n */
  var LANGS = ['ko', 'en', 'zh', 'ja', 'ru', 'es', 'vi', 'th', 'id', 'zh-TW', 'fr', 'ar', 'hi'];
  var LNAME = {
    ko: '한국어', en: 'English', zh: '中文', ja: '日本語', ru: 'Русский', es: 'Español',
    vi: 'Tiếng Việt', th: 'ไทย', id: 'Bahasa Indonesia', 'zh-TW': '繁體中文',
    fr: 'Français', ar: 'العربية', hi: 'हिन्दी'
  };
  /* 13개 국어 — ko · en · zh · ja · ru · es · vi · th · id · zh-TW · fr · ar · hi */
  var STR = {
    myBook: ['내 예약', 'My bookings', '我的预订', '予約一覧', 'Мои брони', 'Mis reservas', 'Đặt chỗ của tôi', 'การจองของฉัน', 'Pesanan saya', '我的預訂', 'Mes réservations', 'حجوزاتي', 'मेरी बुकिंग'],
    cart: ['장바구니', 'Basket', '购物车', 'バスケット', 'Корзина', 'Cesta', 'Giỏ', 'ตะกร้า', 'Keranjang', '購物車', 'Panier', 'السلة', 'बास्केट'],
    cartEmpty: ['담은 상품이 없습니다', 'Nothing in your basket yet', '购物车是空的', 'バスケットは空です', 'Корзина пуста', 'Tu cesta está vacía', 'Giỏ đang trống', 'ยังไม่มีสินค้าในตะกร้า', 'Keranjang masih kosong', '購物車是空的', 'Votre panier est vide', 'سلتك فارغة', 'आपकी बास्केट खाली है'],
    cartEmptySub: ['투어·항공·호텔·K-FOOD·글로벌 라이프를 담아 한 번에 예약하세요.', 'Add tours, flights, hotels, K-FOOD or Global Life services and book them together.', '把旅游、机票、酒店、K-FOOD、全球生活馆一起加入，一次预订。', 'ツアー・航空券・ホテル・K-FOOD・グローバルライフ館をまとめて予約できます。', 'Добавьте туры, авиабилеты, отели, K-FOOD и услуги Глобального центра жизни и оформите всё сразу.', 'Añade tours, vuelos, hoteles, K-FOOD y el Centro de Vida Global y reserva todo junto.', 'Thêm tour, vé máy bay, khách sạn, K-FOOD và Trung tâm Cuộc sống Toàn cầu để đặt cùng lúc.', 'เพิ่มทัวร์ ตั๋วเครื่องบิน โรงแรม K-FOOD และศูนย์บริการชีวิตสากล แล้วจองพร้อมกัน', 'Tambahkan tur, penerbangan, hotel, K-FOOD dan Pusat Hidup Global lalu pesan sekaligus.', '把旅遊、機票、飯店、K-FOOD、全球生活館一起加入，一次預訂。', 'Ajoutez tours, vols, hôtels, K-FOOD et le Centre de vie global, puis réservez en une fois.', 'أضف الجولات والطيران والفنادق وK-FOOD ومركز الحياة العالمي واحجزها معاً.', 'टूर, फ़्लाइट, होटल, K-FOOD और सेवाएँ जोड़कर एक साथ बुक करें।'],
    clearAll: ['전체 비우기', 'Clear all', '全部清空', 'すべて削除', 'Очистить', 'Vaciar todo', 'Xóa tất cả', 'ล้างทั้งหมด', 'Kosongkan', '全部清空', 'Tout vider', 'إفراغ الكل', 'सब हटाएँ'],
    remove: ['삭제', 'Remove', '删除', '削除', 'Удалить', 'Quitar', 'Xóa', 'ลบ', 'Hapus', '刪除', 'Retirer', 'إزالة', 'हटाएँ'],
    pax: ['인원', 'Travelers', '人数', '人数', 'чел.', 'Personas', 'Khách', 'จำนวน', 'Orang', '人數', 'Voyageurs', 'مسافرون', 'यात्री'],
    qty: ['수량', 'Qty', '数量', '数量', 'Кол-во', 'Cant.', 'SL', 'จำนวน', 'Jml', '數量', 'Qté', 'الكمية', 'मात्रा'],
    priceTbd: ['가격 미정 · 상담 안내', 'Rate on request', '价格待定 · 咨询', '価格未定・要相談', 'Цена по запросу', 'Precio a consultar', 'Giá theo tư vấn', 'ราคารอสอบถาม', 'Harga menyusul', '價格待定 · 諮詢', 'Tarif sur demande', 'السعر عند الطلب', 'रेट सलाह पर'],
    bulk: ['한꺼번에 예약·상담 확정하기', 'Book everything in one go', '一次提交全部预订', 'まとめて予約・相談する', 'Оформить всё сразу', 'Reservar todo de una vez', 'Đặt tất cả một lần', 'จองทั้งหมดในครั้งเดียว', 'Pesan semua sekaligus', '一次提交全部預訂', 'Tout réserver en une fois', 'احجز الكل دفعة واحدة', 'सब एक साथ बुक करें'],
    name: ['이름', 'Name', '姓名', 'お名前', 'Имя', 'Nombre', 'Họ tên', 'ชื่อ', 'Nama', '姓名', 'Nom', 'الاسم', 'नाम'],
    phone: ['연락처', 'Phone', '联系电话', '連絡先', 'Телефон', 'Teléfono', 'Điện thoại', 'โทรศัพท์', 'Telepon', '聯絡電話', 'Téléphone', 'الهاتف', 'फ़ोन'],
    date: ['희망일', 'Preferred date', '希望日期', '希望日', 'Желаемая дата', 'Fecha deseada', 'Ngày mong muốn', 'วันที่ต้องการ', 'Tanggal', '希望日期', 'Date souhaitée', 'التاريخ المطلوب', 'पसंदीदा तारीख़'],
    memo: ['메모 (선택)', 'Note (optional)', '备注（可选）', 'メモ（任意）', 'Заметка', 'Nota (opcional)', 'Ghi chú', 'หมายเหตุ', 'Catatan', '備註（選填）', 'Note (facultatif)', 'ملاحظة', 'नोट (वैकल्पिक)'],
    submit: ['접수하기', 'Send request', '提交', '送信する', 'Отправить', 'Enviar', 'Gửi', 'ส่ง', 'Kirim', '送出', 'Envoyer', 'إرسال', 'भेजें'],
    sent: ['접수가 완료되었습니다', 'Your request has been received', '已提交', '受け付けました', 'Заявка принята', 'Solicitud recibida', 'Đã tiếp nhận', 'รับคำขอแล้ว', 'Permintaan diterima', '已提交', 'Demande reçue', 'تم استلام طلبك', 'अनुरोध प्राप्त हुआ'],
    talkOpen: ['💬 엠톡 대화방 바로 열기', '💬 Open the Mtalk room', '💬 打开 Mtalk 对话', '💬 Mtalkルームを開く', '💬 Открыть чат Mtalk', '💬 Abrir la sala Mtalk', '💬 Mở phòng Mtalk', '💬 เปิดห้อง Mtalk', '💬 Buka ruang Mtalk', '💬 開啟 Mtalk 對話', '💬 Ouvrir la salle Mtalk', '💬 افتح غرفة Mtalk', '💬 Mtalk रूम खोलें'],
    kakao: ['💛 카카오톡으로 이 예약서 보내기', '💛 Send this booking to KakaoTalk', '💛 用KakaoTalk发送预订单', '💛 カカオトークで送る', '💛 Отправить в KakaoTalk', '💛 Enviar por KakaoTalk', '💛 Gửi qua KakaoTalk', '💛 ส่งผ่าน KakaoTalk', '💛 Kirim ke KakaoTalk', '💛 用KakaoTalk傳送預訂單', '💛 Envoyer sur KakaoTalk', '💛 أرسل إلى كاكاو توك', '💛 KakaoTalk पर भेजें'],
    kakaoDone: ['예약서를 복사했습니다. 카카오톡 대화방에 붙여 넣어 주세요.', 'Booking copied. Paste it into your KakaoTalk chat.', '已复制预订单，请粘贴到KakaoTalk对话框。', '予約票をコピーしました。カカオトークに貼り付けてください。', 'Текст скопирован. Вставьте его в чат KakaoTalk.', 'Reserva copiada. Pégala en tu chat de KakaoTalk.', 'Đã sao chép. Dán vào khung chat KakaoTalk.', 'คัดลอกแล้ว วางในแชท KakaoTalk', 'Sudah disalin. Tempel di chat KakaoTalk.', '已複製預訂單，請貼到KakaoTalk對話框。', 'Réservation copiée. Collez-la dans KakaoTalk.', 'تم نسخ الحجز. الصقه في محادثة كاكاو توك.', 'बुकिंग कॉपी हो गई। उसे KakaoTalk चैट में पेस्ट करें।'],
    kakaoOpen: ['카카오톡 열기', 'Open KakaoTalk', '打开KakaoTalk', 'カカオトークを開く', 'Открыть KakaoTalk', 'Abrir KakaoTalk', 'Mở KakaoTalk', 'เปิด KakaoTalk', 'Buka KakaoTalk', '開啟KakaoTalk', 'Ouvrir KakaoTalk', 'افتح كاكاو توك', 'KakaoTalk खोलें'],
    history: ['예약 이력', 'Request history', '预订记录', '予約履歴', 'История заявок', 'Historial', 'Lịch sử đặt chỗ', 'ประวัติการจอง', 'Riwayat pesanan', '預訂記錄', 'Historique', 'سجل الحجوزات', 'बुकिंग इतिहास'],
    noHistory: ['아직 접수된 예약이 없습니다', 'No requests yet', '暂无预订记录', 'まだ予約はありません', 'Заявок пока нет', 'Aún no hay solicitudes', 'Chưa có yêu cầu', 'ยังไม่มีคำขอ', 'Belum ada permintaan', '尚無預訂記錄', 'Aucune demande', 'لا توجد طلبات بعد', 'अभी कोई अनुरोध नहीं'],
    added: ['내 예약에 담았습니다', 'Added to My bookings', '已加入我的预订', '予約一覧に追加しました', 'Добавлено в брони', 'Añadido a Mis reservas', 'Đã thêm vào Đặt chỗ', 'เพิ่มในการจองแล้ว', 'Ditambahkan ke Pesanan', '已加入我的預訂', 'Ajouté à Mes réservations', 'أُضيف إلى حجوزاتي', 'मेरी बुकिंग में जोड़ा'],
    addedYes: ['✓ 담김', '✓ Added', '✓ 已加入', '✓ 追加済', '✓ Добавлено', '✓ Añadido', '✓ Đã thêm', '✓ เพิ่มแล้ว', '✓ Ditambahkan', '✓ 已加入', '✓ Ajouté', '✓ تمت الإضافة', '✓ जोड़ा'],
    addShort: ['담기', 'Add', '加入', '追加', 'Добавить', 'Añadir', 'Thêm', 'เพิ่ม', 'Tambah', '加入', 'Ajouter', 'أضف', 'जोड़ें'],
    addCart: ['🛒 내 예약에 담기', '🛒 Add to My bookings', '🛒 加入我的预订', '🛒 予約一覧に入れる', '🛒 В мои брони', '🛒 Añadir a Mis reservas', '🛒 Thêm vào Đặt chỗ', '🛒 เพิ่มในการจอง', '🛒 Tambah ke Pesanan', '🛒 加入我的預訂', '🛒 Ajouter à Mes réservations', '🛒 أضف إلى حجوزاتي', '🛒 मेरी बुकिंग में जोड़ें'],
    detail: ['📋 상세보기', '📋 Details', '📋 详情', '📋 詳細を見る', '📋 Подробнее', '📋 Ver detalle', '📋 Xem chi tiết', '📋 ดูรายละเอียด', '📋 Detail', '📋 詳情', '📋 Détails', '📋 التفاصيل', '📋 विवरण'],
    viewBook: ['📦 내 예약에서 모아보기', '📦 See them in My bookings', '📦 在我的预订中查看', '📦 予約一覧でまとめて見る', '📦 Смотреть в моих бронях', '📦 Ver en Mis reservas', '📦 Xem trong Đặt chỗ', '📦 ดูในการจอง', '📦 Lihat di Pesanan', '📦 在我的預訂中查看', '📦 Voir dans Mes réservations', '📦 اعرضها في حجوزاتي', '📦 मेरी बुकिंग में देखें'],
    total: ['합계', 'Total', '合计', '合計', 'Итого', 'Total', 'Tổng', 'รวม', 'Total', '合計', 'Total', 'الإجمالي', 'कुल'],
    reco: ['지니 추천 상품', 'Genie picks', '지니 추천 상품', 'ジニのおすすめ', 'Подборка Джини', 'Recomendado por Genie', 'Gợi ý của Genie', 'Genie แนะนำ', 'Pilihan Genie', '지니 추천 상품', 'Sélection de Genie', 'اختيارات جيني', 'जिनी की पसंद'],
    close: ['닫기', 'Close', '关闭', '閉じる', 'Закрыть', 'Cerrar', 'Đóng', 'ปิด', 'Tutup', '關閉', 'Fermer', 'إغلاق', 'बंद करें'],
    catTour: ['투어', 'Tour', '旅游', 'ツアー', 'Тур', 'Tour', 'Tour', 'ทัวร์', 'Tur', '行程', 'Tour', 'جولة', 'टूर'],
    catFlight: ['항공', 'Flight', '机票', '航空券', 'Авиа', 'Vuelo', 'Vé máy bay', 'ตั๋วเครื่องบิน', 'Penerbangan', '航班', 'Vol', 'طيران', 'फ़्लाइट'],
    catHotel: ['호텔', 'Hotel', '酒店', 'ホテル', 'Отель', 'Hotel', 'Khách sạn', 'โรงแรม', 'Hotel', '飯店', 'Hôtel', 'فندق', 'होटल'],
    catFood: ['K-FOOD', 'K-FOOD', 'K-FOOD', 'K-FOOD', 'K-FOOD', 'K-FOOD', 'K-FOOD', 'K-FOOD', 'K-FOOD', 'K-FOOD', 'K-FOOD', 'K-FOOD', 'K-FOOD'],
    catLiving: ['글로벌 라이프', 'Global Life', '全球生活馆', '全球生活館', 'Глобальный центр жизни', 'Vida Global', 'Cuộc sống Toàn cầu', 'ศูนย์บริการชีวิตสากล', 'Pusat Hidup Global', '全球生活館', 'Vie globale', 'الحياة العالمية', 'ग्लोबल लाइफ'],
    catGround: ['지상·픽업', 'Ground', '地面·接送', '現地・送迎', 'Наземка', 'Tierra', 'Mặt đất', 'ภาคพื้น', 'Darat', '地面·接送', 'Terrestre', 'بري', 'ग्राउंड'],
    needWho: ['이름과 연락처를 적어 주세요.', 'Please enter your name and phone.', '请填写姓名和联系电话。', 'お名前とご連絡先を入力してください。', 'Укажите имя и телефон.', 'Escribe tu nombre y teléfono.', 'Vui lòng nhập tên và số điện thoại.', 'กรุณากรอกชื่อและเบอร์โทร', 'Isi nama dan nomor telepon.', '請填寫姓名與聯絡電話。', 'Indiquez votre nom et téléphone.', 'أدخل اسمك وهاتفك.', 'कृपया नाम और फ़ोन लिखें।'],
    talkLine: ['담당자에게도 바로 전달해 두었습니다. 급하시면 070-7547-5947 · 카카오톡 채널 「멤버스투어」(pf.kakao.com/_Uxjjen)로 연락 주세요.',
      'Your request has reached our team as well. If it is urgent, call 070-7547-5947 or message our KakaoTalk channel “MEMBERS Tour” (pf.kakao.com/_Uxjjen).',
      '已同步转达给负责人。如需紧急联系，请拨打 070-7547-5947 或通过 KakaoTalk 频道「MEMBERS Tour」（pf.kakao.com/_Uxjjen）联系。',
      '担当者にもすぐ共有しました。お急ぎの場合は 070-7547-5947 · KakaoTalkチャンネル「MEMBERS Tour」（pf.kakao.com/_Uxjjen）へ。',
      'Заявка передана менеджеру. Срочно: 070-7547-5947 · канал KakaoTalk «MEMBERS Tour» (pf.kakao.com/_Uxjjen).',
      'También se ha enviado a nuestro equipo. Si es urgente, llama al 070-7547-5947 · canal de KakaoTalk «MEMBERS Tour» (pf.kakao.com/_Uxjjen).',
      'Đã chuyển ngay cho phụ trách. Nếu gấp, gọi 070-7547-5947 · kênh KakaoTalk «MEMBERS Tour» (pf.kakao.com/_Uxjjen).',
      'ส่งต่อให้เจ้าหน้าที่แล้ว หากเร่งด่วนโทร 070-7547-5947 · ช่อง KakaoTalk «MEMBERS Tour» (pf.kakao.com/_Uxjjen)',
      'Sudah diteruskan ke tim kami. Jika mendesak, hubungi 070-7547-5947 · channel KakaoTalk «MEMBERS Tour» (pf.kakao.com/_Uxjjen).',
      '已同步轉達給負責人。如需緊急聯絡，請撥 070-7547-5947 · KakaoTalk 頻道「MEMBERS Tour」（pf.kakao.com/_Uxjjen）。',
      'Transmis à notre équipe. Si urgent : 070-7547-5947 · chaîne KakaoTalk « MEMBERS Tour » (pf.kakao.com/_Uxjjen).',
      'أُرسل إلى فريقنا أيضاً. للعاجل: 070-7547-5947 · قناة KakaoTalk «MEMBERS Tour» (pf.kakao.com/_Uxjjen).',
      'आपका अनुरोध टीम को भी भेज दिया गया। ज़रूरी हो तो 070-7547-5947 · KakaoTalk चैनल «MEMBERS Tour» (pf.kakao.com/_Uxjjen) पर संपर्क करें।'],

    backCart: ['← 내 예약으로', '← Back to my bookings', '← 返回我的预订', '← 予約一覧へ', '← К моим броням', '← Volver', '← Quay lại', '← กลับ', '← Kembali', '← 返回我的預訂', '← Retour', '← رجوع', '← वापस'],
    statusNew: ['접수 완료 · 담당자 확인 중', 'Received · staff checking', '已受理 · 负责人确认中', '受付済 · 担当確認中', 'Принято · проверяем', 'Recibido · en revisión', 'Đã nhận · đang kiểm tra', 'รับแล้ว · กำลังตรวจสอบ', 'Diterima · ditinjau', '已受理 · 負責人確認中', 'Reçu · en cours', 'تم الاستلام · قيد المراجعة', 'प्राप्त · जाँच जारी'],
    langLabel: ['언어', 'Language', '语言', '言語', 'Язык', 'Idioma', 'Ngôn ngữ', 'ภาษา', 'Bahasa', '語言', 'Langue', 'اللغة', 'भाषा']
  };
  var LANG = 'ko';
  function pickLang() {
    var own = '';
    try { own = localStorage.getItem('mta_mybook_lang_v1') || ''; } catch (e) { own = ''; }
    if (own && LANGS.indexOf(own) >= 0) return own;
    var l = '';
    try { l = localStorage.getItem(IS_MM ? 'mm_lang' : 'mta_lang') || ''; } catch (e) { /* private */ }
    if (!l) l = document.documentElement.getAttribute('lang') || 'ko';
    l = String(l).replace('_', '-');
    if (/^zh-(tw|hant)/i.test(l)) return 'zh-TW';
    if (/^zh/i.test(l)) return 'zh';
    var base = l.split('-')[0].toLowerCase();
    return LANGS.indexOf(base) >= 0 ? base : 'ko';
  }
  LANG = pickLang();
  function T(k) {
    var row = STR[k];
    if (!row) return k;
    var i = LANGS.indexOf(LANG);
    return row[i < 0 ? 1 : i] || row[1];
  }
  function setLang(l) {
    if (LANGS.indexOf(l) < 0) return;
    LANG = l;
    try { localStorage.setItem('mta_mybook_lang_v1', l); } catch (e) { /* ignore */ }
    render();
  }

  /* --------------------------------------------------------------- utils */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }
  function money(n) {
    n = Math.round(Number(n) || 0);
    return n.toLocaleString('ko-KR');
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function nowISO() { return new Date().toISOString(); }
  function dayCode() {
    var d = new Date();
    return String(d.getFullYear()).slice(2) + pad(d.getMonth() + 1) + pad(d.getDate());
  }
  function rand4() {
    var s = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = '';
    for (var i = 0; i < 4; i++) r += s.charAt(Math.floor(Math.random() * s.length));
    return r;
  }
  function lsGet(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
  function toast(msg) {
    var el = document.getElementById('mbkToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove('on'); }, 2400);
  }
  function copyText(txt) {
    var done = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).catch(function () {});
        done = true;
      }
    } catch (e) { /* fall through */ }
    if (!done) {
      try {
        var ta = document.createElement('textarea');
        ta.value = txt;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      } catch (e2) { /* ignore */ }
    }
    return true;
  }
  function sbReq(method, path, body, prefer) {
    var hd = {
      'apikey': SB.key, 'Authorization': 'Bearer ' + SB.key,
      'Content-Type': 'application/json', 'Prefer': prefer || 'return=representation'
    };
    var opt = { method: method, headers: hd, cache: 'no-store' };
    if (body !== undefined) opt.body = JSON.stringify(body);
    return fetch(SB.url.replace(/\/+$/, '') + '/rest/v1/' + path, opt).then(function (res) {
      return res.text().then(function (txt) {
        var data = null;
        try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = txt; }
        if (!res.ok) {
          var err = new Error('sb ' + res.status);
          err.status = res.status; err.data = data;
          throw err;
        }
        return data;
      });
    });
  }

  /* --------------------------------------------------------------- store */
  var K = { cart: 'mta_mybook_v1', hist: 'mta_mybook_hist_v1', who: 'mta_mybook_who_v1' };
  var S = { cart: [], hist: [], who: {}, busy: false, view: 'cart', code: '', talkOk: false, lastText: '' };

  function load() {
    var c = lsGet(K.cart, []);
    S.cart = Array.isArray(c) ? c.filter(function (x) { return x && x.id; }) : [];
    var h = lsGet(K.hist, []);
    S.hist = Array.isArray(h) ? h : [];
    S.who = lsGet(K.who, {}) || {};
    /* 로그인한 회원이면 이름·연락처가 비어 있을 때만 자동으로 채웁니다 (2026-12-16) */
    try {
      var ap = (window.MTA_ACCOUNT && window.MTA_ACCOUNT.profile) ? window.MTA_ACCOUNT.profile() : null;
      if (ap) {
        if (!S.who.name && ap.name) S.who.name = ap.name;
        if (!S.who.phone && ap.phone) S.who.phone = ap.phone;
        if (!S.who.email && ap.email) S.who.email = ap.email;
      }
    } catch (e) { /* ignore */ }
  }
  /* 로그인·회원 정보가 바뀌면 예약서 칸을 다시 채웁니다 */
  function refreshWho() {
    try {
      var ap = (window.MTA_ACCOUNT && window.MTA_ACCOUNT.profile) ? window.MTA_ACCOUNT.profile() : null;
      if (ap) {
        if (!S.who.name && ap.name) S.who.name = ap.name;
        if (!S.who.phone && ap.phone) S.who.phone = ap.phone;
      }
      saveWho();
      var n = document.getElementById('mbkName'), p = document.getElementById('mbkPhone');
      if (n && !n.value && S.who.name) n.value = S.who.name;
      if (p && !p.value && S.who.phone) p.value = S.who.phone;
    } catch (e) { /* ignore */ }
  }
  /* 회원 탈퇴 — 계정이 지워지면 예약서에 남은 이름·연락처도 같이 지웁니다 (2026-12-16, Apple 5.1.1(v)) */
  function clearWho() {
    S.who = {};
    try { localStorage.removeItem(K.who); } catch (e) { /* ignore */ }
    var n = document.getElementById('mbkName'), p = document.getElementById('mbkPhone');
    if (n) n.value = '';
    if (p) p.value = '';
  }
  document.addEventListener('mta:account', function (e) {
    var d = e && e.detail;
    if (d && d.deleted) clearWho();
  });
  function saveCart() { lsSet(K.cart, S.cart); }
  function saveHist() { lsSet(K.hist, S.hist.slice(0, 40)); }
  function saveWho() { lsSet(K.who, S.who); }

  function count() { return S.cart.length; }
  function badge() {
    var n = count();
    var els = document.querySelectorAll('[data-mbk-badge]');
    for (var i = 0; i < els.length; i++) {
      els[i].textContent = n ? String(n) : '';
      els[i].setAttribute('data-n', String(n));
      els[i].style.display = n ? '' : 'none';
    }
    var head = document.getElementById('mbkFabN');
    if (head) { head.textContent = n ? String(n) : ''; head.style.display = n ? '' : 'none'; }
  }

  function add(it, silent) {
    if (!it || !it.cat || !it.title) return false;
    var id = it.id || (it.cat + ':' + (it.code || it.title) + (it.sub ? ':' + it.sub : ''));
    it.id = id;
    it.site = SITE;
    it.at = it.at || nowISO();
    if (it.price != null) it.price = Number(it.price) || 0;
    var hit = null;
    for (var i = 0; i < S.cart.length; i++) if (S.cart[i].id === id) hit = S.cart[i];
    if (hit) { hit.qty = (Number(hit.qty) || 1) + (Number(it.qty) || 1); }
    else S.cart.push(it);
    saveCart();
    badge();
    render();
    if (!silent) toast(T('added'));
    return true;
  }
  function remove(id) {
    S.cart = S.cart.filter(function (x) { return x.id !== id; });
    saveCart(); badge(); render();
  }
  function clearAll() {
    S.cart = []; saveCart(); badge(); render();
  }

  /* --------------------------------------------------------- text building */
  function catLabel(c) {
    return c === 'flight' ? T('catFlight') : c === 'hotel' ? T('catHotel') : c === 'food' ? T('catFood')
      : c === 'living' ? T('catLiving') : c === 'ground' ? T('catGround') : T('catTour');
  }
  function priceLine(it) {
    var q = Number(it.qty) || 1, p = Number(it.price) || 0;
    if (!p) return T('priceTbd');
    return money(p * q) + '원';
  }
  function itemMeta(it) {
    var parts = [];
    if (it.sub) parts.push(it.sub);
    if (it.pax) parts.push(T('pax') + ' ' + it.pax);
    if ((Number(it.qty) || 1) > 1) parts.push(T('qty') + ' ' + it.qty);
    if (it.date) parts.push(it.date);
    return parts.join(' · ');
  }
  /* ?agent=AGT-XXXXXX 로 들어온 손님 — 이 기기에 저장된 판매사 코드 (2026-12-16) */
  function agentCode() {
    try {
      var v = JSON.parse(localStorage.getItem('mta_agent_v1') || 'null');
      return (v && /^AGT-[A-Z0-9]{4,10}$/.test(String(v.code || ''))) ? String(v.code) : '';
    } catch (e) { return ''; }
  }
  function summaryText(code, who) {
    var lines = [];
    lines.push('[' + (IS_MM ? '맨투맨코리아' : '멤버스투어') + ' · ' + T('myBook') + '] ' + code);
    if (who.name || who.phone) lines.push(who.name + (who.phone ? ' · ' + who.phone : ''));
    if (who.date) lines.push(T('date') + ': ' + who.date);
    lines.push('');
    S.cart.forEach(function (it, i) {
      lines.push((i + 1) + '. [' + catLabel(it.cat) + '] ' + it.title + (it.sub ? ' — ' + it.sub : ''));
      var meta = [];
      if (it.pax) meta.push(T('pax') + ' ' + it.pax);
      if ((Number(it.qty) || 1) > 1) meta.push(T('qty') + ' ' + it.qty);
      meta.push(priceLine(it));
      lines.push('   ' + meta.join(' · '));
    });
    var sum = total();
    if (sum > 0) lines.push('', T('total') + ': ' + money(sum) + '원');
    if (who.memo) lines.push('', T('memo') + ': ' + who.memo);
    var ag = agentCode();
    if (ag) lines.push('', '판매사 코드: ' + ag + ' https://mantomankorea.com/?agent=' + ag);
    lines.push('', TEL + ' · ' + MAIL + ' · KakaoTalk ' + KAKAO);
    return lines.join('\n');
  }
  function total() {
    var n = 0;
    S.cart.forEach(function (it) { n += (Number(it.price) || 0) * (Number(it.qty) || 1); });
    return n;
  }

  /* ------------------------------------------------------------- Mtalk 전달 */
  function talkRoomCode(code) { return code; }
  function ensureTalkRoom(code, who) {
    var rc = talkRoomCode(code);
    var title = T('myBook') + ' ' + code + (who.name ? ' · ' + who.name : '');
    return sbReq('GET', 'talk_rooms?select=*&room_code=eq.' + encodeURIComponent(rc) + '&limit=1')
      .then(function (rows) {
        if (Array.isArray(rows) && rows[0]) return rows[0];
        return sbReq('POST', 'talk_rooms', {
          site: SITE, room_code: rc, title: title, room_type: 'oneone',
          mask_contact: false, created_by: who.name || ''
        }).then(function (made) { return Array.isArray(made) && made[0] ? made[0] : null; });
      });
  }
  function postTalk(roomId, body, role, name, lang) {
    return sbReq('POST', 'talk_messages', {
      room_id: roomId,
      sender_name: name || '지니 AI',
      sender_role: role || 'ai',
      sender_lang: lang || 'ko',
      body: body,
      body_translated: null,
      attachment_json: null
    });
  }
  function deliverToTalk(code, who, text) {
    return ensureTalkRoom(code, who).then(function (room) {
      if (!room || !room.id) throw new Error('no room');
      var greet = (LANG === 'ko' ? '예약 요청이 접수되었습니다. 아래 내용으로 담당자에게 전달했습니다.\n\n'
        : 'Your request has been received. We have passed it to our team.\n\n') + text + '\n\n' + T('talkLine');
      return postTalk(room.id, greet, 'ai', '지니 AI', 'ko').then(function () {
        return postTalk(room.id, String(who.name || '') + ' · ' + String(who.phone || ''), 'guest', who.name || 'Guest', LANG)
          .catch(function () { return null; }).then(function () { return room; });
      });
    });
  }

  /* --------------------------------------------------------------- submit */
  function submit() {
    if (S.busy) return;
    var nameEl = document.getElementById('mbkName');
    var phoneEl = document.getElementById('mbkPhone');
    var dateEl = document.getElementById('mbkDate');
    var memoEl = document.getElementById('mbkMemo');
    var who = {
      name: String((nameEl && nameEl.value) || '').trim(),
      phone: String((phoneEl && phoneEl.value) || '').trim(),
      date: String((dateEl && dateEl.value) || '').trim(),
      memo: String((memoEl && memoEl.value) || '').trim()
    };
    if (!who.name || !who.phone) { toast(T('needWho')); if (nameEl && !who.name) nameEl.focus(); else if (phoneEl) phoneEl.focus(); return; }
    if (!S.cart.length) return;
    S.who = { name: who.name, phone: who.phone };
    saveWho();
    var code = 'MTA-' + dayCode() + '-' + rand4();
    var text = summaryText(code, who);
    S.busy = true;
    S.lastText = text;
    var btn = document.getElementById('mbkSubmit');
    if (btn) { btn.disabled = true; btn.textContent = '…'; }

    var payload = {
      kind: 'cart_booking', name: who.name, phone: who.phone, email: '',
      message: text, lang: LANG, status: 'new', site: IS_MM ? 'mantoman' : 'memberstour'
    };
    var ag = agentCode();
    if (ag) payload.agent_code = ag;
    sbReq('POST', 'inquiries', payload, 'return=minimal')
      .then(function () { return true; })
      .catch(function () {
        /* agent_code 열이 아직 없으면(SQL 전) 코드 없이 다시 — 예약은 절대 막지지 않습니다 */
        if (!payload.agent_code) return false;
        delete payload.agent_code;
        return sbReq('POST', 'inquiries', payload, 'return=minimal')
          .then(function () { return true; })
          .catch(function () { return false; });
      })
      .then(function (saved) {
        return deliverToTalk(code, who, text).then(function () { return saved; })
          .catch(function () { return saved; });
      })
      .then(function () {
        var hist = {
          code: code, at: nowISO(), n: S.cart.length, total: total(),
          names: S.cart.map(function (x) { return x.title; }).slice(0, 6),
          status: T('statusNew'), text: text, site: SITE
        };
        S.hist.unshift(hist); saveHist();
        S.cart = []; saveCart(); badge();
        S.code = code; S.view = 'done'; S.busy = false;
        render();
      })
      .catch(function () {
        S.busy = false;
        if (btn) { btn.disabled = false; btn.textContent = T('bulk'); }
        toast(LANG === 'ko' ? '접수 중 문제가 있었습니다. 잠시 후 다시 시도해 주세요.' : 'Could not send. Please try again.');
      });
  }

  /* ----------------------------------------------------------------- render */
  function agentLine() {
    var ag = agentCode();
    if (!ag) return '';
    return '<div class="mbk-agent" style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;background:#F5FAF9;border:1px solid #DDF0EC;border-radius:11px;padding:8px 10px;margin:0 0 8px;font-size:11.5px;font-weight:800;color:#0D6E6B">🔗 ' +
      (LANG === 'ko' ? '판매사 코드' : 'Seller code') + ' <b style="color:#0B8F8C">' + esc(ag) + '</b></div>';
  }
  function panelHTML() {
    if (S.view === 'done') return doneHTML();
    var h = '<div class="mbk-head"><div class="mbk-h-tx"><b>🧺 ' + esc(T('myBook')) +
      '</b><small>' + esc(T('cart')) + ' · ' + count() + '</small></div>' +
      '<select id="mbkLang" class="mbk-lang" aria-label="' + esc(T('langLabel')) + '">' +
      LANGS.map(function (l) { return '<option value="' + l + '"' + (l === LANG ? ' selected' : '') + '>' + esc(LNAME[l]) + '</option>'; }).join('') +
      '</select>' +
      '<button type="button" class="mbk-x" data-mbk-close aria-label="' + esc(T('close')) + '">✕</button></div>';
    h += agentLine();

    if (!S.cart.length) {
      h += '<div class="mbk-empty"><span>🧺</span><b>' + esc(T('cartEmpty')) + '</b><p>' + esc(T('cartEmptySub')) + '</p></div>';
    } else {
      h += '<div class="mbk-list">' + S.cart.map(function (it) {
        return '<div class="mbk-it" data-cat="' + esc(it.cat) + '">' +
          '<div class="mbk-it-h"><span class="mbk-bd">' + esc(catLabel(it.cat)) + '</span>' +
          '<b>' + esc(it.title) + '</b>' +
          '<button type="button" class="mbk-del" data-mbk-del="' + esc(it.id) + '" aria-label="' + esc(T('remove')) + '">✕</button></div>' +
          (itemMeta(it) ? '<div class="mbk-it-m">' + esc(itemMeta(it)) + '</div>' : '') +
          '<div class="mbk-it-p">' + esc(priceLine(it)) + '</div></div>';
      }).join('') + '</div>';
      var sum = total();
      h += '<div class="mbk-tot"><span>' + esc(T('total')) + '</span><b>' + (sum > 0 ? money(sum) + '원' : esc(T('priceTbd'))) + '</b></div>';
      h += '<form class="mbk-form" id="mbkForm" autocomplete="on">' +
        '<div class="mbk-two"><label><span>' + esc(T('name')) + '</span><input id="mbkName" name="name" maxlength="40" required value="' + esc(S.who.name || '') + '"></label>' +
        '<label><span>' + esc(T('phone')) + '</span><input id="mbkPhone" name="phone" inputmode="tel" maxlength="30" required value="' + esc(S.who.phone || '') + '"></label></div>' +
        '<div class="mbk-two"><label><span>' + esc(T('date')) + '</span><input id="mbkDate" name="date" type="date"></label>' +
        '<label><span>' + esc(T('memo')) + '</span><input id="mbkMemo" name="memo" maxlength="120" placeholder=""></label></div>' +
        '<button type="submit" class="mbk-go" id="mbkSubmit">' + esc(T('bulk')) + '</button>' +
        '<p class="mbk-note">' + esc(T('talkLine')) + '</p>' +
        '</form>' +
        '<div class="mbk-foot"><button type="button" class="mbk-clear" data-mbk-clear>' + esc(T('clearAll')) + '</button></div>';
    }
    h += historyHTML();
    return h;
  }
  function historyHTML() {
    if (!S.hist.length) return '<div class="mbk-his"><h4>' + esc(T('history')) + '</h4><p class="mbk-none">' + esc(T('noHistory')) + '</p></div>';
    return '<div class="mbk-his"><h4>' + esc(T('history')) + '</h4>' + S.hist.slice(0, 8).map(function (x) {
      return '<div class="mbk-hi"><div class="mbk-hi-h"><b>' + esc(x.code) + '</b><span>' + esc(String(x.at || '').slice(0, 10)) + '</span></div>' +
        '<div class="mbk-hi-m">' + esc(x.status || '') + (x.total ? ' · ' + money(x.total) + '원' : '') + ' · ' + (x.n || 0) + '</div>' +
        '<div class="mbk-hi-b"><button type="button" class="mbk-mini" data-mbk-talk="' + esc(x.code) + '">' + esc(T('talkOpen')) + '</button>' +
        '<button type="button" class="mbk-mini" data-mbk-kakao="' + esc(x.code) + '">' + esc(T('kakao')) + '</button></div></div>';
    }).join('') + '</div>';
  }
  function doneHTML() {
    return '<div class="mbk-head"><div class="mbk-h-tx"><b>🧺 ' + esc(T('myBook')) + '</b><small>' + esc(S.code) + '</small></div>' +
      '<button type="button" class="mbk-x" data-mbk-close aria-label="' + esc(T('close')) + '">✕</button></div>' +
      '<div class="mbk-done"><div class="mbk-ok">✅</div><b>' + esc(T('sent')) + '</b>' +
      '<div class="mbk-code">' + esc(S.code) + '</div>' +
      '<p>' + esc(T('talkLine')) + '</p>' +
      '<pre class="mbk-pre">' + esc(S.lastText || '') + '</pre>' +
      '<button type="button" class="mbk-go big" data-mbk-talk="' + esc(S.code) + '">' + esc(T('talkOpen')) + '</button>' +
      '<button type="button" class="mbk-go kakao" data-mbk-kakao="' + esc(S.code) + '">' + esc(T('kakao')) + '</button>' +
      '<button type="button" class="mbk-back" data-mbk-back>' + esc(T('backCart')) + '</button>' +
      '</div>';
  }

  function mount() {
    if (document.getElementById('mbkRoot')) return;
    var css = document.createElement('style');
    css.id = 'mbkCss';
    css.textContent = [
      '#mbkRoot{--mbk-teal:#0FA3A0;--mbk-deep:#077C79;--mbk-ink:#12232E;--mbk-line:#DCEAE8;--mbk-soft:#F2FBFA}',
      '#mbkRoot,#mbkRoot *{box-sizing:border-box}',
      '#mbkFab{position:fixed;left:12px;bottom:calc(64px + env(safe-area-inset-bottom));z-index:87;display:flex;align-items:center;gap:6px;border:1px solid var(--mbk-line);background:#fff;color:var(--mbk-deep);font:800 12px/1 -apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;padding:9px 12px;border-radius:999px;box-shadow:0 8px 20px rgba(7,124,121,.16);cursor:pointer}',
      '#mbkFab .n{min-width:18px;height:18px;border-radius:999px;background:var(--mbk-teal);color:#fff;font-size:11px;display:grid;place-items:center;padding:0 4px}',
      '@media(min-width:760px){#mbkFab{bottom:20px}}',
      '#mbkWrap{position:fixed;inset:0;z-index:96;display:none}#mbkWrap.on{display:block}',
      '#mbkDim{position:absolute;inset:0;background:rgba(9,28,32,.42)}',
      '#mbkSheet{position:absolute;left:0;right:0;bottom:0;max-height:92vh;overflow:auto;-webkit-overflow-scrolling:touch;background:#fff;border-radius:20px 20px 0 0;box-shadow:0 -10px 40px rgba(0,0,0,.18);padding:14px 14px calc(18px + env(safe-area-inset-bottom));font:500 13px/1.5 -apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;color:var(--mbk-ink)}',
      '@media(min-width:760px){#mbkSheet{left:auto;right:24px;bottom:24px;width:430px;max-height:min(86vh,760px);border-radius:20px}}',
      '.mbk-head{display:flex;align-items:center;gap:8px;position:sticky;top:-14px;background:#fff;padding:4px 0 8px;z-index:2;border-bottom:1px solid var(--mbk-line)}',
      '.mbk-h-tx{flex:1;min-width:0}.mbk-h-tx b{display:block;font-size:16px;letter-spacing:-.02em}.mbk-h-tx small{color:#6B7E8A;font-size:11px}',
      '.mbk-lang{border:1px solid var(--mbk-line);border-radius:9px;font-size:11px;padding:5px 6px;background:#fff;color:#3B5462;max-width:104px}',
      '.mbk-x{border:0;background:var(--mbk-soft);width:30px;height:30px;border-radius:999px;font-size:15px;color:#557;cursor:pointer}',
      '.mbk-empty{text-align:center;padding:26px 8px}.mbk-empty span{font-size:30px}.mbk-empty b{display:block;margin:6px 0 2px;font-size:14px}.mbk-empty p{color:#6B7E8A;font-size:12px;margin:0}',
      '.mbk-list{display:grid;gap:8px;margin:10px 0}',
      '.mbk-it{border:1px solid var(--mbk-line);border-radius:14px;padding:9px 11px;background:#fff}',
      '.mbk-it-h{display:flex;align-items:flex-start;gap:6px}.mbk-it-h b{flex:1;font-size:13px;letter-spacing:-.01em;line-height:1.4;min-width:0}',
      '.mbk-bd{flex:none;font-size:10px;font-weight:900;color:#0C6E6B;background:var(--mbk-soft);border:1px solid var(--mbk-line);border-radius:999px;padding:2px 7px;margin-top:1px}',
      '.mbk-it[data-cat="hotel"] .mbk-bd{color:#8A5A00;background:#FFF7E8;border-color:#F3E3BF}',
      '.mbk-it[data-cat="flight"] .mbk-bd{color:#0B4C86;background:#EEF6FF;border-color:#CFE2F7}',
      '.mbk-it[data-cat="food"] .mbk-bd{color:#A3325B;background:#FFF1F5;border-color:#F7D3DF}',
      '.mbk-it[data-cat="living"] .mbk-bd{color:#5A3B9C;background:#F5F0FF;border-color:#E0D6F7}',
      '.mbk-del{border:0;background:transparent;color:#98A7B0;font-size:13px;cursor:pointer;padding:0 2px}',
      '.mbk-it-m{color:#6B7E8A;font-size:11.5px;margin-top:2px}',
      '.mbk-it-p{font-weight:800;font-size:12.5px;color:#0C6E6B;margin-top:3px}',
      '.mbk-tot{display:flex;justify-content:space-between;align-items:center;border-top:1px dashed var(--mbk-line);padding:8px 2px 2px;font-size:12.5px}.mbk-tot b{font-size:14px;color:var(--mbk-deep)}',
      '.mbk-form{margin-top:10px;display:grid;gap:7px}',
      '.mbk-two{display:grid;grid-template-columns:1fr 1fr;gap:7px}',
      '.mbk-form label{display:block;min-width:0}.mbk-form label span{display:block;font-size:10.5px;font-weight:800;color:#5C7089;margin-bottom:2px}',
      '.mbk-form input{width:100%;border:1px solid var(--mbk-line);border-radius:10px;padding:8px 9px;font-size:13px;background:#fff;color:var(--mbk-ink)}',
      '.mbk-go{width:100%;border:0;border-radius:12px;background:linear-gradient(135deg,#12B7B0,#06807D);color:#fff;font-weight:900;font-size:13.5px;padding:12px;cursor:pointer;letter-spacing:-.01em}',
      '.mbk-go.big{font-size:13px;margin-top:10px}.mbk-go.kakao{background:#FEE500;color:#3C1E1E;margin-top:7px}',
      '.mbk-go[disabled]{opacity:.6}',
      '.mbk-note{font-size:10.5px;color:#6B7E8A;margin:2px 0 0;line-height:1.45}',
      '.mbk-foot{display:flex;justify-content:center;margin-top:6px}',
      '.mbk-clear{border:1px solid var(--mbk-line);background:#fff;color:#6B7E8A;border-radius:999px;font-size:11px;font-weight:800;padding:6px 12px;cursor:pointer}',
      '.mbk-his{margin-top:14px;border-top:1px solid var(--mbk-line);padding-top:10px}',
      '.mbk-his h4{font-size:12px;margin:0 0 6px;color:#3B5462}',
      '.mbk-none{font-size:11.5px;color:#8C9BA5;margin:0}',
      '.mbk-hi{border:1px solid var(--mbk-line);border-radius:12px;padding:8px 10px;margin-bottom:7px;background:#FCFEFE}',
      '.mbk-hi-h{display:flex;justify-content:space-between;font-size:11.5px}.mbk-hi-h b{letter-spacing:.02em}',
      '.mbk-hi-m{font-size:11px;color:#6B7E8A;margin:2px 0 6px}',
      '.mbk-hi-b{display:grid;grid-template-columns:1fr 1fr;gap:6px}',
      '.mbk-mini{border:1px solid var(--mbk-line);background:#fff;border-radius:9px;font-size:10.5px;font-weight:800;padding:6px 4px;cursor:pointer;color:#0C6E6B;line-height:1.2}',
      '.mbk-done{text-align:center;padding:10px 2px 4px}.mbk-ok{font-size:30px}',
      '.mbk-done b{display:block;font-size:15px;margin:4px 0}',
      '.mbk-code{font-weight:900;letter-spacing:.06em;color:var(--mbk-deep);font-size:16px}',
      '.mbk-done p{font-size:11.5px;color:#5C7089;margin:8px 0}',
      '.mbk-pre{text-align:left;white-space:pre-wrap;word-break:break-word;font:500 10.5px/1.5 ui-monospace,Menlo,monospace;background:#F7FAFA;border:1px solid var(--mbk-line);border-radius:10px;padding:9px;max-height:200px;overflow:auto;color:#3B5462}',
      '.mbk-back{border:0;background:transparent;color:#6B7E8A;font-size:11.5px;font-weight:800;margin-top:10px;cursor:pointer}',
      '#mbkToast{position:fixed;left:50%;bottom:78px;transform:translate(-50%,10px);background:rgba(18,35,46,.94);color:#fff;font-size:12px;font-weight:700;padding:9px 14px;border-radius:999px;z-index:120;opacity:0;pointer-events:none;transition:.2s}',
      '#mbkToast.on{opacity:1;transform:translate(-50%,0)}',
      '.mbk-add{display:inline-flex;align-items:center;gap:4px;border:1px solid var(--mbk-line,#CFE9E4);background:#fff;color:#077C79;font-weight:900;font-size:12px;border-radius:10px;padding:7px 10px;cursor:pointer;letter-spacing:-.01em}',
      '.mbk-add.on{background:#EAF7F5;border-color:#9FD9D2}',
      '.mbk-reco{margin-top:8px;display:grid;gap:7px}',
      '.mbk-reco-h{font-size:10.5px;font-weight:900;color:#0C6E6B;letter-spacing:.03em}',
      '.mbk-rc{border:1px solid var(--mbk-line);border-radius:12px;padding:8px 10px;background:#fff;text-align:left}',
      '.mbk-rc b{display:block;font-size:12.5px;letter-spacing:-.01em;line-height:1.35}',
      '.mbk-rc .m{font-size:10.5px;color:#6B7E8A;margin:2px 0 3px}',
      '.mbk-rc .p{font-size:11.5px;font-weight:900;color:#0C6E6B}',
      '.mbk-rc .b{display:flex;gap:6px;margin-top:7px}',
      '.mbk-rc .b button{flex:1;border:1px solid var(--mbk-line);background:#F7FCFB;border-radius:9px;font-size:11px;font-weight:800;padding:6px 4px;cursor:pointer;color:#0C6E6B}',
      '.mbk-rc .b button.on{background:#E4F6F3}',
      '.mbk-rc .b button.gh{background:#fff;color:#5C7089}',
      '.mbk-more{width:100%;border:1px dashed var(--mbk-line);background:#F7FCFB;color:#0C6E6B;font-size:11.5px;font-weight:900;border-radius:10px;padding:8px;cursor:pointer}'
    ].join('\n');
    document.head.appendChild(css);
    var root = document.createElement('div');
    root.id = 'mbkRoot';
    root.innerHTML = '<button type="button" id="mbkFab" aria-label="' + esc(T('myBook')) + '">🧺 <b>' + esc(T('myBook')) +
      '</b><span class="n" id="mbkFabN" style="display:none"></span></button>' +
      '<div id="mbkWrap"><div id="mbkDim" data-mbk-close></div><div id="mbkSheet" role="dialog" aria-modal="true" aria-label="' + esc(T('myBook')) + '"></div></div>' +
      '<div id="mbkToast" role="status" aria-live="polite"></div>';
    document.body.appendChild(root);
    document.getElementById('mbkFab').addEventListener('click', function () { open(); });
    root.addEventListener('click', onClick);
    root.addEventListener('change', function (e) {
      if (e.target && e.target.id === 'mbkLang') setLang(e.target.value);
    });
    root.addEventListener('submit', function (e) {
      if (e.target && e.target.id === 'mbkForm') { e.preventDefault(); submit(); }
    });
    badge();
    render();
  }

  function render() {
    var sheet = document.getElementById('mbkSheet');
    if (!sheet) return;
    sheet.setAttribute('dir', LANG === 'ar' ? 'rtl' : 'ltr');
    sheet.innerHTML = panelHTML();
    badge();
  }
  function open() {
    load();
    LANG = pickLang();
    cacheCatalog();
    var w = document.getElementById('mbkWrap');
    if (!w) return;
    if (S.view === 'done') S.view = 'cart';
    render();
    w.classList.add('on');
    document.body.style.overflow = 'hidden';
  }
  function close() {
    var w = document.getElementById('mbkWrap');
    if (w) w.classList.remove('on');
    document.body.style.overflow = '';
  }
  function kakaoShare(code) {
    var rec = null;
    for (var i = 0; i < S.hist.length; i++) if (S.hist[i].code === code) rec = S.hist[i];
    var text = (rec && rec.text) || S.lastText || (T('myBook') + ' ' + code);
    copyText(text);
    toast(T('kakaoDone'));
    if (navigator.share) {
      try {
        navigator.share({ title: T('myBook') + ' ' + code, text: text }).catch(function () {});
        return;
      } catch (e) { /* fall through */ }
    }
    var wrap = document.getElementById('mbkWrap');
    if (wrap && S.view === 'done') {
      var box = document.querySelector('.mbk-done');
      if (box && !box.querySelector('.mbk-khelp')) {
        var d = document.createElement('div');
        d.className = 'mbk-khelp mbk-note';
        d.style.marginTop = '8px';
        d.innerHTML = '<a href="kakaotalk://" style="color:#077C79;font-weight:900">' + esc(T('kakaoOpen')) + '</a>' +
          ' · <a href="mailto:' + MAIL + '?subject=' + encodeURIComponent(T('myBook') + ' ' + code) +
          '&body=' + encodeURIComponent(text) + '" style="color:#077C79;font-weight:900">✉️ ' + MAIL + '</a>';
        box.appendChild(d);
      }
    }
  }
  function talkOpen(code) {
    var url = 'talk.html?room=' + encodeURIComponent(code);
    /* 앱 웹뷰(iOS WKWebView · Android TWA)에서 window.open 팝업 차단을 피하려고 같은 창으로 이동합니다 */
    try { location.assign(url); } catch (e) { location.href = url; }
  }

  function onClick(e) {
    var t = e.target;
    var hit = function (sel) { return t && t.closest ? t.closest(sel) : null; };
    var a;
    if (hit('[data-mbk-close]')) { close(); return; }
    if (hit('[data-mbk-clear]')) { clearAll(); return; }
    if ((a = hit('[data-mbk-del]'))) { remove(a.getAttribute('data-mbk-del')); return; }
    if ((a = hit('[data-mbk-talk]'))) { talkOpen(a.getAttribute('data-mbk-talk')); return; }
    if ((a = hit('[data-mbk-kakao]'))) { kakaoShare(a.getAttribute('data-mbk-kakao')); return; }
    if (hit('[data-mbk-back]')) { S.view = 'cart'; render(); return; }
    if (hit('[data-mbk-open]')) { e.preventDefault(); open(); return; }
    if ((a = hit('[data-mbk-add]'))) {
      e.preventDefault();
      var it = null;
      try { it = JSON.parse(decodeURIComponent(a.getAttribute('data-mbk-add'))); } catch (err) { it = null; }
      if (it) {
        add(it);
        a.classList.add('on');
        a.textContent = T('addedYes');
      }
      return;
    }
    if ((a = hit('[data-mbk-detail]'))) {
      e.preventDefault();
      var d = null;
      try { d = JSON.parse(decodeURIComponent(a.getAttribute('data-mbk-detail'))); } catch (err) { d = null; }
      if (d) openDetail(d);
      return;
    }
  }

  /* 문서에 직접 붙인 담기 버튼 (사이트 카드·상세) */
  function hookDoc() {
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var a = t.closest('[data-mbk-add]');
      if (!a || (document.getElementById('mbkRoot') && document.getElementById('mbkRoot').contains(a))) return;
      e.preventDefault();
      var it = null;
      try { it = JSON.parse(decodeURIComponent(a.getAttribute('data-mbk-add'))); } catch (err) { it = null; }
      if (!it) return;
      if (add(it)) { a.classList.add('on'); var sp = a.querySelector('span'); if (sp) sp.textContent = T('addedYes'); else a.textContent = T('addedYes'); }
    }, true);
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var a = t.closest('[data-mbk-open]');
      if (!a || (document.getElementById('mbkRoot') && document.getElementById('mbkRoot').contains(a))) return;
      e.preventDefault();
      open();
    }, true);
  }

  /* ------------------------------------------------------- 상품 상세 열기 */
  function openDetail(d) {
    close();
    setTimeout(function () {
      try {
        if (d.fn === 'product' && typeof window.openProduct === 'function') window.openProduct(d.code);
        else if (d.fn === 'tour' && window.__MK && window.__MK.tourOpen) window.__MK.tourOpen(d.id);
        else if (d.fn === 'url') location.assign(d.url);
      } catch (e) { /* ignore */ }
    }, 120);
  }

  /* ----------------------------------------------------- 지니 AI 추천 카드 */
  var RECO = [
    { test: /(중국|구이저우|귀주|양저우|무이산|장시|상하이|베이징|칭다오|하이커우)/, match: ['china'], words: ['구이저우', '양저우', '무이산', '장시', '하이커우', '상하이', '베이징'] },
    { test: /(대만|타이베이|타이페이|가오슝|지우펀)/, match: ['taiwan'], words: ['타이베이', '가오슝', '지우펀', '대만'] },
    { test: /(일본|도쿄|오사카|교토|후쿠오카|훗카이도|북해도|오키나와)/, match: ['japan'], words: ['도쿄', '오사카', '교토', '후쿠오카', '북해도', '오키나와'] },
    { test: /(베트남|다낭|하노이|사파|나트랑|푸꾸옥|호치민)/, match: ['vietnam'], words: ['다낭', '하노이', '사파', '나트랑', '푸꾸옥'] },
    { test: /(유럽|파리|프라하|스위스|이탈리아|스페인|동유럽)/, match: ['europe', 'france'], words: ['파리', '프라하', '스위스', '이탈리아', '스페인'] },
    { test: /(미국|하와이|괌|캐나다|사이판)/, match: ['america', 'usa', 'hawaii', 'guam'], words: ['하와이', '괌', '사이판', '캐나다'] },
    { test: /(태국|방콕|치앙마이|푸켓)/, match: ['thailand'], words: ['방콕', '치앙마이', '푸켓'] },
    { test: /(제주|제주도)/, match: ['jeju'], words: ['제주'] },
    { test: /(부산|경주|여수|강릉|속초|전주)/, match: ['busan', 'gyeongju', 'yeosu', 'gangneung', 'jeonju', 'gangwon', 'gyeongbuk'], words: ['부산', '경주', '여수', '강릉', '속초', '전주'] },
    { test: /(인바운드|서울|수도권|DMZ|비무장|국내|한국)/, match: ['seoul', 'korea', 'incheon', 'gyeonggi', 'inbound'], words: ['서울', 'DMZ', '경복궁', '명동', '북촌', '인천'] },
    { test: /(골프|라운딩)/, match: ['golf'], words: ['골프'] },
    { test: /(크루즈|유람선)/, match: ['cruise'], words: ['크루즈'] }
  ];
  function catalog() {
    if (typeof window.MTA_BOOK_CATALOG === 'function') {
      try { var r = window.MTA_BOOK_CATALOG(); return Array.isArray(r) ? r : []; } catch (e) { return []; }
    }
    return [];
  }
  function recoFor(text) {
    var s = String(text || '');
    if (!s) return [];
    var list = catalog();
    if (!list.length) return [];
    var wants = null;
    for (var i = 0; i < RECO.length; i++) if (RECO[i].test.test(s)) { wants = RECO[i].match; break; }
    var hit = [];
    if (wants) {
      hit = list.filter(function (p) {
        var reg = String(p.region || '').toLowerCase();
        return wants.indexOf(reg) >= 0 || wants.some(function (w) { return String(p.tags || '').toLowerCase().indexOf(w) >= 0; });
      });
    }
    if (!hit.length) {
      var key = s.replace(/[0-9]+박[0-9]*일|[^가-힣a-zA-Z0-9]/g, ' ').trim().split(/\s+/).filter(function (w) { return w.length >= 2; });
      hit = list.filter(function (p) {
        var hay = (p.title + ' ' + (p.titleEn || '') + ' ' + (p.sub || '')).toLowerCase();
        return key.some(function (w) { return hay.indexOf(String(w).toLowerCase()) >= 0; });
      });
    }
    /* 대표 2~4개 — 질문에 나온 지역명이 상품명에 있으면 먼저, 그다음 가격 있는 상품 */
    var words = [];
    for (var w = 0; w < RECO.length; w++) if (RECO[w].test.test(s) && RECO[w].words) { words = RECO[w].words; break; }
    function score(p) {
      var t = String(p.title || '') + ' ' + String(p.sub || '');
      var sc = 0;
      for (var q = 0; q < words.length; q++) if (t.indexOf(words[q]) >= 0) sc += 10;
      var reg = wants ? wants.indexOf(String(p.region || '').toLowerCase()) : -1;
      if (reg >= 0) sc += (5 - reg);
      if (Number(p.price) > 0) sc += 1;
      return sc;
    }
    hit.sort(function (a, b) { return score(b) - score(a); });
    var seen = {}, out = [];
    hit.forEach(function (p) {
      if (out.length >= 4 || seen[p.code || p.id]) return;
      seen[p.code || p.id] = 1;
      out.push(p);
    });
    return out;
  }
  function recoHTML(list) {
    if (!list || !list.length) return '';
    var html = '<div class="mbk-reco"><div class="mbk-reco-h">✨ ' + esc(T('reco')) + '</div>';
    list.forEach(function (p) {
      var it = {
        cat: p.cat || 'tour', code: p.code || '', title: p.title, sub: p.sub || '',
        price: (Number(p.price) > 0 ? Number(p.price) : null), pax: 1, qty: 1,
        detail: p.detail || null
      };
      var payload = encodeURIComponent(JSON.stringify({
        cat: it.cat, code: it.code, title: it.title, sub: it.sub, price: it.price, pax: 1, qty: 1
      }));
      html += '<div class="mbk-rc"><b>' + esc(p.title) + '</b>' +
        '<div class="m">' + esc([p.sub, p.meta].filter(Boolean).join(' · ')) + '</div>' +
        '<div class="p">' + (Number(p.price) > 0 ? money(p.price) + '원~' : esc(T('priceTbd'))) + '</div>' +
        '<div class="b"><button type="button" data-mbk-add="' + payload + '">' + esc(T('addCart')) + '</button>' +
        (p.detail ? '<button type="button" class="gh" data-mbk-detail="' + encodeURIComponent(JSON.stringify(p.detail)) + '">' + esc(T('detail')) + '</button>' : '') +
        '</div></div>';
    });
    html += '<button type="button" class="mbk-more" data-mbk-open>' + esc(T('viewBook')) + '</button></div>';
    return html;
  }

  /* --------------------------------------------- 상품 목록 캐시 (Mtalk AI 용)
     talk.html 의 지니 AI 가 「우리 상품」을 알고 답하도록, 상품 목록 한 줄씩을
     localStorage 에 남깁니다 (다른 페이지에서 읽습니다). */
  var CATK = 'mta_cat_v1';
  function cacheCatalog() {
    try {
      var list = (typeof window.MTA_BOOK_CATALOG === 'function') ? window.MTA_BOOK_CATALOG() : [];
      if (!list || !list.length) return;
      var rows = list.slice(0, 80).map(function (p) {
        var pr = Number(p.price) > 0 ? money(p.price) + '원~' : '가격 미정';
        return (p.code || p.id) + ' | ' + p.title + ' | ' + (p.region || '') + ' | ' + (p.sub || '') + ' | ' + pr;
      });
      lsSet(CATK, rows.join('\n'));
    } catch (e) { /* ignore */ }
  }

  /* ------------------------------------------------------------------ init */
  function init() {
    load();
    mount();
    hookDoc();
    cacheCatalog();
    setTimeout(cacheCatalog, 1200);
    var l = document.getElementById('mbkLang');
    if (l) l.value = LANG;
  }

  window.MTA_BOOK = {
    v: V,
    site: SITE,
    add: add, remove: remove, clear: clearAll, items: function () { return S.cart.slice(); },
    count: count, open: open, close: close, badge: badge, total: total,
    recoFor: recoFor, recoHTML: recoHTML, recoList: function (text) { return recoFor(text); },
    addBtn: function (it) {
      return '<button type="button" class="mbk-add" data-mbk-add="' +
        esc(encodeURIComponent(JSON.stringify(it))) + '">' + esc(T('addCart')) + '</button>';
    },
    lang: function () { return LANG; },
    refreshWho: refreshWho,
    agent: agentCode,
    t: T,
    sb: SB,
    worker: WORKER
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
