/*
  MEMBERS Tour / MAN TO MAN Korea — proprietary file: erp.js
  Origin: MTA-ORIGIN-20261209-62B21139
  © 2026 MAN TO MAN Korea · MEMBERS Tour. All rights reserved.
  Unauthorized reproduction, distribution or automated collection is prohibited.
  https://memberstourkorea.com/rights.html
*/
/* ==========================================================================
   📊 MTA MINI ERP — 여행 모객·정산 + MK 쇼핑 주문·정산 + 거래처·판매처·고객·정산
   Self-contained module for <section id="view-erp"> (hash #erp).
     · 여행 탭 : 행사별 목표/확정/대기/취소/잔여석 · 룸 배정 · 입출금 · 파트너 커미션 3~5%
     · MK 탭   : 상품별 주문 · 배송 상태 · 판매 수수료 6~8% · 구매확정 +3일 셀러 정산
     · 거래처·정산 탭: 거래처(매입)·판매처(매출)·고객(CRM)·미수/지급 정산 (v20261214a)
     · 권한    : 본사 관리자(전체·원가·순이익·정산 승인) / 파트너·셀러(자기 것만)
   Every date, amount and name here is DEMO data kept in localStorage.
   거래처·판매처·고객·정산 rows are local-first: they live in
   localStorage('mta_erp_v2') and, when this session holds the HQ admin code
   and the four erp_* tables exist, the very same rows are read from and
   written to Supabase (see downloads/erp-upgrade-20261214/erp_tables_setup.sql).
   ========================================================================== */
(function () {
  'use strict';
  var V = '20261214a';
  if (window.ERP && window.ERP.v === V) return;

  var K = 'mta_erp_v2';
  var K1 = 'mta_erp_v1';
  var SB = { url: 'https://bbrdnbmhdpkxvzoqtbjs.supabase.co', key: 'sb_publishable_KRQt77DpmURpjOVdbA8Qpg_plVaDsHT' };
  var LANGS = ['ko', 'en', 'zh', 'ja', 'ru', 'es', 'vi', 'th', 'id', 'zh-TW', 'fr', 'ar', 'hi'];
  var LOC = { ko: 'ko-KR', en: 'en-US', zh: 'zh-CN', ja: 'ja-JP', ru: 'ru-RU', es: 'es-ES', vi: 'vi-VN', th: 'th-TH', id: 'id-ID', 'zh-TW': 'zh-TW', fr: 'fr-FR', ar: 'ar-SA', hi: 'hi-IN' };

  /* --------------------------------------------------------------- i18n
     Every row is [ko, en, zh, ja, ru, es, vi, th, id, zh-TW, fr, ar, hi] — all thirteen languages filled.
     ERP.i18nAudit() checks the whole table plus every key this screen used. */
  var I18 = {
    'erp.mk.notYet': ['구매확정 전', 'Not confirmed', '未确认收货', '購入確定前', 'Без подтверждения', 'Sin confirmar', 'Chưa xác nhận', 'ยังไม่ยืนยัน', 'Belum dikonfirmasi', '尚未確認', 'Non confirmé', 'غير مؤكد', 'पुष्टि नहीं हुई'],
    'erp.eyebrow': ['MTA 미니 ERP · 모객 · 정산', 'MTA Mini ERP · Bookings & Settlement', 'MTA 迷你 ERP · 招客与结算', 'MTA ミニERP・集客・精算', 'MTA мини-ERP · брони и расчёты', 'MTA Mini ERP · cupos y liquidación', 'MTA Mini ERP · khách & quyết toán', 'MTA Mini ERP · การจอง & การชำระเงิน', 'MTA Mini ERP · Pemesanan & Penyelesaian', 'MTA Mini ERP · 訂單與結算', 'Mini ERP MTA · Réservations & Règlements', 'نظام MTA المصغر لإدارة الحجوزات والتسويات', 'MTA मिनी ERP · बुकिंग और निपटान'],
    'erp.title': ['여행·MK 쇼핑 통합 미니 ERP', 'Travel & MK Shopping Mini ERP', '旅游与 MK 购物一体化迷你 ERP', '旅行・MKショッピング統合ミニERP', 'Мини-ERP для туров и MK Shopping', 'Mini ERP de viajes y MK Shopping', 'Mini ERP du lịch & MK Shopping', 'ท่องเที่ยว & ช็อปปิ้ง MK Mini ERP', 'Mini ERP Perjalanan & Belanja MK', '旅遊與MK購物Mini ERP', 'Mini ERP Voyage & MK Shopping', 'نظام السفر والتسوق MK المصغر', 'ट्रैवल और MK शॉपिंग मिनी ERP'],
    'erp.sub': ['여행 모객·입출금과 MK 쇼핑 주문·정산을 한 화면에서. 장부와 정산 기준은 업종별로 따로 관리합니다.', 'Travel bookings & cash flow and MK Shopping orders & payouts in one screen — kept on separate ledgers.', '旅行招客与收支、MK 购物订单与结算同屏管理，账本与结算规则按业态分开。', '旅行の集客・入出金とMKショッピングの注文・精算を1画面に。台帳と精算基準は業態ごとに分けています。', 'Брони и платежи туров и заказы с расчётами MK Shopping на одном экране — с раздельными книгами.', 'Reservas y cobros de viajes y pedidos y liquidaciones de MK Shopping en una sola pantalla, con libros separados.', 'Đặt chỗ, thu chi tour và đơn hàng, quyết toán MK Shopping trên một màn hình, sổ sách tách riêng.', 'การจองท่องเที่ยว & กระแสเงินสด และคำสั่งซื้อ & การจ่ายเงิน MK Shopping ในหน้าจอเดียว — บันทึกแยกบัญชี', 'Pemesanan perjalanan & arus kas serta pesanan & pembayaran Belanja MK dalam satu layar — dicatat di buku terpisah.', '旅遊訂單與現金流及MK購物訂單與付款同屏管理——分帳記錄。', 'Réservations voyage & flux de trésorerie et commandes & paiements MK Shopping sur un seul écran — tenus sur des registres séparés.', 'حجوزات السفر وتدفق النقد وأوامر وتسويات تسوق MK في شاشة واحدة — محفوظة في دفاتر منفصلة.', 'ट्रैवल बुकिंग और नकदी प्रवाह तथा MK शॉपिंग ऑर्डर और भुगतान एक स्क्रीन पर — अलग-अलग खातों में रखा गया।'],
    'erp.demo': ['시연용 데모 데이터', 'Demo data for presentation', '演示用数据', 'デモ用データ', 'Демо-данные', 'Datos de demostración', 'Dữ liệu demo', 'ข้อมูลสาธิตสำหรับการนำเสนอ', 'Data demo untuk presentasi', '演示資料', 'Données de démonstration pour présentation', 'بيانات تجريبية للعرض', 'प्रस्तुति के लिए डेमो डेटा'],
    'erp.local': ['이 기기 저장', 'Saved on this device', '保存在本机', 'この端末に保存', 'Сохранено на устройстве', 'Guardado en este dispositivo', 'Lưu trên thiết bị', 'บันทึกไว้ในอุปกรณ์นี้', 'Disimpan di perangkat ini', '已儲存於此裝置', 'Enregistré sur cet appareil', 'محفوظ على هذا الجهاز', 'इस डिवाइस पर सहेजा गया'],
    'erp.sb': ['Supabase 연동 가능', 'Supabase ready', '可对接 Supabase', 'Supabase 連携可能', 'Готово к Supabase', 'Listo para Supabase', 'Sẵn sàng Supabase', 'พร้อมใช้งาน Supabase', 'Supabase siap', 'Supabase 已準備好', 'Supabase prêt', 'جاهز لـ Supabase', 'सुपाबेस तैयार'],
    'erp.sb.check': ['연결 확인', 'Check link', '检查连接', '接続確認', 'Проверить связь', 'Comprobar', 'Kiểm tra', 'ตรวจสอบลิงก์', 'Periksa tautan', '檢查連結', 'Vérifier le lien', 'تحقق من الرابط', 'लिंक जांचें'],
    'erp.sb.checking': ['확인 중…', 'Checking…', '检查中…', '確認中…', 'Проверяем…', 'Comprobando…', 'Đang kiểm tra…', 'กำลังตรวจสอบ…', 'Memeriksa…', '檢查中…', 'Vérification…', 'جار التحقق…', 'जांच रहा है…'],
    'erp.sb.ok': ['Supabase 응답 정상 · 새 테이블만 연결하면 서버 저장', 'Supabase answered · attach the new tables to sync', 'Supabase 响应正常 · 接入新表即可云端保存', 'Supabase 応答OK · 新テーブル接続でサーバー保存', 'Supabase отвечает · подключите таблицы для синхронизации', 'Supabase responde · conecte las tablas nuevas', 'Supabase phản hồi tốt · gắn bảng mới để đồng bộ', 'Supabase ตอบกลับ · แนบตารางใหม่เพื่อซิงค์', 'Supabase merespon · lampirkan tabel baru untuk sinkronisasi', 'Supabase 回應 · 附加新資料表同步', 'Réponse Supabase · joindre les nouvelles tables pour synchronisation', 'رد Supabase · أرفق الجداول الجديدة للمزامنة', 'सुपाबेस ने जवाब दिया · सिंक के लिए नए टेबल जोड़ें'],
    'erp.sb.fail': ['지금은 로컬 저장으로 동작합니다', 'Working in local storage for now', '当前以本地存储运行', '現在はローカル保存で動作します', 'Пока работаем на локальном хранилище', 'Por ahora funciona en almacenamiento local', 'Hiện lưu cục bộ', 'ทำงานในพื้นที่จัดเก็บข้อมูลท้องถิ่นชั่วคราว', 'Sementara bekerja di penyimpanan lokal', '暫時使用本地儲存', 'Travail en stockage local pour l’instant', 'العمل حالياً في التخزين المحلي', 'अभी स्थानीय संग्रहण में काम कर रहा है'],

    'erp.tab.travel': ['여행 ERP', 'Travel ERP', '旅游 ERP', '旅行ERP', 'Туры ERP', 'ERP de viajes', 'ERP du lịch', 'Travel ERP', 'ERP Perjalanan', '旅遊ERP', 'ERP Voyage', 'نظام إدارة السفر', 'ट्रैवल ERP'],
    'erp.tab.travelSub': ['모객·룸·마진 3~5%', 'Bookings · rooms · 3–5% margin', '招客·房间·毛利 3~5%', '集客・ルーム・マージン3〜5%', 'Брони · номера · маржа 3–5%', 'Cupos · habitaciones · 3–5%', 'Khách · phòng · biên 3–5%', 'การจอง · ห้องพัก · กำไร 3–5%', 'Pemesanan · kamar · margin 3–5%', '訂單·房間·3–5%利潤', 'Réservations · chambres · marge 3–5%', 'الحجوزات · الغرف · هامش 3–5%', 'बुकिंग · कमरे · 3–5% मार्जिन'],
    'erp.tab.mk': ['MK 쇼핑 ERP', 'MK Shopping ERP', 'MK 购物 ERP', 'MKショッピングERP', 'MK Shopping ERP', 'MK Shopping ERP', 'MK Shopping ERP', 'MK Shopping ERP', 'ERP Belanja MK', 'MK購物ERP', 'ERP MK Shopping', 'نظام تسوق MK', 'MK शॉपिंग ERP'],
    'erp.tab.mkSub': ['주문·+3일 정산·6~8%', 'Orders · payout +3 days · 6–8%', '订单·+3天结算·6~8%', '注文・+3日精算・6〜8%', 'Заказы · выплата +3 дня · 6–8%', 'Pedidos · pago +3 días · 6–8%', 'Đơn · quyết toán +3 ngày · 6–8%', 'คำสั่งซื้อ · จ่ายเงิน +3 วัน · กำไร 6–8%', 'Pesanan · pembayaran +3 hari · 6–8%', '訂單·付款+3天·6–8%', 'Commandes · paiement +3 jours · 6–8%', 'الأوامر · التسويات +3 أيام · 6–8%', 'ऑर्डर · भुगतान +3 दिन · 6–8%'],

    'erp.role': ['보기 권한', 'View as', '查看权限', '表示権限', 'Права просмотра', 'Ver como', 'Quyền xem', 'ดูเป็น', 'Lihat sebagai', '檢視方式', 'Voir en tant que', 'عرض كـ', 'के रूप में देखें'],
    'erp.role.admin': ['본사 관리자', 'HQ admin', '总部管理员', '本部管理者', 'Админ HQ', 'Admin central', 'Quản trị HQ', 'ผู้ดูแล HQ', 'Admin HQ', '總部管理員', 'Admin siège', 'إدارة المقر الرئيسي', 'मुख्यालय प्रशासक'],
    'erp.role.partner': ['파트너', 'Partner', '合作伙伴', 'パートナー', 'Партнёр', 'Socio', 'Đối tác', 'พันธมิตร', 'Mitra', '合作夥伴', 'Partenaire', 'شريك', 'साझेदार'],
    'erp.role.seller': ['셀러', 'Seller', '卖家', 'セラー', 'Продавец', 'Vendedor', 'Người bán', 'ผู้ขาย', 'Penjual', '銷售員', 'Vendeur', 'البائع', 'विक्रेता'],
    'erp.role.viewingAdmin': ['본사 전체 보기', 'HQ — all partners', '总部全部视图', '本部・全体表示', 'HQ — все партнёры', 'Central — todos', 'HQ — toàn bộ', 'HQ — ทุกพันธมิตร', 'HQ — semua mitra', '總部 — 全部合作夥伴', 'Siège — tous les partenaires', 'المقر الرئيسي — جميع الشركاء', 'मुख्यालय — सभी पार्टनर'],
    'erp.role.viewingPartner': ['{name} 파트너 보기', '{name} — partner view', '{name} 合作伙伴视图', '{name} パートナー表示', 'Партнёр: {name}', 'Vista de {name}', 'Đối tác {name}', '{name} — มุมมองพันธมิตร', '{name} — tampilan mitra', '{name} — 夥伴檢視', '{name} — vue partenaire', '{name} — عرض الشريك', '{name} — पार्टनर दृश्य'],
    'erp.role.viewingSeller': ['{name} 셀러 보기', '{name} — seller view', '{name} 卖家视图', '{name} セラー表示', 'Продавец: {name}', 'Vista de {name}', 'Người bán {name}', '{name} — มุมมองผู้ขาย', '{name} — tampilan penjual', '{name} — 銷售員檢視', '{name} — vue vendeur', '{name} — عرض البائع', '{name} — विक्रेता दृश्य'],
    'erp.role.scopeAdmin': ['전체 행사 · 전체 파트너 · 원가/순이익 · 정산 승인', 'All events · all partners · cost & profit · approvals', '全部活动·全部伙伴·成本/利润·结算审批', '全イベント・全パートナー・原価/利益・精算承認', 'Все события · партнёры · себестоимость и прибыль · утверждение', 'Todos los eventos · socios · coste y beneficio · aprobaciones', 'Tất cả sự kiện · đối tác · giá vốn, lợi nhuận · duyệt quyết toán', 'กิจกรรมทั้งหมด · ทุกพันธมิตร · ต้นทุน & กำไร · การอนุมัติ', 'Semua acara · semua mitra · biaya & keuntungan · persetujuan', '全部活動·全部夥伴·成本與利潤·審核', 'Tous événements · tous partenaires · coûts & profits · validations', 'جميع الفعاليات · جميع الشركاء · التكلفة والربح · الموافقات', 'सभी इवेंट · सभी पार्टनर · लागत और लाभ · अनुमोदन'],
    'erp.role.scopePartner': ['내 모객·잔여석·내 커미션만 표시 (타사 실적·원가 비공개)', 'Only my bookings, seats and commission (no costs or other partners)', '仅显示我的招客、余位与佣金（他人业绩与成本不可见）', '自分の集客・残席・報酬のみ（他社実績・原価は非表示）', 'Только мои брони, места и комиссия (без затрат и других партнёров)', 'Solo mis cupos, plazas y comisión (sin costes ni otros socios)', 'Chỉ khách, chỗ trống và hoa hồng của tôi (ẩn giá vốn, đối thủ)', 'เฉพาะการจอง, ที่นั่ง และค่าคอมมิชชั่นของฉัน (ไม่มีต้นทุนหรือพันธมิตรอื่น)', 'Hanya pemesanan, kursi, dan komisi saya (tanpa biaya atau mitra lain)', '僅我的訂單、座位與佣金（無成本或其他夥伴）', 'Uniquement mes réservations, sièges et commissions (pas de coûts ni autres partenaires)', 'حجوزاتي فقط، المقاعد والعمولة (بدون التكاليف أو شركاء آخرين)', 'केवल मेरी बुकिंग, सीटें और कमीशन (कोई लागत या अन्य पार्टनर नहीं)'],
    'erp.role.scopeSeller': ['내 주문·내 정산만 표시', 'Only my orders and payouts', '仅显示我的订单与结算', '自分の注文・精算のみ表示', 'Только мои заказы и выплаты', 'Solo mis pedidos y liquidaciones', 'Chỉ đơn hàng và quyết toán của tôi', 'เฉพาะคำสั่งซื้อและการจ่ายเงินของฉัน', 'Hanya pesanan dan pembayaran saya', '僅我的訂單與付款', 'Uniquement mes commandes et paiements', 'أوامري وتسوياتي فقط', 'केवल मेरे ऑर्डर और भुगतान'],

    'erp.pin.title': ['본사 관리자 코드', 'HQ admin code', '总部管理员代码', '本部管理者コード', 'Код администратора HQ', 'Código de administrador', 'Mã quản trị HQ', 'รหัสผู้ดูแล HQ', 'Kode admin HQ', '總部管理碼', 'Code admin siège', 'كود إدارة المقر الرئيسي', 'मुख्यालय प्रशासक कोड'],
    'erp.pin.sub': ['본사 보기에는 관리자 코드가 필요합니다.', 'The HQ view needs the admin code.', '总部视图需要管理员代码。', '本部表示には管理者コードが必要です。', 'Для просмотра HQ нужен код администратора.', 'La vista central requiere el código de administrador.', 'Chế độ HQ cần mã quản trị.', 'มุมมอง HQ ต้องใช้รหัสผู้ดูแล', 'Tampilan HQ memerlukan kode admin.', '總部檢視需管理碼。', 'La vue siège nécessite le code admin.', 'عرض المقر الرئيسي يحتاج كود الإدارة.', 'मुख्यालय दृश्य के लिए प्रशासक कोड आवश्यक है।'],
    'erp.pin.ph': ['코드 입력', 'Enter code', '输入代码', 'コードを入力', 'Введите код', 'Introduce el código', 'Nhập mã', 'กรอกรหัส', 'Masukkan kode', '輸入代碼', 'Entrer le code', 'أدخل الكود', 'कोड दर्ज करें'],
    'erp.pin.ok': ['확인', 'Open', '确认', '確認', 'Открыть', 'Abrir', 'Mở', 'เปิด', 'Buka', '開啟', 'Ouvrir', 'فتح', 'खोलें'],
    'erp.pin.cancel': ['취소', 'Cancel', '取消', 'キャンセル', 'Отмена', 'Cancelar', 'Hủy', 'ยกเลิก', 'Batalkan', '取消', 'Annuler', 'إلغاء', 'रद्द करें'],
    'erp.pin.err': ['코드가 맞지 않습니다. 다시 확인해 주세요.', 'That code is not right. Please check it.', '代码不正确，请重新确认。', 'コードが違います。もう一度ご確認ください。', 'Неверный код. Проверьте ещё раз.', 'El código no es correcto. Revísalo.', 'Mã không đúng. Vui lòng kiểm tra lại.', 'รหัสไม่ถูกต้อง กรุณาตรวจสอบ', 'Kode itu salah. Silakan periksa kembali.', '代碼錯誤，請確認。', 'Ce code est incorrect. Veuillez vérifier.', 'الكود غير صحيح. يرجى التحقق.', 'यह कोड सही नहीं है। कृपया जांचें।'],
    'erp.pin.hint': ['시연용 코드 보기', 'Show demo code', '查看演示代码', 'デモ用コードを見る', 'Показать демо-код', 'Ver código demo', 'Xem mã demo', 'แสดงรหัสสาธิต', 'Tampilkan kode demo', '顯示演示代碼', 'Afficher le code démo', 'عرض كود العرض التجريبي', 'डेमो कोड दिखाएं'],
    'erp.pin.hintText': ['관리자 인증 코드 입력', 'Enter the admin authentication code', '输入管理员认证代码', '管理者認証コードを入力', 'Введите код администратора', 'Introduce el código de administrador', 'Nhập mã xác thực quản trị', 'กรอกรหัสยืนยันผู้ดูแล', 'Masukkan kode autentikasi admin', '輸入管理員驗證碼', 'Saisissez le code d’authentification admin', 'أدخل رمز تحقق المسؤول', 'प्रशासक प्रमाणीकरण कोड दर्ज करें'],
    'erp.pin.partnerCode': ['파트너 코드(mta0330)를 넣으면 데모 파트너 목록이 열립니다.', 'Enter the partner code (mta0330) to open the demo partner list.', '输入合作伙伴代码（mta0330）可打开演示伙伴列表。', 'パートナーコード（mta0330）でデモパートナー一覧が開きます。', 'Код партнёра (mta0330) открывает список демо-партнёров.', 'El código de socio (mta0330) abre la lista de socios demo.', 'Mã đối tác (mta0330) mở danh sách đối tác demo.', 'กรอกรหัสพันธมิตร (mta0330) เพื่อเปิดรายชื่อพันธมิตรสาธิต', 'Masukkan kode mitra (mta0330) untuk membuka daftar mitra demo.', '輸入夥伴代碼（mta0330）以開啟演示夥伴列表。', 'Entrez le code partenaire (mta0330) pour ouvrir la liste des partenaires démo.', 'أدخل كود الشريك (mta0330) لفتح قائمة الشركاء التجريبية.', 'डेमो पार्टनर सूची खोलने के लिए पार्टनर कोड (mta0330) दर्ज करें।'],
    'erp.picker.title': ['데모 파트너 선택', 'Choose a demo partner', '选择演示伙伴', 'デモパートナーを選択', 'Выберите демо-партнёра', 'Elige un socio demo', 'Chọn đối tác demo', 'เลือกพันธมิตรสาธิต', 'Pilih mitra demo', '選擇演示夥伴', 'Choisir un partenaire démo', 'اختر شريكاً تجريبياً', 'एक डेमो पार्टनर चुनें'],
    'erp.picker.sub': ['실서비스에서는 파트너 코드(mta0330)로 본인 계정만 열립니다.', 'In production the partner code (mta0330) opens only your own account.', '正式服务中，合作伙伴代码（mta0330）只打开本人账户。', '本番ではパートナーコード（mta0330）で本人アカウントのみ開きます。', 'В рабочей версии код партнёра (mta0330) открывает только свой кабинет.', 'En producción, el código de socio (mta0330) abre solo su cuenta.', 'Khi chạy thật, mã đối tác (mta0330) chỉ mở tài khoản của chính họ.', 'ในระบบจริง รหัสพันธมิตร (mta0330) เปิดบัญชีของคุณเท่านั้น', 'Dalam produksi, kode mitra (mta0330) hanya membuka akun Anda sendiri.', '正式環境中，夥伴代碼（mta0330）僅開啟您自己的帳號。', 'En production, le code partenaire (mta0330) ouvre uniquement votre propre compte.', 'في الإنتاج، كود الشريك (mta0330) يفتح حسابك فقط.', 'प्रोडक्शन में पार्टनर कोड (mta0330) केवल आपका अपना खाता खोलता है।'],
    'erp.picker.travel': ['여행 파트너 (현지여행사)', 'Travel partners (local agencies)', '旅游伙伴（地接社）', '旅行パートナー（現地旅行社）', 'Турпартнёры (местные агентства)', 'Socios de viaje (agencias locales)', 'Đối tác du lịch (công ty địa phương)', 'พันธมิตรท่องเที่ยว (เอเจนซี่ท้องถิ่น)', 'Mitra perjalanan (agen lokal)', '旅遊夥伴（當地代理）', 'Partenaires voyage (agences locales)', 'شركاء السفر (الوكالات المحلية)', 'ट्रैवल पार्टनर (स्थानीय एजेंसियां)'],
    'erp.picker.mk': ['MK 쇼핑 셀러', 'MK Shopping sellers', 'MK 购物卖家', 'MKショッピングセラー', 'Продавцы MK Shopping', 'Vendedores MK Shopping', 'Người bán MK Shopping', 'ผู้ขาย MK Shopping', 'Penjual Belanja MK', 'MK購物銷售員', 'Vendeurs MK Shopping', 'بائعو تسوق MK', 'MK शॉपिंग विक्रेता'],
    'erp.picker.note': ['선택하면 그 파트너·셀러의 모객·정산만 보입니다. 언제든 본인 코드로 되돌릴 수 있습니다.', 'Pick one to see only that partner’s bookings and payouts. Switch back with the admin code anytime.', '选择后仅显示该伙伴的招客与结算，可随时用管理员代码切回。', '選ぶとその提携先の集客・精算だけを表示。管理者コードでいつでも戻せます。', 'Покажет только брони и выплаты выбранного партнёра. Вернуться можно по коду администратора.', 'Verá solo los cupos y pagos de ese socio. Vuelva con el código de administrador.', 'Chỉ hiện khách và quyết toán của đối tác đó. Quay lại bằng mã quản trị.', 'เลือกหนึ่งเพื่อดูเฉพาะการจองและการจ่ายเงินของพันธมิตรรายนั้น สลับกลับด้วยรหัสผู้ดูแลได้ทุกเมื่อ', 'Pilih satu untuk melihat hanya pemesanan dan pembayaran mitra itu. Kembali kapan saja dengan kode admin.', '選擇一個合作夥伴以查看該夥伴的訂單與付款紀錄。隨時使用管理碼切換回來。', 'Choisissez-en un pour voir uniquement les réservations et paiements de ce partenaire. Revenez à la vue admin avec le code admin à tout moment.', 'اختر واحداً لعرض حجوزات وتسويات ذلك الشريك فقط. يمكنك العودة باستخدام كود الإدارة في أي وقت.', 'केवल उस पार्टनर की बुकिंग और भुगतान देखने के लिए चुनें। कभी भी प्रशासक कोड से वापस स्विच करें।'],
    'erp.picker.events': ['행사 {n}개', '{n} events', '{n} 个活动', 'イベント {n}件', 'Событий: {n}', '{n} eventos', '{n} sự kiện', '{n} กิจกรรม', '{n} acara', '{n} 場活動', '{n} événements', '‏{n} فعاليات', '{n} कार्यक्रम'],
    'erp.picker.orders': ['주문 {n}건', '{n} orders', '{n} 笔订单', '注文 {n}件', 'Заказов: {n}', '{n} pedidos', '{n} đơn', '{n} คำสั่งซื้อ', '{n} pesanan', '{n} 筆訂單', '{n} commandes', '‏{n} طلبات', '{n} ऑर्डर'],

    'erp.f.all': ['전체', 'All', '全部', 'すべて', 'Все', 'Todos', 'Tất cả', 'ทั้งหมด', 'Semua', '全部', 'Tous', 'الكل', 'सभी'],
    'erp.f.domestic': ['국내', 'Domestic', '国内', '国内', 'По Корее', 'Nacional', 'Nội địa', 'ในประเทศ', 'Domestik', '國內', 'National', 'محلي', 'घरेलू'],
    'erp.f.overseas': ['해외', 'Overseas', '海外', '海外', 'За рубеж', 'Exterior', 'Nước ngoài', 'ต่างประเทศ', 'Luar negeri', '海外', 'À l’étranger', 'خارج البلاد', 'विदेश'],
    'erp.f.region': ['지역·국가', 'Region', '地区·国家', '地域・国', 'Регион', 'Región', 'Khu vực', 'ภูมิภาค', 'Wilayah', '地區', 'Région', 'المنطقة', 'क्षेत्र'],
    'erp.f.regionAll': ['전체 지역', 'All regions', '全部地区', '全地域', 'Все регионы', 'Todas las regiones', 'Tất cả khu vực', 'ทุกภูมิภาค', 'Semua wilayah', '所有地區', 'Toutes les régions', 'جميع المناطق', 'सभी क्षेत्र'],
    'erp.f.partner': ['담당 파트너', 'Partner', '负责伙伴', '担当パートナー', 'Партнёр', 'Socio', 'Đối tác', 'พันธมิตร', 'Mitra', '合作夥伴', 'Partenaire', 'شريك', 'साझेदार'],
    'erp.f.partnerAll': ['전체 파트너', 'All partners', '全部伙伴', '全パートナー', 'Все партнёры', 'Todos los socios', 'Tất cả đối tác', 'ทุกพันธมิตร', 'Semua mitra', '所有合作夥伴', 'Tous les partenaires', 'جميع الشركاء', 'सभी साझेदार'],
    'erp.f.catAll': ['전체', 'All', '全部', 'すべて', 'Все', 'Todos', 'Tất cả', 'ทั้งหมด', 'Semua', '全部', 'Tous', 'الكل', 'सभी'],
    'erp.f.catDomestic': ['국내유통', 'Korea retail', '国内流通', '国内流通', 'Ритейл в Корее', 'Retail Corea', 'Bán lẻ Hàn', 'ค้าปลีกเกาหลี', 'Ritel Korea', '韓國零售', 'Vente au détail en Corée', 'تجزئة كوريا', 'कोरिया रिटेल'],
    'erp.f.catDirect': ['해외직구', 'Direct import', '海外直购', '海外直購入', 'Прямой импорт', 'Compra directa', 'Mua trực tiếp', 'นำเข้าโดยตรง', 'Impor langsung', '直接進口', 'Importation directe', 'استيراد مباشر', 'प्रत्यक्ष आयात'],
    'erp.f.catTrade': ['수출입', 'Export & import', '进出口', '輸出入', 'Экспорт/импорт', 'Exportación', 'Xuất nhập khẩu', 'ส่งออกและนำเข้า', 'Ekspor & impor', '出口與進口', 'Export & import', 'تصدير واستيراد', 'निर्यात और आयात'],
    'erp.f.seller': ['셀러', 'Seller', '卖家', 'セラー', 'Продавец', 'Vendedor', 'Người bán', 'ผู้ขาย', 'Penjual', '銷售員', 'Vendeur', 'البائع', 'विक्रेता'],
    'erp.f.sellerAll': ['전체 셀러', 'All sellers', '全部卖家', '全セラー', 'Все продавцы', 'Todos los vendedores', 'Tất cả người bán', 'ผู้ขายทั้งหมด', 'Semua penjual', '所有賣家', 'Tous les vendeurs', 'جميع البائعين', 'सभी विक्रेता'],
    'erp.f.reset': ['초기화', 'Reset', '重置', 'リセット', 'Сброс', 'Restablecer', 'Đặt lại', 'รีเซ็ต', 'Atur ulang', '重設', 'Réinitialiser', 'إعادة تعيين', 'रीसेट करें'],
    'erp.f.count': ['{n}건', '{n} items', '{n} 项', '{n}件', '{n} шт.', '{n} reg.', '{n} mục', '{n} รายการ', '{n} item', '{n} 項', '{n} articles', '{n} عناصر', '{n} आइटम'],

    'erp.k.sales': ['총 매출(계약)', 'Contract sales', '合同销售额', '契約売上', 'Продажи по договорам', 'Ventas contratadas', 'Doanh thu hợp đồng', 'ขายตามสัญญา', 'Penjualan kontrak', '合約銷售', 'Ventes sous contrat', 'مبيعات تعاقدية', 'अनुबंध बिक्री'],
    'erp.k.paid': ['입금액', 'Collected', '已收款', '入金額', 'Поступило', 'Cobrado', 'Đã thu', 'เก็บเงินแล้ว', 'Terkumpul', '已收款', 'Collecté', 'تم التحصيل', 'संग्रहित'],
    'erp.k.cost': ['수배지출(원가)', 'Supplier cost', '采购支出（成本）', '手配支出（原価）', 'Затраты на поставщиков', 'Coste proveedor', 'Chi phí nhà cung cấp', 'ต้นทุนผู้จัดหา', 'Biaya pemasok', '供應商成本', 'Coût fournisseur', 'تكلفة المورد', 'आपूर्तिकर्ता लागत'],
    'erp.k.due': ['미수금', 'Outstanding', '未收款', '未収金', 'Дебиторка', 'Pendiente de cobro', 'Còn phải thu', 'ค้างชำระ', 'Tertunggak', '未結款', 'Impayé', 'المستحقات', 'बकाया'],
    'erp.k.profit': ['예상 순이익', 'Expected profit', '预计净利润', '予想純利益', 'Ожидаемая прибыль', 'Beneficio previsto', 'Lợi nhuận dự kiến', 'กำไรคาดการณ์', 'Keuntungan yang diharapkan', '預期利潤', 'Profit attendu', 'الربح المتوقع', 'अपेक्षित लाभ'],
    'erp.k.comm': ['파트너 커미션', 'Partner commission', '伙伴佣金', 'パートナー報酬', 'Комиссия партнёров', 'Comisión de socios', 'Hoa hồng đối tác', 'ค่าคอมมิชชั่นพันธมิตร', 'Komisi mitra', '合作夥伴佣金', 'Commission partenaire', 'عمولة الشريك', 'साझेदार कमीशन'],
    'erp.k.paidRate': ['입금률 {n}%', '{n}% collected', '收款率 {n}%', '入金率 {n}%', 'Оплачено {n}%', '{n}% cobrado', 'Đã thu {n}%', 'เก็บเงิน {n}%', '{n}% terkumpul', '{n}% 已收款', '{n}% collecté', 'تم التحصيل {n}%', '{n}% संग्रहित'],
    'erp.k.margin': ['마진 {n}%', '{n}% margin', '利润率 {n}%', 'マージン {n}%', 'Маржа {n}%', 'Margen {n}%', 'Biên {n}%', 'กำไร {n}%', '{n}% margin', '{n}% 利潤率', '{n}% marge', 'هامش {n}%', '{n}% मार्जिन'],
    'erp.k.myConf': ['내 모객 확정', 'My confirmed', '我的确认人数', '自分の確定数', 'Мои подтверждённые', 'Mis confirmados', 'Khách đã chốt', 'ยืนยันของฉัน', 'Konfirmasi saya', '我的已確認', 'Mes confirmés', 'تأكيداتي', 'मेरी पुष्टि'],
    'erp.k.myLeft': ['내 잔여석', 'My seats left', '我的余位', '自分の残席', 'Мои свободные места', 'Mis plazas libres', 'Chỗ còn lại', 'ที่นั่งเหลือของฉัน', 'Kursi saya tersisa', '我的剩餘座位', 'Mes places restantes', 'مقاعدي المتبقية', 'मेरी बची सीटें'],
    'erp.k.myComm': ['내 커미션(예정)', 'My commission (due)', '我的佣金（预计）', '自分の報酬（予定）', 'Моя комиссия (ожид.)', 'Mi comisión (prevista)', 'Hoa hồng của tôi (dự kiến)', 'ค่าคอมมิชชั่นของฉัน (ถึงกำหนด)', 'Komisi saya (jatuh tempo)', '我的應付佣金', 'Ma commission (due)', 'عمولتي (المستحقة)', 'मेरा कमीशन (देय)'],
    'erp.k.mySettled': ['정산 완료', 'Paid out', '已结算', '精算済み', 'Выплачено', 'Liquidado', 'Đã quyết toán', 'จ่ายเงินแล้ว', 'Sudah dibayar', '已撥款', 'Payé', 'تم الدفع', 'भुगतान किया गया'],
    'erp.k.myEvents': ['내 행사', 'My events', '我的活动', '自分のイベント', 'Мои события', 'Mis eventos', 'Sự kiện của tôi', 'กิจกรรมของฉัน', 'Acara saya', '我的活動', 'Mes événements', 'فعالياتي', 'मेरे कार्यक्रम'],
    'erp.k.names': ['{n}명', '{n} pax', '{n} 人', '{n}名', '{n} чел.', '{n} pers.', '{n} khách', '{n} ท่าน', '{n} orang', '{n} 人', '{n} pers', '{n} أشخاص', '{n} यात्री'],

    'erp.board.title': ['모객 현황판', 'Booking board', '招客看板', '集客ボード', 'Доска броней', 'Tablero de cupos', 'Bảng khách', 'บอร์ดการจอง', 'Papan pemesanan', '訂單看板', 'Tableau de réservation', 'لوحة الحجز', 'बुकिंग बोर्ड'],
    'erp.board.sub': ['목표 대비 확정·대기·잔여석 · 카드에서 바로 ±1', 'Target vs confirmed, waiting and seats left — ±1 right on the card', '目标对比确认、候补与余位 · 卡片上直接 ±1', '目標に対する確定・キャンセル待ち・残席 · カードで±1', 'Цель, подтверждено, лист ожидания and свободные места — ±1 на карточке', 'Objetivo frente a confirmados, en espera y plazas — ±1 en la tarjeta', 'Mục tiêu, đã chốt, chờ và chỗ trống — ±1 ngay trên thẻ', 'เป้าหมาย เทียบกับ ยืนยัน รอ และที่นั่งเหลือ — ±1 แสดงบนการ์ด', 'Target vs konfirmasi, menunggu dan kursi tersisa — ±1 tepat di kartu', '目標與已確認、等待及剩餘座位 — ±1 直接顯示於卡片上', 'Objectif vs confirmé, en attente et places restantes — ±1 directement sur la carte', 'الهدف مقابل المؤكد، والانتظار، والمقاعد المتبقية — ±1 على البطاقة', 'लक्ष्य बनाम पुष्टि, प्रतीक्षा और बची सीटें — कार्ड पर ±1 सही'],
    'erp.board.target': ['목표', 'Target', '目标', '目標', 'Цель', 'Objetivo', 'Mục tiêu', 'เป้าหมาย', 'Target', '目標', 'Objectif', 'الهدف', 'लक्ष्य'],
    'erp.board.conf': ['확정', 'Confirmed', '确认', '確定', 'Подтв.', 'Confirmado', 'Đã chốt', 'ยืนยันแล้ว', 'Dikonfirmasi', '已確認', 'Confirmé', 'مؤكد', 'पुष्ट'],
    'erp.board.wait': ['대기', 'Waiting', '候补', 'キャンセル待ち', 'Ожидание', 'En espera', 'Chờ', 'รอ', 'Menunggu', '等待中', 'En attente', 'في الانتظار', 'प्रतीक्षा कर रहा है'],
    'erp.board.cancel': ['취소', 'Cancelled', '取消', '取消', 'Отмена', 'Cancelado', 'Đã hủy', 'ยกเลิกแล้ว', 'Dibatalkan', '已取消', 'Annulé', 'ملغى', 'रद्द किया गया'],
    'erp.board.left': ['잔여석', 'Seats left', '余位', '残席', 'Свободно', 'Plazas', 'Còn lại', 'ที่นั่งเหลือ', 'Kursi tersisa', '剩餘座位', 'Places restantes', 'المقاعد المتبقية', 'बची सीटें'],
    'erp.board.rate': ['모객률 {n}%', '{n}% filled', '招客率 {n}%', '集客率 {n}%', 'Заполнено {n}%', 'Ocupado {n}%', 'Lấp đầy {n}%', 'เต็ม {n}%', '{n}% terisi', '{n}% 滿額', '{n}% rempli', 'مملوء {n}%', '{n}% भरा'],
    'erp.badge.ready': ['출발 확정', 'Departure confirmed', '出发已确认', '出発確定', 'Выезд подтверждён', 'Salida confirmada', 'Đã chốt khởi hành', 'ยืนยันการเดินทาง', 'Keberangkatan dikonfirmasi', '出發已確認', 'Départ confirmé', 'المغادرة مؤكدة', 'प्रस्थान पुष्टि'],
    'erp.badge.collecting': ['모객중', 'Collecting', '招客中', '集客中', 'Набор', 'Captando', 'Đang nhận khách', 'กำลังเก็บเงิน', 'Mengumpulkan', '收款中', 'Collecte en cours', 'جارٍ التحصيل', 'संग्रह कर रहा है'],
    'erp.room.twin': ['트윈', 'Twin', '双床', 'ツイン', 'Твин', 'Doble twin', 'Twin', 'เตียงคู่', 'Twin', '雙床房', 'Twin', 'توأم', 'ट्विन'],
    'erp.room.double': ['더블', 'Double', '大床', 'ダブル', 'Дабл', 'Doble', 'Double', 'เตียงใหญ่', 'Double', '雙人房', 'Double', 'مزدوج', 'डबल'],
    'erp.room.single': ['싱글', 'Single', '单人间', 'シングル', 'Сингл', 'Individual', 'Single', 'เตียงเดี่ยว', 'Single', '單人房', 'Simple', 'فردي', 'सिंगल'],
    'erp.room.day': ['당일 · 룸 없음', 'Day trip · no rooms', '当日往返 · 无住宿', '日帰り・ルームなし', '1 день · без ночёвки', 'Un día · sin hotel', 'Trong ngày · không phòng', 'ทริปวันเดียว · ไม่มีห้องพัก', 'Perjalanan sehari · tanpa kamar', '一日遊 · 無住宿', 'Excursion d\'une journée · sans chambre', 'رحلة يومية · بدون غرف', 'दिवसीय यात्रा · कोई कमरे नहीं'],
    'erp.room.title': ['룸 배정', 'Rooms', '房间分配', 'ルーム割当', 'Размещение', 'Habitaciones', 'Phân phòng', 'ห้องพัก', 'Kamar', '房間', 'Chambres', 'الغرف', 'कमरे'],
    'erp.ev.add': ['1명 추가', 'Add one', '增加1人', '1名追加', 'Добавить 1', 'Añadir 1', 'Thêm 1', 'เพิ่มหนึ่ง', 'Tambah satu', '新增一筆', 'Ajouter un', 'أضف واحد', 'एक जोड़ें'],
    'erp.ev.sub': ['1명 취소', 'Remove one', '减少1人', '1名取消', 'Убрать 1', 'Quitar 1', 'Bớt 1', 'ลบหนึ่ง', 'Hapus satu', '移除一筆', 'Retirer un', 'أزل واحد', 'एक हटाएं'],
    'erp.ev.detail': ['상세', 'Detail', '详情', '詳細', 'Детали', 'Detalle', 'Chi tiết', 'รายละเอียด', 'Detail', '詳細', 'Détail', 'تفاصيل', 'विवरण'],
    'erp.ev.dep': ['출발 {d}', 'Departs {d}', '出发 {d}', '出発 {d}', 'Выезд {d}', 'Salida {d}', 'Khởi hành {d}', 'ออกเดินทาง {d}', 'Berangkat {d}', '{d} 出發', 'Départ le {d}', 'يغادر {d}', '{d} प्रस्थान'],
    'erp.ev.day': ['D-{n}', 'D-{n}', 'D-{n}', 'D-{n}', 'D-{n}', 'D-{n}', 'D-{n}', 'D-{n}', 'D-{n}', '距離出發日還有 {n} 天', 'J-{n}', 'D-{n}', 'डी-{n}'],
    'erp.ev.today': ['오늘 출발', 'Departs today', '今天出发', '本日出発', 'Выезд сегодня', 'Sale hoy', 'Khởi hành hôm nay', 'ออกเดินทางวันนี้', 'Berangkat hari ini', '今日出發', 'Départ aujourd\'hui', 'يغادر اليوم', 'आज प्रस्थान'],
    'erp.ev.past': ['출발 완료', 'Departed', '已出发', '出発済み', 'Выехал', 'Salido', 'Đã khởi hành', 'ออกเดินทางแล้ว', 'Sudah berangkat', '已出發', 'Départ effectué', 'غادر', 'प्रस्थान कर चुका'],
    'erp.ev.commShort': ['내 커미션 {v}', 'My commission {v}', '我的佣金 {v}', '自分の報酬 {v}', 'Моя комиссия {v}', 'Mi comisión {v}', 'Hoa hồng {v}', 'ค่าคอมมิชชั่นของฉัน {v}', 'Komisi saya {v}', '我的佣金 {v}', 'Ma commission {v}', 'عمولتي {v}', 'मेरा कमीशन {v}'],
    'erp.ev.paidLine': ['입금 {p} · 미수 {d}', 'Collected {p} · due {d}', '已收 {p} · 未收 {d}', '入金 {p} · 未収 {d}', 'Поступило {p} · долг {d}', 'Cobrado {p} · pendiente {d}', 'Đã thu {p} · còn {d}', 'เก็บเงิน {p} · ค้างชำระ {d}', 'Terkumpul {p} · jatuh tempo {d}', '已收 {p} · 應付 {d}', 'Collecté {p} · dû {d}', 'تم التحصيل {p} · المستحق {d}', 'संग्रहित {p} · देय {d}'],
    'erp.empty': ['조건에 맞는 행사가 없습니다.', 'No events match this filter.', '没有符合条件的活动。', '条件に合うイベントがありません。', 'Нет событий по этому фильтру.', 'No hay eventos con este filtro.', 'Không có sự kiện phù hợp.', 'ไม่มีเหตุการณ์ตรงกับตัวกรองนี้', 'Tidak ada acara yang cocok dengan filter ini.', '無符合此篩選條件的活動。', 'Aucun événement ne correspond à ce filtre.', 'لا توجد فعاليات تطابق هذا الفلتر.', 'इस फ़िल्टर से कोई कार्यक्रम मेल नहीं खाता।'],
    'erp.emptyMK': ['조건에 맞는 주문이 없습니다.', 'No orders match this filter.', '没有符合条件的订单。', '条件に合う注文がありません。', 'Нет заказов по этому фильтру.', 'No hay pedidos con este filtro.', 'Không có đơn phù hợp.', 'ไม่มีคำสั่งซื้อที่ตรงกับตัวกรองนี้', 'Tidak ada pesanan yang cocok dengan filter ini.', '無符合此篩選條件的訂單。', 'Aucune commande ne correspond à ce filtre.', 'لا توجد طلبات تطابق هذا الفلتر.', 'इस फ़िल्टर से कोई ऑर्डर मेल नहीं खाता।'],
    'erp.noTravel': ['MK 셀러 계정에는 여행 ERP 장부가 없습니다. 파트너 보기로 전환해 보세요.', 'An MK seller account has no travel ledger. Switch to a travel partner.', 'MK 卖家账户没有旅行 ERP 账本，请切换到旅游伙伴。', 'MKセラーには旅行ERPの台帳がありません。旅行パートナーに切り替えてください。', 'У продавца MK нет книги туров. Переключитесь на турпартнёра.', 'Una cuenta de vendedor MK no tiene libro de viajes. Cambie a socio de viajes.', 'Tài khoản người bán MK không có sổ tour. Chuyển sang đối tác du lịch.', 'บัญชีผู้ขาย MK ไม่มีสมุดบัญชีท่องเที่ยว กรุณาเปลี่ยนเป็นพันธมิตรท่องเที่ยว', 'Akun penjual MK tidak memiliki buku perjalanan. Beralih ke mitra perjalanan.', 'MK 賣家帳號無旅遊帳本。切換至旅遊夥伴。', 'Un compte vendeur MK n\'a pas de registre de voyage. Passez à un partenaire voyage.', 'حساب بائع MK لا يحتوي على سجل سفر. الرجاء التحويل إلى شريك سفر.', 'MK विक्रेता खाते में कोई यात्रा खाता नहीं है। यात्रा साझेदार में स्विच करें।'],
    'erp.noMK': ['여행 파트너 계정에는 MK 쇼핑 정산이 없습니다. 셀러 보기로 전환해 보세요.', 'A travel partner has no MK Shopping payouts. Switch to a seller.', '旅游伙伴账户没有 MK 购物结算，请切换到卖家。', '旅行パートナーにはMKショッピング精算がありません。セラーに切り替えてください。', 'У турпартнёра нет выплат MK Shopping. Переключитесь на продавца.', 'Un socio de viajes no tiene liquidaciones MK. Cambie a vendedor.', 'Đối tác du lịch không có quyết toán MK. Chuyển sang người bán.', 'พันธมิตรท่องเที่ยวไม่มีการจ่ายเงินจาก MK Shopping สลับไปยังผู้ขาย', 'Mitra perjalanan tidak memiliki pembayaran MK Shopping. Beralih ke penjual.', '旅遊夥伴無 MK 購物付款。切換至賣家。', 'Un partenaire de voyage n\'a pas de paiements MK Shopping. Passez à un vendeur.', 'شريك السفر لا يملك مدفوعات MK للتسوق. انتقل إلى بائع.', 'एक ट्रैवल पार्टनर के पास MK शॉपिंग भुगतान नहीं हैं। विक्रेता में स्विच करें।'],

    'erp.tv.dash': ['월별 예약현황', 'Bookings by month', '按月预订', '月別予約状況', 'Брони по месяцам', 'Reservas por mes', 'Đặt chỗ theo tháng', 'การจองตามเดือน', 'Pemesanan per bulan', '每月訂單', 'Réservations par mois', 'الحجوزات حسب الشهر', 'महीनावार बुकिंग'],
    'erp.tv.board': ['행사·모객 현황판', 'Event board', '活动看板', 'イベントボード', 'Доска событий', 'Tablero de eventos', 'Bảng sự kiện', 'บอร์ดกิจกรรม', 'Papan acara', '活動公告欄', 'Tableau des événements', 'لوحة الفعاليات', 'इवेंट बोर्ड'],
    'erp.dash.title': ['월별 · 날짜별 · 국가·지역별 예약현황', 'Bookings by month, date, country and region', '按月份、日期、国家与地区查看预订', '月別・日付別・国・地域別の予約状況', 'Брони по месяцам, датам, странам и регионам', 'Reservas por mes, fecha, país y región', 'Đặt chỗ theo tháng, ngày, quốc gia, khu vực', 'การจองตามเดือน วันที่ ประเทศ และภูมิภาค', 'Pemesanan berdasarkan bulan, tanggal, negara, dan wilayah', '按月、日期、國家及地區訂單', 'Réservations par mois, date, pays et région', 'الحجوزات حسب الشهر، التاريخ، البلد والمنطقة', 'महीना, तारीख, देश और क्षेत्र के अनुसार बुकिंग'],
    'erp.dash.sub': ['최고 관리자 전사 통합 뷰 — 월을 고르면 국가·지역별 모객·확정·매출이 한눈에 들어옵니다.', 'HQ company-wide view — pick a month and see bookings, confirmed departures and sales by country and region at a glance.', '总部全公司视图：选择月份即可一目了然地查看各国与各地区的招客、确认出团与销售额。', '本部・全社統合ビュー。月を選ぶと国・地域別の集客・確定・売上が一目で分かります。', 'Сводный вид HQ: выберите месяц и увидите брони, подтверждённые выезды и продажи по странам и регионам.', 'Vista central de toda la empresa: elige un mes y verás cupos, salidas confirmadas y ventas por país y región.', 'Chế độ tổng hợp HQ: chọn tháng để xem khách, chuyến đã chốt và doanh thu theo quốc gia, khu vực.', 'มุมมองทั่วบริษัทที่สำนักงานใหญ่ — เลือกเดือนและดูการจอง การออกเดินทางที่ยืนยันแล้ว และยอดขายตามประเทศและภูมิภาคได้ทันที', 'Tampilan perusahaan HQ — pilih bulan dan lihat pemesanan, keberangkatan yang dikonfirmasi, dan penjualan berdasarkan negara dan wilayah secara sekilas.', '總公司全覽 — 選擇月份，一目瞭然各國家及地區訂單、確認出發與銷售。', 'Vue globale du siège — choisissez un mois et voyez les réservations, départs confirmés et ventes par pays et région en un coup d\'œil.', 'عرض شامل للشركة في المقر الرئيسي — اختر شهراً وشاهد الحجوزات، المغادرات المؤكدة والمبيعات حسب البلد والمنطقة بنظرة واحدة.', 'मुख्यालय कंपनी-व्यापी दृश्य — एक महीना चुनें और देश व क्षेत्र के अनुसार बुकिंग, पुष्टि की गई प्रस्थान और बिक्री एक नजर में देखें।'],
    'erp.dash.subPartner': ['내 담당 행사의 월별·국가·지역 예약현황만 표시됩니다. 전사 통합 매출·마진은 보이지 않습니다.', 'Only your own events appear, by month, country and region. Company-wide sales and margins stay hidden.', '仅显示本人负责活动的月度、国家与地区预订，全公司销售额与毛利不可见。', 'ご担当イベントの月別・国・地域別の予約状況のみ表示され、全社の売上・マージンは表示されません。', 'Показаны только ваши события по месяцам, странам и регионам. Общие продажи и маржа скрыты.', 'Solo aparecen tus eventos por mes, país y región. Las ventas y márgenes de toda la empresa quedan ocultos.', 'Chỉ hiện sự kiện của bạn theo tháng, quốc gia, khu vực. Doanh thu và biên toàn công ty được ẩn.', 'แสดงเฉพาะกิจกรรมของคุณเองตามเดือน ประเทศ และภูมิภาค ยอดขายและกำไรทั่วบริษัทจะถูกซ่อนไว้', 'Hanya acara Anda sendiri yang muncul, berdasarkan bulan, negara, dan wilayah. Penjualan dan margin perusahaan tetap tersembunyi.', '僅顯示您的活動，依月、國家及地區分類。公司整體銷售與利潤隱藏。', 'Seuls vos événements apparaissent, par mois, pays et région. Les ventes et marges globales restent cachées.', 'تظهر فعالياتك فقط، حسب الشهر، البلد والمنطقة. تبقى مبيعات وهوامش الشركة مخفية.', 'केवल आपके अपने इवेंट दिखाई देते हैं, महीने, देश और क्षेत्र के अनुसार। कंपनी-व्यापी बिक्री और मार्जिन छुपाए रहते हैं।'],
    'erp.dash.admin': ['🔐 최고 관리자 전용 · 전사 통합', '🔐 Company-wide · HQ admin', '🔐 仅最高管理员 · 全公司', '🔐 最高管理者専用・全社', '🔐 Только HQ-администратор · вся компания', '🔐 Solo administrador central · toda la empresa', '🔐 Chỉ quản trị cấp cao · toàn công ty', '🔐 ทั่วบริษัท · ผู้ดูแล HQ', '🔐 Seluruh perusahaan · Admin HQ', '🔐 公司全覽 · 總公司管理', '🔐 Vue globale · Admin siège', '🔐 شامل الشركة · إدارة المقر الرئيسي', '🔐 कंपनी-व्यापी · मुख्यालय एडमिन'],
    'erp.dash.partner': ['👤 {name} 담당 행사만', '👤 {name} — own events only', '👤 仅 {name} 负责的活动', '👤 {name} 担当イベントのみ', '👤 Только события {name}', '👤 Solo eventos de {name}', '👤 Chỉ sự kiện của {name}', '👤 {name} — เฉพาะกิจกรรมของตัวเอง', '👤 {name} — hanya acara sendiri', '👤 {name} — 僅限個人活動', '👤 {name} — événements personnels uniquement', '👤 {name} — فعاليات خاصة فقط', '👤 {name} — केवल अपने इवेंट'],
    'erp.dash.lock': ['전사 통합 매출·마진과 타 파트너 실적은 최고 관리자 보기에서만 표시됩니다.', 'Company-wide sales, margins and other partners are shown only in the HQ admin view.', '全公司销售额、毛利与其他伙伴业绩仅在最高管理员视图中显示。', '全社の売上・マージン・他パートナー実績は最高管理者表示でのみ表示されます。', 'Общие продажи, маржа и другие партнёры видны только в режиме HQ-администратора.', 'Las ventas globales, márgenes y otros socios solo se ven en la vista de administrador central.', 'Doanh thu, biên và đối tác khác chỉ hiển thị ở chế độ quản trị cấp cao.', 'ยอดขาย กำไร และพันธมิตรอื่นๆ ทั่วบริษัทจะแสดงเฉพาะในมุมมองผู้ดูแล HQ เท่านั้น', 'Penjualan perusahaan, margin, dan mitra lain hanya ditampilkan di tampilan admin HQ.', '公司全覽銷售、利潤及其他夥伴僅於總公司管理頁面顯示。', 'Les ventes, marges et autres partenaires sont visibles uniquement dans la vue admin siège.', 'تُعرض مبيعات وهوامش الشركة وشركاء آخرون فقط في عرض إدارة المقر الرئيسي.', 'कंपनी-व्यापी बिक्री, मार्जिन और अन्य पार्टनर केवल मुख्यालय एडमिन दृश्य में दिखते हैं।'],
    'erp.mo.all': ['전체 기간', 'All months', '全部月份', '全期間', 'Все месяцы', 'Todos los meses', 'Tất cả tháng', 'ทุกเดือน', 'Semua bulan', '所有月份', 'Tous les mois', 'كل الشهور', 'सभी महीने'],
    'erp.mo.prev': ['이전 달', 'Previous month', '上个月', '前月', 'Предыдущий месяц', 'Mes anterior', 'Tháng trước', 'เดือนก่อนหน้า', 'Bulan sebelumnya', '上個月', 'Mois précédent', 'الشهر السابق', 'पिछला महीना'],
    'erp.mo.next': ['다음 달', 'Next month', '下个月', '翌月', 'Следующий месяц', 'Mes siguiente', 'Tháng sau', 'เดือนถัดไป', 'Bulan berikutnya', '下個月', 'Mois suivant', 'الشهر التالي', 'अगला महीना'],
    'erp.cty.all': ['전체 국가', 'All countries', '全部国家', 'すべての国', 'Все страны', 'Todos los países', 'Tất cả quốc gia', 'ทุกประเทศ', 'Semua negara', '所有國家', 'Tous les pays', 'كل الدول', 'सभी देश'],
    'erp.cty.title': ['국가별 집계', 'By country', '按国家汇总', '国別集計', 'По странам', 'Por país', 'Theo quốc gia', 'ตามประเทศ', 'Berdasarkan negara', '按國家', 'Par pays', 'حسب البلد', 'देश के अनुसार'],
    'erp.cty.hint': ['국가를 누르면 그 나라의 지역별 집계와 날짜별 예약만 보입니다.', 'Tap a country to see only its regions and dates.', '点击国家即可只看该国的地区汇总与日期预订。', '国を選ぶとその国の地域別集計と日付別予約だけを表示します。', 'Нажмите страну — останутся только её регионы и даты.', 'Toca un país para ver solo sus regiones y fechas.', 'Nhấn quốc gia để chỉ xem khu vực và ngày của nước đó.', 'แตะประเทศเพื่อดูเฉพาะภูมิภาคและวันที่ของประเทศนั้น', 'Ketuk sebuah negara untuk melihat hanya wilayah dan tanggalnya.', '點選國家查看該國地區與日期。', 'Touchez un pays pour voir uniquement ses régions et dates.', 'اضغط على بلد لرؤية مناطقه وتواريخه فقط.', 'केवल उसके क्षेत्र और तारीखें देखने के लिए किसी देश पर टैप करें।'],
    'erp.rg.title': ['지역별 집계', 'By region', '按地区汇总', '地域別集計', 'По регионам', 'Por región', 'Theo khu vực', 'ตามภูมิภาค', 'Berdasarkan wilayah', '按地區', 'Par région', 'حسب المنطقة', 'क्षेत्र के अनुसार'],
    'erp.dl.title': ['날짜별 예약현황', 'Bookings by date', '按日期预订', '日付別予約状況', 'Брони по датам', 'Reservas por fecha', 'Đặt chỗ theo ngày', 'การจองตามวันที่', 'Pemesanan berdasarkan tanggal', '按日期訂單', 'Réservations par date', 'الحجوزات حسب التاريخ', 'तारीख के अनुसार बुकिंग'],
    'erp.dl.sub': ['출발일 오름차순 · 행을 누르면 모객·입출금 상세', 'Earliest departure first · tap a row for bookings and cash', '按出发日期排序 · 点击行查看招客与收支', '出発日順 · 行をタップで集客・入出金の詳細', 'По дате выезда · нажмите строку для деталей', 'Por fecha de salida · toca una fila para ver el detalle', 'Theo ngày khởi hành · nhấn dòng để xem chi tiết', 'ออกเดินทางเร็วสุดก่อน · แตะแถวเพื่อดูการจองและเงินสด', 'Keberangkatan paling awal pertama · ketuk baris untuk pemesanan dan uang tunai', '最早出發優先 · 點選列查看訂單與現金', 'Départ le plus proche en premier · touchez une ligne pour réservations et encaissements', 'أقرب مغادرة أولاً · اضغط على صف للحجوزات والنقد', 'सबसे पहले सबसे जल्दी प्रस्थान · बुकिंग और नकद के लिए पंक्ति पर टैप करें'],
    'erp.c.date': ['날짜', 'Date', '日期', '日付', 'Дата', 'Fecha', 'Ngày', 'วันที่', 'Tanggal', '日期', 'Date', 'التاريخ', 'तिथि'],
    'erp.c.country': ['국가', 'Country', '国家', '国', 'Страна', 'País', 'Quốc gia', 'ประเทศ', 'Negara', '國家', 'Pays', 'الدولة', 'देश'],
    'erp.c.region': ['지역', 'Region', '地区', '地域', 'Регион', 'Región', 'Khu vực', 'ภูมิภาค', 'Wilayah', '地區', 'Région', 'المنطقة', 'क्षेत्र'],
    'erp.c.product': ['상품', 'Product', '商品', '商品', 'Продукт', 'Producto', 'Sản phẩm', 'สินค้า', 'Produk', '產品', 'Produit', 'المنتج', 'उत्पाद'],
    'erp.c.partner': ['담당', 'Partner', '负责伙伴', '担当', 'Партнёр', 'Socio', 'Đối tác', 'พันธมิตร', 'Mitra', '合作夥伴', 'Partenaire', 'شريك', 'साझेदार'],
    'erp.c.pax': ['모객/정원', 'Booked/Capacity', '招客/定员', '集客/定員', 'Брони/мест', 'Cupos/plazas', 'Khách/chỗ', 'จอง/ความจุ', 'Dipesan/Kapasitas', '已訂/容量', 'Réservé/Capacité', 'محجوز/السعة', 'बुकिंग/क्षमता'],
    'erp.c.fill': ['달성률', 'Fill', '达成率', '達成率', 'Заполн.', 'Ocupación', 'Lấp đầy', 'อัตราการเติมเต็ม', 'Terisi', '填滿率', 'Taux de remplissage', 'الملء', 'भराव'],
    'erp.c.state': ['상태', 'Status', '状态', '状態', 'Статус', 'Estado', 'Trạng thái', 'สถานะ', 'Status', '狀態', 'Statut', 'الحالة', 'स्थिति'],
    'erp.c.book': ['예약', 'Bookings', '预订', '予約', 'Брони', 'Reservas', 'Đặt chỗ', 'การจอง', 'Pemesanan', '訂單', 'Réservations', 'الحجوزات', 'बुकिंग'],
    'erp.c.sales': ['예상 매출', 'Expected sales', '预计销售额', '予想売上', 'Ожид. продажи', 'Ventas previstas', 'Doanh thu dự kiến', 'ยอดขายที่คาดการณ์', 'Penjualan yang diharapkan', '預期銷售額', 'Ventes prévues', 'المبيعات المتوقعة', 'अपेक्षित बिक्री'],
    'erp.c.profit': ['예상 마진', 'Expected margin', '预计毛利', '予想マージン', 'Ожид. маржа', 'Margen previsto', 'Biên dự kiến', 'กำไรที่คาดการณ์', 'Margin yang diharapkan', '預期利潤', 'Marge prévue', 'الهامش المتوقع', 'अपेक्षित मार्जिन'],
    'erp.c.comm': ['내 커미션', 'My commission', '我的佣金', '自分の報酬', 'Моя комиссия', 'Mi comisión', 'Hoa hồng của tôi', 'ค่าคอมมิชชั่นของฉัน', 'Komisi saya', '我的佣金', 'Ma commission', 'عمولتي', 'मेरा कमीशन'],
    'erp.a.events': ['행사', 'Events', '活动', 'イベント', 'События', 'Eventos', 'Sự kiện', 'กิจกรรม', 'Acara', '活動', 'Événements', 'الفعاليات', 'इवेंट'],
    'erp.a.conf': ['모객', 'Booked', '招客', '集客', 'Брони', 'Cupos', 'Khách', 'จองแล้ว', 'Dipesan', '已預訂', 'Réservé', 'محجوز', 'बुक किया गया'],
    'erp.a.target': ['정원', 'Capacity', '定员', '定員', 'Мест', 'Plazas', 'Chỗ', 'ความจุ', 'Kapasitas', '容量', 'Capacité', 'السعة', 'क्षमता'],
    'erp.a.ready': ['출발확정', 'Confirmed', '出团确认', '出発確定', 'Выезд подтв.', 'Salidas conf.', 'Đã chốt', 'ยืนยันแล้ว', 'Dikonfirmasi', '已確認', 'Confirmé', 'مؤكد', 'पुष्ट'],
    'erp.a.wait': ['대기', 'Waiting', '候补', 'キャンセル待ち', 'Ожидание', 'En espera', 'Chờ', 'รอ', 'Menunggu', '等待中', 'En attente', 'في الانتظار', 'प्रतीक्षा कर रहा है'],
    'erp.a.comm': ['예상 커미션', 'Expected commission', '预计佣金', '予想報酬', 'Ожид. комиссия', 'Comisión prevista', 'Hoa hồng dự kiến', 'ค่าคอมมิชชั่นที่คาดการณ์', 'Komisi yang diharapkan', '預期佣金', 'Commission prévue', 'العمولة المتوقعة', 'अपेक्षित कमीशन'],
    'erp.a.book': ['예약 건', 'Bookings', '预订笔数', '予約件数', 'Брони', 'Reservas', 'Số đặt chỗ', 'การจอง', 'Pemesanan', '訂單', 'Réservations', 'الحجوزات', 'बुकिंग'],
    'erp.a.profit': ['예상 순이익', 'Expected profit', '预计净利润', '予想純利益', 'Ожид. прибыль', 'Beneficio previsto', 'Lợi nhuận dự kiến', 'กำไรคาดการณ์', 'Keuntungan yang diharapkan', '預期利潤', 'Profit attendu', 'الربح المتوقع', 'अपेक्षित लाभ'],
    'erp.dash.empty': ['이 달에는 등록된 행사가 없습니다.', 'No events in this month.', '本月没有登记的活动。', 'この月に登録されたイベントはありません。', 'В этом месяце событий нет.', 'No hay eventos este mes.', 'Tháng này chưa có sự kiện.', 'ไม่มีเหตุการณ์ในเดือนนี้', 'Tidak ada acara di bulan ini.', '本月無活動。', 'Aucun événement ce mois-ci.', 'لا توجد فعاليات في هذا الشهر.', 'इस महीने कोई इवेंट नहीं।'],
    'erp.dash.none': ['이 조건에 맞는 행사가 없습니다.', 'No events match this filter.', '没有符合条件的活动。', '条件に合うイベントがありません。', 'Нет событий по этому фильтру.', 'No hay eventos con este filtro.', 'Không có sự kiện phù hợp.', 'ไม่มีเหตุการณ์ตรงกับตัวกรองนี้', 'Tidak ada acara yang cocok dengan filter ini.', '無符合此篩選條件的活動。', 'Aucun événement ne correspond à ce filtre.', 'لا توجد فعاليات تطابق هذا الفلتر.', 'इस फ़िल्टर से कोई कार्यक्रम मेल नहीं खाता।'],

    'erp.set.title': ['파트너 커미션 정산', 'Partner commission', '伙伴佣金结算', 'パートナー報酬精算', 'Комиссия партнёров', 'Comisión de socios', 'Hoa hồng đối tác', 'ค่าคอมมิชชั่นพันธมิตร', 'Komisi mitra', '合作夥伴佣金', 'Commission partenaire', 'عمولة الشريك', 'साझेदार कमीशन'],
    'erp.set.sub': ['마진 3~5% 기준 · 본사 승인 후 지급', '3–5% margin · paid after HQ approval', '按毛利 3~5% · 总部批准后支付', 'マージン3〜5%基準 · 本部承認後に支払', 'Маржа 3–5% · выплата после утверждения HQ', 'Margen 3–5% · pago tras aprobación', 'Biên 3–5% · chi sau khi HQ duyệt', 'กำไร 3–5% · จ่ายหลังได้รับอนุมัติจาก HQ', 'Margin 3–5% · dibayar setelah persetujuan HQ', '3–5% 利潤 · 總公司核准後支付', 'Marge 3–5 % · payée après approbation du siège', 'هامش 3–5% · يُدفع بعد موافقة المقر الرئيسي', '3–5% मार्जिन · मुख्यालय की मंजूरी के बाद भुगतान'],
    'erp.set.mine': ['내 정산 내역', 'My payouts', '我的结算明细', '自分の精算明細', 'Мои выплаты', 'Mis liquidaciones', 'Quyết toán của tôi', 'ยอดจ่ายของฉัน', 'Pembayaran saya', '我的付款', 'Mes paiements', 'مدفوعاتي', 'मेरे भुगतान'],
    'erp.set.partner': ['파트너', 'Partner', '伙伴', 'パートナー', 'Партнёр', 'Socio', 'Đối tác', 'พันธมิตร', 'Mitra', '合作夥伴', 'Partenaire', 'شريك', 'साझेदार'],
    'erp.set.event': ['행사', 'Event', '活动', 'イベント', 'Событие', 'Evento', 'Sự kiện', 'กิจกรรม', 'Acara', '活動', 'Événement', 'الفعالية', 'इवेंट'],
    'erp.set.rate': ['커미션율', 'Rate', '佣金率', '報酬率', 'Ставка', 'Tasa', 'Tỷ lệ', 'อัตรา', 'Tarif', '費率', 'Taux', 'النسبة', 'दर'],
    'erp.set.amount': ['커미션', 'Commission', '佣金', '報酬', 'Комиссия', 'Comisión', 'Hoa hồng', 'ค่าคอมมิชชั่น', 'Komisi', '佣金', 'Commission', 'العمولة', 'कमीशन'],
    'erp.set.status': ['상태', 'Status', '状态', '状態', 'Статус', 'Estado', 'Trạng thái', 'สถานะ', 'Status', '狀態', 'Statut', 'الحالة', 'स्थिति'],
    'erp.set.wait': ['정산 예정', 'Scheduled', '待结算', '精算予定', 'К выплате', 'Pendiente', 'Chờ quyết toán', 'กำหนดการ', 'Jadwal', '預定', 'Prévu', 'المجدول', 'निर्धारित'],
    'erp.set.approved': ['승인 완료', 'Approved', '已批准', '承認済み', 'Утверждено', 'Aprobado', 'Đã duyệt', 'อนุมัติแล้ว', 'Disetujui', '已核准', 'Approuvé', 'موافق عليه', 'स्वीकृत'],
    'erp.set.approve': ['정산 승인', 'Approve', '批准结算', '精算承認', 'Утвердить', 'Aprobar', 'Duyệt', 'อนุมัติ', 'Setujui', '批准', 'Approuver', 'الموافقة', 'मंजूरी दें'],
    'erp.set.toast': ['정산을 승인했습니다.', 'Payout approved.', '结算已批准。', '精算を承認しました。', 'Выплата утверждена.', 'Liquidación aprobada.', 'Đã duyệt quyết toán.', 'อนุมัติการจ่ายเงินแล้ว', 'Pembayaran disetujui.', '付款已核准。', 'Paiement approuvé.', 'تمت الموافقة على الدفع.', 'भुगतान स्वीकृत।'],

    'erp.mk.orders': ['총 주문', 'Orders', '总订单', '総注文', 'Заказы', 'Pedidos', 'Tổng đơn', 'คำสั่งซื้อ', 'Pesanan', '訂單', 'Commandes', 'الطلبات', 'ऑर्डर'],
    'erp.mk.gmv': ['결제금액', 'Paid amount', '付款金额', '決済金額', 'Оплачено', 'Importe pagado', 'Số tiền thanh toán', 'จำนวนเงินที่จ่าย', 'Jumlah dibayar', '已付金額', 'Montant payé', 'المبلغ المدفوع', 'भुगतान राशि'],
    'erp.mk.fee': ['판매 수수료', 'Sales fee', '销售手续费', '販売手数料', 'Комиссия с продаж', 'Comisión de venta', 'Phí bán hàng', 'ค่าธรรมเนียมการขาย', 'Biaya penjualan', '銷售費用', 'Frais de vente', 'رسوم المبيعات', 'बिक्री शुल्क'],
    'erp.mk.pending': ['정산 예정액', 'Scheduled payout', '待结算金额', '精算予定額', 'К выплате', 'Liquidación prevista', 'Tiền chờ quyết toán', 'กำหนดการจ่ายเงิน', 'Pembayaran dijadwalkan', '預定付款', 'Paiement prévu', 'الدفع المجدول', 'निर्धारित भुगतान'],
    'erp.mk.pendingSub': ['구매확정 +3일 기준', 'confirmed +3 days', '确认收货 +3天', '購入確定 +3日', 'подтверждение +3 дня', 'confirmado +3 días', 'xác nhận +3 ngày', 'ยืนยัน +3 วัน', 'dikonfirmasi +3 hari', '確認後 +3 天', 'confirmé +3 jours', 'مؤكد +3 أيام', 'पुष्टि +3 दिन'],
    'erp.mk.ready': ['정산 가능', 'Ready to pay', '可结算', '精算可能', 'Можно выплачивать', 'Listo para pagar', 'Có thể trả', 'พร้อมจ่าย', 'Siap dibayar', '準備付款', 'Prêt à payer', 'جاهز للدفع', 'भुगतान के लिए तैयार'],
    'erp.mk.settled': ['정산 완료', 'Paid out', '已结算', '精算済み', 'Выплачено', 'Liquidado', 'Đã trả', 'จ่ายเงินแล้ว', 'Sudah dibayar', '已撥款', 'Payé', 'تم الدفع', 'भुगतान किया गया'],
    'erp.mk.table': ['주문·정산 현황', 'Orders & settlement', '订单与结算', '注文・精算状況', 'Заказы и расчёты', 'Pedidos y liquidación', 'Đơn hàng & quyết toán', 'คำสั่งซื้อ & การชำระเงิน', 'Pesanan & penyelesaian', '訂單與結算', 'Commandes & règlement', 'الطلبات والتسوية', 'ऑर्डर और निपटान'],
    'erp.mk.tableSub': ['상품·셀러별 주문 · 구매확정 +3일 뒤 정산 · 수수료 6~8%', 'Orders by product and seller · payout 3 days after confirmation · 6–8% fee', '按商品·卖家订单 · 确认收货 +3天结算 · 手续费 6~8%', '商品・セラー別注文 · 購入確定+3日後に精算 · 手数料6〜8%', 'Заказы по товарам и продавцам · выплата через 3 дня после подтверждения · 6–8%', 'Pedidos por producto y vendedor · pago 3 días tras confirmar · 6–8%', 'Đơn theo sản phẩm, người bán · trả sau xác nhận 3 ngày · phí 6–8%', 'คำสั่งซื้อแยกตามสินค้าและผู้ขาย · จ่ายเงิน 3 วันหลังยืนยัน · ค่าธรรมเนียม 6–8%', 'Pesanan berdasarkan produk dan penjual · pembayaran 3 hari setelah konfirmasi · biaya 6–8%', '依產品與賣家訂單 · 確認後3天付款 · 6–8%手續費', 'Commandes par produit et vendeur · paiement 3 jours après confirmation · frais 6–8 %', 'الطلبات حسب المنتج والبائع · الدفع بعد 3 أيام من التأكيد · رسوم 6–8%', 'उत्पाद और विक्रेता द्वारा ऑर्डर · पुष्टि के 3 दिन बाद भुगतान · 6–8% शुल्क'],
    'erp.mk.no': ['주문번호', 'Order', '订单号', '注文番号', 'Заказ', 'Pedido', 'Mã đơn', 'สั่งซื้อ', 'Pesan', '訂購', 'Commander', 'طلب', 'ऑर्डर करें'],
    'erp.mk.product': ['상품', 'Product', '商品', '商品', 'Товар', 'Producto', 'Sản phẩm', 'สินค้า', 'Produk', '產品', 'Produit', 'المنتج', 'उत्पाद'],
    'erp.mk.seller': ['셀러', 'Seller', '卖家', 'セラー', 'Продавец', 'Vendedor', 'Người bán', 'ผู้ขาย', 'Penjual', '銷售員', 'Vendeur', 'البائع', 'विक्रेता'],
    'erp.mk.cat': ['구분', 'Type', '类别', '区分', 'Тип', 'Tipo', 'Loại', 'ประเภท', 'Tipe', '類型', 'Type', 'النوع', 'प्रकार'],
    'erp.mk.paidAt': ['결제일', 'Paid on', '付款日', '決済日', 'Дата оплаты', 'Fecha de pago', 'Ngày thanh toán', 'ชำระเมื่อ', 'Dibayar pada', '付款日期', 'Payé le', 'تم الدفع في', 'भुगतान किया गया'],
    'erp.mk.amount': ['결제금액', 'Amount', '付款金额', '決済額', 'Сумма', 'Importe', 'Số tiền', 'จำนวนเงิน', 'Jumlah', '金額', 'Montant', 'المبلغ', 'राशि'],
    'erp.mk.rate': ['수수료율', 'Fee %', '费率', '手数料率', 'Ставка', '% comisión', 'Phí %', 'ค่าธรรมเนียม %', 'Biaya %', '手續費 %', 'Frais %', 'نسبة الرسوم %', 'शुल्क %'],
    'erp.mk.feeAmt': ['수수료', 'Fee', '手续费', '手数料', 'Комиссия', 'Comisión', 'Phí', 'ค่าธรรมเนียม', 'Biaya', '手續費', 'Frais', 'الرسوم', 'शुल्क'],
    'erp.mk.net': ['정산액', 'Net payout', '结算额', '精算額', 'К выплате', 'A liquidar', 'Tiền nhận', 'ยอดรับสุทธิ', 'Pembayaran bersih', '淨撥款', 'Paiement net', 'صافي الدفع', 'शुद्ध भुगतान'],
    'erp.mk.ship': ['배송상태', 'Delivery', '配送状态', '配送状況', 'Доставка', 'Entrega', 'Giao hàng', 'จัดส่ง', 'Pengiriman', '配送', 'Livraison', 'التوصيل', 'डिलीवरी'],
    'erp.mk.settle': ['정산', 'Payout', '结算', '精算', 'Выплата', 'Liquidación', 'Quyết toán', 'จ่ายเงิน', 'Pembayaran', '付款', 'Paiement', 'الدفع', 'भुगतान'],
    'erp.mk.action': ['처리', 'Action', '处理', '操作', 'Действие', 'Acción', 'Xử lý', 'ดำเนินการ', 'Tindakan', '操作', 'Action', 'الإجراء', 'कार्रवाई'],
    'erp.mk.due': ['{d} 정산', 'Payout {d}', '{d} 结算', '{d} 精算', 'Выплата {d}', 'Pago {d}', 'Trả {d}', 'จ่ายเงิน {d}', 'Pembayaran {d}', '付款 {d}', 'Paiement {d}', 'الدفع {d}', 'भुगतान {d}'],
    'erp.mk.dday': ['D-{n}', 'D-{n}', 'D-{n}', 'D-{n}', 'D-{n}', 'D-{n}', 'D-{n}', 'D-{n}', 'D-{n}', '距離出發日還有 {n} 天', 'J-{n}', 'D-{n}', 'डी-{n}'],
    'erp.mk.nextShip': ['배송중으로', 'Mark shipped', '改为配送中', '配送中にする', 'В доставку', 'Marcar enviado', 'Chuyển đang giao', 'ทำเครื่องหมายว่าจัดส่งแล้ว', 'Tandai terkirim', '標記已出貨', 'Marquer comme expédié', 'تحديد تم الشحن', 'शिपमेंट चिह्नित करें'],
    'erp.mk.nextConf': ['구매확정', 'Confirm receipt', '确认收货', '購入確定', 'Подтвердить', 'Confirmar', 'Xác nhận', 'ยืนยันการรับสินค้า', 'Konfirmasi penerimaan', '確認收貨', 'Confirmer la réception', 'تأكيد الاستلام', 'प्राप्ति की पुष्टि करें'],
    'erp.mk.approve': ['정산 승인', 'Approve payout', '批准结算', '精算承認', 'Утвердить', 'Aprobar pago', 'Duyệt trả', 'อนุมัติการจ่ายเงิน', 'Setujui pembayaran', '批准付款', 'Approuver le paiement', 'الموافقة على الدفع', 'भुगतान स्वीकृत करें'],
    'erp.mk.sellers': ['셀러별 정산 요약', 'Payout by seller', '按卖家结算汇总', 'セラー別精算', 'Выплаты по продавцам', 'Liquidación por vendedor', 'Quyết toán theo người bán', 'จ่ายเงินโดยผู้ขาย', 'Pembayaran oleh penjual', '賣家付款', 'Paiement par vendeur', 'الدفع حسب البائع', 'विक्रेता द्वारा भुगतान'],
    'erp.mk.products': ['상품별 판매·정산', 'Sales & payout by product', '按商品销售与结算', '商品別の販売・精算', 'Продажи и выплаты по товарам', 'Ventas y liquidación por producto', 'Bán hàng & quyết toán theo sản phẩm', 'ยอดขาย & การจ่ายเงินตามสินค้า', 'Penjualan & pembayaran berdasarkan produk', '產品銷售與付款', 'Ventes et paiements par produit', 'المبيعات والدفع حسب المنتج', 'उत्पाद द्वारा बिक्री और भुगतान'],
    'erp.mk.sumOrders': ['주문', 'Orders', '订单', '注文', 'Заказы', 'Pedidos', 'Đơn', 'คำสั่งซื้อ', 'Pesanan', '訂單', 'Commandes', 'الطلبات', 'ऑर्डर'],
    'erp.mk.sumGmv': ['결제금액', 'Paid', '付款额', '決済額', 'Оплачено', 'Pagado', 'Đã trả', 'ชำระแล้ว', 'Dibayar', '已付', 'Payé', 'المدفوع', 'भुगतान किया गया'],
    'erp.mk.sumFee': ['수수료', 'Fee', '手续费', '手数料', 'Комиссия', 'Comisión', 'Phí', 'ค่าธรรมเนียม', 'Biaya', '手續費', 'Frais', 'الرسوم', 'शुल्क'],
    'erp.mk.sumPending': ['정산 예정', 'Scheduled', '待结算', '精算予定', 'К выплате', 'Pendiente', 'Chờ trả', 'กำหนดการ', 'Jadwal', '預定', 'Prévu', 'المجدول', 'निर्धारित'],
    'erp.mk.sumReady': ['정산 가능', 'Ready', '可结算', '精算可能', 'Можно платить', 'Disponible', 'Có thể trả', 'พร้อมแล้ว', 'Siap', '準備中', 'Prêt', 'جاهز', 'तैयार'],
    'erp.mk.sumSettled': ['정산 완료', 'Paid', '已结算', '精算済み', 'Выплачено', 'Liquidado', 'Đã trả', 'ชำระแล้ว', 'Dibayar', '已付', 'Payé', 'المدفوع', 'भुगतान किया गया'],
    'erp.st.paid': ['결제완료', 'Paid', '已付款', '決済完了', 'Оплачен', 'Pagado', 'Đã thanh toán', 'ชำระแล้ว', 'Dibayar', '已付', 'Payé', 'المدفوع', 'भुगतान किया गया'],
    'erp.st.ship': ['배송중', 'Shipping', '配送中', '配送中', 'В доставке', 'Enviando', 'Đang giao', 'กำลังจัดส่ง', 'Pengiriman', '運送中', 'Expédition', 'الشحن', 'शिपिंग'],
    'erp.st.conf': ['구매확정', 'Confirmed', '已确认收货', '購入確定', 'Подтверждён', 'Confirmado', 'Đã xác nhận', 'ยืนยันแล้ว', 'Dikonfirmasi', '已確認', 'Confirmé', 'مؤكد', 'पुष्ट'],
    'erp.mk.toast': ['배송 상태를 바꿨습니다.', 'Delivery status updated.', '配送状态已更新。', '配送状況を変更しました。', 'Статус доставки обновлён.', 'Estado de entrega actualizado.', 'Đã cập nhật trạng thái giao hàng.', 'อัปเดตสถานะการจัดส่งแล้ว', 'Status pengiriman diperbarui.', '配送狀態已更新。', 'Statut de livraison mis à jour.', 'تم تحديث حالة التوصيل.', 'डिलीवरी स्थिति अपडेट हो गई है।'],
    'erp.mk.toastSettled': ['셀러 정산을 승인했습니다.', 'Seller payout approved.', '卖家结算已批准。', 'セラー精算を承認しました。', 'Выплата продавцу утверждена.', 'Liquidación del vendedor aprobada.', 'Đã duyệt quyết toán người bán.', 'อนุมัติการจ่ายเงินผู้ขายแล้ว', 'Pembayaran penjual disetujui.', '賣家付款已批准。', 'Paiement vendeur approuvé.', 'تمت الموافقة على دفع البائع.', 'विक्रेता भुगतान स्वीकृत।'],

    'erp.md.title': ['행사 상세 · 모객·입출금', 'Event detail · bookings & cash', '活动详情 · 招客与收支', 'イベント詳細 · 集客・入出金', 'Событие · брони и платежи', 'Evento · cupos y caja', 'Chi tiết · khách & thu chi', 'รายละเอียดกิจกรรม · การจอง & เงินสด', 'Detail acara · pemesanan & kas', '活動詳情 · 預訂與現金', 'Détail de l\'événement · réservations & cash', 'تفاصيل الحدث · الحجوزات والنقد', 'इवेंट विवरण · बुकिंग और नकद'],
    'erp.md.people': ['모객 인원', 'Bookings', '招客人数', '集客人数', 'Брони', 'Cupos', 'Khách', 'การจอง', 'Pemesanan', '訂單', 'Réservations', 'الحجوزات', 'बुकिंग'],
    'erp.md.money': ['입출금 · 마진', 'Cash flow & margin', '收支与毛利', '入出金・マージン', 'Платежи и маржа', 'Caja y margen', 'Thu chi & biên', 'กระแสเงินสด & กำไร', 'Arus kas & margin', '現金流與利潤', 'Flux de trésorerie & marge', 'التدفق النقدي والهامش', 'नकद प्रवाह और मार्जिन'],
    'erp.md.price': ['1인 판매가', 'Price / person', '人均售价', '1名販売価格', 'Цена за чел.', 'Precio por persona', 'Giá mỗi khách', 'ราคา / คน', 'Harga / orang', '每人價格', 'Prix / personne', 'السعر / للشخص', 'प्रति व्यक्ति मूल्य'],
    'erp.md.paid': ['입금액', 'Collected', '已收款', '入金額', 'Поступило', 'Cobrado', 'Đã thu', 'เก็บเงินแล้ว', 'Terkumpul', '已收款', 'Collecté', 'تم التحصيل', 'संग्रहित'],
    'erp.md.cost': ['수배지출', 'Supplier cost', '采购支出', '手配支出', 'Затраты', 'Coste', 'Chi phí', 'ต้นทุนผู้จัดหา', 'Biaya pemasok', '供應商成本', 'Coût fournisseur', 'تكلفة المورد', 'आपूर्तिकर्ता लागत'],
    'erp.md.rate': ['파트너 커미션율(%)', 'Partner rate (%)', '伙伴佣金率(%)', 'パートナー報酬率(%)', 'Ставка партнёра (%)', 'Tasa socio (%)', 'Tỷ lệ đối tác (%)', 'อัตราพันธมิตร (%)', 'Tarif mitra (%)', '合作夥伴費率 (%)', 'Taux partenaire (%)', 'نسبة الشريك (%)', 'साझेदार दर (%)'],
    'erp.md.sales': ['계약 매출', 'Contract sales', '合同销售额', '契約売上', 'Продажи', 'Ventas', 'Doanh thu', 'ขายตามสัญญา', 'Penjualan kontrak', '合約銷售', 'Ventes sous contrat', 'مبيعات تعاقدية', 'अनुबंध बिक्री'],
    'erp.md.due': ['미수금', 'Outstanding', '未收款', '未収金', 'Долг', 'Pendiente', 'Còn thu', 'ค้างชำระ', 'Tertunggak', '未結款', 'Impayé', 'المستحقات', 'बकाया'],
    'erp.md.comm': ['파트너 커미션', 'Commission', '伙伴佣金', 'パートナー報酬', 'Комиссия', 'Comisión', 'Hoa hồng', 'ค่าคอมมิชชั่น', 'Komisi', '佣金', 'Commission', 'العمولة', 'कमीशन'],
    'erp.md.profit': ['예상 순이익', 'Expected profit', '预计净利润', '予想純利益', 'Прибыль', 'Beneficio', 'Lợi nhuận', 'กำไรคาดการณ์', 'Keuntungan yang diharapkan', '預期利潤', 'Profit attendu', 'الربح المتوقع', 'अपेक्षित लाभ'],
    'erp.md.ready': ['출발 확정으로 표시', 'Mark departure confirmed', '标记为出发确认', '出発確定にする', 'Подтвердить выезд', 'Marcar salida confirmada', 'Đánh dấu đã chốt', 'ทำเครื่องหมายยืนยันการออกเดินทาง', 'Tandai keberangkatan dikonfirmasi', '標記出發確認', 'Marquer départ confirmé', 'تحديد تأكيد المغادرة', 'प्रस्थान की पुष्टि चिह्नित करें'],
    'erp.md.save': ['저장', 'Save', '保存', '保存', 'Сохранить', 'Guardar', 'Lưu', 'บันทึก', 'Simpan', '儲存', 'Enregistrer', 'حفظ', 'सहेजें'],
    'erp.md.cancel': ['닫기', 'Close', '关闭', '閉じる', 'Закрыть', 'Cerrar', 'Đóng', 'ปิด', 'Tutup', '關閉', 'Fermer', 'إغلاق', 'बंद करें'],
    'erp.md.saved': ['저장했습니다.', 'Saved.', '已保存。', '保存しました。', 'Сохранено.', 'Guardado.', 'Đã lưu.', 'บันทึกแล้ว', 'Tersimpan.', '已儲存。', 'Enregistré.', 'تم الحفظ.', 'सहेजा गया।'],
    'erp.md.memo': ['메모', 'Note', '备注', 'メモ', 'Заметка', 'Nota', 'Ghi chú', 'หมายเหตุ', 'Catatan', '備註', 'Note', 'ملاحظة', 'टिप्पणी'],
    'erp.md.memoPh': ['예: 45인승 버스 1대 · 가이드 김○○', 'e.g. one 45-seat coach · guide Kim', '例：45座大巴1台 · 导游金○○', '例：45人乗りバス1台・ガイド金○○', 'Напр.: автобус на 45 мест · гид Ким', 'Ej.: autobús de 45 plazas · guía Kim', 'VD: xe 45 chỗ · HDV Kim', 'เช่น รถโค้ช 45 ที่นั่ง 1 คัน · ไกด์ Kim', 'misal satu bus 45 kursi · pemandu Kim', '例如 一台45座巴士 · 導遊金先生', 'ex. un car 45 places · guide Kim', 'مثلاً حافلة واحدة بـ 45 مقعدًا · دليل كيم', 'जैसे, एक 45-सीट कोच · गाइड किम'],
    'erp.md.auto': ['트윈은 확정 인원에서 자동 계산됩니다.', 'Twin rooms are derived from the confirmed pax.', '双床房按确认人数自动计算。', 'ツインは確定人数から自動計算されます。', 'Твины считаются из подтверждённых гостей.', 'Las twins se calculan con los confirmados.', 'Phòng twin tự tính theo số khách đã chốt.', 'ห้องคู่คำนวณจากจำนวนผู้โดยสารที่ยืนยันแล้ว', 'Kamar twin dihitung dari jumlah pax yang dikonfirmasi.', '雙人房數依確認人數計算。', 'Les chambres doubles sont calculées selon le nombre de pax confirmés.', 'الغرف المزدوجة مشتقة من عدد الركاب المؤكد.', 'ट्विन कमरे पुष्टि किए गए यात्रियों से निर्धारित होते हैं।'],
    'erp.md.hidden': ['본사 원가·순이익은 파트너 화면에 표시되지 않습니다.', 'HQ cost and profit are never shown to partners.', '总部成本与利润不会显示给伙伴。', '本部の原価・利益はパートナー画面に出ません。', 'Себестоимость и прибыль не показываются партнёрам.', 'El coste y beneficio no se muestran a los socios.', 'Giá vốn, lợi nhuận không hiện cho đối tác.', 'ต้นทุนและกำไรของสำนักงานใหญ่ไม่แสดงให้พันธมิตรเห็น', 'Biaya dan keuntungan HQ tidak pernah ditampilkan ke mitra.', '總部成本與利潤不會顯示給合作夥伴。', 'Les coûts et profits HQ ne sont jamais affichés aux partenaires.', 'تكلفة الربح والمقر الرئيسي لا تظهر للشركاء أبداً.', 'मुख्यालय की लागत और लाभ साझेदारों को कभी नहीं दिखाए जाते।'],
    'erp.toast.saved': ['저장했습니다. 이 기기에 반영됩니다.', 'Saved on this device.', '已保存到本机。', 'この端末に保存しました。', 'Сохранено на этом устройстве.', 'Guardado en este dispositivo.', 'Đã lưu trên thiết bị này.', 'บันทึกไว้ในอุปกรณ์นี้แล้ว', 'Disimpan di perangkat ini.', '已儲存於此裝置。', 'Enregistré sur cet appareil.', 'تم الحفظ على هذا الجهاز.', 'इस डिवाइस पर सहेजा गया।'],
    'erp.toast.partner': ['데모 파트너 보기로 전환했습니다.', 'Switched to the demo partner view.', '已切换到演示伙伴视图。', 'デモパートナー表示に切り替えました。', 'Переключено на демо-партнёра.', 'Cambiado a la vista de socio demo.', 'Đã chuyển sang đối tác demo.', 'เปลี่ยนเป็นมุมมองพันธมิตรสาธิตแล้ว', 'Beralih ke tampilan mitra demo.', '已切換至示範合作夥伴視圖。', 'Passé en vue partenaire démo.', 'تم التبديل إلى عرض الشريك التجريبي.', 'डेमो साझेदार दृश्य में स्विच किया गया।'],
    'erp.toast.admin': ['본사 관리자 보기로 전환했습니다.', 'Switched to the HQ admin view.', '已切换到总部管理员视图。', '本部管理者表示に切り替えました。', 'Переключено на админа HQ.', 'Cambiado a administrador central.', 'Đã chuyển sang quản trị HQ.', 'เปลี่ยนเป็นมุมมองผู้ดูแลระบบสำนักงานใหญ่แล้ว', 'Beralih ke tampilan admin HQ.', '已切換至總部管理視圖。', 'Passé en vue admin HQ.', 'تم التبديل إلى عرض إدارة المقر الرئيسي.', 'मुख्यालय प्रशासक दृश्य में स्विच किया गया।'],
    'erp.foot': ['시연용 데모입니다. 실제 정산·입금은 담당자가 확정합니다. 저장은 이 브라우저(localStorage)에 남습니다.', 'Demo only. Real payouts and receipts are confirmed by staff. Data stays in this browser (localStorage).', '仅为演示。实际结算与收款由负责人确认，数据保存在本浏览器。', 'デモです。実際の精算・入金は担当者が確定します。保存はこのブラウザ（localStorage）です。', 'Демо. Реальные расчёты подтверждает сотрудник. Данные хранятся в этом браузере (localStorage).', 'Solo demo. Los pagos y cobros reales los confirma el equipo. Los datos quedan en este navegador.', 'Chỉ là demo. Nhân viên xác nhận thanh toán thật. Dữ liệu lưu trong trình duyệt này.', 'สำหรับสาธิตเท่านั้น การจ่ายเงินและใบเสร็จจริงได้รับการยืนยันโดยพนักงาน ข้อมูลจะเก็บไว้ในเบราว์เซอร์นี้ (localStorage)', 'Hanya demo. Pembayaran dan penerimaan nyata dikonfirmasi oleh staf. Data tersimpan di browser ini (localStorage).', '僅示範用。實際付款與收據由工作人員確認。資料保存在此瀏覽器（localStorage）。', 'Démo uniquement. Les paiements et reçus réels sont confirmés par le personnel. Les données restent dans ce navigateur (localStorage).', 'تجريبي فقط. يتم تأكيد المدفوعات والإيصالات الحقيقية من قبل الموظفين. تبقى البيانات في هذا المتصفح (localStorage).', 'केवल डेमो। वास्तविक भुगतान और रसीदें स्टाफ द्वारा पुष्टि की जाती हैं। डेटा इस ब्राउज़र (localStorage) में रहता है।'],
    'erp.reset': ['데모 데이터 초기화', 'Reset demo data', '重置演示数据', 'デモデータ初期化', 'Сбросить демо-данные', 'Restablecer datos demo', 'Đặt lại dữ liệu demo', 'รีเซ็ตข้อมูลสาธิต', 'Reset data demo', '重設示範資料', 'Réinitialiser les données démo', 'إعادة تعيين بيانات العرض التجريبي', 'डेमो डेटा रीसेट करें'],
    'erp.reset.confirm': ['저장된 시연 데이터를 처음 상태로 되돌릴까요?', 'Reset the saved demo data to its first state?', '将已保存的演示数据恢复到初始状态？', '保存したデモデータを初期状態に戻しますか？', 'Вернуть сохранённые демо-данные в исходное состояние?', '¿Restablecer los datos demo guardados al estado inicial?', 'Đặt lại dữ liệu demo đã lưu về trạng thái ban đầu?', 'ต้องการรีเซ็ตข้อมูลสาธิตที่บันทึกไว้กลับเป็นสถานะเริ่มต้นหรือไม่?', 'Reset data demo yang tersimpan ke kondisi awal?', '是否將示範資料重設回初始狀態？', 'Réinitialiser les données démo enregistrées à leur état initial ?', 'هل تريد إعادة تعيين بيانات العرض التجريبي إلى حالتها الأصلية؟', 'क्या सहेजे गए डेमो डेटा को उसकी पहली स्थिति में रीसेट करना है?'],
    'erp.reset.done': ['데모 데이터를 처음 상태로 되돌렸습니다.', 'Demo data reset to its first state.', '演示数据已恢复到初始状态。', 'デモデータを初期状態に戻しました。', 'Демо-данные сброшены.', 'Datos demo restablecidos.', 'Đã đặt lại dữ liệu demo.', 'รีเซ็ตข้อมูลสาธิตกลับเป็นสถานะเริ่มต้นแล้ว', 'Data demo telah direset ke kondisi awal.', '示範資料已重設回初始狀態。', 'Données démo réinitialisées à l\'état initial.', 'تمت إعادة تعيين بيانات العرض التجريبي إلى حالتها الأصلية.', 'डेमो डेटा उसकी पहली स्थिति में रीसेट हो गया।'],

    'erp.ev.namhae': ['남해 2박3일', 'Namhae 3D2N', '南海 3天2晚', '南海 2泊3日', 'Намхэ 3д/2н', 'Namhae 3D2N', 'Namhae 3N2Đ', 'Namhae 3D2N', 'Namhae 3D2N', '南海 3天2夜', 'Namhae 3J2N', 'نامهاي 3 أيام و2 ليالٍ', 'Namhae 3D2N'],
    'erp.ev.yeosu': ['여수 2박3일', 'Yeosu 3D2N', '丽水 3天2晚', '麗水 2泊3日', 'Йосу 3д/2н', 'Yeosu 3D2N', 'Yeosu 3N2Đ', 'Yeosu 3D2N', 'Yeosu 3D2N', '麗水 3天2夜', 'Yeosu 3J2N', 'يوسو 3 أيام و2 ليالٍ', 'Yeosu 3D2N'],
    'erp.ev.gyeongju': ['경주 2박3일', 'Gyeongju 3D2N', '庆州 3天2晚', '慶州 2泊3日', 'Кёнджу 3д/2н', 'Gyeongju 3D2N', 'Gyeongju 3N2Đ', 'Gyeongju 3D2N', 'Gyeongju 3D2N', '慶州 3天2夜', 'Gyeongju 3J2N', 'كيونغجو 3 أيام و2 ليالٍ', 'Gyeongju 3D2N'],
    'erp.ev.jeju': ['제주 2박3일', 'Jeju 3D2N', '济州 3天2晚', '済州 2泊3日', 'Чеджу 3д/2н', 'Jeju 3D2N', 'Jeju 3N2Đ', 'Jeju 3D2N', 'Jeju 3D2N', '濟州 3天2夜', 'Jeju 3J2N', 'جيجو 3 أيام و2 ليالٍ', 'Jeju 3D2N'],
    'erp.ev.seoul': ['서울 당일 인센티브', 'Seoul Day Incentive', '首尔一日激励游', 'ソウル日帰りインセンティブ', 'Сеул, 1 день (инсентив)', 'Seúl 1 día (incentivo)', 'Seoul 1 ngày (incentive)', 'Seoul Day Incentive', 'Seoul Day Incentive', '首爾一日獎勵行程', 'Incentive d\'une journée à Séoul', 'حافز يوم في سيول', 'Seoul Day Incentive'],
    'erp.ev.kyushu': ['규슈 3일', 'Kyushu 3D', '九州 3天', '九州 3日', 'Кюсю 3 дня', 'Kyushu 3D', 'Kyushu 3 ngày', 'Kyushu 3D', 'Kyushu 3D', '九州 3天', 'Kyushu 3J', 'كيوشو 3 أيام', 'Kyushu 3D'],
    'erp.ev.sapa': ['사파 4일', 'Sapa 4D', '沙巴 4天', 'サパ 4日', 'Сапа 4 дня', 'Sapa 4D', 'Sapa 4 ngày', 'Sapa 4D', 'Sapa 4D', '沙巴 4天', 'Sapa 4J', 'سابا 4 أيام', 'Sapa 4D'],
    'erp.ev.shanghai': ['상해 2박3일', 'Shanghai 3D2N', '上海 3天2晚', '上海 2泊3日', 'Шанхай 3д/2н', 'Shanghái 3D2N', 'Thượng Hải 3N2Đ', 'เซี่ยงไฮ้ 3 วัน 2 คืน', 'Shanghai 3H2M', '上海 3天2夜', 'Shanghai 3J2N', 'شنغهاي 3 أيام و2 ليلة', 'शंघाई 3D2N'],
    'erp.ev.hk': ['홍콩·마카오 4박6일', 'Hong Kong · Macau 6D5N', '香港·澳门 6天5晚', '香港・マカオ 5泊6日', 'Гонконг и Макао 6д/5н', 'Hong Kong y Macao 6D5N', 'Hong Kong · Macau 5N6Đ', 'ฮ่องกง · มาเก๊า 6 วัน 5 คืน', 'Hong Kong · Macau 6H5M', '香港 · 澳門 6天5夜', 'Hong Kong · Macao 6J5N', 'هونغ كونغ · ماكاو 6 أيام و5 ليالٍ', 'हांगकांग · मकाऊ 6D5N'],
    'erp.ev.danang': ['다낭 3박4일', 'Da Nang 4D3N', '岘港 4天3晚', 'ダナン 3泊4日', 'Дананг 4д/3н', 'Da Nang 4D3N', 'Đà Nẵng 3N4Đ', 'ดานัง 4 วัน 3 คืน', 'Da Nang 4H3M', '峴港 4天3夜', 'Da Nang 4J3N', 'دا نانغ 4 أيام و3 ليالٍ', 'दा नांग 4D3N'],

    'erp.rg.gyeongnam': ['경상남도', 'Gyeongnam', '庆尚南道', '慶尚南道', 'Кённам', 'Gyeongnam', 'Gyeongnam', 'คย็องนัม', 'Gyeongnam', '慶南', 'Gyeongnam', 'Gyeongnam', 'ग्योंगनाम'],
    'erp.rg.jeonnam': ['전라남도', 'Jeonnam', '全罗南道', '全羅南道', 'Чолланам', 'Jeonnam', 'Jeonnam', 'ช็อนนัม', 'Jeonnam', '全南', 'Jeonnam', 'Jeonnam', 'जिओन्नम'],
    'erp.rg.gyeongbuk': ['경상북도', 'Gyeongbuk', '庆尚北道', '慶尚北道', 'Кёнбук', 'Gyeongbuk', 'Gyeongbuk', 'คย็องบุก', 'Gyeongbuk', '慶北', 'Gyeongbuk', 'Gyeongbuk', 'ग्योंगबुक'],
    'erp.rg.jeju': ['제주', 'Jeju', '济州', '済州', 'Чеджу', 'Jeju', 'Jeju', 'Jeju', 'Jeju', '濟州', 'Jeju', 'جيجو', 'Jeju'],
    'erp.rg.seoul': ['서울', 'Seoul', '首尔', 'ソウル', 'Сеул', 'Seúl', 'Seoul', 'Seoul', 'Seoul', '首爾', 'Séoul', 'سيول', 'Seoul'],
    'erp.rg.fukuoka': ['후쿠오카', 'Fukuoka', '福冈', '福岡', 'Фукуока', 'Fukuoka', 'Fukuoka', 'ฟุกุโอกะ', 'Fukuoka', '福岡', 'Fukuoka', 'فوكوكا', 'फुकुओका'],
    'erp.rg.sapa': ['사파', 'Sapa', '沙巴', 'サパ', 'Сапа', 'Sapa', 'Sapa', 'ซาปา', 'Sapa', '沙壩', 'Sapa', 'سابا', 'सापा'],
    'erp.rg.shanghai': ['상해', 'Shanghai', '上海', '上海', 'Шанхай', 'Shanghái', 'Thượng Hải', 'เซี่ยงไฮ้', 'Shanghai', '上海', 'Shanghai', 'شنغهاي', 'शंघाई'],
    'erp.rg.hk': ['홍콩·마카오', 'Hong Kong · Macau', '香港·澳门', '香港・マカオ', 'Гонконг и Макао', 'Hong Kong y Macao', 'Hong Kong · Macau', 'ฮ่องกง · มาเก๊า', 'Hong Kong · Macau', '香港 · 澳門', 'Hong Kong · Macao', 'هونغ كونغ · ماكاو', 'हांगकांग · मकाऊ'],
    'erp.rg.danang': ['다낭', 'Da Nang', '岘港', 'ダナン', 'Дананг', 'Da Nang', 'Đà Nẵng', 'ดานัง', 'Da Nang', '峴港', 'Da Nang', 'دا نانغ', 'दा नांग'],

    'erp.ct.kr': ['대한민국', 'Korea', '韩国', '韓国', 'Корея', 'Corea', 'Hàn Quốc', 'เกาหลี', 'Korea', '韓國', 'Corée', 'كوريا', 'कोरिया'],
    'erp.ct.jp': ['일본', 'Japan', '日本', '日本', 'Япония', 'Japón', 'Nhật Bản', 'ญี่ปุ่น', 'Jepang', '日本', 'Japon', 'اليابان', 'जापान'],
    'erp.ct.vn': ['베트남', 'Vietnam', '越南', 'ベトナム', 'Вьетнам', 'Vietnam', 'Việt Nam', 'เวียดนาม', 'Vietnam', '越南', 'Vietnam', 'فيتنام', 'वियतनाम'],
    'erp.ct.cn': ['중국', 'China', '中国', '中国', 'Китай', 'China', 'Trung Quốc', 'จีน', 'China', '中國', 'Chine', 'الصين', 'चीन'],
    'erp.ct.hk': ['홍콩', 'Hong Kong', '香港', '香港', 'Гонконг', 'Hong Kong', 'Hong Kong', 'ฮ่องกง', 'Hong Kong', '香港', 'Hong Kong', 'هونغ كونغ', 'हांगकांग'],

    'erp.pt.namhae': ['남해관광개발', 'Namhae Tourism Dev.', '南海观光开发', '南海観光開発', 'Namhae Tourism', 'Namhae Tourism', 'Namhae Tourism', 'พัฒนาการท่องเที่ยวนัมแฮ', 'Pengembangan Wisata Namhae', '南海觀光開發', 'Développement Touristique Namhae', 'تطوير سياحة نامهاي', 'नामहे पर्यटन विकास'],
    'erp.pt.yeosu': ['여수블루투어', 'Yeosu Blue Tour', '丽水蓝色之旅', '麗水ブルーツアー', 'Yeosu Blue Tour', 'Yeosu Blue Tour', 'Yeosu Blue Tour', 'เยซู ทัวร์บลู', 'Tur Biru Yeosu', '麗水藍色之旅', 'Tour Bleu de Yeosu', 'جولة يوسو الزرقاء', 'येसू ब्लू टूर'],
    'erp.pt.gyeongju': ['경주한옥투어', 'Gyeongju Hanok Tour', '庆州韩屋游', '慶州韓屋ツアー', 'Gyeongju Hanok', 'Gyeongju Hanok', 'Gyeongju Hanok', 'ทัวร์บ้านฮันอกคย็องจู', 'Tur Hanok Gyeongju', '慶州韓屋之旅', 'Tour Hanok de Gyeongju', 'جولة جيونغجو هانوك', 'ग्योंगजु हानोक टूर'],
    'erp.pt.jeju': ['제주오션투어', 'Jeju Ocean Tour', '济州海洋游', '済州オーシャンツアー', 'Jeju Ocean', 'Jeju Ocean', 'Jeju Ocean', 'ทัวร์มหาสมุทรเชจู', 'Tur Laut Jeju', '濟州海洋之旅', 'Tour Océan de Jeju', 'جولة محيط جيجو', 'जेजू ओशन टूर'],
    'erp.pt.kyushu': ['규슈 에코트래블', 'Kyushu Eco Travel', '九州生态旅游', '九州エコトラベル', 'Kyushu Eco', 'Kyushu Eco', 'Kyushu Eco', 'เที่ยวคิวชูแบบรักษ์โลก', 'Wisata Ekologi Kyushu', '九州生態旅遊', 'Voyage Éco à Kyushu', 'سفر إيكو كيوشو', 'क्यूशू इको ट्रैवल'],
    'erp.pt.sapa': ['사파노이 트래블', 'Sapa Noi Travel', '沙巴诺伊旅游', 'サパノイトラベル', 'Sapa Noi', 'Sapa Noi', 'Sapa Noi', 'ซาปา น้อย ทราเวล', 'Wisata Sapa Noi', '沙巴諾伊旅遊', 'Voyage Sapa Noi', 'سفر سابا نوي', 'सापा नोई ट्रैवल'],
    'erp.pt.shanghai': ['상해금강여행사', 'Shanghai Geumgang', '上海金刚旅行社', '上海金剛旅行社', 'Shanghai Geumgang', 'Shanghai Geumgang', 'Shanghai Geumgang', 'เซี่ยงไฮ้ คึมกัง', 'Shanghai Geumgang', '上海金剛', 'Shanghai Geumgang', 'شنغهاي Geumgang', 'शंघाई गुमगांग'],
    'erp.pt.hk': ['홍콩골든투어', 'HK Golden Tour', '香港金旅', '香港ゴールデンツアー', 'HK Golden', 'HK Golden', 'HK Golden', 'ทัวร์ทองฮ่องกง', 'Tur Emas HK', '香港黃金之旅', 'Tour Doré HK', 'جولة هونغ كونغ الذهبية', 'एचके गोल्डन टूर'],
    'erp.pt.danang': ['다낭선라이즈', 'Da Nang Sunrise', '岘港日出', 'ダナンサンライズ', 'Da Nang Sunrise', 'Da Nang Sunrise', 'Da Nang Sunrise', 'ดานัง ซันไรส์', 'Matahari Terbit Da Nang', '峴港日出', 'Lever de Soleil à Da Nang', 'شروق دا نانغ', 'दा नांग सनराइज'],
    'erp.pt.kyushuTravel': ['규슈 에코트래블', 'Kyushu Eco Travel', '九州生态旅游', '九州エコトラベル', 'Kyushu Eco', 'Kyushu Eco', 'Kyushu Eco', 'เที่ยวคิวชูแบบรักษ์โลก', 'Wisata Ekologi Kyushu', '九州生態旅遊', 'Voyage Éco à Kyushu', 'سفر إيكو كيوشو', 'क्यूशू इको ट्रैवल'],

    'erp.ct.th': ['태국', 'Thailand', '泰国', 'タイ', 'Таиланд', 'Tailandia', 'Thái Lan', 'ไทย', 'Thailand', '泰國', 'Thaïlande', 'تايلاند', 'थाईलैंड'],
    'erp.ct.tw': ['대만', 'Taiwan', '台湾', '台湾', 'Тайвань', 'Taiwán', 'Đài Loan', 'ไต้หวัน', 'Taiwan', '台灣', 'Taïwan', 'تايوان', 'ताइवान'],
    'erp.ct.eu': ['유럽', 'Europe', '欧洲', 'ヨーロッパ', 'Европа', 'Europa', 'Châu Âu', 'ยุโรป', 'Eropa', '歐洲', 'Europe', 'أوروبا', 'यूरोप'],

    'erp.rg.okinawa': ['오키나와', 'Okinawa', '冲绳', '沖縄', 'Окинава', 'Okinawa', 'Okinawa', 'โอกินาวา', 'Okinawa', '沖繩', 'Okinawa', 'أوكيناوا', 'ओकिनावा'],
    'erp.rg.guizhou': ['구이저우', 'Guizhou', '贵州', '貴州', 'Гуйчжоу', 'Guizhou', 'Quý Châu', 'กุ้ยโจว', 'Guizhou', '貴州', 'Guizhou', 'Guizhou', 'गुइझोउ'],
    'erp.rg.zhangjiajie': ['장가계', 'Zhangjiajie', '张家界', '張家界', 'Чжанцзяцзе', 'Zhangjiajie', 'Trương Gia Giới', 'จางเจียเจี้ย', 'Zhangjiajie', '張家界', 'Zhangjiajie', 'تشانغجياجيه', 'झांगजियाजिये'],
    'erp.rg.hanoi': ['하노이', 'Hanoi', '河内', 'ハノイ', 'Ханой', 'Hanói', 'Hà Nội', 'ฮานอย', 'Hanoi', '河內', 'Hanoï', 'هانوي', 'हनोई'],
    'erp.rg.bangkok': ['방콕', 'Bangkok', '曼谷', 'バンコク', 'Бангкок', 'Bangkok', 'Bangkok', 'กรุงเทพฯ', 'Bangkok', '曼谷', 'Bangkok', 'بانكوك', 'बैंकॉक'],
    'erp.rg.taipei': ['타이베이', 'Taipei', '台北', '台北', 'Тайбэй', 'Taipéi', 'Đài Bắc', 'ไทเป', 'Taipei', '台北', 'Taipei', 'تايبيه', 'ताइपेई'],
    'erp.rg.kaohsiung': ['가오슝', 'Kaohsiung', '高雄', '高雄', 'Гаосюн', 'Kaohsiung', 'Cao Hùng', 'เกาสง', 'Kaohsiung', '高雄', 'Kaohsiung', 'كاوشيونغ', 'काओशियंग'],
    'erp.rg.paris': ['파리', 'Paris', '巴黎', 'パリ', 'Париж', 'París', 'Paris', 'ปารีส', 'Paris', '巴黎', 'Paris', 'باريس', 'पेरिस'],

    'erp.ev.guizhou': ['구이저우 4박5일', 'Guizhou 5D4N', '贵州 5天4晚', '貴州 4泊5日', 'Гуйчжоу 5д/4н', 'Guizhou 5D4N', 'Quý Châu 4N5Đ', 'กุ้ยโจว 5 วัน 4 คืน', 'Guizhou 5H4M', '貴州 5天4夜', 'Guizhou 5J4N', 'Guizhou 5 أيام و4 ليالٍ', 'गुइझोउ 5D4N'],
    'erp.ev.okinawa': ['오키나와 2박3일', 'Okinawa 3D2N', '冲绳 3天2晚', '沖縄 2泊3日', 'Окинава 3д/2н', 'Okinawa 3D2N', 'Okinawa 3N2Đ', 'โอกินาวา 3 วัน 2 คืน', 'Okinawa 3H2M', '沖繩 3天2夜', 'Okinawa 3J2N', 'أوكيناوا 3 أيام و2 ليلة', 'ओकिनावा 3D2N'],
    'erp.ev.hanoi': ['하노이 3박4일', 'Hanoi 4D3N', '河内 4天3晚', 'ハノイ 3泊4日', 'Ханой 4д/3н', 'Hanói 4D3N', 'Hà Nội 3N4Đ', 'ฮานอย 4 วัน 3 คืน', 'Hanoi 4H3M', '河內 4天3夜', 'Hanoï 4J3N', 'هانوي 4 أيام و3 ليالٍ', 'हनोई 4D3N'],
    'erp.ev.bangkok': ['방콕 3박4일', 'Bangkok 4D3N', '曼谷 4天3晚', 'バンコク 3泊4日', 'Бангкок 4д/3н', 'Bangkok 4D3N', 'Bangkok 3N4Đ', 'กรุงเทพฯ 4 วัน 3 คืน', 'Bangkok 4H3M', '曼谷 4天3夜', 'Bangkok 4J3N', 'بانكوك 4 أيام و3 ليالٍ', 'बैंकॉक 4D3N'],
    'erp.ev.taipei': ['타이베이 2박3일', 'Taipei 3D2N', '台北 3天2晚', '台北 2泊3日', 'Тайбэй 3д/2н', 'Taipéi 3D2N', 'Đài Bắc 3N2Đ', 'ไทเป 3 วัน 2 คืน', 'Taipei 3H2M', '台北 3天2夜', 'Taipei 3J2N', 'تايبيه 3 أيام و2 ليلة', 'ताइपेई 3D2N'],
    'erp.ev.kaohsiung': ['가오슝 2박3일', 'Kaohsiung 3D2N', '高雄 3天2晚', '高雄 2泊3日', 'Гаосюн 3д/2н', 'Kaohsiung 3D2N', 'Cao Hùng 3N2Đ', 'เกาสง 3 วัน 2 คืน', 'Kaohsiung 3H2M', '高雄 3天2夜', 'Kaohsiung 3J2N', 'كاوهسيونغ 3 أيام و2 ليلة', 'काओशियंग 3D2N'],
    'erp.ev.zhangjiajie': ['장가계 4박5일', 'Zhangjiajie 5D4N', '张家界 5天4晚', '張家界 4泊5日', 'Чжанцзяцзе 5д/4н', 'Zhangjiajie 5D4N', 'Trương Gia Giới 4N5Đ', 'จางเจียเจี้ย 5 วัน 4 คืน', 'Zhangjiajie 5H4M', '張家界 5天4夜', 'Zhangjiajie 5J4N', 'Zhangjiajie 5 أيام و4 ليالٍ', 'झांगजियाजिये 5D4N'],
    'erp.ev.paris': ['파리·서유럽 6박7일', 'Paris & West Europe 7D6N', '巴黎·西欧 7天6晚', 'パリ・西欧 6泊7日', 'Париж и Западная Европа 7д/6н', 'París y Europa Occidental 7D6N', 'Paris & Tây Âu 6N7Đ', 'ปารีส & ยุโรปตะวันตก 7 วัน 6 คืน', 'Paris & Eropa Barat 7H6M', '巴黎及西歐 7天6夜', 'Paris & Europe de l’Ouest 7J6N', 'باريس وغرب أوروبا 7 أيام و6 ليالٍ', 'पेरिस और पश्चिम यूरोप 7D6N'],
    'erp.ev.fukuokaGolf': ['후쿠오카 골프 2박3일', 'Fukuoka Golf 3D2N', '福冈高尔夫 3天2晚', '福岡ゴルフ 2泊3日', 'Гольф Фукуока 3д/2н', 'Golf Fukuoka 3D2N', 'Golf Fukuoka 3N2Đ', 'ฟุกุโอกะ กอล์ฟ 3 วัน 2 คืน', 'Golf Fukuoka 3H2M', '福岡高爾夫 3天2夜', 'Golf à Fukuoka 3J2N', 'جولف فوكوكا 3 أيام و2 ليلة', 'फुकुओका गोल्फ 3D2N'],
    'erp.ev.jejuSpring': ['제주 봄맞이 2박3일', 'Jeju Spring 3D2N', '济州春季 3天2晚', '済州スプリング 2泊3日', 'Чеджу весной 3д/2н', 'Jeju primavera 3D2N', 'Jeju mùa xuân 3N2Đ', 'เชจู ฤดูใบไม้ผลิ 3 วัน 2 คืน', 'Musim Semi Jeju 3H2M', '濟州春季 3天2夜', 'Printemps à Jeju 3J2N', 'ربيع جيجو 3 أيام و2 ليلة', 'जेजू स्प्रिंग 3D2N'],

    'erp.pt.guizhou': ['구이저우 산수여행', 'Guizhou Shanshui', '贵州山水旅游', '貴州山水旅行', 'Guizhou Shanshui', 'Guizhou Shanshui', 'Guizhou Shanshui', 'กุ้ยโจว ชานชุย', 'Guizhou Shanshui', '貴州山水', 'Guizhou Shanshui', 'Guizhou Shanshui', 'गुइझोउ शानशुई'],
    'erp.pt.okinawa': ['오키나와 블루시', 'Okinawa Blue Sea', '冲绳蓝海', '沖縄ブルーシー', 'Okinawa Blue Sea', 'Okinawa Blue Sea', 'Okinawa Blue Sea', 'โอกินาวา ทะเลสีคราม', 'Laut Biru Okinawa', '沖繩藍海', 'Mer Bleue d’Okinawa', 'بحر أوكيناوا الأزرق', 'ओकिनावा ब्लू सी'],
    'erp.pt.hanoi': ['하노이 로터스', 'Hanoi Lotus', '河内莲花', 'ハノイロータス', 'Hanoi Lotus', 'Hanoi Lotus', 'Hanoi Lotus', 'ฮานอย ดอกบัว', 'Teratai Hanoi', '河內蓮花', 'Lotus de Hanoï', 'لوتس هانوي', 'हनोई लोटस'],
    'erp.pt.bangkok': ['방콕 사왓디', 'Bangkok Sawasdee', '曼谷沙瓦迪', 'バンコクサワディー', 'Bangkok Sawasdee', 'Bangkok Sawasdee', 'Bangkok Sawasdee', 'กรุงเทพฯ สวัสดี', 'Sawasdee Bangkok', '曼谷Sawasdee', 'Sawasdee Bangkok', 'بانكوك سواسدي', 'बैंकॉक सवसदी'],
    'erp.pt.taipei': ['타이베이 원더', 'Taipei Wonder', '台北万达', '台北ワンダー', 'Taipei Wonder', 'Taipei Wonder', 'Taipei Wonder', 'ไทเป วันเดอร์', 'Keajaiban Taipei', '台北奇蹟', 'Merveille de Taipei', 'عجائب تايبيه', 'ताइपेई वंडर'],
    'erp.pt.kaohsiung': ['가오슝 하버', 'Kaohsiung Harbor', '高雄港湾', '高雄ハーバー', 'Kaohsiung Harbor', 'Kaohsiung Harbor', 'Kaohsiung Harbor', 'เกาสง ฮาร์เบอร์', 'Pelabuhan Kaohsiung', '高雄港', 'Port de Kaohsiung', 'ميناء كاوهسيونغ', 'काओशियंग हार्बर'],
    'erp.pt.zhangjiajie': ['장가계 천문', 'Zhangjiajie Tianmen', '张家界天门', '張家界天門', 'Zhangjiajie Tianmen', 'Zhangjiajie Tianmen', 'Zhangjiajie Tianmen', 'จางเจียเจี้ย เทียนเหมิน', 'Tianmen Zhangjiajie', '張家界天門', 'Tianmen de Zhangjiajie', 'Zhangjiajie Tianmen', 'झांगजियाजिये तियानमेन'],
    'erp.pt.paris': ['파리 유로투어', 'Paris Euro Tour', '巴黎欧旅', 'パリユーロツアー', 'Paris Euro Tour', 'Paris Euro Tour', 'Paris Euro Tour', 'ทัวร์ยุโรปปารีส', 'Tur Euro Paris', '巴黎歐洲之旅', 'Tour Euro Paris', 'جولة باريس الأوروبية', 'पेरिस यूरो टूर'],
    'erp.pt.fukuokaGolf': ['후쿠오카 골프클럽', 'Fukuoka Golf Club', '福冈高尔夫俱乐部', '福岡ゴルフクラブ', 'Fukuoka Golf Club', 'Fukuoka Golf Club', 'Fukuoka Golf Club', 'ฟุกุโอกะ กอล์ฟคลับ', 'Klub Golf Fukuoka', '福岡高爾夫俱樂部', 'Club de Golf Fukuoka', 'نادي جولف فوكوكا', 'फुकुओका गोल्फ क्लब'],

    'erp.sl.jeju': ['제주푸드랩', 'Jeju Food Lab', '济州食品实验室', '済州フードラボ', 'Jeju Food Lab', 'Jeju Food Lab', 'Jeju Food Lab', 'เชจู ฟู้ดแล็บ', 'Laboratorium Makanan Jeju', '濟州美食實驗室', 'Laboratoire Culinaire Jeju', 'مختبر طعام جيجو', 'जेजू फूड लैब'],
    'erp.sl.hansam': ['한삼인몰', 'Hansamin Mall', '韩参人商城', '韓参人モール', 'Hansamin', 'Hansamin', 'Hansamin', 'ฮันซามิน มอลล์', 'Hansamin Mall', 'Hansamin商城', 'Centre Commercial Hansamin', 'مول هانسامين', 'हानसामिन मॉल'],
    'erp.sl.glow': ['글로우K', 'Glow K', 'Glow K', 'Glow K', 'Glow K', 'Glow K', 'Glow K', 'โกลว์ เค', 'Glow K', 'Glow K', 'Glow K', 'Glow K', 'ग्लो के'],
    'erp.sl.koreamart': ['코리아마트 재팬', 'Korea Mart Japan', 'Korea Mart Japan', 'コリアマートジャパン', 'Korea Mart Japan', 'Korea Mart Japan', 'Korea Mart Japan', 'โคเรีย มาร์ท ญี่ปุ่น', 'Korea Mart Jepang', '韓國超市日本', 'Korea Mart Japon', 'كوريا مارت اليابان', 'कोरिया मार्ट जापान'],
    'erp.sl.seoulfood': ['서울푸드 수출부', 'Seoul Food Export', '首尔食品出口部', 'ソウルフード輸出部', 'Seoul Food Export', 'Seoul Food Export', 'Seoul Food Export', 'ส่งออกอาหารโซล', 'Ekspor Makanan Seoul', '首爾美食出口', 'Export alimentaire de Séoul', 'تصدير مأكولات سيول', 'सियोल फूड एक्सपोर्ट'],
    'erp.sl.tech': ['테크몰', 'Tech Mall', 'Tech Mall', 'テックモール', 'Tech Mall', 'Tech Mall', 'Tech Mall', 'เทคมอลล์', 'Tech Mall', '科技商城', 'Centre Tech', 'مول التقنية', 'टेक मॉल'],

    'erp.pd.gamgyul': ['제주 감귤 초콜릿 세트', 'Jeju Tangerine Chocolate Set', '济州柑橘巧克力礼盒', '済州みかんチョコレート', 'Шоколад с мандарином Чеджу', 'Chocolates de mandarina de Jeju', 'Socola quýt Jeju', 'ชุดช็อกโกแลตส้มเขียวหวานเชจู', 'Set Cokelat Jeruk Jeju', '濟州蜜柑巧克力組合', 'Coffret Chocolat Mandarine de Jeju', 'طقم شوكولاتة يوجو جيجو', 'जेजू टेंजरिन चॉकलेट सेट'],
    'erp.pd.hongsam': ['홍삼정 30포', 'Red Ginseng Extract 30', '红参精 30包', '紅参エキス 30包', 'Красный женьшень, 30 шт.', 'Ginseng rojo 30 sobres', 'Hồng sâm 30 gói', 'สารสกัดโสมแดง 30', 'Ekstrak Ginseng Merah 30', '紅蔘萃取液30', 'Extrait de Ginseng Rouge 30', 'مستخلص الجنسنغ الأحمر 30', 'रेड जिनसेंग एक्सट्रैक्ट 30'],
    'erp.pd.skincare': ['K-뷰티 스킨케어 3종', 'K-Beauty Skincare Trio', 'K-Beauty 护肤三件套', 'Kビューティー スキンケア3点', 'K-Beauty, набор 3 шт.', 'K-Beauty trío facial', 'Bộ dưỡng da K-Beauty 3 món', 'ชุดสกินแคร์ K-Beauty 3 ชิ้น', 'Trio Perawatan Kulit K-Beauty', '韓國美妝護膚三件組', 'Trio Soin K-Beauty', 'ثلاثي العناية بالبشرة ك-بيوتي', 'के-ब्यूटी स्किनकेयर ट्रायो'],
    'erp.pd.kimchi': ['김치·된장 세트', 'Kimchi & Doenjang Set', '泡菜·大酱套装', 'キムチ・テンジャンセット', 'Кимчи и твенджан', 'Kimchi y doenjang', 'Kimchi & tương đậu', 'ชุดกิมจิและโดนจัง', 'Set Kimchi & Doenjang', '泡菜與大醬組合', 'Coffret Kimchi & Doenjang', 'طقم كيمتشي ودوينجانغ', 'किमची और डोएनजांग सेट'],
    'erp.pd.ramen': ['라면·과자 모둠', 'Ramen & Snack Box', '拉面零食组合', 'ラーメン・お菓子セット', 'Рамен и снеки', 'Caja de ramen y snacks', 'Hộp mì & bánh', 'กล่องราเมนและขนมขบเคี้ยว', 'Kotak Ramen & Camilan', '拉麵與零食盒', 'Box Ramen & Snacks', 'صندوق رامن ووجبات خفيفة', 'रैमेन और स्नैक बॉक्स'],
    'erp.pd.massager': ['무선 마사지건', 'Cordless Massage Gun', '无线按摩枪', 'コードレスマッサージガン', 'Массажный пистолет', 'Pistola de masaje', 'Súng massage không dây', 'ปืนสั่นสะเทือนไร้สาย', 'Pistol Pijat Tanpa Kabel', '無線按摩槍', 'Pistolet de Massage Sans Fil', 'مسدس تدليك لاسلكي', 'कॉर्डलेस मसाज गन'],

    'erp.mk.catDomestic': ['국내유통', 'Korea retail', '国内流通', '国内流通', 'Ритейл Корея', 'Retail Corea', 'Bán lẻ Hàn', 'ค้าปลีกเกาหลี', 'Ritel Korea', '韓國零售', 'Vente au détail en Corée', 'تجزئة كوريا', 'कोरिया रिटेल'],
    'erp.mk.catDirect': ['해외직구', 'Direct import', '海外直购', '海外直購入', 'Прямой импорт', 'Compra directa', 'Mua trực tiếp', 'นำเข้าโดยตรง', 'Impor langsung', '直接進口', 'Importation directe', 'استيراد مباشر', 'प्रत्यक्ष आयात'],
    'erp.mk.catTrade': ['수출입', 'Export/import', '进出口', '輸出入', 'Экспорт/импорт', 'Exportación', 'Xuất nhập khẩu', 'ส่งออก/นำเข้า', 'Ekspor/impor', '出口/進口', 'Exportation/importation', 'تصدير/استيراد', 'निर्यात/आयात'],

    /* ---- 거래처·판매처·고객·정산 (v20261214a) — thirteen languages, filled ---- */
    'erp.tab.crm': ['거래처·정산', 'Vendors & settlement', '客户与结算', '取引先・精算', 'Контрагенты и расчёты', 'Proveedores y liquidación', 'Nhà cung cấp & quyết toán', 'คู่ค้า & การชำระเงิน', 'Vendor & penyelesaian', '客戶與結算', 'Fournisseurs & règlements', 'الموردون والتسويات', 'विक्रेता और निपटान'],
    'erp.tab.crmSub': ['거래처·판매처·고객·미수금', 'Vendors · channels · customers · dues', '供应商·渠道·客户·欠款', '取引先・販売先・顧客・未収', 'Поставщики · каналы · клиенты · долги', 'Proveedores · canales · clientes · pendientes', 'NCC · kênh bán · khách · công nợ', 'คู่ค้า · ช่องทางขาย · ลูกค้า · ค้างชำระ', 'Vendor · saluran · pelanggan · tagihan', '供應商·通路·客戶·欠款', 'Fournisseurs · canaux · clients · impayés', 'موردون · قنوات · عملاء · مستحقات', 'विक्रेता · चैनल · ग्राहक · बकाया'],
    'erp.st.vendors': ['거래처(매입)', 'Vendors (buy)', '供应商（采购）', '取引先（仕入）', 'Поставщики (закупка)', 'Proveedores (compra)', 'Nhà cung cấp (mua)', 'คู่ค้า (จัดซื้อ)', 'Vendor (beli)', '供應商（採購）', 'Fournisseurs (achat)', 'الموردون (شراء)', 'विक्रेता (खरीद)'],
    'erp.st.channels': ['판매처(매출)', 'Channels (sales)', '渠道（销售）', '販売先（売上）', 'Каналы (продажи)', 'Canales (venta)', 'Kênh bán (doanh thu)', 'ช่องทางขาย (รายได้)', 'Saluran (penjualan)', '通路（銷售）', 'Canaux (ventes)', 'القنوات (مبيعات)', 'चैनल (बिक्री)'],
    'erp.st.customers': ['고객(CRM)', 'Customers (CRM)', '客户（CRM）', '顧客（CRM）', 'Клиенты (CRM)', 'Clientes (CRM)', 'Khách hàng (CRM)', 'ลูกค้า (CRM)', 'Pelanggan (CRM)', '客戶（CRM）', 'Clients (CRM)', 'العملاء (CRM)', 'ग्राहक (CRM)'],
    'erp.st.settles': ['미수·지급', 'Receivables & payables', '应收与应付', '未収・支払', 'Дебиторка и кредиторка', 'Cobros y pagos', 'Phải thu & phải trả', 'ลูกหนี้ & เจ้าหนี้', 'Piutang & utang', '應收與應付', 'Créances & dettes', 'مستحقات ومدفوعات', 'प्राप्य और देय'],
    'erp.st.vendorsSub': ['랜드사·항공·호텔·차량 · 지역·계좌·지급 주기·검증 상태', 'Land operators, airlines, hotels, transfers · region, account, cycle, verification', '地接社·航空·酒店·车辆 · 地区·账户·付款周期·审核状态', 'ランド社・航空・ホテル・車両 · 地域・口座・支払周期・検証状況', 'Ленд-операторы, авиакомпании, отели, транспорт · регион, счёт, цикл, проверка', 'Operadores, aerolíneas, hoteles, transporte · región, cuenta, ciclo, verificación', 'Land, hàng không, khách sạn, xe · khu vực, tài khoản, kỳ trả, xác minh', 'แลนด์ · สายการบิน · โรงแรม · รถ · ภูมิภาค บัญชี รอบจ่าย สถานะตรวจสอบ', 'Land, maskapai, hotel, transport · wilayah, rekening, siklus, verifikasi', '地接社·航空·酒店·車輛 · 地區·帳戶·付款週期·審核狀態', 'Opérateurs, compagnies, hôtels, transport · région, compte, cycle, vérification', 'مشغلون محليون وطيران وفنادق ونقل · المنطقة والحساب والدورة والتحقق', 'लैंड ऑपरेटर, एयरलाइन, होटल, वाहन · क्षेत्र, खाता, चक्र, सत्यापन'],
    'erp.st.channelsSub': ['B2B 파트너·기업·인솔자·자사몰 · 커미션·미수금 요약', 'B2B partners, corporates, leaders, own shop · commission and receivables', 'B2B伙伴·企业·领队·自营 · 佣金与应收', 'B2Bパートナー・企業・添乗員・自社 · 報酬と未収', 'B2B-партнёры, компании, гиды, свой магазин · комиссия и дебиторка', 'Socios B2B, empresas, guías, tienda propia · comisión y pendientes', 'Đối tác B2B, doanh nghiệp, HDV, shop riêng · hoa hồng & phải thu', 'พาร์ทเนอร์ B2B · องค์กร · หัวหน้าทัวร์ · ร้านตัวเอง · คอมมิชชั่น & ลูกหนี้', 'Mitra B2B, korporat, tour leader, toko sendiri · komisi & piutang', 'B2B夥伴·企業·領隊·自營 · 佣金與應收', 'Partenaires B2B, entreprises, guides, boutique · commission et créances', 'شركاء B2B وشركات ومرشدون ومتجرنا · العمولة والمستحقات', 'B2B पार्टनर, कंपनी, टूर लीडर, अपना स्टोर · कमीशन और बकाया'],
    'erp.st.customersSub': ['FIT·VIP·단체 대표 · 여권 만료 6개월 경고·선호·이용 이력', 'FIT, VIP, group leads · passport under 6 months, preferences, history', '自由行·VIP·团体代表 · 护照不足6个月提醒·偏好·记录', 'FIT・VIP・団体代表 · パスポート残6か月警告・好み・履歴', 'FIT, VIP, лидеры групп · паспорт менее 6 месяцев, предпочтения, история', 'FIT, VIP, jefes de grupo · pasaporte a menos de 6 meses, preferencias, historial', 'FIT, VIP, trưởng đoàn · cảnh báo hộ chiếu dưới 6 tháng, sở thích, lịch sử', 'FIT · VIP · หัวหน้าคณะ · เตือนพาสปอร์ตไม่ถึง 6 เดือน · ความชอบ · ประวัติ', 'FIT, VIP, ketua rombongan · paspor kurang 6 bulan, preferensi, riwayat', 'FIT·VIP·團體代表 · 護照不足6個月提醒·偏好·紀錄', 'FIT, VIP, chefs de groupe · passeport < 6 mois, préférences, historique', 'FIT وVIP وقادة المجموعات · تنبيه الجواز أقل من 6 أشهر والتفضيلات والسجل', 'FIT, VIP, ग्रुप लीडर · पासपोर्ट 6 माह से कम चेतावनी, पसंद, इतिहास'],
    'erp.st.settlesSub': ['매출 미수·매입 지급예정 · 원클릭 완료 처리', 'Sales receivables and purchase payables · one-tap paid', '销售应收与采购应付 · 一键标记完成', '売上未収・仕入支払予定 · ワンタップ完了', 'Дебиторка по продажам и кредиторка по закупкам · оплата в один тап', 'Cobros de ventas y pagos de compras · marcar pagado con un toque', 'Phải thu bán ra và phải trả mua vào · một chạm xác nhận', 'ลูกหนี้ขาย & เจ้าหนี้ซื้อ · แตะเดียวจ่ายแล้ว', 'Piutang penjualan & utang pembelian · tandai lunas sekali tap', '銷售應收與採購應付 · 一鍵標記完成', 'Créances de vente et dettes d’achat · réglé en un geste', 'مستحقات البيع ومدفوعات الشراء · تعليم كمدفوع بنقرة', 'बिक्री प्राप्य और खरीद देय · एक टैप में भुगतान'],

    'erp.vk.land': ['랜드사', 'Land operator', '地接社', 'ランド社', 'Ленд-оператор', 'Operador local', 'Nhà land', 'แลนด์', 'Land', '地接社', 'Opérateur local', 'مشغل محلي', 'लैंड ऑपरेटर'],
    'erp.vk.air': ['항공·홀세일러', 'Airline & wholesaler', '航空·批发商', '航空・ホールセラー', 'Авиа и холсейлер', 'Aerolínea y mayorista', 'Hàng không & bán buôn', 'สายการบิน & ขายส่ง', 'Maskapai & grosir', '航空·批發商', 'Compagnie & grossiste', 'طيران وبيع بالجملة', 'एयरलाइन और थोक'],
    'erp.vk.hotel': ['호텔', 'Hotel', '酒店', 'ホテル', 'Отель', 'Hotel', 'Khách sạn', 'โรงแรม', 'Hotel', '酒店', 'Hôtel', 'فندق', 'होटल'],
    'erp.vk.move': ['차량·가이드', 'Transfer & guide', '车辆·导游', '車両・ガイド', 'Транспорт и гид', 'Transporte y guía', 'Xe & HDV', 'รถ & ไกด์', 'Transport & pemandu', '車輛·導遊', 'Transport & guide', 'نقل ومرشد', 'वाहन और गाइड'],

    'erp.ck.b2b': ['B2B 파트너', 'B2B partner', 'B2B伙伴', 'B2Bパートナー', 'B2B-партнёр', 'Socio B2B', 'Đối tác B2B', 'พาร์ทเนอร์ B2B', 'Mitra B2B', 'B2B夥伴', 'Partenaire B2B', 'شريك B2B', 'B2B पार्टनर'],
    'erp.ck.corp': ['기업·단체', 'Corporate & group', '企业·团体', '企業・団体', 'Корпорации и группы', 'Empresas y grupos', 'Doanh nghiệp & đoàn', 'องค์กร & คณะ', 'Korporat & grup', '企業·團體', 'Entreprises & groupes', 'شركات ومجموعات', 'कंपनी और समूह'],
    'erp.ck.leader': ['인솔자·프리랜서', 'Tour leader & freelance', '领队·自由职业', '添乗員・フリー', 'Сопровождающий и фрилансер', 'Guía y freelance', 'HDV & tự do', 'หัวหน้าทัวร์ & ฟรีแลนซ์', 'Tour leader & freelance', '領隊·自由業', 'Accompagnateur & freelance', 'مرشد ومستقل', 'टूर लीडर और फ्रीलांस'],
    'erp.ck.own': ['자사몰', 'Own shop', '自营店', '自社', 'Свой магазин', 'Tienda propia', 'Shop riêng', 'ร้านตัวเอง', 'Toko sendiri', '自營', 'Boutique propre', 'متجرنا', 'अपना स्टोर'],

    'erp.cu.fit': ['FIT 개인', 'FIT individual', '自由行个人', 'FIT個人', 'FIT-клиент', 'Particular FIT', 'Khách FIT', 'FIT รายบุคคล', 'FIT perorangan', '自由行個人', 'Client FIT', 'فردي FIT', 'FIT व्यक्ति'],
    'erp.cu.vip': ['VIP', 'VIP', 'VIP', 'VIP', 'VIP', 'VIP', 'VIP', 'VIP', 'VIP', 'VIP', 'VIP', 'VIP', 'VIP'],
    'erp.cu.group': ['단체 대표', 'Group lead', '团体代表', '団体代表', 'Лидер группы', 'Jefe de grupo', 'Trưởng đoàn', 'หัวหน้าคณะ', 'Ketua rombongan', '團體代表', 'Chef de groupe', 'قائد المجموعة', 'ग्रुप लीडर'],

    'erp.fd.name': ['이름·상호', 'Name', '名称', '名称', 'Название', 'Nombre', 'Tên', 'ชื่อ', 'Nama', '名稱', 'Nom', 'الاسم', 'नाम'],
    'erp.fd.kind': ['구분', 'Type', '类型', '区分', 'Тип', 'Tipo', 'Loại', 'ประเภท', 'Jenis', '類型', 'Type', 'النوع', 'प्रकार'],
    'erp.fd.region': ['지역', 'Region', '地区', '地域', 'Регион', 'Región', 'Khu vực', 'ภูมิภาค', 'Wilayah', '地區', 'Région', 'المنطقة', 'क्षेत्र'],
    'erp.fd.contact': ['담당자', 'Contact person', '负责人', '担当者', 'Контактное лицо', 'Contacto', 'Người phụ trách', 'ผู้ติดต่อ', 'Kontak', '負責人', 'Contact', 'جهة الاتصال', 'संपर्क व्यक्ति'],
    'erp.fd.phone': ['연락처', 'Phone', '电话', '電話', 'Телефон', 'Teléfono', 'Điện thoại', 'โทรศัพท์', 'Telepon', '電話', 'Téléphone', 'الهاتف', 'फ़ोन'],
    'erp.fd.email': ['이메일', 'Email', '邮箱', 'メール', 'Эл. почта', 'Correo', 'Email', 'อีเมล', 'Email', '電子郵件', 'E-mail', 'البريد', 'ईमेल'],
    'erp.fd.account': ['정산 계좌', 'Settlement account', '结算账户', '精算口座', 'Расчётный счёт', 'Cuenta de abono', 'Tài khoản thanh toán', 'บัญชีชำระเงิน', 'Rekening pembayaran', '結算帳戶', 'Compte de règlement', 'حساب التسوية', 'निपटान खाता'],
    'erp.fd.cycle': ['지급 주기', 'Payment cycle', '付款周期', '支払周期', 'Цикл выплат', 'Ciclo de pago', 'Kỳ thanh toán', 'รอบจ่ายเงิน', 'Siklus bayar', '付款週期', 'Cycle de paiement', 'دورة الدفع', 'भुगतान चक्र'],
    'erp.fd.memo': ['메모', 'Memo', '备注', 'メモ', 'Заметка', 'Nota', 'Ghi chú', 'บันทึก', 'Catatan', '備註', 'Mémo', 'ملاحظة', 'टिप्पणी'],
    'erp.fd.commission': ['커미션율 %', 'Commission %', '佣金率 %', '報酬率 %', 'Комиссия %', 'Comisión %', 'Hoa hồng %', 'คอมมิชชั่น %', 'Komisi %', '佣金率 %', 'Commission %', 'العمولة %', 'कमीशन %'],
    'erp.fd.passport': ['여권 만료일', 'Passport expiry', '护照有效期', 'パスポート期限', 'Срок паспорта', 'Caducidad del pasaporte', 'Hết hạn hộ chiếu', 'พาสปอร์ตหมดอายุ', 'Masa paspor', '護照效期', 'Expiration du passeport', 'انتهاء الجواز', 'पासपोर्ट समाप्ति'],
    'erp.fd.seat': ['선호 좌석', 'Seat preference', '座位偏好', '座席希望', 'Место', 'Preferencia de asiento', 'Chỗ ngồi ưa thích', 'ที่นั่งที่ชอบ', 'Preferensi kursi', '座位偏好', 'Préférence de siège', 'تفضيل المقعد', 'सीट पसंद'],
    'erp.fd.meal': ['식단', 'Meal', '餐食', '食事', 'Питание', 'Comida', 'Ăn uống', 'อาหาร', 'Makanan', '餐食', 'Repas', 'الطعام', 'भोजन'],
    'erp.fd.trips': ['이용 이력', 'Trip history', '出行记录', '利用履歴', 'История поездок', 'Historial', 'Lịch sử đi', 'ประวัติการเดินทาง', 'Riwayat', '出行紀錄', 'Historique', 'سجل الرحلات', 'यात्रा इतिहास'],
    'erp.fd.title': ['상품·행사명', 'Product', '商品·活动', '商品・行事', 'Продукт', 'Producto', 'Sản phẩm', 'สินค้า/งาน', 'Produk', '商品·活動', 'Produit', 'المنتج', 'उत्पाद'],
    'erp.fd.amount': ['금액', 'Amount', '金额', '金額', 'Сумма', 'Importe', 'Số tiền', 'จำนวนเงิน', 'Jumlah', '金額', 'Montant', 'المبلغ', 'राशि'],
    'erp.fd.due': ['정산예정일', 'Due date', '结算日', '精算予定日', 'Срок оплаты', 'Fecha de pago', 'Ngày quyết toán', 'กำหนดชำระ', 'Jatuh tempo', '結算日', 'Échéance', 'تاريخ الاستحقاق', 'देय तिथि'],
    'erp.fd.status': ['상태', 'Status', '状态', '状態', 'Статус', 'Estado', 'Trạng thái', 'สถานะ', 'Status', '狀態', 'Statut', 'الحالة', 'स्थिति'],
    'erp.fd.party': ['대상', 'Party', '对象', '対象', 'Контрагент', 'Contraparte', 'Đối tượng', 'คู่ค้า', 'Pihak', '對象', 'Contrepartie', 'الطرف', 'पक्ष'],

    'erp.cy.pre': ['선불', 'Prepaid', '预付', '前払い', 'Предоплата', 'Prepago', 'Trả trước', 'จ่ายล่วงหน้า', 'Prabayar', '預付', 'Prépayé', 'دفع مسبق', 'पूर्वभुगतान'],
    'erp.cy.week': ['주 1회', 'Weekly', '每周', '週1回', 'Раз в неделю', 'Semanal', 'Hàng tuần', 'รายสัปดาห์', 'Mingguan', '每週', 'Hebdomadaire', 'أسبوعي', 'साप्ताहिक'],
    'erp.cy.month': ['월 1회', 'Monthly', '每月', '月1回', 'Раз в месяц', 'Mensual', 'Hàng tháng', 'รายเดือน', 'Bulanan', '每月', 'Mensuel', 'شهري', 'मासिक'],
    'erp.cy.after': ['여행 후', 'After trip', '行程后', '旅行後', 'После тура', 'Tras el viaje', 'Sau tour', 'หลังทริป', 'Setelah trip', '行程後', 'Après le voyage', 'بعد الرحلة', 'यात्रा के बाद'],

    'erp.vf.none': ['미검증', 'Not verified', '未审核', '未検証', 'Не проверен', 'Sin verificar', 'Chưa xác minh', 'ยังไม่ตรวจสอบ', 'Belum diverifikasi', '未審核', 'Non vérifié', 'غير محقق', 'असत्यापित'],
    'erp.vf.ok': ['검증완료', 'Verified', '已审核', '検証済み', 'Проверен', 'Verificado', 'Đã xác minh', 'ตรวจสอบแล้ว', 'Terverifikasi', '已審核', 'Vérifié', 'محقق', 'सत्यापित'],

    'erp.dr.in': ['매출(미수)', 'Sales (receivable)', '销售（应收）', '売上（未収）', 'Продажа (дебиторка)', 'Venta (por cobrar)', 'Bán (phải thu)', 'ขาย (ลูกหนี้)', 'Penjualan (piutang)', '銷售（應收）', 'Vente (créance)', 'بيع (مستحق)', 'बिक्री (प्राप्य)'],
    'erp.dr.out': ['매입(지급)', 'Purchase (payable)', '采购（应付）', '仕入（支払）', 'Закупка (кредиторка)', 'Compra (por pagar)', 'Mua (phải trả)', 'ซื้อ (เจ้าหนี้)', 'Pembelian (utang)', '採購（應付）', 'Achat (dette)', 'شراء (مستحق عليه)', 'खरीद (देय)'],
    'erp.ss.due': ['미수', 'Due in', '应收', '未収', 'К получению', 'Por cobrar', 'Chờ thu', 'ค้างรับ', 'Piutang', '應收', 'À recevoir', 'مستحق لنا', 'वसूली शेष'],
    'erp.ss.wait': ['지급대기', 'To pay', '待付', '支払待ち', 'К оплате', 'Por pagar', 'Chờ trả', 'ค้างจ่าย', 'Utang', '待付', 'À payer', 'مستحق علينا', 'भुगतान शेष'],
    'erp.ss.done': ['완료', 'Done', '已完成', '完了', 'Оплачено', 'Pagado', 'Xong', 'เสร็จแล้ว', 'Selesai', '完成', 'Réglé', 'مكتمل', 'पूर्ण'],
    'erp.ss.doneBtn': ['완료 처리', 'Mark paid', '标记完成', '完了にする', 'Отметить оплату', 'Marcar pagado', 'Đánh dấu xong', 'ทำเครื่องหมายจ่ายแล้ว', 'Tandai lunas', '標記完成', 'Marquer réglé', 'تعليم كمدفوع', 'भुगतान दर्ज करें'],

    'erp.sm.recv': ['총 미수금', 'Total receivables', '应收合计', '未収合計', 'Всего к получению', 'Total por cobrar', 'Tổng phải thu', 'ยอดค้างรับรวม', 'Total piutang', '應收合計', 'Total à recevoir', 'إجمالي المستحقات', 'कुल प्राप्य'],
    'erp.sm.pay': ['총 지급예정금', 'Total payables', '应付合计', '支払予定合計', 'Всего к оплате', 'Total por pagar', 'Tổng phải trả', 'ยอดค้างจ่ายรวม', 'Total utang', '應付合計', 'Total à payer', 'إجمالي المدفوعات', 'कुल देय'],
    'erp.sm.done': ['정산 완료 합계', 'Settled total', '已结清合计', '精算済み合計', 'Оплачено всего', 'Total liquidado', 'Đã quyết toán', 'ชำระแล้วรวม', 'Total lunas', '已結清合計', 'Total réglé', 'إجمالي المسدد', 'कुल निपटान'],
    'erp.sm.overdue': ['연체 {n}건', '{n} overdue', '逾期 {n} 笔', '延滞 {n}件', 'Просрочено: {n}', '{n} vencidas', 'Quá hạn {n}', 'เกินกำหนด {n} รายการ', 'Terlambat {n}', '逾期 {n} 筆', '{n} en retard', 'متأخر {n}', '{n} अतिदेय'],

    'erp.cr.add': ['+ 추가', '+ Add', '+ 新增', '+ 追加', '+ Добавить', '+ Añadir', '+ Thêm', '+ เพิ่ม', '+ Tambah', '+ 新增', '+ Ajouter', '+ إضافة', '+ जोड़ें'],
    'erp.cr.newtitle': ['새 항목', 'New entry', '新项目', '新規', 'Новая запись', 'Nuevo registro', 'Mục mới', 'รายการใหม่', 'Entri baru', '新項目', 'Nouvelle fiche', 'سجل جديد', 'नई प्रविष्टि'],
    'erp.cr.edittitle': ['항목 수정', 'Edit entry', '编辑项目', '項目を編集', 'Изменить запись', 'Editar registro', 'Sửa mục', 'แก้ไขรายการ', 'Ubah entri', '編輯項目', 'Modifier la fiche', 'تعديل السجل', 'प्रविष्टि संपादित करें'],
    'erp.cr.edit': ['수정', 'Edit', '编辑', '編集', 'Изменить', 'Editar', 'Sửa', 'แก้ไข', 'Ubah', '編輯', 'Modifier', 'تعديل', 'संपादित'],
    'erp.cr.del': ['삭제', 'Delete', '删除', '削除', 'Удалить', 'Eliminar', 'Xóa', 'ลบ', 'Hapus', '刪除', 'Supprimer', 'حذف', 'हटाएं'],
    'erp.cr.delAsk': ['이 항목을 삭제할까요? 되돌릴 수 없습니다.', 'Delete this entry? This cannot be undone.', '要删除此项吗？无法恢复。', 'この項目を削除しますか？元に戻せません。', 'Удалить запись? Отменить не получится.', '¿Eliminar esta ficha? No se puede deshacer.', 'Xóa mục này? Không thể hoàn tác.', 'ลบรายการนี้หรือไม่? ย้อนกลับไม่ได้', 'Hapus entri ini? Tidak bisa dibatalkan.', '要刪除此項目嗎？無法復原。', 'Supprimer cette fiche ? Action irréversible.', 'حذف هذا السجل؟ لا يمكن التراجع.', 'यह प्रविष्टि हटाएं? पूर्ववत नहीं होगी।'],
    'erp.cr.saved': ['저장했습니다.', 'Saved.', '已保存。', '保存しました。', 'Сохранено.', 'Guardado.', 'Đã lưu.', 'บันทึกแล้ว', 'Tersimpan.', '已儲存。', 'Enregistré.', 'تم الحفظ.', 'सहेजा गया।'],
    'erp.cr.deleted': ['삭제했습니다.', 'Deleted.', '已删除。', '削除しました。', 'Удалено.', 'Eliminado.', 'Đã xóa.', 'ลบแล้ว', 'Dihapus.', '已刪除。', 'Supprimé.', 'تم الحذف.', 'हटा दिया गया।'],
    'erp.cr.need': ['이름을 입력해 주세요.', 'Enter a name.', '请输入名称。', '名称を入力してください。', 'Введите название.', 'Escriba un nombre.', 'Nhập tên.', 'กรอกชื่อ', 'Masukkan nama.', '請輸入名稱。', 'Saisissez un nom.', 'أدخل الاسم.', 'नाम दर्ज करें।'],
    'erp.cr.needAmt': ['금액을 입력해 주세요.', 'Enter an amount.', '请输入金额。', '金額を入力してください。', 'Введите сумму.', 'Escriba un importe.', 'Nhập số tiền.', 'กรอกจำนวนเงิน', 'Masukkan jumlah.', '請輸入金額。', 'Saisissez un montant.', 'أدخل المبلغ.', 'राशि दर्ज करें।'],
    'erp.cr.empty': ['등록된 항목이 없습니다. 「+ 추가」로 시작하세요.', 'Nothing here yet — start with “+ Add”.', '暂无记录，点击「+ 新增」开始。', 'まだありません。「+ 追加」から始めましょう。', 'Пока пусто — начните с «+ Добавить».', 'Aún no hay nada: empiece con “+ Añadir”.', 'Chưa có mục nào — bắt đầu với “+ Thêm”.', 'ยังไม่มีรายการ เริ่มด้วย “+ เพิ่ม”', 'Belum ada — mulai dengan “+ Tambah”.', '尚無資料，點「+ 新增」開始。', 'Rien encore — commencez par « + Ajouter ».', 'لا يوجد شيء بعد — ابدأ بـ «+ إضافة».', 'अभी कुछ नहीं — “+ जोड़ें” से शुरू करें।'],
    'erp.cr.sum': ['{n}건', '{n} items', '{n} 项', '{n}件', '{n} шт.', '{n} reg.', '{n} mục', '{n} รายการ', '{n} item', '{n} 項', '{n} fiches', '{n} عناصر', '{n} प्रविष्टियाँ'],
    'erp.f.open': ['미완료', 'Open', '未完成', '未完了', 'К оплате', 'Pendientes', 'Chưa xong', 'ยังไม่ปิด', 'Belum lunas', '未完成', 'En cours', 'غير مكتمل', 'बाकी'],
    'erp.cr.offline': ['서버에 저장하지 못해 이 기기에 저장했습니다.', 'Could not reach the server — kept on this device.', '未能保存到服务器，已保存在本机。', 'サーバーに保存できず、この端末に保存しました。', 'Сервер недоступен — сохранено на устройстве.', 'No se pudo guardar en el servidor: guardado en este dispositivo.', 'Không lưu được lên máy chủ — đã lưu trên thiết bị này.', 'บันทึกบนเซิร์ฟเวอร์ไม่ได้ — เก็บไว้ในเครื่องนี้', 'Gagal ke server — disimpan di perangkat ini.', '無法存到伺服器，已存於本機。', 'Serveur injoignable — conservé sur cet appareil.', 'تعذر الحفظ على الخادم — حُفظ على هذا الجهاز.', 'सर्वर तक नहीं पहुँचा — इस डिवाइस पर सहेजा गया।'],
    'erp.cr.pick': ['고르기', 'Choose', '选择', '選択', 'Выбрать', 'Elegir', 'Chọn', 'เลือก', 'Pilih', '選擇', 'Choisir', 'اختر', 'चुनें'],
    'erp.cr.noParty': ['등록된 거래처가 없습니다 — 먼저 해당 탭에서 추가하세요.', 'Nothing to pick yet — add one in that tab first.', '暂无对象，请先在对应页面添加。', '対象がありません。先にそのタブで追加してください。', 'Пока никого нет — сначала добавьте в той вкладке.', 'Aún no hay nada: añádalo primero en esa pestaña.', 'Chưa có đối tượng — thêm ở tab tương ứng trước.', 'ยังไม่มีคู่ค้า — เพิ่มในแท็บนั้นก่อน', 'Belum ada — tambahkan dulu di tab itu.', '尚無對象，請先在對應頁面新增。', 'Aucun élément — ajoutez-le dans cet onglet.', 'لا يوجد طرف بعد — أضفه في تبويبه أولاً.', 'अभी कोई नहीं — पहले उस टैब में जोड़ें।'],

    'erp.pw.warn': ['여권 만료 6개월 미만', 'Passport under 6 months', '护照不足6个月', 'パスポート残6か月未満', 'Паспорт менее 6 месяцев', 'Pasaporte a menos de 6 meses', 'Hộ chiếu dưới 6 tháng', 'พาสปอร์ตไม่ถึง 6 เดือน', 'Paspor kurang 6 bulan', '護照不足6個月', 'Passeport < 6 mois', 'الجواز أقل من 6 أشهر', 'पासपोर्ट 6 माह से कम'],
    'erp.pw.day': ['여권 D-{n}', 'Passport D-{n}', '护照 D-{n}', 'パスポート D-{n}', 'Паспорт D-{n}', 'Pasaporte D-{n}', 'Hộ chiếu D-{n}', 'พาสปอร์ต D-{n}', 'Paspor D-{n}', '護照 D-{n}', 'Passeport J-{n}', 'الجواز D-{n}', 'पासपोर्ट D-{n}'],
    'erp.cu.trips': ['{n}회 이용', '{n} trips', '出行 {n} 次', '{n}回利用', 'Поездок: {n}', '{n} viajes', '{n} chuyến', 'เดินทาง {n} ครั้ง', '{n} perjalanan', '出行 {n} 次', '{n} voyages', '{n} رحلات', '{n} यात्राएं'],

    'erp.bd.live': ['Supabase 실연동', 'Supabase live', 'Supabase 已连接', 'Supabase 実連携', 'Supabase подключён', 'Supabase conectado', 'Supabase đã kết nối', 'เชื่อมต่อ Supabase แล้ว', 'Supabase aktif', 'Supabase 已連線', 'Supabase connecté', 'متصل بـ Supabase', 'Supabase जुड़ा है'],
    'erp.go.partner': ['파트너 제휴관 열기', 'Open partner centre', '打开合作伙伴中心', 'パートナー提携館を開く', 'Открыть партнёрский центр', 'Abrir centro de socios', 'Mở khu đối tác', 'เปิดศูนย์พาร์ทเนอร์', 'Buka pusat mitra', '開啟合作夥伴中心', 'Ouvrir l’espace partenaires', 'افتح مركز الشركاء', 'पार्टनर सेंटर खोलें'],
    'erp.go.sellers': ['판매사 코드 안내', 'Seller codes', '销售商代码', '販売店コード', 'Коды продавцов', 'Códigos de vendedor', 'Mã người bán', 'รหัสผู้ขาย', 'Kode penjual', '銷售商代碼', 'Codes vendeurs', 'أكواد البائعين', 'विक्रेता कोड'],
    'erp.bd.local': ['로컬 임시 저장 모드', 'Local mode', '本地暂存模式', 'ローカル保存モード', 'Локальный режим', 'Modo local', 'Chế độ lưu tạm', 'โหมดบันทึกชั่วคราว', 'Mode lokal', '本機暫存模式', 'Mode local', 'وضع التخزين المحلي', 'स्थानीय मोड'],
    'erp.bd.sql': ['SQL 실행 필요', 'SQL not run yet', '需执行 SQL', 'SQL 実行が必要', 'Нужно выполнить SQL', 'Falta ejecutar el SQL', 'Cần chạy SQL', 'ต้องรัน SQL', 'Perlu jalankan SQL', '需執行 SQL', 'SQL à exécuter', 'يجب تنفيذ SQL', 'SQL चलाना बाकी'],
    'erp.bd.admin': ['관리자 코드 필요', 'Admin code needed', '需要管理员代码', '管理者コードが必要', 'Нужен код админа', 'Se necesita código admin', 'Cần mã quản trị', 'ต้องใช้รหัสผู้ดูแล', 'Perlu kode admin', '需要管理員代碼', 'Code admin requis', 'يلزم كود الإدارة', 'प्रशासक कोड चाहिए'],
    'erp.bd.denied': ['권한 없음 · SQL 정책 확인', 'No permission · check SQL policy', '无权限 · 请检查 SQL 政策', '権限なし · SQL ポリシー確認', 'Нет прав · проверьте политику SQL', 'Sin permiso · revise la política SQL', 'Không có quyền · kiểm tra chính sách SQL', 'ไม่มีสิทธิ์ · ตรวจสอบนโยบาย SQL', 'Tanpa izin · periksa kebijakan SQL', '無權限 · 請檢查 SQL 政策', 'Accès refusé · vérifiez la politique SQL', 'لا صلاحية · تحقق من سياسة SQL', 'अनुमति नहीं · SQL नीति जांचें'],
    'erp.bd.net': ['연결 실패', 'Offline', '连接失败', '接続失敗', 'Нет связи', 'Sin conexión', 'Mất kết nối', 'เชื่อมต่อไม่สำเร็จ', 'Gagal terhubung', '連線失敗', 'Hors ligne', 'فشل الاتصال', 'कनेक्शन विफल'],
    'erp.bd.checking': ['연결 확인 중…', 'Checking…', '检查中…', '確認中…', 'Проверяем…', 'Comprobando…', 'Đang kiểm tra…', 'กำลังตรวจสอบ…', 'Memeriksa…', '檢查中…', 'Vérification…', 'جار التحقق…', 'जांच हो रही है…'],
    'erp.bd.demo': ['샘플', 'Sample', '示例', 'サンプル', 'Пример', 'Muestra', 'Mẫu', 'ตัวอย่าง', 'Contoh', '範例', 'Exemple', 'نموذج', 'नमूना'],
    'erp.footLive': ['실데이터는 서버(Supabase)에 저장됩니다. 이 기기 사본은 화면을 빠르게 열기 위한 것이고, 연결되면 서버 내용에 맞춰집니다.', 'Live rows are saved in Supabase. The copy on this device only makes the screen open fast and is matched to the server when connected.', '实数据保存在服务器(Supabase)。本机副本只用于快速打开页面，联网时会与服务器同步。', '実データはサーバー(Supabase)に保存されます。この端末のコピーは画面を速く開くためのもので、接続時にサーバー内容へ合わせます。', 'Рабочие данные хранятся в Supabase. Копия на устройстве нужна для быстрого открытия и сверяется с сервером.', 'Los datos reales se guardan en Supabase. La copia del dispositivo solo abre la pantalla más rápido y se ajusta al servidor.', 'Dữ liệu thật lưu trên Supabase. Bản trên thiết bị chỉ để mở nhanh và được khớp theo máy chủ.', 'ข้อมูลจริงเก็บใน Supabase สำเนาในเครื่องนี้เพื่อเปิดหน้าจอให้เร็ว และจะปรับตามเซิร์ฟเวอร์เมื่อเชื่อมต่อ', 'Data asli tersimpan di Supabase. Salinan di perangkat hanya mempercepat pembukaan dan disesuaikan dengan server.', '實資料保存在伺服器(Supabase)。本機副本僅用於快速開啟，連線時會與伺服器同步。', 'Les données réelles sont enregistrées dans Supabase. La copie sur cet appareil sert à ouvrir l’écran plus vite et s’aligne sur le serveur.', 'تُحفظ البيانات الحقيقية في Supabase. نسخة الجهاز لتسريع فتح الشاشة وتُطابق الخادم عند الاتصال.', 'वास्तविक डेटा Supabase में सहेजा जाता है। डिवाइस की प्रति केवल स्क्रीन जल्दी खोलने के लिए है और कनेक्ट होने पर सर्वर से मिलाई जाती है।']
  };

  /* 🗺️ 국가(대분류)·세부지역(소분류) 필터 라벨 (2026-12-16) */
  Object.assign(I18, {
    'erp.f.country': ["국가", "Country", "国家", "国", "Страна", "País", "Quốc gia", "ประเทศ", "Negara", "國家", "Pays", "الدولة", "देश"],
    'erp.f.countryAll': ["전체 국가", "All countries", "全部国家", "すべての国", "Все страны", "Todos los países", "Tất cả quốc gia", "ทุกประเทศ", "Semua negara", "所有國家", "Tous les pays", "كل الدول", "सभी देश"],
    'erp.f.subregion': ["세부지역", "Sub-region", "细分地区", "詳細地域", "Субрегион", "Subregión", "Tiểu vùng", "ภูมิภาคย่อย", "Sub-wilayah", "細分地區", "Sous-région", "المنطقة الفرعية", "उप-क्षेत्र"],
    'erp.f.subAll': ["전체 세부지역", "All sub-regions", "全部细分地区", "すべての詳細地域", "Все субрегионы", "Todas las subregiones", "Tất cả tiểu vùng", "ทุกภูมิภาคย่อย", "Semua sub-wilayah", "所有細分地區", "Toutes les sous-régions", "جميع المناطق الفرعية", "सभी उप-क्षेत्र"]
  });

  var used = {};
  var LANG = 'ko';
  function t(key, vars) {
    used[key] = 1;
    var row = I18[key];
    var i = LANGS.indexOf(LANG); if (i < 0) i = 0;
    var s = row ? (row[i] || row[1] || row[0]) : key;
    if (vars) for (var k in vars) s = s.split('{' + k + '}').join(vars[k]);
    return s;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function num(n) { n = Math.round(Number(n) || 0); return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function won(n) { var v = Math.round(Number(n) || 0); return '₩' + (v < 0 ? '-' : '') + num(Math.abs(v)); }
  function mm(n) { n = Number(n) || 0; return n >= 100000000 ? (n / 100000000).toFixed(1) + '억' : Math.round(n / 10000) + '만'; }
  function pct(a, b) { return b > 0 ? Math.round(a / b * 100) : 0; }
  function clamp(n, lo, hi) { n = Number(n) || 0; if (n < lo) n = lo; if (n > hi) n = hi; return n; }

  /* ------------------------------------------------------------- dates */
  function ymd(d) { var m = d.getMonth() + 1, dd = d.getDate(); return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (dd < 10 ? '0' : '') + dd; }
  /* this month + <off>, on <day> (clamped to that month's last day) — demo dates
     stay in the months ahead whenever the demo is first opened. */
  function md(off, day) {
    var n = new Date(), y = n.getFullYear(), m = n.getMonth() + off;
    var last = new Date(y, m + 1, 0).getDate();
    return ymd(new Date(y, m, Math.min(day, last)));
  }
  function d2(s) { var p = String(s).split('-'); return new Date(+p[0], (+p[1] || 1) - 1, +p[2] || 1); }
  function addDays(s, n) { var d = d2(s); d.setDate(d.getDate() + n); return ymd(d); }
  function todayStr() { return ymd(new Date()); }
  function diffDays(from, to) { return Math.round((d2(to) - d2(from)) / 86400000); }
  function fdate(s) {
    if (!s) return '';
    try { return d2(s).toLocaleDateString(LOC[LANG] || 'en-US', { year: 'numeric', month: 'short', day: 'numeric', weekday: 'short' }); }
    catch (e) { return s; }
  }
  function fdateShort(s) {
    if (!s) return '';
    try { return d2(s).toLocaleDateString(LOC[LANG] || 'en-US', { month: 'short', day: 'numeric' }); }
    catch (e) { return s; }
  }

  /* --------------------------------------------------------------- demo data */
  function seed() {
    var T = todayStr();
    /* Demo departures spread over this month and the next three, in eight
       countries and their regions, so every month chip has real numbers. */
    var ev = [
      { id: 'ev_kyushu', key: 'erp.ev.kyushu', scope: 'overseas', country: 'erp.ct.jp', region: 'erp.rg.fukuoka', dep: md(0, 10), nights: 2, partner: 'erp.pt.kyushu', target: 24, conf: 24, wait: 1, cancel: 0, book: 3, ready: true, rooms: { double: 4, single: 0 }, price: 1290000, paid: 30960000, cost: 25200000, commRate: 4.0, settle: false, memo: '하카타 4성 · 전용 버스 28인승' },
      { id: 'ev_namhae', key: 'erp.ev.namhae', scope: 'domestic', country: 'erp.ct.kr', region: 'erp.rg.gyeongnam', dep: md(0, 12), nights: 2, partner: 'erp.pt.namhae', target: 40, conf: 40, wait: 3, cancel: 1, book: 4, ready: true, rooms: { double: 1, single: 0 }, price: 590000, paid: 21600000, cost: 18400000, commRate: 4.5, settle: false, memo: '45인승 버스 1대 · 가이드 1명' },
      { id: 'ev_sapa', key: 'erp.ev.sapa', scope: 'overseas', country: 'erp.ct.vn', region: 'erp.rg.sapa', dep: md(0, 14), nights: 3, partner: 'erp.pt.sapa', target: 20, conf: 18, wait: 2, cancel: 1, book: 3, ready: true, rooms: { double: 1, single: 2 }, price: 890000, paid: 13000000, cost: 12700000, commRate: 3.5, settle: false, memo: '판시판 열차 · 산악 리조트 3박' },
      { id: 'ev_jeju', key: 'erp.ev.jeju', scope: 'domestic', country: 'erp.ct.kr', region: 'erp.rg.jeju', dep: md(0, 17), nights: 2, partner: 'erp.pt.jeju', target: 30, conf: 30, wait: 0, cancel: 2, book: 2, ready: true, rooms: { double: 3, single: 0 }, price: 780000, paid: 23400000, cost: 18900000, commRate: 4.0, settle: false, memo: '오션뷰 리조트 · 김포–제주 왕복' },
      { id: 'ev_yeosu', key: 'erp.ev.yeosu', scope: 'domestic', country: 'erp.ct.kr', region: 'erp.rg.jeonnam', dep: md(0, 20), nights: 2, partner: 'erp.pt.yeosu', target: 36, conf: 32, wait: 2, cancel: 0, book: 3, ready: false, rooms: { double: 2, single: 2 }, price: 560000, paid: 14000000, cost: 14000000, commRate: 4.0, settle: false, memo: '' },
      { id: 'ev_shanghai', key: 'erp.ev.shanghai', scope: 'overseas', country: 'erp.ct.cn', region: 'erp.rg.shanghai', dep: md(0, 23), nights: 2, partner: 'erp.pt.shanghai', target: 32, conf: 20, wait: 3, cancel: 0, book: 2, ready: false, rooms: { double: 2, single: 0 }, price: 950000, paid: 9500000, cost: 15000000, commRate: 4.5, settle: false, memo: '대한항공 · Grand Central Hotel' },
      { id: 'ev_hk', key: 'erp.ev.hk', scope: 'overseas', country: 'erp.ct.hk', region: 'erp.rg.hk', dep: md(0, 29), nights: 5, partner: 'erp.pt.hk', target: 28, conf: 26, wait: 2, cancel: 1, book: 4, ready: true, rooms: { double: 3, single: 0 }, price: 1450000, paid: 20000000, cost: 30500000, commRate: 4.0, settle: false, memo: '마카오 페리 왕복 포함' },
      { id: 'ev_danang', key: 'erp.ev.danang', scope: 'overseas', country: 'erp.ct.vn', region: 'erp.rg.danang', dep: md(1, 5), nights: 3, partner: 'erp.pt.danang', target: 24, conf: 12, wait: 5, cancel: 0, book: 2, ready: false, rooms: { double: 1, single: 0 }, price: 1190000, paid: 4000000, cost: 11300000, commRate: 3.5, settle: false, memo: '' },
      { id: 'ev_guizhou', key: 'erp.ev.guizhou', scope: 'overseas', country: 'erp.ct.cn', region: 'erp.rg.guizhou', dep: md(1, 8), nights: 4, partner: 'erp.pt.guizhou', target: 32, conf: 30, wait: 1, cancel: 0, book: 3, ready: true, rooms: { double: 2, single: 0 }, price: 1080000, paid: 21600000, cost: 26800000, commRate: 4.0, settle: false, memo: 'MTA-OB-GZ5 · 황과수 폭포 · 시진 고성' },
      { id: 'ev_okinawa', key: 'erp.ev.okinawa', scope: 'overseas', country: 'erp.ct.jp', region: 'erp.rg.okinawa', dep: md(1, 12), nights: 2, partner: 'erp.pt.okinawa', target: 24, conf: 16, wait: 3, cancel: 0, book: 2, ready: false, rooms: { double: 2, single: 0 }, price: 1150000, paid: 9200000, cost: 14200000, commRate: 4.0, settle: false, memo: '' },
      { id: 'ev_seoul', key: 'erp.ev.seoul', scope: 'domestic', country: 'erp.ct.kr', region: 'erp.rg.seoul', dep: md(1, 16), nights: 0, partner: 'erp.pt.gyeongju', target: 80, conf: 64, wait: 6, cancel: 2, book: 5, ready: false, rooms: null, price: 190000, paid: 9120000, cost: 9600000, commRate: 5.0, settle: false, memo: '기업 인센티브 · 당일 3코스' },
      { id: 'ev_hanoi', key: 'erp.ev.hanoi', scope: 'overseas', country: 'erp.ct.vn', region: 'erp.rg.hanoi', dep: md(1, 22), nights: 3, partner: 'erp.pt.hanoi', target: 28, conf: 28, wait: 0, cancel: 1, book: 3, ready: true, rooms: { double: 3, single: 0 }, price: 820000, paid: 22960000, cost: 19600000, commRate: 3.5, settle: false, memo: '하롱베이 선상 숙박 1박 포함' },
      { id: 'ev_bangkok', key: 'erp.ev.bangkok', scope: 'overseas', country: 'erp.ct.th', region: 'erp.rg.bangkok', dep: md(1, 27), nights: 3, partner: 'erp.pt.bangkok', target: 30, conf: 18, wait: 4, cancel: 0, book: 2, ready: false, rooms: { double: 2, single: 0 }, price: 990000, paid: 11880000, cost: 16200000, commRate: 4.0, settle: false, memo: '' },
      { id: 'ev_taipei', key: 'erp.ev.taipei', scope: 'overseas', country: 'erp.ct.tw', region: 'erp.rg.taipei', dep: md(2, 4), nights: 2, partner: 'erp.pt.taipei', target: 26, conf: 26, wait: 1, cancel: 0, book: 3, ready: true, rooms: { double: 2, single: 0 }, price: 870000, paid: 22620000, cost: 18400000, commRate: 4.0, settle: false, memo: '지우펀 · 스펀 천등 · 예류' },
      { id: 'ev_kaohsiung', key: 'erp.ev.kaohsiung', scope: 'overseas', country: 'erp.ct.tw', region: 'erp.rg.kaohsiung', dep: md(2, 9), nights: 2, partner: 'erp.pt.kaohsiung', target: 24, conf: 14, wait: 2, cancel: 1, book: 2, ready: false, rooms: { double: 1, single: 0 }, price: 840000, paid: 7000000, cost: 11200000, commRate: 3.5, settle: false, memo: '' },
      { id: 'ev_zhangjiajie', key: 'erp.ev.zhangjiajie', scope: 'overseas', country: 'erp.ct.cn', region: 'erp.rg.zhangjiajie', dep: md(2, 15), nights: 4, partner: 'erp.pt.zhangjiajie', target: 30, conf: 22, wait: 2, cancel: 0, book: 3, ready: false, rooms: { double: 2, single: 1 }, price: 1120000, paid: 15000000, cost: 21400000, commRate: 4.0, settle: false, memo: '천문산 유리잔도 · 장가계 국가삼림공원' },
      { id: 'ev_gyeongju', key: 'erp.ev.gyeongju', scope: 'domestic', country: 'erp.ct.kr', region: 'erp.rg.gyeongbuk', dep: md(2, 22), nights: 2, partner: 'erp.pt.gyeongju', target: 40, conf: 28, wait: 4, cancel: 1, book: 4, ready: false, rooms: { double: 0, single: 4 }, price: 520000, paid: 8400000, cost: 11500000, commRate: 3.5, settle: false, memo: '' },
      { id: 'ev_paris', key: 'erp.ev.paris', scope: 'overseas', country: 'erp.ct.eu', region: 'erp.rg.paris', dep: md(3, 5), nights: 6, partner: 'erp.pt.paris', target: 32, conf: 18, wait: 2, cancel: 1, book: 2, ready: false, rooms: { double: 4, single: 0 }, price: 3450000, paid: 22000000, cost: 51000000, commRate: 4.0, settle: false, memo: '파리 4박 · 루브르 · 베르사유 · 샤를드골 직항' },
      { id: 'ev_fukuoka_golf', key: 'erp.ev.fukuokaGolf', scope: 'overseas', country: 'erp.ct.jp', region: 'erp.rg.fukuoka', dep: md(3, 12), nights: 2, partner: 'erp.pt.fukuokaGolf', target: 16, conf: 16, wait: 0, cancel: 0, book: 2, ready: true, rooms: { double: 2, single: 0 }, price: 1580000, paid: 25280000, cost: 20500000, commRate: 3.5, settle: false, memo: '36홀 · 전용 캐디 · 셔틀' },
      { id: 'ev_jeju_spring', key: 'erp.ev.jejuSpring', scope: 'domestic', country: 'erp.ct.kr', region: 'erp.rg.jeju', dep: md(3, 20), nights: 2, partner: 'erp.pt.jeju', target: 30, conf: 20, wait: 5, cancel: 0, book: 3, ready: false, rooms: { double: 2, single: 0 }, price: 690000, paid: 9900000, cost: 13800000, commRate: 4.0, settle: false, memo: '유채꽃 · 성산일출봉 · 오름 트레킹' }
    ];
    var pd = {
      gamgyul: { key: 'erp.pd.gamgyul', seller: 'erp.sl.jeju', cat: 'domestic', price: 39000 },
      hongsam: { key: 'erp.pd.hongsam', seller: 'erp.sl.hansam', cat: 'domestic', price: 89000 },
      skincare: { key: 'erp.pd.skincare', seller: 'erp.sl.glow', cat: 'direct', price: 65000 },
      kimchi: { key: 'erp.pd.kimchi', seller: 'erp.sl.koreamart', cat: 'trade', price: 54000 },
      ramen: { key: 'erp.pd.ramen', seller: 'erp.sl.seoulfood', cat: 'trade', price: 32000 },
      massager: { key: 'erp.pd.massager', seller: 'erp.sl.tech', cat: 'direct', price: 129000 }
    };
    /* [product, paid days ago, qty, fee %, stage 0 paid · 1 shipping · 2 confirmed · 3 settled] */
    var rows = [
      ['gamgyul', 1, 2, 7.5, 0], ['hongsam', 2, 1, 8.0, 0], ['skincare', 3, 3, 7.0, 1],
      ['kimchi', 3, 2, 8.0, 1], ['ramen', 4, 5, 6.5, 1], ['massager', 5, 1, 7.5, 2],
      ['gamgyul', 6, 4, 7.0, 2], ['hongsam', 7, 2, 8.0, 3], ['skincare', 8, 2, 7.0, 3],
      ['kimchi', 9, 3, 6.0, 2], ['ramen', 10, 8, 6.5, 3], ['massager', 11, 2, 7.5, 3],
      ['gamgyul', 12, 1, 7.0, 3], ['kimchi', 13, 3, 6.5, 3], ['skincare', 14, 5, 8.0, 3],
      ['kimchi', 15, 1, 6.0, 2], ['ramen', 16, 6, 6.5, 3], ['massager', 17, 1, 8.0, 3],
      ['gamgyul', 0, 3, 7.5, 0], ['hongsam', 0, 1, 7.0, 0], ['skincare', 1, 1, 7.5, 1],
      ['kimchi', 2, 4, 8.0, 0], ['ramen', 5, 2, 6.0, 1], ['massager', 6, 3, 6.5, 2],
      ['gamgyul', 8, 2, 6.5, 2], ['hongsam', 9, 1, 7.5, 3], ['gamgyul', 18, 4, 7.0, 3],
      ['kimchi', 19, 2, 6.5, 3], ['ramen', 20, 10, 6.0, 3], ['massager', 21, 1, 7.0, 3]
    ];
    var seq = {};
    var orders = [];
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i], p = pd[r[0]];
      var paidAt = addDays(T, -r[1]);
      var confAt = r[4] >= 2 ? addDays(paidAt, 2) : '';
      var due = confAt ? addDays(confAt, 3) : '';
      var tag = paidAt.replace(/-/g, '').slice(2);
      seq[tag] = (seq[tag] || 0) + 1;
      orders.push({
        id: 'MK' + tag + '-' + (seq[tag] < 10 ? '0' : '') + seq[tag],
        pd: r[0], seller: p.seller, cat: p.cat, qty: r[2],
        amount: p.price * r[2], feeRate: r[3], paidAt: paidAt,
        status: r[4] >= 2 ? 'conf' : (r[4] === 1 ? 'ship' : 'paid'),
        confirmedAt: confAt, settled: r[4] === 3, settledAt: r[4] === 3 ? due : ''
      });
    }
    orders.sort(function (a, b) { return a.paidAt < b.paidAt ? 1 : (a.paidAt > b.paidAt ? -1 : 0); });

    /* ---- 거래처(매입) · 판매처(매출) · 고객(CRM) · 미수/지급 (v20261214a)
       Same rows the setup SQL seeds into erp_* (is_demo = true), so the screen
       looks the same before and after the tables are created. */
    var vend = [
      { id: 'v_kyushu', name: '규슈 랜드 (SJ Kyushu)', kind: 'land', country: 'erp.ct.jp', region: 'erp.rg.fukuoka', contact: '다나카', phone: '+81-92-271-8844', email: 'op@sjk-kyushu.jp', account: '미쓰이스미토모 1234567 / SJ KYUSHU', cycle: 'month', verified: true, memo: '하카타·벳푸 버스·가이드 포함', isDemo: 1 },
      { id: 'v_sapa', name: '사파노이 트래블', kind: 'land', country: 'erp.ct.vn', region: 'erp.rg.sapa', contact: 'Ms. Hoa', phone: '+84-20-3871-2200', email: '', account: '', cycle: 'after', verified: false, memo: '랜드사 검증 미완료 — 보증보험 확인 필요', isDemo: 1 },
      { id: 'v_kal', name: '대한항공 (KAL)', kind: 'air', country: 'erp.ct.kr', region: '', contact: '단체팀', phone: '02-6566-2001', email: '', account: '', cycle: 'week', verified: true, memo: '단체 10인 이상 그룹 요금', isDemo: 1 },
      { id: 'v_hakata', name: '하카타 그랜드 호텔', kind: 'hotel', country: 'erp.ct.jp', region: 'erp.rg.fukuoka', contact: '예약과', phone: '+81-92-000-0000', email: '', account: '', cycle: 'pre', verified: true, memo: '트윈 8실 · 조식 포함', isDemo: 1 },
      { id: 'v_bus', name: '하카타 관광버스', kind: 'move', country: 'erp.ct.jp', region: 'erp.rg.fukuoka', contact: 'Mr. Ito', phone: '', email: '', account: '', cycle: 'after', verified: false, memo: '45인승 1대 · 28인승 1대', isDemo: 1 }
    ];
    var chan = [
      { id: 'c_hana', name: '하나투어 강남지점', kind: 'b2b', commission: 5, contact: '김지원 실장', phone: '02-0000-1111', email: '', memo: '규슈·홋카이도 도매', isDemo: 1 },
      { id: 'c_kolon', name: '코오롱 그룹 총무팀', kind: 'corp', commission: 0, contact: '이 과장', phone: '02-0000-2222', email: '', memo: '기업 워크숍 · 40명', isDemo: 1 },
      { id: 'c_park', name: '박인솔 (산악회)', kind: 'leader', commission: 4, contact: '박인솔', phone: '010-0000-3333', email: '', memo: '충북 산악회 인솔', isDemo: 1 },
      { id: 'c_own', name: '자사몰 (memberstourkorea.com)', kind: 'own', commission: 0, contact: '', phone: '', email: '', memo: 'FIT 직판', isDemo: 1 }
    ];
    var cust = [
      { id: 'u_kim', name: '김서연', kind: 'fit', phone: '010-1111-2222', email: 'sy.kim@example.com', passport: addDays(T, 118), seat: '창가', meal: '채식', memo: '규슈 골프 재방문', trips: 2, isDemo: 1 },
      { id: 'u_junghun', name: '이정훈', kind: 'vip', phone: '010-2222-3333', email: '', passport: addDays(T, 830), seat: '앞좌석 2A', meal: '', memo: '연 3회 유럽 · 라운지 이용', trips: 7, isDemo: 1 },
      { id: 'u_chungbuk', name: '충북 산악회 박 회장', kind: 'group', phone: '010-3333-4444', email: '', passport: addDays(T, 560), seat: '', meal: '단체 한식', memo: '37+2명 사파 인솔 (2026-11)', trips: 4, isDemo: 1 }
    ];
    var sett = [
      { id: 's_hana_kyushu', dir: 'in', partyId: 'c_hana', partyName: '하나투어 강남지점', title: '규슈 3일 (스기노이) 24명', amount: 30960000, due: addDays(T, 7), status: 'due', doneAt: '', memo: '', isDemo: 1 },
      { id: 's_kolon_ws', dir: 'in', partyId: 'c_kolon', partyName: '코오롱 그룹 총무팀', title: '기업 워크숍 서울 3코스 40명', amount: 9120000, due: addDays(T, -4), status: 'due', doneAt: '', memo: '세금계산서 발행 완료', isDemo: 1 },
      { id: 's_kyushu_land', dir: 'out', partyId: 'v_kyushu', partyName: '규슈 랜드 (SJ Kyushu)', title: '하카타 4성 8실 · 버스 28인승', amount: 25200000, due: addDays(T, 10), status: 'wait', doneAt: '', memo: '', isDemo: 1 },
      { id: 's_kal_seat', dir: 'out', partyId: 'v_kal', partyName: '대한항공 (KAL)', title: '인천–후쿠오카 단체 24석', amount: 18600000, due: addDays(T, 2), status: 'wait', doneAt: '', memo: '발권 완료', isDemo: 1 },
      { id: 's_park_sapa', dir: 'in', partyId: 'c_park', partyName: '박인솔 (산악회)', title: '사파 3박 4일 인솔 커미션', amount: 3100000, due: addDays(T, -20), status: 'done', doneAt: addDays(T, -18), memo: '', isDemo: 1 },
      { id: 's_hotel_hakata', dir: 'out', partyId: 'v_hakata', partyName: '하카타 그랜드 호텔', title: '트윈 8실 2박', amount: 6400000, due: addDays(T, -12), status: 'done', doneAt: addDays(T, -12), memo: '', isDemo: 1 }
    ];
    return { v: 3, seededAt: T, role: 'partner', partner: ev[0].partner, seller: '', events: ev, orders: orders,
             vendors: vend, channels: chan, customers: cust, settles: sett };
  }

  /* --------------------------------------------------------------- store */
  var S = null;
  var U = { tab: 'travel', tv: 'dash', mo: '', ct: 'all', drg: 'all', scope: 'all', cty: 'all', region: 'all', vcty: 'all', vsub: 'all', partner: 'all', cat: 'all', seller: 'all', m: null, pin: null, pick: null, pinErr: '', hint: false, sb: '',
            cv: 'vendors', sd: 'all', sst: 'all', c: null };
  var ROOT = null;

  /* ------------------------------------------------------- admin gate
     관리자 코드는 소스에 평문으로 두지 않습니다 — window.MTA_AUTH(해시 대조)를 씁니다.
     새 탭·새 창에서 #erp 를 처음 열면 본사(원가·마진) 화면은 잠기고 파트너 보기로 시작합니다.
     관리자 코드를 넣은 탭에서만 이번 세션(새로고침 포함) 동안 본사 화면을 유지합니다. */
  var ADMIN_SESS = 'mta_erp_admin_ok_v1';
  var ADMIN_CODE = 'mta_erp_admin_code_v1';
  function adminOk(code) { return !!(window.MTA_AUTH && window.MTA_AUTH.adminOk(code)); }
  function adminSession() { try { return sessionStorage.getItem(ADMIN_SESS) === '1'; } catch (e) { return false; } }
  function markAdminSession() { try { sessionStorage.setItem(ADMIN_SESS, '1'); } catch (e) { /* private mode */ } }
  /* The normalised admin code stays in sessionStorage only (this tab, this
     session). It is the x-erp-pin header the erp_* RLS policies check as a
     SHA-256 digest — the plain code is never written to a file or the site. */
  function erpPin() { try { return sessionStorage.getItem(ADMIN_CODE) || ''; } catch (e) { return ''; } }
  function setErpPin(code) { try { sessionStorage.setItem(ADMIN_CODE, code); } catch (e) { /* private mode */ } }
  function firstPartner(s) {
    var ev = (s && s.events) || [];
    for (var i = 0; i < ev.length; i++) if (ev[i] && ev[i].partner) return ev[i].partner;
    return '';
  }

  function load() {
    var s = loadStored();
    if (s && s.role === 'admin' && !adminSession()) {
      /* 저장된 예전 세션이 본사로 남아 있어도, 새 세션에서는 파트너 보기로 잠급니다. */
      s.role = 'partner';
      s.partner = s.partner || firstPartner(s);
    }
    return s;
  }

  function loadStored() {
    try {
      var raw = localStorage.getItem(K);
      if (raw) {
        var d = JSON.parse(raw);
        if (d && d.events && d.orders && d.v === 3) return d;
        /* v1/v2 → v3: keep the travel board and MK orders the browser already
           had, add the classification ledgers from the demo seed. */
        if (d && d.events && d.orders) {
          var s = seed();
          s.events = d.events;
          if (d.orders && d.orders.length) s.orders = d.orders;
          if (d.role === 'partner' && d.partner) { s.role = 'partner'; s.partner = d.partner; }
          if (d.role === 'seller' && d.seller) { s.role = 'seller'; s.seller = d.seller; }
          if (d.vendors) s.vendors = d.vendors;
          if (d.channels) s.channels = d.channels;
          if (d.customers) s.customers = d.customers;
          if (d.settles) s.settles = d.settles;
          try { localStorage.setItem(K, JSON.stringify(s)); } catch (e2) { /* private mode */ }
          return s;
        }
      }
    } catch (e) { /* private mode */ }
    /* the pre-20261214 key: same steps, one generation older */
    try {
      var raw1 = localStorage.getItem(K1);
      if (raw1) {
        var o = JSON.parse(raw1);
        if (o && o.events && o.orders) {
          var s1 = seed();
          s1.events = o.events;
          if (o.orders && o.orders.length) s1.orders = o.orders;
          if (o.role === 'partner' && o.partner) { s1.role = 'partner'; s1.partner = o.partner; }
          if (o.role === 'seller' && o.seller) { s1.role = 'seller'; s1.seller = o.seller; }
          try { localStorage.setItem(K, JSON.stringify(s1)); } catch (e4) { /* private mode */ }
          return s1;
        }
      }
    } catch (e3) { /* private mode */ }
    return seed();
  }
  function save() { try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) { /* private mode */ } }

  function isAdmin() { return S.role === 'admin'; }

  /* --------------------------------------------------------------- calc */
  function calc(e) {
    var target = +e.target || 0, conf = +e.conf || 0, wait = +e.wait || 0, cancel = +e.cancel || 0;
    var left = Math.max(0, target - conf - wait);
    var sales = conf * (+e.price || 0);
    var paid = +e.paid || 0;
    var cost = +e.cost || 0;
    var comm = Math.round(sales * (+e.commRate || 0) / 100);
    var due = Math.max(0, sales - paid);
    var profit = sales - cost - comm;
    var twin = 0;
    if (e.rooms) twin = Math.max(0, Math.ceil((conf - (+e.rooms.double || 0) * 2 - (+e.rooms.single || 0)) / 2));
    return { target: target, conf: conf, wait: wait, cancel: cancel, left: left, sales: sales, paid: paid, cost: cost, comm: comm, due: due, profit: profit, twin: twin, fill: pct(conf, target) };
  }
  function ocalc(o) {
    var amt = +o.amount || 0, fee = Math.round(amt * (+o.feeRate || 0) / 100), net = amt - fee;
    var due = o.confirmedAt ? addDays(o.confirmedAt, 3) : '';
    var payable = !!(o.confirmedAt && diffDays(todayStr(), due) <= 0);
    var dday = o.confirmedAt ? diffDays(todayStr(), due) : null;
    return { amt: amt, fee: fee, net: net, due: due, payable: payable && !o.settled, dday: dday, settled: !!o.settled };
  }
  function sum(arr, f) { var t2 = 0; for (var i = 0; i < arr.length; i++) t2 += f(arr[i]) || 0; return t2; }

  /* --------------------------------------------------------------- lists */
  function evList() {
    var out = S.events.slice();
    if (S.role === 'partner') out = out.filter(function (e) { return e.partner === S.partner; });
    if (S.role === 'seller') return [];
    if (U.scope !== 'all') out = out.filter(function (e) { return e.scope === U.scope; });
    if (U.cty && U.cty !== 'all') out = out.filter(function (e) { return e.country === U.cty; });
    if (U.region !== 'all') out = out.filter(function (e) { return e.region === U.region; });
    if (U.partner !== 'all' && S.role === 'admin') out = out.filter(function (e) { return e.partner === U.partner; });
    out.sort(function (a, b) { return a.dep < b.dep ? -1 : (a.dep > b.dep ? 1 : 0); });
    return out;
  }
  function ordList() {
    var out = S.orders.slice();
    if (S.role === 'seller') out = out.filter(function (o) { return o.seller === S.seller; });
    if (S.role === 'partner') return [];
    if (U.cat !== 'all') out = out.filter(function (o) { return o.cat === U.cat; });
    if (U.seller !== 'all' && S.role === 'admin') out = out.filter(function (o) { return o.seller === U.seller; });
    out.sort(function (a, b) { return a.paidAt < b.paidAt ? 1 : (a.paidAt > b.paidAt ? -1 : 0); });
    return out;
  }
  function opt(list, cur, allKey) {
    var h = '<option value="all"' + (cur === 'all' ? ' selected' : '') + '>' + esc(t(allKey)) + '</option>';
    for (var i = 0; i < list.length; i++) {
      h += '<option value="' + esc(list[i][0]) + '"' + (cur === list[i][0] ? ' selected' : '') + '>' + esc(list[i][1]) + '</option>';
    }
    return h;
  }
  function uniq(arr) { var o = {}, out = []; for (var i = 0; i < arr.length; i++) if (!o[arr[i]]) { o[arr[i]] = 1; out.push(arr[i]); } return out; }

  /* ---- 2026-12-16 국가(대분류) × 세부지역(소분류) ----
     거래처(랜드사)의 region 컬럼(text)은 "국가키|세부지역키" 로 보관합니다(예: erp.ct.jp|erp.rg.fukuoka).
     예전 행(지역키만 있는 값)은 RG_CTY 로 국가를 채워 읽습니다. */
  var RG_CTY = { 'erp.rg.fukuoka': 'erp.ct.jp', 'erp.rg.okinawa': 'erp.ct.jp', 'erp.rg.shanghai': 'erp.ct.cn',
    'erp.rg.guizhou': 'erp.ct.cn', 'erp.rg.zhangjiajie': 'erp.ct.cn', 'erp.rg.hk': 'erp.ct.hk', 'erp.rg.danang': 'erp.ct.vn',
    'erp.rg.sapa': 'erp.ct.vn', 'erp.rg.hanoi': 'erp.ct.vn', 'erp.rg.bangkok': 'erp.ct.th', 'erp.rg.taipei': 'erp.ct.tw',
    'erp.rg.kaohsiung': 'erp.ct.tw', 'erp.rg.paris': 'erp.ct.eu', 'erp.rg.seoul': 'erp.ct.kr', 'erp.rg.gyeongnam': 'erp.ct.kr',
    'erp.rg.jeonnam': 'erp.ct.kr', 'erp.rg.gyeongbuk': 'erp.ct.kr', 'erp.rg.jeju': 'erp.ct.kr' };
  var CTY_LIST = ['erp.ct.kr', 'erp.ct.jp', 'erp.ct.cn', 'erp.ct.vn', 'erp.ct.th', 'erp.ct.tw', 'erp.ct.hk', 'erp.ct.eu'];
  var RG_BY_CTY = {
    'erp.ct.kr': ['erp.rg.seoul', 'erp.rg.gyeongnam', 'erp.rg.jeonnam', 'erp.rg.gyeongbuk', 'erp.rg.jeju'],
    'erp.ct.jp': ['erp.rg.fukuoka', 'erp.rg.okinawa'],
    'erp.ct.cn': ['erp.rg.shanghai', 'erp.rg.guizhou', 'erp.rg.zhangjiajie'],
    'erp.ct.vn': ['erp.rg.danang', 'erp.rg.sapa', 'erp.rg.hanoi'],
    'erp.ct.th': ['erp.rg.bangkok'],
    'erp.ct.tw': ['erp.rg.taipei', 'erp.rg.kaohsiung'],
    'erp.ct.hk': ['erp.rg.hk'],
    'erp.ct.eu': ['erp.rg.paris']
  };
  function vRegion(v) {
    var raw = String((v && v.region) || ''), cty = String((v && v.country) || '');
    if (raw.indexOf('|') >= 0) { var pr = raw.split('|'); return { country: pr[0] || cty, region: pr[1] || '' }; }
    if (CTY_LIST.indexOf(raw) >= 0) return { country: raw, region: '' };
    if (!cty) cty = RG_CTY[raw] || '';
    return { country: cty, region: raw };
  }
  function ctyOpts(cur) {
    var o = '<option value="">—</option>';
    CTY_LIST.forEach(function (c) { o += '<option value="' + c + '"' + (cur === c ? ' selected' : '') + '>' + esc(t(c)) + '</option>'; });
    return o;
  }
  function rgOpts(cty, cur) {
    var list = (RG_BY_CTY[cty] || []).slice();
    if (cur && list.indexOf(cur) < 0) list.push(cur);
    var o = '<option value="">—</option>';
    list.forEach(function (r) { o += '<option value="' + r + '"' + (cur === r ? ' selected' : '') + '>' + esc(t(r)) + '</option>'; });
    return o;
  }

  /* --------------------------------------------------------------- render */
  function sbChip() {
    var live = SBX.mode === 'live';
    var txt;
    if (U.sb === 'checking') txt = t('erp.bd.checking');
    else if (live) txt = t('erp.bd.live') + ' · ' + t('erp.cr.sum', { n: SBX.rows });
    else {
      var why = SBX.why === 'sql' ? 'erp.bd.sql' : (SBX.why === 'denied' ? 'erp.bd.denied' : (SBX.why === 'net' ? 'erp.bd.net' : 'erp.bd.admin'));
      txt = t('erp.bd.local') + ' · ' + t(why);
    }
    return '<button type="button" class="erp-mchip sb" data-erp="sb"><span class="dot' + (live ? '' : ' wait') + '"></span>' + esc(txt) + '</button>';
  }

  /* 🔗 판매사(AGT-) 코드 — 이 기기로 들어온 예약에 자동으로 붙는 코드 (2026-12-16) */
  function agentChip() {
    var code = '';
    try {
      var v = JSON.parse(localStorage.getItem('mta_agent_v1') || 'null');
      if (v && /^AGT-[A-Z0-9]{4,10}$/.test(String(v.code || ''))) code = String(v.code);
    } catch (e) { code = ''; }
    if (!code) return '';
    return '<span class="erp-mchip" title="이 기기로 들어온 예약·문의에 자동으로 붙습니다">🔗 판매사 <b>' + esc(code) + '</b></span>';
  }
  function hero() {
    return '<div class="erp-hero"><div class="container">' +
      '<span class="erp-eyebrow"><i></i>' + esc(t('erp.eyebrow')) + '</span>' +
      '<h1>' + esc(t('erp.title')) + '</h1>' +
      '<p>' + esc(t('erp.sub')) + '</p>' +
      '<div class="erp-metarow">' +
        sbChip() +
        '<span class="erp-mchip">🧪 ' + esc(t('erp.demo')) + '</span>' +
        '<span class="erp-mchip">📅 <b>' + esc(fdate(todayStr())) + '</b></span>' +
        agentChip() +
      '</div>' +
      '<div class="erp-metarow" style="margin-top:8px">' +
        '<a class="erp-mchip" href="#partner" style="text-decoration:none">🤝 ' + esc(t('erp.go.partner')) + ' →</a>' +
        '<a class="erp-mchip" href="#sellers" style="text-decoration:none">🏷️ ' + esc(t('erp.go.sellers')) + ' →</a>' +
      '</div></div></div>';
  }

  function tabs() {
    var tr = S.events.filter(function (e) { return S.role !== 'partner' || e.partner === S.partner; }).length;
    var mk = S.role === 'partner' ? 0 : S.orders.filter(function (o) { return S.role !== 'seller' || o.seller === S.seller; }).length;
    var crm = S.vendors.length + S.channels.length + S.customers.length;
    return '<div class="erp-tabs" role="tablist">' +
      '<button type="button" role="tab" aria-selected="' + (U.tab === 'travel') + '" class="erp-tab' + (U.tab === 'travel' ? ' on' : '') + '" data-erp="tab" data-v="travel">' +
        '<span class="ic">✈️</span><span class="tx"><b>' + esc(t('erp.tab.travel')) + '</b><small>' + esc(t('erp.tab.travelSub')) + '</small></span><span class="n">' + tr + '</span></button>' +
      '<button type="button" role="tab" aria-selected="' + (U.tab === 'mk') + '" class="erp-tab' + (U.tab === 'mk' ? ' on' : '') + '" data-erp="tab" data-v="mk">' +
        '<span class="ic">🛍️</span><span class="tx"><b>' + esc(t('erp.tab.mk')) + '</b><small>' + esc(t('erp.tab.mkSub')) + '</small></span><span class="n">' + mk + '</span></button>' +
      '<button type="button" role="tab" aria-selected="' + (U.tab === 'crm') + '" class="erp-tab wide' + (U.tab === 'crm' ? ' on' : '') + '" data-erp="tab" data-v="crm">' +
        '<span class="ic">🗂️</span><span class="tx"><b>' + esc(t('erp.tab.crm')) + '</b><small>' + esc(t('erp.tab.crmSub')) + '</small></span><span class="n">' + crm + '</span></button>' +
      '</div>';
  }

  function roleBar() {
    var name = '', view = '', scope = '';
    if (S.role === 'admin') { view = t('erp.role.viewingAdmin'); scope = t('erp.role.scopeAdmin'); }
    else if (S.role === 'partner') { name = t(S.partner); view = t('erp.role.viewingPartner', { name: name }); scope = t('erp.role.scopePartner'); }
    else { name = t(S.seller); view = t('erp.role.viewingSeller', { name: name }); scope = t('erp.role.scopeSeller'); }
    function b(role, label, locked) {
      return '<button type="button" class="' + (S.role === role ? 'on' : '') + '" data-erp="role" data-v="' + role + '">' +
        esc(label) + (locked ? '<span class="lk">🔒</span>' : '') + '</button>';
    }
    return '<div class="erp-rolebar">' +
      '<div class="erp-roleinfo"><b>' + esc(view) + '</b><small>' + esc(scope) + '</small></div>' +
      '<div class="erp-seg" role="group" aria-label="' + esc(t('erp.role')) + '">' +
        b('admin', t('erp.role.admin'), S.role !== 'admin') + b('partner', t('erp.role.partner'), false) + b('seller', t('erp.role.seller'), false) +
      '</div></div>';
  }

  function foot() {
    var resetBtn = isAdmin()
      ? ' <button type="button" class="erp-mchip sb" style="margin-left:6px;background:#fff;color:#0A7F7D;border-color:#CDE9E3" data-erp="reset-demo">↺ ' + esc(t('erp.reset')) + '</button>'
      : '';
    var txt = SBX.mode === 'live' ? t('erp.footLive') : t('erp.foot');
    return '<div class="erp-note">ℹ️ <span>' + esc(txt) + resetBtn + '</span></div>';
  }

  /* ---- travel ---- */
  function travelView() {
    if (S.role === 'seller') return '<div class="erp-empty" style="margin-top:18px">🛍️ ' + esc(t('erp.noTravel')) + '</div>';
    var h = subNav();
    if (U.tv === 'board') {
      var list = evList();
      h += filtersTravel(list) + kpisTravel(list) + boardSection(list) + settleSection(list);
    } else {
      h += dashView();
    }
    return h;
  }

  function subNav() {
    var cur = scopeEvents().filter(function (e) { return ymOf(e.dep) === curYm(); }).length;
    function b(v, ic, label, n) {
      return '<button type="button" role="tab" aria-selected="' + (U.tv === v) + '" class="erp-subtab' + (U.tv === v ? ' on' : '') + '" data-erp="tv" data-v="' + v + '">' +
        '<span class="ic">' + ic + '</span><b>' + esc(label) + '</b>' + (n ? '<span class="n">' + n + '</span>' : '') + '</button>';
    }
    return '<div class="erp-subnav" role="tablist">' + b('dash', '📅', t('erp.tv.dash'), cur) + b('board', '📋', t('erp.tv.board'), 0) + '</div>';
  }

  function filtersTravel(list) {
    var base = S.events.slice();
    if (S.role === 'partner') base = base.filter(function (e) { return e.partner === S.partner; });
    if (S.role === 'seller') base = [];
    var ctyCur = U.cty || 'all';
    var cties = uniq(base.map(function (e) { return e.country; }).filter(Boolean)).sort(function (a, b) { return t(a).localeCompare(t(b)); });
    var rgPool = ctyCur === 'all' ? base : base.filter(function (e) { return e.country === ctyCur; });
    var regions = uniq(rgPool.map(function (e) { return e.region; })).filter(Boolean).sort(function (a, b) { return t(a).localeCompare(t(b)); });
    if (U.region !== 'all' && regions.indexOf(U.region) < 0) U.region = 'all';
    var partners = uniq(S.events.map(function (e) { return e.partner; })).sort();
    var scopes = [['all', 'erp.f.all'], ['domestic', 'erp.f.domestic'], ['overseas', 'erp.f.overseas']];
    var chips = '';
    for (var i = 0; i < scopes.length; i++) {
      chips += '<button type="button" class="erp-chip' + (U.scope === scopes[i][0] ? ' on' : '') + '" data-erp="scope" data-v="' + scopes[i][0] + '">' + esc(t(scopes[i][1])) + '</button>';
    }
    return '<div class="erp-filters"><div class="erp-frow">' +
      '<div class="erp-chips" role="group">' + chips + '</div>' +
      '<span class="erp-count">' + esc(t('erp.f.count', { n: list.length })) + '</span>' +
      '<button type="button" class="erp-reset" data-erp="reset">↺ ' + esc(t('erp.f.reset')) + '</button>' +
      '</div><div class="erp-frow">' +
      '<label class="erp-sel"><span class="lbl">' + esc(t('erp.f.country')) + '</span><select data-erp-f="cty">' +
        opt(cties.map(function (c) { return [c, t(c)]; }), ctyCur, 'erp.f.countryAll') + '</select></label>' +
      '<label class="erp-sel"><span class="lbl">' + esc(t('erp.f.subregion')) + '</span><select data-erp-f="region">' +
        opt(regions.map(function (r) { return [r, t(r)]; }), U.region, 'erp.f.subAll') + '</select></label>' +
      (isAdmin() ? '<label class="erp-sel"><span class="lbl">' + esc(t('erp.f.partner')) + '</span><select data-erp-f="partner">' +
        opt(partners.map(function (p) { return [p, t(p)]; }), U.partner, 'erp.f.partnerAll') + '</select></label>' : '') +
      '</div></div>';
  }

  function kpi(cls, label, value, sub) {
    return '<div class="erp-kpi' + (cls ? ' ' + cls : '') + '"><small>' + esc(label) + '</small><b>' + value + '</b>' +
      (sub ? '<span class="sub">' + sub + '</span>' : '') + '</div>';
  }

  function kpisTravel(list) {
    var h = '<div class="erp-kpis">';
    if (isAdmin()) {
      var sales = sum(list, function (e) { return calc(e).sales; });
      var paid = sum(list, function (e) { return +e.paid || 0; });
      var cost = sum(list, function (e) { return +e.cost || 0; });
      var due = sum(list, function (e) { return calc(e).due; });
      var comm = sum(list, function (e) { return calc(e).comm; });
      var profit = sales - cost - comm;
      var pax = sum(list, function (e) { return +e.conf || 0; });
      h += kpi('hl', t('erp.k.sales'), won(sales), esc(t('erp.k.names', { n: num(pax) })));
      h += kpi('', t('erp.k.paid'), won(paid), esc(t('erp.k.paidRate', { n: pct(paid, sales) })));
      h += kpi('', t('erp.k.cost'), won(cost), '');
      h += kpi('warn', t('erp.k.due'), won(due), '');
      h += kpi('ok', t('erp.k.profit'), won(profit), esc(t('erp.k.margin', { n: pct(profit, sales) })));
      h += kpi('', t('erp.k.comm'), won(comm), '3–5%');
    } else {
      var conf = sum(list, function (e) { return +e.conf || 0; });
      var left = sum(list, function (e) { return calc(e).left; });
      var c1 = sum(list.filter(function (e) { return !e.settle; }), function (e) { return calc(e).comm; });
      var c2 = sum(list.filter(function (e) { return e.settle; }), function (e) { return calc(e).comm; });
      h += kpi('hl', t('erp.k.myConf'), num(conf), '');
      h += kpi('warn', t('erp.k.myLeft'), num(left), '');
      h += kpi('ok', t('erp.k.myComm'), won(c1), '');
      h += kpi('', t('erp.k.mySettled'), won(c2), '');
      h += kpi('', t('erp.k.myEvents'), num(list.length), '');
    }
    h += '</div>';
    return h;
  }

  function boardSection(list) {
    var h = '<section class="erp-sec"><div class="erp-sech"><div><h2>📋 ' + esc(t('erp.board.title')) + '</h2>' +
      '<p>' + esc(t('erp.board.sub')) + '</p></div></div>';
    if (!list.length) return h + '<div class="erp-empty">' + esc(t('erp.empty')) + '</div></section>';
    h += '<div class="erp-board">';
    for (var i = 0; i < list.length; i++) h += evCard(list[i]);
    return h + '</div></section>';
  }

  function evCard(e) {
    var c = calc(e), dd = diffDays(todayStr(), e.dep);
    var dcls = dd < 0 ? 'done' : (dd <= 3 ? 'soon' : '');
    var dTxt = dd < 0 ? t('erp.ev.past') : (dd === 0 ? t('erp.ev.today') : t('erp.ev.day', { n: dd }));
    var confP = c.target ? Math.min(100, c.conf / c.target * 100) : 0;
    var waitP = c.target ? Math.min(100 - confP, c.wait / c.target * 100) : 0;
    var cancP = c.target ? Math.min(100 - confP - waitP, c.cancel / c.target * 100) : 0;
    var rooms = e.rooms
      ? '<span class="room">🛏 ' + esc(t('erp.room.twin')) + ' ' + c.twin + '</span>' +
        '<span class="room">' + esc(t('erp.room.double')) + ' ' + (+e.rooms.double || 0) + '</span>' +
        '<span class="room">' + esc(t('erp.room.single')) + ' ' + (+e.rooms.single || 0) + '</span>'
      : '<span class="room day">' + esc(t('erp.room.day')) + '</span>';
    var money = isAdmin()
      ? '<div class="erp-evmeta" style="margin-top:2px">💰 ' + esc(t('erp.ev.paidLine', { p: won(c.paid), d: won(c.due) })) + '</div>'
      : '<div class="erp-evmeta" style="margin-top:2px"><span class="comm">' + esc(t('erp.ev.commShort', { v: won(c.comm) })) + '</span></div>';
    return '<article class="erp-ev' + (e.ready ? ' ready' : '') + (dd < 0 ? ' past' : '') + '">' +
      '<div class="erp-evtop">' +
        '<span class="erp-badge ' + (e.scope === 'domestic' ? 'dom' : 'out') + '">' + (e.scope === 'domestic' ? '🇰🇷' : '🌏') + ' ' + esc(t(e.country)) + '</span>' +
        '<span class="erp-badge ' + (e.ready ? 'ready' : 'wait') + '">' + (e.ready ? '✓ ' : '… ') + esc(t(e.ready ? 'erp.badge.ready' : 'erp.badge.collecting')) + '</span>' +
        '<span class="erp-badge dday ' + dcls + '">' + esc(dTxt) + '</span>' +
      '</div>' +
      '<h3>' + esc(t(e.key)) + '</h3>' +
      '<div class="sub">' + esc(t(e.region)) + ' · <b>' + esc(t(e.partner)) + '</b><br>' + esc(t('erp.ev.dep', { d: fdate(e.dep) })) + '</div>' +
      '<div class="erp-people">' +
        '<div><b>' + c.target + '</b><span>' + esc(t('erp.board.target')) + '</span></div>' +
        '<div class="conf"><b>' + c.conf + '</b><span>' + esc(t('erp.board.conf')) + '</span></div>' +
        '<div><b>' + c.wait + '</b><span>' + esc(t('erp.board.wait')) + '</span></div>' +
        '<div><b>' + c.cancel + '</b><span>' + esc(t('erp.board.cancel')) + '</span></div>' +
        '<div class="left"><b>' + c.left + '</b><span>' + esc(t('erp.board.left')) + '</span></div>' +
      '</div>' +
      '<div class="erp-bar" title="' + esc(t('erp.board.rate', { n: c.fill })) + '"><i class="c" style="width:' + confP.toFixed(1) + '%"></i><i class="w" style="width:' + waitP.toFixed(1) + '%"></i><i class="x" style="width:' + cancP.toFixed(1) + '%"></i></div>' +
      '<div class="erp-evmeta">' + rooms + '</div>' + money +
      '<div class="erp-evfoot">' +
        '<button type="button" class="erp-step" data-erp="ev-dec" data-id="' + esc(e.id) + '" aria-label="' + esc(t('erp.ev.sub')) + '" title="' + esc(t('erp.ev.sub')) + '">−</button>' +
        '<button type="button" class="erp-step plus" data-erp="ev-inc" data-id="' + esc(e.id) + '" aria-label="' + esc(t('erp.ev.add')) + '" title="' + esc(t('erp.ev.add')) + '">+</button>' +
        '<button type="button" class="erp-more" data-erp="ev-open" data-id="' + esc(e.id) + '">' + esc(t('erp.ev.detail')) + ' ›</button>' +
      '</div></article>';
  }

  /* ------------------------------------------------- 월별·날짜별·국가·지역 대시보드
     최고 관리자(전사) / 파트너(본인 담당만) 두 범위로 같은 화면을 그립니다.
     파트너 범위에서는 타 파트너·전사 매출과 원가·마진이 생성되지 않습니다. */
  var CORDER = ['erp.ct.kr', 'erp.ct.jp', 'erp.ct.cn', 'erp.ct.vn', 'erp.ct.th', 'erp.ct.tw', 'erp.ct.hk', 'erp.ct.eu'];
  var CFLAG = { 'erp.ct.kr': '🇰🇷', 'erp.ct.jp': '🇯🇵', 'erp.ct.cn': '🇨🇳', 'erp.ct.vn': '🇻🇳', 'erp.ct.th': '🇹🇭', 'erp.ct.tw': '🇹🇼', 'erp.ct.hk': '🇭🇰', 'erp.ct.eu': '🇪🇺' };

  function scopeEvents() {
    var out = S.events.slice();
    if (S.role === 'partner') out = out.filter(function (e) { return e.partner === S.partner; });
    if (S.role === 'seller') return [];
    return out;
  }
  function ymOf(dep) { return String(dep || '').slice(0, 7); }
  function curYm() { return todayStr().slice(0, 7); }
  function monthKeys() {
    var m = uniq(scopeEvents().map(function (e) { return ymOf(e.dep); })).sort();
    var c = curYm();
    if (m.indexOf(c) < 0) { m.push(c); m.sort(); }
    return m;
  }
  function fmon(ym) {
    try { return d2(ym + '-01').toLocaleDateString(LOC[LANG] || 'en-US', { year: 'numeric', month: 'long' }); }
    catch (e) { return ym; }
  }
  function fwd(s) {
    try { return d2(s).toLocaleDateString(LOC[LANG] || 'en-US', { month: 'numeric', day: 'numeric', weekday: 'short' }); }
    catch (e) { return s; }
  }
  function byDep(a, b) {
    if (a.dep !== b.dep) return a.dep < b.dep ? -1 : 1;
    return a.country < b.country ? -1 : (a.country > b.country ? 1 : 0);
  }
  function agg(list) {
    var a = { n: list.length, conf: 0, target: 0, wait: 0, cancel: 0, ready: 0, book: 0, sales: 0, comm: 0, cost: 0, paid: 0 };
    for (var i = 0; i < list.length; i++) {
      var e = list[i], c = calc(e);
      a.conf += c.conf; a.target += c.target; a.wait += c.wait; a.cancel += c.cancel;
      a.book += (+e.book || 0); a.sales += c.sales; a.comm += c.comm; a.cost += c.cost; a.paid += c.paid;
      if (e.ready) a.ready++;
    }
    a.left = Math.max(0, a.target - a.conf - a.wait);
    a.fill = pct(a.conf, a.target);
    a.profit = a.sales - a.cost - a.comm;
    return a;
  }

  function dashView() {
    var all = scopeEvents();
    var months = monthKeys();
    var mo = U.mo || curYm();
    if (mo !== 'all' && months.indexOf(mo) < 0) mo = curYm();
    var inMonth = mo === 'all' ? all : all.filter(function (e) { return ymOf(e.dep) === mo; });

    var map = {}, order = [];
    for (var i = 0; i < inMonth.length; i++) {
      var e = inMonth[i];
      if (!map[e.country]) { map[e.country] = []; order.push(e.country); }
      map[e.country].push(e);
    }
    order.sort(function (a, b) {
      var ia = CORDER.indexOf(a), ib = CORDER.indexOf(b);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
    var ct = U.ct || 'all';
    if (ct !== 'all' && !map[ct]) ct = 'all';
    var inCty = ct === 'all' ? inMonth : map[ct];
    var rgs = uniq(inCty.map(function (e) { return e.region; }));
    rgs.sort(function (a, b) { return t(a) < t(b) ? -1 : (t(a) > t(b) ? 1 : 0); });
    var drg = U.drg || 'all';
    if (drg !== 'all' && rgs.indexOf(drg) < 0) drg = 'all';
    var rows = (drg === 'all' ? inCty.slice() : inCty.filter(function (e) { return e.region === drg; }));
    rows.sort(byDep);

    var A = agg(inMonth), AC = agg(inCty), AR = agg(rows);
    var adm = isAdmin();

    var h = '<section class="erp-sec erp-dash"><div class="erp-sech"><div><h2>📅 ' + esc(t('erp.dash.title')) + '</h2>' +
      '<p>' + esc(t(adm ? 'erp.dash.sub' : 'erp.dash.subPartner')) + '</p></div>' +
      '<span class="erp-scope' + (adm ? ' admin' : '') + '">' +
      esc(adm ? t('erp.dash.admin') : t('erp.dash.partner', { name: S.partner ? t(S.partner) : '' })) + '</span></div>';

    /* ---- month selector ---- */
    var mi = months.indexOf(mo);
    h += '<div class="erp-mobar">' +
      '<button type="button" class="erp-mobtn" data-erp="mo-move" data-v="-1" aria-label="' + esc(t('erp.mo.prev')) + '" title="' + esc(t('erp.mo.prev')) + '"' + (mi <= 0 ? ' data-dis="1"' : '') + '>‹</button>' +
      '<div class="erp-mochips" role="group" aria-label="' + esc(t('erp.mo.all')) + '">' +
      '<button type="button" class="erp-chip' + (mo === 'all' ? ' on' : '') + '" data-erp="mo" data-v="all">' + esc(t('erp.mo.all')) + '</button>';
    for (var m = 0; m < months.length; m++) {
      h += '<button type="button" class="erp-chip' + (mo === months[m] ? ' on' : '') + '" data-erp="mo" data-v="' + esc(months[m]) + '">' + esc(fmon(months[m])) + '</button>';
    }
    h += '</div><button type="button" class="erp-mobtn" data-erp="mo-move" data-v="1" aria-label="' + esc(t('erp.mo.next')) + '" title="' + esc(t('erp.mo.next')) + '"' +
      ((mo !== 'all' && mi >= months.length - 1) || (mo === 'all' && !months.length) ? ' data-dis="1"' : '') + '>›</button></div>';

    h += '<div class="erp-dsum">' +
      '<span class="k">' + esc(t('erp.a.events')) + ' <b>' + num(A.n) + '</b></span>' +
      '<span class="k">' + esc(t('erp.a.conf')) + ' <b>' + num(A.conf) + '</b>/' + num(A.target) + '</span>' +
      '<span class="k">' + esc(t('erp.a.ready')) + ' <b>' + num(A.ready) + '</b></span>' +
      '<span class="k">' + esc(t('erp.a.wait')) + ' <b>' + num(A.wait) + '</b></span>' +
      '<span class="k">' + esc(t('erp.a.book')) + ' <b>' + num(A.book) + '</b></span>' +
      (adm ? '<span class="k">' + esc(t('erp.c.sales')) + ' <b>' + won(A.sales) + '</b></span>' : '') +
      '</div>';

    /* ---- KPI row ---- */
    h += '<div class="erp-kpis">' +
      kpi('hl', t('erp.a.conf') + ' / ' + t('erp.a.target'), num(A.conf) + ' / ' + num(A.target), esc(t('erp.board.rate', { n: A.fill }))) +
      (adm
        ? kpi('', t('erp.c.sales'), won(A.sales), esc(t('erp.a.book')) + ' ' + num(A.book)) +
          kpi('ok', t('erp.a.profit'), won(A.profit), esc(t('erp.k.margin', { n: pct(A.profit, A.sales) }))) +
          kpi('', t('erp.a.ready') + ' · ' + t('erp.a.wait'), num(A.ready) + ' · ' + num(A.wait), esc(t('erp.a.events')) + ' ' + num(A.n))
        : kpi('ok', t('erp.a.comm'), won(A.comm), '') +
          kpi('', t('erp.a.ready') + ' · ' + t('erp.a.wait'), num(A.ready) + ' · ' + num(A.wait), esc(t('erp.a.events')) + ' ' + num(A.n)) +
          kpi('warn', t('erp.a.book'), num(A.book), '')
      ) +
      '</div>';

    /* ---- country cards ---- */
    h += '<div class="erp-cthead"><h3>🌏 ' + esc(t('erp.cty.title')) + '</h3><span class="hi">' + esc(t('erp.cty.hint')) + '</span></div>' +
      '<div class="erp-ctgrid">' + ctyCard('all', '🌏', t('erp.cty.all'), A, ct === 'all');
    for (var c2 = 0; c2 < order.length; c2++) {
      h += ctyCard(order[c2], CFLAG[order[c2]] || '🌏', t(order[c2]), agg(map[order[c2]]), ct === order[c2]);
    }
    h += '</div>';

    /* ---- regions of the selected country ---- */
    if (ct !== 'all') {
      h += '<div class="erp-rgpanel"><div class="erp-rghead"><h3>🗺 ' + esc(t('erp.rg.title')) + ' · ' + esc(t(ct)) + '</h3>' +
        '<span class="tot">' + esc(adm ? t('erp.c.sales') : t('erp.a.comm')) + ' ' + won(adm ? AC.sales : AC.comm) + '</span></div>' +
        '<div class="erp-rgchips" role="group">' +
        '<button type="button" class="erp-chip' + (drg === 'all' ? ' on' : '') + '" data-erp="drg" data-v="all">' + esc(t('erp.f.regionAll')) + '</button>';
      for (var r = 0; r < rgs.length; r++) {
        h += '<button type="button" class="erp-chip' + (drg === rgs[r] ? ' on' : '') + '" data-erp="drg" data-v="' + esc(rgs[r]) + '">' + esc(t(rgs[r])) + '</button>';
      }
      h += '</div><div class="erp-tblwrap"><table class="erp-tbl erp-rgtbl"><thead><tr>' +
        '<th>' + esc(t('erp.c.region')) + '</th>' +
        '<th class="num c-rg-ev">' + esc(t('erp.a.events')) + '</th>' +
        '<th class="num">' + esc(t('erp.c.pax')) + '</th>' +
        '<th class="num">' + esc(t('erp.a.ready')) + '</th>' +
        '<th class="num c-rg-bk">' + esc(t('erp.a.book')) + '</th>' +
        '<th class="num">' + esc(adm ? t('erp.c.sales') : t('erp.a.comm')) + '</th>' +
        '</tr></thead><tbody>';
      for (var r2 = 0; r2 < rgs.length; r2++) {
        var g = agg(inCty.filter(function (x) { return x.region === rgs[r2]; }));
        h += '<tr data-erp="drg" data-v="' + esc(rgs[r2]) + '"' + (drg === rgs[r2] ? ' class="on"' : '') + '>' +
          '<td><span class="nm">' + esc(t(rgs[r2])) + '</span></td>' +
          '<td class="num c-rg-ev">' + num(g.n) + '</td>' +
          '<td class="num">' + num(g.conf) + ' / ' + num(g.target) + '</td>' +
          '<td class="num">' + num(g.ready) + '</td>' +
          '<td class="num c-rg-bk">' + num(g.book) + '</td>' +
          '<td class="num">' + won(adm ? g.sales : g.comm) + '</td></tr>';
      }
      h += '</tbody></table></div></div>';
    }

    /* ---- dated list ---- */
    h += '<div class="erp-dlhead"><div><h3>📅 ' + esc(t('erp.dl.title')) + '</h3><p>' + esc(t('erp.dl.sub')) + '</p></div>' +
      '<span class="erp-count">' + esc(t('erp.f.count', { n: rows.length })) + ' · ' + esc(t('erp.a.conf')) + ' ' + num(AR.conf) + '</span></div>';
    if (!rows.length) {
      h += '<div class="erp-empty">' + esc(t(mo === 'all' ? 'erp.dash.none' : 'erp.dash.empty')) + '</div>';
    } else {
      h += '<div class="erp-tblwrap d-only"><table class="erp-tbl erp-dtbl"><thead><tr>' +
        '<th>' + esc(t('erp.c.date')) + '</th>' +
        '<th>' + esc(t('erp.c.country')) + '</th>' +
        '<th>' + esc(t('erp.c.region')) + '</th>' +
        '<th>' + esc(t('erp.c.product')) + '</th>' +
        (adm ? '<th>' + esc(t('erp.c.partner')) + '</th>' : '') +
        '<th class="num">' + esc(t('erp.c.pax')) + '</th>' +
        '<th class="num">' + esc(t('erp.c.fill')) + '</th>' +
        '<th>' + esc(t('erp.c.state')) + '</th>' +
        '<th class="num">' + esc(t('erp.c.book')) + '</th>' +
        '<th class="num">' + esc(adm ? t('erp.c.sales') : t('erp.c.comm')) + '</th>' +
        (adm ? '<th class="num">' + esc(t('erp.c.profit')) + '</th>' : '') +
        '<th class="act"></th></tr></thead><tbody>';
      for (var q = 0; q < rows.length; q++) {
        var eq = rows[q], cq = calc(eq);
        h += '<tr data-erp="ev-open" data-id="' + esc(eq.id) + '">' +
          '<td class="mono">' + esc(fwd(eq.dep)) + '</td>' +
          '<td><span class="erp-badge ' + (eq.scope === 'domestic' ? 'dom' : 'out') + '">' + (CFLAG[eq.country] || '🌏') + ' ' + esc(t(eq.country)) + '</span></td>' +
          '<td>' + esc(t(eq.region)) + '</td>' +
          '<td><span class="nm">' + esc(t(eq.key)) + '</span></td>' +
          (adm ? '<td>' + esc(t(eq.partner)) + '</td>' : '') +
          '<td class="num">' + num(cq.conf) + ' / ' + num(cq.target) + '</td>' +
          '<td class="num"><span class="fill' + (cq.fill < 70 ? ' warn' : '') + '">' + cq.fill + '%</span></td>' +
          '<td><span class="erp-badge ' + (eq.ready ? 'ready' : 'wait') + '">' + (eq.ready ? '✓ ' : '… ') + esc(t(eq.ready ? 'erp.badge.ready' : 'erp.badge.collecting')) + '</span></td>' +
          '<td class="num">' + num(eq.book) + '</td>' +
          '<td class="num">' + won(adm ? cq.sales : cq.comm) + '</td>' +
          (adm ? '<td class="num">' + won(cq.profit) + '</td>' : '') +
          '<td class="act"><button type="button" class="erp-step" data-erp="ev-dec" data-id="' + esc(eq.id) + '" aria-label="' + esc(t('erp.ev.sub')) + '">−</button>' +
          '<button type="button" class="erp-step plus" data-erp="ev-inc" data-id="' + esc(eq.id) + '" aria-label="' + esc(t('erp.ev.add')) + '">+</button></td></tr>';
      }
      h += '</tbody></table></div><div class="erp-dlist">';
      for (var q2 = 0; q2 < rows.length; q2++) h += dashCard(rows[q2]);
      h += '</div>';
    }
    return h + '</section>';
  }

  function ctyCard(key, flag, label, a, on) {
    var adm = isAdmin();
    return '<button type="button" class="erp-ctcard' + (on ? ' on' : '') + '" data-erp="ct" data-v="' + esc(key) + '">' +
      '<span class="fl">' + flag + '</span>' +
      '<span class="nm">' + esc(label) + '</span>' +
      '<span class="ln"><b>' + num(a.n) + '</b> ' + esc(t('erp.a.events')) + ' · <b>' + num(a.conf) + '</b>/' + num(a.target) + '</span>' +
      '<span class="bar"><i style="width:' + Math.min(100, a.fill) + '%"></i></span>' +
      '<span class="ft">' + esc(t('erp.a.ready')) + ' ' + num(a.ready) + ' · ' + esc(t('erp.a.wait')) + ' ' + num(a.wait) + ' · ' + esc(t('erp.a.book')) + ' ' + num(a.book) + '</span>' +
      '<span class="mn">' + (adm ? esc(t('erp.c.sales')) + ' ' + won(a.sales) : esc(t('erp.a.comm')) + ' ' + won(a.comm)) + '</span>' +
      '</button>';
  }

  function dashCard(e) {
    var c = calc(e), adm = isAdmin();
    var dd = diffDays(todayStr(), e.dep);
    return '<article class="erp-dcard' + (e.ready ? ' ready' : '') + '" data-erp="ev-open" data-id="' + esc(e.id) + '">' +
      '<div class="hd"><span class="dt">' + esc(fwd(e.dep)) + '</span>' +
      '<span class="erp-badge ' + (e.scope === 'domestic' ? 'dom' : 'out') + '">' + (CFLAG[e.country] || '🌏') + ' ' + esc(t(e.country)) + '</span>' +
      '<span class="erp-badge ' + (e.ready ? 'ready' : 'wait') + '">' + (e.ready ? '✓ ' : '… ') + esc(t(e.ready ? 'erp.badge.ready' : 'erp.badge.collecting')) + '</span>' +
      (dd >= 0 && dd <= 7 ? '<span class="erp-badge dday soon">' + esc(dd === 0 ? t('erp.ev.today') : t('erp.ev.day', { n: dd })) + '</span>' : '') +
      '</div>' +
      '<h3>' + esc(t(e.key)) + '</h3>' +
      '<div class="sub">' + esc(t(e.region)) + (adm ? ' · ' + esc(t(e.partner)) : '') + '</div>' +
      '<div class="g4">' +
        '<div class="conf"><b>' + num(c.conf) + '</b><span>' + esc(t('erp.a.conf')) + '</span></div>' +
        '<div><b>' + num(c.target) + '</b><span>' + esc(t('erp.a.target')) + '</span></div>' +
        '<div><b>' + c.fill + '%</b><span>' + esc(t('erp.c.fill')) + '</span></div>' +
        '<div><b>' + num(e.book) + '</b><span>' + esc(t('erp.c.book')) + '</span></div>' +
      '</div>' +
      '<div class="bar erp-bar" style="height:6px"><i class="c" style="width:' + Math.min(100, c.fill) + '%"></i></div>' +
      '<div class="money">' + esc(adm ? t('erp.c.sales') : t('erp.c.comm')) + ' ' + won(adm ? c.sales : c.comm) +
        (adm ? '<span class="comm">' + esc(t('erp.c.profit')) + ' ' + won(c.profit) + '</span>' : '') + '</div>' +
      '<div class="foot">' +
        '<button type="button" class="erp-step" data-erp="ev-dec" data-id="' + esc(e.id) + '" aria-label="' + esc(t('erp.ev.sub')) + '">−</button>' +
        '<button type="button" class="erp-step plus" data-erp="ev-inc" data-id="' + esc(e.id) + '" aria-label="' + esc(t('erp.ev.add')) + '">+</button>' +
        '<button type="button" class="erp-more" data-erp="ev-open" data-id="' + esc(e.id) + '">' + esc(t('erp.ev.detail')) + ' ›</button>' +
      '</div></article>';
  }

  function settleSection(list) {
    var rows = list.filter(function (e) { return calc(e).comm > 0; });
    var title = isAdmin() ? t('erp.set.title') : t('erp.set.mine');
    var sub = isAdmin() ? t('erp.set.sub') : t('erp.role.scopePartner');
    var h = '<section class="erp-sec"><div class="erp-sech"><div><h2>🤝 ' + esc(title) + '</h2><p>' + esc(sub) + '</p></div></div>' +
      '<div class="erp-tblwrap d-only"><table class="erp-tbl"><thead><tr>' +
      '<th>' + esc(t('erp.set.event')) + '</th>' +
      (isAdmin() ? '<th class="c-seller">' + esc(t('erp.set.partner')) + '</th>' : '') +
      '<th class="c-rate">' + esc(t('erp.set.rate')) + '</th>' +
      '<th style="text-align:right">' + esc(t('erp.set.amount')) + '</th>' +
      '<th>' + esc(t('erp.set.status')) + '</th>' +
      (isAdmin() ? '<th class="act"></th>' : '') +
      '</tr></thead><tbody>';
    if (!rows.length) h += '<tr><td colspan="6" style="text-align:center;color:#8AA6AF">' + esc(t('erp.empty')) + '</td></tr>';
    for (var i = 0; i < rows.length; i++) {
      var e = rows[i], c = calc(e);
      h += '<tr>' +
        '<td><span class="nm">' + esc(t(e.key)) + '<small>' + esc(fdateShort(e.dep)) + '</small></span></td>' +
        (isAdmin() ? '<td class="c-seller">' + esc(t(e.partner)) + '</td>' : '') +
        '<td class="c-rate">' + (+e.commRate).toFixed(1) + '%</td>' +
        '<td class="num">' + won(c.comm) + '</td>' +
        '<td><span class="erp-pill ' + (e.settle ? 'settled' : 'wait') + '">' + esc(t(e.settle ? 'erp.set.approved' : 'erp.set.wait')) + '</span></td>' +
        (isAdmin() ? '<td class="act">' + (e.settle ? '' : '<button type="button" class="erp-btn solid" data-erp="set-approve" data-id="' + esc(e.id) + '">' + esc(t('erp.set.approve')) + '</button>') + '</td>' : '') +
        '</tr>';
    }
    return h + '</tbody></table></div>' + settleCards(rows) + '</section>';
  }

  function settleCards(rows) {
    var h = '<div class="erp-slist">';
    if (!rows.length) return h + '<div class="erp-empty">' + esc(t('erp.empty')) + '</div></div>';
    for (var i = 0; i < rows.length; i++) {
      var e = rows[i], c = calc(e);
      h += '<article class="erp-s"><div class="tx"><b>' + esc(t(e.key)) + '</b>' +
        '<small>' + esc(t(e.partner)) + ' · ' + (+e.commRate).toFixed(1) + '% · ' + esc(fdateShort(e.dep)) + '</small></div>' +
        '<div class="amt"><b>' + won(c.comm) + '</b><small>' + esc(t(e.settle ? 'erp.set.approved' : 'erp.set.wait')) + '</small></div>' +
        (isAdmin() && !e.settle ? '<button type="button" class="erp-btn solid" data-erp="set-approve" data-id="' + esc(e.id) + '">' + esc(t('erp.set.approve')) + '</button>' : '') +
        '</article>';
    }
    return h + '</div>';
  }

  /* ---- MK shopping ---- */
  function mkView() {
    if (S.role === 'partner') return '<div class="erp-empty" style="margin-top:18px">✈️ ' + esc(t('erp.noMK')) + '</div>';
    var list = ordList();
    return filtersMK(list) + kpisMK(list) + ordersSection(list) + productsSection(list) + sellersSection(list);
  }

  function filtersMK(list) {
    var cats = [['all', 'erp.f.catAll'], ['domestic', 'erp.f.catDomestic'], ['direct', 'erp.f.catDirect'], ['trade', 'erp.f.catTrade']];
    var chips = '';
    for (var i = 0; i < cats.length; i++) {
      chips += '<button type="button" class="erp-chip' + (U.cat === cats[i][0] ? ' on' : '') + '" data-erp="cat" data-v="' + cats[i][0] + '">' + esc(t(cats[i][1])) + '</button>';
    }
    var sellers = uniq(S.orders.map(function (o) { return o.seller; })).sort();
    return '<div class="erp-filters"><div class="erp-frow">' +
      '<div class="erp-chips" role="group">' + chips + '</div>' +
      '<span class="erp-count">' + esc(t('erp.f.count', { n: list.length })) + '</span>' +
      '<button type="button" class="erp-reset" data-erp="reset">↺ ' + esc(t('erp.f.reset')) + '</button>' +
      '</div><div class="erp-frow">' +
      (isAdmin() ? '<label class="erp-sel"><span class="lbl">' + esc(t('erp.f.seller')) + '</span><select data-erp-f="seller">' +
        opt(sellers.map(function (s) { return [s, t(s)]; }), U.seller, 'erp.f.sellerAll') + '</select></label>' : '') +
      '</div></div>';
  }

  function kpisMK(list) {
    var gmv = sum(list, function (o) { return +o.amount || 0; });
    var fee = sum(list, function (o) { return ocalc(o).fee; });
    var pend = sum(list.filter(function (o) { var c = ocalc(o); return !c.settled && !c.payable; }), function (o) { return ocalc(o).net; });
    var ready = sum(list.filter(function (o) { return ocalc(o).payable; }), function (o) { return ocalc(o).net; });
    var done = sum(list.filter(function (o) { return o.settled; }), function (o) { return ocalc(o).net; });
    var ship = list.filter(function (o) { return o.status === 'ship'; }).length;
    return '<div class="erp-kpis">' +
      kpi('hl', t('erp.mk.gmv'), won(gmv), '') +
      kpi('', t('erp.mk.orders'), num(list.length), esc(t('erp.st.ship')) + ' ' + ship) +
      kpi('', t('erp.mk.fee'), won(fee), '6–8%') +
      kpi('warn', t('erp.mk.pending'), won(pend + ready), esc(t('erp.mk.pendingSub'))) +
      kpi('ok', t('erp.mk.ready'), won(ready), '') +
      kpi('', t('erp.mk.settled'), won(done), '') +
      '</div>';
  }

  function stPill(o) {
    var k = o.status === 'conf' ? 'conf' : (o.status === 'ship' ? 'ship' : 'paid');
    return '<span class="erp-pill ' + k + '"><i class="erp-dot2"></i>' + esc(t('erp.st.' + k)) + '</span>';
  }
  function settleCell(o) {
    var c = ocalc(o);
    if (c.settled) return '<span class="erp-pill settled">✓ ' + esc(t('erp.mk.settled')) + '</span><small style="display:block;color:#8AA6AF;margin-top:3px">' + esc(fdateShort(o.settledAt)) + '</small>';
    if (!o.confirmedAt) return '<span class="erp-pill wait">' + esc(t('erp.mk.notYet')) + '</span>';
    if (c.payable) return '<span class="erp-pill ready">' + esc(t('erp.mk.ready')) + '</span><small style="display:block;color:#8AA6AF;margin-top:3px">' + esc(t('erp.mk.due', { d: fdateShort(c.due) })) + '</small>';
    return '<span class="erp-pill wait">' + esc(t('erp.mk.dday', { n: c.dday })) + '</span><small style="display:block;color:#8AA6AF;margin-top:3px">' + esc(t('erp.mk.due', { d: fdateShort(c.due) })) + '</small>';
  }
  function orderAction(o) {
    var c = ocalc(o), h = '';
    if (o.status === 'paid') h += '<button type="button" class="erp-btn" data-erp="ord-next" data-id="' + esc(o.id) + '">' + esc(t('erp.mk.nextShip')) + '</button>';
    else if (o.status === 'ship') h += '<button type="button" class="erp-btn" data-erp="ord-next" data-id="' + esc(o.id) + '">' + esc(t('erp.mk.nextConf')) + '</button>';
    else if (isAdmin() && c.payable && !o.settled) h += '<button type="button" class="erp-btn solid" data-erp="ord-settle" data-id="' + esc(o.id) + '">' + esc(t('erp.mk.approve')) + '</button>';
    return h;
  }

  function ordersSection(list) {
    var h = '<section class="erp-sec"><div class="erp-sech"><div><h2>🧾 ' + esc(t('erp.mk.table')) + '</h2><p>' + esc(t('erp.mk.tableSub')) + '</p></div></div>' +
      '<div class="erp-tblwrap d-only"><table class="erp-tbl"><thead><tr>' +
      '<th>' + esc(t('erp.mk.no')) + '</th>' +
      '<th>' + esc(t('erp.mk.product')) + '</th>' +
      (isAdmin() ? '<th class="c-seller">' + esc(t('erp.mk.seller')) + '</th>' : '') +
      '<th class="c-cat">' + esc(t('erp.mk.cat')) + '</th>' +
      '<th class="c-date">' + esc(t('erp.mk.paidAt')) + '</th>' +
      '<th style="text-align:right">' + esc(t('erp.mk.amount')) + '</th>' +
      '<th class="c-rate">' + esc(t('erp.mk.rate')) + '</th>' +
      '<th class="c-fee" style="text-align:right">' + esc(t('erp.mk.feeAmt')) + '</th>' +
      '<th style="text-align:right">' + esc(t('erp.mk.net')) + '</th>' +
      '<th>' + esc(t('erp.mk.ship')) + '</th>' +
      '<th>' + esc(t('erp.mk.settle')) + '</th>' +
      '<th class="act"></th>' +
      '</tr></thead><tbody>';
    if (!list.length) h += '<tr><td colspan="12" style="text-align:center;color:#8AA6AF">' + esc(t('erp.emptyMK')) + '</td></tr>';
    for (var i = 0; i < list.length; i++) {
      var o = list[i], c = ocalc(o);
      h += '<tr>' +
        '<td class="mono">' + esc(o.id) + '</td>' +
        '<td><span class="nm">' + esc(t('erp.pd.' + o.pd)) + '<small>' + o.qty + ' × ' + won(o.amount / o.qty) + '</small></span></td>' +
        (isAdmin() ? '<td class="c-seller">' + esc(t(o.seller)) + '</td>' : '') +
        '<td class="c-cat">' + esc(t('erp.mk.cat' + o.cat.charAt(0).toUpperCase() + o.cat.slice(1))) + '</td>' +
        '<td class="c-date mono">' + esc(o.paidAt) + '</td>' +
        '<td class="num">' + won(c.amt) + '</td>' +
        '<td class="c-rate">' + (+o.feeRate).toFixed(1) + '%</td>' +
        '<td class="c-fee num" style="font-weight:700;color:#6B8683">' + won(c.fee) + '</td>' +
        '<td class="num">' + won(c.net) + '</td>' +
        '<td>' + stPill(o) + '</td>' +
        '<td>' + settleCell(o) + '</td>' +
        '<td class="act">' + orderAction(o) + '</td>' +
        '</tr>';
    }
    return h + '</tbody></table></div>' + orderCards(list) + '</section>';
  }

  function orderCards(list) {
    var h = '<div class="erp-omlist">';
    if (!list.length) return h + '<div class="erp-empty">' + esc(t('erp.emptyMK')) + '</div></div>';
    for (var i = 0; i < list.length; i++) {
      var o = list[i], c = ocalc(o);
      h += '<article class="erp-om">' +
        '<div class="erp-omtop"><span class="mono">' + esc(o.id) + '</span>' + stPill(o) + '</div>' +
        '<h3>' + esc(t('erp.pd.' + o.pd)) + '</h3>' +
        '<div class="meta">' + esc(t(o.seller)) + ' · ' + esc(t('erp.mk.cat' + o.cat.charAt(0).toUpperCase() + o.cat.slice(1))) + ' · ' + o.qty + ' × ' + won(o.amount / o.qty) + ' · ' + esc(fdateShort(o.paidAt)) + '</div>' +
        '<div class="erp-omgrid">' +
          '<div><span>' + esc(t('erp.mk.amount')) + '</span><b>' + won(c.amt) + '</b></div>' +
          '<div><span>' + esc(t('erp.mk.feeAmt')) + ' ' + (+o.feeRate).toFixed(1) + '%</span><b>' + won(c.fee) + '</b></div>' +
          '<div class="net"><span>' + esc(t('erp.mk.net')) + '</span><b>' + won(c.net) + '</b></div>' +
        '</div>' +
        '<div class="erp-omfoot"><span class="st">' + esc(t('erp.mk.settle')) + '</span>' + settleCell(o) + orderAction(o) + '</div>' +
        '</article>';
    }
    return h + '</div>';
  }

  function productsSection(list) {
    if (!isAdmin()) return '';
    var map = {};
    for (var i = 0; i < list.length; i++) {
      var o = list[i], c = ocalc(o), g = map[o.pd] || (map[o.pd] = { n: 0, gmv: 0, fee: 0, pend: 0, ready: 0, seller: o.seller });
      g.n++; g.gmv += c.amt; g.fee += c.fee;
      if (c.settled) { /* paid out */ } else if (c.payable) g.ready += c.net; else g.pend += c.net;
    }
    var keys = Object.keys(map).sort(function (a, b) { return map[b].gmv - map[a].gmv; });
    var h = '<section class="erp-sec"><div class="erp-sech"><div><h2>📦 ' + esc(t('erp.mk.products')) + '</h2><p>' + esc(t('erp.mk.tableSub')) + '</p></div></div>' +
      '<div class="erp-tblwrap"><table class="erp-tbl"><thead><tr>' +
      '<th>' + esc(t('erp.mk.product')) + '</th>' +
      '<th class="c-seller">' + esc(t('erp.mk.seller')) + '</th>' +
      '<th style="text-align:right">' + esc(t('erp.mk.sumOrders')) + '</th>' +
      '<th style="text-align:right">' + esc(t('erp.mk.sumGmv')) + '</th>' +
      '<th class="c-fee" style="text-align:right">' + esc(t('erp.mk.sumFee')) + '</th>' +
      '<th style="text-align:right">' + esc(t('erp.mk.sumPending')) + '</th>' +
      '<th style="text-align:right">' + esc(t('erp.mk.sumReady')) + '</th>' +
      '</tr></thead><tbody>';
    for (var k = 0; k < keys.length; k++) {
      var key = keys[k], g2 = map[key];
      h += '<tr><td><span class="nm">' + esc(t('erp.pd.' + key)) + '</span></td>' +
        '<td class="c-seller">' + esc(t(g2.seller)) + '</td>' +
        '<td class="num">' + g2.n + '</td>' +
        '<td class="num">' + won(g2.gmv) + '</td>' +
        '<td class="c-fee num" style="font-weight:700;color:#6B8683">' + won(g2.fee) + '</td>' +
        '<td class="num" style="color:#B4720E">' + won(g2.pend) + '</td>' +
        '<td class="num" style="color:#0A7F5F">' + won(g2.ready) + '</td></tr>';
    }
    return h + '</tbody></table></div></section>';
  }

  function sellersSection(list) {
    if (!isAdmin()) return '';
    var map = {};
    for (var i = 0; i < list.length; i++) {
      var o = list[i], c = ocalc(o), g = map[o.seller] || (map[o.seller] = { n: 0, gmv: 0, fee: 0, pend: 0, ready: 0, done: 0 });
      g.n++; g.gmv += c.amt; g.fee += c.fee;
      if (c.settled) g.done += c.net; else if (c.payable) g.ready += c.net; else g.pend += c.net;
    }
    var keys = Object.keys(map).sort(function (a, b) { return map[b].gmv - map[a].gmv; });
    var h = '<section class="erp-sec"><div class="erp-sech"><div><h2>🏪 ' + esc(t('erp.mk.sellers')) + '</h2><p>' + esc(t('erp.mk.tableSub')) + '</p></div></div>' +
      '<div class="erp-tblwrap"><table class="erp-tbl"><thead><tr>' +
      '<th>' + esc(t('erp.mk.seller')) + '</th>' +
      '<th style="text-align:right">' + esc(t('erp.mk.sumOrders')) + '</th>' +
      '<th style="text-align:right">' + esc(t('erp.mk.sumGmv')) + '</th>' +
      '<th class="c-fee" style="text-align:right">' + esc(t('erp.mk.sumFee')) + '</th>' +
      '<th style="text-align:right">' + esc(t('erp.mk.sumPending')) + '</th>' +
      '<th style="text-align:right">' + esc(t('erp.mk.sumReady')) + '</th>' +
      '<th class="c-done" style="text-align:right">' + esc(t('erp.mk.sumSettled')) + '</th>' +
      '</tr></thead><tbody>';
    for (var k = 0; k < keys.length; k++) {
      var s = keys[k], g2 = map[s];
      h += '<tr><td><span class="nm">' + esc(t(s)) + '</span></td>' +
        '<td class="num">' + g2.n + '</td>' +
        '<td class="num">' + won(g2.gmv) + '</td>' +
        '<td class="c-fee num" style="font-weight:700;color:#6B8683">' + won(g2.fee) + '</td>' +
        '<td class="num" style="color:#B4720E">' + won(g2.pend) + '</td>' +
        '<td class="num" style="color:#0A7F5F">' + won(g2.ready) + '</td>' +
        '<td class="c-done num" style="color:#6B8683">' + won(g2.done) + '</td></tr>';
    }
    return h + '</tbody></table></div></section>';
  }

  /* ==========================================================================
     🗂️ 거래처(매입) · 판매처(매출) · 고객(CRM) · 미수/지급 정산 (v20261214a)

     Local-first. A row is in localStorage('mta_erp_v2') the moment it is saved.
     When this tab's session also holds the HQ admin code AND the four erp_*
     tables exist, the same rows are read from and written to Supabase and the
     hero badge says 실연동. Anything else stays local and the badge says why
     (관리자 코드 필요 / SQL 실행 필요 / 연결 실패).
     ========================================================================== */
  var TBL = { vendor: 'erp_vendors', channel: 'erp_channels', customer: 'erp_customers', settle: 'erp_settlements' };
  var KIND = {
    vendor: { arr: 'vendors', icon: '🏭', title: 'erp.st.vendors', sub: 'erp.st.vendorsSub', tkey: 'erp.vk.', types: ['land', 'air', 'hotel', 'move'] },
    channel: { arr: 'channels', icon: '🤝', title: 'erp.st.channels', sub: 'erp.st.channelsSub', tkey: 'erp.ck.', types: ['b2b', 'corp', 'leader', 'own'] },
    customer: { arr: 'customers', icon: '👤', title: 'erp.st.customers', sub: 'erp.st.customersSub', tkey: 'erp.cu.', types: ['fit', 'vip', 'group'] }
  };
  var LISTK = ['vendor', 'channel', 'customer', 'settle'];
  var CYCLES = ['pre', 'week', 'month', 'after'];
  var SBX = { mode: 'local', why: 'admin', rows: 0, tried: 0 };

  function arrOf(kind) { return kind === 'settle' ? S.settles : S[KIND[kind].arr]; }
  function findRow(kind, id) { var a = arrOf(kind); for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; }
  function tx(k) { return k ? (I18[k] ? t(k) : String(k)) : ''; }
  function newId(kind) {
    var p = kind === 'vendor' ? 'v' : (kind === 'channel' ? 'c' : (kind === 'customer' ? 'u' : 's'));
    return p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  }
  function blankRow(kind) {
    if (kind === 'vendor') return { id: '', name: '', kind: 'land', country: '', region: '', contact: '', phone: '', email: '', account: '', cycle: 'month', verified: false, memo: '' };
    if (kind === 'channel') return { id: '', name: '', kind: 'b2b', commission: 4, contact: '', phone: '', email: '', memo: '' };
    if (kind === 'customer') return { id: '', name: '', kind: 'fit', phone: '', email: '', passport: '', seat: '', meal: '', memo: '', trips: 0 };
    return { id: '', dir: 'in', partyId: '', partyName: '', title: '', amount: 0, due: '', status: 'due', doneAt: '', memo: '' };
  }

  /* ---- settlement helpers ---- */
  function sOpen(o) { return o.status !== 'done'; }
  function sLate(o) { return o.status !== 'done' && !!o.due && d2(o.due) < d2(todayStr()); }
  function recvOf(pid) {
    var t2 = 0;
    for (var i = 0; i < S.settles.length; i++) {
      var o = S.settles[i];
      if (o.dir === 'in' && o.status !== 'done' && o.partyId === pid) t2 += +o.amount || 0;
    }
    return t2;
  }
  function plus6m() { var d = new Date(); d.setMonth(d.getMonth() + 6); return ymd(d); }
  function passWarn(p) { return !!p && d2(p) < d2(plus6m()); }

  function demoTags(o) {
    var h = '';
    if (o.isDemo) h += ' <span class="erp-tag">' + esc(t('erp.bd.demo')) + '</span>';
    return h;
  }
  function actsFor(kind, id) {
    return '<button type="button" class="erp-btn" data-erp="cr-edit" data-kind="' + kind + '" data-id="' + esc(id) + '">' + esc(t('erp.cr.edit')) + '</button>' +
      '<button type="button" class="erp-btn ghost sq" data-erp="cr-del" data-kind="' + kind + '" data-id="' + esc(id) + '" aria-label="' + esc(t('erp.cr.del')) + '">✕</button>';
  }
  function secHead(icon, title, sub, kind) {
    return '<section class="erp-sec"><div class="erp-sech"><div><h2>' + icon + ' ' + esc(title) + '</h2><p>' + esc(sub) + '</p></div>' +
      '<div class="right"><button type="button" class="erp-btn solid" data-erp="cr-add" data-kind="' + kind + '">' + esc(t('erp.cr.add')) + '</button></div></div>';
  }
  function rw(cls, title, sub, tags, kvs, acts) {
    var h = '<article class="erp-rw ' + cls + '"><div class="hd"><b>' + title + tags + '</b><small>' + sub + '</small></div><div class="kvs">';
    for (var i = 0; i < kvs.length; i++) {
      h += '<div class="kv"><span class="lb">' + kvs[i][0] + '</span><b>' + kvs[i][1] + '</b></div>';
    }
    return h + '</div><div class="acts">' + acts + '</div></article>';
  }

  /* ---- the four views ---- */
  function crmView() {
    var h = crmSubNav();
    if (U.cv === 'channels') h += channelSection();
    else if (U.cv === 'customers') h += customerSection();
    else if (U.cv === 'settles') h += settle2Section();
    else h += vendorSection();
    return h;
  }

  function crmSubNav() {
    function b(v, ic, label, n) {
      return '<button type="button" role="tab" aria-selected="' + (U.cv === v) + '" class="erp-subtab' + (U.cv === v ? ' on' : '') + '" data-erp="cv" data-v="' + v + '">' +
        '<span class="ic">' + ic + '</span><b>' + esc(label) + '</b>' + (n ? '<span class="n">' + n + '</span>' : '') + '</button>';
    }
    var open = 0;
    for (var i = 0; i < S.settles.length; i++) if (sOpen(S.settles[i])) open++;
    return '<div class="erp-subnav four" role="tablist">' +
      b('vendors', '🏭', t('erp.st.vendors'), S.vendors.length) +
      b('channels', '🤝', t('erp.st.channels'), S.channels.length) +
      b('customers', '👤', t('erp.st.customers'), S.customers.length) +
      b('settles', '💰', t('erp.st.settles'), open) + '</div>';
  }

  function vendorSection() {
    var all = S.vendors.slice().sort(function (a, b) {
      if (!!a.verified !== !!b.verified) return a.verified ? 1 : -1;
      return String(a.name).localeCompare(String(b.name));
    });
    var vc = U.vcty || 'all', vs = U.vsub || 'all';
    var withLoc = all.map(function (x) { var vr = vRegion(x); return { v: x, c: vr.country, r: vr.region }; });
    var ctyList = uniq(withLoc.map(function (o) { return o.c; }).filter(Boolean)).sort(function (a2, b2) { return t(a2).localeCompare(t(b2)); });
    var rgList = uniq(withLoc.filter(function (o) { return vc === 'all' || o.c === vc; }).map(function (o) { return o.r; }).filter(Boolean)).sort(function (a2, b2) { return t(a2).localeCompare(t(b2)); });
    if (vs !== 'all' && rgList.indexOf(vs) < 0) { vs = 'all'; U.vsub = 'all'; }
    var list = withLoc.filter(function (o) { return (vc === 'all' || o.c === vc) && (vs === 'all' || o.r === vs); });
    var h = secHead('🏭', t(KIND.vendor.title), t(KIND.vendor.sub), 'vendor');
    h += '<div class="erp-filters"><div class="erp-frow">' +
      '<label class="erp-sel"><span class="lbl">' + esc(t('erp.f.country')) + '</span><select data-erp-f="vcty">' +
      '<option value="all"' + (vc === 'all' ? ' selected' : '') + '>' + esc(t('erp.f.countryAll')) + '</option>' +
      ctyList.map(function (c) { return '<option value="' + esc(c) + '"' + (vc === c ? ' selected' : '') + '>' + esc(t(c)) + '</option>'; }).join('') + '</select></label>' +
      '<label class="erp-sel"><span class="lbl">' + esc(t('erp.f.subregion')) + '</span><select data-erp-f="vsub">' +
      '<option value="all"' + (vs === 'all' ? ' selected' : '') + '>' + esc(t('erp.f.subAll')) + '</option>' +
      rgList.map(function (r) { return '<option value="' + esc(r) + '"' + (vs === r ? ' selected' : '') + '>' + esc(t(r)) + '</option>'; }).join('') + '</select></label>' +
      '<span class="erp-count">' + esc(t('erp.f.count', { n: list.length })) + '</span>' +
      '</div></div>';
    if (!list.length) return h + '<div class="erp-empty">' + esc(t('erp.cr.empty')) + '</div></section>';
    h += '<div class="erp-rwlist">';
    for (var i = 0; i < withLoc.length; i++) {
      if ((vc !== 'all' && withLoc[i].c !== vc) || (vs !== 'all' && withLoc[i].r !== vs)) continue;
      var v = withLoc[i].v, vloc = withLoc[i];
      var meta = [t('erp.vk.' + v.kind), vloc.c ? t(vloc.c) : '', vloc.r ? t(vloc.r) : '', v.contact, v.phone].filter(Boolean).join(' · ');
      h += rw('v', esc(v.name), esc(meta), demoTags(v), [
        [esc(t('erp.fd.account')), esc(v.account || '—')],
        [esc(t('erp.fd.cycle')), esc(t('erp.cy.' + v.cycle))],
        [esc(t('erp.fd.status')), v.verified ? '<span class="erp-pill conf">✓ ' + esc(t('erp.vf.ok')) + '</span>' : '<span class="erp-pill wait">' + esc(t('erp.vf.none')) + '</span>']
      ], actsFor('vendor', v.id));
    }
    return h + '</div></section>';
  }

  function channelSection() {
    var list = S.channels.slice().sort(function (a, b) { return String(a.name).localeCompare(String(b.name)); });
    var h = secHead('🤝', t(KIND.channel.title), t(KIND.channel.sub), 'channel');
    if (!list.length) return h + '<div class="erp-empty">' + esc(t('erp.cr.empty')) + '</div></section>';
    h += '<div class="erp-rwlist">';
    for (var i = 0; i < list.length; i++) {
      var c = list[i], rc = recvOf(c.id);
      var meta = [t('erp.ck.' + c.kind), c.contact, c.phone].filter(Boolean).join(' · ');
      h += rw('c', esc(c.name), esc(meta), demoTags(c), [
        [esc(t('erp.fd.commission')), (+c.commission || 0).toFixed(1) + '%'],
        [esc(t('erp.sm.recv')), '<span' + (rc ? ' style="color:#B4720E"' : '') + '>' + won(rc) + '</span>'],
        [esc(t('erp.fd.email')), esc(c.email || '—')]
      ], actsFor('channel', c.id));
    }
    return h + '</div></section>';
  }

  function customerSection() {
    var list = S.customers.slice().sort(function (a, b) {
      var ap = passWarn(a.passport) ? 0 : 1, bp = passWarn(b.passport) ? 0 : 1;
      if (ap !== bp) return ap - bp;
      return String(a.name).localeCompare(String(b.name));
    });
    var h = secHead('👤', t(KIND.customer.title), t(KIND.customer.sub), 'customer');
    if (!list.length) return h + '<div class="erp-empty">' + esc(t('erp.cr.empty')) + '</div></section>';
    h += '<div class="erp-rwlist">';
    for (var i = 0; i < list.length; i++) {
      var u = list[i], pw = passWarn(u.passport);
      var meta = [t('erp.cu.' + u.kind), u.phone, u.email].filter(Boolean).join(' · ');
      var exp = u.passport ? esc(u.passport) : '—';
      if (pw) exp += ' <span class="erp-badge alert">⚠ ' + esc(t('erp.pw.day', { n: diffDays(todayStr(), u.passport) })) + '</span>';
      h += rw('u', esc(u.name), esc(meta), demoTags(u), [
        [esc(t('erp.fd.passport')), exp],
        [esc(t('erp.fd.seat') + ' · ' + t('erp.fd.meal')), esc([u.seat, u.meal].filter(Boolean).join(' · ') || '—')],
        [esc(t('erp.fd.trips')), esc(t('erp.cu.trips', { n: +u.trips || 0 }))]
      ], actsFor('customer', u.id));
    }
    return h + '</div></section>';
  }

  function settleList2() {
    var out = S.settles.slice();
    if (U.sd !== 'all') out = out.filter(function (o) { return o.dir === U.sd; });
    if (U.sst === 'open') out = out.filter(sOpen);
    else if (U.sst === 'done') out = out.filter(function (o) { return o.status === 'done'; });
    out.sort(function (a, b) {
      var ao = sOpen(a) ? 0 : 1, bo = sOpen(b) ? 0 : 1;
      if (ao !== bo) return ao - bo;
      return String(a.due || '9999-99-99') < String(b.due || '9999-99-99') ? -1 : 1;
    });
    return out;
  }

  function filters2(list) {
    var ds = [['all', 'erp.f.all'], ['in', 'erp.dr.in'], ['out', 'erp.dr.out']];
    var ss = [['all', 'erp.f.all'], ['open', 'erp.f.open'], ['done', 'erp.ss.done']];
    var h = '<div class="erp-filters"><div class="erp-frow"><div class="erp-chips" role="group">';
    for (var i = 0; i < ds.length; i++) h += '<button type="button" class="erp-chip' + (U.sd === ds[i][0] ? ' on' : '') + '" data-erp="sd" data-v="' + ds[i][0] + '">' + esc(t(ds[i][1])) + '</button>';
    h += '</div><div class="erp-chips" role="group">';
    for (var j = 0; j < ss.length; j++) h += '<button type="button" class="erp-chip' + (U.sst === ss[j][0] ? ' on' : '') + '" data-erp="sst" data-v="' + ss[j][0] + '">' + esc(t(ss[j][1])) + '</button>';
    return h + '</div><span class="erp-count">' + esc(t('erp.cr.sum', { n: list.length })) + '</span></div></div>';
  }

  function settle2Section() {
    var recv = 0, pay = 0, done = 0, late = 0;
    for (var i = 0; i < S.settles.length; i++) {
      var o = S.settles[i], amt = +o.amount || 0;
      if (o.status === 'done') done += amt;
      else if (o.dir === 'in') recv += amt;
      else pay += amt;
      if (sLate(o)) late++;
    }
    var list = settleList2();
    var h = secHead('💰', t('erp.st.settles'), t('erp.st.settlesSub'), 'settle');
    h += '<div class="erp-kpis three">' +
      kpi('warn', t('erp.sm.recv'), won(recv), late ? esc(t('erp.sm.overdue', { n: late })) : '') +
      kpi('', t('erp.sm.pay'), won(pay), '') +
      kpi('ok', t('erp.sm.done'), won(done), '') + '</div>';
    h += filters2(list);
    if (!list.length) return h + '<div class="erp-empty">' + esc(t('erp.cr.empty')) + '</div></section>';
    h += '<div class="erp-rwlist">';
    for (var j = 0; j < list.length; j++) {
      var s = list[j];
      var st = s.status === 'done' ? '<span class="erp-pill settled">✓ ' + esc(t('erp.ss.done')) + '</span>'
        : (s.dir === 'in' ? '<span class="erp-pill due">' + esc(t('erp.ss.due')) + '</span>'
          : '<span class="erp-pill ship">' + esc(t('erp.ss.wait')) + '</span>');
      var acts = (s.status !== 'done' ? '<button type="button" class="erp-btn solid" data-erp="settle-done" data-id="' + esc(s.id) + '">' + esc(t('erp.ss.doneBtn')) + '</button>' : '') + actsFor('settle', s.id);
      var due = (s.due ? esc(fdateShort(s.due)) : '—') + (sLate(s) ? ' <span class="erp-badge alert">⚠</span>' : '');
      h += rw('s', esc(s.title), esc((s.partyName || '—') + ' · ' + t('erp.dr.' + s.dir)), demoTags(s), [
        [esc(t('erp.fd.amount')), won(s.amount)],
        [esc(t('erp.fd.due')), due],
        [esc(t('erp.fd.status')), st]
      ], acts);
    }
    return h + '</div></section>';
  }

  /* ---- editor ---- */
  function crField(f) {
    var id = 'erpcf_' + f.k;
    var cls = 'erp-fld' + (f.wide ? ' wide' : '');
    if (f.type === 'check') {
      return '<label class="erp-toggle full"><input type="checkbox" id="' + id + '" data-cf="' + f.k + '"' + (f.val ? ' checked' : '') + '> ' + esc(t(f.t)) + '</label>';
    }
    var lab = '<label for="' + id + '">' + esc(t(f.t)) + '</label>';
    if (f.type === 'select') {
      var o = '';
      for (var i = 0; i < f.opts.length; i++) {
        o += '<option value="' + esc(f.opts[i][0]) + '"' + (String(f.val) === String(f.opts[i][0]) ? ' selected' : '') + '>' + esc(f.opts[i][1]) + '</option>';
      }
      if (!f.opts.length) o = '<option value="">' + esc(t('erp.cr.pick')) + '</option>';
      return '<div class="' + cls + '">' + lab + '<select id="' + id + '" data-cf="' + f.k + '">' + o + '</select></div>';
    }
    if (f.type === 'date') {
      return '<div class="' + cls + '">' + lab + '<input type="date" id="' + id + '" data-cf="' + f.k + '" value="' + esc(f.val || '') + '"></div>';
    }
    if (f.type === 'area') {
      return '<div class="' + cls + '">' + lab + '<textarea id="' + id + '" data-cf="' + f.k + '">' + esc(f.val || '') + '</textarea></div>';
    }
    var v = f.money ? (Number(f.val) ? num(f.val) : '') : (f.val == null ? '' : f.val);
    return '<div class="' + cls + '">' + lab + '<input type="text" inputmode="' + (f.money ? 'numeric' : 'text') + '" id="' + id + '" data-cf="' + f.k + '" value="' + esc(v) + '"></div>';
  }

  function modalCrud() {
    var c = U.c; if (!c) return '';
    var kind = c.kind, row = c.id ? findRow(kind, c.id) : null;
    var d = c.draft || row || blankRow(kind);
    var head = (row ? t('erp.cr.edittitle') : t('erp.cr.newtitle')) + ' · ' + t(kind === 'settle' ? 'erp.st.settles' : KIND[kind].title);
    var body = '';
    if (kind === 'vendor') {
      body = '<fieldset class="erp-fieldset"><div class="erp-grid2">' +
        crField({ k: 'name', t: 'erp.fd.name', val: d.name }) +
        crField({ k: 'kind', t: 'erp.fd.kind', type: 'select', val: d.kind, opts: KIND.vendor.types.map(function (x) { return [x, t('erp.vk.' + x)]; }) }) +
        '<div class="erp-fld"><label for="erpcf_country">' + esc(t('erp.f.country')) + '</label><select id="erpcf_country" data-cf="country">' + ctyOpts(d.country || vRegion(d).country) + '</select></div>' +
        '<div class="erp-fld"><label for="erpcf_region">' + esc(t('erp.f.subregion')) + '</label><select id="erpcf_region" data-cf="region">' + rgOpts(d.country || vRegion(d).country, d.region) + '</select></div>' +
        crField({ k: 'contact', t: 'erp.fd.contact', val: d.contact }) +
        crField({ k: 'phone', t: 'erp.fd.phone', val: d.phone }) +
        crField({ k: 'email', t: 'erp.fd.email', val: d.email }) +
        crField({ k: 'account', t: 'erp.fd.account', val: d.account, wide: 1 }) +
        crField({ k: 'cycle', t: 'erp.fd.cycle', type: 'select', val: d.cycle, opts: CYCLES.map(function (x) { return [x, t('erp.cy.' + x)]; }) }) +
        crField({ k: 'verified', t: 'erp.vf.ok', type: 'check', val: d.verified }) +
        crField({ k: 'memo', t: 'erp.fd.memo', val: d.memo, type: 'area', wide: 1 }) +
        '</div></fieldset>';
    } else if (kind === 'channel') {
      body = '<fieldset class="erp-fieldset"><div class="erp-grid2">' +
        crField({ k: 'name', t: 'erp.fd.name', val: d.name }) +
        crField({ k: 'kind', t: 'erp.fd.kind', type: 'select', val: d.kind, opts: KIND.channel.types.map(function (x) { return [x, t('erp.ck.' + x)]; }) }) +
        crField({ k: 'commission', t: 'erp.fd.commission', val: d.commission, money: 0 }) +
        crField({ k: 'contact', t: 'erp.fd.contact', val: d.contact }) +
        crField({ k: 'phone', t: 'erp.fd.phone', val: d.phone }) +
        crField({ k: 'email', t: 'erp.fd.email', val: d.email }) +
        crField({ k: 'memo', t: 'erp.fd.memo', val: d.memo, type: 'area', wide: 1 }) +
        '</div></fieldset>';
    } else if (kind === 'customer') {
      body = '<fieldset class="erp-fieldset"><div class="erp-grid2">' +
        crField({ k: 'name', t: 'erp.fd.name', val: d.name }) +
        crField({ k: 'kind', t: 'erp.fd.kind', type: 'select', val: d.kind, opts: KIND.customer.types.map(function (x) { return [x, t('erp.cu.' + x)]; }) }) +
        crField({ k: 'phone', t: 'erp.fd.phone', val: d.phone }) +
        crField({ k: 'email', t: 'erp.fd.email', val: d.email }) +
        crField({ k: 'passport', t: 'erp.fd.passport', type: 'date', val: d.passport }) +
        crField({ k: 'trips', t: 'erp.fd.trips', val: d.trips, money: 0 }) +
        crField({ k: 'seat', t: 'erp.fd.seat', val: d.seat }) +
        crField({ k: 'meal', t: 'erp.fd.meal', val: d.meal }) +
        crField({ k: 'memo', t: 'erp.fd.memo', val: d.memo, type: 'area', wide: 1 }) +
        '</div></fieldset>' +
        (passWarn(d.passport) ? '<p class="erp-err">⚠ ' + esc(t('erp.pw.warn')) + '</p>' : '');
    } else {
      var partyKind = d.dir === 'out' ? 'vendor' : 'channel';
      var plist = arrOf(partyKind).map(function (x) { return [x.id, x.name]; });
      body = '<fieldset class="erp-fieldset"><div class="erp-grid2">' +
        crField({ k: 'dir', t: 'erp.fd.kind', type: 'select', val: d.dir, opts: [['in', t('erp.dr.in')], ['out', t('erp.dr.out')]] }) +
        crField({ k: 'partyId', t: 'erp.fd.party', type: 'select', val: d.partyId, opts: plist }) +
        crField({ k: 'title', t: 'erp.fd.title', val: d.title, wide: 1 }) +
        crField({ k: 'amount', t: 'erp.fd.amount', val: d.amount, money: 1 }) +
        crField({ k: 'due', t: 'erp.fd.due', type: 'date', val: d.due }) +
        crField({ k: 'status', t: 'erp.fd.status', type: 'select', val: d.status, opts: [['due', t('erp.ss.due')], ['wait', t('erp.ss.wait')], ['done', t('erp.ss.done')]] }) +
        crField({ k: 'memo', t: 'erp.fd.memo', val: d.memo, type: 'area', wide: 1 }) +
        '</div></fieldset>' +
        (plist.length ? '' : '<p class="erp-hint">' + esc(t('erp.cr.noParty')) + '</p>');
    }
    return '<div class="erp-ov" data-erp="cr-bg"><div class="erp-modal" role="dialog" aria-modal="true" aria-label="' + esc(head) + '">' +
      '<header><div><b>' + esc(head) + '</b><small>' + esc(t(kind === 'settle' ? 'erp.st.settlesSub' : KIND[kind].sub)) + '</small></div>' +
      '<button type="button" class="erp-x" data-erp="cr-close" aria-label="' + esc(t('erp.md.cancel')) + '">✕</button></header>' +
      '<div class="body">' + body + '</div>' +
      '<footer><button type="button" class="erp-btn ghost" data-erp="cr-close">' + esc(t('erp.md.cancel')) + '</button>' +
      '<button type="button" class="erp-btn solid" data-erp="cr-save" data-kind="' + kind + '">' + esc(t('erp.md.save')) + '</button></footer>' +
      '</div></div>';
  }

  function crVal(k) { var el = document.getElementById('erpcf_' + k); return el ? String(el.value == null ? '' : el.value) : ''; }
  function crChk(k) { var el = document.getElementById('erpcf_' + k); return !!(el && el.checked); }
  function crMoney(k) { return clamp(String(crVal(k)).replace(/[^\d.-]/g, ''), -100000000000, 100000000000); }
  function crRead(kind) {
    if (kind === 'vendor') return {
      name: crVal('name').trim(), kind: crVal('kind') || 'land', country: crVal('country'), region: crVal('region').trim(), contact: crVal('contact').trim(),
      phone: crVal('phone').trim(), email: crVal('email').trim(), account: crVal('account').trim(),
      cycle: crVal('cycle') || 'month', verified: crChk('verified'), memo: crVal('memo').trim()
    };
    if (kind === 'channel') return {
      name: crVal('name').trim(), kind: crVal('kind') || 'b2b', commission: clamp(crVal('commission'), 0, 100),
      contact: crVal('contact').trim(), phone: crVal('phone').trim(), email: crVal('email').trim(), memo: crVal('memo').trim()
    };
    if (kind === 'customer') return {
      name: crVal('name').trim(), kind: crVal('kind') || 'fit', phone: crVal('phone').trim(), email: crVal('email').trim(),
      passport: crVal('passport'), seat: crVal('seat').trim(), meal: crVal('meal').trim(), memo: crVal('memo').trim(),
      trips: clamp(crVal('trips'), 0, 9999)
    };
    return {
      dir: crVal('dir') || 'in', partyId: crVal('partyId'), title: crVal('title').trim(), amount: crMoney('amount'),
      due: crVal('due'), status: crVal('status') || 'due', memo: crVal('memo').trim()
    };
  }

  function crSave(kind) {
    var d = crRead(kind);
    if (kind === 'settle') {
      if (!d.title) { toast(t('erp.cr.need')); return; }
      if (!d.amount) { toast(t('erp.cr.needAmt')); return; }
    } else if (!d.name) { toast(t('erp.cr.need')); return; }
    var row = (U.c && U.c.id) ? findRow(kind, U.c.id) : null;
    var isNew = !row;
    if (isNew) { row = blankRow(kind); row.id = newId(kind); arrOf(kind).push(row); }
    for (var k in d) row[k] = d[k];
    if (kind === 'settle') {
      var p = findRow(row.dir === 'out' ? 'vendor' : 'channel', row.partyId);
      row.partyName = p ? p.name : '';
      /* 매입은 지급대기, 매출은 미수 — 방향과 상태가 엇갈리지 않게 맞춥니다. */
      if (row.dir === 'out' && row.status === 'due') row.status = 'wait';
      if (row.dir === 'in' && row.status === 'wait') row.status = 'due';
      if (row.status === 'done' && !row.doneAt) row.doneAt = todayStr();
      if (row.status !== 'done') row.doneAt = '';
    }
    row.isDemo = 0;
    U.c = null;
    sbPush(kind, row, isNew, function () { save(); paint(); toast(t('erp.cr.saved')); });
  }

  function crDelete(kind, id) {
    var row = findRow(kind, id); if (!row) return;
    var a = arrOf(kind);
    for (var i = 0; i < a.length; i++) if (a[i].id === id) { a.splice(i, 1); break; }
    U.c = null;
    sbDrop(kind, row);
    commit();
    toast(t('erp.cr.deleted'));
  }

  /* ---- Supabase (erp_* tables) ---- */
  function sbHdr(prefer) {
    var h = { 'apikey': SB.key, 'Authorization': 'Bearer ' + SB.key, 'Content-Type': 'application/json' };
    var p = erpPin();
    if (p) h['x-erp-pin'] = p;
    if (prefer) h['Prefer'] = prefer;
    return h;
  }
  function sbCall(table, method, q, body, prefer) {
    if (!window.fetch) return Promise.reject(new Error('no fetch'));
    return fetch(SB.url + '/rest/v1/' + table + (q || ''), { method: method, headers: sbHdr(prefer), body: body ? JSON.stringify(body) : undefined })
      .then(function (r) {
        if (!r.ok) {
          return r.text().then(function (x) {
            var e = new Error('supabase ' + r.status + ' ' + String(x).slice(0, 160));
            e.status = r.status;
            throw e;
          });
        }
        if (r.status === 204) return null;
        return r.text().then(function (x) { try { return x ? JSON.parse(x) : null; } catch (e2) { return null; } });
      });
  }
  function toRow(kind, o) {
    if (kind === 'vendor') { var vr0 = vRegion(o); return { id: o.id, name: o.name, vendor_kind: o.kind, region: (vr0.country ? vr0.country + '|' + (vr0.region || '') : (vr0.region || '')), contact: o.contact || '', phone: o.phone || '', email: o.email || '', account: o.account || '', pay_cycle: o.cycle || 'month', verified: !!o.verified, memo: o.memo || '', is_demo: !!o.isDemo }; }
    if (kind === 'channel') return { id: o.id, name: o.name, channel_kind: o.kind, commission: +o.commission || 0, contact: o.contact || '', phone: o.phone || '', email: o.email || '', memo: o.memo || '', is_demo: !!o.isDemo };
    if (kind === 'customer') return { id: o.id, name: o.name, customer_kind: o.kind, phone: o.phone || '', email: o.email || '', passport_exp: o.passport || null, seat: o.seat || '', meal: o.meal || '', memo: o.memo || '', trips: +o.trips || 0, is_demo: !!o.isDemo };
    return { id: o.id, direction: o.dir || 'in', party_id: o.partyId || '', party_name: o.partyName || '', title: o.title || '', amount: Math.round(+o.amount || 0), due_date: o.due || null, status: o.status || 'due', done_at: o.doneAt || null, memo: o.memo || '', is_demo: !!o.isDemo };
  }
  function fromRow(kind, r) {
    if (kind === 'vendor') { var vr1 = vRegion({ region: r.region || '' }); return { id: r.id, name: r.name || '', kind: r.vendor_kind || 'land', country: vr1.country, region: vr1.region, contact: r.contact || '', phone: r.phone || '', email: r.email || '', account: r.account || '', cycle: r.pay_cycle || 'month', verified: !!r.verified, memo: r.memo || '', isDemo: !!r.is_demo }; }
    if (kind === 'channel') return { id: r.id, name: r.name || '', kind: r.channel_kind || 'b2b', commission: +r.commission || 0, contact: r.contact || '', phone: r.phone || '', email: r.email || '', memo: r.memo || '', isDemo: !!r.is_demo };
    if (kind === 'customer') return { id: r.id, name: r.name || '', kind: r.customer_kind || 'fit', phone: r.phone || '', email: r.email || '', passport: r.passport_exp || '', seat: r.seat || '', meal: r.meal || '', memo: r.memo || '', trips: +r.trips || 0, isDemo: !!r.is_demo };
    return { id: r.id, dir: r.direction || 'in', partyId: r.party_id || '', partyName: r.party_name || '', title: r.title || '', amount: +r.amount || 0, due: r.due_date || '', status: r.status || 'due', doneAt: r.done_at || '', memo: r.memo || '', isDemo: !!r.is_demo };
  }

  function adoptRows(kind, rows) {
    var mapped = rows.map(function (r) { return fromRow(kind, r); });
    var have = {};
    for (var i = 0; i < mapped.length; i++) have[mapped[i].id] = 1;
    var local = arrOf(kind);
    for (var j = 0; j < local.length; j++) {
      if (local[j].dirty && !have[local[j].id]) { mapped.push(local[j]); have[local[j].id] = 1; }
    }
    if (kind === 'settle') S.settles = mapped; else S[KIND[kind].arr] = mapped;
  }

  function pushDirty() {
    for (var i = 0; i < LISTK.length; i++) {
      var kind = LISTK[i], a = arrOf(kind);
      for (var j = 0; j < a.length; j++) {
        if (!a[j].dirty) continue;
        (function (k2, row) {
          sbCall(TBL[k2], 'POST', '?on_conflict=id', toRow(k2, row), 'resolution=merge-duplicates,return=minimal')
            .then(function () { row.dirty = 0; save(); })
            ['catch'](function () { /* stays dirty: retried on the next check */ });
        })(kind, a[j]);
      }
    }
  }

  function sbPut(kind, row, isNew, done) {
    if (SBX.mode !== 'live') { row.dirty = 1; save(); if (done) done(); return; }
    var req = isNew
      ? sbCall(TBL[kind], 'POST', '?on_conflict=id', toRow(kind, row), 'resolution=merge-duplicates,return=minimal')
      : sbCall(TBL[kind], 'PATCH', '?id=eq.' + encodeURIComponent(row.id), toRow(kind, row), 'return=minimal');
    req.then(function () { row.dirty = 0; save(); if (done) done(); })
      ['catch'](function () { row.dirty = 1; save(); if (done) done(); toast(t('erp.cr.offline')); });
  }
  function sbPush(kind, row, isNew, done) { sbPut(kind, row, isNew, done); }
  function sbDrop(kind, row) {
    if (SBX.mode !== 'live') return;
    sbCall(TBL[kind], 'DELETE', '?id=eq.' + encodeURIComponent(row.id))['catch'](function () { /* local copy is already gone */ });
  }

  function repaintKeep() {
    if (U.c) { try { U.c.draft = crRead(U.c.kind); } catch (e) { /* keep row */ } }
    paint();
  }

  function sbInit() {
    if (U.sb === 'checking') return;
    if (!isAdmin() || !erpPin()) {
      SBX.mode = 'local'; SBX.why = 'admin';
      if (U.sb === 'checking') { U.sb = ''; repaintKeep(); }
      else if (!SBX.tried) { SBX.tried = 1; repaintKeep(); }
      return;
    }
    U.sb = 'checking'; SBX.tried = 1; repaintKeep();
    Promise.all(LISTK.map(function (k) { return sbCall(TBL[k], 'GET', '?select=*&order=created_at.asc'); }))
      .then(function (res) {
        var total = 0;
        for (var i = 0; i < LISTK.length; i++) {
          var rows = res[i] || [];
          adoptRows(LISTK[i], rows);
          total += rows.length;
        }
        SBX.mode = 'live'; SBX.why = ''; SBX.rows = total; U.sb = '';
        pushDirty(); save(); repaintKeep();
      })['catch'](function (err) {
        var st = err && err.status;
        SBX.mode = 'local';
        SBX.why = st === 404 ? 'sql' : ((st === 401 || st === 403) ? 'denied' : 'net');
        U.sb = ''; repaintKeep();
      });
  }

  /* ---- overlays ---- */
  function overlays() {
    var h = '';
    if (U.m) h += modalEvent();
    if (U.pin) h += modalPin();
    if (U.pick) h += modalPick();
    if (U.c) h += modalCrud();
    return h;
  }

  function modalEvent() {
    var e = null;
    for (var i = 0; i < S.events.length; i++) if (S.events[i].id === U.m.id) e = S.events[i];
    if (!e) return '';
    var c = calc(e);
    return '<div class="erp-ov" data-erp="ev-bg"><div class="erp-modal" role="dialog" aria-modal="true" aria-label="' + esc(t('erp.md.title')) + '">' +
      '<header><div><b>' + esc(t(e.key)) + '</b><small>' + esc(t(e.region)) + ' · ' + esc(t(e.partner)) + ' · ' + esc(fdate(e.dep)) + '</small></div>' +
      '<button type="button" class="erp-x" data-erp="ev-close" aria-label="' + esc(t('erp.md.cancel')) + '">✕</button></header>' +
      '<div class="body">' +
        '<fieldset class="erp-fieldset"><h4>' + esc(t('erp.md.people')) + '</h4><div class="erp-grid5">' +
          mi('target', t('erp.board.target'), e.target) + mi('conf', t('erp.board.conf'), e.conf) +
          mi('wait', t('erp.board.wait'), e.wait) + mi('cancel', t('erp.board.cancel'), e.cancel) +
          '<div class="erp-fld"><label>' + esc(t('erp.board.left')) + '</label><input id="erpLeft" value="' + c.left + '" disabled></div>' +
        '</div>' +
        '<label class="erp-toggle" style="margin-top:8px"><input type="checkbox" id="erpReady"' + (e.ready ? ' checked' : '') + (isAdmin() ? '' : ' disabled') + '> ' + esc(t('erp.md.ready')) + '</label></fieldset>' +
        (e.rooms ? '<fieldset class="erp-fieldset"><h4>' + esc(t('erp.room.title')) + '</h4><div class="erp-grid3">' +
          mi('double', t('erp.room.double'), e.rooms.double) + mi('single', t('erp.room.single'), e.rooms.single) +
          '<div class="erp-fld"><label>' + esc(t('erp.room.twin')) + '</label><input id="erpTwin" value="' + c.twin + '" disabled></div>' +
        '</div><p class="erp-hint">' + esc(t('erp.md.auto')) + '</p></fieldset>' : '') +
        '<fieldset class="erp-fieldset"><h4>' + esc(t('erp.md.money')) + '</h4>' +
        (isAdmin() ? '<div class="erp-grid2">' +
          mi('price', t('erp.md.price'), e.price, 1) + mi('commRate', t('erp.md.rate'), e.commRate) +
          mi('paid', t('erp.md.paid'), e.paid, 1) + mi('cost', t('erp.md.cost'), e.cost, 1) +
        '</div>' : '') +
        '<div class="erp-calc" style="margin-top:9px">' +
          '<div><span>' + esc(t('erp.md.sales')) + '</span><b id="erpCSales">' + won(c.sales) + '</b></div>' +
          (isAdmin() ? '<div><span>' + esc(t('erp.md.due')) + '</span><b id="erpCDue">' + won(c.due) + '</b></div>' : '') +
          '<div><span>' + esc(t('erp.md.comm')) + '</span><b id="erpCComm">' + won(c.comm) + '</b></div>' +
          (isAdmin() ? '<div><span>' + esc(t('erp.md.profit')) + '</span><b id="erpCProfit" class="' + (c.profit >= 0 ? 'pos' : 'neg') + '">' + won(c.profit) + '</b></div>' : '') +
        '</div>' +
        '<div class="erp-fld" style="margin-top:9px"><label>' + esc(t('erp.md.memo')) + '</label><textarea id="erpMemo" placeholder="' + esc(t('erp.md.memoPh')) + '">' + esc(e.memo || '') + '</textarea></div>' +
        (isAdmin() ? '' : '<p class="erp-hint">' + esc(t('erp.md.hidden')) + '</p>') +
        '</fieldset></div>' +
      '<footer><button type="button" class="erp-btn ghost" data-erp="ev-close">' + esc(t('erp.md.cancel')) + '</button>' +
      '<button type="button" class="erp-btn solid" data-erp="ev-save" data-id="' + esc(e.id) + '">' + esc(t('erp.md.save')) + '</button></footer>' +
      '</div></div>';
  }
  function mi(name, label, val, money) {
    var v = money ? num(val) : esc(val);
    return '<div class="erp-fld"><label>' + esc(label) + '</label><input id="erp_' + name + '" data-mf="' + name + '" type="' + (money ? 'text' : 'number') + '" inputmode="numeric" value="' + v + '"></div>';
  }

  function modalPin() {
    return '<div class="erp-ov" data-erp="pin-bg"><div class="erp-modal" style="width:min(420px,100%)" role="dialog" aria-modal="true" aria-label="' + esc(t('erp.pin.title')) + '">' +
      '<header><div><b>🔒 ' + esc(t('erp.pin.title')) + '</b><small>' + esc(t('erp.pin.sub')) + '</small></div>' +
      '<button type="button" class="erp-x" data-erp="pin-close" aria-label="' + esc(t('erp.pin.cancel')) + '">✕</button></header>' +
      '<div class="body"><div class="erp-fld"><label>' + esc(t('erp.role.admin')) + '</label>' +
      '<input id="erpPin" type="password" autocomplete="off" placeholder="' + esc(t('erp.pin.ph')) + '" value=""></div>' +
      (U.pinErr ? '<div class="erp-err">' + esc(t('erp.pin.err')) + '</div>' : '') +
      '<p class="erp-hint">' + esc(t('erp.pin.hintText')) + '</p>' +
      '<p class="erp-hint">' + esc(t('erp.pin.partnerCode')) + '</p>' +
      '</div><footer><button type="button" class="erp-btn ghost" data-erp="pin-close">' + esc(t('erp.pin.cancel')) + '</button>' +
      '<button type="button" class="erp-btn solid" data-erp="pin-ok">' + esc(t('erp.pin.ok')) + '</button></footer></div></div>';
  }

  function modalPick() {
    var travel = S.events.map(function (e) { return e.partner; }).filter(function (v, i, a) { return a.indexOf(v) === i; });
    var sellers = S.orders.map(function (o) { return o.seller; }).filter(function (v, i, a) { return a.indexOf(v) === i; });
    function countEv(p) { var n = 0; for (var i = 0; i < S.events.length; i++) if (S.events[i].partner === p) n++; return n; }
    function countOrd(s) { var n = 0; for (var i = 0; i < S.orders.length; i++) if (S.orders[i].seller === s) n++; return n; }
    function rows(arr, kind, icon) {
      var h = '';
      for (var i = 0; i < arr.length; i++) {
        var sub = kind === 'partner' ? t('erp.picker.events', { n: countEv(arr[i]) }) : t('erp.picker.orders', { n: countOrd(arr[i]) });
        h += '<button type="button" class="erp-pick" data-erp="pick-go" data-kind="' + kind + '" data-v="' + esc(arr[i]) + '">' +
          '<span class="av">' + icon + '</span><span class="tx"><b>' + esc(t(arr[i])) + '</b><small>' + esc(sub) + '</small></span>' +
          '<span class="go">›</span></button>';
      }
      return h;
    }
    return '<div class="erp-ov" data-erp="pick-bg"><div class="erp-modal" role="dialog" aria-modal="true" aria-label="' + esc(t('erp.picker.title')) + '">' +
      '<header><div><b>' + esc(t('erp.picker.title')) + '</b><small>' + esc(t('erp.picker.sub')) + '</small></div>' +
      '<button type="button" class="erp-x" data-erp="pick-close" aria-label="' + esc(t('erp.md.cancel')) + '">✕</button></header>' +
      '<div class="body">' +
      '<h4 style="margin:0 0 7px;font-size:11px;font-weight:800;letter-spacing:.06em;color:#0A8D86">' + esc(t('erp.picker.travel')) + '</h4>' +
      '<div class="erp-picklist">' + rows(travel, 'partner', '✈️') + '</div>' +
      '<h4 style="margin:14px 0 7px;font-size:11px;font-weight:800;letter-spacing:.06em;color:#0A8D86">' + esc(t('erp.picker.mk')) + '</h4>' +
      '<div class="erp-picklist">' + rows(sellers, 'seller', '🛍️') + '</div>' +
      '<p class="erp-hint">' + esc(t('erp.picker.note')) + '</p></div></div></div>';
  }

  /* --------------------------------------------------------------- paint */
  function paint() {
    if (!ROOT) return;
    var y = window.pageYOffset || 0;
    ROOT.innerHTML = hero() + '<div class="container">' + tabs() + roleBar() +
      '<div id="erpPane">' + (U.tab === 'travel' ? travelView() : (U.tab === 'mk' ? mkView() : crmView())) + '</div>' + foot() + '</div>' + overlays();
    try { window.scrollTo(0, y); } catch (e) { /* ignore */ }
  }

  var toastEl = null;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'erp-toast';
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { toastEl.classList.remove('on'); }, 2400);
  }

  function commit() { save(); paint(); }
  function evById(id) { for (var i = 0; i < S.events.length; i++) if (S.events[i].id === id) return S.events[i]; return null; }
  function ordById(id) { for (var i = 0; i < S.orders.length; i++) if (S.orders[i].id === id) return S.orders[i]; return null; }

  function modalPreview() {
    var cur = U.m ? evById(U.m.id) : null;
    function v(id, fallback) { var el = document.getElementById(id); return el ? (+String(el.value).replace(/[^\d.-]/g, '') || 0) : (+fallback || 0); }
    var price = v('erp_price', cur && cur.price);
    var conf = v('erp_conf', cur && cur.conf);
    var paid = v('erp_paid', cur && cur.paid);
    var cost = v('erp_cost', cur && cur.cost);
    var rate = v('erp_commRate', cur && cur.commRate);
    var dbl = v('erp_double', cur && cur.rooms && cur.rooms.double);
    var sgl = v('erp_single', cur && cur.rooms && cur.rooms.single);
    var wait = v('erp_wait', cur && cur.wait);
    var target = v('erp_target', cur && cur.target);
    var sales = conf * price, comm = Math.round(sales * rate / 100), due = Math.max(0, sales - paid), profit = sales - cost - comm;
    set('erpCSales', won(sales)); set('erpCDue', won(due)); set('erpCComm', won(comm));
    var pf = document.getElementById('erpCProfit'); if (pf) { pf.textContent = won(profit); pf.className = profit >= 0 ? 'pos' : 'neg'; }
    set('erpLeft', Math.max(0, target - conf - wait));
    set('erpTwin', Math.max(0, Math.ceil((conf - dbl * 2 - sgl) / 2)));
  }
  function set(id, v) { var el = document.getElementById(id); if (el) el.value = v; }

  /* --------------------------------------------------------------- events */
  function wire(root) {
    if (root.__erpWired) return;
    root.__erpWired = true;

    root.addEventListener('click', function (ev) {
      var el = ev.target && ev.target.closest ? ev.target.closest('[data-erp]') : null;
      if (!el || !root.contains(el)) return;
      var act = el.getAttribute('data-erp'), v = el.getAttribute('data-v'), id = el.getAttribute('data-id');

      if (act === 'tab') { U.tab = v; paint(); return; }
      if (act === 'tv') { U.tv = v; paint(); return; }
      if (act === 'mo') { U.mo = v; U.ct = 'all'; U.drg = 'all'; paint(); return; }
      if (act === 'mo-move') {
        var mm2 = monthKeys();
        if (U.mo === 'all') { U.mo = v === '1' ? (mm2[0] || curYm()) : (mm2[mm2.length - 1] || curYm()); }
        else {
          var ix = mm2.indexOf(U.mo) + (+v);
          if (ix >= 0 && ix < mm2.length) U.mo = mm2[ix];
        }
        U.ct = 'all'; U.drg = 'all'; paint(); return;
      }
      if (act === 'ct') { U.ct = v; U.drg = 'all'; paint(); return; }
      if (act === 'drg') { U.drg = v; paint(); return; }
      if (act === 'scope') { U.scope = v; U.region = 'all'; paint(); return; }
      if (act === 'cat') { U.cat = v; paint(); return; }
      if (act === 'reset') { U.scope = 'all'; U.region = 'all'; U.partner = 'all'; U.cat = 'all'; U.seller = 'all'; U.mo = ''; U.ct = 'all'; U.drg = 'all'; paint(); return; }

      /* ---- 거래처·판매처·고객·정산 ---- */
      if (act === 'cv') { U.cv = v; paint(); return; }
      if (act === 'sd') { U.sd = v; paint(); return; }
      if (act === 'sst') { U.sst = v; paint(); return; }
      if (act === 'cr-add') { U.c = { kind: el.getAttribute('data-kind'), id: null, draft: null }; paint(); return; }
      if (act === 'cr-edit') { U.c = { kind: el.getAttribute('data-kind'), id: id, draft: null }; paint(); return; }
      if (act === 'cr-close') { U.c = null; paint(); return; }
      if (act === 'cr-bg') { if (ev.target === el) { U.c = null; paint(); } return; }
      if (act === 'cr-save') { crSave(el.getAttribute('data-kind')); return; }
      if (act === 'cr-del') {
        var delOk = true;
        try { delOk = window.confirm(t('erp.cr.delAsk')); } catch (e) { delOk = true; }
        if (!delOk) return;
        crDelete(el.getAttribute('data-kind'), id);
        return;
      }
      if (act === 'settle-done') {
        var s1 = findRow('settle', id); if (!s1) return;
        s1.status = 'done'; s1.doneAt = todayStr(); s1.isDemo = 0;
        sbPush('settle', s1, false, function () { save(); paint(); toast(t('erp.cr.saved')); });
        return;
      }

      if (act === 'role') {
        if (v === 'admin') {
          if (S.role === 'admin') return;
          U.pin = true; U.pinErr = ''; U.hint = false; paint(); return;
        }
        U.pick = v; paint(); return;
      }
      if (act === 'pin-close') { U.pin = null; U.pinErr = ''; paint(); return; }
      if (act === 'pin-hint') { U.hint = true; paint(); return; }
      if (act === 'pin-ok') {
        var p = (document.getElementById('erpPin') || {}).value || '';
        p = String(p).trim().toUpperCase();
        if (adminOk(p)) {
          S.role = 'admin'; U.pin = null; U.pinErr = ''; U.hint = false;
          markAdminSession(); setErpPin(p); commit(); sbInit(); toast(t('erp.toast.admin')); return;
        }
        if (p === 'MTA0330') { U.pin = null; U.pinErr = ''; U.pick = 'partner'; U.tab = 'travel'; paint(); return; }
        U.pinErr = '1'; U.hint = false; paint(); return;
      }
      if (act === 'pin-bg') { if (ev.target === el) { U.pin = null; U.pinErr = ''; paint(); } return; }

      if (act === 'pick-close' || act === 'pick-bg') {
        if (act === 'pick-bg' && ev.target !== el) return;
        U.pick = null; paint(); return;
      }
      if (act === 'pick-go') {
        var kind = el.getAttribute('data-kind');
        if (kind === 'partner') { S.role = 'partner'; S.partner = v; U.tab = 'travel'; }
        else { S.role = 'seller'; S.seller = v; U.tab = 'mk'; }
        SBX.mode = 'local'; SBX.why = 'admin';
        U.pick = null; commit(); toast(t('erp.toast.partner')); return;
      }

      if (act === 'ev-inc' || act === 'ev-dec') {
        var e = evById(id); if (!e) return;
        if (act === 'ev-inc') { if ((+e.conf || 0) + (+e.wait || 0) >= (+e.target || 0)) { /* keep going: overbooking is real */ } e.conf = (+e.conf || 0) + 1; }
        else e.conf = Math.max(0, (+e.conf || 0) - 1);
        commit(); return;
      }
      if (act === 'ev-open') { U.m = { id: id }; paint(); return; }
      if (act === 'ev-close') { U.m = null; paint(); return; }
      if (act === 'ev-bg') { if (ev.target === el) { U.m = null; paint(); } return; }
      if (act === 'ev-save') {
        var e2 = evById(el.getAttribute('data-id')); if (!e2) return;
        e2.target = clamp(val('erp_target'), 0, 9999);
        e2.conf = clamp(val('erp_conf'), 0, 9999);
        e2.wait = clamp(val('erp_wait'), 0, 9999);
        e2.cancel = clamp(val('erp_cancel'), 0, 9999);
        if (e2.rooms) { e2.rooms.double = clamp(val('erp_double'), 0, 999); e2.rooms.single = clamp(val('erp_single'), 0, 999); }
        e2.price = clamp(valOr('erp_price', e2.price), 0, 100000000);
        e2.paid = clamp(valOr('erp_paid', e2.paid), 0, 100000000000);
        e2.cost = clamp(valOr('erp_cost', e2.cost), 0, 100000000000);
        e2.commRate = clamp(valOr('erp_commRate', e2.commRate), 0, 20);
        var rd = document.getElementById('erpReady'); if (rd && isAdmin()) e2.ready = !!rd.checked;
        var mm2 = document.getElementById('erpMemo'); e2.memo = mm2 ? String(mm2.value).slice(0, 200) : '';
        U.m = null; commit(); toast(t('erp.md.saved')); return;
      }
      if (act === 'set-approve') {
        var e3 = evById(id); if (!e3) return;
        e3.settle = true; commit(); toast(t('erp.set.toast')); return;
      }
      if (act === 'ord-next') {
        var o = ordById(id); if (!o) return;
        if (o.status === 'paid') o.status = 'ship';
        else if (o.status === 'ship') { o.status = 'conf'; o.confirmedAt = todayStr(); }
        commit(); toast(t('erp.mk.toast')); return;
      }
      if (act === 'ord-settle') {
        var o2 = ordById(id); if (!o2) return;
        o2.settled = true; o2.settledAt = todayStr(); commit(); toast(t('erp.mk.toastSettled')); return;
      }
      if (act === 'reset-demo') {
        var yes = true;
        try { yes = window.confirm(t('erp.reset.confirm')); } catch (e) { yes = true; }
        if (yes) { reset(); toast(t('erp.reset.done')); }
        return;
      }
      if (act === 'sb') { sbInit(); return; }
    });

    root.addEventListener('change', function (ev) {
      var el = ev.target;
      if (!el || !el.getAttribute) return;
      var f = el.getAttribute('data-erp-f');
      if (f) {
        var v = el.value;
        if (f === 'cty') { U.cty = v; U.region = 'all'; }
        if (f === 'region') U.region = v;
        if (f === 'vcty') { U.vcty = v; U.vsub = 'all'; }
        if (f === 'vsub') U.vsub = v;
        if (f === 'partner') U.partner = v;
        if (f === 'seller') U.seller = v;
        paint(); return;
      }
      /* 매출/매입을 바꾸면 대상 목록(판매처↔거래처)이 달라집니다 — 입력중인
         다른 칸은 보존하려고 먼저 초안을 읽어 둡니다. */
      if (el.getAttribute('data-cf') === 'country' && U.c && U.c.kind === 'vendor') {
        var dv = crRead('vendor'); dv.region = ''; U.c.draft = dv; paint(); return;
      }
      if (el.getAttribute('data-cf') === 'dir' && U.c && U.c.kind === 'settle') {
        U.c.draft = crRead('settle');
        U.c.draft.partyId = '';
        if (U.c.draft.status !== 'done') U.c.draft.status = U.c.draft.dir === 'out' ? 'wait' : 'due';
        paint(); return;
      }
      if (el.getAttribute('data-mf')) modalPreview();
    });
    root.addEventListener('input', function (ev) {
      var el = ev.target;
      if (el && el.getAttribute && el.getAttribute('data-mf')) modalPreview();
    });
    root.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Enter') return;
      if (ev.target && ev.target.id === 'erpPin') {
        ev.preventDefault();
        var ok = root.querySelector('[data-erp="pin-ok"]');
        if (ok) ok.click();
      }
    });
  }
  function val(id) { var el = document.getElementById(id); return el ? +String(el.value).replace(/[^\d.-]/g, '') || 0 : 0; }
  function valOr(id, cur) { var el = document.getElementById(id); return el ? (+String(el.value).replace(/[^\d.-]/g, '') || 0) : (+cur || 0); }

  /* --------------------------------------------------------------- mount */
  function mount(el, opts) {
    if (!el) return;
    ROOT = el;
    if (opts && opts.lang && LANGS.indexOf(opts.lang) >= 0) LANG = opts.lang;
    if (!LANG) LANG = 'ko';
    if (!S) S = load();
    wire(el);
    paint();
    sbInit();
  }

  function audit() {
    var bad = [], keys = Object.keys(I18);
    for (var i = 0; i < keys.length; i++) {
      var row = I18[keys[i]];
      if (!row || row.length !== LANGS.length) { bad.push(keys[i]); continue; }
      for (var j = 0; j < row.length; j++) if (!row[j]) { bad.push(keys[i]); break; }
    }
    var miss = [], uk = Object.keys(used);
    for (var k = 0; k < uk.length; k++) if (!I18[uk[k]]) miss.push(uk[k]);
    return { version: V, langs: LANGS.slice(), keys: keys.length, badRows: bad, usedKeys: uk.length, usedMissing: miss };
  }
  function reset() {
    var adm = !!(S && S.role === 'admin');
    try { localStorage.removeItem(K); localStorage.removeItem(K1); } catch (e) { /* ignore */ }
    S = seed();
    if (adm) S.role = 'admin';
    U.m = null; U.pin = null; U.pick = null; U.c = null; U.cv = 'vendors'; U.sd = 'all'; U.sst = 'all';
    SBX.mode = 'local'; SBX.why = adm ? 'sql' : 'admin';
    paint();
  }

  window.ERP = {
    v: V,
    mount: mount,
    audit: audit,
    reset: reset,
    lang: function (l) { if (LANGS.indexOf(l) >= 0) { LANG = l; paint(); } return LANG; },
    state: function () { return S; },
    ui: function () { return U; }
  };

  /* Direct #erp load: the main app boots before this file is parsed, so it
     could not mount us yet — mount ourselves once the DOM is ready. */
  function boot() {
    var el = document.getElementById('view-erp');
    if (!el || el.__erpWired) return;
    var h = location.hash || '';
    if (h.indexOf('#erp') !== 0) return;
    var lang = '';
    try {
      var hf = String(document.documentElement.lang || '');
      var hl = LANGS.indexOf(hf) >= 0 ? hf : hf.slice(0, 2).toLowerCase();
      if (LANGS.indexOf(hl) >= 0) lang = hl;
    } catch (e) { /* ignore */ }
    if (!lang) {
      try {
        var st = JSON.parse(localStorage.getItem('morningkorea_demo_v1') || 'null');
        if (st && LANGS.indexOf(st.lang) >= 0) lang = st.lang;
      } catch (e2) { /* ignore */ }
    }
    mount(el, { lang: lang || 'ko' });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
