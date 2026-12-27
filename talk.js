/*
  MEMBERS Tour / MAN TO MAN Korea — proprietary file: talk.js
  © 2026 MAN TO MAN Korea · MEMBERS Tour. All rights reserved.
  Unauthorized reproduction, distribution or automated collection is prohibited.
  https://memberstourkorea.com/rights.html · https://mantomankorea.com/rights.html

  Mtalk — 멤버스투어 B2B · 맨투맨 B2C 전용 메신저
  · 방 코드 초대 / 로그인 없는 입장 / 13개 국어 UI + 지니 워커 번역
  · Supabase(talk_rooms·talk_messages) 실시간, SQL 전에는 로컬 체험 모드
    (localStorage + BroadcastChannel 로 같은 브라우저 탭끼리 즉시 동기화)
  v20261226a — Phase ④ 🎤 음성 입력(마이크) · 🔊 읽어주기(TTS, 번역문 우선)
  v20261227a — 🔒 비로그인(anon) 방문자에게 대화방 목록·실명·예약번호 노출 차단
               (로그인 또는 방 코드·초대 링크 입장 시에만 목록 확인 · 공개 카드 예약번호/실명 마스킹)
*/
(function () {
  'use strict';
  var V = '20261227a';
  if (window.TALK && window.TALK.v === V) return;

  /* ---------------------------------------------------------------- site */
  var SITE = ((document.documentElement.getAttribute('data-site') || (document.body && document.body.getAttribute('data-site'))) === 'mm') ? 'mm' : 'mt';
  var IS_MM = SITE === 'mm';

  /* ---------------------------------------------------------------- i18n */
  var LANGS = ['ko', 'en', 'zh', 'ja', 'ru', 'es', 'vi', 'th', 'id', 'zh-TW', 'fr', 'ar', 'hi'];
  var LNAME = {
    ko: '한국어', en: 'English', zh: '中文', ja: '日本語', ru: 'Русский', es: 'Español',
    vi: 'Tiếng Việt', th: 'ไทย', id: 'Bahasa Indonesia', 'zh-TW': '繁體中文',
    fr: 'Français', ar: 'العربية', hi: 'हिन्दी'
  };
  var LOCALE = {
    ko: 'ko-KR', en: 'en-US', zh: 'zh-CN', ja: 'ja-JP', ru: 'ru-RU', es: 'es-ES',
    vi: 'vi-VN', th: 'th-TH', id: 'id-ID', 'zh-TW': 'zh-TW', fr: 'fr-FR', ar: 'ar-SA', hi: 'hi-IN'
  };
  var ASK = {
    ko: 'Korean', en: 'English', zh: 'Simplified Chinese', ja: 'Japanese', ru: 'Russian',
    es: 'Spanish', vi: 'Vietnamese', th: 'Thai', id: 'Indonesian',
    'zh-TW': 'Traditional Chinese (Taiwan)', fr: 'French', ar: 'Arabic', hi: 'Hindi'
  };

  /* 키 하나에 13개 언어 — ko · en · zh · ja · ru · es · vi · th · id · zh-TW · fr · ar · hi */
  var D = {
    'tag.mt': ['본사 · 파트너 · 랜드사 전용', 'For head office, partners & land operators', '总部 · 合作伙伴 · 地接社专用', '本社・パートナー・ランド社専用', 'Для офиса, партнёров и наземных операторов', 'Para oficina central, socios y operadores locales', 'Dành cho trụ sở, đối tác và nhà điều hành địa phương', 'สำหรับสำนักงานใหญ่ พาร์ทเนอร์ และแลนด์', 'Untuk kantor pusat, mitra & operator lokal', '總部 · 合作夥伴 · 地接社專用', 'Pour le siège, les partenaires et les réceptifs', 'للمقر والشركاء ومنظمي الرحلات المحليين', 'मुख्यालय, पार्टनर और स्थानीय ऑपरेटर के लिए'],
    'tag.mm': ['손님 · 가이드 · 인솔자', 'Guests, guides & tour leaders', '游客 · 导游 · 领队', 'お客様・ガイド・添乗員', 'Гости, гиды и сопровождающие', 'Clientes, guías y jefes de grupo', 'Khách, hướng dẫn viên và trưởng đoàn', 'ผู้เข้าพัก ไกด์ และหัวหน้าทัวร์', 'Tamu, pemandu & ketua rombongan', '旅客 · 導遊 · 領隊', 'Clients, guides et accompagnateurs', 'الضيوف والمرشدون وقادة المجموعات', 'गेस्ट, गाइड और टूर लीडर'],

    'hero.mt.title': ['파트너와 랜드사가 바로 통하는 곳', 'Where partners and land operators talk directly', '合作伙伴与地接社直接沟通的地方', 'パートナーとランド社が直接つながる場所', 'Где партнёры и наземные операторы говорят напрямую', 'Donde socios y operadores hablan directamente', 'Nơi đối tác và nhà điều hành trao đổi trực tiếp', 'ที่ที่พาร์ทเนอร์และแลนด์คุยกันได้ทันที', 'Tempat mitra dan operator lokal bicara langsung', '合作夥伴與地接社直接溝通的地方', 'Là où partenaires et réceptifs échangent directement', 'حيث يتحدث الشركاء ومنظمو الرحلات مباشرة', 'जहाँ पार्टनर और स्थानीय ऑपरेटर सीधे बात करते हैं'],
    'hero.mt.sub': ['방 코드 하나로 초대하고 13개 국어로 주고받습니다. 안심 중계 모드에서는 연락처가 자동으로 가려집니다.', 'Invite with one room code and talk in 13 languages. In relay mode, contact details are masked automatically.', '用一个房间代码邀请，13种语言自动翻译。安心中转模式下联系方式自动隐藏。', 'ルームコード1つで招待し、13言語でやり取り。安心中継モードでは連絡先が自動で伏せられます。', 'Приглашайте по коду комнаты и общайтесь на 13 языках. В режиме защиты контакты скрываются автоматически.', 'Invita con un código y habla en 13 idiomas. En modo seguro los contactos se ocultan automáticamente.', 'Mời bằng một mã phòng và trò chuyện bằng 13 ngôn ngữ. Chế độ an toàn tự ẩn thông tin liên hệ.', 'เชิญด้วยรหัสห้องเดียว พูดคุยได้ 13 ภาษา โหมดปลอดภัยซ่อนข้อมูลติดต่ออัตโนมัติ', 'Undang dengan satu kode ruang dan bicara dalam 13 bahasa. Mode aman menyembunyikan kontak otomatis.', '用一個房間代碼邀請，13種語言自動翻譯。安心中繼模式下聯絡資訊自動隱藏。', 'Invitez avec un code de salle et échangez en 13 langues. Les coordonnées sont masquées en mode sécurisé.', 'ادعُ برمز غرفة واحد وتحدث بـ13 لغة. تُخفى بيانات الاتصال تلقائياً في وضع الأمان.', 'एक रूम कोड से आमंत्रित करें और 13 भाषाओं में बात करें। सेफ मोड में संपर्क विवरण अपने आप छिपते हैं।'],
    'hero.mm.title': ['손님·가이드·인솔자가 한 방에서', 'Guests, guides and leaders in one room', '游客、导游、领队同在一个房间', 'お客様・ガイド・添乗員が一つの部屋で', 'Гости, гиды и сопровождающие в одной комнате', 'Clientes, guías y jefes de grupo en una sala', 'Khách, hướng dẫn viên và trưởng đoàn trong một phòng', 'ผู้เข้าพัก ไกด์ และหัวหน้าทัวร์ในห้องเดียว', 'Tamu, pemandu, dan ketua rombongan dalam satu ruang', '旅客、導遊、領隊同在一間房', 'Clients, guides et accompagnateurs dans une seule salle', 'الضيوف والمرشدون وقادة المجموعات في غرفة واحدة', 'गेस्ट, गाइड और टूर लीडर एक ही रूम में'],
    'hero.mm.sub': ['집결 시간·위치를 카드로 보내고, 한국어로 써도 손님 화면에는 손님 언어로 함께 보입니다.', 'Send meeting time and location as a card — write in Korean and guests see it in their language too.', '用卡片发送集合时间和位置，用韩语写客人也能看到母语翻译。', '集合時間と場所をカードで送信。韓国語で書いてもお客様の画面には現地語で併記されます。', 'Отправляйте время и место сбора карточкой — гость увидит перевод на свой язык.', 'Envía hora y lugar de encuentro en una tarjeta; el cliente lo ve también en su idioma.', 'Gửi giờ và địa điểm tập trung bằng thẻ; khách cũng thấy bản dịch tiếng của mình.', 'ส่งเวลานัดพบและสถานที่เป็นการ์ด ผู้เข้าพักเห็นพร้อมคำแปลภาษาของตน', 'Kirim waktu dan lokasi temu sebagai kartu; tamu melihat terjemahan dalam bahasanya.', '用卡片傳送集合時間與位置，用韓語寫旅客也能看到母語翻譯。', 'Envoyez l’heure et le lieu de rendez-vous en carte ; le client voit aussi la traduction.', 'أرسل وقت ومكان التجمع كبطاقة، ويرى الضيف الترجمة بلغته.', 'मिलने का समय और स्थान कार्ड से भेजें; गेस्ट अपनी भाषा में अनुवाद भी देखता है।'],

    'feat.code.title': ['코드로 바로 초대', 'Invite by code', '用代码邀请', 'コードで招待', 'Приглашение по коду', 'Invita con un código', 'Mời bằng mã', 'เชิญด้วยรหัส', 'Undang dengan kode', '用代碼邀請', 'Inviter par code', 'دعوة بالرمز', 'कोड से आमंत्रित करें'],
    'feat.code.sub': ['로그인 없이 닉네임·언어만 고르면 입장', 'No sign-in — pick a nickname and language', '无需登录，选昵称和语言即可进入', 'ログインなし、ニックネームと言語だけで入室', 'Без входа: имя и язык', 'Sin registro: apodo e idioma', 'Không cần đăng nhập, chỉ chọn tên và ngôn ngữ', 'ไม่ต้องล็อกอิน เลือกชื่อเล่นและภาษา', 'Tanpa login, cukup nama dan bahasa', '免登入，選暱稱和語言即可', 'Sans compte : pseudo et langue', 'بدون تسجيل: اسم مستعار ولغة', 'बिना लॉगिन: उपनाम और भाषा'],
    'feat.tr.title': ['13개 국어 자동 번역', 'Translation in 13 languages', '13种语言自动翻译', '13言語の自動翻訳', 'Перевод на 13 языков', 'Traducción en 13 idiomas', 'Dịch 13 ngôn ngữ', 'แปล 13 ภาษา', 'Terjemahan 13 bahasa', '13種語言自動翻譯', 'Traduction en 13 langues', 'ترجمة بـ13 لغة', '13 भाषाओं में अनुवाद'],
    'feat.tr.sub': ['한국어로 써도 상대 언어로 보입니다', 'Write Korean, they read their language', '用韩语写，对方看到母语', '韓国語で書いても相手の言語で表示', 'Пишите по-корейски — прочтут на своём', 'Escribe en coreano y leen en su idioma', 'Viết tiếng Hàn, họ đọc bằng tiếng của mình', 'เขียนภาษาเกาหลี ผู้รับอ่านภาษาตัวเอง', 'Tulis Korea, mereka baca bahasanya', '用韓語寫，對方看到母語', 'Écrivez en coréen, ils lisent dans leur langue', 'اكتب بالكورية ويقرأون بلغتهم', 'कोरियाई में लिखें, वे अपनी भाषा में पढ़ें'],
    'feat.safe.title': ['안심 중계 · 연락처 가림', 'Relay mode · contacts hidden', '安心中转 · 隐藏联系方式', '安心中継・連絡先を伏せる', 'Защита контактов', 'Modo seguro: contactos ocultos', 'Chế độ an toàn: ẩn liên hệ', 'โหมดปลอดภัย: ซ่อนข้อมูลติดต่อ', 'Mode aman: kontak disembunyikan', '安心中繼 · 隱藏聯絡方式', 'Mode sécurisé : coordonnées masquées', 'وضع آمن: إخفاء جهات الاتصال', 'सेफ मोड: संपर्क छिपे'],
    'feat.safe.sub': ['전화·메일·카톡 ID 자동 마스킹', 'Phone, email and KakaoTalk IDs masked', '电话、邮箱、KakaoTalk ID 自动隐藏', '電話・メール・カカオIDを自動で伏せる', 'Телефоны, e-mail и ID скрываются', 'Teléfono, correo y KakaoTalk ocultos', 'Số điện thoại, email, KakaoTalk được ẩn', 'ซ่อนเบอร์ อีเมล และ KakaoTalk', 'Nomor, email, KakaoTalk disembunyikan', '電話、電子郵件、KakaoTalk ID 自動隱藏', 'Téléphone, e-mail et KakaoTalk masqués', 'تُخفى الهواتف والبريد ومعرفات كاكاو', 'फोन, ईमेल और काकाओ आईडी छिपे'],
    'feat.card.title': ['집결·일정 카드', 'Meeting & plan cards', '集合与行程卡片', '集合・日程カード', 'Карточки сбора и плана', 'Tarjetas de encuentro y plan', 'Thẻ tập trung và lịch trình', 'การ์ดนัดพบและแผน', 'Kartu temu dan rencana', '集合與行程卡片', 'Cartes de rendez-vous et programme', 'بطاقات التجمع والبرنامج', 'मिलने और योजना कार्ड'],
    'feat.card.sub': ['시간·장소·일정을 카드로 한 번에', 'Time, place and plan in one tap', '时间、地点、行程一次发送', '時間・場所・日程を一度に', 'Время, место и план одним касанием', 'Hora, lugar y plan en un toque', 'Giờ, địa điểm và lịch trình trong một chạm', 'เวลา สถานที่ และแผนในครั้งเดียว', 'Waktu, tempat, rencana sekali ketuk', '時間、地點、行程一次送出', 'Heure, lieu et programme en un geste', 'الوقت والمكان والبرنامج بلمسة', 'समय, स्थान और योजना एक टैप में'],

    'intro': ['13개 국어 · 코드로 초대 · 실시간', '13 languages · invite by code · live', '13种语言 · 代码邀请 · 实时', '13言語・コード招待・リアルタイム', '13 языков · приглашение по коду', '13 idiomas · invita por código', '13 ngôn ngữ · mời bằng mã', '13 ภาษา · เชิญด้วยรหัส', '13 bahasa · undang dengan kode', '13種語言 · 代碼邀請 · 即時', '13 langues · invitation par code', '13 لغة · دعوة بالرمز', '13 भाषाएँ · कोड से आमंत्रण'],
    'newRoom': ['새 방', 'New room', '新建房间', '新しい部屋', 'Новая комната', 'Nueva sala', 'Phòng mới', 'ห้องใหม่', 'Ruang baru', '新房間', 'Nouvelle salle', 'غرفة جديدة', 'नया रूम'],
    'joinByCode': ['코드로 입장', 'Join by code', '用代码进入', 'コードで入室', 'Войти по коду', 'Entrar con código', 'Vào bằng mã', 'เข้าด้วยรหัส', 'Masuk dengan kode', '用代碼進入', 'Entrer par code', 'الدخول برمز', 'कोड से जुड़ें'],
    'search': ['방 이름·코드 검색', 'Search rooms or codes', '搜索房间或代码', '部屋名・コードを検索', 'Поиск комнат и кодов', 'Buscar salas o códigos', 'Tìm phòng hoặc mã', 'ค้นหาห้องหรือรหัส', 'Cari ruang atau kode', '搜尋房間或代碼', 'Rechercher salle ou code', 'ابحث عن غرفة أو رمز', 'रूम या कोड खोजें'],
    'all': ['전체', 'All', '全部', 'すべて', 'Все', 'Todas', 'Tất cả', 'ทั้งหมด', 'Semua', '全部', 'Toutes', 'الكل', 'सभी'],
    'roomTitle': ['방 이름', 'Room name', '房间名称', '部屋の名前', 'Название', 'Nombre de la sala', 'Tên phòng', 'ชื่อห้อง', 'Nama ruang', '房間名稱', 'Nom de la salle', 'اسم الغرفة', 'रूम का नाम'],
    'roomType': ['방 유형', 'Room type', '房间类型', '部屋の種類', 'Тип комнаты', 'Tipo de sala', 'Loại phòng', 'ประเภทห้อง', 'Jenis ruang', '房間類型', 'Type de salle', 'نوع الغرفة', 'रूम प्रकार'],
    'name': ['이름', 'Name', '姓名', 'お名前', 'Имя', 'Nombre', 'Tên', 'ชื่อ', 'Nama', '姓名', 'Nom', 'الاسم', 'नाम'],
    'role': ['역할', 'Role', '角色', '役割', 'Роль', 'Rol', 'Vai trò', 'บทบาท', 'Peran', '角色', 'Rôle', 'الدور', 'भूमिका'],
    'lang': ['언어', 'Language', '语言', '言語', 'Язык', 'Idioma', 'Ngôn ngữ', 'ภาษา', 'Bahasa', '語言', 'Langue', 'اللغة', 'भाषा'],
    'create': ['방 만들기', 'Create room', '创建房间', '部屋を作る', 'Создать комнату', 'Crear sala', 'Tạo phòng', 'สร้างห้อง', 'Buat ruang', '建立房間', 'Créer la salle', 'إنشاء غرفة', 'रूम बनाएँ'],
    'enter': ['입장', 'Enter', '进入', '入室', 'Войти', 'Entrar', 'Vào', 'เข้า', 'Masuk', '進入', 'Entrer', 'دخول', 'जुड़ें'],
    'invite': ['초대', 'Invite', '邀请', '招待', 'Пригласить', 'Invitar', 'Mời', 'เชิญ', 'Undang', '邀請', 'Inviter', 'دعوة', 'आमंत्रित करें'],
    'inviteSub': ['이 링크를 보내면 상대는 로그인 없이 닉네임과 언어만 고르고 들어옵니다.', 'Send this link — they pick a nickname and language, no sign-in.', '发送链接，对方无需登录，选昵称和语言即可进入。', 'リンクを送ると、相手はログインなしで名前と言語だけで入れます。', 'Отправьте ссылку — войдут без входа, указав имя и язык.', 'Envía el enlace: entran sin registro con apodo e idioma.', 'Gửi liên kết — họ vào chỉ với tên và ngôn ngữ, không cần đăng nhập.', 'ส่งลิงก์นี้ ผู้รับเข้าห้องได้ด้วยชื่อเล่นและภาษา ไม่ต้องล็อกอิน', 'Kirim tautan ini — mereka masuk tanpa login, cukup nama dan bahasa.', '傳送連結，對方免登入，選暱稱和語言即可進入。', 'Envoyez ce lien : ils entrent sans compte, pseudo et langue suffisent.', 'أرسل الرابط — يدخلون دون تسجيل بالاسم واللغة.', 'यह लिंक भेजें — वे बिना लॉगिन नाम और भाषा से जुड़ जाएँगे।'],
    'copy': ['복사', 'Copy', '复制', 'コピー', 'Копировать', 'Copiar', 'Sao chép', 'คัดลอก', 'Salin', '複製', 'Copier', 'نسخ', 'कॉपी'],
    'copied': ['복사했습니다', 'Copied', '已复制', 'コピーしました', 'Скопировано', 'Copiado', 'Đã sao chép', 'คัดลอกแล้ว', 'Disalin', '已複製', 'Copié', 'تم النسخ', 'कॉपी हो गया'],
    'close': ['닫기', 'Close', '关闭', '閉じる', 'Закрыть', 'Cerrar', 'Đóng', 'ปิด', 'Tutup', '關閉', 'Fermer', 'إغلاق', 'बंद करें'],
    'cancel': ['취소', 'Cancel', '取消', 'キャンセル', 'Отмена', 'Cancelar', 'Hủy', 'ยกเลิก', 'Batal', '取消', 'Annuler', 'إلغاء', 'रद्द करें'],
    'send': ['보내기', 'Send', '发送', '送信', 'Отправить', 'Enviar', 'Gửi', 'ส่ง', 'Kirim', '傳送', 'Envoyer', 'إرسال', 'भेजें'],
    'msgPh': ['메시지를 입력하세요', 'Type a message', '输入消息', 'メッセージを入力', 'Введите сообщение', 'Escribe un mensaje', 'Nhập tin nhắn', 'พิมพ์ข้อความ', 'Tulis pesan', '輸入訊息', 'Écrivez un message', 'اكتب رسالة', 'संदेश लिखें'],
    'autoTr': ['자동 번역', 'Auto-translate', '自动翻译', '自動翻訳', 'Автоперевод', 'Traducir auto', 'Tự động dịch', 'แปลอัตโนมัติ', 'Terjemahan otomatis', '自動翻譯', 'Traduction auto', 'ترجمة تلقائية', 'स्वतः अनुवाद'],
    'translate': ['번역', 'Translate', '翻译', '翻訳', 'Перевести', 'Traducir', 'Dịch', 'แปล', 'Terjemahkan', '翻譯', 'Traduire', 'ترجم', 'अनुवाद'],
    'translated': ['번역', 'Translation', '翻译', '翻訳', 'Перевод', 'Traducción', 'Bản dịch', 'คำแปล', 'Terjemahan', '翻譯', 'Traduction', 'الترجمة', 'अनुवाद'],
    'trFail': ['번역을 불러오지 못했습니다', 'Translation unavailable', '无法加载翻译', '翻訳を取得できませんでした', 'Перевод недоступен', 'Traducción no disponible', 'Không tải được bản dịch', 'โหลดคำแปลไม่ได้', 'Terjemahan tidak tersedia', '無法載入翻譯', 'Traduction indisponible', 'الترجمة غير متاحة', 'अनुवाद उपलब्ध नहीं'],
    'live': ['실시간 연결됨', 'Live', '实时连接', 'リアルタイム接続', 'Онлайн', 'En vivo', 'Trực tuyến', 'เชื่อมต่อแล้ว', 'Tersambung', '即時連線', 'Connecté', 'متصل', 'लाइव जुड़ा'],
    'local': ['로컬 체험 모드 (DB 대기)', 'Local demo (DB pending)', '本地体验（待连接DB）', 'ローカル体験（DB待ち）', 'Локально (нет БД)', 'Demo local (sin BD)', 'Thử cục bộ (chưa DB)', 'โหมดทดลอง (รอ DB)', 'Demo lokal (DB belum)', '本機體驗（待連接DB）', 'Démo locale (sans BD)', 'تجربة محلية (بانتظار DB)', 'लोकल डेमो (DB बाकी)'],
    'connecting': ['연결 중…', 'Connecting…', '连接中…', '接続中…', 'Подключение…', 'Conectando…', 'Đang kết nối…', 'กำลังเชื่อมต่อ…', 'Menghubungkan…', '連線中…', 'Connexion…', 'جارٍ الاتصال…', 'जुड़ रहा है…'],
    'rest': ['실시간 재연결 중 · 폴링', 'Reconnecting · polling', '重连中 · 轮询', '再接続中・ポーリング', 'Переподключение · опрос', 'Reconectando · sondeo', 'Đang kết nối lại · dò', 'กำลังเชื่อมต่อใหม่ · ดึงข้อมูล', 'Menyambung ulang · polling', '重連中 · 輪詢', 'Reconnexion · sondage', 'إعادة الاتصال · استعلام', 'फिर जुड़ रहा · पोलिंग'],
    'localNote': ['지금은 이 브라우저에만 저장됩니다. Supabase에 talk SQL을 실행하면 다른 기기와 실시간으로 이어집니다.', 'Saved in this browser only. Run the talk SQL on Supabase to connect devices live.', '目前仅保存在本浏览器。在 Supabase 运行 talk SQL 后即可跨设备实时连接。', '今はこのブラウザにのみ保存されます。Supabase で talk SQL を実行すると端末間でリアルタイムにつながります。', 'Сейчас сохраняется только в этом браузере. Выполните SQL в Supabase — и устройства соединятся.', 'Se guarda solo en este navegador. Ejecuta el SQL en Supabase para conectar dispositivos.', 'Hiện chỉ lưu trong trình duyệt này. Chạy SQL talk trên Supabase để kết nối các thiết bị.', 'ตอนนี้บันทึกในเบราว์เซอร์นี้เท่านั้น รัน SQL talk บน Supabase เพื่อเชื่อมต่อข้ามอุปกรณ์', 'Saat ini hanya tersimpan di browser ini. Jalankan SQL talk di Supabase untuk terhubung antar perangkat.', '目前僅存在此瀏覽器。在 Supabase 執行 talk SQL 後即可跨裝置即時連線。', 'Enregistré dans ce navigateur seulement. Exécutez le SQL talk sur Supabase pour connecter les appareils.', 'يُحفظ في هذا المتصفح فقط. نفّذ SQL talk على Supabase للاتصال بين الأجهزة.', 'अभी केवल इस ब्राउज़र में सहेजा जाता है। Supabase पर talk SQL चलाएँ तो डिवाइस जुड़ जाएँगे।'],
    'sample': ['예시', 'Sample', '示例', '例', 'Пример', 'Ejemplo', 'Mẫu', 'ตัวอย่าง', 'Contoh', '範例', 'Exemple', 'نموذج', 'नमूना'],
    'sampleMake': ['예시 방 만들기', 'Create a sample room', '创建示例房间', 'サンプルの部屋を作る', 'Создать пример', 'Crear sala de ejemplo', 'Tạo phòng mẫu', 'สร้างห้องตัวอย่าง', 'Buat ruang contoh', '建立範例房間', 'Créer une salle d’exemple', 'إنشاء غرفة نموذجية', 'नमूना रूम बनाएँ'],
    'emptyRooms': ['아직 대화방이 없습니다', 'No rooms yet', '还没有房间', 'まだ部屋がありません', 'Комнат пока нет', 'Aún no hay salas', 'Chưa có phòng', 'ยังไม่มีห้อง', 'Belum ada ruang', '還沒有房間', 'Aucune salle', 'لا توجد غرف بعد', 'अभी कोई रूम नहीं'],
    'emptyRoomSub': ['첫 방을 만들고 파트너를 초대해 보세요.', 'Create the first room and invite a partner.', '创建第一个房间并邀请伙伴。', '最初の部屋を作ってパートナーを招待しましょう。', 'Создайте первую комнату и пригласите партнёра.', 'Crea la primera sala e invita a un socio.', 'Tạo phòng đầu tiên và mời đối tác.', 'สร้างห้องแรกและเชิญพาร์ทเนอร์', 'Buat ruang pertama dan undang mitra.', '建立第一個房間並邀請夥伴。', 'Créez la première salle et invitez un partenaire.', 'أنشئ الغرفة الأولى وادعُ شريكاً.', 'पहला रूम बनाएँ और पार्टनर को आमंत्रित करें।'],
    'emptyChat': ['왼쪽에서 방을 고르세요', 'Pick a room on the left', '在左侧选择房间', '左から部屋を選んでください', 'Выберите комнату слева', 'Elige una sala a la izquierda', 'Chọn phòng bên trái', 'เลือกห้องทางซ้าย', 'Pilih ruang di kiri', '從左側選擇房間', 'Choisissez une salle à gauche', 'اختر غرفة من اليسار', 'बाईं ओर से रूम चुनें'],
    'firstMsg': ['첫 메시지를 보내 보세요', 'Send the first message', '发送第一条消息', '最初のメッセージを送りましょう', 'Отправьте первое сообщение', 'Envía el primer mensaje', 'Gửi tin nhắn đầu tiên', 'ส่งข้อความแรก', 'Kirim pesan pertama', '傳送第一則訊息', 'Envoyez le premier message', 'أرسل أول رسالة', 'पहला संदेश भेजें'],
    'masked': ['연락처는 자동으로 가려집니다', 'Contact details are masked', '联系方式会自动隐藏', '連絡先は自動で伏せられます', 'Контакты скрываются автоматически', 'Los contactos se ocultan', 'Thông tin liên hệ được ẩn tự động', 'ข้อมูลติดต่อถูกซ่อนอัตโนมัติ', 'Kontak disembunyikan otomatis', '聯絡資訊自動隱藏', 'Coordonnées masquées', 'تُخفى بيانات الاتصال تلقائياً', 'संपर्क विवरण अपने आप छिपते हैं'],
    'maskedDone': ['연락처를 가려서 보냈습니다', 'Sent with contacts masked', '已隐藏联系方式后发送', '連絡先を伏せて送信しました', 'Отправлено со скрытыми контактами', 'Enviado con contactos ocultos', 'Đã gửi và ẩn liên hệ', 'ส่งโดยซ่อนข้อมูลติดต่อ', 'Terkirim dengan kontak disembunyikan', '已隱藏聯絡資訊後傳送', 'Envoyé avec coordonnées masquées', 'أُرسلت مع إخفاء جهات الاتصال', 'संपर्क छिपाकर भेजा'],
    'joinTitle': ['방에 입장', 'Join the room', '进入房间', '部屋に入室', 'Вход в комнату', 'Entrar en la sala', 'Vào phòng', 'เข้าห้อง', 'Masuk ruang', '進入房間', 'Rejoindre la salle', 'دخول الغرفة', 'रूम में जुड़ें'],
    'joinSub': ['닉네임과 언어만 고르면 바로 들어갑니다.', 'Just pick a nickname and language.', '只需选择昵称和语言。', 'ニックネームと言語だけで入れます。', 'Укажите имя и язык.', 'Solo apodo e idioma.', 'Chỉ cần tên và ngôn ngữ.', 'เลือกชื่อเล่นและภาษา', 'Cukup nama dan bahasa.', '選暱稱和語言即可。', 'Pseudo et langue suffisent.', 'الاسم واللغة فقط.', 'केवल नाम और भाषा चुनें।'],
    'notFound': ['방을 찾을 수 없습니다. 코드를 확인해 주세요.', 'Room not found — check the code.', '找不到房间，请确认代码。', '部屋が見つかりません。コードを確認してください。', 'Комната не найдена — проверьте код.', 'Sala no encontrada: revisa el código.', 'Không tìm thấy phòng — kiểm tra mã.', 'ไม่พบห้อง — ตรวจสอบรหัส', 'Ruang tidak ditemukan — periksa kode.', '找不到房間，請確認代碼。', 'Salle introuvable — vérifiez le code.', 'لم يتم العثور على الغرفة — تحقق من الرمز.', 'रूम नहीं मिला — कोड जाँचें।'],
    'codePh': ['예: MT-261211-K7Q2', 'e.g. MT-261211-K7Q2', '例：MT-261211-K7Q2', '例：MT-261211-K7Q2', 'Напр. MT-261211-K7Q2', 'Ej. MT-261211-K7Q2', 'VD: MT-261211-K7Q2', 'เช่น MT-261211-K7Q2', 'Mis. MT-261211-K7Q2', '例：MT-261211-K7Q2', 'Ex. MT-261211-K7Q2', 'مثال MT-261211-K7Q2', 'जैसे MT-261211-K7Q2'],
    'participants': ['참여 인원', 'members', '人参与', '参加', 'участников', 'miembros', 'thành viên', 'สมาชิก', 'anggota', '人參與', 'membres', 'أعضاء', 'सदस्य'],
    'backList': ['목록', 'Rooms', '列表', '一覧', 'Список', 'Salas', 'Danh sách', 'รายการ', 'Daftar', '列表', 'Salles', 'القائمة', 'सूची'],
    'today': ['오늘', 'Today', '今天', '今日', 'Сегодня', 'Hoy', 'Hôm nay', 'วันนี้', 'Hari ini', '今天', 'Aujourd’hui', 'اليوم', 'आज'],
    'yesterday': ['어제', 'Yesterday', '昨天', '昨日', 'Вчера', 'Ayer', 'Hôm qua', 'เมื่อวาน', 'Kemarin', '昨天', 'Hier', 'أمس', 'कल'],
    'siteHome': ['사이트로', 'Site home', '返回网站', 'サイトへ', 'На сайт', 'Ir al sitio', 'Về trang chủ', 'ไปเว็บไซต์', 'Ke situs', '回網站', 'Au site', 'إلى الموقع', 'साइट पर'],
    'noName': ['이름을 먼저 입력해 주세요', 'Please enter your name first', '请先输入姓名', '先にお名前を入力してください', 'Сначала укажите имя', 'Primero escribe tu nombre', 'Hãy nhập tên trước', 'กรุณาใส่ชื่อก่อน', 'Isi nama dulu', '請先輸入姓名', 'Entrez d’abord votre nom', 'أدخل اسمك أولاً', 'पहले नाम लिखें'],
    'codeLabel': ['방 코드', 'Room code', '房间代码', 'ルームコード', 'Код комнаты', 'Código de sala', 'Mã phòng', 'รหัสห้อง', 'Kode ruang', '房間代碼', 'Code de salle', 'رمز الغرفة', 'रूम कोड'],
    'share': ['공유', 'Share', '分享', '共有', 'Поделиться', 'Compartir', 'Chia sẻ', 'แชร์', 'Bagikan', '分享', 'Partager', 'مشاركة', 'साझा करें'],
    'attach': ['빠른 첨부', 'Quick attach', '快速附件', 'クイック添付', 'Быстрое вложение', 'Adjunto rápido', 'Đính kèm nhanh', 'แนบด่วน', 'Lampiran cepat', '快速附件', 'Pièce jointe rapide', 'مرفق سريع', 'त्वरित अटैच'],
    'a.itin': ['일정표', 'Itinerary', '行程表', '日程表', 'Программа', 'Itinerario', 'Lịch trình', 'กำหนดการ', 'Itinerary', '行程表', 'Programme', 'البرنامج', 'इटिनररी'],
    'a.quote': ['견적서', 'Quotation', '报价单', '見積書', 'Смета', 'Cotización', 'Báo giá', 'ใบเสนอราคา', 'Penawaran', '報價單', 'Devis', 'عرض السعر', 'कोटेशन'],
    'a.product': ['상품 코드', 'Product code', '产品代码', '商品コード', 'Код продукта', 'Código de producto', 'Mã sản phẩm', 'รหัสสินค้า', 'Kode produk', '產品代碼', 'Code produit', 'رمز المنتج', 'प्रोडक्ट कोड'],
    'a.meet': ['집결 안내', 'Meeting point', '集合信息', '集合案内', 'Место сбора', 'Punto de encuentro', 'Điểm tập trung', 'จุดนัดพบ', 'Titik temu', '集合資訊', 'Point de rendez-vous', 'نقطة التجمع', 'मिलने का स्थान'],
    'a.plan': ['일정 확인', 'Check the plan', '确认行程', '日程確認', 'Проверить план', 'Ver el plan', 'Xem lịch trình', 'ตรวจสอบแผน', 'Cek rencana', '確認行程', 'Voir le programme', 'تحقق من البرنامج', 'योजना देखें'],
    'a.map': ['위치 공유', 'Share location', '分享位置', '位置を共有', 'Поделиться местом', 'Compartir ubicación', 'Chia sẻ vị trí', 'แชร์ตำแหน่ง', 'Bagikan lokasi', '分享位置', 'Partager le lieu', 'مشاركة الموقع', 'स्थान साझा करें'],
    'f.title': ['제목', 'Title', '标题', 'タイトル', 'Название', 'Título', 'Tiêu đề', 'หัวข้อ', 'Judul', '標題', 'Titre', 'العنوان', 'शीर्षक'],
    'f.time': ['일시', 'Date & time', '日期时间', '日時', 'Дата и время', 'Fecha y hora', 'Ngày giờ', 'วันเวลา', 'Tanggal & jam', '日期時間', 'Date et heure', 'التاريخ والوقت', 'तारीख और समय'],
    'f.place': ['장소', 'Place', '地点', '場所', 'Место', 'Lugar', 'Địa điểm', 'สถานที่', 'Tempat', '地點', 'Lieu', 'المكان', 'स्थान'],
    'f.link': ['링크', 'Link', '链接', 'リンク', 'Ссылка', 'Enlace', 'Liên kết', 'ลิงก์', 'Tautan', '連結', 'Lien', 'الرابط', 'लिंक'],
    'f.value': ['값', 'Value', '值', '値', 'Значение', 'Valor', 'Giá trị', 'ค่า', 'Nilai', '值', 'Valeur', 'القيمة', 'मान'],
    'role.host': ['본사', 'Head office', '总部', '本社', 'Офис', 'Oficina', 'Trụ sở', 'สำนักงานใหญ่', 'Kantor pusat', '總部', 'Siège', 'المقر', 'मुख्यालय'],
    'role.partner': ['파트너', 'Partner', '合作伙伴', 'パートナー', 'Партнёр', 'Socio', 'Đối tác', 'พาร์ทเนอร์', 'Mitra', '合作夥伴', 'Partenaire', 'شريك', 'पार्टनर'],
    'role.land': ['랜드사', 'Land operator', '地接社', 'ランド社', 'Наземный оператор', 'Operador local', 'Nhà điều hành', 'แลนด์', 'Operator lokal', '地接社', 'Réceptif', 'منظم محلي', 'लैंड ऑपरेटर'],
    'role.staff': ['인솔자', 'Tour leader', '领队', '添乗員', 'Сопровождающий', 'Jefe de grupo', 'Trưởng đoàn', 'หัวหน้าทัวร์', 'Ketua rombongan', '領隊', 'Accompagnateur', 'قائد المجموعة', 'टूर लीडर'],
    'role.guide': ['가이드', 'Guide', '导游', 'ガイド', 'Гид', 'Guía', 'Hướng dẫn viên', 'ไกด์', 'Pemandu', '導遊', 'Guide', 'مرشد', 'गाइड'],
    'role.guest': ['손님', 'Guest', '游客', 'お客様', 'Гость', 'Cliente', 'Khách', 'ผู้เข้าพัก', 'Tamu', '旅客', 'Client', 'ضيف', 'गेस्ट'],
    'type.partner': ['파트너방', 'Partner room', '合作伙伴房', 'パートナー部屋', 'Комната партнёров', 'Sala de socios', 'Phòng đối tác', 'ห้องพาร์ทเนอร์', 'Ruang mitra', '合作夥伴房', 'Salle partenaires', 'غرفة الشركاء', 'पार्टनर रूम'],
    'type.land': ['랜드·수배방', 'Land & booking', '地接与预订', 'ランド・手配', 'Лэнд и бронь', 'Operador y reservas', 'Điều hành & đặt chỗ', 'แลนด์และจอง', 'Operator & booking', '地接與預訂', 'Réceptif & résa', 'المنظم والحجوزات', 'लैंड और बुकिंग'],
    'type.relay': ['안심 중계', 'Relay', '安心中转', '安心中継', 'Защищённый', 'Seguro', 'An toàn', 'ปลอดภัย', 'Aman', '安心中繼', 'Sécurisé', 'آمن', 'सेफ'],
    'type.notice': ['사내 공지', 'Notice', '内部公告', '社内連絡', 'Объявления', 'Avisos', 'Thông báo', 'ประกาศ', 'Pengumuman', '內部公告', 'Annonces', 'إعلانات', 'सूचना'],
    'type.group': ['투어 단체방', 'Tour group', '旅游团房', 'ツアー団体', 'Группа тура', 'Grupo del tour', 'Nhóm tour', 'กลุ่มทัวร์', 'Grup tur', '旅遊團房', 'Groupe du tour', 'مجموعة الرحلة', 'टूर ग्रुप'],
    'type.oneone': ['1:1 상담', '1:1 chat', '一对一咨询', '1対1相談', 'Личный чат', 'Chat 1:1', 'Tư vấn 1:1', 'แชท 1:1', 'Chat 1:1', '一對一諮詢', 'Chat 1:1', 'محادثة فردية', '1:1 चैट'],
    'type.living': ['글로벌 라이프관', 'Global Life Hub', '全球生活馆', '全球生活館', 'Глобальный центр жизни', 'Centro de Vida Global', 'Trung tâm Cuộc sống Toàn cầu', 'ศูนย์บริการชีวิตสากล', 'Pusat Hidup Global', '全球生活館', 'Centre de vie global', 'مركز الحياة العالمي', 'ग्लोबल लाइफ हब'],
    'maskOn': ['연락처 가리기', 'Hide contacts', '隐藏联系方式', '連絡先を伏せる', 'Скрывать контакты', 'Ocultar contactos', 'Ẩn liên hệ', 'ซ่อนข้อมูลติดต่อ', 'Sembunyikan kontak', '隱藏聯絡方式', 'Masquer les coordonnées', 'إخفاء جهات الاتصال', 'संपर्क छिपाएँ'],
    'maskOff': ['연락처 그대로', 'Contacts visible', '显示联系方式', '連絡先を表示', 'Показывать контакты', 'Contactos visibles', 'Hiện liên hệ', 'แสดงข้อมูลติดต่อ', 'Kontak terlihat', '顯示聯絡方式', 'Coordonnées visibles', 'إظهار جهات الاتصال', 'संपर्क दिखाएँ'],
    'you': ['나', 'Me', '我', '自分', 'Я', 'Yo', 'Tôi', 'ฉัน', 'Saya', '我', 'Moi', 'أنا', 'मैं'],
    'roomNotFoundShort': ['코드를 확인해 주세요', 'Check the code', '请确认代码', 'コードを確認してください', 'Проверьте код', 'Revisa el código', 'Kiểm tra mã', 'ตรวจรหัส', 'Periksa kode', '請確認代碼', 'Vérifiez le code', 'تحقق من الرمز', 'कोड जाँचें'],

    /* --- 신고 · 차단 (안전 관리) --- */
    'safe': ['안전', 'Safety', '安全', '安全', 'Защита', 'Seguridad', 'An toàn', 'ปลอดภัย', 'Aman', '安全', 'Sécurité', 'أمان', 'सुरक्षा'],
    'safety': ['안전 관리', 'Safety', '安全管理', '安全', 'Безопасность', 'Seguridad', 'An toàn', 'ความปลอดภัย', 'Keamanan', '安全管理', 'Sécurité', 'الأمان', 'सुरक्षा'],
    'safetySub': ['신고하면 운영팀이 확인하고, 차단하면 상대 메시지가 바로 가려집니다.', 'Reports go to our team; blocked messages are hidden right away.', '举报后运营团队会核实，屏蔽后对方消息立即隐藏。', '通報は運営が確認し、ブロックすると相手のメッセージはすぐ非表示になります。', 'Жалобы проверяет команда, заблокированные сообщения сразу скрываются.', 'Los informes llegan al equipo; los mensajes bloqueados se ocultan al instante.', 'Báo cáo được đội ngũ kiểm tra; tin nhắn bị chặn sẽ ẩn ngay.', 'รายงานจะถึงทีมงาน และข้อความที่บล็อกจะถูกซ่อนทันที', 'Laporan diterima tim; pesan yang diblokir langsung disembunyikan.', '檢舉後營運團隊會核實，封鎖後對方訊息立即隱藏。', 'Les signalements vont à notre équipe ; les messages bloqués sont masqués aussitôt.', 'تُراجع الفريق البلاغات، وتُخفى رسائل المحظورين فوراً.', 'रिपोर्ट टीम तक पहुँचती है और ब्लॉक किए गए संदेश तुरंत छिप जाते हैं।'],
    'report': ['신고하기', 'Report', '举报', '通報', 'Пожаловаться', 'Denunciar', 'Báo cáo', 'รายงาน', 'Laporkan', '檢舉', 'Signaler', 'إبلاغ', 'रिपोर्ट करें'],
    'reportRoom': ['이 대화방 신고', 'Report this room', '举报此房间', 'このルームを報告', 'Пожаловаться на комнату', 'Denunciar esta sala', 'Báo cáo phòng này', 'รายงานห้องนี้', 'Laporkan ruang ini', '檢舉此房間', 'Signaler cette salle', 'إبلاغ عن الغرفة', 'इस रूम की रिपोर्ट करें'],
    'block': ['차단', 'Block', '屏蔽', 'ブロック', 'Заблокировать', 'Bloquear', 'Chặn', 'บล็อก', 'Blokir', '封鎖', 'Bloquer', 'حظر', 'ब्लॉक करें'],
    'unblock': ['차단 해제', 'Unblock', '解除屏蔽', 'ブロック解除', 'Разблокировать', 'Desbloquear', 'Bỏ chặn', 'เลิกบล็อก', 'Buka blokir', '解除封鎖', 'Débloquer', 'إلغاء الحظر', 'ब्लॉक हटाएँ'],
    'blockList': ['차단 목록', 'Blocked users', '屏蔽列表', 'ブロック一覧', 'Заблокированные', 'Usuarios bloqueados', 'Danh sách chặn', 'รายชื่อที่บล็อก', 'Daftar blokir', '封鎖清單', 'Utilisateurs bloqués', 'المحظورون', 'ब्लॉक की सूची'],
    'blockListSub': ['차단한 사람의 메시지는 이 사이트의 모든 방에서 가려집니다.', 'A blocked person\u2019s messages are hidden in every room on this site.', '被屏蔽者的消息在此网站的所有房间中都会被隐藏。', 'ブロックした相手のメッセージはこのサイトの全ルームで非表示になります。', 'Сообщения заблокированного скрываются во всех комнатах сайта.', 'Los mensajes de un bloqueado se ocultan en todas las salas de este sitio.', 'Tin nhắn của người bị chặn bị ẩn ở mọi phòng trên trang này.', 'ข้อความของผู้ถูกบล็อกจะถูกซ่อนในทุกห้องของเว็บไซต์นี้', 'Pesan orang yang diblokir disembunyikan di semua ruang situs ini.', '被封鎖者的訊息在此網站的所有房間中都會被隱藏。', 'Les messages d’une personne bloquée sont masqués dans toutes les salles de ce site.', 'تُخفى رسائل المحظور في جميع غرف هذا الموقع.', 'ब्लॉक किए व्यक्ति के संदेश इस साइट के हर रूम में छिपे रहते हैं।'],
    'noBlocked': ['차단한 사용자가 없습니다', 'No blocked users', '没有屏蔽的用户', 'ブロックした相手はいません', 'Нет заблокированных', 'No hay usuarios bloqueados', 'Chưa chặn ai', 'ยังไม่มีผู้ถูกบล็อก', 'Belum ada yang diblokir', '沒有封鎖的使用者', 'Aucun utilisateur bloqué', 'لا يوجد محظورون', 'कोई ब्लॉक नहीं'],
    'noPeople': ['아직 대화 참여자가 없습니다', 'No participants yet', '还没有参与者', 'まだ参加者はいません', 'Участников пока нет', 'Aún no hay participantes', 'Chưa có người tham gia', 'ยังไม่มีผู้เข้าร่วม', 'Belum ada peserta', '還沒有參與者', 'Aucun participant', 'لا يوجد مشاركون بعد', 'अभी कोई सहभागी नहीं'],
    'target': ['대상', 'Target', '对象', '対象', 'Объект', 'Objetivo', 'Đối tượng', 'เป้าหมาย', 'Sasaran', '對象', 'Cible', 'الهدف', 'लक्ष्य'],
    'wholeRoom': ['대화방 전체', 'Whole room', '整个房间', 'ルーム全体', 'Вся комната', 'Toda la sala', 'Cả phòng', 'ทั้งห้อง', 'Seluruh ruang', '整個房間', 'Toute la salle', 'الغرفة كاملة', 'पूरा रूम'],
    'reasonTitle': ['신고 사유를 선택해 주세요', 'Choose a reason', '请选择举报原因', '通報理由を選んでください', 'Выберите причину', 'Elige un motivo', 'Chọn lý do', 'เลือกเหตุผล', 'Pilih alasan', '請選擇檢舉原因', 'Choisissez un motif', 'اختر سبباً', 'कारण चुनें'],
    'r.spam': ['스팸·광고', 'Spam or ads', '垃圾信息·广告', 'スパム・広告', 'Спам и реклама', 'Spam o publicidad', 'Spam hoặc quảng cáo', 'สแปมหรือโฆษณา', 'Spam atau iklan', '垃圾訊息·廣告', 'Spam ou publicité', 'بريد مزعج أو إعلانات', 'स्पैम या विज्ञापन'],
    'r.abuse': ['욕설·비방', 'Abuse or insults', '辱骂·诋毁', '暴言・中傷', 'Оскорбления', 'Insultos o abuso', 'Xúc phạm, lăng mạ', 'คำหยาบหรือดูหมิ่น', 'Hinaan atau makian', '辱罵·詆毀', 'Insultes ou injures', 'إساءة أو شتائم', 'गाली या अपमान'],
    'r.fraud': ['사기 의심', 'Suspected fraud', '疑似诈骗', '詐欺の疑い', 'Подозрение на мошенничество', 'Posible fraude', 'Nghi ngờ lừa đảo', 'สงสัยว่าฉ้อโกง', 'Dugaan penipuan', '疑似詐騙', 'Fraude suspectée', 'اشتباه احتيال', 'संदिग्ध धोखाधड़ी'],
    'r.bad': ['부적절한 내용', 'Inappropriate content', '不当内容', '不適切な内容', 'Неприемлемый контент', 'Contenido inapropiado', 'Nội dung không phù hợp', 'เนื้อหาไม่เหมาะสม', 'Konten tidak pantas', '不當內容', 'Contenu inapproprié', 'محتوى غير لائق', 'अनुचित सामग्री'],
    'r.other': ['기타', 'Other', '其他', 'その他', 'Другое', 'Otro', 'Khác', 'อื่น ๆ', 'Lainnya', '其他', 'Autre', 'أخرى', 'अन्य'],
    'reportDetail': ['자세한 내용 (선택)', 'Details (optional)', '详细内容（选填）', '詳細（任意）', 'Подробности (необязательно)', 'Detalles (opcional)', 'Chi tiết (không bắt buộc)', 'รายละเอียด (ไม่บังคับ)', 'Detail (opsional)', '詳細內容（選填）', 'Détails (facultatif)', 'تفاصيل (اختياري)', 'विवरण (वैकल्पिक)'],
    'detailPh': ['예: 출발 전날 결제를 요구했습니다', 'e.g. Asked for payment before departure', '例：出发前一天要求付款', '例：出発前日に支払いを要求された', 'Напр. требовал оплату до вылета', 'Ej. pidió pago antes de la salida', 'VD: yêu cầu thanh toán trước ngày đi', 'เช่น ขอชำระเงินก่อนวันเดินทาง', 'Mis. meminta pembayaran sebelum keberangkatan', '例：出發前一天要求付款', 'Ex. : a demandé un paiement avant le départ', 'مثال: طلب الدفع قبل المغادرة', 'जैसे: प्रस्थान से पहले भुगतान मांगा'],
    'reportSend': ['신고 접수', 'Submit report', '提交举报', '通報する', 'Отправить жалобу', 'Enviar denuncia', 'Gửi báo cáo', 'ส่งรายงาน', 'Kirim laporan', '提交檢舉', 'Envoyer le signalement', 'إرسال البلاغ', 'रिपोर्ट भेजें'],
    'reported': ['신고가 접수되었습니다. 운영팀이 확인 후 조치합니다.', 'Report received. Our team will review it.', '举报已受理，运营团队核实后处理。', '通報を受け付けました。運営が確認して対応します。', 'Жалоба принята. Команда её проверит.', 'Denuncia recibida. El equipo la revisará.', 'Đã nhận báo cáo. Đội ngũ sẽ kiểm tra.', 'ได้รับรายงานแล้ว ทีมงานจะตรวจสอบ', 'Laporan diterima. Tim akan meninjaunya.', '檢舉已受理，營運團隊核實後處理。', 'Signalement reçu. Notre équipe va l’examiner.', 'تم استلام البلاغ وسيراجعه الفريق.', 'रिपोर्ट प्राप्त हुई। टीम जाँच करेगी।'],
    'reportFail': ['신고를 보내지 못했습니다. 기기에 저장해 두고 다시 시도합니다.', 'Could not send. Saved on this device and will retry.', '发送失败，已保存在本设备并将重试。', '送信できませんでした。端末に保存し再試行します。', 'Не удалось отправить. Сохранено на устройстве, повторим.', 'No se pudo enviar. Guardado en el dispositivo y se reintentará.', 'Không gửi được. Đã lưu trên thiết bị và sẽ thử lại.', 'ส่งไม่สำเร็จ บันทึกในเครื่องแล้วจะลองใหม่', 'Gagal mengirim. Disimpan di perangkat dan dicoba lagi.', '傳送失敗，已存在本機並將重試。', 'Envoi impossible. Enregistré sur l’appareil, nouvelle tentative.', 'تعذّر الإرسال. حُفظ على الجهاز وسيُعاد المحاولة.', 'भेज नहीं सका। डिवाइस में सहेजा, फिर कोशिश होगी।'],
    'blocked': ['차단했습니다. 상대 메시지가 가려집니다.', 'Blocked. Their messages are hidden.', '已屏蔽，对方消息将被隐藏。', 'ブロックしました。相手のメッセージは非表示になります。', 'Заблокировано. Сообщения скрыты.', 'Bloqueado. Sus mensajes se ocultan.', 'Đã chặn. Tin nhắn của họ bị ẩn.', 'บล็อกแล้ว ข้อความของฝ่ายนั้นถูกซ่อน', 'Diblokir. Pesannya disembunyikan.', '已封鎖，對方訊息將被隱藏。', 'Bloqué. Ses messages sont masqués.', 'تم الحظر. تُخفى رسائله.', 'ब्लॉक हो गया। उनके संदेश छिप गए।'],
    'unblocked': ['차단을 해제했습니다', 'Unblocked', '已解除屏蔽', 'ブロックを解除しました', 'Разблокировано', 'Desbloqueado', 'Đã bỏ chặn', 'เลิกบล็อกแล้ว', 'Blokir dibuka', '已解除封鎖', 'Débloqué', 'أُلغي الحظر', 'ब्लॉक हट गया'],
    'blockedMsg': ['차단한 사용자의 메시지', 'Message from a blocked user', '已屏蔽用户的消息', 'ブロックした相手のメッセージ', 'Сообщение заблокированного', 'Mensaje de un usuario bloqueado', 'Tin nhắn của người bị chặn', 'ข้อความจากผู้ใช้ที่ถูกบล็อก', 'Pesan dari pengguna yang diblokir', '已封鎖使用者的訊息', 'Message d’un utilisateur bloqué', 'رسالة من مستخدم محظور', 'ब्लॉक किए गए उपयोगकर्ता का संदेश']
  };
  /* 2026-12-16 — Mtalk 지니 AI 자동 응대 */
  Object.assign(D, {
    'role.ai': ['지니 AI', 'Genie AI', '지니 AI', 'ジニAI', 'Джини AI', 'Genie AI', 'Genie AI', 'Genie AI', 'Genie AI', '지니 AI', 'Genie AI', 'جيني AI', 'जिनी AI'],
    'aiOn': ['지니 AI 자동 응대 켜짐', 'Genie AI auto-reply on', '지니 AI 自动回复已开启', 'ジニAI自動応答オン', 'Автоответ Джини AI включён', 'Respuesta automática de Genie AI activada', 'Genie AI tự động trả lời: bật', 'Genie AI ตอบอัตโนมัติ: เปิด', 'Balasan otomatis Genie AI aktif', '지니 AI 自動回覆已開啟', 'Réponse auto de Genie AI activée', 'رد جيني AI التلقائي مفعّل', 'जिनी AI स्वतः उत्तर चालू'],
    'aiOff': ['지니 AI 자동 응대 꺼짐', 'Genie AI auto-reply off', '지니 AI 自动回复已关闭', 'ジニAI自動応答オフ', 'Автоответ Джини AI выключен', 'Respuesta automática desactivada', 'Genie AI tự động trả lời: tắt', 'Genie AI ตอบอัตโนมัติ: ปิด', 'Balasan otomatis nonaktif', '지니 AI 自動回覆已關閉', 'Réponse auto désactivée', 'رد جيني AI التلقائي معطّل', 'जिनी AI स्वतः उत्तर बंद'],
    'aiAsk': ['🤖 지니 AI에게 묻기', '🤖 Ask Genie AI', '🤖 问지니 AI', '🤖 ジニAIに聞く', '🤖 Спросить Джини AI', '🤖 Preguntar a Genie AI', '🤖 Hỏi Genie AI', '🤖 ถาม Genie AI', '🤖 Tanya Genie AI', '🤖 問지니 AI', '🤖 Demander à Genie AI', '🤖 اسأل جيني AI', '🤖 जिनी AI से पूछें'],
    'aiTyping': ['지니 AI가 답변을 준비하고 있어요…', 'Genie AI is preparing a reply…', '지니 AI 正在准备回复…', 'ジニAIが返信を準備中…', 'Джини AI готовит ответ…', 'Genie AI está preparando la respuesta…', 'Genie AI đang soạn trả lời…', 'Genie AI กำลังเตรียมคำตอบ…', 'Genie AI menyiapkan balasan…', '지니 AI 正在準備回覆…', 'Genie AI prépare une réponse…', 'جيني AI يحضّر الرد…', 'जिनी AI उत्तर तैयार कर रहा है…'],
    'aiContact': ['담당자에게도 바로 전달해 두었습니다. 급하시면 070-7547-5947 · 카카오톡 채널 「멤버스투어」(pf.kakao.com/_Uxjjen)로 연락 주세요.', 'Your message has also reached our team. If it is urgent, call 070-7547-5947 or message our KakaoTalk channel “MEMBERS Tour” (pf.kakao.com/_Uxjjen).', '已同步转达给负责人。若紧急，请拨打 070-7547-5947 或通过 KakaoTalk 频道「MEMBERS Tour」（pf.kakao.com/_Uxjjen）联系。', '担当者にもすぐ共有しました。お急ぎなら 070-7547-5947 · KakaoTalkチャンネル「MEMBERS Tour」（pf.kakao.com/_Uxjjen）へ。', 'Сообщение передано менеджеру. Срочно: 070-7547-5947 · канал KakaoTalk «MEMBERS Tour» (pf.kakao.com/_Uxjjen).', 'También se ha enviado a nuestro equipo. Si es urgente, llama al 070-7547-5947 · canal de KakaoTalk «MEMBERS Tour» (pf.kakao.com/_Uxjjen).', 'Đã chuyển cho phụ trách. Nếu gấp, gọi 070-7547-5947 · kênh KakaoTalk «MEMBERS Tour» (pf.kakao.com/_Uxjjen).', 'ส่งต่อให้เจ้าหน้าที่แล้ว หากเร่งด่วนโทร 070-7547-5947 · ช่อง KakaoTalk «MEMBERS Tour» (pf.kakao.com/_Uxjjen)', 'Sudah diteruskan ke tim. Jika mendesak, hubungi 070-7547-5947 · channel KakaoTalk «MEMBERS Tour» (pf.kakao.com/_Uxjjen).', '已同步轉達給負責人。若緊急，請撥 070-7547-5947 · KakaoTalk 頻道「MEMBERS Tour」（pf.kakao.com/_Uxjjen）。', 'Transmis à notre équipe. Si urgent : 070-7547-5947 · chaîne KakaoTalk « MEMBERS Tour » (pf.kakao.com/_Uxjjen).', 'أُرسلت رسالتك إلى فريقنا. للعاجل: 070-7547-5947 · قناة KakaoTalk «MEMBERS Tour» (pf.kakao.com/_Uxjjen).', 'आपका संदेश टीम तक भी पहुँच गया। ज़रूरी हो तो 070-7547-5947 · KakaoTalk चैनल «MEMBERS Tour» (pf.kakao.com/_Uxjjen) पर संपर्क करें।']
  });
  /* 2026-12-26 — Phase ④ 🎤 음성 입력 · 🔊 읽어주기 (TTS) */
  Object.assign(D, {
    'mic': ['🎤 음성 입력', '🎤 Voice input', '🎤 语音输入', '🎤 音声入力', '🎤 Голосовой ввод', '🎤 Entrada de voz', '🎤 Nhập bằng giọng nói', '🎤 ป้อนด้วยเสียง', '🎤 Input suara', '🎤 語音輸入', '🎤 Saisie vocale', '🎤 إدخال صوتي', '🎤 वॉइस इनपुट'],
    'micListening': ['⏹ 듣는 중 · 다시 눌러 멈춤', '⏹ Listening · tap to stop', '⏹ 正在听 · 再点一下停止', '⏹ 聞き取り中 · もう一度タップで停止', '⏹ Слушаю · нажмите ещё раз, чтобы остановить', '⏹ Escuchando · toca de nuevo para detener', '⏹ Đang nghe · nhấn lại để dừng', '⏹ กำลังฟัง · แตะอีกครั้งเพื่อหยุด', '⏹ Mendengarkan · ketuk lagi untuk berhenti', '⏹ 正在聆聽 · 再點一下停止', '⏹ Écoute en cours · touchez encore pour arrêter', '⏹ جارٍ الاستماع · اضغط مرة أخرى للإيقاف', '⏹ सुन रहे हैं · रोकने के लिए फिर टैप करें'],
    'micUnsupported': ['이 브라우저는 음성 입력을 지원하지 않아요. 키보드 마이크 또는 텍스트를 이용해 주세요.', 'This browser doesn’t support voice input. Please use your keyboard mic or type your message.', '此浏览器不支持语音输入。请使用键盘麦克风或直接输入文字。', 'このブラウザは音声入力に対応していません。キーボードのマイクか文字入力を使ってください。', 'Этот браузер не поддерживает голосовой ввод. Используйте микрофон клавиатуры или введите текст.', 'Este navegador no admite entrada de voz. Usa el micrófono del teclado o escribe tu mensaje.', 'Trình duyệt này không hỗ trợ nhập bằng giọng nói. Hãy dùng micrô bàn phím hoặc nhập văn bản.', 'เบราว์เซอร์นี้ไม่รองรับการป้อนด้วยเสียง โปรดใช้ไมโครโฟนของคีย์บอร์ดหรือพิมพ์ข้อความ', 'Browser ini tidak mendukung input suara. Gunakan mikrofon keyboard atau ketik pesan.', '此瀏覽器不支援語音輸入。請使用鍵盤麥克風或直接輸入文字。', 'Ce navigateur ne prend pas en charge la saisie vocale. Utilisez le micro du clavier ou tapez votre message.', 'هذا المتصفح لا يدعم الإدخال الصوتي. استخدم ميكروفون لوحة المفاتيح أو اكتب رسالتك.', 'यह ब्राउज़र वॉइस इनपुट का समर्थन नहीं करता। कीबोर्ड माइक का उपयोग करें या संदेश टाइप करें।'],
    'micErrPerm': ['마이크 권한이 필요합니다 — 브라우저의 사이트 설정에서 마이크를 「허용」으로 바꿔 주세요', 'Microphone permission needed — allow the microphone in your browser’s site settings', '需要麦克风权限 — 请在浏览器的网站设置中允许使用麦克风', 'マイクの許可が必要です — ブラウザのサイト設定でマイクを「許可」にしてください', 'Нужен доступ к микрофону — разрешите микрофон в настройках сайта в браузере', 'Se necesita permiso de micrófono — permite el micrófono en los ajustes del sitio de tu navegador', 'Cần quyền truy cập micrô — hãy cho phép micrô trong cài đặt trang web của trình duyệt', 'ต้องอนุญาตไมโครโฟน — โปรดอนุญาตไมโครโฟนในการตั้งค่าเว็บไซต์ของเบราว์เซอร์', 'Perlu izin mikrofon — izinkan mikrofon di pengaturan situs browser Anda', '需要麥克風權限 — 請在瀏覽器的網站設定中允許使用麥克風', 'Autorisation du micro requise — autorisez le micro dans les paramètres du site de votre navigateur', 'يلزم إذن الميكروفون — اسمح بالميكروفون من إعدادات الموقع في المتصفح', 'माइक्रोफ़ोन की अनुमति चाहिए — ब्राउज़र की साइट सेटिंग्स में माइक्रोफ़ोन को अनुमति दें'],
    'micErrNoSpeech': ['음성이 들리지 않았어요 — 다시 눌러 말해 주세요', 'No speech detected — tap again and speak', '没有听到语音 — 请再点一下并说话', '音声が聞こえませんでした — もう一度タップして話してください', 'Речь не распознана — нажмите ещё раз и говорите', 'No se detectó voz — toca de nuevo y habla', 'Không nghe thấy giọng nói — hãy nhấn lại và nói', 'ไม่ได้ยินเสียง — โปรดแตะอีกครั้งแล้วพูด', 'Suara tidak terdengar — ketuk lagi lalu bicara', '沒有聽到語音 — 請再點一下並說話', 'Aucune voix détectée — touchez de nouveau et parlez', 'لم يُلتقط صوت — اضغط مرة أخرى وتحدّث', 'आवाज़ नहीं सुनाई दी — दोबारा टैप करके बोलें'],
    'micErrAudio': ['마이크를 찾을 수 없습니다 — 마이크가 연결되어 있는지 확인해 주세요', 'No microphone found — check that a microphone is connected', '未找到麦克风 — 请检查麦克风是否已连接', 'マイクが見つかりません — マイクが接続されているか確認してください', 'Микрофон не найден — проверьте, подключён ли микрофон', 'No se encontró micrófono — comprueba que haya uno conectado', 'Không tìm thấy micrô — kiểm tra xem micrô đã được kết nối chưa', 'ไม่พบไมโครโฟน — โปรดตรวจสอบว่าเชื่อมต่อไมโครโฟนแล้วหรือไม่', 'Mikrofon tidak ditemukan — periksa apakah mikrofon terhubung', '找不到麥克風 — 請檢查麥克風是否已連接', 'Aucun microphone trouvé — vérifiez qu’un micro est connecté', 'لم يتم العثور على ميكروفون — تحقق من توصيل الميكروفون', 'माइक्रोफ़ोन नहीं मिला — जाँचें कि माइक्रोफ़ोन कनेक्ट है या नहीं'],
    'micErrNet': ['네트워크 상태가 불안정해 음성 인식을 할 수 없어요 — 연결을 확인한 뒤 다시 시도해 주세요', 'Network problem — check your connection and try voice input again', '网络不稳定，无法进行语音识别 — 请检查网络后重试', 'ネットワークが不安定で音声認識ができません — 接続を確認して再度お試しください', 'Нестабильная сеть — распознавание речи невозможно. Проверьте подключение и повторите', 'Problema de red: no se puede usar el reconocimiento de voz. Comprueba la conexión y vuelve a intentarlo', 'Mạng không ổn định nên không thể nhận diện giọng nói — kiểm tra kết nối rồi thử lại', 'เครือข่ายไม่เสถียร จึงไม่สามารถรู้จำเสียงได้ — ตรวจสอบการเชื่อมต่อแล้วลองอีกครั้ง', 'Jaringan bermasalah sehingga pengenalan suara tidak bisa — periksa koneksi lalu coba lagi', '網路不穩定，無法進行語音辨識 — 請檢查網路後重試', 'Problème de réseau — la reconnaissance vocale est indisponible. Vérifiez votre connexion et réessayez', 'مشكلة في الشبكة — تعذّر التعرف على الصوت. تحقق من الاتصال وأعد المحاولة', 'नेटवर्क समस्या — वॉइस पहचान उपलब्ध नहीं। कनेक्शन जाँचें और फिर कोशिश करें'],
    'micErrUnknown': ['음성 인식 중 오류가 났습니다 — 다시 시도하거나 직접 입력해 주세요', 'Voice recognition error — please try again or type your message', '语音识别出错 — 请重试或直接输入', '音声認識でエラーが発生しました — もう一度試すか、直接入力してください', 'Ошибка распознавания речи — повторите попытку или введите текст', 'Error de reconocimiento de voz — vuelve a intentarlo o escribe el mensaje', 'Lỗi nhận diện giọng nói — hãy thử lại hoặc nhập trực tiếp', 'เกิดข้อผิดพลาดในการรู้จำเสียง — โปรดลองอีกครั้งหรือพิมพ์ข้อความ', 'Terjadi kesalahan pengenalan suara — coba lagi atau ketik pesan', '語音辨識發生錯誤 — 請重試或直接輸入', 'Erreur de reconnaissance vocale — réessayez ou saisissez le texte', 'حدث خطأ في التعرف على الصوت — أعد المحاولة أو اكتب رسالتك', 'वॉइस पहचान में त्रुटि — फिर कोशिश करें या संदेश टाइप करें'],
    'ttsListen': ['🔊 읽어주기', '🔊 Read aloud', '🔊 朗读', '🔊 読み上げ', '🔊 Прочитать вслух', '🔊 Leer en voz alta', '🔊 Đọc to', '🔊 อ่านออกเสียง', '🔊 Bacakan', '🔊 朗讀', '🔊 Lire à voix haute', '🔊 قراءة بصوت عالٍ', '🔊 पढ़कर सुनाएँ'],
    'ttsStop': ['⏹ 멈추기', '⏹ Stop', '⏹ 停止', '⏹ 停止', '⏹ Остановить', '⏹ Detener', '⏹ Dừng', '⏹ หยุด', '⏹ Berhenti', '⏹ 停止', '⏹ Arrêter', '⏹ إيقاف', '⏹ रोकें'],
    'ttsUnsupported': ['이 브라우저는 읽어주기를 지원하지 않아요.', 'This browser doesn’t support read-aloud.', '此浏览器不支持朗读。', 'このブラウザは読み上げに対応していません。', 'Этот браузер не поддерживает чтение вслух.', 'Este navegador no admite la lectura en voz alta.', 'Trình duyệt này không hỗ trợ đọc to.', 'เบราว์เซอร์นี้ไม่รองรับการอ่านออกเสียง', 'Browser ini tidak mendukung bacakan.', '此瀏覽器不支援朗讀。', 'Ce navigateur ne prend pas en charge la lecture à voix haute.', 'هذا المتصفح لا يدعم القراءة بصوت عالٍ.', 'यह ब्राउज़र पढ़कर सुनाने का समर्थन नहीं करता।'],
    'ttsNo': ['이 기기에서는 소리가 나오지 않아요 — 화면으로 봐 주세요.', 'No sound on this device — please read it on screen.', '此设备无法播放声音 — 请看屏幕。', 'この端末では音が出ません — 画面でご確認ください。', 'На этом устройстве нет звука — прочитайте на экране.', 'Este dispositivo no tiene sonido: léelo en pantalla.', 'Thiết bị này không phát được âm thanh — hãy xem trên màn hình.', 'อุปกรณ์นี้ไม่มีความเสียง — โปรดดูบนหน้าจอ', 'Perangkat ini tidak mengeluarkan suara — lihat di layar.', '此裝置無法播放聲音 — 請看螢幕。', 'Pas de son sur cet appareil — lisez à l’écran.', 'لا يوجد صوت على هذا الجهاز — اقرأه على الشاشة.', 'इस डिवाइस पर ध्वनि नहीं है — स्क्रीन पर देखें।'],
    'login': ['로그인', 'Sign in', '登录', 'ログイン', 'Вход', 'Entrar', 'Đăng nhập', 'เข้าสู่ระบบ', 'Masuk', '登入', 'Connexion', 'تسجيل الدخول', 'साइन इन']
  });
  /* 2026-12-27 — 🔒 비로그인 방문자 대화방 목록 잠금 안내 */
  Object.assign(D, {
    'lockTitle': ['참여 중인 대화방 목록은 로그인 또는 방 코드·초대 링크로 입장할 때만 확인할 수 있습니다.', 'The list of conversations is visible only after signing in, or when you enter with a room code or invite link.', '参与中的对话列表只有登录后，或通过房间代码·邀请链接进入后才能查看。', '参加中のトーク一覧はログイン後、またはルームコード・招待リンクで入室したときだけ確認できます。', 'Список бесед виден только после входа или при заходе по коду комнаты либо по ссылке-приглашению.', 'La lista de conversaciones solo se ve al iniciar sesión o al entrar con un código de sala o enlace de invitación.', 'Danh sách phòng trò chuyện chỉ xem được sau khi đăng nhập hoặc khi vào bằng mã phòng hay liên kết mời.', 'รายการห้องสนทนาแสดงได้เมื่อเข้าสู่ระบบ หรือเมื่อเข้าห้องด้วยรหัสห้องหรือลิงก์เชิญเท่านั้น', 'Daftar ruang obrolan hanya terlihat setelah masuk, atau saat masuk dengan kode ruang atau tautan undangan.', '參與中的對話列表只有登入後，或透過房間代碼·邀請連結進入後才能查看。', 'La liste des conversations n’est visible qu’après connexion ou en entrant avec un code de salle ou un lien d’invitation.', 'قائمة المحادثات تظهر فقط بعد تسجيل الدخول أو عند الدخول عبر رمز الغرفة أو رابط الدعوة.', 'बातचीत की सूची साइन इन करने या रूम कोड·आमंत्रण लिंक से जुड़ने पर ही दिखती है।'],
    'lockSub': ['방 코드나 초대 링크(QR)로는 로그인 없이 바로 입장할 수 있습니다.', 'You can enter right away with a room code or invite link (QR) — no sign-in needed.', '用房间代码或邀请链接（QR）可无需登录直接进入。', 'ルームコードや招待リンク（QR）ならログインなしでそのまま入室できます。', 'По коду комнаты или ссылке-приглашению (QR) можно войти сразу, без входа.', 'Con un código de sala o enlace de invitación (QR) entras al instante, sin iniciar sesión.', 'Vào ngay bằng mã phòng hoặc liên kết mời (QR), không cần đăng nhập.', 'เข้าห้องได้ทันทีด้วยรหัสห้องหรือลิงก์เชิญ (QR) โดยไม่ต้องเข้าสู่ระบบ', 'Langsung masuk dengan kode ruang atau tautan undangan (QR), tanpa perlu masuk.', '用房間代碼或邀請連結（QR）可免登入直接進入。', 'Avec un code de salle ou un lien d’invitation (QR), vous entrez sans connexion.', 'يمكنك الدخول فوراً برمز الغرفة أو رابط الدعوة (QR) دون تسجيل دخول.', 'रूम कोड या आमंत्रण लिंक (QR) से बिना साइन इन तुरंत जुड़ सकते हैं।'],
    'lockLogin': ['로그인하고 방 목록 보기', 'Sign in to see rooms', '登录后查看房间列表', 'ログインしてルーム一覧を見る', 'Войти и увидеть список комнат', 'Iniciar sesión y ver las salas', 'Đăng nhập để xem danh sách phòng', 'เข้าสู่ระบบเพื่อดูรายการห้อง', 'Masuk untuk melihat daftar ruang', '登入後查看房間列表', 'Se connecter pour voir les salles', 'تسجيل الدخول لعرض الغرف', 'साइन इन करके रूम सूची देखें']
  });
  function t(k) {
    var a = D[k];
    if (!a) return k;
    var i = LANGS.indexOf(S.lang);
    return (i >= 0 && a[i]) ? a[i] : (a[1] || a[0] || k);
  }

  /* ---------------------------------------------------------------- sites */
  var CFG = IS_MM ? {
    site: 'mm', mark: 'MM', name: 'Mtalk', en: 'Mtalk',
    home: 'https://mantomankorea.com/', homeLabel: '맨투맨코리아',
    tagKey: 'tag.mm', heroKey: 'hero.mm.title', heroSubKey: 'hero.mm.sub',
    feat: [['🧭', 'feat.code'], ['🌐', 'feat.tr'], ['📍', 'feat.card']],
    types: ['group', 'oneone', 'living'],
    roles: ['guest', 'guide', 'staff'],
    defRole: 'guest', codePrefix: 'MM',
    quick: [['📍', 'a.meet', 'meet'], ['🗓', 'a.plan', 'plan'], ['🧭', 'a.map', 'map']],
    heroIcon: '💬'
  } : {
    site: 'mt', mark: 'MT', name: 'Mtalk', en: 'Mtalk',
    home: 'https://memberstourkorea.com/', homeLabel: '멤버스투어',
    tagKey: 'tag.mt', heroKey: 'hero.mt.title', heroSubKey: 'hero.mt.sub',
    feat: [['🔑', 'feat.code'], ['🌐', 'feat.tr'], ['🛡️', 'feat.safe']],
    types: ['partner', 'land', 'relay', 'notice', 'oneone'],
    roles: ['partner', 'land', 'host', 'staff'],
    defRole: 'partner', codePrefix: 'MT',
    quick: [['🗓', 'a.itin', 'itin'], ['🧾', 'a.quote', 'quote'], ['🏷', 'a.product', 'product']],
    heroIcon: '💬'
  };

  /* ------------------------------------------------------------- endpoints */
  var SB = {
    url: 'https://bbrdnbmhdpkxvzoqtbjs.supabase.co',
    key: 'sb_publishable_KRQt77DpmURpjOVdbA8Qpg_plVaDsHT'   /* publishable 키만 */
  };
  var WORKER = 'https://genie-api.memberstourair.workers.dev';
  function qsv(name) {
    var q = location.search.replace(/^\?/, '').split('&'), i, kv;
    for (i = 0; i < q.length; i++) {
      kv = q[i].split('=');
      if (decodeURIComponent(kv[0] || '') === name) {
        return kv.length > 1 ? decodeURIComponent((kv[1] || '').replace(/\+/g, ' ')) : '';
      }
    }
    return null;
  }
  /* 로컬 시험용: localhost 에서만 ?sb=http://127.0.0.1:PORT 로 REST 주소 변경 */
  try {
    var _sb = qsv('sb');
    if (_sb && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) { SB.url = _sb.replace(/\/+$/, ''); SB.mock = true; }
  } catch (e) { /* ignore */ }

  /* --------------------------------------------------------------- storage */
  var K = {
    rooms: 'mta_talk_rooms_' + SITE + '_v1',
    msgs: 'mta_talk_msgs_' + SITE + '_v1',
    me: 'mta_talk_me_' + SITE + '_v1',
    lang: 'mta_talk_lang_' + SITE + '_v1',
    tr: 'mta_talk_tr_v1',
    read: 'mta_talk_read_' + SITE + '_v1',
    auto: 'mta_talk_auto_' + SITE + '_v1',
    last: 'mta_talk_last_' + SITE + '_v1',
    block: 'mta_talk_block_' + SITE + '_v1',
    report: 'mta_talk_report_' + SITE + '_v1'
  };
  function lsGet(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } }

  var S = {
    lang: 'ko', me: null, rooms: [], room: null, msgs: [], type: 'all', q: '',
    db: false, mode: 'local', rt: null, autoTr: true, trCache: {}, unread: {},
    lastAt: {}, busy: false, echo: [], typing: {}, poll: null, blocks: {},
    /* 2026-12-27 — 로그인(인증) 상태: 로그인 전에는 기존 대화방 목록을 절대 불러오지·그리지 않습니다 */
    authed: false, joined: {}
  };

  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function uid() {
    try { if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); } catch (e) { /* ignore */ }
    return 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function nowISO() { return new Date().toISOString(); }
  function dayKey(iso) { var d = new Date(iso); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function fmtTime(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return '';
    try { return new Intl.DateTimeFormat(LOCALE[S.lang] || 'ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false }).format(d); }
    catch (e) { return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  }
  function dayLabel(iso) {
    var k = dayKey(iso), n = dayKey(nowISO());
    var y = new Date(); y.setDate(y.getDate() - 1);
    if (k === n) return t('today');
    if (k === dayKey(y.toISOString())) return t('yesterday');
    var d = new Date(iso);
    try { return new Intl.DateTimeFormat(LOCALE[S.lang] || 'ko-KR', { month: 'short', day: 'numeric', weekday: 'short' }).format(d); }
    catch (e) { return k; }
  }
  function initial(s) {
    var x = String(s || '').trim();
    if (!x) return '·';
    if (/^[0-9]+:/.test(x)) return x.slice(0, 3);
    if (/^[0-9]/.test(x)) return x.slice(0, 2);
    return x.slice(0, /[\uAC00-\uD7A3]/.test(x) ? 1 : 2).toUpperCase();
  }
  var PAL = IS_MM ? [
    'linear-gradient(135deg,#14B2AC,#06807D)', 'linear-gradient(135deg,#7FC8B8,#4E8F82)',
    'linear-gradient(135deg,#D6BE84,#B08C42)', 'linear-gradient(135deg,#7FB2C4,#4E8497)',
    'linear-gradient(135deg,#E0AA92,#BA7659)', 'linear-gradient(135deg,#9FC7A8,#6C9C78)'
  ] : [
    'linear-gradient(135deg,#1E7183,#0F4C5C)', 'linear-gradient(135deg,#3E6E86,#274C63)',
    'linear-gradient(135deg,#6B8F9C,#45616E)', 'linear-gradient(135deg,#C9A24A,#A17C28)',
    'linear-gradient(135deg,#2F7F76,#15544F)', 'linear-gradient(135deg,#4F6D7A,#2C4650)'
  ];
  function pal(seed) {
    var h = 0, s = String(seed || '');
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973;
    return PAL[h % PAL.length];
  }
  function toast(msg) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove('on'); }, 2200);
  }
  function copyText(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(txt).then(function () { toast(t('copied')); }, function () { fallbackCopy(txt); });
    }
    fallbackCopy(txt);
  }
  function fallbackCopy(txt) {
    try {
      var ta = document.createElement('textarea');
      ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); document.execCommand('copy');
      document.body.removeChild(ta); toast(t('copied'));
    } catch (e) { toast(txt); }
  }

  /* ---------------------------------------------------------------- seeds */
  function seedRooms() {
    var now = Date.now();
    function iso(m) { return new Date(now - m * 60000).toISOString(); }
    if (IS_MM) {
      return [
        { id: 'seed-mm-1', site: 'mm', room_code: 'MM-261211-T4P8', title: '부산 3박4일 · 12/20 출발', room_type: 'group', mask_contact: false, created_by: '이승우', created_at: iso(720), seed: true, unread: 2, last: '가이드 김도현: 08:30 서면역 2번 출구에서 만나요', lastAt: iso(6) },
        { id: 'seed-mm-2', site: 'mm', room_code: 'MM-261211-S2K6', title: '1:1 상담 · 민지님', room_type: 'oneone', mask_contact: false, created_by: '상담팀', created_at: iso(1500), seed: true, unread: 1, last: '12월 22일 출발 가능합니다', lastAt: iso(38) },
        { id: 'seed-mm-3', site: 'mm', room_code: 'MM-261211-L9H3', title: '글로벌 라이프관 · 통신 상담', room_type: 'living', mask_contact: false, created_by: 'Living Desk', created_at: iso(2600), seed: true, unread: 0, last: 'Emma: Which SIM works for 3 months?', lastAt: iso(96) },
        { id: 'seed-mm-4', site: 'mm', room_code: 'MM-261211-F5D1', title: '서울 시티투어 · 오늘 집결', room_type: 'group', mask_contact: false, created_by: '인솔자 박', created_at: iso(3000), seed: true, unread: 0, last: '📍 집결 안내 · 09:20 광화문 6번 출구', lastAt: iso(180) }
      ];
    }
    return [
      { id: 'seed-mt-1', site: 'mt', room_code: 'MT-261211-K7Q2', title: '교토 208명 단체 · 수배 조율', room_type: 'land', mask_contact: false, created_by: '이승우', created_at: iso(3000), seed: true, unread: 2, last: 'Kenji: 12/18 식사 인원 확정 부탁드립니다', lastAt: iso(4) },
      { id: 'seed-mt-2', site: 'mt', room_code: 'MT-261211-B3F9', title: '2027 파트너 제휴관 · 판매가', room_type: 'partner', mask_contact: false, created_by: '본사', created_at: iso(2800), seed: true, unread: 1, last: '입금가 기준으로 판매가 두 칸 넣어 주세요', lastAt: iso(52) },
      { id: 'seed-mt-3', site: 'mt', room_code: 'MT-261211-R8M5', title: '안심 중계 · 가족여행 4명', room_type: 'relay', mask_contact: true, created_by: '본사', created_at: iso(1200), seed: true, unread: 0, last: '연락처는 자동으로 가려져 전달됩니다', lastAt: iso(210) },
      { id: 'seed-mt-4', site: 'mt', room_code: 'MT-261211-N1C4', title: '12월 사내 공지', room_type: 'notice', mask_contact: false, created_by: '본사', created_at: iso(5000), seed: true, unread: 0, last: '12/15 오전 정산 마감 · ERP 확인', lastAt: iso(420) }
    ];
  }
  function seedMsgs() {
    if (IS_MM) {
      return {
        'MM-261211-T4P8': [
          { id: 'sm1', room_id: 'seed-mm-1', sender_name: '김도현', sender_role: 'guide', sender_lang: 'ko', body: '안녕하세요! 12월 20일 부산 3박4일 일정 담당 가이드 김도현입니다.', created_at: new Date(Date.now() - 620000).toISOString() },
          { id: 'sm2', room_id: 'seed-mm-1', sender_name: 'Mika', sender_role: 'guest', sender_lang: 'ja', body: 'こんにちは！集合時間は何時ですか？', created_at: new Date(Date.now() - 480000).toISOString() },
          { id: 'sm3', room_id: 'seed-mm-1', sender_name: '김도현', sender_role: 'guide', sender_lang: 'ko', body: '08:30 서면역 2번 출구에서 만나요. 명찰 들고 있겠습니다.', created_at: new Date(Date.now() - 360000).toISOString(), attachment_json: { kind: 'meet', label: '집결 안내', when: '12/20(일) 08:30', where: '부산 서면역 2번 출구' } },
          { id: 'sm4', room_id: 'seed-mm-1', sender_name: '이승우', sender_role: 'staff', sender_lang: 'ko', body: '숙소는 해운대 쪽으로 잡아 두었습니다. 첫날 저녁은 자유 식사입니다.', created_at: new Date(Date.now() - 600000 + 600000).toISOString() }
        ],
        'MM-261211-S2K6': [
          { id: 'sm5', room_id: 'seed-mm-2', sender_name: '상담팀', sender_role: 'staff', sender_lang: 'ko', body: '민지님, 문의 주신 12월 22일 부산 출발 3박4일 가능합니다. 2인 1실 기준으로 안내드릴게요.', created_at: new Date(Date.now() - 400000).toISOString() },
          { id: 'sm6', room_id: 'seed-mm-2', sender_name: '민지', sender_role: 'guest', sender_lang: 'ko', body: '아이 1명 포함이면 요금이 어떻게 되나요?', created_at: new Date(Date.now() - 200000).toISOString() }
        ],
        'MM-261211-L9H3': [
          { id: 'sm7', room_id: 'seed-mm-3', sender_name: 'Emma', sender_role: 'guest', sender_lang: 'en', body: 'Hi! Which SIM card is best for a 3-month stay in Seoul?', created_at: new Date(Date.now() - 900000).toISOString() },
          { id: 'sm8', room_id: 'seed-mm-3', sender_name: 'Living Desk', sender_role: 'staff', sender_lang: 'ko', body: '3개월이면 선불 eSIM보다 통신사 알뜰폰이 저렴합니다. 외국인등록증 있으면 바로 개통돼요.', created_at: new Date(Date.now() - 800000).toISOString() }
        ],
        'MM-261211-F5D1': [
          { id: 'sm9', room_id: 'seed-mm-4', sender_name: '인솔자 박', sender_role: 'staff', sender_lang: 'ko', body: '오늘 서울 시티투어 집결 안내입니다.', created_at: new Date(Date.now() - 700000).toISOString(), attachment_json: { kind: 'meet', label: '집결 안내', when: '오늘 09:20', where: '광화문역 6번 출구' } }
        ]
      };
    }
    return {
      'MT-261211-K7Q2': [
        { id: 'sm11', room_id: 'seed-mt-1', sender_name: '이승우', sender_role: 'host', sender_lang: 'ko', body: '교토 208명 단체 12/18 저녁 식사 인원을 오늘까지 확정해야 합니다. 랜드 쪽 확인 부탁드립니다.', created_at: new Date(Date.now() - 900000).toISOString() },
        { id: 'sm12', room_id: 'seed-mt-1', sender_name: 'Kenji', sender_role: 'land', sender_lang: 'ja', body: '承知しました。12月18日の夕食は208名で確保します。アレルギー対応は別途リストをいただけますか。', created_at: new Date(Date.now() - 700000).toISOString() },
        { id: 'sm13', room_id: 'seed-mt-1', sender_name: '이승우', sender_role: 'host', sender_lang: 'ko', body: '네, 알레르기 명단은 오늘 오후에 올리겠습니다. 차량 5대 배차도 함께 확인해 주세요.', created_at: new Date(Date.now() - 300000).toISOString(), attachment_json: { kind: 'doc', label: '일정표', title: '교토 208명 3박4일 최종안', url: 'https://memberstourkorea.com/#docs' } }
      ],
      'MT-261211-B3F9': [
        { id: 'sm21', room_id: 'seed-mt-2', sender_name: '본사', sender_role: 'host', sender_lang: 'ko', body: '2027 파트너 제휴관 오픈 준비입니다. 상품은 본사가 올리고, 요금 두 칸만 파트너가 넣어 주세요.', created_at: new Date(Date.now() - 1200000).toISOString() },
        { id: 'sm22', room_id: 'seed-mt-2', sender_name: '부산 하나투어', sender_role: 'partner', sender_lang: 'ko', body: '네 확인했습니다. B2C 판매가 기준으로 넣으면 되나요?', created_at: new Date(Date.now() - 600000).toISOString() }
      ],
      'MT-261211-R8M5': [
        { id: 'sm31', room_id: 'seed-mt-3', sender_name: '본사', sender_role: 'host', sender_lang: 'ko', body: '안심 중계 방입니다. 서로의 전화번호·이메일·카톡 ID는 자동으로 가려집니다.', created_at: new Date(Date.now() - 1500000).toISOString() },
        { id: 'sm32', room_id: 'seed-mt-3', sender_name: '김민지', sender_role: 'guest', sender_lang: 'ko', body: '12월 22일 출발 맞나요? 아이 1명 포함입니다.', created_at: new Date(Date.now() - 1400000).toISOString() }
      ],
      'MT-261211-N1C4': [
        { id: 'sm41', room_id: 'seed-mt-4', sender_name: '본사', sender_role: 'host', sender_lang: 'ko', body: '12월 정산 마감은 15일 오전입니다. 미니 ERP에서 파트너별 정산서를 확인해 주세요.', created_at: new Date(Date.now() - 2600000).toISOString() }
      ]
    };
  }
  var SEED_MSGS = seedMsgs();

  /* ------------------------------------------------------------ local store */
  function localRooms() {
    var a = lsGet(K.rooms, null);
    if (!Array.isArray(a)) return null;
    var have = {};
    a.forEach(function (r) { have[r.room_code] = 1; });
    var extra = seedRooms().filter(function (r) { return !have[r.room_code]; });
    return a.concat(extra);
  }
  function saveLocalRooms(arr) { lsSet(K.rooms, arr.slice(0, 80)); }
  function localMsgs(code) {
    var all = lsGet(K.msgs, null);
    if (!all || typeof all !== 'object') return (SEED_MSGS[code] || []).slice();
    var a = all[code];
    return Array.isArray(a) ? a : (SEED_MSGS[code] || []).slice();
  }
  function saveLocalMsgs(code, arr) {
    var all = lsGet(K.msgs, {}); if (!all || typeof all !== 'object') all = {};
    all[code] = arr.slice(-400);
    lsSet(K.msgs, all);
  }

  /* -------------------------------------------------------------- Supabase */
  function sbUrl(path) { return SB.url.replace(/\/+$/, '') + '/rest/v1/' + path; }
  function sbReq(method, path, body, prefer, extra) {
    var hd = {
      'apikey': SB.key, 'Authorization': 'Bearer ' + SB.key,
      'Content-Type': 'application/json', 'Prefer': prefer || 'return=representation'
    };
    if (extra) for (var k in extra) hd[k] = extra[k];
    var opt = { method: method, headers: hd, cache: 'no-store' };
    if (body !== undefined) opt.body = JSON.stringify(body);
    return fetch(sbUrl(path), opt).then(function (res) {
      return res.text().then(function (txt) {
        var data = null;
        try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = txt; }
        if (!res.ok) { var err = new Error('sb ' + res.status); err.status = res.status; err.data = data; throw err; }
        return data;
      });
    });
  }

  /* ---------------------------------------------------------------- mode UI */
  function setMode(m) {
    S.mode = m;
    var txt = (m === 'live' ? '● ' : (m === 'local' ? '○ ' : '◐ ')) + t(m === 'live' ? 'live' : (m === 'local' ? 'local' : (m === 'rest' ? 'rest' : 'connecting')));
    $$('.js-pill').forEach(function (pill) {
      pill.className = pill.className.replace(/\blive\b|\blocal\b|\bconnecting\b/g, '').replace(/\s+/g, ' ').trim() +
        ' ' + (m === 'live' ? 'live' : (m === 'local' ? 'local' : 'connecting'));
      pill.textContent = txt;
    });
    var note = $('#localNote');
    if (note) note.style.display = (m === 'local') ? '' : 'none';
  }

  /* ------------------------------------------------------------- rendering */
  function roomByCode(code) {
    for (var i = 0; i < S.rooms.length; i++) if (S.rooms[i].room_code === code) return S.rooms[i];
    return null;
  }
  function lastMsgOf(r) {
    if (r.last) return r.last;
    var a = (S.room && S.room.room_code === r.room_code) ? S.msgs : localMsgs(r.room_code);
    var m = a && a.length ? a[a.length - 1] : null;
    if (!m) return '';
    return (m.sender_name ? m.sender_name + ': ' : '') + (m.attachment_json ? '📎 ' + m.attachment_json.label : String(m.body || '').slice(0, 60));
  }
  function roomTime(r) {
    var iso = r.lastAt || (r.created_at || '');
    if (!iso) return '';
    var d = new Date(iso), n = new Date();
    if (isNaN(d)) return '';
    if (dayKey(iso) === dayKey(n.toISOString())) return fmtTime(iso);
    return (d.getMonth() + 1) + '/' + d.getDate();
  }
  function unreadOf(r) {
    var m = lsGet(K.read, {});
    if (m[r.room_code] === 1) return 0;
    return r.unread || 0;
  }
  function markRead(r) {
    var m = lsGet(K.read, {}); m[r.room_code] = 1; lsSet(K.read, m);
    r.unread = 0;
  }

  function renderTabs() {
    var box = $('#typeTabs');
    if (!box) return;
    var items = [['all', t('all')]].concat(CFG.types.map(function (ty) { return [ty, t('type.' + ty)]; }));
    box.innerHTML = items.map(function (it) {
      return '<button type="button" class="tk-tab' + (S.type === it[0] ? ' on' : '') + '" data-type="' + it[0] + '">' + esc(it[1]) + '</button>';
    }).join('');
    $$('.tk-tab', box).forEach(function (b) {
      b.addEventListener('click', function () { S.type = b.getAttribute('data-type'); renderTabs(); renderRooms(); });
    });
  }

  function roomAvatar(r) {
    var mt = maskTitle(r.title);
    return '<span class="av" style="background:' + pal(r.room_code || r.title) + '">' + esc(initial(mt)) + (r.seed ? '' : '<span class="dot on"></span>') + '</span>';
  }

  /* 2026-12-27 — 비로그인 방문자: 대화방 목록 대신 잠금 안내 + 로그인 · 코드로 입장 */
  function lockNoteHTML() {
    return '<div class="tk-empty-list tk-lock" id="tkLockNote">' +
      '<span class="tkl-ico" aria-hidden="true">🔒</span>' +
      '<b>' + esc(t('lockTitle')) + '</b>' +
      '<span class="tkl-sub">' + esc(t('lockSub')) + '</span>' +
      '<span class="tkl-btns">' +
      '<button type="button" class="btn primary tk-go" id="lockLogin">' + esc(t('lockLogin')) + '</button>' +
      '<button type="button" class="btn ghost tk-go" id="lockJoin">🔑 ' + esc(t('joinByCode')) + '</button>' +
      '</span></div>';
  }
  function bindLock(box) {
    var lg = $('#lockLogin', box);
    if (lg) lg.addEventListener('click', openLogin);
    var jn = $('#lockJoin', box);
    if (jn) jn.addEventListener('click', function () { openJoin(''); });
  }

  function renderRooms() {
    var box = $('#roomList');
    if (!box) return;
    var locked = !S.authed;                 /* 로그인 전에는 목록을 절대 그리지 않습니다 */
    var list = S.rooms.filter(function (r) {
      if (locked && !S.joined[r.room_code]) return false;   /* 이번에 코드·링크로 직접 입장한 방만 */
      if (S.type !== 'all' && r.room_type !== S.type) return false;
      if (S.q) {
        var q = S.q.toLowerCase();
        if ((r.title || '').toLowerCase().indexOf(q) < 0 && (r.room_code || '').toLowerCase().indexOf(q) < 0) return false;
      }
      return true;
    });
    list.sort(function (a, b) {
      var ta = new Date(a.lastAt || a.created_at || 0).getTime() || 0;
      var tb = new Date(b.lastAt || b.created_at || 0).getTime() || 0;
      return tb - ta;
    });
    var head = locked ? lockNoteHTML() : '';
    if (!list.length) {
      if (locked) { box.innerHTML = head; bindLock(box); return; }
      box.innerHTML = '<div class="tk-empty-list"><b>' + esc(t('emptyRooms')) + '</b>' + esc(t('emptyRoomSub')) +
        (S.db ? '<br><button type="button" class="btn tk-go ghost" id="emptyNew" style="max-width:220px;margin:12px auto 0">＋ ' + esc(t('newRoom')) + '</button>' : '') + '</div>';
      var eb = $('#emptyNew');
      if (eb) eb.addEventListener('click', function () { openNewRoom(); });
      return;
    }
    box.innerHTML = head + list.map(function (r, i) {
      var un = unreadOf(r);
      var pv = lastMsgOf(r);
      var c = String(pv).indexOf(': ');
      if (c > 0 && isBlocked(String(pv).slice(0, c))) pv = '🚫 ' + t('blockedMsg');
      return '<button type="button" class="tk-room' + (S.room && S.room.room_code === r.room_code ? ' on' : '') + '" data-i="' + i + '">' +
        roomAvatar(r) +
        '<span class="bd"><span class="r1"><b>' + esc(maskTitle(r.title)) + '</b><time>' + esc(roomTime(r)) + '</time></span>' +
        '<span class="r2"><span class="tagx">' + esc(t('type.' + r.room_type)) + '</span>' +
        (r.mask_contact ? '<span class="maskx">🔒</span>' : '') +
        '<p>' + esc(maskPreview(pv)) + '</p>' + (un ? '<span class="unread">' + un + '</span>' : '') + '</span></span></button>';
    }).join('');
    if (locked) bindLock(box);
    $$('.tk-room', box).forEach(function (b) {
      b.addEventListener('click', function () {
        var r = list[parseInt(b.getAttribute('data-i'), 10)];
        if (r) openRoom(r);
      });
    });
  }

  function attHTML(at) {
    if (!at) return '';
    var icon = at.kind === 'product' ? '🏷' : (at.kind === 'meet' ? '📍' : (at.kind === 'map' ? '🧭' : '📄'));
    var title = at.title || at.value || at.where || at.label || '';
    var sub = '';
    if (at.kind === 'meet') {
      title = at.when || at.where || at.label || '';
      sub = (at.when && at.where) ? at.where : '';
    } else if (at.kind === 'product') sub = at.code || at.value || '';
    else if (at.kind === 'map') { title = at.title || at.where || ''; sub = ''; }
    else if (at.url) sub = at.url;
    return '<div class="tk-card"><div class="ch">' + icon + ' ' + esc(at.label || '') + '</div>' +
      (title ? '<div class="ct">' + esc(title) + '</div>' : '') +
      (sub && sub !== title ? '<div class="cv">' + esc(sub) + '</div>' : '') +
      (at.url ? '<a href="' + esc(at.url) + '" target="_blank" rel="noopener">↗ ' + esc(t('siteHome')) + '</a>' : '') +
      '</div>';
  }

  function maskContact(s) {
    return String(s || '')
      .replace(/(?:\+?82[-\s]?)?0?1[016789][-\s.]?\d{3,4}[-\s.]?\d{4}/g, '010-****-****')
      .replace(/\b\d{2,3}[-\s]\d{3,4}[-\s]\d{4}\b/g, '***-****-****')
      .replace(/[\w.+-]+@[\w-]+\.[A-Za-z]{2,}/g, '****@****')
      .replace(/(?:https?:\/\/)?(?:open\.kakao\.com|t\.me)\/[^\s]+/gi, '[링크 비공개]')
      .replace(/(카카오톡|카톡|kakaotalk|kakao|kakaoid)\s*[:：]?\s*[A-Za-z0-9._-]{3,}/gi, '카톡 ****');
  }

  /* ------------------------------------------------- 보안 마스킹 (2026-12-27)
     공개 카드·목록에 타인의 예약번호·실명이 그대로 보이지 않도록 기본 적용합니다.
     · MTA-261220-GWNK → MTA-***   · 이승우 → 이*우   · Test User → T*** U***  */
  var MASK_CODE_RE = /\b([A-Za-z]{2,4})-[A-Za-z0-9]{2,}(?:-[A-Za-z0-9]{2,})?\b/g;
  function maskCodes(s) {
    return String(s == null ? '' : s).replace(MASK_CODE_RE, function (m, p) { return p.toUpperCase() + '-***'; });
  }
  function maskCode(s) {
    var c = String(s == null ? '' : s).trim();
    if (!c) return '';
    return c.replace(/^([A-Za-z]{2,4})-[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/, function (m, p) { return p.toUpperCase() + '-***'; });
  }
  function maskWord(w) {
    if (/^[가-힣]{2,8}$/.test(w)) {
      if (w.length <= 2) return w.charAt(0) + '*';
      return w.charAt(0) + w.slice(1, -1).replace(/./g, '*') + w.charAt(w.length - 1);
    }
    if (/^[A-Za-z][A-Za-z'.-]+$/.test(w)) return w.charAt(0) + w.slice(1).replace(/./g, '*');
    return w;
  }
  function maskName(s) {
    var x = String(s == null ? '' : s).trim();
    if (!x) return '';
    if (/^(?:지니\s*AI|Genie\s*AI|Mtalk|본사|운영팀|상담팀|Living\s*Desk)$/i.test(x)) return x;
    return x.split(/\s+/).map(maskWord).join(' ');
  }
  /* 「· 이름」 꼴의 꼬리 — 사람/업체 이름처럼 생긴 말만 가림 (「12/20 출발」 같은 말은 그대로) */
  function maskTrailingName(nm) {
    var s = String(nm == null ? '' : nm).trim();
    if (!s) return nm;
    var toks = s.split(/\s+/);
    if (toks.length > 3) return nm;
    for (var i = 0; i < toks.length; i++) {
      if (!/^[가-힣]{2,6}$/.test(toks[i]) && !/^[A-Za-z][A-Za-z'.-]*$/.test(toks[i]) && !/^[○●◯OoXx*]{2,}$/.test(toks[i])) return nm;
    }
    return toks.map(maskWord).join(' ');
  }
  function maskTitle(s) {
    var x = String(s == null ? '' : s);
    var hadCode = /\b[A-Za-z]{2,4}-[A-Za-z0-9]{2,}(?:-[A-Za-z0-9]{2,})?\b/.test(x);
    x = maskCodes(x);
    if (hadCode || /^(?:내\s*예약|My\s*bookings?|판매사\s*등록)/i.test(x)) {
      x = x.replace(/(·\s*)([^·]{1,24}?)\s*$/, function (m, sep, nm) { return sep + maskTrailingName(nm); });
    }
    return maskContact(x);
  }
  function maskPreview(pv) {
    var s = String(pv == null ? '' : pv);
    var i = s.indexOf(': ');
    if (i > 0 && i <= 24) s = maskName(s.slice(0, i)) + ': ' + s.slice(i + 2);
    return maskCodes(s);
  }
  function isSignedIn() {
    try { return !!(window.MTA_ACCOUNT && typeof window.MTA_ACCOUNT.signedIn === 'function' && window.MTA_ACCOUNT.signedIn()); } catch (e) { return false; }
  }
  function openLogin() {
    try { if (window.MTA_ACCOUNT && typeof window.MTA_ACCOUNT.open === 'function') { window.MTA_ACCOUNT.open(); return; } } catch (e) { /* ignore */ }
    try { location.href = CFG.home; } catch (e2) { /* ignore */ }
  }
  function paintLock() {
    var app = $('#app');
    if (app) app.classList.toggle('locked', !S.authed);
  }

  function renderMsgs() {
    var box = $('#msgs');
    if (!box || !S.room) return;
    var list = S.msgs.slice().sort(function (a, b) { return new Date(a.created_at) - new Date(b.created_at); });
    /* 차단한 사람의 연속 메시지는 한 줄로 접는다 */
    var items = [], lastBlk = null;
    list.forEach(function (m) {
      var mine = S.me && m.sender_name === S.me.name && String(m.sender_role) === String(S.me.role);
      if (!mine && isBlocked(m.sender_name)) {
        if (lastBlk && lastBlk.name === m.sender_name && dayKey(lastBlk.at) === dayKey(m.created_at)) { lastBlk.n++; return; }
        lastBlk = { type: 'blk', name: m.sender_name, n: 1, at: m.created_at };
        items.push(lastBlk);
        return;
      }
      lastBlk = null;
      items.push({ type: 'msg', m: m, mine: mine });
    });
    var html = '', lastDay = '';
    if (!items.length) {
      html = '<div class="tk-empty-list" style="margin:auto"><b>' + esc(t('firstMsg')) + '</b></div>';
    }
    items.forEach(function (it) {
      var iso = it.type === 'blk' ? it.at : it.m.created_at;
      var dk = dayKey(iso);
      if (dk !== lastDay) { lastDay = dk; html += '<div class="tk-day">' + esc(dayLabel(iso)) + '</div>'; }
      if (it.type === 'blk') {
        html += '<div class="tk-blkline"><span class="bi">🚫</span><span class="bt">' + esc(t('blockedMsg')) +
          ' · <b>' + esc(it.name) + '</b>' + (it.n > 1 ? ' · ' + it.n : '') + '</span>' +
          '<button type="button" class="tk-ublk" data-unblock="' + esc(it.name) + '">' + esc(t('unblock')) + '</button></div>';
        return;
      }
      var m = it.m, mine = it.mine;
      var body = String(m.body == null ? '' : m.body);
      if (S.room.mask_contact) body = maskContact(body);
      var at = m.attachment_json;
      if (typeof at === 'string') { try { at = JSON.parse(at); } catch (e) { at = null; } }
      var foreign = m.sender_lang && m.sender_lang !== S.lang;
      var isAi = String(m.sender_role) === 'ai';
      html += '<div class="tk-m' + (mine ? ' mine' : '') + (isAi ? ' ai' : '') + '" data-id="' + esc(m.id) + '">' +
        (mine ? '' : '<span class="mav" style="background:' + pal(m.sender_name) + '">' + esc(initial(m.sender_name)) + '</span>') +
        '<div class="body">' +
        (mine ? '' : '<div class="who"><b>' + esc(m.sender_name || '·') + '</b>' +
          (m.sender_role && t('role.' + m.sender_role) !== m.sender_name ? '<span class="role">' + esc(t('role.' + m.sender_role) === 'role.' + m.sender_role ? m.sender_role : t('role.' + m.sender_role)) + '</span>' : '') +
          (m.sender_lang ? '<span class="lg">' + esc(m.sender_lang) + '</span>' : '') + '</div>') +
        '<div class="tk-bubble">' + esc(body).replace(/\n/g, '<br>') + '</div>' +
        (at ? attHTML(at) : '') +
        '<div class="trslot" data-lang="' + esc(m.sender_lang || '') + '"></div>' +
        '<div class="meta"><span>' + esc(fmtTime(m.created_at)) + '</span>' +
        '<button type="button" class="ttsbtn" data-id="' + esc(m.id) + '" aria-pressed="false" aria-label="' + esc(t('ttsListen')) + '" title="' + esc(t('ttsListen')) + '">🔊</button>' +
        (foreign ? '<button type="button" class="trbtn" data-id="' + esc(m.id) + '">🌐 ' + esc(t('translate')) + '</button>' : '') +
        (mine ? '' : '<button type="button" class="safebtn" data-name="' + esc(m.sender_name || '') + '" data-role="' + esc(m.sender_role || '') + '" aria-label="' + esc(t('report')) + '" title="' + esc(t('report')) + '">⚠️</button>') +
        '</div></div></div>';
    });
    if (AI.typing && S.room) {
      html += '<div class="tk-m ai tk-ai-typing"><span class="mav" style="background:#0FA3A0">🤖</span>' +
        '<div class="body"><div class="who"><b>지니 AI</b><span class="role">AI</span></div>' +
        '<div class="tk-bubble ai-dots"><i></i><i></i><i></i></div></div></div>';
    }
    box.innerHTML = html;
    box.scrollTop = box.scrollHeight;
    paintSpeakState();
    $$('.trbtn', box).forEach(function (b) {
      b.addEventListener('click', function () {
        var m = findMsg(b.getAttribute('data-id'));
        if (m) doTranslate(m, true);
      });
    });
    $$('.safebtn', box).forEach(function (b) {
      b.addEventListener('click', function () { openUserActions(b.getAttribute('data-name'), b.getAttribute('data-role')); });
    });
    $$('.tk-ublk', box).forEach(function (b) {
      b.addEventListener('click', function () { unblockUser(b.getAttribute('data-unblock')); });
    });
    /* 자동 번역: 외국어 메시지 (차단한 사람은 건너뛴다) */
    if (S.autoTr) {
      list.forEach(function (m) {
        var mine = S.me && m.sender_name === S.me.name && String(m.sender_role) === String(S.me.role);
        if (mine || isBlocked(m.sender_name)) return;
        if (!m.sender_lang || m.sender_lang === S.lang) return;
        doTranslate(m, false);
      });
    }
  }

  function roleName(r) {
    if (!r) return '';
    var x = t('role.' + r);
    return x === 'role.' + r ? String(r) : x;
  }

  /* ----------------------------------------------------------- safety · block */
  function blocksLoad() {
    var b = lsGet(K.block, null);
    S.blocks = (b && typeof b === 'object' && !Array.isArray(b)) ? b : {};
  }
  function blocksSave() { lsSet(K.block, S.blocks); }
  function isBlocked(name) { return !!(name && S.blocks[name]); }
  function blockCount() { return Object.keys(S.blocks).length; }
  function blockUser(name, role) {
    if (!name) return;
    S.blocks[name] = { role: role || '', room: S.room ? (S.room.title || S.room.room_code || '') : '', at: nowISO() };
    blocksSave();
    toast(t('blocked'));
    renderMsgs(); renderRooms();
  }
  function unblockUser(name) {
    if (!S.blocks[name]) return;
    delete S.blocks[name];
    blocksSave();
    toast(t('unblocked'));
    renderMsgs(); renderRooms();
  }

  function reportPayload(target, role, reasonKey, detail) {
    var r = S.room || {};
    var me = S.me || {};
    var reasonKo = (D['r.' + reasonKey] || [reasonKey])[0];
    var siteName = IS_MM ? '맨투맨코리아(mantomankorea.com)' : '멤버스투어(memberstourkorea.com)';
    var lines = [
      '[Mtalk 신고]',
      '사이트 : ' + siteName,
      '방 : ' + (r.title || '-') + ' (' + (r.room_code || '-') + ')',
      '대상 : ' + (target ? target + (role ? ' (' + ((D['role.' + role] || [role])[0]) + ')' : '') : '대화방 전체'),
      '사유 : ' + reasonKo,
      '상세 : ' + (detail || '-'),
      '신고자 : ' + (me.name || '익명') + (me.role ? ' · ' + ((D['role.' + me.role] || [me.role])[0]) : ''),
      '언어 : ' + (S.lang || 'ko'),
      '시각 : ' + nowISO()
    ];
    return {
      kind: 'talk_report',
      name: me.name || '익명',
      phone: '', email: '',
      message: lines.join('\n'),
      lang: S.lang || 'ko',
      status: 'new',
      site: IS_MM ? 'mantomankorea' : 'memberstourkorea'
    };
  }

  /* Prefer: return=minimal — anon 은 INSERT 만 열려 있어 representation 응답은 RLS 에 막힌다 */
  function postReport(payload) {
    return fetch(sbUrl('inquiries'), {
      method: 'POST',
      headers: {
        'apikey': SB.key, 'Authorization': 'Bearer ' + SB.key,
        'Content-Type': 'application/json', 'Prefer': 'return=minimal'
      },
      body: JSON.stringify(payload),
      cache: 'no-store'
    }).then(function (res) {
      if (!res.ok) { var e = new Error('report ' + res.status); e.status = res.status; throw e; }
      return true;
    });
  }
  function queueReport(p) {
    var a = lsGet(K.report, []);
    if (!Array.isArray(a)) a = [];
    a.unshift(p);
    lsSet(K.report, a.slice(0, 20));
  }
  function flushReports() {
    var a = lsGet(K.report, []);
    if (!Array.isArray(a) || !a.length) return;
    var rest = a.slice();
    (function next() {
      if (!rest.length) { lsSet(K.report, []); return; }
      postReport(rest[0]).then(function () {
        rest.shift(); lsSet(K.report, rest.slice());
        next();
      }).catch(function () { /* 다음 기회에 */ });
    })();
  }

  function openUserActions(name, role) {
    var blk = isBlocked(name);
    openSheet('<h3>' + esc(name || '·') + '</h3><p class="sub">' +
      esc([roleName(role), S.room ? S.room.title : ''].filter(Boolean).join(' · ')) + '</p>' +
      '<button type="button" class="tk-go" id="uaRep">⚠️ ' + esc(t('report')) + '</button>' +
      '<button type="button" class="tk-go ghost" id="uaBlk">' + (blk ? '✓ ' + esc(t('unblock')) : '🚫 ' + esc(t('block'))) + '</button>');
    $('#uaRep').addEventListener('click', function () { openReport(name, role); });
    $('#uaBlk').addEventListener('click', function () {
      if (blk) { unblockUser(name); closeModal(); }
      else { blockUser(name, role); openSafety(); }
    });
  }

  function openSafety() {
    var r = S.room;
    if (!r) return;
    var me = S.me || {};
    var seen = {}, people = [];
    S.msgs.forEach(function (m) {
      var n = m.sender_name;
      if (!n) return;
      if (me.name && n === me.name) return;
      if (!seen[n]) { seen[n] = { name: n, role: m.sender_role || '', n: 0 }; people.push(seen[n]); }
      seen[n].n++;
    });
    var rows = people.map(function (p) {
      var blk = isBlocked(p.name);
      return '<div class="tk-person">' +
        '<span class="pv" style="background:' + pal(p.name) + '">' + esc(initial(p.name)) + '</span>' +
        '<span class="pn"><b>' + esc(p.name) + '</b><small>' + esc(roleName(p.role)) + (p.n ? ' · ' + p.n : '') + '</small></span>' +
        '<button type="button" class="tk-pb" data-rep="' + esc(p.name) + '" data-role="' + esc(p.role) + '">⚠ ' + esc(t('report')) + '</button>' +
        '<button type="button" class="tk-pb' + (blk ? ' on' : ' dgr') + '" data-blk="' + esc(p.name) + '" data-role="' + esc(p.role) + '">' +
          (blk ? '✓ ' + esc(t('unblock')) : '🚫 ' + esc(t('block'))) + '</button></div>';
    }).join('');
    openSheet('<h3>🛡️ ' + esc(t('safety')) + '</h3><p class="sub">' + esc(t('safetySub')) + '</p>' +
      (rows
        ? '<div class="tk-sechd">' + esc(t('participants')) + '</div><div class="tk-people">' + rows + '</div>'
        : '<div class="tk-blank">' + esc(t('noPeople')) + '</div>') +
      '<div class="tk-secbtns">' +
        '<button type="button" class="tk-go ghost" id="roomRep">⚠ ' + esc(t('reportRoom')) + '</button>' +
        '<button type="button" class="tk-go ghost" id="blkList">🚫 ' + esc(t('blockList')) + ' (' + blockCount() + ')</button>' +
      '</div>');
    $$('#modal .tk-pb').forEach(function (b) {
      b.addEventListener('click', function () {
        var bn = b.getAttribute('data-blk');
        if (bn) {
          if (isBlocked(bn)) unblockUser(bn); else blockUser(bn, b.getAttribute('data-role'));
          openSafety();
          return;
        }
        var rp = b.getAttribute('data-rep');
        if (rp) openReport(rp, b.getAttribute('data-role'));
      });
    });
    $('#roomRep').addEventListener('click', function () { openReport('', ''); });
    $('#blkList').addEventListener('click', openBlockList);
  }

  function openBlockList() {
    var ks = Object.keys(S.blocks);
    openSheet('<h3>🚫 ' + esc(t('blockList')) + '</h3><p class="sub">' + esc(t('blockListSub')) + '</p>' +
      (ks.length
        ? '<div class="tk-people">' + ks.map(function (n) {
            var b = S.blocks[n] || {};
            return '<div class="tk-person"><span class="pv" style="background:' + pal(n) + '">' + esc(initial(n)) + '</span>' +
              '<span class="pn"><b>' + esc(n) + '</b><small>' + esc(b.room || '') + '</small></span>' +
              '<button type="button" class="tk-pb on" data-unblk="' + esc(n) + '">✓ ' + esc(t('unblock')) + '</button></div>';
          }).join('') + '</div>'
        : '<div class="tk-blank">' + esc(t('noBlocked')) + '</div>'));
    $$('#modal .tk-pb').forEach(function (b) {
      b.addEventListener('click', function () {
        var n = b.getAttribute('data-unblk');
        if (n) { unblockUser(n); openBlockList(); }
      });
    });
  }

  function openReport(target, role) {
    if (!S.room) return;
    var reasons = ['spam', 'abuse', 'fraud', 'bad', 'other'];
    openSheet('<h3>⚠️ ' + esc(t('report')) + '</h3><p class="sub">' +
      esc(t('target')) + ': <b>' + esc(target || t('wholeRoom')) + '</b> · ' + esc(S.room.title || '') + '</p>' +
      '<div class="tk-sechd">' + esc(t('reasonTitle')) + '</div>' +
      '<div class="tk-radios" id="rRadios">' + reasons.map(function (k) {
        return '<button type="button" class="tk-radio" data-r="' + k + '" aria-pressed="false"><i></i>' + esc(t('r.' + k)) + '</button>';
      }).join('') + '</div>' +
      '<label class="tk-f"><span>' + esc(t('reportDetail')) + '</span><textarea id="rDetail" maxlength="300" placeholder="' + esc(t('detailPh')) + '"></textarea></label>' +
      '<div class="tk-err" id="rErr"></div>' +
      '<button type="button" class="tk-go" id="rGo">⚠️ ' + esc(t('reportSend')) + '</button>');
    var reason = '';
    $$('#rRadios .tk-radio').forEach(function (b) {
      b.addEventListener('click', function () {
        reason = b.getAttribute('data-r');
        $$('#rRadios .tk-radio').forEach(function (o) {
          var on = (o === b);
          o.classList.toggle('on', on);
          o.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        $('#rErr').classList.remove('on');
      });
    });
    $('#rGo').addEventListener('click', function () {
      var err = $('#rErr');
      if (!reason) { err.textContent = t('reasonTitle'); err.classList.add('on'); return; }
      var payload = reportPayload(target, role, reason, $('#rDetail').value.trim());
      var btn = this;
      btn.disabled = true;
      btn.style.opacity = '.6';
      postReport(payload).then(function () {
        closeModal(); toast(t('reported'));
      }).catch(function () {
        queueReport(payload); closeModal(); toast(t('reportFail'));
      });
    });
  }

  function findMsg(id) { for (var i = 0; i < S.msgs.length; i++) if (S.msgs[i].id === id) return S.msgs[i]; return null; }
  function slotFor(id) { return $('.tk-m[data-id="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"] .trslot'); }

  function trCacheGet(text) { return S.trCache[S.lang + '|' + text] || null; }
  function trCacheSet(text, v) {
    S.trCache[S.lang + '|' + text] = v;
    var ks = Object.keys(S.trCache);
    if (ks.length > 400) delete S.trCache[ks[0]];
    lsSet(K.tr, S.trCache);
  }

  var trQueue = [], trRunning = 0;
  function doTranslate(m, force) {
    var text = String(m.body || '').trim();
    if (!text || !m.sender_lang || m.sender_lang === S.lang) return;
    var slot = slotFor(m.id);
    if (!slot) return;
    if (slot.getAttribute('data-shown') === '1' && !force) return;
    slot.setAttribute('data-shown', '1');
    var hit = trCacheGet(text);
    if (hit) { paintTr(slot, hit); return; }
    slot.innerHTML = '<div class="tk-tr load"><i></i><i></i><i></i></div>';
    trQueue.push({ m: m, text: text, slot: slot, force: !!force });
    pumpTr();
  }
  function pumpTr() {
    if (trRunning >= 2 || !trQueue.length) return;
    var job = trQueue.shift();
    trRunning++;
    fetch(WORKER + '/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        lang: S.lang, site: SITE,
        messages: [{
          role: 'user',
          content: 'Translate the message below into ' + (ASK[S.lang] || 'English') +
            '. Output only the translation, with no explanation and no quotes.\n\n' + job.text
        }]
      })
    }).then(function (r) { return r.json(); }).then(function (j) {
      trRunning--;
      if (j && j.ok && j.reply) {
        trCacheSet(job.text, j.reply);
        var cur = slotFor(job.m.id) || job.slot;
        paintTr(cur, j.reply);
      } else {
        var cur2 = slotFor(job.m.id) || job.slot;
        if (cur2) { if (job.force) cur2.innerHTML = '<div class="tk-tr">' + esc(t('trFail')) + '</div>'; else cur2.innerHTML = ''; }
      }
      pumpTr();
    }).catch(function () {
      trRunning--;
      var cur3 = slotFor(job.m.id) || job.slot;
      if (cur3) { if (job.force) cur3.innerHTML = '<div class="tk-tr">' + esc(t('trFail')) + '</div>'; else cur3.innerHTML = ''; }
      pumpTr();
    });
  }
  function paintTr(slot, txt) {
    if (!slot) return;
    var row = slot.parentNode && slot.parentNode.parentNode;
    var mid = (row && row.getAttribute) ? row.getAttribute('data-id') : '';
    if (mid) TR_READ[mid] = { text: txt, lang: S.lang };
    slot.innerHTML = '<div class="tk-tr"><em>🌐 ' + esc(t('translated')) + ' · ' + esc(LNAME[S.lang] || '') + '</em>' + esc(txt) +
      (mid ? '<button type="button" class="ttsbtn tr" data-id="' + esc(mid) + '" aria-pressed="false" aria-label="' + esc(t('ttsListen')) + '" title="' + esc(t('ttsListen')) + '">🔊</button>' : '') +
      '</div>';
    paintSpeakState();
  }

  /* ============================================================ 🎤 음성 입력 · 🔊 읽어주기 (2026-12-26)
     · 마이크: SpeechRecognition/webkitSpeechRecognition — 한 번 누르면 듣고, 다시 누르면 멈춤.
       듣는 동안 입력창에 말한 내용이 바로 찍히고, 멈추면 그대로 남아 고쳐서 보낼 수 있습니다.
     · 읽어주기: speechSynthesis — 말풍선마다 🔊. 번역문이 있으면 번역문(내 언어)을 먼저 읽습니다.
       같은 말풍선을 다시 누르면 멈추고, 방을 닫거나 페이지를 떠나면 자동으로 멈춥니다. */
  var TR_READ = {};            /* msg id → { text, lang } 번역문이 그려졌을 때 읽을 내용 */
  var voiceCache = null;
  var VOICE_RATE = { ko: 0.96, ja: 0.96, zh: 0.96, 'zh-TW': 0.96 };
  try {
    if ('speechSynthesis' in window && typeof window.speechSynthesis.addEventListener === 'function') {
      window.speechSynthesis.addEventListener('voiceschanged', function () {
        try { voiceCache = window.speechSynthesis.getVoices() || []; } catch (e) { /* ignore */ }
      });
    }
  } catch (e) { /* ignore */ }
  function speechLocale(l) { return LOCALE[l] || 'en-US'; }

  /* ---- 🎤 마이크 입력 ---- */
  var MIC = { rec: null, sess: null, on: false, timer: null };
  function getSR() { return window.SpeechRecognition || window.webkitSpeechRecognition || null; }
  function micErrKey(code) {
    code = String(code || '').toLowerCase();
    if (code === 'not-allowed' || code === 'permission-denied') return 'micErrPerm';
    if (code === 'no-speech') return 'micErrNoSpeech';
    if (code === 'audio-capture') return 'micErrAudio';
    if (code === 'network') return 'micErrNet';
    return 'micErrUnknown';
  }
  function growBody() {
    var ta = $('#body');
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = Math.min(120, ta.scrollHeight) + 'px';
  }
  function paintMic() {
    var b = $('#micBtn');
    if (!b) return;
    b.classList.toggle('on', !!MIC.on);
    b.setAttribute('aria-pressed', MIC.on ? 'true' : 'false');
    b.setAttribute('aria-label', t(MIC.on ? 'micListening' : 'mic'));
    b.setAttribute('title', t(MIC.on ? 'micListening' : 'mic'));
    b.textContent = MIC.on ? '⏹' : '🎤';
  }
  function stopMic() {
    var r = MIC.rec;
    if (MIC.timer) { clearTimeout(MIC.timer); MIC.timer = null; }
    if (!r) { MIC.on = false; paintMic(); return; }
    try { r.stop(); } catch (e) { /* ignore */ }
    /* onend 가 오지 않는 환경 대비 — 900ms 뒤에도 정리되지 않으면 강제 종료 */
    MIC.timer = setTimeout(function () {
      MIC.timer = null;
      if (MIC.rec === r) {
        try { r.abort && r.abort(); } catch (e) { /* ignore */ }
        MIC.rec = null; MIC.sess = null; MIC.on = false; paintMic();
      }
    }, 900);
  }
  function startMic() {
    var SR = getSR();
    if (!SR) { toast(t('micUnsupported')); return; }
    if (MIC.rec) return;
    var ta = $('#body');
    var base = ta ? String(ta.value || '') : '';
    try {
      var r = new SR();
      r.lang = speechLocale(S.lang);
      r.interimResults = true;
      r.continuous = false;
      r.maxAlternatives = 1;
      var sess = { handled: 0, text: '', heard: false, base: base, err: '' };
      MIC.rec = r; MIC.sess = sess; MIC.on = true;
      r.onstart = function () { if (MIC.rec !== r) return; MIC.on = true; paintMic(); };
      r.onresult = function (ev) {
        if (MIC.rec !== r) return;
        var res = (ev && ev.results) || [], fin = '', interim = '', i;
        for (i = sess.handled; i < res.length; i++) {
          var row = res[i];
          var tr = (row && row[0] && row[0].transcript || '').trim();
          if (!tr) continue;
          if (row.isFinal) { fin += (fin ? ' ' : '') + tr; sess.handled = i + 1; }
          else interim += (interim ? ' ' : '') + tr;
        }
        if (fin) sess.text = (sess.text ? sess.text + ' ' : '') + fin;
        var show = (sess.text + (interim ? (sess.text ? ' ' : '') + interim : '')).trim();
        if (show) {
          sess.heard = true;
          if (ta) { ta.value = ((sess.base ? sess.base + ' ' : '') + show).slice(0, 2000); growBody(); }
        }
      };
      r.onerror = function (ev) {
        if (MIC.rec !== r) return;
        var code = String(ev && ev.error || '');
        sess.err = code;
        if (code === 'aborted') return;
        toast(t(micErrKey(code)));
      };
      r.onend = function () {
        if (MIC.rec === r) MIC.rec = null;
        if (MIC.timer) { clearTimeout(MIC.timer); MIC.timer = null; }
        MIC.sess = null; MIC.on = false; paintMic();
        if (ta) growBody();
      };
      r.start();
      paintMic();
    } catch (e) {
      MIC.rec = null; MIC.sess = null; MIC.on = false; paintMic();
      toast(t('micErrUnknown'));
    }
  }
  function toggleMic() {
    if (MIC.rec) stopMic(); else startMic();
  }

  /* ---- 🔊 읽어주기 (TTS) ---- */
  var TTS_S = { mid: null, utter: null };
  function pickVoice(langCode) {
    if (!voiceCache || !voiceCache.length) {
      try { voiceCache = (window.speechSynthesis && window.speechSynthesis.getVoices) ? (window.speechSynthesis.getVoices() || []) : []; } catch (e) { voiceCache = []; }
    }
    var list = voiceCache || [], want = String(langCode || '').toLowerCase().replace('_', '-'), base = want.split('-')[0], hit = null, i;
    for (i = 0; i < list.length; i++) {
      var vl = String(list[i].lang || '').replace('_', '-').toLowerCase();
      if (vl === want) return list[i];
      if (!hit && vl.split('-')[0] === base) hit = list[i];
    }
    return hit;
  }
  function paintSpeakState() {
    $$('.ttsbtn').forEach(function (b) {
      var on = !!TTS_S.mid && b.getAttribute('data-id') === TTS_S.mid;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.setAttribute('aria-label', t(on ? 'ttsStop' : 'ttsListen'));
      b.setAttribute('title', t(on ? 'ttsStop' : 'ttsListen'));
      b.textContent = on ? '⏹' : '🔊';
    });
  }
  function stopSpeak() {
    var was = TTS_S.mid;
    TTS_S.mid = null; TTS_S.utter = null;
    try { var ss = window.speechSynthesis; if (ss && ss.cancel) ss.cancel(); } catch (e) { /* ignore */ }
    if (was != null) paintSpeakState();
  }
  function speakText(text, lang, mid) {
    text = String(text || '').trim();
    if (!text) return;
    var ss = ('speechSynthesis' in window) ? window.speechSynthesis : null;
    if (!ss || typeof ss.speak !== 'function' || typeof SpeechSynthesisUtterance !== 'function') { toast(t('ttsUnsupported')); return; }
    if (TTS_S.mid === mid && TTS_S.utter) { stopSpeak(); return; }
    try {
      if (ss.cancel) ss.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = speechLocale(lang);
      u.rate = VOICE_RATE[lang] || 0.94;
      var hit = pickVoice(u.lang);
      if (hit) { try { u.voice = hit; } catch (e) { /* ignore */ } }
      u.onend = function () { if (TTS_S.utter === u) { TTS_S.mid = null; TTS_S.utter = null; paintSpeakState(); } };
      u.onerror = function () { if (TTS_S.utter === u) { TTS_S.mid = null; TTS_S.utter = null; paintSpeakState(); } };
      TTS_S.mid = mid; TTS_S.utter = u;
      ss.speak(u);
      paintSpeakState();
    } catch (e) {
      TTS_S.mid = null; TTS_S.utter = null; paintSpeakState();
      toast(t('ttsNo'));
    }
  }
  /* 말풍선 읽기 — 번역문이 있으면 번역문(내 언어)을 먼저 읽고, 없으면 원문을 보낸 사람 언어로 읽습니다 */
  function speakMsg(mid) {
    var m = findMsg(mid);
    if (!m) return;
    var tr = TR_READ[mid];
    if (tr && tr.text) { speakText(tr.text, tr.lang, mid); return; }
    var body = String(m.body == null ? '' : m.body);
    if (S.room && S.room.mask_contact) body = maskContact(body);
    speakText(body, m.sender_lang || m.lang || S.lang, mid);
  }

  function renderChatHead() {
    var r = S.room;
    if (!r) return;
    var mt = maskTitle(r.title);
    $('#chatAv').style.background = pal(r.room_code || r.title);
    $('#chatAv').textContent = initial(mt);
    $('#chatTitle').textContent = mt;
    var members = {};
    S.msgs.forEach(function (m) { if (m.sender_name) members[m.sender_name] = 1; });
    var n = Object.keys(members).length || 1;
    $('#chatMeta').innerHTML = esc(t('type.' + r.room_type)) + ' · ' + esc(t('participants')) + ' ' + n +
      ' · <span class="code">' + esc(maskCode(r.room_code)) + '</span>';
    $('#chatBanner').style.display = r.mask_contact ? '' : 'none';
    var ab = $('#autoBtn');
    if (ab) ab.classList.toggle('on', !!S.autoTr);
  }

  function openRoom(r) {
    stopSpeak(); stopMic(); TR_READ = {};
    S.room = r;
    if (!S.authed) S.joined[r.room_code] = 1;    /* 코드·링크로 직접 입장한 방 — 목록에 이 방 하나만 보입니다 */
    lsSet(K.last, r.room_code);
    markRead(r);
    $('#app').classList.add('in-chat');
    $('#hero').style.display = 'none';
    $('#conv').style.display = 'flex';
    renderChatHead();
    renderRooms();
    S.msgs = [];
    renderMsgs();
    loadMessages(r).then(function () { renderMsgs(); renderChatHead(); aiSchedule(700); });
  }

  function closeRoom() {
    stopSpeak(); stopMic(); TR_READ = {};
    S.room = null;
    $('#app').classList.remove('in-chat');
    $('#conv').style.display = 'none';
    $('#hero').style.display = '';
    renderRooms();
  }

  function loadMessages(r) {
    if (S.db && r.id && String(r.id).indexOf('local-') !== 0 && String(r.id).indexOf('seed-') !== 0) {
      return sbReq('GET', 'talk_messages?select=*&room_id=eq.' + encodeURIComponent(r.id) + '&order=created_at.asc&limit=300')
        .then(function (rows) {
          if (!Array.isArray(rows)) return;
          S.msgs = rows;
          if (rows.length) { r.lastAt = rows[rows.length - 1].created_at; r.last = preview(rows[rows.length - 1]); }
          saveLocalMsgs(r.room_code, rows);
        })
        .catch(function () { S.msgs = localMsgs(r.room_code); });
    }
    S.msgs = localMsgs(r.room_code);
    return Promise.resolve();
  }
  function preview(m) {
    if (!m) return '';
    return (m.sender_name ? m.sender_name + ': ' : '') + (m.attachment_json ? '📎 ' + (m.attachment_json.label || '') : String(m.body || '').slice(0, 60));
  }

  /* ---------------------------------------------------------------- rooms */
  function newCode() {
    var d = new Date();
    var ymd = String(d.getFullYear()).slice(2) + pad(d.getMonth() + 1) + pad(d.getDate());
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '';
    for (var i = 0; i < 4; i++) s += chars.charAt(Math.floor(Math.random() * chars.length));
    return CFG.codePrefix + '-' + ymd + '-' + s;
  }

  function createRoom(data) {
    var code = newCode();
    var room = {
      id: 'local-' + code, site: SITE, room_code: code, title: data.title, room_type: data.type,
      mask_contact: !!data.mask, created_by: data.name || '', created_at: nowISO(), seed: false
    };
    var done = function (rr) {
      S.rooms.unshift(rr);
      if (!S.db) { var lr = localRooms() || []; lr.unshift(rr); saveLocalRooms(lr); }
      renderRooms();
      openRoom(rr);
      showInvite(rr);
    };
    if (S.db) {
      var payload = { site: SITE, room_code: code, title: data.title, room_type: data.type, mask_contact: !!data.mask, created_by: data.name || '' };
      sbReq('POST', 'talk_rooms', payload).then(function (rows) {
        var saved = Array.isArray(rows) && rows[0] ? rows[0] : room;
        saved.seed = false;
        saveRoster(saved);
        done(saved);
      }).catch(function (e) {
        var st = e && e.status;
        if (st === 401 || st === 403) {
          /* 2026-12-27 — RLS 로 anon 목록 조회를 막은 환경: 저장만 하고 RPC 로 방을 확인합니다 */
          sbReq('POST', 'talk_rooms', payload, 'return=minimal').then(function () {
            return findRoomByCode(code);
          }).then(function (r) {
            if (r) { r.seed = false; saveRoster(r); done(r); }
            else { saveLocalRooms([room].concat(localRooms() || [])); toast(t('local')); done(room); }
          }).catch(function () {
            saveLocalRooms([room].concat(localRooms() || []));
            toast(t('local'));
            done(room);
          });
          return;
        }
        saveLocalRooms([room].concat(localRooms() || []));
        toast(t('local'));
        done(room);
      });
    } else {
      done(room);
    }
  }
  function saveRoster(r) {
    var lr = (localRooms() || []).filter(function (x) { return x.room_code !== r.room_code; });
    lr.unshift(r); saveLocalRooms(lr);
  }

  /* 방 코드 단건 조회 — 표 조회가 RLS 로 막혀 있으면 RPC(get_talk_room_by_code) 로 이어서 찾습니다 */
  function findRoomByCode(code) {
    function viaRpc() {
      return sbReq('POST', 'rpc/get_talk_room_by_code', { p_code: code })
        .then(function (r) { return Array.isArray(r) && r[0] ? r[0] : null; })
        .catch(function () { return null; });
    }
    return sbReq('GET', 'talk_rooms?select=*&room_code=eq.' + encodeURIComponent(code) + '&limit=1')
      .then(function (rows) {
        if (Array.isArray(rows) && rows[0]) return rows[0];
        return viaRpc();
      }, function (e) {
        if (e && (e.status === 401 || e.status === 403)) return viaRpc();
        return null;
      }).catch(function () { return null; });
  }

  function joinRoom(code, me, cb) {
    code = String(code || '').trim().toUpperCase();
    var found = roomByCode(code);
    if (found) { if (me) { S.me = me; saveMe(); } openRoom(found); if (cb) cb(true); return; }
    if (S.db) {
      findRoomByCode(code).then(function (r) {
        if (r) {
          saveRoster(r); S.rooms.push(r);
          if (me) { S.me = me; saveMe(); }
          renderRooms(); openRoom(r); if (cb) cb(true);
        } else { cb && cb(false); }
      }).catch(function () { cb && cb(false); });
      return;
    }
    cb && cb(false);
  }

  /* --------------------------------------------------------------- sending */
  function sendText(body, attachment) {
    if (!S.room) return;
    if (!S.me || !S.me.name) { askProfile(); return; }
    var text = String(body || '').trim();
    if (!text && !attachment) return;
    if (text.length > 2000) text = text.slice(0, 2000);
    if (S.room.mask_contact && text) {
      var masked = maskContact(text);
      if (masked !== text) { text = masked; toast(t('maskedDone')); }
    }
    var row = {
      id: 'tmp-' + uid(), room_id: S.room.id, room_code: S.room.room_code,
      sender_name: S.me.name, sender_role: S.me.role, sender_lang: S.me.lang || S.lang,
      body: text, body_translated: null, attachment_json: attachment || null, created_at: nowISO(), mine: true
    };
    S.msgs.push(row);
    S.room.lastAt = row.created_at; S.room.last = preview(row);
    renderMsgs(); renderRooms();
    bcPost({ type: 'msg', room_code: S.room.room_code, msg: row });
    S.echo.push({ body: text, at: Date.now() });

    var hasDbRoom = S.db && S.room.id && String(S.room.id).indexOf('local-') !== 0;
    if (hasDbRoom) {
      sbReq('POST', 'talk_messages', {
        room_id: S.room.id, sender_name: row.sender_name, sender_role: row.sender_role,
        sender_lang: row.sender_lang, body: row.body, body_translated: null,
        attachment_json: row.attachment_json
      }).then(function (rows) {
        var saved = Array.isArray(rows) && rows[0] ? rows[0] : null;
        if (saved) {
          var m = findMsg(row.id);
          if (m) { m.id = saved.id; m.created_at = saved.created_at || m.created_at; }
          saveLocalMsgs(S.room.room_code, S.msgs.filter(function (x) { return String(x.id).indexOf('tmp-') !== 0; }));
        }
        aiSchedule(900);
      }).catch(function () {
        toast(t('local'));
        var all = localMsgs(S.room.room_code); all.push(row); saveLocalMsgs(S.room.room_code, all);
      });
    } else {
      var all = localMsgs(S.room.room_code); all.push(row); saveLocalMsgs(S.room.room_code, all);
    }
  }

  /* ------------------------------------------------------- 지니 AI 자동 응대
     2026-12-16 — 담당자가 아직 답하지 않은 고객 메시지에 지니 AI가 먼저 답합니다.
     · 답변은 talk_messages(sender_role='ai')에 실제로 남아 다른 기기·담당자 화면에도 보입니다.
     · 담당자(host·staff·partner·land)가 답한 뒤에는 끼어들지 않습니다.
     · 고객이 🤖 버튼을 누르면 그때는 항상 답합니다.
     · 모든 답변 끝에 대표번호·긴급 SOS 안내를 붙입니다. */
  var AIK = 'mta_talk_ai_' + SITE + '_v1';
  var AID = 'mta_talk_aidone_' + SITE + '_v1';
  var AI = { on: true, busy: false, typing: false, done: {}, timer: null };

  function aiLoad() {
    AI.on = lsGet(AIK, true) !== false;
    var d = lsGet(AID, {});
    AI.done = (d && typeof d === 'object') ? d : {};
  }
  function aiPaint() {
    var b = $('#aiBtn');
    if (b) {
      b.classList.toggle('on', !!AI.on);
      b.setAttribute('aria-pressed', AI.on ? 'true' : 'false');
      b.setAttribute('title', t(AI.on ? 'aiOn' : 'aiOff'));
    }
  }
  function aiAllowRoles() { return ['host', 'staff', 'admin', 'partner', 'land', 'guide', 'manager']; }
  function aiSorted() {
    return S.msgs.slice().sort(function (a, b) { return new Date(a.created_at) - new Date(b.created_at); });
  }
  function aiShouldReply(force) {
    if (!S.db || !S.room) return false;
    if (String(S.room.id).indexOf('local-') === 0 || String(S.room.id).indexOf('seed-') === 0) return false;
    if (!AI.on && !force) return false;
    var list = aiSorted();
    if (!list.length) return false;
    var last = list[list.length - 1];
    if (String(last.sender_role) === 'ai') return false;
    if (AI.done[String(last.id)]) return false;
    var guestIdx = -1, i, j;
    for (i = list.length - 1; i >= 0; i--) { if (String(list[i].sender_role) === 'guest') { guestIdx = i; break; } }
    if (guestIdx < 0 && !force) return false;
    for (j = guestIdx + 1; j < list.length; j++) {
      var r = String(list[j].sender_role || '');
      if (r === 'ai') return false;                       /* 이미 답했다 */
      if (aiAllowRoles().indexOf(r) >= 0) return false;    /* 담당자가 답했다 */
    }
    return true;
  }
  function aiLocalReply() {
    var L = S.lang;
    var body = {
      ko: '문의 주신 내용 확인했습니다. 담당자가 확인해서 바로 안내드리겠습니다.',
      en: 'Thanks for your message — our team will check and get back to you shortly.',
      zh: '已收到您的咨询，负责人确认后会马上回复您。',
      'zh-TW': '已收到您的詢問，負責人確認後會馬上回覆您。',
      ja: 'お問い合わせありがとうございます。担当が確認してすぐにご案内します。',
      ru: 'Спасибо за сообщение — менеджер проверит и ответит в ближайшее время.',
      es: 'Gracias por escribirnos; nuestro equipo lo revisará y le responderá en breve.',
      vi: 'Cảm ơn bạn đã nhắn. Bộ phận phụ trách sẽ kiểm tra và phản hồi ngay.',
      th: 'ขอบคุณสำหรับข้อความ เจ้าหน้าที่จะตรวจสอบและตอบกลับโดยเร็ว',
      id: 'Terima kasih atas pesannya. Tim kami akan mengecek dan segera membalas.',
      fr: 'Merci pour votre message ; notre équipe vérifie et vous répond très vite.',
      ar: 'شكراً لرسالتك، سيتحقق فريقنا من الأمر ويرد عليك قريباً.',
      hi: 'संदेश के लिए धन्यवाद। हमारी टीम जाँच करके जल्द उत्तर देगी।'
    };
    return body[L] || body.en;
  }
  function aiReply(force) {
    if (AI.busy || !aiShouldReply(force)) return;
    var room = S.room;
    var list = aiSorted();
    var last = list[list.length - 1];
    if (!room || !last) return;
    AI.busy = true; AI.typing = true; renderMsgs();
    var hist = list.slice(-8).map(function (m) {
      return {
        role: String(m.sender_role) === 'ai' ? 'assistant' : 'user',
        content: (m.sender_name ? m.sender_name + ': ' : '') + String(m.body || '').slice(0, 700)
      };
    });
    if (!hist.length) hist = [{ role: 'user', content: '(고객이 방에 들어왔습니다)' }];
    var scope = 'Mtalk(엠톡) 고객 상담 창구입니다. 고객의 질문에 고객이 쓴 언어로 짧고 친절하게 답하세요. ' +
      '고객이 지역·테마·기간으로 추천을 물으면 catalogSummary 의 [상품 목록]에서 실제 상품 2~3개를 골라 ' +
      '상품명 · 기간 · 가격(미정이면 「상담 후 안내」)을 짧게 정리해 안내하세요. ' +
      '예약 카드가 이미 전달되어 있으면 접수번호만 한 줄로 확인하고, 같은 내용을 길게 반복하지 마세요. ' +
      '확인되지 않은 가격이나 확정 내용을 지어내지 마세요. ' +
      '마지막에 담당자에게도 바로 전달해 두었다는 말과 070-7547-5947, 카카오톡 채널 「멤버스투어」(pf.kakao.com/_Uxjjen)를 안내하세요.';
    var cat = '';
    try { cat = JSON.parse(localStorage.getItem('mta_cat_v1') || '""') || ''; } catch (e) { cat = ''; }
    var summary = '[방] ' + (S.room.title || '') +
      (cat ? '\n[상품 목록]\n' + String(cat).slice(0, 3200) : '') +
      '\n[최근 메시지]\n' + list.slice(-4).map(function (m) {
        return (m.sender_name || '') + ': ' + String(m.body || '').slice(0, 160);
      }).join('\n');
    var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 25000) : null;
    var opt = { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
      messages: hist, lang: S.lang, site: IS_MM ? 'MAN TO MAN' : 'MEMBERS Tour',
      scope: scope, catalogSummary: summary
    }) };
    if (ctrl) opt.signal = ctrl.signal;
    fetch(WORKER + '/api/chat', opt)
      .then(function (r) { if (timer) clearTimeout(timer); return r.json(); })
      .then(function (d) {
        var text = (d && (d.reply || d.text)) || '';
        if (!String(text).trim()) throw new Error('empty');
        return String(text).trim();
      })
      .catch(function () { if (timer) clearTimeout(timer); return aiLocalReply(); })
      .then(function (text) {
        if (!/070-7547-5947/.test(text)) text = text + '\n\n' + t('aiContact');
        AI.done[String(last.id)] = Date.now();
        try {
          var keys = Object.keys(AI.done);
          if (keys.length > 200) { var cut = {}; keys.slice(-120).forEach(function (k) { cut[k] = 1; }); AI.done = cut; }
          lsSet(AID, AI.done);
        } catch (e) { /* ignore */ }
        return sbReq('POST', 'talk_messages', {
          room_id: room.id, sender_name: '지니 AI', sender_role: 'ai', sender_lang: 'ko',
          body: text, body_translated: null, attachment_json: null
        }).then(function (rows) {
          var saved = Array.isArray(rows) && rows[0] ? rows[0] : null;
          if (saved && S.room && S.room.room_code === room.room_code && !findMsg(saved.id)) S.msgs.push(saved);
        });
      })
      .catch(function () { /* 네트워크 실패 — 화면은 그대로 */ })
      .then(function () { AI.busy = false; AI.typing = false; if (S.room === room) renderMsgs(); });
  }
  function aiSchedule(ms) {
    if (AI.timer) clearTimeout(AI.timer);
    AI.timer = setTimeout(function () { AI.timer = null; aiReply(false); }, ms || 1100);
  }

  /* --------------------------------------------------------------- realtime */
  var bc = null;
  try { if ('BroadcastChannel' in window) bc = new BroadcastChannel('mta_talk_' + SITE); } catch (e) { bc = null; }
  function bcPost(obj) { try { if (bc) bc.postMessage(obj); } catch (e) { /* ignore */ } }
  if (bc) {
    bc.onmessage = function (ev) {
      var d = ev.data || {};
      if (d.type === 'msg' && d.room_code) {
        var r = roomByCode(d.room_code);
        if (r) { r.lastAt = d.msg.created_at; r.last = preview(d.msg); }
        if (S.room && S.room.room_code === d.room_code) {
          if (!findMsg(d.msg.id)) { S.msgs.push(d.msg); renderMsgs(); }
        } else if (r) { r.unread = (r.unread || 0) + 1; }
        renderRooms();
      }
      if (d.type === 'room') { refreshRooms(); }
    };
  }

  function rtConnect() {
    if (!S.db || S.rt || SB.mock) { if (SB.mock) setMode('rest'); return; }
    var ref;
    try { ref = SB.url.replace(/^https?:\/\//, '').split('.')[0]; } catch (e) { return; }
    var proto = location.protocol === 'https:' ? 'wss://' : 'ws://';
    var url = proto + ref + '.supabase.co/realtime/v1/websocket?apikey=' + encodeURIComponent(SB.key) + '&vsn=1.0.0';
    var ws;
    try { ws = new WebSocket(url); } catch (e) { setMode('rest'); startPoll(); return; }
    var n = 0, hb = null, joined = 0, dead = false;
    var rt = { ws: ws, ok: false };
    S.rt = rt;
    setMode('connecting');
    function join(table) {
      try {
        ws.send(JSON.stringify({
          topic: 'realtime:public:' + table, event: 'phx_join', ref: String(++n),
          payload: { config: { postgres_changes: [{ event: '*', schema: 'public', table: table }] } }
        }));
      } catch (e) { /* ignore */ }
    }
    ws.onopen = function () { join('talk_messages'); if (S.authed) join('talk_rooms'); };
    setTimeout(function () { if (!rt.ok && S.db && S.rt === rt) setMode('rest'); }, 9000);
    ws.onmessage = function (ev) {
      var m; try { m = JSON.parse(ev.data); } catch (e) { return; }
      if (m.event === 'phx_reply' && m.payload) {
        if (m.payload.status === 'ok') {
          joined++;
          if (!hb) hb = setInterval(function () {
            try { ws.send(JSON.stringify({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(++n) })); } catch (e) { /* ignore */ }
          }, 25000);
          if (joined >= (S.authed ? 2 : 1)) { rt.ok = true; setMode('live'); }
        } else if (m.payload.status === 'error') {
          rt.ok = false; setMode('rest'); startPoll();
        }
      }
      if (m.event === 'postgres_changes' && m.payload) {
        var tb = String(m.topic || '');
        if (tb.indexOf('talk_messages') >= 0) onRealtimeMsg(m.payload.record || (m.payload.data && m.payload.data.record));
        if (tb.indexOf('talk_rooms') >= 0) onRealtimeRoom(m.payload.record || (m.payload.data && m.payload.data.record));
      }
    };
    ws.onerror = function () { try { ws.close(); } catch (e) { /* ignore */ } };
    ws.onclose = function () {
      if (dead) return;
      dead = true;
      if (hb) clearInterval(hb);
      S.rt = null;
      rt.ok = false;
      if (S.db) { setMode('rest'); startPoll(); setTimeout(function () { if (S.db) rtConnect(); }, 12000); }
    };
  }

  function onRealtimeMsg(rec) {
    if (!rec || !rec.id) return;
    var mineEcho = S.echo.some(function (e) { return e.body === rec.body && Date.now() - e.at < 8000; });
    if (mineEcho) { S.echo = S.echo.filter(function (e) { return e.body !== rec.body; }); }
    var room = null;
    for (var i = 0; i < S.rooms.length; i++) if (S.rooms[i].id === rec.room_id) { room = S.rooms[i]; break; }
    if (!room && !S.authed) return;      /* 로그인 전에는 내가 들어간 방 밖의 메시지는 무시 */
    if (room) { room.lastAt = rec.created_at; room.last = preview(rec); }
    if (S.room && rec.room_id === S.room.id) {
      if (!findMsg(rec.id)) {
        if (mineEcho) { /* my echo: replace temp */ var tmp = null;
          for (var j = S.msgs.length - 1; j >= 0; j--) { if (String(S.msgs[j].id).indexOf('tmp-') === 0 && S.msgs[j].body === rec.body) { tmp = S.msgs[j]; break; } }
          if (tmp) { tmp.id = rec.id; tmp.created_at = rec.created_at; } else S.msgs.push(rec);
        } else S.msgs.push(rec);
        renderMsgs();
        if (String(rec.sender_role) === 'guest' && !mineEcho) aiSchedule(1200);
      }
    } else if (room) {
      room.unread = (room.unread || 0) + 1;
    }
    renderRooms();
  }
  function onRealtimeRoom(rec) {
    if (!S.authed) return;                /* 로그인 전에는 새 방을 목록에 더하지 않습니다 */
    if (!rec || rec.site !== SITE) return;
    var found = false;
    for (var i = 0; i < S.rooms.length; i++) if (S.rooms[i].id === rec.id || S.rooms[i].room_code === rec.room_code) found = true;
    if (!found) { S.rooms.unshift(rec); saveRoster(rec); renderRooms(); }
  }

  function startPoll() {
    if (S.poll) return;
    S.poll = setInterval(function () {
      if (document.hidden || !S.db) return;
      refreshRooms();
      if (S.room && S.room.id && String(S.room.id).indexOf('local-') !== 0 && String(S.room.id).indexOf('seed-') !== 0) {
        var r = S.room;
        sbReq('GET', 'talk_messages?select=*&room_id=eq.' + encodeURIComponent(r.id) + '&order=created_at.asc&limit=300')
          .then(function (rows) {
            if (!Array.isArray(rows) || !S.room || S.room.room_code !== r.room_code) return;
            if (rows.length !== S.msgs.filter(function (m) { return String(m.id).indexOf('tmp-') !== 0; }).length) {
              S.msgs = rows; renderMsgs();
            }
          }).catch(function () {});
      }
    }, 8000);
  }
  function stopPoll() { if (S.poll) { clearInterval(S.poll); S.poll = null; } }

  function refreshRooms() {
    if (!S.db || !S.authed) return Promise.resolve();   /* 로그인 전에는 전체 목록을 조회하지 않습니다 */
    return sbReq('GET', 'talk_rooms?select=*&site=eq.' + SITE + '&order=created_at.desc&limit=120')
      .then(function (rows) {
        if (!Array.isArray(rows)) return;
        var byCode = {};
        S.rooms.forEach(function (r) { byCode[r.room_code] = r; });
        rows.forEach(function (r) {
          var old = byCode[r.room_code];
          if (old) { r.lastAt = old.lastAt || r.created_at; r.last = old.last || ''; r.unread = old.unread || 0; }
        });
        S.rooms = rows;
        renderRooms();
      }).catch(function () {});
  }

  function probeOk() {
    S.db = true;
    var p = (S.authed && !SB.mock) ? refreshRooms() : Promise.resolve();
    return p.then(function () {
      if (!S.authed) { S.rooms = []; renderRooms(); }
      rtConnect(); startPoll();
      return true;
    });
  }
  function probeLocal() {
    S.db = false; setMode('local');
    S.rooms = S.authed ? (localRooms() || seedRooms()) : [];
    renderRooms();
    return false;
  }
  function probe() {
    return sbReq('GET', 'talk_rooms?select=id&limit=1').then(probeOk, function (e) {
      if (e && (e.status === 401 || e.status === 403)) {
        /* 2026-12-27 — RLS 로 anon 목록 SELECT 가 막힌 환경: 단건 RPC 로 연결을 확인합니다 */
        return sbReq('POST', 'rpc/get_talk_room_by_code', { p_code: '__probe__' }).then(probeOk, probeLocal);
      }
      return probeLocal();
    });
  }

  /* ---------------------------------------------------------------- modals */
  function closeModal() { var m = $('#modal'); if (m) { m.classList.remove('open'); m.innerHTML = ''; } }
  function openSheet(html) {
    var m = $('#modal');
    m.innerHTML = '<div class="tk-sheet"><button type="button" class="x" id="sheetX" aria-label="' + esc(t('close')) + '">✕</button>' + html + '</div>';
    m.classList.add('open');
    $('#sheetX').addEventListener('click', closeModal);
    m.addEventListener('click', function (e) { if (e.target === m) closeModal(); }, { once: true });
    return m;
  }

  function meDefaults() {
    var m = S.me || {};
    var book = lsGet('mta_mybook_who_v1', null) || {};
    return {
      name: m.name || (book && book.name) || '',
      role: m.role || CFG.defRole,
      lang: m.lang || S.lang
    };
  }
  function saveMe() { if (S.me) { lsSet(K.me, S.me); } }
  function roleOptions(sel) {
    return CFG.roles.map(function (r) {
      return '<option value="' + r + '"' + (r === sel ? ' selected' : '') + '>' + esc(t('role.' + r)) + '</option>';
    }).join('');
  }
  function langOptions(sel) {
    return LANGS.map(function (l) {
      return '<option value="' + l + '"' + (l === sel ? ' selected' : '') + '>' + esc(LNAME[l]) + '</option>';
    }).join('');
  }

  function openNewRoom() {
    var d = meDefaults();
    var types = CFG.types.slice();
    var maskRow = IS_MM ? '' :
      '<div class="tk-maskrow" id="maskRow"><span class="sw"></span><span><b>' + esc(t('maskOn')) + '</b><small>' + esc(t('feat.safe.sub')) + '</small></span></div>';
    openSheet('<h3>＋ ' + esc(t('newRoom')) + '</h3><p class="sub">' + esc(t('inviteSub')) + '</p>' +
      '<label class="tk-f"><span>' + esc(t('roomTitle')) + '</span><input id="nrTitle" maxlength="60" placeholder="' + esc(IS_MM ? '예: 부산 3박4일 · 12/20 출발' : '예: 교토 208명 단체 · 수배 조율') + '"></label>' +
      '<label class="tk-f"><span>' + esc(t('roomType')) + '</span><select id="nrType">' +
      types.map(function (ty) { return '<option value="' + ty + '">' + esc(t('type.' + ty)) + '</option>'; }).join('') + '</select></label>' +
      maskRow +
      '<div class="tk-two"><label class="tk-f"><span>' + esc(t('name')) + '</span><input id="nrName" maxlength="30" value="' + esc(d.name) + '"></label>' +
      '<label class="tk-f"><span>' + esc(t('role')) + '</span><select id="nrRole">' + roleOptions(d.role) + '</select></label></div>' +
      '<div class="tk-err" id="nrErr"></div>' +
      '<button type="button" class="tk-go" id="nrGo">' + esc(t('create')) + '</button>');
    var mask = false;
    if (!IS_MM) {
      $('#maskRow').addEventListener('click', function () { mask = !mask; this.classList.toggle('on', mask); });
      $('#nrType').addEventListener('change', function () {
        if (this.value === 'relay') { mask = true; $('#maskRow').classList.add('on'); }
      });
    }
    $('#nrGo').addEventListener('click', function () {
      var title = $('#nrTitle').value.trim();
      if (!title) { $('#nrErr').textContent = t('roomTitle'); $('#nrErr').classList.add('on'); return; }
      var ty = $('#nrType').value, nm = $('#nrName').value.trim(), ro = $('#nrRole').value;
      S.me = { name: nm || t('role.guest'), role: ro, lang: S.lang };
      saveMe();
      closeModal();
      createRoom({ title: title, type: ty, mask: mask, name: S.me.name });
    });
  }

  function askProfile(cb) {
    var d = meDefaults();
    openSheet('<h3>👤 ' + esc(t('name')) + '</h3><p class="sub">' + esc(t('joinSub')) + '</p>' +
      '<label class="tk-f"><span>' + esc(t('name')) + '</span><input id="pfName" maxlength="30" value="' + esc(d.name) + '"></label>' +
      '<div class="tk-two"><label class="tk-f"><span>' + esc(t('role')) + '</span><select id="pfRole">' + roleOptions(d.role) + '</select></label>' +
      '<label class="tk-f"><span>' + esc(t('lang')) + '</span><select id="pfLang">' + langOptions(d.lang) + '</select></label></div>' +
      '<button type="button" class="tk-go" id="pfGo">' + esc(t('enter')) + '</button>');
    $('#pfGo').addEventListener('click', function () {
      var nm = $('#pfName').value.trim();
      if (!nm) { $('#pfName').focus(); return; }
      S.me = { name: nm, role: $('#pfRole').value, lang: $('#pfLang').value };
      saveMe(); closeModal();
      if (S.me.lang && S.me.lang !== S.lang) setLang(S.me.lang, true);
      renderMsgs();
      if (cb) cb();
      if ($('#body')) $('#body').focus();
    });
  }

  function openJoin(code, errMsg) {
    var d = meDefaults();
    openSheet('<h3>🔑 ' + esc(t('joinTitle')) + '</h3><p class="sub">' + esc(t('joinSub')) + '</p>' +
      '<label class="tk-f"><span>' + esc(t('codeLabel')) + '</span><input id="jnCode" maxlength="20" autocomplete="off" value="' + esc((code || '').toUpperCase()) + '" placeholder="' + esc(t('codePh')) + '"></label>' +
      '<div class="tk-two"><label class="tk-f"><span>' + esc(t('name')) + '</span><input id="jnName" maxlength="30" value="' + esc(d.name) + '"></label>' +
      '<label class="tk-f"><span>' + esc(t('role')) + '</span><select id="jnRole">' + roleOptions(d.role) + '</select></label></div>' +
      '<label class="tk-f"><span>' + esc(t('lang')) + '</span><select id="jnLang">' + langOptions(d.lang) + '</select></label>' +
      '<div class="tk-err' + (errMsg ? ' on' : '') + '" id="jnErr">' + esc(errMsg || '') + '</div>' +
      '<button type="button" class="tk-go" id="jnGo">' + esc(t('enter')) + '</button>');
    $('#jnGo').addEventListener('click', function () {
      var c = $('#jnCode').value.trim().toUpperCase();
      var nm = $('#jnName').value.trim();
      if (!nm) { $('#jnErr').textContent = t('noName'); $('#jnErr').classList.add('on'); return; }
      if (!c) { $('#jnErr').textContent = t('codeLabel'); $('#jnErr').classList.add('on'); return; }
      var me = { name: nm, role: $('#jnRole').value, lang: $('#jnLang').value };
      S.me = me; saveMe();
      if (me.lang && me.lang !== S.lang) setLang(me.lang, true);
      $('#jnErr').classList.remove('on');
      joinRoom(c, me, function (ok) {
        if (ok) closeModal();
        else { $('#jnErr').textContent = t('notFound'); $('#jnErr').classList.add('on'); }
      });
    });
  }

  function inviteURL(code) {
    var base = location.origin + location.pathname.replace(/\/talk\.html$/, '/talk.html');
    return base + '?room=' + encodeURIComponent(code);
  }
  function showInvite(r) {
    var url = inviteURL(r.room_code);
    openSheet('<h3>🔗 ' + esc(t('invite')) + '</h3><p class="sub">' + esc(t('inviteSub')) + '</p>' +
      '<div class="tk-code"><span class="cc">' + esc(r.room_code) + '</span><button type="button" class="cp" id="cpCode">' + esc(t('copy')) + '</button></div>' +
      '<div class="tk-linkbox"><input id="invUrl" readonly value="' + esc(url) + '"><button type="button" class="cp" id="cpUrl">' + esc(t('copy')) + '</button></div>' +
      '<div class="tk-share"><button type="button" class="tk-go ghost" id="shBtn">📤 ' + esc(t('share')) + '</button>' +
      '<button type="button" class="tk-go" id="okBtn">' + esc(t('close')) + '</button></div>');
    $('#cpCode').addEventListener('click', function () { copyText(r.room_code); });
    $('#cpUrl').addEventListener('click', function () { copyText(url); });
    $('#okBtn').addEventListener('click', closeModal);
    $('#shBtn').addEventListener('click', function () {
      var data = { title: CFG.name + ' · ' + r.title, text: t('inviteSub') + ' ' + r.room_code, url: url };
      if (navigator.share) navigator.share(data).catch(function () {});
      else copyText(url);
    });
  }

  function openAttach(kind) {
    var q = null;
    CFG.quick.forEach(function (x) { if (x[2] === kind) q = x; });
    if (!q) return;
    var fields = '';
    if (kind === 'itin' || kind === 'quote' || kind === 'plan') {
      fields = '<label class="tk-f"><span>' + esc(t('f.title')) + '</span><input id="atTitle" maxlength="80" placeholder="' + esc(IS_MM ? '예: 부산 3박4일 최종안' : '예: 교토 208명 최종안') + '"></label>' +
        '<label class="tk-f"><span>' + esc(t('f.link')) + '</span><input id="atUrl" maxlength="300" value="' + esc(IS_MM ? 'https://mantomankorea.com/#products' : 'https://memberstourkorea.com/#docs') + '"></label>';
    } else if (kind === 'product') {
      fields = '<label class="tk-f"><span>' + esc(t('a.product')) + '</span><input id="atValue" maxlength="40" placeholder="MTA-OB-GZ5"></label>' +
        '<label class="tk-f"><span>' + esc(t('f.title')) + '</span><input id="atTitle" maxlength="80" placeholder="' + esc('구이저우 5일') + '"></label>';
    } else if (kind === 'meet') {
      fields = '<div class="tk-two"><label class="tk-f"><span>' + esc(t('f.time')) + '</span><input id="atWhen" maxlength="60" placeholder="12/20(일) 08:30"></label>' +
        '<label class="tk-f"><span>' + esc(t('f.place')) + '</span><input id="atWhere" maxlength="80" placeholder="부산 서면역 2번 출구"></label></div>';
    } else if (kind === 'map') {
      fields = '<label class="tk-f"><span>' + esc(t('f.place')) + '</span><input id="atWhere" maxlength="80" placeholder="' + esc('해운대 해수욕장') + '"></label>';
    }
    openSheet('<h3>' + q[0] + ' ' + esc(t(q[1])) + '</h3><p class="sub">' + esc(t('attach')) + '</p>' + fields +
      '<button type="button" class="tk-go" id="atGo">' + esc(t('send')) + '</button>');
    $('#atGo').addEventListener('click', function () {
      var at = { kind: kind, label: t(q[1]) };
      var note = '';
      if (kind === 'meet') {
        at.when = $('#atWhen').value.trim(); at.where = $('#atWhere').value.trim();
        if (!at.when && !at.where) return;
        note = '📍 ' + (at.when || '') + (at.where ? ' · ' + at.where : '');
      } else if (kind === 'map') {
        var ph = $('#atWhere').value.trim(); if (!ph) return;
        at.where = ph; at.title = ph; at.url = 'https://map.naver.com/p/search/' + encodeURIComponent(ph);
        note = '🧭 ' + ph;
      } else if (kind === 'product') {
        at.value = $('#atValue').value.trim(); at.title = $('#atTitle').value.trim() || at.value;
        if (!at.value) return;
        note = '🏷 ' + at.value;
      } else {
        at.title = $('#atTitle').value.trim(); at.url = $('#atUrl').value.trim();
        if (!at.title && !at.url) return;
        note = '📄 ' + at.title;
      }
      sendText(note, at);
      closeModal();
      $('#body').focus();
    });
  }

  /* ---------------------------------------------------------------- events */
  function bind() {
    var ab = $('#aiBtn');
    if (ab) ab.addEventListener('click', function () {
      AI.on = !AI.on; lsSet(AIK, AI.on); aiPaint();
      toast(t(AI.on ? 'aiOn' : 'aiOff'));
      if (AI.on) aiSchedule(300);
    });
    var aq = document.getElementById('aiAskBtn');
    if (aq) aq.addEventListener('click', function () { aiReply(true); });
    $('#newRoomBtn').addEventListener('click', openNewRoom);
    $('#joinBtn').addEventListener('click', function () { openJoin(''); });
    $('#inviteBtn').addEventListener('click', function () { if (S.room) showInvite(S.room); else openNewRoom(); });
    $('#safeBtn').addEventListener('click', function () { if (S.room) openSafety(); else openNewRoom(); });
    $('#backList').addEventListener('click', closeRoom);
    $('#autoBtn').addEventListener('click', function () {
      S.autoTr = !S.autoTr; lsSet(K.auto, S.autoTr); this.classList.toggle('on', S.autoTr);
      renderMsgs();
    });
    $('#plusBtn').addEventListener('click', function () {
      var q = CFG.quick[0];
      openAttach(q[2]);
    });
    $('#quickBar').innerHTML = CFG.quick.map(function (q) {
      return '<button type="button" class="tk-q" data-q="' + q[2] + '">' + q[0] + ' ' + esc(t(q[1])) + '</button>';
    }).join('') + '<button type="button" class="tk-q" data-q="more">＋ ' + esc(t('attach')) + '</button>';
    $$('#quickBar .tk-q').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-q');
        if (k === 'more') openAttach(CFG.quick[0][2]);
        else openAttach(k);
      });
    });
    var form = $('#composer');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (MIC.rec) stopMic();
      var ta = $('#body');
      sendText(ta.value, null);
      ta.value = ''; ta.style.height = 'auto';
      ta.focus();
    });
    var micBtn = $('#micBtn');
    if (micBtn) micBtn.addEventListener('click', toggleMic);
    var msgsBox = $('#msgs');
    if (msgsBox) msgsBox.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('.ttsbtn') : null;
      if (!b) return;
      speakMsg(b.getAttribute('data-id'));
    });
    window.addEventListener('pagehide', function () { stopSpeak(); stopMic(); });
    window.addEventListener('beforeunload', function () { stopSpeak(); });
    var ta = $('#body');
    ta.addEventListener('input', function () {
      ta.style.height = 'auto';
      ta.style.height = Math.min(120, ta.scrollHeight) + 'px';
    });
    ta.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit', { cancelable: true })); }
    });
    $('#langSel').addEventListener('change', function () { setLang(this.value); });
    $('#searchIn').addEventListener('input', function () { S.q = this.value.trim(); renderRooms(); });
    $('#heroNew').addEventListener('click', openNewRoom);
    $('#heroJoin').addEventListener('click', function () { openJoin(''); });
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && S.db) { refreshRooms(); if (S.room) loadMessages(S.room).then(renderMsgs); }
    });
    window.addEventListener('storage', function (e) {
      if (e.key === K.msgs && S.room) {
        var a = localMsgs(S.room.room_code);
        if (a.length !== S.msgs.length) { S.msgs = a; renderMsgs(); }
      }
      if (e.key === 'mta_auth_session_v1') syncAuth();
    });
    window.addEventListener('mta:account', syncAuth);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });
  }

  function setLang(l, silent) {
    if (LANGS.indexOf(l) < 0) l = 'ko';
    stopSpeak(); TR_READ = {};
    S.lang = l; lsSet(K.lang, l);
    document.documentElement.lang = l;
    document.body.setAttribute('dir', l === 'ar' ? 'rtl' : 'ltr');
    $('#langSel').value = l;
    document.title = CFG.name + ' · ' + (IS_MM ? 'MAN TO MAN' : 'MEMBERS Tour');
    renderStatic();
    renderTabs(); renderRooms();
    if (S.room) { renderChatHead(); renderMsgs(); }
    if (!silent) { if (S.me) { S.me.lang = S.me.lang || l; } }
  }

  function st(sel, txt) { var el = $(sel); if (el) el.textContent = txt; }
  function renderStatic() {
    $('#brandTag').textContent = (S.lang === 'ko' ? '엠톡 · ' : '') + t(CFG.tagKey);
    st('#introStrong', t('intro'));
    st('#langName', LNAME[S.lang] || '한국어');
    $('#heroTitle').textContent = t(CFG.heroKey);
    $('#heroSub').textContent = t(CFG.heroSubKey);
    $('#heroFeats').innerHTML = CFG.feat.map(function (f) {
      return '<div class="tk-feat"><i>' + f[0] + '</i><span><b>' + esc(t(f[1] + '.title')) + '</b><small>' + esc(t(f[1] + '.sub')) + '</small></span></div>';
    }).join('');
    $('#heroNew').textContent = '＋ ' + t('newRoom');
    $('#heroJoin').textContent = '🔑 ' + t('joinByCode');
    $('#newRoomLbl').textContent = '＋ ' + t('newRoom');
    $('#joinLbl').textContent = '🔑 ' + t('joinByCode');
    $('#searchIn').placeholder = t('search');
    $('#body').placeholder = t('msgPh');
    st('#autoLbl', t('autoTr'));
    st('#chatBanTx', t('masked'));
    st('#localNote', t('localNote'));
    if ($('#homeLink')) { $('#homeLink').href = CFG.home; $('#homeLink').setAttribute('aria-label', (IS_MM ? 'MAN TO MAN Korea' : 'MEMBERS Tour') + ' · ' + t('siteHome')); }
    st('#inviteLbl', t('invite'));
    st('#safeLbl', t('safe'));
    /* 2026-12-26 — 정적으로 박혀 있던 한국어 라벨·aria-label 도 언어에 맞춰 (EN 한글 누수 0) */
    st('#aiAskBtn', t('aiAsk'));
    var aiLb = $('#aiBtn .lbl'); if (aiLb) aiLb.textContent = t('role.ai');
    var bkL = $('#backList'); if (bkL) bkL.setAttribute('aria-label', t('backList'));
    var sfB = $('#safeBtn'); if (sfB) sfB.setAttribute('aria-label', t('safety'));
    var plB = $('#plusBtn'); if (plB) plB.setAttribute('aria-label', t('attach'));
    var sdB = $('#sendBtn'); if (sdB) sdB.setAttribute('aria-label', t('send'));
    var lgB = $('#mtaTalkLoginBtn'); if (lgB) { lgB.setAttribute('aria-label', t('login')); lgB.setAttribute('title', t('login')); }
    aiPaint();
    var ab = $('#autoBtn'); if (ab) ab.classList.toggle('on', !!S.autoTr);
    setMode(S.mode);
    paintMic();
    paintLock();
  }

  /* 2026-12-27 — 로그인/로그아웃 상태가 바뀌면 목록을 다시 잠그거나 엽니다 */
  function syncAuth() {
    var now = isSignedIn();
    if (now === S.authed) return;
    S.authed = now;
    S.rooms = []; S.joined = {}; S.room = null;
    paintLock();
    var app = $('#app'); if (app) app.classList.remove('in-chat');
    var conv = $('#conv'), hero = $('#hero');
    if (conv) conv.style.display = 'none';
    if (hero) hero.style.display = '';
    if (now && S.db) {
      refreshRooms();
      if (S.rt && S.rt.ws) { try { S.rt.ws.close(); } catch (e) { /* ignore */ } }
    } else {
      renderRooms();
    }
  }

  /* ------------------------------------------------------------------ boot */
  function boot() {
    S.trCache = lsGet(K.tr, {}) || {};
    blocksLoad();
    S.authed = isSignedIn();
    var saved = lsGet(K.lang, null);
    var nav = (navigator.language || 'ko').toLowerCase();
    var guess = 'ko';
    LANGS.forEach(function (l) { if (nav.indexOf(l.toLowerCase()) === 0) guess = l; });
    if (nav.indexOf('zh-tw') === 0) guess = 'zh-TW';
    S.lang = LANGS.indexOf(saved) >= 0 ? saved : guess;
    var ql = qsv('lang');
    if (ql && LANGS.indexOf(ql) >= 0) S.lang = ql;
    $('#langSel').innerHTML = LANGS.map(function (l) {
      return '<option value="' + l + '"' + (l === S.lang ? ' selected' : '') + '>' + esc(LNAME[l]) + '</option>';
    }).join('');
    S.me = lsGet(K.me, null);
    S.autoTr = lsGet(K.auto, true) !== false;
    aiLoad();
    bind();
    setLang(S.lang, true);
    setMode('connecting');
    renderRooms();
    aiPaint();

    probe().then(function (db) {
      flushReports();
      if (db) {
        var last = lsGet(K.last, null);
        if (last) { var r = roomByCode(last); if (r) openRoom(r); }
      } else {
        var lr = lsGet(K.last, null);
        if (lr) { var rr = roomByCode(lr); if (rr) openRoom(rr); }
      }
      var deep = qsv('room');
      if (deep) setTimeout(function () {
        var code = String(deep || '').toUpperCase();
        var hit = roomByCode(code);
        if (S.me && S.me.name && hit) { openRoom(hit); return; }
        if (S.me && S.me.name) {
          joinRoom(code, S.me, function (ok) { if (!ok) openJoin(deep); });
          return;
        }
        openJoin(deep);
      }, 260);
    });

    /* 폴백: 4초 안에 DB 응답이 없으면 로컬로 시작 (setMode('connecting')은 실시간 연결 중에도 쓰이므로 !S.db 일 때만) */
    setTimeout(function () {
      if (!S.db && S.mode === 'connecting') {
        S.db = false;
        S.rooms = S.authed ? (localRooms() || seedRooms()) : [];
        setMode('local'); renderRooms();
      }
    }, 4000);
  }

  window.TALK = { v: V, t: t, state: S, openRoom: openRoom, openJoin: openJoin, openSafety: openSafety,
    aiReply: aiReply, aiOn: function () { return AI.on; }, authed: function () { return S.authed; }, refreshRooms: refreshRooms };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
