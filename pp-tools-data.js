/*
  MAN TO MAN Korea / MEMBERS Tour — proprietary file: pp-tools-data.js
  © 2026 MAN TO MAN Korea · MEMBERS Tour. All rights reserved.
  https://mantomankorea.com/rights.html

  AI 통역 · AI 맞춤 설계 — 문장·일정 데이터 (2026-12-17)
  · 두 사이트(mantomankorea.com · memberstourkorea.com) 공통 파일입니다.
  · 화면 문구는 14개 국어(ko·en·zh·zh-TW·ja·ru·es·vi·th·id·fr·de·ar·hi),
    긴 안내문은 한/영(없는 언어는 영어로 표시) — 사이트의 기존 표기 규칙과 같습니다.
*/
(function () {
  'use strict';
  if (window.PP_TOOLS_DATA && window.PP_TOOLS_DATA.v === '20261217a') return;

  /* ---------------------------------------------------------------- 언어 */
  var LANGS = ['ko', 'en', 'zh', 'zh-TW', 'ja', 'ru', 'es', 'vi', 'th', 'id', 'fr', 'de', 'ar', 'hi'];

  var LNAME = {
    ko: '한국어', en: 'English', zh: '简体中文', 'zh-TW': '繁體中文', ja: '日本語',
    ru: 'Русский', es: 'Español', vi: 'Tiếng Việt', th: 'ไทย', id: 'Bahasa Indonesia',
    fr: 'Français', de: 'Deutsch', ar: 'العربية', hi: 'हिन्दी'
  };
  var LFLAG = {
    ko: '🇰🇷', en: '🇬🇧', zh: '🇨🇳', 'zh-TW': '🇹🇼', ja: '🇯🇵', ru: '🇷🇺', es: '🇪🇸', vi: '🇻🇳',
    th: '🇹🇭', id: '🇮🇩', fr: '🇫🇷', de: '🇩🇪', ar: '🇸🇦', hi: '🇮🇳'
  };
  /* TTS(음성) 언어 코드 */
  var TTS = {
    ko: 'ko-KR', en: 'en-US', zh: 'zh-CN', 'zh-TW': 'zh-TW', ja: 'ja-JP', ru: 'ru-RU', es: 'es-ES',
    vi: 'vi-VN', th: 'th-TH', id: 'id-ID', fr: 'fr-FR', de: 'de-DE', ar: 'ar-SA', hi: 'hi-IN'
  };

  /* ------------------------------------------------------- 화면 문구(14) */
  var I = {
    'dock.tr': { ko: '통역', en: 'Interpreter', zh: '翻译', 'zh-TW': '翻譯', ja: '通訳', ru: 'Перевод', es: 'Intérprete', vi: 'Phiên dịch', th: 'ล่าม', id: 'Penerjemah', fr: 'Interprète', de: 'Dolmetscher', ar: 'مترجم', hi: 'दुभाषिया' },
    'dock.pl': { ko: 'AI 맞춤 설계', en: 'AI trip design', zh: 'AI 定制行程', 'zh-TW': 'AI 訂製行程', ja: 'AI オーダーメイド', ru: 'AI-подбор', es: 'Diseño IA', vi: 'Thiết kế AI', th: 'ออกแบบทริป AI', id: 'Desain AI', fr: 'Voyage IA', de: 'KI-Reise', ar: 'تصميم ذكي', hi: 'AI यात्रा' },

    'tr.title': { ko: 'AI 통역', en: 'AI interpreter', zh: 'AI 翻译', 'zh-TW': 'AI 翻譯', ja: 'AI 通訳', ru: 'AI-переводчик', es: 'Intérprete IA', vi: 'Phiên dịch AI', th: 'ล่าม AI', id: 'Penerjemah AI', fr: 'Interprète IA', de: 'KI-Dolmetscher', ar: 'مترجم ذكي', hi: 'AI दुभाषिया' },
    'tr.sub': { ko: '내 언어 ↔ 한국어 · 듣기 · 크게 보기', en: 'Your language ↔ Korean · listen · show', zh: '我的语言 ↔ 韩语 · 听 · 放大显示', 'zh-TW': '我的語言 ↔ 韓語 · 聽 · 放大顯示', ja: '自分の言語 ↔ 韓国語 · 聞く · 大きく表示', ru: 'Ваш язык ↔ корейский · слушать · крупно', es: 'Tu idioma ↔ coreano · escuchar · pantalla grande', vi: 'Ngôn ngữ của bạn ↔ tiếng Hàn · nghe · hiển thị lớn', th: 'ภาษาของคุณ ↔ เกาหลี · ฟัง · แสดงใหญ่', id: 'Bahasa Anda ↔ Korea · dengar · tampil besar', fr: 'Votre langue ↔ coréen · écouter · grand écran', de: 'Ihre Sprache ↔ Koreanisch · hören · groß zeigen', ar: 'لغتك ↔ الكورية · استماع · عرض كبير', hi: 'आपकी भाषा ↔ कोरियाई · सुनें · बड़ा रूप' },
    'tr.mine': { ko: '내 언어', en: 'My language', zh: '我的语言', 'zh-TW': '我的語言', ja: '自分の言語', ru: 'Мой язык', es: 'Mi idioma', vi: 'Ngôn ngữ của tôi', th: 'ภาษาของฉัน', id: 'Bahasa saya', fr: 'Ma langue', de: 'Meine Sprache', ar: 'لغتي', hi: 'मेरी भाषा' },
    'tr.ko': { ko: '한국어', en: 'Korean', zh: '韩语', 'zh-TW': '韓語', ja: '韓国語', ru: 'Корейский', es: 'Coreano', vi: 'Tiếng Hàn', th: 'ภาษาเกาหลี', id: 'Bahasa Korea', fr: 'Coréen', de: 'Koreanisch', ar: 'الكورية', hi: 'कोरियाई' },
    'tr.listen': { ko: '듣기', en: 'Listen', zh: '听', 'zh-TW': '聽', ja: '聞く', ru: 'Слушать', es: 'Escuchar', vi: 'Nghe', th: 'ฟัง', id: 'Dengar', fr: 'Écouter', de: 'Anhören', ar: 'استماع', hi: 'सुनें' },
    'tr.big': { ko: '크게 보기', en: 'Show big', zh: '放大显示', 'zh-TW': '放大顯示', ja: '大きく表示', ru: 'Крупно', es: 'Pantalla grande', vi: 'Hiển thị lớn', th: 'แสดงใหญ่', id: 'Tampil besar', fr: 'Grand écran', de: 'Groß zeigen', ar: 'عرض كبير', hi: 'बड़ा दिखाएँ' },
    'tr.search': { ko: '상황·단어로 찾기', en: 'Search a situation or word', zh: '按情境·单词查找', 'zh-TW': '依情境·單字查找', ja: '状況・単語で検索', ru: 'Поиск по ситуации или слову', es: 'Buscar situación o palabra', vi: 'Tìm theo tình huống hoặc từ', th: 'ค้นตามสถานการณ์หรือคำ', id: 'Cari situasi atau kata', fr: 'Chercher une situation ou un mot', de: 'Situation oder Wort suchen', ar: 'ابحث بالموقف أو الكلمة', hi: 'स्थिति या शब्द खोजें' },
    'tr.all': { ko: '전체', en: 'All', zh: '全部', 'zh-TW': '全部', ja: 'すべて', ru: 'Все', es: 'Todo', vi: 'Tất cả', th: 'ทั้งหมด', id: 'Semua', fr: 'Tout', de: 'Alle', ar: 'الكل', hi: 'सभी' },
    'tr.none': { ko: '찾는 문장이 없습니다. 다른 단어로 찾아보세요.', en: 'No phrase matches. Try another word.', zh: '没有找到的句子，请换个词试试。', 'zh-TW': '沒有找到的句子，請換個詞試試。', ja: '見つかりません。別の言葉でお試しください。', ru: 'Ничего не найдено. Попробуйте другое слово.', es: 'No hay coincidencias. Prueba otra palabra.', vi: 'Không tìm thấy câu phù hợp. Thử từ khác.', th: 'ไม่พบประโยค ลองคำอื่น', id: 'Tidak ada kalimat. Coba kata lain.', fr: 'Aucune phrase. Essayez un autre mot.', de: 'Kein Satz gefunden. Bitte anderes Wort.', ar: 'لا توجد عبارة مطابقة. جرّب كلمة أخرى.', hi: 'कोई वाक्य नहीं मिला। दूसरा शब्द आज़माएँ।' },
    'tr.tts': { ko: '이 기기에서 소리가 나오지 않으면 화면으로 보여 주세요.', en: 'If no sound plays on this device, show the screen instead.', zh: '如果此设备没有声音，请直接出示屏幕。', 'zh-TW': '如果此裝置沒有聲音，請直接出示螢幕。', ja: '音が出ない端末では画面を見せてください。', ru: 'Если звук не воспроизводится, покажите экран.', es: 'Si no se oye, muestra la pantalla.', vi: 'Nếu không có âm thanh, hãy đưa màn hình.', th: 'ถ้าไม่มีเสียง ให้แสดงหน้าจอ', id: 'Bila tidak ada suara, tunjukkan layar.', fr: 'Si aucun son, montrez l’écran.', de: 'Wenn kein Ton kommt, zeigen Sie den Bildschirm.', ar: 'إن لم يصدر صوت، اعرض الشاشة.', hi: 'आवाज़ न आए तो स्क्रीन दिखाइए।' },
    'tr.hintIn': { ko: '방한 여행자를 위한 내 언어 ↔ 한국어', en: 'For visitors to Korea — your language ↔ Korean', zh: '为访韩游客 · 我的语言 ↔ 韩语', 'zh-TW': '為訪韓旅客 · 我的語言 ↔ 韓語', ja: '訪韓旅行者向け · 自分の言語 ↔ 韓国語', ru: 'Для гостей Кореи — ваш язык ↔ корейский', es: 'Para visitantes en Corea — tu idioma ↔ coreano', vi: 'Cho khách đến Hàn — ngôn ngữ của bạn ↔ tiếng Hàn', th: 'สำหรับนักท่องเที่ยวเกาหลี · ภาษาของคุณ ↔ เกาหลี', id: 'Untuk wisatawan ke Korea — bahasa Anda ↔ Korea', fr: 'Pour les visiteurs en Corée — votre langue ↔ coréen', de: 'Für Korea-Reisende — Ihre Sprache ↔ Koreanisch', ar: 'لزوار كوريا — لغتك ↔ الكورية', hi: 'कोरिया आने वालों के लिए — आपकी भाषा ↔ कोरियाई' },
    'tr.hintOut': { ko: '해외여행자를 위한 한국어 ↔ 현지어', en: 'For outbound travellers — Korean ↔ local language', zh: '为出境旅客 · 韩语 ↔ 当地语言', 'zh-TW': '為出境旅客 · 韓語 ↔ 當地語言', ja: '海外旅行者向け · 韓国語 ↔ 現地語', ru: 'Для выезжающих — корейский ↔ местный язык', es: 'Para viajeros al exterior — coreano ↔ idioma local', vi: 'Cho khách đi nước ngoài — tiếng Hàn ↔ bản địa', th: 'สำหรับคนไทยไปเกาหลี/ต่างประเทศ · เกาหลี ↔ ท้องถิ่น', id: 'Untuk pelancong keluar — Korea ↔ bahasa lokal', fr: 'Pour les voyageurs — coréen ↔ langue locale', de: 'Für Auslandsreisen — Koreanisch ↔ Landessprache', ar: 'للمسافرين — الكورية ↔ اللغة المحلية', hi: 'विदेश यात्रियों के लिए — कोरियाई ↔ स्थानीय भाषा' },
    'tr.roman': { ko: '읽는 법', en: 'How to say it', zh: '发音', 'zh-TW': '發音', ja: '読み方', ru: 'Как прочитать', es: 'Cómo decirlo', vi: 'Cách đọc', th: 'วิธีอ่าน', id: 'Cara baca', fr: 'Prononciation', de: 'Aussprache', ar: 'طريقة النطق', hi: 'कैसे बोलें' },
    'tr.close': { ko: '닫기', en: 'Close', zh: '关闭', 'zh-TW': '關閉', ja: '閉じる', ru: 'Закрыть', es: 'Cerrar', vi: 'Đóng', th: 'ปิด', id: 'Tutup', fr: 'Fermer', de: 'Schließen', ar: 'إغلاق', hi: 'बंद करें' },
    'tr.ask': { ko: '찾는 문장이 없으면 지니 AI에게 직접 물어보기', en: 'No phrase? Ask Genie AI directly', zh: '没有合适的句子？直接问 AI', 'zh-TW': '沒有合適的句子？直接問 AI', ja: '文例がなければ AI に直接聞く', ru: 'Нет нужной фразы? Спросите AI', es: '¿Sin frase? Pregunta a la IA', vi: 'Không có câu phù hợp? Hỏi AI', th: 'ไม่มีประโยคที่ต้องการ? ถาม AI', id: 'Tidak ada kalimat? Tanya AI', fr: 'Pas de phrase ? Demandez à l’IA', de: 'Keine Phrase? Frag die KI', ar: 'لا توجد عبارة؟ اسأل الذكاء الاصطناعي', hi: 'वाक्य नहीं मिला? AI से पूछें' },
    'tr.showHint': { ko: '상대방에게 이 화면을 보여 주세요', en: 'Show this screen to the other person', zh: '请把此画面给对方看', 'zh-TW': '請把此畫面給對方看', ja: '相手にこの画面を見せてください', ru: 'Покажите этот экран собеседнику', es: 'Muestra esta pantalla a la otra persona', vi: 'Đưa màn hình này cho người đối diện', th: 'แสดงหน้านี้ให้อีกฝ่ายดู', id: 'Tunjukkan layar ini kepada lawan bicara', fr: 'Montrez cet écran à votre interlocuteur', de: 'Zeigen Sie dem Gegenüber diesen Bildschirm', ar: 'اعرض هذه الشاشة على الطرف الآخر', hi: 'यह स्क्रीन सामने वाले को दिखाइए' },

    'pl.title': { ko: 'AI 맞춤 설계', en: 'AI trip design', zh: 'AI 定制行程', 'zh-TW': 'AI 訂製行程', ja: 'AI オーダーメイド', ru: 'AI-подбор тура', es: 'Diseño de viaje IA', vi: 'Thiết kế hành trình AI', th: 'ออกแบบทริปด้วย AI', id: 'Desain perjalanan AI', fr: 'Voyage sur mesure IA', de: 'KI-Reise nach Maß', ar: 'تصميم رحلة ذكي', hi: 'AI कस्टम यात्रा' },
    'pl.sub': { ko: '도시·기간·스타일만 고르면 일자별 일정을 만들어 드립니다', en: 'Pick a city, dates and style — we build a day-by-day plan', zh: '选择城市·期间·风格，即可生成逐日行程', 'zh-TW': '選擇城市·期間·風格，即可產生逐日行程', ja: '都市・期間・スタイルを選ぶだけで日別の旅程を作ります', ru: 'Выберите город, сроки и стиль — получите план по дням', es: 'Elige ciudad, fechas y estilo — creamos el plan día a día', vi: 'Chọn thành phố, thời gian, phong cách — có lịch trình từng ngày', th: 'เลือกเมือง ระยะเวลา สไตล์ แล้วรับแผนรายวัน', id: 'Pilih kota, durasi, gaya — rencana harian langsung jadi', fr: 'Ville, dates et style — nous composons le programme jour par jour', de: 'Ort, Zeitraum und Stil wählen — wir erstellen den Tagesplan', ar: 'اختر المدينة والمدة والأسلوب لنعدّ لك برنامجاً يومياً', hi: 'शहर, अवधि और शैली चुनें — दिन-प्रतिदिन योजना मिलेगी' },
    'pl.city': { ko: '도시·지역', en: 'City / region', zh: '城市·地区', 'zh-TW': '城市·地區', ja: '都市・地域', ru: 'Город / регион', es: 'Ciudad / región', vi: 'Thành phố / khu vực', th: 'เมือง / ภูมิภาค', id: 'Kota / wilayah', fr: 'Ville / région', de: 'Ort / Region', ar: 'المدينة / المنطقة', hi: 'शहर / क्षेत्र' },
    'pl.days': { ko: '기간', en: 'Length', zh: '期间', 'zh-TW': '期間', ja: '期間', ru: 'Срок', es: 'Duración', vi: 'Thời gian', th: 'ระยะเวลา', id: 'Durasi', fr: 'Durée', de: 'Dauer', ar: 'المدة', hi: 'अवधि' },
    'pl.style': { ko: '스타일', en: 'Style', zh: '风格', 'zh-TW': '風格', ja: 'スタイル', ru: 'Стиль', es: 'Estilo', vi: 'Phong cách', th: 'สไตล์', id: 'Gaya', fr: 'Style', de: 'Stil', ar: 'الأسلوب', hi: 'शैली' },
    'pl.unit': { ko: '명', en: 'people', zh: '人', 'zh-TW': '人', ja: '名', ru: 'чел.', es: 'pers.', vi: 'người', th: 'คน', id: 'orang', fr: 'pers.', de: 'Pers.', ar: 'أشخاص', hi: 'लोग' },
    'pl.pax': { ko: '인원', en: 'Travellers', zh: '人数', 'zh-TW': '人數', ja: '人数', ru: 'Человек', es: 'Personas', vi: 'Số người', th: 'จำนวนคน', id: 'Orang', fr: 'Personnes', de: 'Personen', ar: 'عدد الأشخاص', hi: 'यात्री' },
    'pl.go': { ko: '일정 만들기', en: 'Build my plan', zh: '生成行程', 'zh-TW': '產生行程', ja: '旅程をつくる', ru: 'Составить план', es: 'Crear plan', vi: 'Tạo lịch trình', th: 'สร้างแผน', id: 'Buat rencana', fr: 'Créer le programme', de: 'Plan erstellen', ar: 'أنشئ البرنامج', hi: 'योजना बनाएँ' },
    'pl.again': { ko: '조건 바꿔 다시 만들기', en: 'Change and rebuild', zh: '改条件重新生成', 'zh-TW': '改條件重新產生', ja: '条件を変えて作り直す', ru: 'Изменить и перестроить', es: 'Cambiar y rehacer', vi: 'Đổi điều kiện và tạo lại', th: 'เปลี่ยนเงื่อนไขแล้วสร้างใหม่', id: 'Ubah dan buat ulang', fr: 'Modifier et refaire', de: 'Ändern und neu erstellen', ar: 'غيّر وأعد الإنشاء', hi: 'बदलें और फिर बनाएँ' },
    'pl.day': { ko: '{n}일차', en: 'Day {n}', zh: '第 {n} 天', 'zh-TW': '第 {n} 天', ja: '{n}日目', ru: 'День {n}', es: 'Día {n}', vi: 'Ngày {n}', th: 'วันที่ {n}', id: 'Hari {n}', fr: 'Jour {n}', de: 'Tag {n}', ar: 'اليوم {n}', hi: 'दिन {n}' },
    'pl.products': { ko: '이 일정에 맞는 실제 상품', en: 'Real products for this plan', zh: '与行程匹配的实际商品', 'zh-TW': '與行程相符的實際商品', ja: 'この旅程に合う実際の商品', ru: 'Реальные продукты под план', es: 'Productos reales para este plan', vi: 'Sản phẩm thực tế phù hợp', th: 'สินค้าจริงที่ตรงกับแผน', id: 'Produk nyata untuk rencana ini', fr: 'Produits réels pour ce programme', de: 'Echte Produkte zu diesem Plan', ar: 'منتجات حقيقية تناسب البرنامج', hi: 'इस योजना के वास्तविक उत्पाद' },
    'pl.add': { ko: '내 예약 담기', en: 'Add to my bookings', zh: '加入我的预订', 'zh-TW': '加入我的預訂', ja: '予約に追加', ru: 'В мои брони', es: 'Añadir a mis reservas', vi: 'Thêm vào đặt chỗ', th: 'เพิ่มในรายการจอง', id: 'Tambah ke pesanan', fr: 'Ajouter à mes réservations', de: 'Zu meinen Buchungen', ar: 'أضف إلى حجوزاتي', hi: 'मेरी बुकिंग में जोड़ें' },
    'pl.addAll': { ko: '일정·상품 모두 담기', en: 'Add plan and products', zh: '行程·商品全部加入', 'zh-TW': '行程·商品全部加入', ja: '旅程と商品をまとめて追加', ru: 'План и продукты в бронь', es: 'Añadir plan y productos', vi: 'Thêm lịch trình và sản phẩm', th: 'เพิ่มแผนและสินค้าทั้งหมด', id: 'Tambah rencana dan produk', fr: 'Ajouter programme et produits', de: 'Plan und Produkte hinzufügen', ar: 'أضف البرنامج والمنتجات', hi: 'योजना और उत्पाद जोड़ें' },
    'pl.talk': { ko: 'Mtalk 상담으로 보내기', en: 'Send to Mtalk consultation', zh: '发送到 Mtalk 咨询', 'zh-TW': '傳送到 Mtalk 諮詢', ja: 'Mtalk 相談へ送る', ru: 'Отправить в консультацию Mtalk', es: 'Enviar a consulta Mtalk', vi: 'Gửi tới tư vấn Mtalk', th: 'ส่งไปที่ปรึกษา Mtalk', id: 'Kirim ke konsultasi Mtalk', fr: 'Envoyer à la consult. Mtalk', de: 'An Mtalk-Beratung senden', ar: 'أرسل إلى استشارة Mtalk', hi: 'Mtalk परामर्श पर भेजें' },
    'pl.copy': { ko: '일정 복사', en: 'Copy plan', zh: '复制行程', 'zh-TW': '複製行程', ja: '旅程をコピー', ru: 'Скопировать план', es: 'Copiar plan', vi: 'Sao chép lịch trình', th: 'คัดลอกแผน', id: 'Salin rencana', fr: 'Copier le programme', de: 'Plan kopieren', ar: 'انسخ البرنامج', hi: 'योजना कॉपी करें' },
    'pl.none': { ko: '조건에 맞는 상품이 아직 없습니다 — 상담으로 맞춰 드립니다.', en: 'No product matches yet — we will tailor it by consultation.', zh: '暂无匹配商品 — 我们可通过咨询为您定制。', 'zh-TW': '暫無符合商品 — 可透過諮詢為您訂製。', ja: '条件に合う商品がまだありません — 相談でお作りします。', ru: 'Подходящих продуктов пока нет — подберём по консультации.', es: 'Aún no hay producto — lo ajustamos por consulta.', vi: 'Chưa có sản phẩm phù hợp — chúng tôi sẽ tư vấn riêng.', th: 'ยังไม่มีสินค้าที่ตรง — เราจะจัดให้ผ่านการปรึกษา', id: 'Belum ada produk — kami sesuaikan lewat konsultasi.', fr: 'Aucun produit — nous l’adaptons en consultation.', de: 'Noch kein Produkt — wir stellen es im Gespräch zusammen.', ar: 'لا يوجد منتج مطابق بعد — نجهّزه عبر الاستشارة.', hi: 'अभी कोई उत्पाद नहीं — परामर्श से तैयार करेंगे।' },
    'pl.note': { ko: '화면의 일정은 추천안입니다. 요금·가능 여부는 상담에서 확정합니다.', en: 'This plan is a suggestion; rates and availability are confirmed by consultation.' },
    'pl.added': { ko: '내 예약에 담았습니다', en: 'Added to my bookings' },
    'pl.copied': { ko: '일정을 복사했습니다', en: 'Plan copied' },
    'pl.priceAsk': { ko: '상담 후 안내', en: 'Quoted on request' },
    'pl.from': { ko: '1인 기준', en: 'per person' },
    'pl.total': { ko: '예상 합계', en: 'Estimate total' },
    'pl.done': { ko: '일정이 만들어졌습니다', en: 'Your plan is ready' },

    'tag.flight': { ko: '항공', en: 'Flight', zh: '航班', 'zh-TW': '航班', ja: '航空', ru: 'Перелёт', es: 'Vuelo', vi: 'Chuyến bay', th: 'เที่ยวบิน', id: 'Penerbangan', fr: 'Vol', de: 'Flug', ar: 'طيران', hi: 'उड़ान' },
    'tag.move': { ko: '이동', en: 'Transfer', zh: '交通', 'zh-TW': '交通', ja: '移動', ru: 'Трансфер', es: 'Traslado', vi: 'Di chuyển', th: 'เดินทาง', id: 'Transport', fr: 'Transfert', de: 'Transfer', ar: 'تنقل', hi: 'यात्रा' },
    'tag.stay': { ko: '숙소', en: 'Hotel', zh: '住宿', 'zh-TW': '住宿', ja: '宿泊', ru: 'Отель', es: 'Hotel', vi: 'Khách sạn', th: 'ที่พัก', id: 'Hotel', fr: 'Hôtel', de: 'Hotel', ar: 'فندق', hi: 'होटल' },
    'tag.meal': { ko: '식사', en: 'Meal', zh: '用餐', 'zh-TW': '用餐', ja: '食事', ru: 'Еда', es: 'Comida', vi: 'Ăn uống', th: 'มื้ออาหาร', id: 'Makan', fr: 'Repas', de: 'Essen', ar: 'طعام', hi: 'भोजन' },
    'tag.sight': { ko: '관광', en: 'Sightseeing', zh: '观光', 'zh-TW': '觀光', ja: '観光', ru: 'Осмотр', es: 'Turismo', vi: 'Tham quan', th: 'เที่ยวชม', id: 'Wisata', fr: 'Visite', de: 'Besichtigung', ar: 'زيارة', hi: 'दर्शन' },
    'tag.shop': { ko: '쇼핑', en: 'Shopping', zh: '购物', 'zh-TW': '購物', ja: 'ショッピング', ru: 'Шопинг', es: 'Compras', vi: 'Mua sắm', th: 'ช้อปปิ้ง', id: 'Belanja', fr: 'Achats', de: 'Einkaufen', ar: 'تسوق', hi: 'खरीदारी' },
    'tag.exp': { ko: '체험', en: 'Experience', zh: '体验', 'zh-TW': '體驗', ja: '体験', ru: 'Опыт', es: 'Experiencia', vi: 'Trải nghiệm', th: 'ประสบการณ์', id: 'Pengalaman', fr: 'Expérience', de: 'Erlebnis', ar: 'تجربة', hi: 'अनुभव' },
    'tag.spa': { ko: '웰니스', en: 'Wellness', zh: '养生', 'zh-TW': '養生', ja: 'ウェルネス', ru: 'Велнес', es: 'Bienestar', vi: 'Chăm sóc', th: 'เวลเนส', id: 'Kebugaran', fr: 'Bien-être', de: 'Wellness', ar: 'عناية', hi: 'वेलनेस' },
    'tag.golf': { ko: '골프', en: 'Golf', zh: '高尔夫', 'zh-TW': '高爾夫', ja: 'ゴルフ', ru: 'Гольф', es: 'Golf', vi: 'Golf', th: 'กอล์ฟ', id: 'Golf', fr: 'Golf', de: 'Golf', ar: 'غولف', hi: 'गोल्फ' },
    'tag.meet': { ko: '비즈니스', en: 'Business', zh: '商务', 'zh-TW': '商務', ja: 'ビジネス', ru: 'Бизнес', es: 'Negocios', vi: 'Công tác', th: 'ธุรกิจ', id: 'Bisnis', fr: 'Affaires', de: 'Business', ar: 'أعمال', hi: 'व्यापार' },
    'tag.free': { ko: '자유시간', en: 'Free time', zh: '自由时间', 'zh-TW': '自由時間', ja: '自由時間', ru: 'Свободное время', es: 'Tiempo libre', vi: 'Thời gian tự do', th: 'เวลาว่าง', id: 'Waktu bebas', fr: 'Temps libre', de: 'Freizeit', ar: 'وقت حر', hi: 'खाली समय' },
    'tag.night': { ko: '야경', en: 'Night view', zh: '夜景', 'zh-TW': '夜景', ja: '夜景', ru: 'Ночной вид', es: 'Vista nocturna', vi: 'Cảnh đêm', th: 'วิวกลางคืน', id: 'Pemandangan malam', fr: 'Vue de nuit', de: 'Nachtblick', ar: 'منظر ليلي', hi: 'रात का दृश्य' }
  };

  /* ------------------------------------------------------------- 문장 18 */
  /* ko: 한국어 · rm: 한국어 읽는 법 · t: 각 언어 문장 · c: 상황 코드 */
  var P = [
    {
      c: 'move', ko: '인천공항까지 가 주세요.', rm: 'Incheon gonghang-kkaji ga juseyo.',
      t: {
        en: 'Please take me to Incheon Airport.', zh: '请带我去仁川机场。', 'zh-TW': '請帶我去仁川機場。', ja: '仁川空港までお願いします。',
        ru: 'Пожалуйста, отвезите меня в аэропорт Инчхон.', es: 'Lléveme al aeropuerto de Incheon, por favor.',
        vi: 'Làm ơn đưa tôi đến sân bay Incheon.', th: 'ช่วยพาไปสนามบินอินชอนด้วย', id: 'Tolong antar saya ke Bandara Incheon.',
        fr: 'Emmenez-moi à l’aéroport d’Incheon, s’il vous plaît.', de: 'Bitte bringen Sie mich zum Flughafen Incheon.',
        ar: 'من فضلك خذني إلى مطار إنتشون.', hi: 'कृपया मुझे इंचियोन हवाई अड्डे ले चलिए।'
      }
    },
    {
      c: 'move', ko: '이 주소로 가 주세요.', rm: 'I juso-ro ga juseyo.',
      t: {
        en: 'Please go to this address.', zh: '请去这个地址。', 'zh-TW': '請到這個地址。', ja: 'この住所へ行ってください。',
        ru: 'Пожалуйста, по этому адресу.', es: 'Vaya a esta dirección, por favor.',
        vi: 'Làm ơn đến địa chỉ này.', th: 'ไปตามที่อยู่นี้ด้วย', id: 'Tolong ke alamat ini.',
        fr: 'Allez à cette adresse, s’il vous plaît.', de: 'Bitte fahren Sie zu dieser Adresse.',
        ar: 'من فضلك اذهب إلى هذا العنوان.', hi: 'कृपया इस पते पर चलिए।'
      }
    },
    {
      c: 'move', ko: '여기서 세워 주세요.', rm: 'Yeogiseo sewo juseyo.',
      t: {
        en: 'Please stop here.', zh: '请在这里停车。', 'zh-TW': '請在這裡停車。', ja: 'ここで止めてください。',
        ru: 'Остановите здесь, пожалуйста.', es: 'Pare aquí, por favor.',
        vi: 'Làm ơn dừng ở đây.', th: 'จอดตรงนี้ด้วย', id: 'Tolong berhenti di sini.',
        fr: 'Arrêtez-vous ici, s’il vous plaît.', de: 'Bitte halten Sie hier.',
        ar: 'من فضلك توقف هنا.', hi: 'कृपया यहाँ रोकिए।'
      }
    },
    {
      c: 'eat', ko: '이거 하나 주세요.', rm: 'Igeo hana juseyo.',
      t: {
        en: 'One of this, please.', zh: '请给我一份这个。', 'zh-TW': '請給我一份這個。', ja: 'これを一つください。',
        ru: 'Одно это, пожалуйста.', es: 'Uno de esto, por favor.',
        vi: 'Cho tôi một phần món này.', th: 'ขออันนี้หนึ่งที่', id: 'Saya pesan satu ini.',
        fr: 'Un de ceci, s’il vous plaît.', de: 'Einmal das, bitte.',
        ar: 'واحد من هذا، من فضلك.', hi: 'इसमें से एक दीजिए।'
      }
    },
    {
      c: 'eat', ko: '돼지고기와 술은 빼 주세요.', rm: 'Dwaejigogi-wa sureun ppae juseyo.',
      t: {
        en: 'No pork and no alcohol, please.', zh: '请不要放猪肉，也不要酒。', 'zh-TW': '請不要豬肉，也不要酒。', ja: '豚肉とお酒は入れないでください。',
        ru: 'Без свинины и без алкоголя, пожалуйста.', es: 'Sin cerdo y sin alcohol, por favor.',
        vi: 'Xin đừng cho thịt heo và rượu.', th: 'ไม่ใส่หมูและไม่ใส่แอลกอฮอล์', id: 'Tanpa babi dan tanpa alkohol, ya.',
        fr: 'Sans porc et sans alcool, s’il vous plaît.', de: 'Ohne Schweinefleisch und ohne Alkohol, bitte.',
        ar: 'بدون لحم خنزير وبدون كحول، من فضلك.', hi: 'सूअर का मांस और शराब नहीं, कृपया।'
      }
    },
    {
      c: 'eat', ko: '땅콩 알레르기가 있어요.', rm: 'Ttangkong allereugi-ga isseoyo.',
      t: {
        en: 'I am allergic to peanuts.', zh: '我对花生过敏。', 'zh-TW': '我對花生過敏。', ja: 'ピーナッツアレルギーがあります。',
        ru: 'У меня аллергия на арахис.', es: 'Soy alérgico a los cacahuetes.',
        vi: 'Tôi bị dị ứng với đậu phộng.', th: 'ฉันแพ้ถั่วลิสง', id: 'Saya alergi kacang tanah.',
        fr: 'Je suis allergique aux arachides.', de: 'Ich bin allergisch gegen Erdnüsse.',
        ar: 'لدي حساسية من الفول السوداني.', hi: 'मुझे मूंगफली से एलर्जी है।'
      }
    },
    {
      c: 'eat', ko: '물 좀 주세요.', rm: 'Mul jom juseyo.',
      t: {
        en: 'Some water, please.', zh: '请给我一些水。', 'zh-TW': '請給我一些水。', ja: 'お水をください。',
        ru: 'Воды, пожалуйста.', es: 'Un poco de agua, por favor.',
        vi: 'Cho tôi xin ít nước.', th: 'ขอน้ำหน่อย', id: 'Minta air, ya.',
        fr: 'De l’eau, s’il vous plaît.', de: 'Wasser, bitte.',
        ar: 'ماء، من فضلك.', hi: 'थोड़ा पानी दीजिए।'
      }
    },
    {
      c: 'pay', ko: '얼마예요?', rm: 'Eolmayeyo?',
      t: {
        en: 'How much is it?', zh: '多少钱？', 'zh-TW': '多少錢？', ja: 'いくらですか？',
        ru: 'Сколько это стоит?', es: '¿Cuánto cuesta?',
        vi: 'Bao nhiêu tiền?', th: 'เท่าไหร่', id: 'Berapa harganya?',
        fr: 'Combien ça coûte ?', de: 'Wie viel kostet das?',
        ar: 'كم السعر؟', hi: 'यह कितने का है?'
      }
    },
    {
      c: 'pay', ko: '카드로 결제할 수 있어요?', rm: 'Kadeu-ro gyeoljehal su isseoyo?',
      t: {
        en: 'Can I pay by card?', zh: '可以刷卡吗？', 'zh-TW': '可以刷卡嗎？', ja: 'カードで払えますか？',
        ru: 'Можно оплатить картой?', es: '¿Puedo pagar con tarjeta?',
        vi: 'Tôi có thể trả bằng thẻ không?', th: 'จ่ายด้วยบัตรได้ไหม', id: 'Bisa bayar dengan kartu?',
        fr: 'Puis-je payer par carte ?', de: 'Kann ich mit Karte bezahlen?',
        ar: 'هل يمكنني الدفع بالبطاقة؟', hi: 'क्या मैं कार्ड से भुगतान कर सकता हूँ?'
      }
    },
    {
      c: 'pay', ko: '택스리펀(세금 환급) 해 주세요. 여권 여기 있어요.', rm: 'Taekseu-ripeon hae juseyo. Yeogwon yeogi isseoyo.',
      t: {
        en: 'Tax refund, please. Here is my passport.', zh: '请帮我办理退税，这是我的护照。', 'zh-TW': '請幫我辦理退稅，這是我的護照。', ja: '免税還付をお願いします。パスポートはこちらです。',
        ru: 'Оформите такс-фри, пожалуйста. Вот мой паспорт.', es: 'Quiero la devolución de impuestos. Aquí está mi pasaporte.',
        vi: 'Làm thủ tục hoàn thuế giúp tôi. Đây là hộ chiếu.', th: 'ขอคืนภาษีด้วย นี่พาสปอร์ต', id: 'Saya mau pengembalian pajak. Ini paspor saya.',
        fr: 'La détaxe, s’il vous plaît. Voici mon passeport.', de: 'Tax Free bitte. Hier ist mein Pass.',
        ar: 'أريد استرداد الضريبة، وهذا جواز سفري.', hi: 'टैक्स रिफंड कीजिए। यह मेरा पासपोर्ट है।'
      }
    },
    {
      c: 'hotel', ko: '체크인하려고 합니다. 예약했어요.', rm: 'Chekeu-in-haryeogo hamnida. Yeyakhaesseoyo.',
      t: {
        en: 'I would like to check in. I have a reservation.', zh: '我要办入住，已经预订了。', 'zh-TW': '我要辦入住，已經預訂了。', ja: 'チェックインをお願いします。予約しています。',
        ru: 'Я хочу заселиться. У меня есть бронь.', es: 'Quiero hacer el check-in. Tengo una reserva.',
        vi: 'Tôi muốn nhận phòng. Tôi đã đặt trước.', th: 'ขอเช็คอิน จองไว้แล้ว', id: 'Saya mau check-in. Saya sudah memesan.',
        fr: 'Je voudrais m’enregistrer. J’ai une réservation.', de: 'Ich möchte einchecken. Ich habe reserviert.',
        ar: 'أريد تسجيل الوصول. لدي حجز.', hi: 'मुझे चेक-इन करना है। मेरी बुकिंग है।'
      }
    },
    {
      c: 'hotel', ko: '짐을 맡아 주실 수 있어요?', rm: 'Jimeul mata jusil su isseoyo?',
      t: {
        en: 'Could you keep my luggage?', zh: '可以帮我寄存行李吗？', 'zh-TW': '可以幫我寄放行李嗎？', ja: '荷物を預かってもらえますか？',
        ru: 'Можно оставить багаж у вас?', es: '¿Puede guardarme el equipaje?',
        vi: 'Anh/chị giữ hành lý giúp tôi được không?', th: 'ฝากกระเป๋าไว้ได้ไหม', id: 'Bisa titip koper saya?',
        fr: 'Pouvez-vous garder mes bagages ?', de: 'Können Sie mein Gepäck aufbewahren?',
        ar: 'هل يمكنكم حفظ أمتعتي؟', hi: 'क्या आप मेरा सामान रख सकते हैं?'
      }
    },
    {
      c: 'health', ko: '영어를 하는 의사 선생님이 필요해요.', rm: 'Yeongeoreul haneun uisa seonsaengnim-i pillyohaeyo.',
      t: {
        en: 'I need a doctor who speaks English.', zh: '我需要会说英语的医生。', 'zh-TW': '我需要會說英語的醫生。', ja: '英語を話せる医者がほしいです。',
        ru: 'Мне нужен врач, говорящий по-английски.', es: 'Necesito un médico que hable inglés.',
        vi: 'Tôi cần bác sĩ nói được tiếng Anh.', th: 'ต้องการหมอที่พูดภาษาอังกฤษได้', id: 'Saya perlu dokter yang bisa bahasa Inggris.',
        fr: 'J’ai besoin d’un médecin qui parle anglais.', de: 'Ich brauche einen Arzt, der Englisch spricht.',
        ar: 'أحتاج طبيباً يتحدث الإنجليزية.', hi: 'मुझे अंग्रेज़ी बोलने वाला डॉक्टर चाहिए।'
      }
    },
    {
      c: 'health', ko: '약국이 어디예요?', rm: 'Yakguk-i eodiyeyo?',
      t: {
        en: 'Where is a pharmacy?', zh: '药店在哪里？', 'zh-TW': '藥局在哪裡？', ja: '薬局はどこですか？',
        ru: 'Где аптека?', es: '¿Dónde hay una farmacia?',
        vi: 'Nhà thuốc ở đâu?', th: 'ร้านขายยาอยู่ที่ไหน', id: 'Di mana apotek?',
        fr: 'Où est la pharmacie ?', de: 'Wo ist eine Apotheke?',
        ar: 'أين الصيدلية؟', hi: 'फार्मेसी कहाँ है?'
      }
    },
    {
      c: 'sos', ko: '여권을 잃어버렸어요. 경찰서가 어디예요?', rm: 'Yeogwoneul irheobeoryeosseoyo. Gyeongchalseo-ga eodiyeyo?',
      t: {
        en: 'I lost my passport. Where is the police station?', zh: '我的护照丢了。警察局在哪里？', 'zh-TW': '我的護照丟了。警察局在哪裡？', ja: 'パスポートをなくしました。警察署はどこですか？',
        ru: 'Я потерял паспорт. Где полицейский участок?', es: 'He perdido mi pasaporte. ¿Dónde está la comisaría?',
        vi: 'Tôi mất hộ chiếu. Đồn cảnh sát ở đâu?', th: 'พาสปอร์ตหาย สถานีตำรวจอยู่ที่ไหน', id: 'Paspor saya hilang. Kantor polisi di mana?',
        fr: 'J’ai perdu mon passeport. Où est le commissariat ?', de: 'Ich habe meinen Pass verloren. Wo ist die Polizeiwache?',
        ar: 'فقدت جواز سفري. أين مركز الشرطة؟', hi: 'मेरा पासपोर्ट खो गया। पुलिस स्टेशन कहाँ है?'
      }
    },
    {
      c: 'sos', ko: '도와주세요! 119에 전화해 주세요.', rm: 'Dowajuseyo! 119-e jeonhwahae juseyo.',
      t: {
        en: 'Help me, please! Call 119.', zh: '请帮帮我！请打119。', 'zh-TW': '請幫幫我！請打119。', ja: '助けてください！119番に電話してください。',
        ru: 'Помогите! Вызовите 119.', es: '¡Ayúdeme, por favor! Llame al 119.',
        vi: 'Làm ơn giúp tôi! Gọi 119.', th: 'ช่วยด้วย! โทร 119', id: 'Tolong saya! Telepon 119.',
        fr: 'Aidez-moi, s’il vous plaît ! Appelez le 119.', de: 'Helfen Sie mir bitte! Rufen Sie 119 an.',
        ar: 'ساعدني من فضلك! اتصل بـ 119.', hi: 'कृपया मेरी मदद कीजिए! 119 पर कॉल करें।'
      }
    },
    {
      c: 'way', ko: '화장실이 어디예요?', rm: 'Hwajangsil-i eodiyeyo?',
      t: {
        en: 'Where is the restroom?', zh: '洗手间在哪里？', 'zh-TW': '洗手間在哪裡？', ja: 'お手洗いはどこですか？',
        ru: 'Где туалет?', es: '¿Dónde está el baño?',
        vi: 'Nhà vệ sinh ở đâu?', th: 'ห้องน้ำอยู่ที่ไหน', id: 'Toilet di mana?',
        fr: 'Où sont les toilettes ?', de: 'Wo ist die Toilette?',
        ar: 'أين دورة المياه؟', hi: 'शौचालय कहाँ है?'
      }
    },
    {
      c: 'way', ko: '지하철역까지 걸어서 갈 수 있어요?', rm: 'Jihacheollyeok-kkaji georeoseo gal su isseoyo?',
      t: {
        en: 'Can I walk to the subway station?', zh: '可以走到地铁站吗？', 'zh-TW': '可以走到捷運站嗎？', ja: '地下鉄の駅まで歩けますか？',
        ru: 'Можно дойти пешком до метро?', es: '¿Puedo ir andando a la estación de metro?',
        vi: 'Tôi có thể đi bộ đến ga tàu điện không?', th: 'เดินไปสถานีรถไฟใต้ดินได้ไหม', id: 'Bisa jalan kaki ke stasiun subway?',
        fr: 'Puis-je aller à pied à la station de métro ?', de: 'Kann ich zu Fuß zur U-Bahn gehen?',
        ar: 'هل يمكنني المشي إلى محطة المترو؟', hi: 'क्या मैं मेट्रो स्टेशन तक पैदल जा सकता हूँ?'
      }
    }
  ];

  var CATS = [
    { k: 'all', l: { ko: '전체', en: 'All', zh: '全部', 'zh-TW': '全部', ja: 'すべて', ru: 'Все', es: 'Todo', vi: 'Tất cả', th: 'ทั้งหมด', id: 'Semua', fr: 'Tout', de: 'Alle', ar: 'الكل', hi: 'सभी' } },
    { k: 'move', l: { ko: '이동·택시', en: 'Taxi & transfer', zh: '交通·出租车', 'zh-TW': '交通·計程車', ja: '移動・タクシー', ru: 'Трансфер', es: 'Taxi', vi: 'Di chuyển', th: 'เดินทาง', id: 'Transport', fr: 'Taxi', de: 'Taxi', ar: 'تنقل', hi: 'यात्रा' } },
    { k: 'eat', l: { ko: '식당', en: 'Restaurant', zh: '餐厅', 'zh-TW': '餐廳', ja: '食堂', ru: 'Ресторан', es: 'Restaurante', vi: 'Nhà hàng', th: 'ร้านอาหาร', id: 'Restoran', fr: 'Restaurant', de: 'Restaurant', ar: 'مطعم', hi: 'रेस्टोरेंट' } },
    { k: 'pay', l: { ko: '결제·가격', en: 'Payment', zh: '支付·价格', 'zh-TW': '支付·價格', ja: '支払い', ru: 'Оплата', es: 'Pago', vi: 'Thanh toán', th: 'ชำระเงิน', id: 'Pembayaran', fr: 'Paiement', de: 'Zahlung', ar: 'الدفع', hi: 'भुगतान' } },
    { k: 'hotel', l: { ko: '호텔', en: 'Hotel', zh: '酒店', 'zh-TW': '飯店', ja: 'ホテル', ru: 'Отель', es: 'Hotel', vi: 'Khách sạn', th: 'โรงแรม', id: 'Hotel', fr: 'Hôtel', de: 'Hotel', ar: 'فندق', hi: 'होटल' } },
    { k: 'health', l: { ko: '병원·약국', en: 'Clinic & pharmacy', zh: '医院·药店', 'zh-TW': '醫院·藥局', ja: '病院・薬局', ru: 'Клиника', es: 'Clínica', vi: 'Bệnh viện', th: 'โรงพยาบาล', id: 'Klinik', fr: 'Clinique', de: 'Klinik', ar: 'عيادة', hi: 'क्लिनिक' } },
    { k: 'sos', l: { ko: '긴급', en: 'Emergency', zh: '紧急', 'zh-TW': '緊急', ja: '緊急', ru: 'Экстренно', es: 'Emergencia', vi: 'Khẩn cấp', th: 'ฉุกเฉิน', id: 'Darurat', fr: 'Urgence', de: 'Notfall', ar: 'طارئ', hi: 'आपात' } },
    { k: 'way', l: { ko: '길·화장실', en: 'Directions', zh: '问路·洗手间', 'zh-TW': '問路·洗手間', ja: '道・トイレ', ru: 'Как пройти', es: 'Direcciones', vi: 'Chỉ đường', th: 'เส้นทาง', id: 'Arah', fr: 'Itinéraire', de: 'Weg', ar: 'الاتجاه', hi: 'रास्ता' } }
  ];

  /* ------------------------------------------------- 국내(인바운드) 도시 */
  function N(ko, en, zh, ja) { var o = { ko: ko, en: en }; if (zh) o.zh = zh; if (ja) o.ja = ja; return o; }

  var DEST_IN = {
    seoul: {
      nm: N('서울', 'Seoul', '首尔', 'ソウル'),
      days: [
        { th: N('경복궁·북촌', 'Palaces & hanok', '景福宫·北村', '景福宮・北村'), it: [
          { t: '09:30', n: N('경복궁', 'Gyeongbokgung Palace', '景福宫', '景福宮'), k: 'sight' },
          { t: '12:30', n: N('서촌 한식 점심', 'Korean lunch in Seochon', '西村韩餐', '西村の韓国料理'), k: 'meal' },
          { t: '14:00', n: N('북촌한옥마을·인사동', 'Bukchon Hanok Village · Insadong', '北村韩屋村·仁寺洞', '北村韓屋村・仁寺洞'), k: 'sight' },
          { t: '19:00', n: N('남산 N서울타워 야경', 'Namsan Seoul Tower at night', '南山首尔塔夜景', '南山ソウルタワー夜景'), k: 'night' }
        ] },
        { th: N('시장·동대문', 'Markets & shopping', '市场·东大门', '市場・東大門'), it: [
          { t: '09:30', n: N('광장시장 먹거리', 'Gwangjang Market food alley', '广藏市场美食', '広蔵市場の屋台'), k: 'meal' },
          { t: '12:00', n: N('동대문 DDP·평화시장', 'Dongdaemun DDP · Peace Market', '东大门 DDP·和平市场', '東大門 DDP・平和市場'), k: 'shop' },
          { t: '16:00', n: N('명동·즉시 세금환급', 'Myeongdong · instant tax refund', '明洞·即时退税', '明洞・即時免税'), k: 'shop' },
          { t: '20:00', n: N('한강 야경 산책', 'Hangang riverside walk', '汉江夜景散步', '漢江の夜散歩'), k: 'night' }
        ] },
        { th: N('성수·홍대', 'Seongsu & Hongdae', '圣水·弘大', '聖水・弘大'), it: [
          { t: '10:00', n: N('성수동 카페거리', 'Seongsu-dong café street', '圣水洞咖啡街', '聖水洞カフェ通り'), k: 'exp' },
          { t: '13:00', n: N('서울숲 산책', 'Seoul Forest walk', '首尔林散步', 'ソウルの森'), k: 'sight' },
          { t: '16:00', n: N('홍대 편집숍·버스킹', 'Hongdae select shops & busking', '弘大选品店·街头表演', '弘大のショップ・路上ライブ'), k: 'shop' },
          { t: '19:30', n: N('홍대 저녁·치맥', 'Hongdae dinner · chicken & beer', '弘大晚餐·炸鸡啤', '弘大の夕食・チメク'), k: 'meal' }
        ] }
      ]
    },
    busan: {
      nm: N('부산', 'Busan', '釜山', '釜山'),
      days: [
        { th: N('해운대·광안리', 'Haeundae & Gwangalli', '海云台·广安里', '海雲台・広安里'), it: [
          { t: '10:00', n: N('해운대 해변·달맞이길', 'Haeundae Beach · Dalmaji Hill', '海云台海边·月맞이路', '海雲台ビーチ・タルマジ道'), k: 'sight' },
          { t: '13:00', n: N('해산물 점심', 'Seafood lunch', '海鲜午餐', '海鮮ランチ'), k: 'meal' },
          { t: '15:30', n: N('블루라인파크 해변열차', 'Blue Line Park beach train', '蓝线公园海边列车', 'ブルーラインパーク'), k: 'exp' },
          { t: '20:00', n: N('광안리 야경·요트', 'Gwangalli night view · yacht', '广安里夜景·游艇', '広安里夜景・ヨット'), k: 'night' }
        ] },
        { th: N('감천·송도', 'Gamcheon & Songdo', '甘川·松岛', '甘川・松島'), it: [
          { t: '09:30', n: N('감천문화마을', 'Gamcheon Culture Village', '甘川文化村', '甘川文化村'), k: 'sight' },
          { t: '12:30', n: N('자갈치시장 점심', 'Jagalchi Market lunch', '札嘎其市场午餐', 'チャガルチ市場ランチ'), k: 'meal' },
          { t: '15:00', n: N('송도 해상케이블카', 'Songdo marine cable car', '松岛海上缆车', '松島海上ケーブルカー'), k: 'exp' },
          { t: '19:00', n: N('서면 먹자골목', 'Seomyeon food street', '西面美食街', '西面の食堂街'), k: 'meal' }
        ] },
        { th: N('기장·온천', 'Gijang & spa', '机张·温泉', '機張・温泉'), it: [
          { t: '10:00', n: N('해동용궁사', 'Haedong Yonggungsa Temple', '海东龙宫寺', '海東龍宮寺'), k: 'sight' },
          { t: '13:00', n: N('기장 대게 점심', 'Gijang crab lunch', '机张雪蟹午餐', '機張のカニ料理'), k: 'meal' },
          { t: '16:00', n: N('온천·스파', 'Oncheon spa', '温泉·水疗', '温泉・スパ'), k: 'spa' }
        ] }
      ]
    },
    gyeongju: {
      nm: N('경주', 'Gyeongju', '庆州', '慶州'),
      days: [
        { th: N('천년고도', 'Thousand-year capital', '千年古都', '千年古都'), it: [
          { t: '10:00', n: N('대릉원·첨성대', 'Daereungwon · Cheomseongdae', '大陵苑·瞻星台', '大陵苑・瞻星台'), k: 'sight' },
          { t: '12:30', n: N('황리단길 점심', 'Hwangnidan-gil lunch', '皇理团路午餐', 'ファンニダンギル昼食'), k: 'meal' },
          { t: '15:00', n: N('동궁과 월지', 'Donggung Palace & Wolji Pond', '东宫与月池', '東宮と月池'), k: 'sight' },
          { t: '19:30', n: N('월정교 야경', 'Woljeonggyo Bridge at night', '月精桥夜景', '月精橋の夜景'), k: 'night' }
        ] },
        { th: N('불국사·감포', 'Bulguksa & coast', '佛国寺·甘浦', '仏国寺・甘浦'), it: [
          { t: '09:00', n: N('불국사·석굴암', 'Bulguksa · Seokguram', '佛国寺·石窟庵', '仏国寺・石窟庵'), k: 'sight' },
          { t: '13:00', n: N('감포 회 점심', 'Gampo raw fish lunch', '甘浦生鱼片', '甘浦の刺身'), k: 'meal' },
          { t: '15:30', n: N('주상절리·문무대왕릉', 'Columnar joints · royal tomb', '柱状节理·文武大王陵', '柱状節理・文武大王陵'), k: 'sight' }
        ] },
        { th: N('양동·서악', 'Yangdong & Seoak', '良洞·西岳', '良洞・西岳'), it: [
          { t: '10:00', n: N('양동마을', 'Yangdong Folk Village', '良洞村', '良洞マウル'), k: 'sight' },
          { t: '13:00', n: N('한정식 점심', 'Hanjeongsik lunch', '韩定食午餐', '韓定食ランチ'), k: 'meal' },
          { t: '16:00', n: N('경주 박물관', 'Gyeongju National Museum', '庆州博物馆', '慶州国立博物館'), k: 'exp' }
        ] }
      ]
    },
    jeju: {
      nm: N('제주', 'Jeju', '济州', '済州'),
      days: [
        { th: N('동부·성산', 'East · Seongsan', '东部·城山', '東部・城山'), it: [
          { t: '09:00', n: N('성산일출봉', 'Seongsan Ilchulbong', '城山日出峰', '城山日出峰'), k: 'sight' },
          { t: '12:00', n: N('우도 땅콩국수', 'Udo peanut noodles', '牛岛花生面', '牛島のピーナッツ麺'), k: 'meal' },
          { t: '15:00', n: N('섭지코지', 'Seopjikoji', '涉地可支', '涉地可支'), k: 'sight' },
          { t: '19:00', n: N('흑돼지 저녁', 'Black pork dinner', '黑猪肉晚餐', '黒豚の夕食'), k: 'meal' }
        ] },
        { th: N('서부·한라산', 'West · Hallasan', '西部·汉拿山', '西部・漢拏山'), it: [
          { t: '08:30', n: N('한라산 어리목 코스', 'Hallasan Eorimok trail', '汉拿山御里牧路线', '漢拏山オルリモク'), k: 'exp' },
          { t: '13:00', n: N('올레길 산책', 'Olle trail walk', '偶来小路散步', 'オルレ道'), k: 'exp' },
          { t: '16:00', n: N('협재 해변', 'Hyeopjae Beach', '挟才海边', '挟才ビーチ'), k: 'sight' },
          { t: '19:30', n: N('제주 야시장', 'Jeju night market', '济州夜市', '済州夜市'), k: 'meal' }
        ] },
        { th: N('중문·용두암', 'Jungmun & Yongduam', '中文·龙头岩', '中文・龍頭岩'), it: [
          { t: '09:30', n: N('용두암·용연', 'Yongduam Rock', '龙头岩', '龍頭岩'), k: 'sight' },
          { t: '12:00', n: N('중문 해산물 점심', 'Jungmun seafood lunch', '中文海鲜午餐', '中文の海鮮'), k: 'meal' },
          { t: '14:30', n: N('주상절리대', 'Jusangjeolli cliffs', '柱状节理带', '柱状節理帯'), k: 'sight' },
          { t: '17:00', n: N('카페·오름 전망', 'Café with oreum view', '火山丘景观咖啡', 'オルムを望むカフェ'), k: 'exp' }
        ] }
      ]
    },
    gangwon: {
      nm: N('강원·설악', 'Gangwon · Seorak', '江原·雪岳', '江原・雪岳'),
      days: [
        { th: N('설악산', 'Seoraksan', '雪岳山', '雪岳山'), it: [
          { t: '09:00', n: N('설악산 케이블카', 'Seoraksan cable car', '雪岳山缆车', '雪岳山ロープウェイ'), k: 'sight' },
          { t: '12:00', n: N('신흥사·산채비빔밥', 'Sinheungsa · wild-herb bibimbap', '新兴寺·山菜拌饭', '新興寺・山菜ビビンバ'), k: 'meal' },
          { t: '15:00', n: N('속초 중앙시장', 'Sokcho Jungang Market', '束草中央市场', '束草中央市場'), k: 'shop' },
          { t: '18:30', n: N('낙산사 해안 야경', 'Naksansa coastal evening', '洛山寺海边夜景', '洛山寺の海岸夜景'), k: 'night' }
        ] },
        { th: N('강릉', 'Gangneung', '江陵', '江陵'), it: [
          { t: '09:30', n: N('경포대·경포호', 'Gyeongpo Beach & lake', '镜浦台·镜浦湖', '鏡浦台・鏡浦湖'), k: 'sight' },
          { t: '12:30', n: N('안목 해변 커피거리', 'Anmok coffee street', '安木咖啡街', '安木コーヒー通り'), k: 'exp' },
          { t: '15:00', n: N('오죽헌·선교장', 'Ojukheon · Seongyojang', '乌竹轩·船桥庄', '烏竹軒・船橋荘'), k: 'sight' }
        ] },
        { th: N('스키·온천', 'Ski & onsen', '滑雪·温泉', 'スキー・温泉'), it: [
          { t: '09:00', n: N('용평 스키장', 'Yongpyong ski resort', '龙平滑雪场', '龍平スキー場'), k: 'exp' },
          { t: '16:00', n: N('온천·스파', 'Onsen spa', '温泉·水疗', '温泉・スパ'), k: 'spa' },
          { t: '19:00', n: N('숯불 갈비 저녁', 'Charcoal galbi dinner', '炭烤排骨晚餐', '炭火カルビ'), k: 'meal' }
        ] }
      ]
    },
    incheon: {
      nm: N('인천·경기', 'Incheon · Gyeonggi', '仁川·京畿', '仁川・京畿'),
      days: [
        { th: N('개항장·차이나타운', 'Old port & Chinatown', '开港场·唐人街', '開港場・中華街'), it: [
          { t: '10:00', n: N('인천 차이나타운', 'Incheon Chinatown', '仁川唐人街', '仁川中華街'), k: 'sight' },
          { t: '12:00', n: N('짬뽕·탕수육 점심', 'Jjambbong lunch', '炒码面·糖醋肉', 'チャンポン・タンスユク'), k: 'meal' },
          { t: '14:30', n: N('개항장 거리·월미도', 'Open port street · Wolmido', '开港场街·月尾岛', '開港場通り・月尾島'), k: 'sight' },
          { t: '18:30', n: N('월미도 놀이공원 야경', 'Wolmido park at night', '月尾岛游乐园夜景', '月尾島遊園地の夜景'), k: 'night' }
        ] },
        { th: N('송도·수원', 'Songdo & Suwon', '松岛·水原', '松島・水原'), it: [
          { t: '10:00', n: N('송도 센트럴파크', 'Songdo Central Park', '松岛中央公园', '松島セントラルパーク'), k: 'sight' },
          { t: '12:30', n: N('트리플스트리트 점심', 'Triple Street lunch', 'Triple Street 午餐', 'トリプルストリート昼食'), k: 'meal' },
          { t: '15:00', n: N('수원화성', 'Suwon Hwaseong Fortress', '水原华城', '水原華城'), k: 'sight' },
          { t: '18:30', n: N('행궁동 카페·저녁', 'Haenggung-dong café & dinner', '行宫洞咖啡·晚餐', '行宮洞カフェ・夕食'), k: 'meal' }
        ] },
        { th: N('바다·공항', 'Coast & airport', '海边·机场', '海辺・空港'), it: [
          { t: '10:00', n: N('을왕리 해수욕장', 'Eurwangni Beach', '乙旺里海水浴场', '乙旺里ビーチ'), k: 'sight' },
          { t: '13:00', n: N('조개구이 점심', 'Grilled shellfish lunch', '烤贝类午餐', '貝焼きランチ'), k: 'meal' },
          { t: '16:00', n: N('공항 면세점·출국 준비', 'Airport duty free', '机场免税店', '空港免税店'), k: 'shop' }
        ] }
      ]
    }
  };

  var STYLE_IN = {
    free: { nm: N('자유', 'Free & easy', '自由行', 'フリープラン'), add: [
      { t: '10:00', n: N('자유시간 — 원하는 곳으로', 'Free time — your own route', '自由时间', '自由時間'), k: 'free' } ] },
    pack: { nm: N('패키지', 'Package', '跟团', 'パッケージ'), add: [
      { t: '09:00', n: N('전담 가이드·전용차량', 'Private guide & vehicle', '专任导游·专车', '専任ガイド・専用車'), k: 'meet' } ] },
    medical: { nm: N('의료·뷰티', 'Medical & beauty', '医疗·美容', '医療・美容'), add: [
      { t: '10:00', n: N('강남 클리닉 상담·시술', 'Gangnam clinic consult', '江南诊所咨询', '江南クリニック相談'), k: 'spa' },
      { t: '16:00', n: N('회복 휴식', 'Rest and recovery', '休息恢复', '休息'), k: 'free' } ] },
    kcul: { nm: N('K-컬처', 'K-culture', 'K-文化', 'K-カルチャー'), add: [
      { t: '10:00', n: N('한복 대여·궁궐 촬영', 'Hanbok rental & palace photos', '韩服租赁·宫阙拍摄', '韓服レンタル・宮殿撮影'), k: 'exp' },
      { t: '15:00', n: N('K-pop 댄스 클래스', 'K-pop dance class', 'K-pop 舞蹈课', 'K-POPダンス'), k: 'exp' } ] },
    golf: { nm: N('골프', 'Golf', '高尔夫', 'ゴルフ'), add: [
      { t: '07:30', n: N('18홀 라운드', '18-hole round', '18洞球局', '18ホール'), k: 'golf' },
      { t: '15:30', n: N('클럽하우스 식사·휴식', 'Clubhouse meal & rest', '会所用餐·休息', 'クラブハウス食事'), k: 'meal' } ] },
    biz: { nm: N('비즈니스', 'Business', '商务', 'ビジネス'), add: [
      { t: '09:30', n: N('코엑스 미팅·통역 동행', 'COEX meeting with interpreter', 'COEX 会议·同行翻译', 'COEX会議・通訳同行'), k: 'meet' },
      { t: '18:30', n: N('비즈니스 디너', 'Business dinner', '商务晚宴', 'ビジネスディナー'), k: 'meal' } ] }
  };

  /* ------------------------------------------------- 해외(아웃바운드) 도시 */
  var DEST_OUT = {
    japan: {
      nm: N('일본·도쿄', 'Japan · Tokyo', '日本·东京', '日本・東京'),
      ac: '도쿄', days: [
        { th: N('도착·시부야', 'Arrival · Shibuya', '抵达·涩谷', '到着・渋谷'), it: [
          { t: '14:00', n: N('나리타·하네다 도착', 'Arrive Narita / Haneda', '抵达成田/羽田', '成田・羽田到着'), k: 'flight' },
          { t: '16:30', n: N('호텔 체크인', 'Hotel check-in', '酒店入住', 'ホテルチェックイン'), k: 'stay' },
          { t: '18:30', n: N('시부야 스크램블·전망대', 'Shibuya crossing & sky', '涩谷十字路口·展望台', '渋谷スクランブル・展望台'), k: 'night' }
        ] },
        { th: N('아사쿠사·하코네', 'Asakusa & Hakone', '浅草·箱根', '浅草・箱根'), it: [
          { t: '09:00', n: N('아사쿠사 센소지', 'Asakusa Senso-ji', '浅草浅草寺', '浅草浅草寺'), k: 'sight' },
          { t: '12:00', n: N('스시·덴푸라 점심', 'Sushi / tempura lunch', '寿司·天妇罗', '寿司・天ぷら'), k: 'meal' },
          { t: '15:00', n: N('하코네 온천 료칸', 'Hakone onsen ryokan', '箱根温泉旅馆', '箱根温泉旅館'), k: 'spa' }
        ] },
        { th: N('긴자·쇼핑', 'Ginza & shopping', '银座·购物', '銀座・買い物'), it: [
          { t: '10:00', n: N('메이지신궁·오모테산도', 'Meiji Jingu · Omotesando', '明治神宫·表参道', '明治神宮・表参道'), k: 'sight' },
          { t: '13:00', n: N('긴자 런치', 'Ginza lunch', '银座午餐', '銀座ランチ'), k: 'meal' },
          { t: '15:00', n: N('긴자·도큐핸즈 쇼핑', 'Ginza & Tokyu Hands shopping', '银座购物', '銀座・東急ハンズ'), k: 'shop' }
        ] }
      ]
    },
    vietnam: {
      nm: N('베트남·다낭', 'Vietnam · Da Nang', '越南·岘港', 'ベトナム・ダナン'),
      ac: '다낭', days: [
        { th: N('도착·호이안', 'Arrival · Hoi An', '抵达·会安', '到着・ホイアン'), it: [
          { t: '13:00', n: N('다낭 공항 도착', 'Arrive Da Nang airport', '抵达岘港机场', 'ダナン空港到着'), k: 'flight' },
          { t: '16:00', n: N('호이안 고도시·야시장', 'Hoi An ancient town & night market', '会安古城·夜市', 'ホイアン旧市街・夜市'), k: 'night' }
        ] },
        { th: N('바나힐', 'Ba Na Hills', '巴拿山', 'バーナーヒルズ'), it: [
          { t: '08:30', n: N('바나힐 골든브리지', 'Ba Na Hills Golden Bridge', '巴拿山金桥', 'バーナーヒルズ黄金橋'), k: 'sight' },
          { t: '13:00', n: N('미케 해변 점심', 'My Khe beach lunch', '美溪海滩午餐', 'ミーケービーチ昼食'), k: 'meal' },
          { t: '17:00', n: N('호이안 랜턴 크루즈', 'Hoi An lantern cruise', '会安灯笼游船', 'ホイアン灯籠クルーズ'), k: 'night' }
        ] },
        { th: N('해변·스파', 'Beach & spa', '海滩·水疗', 'ビーチ・スパ'), it: [
          { t: '10:00', n: N('미케 해변 자유시간', 'My Khe beach free time', '美溪海滩自由时间', 'ミーケービーチ'), k: 'free' },
          { t: '15:00', n: N('마사지·스파', 'Massage & spa', '按摩·水疗', 'マッサージ・スパ'), k: 'spa' },
          { t: '18:30', n: N('해산물 저녁', 'Seafood dinner', '海鲜晚餐', '海鮮ディナー'), k: 'meal' }
        ] }
      ]
    },
    thailand: {
      nm: N('태국·방콕', 'Thailand · Bangkok', '泰国·曼谷', 'タイ・バンコク'),
      ac: '방콕', days: [
        { th: N('도착·카오산', 'Arrival · Khao San', '抵达·考山路', '到着・カオサン'), it: [
          { t: '14:00', n: N('수완나품 공항 도착', 'Arrive Suvarnabhumi', '抵达素万那普', 'スワンナプーム到着'), k: 'flight' },
          { t: '18:00', n: N('카오산 로드 저녁', 'Khao San Road dinner', '考山路晚餐', 'カオサン通り'), k: 'night' }
        ] },
        { th: N('왕궁·왓아룬', 'Grand Palace', '大皇宫·郑王庙', '王宮・ワットアルン'), it: [
          { t: '09:00', n: N('왕궁·에메랄드 사원', 'Grand Palace & Emerald Temple', '大皇宫·玉佛寺', '王宮・エメラルド寺院'), k: 'sight' },
          { t: '12:30', n: N('짜오프라야 점심', 'Chao Phraya riverside lunch', '湄南河午餐', 'チャオプラヤ川ランチ'), k: 'meal' },
          { t: '15:00', n: N('왓아룬·카오산', 'Wat Arun', '郑王庙', 'ワットアルン'), k: 'sight' }
        ] },
        { th: N('수상시장·마사지', 'Floating market', '水上市场·按摩', '水上マーケット'), it: [
          { t: '07:30', n: N('담넌사두악 수상시장', 'Damnoen Saduak floating market', '丹嫩莎朵水上市场', 'ダムヌンサドゥアック'), k: 'exp' },
          { t: '14:00', n: N('타이 마사지', 'Thai massage', '泰式按摩', 'タイマッサージ'), k: 'spa' },
          { t: '18:00', n: N('야오와랏 차이나타운', 'Yaowarat Chinatown street food', '唐人街街头美食', 'ヤワラート中華街'), k: 'meal' }
        ] }
      ]
    },
    china: {
      nm: N('중국·상하이', 'China · Shanghai', '中国·上海', '中国・上海'),
      ac: '상하이', days: [
        { th: N('도착·와이탄', 'Arrival · The Bund', '抵达·外滩', '到着・外灘'), it: [
          { t: '14:00', n: N('푸동 공항 도착', 'Arrive Pudong airport', '抵达浦东机场', '浦東空港到着'), k: 'flight' },
          { t: '19:00', n: N('와이탄 야경', 'The Bund at night', '外滩夜景', '外灘の夜景'), k: 'night' }
        ] },
        { th: N('예원·신천지', 'Yuyuan & Xintiandi', '豫园·新天地', '豫園・新天地'), it: [
          { t: '09:30', n: N('예원·상하이 구시가', 'Yuyuan Garden & old town', '豫园·老城厢', '豫園・旧市街'), k: 'sight' },
          { t: '12:30', n: N('샤오롱바오 점심', 'Xiaolongbao lunch', '小笼包午餐', '小籠包ランチ'), k: 'meal' },
          { t: '15:30', n: N('신천지·신톈디 카페', 'Xintiandi cafés', '新天地咖啡', '新天地カフェ'), k: 'exp' }
        ] },
        { th: N('항저우·쑤저우', 'Hangzhou / Suzhou', '杭州·苏州', '杭州・蘇州'), it: [
          { t: '08:30', n: N('고속철로 항저우', 'High-speed rail to Hangzhou', '高铁往杭州', '高速鉄道で杭州へ'), k: 'move' },
          { t: '11:00', n: N('시후 유람', 'West Lake boat', '西湖游船', '西湖遊覧'), k: 'sight' },
          { t: '19:00', n: N('상하이 복귀·저녁', 'Return to Shanghai · dinner', '返回上海·晚餐', '上海へ戻る・夕食'), k: 'meal' }
        ] }
      ]
    },
    taiwan: {
      nm: N('대만·타이베이', 'Taiwan · Taipei', '台湾·台北', '台湾・台北'),
      ac: '타이베이', days: [
        { th: N('도착·시먼딩', 'Arrival · Ximending', '抵达·西门町', '到着・西門町'), it: [
          { t: '14:00', n: N('타오위안 공항 도착', 'Arrive Taoyuan airport', '抵达桃园机场', '桃園空港到着'), k: 'flight' },
          { t: '18:00', n: N('시먼딩 야시장', 'Ximending night market', '西门町夜市', '西門町夜市'), k: 'night' }
        ] },
        { th: N('지우펀·스펀', 'Jiufen & Shifen', '九份·十分', '九份・十分'), it: [
          { t: '09:00', n: N('지우펀 골목', 'Jiufen old street', '九份老街', '九份老街'), k: 'sight' },
          { t: '12:30', n: N('스펀 천등', 'Shifen sky lantern', '十分天灯', '十分の天灯'), k: 'exp' },
          { t: '18:00', n: N('스린 야시장', 'Shilin night market', '士林夜市', '士林夜市'), k: 'meal' }
        ] },
        { th: N('타이베이101', 'Taipei 101', '台北101', '台北101'), it: [
          { t: '10:00', n: N('국립고궁박물원', 'National Palace Museum', '国立故宫博物院', '国立故宮博物院'), k: 'sight' },
          { t: '14:00', n: N('타이베이101 전망대', 'Taipei 101 observatory', '台北101观景台', '台北101展望台'), k: 'sight' },
          { t: '17:00', n: N('딘타이펑·온천', 'Din Tai Fung · Beitou onsen', '鼎泰丰·北投温泉', '鼎泰豊・北投温泉'), k: 'meal' }
        ] }
      ]
    },
    europe: {
      nm: N('유럽·파리', 'Europe · Paris', '欧洲·巴黎', 'ヨーロッパ・パリ'),
      ac: '파리', days: [
        { th: N('도착·센강', 'Arrival · Seine', '抵达·塞纳河', '到着・セーヌ川'), it: [
          { t: '13:00', n: N('샤를 드골 공항 도착', 'Arrive Charles de Gaulle', '抵达戴高乐机场', 'シャルル・ド・ゴール到着'), k: 'flight' },
          { t: '17:00', n: N('센강 유람선', 'Seine river cruise', '塞纳河游船', 'セーヌ川クルーズ'), k: 'night' }
        ] },
        { th: N('루브르·오르세', 'Louvre & Orsay', '卢浮宫·奥赛', 'ルーヴル・オルセー'), it: [
          { t: '09:30', n: N('루브르 박물관', 'Louvre Museum', '卢浮宫', 'ルーヴル美術館'), k: 'sight' },
          { t: '13:00', n: N('카페 점심', 'Café lunch', '咖啡馆午餐', 'カフェランチ'), k: 'meal' },
          { t: '15:30', n: N('오르세 미술관', 'Musée d’Orsay', '奥赛博物馆', 'オルセー美術館'), k: 'sight' }
        ] },
        { th: N('베르사유', 'Versailles', '凡尔赛', 'ヴェルサイユ'), it: [
          { t: '09:00', n: N('베르사유 궁전', 'Palace of Versailles', '凡尔赛宫', 'ヴェルサイユ宮殿'), k: 'sight' },
          { t: '14:00', n: N('정원 산책·마리 앙투아네트', 'Gardens & Petit Trianon', '花园散步', '庭園散策'), k: 'sight' },
          { t: '19:00', n: N('파리 복귀·디너', 'Back to Paris · dinner', '返回巴黎·晚餐', 'パリへ戻る・夕食'), k: 'meal' }
        ] }
      ]
    },
    america: {
      nm: N('미주·LA', 'Americas · LA', '美洲·洛杉矶', 'アメリカ・LA'),
      ac: 'LA', days: [
        { th: N('도착·산타모니카', 'Arrival · Santa Monica', '抵达·圣莫尼卡', '到着・サンタモニカ'), it: [
          { t: '14:00', n: N('LAX 공항 도착', 'Arrive LAX', '抵达 LAX', 'LAX到着'), k: 'flight' },
          { t: '17:30', n: N('산타모니카 해변·선셋', 'Santa Monica beach sunset', '圣莫尼卡海滩日落', 'サンタモニカの夕日'), k: 'sight' }
        ] },
        { th: N('할리우드·유니버설', 'Hollywood & Universal', '好莱坞·环球影城', 'ハリウッド・ユニバーサル'), it: [
          { t: '09:00', n: N('할리우드 사인·워크오브페임', 'Hollywood Sign & Walk of Fame', '好莱坞标志·星光大道', 'ハリウッドサイン'), k: 'sight' },
          { t: '13:00', n: N('유니버설 스튜디오', 'Universal Studios', '环球影城', 'ユニバーサル・スタジオ'), k: 'exp' },
          { t: '19:30', n: N('그리피스 천문대 야경', 'Griffith Observatory', '格里菲斯天文台夜景', 'グリフィス天文台'), k: 'night' }
        ] },
        { th: N('그랜드캐년', 'Grand Canyon', '大峡谷', 'グランドキャニオン'), it: [
          { t: '07:00', n: N('라스베가스 이동', 'Drive to Las Vegas', '前往拉斯维加斯', 'ラスベガスへ'), k: 'move' },
          { t: '14:00', n: N('그랜드캐년 사우스림', 'Grand Canyon South Rim', '大峡谷南缘', 'グランドキャニオン'), k: 'sight' },
          { t: '20:00', n: N('라스베가스 스트립', 'Las Vegas Strip', '拉斯维加斯大道', 'ラスベガス・ストリップ'), k: 'night' }
        ] }
      ]
    },
    oceania: {
      nm: N('대양주·시드니', 'Oceania · Sydney', '大洋洲·悉尼', 'オセアニア・シドニー'),
      ac: '시드니', days: [
        { th: N('도착·하버', 'Arrival · Harbour', '抵达·海港', '到着・ハーバー'), it: [
          { t: '13:00', n: N('시드니 공항 도착', 'Arrive Sydney airport', '抵达悉尼机场', 'シドニー空港到着'), k: 'flight' },
          { t: '18:00', n: N('오페라하우스 야경', 'Opera House at night', '歌剧院夜景', 'オペラハウス夜景'), k: 'night' }
        ] },
        { th: N('본다이·맨리', 'Bondi & Manly', '邦迪·曼利', 'ボンダイ・マンリー'), it: [
          { t: '09:30', n: N('본다이 비치 산책', 'Bondi Beach coastal walk', '邦迪海滩散步', 'ボンダイビーチ'), k: 'sight' },
          { t: '13:00', n: N('피시마켓 점심', 'Fish Market lunch', '鱼市场午餐', 'フィッシュマーケット'), k: 'meal' },
          { t: '15:30', n: N('맨리 페리', 'Manly ferry', '曼利渡轮', 'マンリーフェリー'), k: 'move' }
        ] },
        { th: N('블루마운틴', 'Blue Mountains', '蓝山', 'ブルーマウンテン'), it: [
          { t: '08:30', n: N('블루마운틴 투어', 'Blue Mountains day tour', '蓝山一日游', 'ブルーマウンテン'), k: 'sight' },
          { t: '13:00', n: N('쓰리시스터즈 전망', 'Three Sisters lookout', '三姐妹峰', 'スリーシスターズ'), k: 'sight' },
          { t: '18:30', n: N('시드니 복귀·스테이크', 'Back to Sydney · steak dinner', '返回悉尼·牛排晚餐', 'シドニーへ戻る'), k: 'meal' }
        ] }
      ]
    },
    africa: {
      nm: N('아프리카·케이프타운', 'Africa · Cape Town', '非洲·开普敦', 'アフリカ・ケープタウン'),
      ac: '케이프타운', days: [
        { th: N('도착·테이블마운틴', 'Arrival · Table Mountain', '抵达·桌山', '到着・テーブルマウンテン'), it: [
          { t: '13:00', n: N('케이프타운 공항 도착', 'Arrive Cape Town airport', '抵达开普敦机场', 'ケープタウン到着'), k: 'flight' },
          { t: '16:00', n: N('테이블마운틴 케이블카', 'Table Mountain cable car', '桌山缆车', 'テーブルマウンテン'), k: 'sight' },
          { t: '19:00', n: N('V&A 워터프런트 저녁', 'V&A Waterfront dinner', 'V&A 码头晚餐', 'V&Aウォーターフロント'), k: 'meal' }
        ] },
        { th: N('희망봉·펭귄', 'Cape Point & penguins', '好望角·企鹅', '喜望峰・ペンギン'), it: [
          { t: '08:30', n: N('채프먼스픽 드라이브', 'Chapman’s Peak Drive', '查普曼峰公路', 'チャップマンズピーク'), k: 'move' },
          { t: '11:00', n: N('희망봉·케이프포인트', 'Cape of Good Hope', '好望角', '喜望峰'), k: 'sight' },
          { t: '15:00', n: N('볼더스 해변 펭귄', 'Boulders Beach penguins', '企鹅海滩', 'ペンギンビーチ'), k: 'sight' }
        ] },
        { th: N('와이너리·사파리', 'Winelands & safari', '酒庄·野生动物', 'ワイナリー・サファリ'), it: [
          { t: '10:00', n: N('스텔렌보스 와이너리', 'Stellenbosch wine estate', '斯泰伦博斯酒庄', 'ステレンボッシュ'), k: 'exp' },
          { t: '14:00', n: N('사파리 게임드라이브', 'Safari game drive', '野生动物巡游', 'サファリゲームドライブ'), k: 'exp' },
          { t: '19:00', n: N('브라이 저녁', 'Braai dinner', '炭烤晚餐', 'ブラーイ夕食'), k: 'meal' }
        ] }
      ]
    }
  };

  var STYLE_OUT = {
    free: { nm: N('자유', 'Free & easy', '自由行', 'フリープラン'), add: [
      { t: '10:00', n: N('자유시간 — 원하는 코스로', 'Free time — your own route', '自由时间', '自由時間'), k: 'free' } ] },
    pack: { nm: N('패키지', 'Package', '跟团', 'パッケージ'), add: [
      { t: '09:00', n: N('현지 가이드·전용차량', 'Local guide & private vehicle', '当地导游·专车', '現地ガイド・専用車'), k: 'meet' } ] },
    golf: { nm: N('골프', 'Golf', '高尔夫', 'ゴルフ'), add: [
      { t: '07:30', n: N('18홀 라운드', '18-hole round', '18洞球局', '18ホール'), k: 'golf' },
      { t: '16:00', n: N('리조트 휴식·스파', 'Resort rest & spa', '度假村休息·水疗', 'リゾート休息'), k: 'spa' } ] },
    honeymoon: { nm: N('허니문', 'Honeymoon', '蜜月', 'ハネムーン'), add: [
      { t: '10:00', n: N('리조트 풀·브런치', 'Resort pool & brunch', '度假村泳池·早午餐', 'リゾートプール'), k: 'free' },
      { t: '17:30', n: N('선셋 크루즈·디너', 'Sunset cruise & dinner', '日落游船·晚餐', 'サンセットクルーズ'), k: 'night' } ] },
    biz: { nm: N('출장', 'Business trip', '出差', '出張'), add: [
      { t: '09:30', n: N('미팅·전시장 방문', 'Meeting & exhibition visit', '会议·展会', '会議・展示会'), k: 'meet' },
      { t: '18:30', n: N('비즈니스 디너', 'Business dinner', '商务晚宴', 'ビジネスディナー'), k: 'meal' } ] }
  };

  var DUR = [
    { d: 1, n: 0, l: { ko: '당일', en: 'Day trip', zh: '一天', 'zh-TW': '一天', ja: '日帰り', ru: '1 день', es: '1 día', vi: '1 ngày', th: '1 วัน', id: '1 hari', fr: '1 jour', de: '1 Tag', ar: 'يوم', hi: '1 दिन' } },
    { d: 2, n: 1, l: { ko: '1박2일', en: '1 night', zh: '2天1夜', 'zh-TW': '2天1夜', ja: '1泊2日', ru: '2 дня', es: '2 días', vi: '2 ngày', th: '2 วัน', id: '2 hari', fr: '2 jours', de: '2 Tage', ar: 'يومان', hi: '2 दिन' } },
    { d: 3, n: 2, l: { ko: '2박3일', en: '2 nights', zh: '3天2夜', 'zh-TW': '3天2夜', ja: '2泊3日', ru: '3 дня', es: '3 días', vi: '3 ngày', th: '3 วัน', id: '3 hari', fr: '3 jours', de: '3 Tage', ar: '3 أيام', hi: '3 दिन' } },
    { d: 4, n: 3, l: { ko: '3박4일', en: '3 nights', zh: '4天3夜', 'zh-TW': '4天3夜', ja: '3泊4日', ru: '4 дня', es: '4 días', vi: '4 ngày', th: '4 วัน', id: '4 hari', fr: '4 jours', de: '4 Tage', ar: '4 أيام', hi: '4 दिन' } },
    { d: 5, n: 4, l: { ko: '4박5일', en: '4 nights', zh: '5天4夜', 'zh-TW': '5天4夜', ja: '4泊5日', ru: '5 дней', es: '5 días', vi: '5 ngày', th: '5 วัน', id: '5 hari', fr: '5 jours', de: '5 Tage', ar: '5 أيام', hi: '5 दिन' } }
  ];

  /* 원문 상품 매칭용 키워드 — 제목·지역 문자열에 이 단어가 있으면 후보 */
  var MATCH = {
    seoul: ['서울', 'Seoul', '경복궁', '고궁', '북촌', '한강', '명동', 'DMZ'],
    busan: ['부산', 'Busan', '해운대', '감천', '통영'],
    gyeongju: ['경주', 'Gyeongju', '불국사'],
    jeju: ['제주', 'Jeju'],
    gangwon: ['강원', '설악', '속초', '강릉', '평창', '스키', 'Ski'],
    incheon: ['인천', 'Incheon', '수원', '경기', '에버랜드'],
    japan: ['일본', 'Japan', '도쿄', '오사카', '교토', '규슈', '홋카이도', '삿포로'],
    vietnam: ['베트남', 'Vietnam', '다낭', '하노이', '호이안', '나트랑', '푸꾸옥', '사파'],
    thailand: ['태국', 'Thailand', '방콕', '파타야', '치앙마이'],
    china: ['중국', 'China', '상하이', '베이징', '칭다오', '광저우', '구이저우', '장시', '양저우', '하이커우', '무이산'],
    taiwan: ['대만', 'Taiwan', '타이베이', '지우펀'],
    europe: ['유럽', 'Europe', '파리', '스페인', '이탈리아', '체코', '오스트리아', '동유럽'],
    america: ['미주', 'America', '하와이', '밴프', '그랜드캐년', '캐나다', '뉴욕'],
    oceania: ['대양주', '시드니', '호주', '괌', '골드코스트'],
    africa: ['아프리카', 'Africa', '케이프타운', '사파리', '빅토리아', '나미비아', '케냐', '탄자니아', '마다가스카르']
  };

  window.PP_TOOLS_DATA = {
    v: '20261217a',
    LANGS: LANGS, LNAME: LNAME, LFLAG: LFLAG, TTS: TTS,
    I: I, PHRASES: P, CATS: CATS,
    DEST_IN: DEST_IN, STYLE_IN: STYLE_IN,
    DEST_OUT: DEST_OUT, STYLE_OUT: STYLE_OUT,
    DUR: DUR, MATCH: MATCH
  };
})();
