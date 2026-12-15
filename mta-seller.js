/*
  MEMBERS Tour / MAN TO MAN Korea — proprietary file: mta-seller.js
  © 2026 MAN TO MAN Korea · MEMBERS Tour. All rights reserved.
  Unauthorized reproduction, distribution or automated collection is prohibited.
  https://memberstourkorea.com/rights.html · https://mantomankorea.com/rights.html

  국내·해외 판매사 전용 칸 + 판매사 코드(AGT-) 추적 + 파트너 커미션 (2026-12-16)
  · 멤버스투어(B2B): 「공급 파트너(상품 등록)」와 분리된 「국내·해외 판매사」 화면(#sellers)
      가입비 0원 · 대리점 간판 없이 독립 판매 · 커미션은 공급 파트너/본사 설정 기준
      정산은 행사 종료(귀국 완료) 후 — 무료 등록 → AGT-XXXXXX 코드 + 전용 링크 즉시 발급
  · 두 사이트: ?agent=AGT-XXXXXX 로 들어오면 이 기기에 저장하고, 「내 예약」 접수에 자동 태깅
  · 파트너 제휴관의 상품 요율 줄에 「판매사 제공 커미션」 입력 칸을 붙입니다
  · 상품 상세에는 파트너(코드 입력) 또는 판매사(AGT 코드)에게만 커미션을 보여 줍니다
  13개 국어 UI.
*/
(function () {
  'use strict';
  var V = '20261216a';
  if (window.MTA_SELLER && window.MTA_SELLER.v === V) return;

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
  var K = { agent: 'mta_agent_v1', comm: 'mta_comm_v1', seller: 'mta_seller_me_v1', code: 'mta_seller_code_v1' };
  var ACCESS_STORE = 'mta_partner_access_v2';

  /* ---------------------------------------------------------------- i18n */
  var LANGS = ['ko', 'en', 'zh', 'ja', 'ru', 'es', 'vi', 'th', 'id', 'zh-TW', 'fr', 'ar', 'hi'];
  var STR = {
    nav: ['국내·해외 판매사', 'Domestic & overseas sellers', '国内外销售商', '国内・海外販売店', 'Продавцы (Корея и зарубеж)', 'Vendedores (Corea y exterior)', 'Nhà bán (trong và ngoài nước)', 'ผู้ขายในและต่างประเทศ', 'Penjual dalam & luar negeri', '國內外銷售商', 'Vendeurs (Corée et étranger)', 'البائعون محلياً وخارجياً', 'घरेलू और विदेशी विक्रेता'],
    title: ['국내·해외 판매사', 'Domestic & overseas sellers', '国内外销售商', '国内・海外販売店', 'Продавцы — Корея и зарубеж', 'Vendedores nacionales e internacionales', 'Nhà bán trong và ngoài nước', 'ผู้ขายในประเทศและต่างประเทศ', 'Penjual dalam dan luar negeri', '國內外銷售商', 'Vendeurs en Corée et à l’étranger', 'البائعون في كوريا وخارجها', 'घरेलू और विदेशी विक्रेता'],
    lead: ['가입비 0원. 간판 없이 내 이름으로 팔고, 행사가 끝나면 커미션을 받습니다.', 'No joining fee. Sell under your own name, and get commission after the trip ends.', '0元入驻。用你自己的名义销售，行程结束后结算佣金。', '入会金0円。自分の名前で販売し、旅行終了後にコミッションを受け取ります。', 'Без вступительного взноса. Продавайте под своим именем, комиссия — после поездки.', 'Sin cuota de alta. Vende con tu nombre y cobra comisión al terminar el viaje.', 'Miễn phí tham gia. Bán dưới tên của bạn, nhận hoa hồng sau khi kết thúc chuyến đi.', 'ค่าสมัคร 0 บาท ขายในชื่อของคุณ รับค่าคอมมิชชันหลังจบทริป', 'Tanpa biaya gabung. Jual dengan nama Anda, komisi dibayar setelah trip selesai.', '0元入駐。用你的名義銷售，行程結束後結算佣金。', 'Sans frais d’entrée. Vendez sous votre nom, commission versée après le voyage.', 'بدون رسوم انضمام. بع باسمك واحصل على العمولة بعد انتهاء الرحلة.', 'कोई प्रवेश शुल्क नहीं। अपने नाम से बेचें, यात्रा के बाद कमीशन पाएँ।'],
    p1t: ['가입비 0원', 'Zero joining fee', '0元入驻', '入会金0円', 'Взнос 0', 'Cuota 0', 'Phí tham gia 0', 'ค่าสมัคร 0', 'Biaya gabung 0', '0元入駐', 'Frais 0', 'رسوم 0', 'शुल्क 0'],
    p1s: ['보증금·월회비·교육비 없이 바로 판매사 코드를 받습니다.', 'No deposit, monthly fee or training fee — get your seller code right away.', '无保证金、月费、培训费，立即获得销售商代码。', '保証金・月額・研修費なし。すぐに販売店コードを発行します。', 'Без залога, абонплаты и обучения — код продавца сразу.', 'Sin depósito, cuota mensual ni formación: tu código al instante.', 'Không cọc, không phí tháng, không phí đào tạo — nhận mã ngay.', 'ไม่มีเงินประกัน ค่ารายเดือน หรือค่าอบรม รับรหัสได้ทันที', 'Tanpa deposit, biaya bulanan atau pelatihan — kode langsung.', '無保證金、月費、培訓費，立即取得代碼。', 'Ni dépôt, ni abonnement, ni formation : code immédiat.', 'بلا تأمين أو رسم شهري أو تدريب — الكود فوراً.', 'न जमा, न मासिक शुल्क, न प्रशिक्षण — कोड तुरंत।'],
    p2t: ['대리점 간판 없이 독립 판매', 'Sell independently, no shop sign needed', '无需门店招牌，独立销售', '代理店看板なしで独立販売', 'Независимые продажи без вывески', 'Vende de forma independiente, sin rótulo', 'Bán độc lập, không cần biển hiệu', 'ขายอิสระ ไม่ต้องมีป้ายร้าน', 'Jual mandiri tanpa papan nama', '無需招牌，獨立銷售', 'Vendez en indépendant, sans enseigne', 'بِع باستقلال دون لافتة', 'बिना साइनबोर्ड स्वतंत्र रूप से बेचें'],
    p2s: ['매장·간판 조건 없이 내 고객에게 내 이름으로 소개합니다.', 'No shop or signage conditions — introduce trips to your customers under your own name.', '无门店与招牌条件，用你的名义向客户介绍。', '店舗・看板の条件なし。お客様に自分の名前で案内できます。', 'Без условий по магазину и вывеске — представляйте туры клиентам от своего имени.', 'Sin condiciones de local ni rótulo: presenta los viajes a tus clientes con tu nombre.', 'Không điều kiện cửa hàng/biển hiệu — giới thiệu với khách dưới tên bạn.', 'ไม่มีเงื่อนไขหน้าร้าน/ป้าย แนะนำลูกค้าด้วยชื่อของคุณ', 'Tanpa syarat toko/papan nama — tawarkan ke pelanggan dengan nama Anda.', '無門店與招牌條件，用你的名義向客戶介紹。', 'Sans local ni enseigne : présentez les voyages à vos clients sous votre nom.', 'بلا شروط متجر أو لافتة — اعرض على عملائك باسمك.', 'दुकान/साइनबोर्ड की शर्त नहीं — अपने नाम से ग्राहकों को बताएँ।'],
    p3t: ['커미션은 공급 파트너·본사 설정 기준', 'Commission set by the supplier or head office', '佣金按供应方或总部设定', 'コミッションは供給パートナー・本部の設定基準', 'Комиссия — по ставке поставщика или офиса', 'Comisión según el proveedor o la central', 'Hoa hồng theo nhà cung cấp hoặc trụ sở', 'ค่าคอมมิชชันตามที่ซัพพลายเออร์/สำนักงานใหญ่กำหนด', 'Komisi sesuai penyedia atau kantor pusat', '佣金依供應方或總部設定', 'Commission fixée par le fournisseur ou le siège', 'العمولة حسب المورّد أو المركز الرئيسي', 'कमीशन आपूर्तिकर्ता/मुख्यालय के अनुसार'],
    p3s: ['상품마다 % 또는 1인당 금액으로 정해지고, 상품 상세에서 확인할 수 있습니다.', 'Set per product as a % or a fixed amount per person, visible on the product page.', '每个商品按百分比或每人固定金额设定，可在商品详情查看。', '商品ごとに％または1人あたり金額で設定され、商品詳細で確認できます。', 'Для каждого продукта — % или фиксированная сумма на человека, видно в карточке.', 'Se fija por producto en % o importe por persona y se ve en el detalle.', 'Đặt theo từng sản phẩm (% hoặc số tiền/người), xem ở chi tiết.', 'กำหนดต่อสินค้าเป็น % หรือจำนวนต่อคน ดูได้ในรายละเอียดสินค้า', 'Diatur per produk (% atau nominal per orang), terlihat di detail.', '每項商品以百分比或每人固定金額設定，可在詳情查看。', 'Fixée par produit en % ou montant par personne, visible au détail.', 'تُحدد لكل منتج بنسبة أو مبلغ للفرد، وتظهر في التفاصيل.', 'प्रति उत्पाद % या प्रति व्यक्ति राशि, विवरण में दिखता है।'],
    p4t: ['정산은 행사 종료(귀국 완료) 후', 'Settlement after the trip ends', '行程结束（回国）后结算', '精算は旅行終了（帰国完了）後', 'Расчёт после завершения поездки', 'Liquidación tras finalizar el viaje', 'Quyết toán sau khi kết thúc chuyến đi', 'ชำระหลังจบทริป (กลับประเทศแล้ว)', 'Penyelesaian setelah trip selesai', '行程結束（回國）後結算', 'Règlement après le voyage', 'التسوية بعد انتهاء الرحلة', 'भुगतान यात्रा समाप्ति के बाद'],
    p4s: ['출발 전 선지급 없음. 귀국이 확인되면 취소·환불을 정리하고 커미션을 정산합니다.', 'No advance payment. After the return is confirmed, cancellations and refunds are settled first, then commission is paid.', '无预付。确认回国后先处理取消与退款，再结算佣金。', '前払いなし。帰国確認後に取消・返金を整理してから精算します。', 'Без аванса. После подтверждения возвращения закрываем отмены и возвраты, затем комиссия.', 'Sin anticipo. Al confirmar el regreso se liquidan cancelaciones y reembolsos, luego la comisión.', 'Không tạm ứng. Sau khi xác nhận về nước, xử lý hủy/hoàn rồi mới quyết toán hoa hồng.', 'ไม่จ่ายล่วงหน้า เมื่อยืนยันการกลับประเทศแล้วจัดการยกเลิก/คืนเงิน แล้วจึงจ่ายคอมมิชชัน', 'Tanpa uang muka. Setelah kepulangan terkonfirmasi, pembatalan/refund diselesaikan lalu komisi dibayar.', '無預付。確認回國後先處理取消與退款，再結算佣金。', 'Sans avance. Au retour confirmé, annulations et remboursements sont réglés, puis la commission.', 'بلا دفعة مقدمة. بعد تأكيد العودة تُسوّى الإلغاءات والاسترداد ثم العمولة.', 'कोई अग्रिम नहीं। वापसी की पुष्टि पर रद्दीकरण/रिफंड निपटाकर कमीशन।'],
    formT: ['무료 판매사 등록', 'Free seller registration', '免费销售商注册', '無料販売店登録', 'Бесплатная регистрация продавца', 'Alta gratuita de vendedor', 'Đăng ký nhà bán miễn phí', 'สมัครผู้ขายฟรี', 'Pendaftaran penjual gratis', '免費銷售商註冊', 'Inscription gratuite', 'تسجيل بائع مجاني', 'मुफ़्त विक्रेता पंजीकरण'],
    formS: ['아래 다섯 칸만 적으면 바로 판매사 코드가 나옵니다.', 'Fill in five fields and your seller code appears right away.', '填写五项即可立即获得销售商代码。', '5項目を入力するとすぐにコードが出ます。', 'Заполните пять полей — код появится сразу.', 'Rellena cinco campos y tu código aparece al instante.', 'Điền năm ô là có mã ngay.', 'กรอก 5 ช่องแล้วได้รหัสทันที', 'Isi lima kolom dan kode langsung muncul.', '填寫五項即可立即取得代碼。', 'Cinq champs et le code apparaît.', 'املأ خمسة حقول ويظهر الكود.', 'पाँच खाने भरें, कोड तुरंत मिलेगा।'],
    company: ['회사명 (상호)', 'Company name', '公司名称', '会社名', 'Название компании', 'Nombre de la empresa', 'Tên công ty', 'ชื่อบริษัท', 'Nama perusahaan', '公司名稱', 'Nom de la société', 'اسم الشركة', 'कंपनी का नाम'],
    companyPh: ['예: ○○여행사 · 개인사업자도 가능', 'e.g. ○○ Travel · sole trader OK', '例如：○○旅行社（个体也可）', '例：○○旅行（個人事業主も可）', 'напр. ○○ Travel (ИП можно)', 'p. ej. ○○ Travel (autónomo OK)', 'VD: ○○ Travel (hộ KD được)', 'เช่น ○○ Travel (บุคคลธรรมดาได้)', 'mis. ○○ Travel (perorangan boleh)', '例如：○○旅行社（個人也可）', 'ex. ○○ Travel (auto-entrepreneur OK)', 'مثال: ○○ للسياحة (فردي ممكن)', 'जैसे ○○ Travel (व्यक्तिगत भी)'],
    manager: ['담당자', 'Contact person', '负责人', '担当者', 'Контактное лицо', 'Responsable', 'Người phụ trách', 'ผู้รับผิดชอบ', 'Penanggung jawab', '負責人', 'Responsable', 'المسؤول', 'संपर्क व्यक्ति'],
    phone: ['연락처', 'Phone', '联系电话', '連絡先', 'Телефон', 'Teléfono', 'Điện thoại', 'โทรศัพท์', 'Telepon', '聯絡電話', 'Téléphone', 'الهاتف', 'फ़ोन'],
    region: ['주력 지역', 'Main region', '主要地区', '主力地域', 'Основной регион', 'Región principal', 'Khu vực chính', 'พื้นที่หลัก', 'Wilayah utama', '主要地區', 'Région principale', 'المنطقة الرئيسية', 'मुख्य क्षेत्र'],
    bank: ['정산 계좌은행', 'Settlement bank', '结算银行', '精算銀行', 'Банк для расчётов', 'Banco de liquidación', 'Ngân hàng nhận tiền', 'ธนาคารรับเงิน', 'Bank penyelesaian', '結算銀行', 'Banque de règlement', 'بنك التسوية', 'भुगतान बैंक'],
    bankPh: ['예: 카카오뱅크', 'e.g. KakaoBank', '例如：KakaoBank', '例：カカオバンク', 'напр. KakaoBank', 'p. ej. KakaoBank', 'VD: KakaoBank', 'เช่น KakaoBank', 'mis. KakaoBank', '例如：KakaoBank', 'ex. KakaoBank', 'مثال: كاكاو بنك', 'जैसे KakaoBank'],
    submit: ['무료로 판매사 코드 받기', 'Get my seller code free', '免费领取销售商代码', '無料で販売店コードを受け取る', 'Получить код продавца', 'Obtener mi código gratis', 'Nhận mã nhà bán miễn phí', 'รับรหัสผู้ขายฟรี', 'Dapatkan kode gratis', '免費取得銷售商代碼', 'Obtenir mon code gratuit', 'احصل على كود البائع مجاناً', 'मुफ़्त कोड पाएँ'],
    needAll: ['회사명·담당자·연락처를 적어 주세요.', 'Please fill company, contact person and phone.', '请填写公司、负责人和电话。', '会社名・担当者・連絡先を入力してください。', 'Укажите компанию, контакт и телефон.', 'Rellena empresa, responsable y teléfono.', 'Vui lòng nhập công ty, người phụ trách và điện thoại.', 'กรุณากรอกบริษัท ผู้รับผิดชอบ และโทร', 'Isi perusahaan, penanggung jawab dan telepon.', '請填寫公司、負責人與電話。', 'Indiquez société, responsable et téléphone.', 'املأ الشركة والمسؤول والهاتف.', 'कंपनी, संपर्क और फ़ोन भरें।'],
    issued: ['판매사 코드가 발급되었습니다', 'Your seller code is ready', '销售商代码已生成', '販売店コードを発行しました', 'Код продавца готов', 'Tu código de vendedor está listo', 'Đã cấp mã nhà bán', 'ออกรหัสผู้ขายแล้ว', 'Kode penjual siap', '銷售商代碼已產生', 'Votre code est prêt', 'كود البائع جاهز', 'विक्रेता कोड तैयार है'],
    copy: ['복사', 'Copy', '复制', 'コピー', 'Копировать', 'Copiar', 'Sao chép', 'คัดลอก', 'Salin', '複製', 'Copier', 'نسخ', 'कॉपी'],
    copied: ['복사했습니다', 'Copied', '已复制', 'コピーしました', 'Скопировано', 'Copiado', 'Đã sao chép', 'คัดลอกแล้ว', 'Disalin', '已複製', 'Copié', 'تم النسخ', 'कॉपी हो गया'],
    codeLabel: ['내 판매사 코드', 'My seller code', '我的销售商代码', '販売店コード', 'Код продавца', 'Mi código', 'Mã nhà bán', 'รหัสผู้ขาย', 'Kode penjual', '我的銷售商代碼', 'Mon code', 'كود البائع', 'विक्रेता कोड'],
    linkLabel: ['내 전용 판매 링크', 'My sales link', '我的专属销售链接', '専用販売リンク', 'Моя ссылка', 'Mi enlace', 'Liên kết bán hàng', 'ลิงก์ขายของฉัน', 'Tautan penjualan saya', '我的專屬銷售連結', 'Mon lien', 'رابط البيع', 'मेरा लिंक'],
    howTo: ['이 링크로 들어온 손님의 예약에는 내 코드가 자동으로 붙습니다. 코드는 「내 예약」 접수와 Mtalk·미니 ERP에 그대로 남습니다.', 'Bookings from this link carry your code automatically — in My bookings, Mtalk and the mini ERP.', '通过此链接的预订会自动带上你的代码，并保留在我的预订、Mtalk 和迷你 ERP 中。', 'このリンクからの予約にはコードが自動で付き、予約一覧・Mtalk・ミニERP に残ります。', 'Заявки по этой ссылке автоматически помечаются кодом — в «Моих бронях», Mtalk и мини-ERP.', 'Las reservas desde este enlace llevan tu código en Mis reservas, Mtalk y el mini ERP.', 'Đơn từ liên kết này tự gắn mã của bạn trong Đặt chỗ, Mtalk và mini ERP.', 'การจองจากลิงก์นี้จะมีรหัสของคุณใน การจอง, Mtalk และ mini ERP', 'Pesanan dari tautan ini otomatis berisi kode Anda di Pesanan, Mtalk dan mini ERP.', '由此連結的預訂會自動帶上代碼，保留在我的預訂、Mtalk 與迷你 ERP。', 'Les réservations via ce lien portent votre code (Mes réservations, Mtalk, mini-ERP).', 'حجوزات هذا الرابط تحمل كودك في حجوزاتي وMtalk والـ ERP المصغّر.', 'इस लिंक से बुकिंग पर आपका कोड अपने आप लगता है — मेरी बुकिंग, Mtalk और मिनी ERP में।'],
    notif: ['등록하면 본사 접수함(inquiries)과 Mtalk 알림으로 담당자에게 바로 전달됩니다.', 'Registering also sends it to head office inquiries and Mtalk notification.', '注册后会同步到总部收件箱与Mtalk提醒。', '登録すると本部の受付(inquiries)とMtalk通知にも届きます。', 'Регистрация уходит в приёмную офиса (inquiries) и уведомление Mtalk.', 'El registro llega a la bandeja de la central y a Mtalk.', 'Đăng ký cũng gửi tới hộp thư trụ sở và Mtalk.', 'การสมัครจะส่งถึงกล่องรับของสำนักงานใหญ่และ Mtalk', 'Pendaftaran juga masuk ke kotak kantor pusat dan Mtalk.', '註冊也會送達總部收件匣與Mtalk提醒。', 'L’inscription arrive aussi au siège et dans Mtalk.', 'يُرسل التسجيل إلى بريد المكتب وMtalk.', 'पंजीकरण मुख्यालय इनबॉक्स और Mtalk अलर्ट में भी जाता है।'],
    diffT: ['공급 파트너와 무엇이 다른가요?', 'How is this different from a supplier partner?', '与供应伙伴有什么不同？', '供給パートナーとの違い', 'Чем это отличается от партнёра-поставщика?', '¿En qué se diferencia del socio proveedor?', 'Khác gì so với đối tác cung ứng?', 'ต่างจากพาร์ทเนอร์ซัพพลายเออร์อย่างไร', 'Bedanya dengan mitra penyedia?', '與供應夥伴有何不同？', 'Différence avec un partenaire fournisseur ?', 'ما الفرق عن شريك التوريد؟', 'आपूर्तिकर्ता पार्टनर से क्या अलग?'],
    diffSup: ['공급 파트너 (상품 등록)', 'Supplier partner (products)', '供应伙伴（商品上架）', '供給パートナー（商品登録）', 'Партнёр-поставщик (продукты)', 'Socio proveedor (productos)', 'Đối tác cung ứng (sản phẩm)', 'พาร์ทเนอร์ซัพพลายเออร์ (สินค้า)', 'Mitra penyedia (produk)', '供應夥伴（商品上架）', 'Partenaire fournisseur (produits)', 'شريك التوريد (المنتجات)', 'आपूर्तिकर्ता पार्टनर (उत्पाद)'],
    diffSupS: ['자기 상품을 올리고 요금을 넣는 곳 — 심사·계약 후 제휴관 주소를 받습니다.', 'Where you upload your own products and rates — after review and contract you get a partner address.', '上传自己的商品与价格——审核签约后获得合作馆地址。', '自社商品を登録し料金を入れる場所。審査・契約後に提携館アドレスを付与。', 'Здесь загружают свои продукты и цены — после проверки и договора.', 'Aquí subes tus productos y tarifas — tras revisión y contrato.', 'Nơi đăng sản phẩm và giá của bạn — sau thẩm định và hợp đồng.', 'ที่อัปโหลดสินค้าและราคาของคุณ — หลังตรวจและทำสัญญา', 'Tempat unggah produk dan tarif Anda — setelah review dan kontrak.', '上傳自己的商品與價格——審核簽約後取得合作館網址。', 'On publie ses produits et tarifs — après validation et contrat.', 'لرفع منتجاتك وأسعارك — بعد المراجعة والعقد.', 'अपने उत्पाद और दरें डालने की जगह — समीक्षा व अनुबंध के बाद।'],
    diffAgt: ['판매사 (판매만)', 'Seller (sales only)', '销售商（仅销售）', '販売店（販売のみ）', 'Продавец (только продажи)', 'Vendedor (solo venta)', 'Nhà bán (chỉ bán)', 'ผู้ขาย (ขายเท่านั้น)', 'Penjual (hanya jual)', '銷售商（僅銷售）', 'Vendeur (vente seule)', 'بائع (بيع فقط)', 'विक्रेता (केवल बिक्री)'],
    diffAgtS: ['상품은 본사·공급 파트너가 올리고, 판매사는 내 고객에게 소개하고 커미션을 받습니다. 가입비 0원.', 'Head office or suppliers upload products; sellers introduce them and earn commission. No joining fee.', '商品由总部或供应伙伴上架，销售商向客户推荐并获取佣金。0元入驻。', '商品は本部・供給パートナーが登録し、販売店は案内してコミッションを受け取ります。入会金0円。', 'Продукты загружают офис и поставщики, продавец представляет их и получает комиссию. Взнос 0.', 'La central o los proveedores suben productos; el vendedor los presenta y cobra comisión. Cuota 0.', 'Trụ sở/nhà cung cấp đăng sản phẩm; nhà bán giới thiệu và nhận hoa hồng. Phí 0.', 'สำนักงานใหญ่/ซัพพลายเออร์อัปสินค้า ผู้ขายแนะนำและรับคอมมิชชัน ค่าสมัคร 0', 'Kantor/penyedia mengunggah produk; penjual menawarkan dan dapat komisi. Biaya 0.', '商品由總部或供應夥伴上架，銷售商推薦並獲佣金。0元入駐。', 'Le siège ou les fournisseurs publient ; le vendeur présente et touche une commission. Frais 0.', 'المركز/المورّد يرفع المنتجات والبائع يعرض ويأخذ عمولة. الرسوم 0.', 'उत्पाद मुख्यालय/आपूर्तिकर्ता डालते हैं; विक्रेता बताता है और कमीशन पाता है। शुल्क 0।'],
    myCode: ['이미 코드를 받으셨나요?', 'Already have a code?', '已有代码？', 'コードをお持ちですか？', 'Уже есть код?', '¿Ya tienes código?', 'Đã có mã?', 'มีรหัสแล้ว?', 'Sudah punya kode?', '已有代碼？', 'Déjà un code ?', 'لديك كود؟', 'कोड है?'],
    useCode: ['코드 넣기', 'Use code', '使用代码', 'コードを使う', 'Применить', 'Usar código', 'Dùng mã', 'ใช้รหัส', 'Pakai kode', '使用代碼', 'Utiliser', 'استخدم الكود', 'कोड लगाएँ'],
    commT: ['판매사 제공 커미션', 'Seller commission', '销售商佣金', '販売店コミッション', 'Комиссия продавцу', 'Comisión del vendedor', 'Hoa hồng cho nhà bán', 'ค่าคอมมิชชันผู้ขาย', 'Komisi penjual', '銷售商佣金', 'Commission vendeur', 'عمولة البائع', 'विक्रेता कमीशन'],
    commPct: ['%', '%', '%', '%', '%', '%', '%', '%', '%', '%', '%', '%', '%'],
    commAmt: ['원 / 1인', 'KRW / person', '韩元/人', 'ウォン/人', '₩ / чел.', 'KRW / persona', 'KRW / người', 'วอน/คน', 'KRW / orang', '韓元/人', 'KRW / pers.', 'وون/شخص', 'KRW/व्यक्ति'],
    commSave: ['저장', 'Save', '保存', '保存', 'Сохранить', 'Guardar', 'Lưu', 'บันทึก', 'Simpan', '儲存', 'Enregistrer', 'حفظ', 'सहेजें'],
    commLocal: ['이 기기에만 저장됨 (SQL 실행 후 서버 저장)', 'Saved on this device (server after SQL)', '仅存于本机（执行SQL后存服务器）', 'この端末のみ（SQL実行後サーバー保存）', 'Только на устройстве (сервер — после SQL)', 'Solo en este dispositivo (servidor tras SQL)', 'Chỉ trên máy (máy chủ sau khi chạy SQL)', 'เก็บในเครื่องเท่านั้น (เซิร์ฟเวอร์หลังรัน SQL)', 'Hanya di perangkat (server setelah SQL)', '僅存本機（執行SQL後存伺服器）', 'Appareil seul (serveur après SQL)', 'على الجهاز فقط (الخادم بعد SQL)', 'केवल डिवाइस (SQL के बाद सर्वर)'],
    commSaved: ['저장했습니다', 'Saved', '已保存', '保存しました', 'Сохранено', 'Guardado', 'Đã lưu', 'บันทึกแล้ว', 'Tersimpan', '已儲存', 'Enregistré', 'تم الحفظ', 'सहेजा गया'],
    partnerOnly: ['파트너·판매사에게만 보입니다', 'Visible to partners and sellers only', '仅合作伙伴与销售商可见', 'パートナー・販売店のみ表示', 'Видно партнёрам и продавцам', 'Visible solo para socios y vendedores', 'Chỉ đối tác/nhà bán thấy', 'แสดงเฉพาะพาร์ทเนอร์/ผู้ขาย', 'Hanya untuk mitra/penjual', '僅合作夥伴與銷售商可見', 'Visible partenaires/vendeurs', 'للشركاء والبائعين فقط', 'केवल पार्टनर/विक्रेता को'],
    agentIn: ['판매사 코드 {c} 로 접속했습니다', 'Connected with seller code {c}', '已用销售商代码 {c} 连接', '販売店コード {c} で接続しました', 'Подключено с кодом продавца {c}', 'Conectado con el código {c}', 'Đã kết nối mã nhà bán {c}', 'เชื่อมต่อด้วยรหัสผู้ขาย {c}', 'Terhubung dengan kode {c}', '已用銷售商代碼 {c} 連接', 'Connecté avec le code {c}', 'تم الاتصال بكود {c}', 'विक्रेता कोड {c} से जुड़े'],
    badCode: ['판매사 코드 형식이 아닙니다 (AGT-XXXXXX).', 'That is not a seller code (AGT-XXXXXX).', '不是销售商代码格式（AGT-XXXXXX）。', '販売店コードの形式ではありません（AGT-XXXXXX）。', 'Это не код продавца (AGT-XXXXXX).', 'No es un código válido (AGT-XXXXXX).', 'Không phải mã nhà bán (AGT-XXXXXX).', 'ไม่ใช่รูปแบบรหัสผู้ขาย (AGT-XXXXXX)', 'Bukan format kode penjual (AGT-XXXXXX).', '不是銷售商代碼格式（AGT-XXXXXX）。', 'Format de code invalide (AGT-XXXXXX).', 'ليس كود بائع (AGT-XXXXXX).', 'यह विक्रेता कोड नहीं है (AGT-XXXXXX)।'],
    linked: ['판매사 코드를 이 기기에 저장했습니다.', 'Seller code saved on this device.', '销售商代码已保存在本机。', '販売店コードをこの端末に保存しました。', 'Код продавца сохранён на устройстве.', 'Código guardado en este dispositivo.', 'Đã lưu mã trên máy.', 'บันทึกรหัสในเครื่องแล้ว', 'Kode disimpan di perangkat.', '銷售商代碼已存在本機。', 'Code enregistré sur cet appareil.', 'حُفظ الكود على الجهاز.', 'कोड डिवाइस में सहेजा।'],
    none: ['아직 발급된 코드가 없습니다.', 'No code issued yet.', '尚无代码。', 'まだコードはありません。', 'Кода пока нет.', 'Aún sin código.', 'Chưa có mã.', 'ยังไม่มีรหัส', 'Belum ada kode.', '尚無代碼。', 'Aucun code.', 'لا كود بعد.', 'अभी कोड नहीं।']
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
  function rnd(n) {
    var s = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = '';
    for (var i = 0; i < n; i++) r += s.charAt(Math.floor(Math.random() * s.length));
    return r;
  }
  function pin() {
    try {
      var v = JSON.parse(localStorage.getItem(ACCESS_STORE) || 'null');
      if (v && v.unlocked && v.code) return String(v.code);
    } catch (e) { /* ignore */ }
    return '';
  }
  function partnerOn() { return !!pin(); }

  /* --------------------------------------------------------- code capture */
  var S = { agent: '', busy: false, sent: null, comm: {}, commLoaded: false };

  function captureAgent() {
    var q = String(location.search || '');
    if (!q) return '';
    var parts = q.replace(/^\?/, '').split('&'), found = '';
    for (var i = 0; i < parts.length; i++) {
      var kv = parts[i].split('=');
      var key = decodeURIComponent(kv[0] || '');
      if (key !== 'agent' && key !== 'a') continue;
      var v = decodeURIComponent(String(kv[1] || '').replace(/\+/g, ' ')).trim().toUpperCase();
      if (/^AGT-[A-Z0-9]{4,10}$/.test(v)) found = v;
    }
    if (!found) return '';
    lsSet(K.agent, { code: found, at: new Date().toISOString(), site: SITE });
    return found;
  }
  function savedAgent() {
    var v = lsGet(K.agent, null);
    return (v && v.code) ? String(v.code) : '';
  }

  function toast(msg) {
    var el = document.getElementById('mtaSToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'mtaSToast';
      el.setAttribute('role', 'status');
      el.style.cssText = 'position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147482002;background:#0B2239;color:#fff;border-radius:999px;padding:10px 16px;font-size:12px;font-weight:800;max-width:min(92vw,430px);text-align:center;box-shadow:0 10px 26px rgba(8,26,40,.3);display:none';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.display = 'block';
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.style.display = 'none'; }, 3600);
  }

  /* --------------------------------------------------------- seller 화면 */
  var CSS = '' +
    '.mtaS-wrap{display:grid;gap:12px}' +
    '.mtaS-hero{background:linear-gradient(150deg,#073F4E 0%,#0B8F8C 55%,#12AFAB 100%);color:#fff;border-radius:18px;padding:20px 18px;position:relative;overflow:hidden}' +
    '.mtaS-hero:after{content:"";position:absolute;right:-40px;top:-30px;width:180px;height:180px;border-radius:50%;background:rgba(255,255,255,.09)}' +
    '.mtaS-hero h2{margin:0 0 6px;font-size:20px;letter-spacing:-.03em;line-height:1.25}' +
    '.mtaS-hero p{margin:0;font-size:12.5px;opacity:.94;line-height:1.6;max-width:44ch}' +
    '.mtaS-grid{display:grid;gap:9px;grid-template-columns:repeat(auto-fit,minmax(152px,1fr))}' +
    '.mtaS-card{background:#fff;border:1px solid #DDF0EC;border-radius:15px;padding:13px 13px 12px}' +
    '.mtaS-card b{display:block;font-size:13px;color:#0B2239;letter-spacing:-.02em;margin:0 0 4px}' +
    '.mtaS-card p{margin:0;font-size:11.5px;color:#506967;line-height:1.6}' +
    '.mtaS-num{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:7px;background:#E4F9F6;color:#06807D;font-size:11.5px;font-weight:900;margin:0 6px 6px 0}' +
    '.mtaS-form{background:#fff;border:1px solid #DDF0EC;border-radius:16px;padding:15px 14px}' +
    '.mtaS-form h3{margin:0 0 3px;font-size:15px;color:#0B2239;letter-spacing:-.02em}' +
    '.mtaS-form .sub{margin:0 0 11px;font-size:11.5px;color:#6C8684}' +
    '.mtaS-f{display:grid;gap:9px;grid-template-columns:1fr 1fr}' +
    '.mtaS-f label{display:block;font-size:10.5px;font-weight:800;color:#4A6563}' +
    '.mtaS-f input,.mtaS-f select{width:100%;height:42px;border:1px solid #D5E4E2;border-radius:11px;padding:0 10px;font-size:16px;color:#0D2E2C;background:#fff;margin-top:3px}' +
    '.mtaS-f .full{grid-column:1 / -1}' +
    '.mtaS-go{margin-top:11px;width:100%;height:46px;border:0;border-radius:12px;background:linear-gradient(135deg,#0B8F8C,#12AFAB);color:#fff;font-weight:900;font-size:13.5px;cursor:pointer}' +
    '.mtaS-note{margin:9px 0 0;font-size:10.5px;color:#7C9391;line-height:1.5}' +
    '.mtaS-code{background:#073F4E;color:#fff;border-radius:16px;padding:16px 15px}' +
    '.mtaS-code .k{font-size:10.5px;opacity:.8;font-weight:800;letter-spacing:.06em}' +
    '.mtaS-code .v{font-size:23px;font-weight:900;letter-spacing:.05em;color:#7FE3DB;margin:3px 0 10px;word-break:break-all}' +
    '.mtaS-link{display:flex;gap:6px;align-items:center;background:rgba(255,255,255,.1);border-radius:10px;padding:8px 10px;font-size:11px;word-break:break-all}' +
    '.mtaS-copy{border:0;border-radius:8px;background:#12AFAB;color:#fff;font-weight:800;font-size:11px;padding:5px 9px;cursor:pointer;flex:none}' +
    '.mtaS-code p{margin:9px 0 0;font-size:11px;line-height:1.55;opacity:.9}' +
    '.mtaS-diff{background:#F7FBFA;border:1px solid #E4F1EF;border-radius:15px;padding:13px;display:grid;gap:8px}' +
    '.mtaS-diff h4{margin:0;font-size:13px;color:#0B2239}' +
    '.mtaS-row{display:grid;gap:7px;grid-template-columns:1fr 1fr}' +
    '.mtaS-row div{background:#fff;border:1px solid #E4F1EF;border-radius:11px;padding:9px 10px}' +
    '.mtaS-row b{display:block;font-size:11.5px;color:#0D6E6B;margin:0 0 3px}' +
    '.mtaS-row small{font-size:10.5px;color:#5E7B79;line-height:1.5;display:block}' +
    '.mtaS-comm{display:grid;gap:6px;margin:7px 0 0;padding:8px 9px;border:1px dashed #CFE6E2;border-radius:10px;background:#F8FCFB;font-size:11px;font-weight:800;color:#0D6E6B}' +
    '.mtaS-comm .lbl{font-size:10.5px;letter-spacing:-.01em}' +
    '.mtaS-comm .row{display:flex;gap:6px;align-items:center;flex-wrap:nowrap}' +
    '.mtaS-comm select,.mtaS-comm input{height:32px;border:1px solid #D5E4E2;border-radius:8px;font-size:14px;padding:0 7px;background:#fff;color:#0D2E2C;min-width:0}' +
    '.mtaS-comm select{width:104px;flex:none}' +
    '.mtaS-comm input{flex:1 1 auto;width:100%}' +
    '.mtaS-comm button{height:32px;border:0;border-radius:8px;background:#0B8F8C;color:#fff;font-weight:800;font-size:11px;padding:0 11px;cursor:pointer;flex:none}' +
    '.mtaS-comm em{font-style:normal;font-size:10px;color:#7C9391;line-height:1.4}' +
    '.mtaS-commv{margin:6px 0 0;font-size:11.5px;color:#0A6B55;background:#EAF7F3;border-radius:9px;padding:7px 9px;font-weight:800}' +
    '@media(max-width:430px){.mtaS-f,.mtaS-row{grid-template-columns:1fr}}';

  function css() {
    if (document.getElementById('mtaSCss')) return;
    var st = document.createElement('style');
    st.id = 'mtaSCss';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  var REGIONS = {
    ko: ['국내', '일본', '중국', '동남아', '유럽', '미주', '오세아니아', '중동·아프리카'],
    en: ['Korea', 'Japan', 'China', 'Southeast Asia', 'Europe', 'Americas', 'Oceania', 'Middle East · Africa']
  };
  function regionOptions() {
    var list = REGIONS[LANG] || REGIONS.en;
    return list.map(function (r) { return '<option>' + esc(r) + '</option>'; }).join('');
  }

  function sellerHTML() {
    var me = lsGet(K.seller, null);
    var code = (me && me.code) || savedAgent();
    var h = '<div class="mtaS-wrap">' +
      '<div class="mtaS-hero"><h2>🤝 ' + esc(T('title')) + '</h2><p>' + esc(T('lead')) + '</p></div>' +
      '<div class="mtaS-grid">' +
      card(1, T('p1t'), T('p1s')) + card(2, T('p2t'), T('p2s')) +
      card(3, T('p3t'), T('p3s')) + card(4, T('p4t'), T('p4s')) +
      '</div>';
    if (code) h += codeHTML(code);
    h += '<div class="mtaS-form" id="mtaSFormBox">' +
      '<h3>📝 ' + esc(T('formT')) + '</h3><p class="sub">' + esc(T('formS')) + '</p>' +
      '<form id="mtaSForm" class="mtaS-f" autocomplete="on">' +
      '<label class="full">' + esc(T('company')) + '<input name="company" maxlength="60" required placeholder="' + esc(T('companyPh')) + '"></label>' +
      '<label>' + esc(T('manager')) + '<input name="manager" maxlength="30" required></label>' +
      '<label>' + esc(T('phone')) + '<input name="phone" inputmode="tel" maxlength="24" required placeholder="010-0000-0000"></label>' +
      '<label>' + esc(T('region')) + '<select name="region">' + regionOptions() + '</select></label>' +
      '<label>' + esc(T('bank')) + '<input name="bank" maxlength="40" placeholder="' + esc(T('bankPh')) + '"></label>' +
      '</form>' +
      '<button type="button" class="mtaS-go" id="mtaSGo">' + esc(T('submit')) + '</button>' +
      '<p class="mtaS-note">' + esc(T('notif')) + '</p></div>' +
      '<div class="mtaS-diff"><h4>' + esc(T('diffT')) + '</h4><div class="mtaS-row">' +
      '<div><b>' + esc(T('diffSup')) + '</b><small>' + esc(T('diffSupS')) + '</small></div>' +
      '<div><b>' + esc(T('diffAgt')) + '</b><small>' + esc(T('diffAgtS')) + '</small></div>' +
      '</div></div>' +
      '<div class="mtaS-form"><h3>🔑 ' + esc(T('myCode')) + '</h3>' +
      '<div class="mtaS-f"><label class="full">' + esc(T('codeLabel')) + '<input id="mtaSIn" maxlength="14" placeholder="AGT-XXXXXX"></label></div>' +
      '<button type="button" class="mtaS-go" id="mtaSUse">' + esc(T('useCode')) + '</button>' +
      '<p class="mtaS-note">' + esc(T('howTo')) + '</p></div>' +
      '</div>';
    return h;
  }
  function card(n, t, s) {
    return '<div class="mtaS-card"><span class="mtaS-num">' + n + '</span><b>' + esc(t) + '</b><p>' + esc(s) + '</p></div>';
  }
  function codeHTML(code) {
    var link = 'https://mantomankorea.com/?agent=' + encodeURIComponent(code);
    return '<div class="mtaS-code" data-mta-code="' + esc(code) + '">' +
      '<div class="k">' + esc(T('codeLabel')) + '</div><div class="v">' + esc(code) + '</div>' +
      '<div class="k">' + esc(T('linkLabel')) + '</div>' +
      '<div class="mtaS-link"><span style="flex:1">' + esc(link) + '</span>' +
      '<button type="button" class="mtaS-copy" data-mta-copy="' + esc(link) + '">' + esc(T('copy')) + '</button></div>' +
      '<p>' + esc(T('howTo')) + '</p></div>';
  }

  function paintSeller() {
    var host = document.getElementById('view-sellers');
    if (!host) return;
    css();
    var box = host.querySelector('[data-mta-sellers]');
    if (!box) {
      host.innerHTML = '<div class="container" data-mta-sellers="1"></div>';
      box = host.querySelector('[data-mta-sellers]');
    }
    var want = (lsGet(K.seller, null) || {}).code || savedAgent();
    if (box.getAttribute('data-rendered-code') === String(want) && box.getAttribute('data-rendered-lang') === LANG) return;
    box.setAttribute('data-rendered-code', String(want));
    box.setAttribute('data-rendered-lang', LANG);
    box.innerHTML = sellerHTML();
  }

  /* ------------------------------------------------------- 등록 · 코드 발급 */
  function sendSeller() {
    var form = document.getElementById('mtaSForm');
    if (!form || S.busy) return;
    var g = function (n) { var el = form.querySelector('[name=' + n + ']'); return el ? String(el.value || '').trim() : ''; };
    var p = { company: g('company'), manager: g('manager'), phone: g('phone'), region: g('region'), bank: g('bank') };
    if (!p.company || !p.manager || !p.phone) { toast(T('needAll')); return; }
    S.busy = true;
    var code = 'AGT-' + rnd(6);
    var row = {
      code: code, company: p.company, manager: p.manager, phone: p.phone,
      region: p.region || '', bank: p.bank || '', site: SITE, lang: LANG,
      status: 'active', note: '', created_at: new Date().toISOString()
    };
    fetch(SB.url + '/rest/v1/seller_agents', {
      method: 'POST', cache: 'no-store',
      headers: {
        'apikey': SB.key, 'Authorization': 'Bearer ' + SB.key,
        'Content-Type': 'application/json', 'Prefer': 'return=minimal'
      },
      body: JSON.stringify([row])
    }).then(function (res) {
      if (!res.ok) throw new Error('sb ' + res.status);
      return true;
    }).catch(function () { return false; }).then(function (server) {
      /* 이 기기에는 항상 남깁니다 — SQL 전에도 코드가 그대로 보입니다 */
      lsSet(K.seller, { code: code, company: p.company, manager: p.manager, phone: p.phone, at: new Date().toISOString(), server: !!server });
      lsSet(K.agent, { code: code, at: new Date().toISOString(), site: SITE });
      S.sent = code;
      notifyDesk(code, p);
      S.busy = false;
      paintSeller();
      toast(T('issued') + ' · ' + code);
      setTimeout(function () {
        var c = document.querySelector('[data-mta-code="' + code + '"]');
        if (c && c.scrollIntoView) c.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 260);
    });
  }
  function notifyDesk(code, p) {
    var lines = [
      '[판매사 무료 등록] ' + code,
      '회사명 : ' + p.company,
      '담당자 : ' + p.manager + ' · ' + p.phone,
      '주력 지역 : ' + (p.region || '-'),
      '정산 계좌은행 : ' + (p.bank || '-'),
      '전용 링크 : https://mantomankorea.com/?agent=' + code,
      '원칙 : 가입비 0원 · 대리점 간판 없이 독립 판매 · 커미션은 공급 파트너/본사 설정 기준 · 정산은 행사 종료(귀국 완료) 후'
    ];
    var body = lines.join('\n');
    fetch(SB.url + '/rest/v1/inquiries', {
      method: 'POST', cache: 'no-store',
      headers: {
        'apikey': SB.key, 'Authorization': 'Bearer ' + SB.key,
        'Content-Type': 'application/json', 'Prefer': 'return=minimal'
      },
      body: JSON.stringify([{ kind: 'seller_register', name: p.manager, phone: p.phone, email: '', message: body, lang: LANG, status: 'new', site: 'memberstour' }])
    }).catch(function () { /* 접수함이 잠겨 있으면 기기에만 */ });
    /* Mtalk 알림 방 — 표가 열려 있으면 방과 메시지를 남깁니다 */
    fetch(SB.url + '/rest/v1/talk_rooms', {
      method: 'POST', cache: 'no-store',
      headers: { 'apikey': SB.key, 'Authorization': 'Bearer ' + SB.key, 'Content-Type': 'application/json', 'Prefer': 'return=representation' },
      body: JSON.stringify([{ site: 'mt', room_code: code, title: '판매사 등록 ' + code + ' · ' + p.company, room_type: 'oneone', mask_contact: false, created_by: p.manager }])
    }).then(function (r) { return r.ok ? r.json() : null; }).then(function (rows) {
      var room = Array.isArray(rows) && rows[0] ? rows[0] : null;
      if (!room || !room.id) return;
      return fetch(SB.url + '/rest/v1/talk_messages', {
        method: 'POST', cache: 'no-store',
        headers: { 'apikey': SB.key, 'Authorization': 'Bearer ' + SB.key, 'Content-Type': 'application/json', 'Prefer': 'return=minimal' },
        body: JSON.stringify([{ room_id: room.id, sender_name: '지니 AI', sender_role: 'ai', sender_lang: 'ko', body: body, body_translated: null, attachment_json: null }])
      }).catch(function () { /* ignore */ });
    }).catch(function () { /* ignore */ });
  }

  /* ------------------------------------------------------ 파트너 커미션 칸 */
  function commKey(code) { return String(code || ''); }
  function commGet(code) {
    var all = lsGet(K.comm, {}) || {};
    return all[commKey(code)] || null;
  }
  function commSet(code, kind, value) {
    var all = lsGet(K.comm, {}) || {};
    all[commKey(code)] = { kind: kind, value: value, at: new Date().toISOString() };
    lsSet(K.comm, all);
  }
  function commLabel(v) {
    if (!v) return '';
    if (v.kind === 'amount') return Math.round(Number(v.value) || 0).toLocaleString('ko-KR') + '원 / 1인';
    return (Number(v.value) || 0) + '%';
  }

  function commRowHTML(code) {
    var v = commGet(code) || S.comm[code] || null;
    var kind = v && v.kind === 'amount' ? 'amount' : 'percent';
    return '<div class="mtaS-comm" data-mta-comm="' + esc(code) + '">' +
      '<span class="lbl">💰 ' + esc(T('commT')) + '</span>' +
      '<div class="row"><select data-mta-c-kind aria-label="' + esc(T('commT')) + '">' +
      '<option value="percent"' + (kind === 'percent' ? ' selected' : '') + '>' + esc(T('commPct')) + '</option>' +
      '<option value="amount"' + (kind === 'amount' ? ' selected' : '') + '>' + esc(T('commAmt')) + '</option>' +
      '</select>' +
      '<input data-mta-c-val type="number" min="0" step="0.5" inputmode="decimal" placeholder="0" value="' + (v ? esc(v.value) : '') + '" aria-label="' + esc(T('commT')) + '">' +
      '<button type="button" data-mta-c-save="' + esc(code) + '">' + esc(T('commSave')) + '</button></div>' +
      '<em data-mta-c-st>' + (v ? esc(commLabel(v)) : '') + '</em></div>';
  }

  function loadComm(codes) {
    if (!codes.length) return;
    var p = pin();
    var url = SB.url + '/rest/v1/product_commission?select=code,kind,value&code=in.(' +
      codes.map(function (c) { return '"' + encodeURIComponent(c) + '"'; }).join(',') + ')';
    var hd = { 'apikey': SB.key, 'Authorization': 'Bearer ' + SB.key };
    if (p) hd['x-partner-pin'] = p;
    fetch(url, { headers: hd, cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('sb ' + r.status);
      return r.json();
    }).then(function (rows) {
      (Array.isArray(rows) ? rows : []).forEach(function (r) {
        S.comm[r.code] = { kind: r.kind, value: r.value };
        commSet(r.code, r.kind, r.value);
      });
      paintComm();
    }).catch(function () { /* 표가 아직 없거나 잠김 — 기기 값으로 표시 */ paintComm(); });
  }

  function paintComm() {
    if (!partnerOn()) return;
    css();
    var rows = document.querySelectorAll('.prate-row[data-code]');
    var codes = [];
    Array.prototype.forEach.call(rows, function (row) {
      var code = row.getAttribute('data-code');
      if (!code) return;
      codes.push(code);
      if (row.querySelector('[data-mta-comm]')) return;   /* 이미 붙었으면 그대로 (무한 반복 방지) */
      var box = document.createElement('div');
      box.innerHTML = commRowHTML(code);
      var node = box.firstChild;
      var inBox = row.querySelector('.prate-in');
      if (inBox && inBox.parentNode) inBox.parentNode.insertBefore(node, inBox.nextSibling);
      else row.appendChild(node);
    });
    if (codes.length && !S.commLoaded) { S.commLoaded = true; loadComm(codes); }
  }

  function saveComm(code) {
    var host = document.querySelector('[data-mta-comm="' + code + '"]');
    if (!host) return;
    var kindEl = host.querySelector('[data-mta-c-kind]');
    var valEl = host.querySelector('[data-mta-c-val]');
    var st = host.querySelector('[data-mta-c-st]');
    var kind = kindEl && kindEl.value === 'amount' ? 'amount' : 'percent';
    var value = Number(valEl && valEl.value) || 0;
    commSet(code, kind, value);
    if (st) st.textContent = commLabel({ kind: kind, value: value });
    var p = pin();
    var body = [{ code: code, kind: kind, value: value, updated_at: new Date().toISOString() }];
    var hd = {
      'apikey': SB.key, 'Authorization': 'Bearer ' + SB.key,
      'Content-Type': 'application/json', 'Prefer': 'resolution=merge-duplicates,return=minimal'
    };
    if (p) hd['x-partner-pin'] = p;
    fetch(SB.url + '/rest/v1/product_commission?on_conflict=code', {
      method: 'POST', headers: hd, cache: 'no-store', body: JSON.stringify(body)
    }).then(function (r) {
      if (!r.ok) throw new Error('sb ' + r.status);
      toast(T('commSaved'));
    }).catch(function () {
      if (st) st.textContent = T('commLocal');
    });
  }

  /* -------------------------------------- 상세 모달의 「판매사 커미션」 줄 */
  function modalCode() {
    var h = String(location.hash || '');
    var m = /^#tour\/([^/]+)/.exec(h);
    if (!m) return '';
    var id = decodeURIComponent(m[1]);
    var card = document.querySelector('.tour-card[data-id="' + String(id).replace(/"/g, '') + '"] .code');
    if (card) return String(card.textContent || '').trim();
    return id;
  }
  function paintModalComm() {
    var card = document.getElementById('modalCard');
    if (!card) return;
    var code = modalCode();
    var old = card.querySelector('[data-mta-commline]');
    if (old) return;
    if (!code) return;
    var p = pin();
    var agent = savedAgent();
    if (!p && !agent) return;
    var line = document.createElement('div');
    line.setAttribute('data-mta-commline', '1');
    line.className = 'mtaS-commv';
    line.textContent = '💰 ' + T('commT') + ' · ' + T('partnerOnly');
    var body = card.querySelector('.m-body') || card;
    body.appendChild(line);
    var local = S.comm[code] || commGet(code);
    if (local) line.textContent = '💰 ' + T('commT') + ' : ' + commLabel(local);
    var hd = { 'apikey': SB.key, 'Authorization': 'Bearer ' + SB.key };
    if (p) hd['x-partner-pin'] = p;
    var path;
    if (p) path = '/rest/v1/product_commission?select=code,kind,value&code=eq.' + encodeURIComponent(code);
    else path = '/rest/v1/rpc/seller_commission_list';
    var opt = { cache: 'no-store', headers: hd };
    if (!p) {
      opt.method = 'POST';
      opt.headers['Content-Type'] = 'application/json';
      opt.body = JSON.stringify({ p_agent: agent });
    }
    fetch(SB.url + path, opt).then(function (r) { return r.ok ? r.json() : null; }).then(function (rows) {
      var hit = null;
      if (Array.isArray(rows)) {
        rows.forEach(function (r) { if (r && r.code === code) hit = r; });
        if (!hit && rows[0] && rows[0].code) hit = null;
      }
      if (hit) {
        line.textContent = '💰 ' + T('commT') + ' : ' + commLabel({ kind: hit.kind, value: hit.value });
        commSet(code, hit.kind, hit.value);
      }
    }).catch(function () { /* 표가 없으면 위의 기기 값 그대로 */ });
  }

  /* ------------------------------------------------------------- events */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var cp = t.closest('[data-mta-copy]');
    if (cp) {
      e.preventDefault();
      var txt = cp.getAttribute('data-mta-copy');
      var done = false;
      try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(txt); done = true; } } catch (err) { /* fall */ }
      if (!done) {
        try {
          var ta = document.createElement('textarea');
          ta.value = txt; ta.style.position = 'fixed'; ta.style.left = '-9999px';
          document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
        } catch (err2) { /* ignore */ }
      }
      toast(T('copied'));
      return;
    }
    var go = t.closest('#mtaSGo');
    if (go) { e.preventDefault(); sendSeller(); return; }
    var use = t.closest('#mtaSUse');
    if (use) {
      e.preventDefault();
      var inp = document.getElementById('mtaSIn');
      var v = String((inp && inp.value) || '').trim().toUpperCase();
      if (v && !/^AGT-/.test(v)) v = 'AGT-' + v.replace(/[^A-Z0-9]/g, '');
      if (!/^AGT-[A-Z0-9]{4,10}$/.test(v)) { toast(T('badCode')); return; }
      lsSet(K.agent, { code: v, at: new Date().toISOString(), site: SITE });
      var me = lsGet(K.seller, null) || {};
      me.code = v; lsSet(K.seller, me);
      S.agent = v;
      paintSeller();
      toast(T('linked'));
      return;
    }
    var sv = t.closest('[data-mta-c-save]');
    if (sv) { e.preventDefault(); saveComm(sv.getAttribute('data-mta-c-save')); return; }
  }, false);

  /* --------------------------------------------------------------- boot */
  function boot() {
    LANG = langOfPage();
    css();
    captureAgent();
    S.agent = savedAgent();
    S.comm = lsGet(K.comm, {}) || {};
    if (S.agent) {
      /* 전용 링크로 들어온 손님 — 한 번만 알려 줍니다 */
      var shown = lsGet('mta_agent_toast_v1', '') || '';
      if (shown !== S.agent + '|' + new Date().toDateString()) {
        lsSet('mta_agent_toast_v1', S.agent + '|' + new Date().toDateString());
        setTimeout(function () { toast(T('agentIn', { c: S.agent })); }, 900);
      }
      window.dispatchEvent(new CustomEvent('mta:agent', { detail: { code: S.agent } }));
    }
    paintSeller();
    try {
      var st = null;
      new MutationObserver(function () {
        if (st) return;
        st = setTimeout(function () {
          st = null;
          paintSeller();
          paintComm();
          paintModalComm();
        }, 150);
      }).observe(document.body, { childList: true, subtree: true });
    } catch (e) { /* older browsers */ }
    try {
      new MutationObserver(function () {
        var l = langOfPage();
        if (l !== LANG) { LANG = l; paintSeller(); }
      }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
    } catch (e) { /* older browsers */ }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.MTA_SELLER = {
    v: V,
    T: T,
    agent: function () { return S.agent || savedAgent(); },
    code: function () { var m = lsGet(K.seller, null); return (m && m.code) || savedAgent(); },
    register: sendSeller,
    repaint: paintSeller,
    comm: function (code) { return S.comm[code] || commGet(code); }
  };
})();
