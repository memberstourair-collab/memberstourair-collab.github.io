/*
  MEMBERS Tour / MAN TO MAN Korea — proprietary file: relay.js
  Origin: MTA-ORIGIN-20261209-62B21139
  © 2026 MAN TO MAN Korea · MEMBERS Tour. All rights reserved.
  Unauthorized reproduction, distribution or automated collection is prohibited.
  https://memberstourkorea.com/rights.html
*/
/* ===========================================================================
   💬 안심 중계 채팅 — 번호 비공개 고객·파트너 중계 채팅 (Relay chat)
   memberstourkorea.com  ·  #relay  ·  ?chat=<방코드>&role=guest|partner&pin=<PIN>

     · 고객과 현지 파트너/가이드가 전화번호·카톡·이메일을 주고받지 않고
       사이트 안에서만 대화합니다. 연락처 입력란 자체가 없습니다.
     · 방 만들기(본사·파트너): 행사명 · 고객 표기명 · 담당자 표기명만 입력
     · 방 코드 MT-YYMMDD-XXXX + 고객용 링크 + 파트너용 링크(PIN) 2개 발급
     · 연락처 자동 마스킹: 전화번호·이메일·메신저 ID는 가려서만 발송(원문 발송 불가)
     · 13개 국어 UI (ko·en·zh·ja·ru·es·vi·th·id·zh-TW·fr·ar·hi) + 지니 워커 /api/chat 번역 버튼
     · Supabase(relay_rooms·relay_messages) 실연동, SQL 전에는 로컬 데모 모드
   화면·스타일은 이 스크립트가 스스로 붙입니다(사이트 CSS 는 건드리지 않음).
   v20261206d
   =========================================================================== */
(function () {
  'use strict';
  var V = '20261209b';
  if (window.RELAYCHAT && window.RELAYCHAT.v === V) return;

  /* ------------------------------------------------------------ languages */
  var LANGS = ['ko', 'en', 'zh', 'ja', 'ru', 'es', 'vi', 'th', 'id', 'zh-TW', 'fr', 'ar', 'hi'];
  var IDX = { ko: 0, en: 1, zh: 2, ja: 3, ru: 4, es: 5, vi: 6, th: 7, id: 8, 'zh-TW': 9, fr: 10, ar: 11, hi: 12 };
  var LNAME = { ko: '한국어', en: 'English', zh: '中文', ja: '日本語', ru: 'Русский', es: 'Español', vi: 'Tiếng Việt', th: 'ไทย', id: 'Bahasa Indonesia', 'zh-TW': '繁體中文', fr: 'Français', ar: 'العربية', hi: 'हिन्दी' };
  var ASK = { ko: 'Korean', en: 'English', zh: 'Simplified Chinese', ja: 'Japanese', ru: 'Russian', es: 'Spanish', vi: 'Vietnamese', th: 'Thai', id: 'Indonesian', 'zh-TW': 'Traditional Chinese (Taiwan)', fr: 'French', ar: 'Arabic', hi: 'Hindi' };
  var LOCALE = { ko: 'ko-KR', en: 'en-US', zh: 'zh-CN', ja: 'ja-JP', ru: 'ru-RU', es: 'es-ES', vi: 'vi-VN', th: 'th-TH', id: 'id-ID', 'zh-TW': 'zh-TW', fr: 'fr-FR', ar: 'ar-SA', hi: 'hi-IN' };

  /* ---------------------------------------------------------------- i18n */
  /* 키 하나에 13개 언어를 순서대로: ko · en · zh · ja · ru · es · vi · th · id · zh-TW · fr · ar · hi */
  var I = {
    'brand': ['안심 중계 채팅', 'Relay chat', '安心中转聊天', '安心中継チャット', 'Безопасный чат', 'Chat seguro', 'Trò chuyện an toàn', 'แชทร่วม', 'Obrolan Relay', '中繼聊天', 'Chat relais', 'دردشة الترحيل', 'रिले चैट'],
    'talk.promo': ['멤버스 톡 — 파트너·랜드사·본사 전용 메신저', 'MEMBERS Talk — messenger for partners, land operators and head office', '会员旅游 Talk — 合作伙伴·地接社·总部专用聊天', 'メンバースTalk — パートナー・ランド社・本社専用', 'MEMBERS Talk — для партнёров, наземных операторов и офиса', 'MEMBERS Talk — para socios, operadores y oficina', 'MEMBERS Talk — dành cho đối tác, nhà điều hành và trụ sở', 'MEMBERS Talk — สำหรับพาร์ทเนอร์ แลนด์ และสำนักงานใหญ่', 'MEMBERS Talk — untuk mitra, operator lokal, dan kantor pusat', 'MEMBERS Talk — 合作夥伴·地接社·總部專用', 'MEMBERS Talk — partenaires, réceptifs et siège', 'MEMBERS Talk — للشركاء ومنظمي الرحلات والمقر', 'MEMBERS Talk — पार्टनर, लैंड ऑपरेटर और मुख्यालय के लिए'],
    'talk.open': ['열기 →', 'Open →', '打开 →', '開く →', 'Открыть →', 'Abrir →', 'Mở →', 'เปิด →', 'Buka →', '開啟 →', 'Ouvrir →', 'فتح →', 'खोलें →'],
    'banner': ['🔒 안심 중계 채팅 · 연락처 비공개 보호중 · 멤버스투어 공식 창구',
      '🔒 Relay chat · Contact details protected · Official MEMBERS Tour channel',
      '🔒 安心中转聊天 · 联系方式受保护 · 会员旅游官方窗口',
      '🔒 安心中継チャット・連絡先は非公開・メンバースツアー公式窓口',
      '🔒 Безопасный чат · Контакты защищены · Официальный канал MEMBERS Tour',
      '🔒 Chat seguro · Contactos protegidos · Canal oficial de MEMBERS Tour',
      '🔒 Trò chuyện an toàn · Bảo vệ thông tin liên hệ · Kênh chính thức MEMBERS Tour', '🔒 แชทร่วม · ปกป้องข้อมูลติดต่อ · ช่องทางทางการ MEMBERS Tour', '🔒 Obrolan Relay · Detail kontak terlindungi · Saluran resmi MEMBERS Tour', '🔒 中繼聊天 · 聯絡資訊受保護 · 官方MEMBERS Tour頻道', '🔒 Chat relais · Coordonnées protégées · Canal officiel MEMBERS Tour', '🔒 دردشة الترحيل · تفاصيل الاتصال محمية · قناة MEMBERS Tour الرسمية', '🔒 रिले चैट · संपर्क विवरण सुरक्षित · आधिकारिक MEMBERS Tour चैनल'],
    'hero.title': ['번호를 주고받지 않는 고객·파트너 채팅',
      'Guest and partner chat — without exchanging phone numbers',
      '不交换号码的客户与伙伴聊天',
      '番号を交換しないお客様・パートナーチャット',
      'Чат гостей и партнёров без обмена номерами',
      'Chat entre clientes y socios sin intercambiar números',
      'Trò chuyện giữa khách và đối tác — không trao đổi số điện thoại', 'แชทผู้เข้าพักและพันธมิตร — ไม่ต้องแลกเบอร์โทร', 'Obrolan tamu dan mitra — tanpa bertukar nomor telepon', '旅客與合作夥伴聊天 — 無需交換電話號碼', 'Chat invité et partenaire — sans échange de numéros de téléphone', 'دردشة الضيوف والشركاء — بدون تبادل أرقام الهواتف', 'गेस्ट और पार्टनर चैट — बिना फोन नंबर साझा किए'],
    'hero.sub': ['현지 담당자와 손님이 직접 연락처를 주고받으면 우회 직거래 위험이 있습니다. 멤버스투어 사이트 안에서만 대화하고, 전화번호·카톡·이메일은 자동으로 가려집니다.',
      'When local staff and guests exchange contact details directly, off-platform deals become a risk. Talk only inside the MEMBERS Tour site — phone numbers, KakaoTalk and emails are masked automatically.',
      '如果当地负责人与客人直接交换联系方式，会有绕开平台私下交易的风险。请在会员旅游网站内对话，电话号码、KakaoTalk 和邮箱会自动隐藏。',
      '現地スタッフとお客様が直接連絡先を交換すると、サイト外取引のリスクがあります。メンバースツアー内だけで会話し、電話番号・カカオトーク・メールは自動的に伏せられます。',
      'Если местный сотрудник и гость обмениваются контактами напрямую, возникает риск сделки в обход сайта. Общайтесь только внутри сайта MEMBERS Tour — телефоны, KakaoTalk и e-mail скрываются автоматически.',
      'Si el personal local y el cliente intercambian contactos directamente, existe el riesgo de cerrar el trato fuera de la plataforma. Hable solo dentro del sitio de MEMBERS Tour: los teléfonos, KakaoTalk y correos se ocultan automáticamente.',
      'Nếu nhân viên địa phương và khách trao đổi liên hệ trực tiếp, sẽ có rủi ro giao dịch ngoài nền tảng. Hãy trao đổi chỉ trong trang MEMBERS Tour — số điện thoại, KakaoTalk và email được ẩn tự động.', 'เมื่อพนักงานท้องถิ่นและผู้เข้าพักแลกเปลี่ยนข้อมูลติดต่อโดยตรง การทำธุรกรรมนอกแพลตฟอร์มมีความเสี่ยง พูดคุยเฉพาะในเว็บไซต์ MEMBERS Tour — เบอร์โทร, KakaoTalk และอีเมลจะถูกซ่อนไว้อัตโนมัติ', 'Saat staf lokal dan tamu bertukar detail kontak langsung, transaksi di luar platform menjadi risiko. Berbicaralah hanya di situs MEMBERS Tour — nomor telepon, KakaoTalk, dan email otomatis disembunyikan.', '當地工作人員與旅客直接交換聯絡資訊時，平台外交易存在風險。請僅在MEMBERS Tour網站內對話 — 電話號碼、KakaoTalk與電子郵件會自動隱藏。', 'Quand le personnel local et les invités échangent directement leurs coordonnées, les transactions hors plateforme deviennent risquées. Discutez uniquement sur le site MEMBERS Tour — numéros, KakaoTalk et emails sont automatiquement masqués.', 'عندما يتبادل الموظفون المحليون والضيوف تفاصيل الاتصال مباشرة، تصبح الصفقات خارج المنصة مخاطرة. تحدث فقط داخل موقع MEMBERS Tour — أرقام الهواتف، كاكاو توك والبريد الإلكتروني تُخفي تلقائياً.', 'जब स्थानीय स्टाफ और गेस्ट सीधे संपर्क विवरण साझा करते हैं, तो ऑफ-प्लेटफॉर्म डील्स जोखिम बन जाती हैं। MEMBERS Tour साइट पर ही बात करें — फोन नंबर, काकाओटॉक और ईमेल स्वचालित रूप से छिपाए जाते हैं।'],
    'point.1': ['서로의 화면에는 역할과 지정 이름만 보입니다', 'Only roles and the names you set are visible', '双方只看到角色和指定名称', '画面には役割と指定した名前だけが表示されます', 'Обе стороны видят только роли и заданные имена', 'Solo se ven los roles y los nombres asignados', 'Mỗi bên chỉ thấy vai trò và tên đã đặt', 'เห็นได้เฉพาะบทบาทและชื่อที่คุณตั้งไว้', 'Hanya peran dan nama yang Anda atur yang terlihat', '僅顯示角色與您設定的名稱', 'Seuls les rôles et les noms que vous définissez sont visibles', 'تُعرض فقط الأدوار والأسماء التي تحددها', 'सिर्फ भूमिका और आपके द्वारा सेट किए गए नाम दिखते हैं'],
    'point.2': ['전화번호·이메일·카톡 ID는 보내기 전에 자동으로 가려집니다', 'Phone numbers, emails and messenger IDs are masked before sending', '电话号码、邮箱、KakaoTalk ID 在发送前自动隐藏', '電話番号・メール・カカオIDは送信前に自動で伏せられます', 'Телефоны, e-mail и ID мессенджеров скрываются перед отправкой', 'Los teléfonos, correos e ID de mensajería se ocultan antes de enviar', 'Số điện thoại, email, ID KakaoTalk được ẩn trước khi gửi', 'เบอร์โทร, อีเมล และไอดีแชทจะถูกซ่อนก่อนส่ง', 'Nomor telepon, email, dan ID messenger disembunyikan sebelum dikirim', '電話號碼、電子郵件與通訊軟體ID在傳送前會被遮蔽', 'Numéros, emails et identifiants de messagerie masqués avant envoi', 'تُخفي أرقام الهواتف والبريد الإلكتروني ومعرفات المراسلة قبل الإرسال', 'फोन नंबर, ईमेल और मैसेंजर आईडी भेजने से पहले छिपाए जाते हैं'],
    'point.3': ['12개 국어로 번역해 바로 확인할 수 있습니다', 'Translate any message into 12 languages', '可用 12种语言翻译查看', '12か国語に翻訳してすぐ確認できます', 'Любое сообщение можно перевести на 12 языков', 'Traduzca cualquier mensaje a 12 idiomas', 'Dịch tin nhắn sang 12 ngôn ngữ', 'แปลข้อความเป็น 12 ภาษา', 'Terjemahkan pesan apa pun ke 12 bahasa', '將任何訊息翻譯成12種語言', 'Traduisez n’importe quel message en 12 langues', 'ترجم أي رسالة إلى 12 لغة', 'किसी भी संदेश का 12 भाषाओं में अनुवाद करें'],
    'point.4': ['상담이 끝나면 본사·파트너가 방을 종료합니다', 'HQ or the partner closes the room when the trip ends', '行程结束后由总部或伙伴关闭房间', '終了後は本部・パートナーが部屋を閉じます', 'По окончании поездки комнату закрывает офис или партнёр', 'Al terminar el viaje, la sede o el socio cierran la sala', 'Khi kết thúc, trụ sở hoặc đối tác sẽ đóng phòng', 'สำนักงานใหญ่หรือพันธมิตรปิดห้องเมื่อทริปสิ้นสุด', 'HQ atau mitra menutup ruang saat perjalanan selesai', '行程結束時，總部或合作夥伴會關閉聊天室', 'Le siège ou le partenaire ferme la salle à la fin du voyage', 'تغلق الإدارة أو الشريك الغرفة عند انتهاء الرحلة', 'ट्रिप खत्म होने पर HQ या पार्टनर रूम बंद करता है'],
    'create.title': ['방 만들기 (본사·파트너)', 'Create a room (HQ · partner)', '创建房间（总部·伙伴）', '部屋を作る（本部・パートナー）', 'Создать комнату (офис · партнёр)', 'Crear sala (sede · socio)', 'Tạo phòng (trụ sở · đối tác)', 'สร้างห้อง (สำนักงานใหญ่ · พันธมิตร)', 'Buat ruang (HQ · mitra)', '建立聊天室（總部 · 合作夥伴）', 'Créer une salle (Siège · partenaire)', 'إنشاء غرفة (الإدارة · الشريك)', 'रूम बनाएं (HQ · पार्टनर)'],
    'create.desc': ['행사명과 표기 이름만 입력하세요. 전화번호·이메일 입력란은 없습니다.', 'Enter only the trip name and display names. There is no phone or email field.', '只需填写行程名称和显示名称。没有电话或邮箱输入栏。', '行程名と表示名だけを入力します。電話番号・メール欄はありません。', 'Введите только название поездки и отображаемые имена. Полей для телефона и e-mail нет.', 'Introduzca solo el nombre del viaje y los nombres visibles. No hay campos de teléfono ni correo.', 'Chỉ nhập tên chương trình và tên hiển thị. Không có ô số điện thoại hay email.', 'กรอกแค่ชื่อทริปและชื่อแสดง ไม่มีช่องเบอร์โทรหรืออีเมล', 'Masukkan hanya nama perjalanan dan nama tampilan. Tidak ada kolom telepon atau email.', '僅輸入行程名稱與顯示名稱。無電話或電子郵件欄位。', 'Saisissez uniquement le nom du voyage et les noms affichés. Pas de champ téléphone ou email.', 'أدخل فقط اسم الرحلة وأسماء العرض. لا يوجد حقل للهاتف أو البريد الإلكتروني.', 'सिर्फ ट्रिप नाम और डिस्प्ले नाम दर्ज करें। फोन या ईमेल का फील्ड नहीं है।'],
    'f.ppin': ['파트너 PIN', 'Partner PIN', '伙伴 PIN', 'パートナーPIN', 'PIN партнёра', 'PIN del socio', 'PIN đối tác', 'รหัส PIN พันธมิตร', 'PIN mitra', '合作夥伴PIN碼', 'Code PIN partenaire', 'رمز الشريك', 'पार्टनर पिन'],
    'f.pin': ['본사·파트너 PIN', 'HQ · partner PIN', '总部·伙伴 PIN', '本部・パートナーPIN', 'PIN офиса · партнёра', 'PIN de sede · socio', 'PIN trụ sở · đối tác', 'รหัส PIN สำนักงานใหญ่ · พันธมิตร', 'PIN HQ · mitra', '總部 · 合作夥伴PIN碼', 'Code PIN siège · partenaire', 'رمز الإدارة · الشريك', 'HQ · पार्टनर पिन'],
    'f.pinPh': ['접근 코드', 'Access code', '访问代码', 'アクセスコード', 'Код доступа', 'Código de acceso', 'Mã truy cập', 'รหัสเข้าใช้', 'Kode akses', '存取碼', 'Code d’accès', 'رمز الوصول', 'एक्सेस कोड'],
    'f.pinHint': ['접근 코드는 담당자에게 받으세요.', 'Ask your manager for the access code.', '访问代码请向负责人索取。', 'アクセスコードは担当者からお受け取りください。', 'Код доступа получите у менеджера.', 'Pida el código de acceso a su gestor.', 'Vui lòng nhận mã truy cập từ người phụ trách.', 'สอบถามรหัสผ่านจากผู้จัดการของคุณ', 'Minta kode akses ke manajer Anda.', '請向您的經理索取存取碼。', 'Demandez le code d’accès à votre manager.', 'اطلب رمز الدخول من مديرك.', 'एक्सेस कोड के लिए अपने मैनेजर से पूछें।'],
    'f.title': ['행사명 · 일정명', 'Trip · itinerary name', '行程·日程名称', '行程・日程名', 'Название поездки', 'Nombre del viaje', 'Tên chương trình', 'ชื่อทริป · แผนการเดินทาง', 'Nama perjalanan · jadwal', '行程 · 行程名稱', 'Nom du voyage · itinéraire', 'اسم الرحلة · خط سير الرحلة', 'ट्रिप · यात्रा कार्यक्रम का नाम'],
    'f.titlePh': ['예: 교토 208명 단체투어 (12/20~23)', 'e.g. Kyoto group tour, 208 pax (Dec 20–23)', '例：京都208人团体游（12/20–23）', '例：京都208名団体ツアー（12/20〜23）', 'Напр.: групповая поездка в Киото, 208 чел. (20–23 дек.)', 'Ej.: viaje grupal a Kioto, 208 pax (20–23 dic.)', 'VD: tour đoàn Kyoto 208 khách (20–23/12)', 'เช่น ทัวร์กลุ่มเกียวโต 208 คน (20–23 ธ.ค.)', 'misal Tur grup Kyoto, 208 pax (20–23 Des)', '例如 京都團體旅遊，208人（12月20–23日）', 'ex. Circuit groupe Kyoto, 208 pax (20–23 déc.)', 'مثال: جولة مجموعة كيوتو، 208 شخص (20–23 ديسمبر)', 'जैसे क्योटो ग्रुप टूर, 208 यात्री (20–23 दिसंबर)'],
    'f.guest': ['고객 표기명', 'Guest display name', '客户显示名称', 'お客様の表示名', 'Имя гостя на экране', 'Nombre visible del cliente', 'Tên hiển thị của khách', 'ชื่อแสดงผู้เข้าพัก', 'Nama tampilan tamu', '旅客顯示名稱', 'Nom affiché invité', 'اسم عرض الضيف', 'गेस्ट डिस्प्ले नाम'],
    'f.guestPh': ['예: A팀 손님 · 홍길동 고객님', 'e.g. Team A guests · Mr. Hong', '例：A团客人 · 洪吉童', '例：A班のお客様・洪吉童様', 'Напр.: гости группы A · г-н Хон', 'Ej.: clientes del grupo A · Sr. Hong', 'VD: khách nhóm A · ông Hong', 'เช่น ผู้เข้าพักทีม A · คุณฮง', 'misal Tamu Tim A · Bapak Hong', '例如 A組旅客 · 洪先生', 'ex. Invités équipe A · M. Hong', 'مثال: ضيوف الفريق أ · السيد هونغ', 'जैसे टीम A के गेस्ट · श्री होंग'],
    'f.partner': ['담당자 표기명', 'Staff display name', '负责人显示名称', '担当者の表示名', 'Имя сотрудника на экране', 'Nombre visible del responsable', 'Tên hiển thị của phụ trách', 'ชื่อแสดงพนักงาน', 'Nama tampilan staf', '工作人員顯示名稱', 'Nom affiché personnel', 'اسم عرض الموظف', 'स्टाफ डिस्प्ले नाम'],
    'f.partnerPh': ['예: 현지 담당 가이드', 'e.g. Local guide', '例：当地负责导游', '例：現地担当ガイド', 'Напр.: местный гид', 'Ej.: guía local', 'VD: hướng dẫn viên địa phương', 'เช่น ไกด์ท้องถิ่น', 'misal Pemandu lokal', '例如 當地導遊', 'ex. Guide local', 'مثال: المرشد المحلي', 'जैसे स्थानीय गाइड'],
    'create.btn': ['방 만들기', 'Create room', '创建房间', '部屋を作る', 'Создать комнату', 'Crear sala', 'Tạo phòng', 'สร้างห้อง', 'Buat ruang', '建立聊天室', 'Créer la salle', 'إنشاء الغرفة', 'रूम बनाएं'],
    'err.title': ['행사명을 입력해 주세요.', 'Please enter the trip name.', '请输入行程名称。', '行程名を入力してください。', 'Введите название поездки.', 'Introduzca el nombre del viaje.', 'Vui lòng nhập tên chương trình.', 'กรุณากรอกชื่อทริป', 'Silakan masukkan nama perjalanan.', '請輸入行程名稱。', 'Veuillez saisir le nom du voyage.', 'يرجى إدخال اسم الرحلة.', 'कृपया ट्रिप नाम दर्ज करें।'],
    'err.pin': ['PIN이 맞지 않습니다.', 'That PIN is not correct.', 'PIN 不正确。', 'PINが正しくありません。', 'Неверный PIN.', 'El PIN no es correcto.', 'PIN không đúng.', 'รหัส PIN ไม่ถูกต้อง', 'PIN itu tidak benar.', 'PIN碼不正確。', 'Ce code PIN est incorrect.', 'رمز الدخول غير صحيح.', 'यह पिन सही नहीं है।'],
    'err.contact': ['표기명에는 전화번호나 이메일을 넣을 수 없습니다.', 'Display names cannot contain a phone number or email.', '显示名称中不能包含电话号码或邮箱。', '表示名に電話番号やメールは入力できません。', 'В отображаемом имени нельзя указывать телефон или e-mail.', 'Los nombres visibles no pueden contener teléfono ni correo.', 'Tên hiển thị không được chứa số điện thoại hoặc email.', 'ชื่อแสดงห้ามมีเบอร์โทรหรืออีเมล', 'Nama tampilan tidak boleh mengandung nomor telepon atau email.', '顯示名稱不可包含電話號碼或電子郵件。', 'Les noms affichés ne peuvent pas contenir de numéro de téléphone ou email.', 'لا يمكن أن تحتوي أسماء العرض على رقم هاتف أو بريد إلكتروني.', 'डिस्प्ले नाम में फोन नंबर या ईमेल नहीं हो सकता।'],
    'created.title': ['방이 만들어졌습니다', 'Room created', '房间已创建', '部屋ができました', 'Комната создана', 'Sala creada', 'Đã tạo phòng', 'สร้างห้องเรียบร้อยแล้ว', 'Ruang dibuat', '聊天室已建立', 'Salle créée', 'تم إنشاء الغرفة', 'रूम बन गया'],
    'created.code': ['방 코드', 'Room code', '房间代码', '部屋コード', 'Код комнаты', 'Código de sala', 'Mã phòng', 'รหัสห้อง', 'Kode ruang', '聊天室代碼', 'Code de la salle', 'رمز الغرفة', 'रूम कोड'],
    'created.guestLink': ['고객용 링크', 'Guest link', '客户链接', 'お客様用リンク', 'Ссылка для гостя', 'Enlace para el cliente', 'Liên kết cho khách', 'ลิงก์ผู้เข้าพัก', 'Tautan tamu', '旅客連結', 'Lien invité', 'رابط الضيف', 'गेस्ट लिंक'],
    'created.partnerLink': ['파트너·가이드용 링크', 'Partner · guide link', '伙伴·导游链接', 'パートナー・ガイド用リンク', 'Ссылка для партнёра · гида', 'Enlace para socio · guía', 'Liên kết cho đối tác · HDV', 'ลิงก์พันธมิตร · ไกด์', 'Tautan mitra · pemandu', '合作夥伴 · 導遊連結', 'Lien partenaire · guide', 'رابط الشريك · المرشد', 'पार्टनर · गाइड लिंक'],
    'created.guestHint': ['손님에게 이 링크만 보내면 됩니다. 서로의 연락처는 보이지 않습니다.', 'Send only this link to the guest. Contact details stay hidden both ways.', '只需把此链接发给客人。双方的联系方式都不会显示。', 'お客様にはこのリンクだけをお送りください。連絡先は互いに表示されません。', 'Отправьте гостю только эту ссылку. Контакты не видны ни одной стороне.', 'Envíe solo este enlace al cliente. Los contactos no se muestran a ninguna parte.', 'Chỉ gửi liên kết này cho khách. Liên hệ của hai bên đều được ẩn.', 'ส่งลิงก์นี้ให้ผู้เข้าพักเท่านั้น ข้อมูลติดต่อจะถูกซ่อนทั้งสองฝ่าย', 'Kirim tautan ini hanya ke tamu. Detail kontak tetap tersembunyi dua arah.', '僅將此連結發送給旅客。雙方聯絡資訊皆保持隱藏。', 'Envoyez uniquement ce lien à l’invité. Les coordonnées restent cachées dans les deux sens.', 'أرسل هذا الرابط فقط للضيف. تبقى تفاصيل الاتصال مخفية من الطرفين.', 'सिर्फ यह लिंक गेस्ट को भेजें। संपर्क विवरण दोनों तरफ छिपा रहता है।'],
    'created.partnerHint': ['현지 파트너·가이드에게 이 링크와 PIN을 보내세요.', 'Send this link and PIN to the local partner or guide.', '请把此链接和 PIN 发给当地伙伴或导游。', '現地パートナー・ガイドにこのリンクとPINをお送りください。', 'Отправьте эту ссылку и PIN местному партнёру или гиду.', 'Envíe este enlace y el PIN al socio o guía local.', 'Gửi liên kết và PIN này cho đối tác hoặc HDV địa phương.', 'ส่งลิงก์และรหัส PIN นี้ให้พันธมิตรหรือไกด์ท้องถิ่น', 'Kirim tautan dan PIN ini ke mitra lokal atau pemandu.', '將此連結與PIN碼發送給當地合作夥伴或導遊。', 'Envoyez ce lien et le PIN au partenaire local ou guide.', 'أرسل هذا الرابط ورمز الدخول للشريك المحلي أو المرشد.', 'यह लिंक और पिन स्थानीय पार्टनर या गाइड को भेजें।'],
    'created.copy': ['복사', 'Copy', '复制', 'コピー', 'Копировать', 'Copiar', 'Sao chép', 'คัดลอก', 'Salin', '複製', 'Copier', 'نسخ', 'कॉपी करें'],
    'created.copied': ['복사했어요', 'Copied', '已复制', 'コピーしました', 'Скопировано', 'Copiado', 'Đã sao chép', 'คัดลอกแล้ว', 'Disalin', '已複製', 'Copié', 'تم النسخ', 'कॉपी किया गया'],
    'created.openGuest': ['고객 화면 열기', 'Open guest view', '打开客户画面', 'お客様画面を開く', 'Открыть как гость', 'Abrir vista cliente', 'Mở giao diện khách', 'เปิดมุมมองผู้เข้าพัก', 'Buka tampilan tamu', '開啟旅客視圖', 'Ouvrir la vue invité', 'فتح عرض الضيف', 'गेस्ट व्यू खोलें'],
    'created.openPartner': ['파트너 화면 열기', 'Open partner view', '打开伙伴画面', 'パートナー画面を開く', 'Открыть как партнёр', 'Abrir vista socio', 'Mở giao diện đối tác', 'เปิดมุมมองพันธมิตร', 'Buka tampilan mitra', '開啟夥伴視圖', 'Ouvrir la vue partenaire', 'فتح عرض الشريك', 'पार्टनर व्यू खोलें'],
    'copy.fail': ['길게 눌러 직접 복사해 주세요.', 'Press and hold to copy manually.', '请长按手动复制。', '長押ししてコピーしてください。', 'Нажмите и удерживайте, чтобы скопировать.', 'Mantenga pulsado para copiar.', 'Nhấn giữ để sao chép.', 'กดค้างเพื่อคัดลอกด้วยตนเอง', 'Tekan dan tahan untuk menyalin secara manual.', '長按以手動複製。', 'Appuyez longuement pour copier manuellement.', 'اضغط مع الاستمرار للنسخ يدويًا.', 'मैन्युअल कॉपी के लिए दबाकर रखें।'],
    'list.title': ['이 기기에 저장된 방', 'Rooms saved on this device', '本机保存的房间', 'この端末に保存された部屋', 'Комнаты на этом устройстве', 'Salas guardadas en este dispositivo', 'Phòng đã lưu trên thiết bị này', 'ห้องที่บันทึกไว้ในอุปกรณ์นี้', 'Kamar tersimpan di perangkat ini', '此裝置已儲存的房間', 'Chambres enregistrées sur cet appareil', 'الغرف المحفوظة على هذا الجهاز', 'इस डिवाइस पर सहेजे गए कमरे'],
    'list.empty': ['아직 만든 방이 없습니다.', 'No rooms yet.', '还没有创建房间。', 'まだ部屋がありません。', 'Комнат пока нет.', 'Todavía no hay salas.', 'Chưa có phòng nào.', 'ยังไม่มีห้อง', 'Belum ada kamar.', '尚無房間。', 'Pas encore de chambres.', 'لا توجد غرف حتى الآن.', 'अभी तक कोई कमरा नहीं।'],
    'list.openChat': ['채팅 열기', 'Open chat', '打开聊天', 'チャットを開く', 'Открыть чат', 'Abrir chat', 'Mở trò chuyện', 'เปิดแชท', 'Buka obrolan', '開啟聊天', 'Ouvrir le chat', 'افتح الدردشة', 'चैट खोलें'],
    'list.close': ['상담 종료', 'Close room', '结束咨询', '相談を終了', 'Закрыть комнату', 'Cerrar sala', 'Đóng phòng', 'ปิดห้อง', 'Tutup kamar', '關閉房間', 'Fermer la chambre', 'أغلق الغرفة', 'कमरा बंद करें'],
    'list.guestLink': ['고객 링크', 'Guest link', '客户链接', 'お客様リンク', 'Ссылка гостя', 'Enlace cliente', 'Liên kết khách', 'ลิงก์ผู้เข้าพัก', 'Tautan tamu', '旅客連結', 'Lien invité', 'رابط الضيف', 'गेस्ट लिंक'],
    'list.partnerLink': ['파트너 링크', 'Partner link', '伙伴链接', 'パートナーリンク', 'Ссылка партнёра', 'Enlace socio', 'Liên kết đối tác', 'ลิงก์พันธมิตร', 'Tautan mitra', '夥伴連結', 'Lien partenaire', 'رابط الشريك', 'साझेदार लिंक'],
    'st.open': ['진행중', 'Open', '进行中', '進行中', 'Открыта', 'Abierta', 'Đang mở', 'เปิด', 'Buka', '開啟', 'Ouvrir', 'فتح', 'खोलें'],
    'st.closed': ['종료', 'Closed', '已结束', '終了', 'Закрыта', 'Cerrada', 'Đã đóng', 'ปิดแล้ว', 'Ditutup', '已結束', 'Clos', 'مغلق', 'बंद'],
    'join.title': ['방 코드로 입장', 'Join with a room code', '用房间代码进入', '部屋コードで入る', 'Войти по коду комнаты', 'Entrar con un código', 'Vào bằng mã phòng', 'เข้าร่วมด้วยรหัสห้อง', 'Gabung dengan kode kamar', '以房間代碼加入', 'Rejoindre avec un code de chambre', 'انضم برمز الغرفة', 'रूम कोड से जुड़ें'],
    'join.desc': ['방 코드를 입력하세요. 파트너·가이드는 PIN도 함께 입력합니다.', 'Enter the room code. Partners and guides also enter the PIN.', '请输入房间代码。伙伴·导游还需输入 PIN。', '部屋コードを入力してください。パートナー・ガイドはPINも入力します。', 'Введите код комнаты. Партнёры и гиды вводят также PIN.', 'Introduzca el código de sala. Socios y guías introducen también el PIN.', 'Nhập mã phòng. Đối tác và HDV nhập thêm PIN.', 'กรอกรหัสห้อง คู่ค้าและไกด์ต้องกรอก PIN ด้วย', 'Masukkan kode kamar. Mitra dan pemandu juga harus memasukkan PIN.', '輸入房間代碼。夥伴與導遊亦需輸入PIN碼。', 'Entrez le code de la chambre. Les partenaires et guides saisissent aussi le PIN.', 'أدخل رمز الغرفة. يدخل الشركاء والمرشدون أيضًا رمز PIN.', 'रूम कोड दर्ज करें। साझेदार और गाइड PIN भी दर्ज करें।'],
    'join.code': ['방 코드', 'Room code', '房间代码', '部屋コード', 'Код комнаты', 'Código de sala', 'Mã phòng', 'รหัสห้อง', 'Kode ruang', '聊天室代碼', 'Code de la salle', 'رمز الغرفة', 'रूम कोड'],
    'join.role': ['내 역할', 'I am', '我的角色', '自分の役割', 'Моя роль', 'Mi rol', 'Vai trò của tôi', 'ฉันคือ', 'Saya adalah', '我是', 'Je suis', 'أنا', 'मैं हूँ'],
    'join.roleGuest': ['손님(고객)', 'Guest', '客人（客户）', 'お客様', 'Гость', 'Cliente', 'Khách', 'ผู้เยี่ยมชม', 'Tamu', '訪客', 'Invité', 'ضيف', 'अतिथि'],
    'join.rolePartner': ['파트너·가이드', 'Partner · guide', '伙伴·导游', 'パートナー・ガイド', 'Партнёр · гид', 'Socio · guía', 'Đối tác · HDV', 'พันธมิตร · ไกด์', 'Mitra · pemandu', '夥伴 · 導遊', 'Partenaire · guide', 'شريك · مرشد', 'साझेदार · गाइड'],
    'join.btn': ['입장', 'Enter', '进入', '入る', 'Войти', 'Entrar', 'Vào', 'เข้าสู่ระบบ', 'Masuk', '進入', 'Entrer', 'ادخل', 'प्रवेश करें'],
    'err.code': ['방 코드를 확인해 주세요.', 'Please check the room code.', '请确认房间代码。', '部屋コードをご確認ください。', 'Проверьте код комнаты.', 'Revise el código de sala.', 'Vui lòng kiểm tra mã phòng.', 'กรุณาตรวจสอบรหัสห้อง', 'Harap periksa kode kamar.', '請確認房間代碼。', 'Veuillez vérifier le code de la chambre.', 'يرجى التحقق من رمز الغرفة.', 'कृपया रूम कोड जांचें।'],
    'err.notfound': ['그 방을 찾을 수 없습니다. 코드를 다시 확인해 주세요.', 'That room was not found. Please check the code.', '找不到该房间，请重新确认代码。', 'その部屋が見つかりません。コードをご確認ください。', 'Комната не найдена. Проверьте код.', 'No se encontró la sala. Revise el código.', 'Không tìm thấy phòng. Vui lòng kiểm tra lại mã.', 'ไม่พบห้องนี้ กรุณาตรวจสอบรหัสอีกครั้ง', 'Kamar tersebut tidak ditemukan. Harap periksa kode.', '找不到該房間。請確認代碼。', 'Cette chambre est introuvable. Veuillez vérifier le code.', 'لم يتم العثور على تلك الغرفة. يرجى التحقق من الرمز.', 'वह कमरा नहीं मिला। कृपया कोड जांचें।'],
    'err.pinRoom': ['파트너 PIN이 맞지 않습니다.', 'The partner PIN is not correct.', '伙伴 PIN 不正确。', 'パートナーPINが正しくありません。', 'Неверный PIN партнёра.', 'El PIN del socio no es correcto.', 'PIN đối tác không đúng.', 'PIN ของพันธมิตรไม่ถูกต้อง', 'PIN mitra tidak benar.', '夥伴PIN碼不正確。', 'Le PIN partenaire est incorrect.', 'رمز PIN الخاص بالشريك غير صحيح.', 'साझेदार PIN सही नहीं है।'],
    'chat.ph': ['메시지를 입력하세요', 'Type a message', '请输入消息', 'メッセージを入力', 'Введите сообщение', 'Escriba un mensaje', 'Nhập tin nhắn', 'พิมพ์ข้อความ', 'Ketik pesan', '輸入訊息', 'Tapez un message', 'اكتب رسالة', 'संदेश टाइप करें'],
    'chat.phClosed': ['종료된 상담입니다', 'This chat is closed', '咨询已结束', '終了した相談です', 'Чат закрыт', 'Este chat está cerrado', 'Cuộc trò chuyện đã đóng', 'แชทนี้ถูกปิดแล้ว', 'Obrolan ini ditutup', '此聊天已關閉', 'Ce chat est fermé', 'هذه الدردشة مغلقة', 'यह चैट बंद है'],
    'chat.send': ['보내기', 'Send', '发送', '送信', 'Отправить', 'Enviar', 'Gửi', 'ส่ง', 'Kirim', '送出', 'Envoyer', 'إرسال', 'भेजें'],
    'chat.empty': ['아직 메시지가 없습니다. 먼저 인사를 건네 보세요.', 'No messages yet. Say hello first.', '还没有消息，先打个招呼吧。', 'まだメッセージがありません。先にあいさつしましょう。', 'Сообщений пока нет. Поздоровайтесь первым.', 'Aún no hay mensajes. Salude primero.', 'Chưa có tin nhắn. Hãy chào trước nhé.', 'ยังไม่มีข้อความ ทักทายก่อนเลย', 'Belum ada pesan. Sapa dulu.', '尚無訊息。先打聲招呼吧。', 'Pas encore de messages. Dites bonjour d\'abord.', 'لا توجد رسائل بعد. قل مرحبًا أولاً.', 'अभी तक कोई संदेश नहीं। पहले नमस्ते कहें।'],
    'chat.you': ['나', 'You', '我', '自分', 'Вы', 'Yo', 'Bạn', 'คุณ', 'Anda', '您', 'Vous', 'أنت', 'आप'],
    'chat.role.guest': ['고객님', 'Guest', '客户', 'お客様', 'Гость', 'Cliente', 'Khách', 'ผู้เยี่ยมชม', 'Tamu', '訪客', 'Invité', 'ضيف', 'अतिथि'],
    'chat.role.partner': ['담당 가이드', 'Your guide', '负责导游', '担当ガイド', 'Ваш гид', 'Su guía', 'HDV phụ trách', 'ไกด์ของคุณ', 'Pemandu Anda', '您的導遊', 'Votre guide', 'مرشدك', 'आपका गाइड'],
    'chat.refresh': ['새로고침', 'Refresh', '刷新', '更新', 'Обновить', 'Actualizar', 'Làm mới', 'รีเฟรช', 'Segarkan', '重新整理', 'Actualiser', 'تحديث', 'रिफ्रेश करें'],
    'chat.auto': ['5초마다 자동 새로고침', 'Auto-refresh every 5s', '每5秒自动刷新', '5秒ごとに自動更新', 'Автообновление каждые 5 с', 'Se actualiza cada 5 s', 'Tự làm mới mỗi 5 giây', 'รีเฟรชอัตโนมัติทุก 5 วินาที', 'Segarkan otomatis setiap 5 detik', '每5秒自動刷新', 'Actualisation automatique toutes les 5s', 'تحديث تلقائي كل 5 ثوانٍ', 'हर 5 सेकंड में ऑटो-रिफ्रेश'],
    'chat.translate': ['번역', 'Translate', '翻译', '翻訳', 'Перевести', 'Traducir', 'Dịch', 'แปล', 'Terjemahkan', '翻譯', 'Traduire', 'ترجم', 'अनुवाद करें'],
    'chat.translating': ['번역 중…', 'Translating…', '翻译中…', '翻訳中…', 'Перевод…', 'Traduciendo…', 'Đang dịch…', 'กำลังแปล…', 'Menerjemahkan…', '翻譯中…', 'Traduction en cours…', 'جارٍ الترجمة…', 'अनुवाद हो रहा है…'],
    'chat.translateFail': ['번역을 불러오지 못했습니다.', 'Could not load the translation.', '无法加载翻译。', '翻訳を取得できませんでした。', 'Не удалось получить перевод.', 'No se pudo cargar la traducción.', 'Không tải được bản dịch.', 'ไม่สามารถโหลดการแปลได้', 'Tidak dapat memuat terjemahan.', '無法載入翻譯。', 'Impossible de charger la traduction.', 'تعذر تحميل الترجمة.', 'अनुवाद लोड नहीं हो सका।'],
    'chat.translated': ['번역', 'Translation', '翻译', '翻訳', 'Перевод', 'Traducción', 'Bản dịch', 'การแปล', 'Terjemahan', '翻譯', 'Traduction', 'الترجمة', 'अनुवाद'],
    'chat.close': ['상담 종료', 'Close room', '结束咨询', '相談を終了', 'Закрыть комнату', 'Cerrar sala', 'Đóng phòng', 'ปิดห้อง', 'Tutup kamar', '關閉房間', 'Fermer la chambre', 'أغلق الغرفة', 'कमरा बंद करें'],
    'chat.closeAsk': ['상담을 종료할까요? 종료하면 더 이상 메시지를 보낼 수 없습니다.', 'Close this chat? No more messages can be sent afterwards.', '要结束咨询吗？结束后将无法再发送消息。', '相談を終了しますか？終了後はメッセージを送れません。', 'Закрыть чат? После этого отправлять сообщения будет нельзя.', '¿Cerrar el chat? Después no se podrán enviar mensajes.', 'Đóng cuộc trò chuyện? Sau đó không thể gửi tin nhắn.', 'ปิดแชทนี้? จะไม่สามารถส่งข้อความได้อีก', 'Tutup obrolan ini? Pesan tidak bisa dikirim lagi setelahnya.', '確定關閉此聊天？之後將無法再傳送訊息。', 'Fermer ce chat ? Plus aucun message ne pourra être envoyé ensuite.', 'هل تريد إغلاق هذه الدردشة؟ لن يمكن إرسال المزيد من الرسائل بعدها.', 'क्या इस चैट को बंद करें? इसके बाद कोई संदेश नहीं भेजा जा सकेगा।'],
    'chat.closeDone': ['상담이 종료되었습니다.', 'This chat has been closed.', '咨询已结束。', '相談を終了しました。', 'Чат закрыт.', 'El chat se ha cerrado.', 'Cuộc trò chuyện đã đóng.', 'แชทนี้ถูกปิดแล้ว', 'Obrolan ini telah ditutup.', '此聊天已被關閉。', 'Ce chat a été fermé.', 'تم إغلاق هذه الدردشة.', 'यह चैट बंद कर दी गई है।'],
    'chat.closedNotice': ['종료된 상담입니다. 새 상담이 필요하면 본사(070-7547-5947)로 문의해 주세요.', 'This chat is closed. For a new chat, contact our office (070-7547-5947).', '咨询已结束。如需新的咨询，请联系总部（070-7547-5947）。', '終了した相談です。新しい相談は本部（070-7547-5947）へご連絡ください。', 'Чат закрыт. Для нового чата свяжитесь с офисом (070-7547-5947).', 'Chat cerrado. Para uno nuevo, contacte con la sede (070-7547-5947).', 'Cuộc trò chuyện đã đóng. Cần hỗ trợ mới, vui lòng liên hệ trụ sở (070-7547-5947).', 'แชทนี้ถูกปิด สำหรับแชทใหม่ ติดต่อสำนักงาน (070-7547-5947)', 'Obrolan ini ditutup. Untuk obrolan baru, hubungi kantor kami (070-7547-5947).', '此聊天已關閉。如需新聊天，請聯絡我們的辦公室 (070-7547-5947)。', 'Ce chat est fermé. Pour un nouveau chat, contactez notre bureau (070-7547-5947).', 'هذه الدردشة مغلقة. لبدء دردشة جديدة، اتصل بمكتبنا (070-7547-5947).', 'यह चैट बंद है। नई चैट के लिए हमारे कार्यालय से संपर्क करें (070-7547-5947)।'],
    'chat.pinAsk': ['파트너 PIN을 입력하세요.', 'Enter the partner PIN.', '请输入伙伴 PIN。', 'パートナーPINを入力してください。', 'Введите PIN партнёра.', 'Introduzca el PIN del socio.', 'Nhập PIN đối tác.', 'กรอก PIN ของพันธมิตร', 'Masukkan PIN mitra.', '輸入夥伴PIN碼。', 'Entrez le PIN partenaire.', 'أدخل رمز PIN الخاص بالشريك.', 'साझेदार PIN दर्ज करें।'],
    'mode.server': ['서버 실시간 연동', 'Live · server sync', '服务器实时同步', 'サーバー同期中', 'Синхронизация с сервером', 'Sincronizado con el servidor', 'Đồng bộ máy chủ', 'ถ่ายทอดสด · ซิงค์เซิร์ฟเวอร์', 'Sinkronisasi server · langsung', '即時 · 伺服器同步', 'Synchronisation serveur · en direct', 'مباشر · تزامن الخادم', 'लाइव · सर्वर सिंक'],
    'mode.local': ['로컬 데모 모드', 'Local demo mode', '本地演示模式', 'ローカルデモ', 'Локальный демо-режим', 'Modo demo local', 'Chế độ demo cục bộ', 'โหมดสาธิตในเครื่อง', 'Mode demo lokal', '本地示範模式', 'Mode démo local', 'وضع العرض المحلي', 'स्थानीय डेमो मोड'],
    'mode.serverTip': ['모든 기기에서 같은 대화가 보입니다. Supabase에 저장됩니다.', 'The same conversation appears on every device. Stored in Supabase.', '所有设备看到同一对话，保存在 Supabase。', 'どの端末でも同じ会話が見えます。Supabaseに保存されます。', 'Одна и та же переписка на всех устройствах. Хранится в Supabase.', 'La misma conversación en todos los dispositivos. Se guarda en Supabase.', 'Cùng một cuộc trò chuyện trên mọi thiết bị. Lưu trong Supabase.', 'บทสนทนาเดียวกันแสดงบนทุกอุปกรณ์ บันทึกใน Supabase', 'Percakapan yang sama muncul di setiap perangkat. Disimpan di Supabase.', '相同對話會出現在所有裝置。儲存在Supabase。', 'La même conversation apparaît sur tous les appareils. Stockée dans Supabase.', 'تظهر نفس المحادثة على كل جهاز. مخزنة في Supabase.', 'एक ही बातचीत हर डिवाइस पर दिखती है। Supabase में संग्रहीत।'],
    'mode.localTip': ['로컬 모드에서는 이 기기(브라우저) 안에서만 대화가 보입니다. Supabase SQL을 한 번 실행하면 서버 실시간 연동으로 바뀝니다.', 'In local mode the conversation stays inside this browser. Run the Supabase SQL once to switch to live server sync.', '本地模式下对话只保存在此浏览器中。执行一次 Supabase SQL 即可切换为服务器实时同步。', 'ローカルモードではこのブラウザ内だけで会話が共有されます。Supabase SQLを一度実行するとサーバー同期に切り替わります。', 'В локальном режиме переписка хранится только в этом браузере. Выполните SQL в Supabase, чтобы включить синхронизацию.', 'En modo local la conversación solo existe en este navegador. Ejecute el SQL de Supabase para activar la sincronización.', 'Ở chế độ cục bộ, cuộc trò chuyện chỉ lưu trong trình duyệt này. Chạy SQL Supabase một lần để bật đồng bộ máy chủ.', 'ในโหมดในเครื่อง บทสนทนาจะอยู่ในเบราว์เซอร์นี้เท่านั้น รัน SQL ของ Supabase ครั้งเดียวเพื่อเปลี่ยนเป็นซิงค์เซิร์ฟเวอร์สด', 'Dalam mode lokal, percakapan tetap di browser ini. Jalankan SQL Supabase sekali untuk beralih ke sinkronisasi server langsung.', '本地模式下，對話僅保留在此瀏覽器。執行Supabase SQL一次即可切換至即時伺服器同步。', 'En mode local, la conversation reste dans ce navigateur. Exécutez la requête SQL Supabase une fois pour passer à la synchronisation serveur en direct.', 'في الوضع المحلي تبقى المحادثة داخل هذا المتصفح. شغّل SQL الخاص بـ Supabase مرة واحدة للتبديل إلى تزامن الخادم المباشر.', 'स्थानीय मोड में बातचीत इस ब्राउज़र में रहती है। लाइव सर्वर सिंक के लिए एक बार Supabase SQL चलाएं।'],
    'chat.back': ['나가기', 'Leave', '退出', '閉じる', 'Выйти', 'Salir', 'Thoát', 'ออก', 'Keluar', '離開', 'Quitter', 'مغادرة', 'छोड़ें'],
    'chat.role': ['내 역할', 'My role', '我的角色', '自分の役割', 'Моя роль', 'Mi rol', 'Vai trò của tôi', 'บทบาทของฉัน', 'Peran saya', '我的身份', 'Mon rôle', 'دوري', 'मेरा रोल'],
    'chat.lang': ['언어', 'Language', '语言', '言語', 'Язык', 'Idioma', 'Ngôn ngữ', 'ภาษา', 'Bahasa', '語言', 'Langue', 'اللغة', 'भाषा'],
    'mask.title': ['연락처 보호', 'Contact protection', '联系方式保护', '連絡先の保護', 'Защита контактов', 'Protección de contactos', 'Bảo vệ liên hệ', 'ปกป้องข้อมูลติดต่อ', 'Perlindungan kontak', '聯絡資訊保護', 'Protection des contacts', 'حماية الاتصال', 'संपर्क सुरक्षा'],
    'mask.warn': ['전화번호·이메일·메신저 ID로 보이는 내용이 있습니다. 연락처는 가려서 보냅니다.', 'This looks like a phone number, email or messenger ID. Contact details are masked before sending.', '内容中似乎有电话号码、邮箱或通讯 ID。联系方式将被隐藏后发送。', '電話番号・メール・メッセンジャーIDが含まれています。連絡先は伏せて送信します。', 'Похоже на телефон, e-mail или ID мессенджера. Контакты будут скрыты перед отправкой.', 'Parece un teléfono, correo o ID de mensajería. Los contactos se ocultan antes de enviar.', 'Có vẻ như có số điện thoại, email hoặc ID tin nhắn. Liên hệ sẽ được ẩn trước khi gửi.', 'ดูเหมือนหมายเลขโทรศัพท์ อีเมล หรือ ID แชท รายละเอียดติดต่อจะถูกปกปิดก่อนส่ง', 'Ini terlihat seperti nomor telepon, email, atau ID messenger. Detail kontak disamarkan sebelum dikirim.', '這看起來像電話號碼、電子郵件或通訊軟體ID。聯絡資訊會在傳送前被遮蔽。', 'Cela ressemble à un numéro de téléphone, un email ou un ID messenger. Les coordonnées sont masquées avant l’envoi.', 'يبدو هذا كرقم هاتف أو بريد إلكتروني أو معرف مسنجر. يتم إخفاء تفاصيل الاتصال قبل الإرسال.', 'यह फोन नंबर, ईमेल या मैसेंजर ID जैसा दिखता है। संपर्क विवरण भेजने से पहले छिपाए जाते हैं।'],
    'mask.sendMasked': ['가리고 보내기', 'Send masked', '隐藏后发送', '伏せて送信', 'Отправить скрыто', 'Enviar oculto', 'Gửi đã ẩn', 'ส่งแบบปกปิด', 'Kirim dengan disamarkan', '傳送遮蔽資訊', 'Envoyer masqué', 'أرسل مخفيًا', 'छिपाकर भेजें'],
    'mask.edit': ['수정하기', 'Edit', '修改', '修正する', 'Изменить', 'Editar', 'Sửa', 'แก้ไข', 'Edit', '編輯', 'Modifier', 'تعديل', 'संपादित करें'],
    'mask.hint': ['연락처는 자동으로 가려집니다', 'Contact details are masked automatically', '联系方式会自动隐藏', '連絡先は自動で伏せられます', 'Контакты скрываются автоматически', 'Los contactos se ocultan automáticamente', 'Liên hệ được ẩn tự động', 'รายละเอียดติดต่อถูกปกปิดอัตโนมัติ', 'Detail kontak disamarkan otomatis', '聯絡資訊會自動遮蔽', 'Les coordonnées sont masquées automatiquement', 'يتم إخفاء تفاصيل الاتصال تلقائيًا', 'संपर्क विवरण स्वचालित रूप से छिपाए जाते हैं'],
    'mask.badge': ['가림 처리됨', 'Masked', '已隐藏', '伏せ処理', 'Скрыто', 'Oculto', 'Đã ẩn', 'ถูกปกปิด', 'Disamarkan', '已遮蔽', 'Masqué', 'مخفي', 'छिपाया गया'],
    'mask.k.phone': ['전화번호', 'phone number', '电话号码', '電話番号', 'телефон', 'teléfono', 'số điện thoại', 'หมายเลขโทรศัพท์', 'nomor telepon', '電話號碼', 'numéro de téléphone', 'رقم هاتف', 'फोन नंबर'],
    'mask.k.email': ['이메일', 'email', '邮箱', 'メール', 'e-mail', 'correo', 'email', 'อีเมล', 'email', '電子郵件', 'email', 'البريد الإلكتروني', 'ईमेल'],
    'mask.k.handle': ['메신저 ID', 'messenger ID', '通讯 ID', 'メッセンジャーID', 'ID мессенджера', 'ID de mensajería', 'ID tin nhắn', 'ID แชท', 'ID messenger', 'Messenger ID', 'ID messenger', 'معرف مسنجر', 'मैसेंजर ID'],
    'mask.try': ['가려서 보낼 내용을 확인하세요.', 'Check the masked text below.', '请确认隐藏后的内容。', '伏せた内容をご確認ください。', 'Проверьте скрытый текст ниже.', 'Revise el texto oculto abajo.', 'Kiểm tra nội dung đã ẩn bên dưới.', 'ตรวจสอบข้อความที่ถูกปิดบังด้านล่าง', 'Periksa teks yang disamarkan di bawah.', '請確認以下遮蔽文字。', 'Vérifiez le texte masqué ci-dessous.', 'تحقق من النص المُخفي أدناه.', 'नीचे छिपा हुआ पाठ जांचें।'],
    'common.close': ['닫기', 'Close', '关闭', '閉じる', 'Закрыть', 'Cerrar', 'Đóng', 'ปิด', 'Tutup', '關閉', 'Fermer', 'إغلاق', 'बंद करें'],
    'common.cancel': ['취소', 'Cancel', '取消', 'キャンセル', 'Отмена', 'Cancelar', 'Hủy', 'ยกเลิก', 'Batalkan', '取消', 'Annuler', 'إلغاء', 'रद्द करें'],
    'common.ok': ['확인', 'OK', '确定', 'OK', 'OK', 'Aceptar', 'OK', 'ตกลง', 'OK', '確定', 'OK', 'حسناً', 'ठीक है'],
    'err.network': ['서버에 연결하지 못했습니다. 로컬 데모 모드로 계속합니다.', 'Could not reach the server. Continuing in local demo mode.', '无法连接服务器，将继续使用本地演示模式。', 'サーバーに接続できません。ローカルデモで続けます。', 'Сервер недоступен. Продолжаем в локальном режиме.', 'No se pudo conectar al servidor. Seguimos en modo demo local.', 'Không kết nối được máy chủ. Tiếp tục ở chế độ demo cục bộ.', 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กำลังดำเนินการในโหมดสาธิตภายในเครื่อง', 'Tidak dapat menghubungi server. Melanjutkan dalam mode demo lokal.', '無法連接伺服器，將以本機示範模式繼續。', 'Impossible de joindre le serveur. Passage en mode démo local.', 'تعذر الوصول إلى الخادم. المتابعة في وضع العرض المحلي.', 'सर्वर तक पहुँच नहीं हो सकी। स्थानीय डेमो मोड में जारी रखा जा रहा है।'],
    'err.send': ['메시지를 보내지 못했습니다. 잠시 후 다시 시도해 주세요.', 'The message could not be sent. Please try again shortly.', '消息发送失败，请稍后再试。', 'メッセージを送信できませんでした。しばらくして再度お試しください。', 'Не удалось отправить сообщение. Попробуйте чуть позже.', 'No se pudo enviar el mensaje. Inténtelo de nuevo en un momento.', 'Không gửi được tin nhắn. Vui lòng thử lại sau.', 'ไม่สามารถส่งข้อความได้ กรุณาลองใหม่อีกครั้งในไม่ช้า', 'Pesan tidak dapat dikirim. Silakan coba lagi sebentar lagi.', '訊息無法送出，請稍後再試。', 'Le message n’a pas pu être envoyé. Veuillez réessayer dans un instant.', 'تعذر إرسال الرسالة. يرجى المحاولة مرة أخرى قريباً.', 'संदेश भेजा नहीं जा सका। कृपया थोड़ी देर बाद पुनः प्रयास करें।'],
    'err.close': ['상담을 종료하지 못했습니다. 잠시 후 다시 시도해 주세요.', 'The room could not be closed. Please try again shortly.', '无法结束咨询，请稍后再试。', '相談を終了できませんでした。しばらくして再度お試しください。', 'Не удалось закрыть комнату. Попробуйте чуть позже.', 'No se pudo cerrar la sala. Inténtelo de nuevo en un momento.', 'Không đóng được phòng. Vui lòng thử lại sau.', 'ไม่สามารถปิดห้องได้ กรุณาลองใหม่อีกครั้งในไม่ช้า', 'Kamar tidak dapat ditutup. Silakan coba lagi sebentar lagi.', '無法關閉房間，請稍後再試。', 'La fermeture de la salle a échoué. Veuillez réessayer dans un instant.', 'تعذر إغلاق الغرفة. يرجى المحاولة مرة أخرى قريباً.', 'कमरा बंद नहीं किया जा सका। कृपया थोड़ी देर बाद पुनः प्रयास करें।'],
    'err.demoRoom': ['로컬 데모 모드에서는 방이 이 브라우저에만 저장됩니다.', 'In local demo mode the room is saved only in this browser.', '本地演示模式下，房间只保存在此浏览器中。', 'ローカルデモでは部屋はこのブラウザにのみ保存されます。', 'В локальном режиме комната сохраняется только в этом браузере.', 'En modo demo local la sala se guarda solo en este navegador.', 'Ở chế độ demo cục bộ, phòng chỉ lưu trong trình duyệt này.', 'ในโหมดสาธิตภายในเครื่อง ห้องจะถูกบันทึกเฉพาะในเบราว์เซอร์นี้เท่านั้น', 'Dalam mode demo lokal, kamar hanya disimpan di browser ini.', '本機示範模式下，房間資料僅保存在此瀏覽器。', 'En mode démo local, la salle est enregistrée uniquement dans ce navigateur.', 'في وضع العرض المحلي، يتم حفظ الغرفة فقط في هذا المتصفح.', 'स्थानीय डेमो मोड में कमरा केवल इस ब्राउज़र में सहेजा जाता है।'],
    'cta.partner': ['현지 파트너·가이드와 번호 없이 대화하는 방을 만드세요.', 'Create a room so guests and local guides can talk without phone numbers.', '创建一个房间，让客人可与当地导游在不留电话的情况下沟通。', 'お客様と現地ガイドが番号なしで話せる部屋を作りましょう。', 'Создайте комнату, где гости и местные гиды общаются без номеров.', 'Cree una sala para que clientes y guías hablen sin números.', 'Tạo phòng để khách và HDV địa phương trò chuyện mà không cần số điện thoại.', 'สร้างห้องเพื่อให้แขกและไกด์ท้องถิ่นคุยกันโดยไม่ต้องใช้หมายเลขโทรศัพท์', 'Buat kamar agar tamu dan pemandu lokal dapat berbicara tanpa nomor telepon.', '建立房間，讓旅客與當地導遊無需電話號碼即可對話。', 'Créez une salle pour que les invités et les guides locaux puissent discuter sans numéros de téléphone.', 'أنشئ غرفة ليتمكن الضيوف والمرشدون المحليون من التحدث بدون أرقام هواتف.', 'एक कमरा बनाएं ताकि मेहमान और स्थानीय गाइड बिना फोन नंबर के बात कर सकें।'],
    'admin.note': ['본사·파트너용 화면입니다. 고객에게는 채팅 화면만 보입니다.', 'This screen is for HQ and partners. Guests only see the chat.', '这是总部·伙伴画面。客户只看到聊天画面。', '本部・パートナー用の画面です。お客様にはチャット画面のみ表示されます。', 'Экран для офиса и партнёров. Гости видят только чат.', 'Pantalla para sede y socios. Los clientes solo ven el chat.', 'Màn hình dành cho trụ sở và đối tác. Khách chỉ thấy khung chat.', 'หน้าจอนี้สำหรับสำนักงานใหญ่และพันธมิตร แขกจะเห็นแค่แชทเท่านั้น', 'Layar ini untuk HQ dan mitra. Tamu hanya melihat obrolan.', '此畫面僅供總部與合作夥伴使用，旅客僅能看到聊天內容。', 'Cet écran est réservé au siège et aux partenaires. Les invités ne voient que le chat.', 'هذه الشاشة مخصصة للمقر الرئيسي والشركاء. يرى الضيوف الدردشة فقط.', 'यह स्क्रीन मुख्यालय और साझेदारों के लिए है। मेहमान केवल चैट देख सकते हैं।'],
    'hint.enter': ['Enter 키로 보내기 · Shift+Enter 줄바꿈', 'Enter to send · Shift+Enter for a new line', 'Enter 发送 · Shift+Enter 换行', 'Enterで送信・Shift+Enterで改行', 'Enter — отправить · Shift+Enter — новая строка', 'Enter para enviar · Shift+Enter para salto de línea', 'Enter để gửi · Shift+Enter để xuống dòng', 'กด Enter เพื่อส่ง · Shift+Enter เพื่อขึ้นบรรทัดใหม่', 'Enter untuk kirim · Shift+Enter untuk baris baru', '按 Enter 送出 · Shift+Enter 換行', 'Entrée pour envoyer · Maj+Entrée pour un saut de ligne', 'اضغط إدخال للإرسال · Shift+إدخال لسطر جديد', 'भेजने के लिए Enter दबाएं · नई पंक्ति के लिए Shift+Enter']
  };

  function langOf() {
    var q = qs('l');
    if (q && IDX.hasOwnProperty(q)) return q;
    try {
      var st = JSON.parse(localStorage.getItem('morningkorea_demo_v1') || '{}');
      if (st && IDX.hasOwnProperty(st.lang)) return st.lang;
    } catch (e) { /* ignore */ }
    var d = String(document.documentElement.lang || '').slice(0, 2).toLowerCase();
    if (IDX.hasOwnProperty(d)) return d;
    var n = String(navigator.language || 'en').slice(0, 2).toLowerCase();
    return IDX.hasOwnProperty(n) ? n : 'en';
  }
  var LANG = langOf();

  function t(k, vars) {
    var row = I[k];
    var s = row ? (row[IDX[LANG]] || row[1]) : k;
    if (vars) for (var key in vars) s = s.split('{' + key + '}').join(vars[key]);
    return s;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function qs(name) {
    var q = location.search.replace(/^\?/, '').split('&'), i, kv;
    for (i = 0; i < q.length; i++) {
      kv = q[i].split('=');
      if (decodeURIComponent(kv[0] || '') === name) {
        return kv.length > 1 ? decodeURIComponent((kv[1] || '').replace(/\+/g, ' ')) : '';
      }
    }
    return null;
  }

  /* -------------------------------------------------------------- endpoints */
  var WORKER = 'https://genie-api.memberstourair.workers.dev';
  var SB = {
    url: 'https://bbrdnbmhdpkxvzoqtbjs.supabase.co',
    key: 'sb_publishable_KRQt77DpmURpjOVdbA8Qpg_plVaDsHT'      /* publishable 키만 */
  };
  /* 테스트용: localhost 에서만 ?relay_sb=http://127.0.0.1:PORT 로 REST 주소를 바꿀 수 있음 */
  try {
    var _sb = qs('relay_sb');
    if (_sb && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) SB.url = _sb.replace(/\/+$/, '');
  } catch (e) { /* ignore */ }
  var HQ_PIN = String((window.BRAND && BRAND.partnerPin) || 'MTA2027').toUpperCase();
  /* 관리자 코드 원문은 소스에 두지 않습니다 — index.html 의 window.MTA_AUTH(해시 대조)를 씁니다. */
  function isAdminPin(v) { return !!(window.MTA_AUTH && window.MTA_AUTH.adminOk(v)); }

  /* ------------------------------------------------------------- storage */
  var K_ROOMS = 'mta_relay_rooms_v1';
  var K_MSGS = 'mta_relay_msgs_v1';
  var K_TR = 'mta_relay_tr_v1';
  var K_LANG = 'mta_relay_lang_v1';

  function lsGet(k, d) {
    try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; }
  }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
  function localRooms() { var a = lsGet(K_ROOMS, []); return Array.isArray(a) ? a : []; }
  function saveLocalRoom(r) {
    var a = localRooms().filter(function (x) { return x.room_code !== r.room_code; });
    a.unshift(r);
    lsSet(K_ROOMS, a.slice(0, 60));
  }
  function patchLocalRoom(code, patch) {
    var a = localRooms().map(function (x) {
      if (x.room_code !== code) return x;
      for (var k in patch) x[k] = patch[k];
      return x;
    });
    lsSet(K_ROOMS, a);
  }
  function localMsgs(code) {
    var all = lsGet(K_MSGS, {});
    var a = all && all[code];
    return Array.isArray(a) ? a : [];
  }
  function pushLocalMsg(code, m) {
    var all = lsGet(K_MSGS, {});
    if (!all || typeof all !== 'object') all = {};
    var a = all[code] || [];
    a.push(m);
    all[code] = a.slice(-400);
    lsSet(K_MSGS, all);
  }

  /* --------------------------------------------------------- Supabase REST */
  function sbUrl(path) { return SB.url.replace(/\/+$/, '') + '/rest/v1/' + path; }
  function sbReq(method, path, body, prefer, extra) {
    var hd = {
      'apikey': SB.key,
      'Authorization': 'Bearer ' + SB.key,
      'Content-Type': 'application/json',
      'Prefer': prefer || 'return=representation'
    };
    if (extra) for (var hk in extra) hd[hk] = extra[hk];
    var opt = { method: method, headers: hd, cache: 'no-store' };
    if (body !== undefined) opt.body = JSON.stringify(body);
    return fetch(sbUrl(path), opt).then(function (res) {
      return res.text().then(function (txt) {
        var data = null;
        try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = txt; }
        return { ok: res.ok, status: res.status, data: data };
      });
    }).catch(function (e) {
      return { ok: false, status: 0, data: null, net: String((e && e.message) || e) };
    });
  }

  /* ---------------------------------------------------------------- state */
  var S = {
    mode: 'local',      /* 'server' | 'local' */
    modeWhy: '',
    checked: false,
    room: null,
    role: 'guest',
    pin: '',
    msgs: [],
    tr: {},
    timer: 0,
    pending: null,      /* { raw, masked, hits } */
    warn: '',
    booted: false
  };

  function nowISO() { return new Date().toISOString(); }
  function rand4() {
    var A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '', i;
    for (i = 0; i < 4; i++) s += A.charAt(Math.floor(Math.random() * A.length));
    return s;
  }
  function randPin() {
    var s = '', i;
    for (i = 0; i < 6; i++) s += String(Math.floor(Math.random() * 10));
    return s;
  }
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function roomCode() {
    var d = new Date();
    return 'MT-' + String(d.getFullYear()).slice(2) + pad2(d.getMonth() + 1) + pad2(d.getDate()) + '-' + rand4();
  }
  function baseUrl() { return location.origin + location.pathname.replace(/index\.html$/, ''); }
  function guestLink(code) { return baseUrl() + '?chat=' + encodeURIComponent(code) + '&role=guest'; }
  function partnerLink(code, pin) { return baseUrl() + '?chat=' + encodeURIComponent(code) + '&role=partner&pin=' + encodeURIComponent(pin); }
  function fmtTime(iso) {
    try {
      var d = new Date(iso);
      if (isNaN(d.getTime())) return '';
      return d.toLocaleTimeString(LOCALE[LANG] || 'en-US', { hour: '2-digit', minute: '2-digit' });
    } catch (e) { return ''; }
  }

  /* ------------------------------------------------------ contact masking */
  /* 전화번호 · 이메일 · 메신저 ID — 발송 전 자동 마스킹(원문 발송 차단) */
  var P_PHONE = /(?:\+?\d{1,3}[\s.\-]?)?(?:0\d{1,2})[\s.\-]?\d{3,4}[\s.\-]?\d{4}/g;
  var P_PHONE2 = /\b\d{2,4}[\s.\-]\d{3,4}[\s.\-]\d{4}\b/g;
  var P_EMAIL = /[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}/g;
  var P_MSG = /(카카오톡|카톡|kakaotalk|kakao|인스타그램|인스타|instagram|insta|위챗|wechat|왓츠앱|whatsapp|텔레그램|telegram)\s*(?:ID|id|아이디|아이디는|은|는|:)?\s*[:：@]?\s*([A-Za-z0-9._\-]{3,})/g;
  var P_ID = /(?:^|[\s(])(?:ID|아이디|텔레그램|라인)\s*[:：]\s*([A-Za-z0-9._\-]{3,})/g;

  function scanContact(text) {
    var hits = [], seen = {};
    function add(kind, m) {
      var key = kind + '|' + m;
      if (seen[key]) return;
      seen[key] = 1;
      hits.push({ kind: kind, text: m });
    }
    var s = String(text || ''), m;
    P_EMAIL.lastIndex = 0;
    while ((m = P_EMAIL.exec(s))) add('email', m[0]);
    P_PHONE.lastIndex = 0;
    while ((m = P_PHONE.exec(s))) add('phone', m[0]);
    P_PHONE2.lastIndex = 0;
    while ((m = P_PHONE2.exec(s))) add('phone', m[0]);
    P_MSG.lastIndex = 0;
    while ((m = P_MSG.exec(s))) {
      if (m[2] && !/^(id|아이디)$/i.test(m[2])) add('handle', m[0]);
      if (m[0] === '') P_MSG.lastIndex++;
    }
    P_ID.lastIndex = 0;
    while ((m = P_ID.exec(s))) add('handle', m[0].trim());
    return hits;
  }
  function maskContact(text) {
    var s = String(text || '');
    s = s.replace(P_EMAIL, '***@***.***');
    s = s.replace(P_PHONE, '***-****-****');
    s = s.replace(P_PHONE2, '***-****-****');
    s = s.replace(P_MSG, function (all, head) {
      var tail = /([A-Za-z0-9._\-]{3,})\s*$/.exec(all);
      if (!tail) return all;
      return all.slice(0, all.length - tail[1].length) + '***';
    });
    s = s.replace(P_ID, function (all) {
      var tail = /([A-Za-z0-9._\-]{3,})\s*$/.exec(all);
      if (!tail) return all;
      return all.slice(0, all.length - tail[1].length) + '***';
    });
    return s;
  }

  /* ------------------------------------------------------------ server ops */
  function serverProbe() {
    return sbReq('GET', 'relay_rooms?select=room_code&limit=1', undefined, 'return=minimal').then(function (r) {
      S.checked = true;
      S.mode = r.ok ? 'server' : 'local';
      S.modeWhy = r.ok ? '' : (r.status ? 'HTTP ' + r.status : 'network');
      return S.mode;
    });
  }
  function fetchRoom(code) {
    return new Promise(function (resolve) {
      var local = null;
      localRooms().forEach(function (r) { if (r.room_code === code) local = r; });
      if (S.mode !== 'server') { resolve(local); return; }
      sbReq('GET', 'relay_rooms?room_code=eq.' + encodeURIComponent(code) + '&select=*&limit=1', undefined, 'return=minimal', { 'x-room-code': code })
        .then(function (r) {
          if (r.ok && Array.isArray(r.data) && r.data.length) resolve(r.data[0]);
          else resolve(local);
        }).catch(function () { resolve(local); });
    });
  }
  function fetchMsgs(code) {
    return new Promise(function (resolve) {
      if (S.mode !== 'server') { resolve(localMsgs(code)); return; }
      sbReq('GET', 'relay_messages?room_code=eq.' + encodeURIComponent(code) +
        '&select=id,sender_role,sender_name,body,created_at&order=created_at.asc&limit=300', undefined, 'return=minimal', { 'x-room-code': code })
        .then(function (r) {
          if (r.ok && Array.isArray(r.data)) resolve(r.data);
          else resolve(null);
        }).catch(function () { resolve(null); });
    });
  }
  function createRoomServer(row) {
    return sbReq('POST', 'relay_rooms', row, 'return=minimal', { 'x-partner-pin': HQ_PIN });
  }
  function postMsg(row) {
    return sbReq('POST', 'relay_messages', row, 'return=minimal', { 'x-room-code': row.room_code });
  }
  function closeRoomServer(code) {
    return sbReq('PATCH', 'relay_rooms?room_code=eq.' + encodeURIComponent(code), { status: 'closed' }, 'return=minimal', { 'x-partner-pin': HQ_PIN });
  }

  /* ----------------------------------------------------------- translate */
  function trCache() { var c = lsGet(K_TR, {}); return c && typeof c === 'object' ? c : {}; }
  function trSave(k, v) { var c = trCache(); c[k] = v; var ks = Object.keys(c); if (ks.length > 300) delete c[ks[0]]; lsSet(K_TR, c); }
  function translate(text, cb) {
    var key = LANG + '|' + text;
    var c = trCache();
    if (c[key]) { cb(c[key]); return; }
    fetch(WORKER + '/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        lang: LANG,
        site: 'mt',
        messages: [{
          role: 'user',
          content: 'Translate the message below into ' + (ASK[LANG] || 'English') +
            '. Output only the translation, with no explanation and no quotes.\n\n' + text
        }]
      })
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (j && j.ok && j.reply) { trSave(key, j.reply); cb(j.reply); }
      else cb(null);
    }).catch(function () { cb(null); });
  }

  /* ------------------------------------------------------------------ CSS */
  var CSS = [
    '[data-rl-root]{--rl-teal:#2A8C82;--rl-teal2:#38A39D;--rl-navy:#164E63;--rl-ink:#16202C;--rl-muted:#63728A;--rl-line:#E1EAEE;--rl-bg:#F4F8F9;--rl-ok:#127C5B;--rl-warn:#B4413A;--rl-amber:#9A6B12;font-size:15px;color:var(--rl-ink);line-height:1.5}',
    '[data-rl-root] *{box-sizing:border-box}',
    '[data-rl-root] button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}',
    '[data-rl-root] h2,[data-rl-root] h3,[data-rl-root] p{margin:0}',
    '[data-rl-root] input,[data-rl-root] select,[data-rl-root] textarea{font:inherit;color:inherit}',
    '.rl-wrap{max-width:960px;margin:0 auto;padding:18px 16px 40px}',
    '.rl-hd{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:14px}',
    '.rl-hd h2{font-size:24px;line-height:1.28;letter-spacing:-.01em}',
    '.rl-hd p{color:var(--rl-muted);font-size:13.5px;margin-top:6px;max-width:640px}',
    '.rl-lang{display:flex;align-items:center;gap:6px;font-size:12.5px;color:var(--rl-muted)}',
    '.rl-lang select{border:1px solid var(--rl-line);background:#fff;border-radius:10px;padding:6px 8px;font-size:12.5px}',
    '.rl-banner{display:flex;align-items:center;gap:8px;background:linear-gradient(96deg,#E8F6F3,#F2FBF9);border:1px solid #BFE6DF;color:#155E56;border-radius:14px;padding:11px 14px;font-size:13px;font-weight:700;margin-bottom:16px;line-height:1.4}',
    '.rl-modebar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;background:#fff;border:1px solid var(--rl-line);border-radius:12px;padding:9px 12px;margin-bottom:14px}',
    '.rl-modebar .sp{flex:1}',
    '.rl-modebar small{font-size:11px;color:var(--rl-muted);text-align:right}',
    '@media(max-width:600px){.rl-modebar small{flex:1 0 100%;text-align:left;margin-top:1px}}',
    '.rl-points{display:grid;grid-template-columns:1fr;gap:8px;margin:16px 0 20px}',
    '@media(min-width:720px){.rl-points{grid-template-columns:1fr 1fr}}',
    '.rl-point{display:flex;gap:9px;align-items:flex-start;background:#fff;border:1px solid var(--rl-line);border-radius:13px;padding:11px 13px;font-size:13.5px;color:#334155}',
    '.rl-point b{color:var(--rl-teal);flex:0 0 auto}',
    '.rl-grid{display:grid;grid-template-columns:1fr;gap:16px}',
    '@media(min-width:860px){.rl-grid{grid-template-columns:1.15fr .85fr}}',
    '.rl-card{background:#fff;border:1px solid var(--rl-line);border-radius:18px;padding:16px;box-shadow:0 4px 14px rgba(11,34,57,.05)}',
    '.rl-card h3{font-size:16px;display:flex;align-items:center;gap:8px;margin-bottom:4px}',
    '.rl-card .sub{color:var(--rl-muted);font-size:12.5px;margin-bottom:14px;line-height:1.45}',
    '.rl-f{display:block;margin-bottom:11px}',
    '.rl-f span{display:block;font-size:12px;font-weight:700;color:#475569;margin-bottom:5px}',
    '.rl-f input,.rl-f select{width:100%;border:1px solid #D6E3E8;border-radius:11px;padding:11px 12px;background:#FBFDFD;font-size:14px;min-height:44px}',
    '.rl-f input:focus,.rl-f select:focus{outline:2px solid #A9DCD4;border-color:var(--rl-teal2);background:#fff}',
    '.rl-f small{display:block;color:var(--rl-muted);font-size:11.5px;margin-top:5px}',
    '.rl-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
    '@media(max-width:430px){.rl-row{grid-template-columns:1fr}}',
    '.rl-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;background:var(--rl-teal);color:#fff;border-radius:12px;padding:12px 16px;font-weight:800;font-size:14px;min-height:46px;width:100%;transition:.15s}',
    '.rl-btn:hover{background:#227a71}',
    '.rl-btn.ghost{background:#fff;color:var(--rl-teal);border:1px solid #BFE6DF}',
    '.rl-btn.ghost:hover{background:#F0FAF8}',
    '.rl-btn.sm{width:auto;min-height:38px;padding:8px 12px;font-size:12.5px;border-radius:10px}',
    '.rl-btn.danger{background:#fff;color:var(--rl-warn);border:1px solid #EFC9C6}',
    '.rl-err{background:#FDEDEC;border:1px solid #F3C9C5;color:#9B2C25;border-radius:11px;padding:10px 12px;font-size:12.5px;margin-bottom:10px;font-weight:600}',
    '.rl-ok{background:#E9F8F1;border:1px solid #BEE7D5;color:#0E6B4E;border-radius:11px;padding:10px 12px;font-size:12.5px;margin-bottom:10px;font-weight:600}',
    '.rl-made{border:1px solid #BFE6DF;background:#F6FDFB;border-radius:14px;padding:14px;margin-top:4px}',
    '.rl-made h4{margin:0 0 10px;font-size:14px;color:#0E6B4E}',
    '.rl-code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:20px;font-weight:800;letter-spacing:.06em;color:var(--rl-navy);background:#fff;border:1px dashed #8CCFC4;border-radius:11px;padding:10px 12px;text-align:center;margin-bottom:12px;word-break:break-all}',
    '.rl-link{background:#fff;border:1px solid var(--rl-line);border-radius:11px;padding:9px 10px;margin-bottom:9px}',
    '.rl-link b{display:block;font-size:11.5px;color:var(--rl-muted);margin-bottom:3px}',
    '.rl-link .v{display:flex;gap:8px;align-items:center}',
    '.rl-link code{flex:1;min-width:0;font-family:ui-monospace,Menlo,monospace;font-size:11px;color:#0F172A;overflow-wrap:anywhere;word-break:break-all}',
    '.rl-link .acts{display:flex;gap:6px;flex-wrap:wrap;margin-top:7px}',
    '.rl-note{color:var(--rl-muted);font-size:11.5px;margin-top:4px;line-height:1.45}',
    '.rl-list{display:flex;flex-direction:column;gap:10px}',
    '.rl-item{border:1px solid var(--rl-line);border-radius:13px;padding:11px 12px;background:#fff}',
    '.rl-item .t{display:flex;justify-content:space-between;gap:8px;align-items:flex-start}',
    '.rl-item .t b{font-size:13.5px;line-height:1.35}',
    '.rl-item .c{font-family:ui-monospace,Menlo,monospace;font-size:11.5px;color:var(--rl-muted);margin-top:3px;word-break:break-all}',
    '.rl-item .acts{display:flex;gap:6px;flex-wrap:wrap;margin-top:9px}',
    '.rl-pill{display:inline-flex;align-items:center;gap:5px;border-radius:999px;padding:3px 9px;font-size:11px;font-weight:800;white-space:nowrap}',
    '.rl-pill.open{background:#E9F8F1;color:#0E6B4E}',
    '.rl-pill.closed{background:#EEF1F4;color:#64748B}',
    '.rl-empty{color:var(--rl-muted);font-size:12.5px;padding:8px 0}',
    '.rl-partner-cta{display:flex;align-items:center;gap:10px;margin:0 0 14px;background:linear-gradient(96deg,#E8F6F3,#F2FBF9);border:1px solid #BFE6DF;border-radius:14px;padding:12px 14px;text-decoration:none;color:#155E56}',
    '.rl-partner-cta .ic{font-size:20px}',
    '.rl-partner-cta div{flex:1;min-width:0}',
    '.rl-partner-cta b{display:block;font-size:14px}',
    '.rl-partner-cta small{display:block;font-size:11.5px;color:#3D7A72;margin-top:2px;line-height:1.4}',
    '.rl-partner-cta:hover{border-color:#8CCFC4}',
    /* 파트너 화면 본문(.pmain) 안에 들어갈 때는 카드 사이 간격(gap)이 이미 있어 바깥 여백을 없앱니다 */
    '.pmain>.rl-partner-cta{margin:0}',
    '.rl-foot{color:#7C8AA0;font-size:11.5px;margin-top:18px;line-height:1.5}',

    /* ---------------- chat overlay ---------------- */
    '.rl-ov{position:fixed;inset:0;z-index:9000;background:#F7FAFA;display:flex;flex-direction:column;overflow:hidden}',
    '@media(min-width:900px){.rl-ov{background:#E8EEF0;align-items:center}}',
    '.rl-shell{width:100%;height:100%;display:flex;flex-direction:column;background:#fff;min-height:0}',
    '@media(min-width:900px){.rl-shell{width:min(720px,92vw);height:min(92vh,900px);border-radius:18px;box-shadow:0 24px 60px rgba(11,34,57,.22);overflow:hidden;margin:auto}}',
    '.rl-top{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--rl-line);background:#fff;padding-top:calc(10px + env(safe-area-inset-top))}',
    '.rl-top .bk{width:38px;height:38px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:17px;color:#334155;background:#F1F5F7;flex:0 0 auto}',
    '.rl-top .ttl{flex:1;min-width:0}',
    '.rl-top .ttl b{display:block;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.rl-top .ttl small{display:block;font-size:11px;color:var(--rl-muted);font-family:ui-monospace,Menlo,monospace;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.rl-top select{border:1px solid var(--rl-line);border-radius:9px;padding:5px 6px;font-size:11.5px;background:#fff;max-width:96px}',
    '.rl-band{background:linear-gradient(96deg,#E8F6F3,#F2FBF9);border-bottom:1px solid #BFE6DF;color:#155E56;font-size:11.5px;font-weight:700;padding:8px 12px;text-align:center;line-height:1.4}',
    '.rl-sbar{display:flex;align-items:center;gap:8px;padding:7px 12px;border-bottom:1px solid var(--rl-line);background:#FBFDFD;flex-wrap:wrap}',
    '.rl-mode{display:inline-flex;align-items:center;gap:5px;font-size:10.5px;font-weight:800;border-radius:999px;padding:3px 8px;white-space:nowrap}',
    '.rl-mode.server{background:#E9F8F1;color:#0E6B4E}',
    '.rl-mode.local{background:#FDF3E3;color:var(--rl-amber)}',
    '.rl-sbar .sp{flex:1}',
    '.rl-sbar small{font-size:10.5px;color:var(--rl-muted)}',
    '.rl-sbar .rf{font-size:11.5px;font-weight:700;color:var(--rl-teal);background:#F1FAF8;border:1px solid #BFE6DF;border-radius:9px;padding:5px 9px}',
    '.rl-body{flex:1;min-height:0;overflow-y:auto;padding:14px 12px 8px;display:flex;flex-direction:column;gap:10px;background:#F7FAFA;-webkit-overflow-scrolling:touch}',
    '.rl-m{display:flex;flex-direction:column;max-width:86%}',
    '.rl-m.me{align-self:flex-end;align-items:flex-end}',
    '.rl-m .who{font-size:10.5px;color:var(--rl-muted);margin:0 4px 3px;font-weight:700}',
    '.rl-m .bub{background:#fff;border:1px solid var(--rl-line);border-radius:14px;border-top-left-radius:4px;padding:9px 12px;font-size:14px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word;box-shadow:0 1px 2px rgba(11,34,57,.04)}',
    '.rl-m.me .bub{background:var(--rl-teal);color:#fff;border-color:var(--rl-teal);border-top-left-radius:14px;border-top-right-radius:4px}',
    '.rl-m .meta{display:flex;gap:7px;align-items:center;margin:4px 4px 0;font-size:10.5px;color:#94A3B8}',
    '.rl-m .trbtn{font-size:10.5px;color:var(--rl-teal);font-weight:700;background:#F1FAF8;border:1px solid #CFEAE5;border-radius:999px;padding:2px 8px}',
    '.rl-m .trb{margin-top:5px;background:#F1FAF8;border:1px dashed #A9DCD4;border-radius:11px;padding:8px 11px;font-size:13px;color:#0F172A;white-space:pre-wrap;overflow-wrap:anywhere}',
    '.rl-m .trb em{display:block;font-size:10px;color:var(--rl-teal);font-style:normal;font-weight:800;margin-bottom:3px;letter-spacing:.02em}',
    '.rl-maskbadge{display:inline-block;font-size:9.5px;font-weight:800;background:#FDF3E3;color:var(--rl-amber);border-radius:999px;padding:1px 6px;margin-left:5px;vertical-align:1px}',
    '.rl-closednote{align-self:center;max-width:100%;background:#EEF1F4;color:#475569;border-radius:12px;padding:9px 13px;font-size:12px;text-align:center;line-height:1.5}',
    '.rl-warn{margin:0 12px 8px;background:#FFF8EC;border:1px solid #F0D8AC;border-radius:13px;padding:11px 12px}',
    '.rl-warn b{display:block;font-size:12.5px;color:#8A5B0B;margin-bottom:4px}',
    '.rl-warn p{font-size:12px;color:#7A5A1E;line-height:1.5}',
    '.rl-warn .pre{margin-top:8px;background:#fff;border:1px dashed #E0C48E;border-radius:9px;padding:8px 10px;font-size:13px;white-space:pre-wrap;overflow-wrap:anywhere;color:#111827}',
    '.rl-warn .hits{display:flex;gap:5px;flex-wrap:wrap;margin-top:6px}',
    '.rl-warn .hits span{font-size:10.5px;font-weight:800;background:#FDECC8;color:#7A5A1E;border-radius:999px;padding:2px 8px}',
    '.rl-warn .acts{display:flex;gap:8px;margin-top:10px}',
    '.rl-comp{border-top:1px solid var(--rl-line);background:#fff;padding:9px 12px calc(9px + env(safe-area-inset-bottom));display:flex;gap:8px;align-items:flex-end}',
    '.rl-comp textarea{flex:1;min-height:44px;max-height:120px;resize:none;border:1px solid #D6E3E8;border-radius:13px;padding:11px 12px;font-size:14px;line-height:1.4;background:#FBFDFD}',
    '.rl-comp textarea:focus{outline:2px solid #A9DCD4;border-color:var(--rl-teal2);background:#fff}',
    '.rl-comp .send{background:var(--rl-teal);color:#fff;border-radius:12px;padding:0 16px;height:44px;font-weight:800;font-size:13.5px;flex:0 0 auto}',
    '.rl-comp .send[disabled]{background:#C9D6DA;cursor:default}',
    '.rl-hint{font-size:10.5px;color:#94A3B8;padding:0 14px 8px;background:#fff;display:flex;justify-content:space-between;gap:8px}',
    '.rl-lock{display:flex;align-items:center;gap:7px;justify-content:center;padding:14px;background:#EEF1F4;color:#475569;font-size:12.5px;font-weight:700;border-top:1px solid var(--rl-line)}',
    '.rl-fatal{padding:26px 20px;text-align:center;max-width:420px;margin:auto}',
    '.rl-fatal .ic{font-size:34px}',
    '.rl-fatal h3{margin:10px 0 6px;font-size:16px}',
    '.rl-fatal p{color:var(--rl-muted);font-size:13px;line-height:1.55}',
    '.rl-fatal .rl-btn{margin-top:14px}'
  ].join('\n');

  function injectCSS() {
    if (document.getElementById('rlCss')) return;
    var st = document.createElement('style');
    st.id = 'rlCss';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  /* 사이트 자체 언어 버튼(☰·KO)을 누르면 이 모듈도 같이 따라갑니다.
     채팅 화면에서 직접 고른 언어(localStorage)가 있으면 그것을 우선합니다. */
  function syncLang() {
    try { if (localStorage.getItem(K_LANG)) return false; } catch (e) { /* ignore */ }
    var full = String(document.documentElement.lang || '');
    var d = IDX.hasOwnProperty(full) ? full : full.slice(0, 2).toLowerCase();
    if (!IDX.hasOwnProperty(d) || d === LANG) return false;
    LANG = d;
    return true;
  }
  function rerenderLanding() {
    var hosts = document.querySelectorAll('#view-relay');
    for (var i = 0; i < hosts.length; i++) {
      if (!hosts[i].querySelector('.rl-wrap')) continue;
      var made = hosts[i].querySelector('#rlMade');
      var keep = made ? made.innerHTML : '';
      hosts[i].innerHTML = landingHTML();
      var made2 = hosts[i].querySelector('#rlMade');
      if (made2 && keep) made2.innerHTML = keep;
    }
  }
  function onSiteLang() {
    if (!syncLang()) return;
    if (overlay) { overlay.innerHTML = chatHTML(); bindChat(); renderMsgs(false); }
    rerenderLanding();
    decoratePartner();          /* #partner 바로가기 문구도 현재 언어로 */
  }
  try {
    new MutationObserver(onSiteLang).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  } catch (e) { /* ignore */ }

  /* ------------------------------------------------------------ rendering */
  function langSelect(onchangeAttr) {
    return '<select data-rl="lang">' + LANGS.map(function (l) {
      return '<option value="' + l + '"' + (l === LANG ? ' selected' : '') + '>' + esc(LNAME[l]) + '</option>';
    }).join('') + '</select>';
  }

  function landingHTML() {
    var rooms = localRooms();
    var list = rooms.length ? rooms.map(function (r) {
      var open = r.status !== 'closed';
      return '<div class="rl-item">' +
        '<div class="t"><b>' + esc(r.title || r.room_code) + '</b>' +
        '<span class="rl-pill ' + (open ? 'open' : 'closed') + '">' + (open ? t('st.open') : t('st.closed')) + '</span></div>' +
        '<div class="c">' + esc(r.room_code) + ' · ' + esc(r.guest_label || '') + ' ↔ ' + esc(r.partner_label || '') + '</div>' +
        '<div class="acts">' +
        '<button type="button" class="rl-btn sm" data-rl="openView" data-code="' + esc(r.room_code) + '" data-role="guest">' + t('created.openGuest') + '</button>' +
        '<button type="button" class="rl-btn sm ghost" data-rl="openView" data-code="' + esc(r.room_code) + '" data-role="partner">' + t('created.openPartner') + '</button>' +
        '<button type="button" class="rl-btn sm ghost" data-rl="copy" data-copy="' + esc(guestLink(r.room_code)) + '">' + t('list.guestLink') + '</button>' +
        (open ? '<button type="button" class="rl-btn sm danger" data-rl="closeRoom" data-code="' + esc(r.room_code) + '">' + t('list.close') + '</button>' : '') +
        '</div></div>';
    }).join('') : '<p class="rl-empty">' + t('list.empty') + '</p>';

    return '' +
      '<div class="rl-wrap" data-rl-root>' +
      '<a class="rl-banner" href="/talk.html" style="text-decoration:none;background:linear-gradient(96deg,#0F4C5C,#17697A);border-color:#17697A;color:#fff;margin-bottom:12px;font-size:12.5px;padding:10px 14px;word-break:keep-all">' +
      '<span style="font-size:15px;flex:0 0 auto">🗨️</span><span style="flex:1;min-width:0">' + t('talk.promo') +
      ' <b style="white-space:nowrap;text-decoration:underline;text-underline-offset:2px">' + t('talk.open') + '</b></span></a>' +

      '<div class="rl-hd"><div>' +
      '<h2>💬 ' + t('hero.title') + '</h2>' +
      '<p>' + t('hero.sub') + '</p>' +
      '</div><div class="rl-lang">🌐 ' + t('chat.lang') + langSelect() + '</div></div>' +

      '<div class="rl-banner">' + t('banner') + '</div>' +

      '<div class="rl-modebar">' + modeBadge() + '<span class="sp"></span><small id="rlModeHint">' +
      (S.mode === 'server' ? t('mode.serverTip') : t('mode.localTip')) + '</small></div>' +

      '<div class="rl-points">' +
      ['point.1', 'point.2', 'point.3', 'point.4'].map(function (k, i) {
        return '<div class="rl-point"><b>' + (i + 1) + '</b><span>' + t(k) + '</span></div>';
      }).join('') +
      '</div>' +

      '<div class="rl-grid">' +
      /* create */
      '<div class="rl-card">' +
      '<h3>➕ ' + t('create.title') + '</h3>' +
      '<p class="sub">' + t('create.desc') + '</p>' +
      '<div id="rlErr"></div>' +
      '<form data-rl="createForm" autocomplete="off">' +
      '<label class="rl-f"><span>' + t('f.pin') + '</span>' +
      '<input type="password" name="pin" inputmode="text" placeholder="' + esc(t('f.pinPh')) + '" autocomplete="off" required>' +
      '<small>' + t('f.pinHint') + '</small></label>' +
      '<label class="rl-f"><span>' + t('f.title') + '</span>' +
      '<input type="text" name="title" maxlength="80" placeholder="' + esc(t('f.titlePh')) + '" required></label>' +
      '<div class="rl-row">' +
      '<label class="rl-f"><span>' + t('f.guest') + '</span>' +
      '<input type="text" name="guest_label" maxlength="40" placeholder="' + esc(t('f.guestPh')) + '"></label>' +
      '<label class="rl-f"><span>' + t('f.partner') + '</span>' +
      '<input type="text" name="partner_label" maxlength="40" placeholder="' + esc(t('f.partnerPh')) + '"></label>' +
      '</div>' +
      '<button type="submit" class="rl-btn">💬 ' + t('create.btn') + '</button>' +
      '</form>' +
      '<div id="rlMade"></div>' +
      '</div>' +

      /* join + list */
      '<div class="rl-card">' +
      '<h3>🔑 ' + t('join.title') + '</h3>' +
      '<p class="sub">' + t('join.desc') + '</p>' +
      '<div id="rlJoinErr"></div>' +
      '<form data-rl="joinForm" autocomplete="off">' +
      '<label class="rl-f"><span>' + t('join.code') + '</span>' +
      '<input type="text" name="code" maxlength="22" placeholder="MT-261206-AB12" autocapitalize="characters" spellcheck="false" required></label>' +
      '<div class="rl-row">' +
      '<label class="rl-f"><span>' + t('join.role') + '</span>' +
      '<select name="role"><option value="guest">' + t('join.roleGuest') + '</option><option value="partner">' + t('join.rolePartner') + '</option></select></label>' +
      '<label class="rl-f"><span>' + t('f.ppin') + '</span>' +
      '<input type="password" name="pin" maxlength="20" placeholder="' + esc(t('chat.pinAsk')) + '" autocomplete="off"></label>' +
      '</div>' +
      '<button type="submit" class="rl-btn ghost">' + t('join.btn') + '</button>' +
      '</form>' +
      '<p class="rl-note" style="margin-top:16px;font-size:12px;font-weight:800;color:#475569">' + t('list.title') + '</p>' +
      '<div class="rl-list" style="margin-top:8px" id="rlRoomList">' + list + '</div>' +
      '</div>' +
      '</div>' +

      '<p class="rl-foot">🏢 MEMBERS Tour · ' + t('admin.note') + '<br>Tel 070-7547-5947 · memberstour@kakao.com</p>' +
      '</div>';
  }

  function modeBadge() {
    var server = S.mode === 'server';
    return '<span class="rl-mode ' + (server ? 'server' : 'local') + '" id="rlModeBadge" title="' + esc(server ? t('mode.serverTip') : t('mode.localTip')) + '">' +
      (server ? '● ' + t('mode.server') : '○ ' + t('mode.local')) + '</span>';
  }
  function refreshModeBadge() {
    var b = document.getElementById('rlModeBadge');
    if (!b) return;
    var server = S.mode === 'server';
    b.className = 'rl-mode ' + (server ? 'server' : 'local');
    b.textContent = server ? '● ' + t('mode.server') : '○ ' + t('mode.local');
    b.title = server ? t('mode.serverTip') : t('mode.localTip');
    var h = document.getElementById('rlModeHint');
    if (h) h.textContent = server ? t('mode.serverTip') : t('mode.localTip');
  }

  function setErr(id, msg) {
    var el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = msg ? '<div class="rl-err">' + esc(msg) + '</div>' : '';
    if (msg) { try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { /* ignore */ } }
  }

  function mount(el) {
    injectCSS();
    if (!el) return;
    syncLang();
    el.innerHTML = landingHTML();
    bindLanding(el);
    if (!S.checked) {
      serverProbe().then(function () { refreshModeBadge(); });
    } else refreshModeBadge();
  }

  function bindLanding(el) {
    /* 폼·버튼은 document 위임 한 곳에서 처리 (data-rl) */
  }

  /* -------------------------------------------------------------- actions */
  function makeRoom(formEl) {
    var d = formEl;
    var pin = String(d.pin.value || '').trim().toUpperCase();
    var title = String(d.title.value || '').trim();
    var gl = String(d.guest_label.value || '').trim();
    var pl = String(d.partner_label.value || '').trim();
    if (pin !== HQ_PIN && !isAdminPin(pin)) { setErr('rlErr', t('err.pin')); return; }
    if (!title) { setErr('rlErr', t('err.title')); return; }
    if (scanContact(gl).length || scanContact(pl).length || scanContact(title).length) { setErr('rlErr', t('err.contact')); return; }
    setErr('rlErr', '');
    var row = {
      room_code: roomCode(),
      title: title,
      guest_label: gl || '',
      partner_label: pl || '',
      status: 'open',
      partner_pin: randPin(),
      created_at: nowISO()
    };
    saveLocalRoom(row);
    var show = function (serverOk) {
      document.getElementById('rlMade').innerHTML = madeHTML(row, serverOk);
      var list = document.getElementById('rlRoomList');
      if (list) list.innerHTML = landingListHTML();
      try { document.getElementById('rlMade').scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { /* ignore */ }
    };
    if (S.mode === 'server') {
      createRoomServer(row).then(function (r) { show(r.ok); });
    } else {
      show(false);
    }
  }

  function landingListHTML() {
    var rooms = localRooms();
    if (!rooms.length) return '<p class="rl-empty">' + t('list.empty') + '</p>';
    return rooms.map(function (r) {
      var open = r.status !== 'closed';
      return '<div class="rl-item">' +
        '<div class="t"><b>' + esc(r.title || r.room_code) + '</b>' +
        '<span class="rl-pill ' + (open ? 'open' : 'closed') + '">' + (open ? t('st.open') : t('st.closed')) + '</span></div>' +
        '<div class="c">' + esc(r.room_code) + ' · ' + esc(r.guest_label || '') + ' ↔ ' + esc(r.partner_label || '') + '</div>' +
        '<div class="acts">' +
        '<button type="button" class="rl-btn sm" data-rl="openView" data-code="' + esc(r.room_code) + '" data-role="guest">' + t('created.openGuest') + '</button>' +
        '<button type="button" class="rl-btn sm ghost" data-rl="openView" data-code="' + esc(r.room_code) + '" data-role="partner">' + t('created.openPartner') + '</button>' +
        '<button type="button" class="rl-btn sm ghost" data-rl="copy" data-copy="' + esc(guestLink(r.room_code)) + '">' + t('list.guestLink') + '</button>' +
        (open ? '<button type="button" class="rl-btn sm danger" data-rl="closeRoom" data-code="' + esc(r.room_code) + '">' + t('list.close') + '</button>' : '') +
        '</div></div>';
    }).join('');
  }

  function madeHTML(row, serverOk) {
    var g = guestLink(row.room_code), p = partnerLink(row.room_code, row.partner_pin);
    return '<div class="rl-made">' +
      '<h4>✅ ' + t('created.title') + '</h4>' +
      '<div class="rl-code">' + esc(row.room_code) + '</div>' +
      '<div class="rl-link"><b>' + t('created.guestLink') + '</b><div class="v"><code>' + esc(g) + '</code></div>' +
      '<div class="acts"><button type="button" class="rl-btn sm" data-rl="copy" data-copy="' + esc(g) + '">' + t('created.copy') + '</button>' +
      '<button type="button" class="rl-btn sm ghost" data-rl="openView" data-code="' + esc(row.room_code) + '" data-role="guest">' + t('created.openGuest') + '</button></div>' +
      '<p class="rl-note">' + t('created.guestHint') + '</p></div>' +
      '<div class="rl-link"><b>' + t('created.partnerLink') + '</b><div class="v"><code>' + esc(p) + '</code></div>' +
      '<div class="acts"><button type="button" class="rl-btn sm" data-rl="copy" data-copy="' + esc(p) + '">' + t('created.copy') + '</button>' +
      '<button type="button" class="rl-btn sm ghost" data-rl="openView" data-code="' + esc(row.room_code) + '" data-role="partner">' + t('created.openPartner') + '</button></div>' +
      '<p class="rl-note">' + t('created.partnerHint') + ' · PIN <b>' + esc(row.partner_pin) + '</b></p></div>' +
      (!serverOk ? '<p class="rl-note" style="margin-top:8px">⚠ ' + t('err.demoRoom') + '</p>' : '') +
      '</div>';
  }

  function joinRoom(formEl) {
    var code = String(formEl.code.value || '').trim().toUpperCase();
    var role = formEl.role.value === 'partner' ? 'partner' : 'guest';
    var pin = String(formEl.pin.value || '').trim();
    if (!code) { setErr('rlJoinErr', t('err.code')); return; }
    setErr('rlJoinErr', '');
    fetchRoom(code).then(function (room) {
      if (!room) { setErr('rlJoinErr', t('err.notfound')); return; }
      if (role === 'partner') {
        var okPin = String(room.partner_pin || '');
        if (!pin || (pin !== okPin && pin.toUpperCase() !== HQ_PIN && !isAdminPin(pin))) {
          setErr('rlJoinErr', t('err.pinRoom')); return;
        }
      }
      openChat(room, role, pin);
    });
  }

  function copyText(txt) {
    var done = function () { toastMini(t('created.copied')); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(done).catch(function () { fallbackCopy(txt, done); });
    } else fallbackCopy(txt, done);
  }
  function fallbackCopy(txt, done) {
    try {
      var ta = document.createElement('textarea');
      ta.value = txt;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      if (ok) done(); else alert(t('copy.fail') + '\n\n' + txt);
    } catch (e) { alert(t('copy.fail') + '\n\n' + txt); }
  }
  function toastMini(msg) {
    var el = document.createElement('div');
    el.textContent = msg;
    el.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:#164E63;color:#fff;' +
      'padding:10px 16px;border-radius:11px;font-size:13px;font-weight:700;z-index:9500;box-shadow:0 8px 24px rgba(11,34,57,.25)';
    document.body.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 1600);
  }

  /* ----------------------------------------------------------- chat screen */
  var overlay = null;

  function openChat(room, role, pin) {
    injectCSS();
    S.room = room;
    S.role = role === 'partner' ? 'partner' : 'guest';
    S.pin = pin || '';
    S.msgs = [];
    S.tr = {};
    S.pending = null;
    S.warn = '';
    if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
    overlay = document.createElement('div');
    overlay.className = 'rl-ov';
    overlay.setAttribute('data-rl-root', '');
    overlay.setAttribute('id', 'rlOverlay');
    document.body.appendChild(overlay);
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    overlay.innerHTML = chatHTML();
    bindChat();
    refreshMsgs(true);
    startPoll();
  }

  function closeChat() {
    stopPoll();
    if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
    overlay = null;
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    S.room = null;
    S.pending = null;
    /* 주소에서 chat·role·pin 만 제거 */
    try {
      var q = location.search.replace(/^\?/, '').split('&').filter(function (x) {
        return x && !/^(chat|role|pin|relay_sb)=/.test(x);
      });
      var url = location.pathname + (q.length ? '?' + q.join('&') : '') + (location.hash || '');
      history.replaceState(null, '', url);
    } catch (e) { /* ignore */ }
  }

  function roomClosed() { return !!S.room && S.room.status === 'closed'; }
  function otherLabel() {
    if (!S.room) return '';
    if (S.role === 'guest') return S.room.partner_label || t('chat.role.partner');
    return S.room.guest_label || t('chat.role.guest');
  }
  function myLabel() {
    if (!S.room) return '';
    if (S.role === 'guest') return S.room.guest_label || t('chat.role.guest');
    return S.room.partner_label || t('chat.role.partner');
  }

  function chatHTML() {
    var r = S.room || {};
    var closed = r.status === 'closed';
    return '' +
      '<div class="rl-shell">' +
      '<div class="rl-top">' +
      '<button type="button" class="bk" data-rl="exit" aria-label="' + esc(t('chat.back')) + '">←</button>' +
      '<div class="ttl"><b>' + esc(r.title || t('brand')) + '</b><small>' + esc(r.room_code || '') + ' · ' + esc(myLabel()) + '</small></div>' +
      '<select data-rl="lang" aria-label="' + esc(t('chat.lang')) + '">' + LANGS.map(function (l) {
        return '<option value="' + l + '"' + (l === LANG ? ' selected' : '') + '>' + esc(LNAME[l]) + '</option>';
      }).join('') + '</select>' +
      (S.role === 'partner' && !closed ? '<button type="button" class="rl-btn sm danger" data-rl="closeRoom" data-code="' + esc(r.room_code || '') + '">' + t('chat.close') + '</button>' : '') +
      '</div>' +
      '<div class="rl-band">' + t('banner') + '</div>' +
      '<div class="rl-sbar">' +
      '<span class="rl-mode ' + (S.mode === 'server' ? 'server' : 'local') + '" title="' + esc(S.mode === 'server' ? '' : t('mode.localTip')) + '">' +
      (S.mode === 'server' ? '● ' + t('mode.server') : '○ ' + t('mode.local')) + '</span>' +
      '<small>' + t('chat.auto') + '</small><span class="sp"></span>' +
      '<button type="button" class="rf" data-rl="refresh">↻ ' + t('chat.refresh') + '</button>' +
      '</div>' +
      '<div class="rl-body" id="rlBody"></div>' +
      '<div id="rlWarnBox"></div>' +
      (closed
        ? '<div class="rl-lock">🔒 ' + t('chat.phClosed') + '</div>'
        : '<form class="rl-comp" data-rl="sendForm" autocomplete="off">' +
          '<textarea data-rl="input" rows="1" placeholder="' + esc(t('chat.ph')) + '" maxlength="1500"></textarea>' +
          '<button type="submit" class="send" data-rl="sendBtn">' + t('chat.send') + '</button>' +
          '</form>' +
          '<div class="rl-hint"><span>🔒 ' + t('mask.hint') + '</span><span>' + t('hint.enter') + '</span></div>') +
      '</div>';
  }

  function msgHTML(m, i) {
    var mine = m.sender_role === S.role;
    var body = maskContact(m.body || '');
    var masked = /\*\*\*/.test(body) || scanContact(m.body || '').length > 0;
    var trk = LANG + '|' + body;
    var tr = S.tr[trk] || trCache()[trk];
    return '<div class="rl-m ' + (mine ? 'me' : '') + '">' +
      '<div class="who">' + esc(mine ? t('chat.you') : otherLabel()) + '</div>' +
      '<div class="bub">' + esc(body) + '</div>' +
      (tr ? '<div class="trb"><em>🌐 ' + esc(t('chat.translated')) + ' · ' + esc(LNAME[LANG]) + '</em>' + esc(maskContact(tr)) + '</div>' : '') +
      '<div class="meta"><span>' + esc(fmtTime(m.created_at)) + '</span>' +
      (masked ? '<span class="rl-maskbadge">' + t('mask.badge') + '</span>' : '') +
      (tr ? '' : '<button type="button" class="trbtn" data-rl="tr" data-i="' + i + '">🌐 ' + t('chat.translate') + '</button>') +
      '</div></div>';
  }

  function renderMsgs(scroll) {
    var b = document.getElementById('rlBody');
    if (!b) return;
    var h = '';
    if (!S.msgs.length) h = '<p class="rl-empty" style="text-align:center;margin:auto">' + t('chat.empty') + '</p>';
    else h = S.msgs.map(msgHTML).join('');
    if (roomClosed()) h += '<div class="rl-closednote">🔒 ' + t('chat.closedNotice') + '</div>';
    b.innerHTML = h;
    if (scroll !== false) b.scrollTop = b.scrollHeight;
  }

  function refreshMsgs(first) {
    if (!S.room) return;
    var code = S.room.room_code;
    fetchRoom(code).then(function (room) {
      if (room && overlay) {
        var wasClosed = S.room.status === 'closed';
        S.room = room;
        if (!wasClosed && room.status === 'closed') {
          overlay.innerHTML = chatHTML();
          bindChat();
          renderMsgs();
        }
      }
      return fetchMsgs(code);
    }).then(function (list) {
      if (!overlay || !list) return;
      var changed = list.length !== S.msgs.length ||
        (list.length && String(list[list.length - 1].id || list[list.length - 1].created_at) !== String(S.msgs[S.msgs.length - 1].id || S.msgs[S.msgs.length - 1].created_at));
      S.msgs = list;
      if (changed || first) renderMsgs();
    });
  }

  function startPoll() {
    stopPoll();
    S.timer = setInterval(function () {
      if (!overlay) { stopPoll(); return; }
      if (document.hidden) return;
      refreshMsgs(false);
    }, 5000);
  }
  function stopPoll() { if (S.timer) { clearInterval(S.timer); S.timer = 0; } }

  function bindChat() {
    var ta = overlay && overlay.querySelector('[data-rl="input"]');
    if (ta) {
      ta.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
          e.preventDefault();
          submitMsg();
        }
      });
      try { ta.focus(); } catch (e) { /* ignore */ }
    }
  }

  function showWarn(hits, masked, raw) {
    var box = document.createElement('div');
    box.className = 'rl-warn';
    var kinds = {};
    hits.forEach(function (h) { kinds[h.kind] = 1; });
    var kindTxt = Object.keys(kinds).map(function (k) {
      return t(k === 'phone' ? 'mask.k.phone' : k === 'email' ? 'mask.k.email' : 'mask.k.handle');
    });
    box.innerHTML = '<b>🔒 ' + t('mask.title') + '</b>' +
      '<p>' + t('mask.warn') + '</p>' +
      '<div class="hits">' + kindTxt.map(function (k) { return '<span>' + esc(k) + '</span>'; }).join('') + '</div>' +
      '<div class="pre">' + esc(masked) + '</div>' +
      '<div class="acts">' +
      '<button type="button" class="rl-btn sm" data-rl="maskSend">' + t('mask.sendMasked') + '</button>' +
      '<button type="button" class="rl-btn sm ghost" data-rl="maskEdit">' + t('mask.edit') + '</button>' +
      '</div>';
    var host = document.getElementById('rlWarnBox');
    if (host) { host.innerHTML = ''; host.appendChild(box); }
    S.pending = { raw: raw, masked: masked };
  }
  function clearWarn() {
    var host = document.getElementById('rlWarnBox');
    if (host) host.innerHTML = '';
    S.pending = null;
  }

  function submitMsg(forceMasked) {
    if (!S.room || roomClosed()) return;
    var ta = overlay && overlay.querySelector('[data-rl="input"]');
    if (!ta) return;
    var raw = String(ta.value || '').trim();
    if (!raw) return;
    var hits = scanContact(raw);
    if (hits.length && !forceMasked) {
      showWarn(hits, maskContact(raw), raw);
      return;
    }
    var body = forceMasked && S.pending ? S.pending.masked : maskContact(raw);
    if (forceMasked) clearWarn();
    ta.value = '';
    var row = {
      room_code: S.room.room_code,
      sender_role: S.role,
      sender_name: myLabel(),
      body: body,
      created_at: nowISO()
    };
    if (S.mode === 'server') {
      postMsg(row).then(function (r) {
        if (!r.ok) {
          if (r.status === 0) { pushLocalMsg(S.room.room_code, row); renderMsgs(); }
          else { toastMini(t('err.send')); }
          return;
        }
        refreshMsgs(true);
      });
    } else {
      pushLocalMsg(S.room.room_code, row);
      S.msgs = localMsgs(S.room.room_code);
      renderMsgs();
    }
  }

  function doTranslate(i) {
    var m = S.msgs[i];
    if (!m) return;
    var body = maskContact(m.body || '');
    var key = LANG + '|' + body;
    S.tr[key] = '…';
    renderMsgs(false);
    translate(body, function (out) {
      if (!out) { delete S.tr[key]; renderMsgs(false); toastMini(t('chat.translateFail')); return; }
      S.tr[key] = out;
      renderMsgs(false);
    });
  }

  function askClose(code) {
    if (!overlay && !code) return;
    var pin = window.prompt(t('chat.pinAsk'), S.role === 'partner' ? (S.pin || '') : '');
    if (pin == null) return;
    var p = String(pin).trim();
    var room = S.room && S.room.room_code === code ? S.room : localRooms().filter(function (x) { return x.room_code === code; })[0];
    var okPin = room ? String(room.partner_pin || '') : '';
    if (!(p && (p === okPin || p.toUpperCase() === HQ_PIN || isAdminPin(p)))) {
      window.alert(t('err.pin'));
      return;
    }
    if (!window.confirm(t('chat.closeAsk'))) return;
    var fin = function () {
      patchLocalRoom(code, { status: 'closed' });
      if (S.room && S.room.room_code === code) {
        S.room.status = 'closed';
        if (overlay) { overlay.innerHTML = chatHTML(); bindChat(); renderMsgs(); toastMini(t('chat.closeDone')); }
      }
      var list = document.getElementById('rlRoomList');
      if (list) list.innerHTML = landingListHTML();
      var made = document.getElementById('rlMade');
      if (made) made.innerHTML = '';
    };
    if (S.mode === 'server') {
      closeRoomServer(code).then(function (r) { if (r.ok) fin(); else window.alert(t('err.close')); });
    } else fin();
  }

  /* #partner 화면 위에 '안심 중계 채팅' 바로가기 한 줄
     · 코드 입력 전 잠금 화면에는 띄우지 않고, 열린 파트너 화면의 본문 첫머리에만 둡니다.
     · 이 화면에서는 mount() 가 돌지 않으므로 스타일시트를 여기서 직접 넣습니다
       (예전에는 #relay 를 거치지 않고 #partner 로 바로 들어오면 CSS 가 없어
        안내 문구가 스타일 없이 날것으로 노출됐습니다). */
  function partnerCtaHtml() {
    return '<span class="ic">💬</span><div><b>' + esc(t('brand')) + '</b><small>' + esc(t('cta.partner')) + '</small></div><span aria-hidden="true">›</span>';
  }
  function decoratePartner() {
    var host = document.getElementById('view-partner');
    if (!host || host.hidden || !host.firstElementChild) return;
    var a = host.querySelector('.rl-partner-cta');
    if (host.querySelector('.pgate')) { if (a && a.parentNode) a.parentNode.removeChild(a); return; }
    injectCSS();
    syncLang();                 /* 사이트 언어 버튼을 따라갑니다 */
    if (!a) {
      a = document.createElement('a');
      a.className = 'rl-partner-cta';
      a.href = '#relay';
      a.setAttribute('data-relay-cta', '1');
    }
    if (a.getAttribute('data-lang') !== LANG || !a.firstChild) {
      a.innerHTML = partnerCtaHtml();
      a.setAttribute('data-lang', LANG);
    }
    var main = host.querySelector('.pwrap .pmain') || host;
    if (a.parentNode !== main || main.firstElementChild !== a) main.insertBefore(a, main.firstElementChild);
  }
  try {
    var pv = document.getElementById('view-partner');
    if (pv) new MutationObserver(function () { decoratePartner(); }).observe(pv, { childList: true });
    window.addEventListener('hashchange', function () { setTimeout(decoratePartner, 30); });
  } catch (e) { /* ignore */ }

  /* ------------------------------------------------------ global delegation */
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-rl]') : null;
    if (!el) return;
    var act = el.getAttribute('data-rl');
    if (act === 'copy') { e.preventDefault(); copyText(el.getAttribute('data-copy') || ''); return; }
    if (act === 'openView') {
      e.preventDefault();
      var code = el.getAttribute('data-code') || '';
      var role = el.getAttribute('data-role') || 'guest';
      var room = localRooms().filter(function (x) { return x.room_code === code; })[0];
      if (!room) { fetchRoom(code).then(function (r) { if (r) openChat(r, role, role === 'partner' ? (r.partner_pin || '') : ''); }); return; }
      openChat(room, role, role === 'partner' ? (room.partner_pin || '') : '');
      return;
    }
    if (act === 'closeRoom') { e.preventDefault(); askClose(el.getAttribute('data-code') || ''); return; }
    if (act === 'exit') { e.preventDefault(); closeChat(); return; }
    if (act === 'refresh') { e.preventDefault(); refreshMsgs(true); return; }
    if (act === 'tr') { e.preventDefault(); doTranslate(Number(el.getAttribute('data-i')) || 0); return; }
    if (act === 'maskSend') { e.preventDefault(); submitMsg(true); return; }
    if (act === 'maskEdit') {
      e.preventDefault();
      var ta = overlay && overlay.querySelector('[data-rl="input"]');
      if (ta) { ta.focus(); ta.select(); }
      clearWarn();
      return;
    }
  }, true);

  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (!f || !f.getAttribute) return;
    var kind = f.getAttribute('data-rl');
    if (kind === 'createForm') { e.preventDefault(); makeRoom(f); return; }
    if (kind === 'joinForm') { e.preventDefault(); joinRoom(f); return; }
    if (kind === 'sendForm') { e.preventDefault(); submitMsg(false); return; }
  }, true);

  document.addEventListener('change', function (e) {
    var el = e.target;
    if (!el || !el.getAttribute || el.getAttribute('data-rl') !== 'lang') return;
    var v = el.value;
    if (!IDX.hasOwnProperty(v)) return;
    LANG = v;
    try { localStorage.setItem(K_LANG, v); } catch (e2) { /* ignore */ }
    if (overlay) { overlay.innerHTML = chatHTML(); bindChat(); renderMsgs(false); }
    else { rerenderLanding(); }
  }, true);

  /* 다른 탭에서 메시지가 들어오면(로컬 데모) 바로 반영 */
  window.addEventListener('storage', function (e) {
    if (!e || e.key !== K_MSGS || !S.room) return;
    if (S.mode !== 'local') return;
    S.msgs = localMsgs(S.room.room_code);
    renderMsgs();
  });

  /* ------------------------------------------------------------ deep links */
  function boot() {
    if (S.booted) return;
    S.booted = true;
    var q = qs('chat');
    if (!q) return;
    var code = String(q).trim().toUpperCase();
    var role = (qs('role') || 'guest').toLowerCase() === 'partner' ? 'partner' : 'guest';
    var pin = qs('pin') || '';
    var host = document.createElement('div');
    host.setAttribute('data-rl-root', '');
    host.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#F7FAFA;display:flex;align-items:center;justify-content:center;color:#164E63;font-weight:700';
    host.textContent = '💬 ' + t('brand') + ' …';
    document.body.appendChild(host);
    serverProbe().then(function () { return fetchRoom(code); }).then(function (room) {
      if (host.parentNode) host.parentNode.removeChild(host);
      if (!room) { fatal(t('err.notfound'), code); return; }
      if (role === 'partner') {
        var okPin = String(room.partner_pin || '');
        if (!(pin && (pin === okPin || String(pin).toUpperCase() === HQ_PIN || isAdminPin(pin)))) {
          fatal(t('err.pinRoom'), code);
          return;
        }
      }
      openChat(room, role, pin);
    });
  }

  function fatal(msg, code) {
    injectCSS();
    var r = document.createElement('div');
    r.className = 'rl-ov';
    r.setAttribute('data-rl-root', '');
    r.innerHTML = '<div class="rl-shell"><div class="rl-top"><button type="button" class="bk" data-rl="exit">←</button>' +
      '<div class="ttl"><b>' + esc(t('brand')) + '</b><small>' + esc(code || '') + '</small></div></div>' +
      '<div class="rl-fatal"><div class="ic">🔒</div><h3>' + esc(msg) + '</h3>' +
      '<p>' + esc(t('chat.closedNotice')) + '</p>' +
      '<button type="button" class="rl-btn" data-rl="exit">' + t('common.close') + '</button></div></div>';
    document.body.appendChild(r);
    overlay = r;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
  }

  /* 앱 라우터가 먼저 #relay 탭을 열어 둔 경우(스크립트 로드 순서) 직접 한 번 그립니다 */
  function selfMount() {
    decoratePartner();
    if (qs('chat')) return;
    var el = document.getElementById('view-relay');
    if (!el) return;
    if (String(location.hash || '').indexOf('#relay') !== 0) return;
    if (el.querySelector('.rl-wrap')) return;
    mount(el);
  }
  window.addEventListener('hashchange', function () {
    if (String(location.hash || '').indexOf('#relay') === 0) setTimeout(selfMount, 0);
  });
  window.addEventListener('popstate', function () { setTimeout(selfMount, 0); });

  function onReady() {
    selfMount();
    boot();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', onReady);
  else onReady();
  setTimeout(selfMount, 60);
  setTimeout(selfMount, 600);

  /* --------------------------------------------------------------- export */
  window.RELAYCHAT = {
    v: V,
    i18n: I,
    lang: function () { return LANG; },
    mask: maskContact,
    scan: scanContact,
    mount: mount,
    open: openChat,
    close: closeChat,
    state: S,
    links: function (room) {
      return { guest: guestLink(room.room_code), partner: partnerLink(room.room_code, room.partner_pin) };
    }
  };
})();
