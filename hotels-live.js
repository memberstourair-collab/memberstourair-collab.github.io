/*
  MEMBERS Tour · MAN TO MAN Korea — proprietary file: hotels-live.js
  © 2026 MAN TO MAN Korea · MEMBERS Tour. All rights reserved.
  https://memberstourkorea.com/rights.html
  ============================================================================
  실시간 호텔 검색 — 두 사이트 #hotels 공용 모듈
  ----------------------------------------------------------------------------
  · 브라우저는 genie-api 워커만 호출합니다. 공급사 키는 워커 시크릿에만 있습니다.
  · 2026-12-22 — 권역(전체·한국·일본·중국·홍콩·대만·동남아·유럽·미주·중동·오세아니아) →
    나라 → 도시 2단 선택 · 도시·나라 검색(한글 초성 ㅅㅇ → 서울) · 도시 선택 시 자동 조회.
    고객 화면에서 제3자 제휴·수수료·공급사 이름 문구를 모두 걷어냈습니다.
  · 워커가 아직 배포되지 않았거나(404/503) 응답하지 않으면, 2026-12-11 샌드박스
    실측 응답(서울 19곳 · 세금 포함 KRW · 환불 태그)으로 조용히 대신 보여 주고
    배지를 「○ 워커 연결 대기 (실측 샘플 미리보기)」로 바꿉니다. 워커가 살아나면
    같은 화면이 곧바로 「● 실시간 호텔 조회」로 전환됩니다.
  · 카드를 누르면 사진 갤러리 · 설명 · 객실별 요금 · 취소 규정이 열리고,
    「예약·견적 문의」는 기존 Supabase inquiries 테이블(kind=hotel_inquiry)로 갑니다.
  · 예약(돈이 나가는 book)은 이 화면에서 자동으로 부르지 않습니다.
  · 테스트용: window.HOTELS_WORKER_URL 을 지정하면 그 주소를 씁니다.
  ========================================================================== */
(function () {
  'use strict';
  if (window.HOTELS_LIVE && window.HOTELS_LIVE.v === '20261222b') return;

  var V = '20261222b';
  var SITE = /mantomankorea/.test(location.hostname) ? 'mm' : 'mt';
  var SITE_NAME = SITE === 'mm' ? 'mantoman' : 'memberstourkorea.com';
  var DEFAULT_WORKER = 'https://genie-api.memberstourair.workers.dev';
  var SB_URL = 'https://bbrdnbmhdpkxvzoqtbjs.supabase.co';
  var SB_KEY = 'sb_publishable_KRQt77DpmURpjOVdbA8Qpg_plVaDsHT';
  var LS = 'hl_state_v1';
  var PHONE = '070-7547-5947';

  /* ------------------------------------------------------------------ 문구 */
  var D = {
    regionsAria: {
      ko: '권역 선택', en: 'Choose region', zh: '选择地区', 'zh-TW': '選擇地區', ja: '地域を選択',
      ru: 'Выберите регион', es: 'Elige región', vi: 'Chọn khu vực', th: 'เลือกภูมิภาค', id: 'Pilih wilayah',
      fr: 'Choisir une région', ar: 'اختر المنطقة', hi: 'क्षेत्र चुनें'
    },
    country: {
      ko: '나라', en: 'Country', zh: '国家', 'zh-TW': '國家', ja: '国',
      ru: 'Страна', es: 'País', vi: 'Quốc gia', th: 'ประเทศ', id: 'Negara',
      fr: 'Pays', ar: 'الدولة', hi: 'देश'
    },
    qLabel: {
      ko: '도시·나라 검색 (초성 가능)', en: 'Search city · country (Korean initials OK)',
      zh: '搜索城市·国家（可用韩文初声）', 'zh-TW': '搜尋城市·國家（可用韓文初聲）',
      ja: '都市・国を検索（韓国語の初声も可）', ru: 'Поиск города или страны (корейские начальные согласные)',
      es: 'Buscar ciudad o país (iniciales coreanas)', vi: 'Tìm thành phố · quốc gia (có thể gõ chữ cái đầu tiếng Hàn)',
      th: 'ค้นหาเมือง · ประเทศ (พิมพ์ตัวอักษรต้นเกาหลีได้)', id: 'Cari kota · negara (bisa ketik huruf awal Korea)',
      fr: 'Rechercher ville · pays (initiales coréennes)', ar: 'ابحث عن مدينة أو دولة (الحروف الأولى الكورية)',
      hi: 'शहर · देश खोजें (कोरियाई आरंभिक अक्षर चलें)'
    },
    qPh: {
      ko: '도시·나라·초성 (예: ㅅㅇ → 서울, 도쿄, Paris)',
      en: 'City, country or Korean initials (e.g. ㅅㅇ, Tokyo, Paris)',
      zh: '城市·国家·韩文初声（例：ㅅㅇ、东京、Paris）',
      'zh-TW': '城市·國家·韓文初聲（例：ㅅㅇ、東京、Paris）',
      ja: '都市・国・韓国語の初声（例：ㅅㅇ、東京、Paris）',
      ru: 'Город, страна или корейские начальные согласные (напр. ㅅㅇ, Токио)',
      es: 'Ciudad, país o iniciales coreanas (ej. ㅅㅇ, Tokio)',
      vi: 'Thành phố, quốc gia hoặc chữ cái đầu tiếng Hàn (vd. ㅅㅇ, Tokyo)',
      th: 'เมือง ประเทศ หรือตัวอักษรต้นแบบเกาหลี (เช่น ㅅㅇ, โตเกียว)',
      id: 'Kota, negara, atau huruf awal Korea (mis. ㅅㅇ, Tokyo)',
      fr: 'Ville, pays ou initiales coréennes (ex. ㅅㅇ, Tokyo)',
      ar: 'مدينة أو دولة أو الحروف الأولى الكورية (مثل ㅅㅇ، طوكيو)',
      hi: 'शहर, देश या कोरियाई आरंभिक अक्षर (उदा. ㅅㅇ, टोक्यो)'
    },
    acNone: {
      ko: '일치하는 도시가 없어요 — 입력한 이름으로 그대로 검색합니다.',
      en: 'No matching city — press Enter to search the name you typed.',
      zh: '没有匹配的城市 — 按回车即按所输名称搜索。', 'zh-TW': '沒有符合的城市 — 按 Enter 即依所輸入名稱搜尋。',
      ja: '一致する都市がありません — Enter で入力した名前のまま検索します。',
      ru: 'Город не найден — нажмите Enter, чтобы искать по введённому названию.',
      es: 'Sin ciudad coincidente: pulsa Enter para buscar el nombre escrito.',
      vi: 'Không có thành phố khớp — nhấn Enter để tìm theo tên đã nhập.',
      th: 'ไม่พบเมืองที่ตรงกัน — กด Enter เพื่อค้นหาตามชื่อที่พิมพ์',
      id: 'Kota tidak cocok — tekan Enter untuk mencari nama yang diketik.',
      fr: 'Aucune ville correspondante — appuyez sur Entrée pour chercher le nom saisi.',
      ar: 'لا توجد مدينة مطابقة — اضغط Enter للبحث بالاسم الذي كتبته.',
      hi: 'कोई मिलता शहर नहीं — Enter दबाकर लिखे नाम से खोजें।'
    },
    title: {
      ko: '실시간 호텔 검색', en: 'Live hotel search', zh: '实时酒店搜索', 'zh-TW': '即時飯店搜尋',
      ja: 'リアルタイムホテル検索', ru: 'Поиск отелей онлайн', es: 'Búsqueda de hoteles en vivo',
      vi: 'Tìm khách sạn trực tiếp', th: 'ค้นหาโรงแรมเรียลไทม์', id: 'Pencarian hotel langsung',
      fr: 'Recherche d’hôtels en direct', ar: 'بحث فندقي مباشر', hi: 'लाइव होटल खोज'
    },
    sub: {
      ko: '세금 포함 원화 요금 · 실시간 최저가', en: 'KRW rates incl. taxes · live',
      zh: '含税韩元价格 · 实时', 'zh-TW': '含稅韓元價格 · 即時',
      ja: '税込ウォン料金 · リアルタイム', ru: 'Цены в KRW с налогами · онлайн',
      es: 'Precios en KRW con impuestos · en vivo', vi: 'Giá KRW gồm thuế · trực tiếp',
      th: 'ราคา KRW รวมภาษี · เรียลไทม์', id: 'Harga KRW termasuk pajak · langsung',
      fr: 'Tarifs KRW taxes incluses · en direct', ar: 'أسعار بالوون شاملة الضرائب · مباشر',
      hi: 'कर सहित KRW दरें · लाइव'
    },
    live: {
      ko: '실시간 최저가', en: 'Live rates', zh: '实时最低价', 'zh-TW': '即時最低價',
      ja: 'リアルタイム最安値', ru: 'Онлайн-цены', es: 'Tarifas en vivo',
      vi: 'Giá trực tiếp', th: 'ราคาเรียลไทม์', id: 'Harga langsung',
      fr: 'Tarifs en direct', ar: 'أسعار مباشرة', hi: 'लाइव दरें'
    },
    sample: {
      ko: '샘플 요금 미리보기', en: 'Sample rates preview',
      zh: '样例价格预览', 'zh-TW': '樣本價格預覽',
      ja: 'サンプル料金プレビュー', ru: 'Предпросмотр цен (образец)',
      es: 'Vista previa de tarifas', vi: 'Xem trước giá mẫu',
      th: 'ตัวอย่างราคา', id: 'Pratinjau harga contoh',
      fr: 'Aperçu des tarifs', ar: 'معاينة الأسعار', hi: 'नमूना दरें'
    },
    city: {
      ko: '도시', en: 'City', zh: '城市', 'zh-TW': '城市', ja: '都市', ru: 'Город', es: 'Ciudad',
      vi: 'Thành phố', th: 'เมือง', id: 'Kota', fr: 'Ville', ar: 'المدينة', hi: 'शहर'
    },
    checkin: {
      ko: '체크인', en: 'Check-in', zh: '入住', 'zh-TW': '入住', ja: 'チェックイン', ru: 'Заезд',
      es: 'Entrada', vi: 'Nhận phòng', th: 'เช็กอิน', id: 'Check-in', fr: 'Arrivée', ar: 'تسجيل الوصول',
      hi: 'चेक-इन'
    },
    checkout: {
      ko: '체크아웃', en: 'Check-out', zh: '退房', 'zh-TW': '退房', ja: 'チェックアウト', ru: 'Выезд',
      es: 'Salida', vi: 'Trả phòng', th: 'เช็กเอาต์', id: 'Check-out', fr: 'Départ', ar: 'تسجيل المغادرة',
      hi: 'चेक-आउट'
    },
    adults: {
      ko: '성인', en: 'Adults', zh: '成人', 'zh-TW': '成人', ja: '大人', ru: 'Взрослые', es: 'Adultos',
      vi: 'Người lớn', th: 'ผู้ใหญ่', id: 'Dewasa', fr: 'Adultes', ar: 'البالغون', hi: 'वयस्क'
    },
    rooms: {
      ko: '객실', en: 'Rooms', zh: '客房', 'zh-TW': '客房', ja: '部屋', ru: 'Номера', es: 'Habitaciones',
      vi: 'Phòng', th: 'ห้อง', id: 'Kamar', fr: 'Chambres', ar: 'الغرف', hi: 'कमरे'
    },
    search: {
      ko: '실시간 호텔 검색', en: 'Search live hotels', zh: '实时搜索酒店', 'zh-TW': '即時搜尋飯店',
      ja: 'ホテルを検索', ru: 'Найти отели', es: 'Buscar hoteles', vi: 'Tìm khách sạn',
      th: 'ค้นหาโรงแรม', id: 'Cari hotel', fr: 'Rechercher', ar: 'ابحث عن فنادق',
      hi: 'होटल खोजें'
    },
    searching: {
      ko: '조회 중…', en: 'Searching…', zh: '搜索中…', 'zh-TW': '搜尋中…', ja: '検索中…',
      ru: 'Поиск…', es: 'Buscando…', vi: 'Đang tìm…', th: 'กำลังค้นหา…', id: 'Mencari…',
      fr: 'Recherche…', ar: 'جارٍ البحث…', hi: 'खोज रहे हैं…'
    },
    otherCity: {
      ko: '다른 도시 직접 입력', en: 'Other city (type it)', zh: '其他城市（输入）',
      'zh-TW': '其他城市（輸入）', ja: '他の都市（入力）', ru: 'Другой город', es: 'Otra ciudad',
      vi: 'Thành phố khác', th: 'เมืองอื่น', id: 'Kota lain', fr: 'Autre ville', ar: 'مدينة أخرى',
      hi: 'अन्य शहर'
    },
    cityPh: {
      ko: '도시 이름 (영문/한글)', en: 'City name (English)', zh: '城市名（英文）', 'zh-TW': '城市名（英文）',
      ja: '都市名（英語）', ru: 'Название города', es: 'Nombre de la ciudad', vi: 'Tên thành phố',
      th: 'ชื่อเมือง', id: 'Nama kota', fr: 'Nom de la ville', ar: 'اسم المدينة', hi: 'शहर का नाम'
    },
    nights: {
      ko: '{n}박', en: '{n} nights', zh: '{n} 晚', 'zh-TW': '{n} 晚', ja: '{n}泊', ru: '{n} ноч.',
      es: '{n} noches', vi: '{n} đêm', th: '{n} คืน', id: '{n} malam', fr: '{n} nuits',
      ar: '{n} ليلة', hi: '{n} रातें'
    },
    found: {
      ko: '{n}곳 · {nights} · 성인 {a}명', en: '{n} hotels · {nights} · {a} adults',
      zh: '{n} 家 · {nights} · 成人 {a} 位', 'zh-TW': '{n} 家 · {nights} · 成人 {a} 位',
      ja: '{n}軒 · {nights} · 大人{a}名', ru: '{n} отелей · {nights} · {a} взрослых',
      es: '{n} hoteles · {nights} · {a} adultos', vi: '{n} khách sạn · {nights} · {a} người lớn',
      th: '{n} แห่ง · {nights} · ผู้ใหญ่ {a} คน', id: '{n} hotel · {nights} · {a} dewasa',
      fr: '{n} hôtels · {nights} · {a} adultes', ar: '{n} فنادق · {nights} · {a} بالغين',
      hi: '{n} होटल · {nights} · {a} वयस्क'
    },
    sampleNote: {
      ko: '실시간 요금 연결이 잠시 지연되어 서울 인기 호텔 실측 샘플(19곳)을 먼저 보여 드립니다. 잠시 후 다시 조회해 주세요.',
      en: 'Live pricing is briefly delayed, so we are showing a measured sample of 19 popular Seoul hotels. Please search again in a moment.',
      zh: '实时价格连接稍有延迟，先为您显示首尔人气酒店实测样例（19家）。请稍后再查询。',
      'zh-TW': '即時價格連結稍有延遲，先為您顯示首爾人氣飯店實測樣本（19 家）。請稍後再查詢。',
      ja: 'リアルタイム料金の接続が一時的に遅れているため、ソウルの人気ホテル実測サンプル（19軒）を先に表示しています。しばらくしてから再度お試しください。',
      ru: 'Подключение к онлайн-ценам временно задерживается — сначала показан образец из 19 популярных отелей Сеула. Попробуйте ещё раз чуть позже.',
      es: 'La conexión de tarifas en vivo está tardando: mostramos una muestra real de 19 hoteles populares de Seúl. Inténtelo de nuevo en un momento.',
      vi: 'Kết nối giá trực tiếp tạm chậm — chúng tôi hiển thị trước mẫu thực tế 19 khách sạn nổi tiếng ở Seoul. Vui lòng thử lại sau giây lát.',
      th: 'การเชื่อมต่อราคาเรียลไทม์ล่าช้าชั่วคราว — ขอนำเสนอตัวอย่างจริงของโรงแรมยอดนิยมในโซล (19 แห่ง) ก่อน โปรดลองอีกครั้งในภายหลัง',
      id: 'Koneksi harga langsung sempat tertunda — kami tampilkan dulu contoh nyata 19 hotel populer di Seoul. Silakan cari lagi sebentar lagi.',
      fr: 'La connexion aux tarifs en direct est momentanément retardée : voici un échantillon réel de 19 hôtels populaires de Séoul. Réessayez dans un instant.',
      ar: 'تأخر اتصال الأسعار المباشرة قليلاً — نعرض الآن عيّنة حقيقية من 19 فندقاً شهيراً في سيول. يُرجى المحاولة مرة أخرى بعد قليل.',
      hi: 'लाइव दरें जुड़ने में थोड़ी देरी है — पहले सियोल के 19 लोकप्रिय होटलों का वास्तविक नमूना दिखाया जा रहा है। कृपया थोड़ी देर बाद फिर खोजें।'
    },
    taxIn: {
      ko: '세금·봉사료 포함', en: 'Taxes & fees included', zh: '含税及服务费', 'zh-TW': '含稅及服務費',
      ja: '税・サービス料込', ru: 'С налогами и сборами', es: 'Impuestos y tasas incluidos',
      vi: 'Đã gồm thuế & phí', th: 'รวมภาษีและค่าบริการ', id: 'Termasuk pajak & biaya',
      fr: 'Taxes et frais inclus', ar: 'شامل الضرائب والرسوم', hi: 'कर व शुल्क सहित'
    },
    taxEx: {
      ko: '현장 결제 세금 별도', en: 'Taxes & fees paid at hotel', zh: '税费现场另付', 'zh-TW': '稅費現場另付',
      ja: '税・サービス料は現地払い', ru: 'Налоги и сборы оплачиваются в отеле',
      es: 'Impuestos y tasas se pagan en el hotel', vi: 'Thuế & phí thanh toán tại khách sạn',
      th: 'ภาษีและค่าบริการชำระที่โรงแรม', id: 'Pajak & biaya dibayar di hotel',
      fr: 'Taxes et frais à payer sur place', ar: 'الضرائب والرسوم تُدفع في الفندق', hi: 'कर व शुल्क होटल में देय'
    },
    taxUnknown: {
      ko: '세금·봉사료 조건 확인 필요', en: 'Tax & fee terms to confirm', zh: '税费条件待确认',
      'zh-TW': '稅費條件待確認', ja: '税・サービス料の条件は要確認', ru: 'Условия по налогам уточняются',
      es: 'Condiciones de tasas por confirmar', vi: 'Điều kiện thuế & phí cần xác nhận',
      th: 'เงื่อนไขภาษีและค่าบริการรอยืนยัน', id: 'Ketentuan pajak & biaya perlu konfirmasi',
      fr: 'Conditions de taxes à confirmer', ar: 'شروط الضرائب والرسوم قيد التأكيد', hi: 'कर व शुल्क की शर्तें पुष्टि बाकी'
    },
    taxAmountIn: {
      ko: '세금·봉사료 {a} 포함', en: 'Tax & fees {a} included', zh: '含税费 {a}', 'zh-TW': '含稅費 {a}',
      ja: '税・サービス料 {a} 込', ru: 'С налогами и сборами {a}', es: 'Impuestos y tasas {a} incluidos',
      vi: 'Đã gồm thuế & phí {a}', th: 'รวมภาษีและค่าบริการ {a}', id: 'Termasuk pajak & biaya {a}',
      fr: 'Taxes et frais {a} inclus', ar: 'شامل الضرائب والرسوم {a}', hi: 'कर व शुल्क {a} सहित'
    },
    boardRO: {
      ko: '조식 불포함', en: 'No breakfast', zh: '不含早餐',
      'zh-TW': '不含早餐', ja: '朝食なし', ru: 'Без завтрака',
      es: 'Sin desayuno', vi: 'Không gồm bữa sáng', th: 'ไม่รวมอาหารเช้า',
      id: 'Tanpa sarapan', fr: 'Sans petit-déjeuner', ar: 'بدون إفطار', hi: 'नाश्ता नहीं'
    },
    boardBB: {
      ko: '조식 포함', en: 'Breakfast included', zh: '含早餐', 'zh-TW': '含早餐', ja: '朝食付き',
      ru: 'С завтраком', es: 'Desayuno incluido', vi: 'Gồm bữa sáng', th: 'รวมอาหารเช้า',
      id: 'Termasuk sarapan', fr: 'Petit-déjeuner inclus', ar: 'يشمل الإفطار', hi: 'नाश्ता शामिल'
    },
    boardHB: {
      ko: '조식·석식 포함 (하프보드)', en: 'Breakfast & dinner (half board)', zh: '含早晚餐（半膳）',
      'zh-TW': '含早晚餐（半膳）', ja: '朝食・夕食付き（ハーフボード）', ru: 'Завтрак и ужин (полупансион)',
      es: 'Desayuno y cena (media pensión)', vi: 'Gồm sáng & tối (bán trú)',
      th: 'รวมเช้าและเย็น (ฮาล์ฟบอร์ด)', id: 'Sarapan & makan malam (half board)',
      fr: 'Petit-déj. et dîner (demi-pension)', ar: 'إفطار وعشاء (نصف إقامة)', hi: 'नाश्ता व रात का खाना (हाफ बोर्ड)'
    },
    boardFB: {
      ko: '1일 3식 포함 (풀보드)', en: 'All meals (full board)', zh: '含三餐（全膳）', 'zh-TW': '含三餐（全膳）',
      ja: '3食付き（フルボード）', ru: 'Трёхразовое питание (полный пансион)', es: 'Pensión completa',
      vi: 'Gồm 3 bữa (toàn phần)', th: 'รวม 3 มื้อ (ฟูลบอร์ด)', id: 'Tiga kali makan (full board)',
      fr: 'Pension complète', ar: 'ثلاث وجبات (إقامة كاملة)', hi: 'तीनों समय भोजन (फुल बोर्ड)'
    },
    boardAI: {
      ko: '1일 3식·음료 포함 (올인클루시브)', en: 'All meals & drinks (all inclusive)',
      zh: '含三餐及饮品（全包）', 'zh-TW': '含三餐及飲品（全包）',
      ja: '3食・飲み物付き（オールインクルーシブ）', ru: 'Питание и напитки (всё включено)',
      es: 'Pensión completa con bebidas (todo incluido)', vi: 'Gồm 3 bữa & đồ uống (trọn gói)',
      th: 'รวมอาหารและเครื่องดื่ม (ออลอินคลูซีฟ)', id: 'Makan & minum (all inclusive)',
      fr: 'Repas et boissons (tout compris)', ar: 'وجبات ومشروبات (شامل كلياً)', hi: 'भोजन व पेय (ऑल इन्क्लूसिव)'
    },
    boardUnknown: {
      ko: '식사 조건 객실별 상이', en: 'Meal plan varies by room', zh: '餐食条件因房型而异',
      'zh-TW': '餐食條件因房型而異', ja: '食事条件は部屋ごとに異なります', ru: 'Питание зависит от номера',
      es: 'Las comidas varían según la habitación', vi: 'Điều kiện ăn theo từng phòng',
      th: 'เงื่อนไขอาหารแตกต่างตามห้อง', id: 'Ketentuan makan berbeda per kamar',
      fr: 'Formule repas selon la chambre', ar: 'شروط الوجبات تختلف حسب الغرفة', hi: 'भोजन की शर्त कमरे के अनुसार'
    },
    pickThis: {
      ko: '이 조건 선택', en: 'Select this rate', zh: '选择此条件', 'zh-TW': '選擇此條件', ja: 'この条件を選ぶ',
      ru: 'Выбрать этот тариф', es: 'Elegir esta tarifa', vi: 'Chọn điều kiện này', th: 'เลือกเงื่อนไขนี้',
      id: 'Pilih tarif ini', fr: 'Choisir ce tarif', ar: 'اختر هذا السعر', hi: 'यह दर चुनें'
    },
    picked: {
      ko: '선택한 객실', en: 'Selected room', zh: '已选客房', 'zh-TW': '已選客房', ja: '選択中の客室',
      ru: 'Выбранный номер', es: 'Habitación elegida', vi: 'Phòng đã chọn', th: 'ห้องที่เลือก',
      id: 'Kamar dipilih', fr: 'Chambre choisie', ar: 'الغرفة المختارة', hi: 'चुना गया कमरा'
    },
    fAll: {
      ko: '전체', en: 'All', zh: '全部', 'zh-TW': '全部', ja: 'すべて', ru: 'Все', es: 'Todos',
      vi: 'Tất cả', th: 'ทั้งหมด', id: 'Semua', fr: 'Tous', ar: 'الكل', hi: 'सभी'
    },
    fBoard: {
      ko: '조식 포함', en: 'Breakfast', zh: '含早餐', 'zh-TW': '含早餐', ja: '朝食付き', ru: 'С завтраком',
      es: 'Con desayuno', vi: 'Có bữa sáng', th: 'มีอาหารเช้า', id: 'Dengan sarapan',
      fr: 'Avec petit-déj.', ar: 'مع إفطار', hi: 'नाश्ते सहित'
    },
    fRfn: {
      ko: '무료 취소', en: 'Free cancel', zh: '免费取消', 'zh-TW': '免費取消', ja: '無料キャンセル',
      ru: 'Бесплатная отмена', es: 'Cancelación gratis', vi: 'Hủy miễn phí', th: 'ยกเลิกฟรี',
      id: 'Batal gratis', fr: 'Annulation gratuite', ar: 'إلغاء مجاني', hi: 'मुफ़्त रद्द'
    },
    rNone: {
      ko: '이 조건의 객실이 없습니다', en: 'No room matches this filter', zh: '没有符合该条件的客房',
      'zh-TW': '沒有符合該條件的客房', ja: 'この条件に合う部屋がありません', ru: 'Нет номеров по этому фильтру',
      es: 'Ninguna habitación cumple el filtro', vi: 'Không có phòng phù hợp', th: 'ไม่พบห้องตามเงื่อนไขนี้',
      id: 'Tidak ada kamar untuk filter ini', fr: 'Aucune chambre pour ce filtre',
      ar: 'لا توجد غرفة بهذا الشرط', hi: 'इस फ़िल्टर से कोई कमरा नहीं'
    },
    selNote: {
      ko: '객실을 고르면 아래 문의에 선택 조건이 담깁니다', en: 'Pick a room — its terms go into the inquiry below',
      zh: '选择客房后，条件会写入下方咨询', 'zh-TW': '選擇客房後，條件會寫入下方諮詢',
      ja: '部屋を選ぶと、下の問い合わせに条件が入ります', ru: 'Выберите номер — условия попадут в запрос ниже',
      es: 'Elige una habitación: sus condiciones pasan a la consulta',
      vi: 'Chọn phòng — điều kiện sẽ vào phần hỏi đáp bên dưới',
      th: 'เลือกห้อง แล้วเงื่อนไขจะถูกใส่ในคำถามด้านล่าง',
      id: 'Pilih kamar — ketentuannya masuk ke pertanyaan di bawah',
      fr: 'Choisissez une chambre : ses conditions passent dans la demande',
      ar: 'اختر غرفة لتُدرج شروطها في الاستفسار أدناه', hi: 'कमरा चुनें — उसकी शर्तें नीचे पूछताछ में जाएँगी'
    },
    freeCancel: {
      ko: '무료 취소', en: 'Free cancellation', zh: '免费取消', 'zh-TW': '免費取消', ja: '無料キャンセル',
      ru: 'Бесплатная отмена', es: 'Cancelación gratis', vi: 'Hủy miễn phí', th: 'ยกเลิกฟรี',
      id: 'Pembatalan gratis', fr: 'Annulation gratuite', ar: 'إلغاء مجاني', hi: 'मुफ़्त रद्द'
    },
    noRefund: {
      ko: '환불 불가', en: 'Non-refundable', zh: '不可退款', 'zh-TW': '不可退款', ja: '返金不可',
      ru: 'Без возврата', es: 'No reembolsable', vi: 'Không hoàn', th: 'ไม่คืนเงิน',
      id: 'Tidak dapat dikembalikan', fr: 'Non remboursable', ar: 'غير قابل للاسترداد', hi: 'वापसी नहीं'
    },
    total: {
      ko: '총액', en: 'Total', zh: '总额', 'zh-TW': '總額', ja: '合計', ru: 'Итого', es: 'Total',
      vi: 'Tổng', th: 'รวม', id: 'Total', fr: 'Total', ar: 'الإجمالي', hi: 'कुल'
    },
    detail: {
      ko: '객실 · 상세 보기', en: 'Rooms & details', zh: '客房与详情', 'zh-TW': '客房與詳情',
      ja: '部屋・詳細を見る', ru: 'Номера и детали', es: 'Habitaciones y detalle',
      vi: 'Phòng & chi tiết', th: 'ห้องและรายละเอียด', id: 'Kamar & detail',
      fr: 'Chambres et détails', ar: 'الغرف والتفاصيل', hi: 'कमरे और विवरण'
    },
    empty: {
      ko: '조건에 맞는 호텔이 없습니다. 날짜나 도시를 바꿔 보세요.', en: 'No hotels for these dates. Try another city or date.',
      zh: '该条件下没有酒店，请更换日期或城市。', 'zh-TW': '此條件下沒有飯店，請更換日期或城市。',
      ja: '条件に合うホテルがありません。日付や都市を変えてお試しください。',
      ru: 'Нет отелей на эти даты. Измените город или даты.', es: 'No hay hoteles para esas fechas. Pruebe otra ciudad.',
      vi: 'Không có khách sạn phù hợp. Hãy đổi ngày hoặc thành phố.', th: 'ไม่พบโรงแรมสำหรับเงื่อนไขนี้ ลองเปลี่ยนวันที่',
      id: 'Tidak ada hotel untuk tanggal ini. Coba kota atau tanggal lain.', fr: 'Aucun hôtel pour ces dates.',
      ar: 'لا توجد فنادق لهذه التواريخ. جرّب مدينة أو تاريخاً آخر.', hi: 'इन तिथियों में कोई होटल नहीं। शहर या तिथि बदलें।'
    },
    error: {
      ko: '조회에 실패했습니다. 잠시 후 다시 시도해 주세요.', en: 'Search failed. Please try again in a moment.',
      zh: '查询失败，请稍后再试。', 'zh-TW': '查詢失敗，請稍後再試。', ja: '検索に失敗しました。少し後で再試行してください。',
      ru: 'Не удалось выполнить поиск. Повторите позже.', es: 'La búsqueda falló. Inténtelo de nuevo.',
      vi: 'Tìm kiếm thất bại. Vui lòng thử lại.', th: 'ค้นหาไม่สำเร็จ โปรดลองอีกครั้ง',
      id: 'Pencarian gagal. Coba lagi nanti.', fr: 'La recherche a échoué. Réessayez.',
      ar: 'فشل البحث. حاول مرة أخرى.', hi: 'खोज विफल। थोड़ी देर बाद फिर कोशिश करें।'
    },
    b2b: {
      ko: '표시 금액은 세금 포함 공급가입니다. B2B 마진·정산은 견적서에서 따로 안내합니다.',
      en: 'Amounts are net rates with taxes. B2B margin and settlement are quoted separately.'
    },
    roomsTitle: {
      ko: '객실 선택', en: 'Choose a room', zh: '选择客房', 'zh-TW': '選擇客房', ja: '部屋を選ぶ',
      ru: 'Выбор номера', es: 'Elige habitación', vi: 'Chọn phòng', th: 'เลือกห้อง', id: 'Pilih kamar',
      fr: 'Choisir une chambre', ar: 'اختر غرفة', hi: 'कमरा चुनें'
    },
    facilities: {
      ko: '시설', en: 'Facilities', zh: '设施', 'zh-TW': '設施', ja: '施設', ru: 'Удобства',
      es: 'Instalaciones', vi: 'Tiện nghi', th: 'สิ่งอำนวยความสะดวก', id: 'Fasilitas',
      fr: 'Équipements', ar: 'المرافق', hi: 'सुविधाएँ'
    },
    about: {
      ko: '호텔 소개', en: 'About the hotel', zh: '酒店介绍', 'zh-TW': '飯店介紹', ja: 'ホテル紹介',
      ru: 'О отеле', es: 'Sobre el hotel', vi: 'Giới thiệu', th: 'เกี่ยวกับโรงแรม', id: 'Tentang hotel',
      fr: 'À propos', ar: 'عن الفندق', hi: 'होटल के बारे में'
    },
    ciTime: {
      ko: '체크인 {t}', en: 'Check-in {t}', zh: '入住 {t}', 'zh-TW': '入住 {t}', ja: 'チェックイン {t}',
      ru: 'Заезд {t}', es: 'Entrada {t}', vi: 'Nhận phòng {t}', th: 'เช็กอิน {t}', id: 'Check-in {t}',
      fr: 'Arrivée {t}', ar: 'الوصول {t}', hi: 'चेक-इन {t}'
    },
    coTime: {
      ko: '체크아웃 {t}', en: 'Check-out {t}', zh: '退房 {t}', 'zh-TW': '退房 {t}', ja: 'チェックアウト {t}',
      ru: 'Выезд {t}', es: 'Salida {t}', vi: 'Trả phòng {t}', th: 'เช็กเอาต์ {t}', id: 'Check-out {t}',
      fr: 'Départ {t}', ar: 'المغادرة {t}', hi: 'चेक-आउट {t}'
    },
    maxOcc: {
      ko: '최대 {n}명', en: 'Max {n} guests', zh: '最多 {n} 人', 'zh-TW': '最多 {n} 人', ja: '最大{n}名',
      ru: 'До {n} гостей', es: 'Máx. {n} pers.', vi: 'Tối đa {n} khách', th: 'สูงสุด {n} ท่าน',
      id: 'Maks {n} orang', fr: 'Max {n} pers.', ar: 'حتى {n} ضيوف', hi: 'अधिकतम {n} मेहमान'
    },
    cancelFree: {
      ko: '{t}까지 무료 취소', en: 'Free cancellation until {t}', zh: '{t} 前免费取消',
      'zh-TW': '{t} 前免費取消', ja: '{t}まで無料キャンセル', ru: 'Бесплатная отмена до {t}',
      es: 'Cancelación gratis hasta {t}', vi: 'Hủy miễn phí đến {t}', th: 'ยกเลิกฟรีถึง {t}',
      id: 'Batal gratis hingga {t}', fr: 'Annulation gratuite jusqu’au {t}', ar: 'إلغاء مجاني حتى {t}',
      hi: '{t} तक मुफ़्त रद्द'
    },
    cancelPenalty: {
      ko: '{t}부터 위약금 {a}', en: '{a} penalty from {t}', zh: '{t} 起收取 {a}', 'zh-TW': '{t} 起收取 {a}',
      ja: '{t}から違約金 {a}', ru: 'Штраф {a} с {t}', es: 'Penalización {a} desde {t}',
      vi: 'Phạt {a} từ {t}', th: 'ค่าปรับ {a} ตั้งแต่ {t}', id: 'Denda {a} mulai {t}',
      fr: 'Frais {a} dès le {t}', ar: 'غرامة {a} من {t}', hi: '{t} से {a} शुल्क'
    },
    inquiry: {
      ko: '예약·견적 문의', en: 'Booking & quote enquiry', zh: '预订与报价咨询',
      'zh-TW': '預訂與報價諮詢', ja: '予約・見積のお問い合わせ', ru: 'Заявка на бронь',
      es: 'Consulta de reserva', vi: 'Hỏi đặt phòng', th: 'สอบถามการจอง', id: 'Tanya pemesanan',
      fr: 'Demande de réservation', ar: 'استفسار الحجز', hi: 'बुकिंग पूछताछ'
    },
    askThis: {
      ko: '이 객실로 문의', en: 'Ask for this room', zh: '咨询此房型', 'zh-TW': '諮詢此房型',
      ja: 'この部屋で相談', ru: 'Запросить номер', es: 'Consultar esta habitación',
      vi: 'Hỏi phòng này', th: 'สอบถามห้องนี้', id: 'Tanya kamar ini',
      fr: 'Demander cette chambre', ar: 'استفسر عن هذه الغرفة', hi: 'इस कमरे के लिए पूछें'
    },
    name: {
      ko: '이름', en: 'Name', zh: '姓名', 'zh-TW': '姓名', ja: 'お名前', ru: 'Имя', es: 'Nombre',
      vi: 'Họ tên', th: 'ชื่อ', id: 'Nama', fr: 'Nom', ar: 'الاسم', hi: 'नाम'
    },
    phone: {
      ko: '연락처', en: 'Phone', zh: '联系电话', 'zh-TW': '聯絡電話', ja: '連絡先', ru: 'Телефон',
      es: 'Teléfono', vi: 'Điện thoại', th: 'โทรศัพท์', id: 'Telepon', fr: 'Téléphone', ar: 'الهاتف',
      hi: 'फ़ोन'
    },
    email: {
      ko: '이메일', en: 'Email', zh: '邮箱', 'zh-TW': '電子郵件', ja: 'メール', ru: 'E-mail',
      es: 'Correo', vi: 'Email', th: 'อีเมล', id: 'Email', fr: 'E-mail', ar: 'البريد', hi: 'ईमेल'
    },
    message: {
      ko: '요청 사항', en: 'Notes', zh: '备注', 'zh-TW': '備註', ja: 'ご要望', ru: 'Пожелания',
      es: 'Notas', vi: 'Yêu cầu', th: 'หมายเหตุ', id: 'Catatan', fr: 'Remarques', ar: 'ملاحظات',
      hi: 'टिप्पणी'
    },
    send: {
      ko: '문의 보내기', en: 'Send enquiry', zh: '发送咨询', 'zh-TW': '發送諮詢', ja: '送信する',
      ru: 'Отправить', es: 'Enviar', vi: 'Gửi', th: 'ส่ง', id: 'Kirim', fr: 'Envoyer', ar: 'إرسال',
      hi: 'भेजें'
    },
    sent: {
      ko: '문의가 접수되었습니다. 담당자가 곧 연락드립니다.', en: 'Enquiry received. Our team will contact you shortly.',
      zh: '咨询已收到，我们会尽快联系您。', 'zh-TW': '諮詢已收到，我們會盡快聯繫您。',
      ja: 'お問い合わせを受け付けました。担当者よりご連絡します。', ru: 'Заявка получена. Мы скоро свяжемся.',
      es: 'Consulta recibida. Le contactaremos pronto.', vi: 'Đã nhận yêu cầu. Chúng tôi sẽ liên hệ sớm.',
      th: 'ได้รับคำขอแล้ว เราจะติดต่อกลับเร็ว ๆ นี้', id: 'Permintaan diterima. Kami akan menghubungi Anda.',
      fr: 'Demande reçue. Nous vous contactons bientôt.', ar: 'تم استلام طلبك وسنتواصل معك قريباً.',
      hi: 'पूछताछ मिल गई। हम जल्द संपर्क करेंगे।'
    },
    sendFail: {
      ko: '전송에 실패했습니다. {p} 로 연락 주시면 바로 도와드립니다.', en: 'Sending failed. Call {p} and we will help right away.',
      zh: '发送失败，请致电 {p}。', 'zh-TW': '發送失敗，請致電 {p}。', ja: '送信に失敗しました。{p} へお電話ください。',
      ru: 'Не удалось отправить. Позвоните {p}.', es: 'No se pudo enviar. Llame al {p}.',
      vi: 'Gửi thất bại. Gọi {p}.', th: 'ส่งไม่สำเร็จ โทร {p}', id: 'Gagal mengirim. Hubungi {p}.',
      fr: 'Envoi échoué. Appelez le {p}.', ar: 'فشل الإرسال. اتصل بـ {p}.', hi: 'भेजने में विफल। {p} पर कॉल करें।'
    },
    close: {
      ko: '닫기', en: 'Close', zh: '关闭', 'zh-TW': '關閉', ja: '閉じる', ru: 'Закрыть', es: 'Cerrar',
      vi: 'Đóng', th: 'ปิด', id: 'Tutup', fr: 'Fermer', ar: 'إغلاق', hi: 'बंद'
    },
    loadingRooms: {
      ko: '객실 요금을 불러오는 중…', en: 'Loading room rates…', zh: '正在加载房价…', 'zh-TW': '正在載入房價…',
      ja: '料金を読み込み中…', ru: 'Загрузка цен…', es: 'Cargando tarifas…', vi: 'Đang tải giá…',
      th: 'กำลังโหลดราคา…', id: 'Memuat harga…', fr: 'Chargement des tarifs…', ar: 'جارٍ تحميل الأسعار…',
      hi: 'दरें लोड हो रही हैं…'
    },
    liveHint: {
      ko: '실시간 요금 · 조회 시점 기준이며 예약 확정 전에 담당자가 한 번 더 확인합니다.',
      en: 'Live rates · as of this search; our team confirms once more before booking.',
      zh: '实时价格 · 以查询时为准，预订确认前负责人会再次确认。',
      'zh-TW': '即時價格 · 以查詢時為準，預訂確認前負責人會再次確認。',
      ja: 'リアルタイム料金 · 検索時点の価格で、予約確定前に担当者が改めて確認します。',
      ru: 'Онлайн-цены на момент поиска; перед подтверждением брони наш сотрудник проверит ещё раз.',
      es: 'Tarifas en vivo al momento de la búsqueda; nuestro equipo confirma una vez más antes de reservar.',
      vi: 'Giá trực tiếp tại thời điểm tìm; nhân viên xác nhận thêm một lần trước khi đặt.',
      th: 'ราคาเรียลไทม์ ณ เวลาค้นหา เจ้าหน้าที่จะยืนยันอีกครั้งก่อนยืนยันการจอง',
      id: 'Harga langsung saat pencarian; staf kami konfirmasi sekali lagi sebelum pemesanan.',
      fr: 'Tarifs en direct au moment de la recherche ; notre équipe confirme une dernière fois avant la réservation.',
      ar: 'أسعار مباشرة وقت البحث؛ ويؤكدها فريقنا مرة أخرى قبل تأكيد الحجز.',
      hi: 'खोज के समय की लाइव दरें; बुकिंग से पहले हमारी टीम एक बार और पुष्टि करती है।'
    },
    paxLine: {
      ko: '{a}명 · 객실 {r}실', en: '{a} adults · {r} rooms', zh: '{a} 人 · 客房 {r} 间',
      'zh-TW': '{a} 人 · 客房 {r} 間', ja: '{a}名 · 客室{r}室', ru: '{a} взрослых · {r} ном.',
      es: '{a} adultos · {r} hab.', vi: '{a} người lớn · {r} phòng', th: 'ผู้ใหญ่ {a} · {r} ห้อง',
      id: '{a} dewasa · {r} kamar', fr: '{a} adultes · {r} ch.', ar: '{a} بالغين · {r} غرف',
      hi: '{a} वयस्क · {r} कमरे'
    },
    perNight: {
      ko: '1박', en: 'per night', zh: '每晚', 'zh-TW': '每晚', ja: '1泊', ru: 'за ночь', es: 'por noche',
      vi: 'mỗi đêm', th: 'ต่อคืน', id: 'per malam', fr: 'par nuit', ar: 'لليلة', hi: 'प्रति रात'
    }
  };

  function langCode() {
    var l = String(document.documentElement.getAttribute('lang') || 'ko').toLowerCase();
    if (/^ko/.test(l)) return 'ko';
    if (/^zh-tw|^zh-hant/.test(l)) return 'zh-TW';
    if (/^zh/.test(l)) return 'zh';
    if (/^ja/.test(l)) return 'ja';
    if (/^ru/.test(l)) return 'ru';
    if (/^es/.test(l)) return 'es';
    if (/^vi/.test(l)) return 'vi';
    if (/^th/.test(l)) return 'th';
    if (/^id/.test(l)) return 'id';
    if (/^fr/.test(l)) return 'fr';
    if (/^ar/.test(l)) return 'ar';
    if (/^hi/.test(l)) return 'hi';
    return 'en';
  }
  function T(k, vars) {
    var row = D[k];
    var s = row ? (row[langCode()] || row.ko || '') : k;
    if (vars) for (var v in vars) if (Object.prototype.hasOwnProperty.call(vars, v)) s = s.split('{' + v + '}').join(vars[v]);
    return s;
  }
  function apiLang() {
    var l = langCode();
    return /^(ko|ja|zh|ru|es|fr|ar)$/.test(l) ? l : 'en';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function won(n) {
    if (n == null) return '—';
    return '₩' + Math.round(n).toLocaleString('en-US');
  }
  function iso(d) {
    var y = d.getFullYear(), m = ('0' + (d.getMonth() + 1)).slice(-2), dd = ('0' + d.getDate()).slice(-2);
    return y + '-' + m + '-' + dd;
  }
  function dstr(s) { return String(s || '').replace(/-/g, '.'); }
  function tstr(s) {
    if (!s) return '';
    var x = String(s).replace('T', ' ').slice(0, 16);
    return x.replace(/-/g, '.');
  }
  function diffDays(a, b) {
    var t1 = new Date(a + 'T00:00:00').getTime(), t2 = new Date(b + 'T00:00:00').getTime();
    var n = Math.round((t2 - t1) / 86400000);
    return n > 0 ? n : 1;
  }

  /* ---- 숙박 기간 · 식사 · 세금 표기 (2026-12-11) ----------------------------
     카드와 객실 행마다 「12/12(토) ~ 12/14(월) · 2박」처럼 같은 형식으로 보여 줍니다. */
  var LOC = {
    ko: 'ko-KR', en: 'en-US', zh: 'zh-CN', 'zh-TW': 'zh-TW', ja: 'ja-JP', ru: 'ru-RU',
    es: 'es-ES', vi: 'vi-VN', th: 'th-TH', id: 'id-ID', fr: 'fr-FR', ar: 'ar-EG', hi: 'hi-IN'
  };
  function weekdayShort(d) {
    try {
      return new Intl.DateTimeFormat(LOC[langCode()] || 'en-US', { weekday: 'short' }).format(d);
    } catch (e) { return ''; }
  }
  function stayDay(v) {
    var s = String(v || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return dstr(s);
    var d = new Date(s + 'T00:00:00');
    if (isNaN(d.getTime())) return s.slice(5).replace('-', '/');
    var md = (d.getMonth() + 1) + '/' + d.getDate();
    var w = weekdayShort(d);
    return w ? md + '(' + w + ')' : md;
  }
  function stayRange(ci, co, nights) {
    return stayDay(ci) + ' ~ ' + stayDay(co) + ' · ' + T('nights', { n: nights });
  }
  /* 영어는 1 room / 1 adult 로 단수 표기 (2026-12-11) */
  function paxText() {
    var a = Number(state.adults) || 2, r = Number(state.rooms) || 1;
    if (langCode() === 'en') {
      return a + (a === 1 ? ' adult' : ' adults') + ' · ' + r + (r === 1 ? ' room' : ' rooms');
    }
    return T('paxLine', { a: a, r: r });
  }
  /* LiteAPI 객실의 boardType(RO·BB·HB·FB·AI)과 board 문구를 우리 말로. 값이 낯설면
     실제 응답 문구를 그대로 쓰고, 아예 없으면 「식사 조건 객실별 상이」로 둡니다. */
  function boardKey(r) {
    var t = String((r && r.boardType) || '').toUpperCase();
    var b = String((r && r.board) || '').toUpperCase();
    var s = t + ' ' + b;
    if (/\bRO\b|ROOM ?ONLY|NO MEAL|SELF ?CATERING/.test(s)) return 'boardRO';
    if (/\bFB\b|FULL ?BOARD|ALL MEALS/.test(s)) return 'boardFB';
    if (/\bHB\b|HALF ?BOARD|HALFBOARD/.test(s)) return 'boardHB';
    if (/\bAI\b|ALL ?INCLUSIVE/.test(s)) return 'boardAI';
    if (/\bBB\b|\bBI\b|BED ?AND ?BREAKFAST|BED ?& ?BREAKFAST|BREAKFAST/.test(s)) return 'boardBB';
    if (String((r && r.board) || '').trim()) return 'boardOther';
    return 'boardUnknown';
  }
  function boardText(r) {
    var k = boardKey(r);
    if (k === 'boardOther') return String(r.board || '').trim();
    return T(k);
  }
  function boardOk(r) {
    var k = boardKey(r);
    return k === 'boardBB' || k === 'boardHB' || k === 'boardFB' || k === 'boardAI';
  }
  function taxKey(r) {
    if (!r || r.taxesIncluded == null) return 'taxUnknown';
    return r.taxesIncluded ? 'taxIn' : 'taxEx';
  }
  function workerUrl() {
    var w = window.HOTELS_WORKER_URL || DEFAULT_WORKER;
    return String(w).replace(/\/+$/, '');
  }

  /* ---------------------------------------------- 전세계 권역 · 나라 · 도시 (2026-12-22)
     권역 칩 → 나라 → 도시 2단 선택. 도시를 고르면 곧바로 실시간 조회합니다. */
  var REGIONS = [
    { k: 'all', ko: '전체', en: 'All', ja: 'すべて', zh: '全部', 'zh-TW': '全部' },
    { k: 'kr', ko: '한국', en: 'Korea', ja: '韓国', zh: '韩国', 'zh-TW': '韓國' },
    { k: 'jp', ko: '일본', en: 'Japan', ja: '日本', zh: '日本', 'zh-TW': '日本' },
    { k: 'cn', ko: '중국·홍콩·대만', en: 'China · HK · Taiwan', ja: '中国・香港・台湾', zh: '中国·香港·台湾', 'zh-TW': '中國·香港·台灣' },
    { k: 'sea', ko: '동남아', en: 'Southeast Asia', ja: '東南アジア', zh: '东南亚', 'zh-TW': '東南亞' },
    { k: 'eu', ko: '유럽', en: 'Europe', ja: 'ヨーロッパ', zh: '欧洲', 'zh-TW': '歐洲' },
    { k: 'am', ko: '미주', en: 'Americas', ja: 'アメリカ大陸', zh: '美洲', 'zh-TW': '美洲' },
    { k: 'me_oce', ko: '중동·오세아니아', en: 'Middle East · Oceania', ja: '中東・オセアニア', zh: '中东·大洋洲', 'zh-TW': '中東·大洋洲' }
  ];

  var COUNTRIES = [
    { cc: 'KR', reg: 'kr', ko: '한국', en: 'Korea', ja: '韓国', zh: '韩国', 'zh-TW': '韓國' },
    { cc: 'JP', reg: 'jp', ko: '일본', en: 'Japan', ja: '日本', zh: '日本', 'zh-TW': '日本' },
    { cc: 'CN', reg: 'cn', ko: '중국', en: 'China', ja: '中国', zh: '中国', 'zh-TW': '中國' },
    { cc: 'HK', reg: 'cn', ko: '홍콩', en: 'Hong Kong', ja: '香港', zh: '香港', 'zh-TW': '香港' },
    { cc: 'MO', reg: 'cn', ko: '마카오', en: 'Macau', ja: 'マカオ', zh: '澳门', 'zh-TW': '澳門' },
    { cc: 'TW', reg: 'cn', ko: '대만', en: 'Taiwan', ja: '台湾', zh: '台湾', 'zh-TW': '台灣' },
    { cc: 'VN', reg: 'sea', ko: '베트남', en: 'Vietnam', ja: 'ベトナム', zh: '越南', 'zh-TW': '越南' },
    { cc: 'TH', reg: 'sea', ko: '태국', en: 'Thailand', ja: 'タイ', zh: '泰国', 'zh-TW': '泰國' },
    { cc: 'SG', reg: 'sea', ko: '싱가포르', en: 'Singapore', ja: 'シンガポール', zh: '新加坡', 'zh-TW': '新加坡' },
    { cc: 'ID', reg: 'sea', ko: '인도네시아', en: 'Indonesia', ja: 'インドネシア', zh: '印度尼西亚', 'zh-TW': '印尼' },
    { cc: 'PH', reg: 'sea', ko: '필리핀', en: 'Philippines', ja: 'フィリピン', zh: '菲律宾', 'zh-TW': '菲律賓' },
    { cc: 'MY', reg: 'sea', ko: '말레이시아', en: 'Malaysia', ja: 'マレーシア', zh: '马来西亚', 'zh-TW': '馬來西亞' },
    { cc: 'FR', reg: 'eu', ko: '프랑스', en: 'France', ja: 'フランス', zh: '法国', 'zh-TW': '法國' },
    { cc: 'GB', reg: 'eu', ko: '영국', en: 'United Kingdom', ja: 'イギリス', zh: '英国', 'zh-TW': '英國' },
    { cc: 'IT', reg: 'eu', ko: '이탈리아', en: 'Italy', ja: 'イタリア', zh: '意大利', 'zh-TW': '義大利' },
    { cc: 'ES', reg: 'eu', ko: '스페인', en: 'Spain', ja: 'スペイン', zh: '西班牙', 'zh-TW': '西班牙' },
    { cc: 'CH', reg: 'eu', ko: '스위스', en: 'Switzerland', ja: 'スイス', zh: '瑞士', 'zh-TW': '瑞士' },
    { cc: 'CZ', reg: 'eu', ko: '체코', en: 'Czechia', ja: 'チェコ', zh: '捷克', 'zh-TW': '捷克' },
    { cc: 'AT', reg: 'eu', ko: '오스트리아', en: 'Austria', ja: 'オーストリア', zh: '奥地利', 'zh-TW': '奧地利' },
    { cc: 'TR', reg: 'eu', ko: '튀르키예', en: 'Türkiye', ja: 'トルコ', zh: '土耳其', 'zh-TW': '土耳其' },
    { cc: 'NL', reg: 'eu', ko: '네덜란드', en: 'Netherlands', ja: 'オランダ', zh: '荷兰', 'zh-TW': '荷蘭' },
    { cc: 'US', reg: 'am', ko: '미국', en: 'United States', ja: 'アメリカ', zh: '美国', 'zh-TW': '美國' },
    { cc: 'GU', reg: 'am', ko: '괌', en: 'Guam', ja: 'グアム', zh: '关岛', 'zh-TW': '關島' },
    { cc: 'MP', reg: 'am', ko: '사이판', en: 'Saipan', ja: 'サイパン', zh: '塞班', 'zh-TW': '塞班' },
    { cc: 'CA', reg: 'am', ko: '캐나다', en: 'Canada', ja: 'カナダ', zh: '加拿大', 'zh-TW': '加拿大' },
    { cc: 'AE', reg: 'me_oce', ko: '아랍에미리트', en: 'UAE', ja: 'アラブ首長国連邦', zh: '阿联酋', 'zh-TW': '阿聯酋' },
    { cc: 'QA', reg: 'me_oce', ko: '카타르', en: 'Qatar', ja: 'カタール', zh: '卡塔尔', 'zh-TW': '卡達' },
    { cc: 'AU', reg: 'me_oce', ko: '호주', en: 'Australia', ja: 'オーストラリア', zh: '澳大利亚', 'zh-TW': '澳洲' },
    { cc: 'NZ', reg: 'me_oce', ko: '뉴질랜드', en: 'New Zealand', ja: 'ニュージーランド', zh: '新西兰', 'zh-TW': '紐西蘭' }
  ];

  /* id = 저장·찾기용 · en = 호텔 검색에 보내는 도시 이름 · sub = 한글 동네 안내 · alt = 다른 이름 */
  var WCITIES = [
    /* 한국 */
    { id: 'seoul', cc: 'KR', ko: '서울', en: 'Seoul', sub: '명동·강남·홍대·잠실', subEn: 'Myeongdong·Gangnam·Hongdae·Jamsil' },
    { id: 'busan', cc: 'KR', ko: '부산', en: 'Busan', sub: '해운대·서면', subEn: 'Haeundae·Seomyeon' },
    { id: 'jeju', cc: 'KR', ko: '제주', en: 'Jeju' },
    { id: 'incheon', cc: 'KR', ko: '인천', en: 'Incheon' },
    { id: 'gyeongju', cc: 'KR', ko: '경주', en: 'Gyeongju' },
    { id: 'gangneung', cc: 'KR', ko: '강릉', en: 'Gangneung' },
    { id: 'yeosu', cc: 'KR', ko: '여수', en: 'Yeosu' },
    { id: 'daegu', cc: 'KR', ko: '대구', en: 'Daegu' },
    { id: 'jeonju', cc: 'KR', ko: '전주', en: 'Jeonju' },
    { id: 'sokcho', cc: 'KR', ko: '속초', en: 'Sokcho' },
    /* 일본 */
    { id: 'tokyo', cc: 'JP', ko: '도쿄', en: 'Tokyo', alt: ['동경'] },
    { id: 'osaka', cc: 'JP', ko: '오사카', en: 'Osaka', alt: ['대판'] },
    { id: 'fukuoka', cc: 'JP', ko: '후쿠오카', en: 'Fukuoka' },
    { id: 'kyoto', cc: 'JP', ko: '교토', en: 'Kyoto' },
    { id: 'sapporo', cc: 'JP', ko: '삿포로', en: 'Sapporo' },
    { id: 'okinawa', cc: 'JP', ko: '오키나와', en: 'Okinawa', alt: ['나하'] },
    { id: 'nagoya', cc: 'JP', ko: '나고야', en: 'Nagoya' },
    { id: 'kagoshima', cc: 'JP', ko: '가고시마', en: 'Kagoshima' },
    /* 중국·홍콩·대만 */
    { id: 'shanghai', cc: 'CN', ko: '상하이', en: 'Shanghai', alt: ['상해'] },
    { id: 'beijing', cc: 'CN', ko: '베이징', en: 'Beijing', alt: ['북경'] },
    { id: 'chengdu', cc: 'CN', ko: '청두', en: 'Chengdu', alt: ['성도'] },
    { id: 'chongqing', cc: 'CN', ko: '충칭', en: 'Chongqing', alt: ['중경'] },
    { id: 'guangzhou', cc: 'CN', ko: '광저우', en: 'Guangzhou', alt: ['광조우'] },
    { id: 'zhangjiajie', cc: 'CN', ko: '장자제', en: 'Zhangjiajie', alt: ['장가계'] },
    { id: 'haikou', cc: 'CN', ko: '하이커우', en: 'Haikou', sub: '해구', alt: ['해구', '하이난'], cho: 'ㅎㅋ' },
    { id: 'hongkong', cc: 'HK', ko: '홍콩', en: 'Hong Kong', alt: ['향항'] },
    { id: 'macau', cc: 'MO', ko: '마카오', en: 'Macau', alt: ['마카우'] },
    { id: 'taipei', cc: 'TW', ko: '타이베이', en: 'Taipei', alt: ['대북'] },
    { id: 'kaohsiung', cc: 'TW', ko: '가오슝', en: 'Kaohsiung', alt: ['고웅'] },
    /* 동남아 */
    { id: 'danang', cc: 'VN', ko: '다낭', en: 'Da Nang' },
    { id: 'nhatrang', cc: 'VN', ko: '나트랑', en: 'Nha Trang', alt: ['냐짱'] },
    { id: 'hochiminh', cc: 'VN', ko: '호치민', en: 'Ho Chi Minh City', alt: ['호찌민', '사이공'] },
    { id: 'hanoi', cc: 'VN', ko: '하노이', en: 'Hanoi' },
    { id: 'phuquoc', cc: 'VN', ko: '푸꾸옥', en: 'Phu Quoc', alt: ['푸쿽'] },
    { id: 'haiphong', cc: 'VN', ko: '하이퐁', en: 'Haiphong', cho: 'ㅎㅍ' },
    { id: 'bangkok', cc: 'TH', ko: '방콕', en: 'Bangkok' },
    { id: 'phuket', cc: 'TH', ko: '푸켓', en: 'Phuket', alt: ['푸껫'] },
    { id: 'chiangmai', cc: 'TH', ko: '치앙마이', en: 'Chiang Mai' },
    { id: 'singapore', cc: 'SG', ko: '싱가포르', en: 'Singapore' },
    { id: 'bali', cc: 'ID', ko: '발리', en: 'Bali', alt: ['덴파사르'] },
    { id: 'cebu', cc: 'PH', ko: '세부', en: 'Cebu' },
    { id: 'manila', cc: 'PH', ko: '마닐라', en: 'Manila' },
    { id: 'kualalumpur', cc: 'MY', ko: '쿠알라룸푸르', en: 'Kuala Lumpur' },
    /* 유럽 */
    { id: 'paris', cc: 'FR', ko: '파리', en: 'Paris' },
    { id: 'london', cc: 'GB', ko: '런던', en: 'London' },
    { id: 'rome', cc: 'IT', ko: '로마', en: 'Rome' },
    { id: 'milan', cc: 'IT', ko: '밀라노', en: 'Milan' },
    { id: 'barcelona', cc: 'ES', ko: '바르셀로나', en: 'Barcelona' },
    { id: 'madrid', cc: 'ES', ko: '마드리드', en: 'Madrid' },
    { id: 'zurich', cc: 'CH', ko: '취리히', en: 'Zurich' },
    { id: 'prague', cc: 'CZ', ko: '프라하', en: 'Prague' },
    { id: 'vienna', cc: 'AT', ko: '비엔나', en: 'Vienna', alt: ['빈'] },
    { id: 'istanbul', cc: 'TR', ko: '이스탄불', en: 'Istanbul' },
    { id: 'amsterdam', cc: 'NL', ko: '암스테르담', en: 'Amsterdam' },
    /* 미주 */
    { id: 'newyork', cc: 'US', ko: '뉴욕', en: 'New York' },
    { id: 'losangeles', cc: 'US', ko: 'LA', en: 'Los Angeles', sub: '로스앤젤레스', alt: ['로스앤젤레스', '엘에이'] },
    { id: 'lasvegas', cc: 'US', ko: '라스베이거스', en: 'Las Vegas', alt: ['라스베가스'] },
    { id: 'sanfrancisco', cc: 'US', ko: '샌프란시스코', en: 'San Francisco', alt: ['샌프란'] },
    { id: 'honolulu', cc: 'US', ko: '하와이', en: 'Honolulu', sub: '호놀룰루', subEn: 'Honolulu', alt: ['호놀룰루'] },
    { id: 'guam', cc: 'GU', ko: '괌', en: 'Guam' },
    { id: 'saipan', cc: 'MP', ko: '사이판', en: 'Saipan' },
    { id: 'toronto', cc: 'CA', ko: '토론토', en: 'Toronto' },
    { id: 'vancouver', cc: 'CA', ko: '밴쿠버', en: 'Vancouver' },
    /* 중동·오세아니아 */
    { id: 'dubai', cc: 'AE', ko: '두바이', en: 'Dubai' },
    { id: 'abudhabi', cc: 'AE', ko: '아부다비', en: 'Abu Dhabi' },
    { id: 'doha', cc: 'QA', ko: '도하', en: 'Doha' },
    { id: 'sydney', cc: 'AU', ko: '시드니', en: 'Sydney' },
    { id: 'melbourne', cc: 'AU', ko: '멜버른', en: 'Melbourne', alt: ['멜번'] },
    { id: 'auckland', cc: 'NZ', ko: '오클랜드', en: 'Auckland' }
  ];

  /* 예전 저장값(도시 id) → 새 id */
  var OLD_CITY = {
    'seoul': 'seoul', 'busan': 'busan', 'jeju': 'jeju', 'gyeongju': 'gyeongju', 'incheon': 'incheon',
    'sokcho': 'sokcho', 'tokyo': 'tokyo', 'osaka': 'osaka', 'fukuoka': 'fukuoka', 'sapporo': 'sapporo',
    'bangkok': 'bangkok', 'chiang mai': 'chiangmai', 'danang': 'danang', 'hanoi': 'hanoi',
    'ho chi minh city': 'hochiminh', 'taipei': 'taipei', 'hong kong': 'hongkong', 'singapore': 'singapore',
    'bali': 'bali', 'paris': 'paris', '__custom': '__custom'
  };

  function cityById(id) {
    for (var i = 0; i < WCITIES.length; i++) if (WCITIES[i].id === id) return WCITIES[i];
    return null;
  }
  function countryOf(cc) {
    for (var i = 0; i < COUNTRIES.length; i++) if (COUNTRIES[i].cc === cc) return COUNTRIES[i];
    return COUNTRIES[0];
  }
  /* 권역·나라 다국어 라벨 */
  function L(row) {
    if (!row) return '';
    var l = langCode();
    return row[l] || row.en || row.ko || '';
  }
  function cityName(c) { return langCode() === 'ko' ? c.ko : c.en; }
  function citySub(c) { return langCode() === 'ko' ? (c.sub || '') : (c.subEn || ''); }
  function cityLabel(c) {
    if (!c) return '';
    var sb = citySub(c);
    return cityName(c) + (sb ? ' (' + sb + ')' : '');
  }
  function fullCityLabel(c) {
    var co = countryOf(c.cc);
    return cityName(c) + ' · ' + L(co);
  }

  /* --------------------------------------------------- 한글 초성 검색 도우미 */
  var HL_CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  var HL_TENSE = { 'ㄲ': 'ㄱㄱ', 'ㄸ': 'ㄷㄷ', 'ㅃ': 'ㅂㅂ', 'ㅆ': 'ㅅㅅ', 'ㅉ': 'ㅈㅈ' };
  function hlCho(str) {
    var out = '';
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      if (c >= 0xAC00 && c <= 0xD7A3) out += HL_CHO.charAt(Math.floor((c - 0xAC00) / 588));
    }
    return out;
  }
  function hlTense(k) {
    var out = '';
    for (var i = 0; i < k.length; i++) out += (HL_TENSE[k.charAt(i)] || k.charAt(i));
    return out;
  }
  function hlSubseq(hay, needle) {
    var i = 0;
    for (var j = 0; j < hay.length && i < needle.length; j++) if (hay.charAt(j) === needle.charAt(i)) i++;
    return i === needle.length;
  }
  function hlFold(v) {
    /* NFKC 는 한글 자모(ㅅ·ㅇ)를 조합용 자모(ᄉ·ᄋ)로 바꿔 초성 검사를 깨뜨립니다 — 쓰지 않습니다 */
    return String(v == null ? '' : v).toLowerCase().replace(/[\s\u00a0·•‧,.\-_/\\()[\]{}'"“”‘’!?~|:;]+/g, '');
  }

  var cityIdx = null;
  function cityPrep() {
    if (cityIdx) return cityIdx;
    cityIdx = WCITIES.map(function (c) {
      var co = countryOf(c.cc);
      return {
        city: c,
        nKo: hlFold(c.ko), nEn: hlFold(c.en),
        nHay: hlFold([c.ko, c.en, c.sub || '', c.subEn || '', (c.alt || []).join(' ')].join(' ')),
        nCountry: hlFold(L(co)),
        /* 초성은 도시 이름만 — 동네·다른 이름까지 넣으면 ㅅㅇ 이 서울 아닌 도시에 걸립니다 */
        cho: hlCho(c.ko),
        choAlt: c.cho || '',
        cCho: hlCho(co.ko || '')
      };
    });
    return cityIdx;
  }
  /* 도시 찾기 — 한글 초성(ㅅㅇ → 서울) · 한글 · 영문 · 다른 이름(해구·장가계·동경…) */
  function cityFind(q) {
    var raw = String(q || '').trim();
    if (!raw) return [];
    var nq = hlFold(raw);
    if (!nq) return [];
    var isC = /^[ㄱ-ㅎ]+$/.test(nq);
    var out = [];
    cityPrep().forEach(function (it) {
      var rank = 99;
      if (isC) {
        var cands = [nq];
        var ex = hlTense(nq);
        if (ex !== nq) cands.push(ex);
        for (var i = 0; i < cands.length; i++) {
          var k = cands[i];
          if (it.cho === k || it.choAlt === k) { rank = Math.min(rank, 0); break; }
          if (it.cho.indexOf(k) === 0) { rank = Math.min(rank, 1); break; }
          if (it.cho.indexOf(k) >= 0) { rank = Math.min(rank, 2); break; }
          if (it.cCho && it.cCho.indexOf(k) === 0) { rank = Math.min(rank, 6); }
        }
      } else {
        if (it.nKo === nq || it.nEn === nq) rank = 0;
        else if (it.nKo.indexOf(nq) === 0 || it.nEn.indexOf(nq) === 0) rank = 1;
        else if (it.nHay.indexOf(nq) >= 0) rank = 2;
        else if (it.nCountry && it.nCountry === nq) rank = 5;
        else if (it.nCountry && it.nCountry.indexOf(nq) === 0) rank = 6;
      }
      if (rank < 99) out.push({ rank: rank, city: it.city });
    });
    out.sort(function (a, b) { return a.rank - b.rank; });
    /* 정확히 맞는 도시가 있으면 그 계열만 — ㅅㅇ → 서울(정확)·사이판(앞자리), ㅍㄹ → 파리·프라하 */
    if (out.length) {
      var best = out[0].rank;
      if (best === 0) out = out.filter(function (x) { return x.rank <= 1; });
      else if (best === 1) out = out.filter(function (x) { return x.rank <= 2; });
    }
    return out;
  }

  /* ------------------------------------------- 샌드박스 실측 샘플 (서울)
     hotels-sample.js 는 워커가 없을 때만 동적으로 불러옵니다(첫 로딩 무게 0). */
  var SAMPLE = window.HOTELS_SAMPLE || null;
  var sampleAsked = false;
  function ensureSample(cb) {
    if (window.HOTELS_SAMPLE) { SAMPLE = window.HOTELS_SAMPLE; cb(); return; }
    if (sampleAsked) { cb(); return; }
    sampleAsked = true;
    var s = document.createElement('script');
    s.src = 'hotels-sample.js?v=' + V;
    s.async = true;
    s.onload = function () { SAMPLE = window.HOTELS_SAMPLE || null; cb(); };
    s.onerror = function () { cb(); };
    document.head.appendChild(s);
  }

  /* --------------------------------------------------------------- 상태 */
  function defaults() {
    var t = new Date();
    var cin = new Date(t.getTime() + 86400000);
    var cout = new Date(t.getTime() + 3 * 86400000);
    return { region: 'all', cc: 'KR', city: 'seoul', custom: '', q: '', cin: iso(cin), cout: iso(cout), adults: 2, rooms: 1 };
  }
  var state = defaults();
  try {
    var saved = JSON.parse(localStorage.getItem(LS) || 'null');
    if (saved && saved.cin && saved.cout) {
      var svCity = OLD_CITY[saved.city] || (cityById(saved.city) ? saved.city : '') || 'seoul';
      state.city = svCity;
      state.custom = saved.custom || '';
      state.q = saved.q || '';
      state.cin = saved.cin;
      state.cout = saved.cout;
      state.adults = saved.adults || 2;
      state.rooms = saved.rooms || 1;
      var sc = svCity === '__custom' ? null : cityById(svCity);
      state.cc = sc ? sc.cc : (saved.cc || 'KR');
      state.region = saved.region && REGIONS.some(function (r) { return r.k === saved.region; }) ? saved.region : 'all';
    }
  } catch (e) { /* private mode */ }
  function save() { try { localStorage.setItem(LS, JSON.stringify(state)); } catch (e) { } }

  var view = {
    mode: 'idle',      /* idle | loading | live | sample | error */
    items: [],
    query: null,
    note: '',
    detail: null,
    detailLoading: false
  };

  function syncState() {
    if (state.city === '__custom') return;
    var c = cityById(state.city);
    if (c) { state.cc = c.cc; return; }
    var cc = state.cc || 'KR';
    var list = WCITIES.filter(function (x) { return x.cc === cc; });
    state.city = list.length ? list[0].id : WCITIES[0].id;
    state.cc = list.length ? cc : WCITIES[0].cc;
  }
  function apiCity() {
    if (state.city === '__custom') return (state.custom || '').trim();
    var c = cityById(state.city) || WCITIES[0];
    return c.en;
  }
  function apiCountry() {
    if (state.city === '__custom') return state.cc || 'KR';
    var c = cityById(state.city) || WCITIES[0];
    return c.cc;
  }

  /* ------------------------------------------------------------- 렌더링 */
  function badge() {
    var isLive = view.mode === 'live';
    var isLoad = view.mode === 'loading';
    var cls = isLive ? 'hl-bg on' : 'hl-bg';
    var txt = isLive ? T('live') : (isLoad ? T('searching') : T('sample'));
    return '<span class="' + cls + '"><i></i>' + esc(txt) + '</span>';
  }

  function numOpts(from, to, cur) {
    var s = '';
    for (var i = from; i <= to; i++) s += '<option value="' + i + '"' + (Number(cur) === i ? ' selected' : '') + '>' + i + '</option>';
    return s;
  }

  function cardHTML(it) {
    var refund = it.refundable === 'RFN'
      ? '<span class="hl-tag ok">' + esc(T('freeCancel')) + '</span>'
      : (it.refundable ? '<span class="hl-tag no">' + esc(T('noRefund')) + '</span>' : '');
    var board = '<span class="hl-tag' + (boardOk(it) ? ' ok' : '') + '">' + esc(boardText(it)) + '</span>';
    /* 세금·봉사료는 요금 바로 옆에 (2026-12-11) — 카드 폭이 좁아 배지보다 문장이 잘 읽힙니다 */
    var taxLine = it.taxesIncluded === false
      ? '<small class="hl-taxl ex">' + esc(T('taxEx')) + '</small>'
      : (it.taxesIncluded == null
        ? '<small class="hl-taxl ex">' + esc(T('taxUnknown')) + '</small>'
        : '<small class="hl-taxl">' + esc(T('taxIn')) + '</small>');
    var nights = view.query && view.query.nights ? view.query.nights : diffDays(state.cin, state.cout);
    var ci = (view.query && view.query.checkin) || state.cin;
    var co = (view.query && view.query.checkout) || state.cout;
    var stars = it.stars ? '<span class="hl-stars">' + '★'.repeat(Math.min(5, it.stars)) + '</span>' : '';
    var rating = it.rating ? '<span class="hl-score">' + Number(it.rating).toFixed(1) + '</span>' +
      (it.reviews ? '<span class="hl-rev">(' + Number(it.reviews).toLocaleString('en-US') + ')</span>' : '') : '';
    return '<article class="hl-card" data-hl-id="' + esc(it.hotelId) + '">' +
      '<button type="button" class="hl-ph" data-hl-open="' + esc(it.hotelId) + '" aria-label="' + esc(it.name) + '">' +
      (it.photo ? '<img src="' + esc(it.photo) + '" alt="" loading="lazy" decoding="async">' : '<span class="hl-noimg">🏨</span>') +
      '</button>' +
      '<div class="hl-bd">' +
      '<div class="hl-nm">' + esc(it.name) + '</div>' +
      '<div class="hl-sub">' + stars + rating + (it.address ? '<span class="hl-addr">' + esc(it.address) + '</span>' : '') + '</div>' +
      '<div class="hl-stay">' + esc(stayRange(ci, co, nights)) + '</div>' +
      '<div class="hl-tags">' + board + refund + '</div>' +
      '<div class="hl-ft">' +
      '<div class="hl-pr"><b>' + won(it.price) + '</b><small>' + esc(T('total')) + ' · ' + esc(T('nights', { n: nights })) + '</small>' + taxLine + '</div>' +
      '<button type="button" class="hl-more" data-hl-open="' + esc(it.hotelId) + '">' + esc(T('detail')) + '</button>' +
      '</div></div></article>';
  }

  function resultsHTML() {
    if (view.mode === 'loading') {
      return '<div class="hl-empty hl-loading"><span class="hl-spin"></span> ' + esc(T('searching')) + '</div>';
    }
    if (view.mode === 'error') {
      return '<div class="hl-empty">' + esc(T('error')) + '</div>';
    }
    if (!view.items.length) {
      return '<div class="hl-empty">' + esc(T('empty')) + '</div>';
    }
    var q = view.query || {};
    var head = '<div class="hl-rh"><b>' + esc(T('found', {
      n: view.items.length,
      nights: T('nights', { n: q.nights || diffDays(state.cin, state.cout) }),
      a: q.adults || state.adults
    })) + '</b>' +
      '<span>' + esc(dstr(q.checkin || state.cin)) + ' – ' + esc(dstr(q.checkout || state.cout)) + '</span></div>';
    var note = view.mode === 'sample'
      ? '<p class="hl-note">' + esc(T('sampleNote')) + '</p>'
      : '<p class="hl-note">' + esc(T('liveHint')) + '</p>';
    /* 2026-12-22 — 🔙 호텔 결과 상단 뒤로가기 (직전 화면으로) */
    var backRow = '<div class="hl-backrow"><button type="button" class="mm-back-btn" data-mm-back="1" aria-label="뒤로가기"><span class="arr" aria-hidden="true">←</span><span class="tx">뒤로가기</span></button></div>';
    return backRow + head + note + '<div class="hl-grid">' + view.items.map(cardHTML).join('') + '</div>' +
      (SITE === 'mt' ? '<p class="hl-b2b">' + esc(T('b2b')) + '</p>' : '');
  }

  function regionsHTML() {
    return '<div class="hl-regs" role="tablist" aria-label="' + esc(T('regionsAria')) + '">' +
      REGIONS.map(function (r) {
        var on = state.region === r.k;
        return '<button type="button" role="tab" class="hl-rg' + (on ? ' on' : '') + '" aria-selected="' + (on ? 'true' : 'false') +
          '" data-hl-region="' + r.k + '">' + esc(L(r)) + '</button>';
      }).join('') + '</div>';
  }

  function countryOptionsHTML() {
    var cur = state.cc || 'KR';
    if (state.region === 'all') {
      var out = '';
      for (var r = 1; r < REGIONS.length; r++) {
        var rr = REGIONS[r];
        var cs = COUNTRIES.filter(function (c) { return c.reg === rr.k; });
        if (!cs.length) continue;
        out += '<optgroup label="' + esc(L(rr)) + '">' + cs.map(function (c) {
          return '<option value="' + c.cc + '"' + (c.cc === cur ? ' selected' : '') + '>' + esc(L(c)) + '</option>';
        }).join('') + '</optgroup>';
      }
      return out;
    }
    return COUNTRIES.filter(function (c) { return c.reg === state.region; }).map(function (c) {
      return '<option value="' + c.cc + '"' + (c.cc === cur ? ' selected' : '') + '>' + esc(L(c)) + '</option>';
    }).join('');
  }

  function cityOptionsHTML() {
    var cc = state.cc || 'KR';
    var list = WCITIES.filter(function (c) { return c.cc === cc; });
    var out = list.map(function (c) {
      return '<option value="' + c.id + '"' + (c.id === state.city ? ' selected' : '') + '>' + esc(cityLabel(c)) + '</option>';
    }).join('');
    if (state.city === '__custom' && state.custom) {
      out += '<option value="__custom" selected>' + esc(state.custom) + '</option>';
    }
    return out;
  }

  function acItemHTML(c) {
    var co = countryOf(c.cc);
    var sb = citySub(c);
    return '<button type="button" class="hl-aci" data-hl-pickcity="' + c.id + '">' +
      '<b>' + esc(cityName(c)) + '</b>' + (sb ? '<small>' + esc(sb) + '</small>' : '') +
      '<span>' + esc(L(co)) + '</span></button>';
  }

  function hlAcPaint(el, q) {
    var ac = el.querySelector('[data-hl-ac]');
    if (!ac) return;
    var text = String(q || '').trim();
    if (!text) { ac.hidden = true; ac.innerHTML = ''; return; }
    var hits = cityFind(text);
    ac.innerHTML = hits.length
      ? hits.slice(0, 8).map(function (h) { return acItemHTML(h.city); }).join('')
      : '<div class="hl-ac-none">' + esc(T('acNone')) + '</div>';
    ac.hidden = false;
  }

  /* 도시 하나를 고르면 입력값·나라·권역을 채우고 곧바로 실시간 조회 */
  function hlPickCity(el, id) {
    var c = cityById(id);
    if (!c) return;
    var co = countryOf(c.cc);
    state.city = c.id; state.cc = c.cc; state.custom = '';
    if (co) state.region = co.reg;
    state.q = fullCityLabel(c);
    save(); render(); search();
  }

  function hlPickRegion(el, k) {
    state.region = k;
    if (k !== 'all') {
      var cs = COUNTRIES.filter(function (c) { return c.reg === k; });
      var ok = cs.some(function (c) { return c.cc === state.cc; });
      if (!ok && cs.length) {
        state.cc = cs[0].cc;
        var cl = WCITIES.filter(function (c) { return c.cc === state.cc; });
        state.city = cl.length ? cl[0].id : state.city;
        state.custom = ''; state.q = '';
        save(); render(); search();
        return;
      }
    }
    save(); render();
  }

  /* 입력한 이름으로 찾기 — 아는 도시면 그 도시로, 모르는 이름은 그대로 도시 검색 */
  function hlSubmitQuery(el, text) {
    var q = String(text || '').trim();
    if (!q) { search(); return; }
    var hits = cityFind(q);
    if (hits.length) { hlPickCity(el, hits[0].city.id); return; }
    state.city = '__custom'; state.custom = q; state.q = q;
    save(); render(); search();
  }

  function formHTML() {
    return '<div class="hl-picks">' +
      '<div class="hl-sw"><label class="hl-f"><span>' + esc(T('qLabel')) + '</span>' +
      '<input class="hl-q" type="text" data-hl="q" autocomplete="off" spellcheck="false" ' +
      'placeholder="' + esc(T('qPh')) + '" value="' + esc(state.q || '') + '"></label>' +
      '<div class="hl-ac" data-hl-ac="1" hidden></div></div>' +
      '<label class="hl-f"><span>' + esc(T('country')) + '</span>' +
      '<select data-hl="country">' + countryOptionsHTML() + '</select></label>' +
      '<label class="hl-f"><span>' + esc(T('city')) + '</span>' +
      '<select data-hl="city">' + cityOptionsHTML() + '</select></label>' +
      '</div>' +
      '<form class="hl-form" data-hl-form="1"><div class="hl-fg">' +
      '<label class="hl-f"><span>' + esc(T('checkin')) + '</span>' +
      '<input type="date" data-hl="cin" value="' + esc(state.cin) + '" min="' + iso(new Date()) + '"></label>' +
      '<label class="hl-f"><span>' + esc(T('checkout')) + '</span>' +
      '<input type="date" data-hl="cout" value="' + esc(state.cout) + '" min="' + esc(state.cin) + '"></label>' +
      '<label class="hl-f"><span>' + esc(T('adults')) + '</span><select data-hl="adults">' + numOpts(1, 8, state.adults) + '</select></label>' +
      '<label class="hl-f"><span>' + esc(T('rooms')) + '</span><select data-hl="rooms">' + numOpts(1, 4, state.rooms) + '</select></label>' +
      '<button type="submit" class="hl-go">' + esc(T('search')) + '</button>' +
      '</div></form>';
  }

  function rootHTML() {
    syncState();
    return '<div class="hl-hd"><div class="hl-ttl"><h3>' + esc(T('title')) + '</h3>' +
      '<p>' + esc(T('sub')) + '</p></div>' + badge() + '</div>' +
      regionsHTML() + formHTML() +
      '<div class="hl-res" data-hl-res="1">' + (view.mode === 'idle' ? '' : resultsHTML()) + '</div>';
  }

  var mounted = [];
  function render() {
    for (var i = 0; i < mounted.length; i++) {
      var el = mounted[i];
      if (!el || !el.isConnected) continue;
      var html = rootHTML();
      /* 같은 내용이면 DOM 을 새로 만들지 않습니다 (2026-12-11 버그 수정).
         페이지 번역 스크립트가 html[lang] 을 되풀이해 다시 쓰면 아래 lang 감시자가
         render() 를 끝없이 불러 목록이 초당 10번 넘게 통째로 다시 그려졌고,
         그 순간 손가락이 닿은 「객실 · 상세 보기」 버튼이 DOM 에서 떨어져 나가
         상세 모달이 열리지 않았습니다. */
      if (el.__hlHtml === html && el.firstElementChild) continue;
      el.__hlHtml = html;
      el.innerHTML = html;
    }
  }

  /* ------------------------------------------------------------- 검색 */
  function fallbackItems() {
    var s = SAMPLE || window.HOTELS_SAMPLE;
    if (!s || !s.items) return [];
    return s.items;
  }
  function useSample() {
    view.mode = 'sample';
    view.items = fallbackItems();
    view.query = sampleQuery();
  }
  function sampleQuery() {
    var s = SAMPLE;
    if (!s) return { checkin: state.cin, checkout: state.cout, adults: state.adults, nights: diffDays(state.cin, state.cout) };
    return {
      city: s.city || 'Seoul',
      checkin: s.checkin,
      checkout: s.checkout,
      adults: s.adults || 2,
      rooms: 1,
      nights: s.nights || 2
    };
  }

  function search() {
    var city = apiCity();
    if (!city) { state.city = 'seoul'; state.cc = 'KR'; save(); }
    if (state.cout <= state.cin) {
      var d = new Date(state.cin + 'T00:00:00');
      d.setDate(d.getDate() + 1);
      state.cout = iso(d);
    }
    save();
    view.mode = 'loading';
    view.note = '';
    render();
    var qs = '?city=' + encodeURIComponent(apiCity()) + '&country=' + encodeURIComponent(apiCountry()) +
      '&checkin=' + encodeURIComponent(state.cin) + '&checkout=' + encodeURIComponent(state.cout) +
      '&adults=' + state.adults + '&rooms=' + state.rooms + '&currency=KRW&lang=' + apiLang();
    var url = workerUrl() + '/api/hotels/search' + qs;
    var done = false;
    var finish = function (ok, data) {
      if (done) return;
      done = true;
      if (ok && data && data.ok && data.items && data.items.length) {
        view.mode = 'live';
        view.items = data.items;
        view.query = data.query || {
          checkin: state.cin, checkout: state.cout, adults: state.adults,
          nights: data.nights || diffDays(state.cin, state.cout)
        };
        view.query.nights = data.nights || view.query.nights || diffDays(state.cin, state.cout);
        if (!view.query.checkin) view.query.checkin = state.cin;
        if (!view.query.checkout) view.query.checkout = state.cout;
      } else if (SAMPLE || window.HOTELS_SAMPLE) {
        useSample();
      } else {
        /* 처음 한 번은 샘플 파일(약 100KB)을 받아 오는 동안 로딩으로 둡니다 */
        view.mode = 'loading';
        ensureSample(function () {
          useSample();
          if (!view.items.length) view.mode = 'error';
          render();
        });
      }
      render();
    };
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 15000) : null;
    fetch(url, { method: 'GET', cache: 'no-store', signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { return r.json().catch(function () { return null; }); })
      .then(function (d) { if (timer) clearTimeout(timer); finish(true, d); })
      .catch(function () { if (timer) clearTimeout(timer); finish(false, null); });
  }

  /* --------------------------------------------------------- 상세 모달 */
  function findItem(id) {
    for (var i = 0; i < view.items.length; i++) if (view.items[i].hotelId === id) return view.items[i];
    return null;
  }
  function cancelText(room) {
    if (!room) return '';
    if (room.refundable === 'NRFN' || (room.refundable && room.refundable !== 'RFN')) return T('noRefund');
    var infos = room.cancel || [];
    if (!infos.length) return T('freeCancel');
    var first = infos[0];
    var s = T('cancelFree', { t: tstr(first.time) });
    if (infos.length > 1 && infos[1] && infos[1].amount != null) {
      s += ' · ' + T('cancelPenalty', { t: tstr(infos[1].time), a: won(infos[1].amount) });
    }
    return s;
  }

  function roomHTML(r, id, nights, ci, co) {
    var stay = stayRange(ci, co, nights);
    var bk = boardKey(r), bTxt = boardText(r), tk = taxKey(r);
    var cancelShort = r && r.refundable === 'RFN' ? T('freeCancel') : T('noRefund');
    var cd = cancelText(r);
    var cancelDetail = (cd && cd !== T('freeCancel') && cd !== T('noRefund')) ? cd : '';
    var term = bTxt + ' · ' + T(tk) + ' · ' + cancelShort + ' · ' + won(r.price) + ' ' + T('total');
    return '<div class="hl-room" data-hl-room="1"' +
      ' data-hl-board-ok="' + (boardOk(r) ? '1' : '0') + '"' +
      ' data-hl-rfn-ok="' + (r && r.refundable === 'RFN' ? '1' : '0') + '"' +
      ' data-hl-rname="' + esc(r.name || 'Room') + '"' +
      ' data-hl-rprice="' + esc(won(r.price) + ' ' + T('total')) + '"' +
      ' data-hl-rterm="' + esc(term) + '">' +
      '<div class="hl-room-h"><b>' + esc(r.name || 'Room') + '</b>' +
      '<span class="hl-room-p"><b>' + won(r.price) + '</b>' +
      '<small>' + esc(T('total')) + ' · ' + esc(T('nights', { n: nights })) + '</small></span></div>' +
      '<div class="hl-room-tags">' +
      '<em class="hl-tag' + (boardOk(r) ? ' ok' : '') + '">' + esc(bTxt) + '</em>' +
      '<em class="hl-tag' + (tk === 'taxEx' || tk === 'taxUnknown' ? ' warn' : ' ok') + '">' + esc(T(tk)) + '</em>' +
      '<em class="hl-tag' + (r && r.refundable === 'RFN' ? ' ok' : ' no') + '">' + esc(cancelShort) + '</em>' +
      '</div>' +
      '<div class="hl-room-m"><span class="hl-room-stay">' + esc(stay) + '</span>' +
      (r.maxOccupancy ? '<span>' + esc(T('maxOcc', { n: r.maxOccupancy })) + '</span>' : '') +
      (cancelDetail ? '<em class="hl-room-cd ' + (r.refundable === 'RFN' ? 'ok' : 'no') + '">' + esc(cancelDetail) + '</em>' : '') +
      '</div>' +
      '<div class="hl-room-ft">' +
      (r.taxesIncluded && r.taxAmount ? '<small class="hl-room-tax">' + esc(T('taxAmountIn', { a: won(r.taxAmount) })) + '</small>' : '<span></span>') +
      '<span class="hl-ft2">' +
      '<button type="button" class="hl-add" data-hl-add="1" title="' + esc((window.MTA_BOOK ? window.MTA_BOOK.t('addShort') : 'Add')) + '">🛒 ' +
      esc((window.MTA_BOOK ? window.MTA_BOOK.t('addShort') : 'Add')) + '</button>' +
      '<button type="button" class="hl-ask" data-hl-pick="1" data-hl-ask="' + esc(id) + '" data-hl-offer="' + esc(r.offerId || '') + '">' +
      esc(T('pickThis')) + '</button></span></div></div>';
  }

  /* 객실 조건 필터 — 전체 / 조식 포함 / 무료 취소 (2026-12-11) */
  function roomFilterHTML(rooms) {
    var nBoard = 0, nRfn = 0;
    for (var i = 0; i < rooms.length; i++) {
      if (boardOk(rooms[i])) nBoard++;
      if (rooms[i] && rooms[i].refundable === 'RFN') nRfn++;
    }
    function chip(k, label, n) {
      return '<button type="button" class="hl-rf' + (k === 'all' ? ' on' : '') + '" data-hl-rf="' + k + '">' +
        esc(label) + ' <small>' + n + '</small></button>';
    }
    return '<div class="hl-rfilter" data-hl-rfilter="1">' +
      chip('all', T('fAll'), rooms.length) + chip('board', T('fBoard'), nBoard) + chip('rfn', T('fRfn'), nRfn) +
      '</div>';
  }

  function modalHTML(item, detail) {
    var h = detail && detail.hotel ? detail.hotel : null;
    var photos = (h && h.photos && h.photos.length ? h.photos : (item.photos || (item.photo ? [item.photo] : [])));
    var desc = (h && h.desc) || item.desc || '';
    var facilities = (h && h.facilities) || item.facilities || [];
    var stars = item.stars ? '★' + item.stars : '';
    var rating = item.rating ? Number(item.rating).toFixed(1) + (item.reviews ? ' (' + Number(item.reviews).toLocaleString('en-US') + ')' : '') : '';
    var rooms = detail && detail.rooms ? detail.rooms : (item.rooms || []);
    var nights = (detail && detail.nights) || (view.query && view.query.nights) || diffDays(state.cin, state.cout);
    var ci = (view.query && view.query.checkin) || state.cin;
    var co = (view.query && view.query.checkout) || state.cout;
    var stay = stayRange(ci, co, nights);
    var pax = paxText();
    var gal = photos.length
      ? photos.map(function (p, i) {
        return '<img src="' + esc(p) + '" alt="" ' + (i === 0 ? 'loading="eager"' : 'loading="lazy"') + ' decoding="async">';
      }).join('')
      : '<span class="hl-noimg">🏨</span>';
    var times = [];
    if (h && h.checkin) times.push(T('ciTime', { t: h.checkin }));
    if (h && h.checkout) times.push(T('coTime', { t: h.checkout }));
    var roomList = rooms.length
      ? rooms.map(function (r) { return roomHTML(r, item.hotelId, nights, ci, co); }).join('')
      : '<div class="hl-empty">' + esc(detail && detail.roomsError ? T('error') : T('loadingRooms')) + '</div>';
    var msg = '[호텔 예약·견적 문의] ' + item.name + ' (' + item.hotelId + ')\n' + stay + ' · ' + pax;
    return '<div class="hl-m" data-hl-modal="1" role="dialog" aria-modal="true" aria-label="' + esc(item.name) + '">' +
      '<div class="hl-m-bg" data-hl-close="1"></div>' +
      '<div class="hl-m-card">' +
      '<div class="hl-gal"><div class="hl-gal-scroll" data-hl-gal="1">' + gal + '</div>' +
      '<button type="button" class="mm-back-btn hl-m-back" data-hl-back="1" aria-label="뒤로가기"><span class="arr" aria-hidden="true">←</span><span class="tx">뒤로가기</span></button>' +
      '<button type="button" class="hl-m-x" data-hl-close="1" aria-label="' + esc(T('close')) + '">✕</button>' +
      (photos.length > 1 ? '<span class="hl-gal-n">' + photos.length + '</span>' : '') + '</div>' +
      '<div class="hl-m-body">' +
      '<h3>' + esc(item.name) + '</h3>' +
      '<div class="hl-m-sub">' + esc([stars, rating, item.address].filter(Boolean).join(' · ')) + '</div>' +
      (times.length ? '<div class="hl-m-times">' + times.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
      '<div class="hl-m-stay"><b>' + esc(stay) + '</b><span>' + esc(pax) + '</span></div>' +
      (desc ? '<div class="hl-m-sec"><h4>' + esc(T('about')) + '</h4><p class="hl-desc">' + esc(desc) + '</p></div>' : '') +
      (facilities.length ? '<div class="hl-m-sec"><h4>' + esc(T('facilities')) + '</h4><div class="hl-chips">' +
        facilities.slice(0, 12).map(function (f) { return '<span>' + esc(f) + '</span>'; }).join('') + '</div></div>' : '') +
      '<div class="hl-m-sec"><h4>' + esc(T('roomsTitle')) + ' <small>' + esc(T('nights', { n: nights })) + '</small></h4>' +
      (rooms.length ? roomFilterHTML(rooms) : '') +
      '<div class="hl-rooms" data-hl-rooms="1">' + roomList + '</div>' +
      (rooms.length ? '<div class="hl-empty hl-rempty" data-hl-rempty="1" hidden>' + esc(T('rNone')) + '</div>' +
        '<p class="hl-sel-note" data-hl-sel-hint="1">' + esc(T('selNote')) + '</p>' : '') + '</div>' +
      '<div class="hl-m-sec hl-inq"><h4>' + esc(T('inquiry')) + '</h4>' +
      '<p class="hl-sel-note hl-sel-now" data-hl-sel-note="1"></p>' +
      '<form data-hl-inq="1" data-hl-hotel="' + esc(item.hotelId) + '">' +
      '<div class="hl-irow"><input name="name" placeholder="' + esc(T('name')) + '" required maxlength="40">' +
      '<input name="phone" placeholder="' + esc(T('phone')) + '" maxlength="30" inputmode="tel"></div>' +
      '<input name="email" type="email" placeholder="' + esc(T('email')) + '" maxlength="80">' +
      '<textarea name="message" rows="3" maxlength="900">' + esc(msg) + '</textarea>' +
      '<button type="submit" class="hl-go">' + esc(T('send')) + '</button>' +
      '<p class="hl-inq-note" data-hl-inq-note="1"></p>' +
      '</form></div>' +
      '</div></div></div>';
  }

  function openModal(id) {
    var item = null;
    for (var i = 0; i < view.items.length; i++) if (view.items[i].hotelId === id) item = view.items[i];
    if (!item) return;
    if (window.MM_NAV && MM_NAV.enter) MM_NAV.enter({ k: 'hotel', id: id });
    view.detail = null;
    var wrap = document.createElement('div');
    wrap.innerHTML = modalHTML(item, null);
    var node = wrap.firstChild;
    document.body.appendChild(node);
    document.body.style.overflow = 'hidden';
    bindModal(node, id, item);
    if (view.mode === 'live') loadDetail(id, item, node);
  }

  function loadDetail(id, item, node) {
    var q = '?hotelId=' + encodeURIComponent(id) +
      '&checkin=' + encodeURIComponent((view.query && view.query.checkin) || state.cin) +
      '&checkout=' + encodeURIComponent((view.query && view.query.checkout) || state.cout) +
      '&adults=' + state.adults + '&rooms=' + state.rooms + '&currency=KRW&lang=' + apiLang();
    fetch(workerUrl() + '/api/hotels/detail' + q, { method: 'GET', cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!node.isConnected) return;
        if (!d || !d.ok) { markRoomsError(node); return; }
        view.detail = d;
        var holder = document.createElement('div');
        holder.innerHTML = modalHTML(item, d);
        var nn = holder.firstChild;
        if (!nn) return;
        /* 이벤트가 두 번 걸리지 않도록 모달 전체를 새 노드로 교체합니다 */
        node.parentNode.replaceChild(nn, node);
        bindModal(nn, id, item);
      })
      .catch(function () { if (node.isConnected) markRoomsError(node); });
  }
  function markRoomsError(node) {
    var box = node.querySelector('[data-hl-rooms]');
    if (box) box.innerHTML = '<div class="hl-empty">' + esc(T('error')) + '</div>';
  }

  function bindModal(node, id, item) {
    var box = node.querySelector('[data-hl-rooms]');
    var bar = node.querySelector('[data-hl-rfilter]');
    var form = node.querySelector('[data-hl-inq]');
    var ta = form ? form.querySelector('textarea') : null;
    var base = ta ? ta.value : '';
    var selNote = node.querySelector('[data-hl-sel-note]');
    var rEmpty = node.querySelector('[data-hl-rempty]');

    function rows() {
      return box ? Array.prototype.slice.call(box.querySelectorAll('[data-hl-room]')) : [];
    }
    function shown() {
      return rows().filter(function (r) { return !r.hidden; });
    }
    /* 객실(요금제) 하나를 고르면 그 조건이 아래 문의 내용에 그대로 담깁니다 */
    function pick(row) {
      var all = rows();
      for (var i = 0; i < all.length; i++) all[i].classList.toggle('on', all[i] === row);
      var nm = row ? row.getAttribute('data-hl-rname') : '';
      var term = row ? row.getAttribute('data-hl-rterm') : '';
      var pr = row ? row.getAttribute('data-hl-rprice') : '';
      if (selNote) selNote.textContent = row ? (T('picked') + ': ' + nm + ' · ' + pr) : '';
      if (ta) ta.value = row ? (base + '\n· ' + nm + ' · ' + term) : base;
    }
    function filter(kind) {
      if (bar) Array.prototype.forEach.call(bar.querySelectorAll('[data-hl-rf]'), function (b) {
        b.classList.toggle('on', b.getAttribute('data-hl-rf') === kind);
      });
      var all = rows();
      for (var i = 0; i < all.length; i++) {
        var r = all[i];
        var ok = kind === 'all' ||
          (kind === 'board' && r.getAttribute('data-hl-board-ok') === '1') ||
          (kind === 'rfn' && r.getAttribute('data-hl-rfn-ok') === '1');
        r.hidden = !ok;
      }
      if (rEmpty) rEmpty.hidden = shown().length > 0;
      var cur = null;
      for (var j = 0; j < all.length; j++) if (all[j].classList.contains('on')) { cur = all[j]; break; }
      if (!cur || cur.hidden) pick(shown()[0] || null);
    }

    node.addEventListener('click', function (e) {
      var t = e.target;
      if (!t.closest) return;
      if (t.closest('[data-hl-back]') || t.closest('[data-hl-close]')) {
        /* 2026-12-22 — 🔙 뒤로가기 · × 닫기: 호텔 상세 모달 → 호텔 검색결과(섹션)로 한 단계 복귀 */
        if (window.MM_NAV && MM_NAV.currentKind && MM_NAV.currentKind() === 'hotel' && MM_NAV.back && MM_NAV.canGoBack && MM_NAV.canGoBack()) { MM_NAV.back(); return; }
        closeModal(node); return;
      }
      var rf = t.closest('[data-hl-rf]');
      if (rf) { filter(rf.getAttribute('data-hl-rf')); return; }
      var addB = t.closest('[data-hl-add]');
      if (addB) { addRoomToBook(addB, node, item); return; }
      var row = t.closest('[data-hl-room]');
      if (row) {
        pick(row);
        if (t.closest('[data-hl-pick]') && form) {
          form.scrollIntoView({ behavior: 'smooth', block: 'center' });
          var first = form.querySelector('input[name="name"]');
          if (first) setTimeout(function () { first.focus(); }, 350);
        }
      }
    });
    var gal = node.querySelector('[data-hl-gal]');
    if (gal) {
      var badgeN = node.querySelector('.hl-gal-n');
      if (badgeN) {
        gal.addEventListener('scroll', function () {
          var w = gal.clientWidth || 1;
          var i = Math.round(gal.scrollLeft / w) + 1;
          badgeN.textContent = i + ' / ' + gal.children.length;
        }, { passive: true });
      }
    }
    if (form) form.addEventListener('submit', function (e) { e.preventDefault(); submitInquiry(form, item); });
    /* 첫 객실(요금제)을 미리 골라 둡니다 — 문의 내용이 비어 있지 않게 */
    if (rows().length) pick(shown()[0] || null);
  }

  /* 2026-12-16 — 「🛒 담기」: 이 객실을 통합 「내 예약」 장바구니에 담습니다 */
  function addRoomToBook(btn, node, item) {
    if (!window.MTA_BOOK) return;
    var row = btn.closest('[data-hl-room]');
    if (!row) return;
    var card = node.querySelector('.hl-m-card');
    var hotel = card ? ((card.querySelector('h3') || {}).textContent || '') : '';
    var room = row.getAttribute('data-hl-rname') || '';
    var priceTxt = row.getAttribute('data-hl-rprice') || '';
    var price = parseInt(String(priceTxt).replace(/[^0-9]/g, ''), 10) || 0;
    var stayEl = row.querySelector('.hl-room-stay');
    var stay = stayEl ? stayEl.textContent : '';
    var nights = (view.query && view.query.nights) || 1;
    window.MTA_BOOK.add({
      cat: 'hotel',
      code: (item && item.hotelId) || '',
      title: hotel || room,
      sub: [room, stay].filter(Boolean).join(' · '),
      price: price > 0 ? price : null,
      pax: state.adults || 2,
      qty: 1,
      date: state.cin || ''
    });
    btn.classList.add('on');
    btn.textContent = '✓ ' + (window.MTA_BOOK.t('addedYes').replace('✓ ', ''));
  }

  function closeModal(node) {
    if (node && node.parentNode) node.parentNode.removeChild(node);
    document.body.style.overflow = '';
  }

  function submitInquiry(form, item) {
    var note = form.querySelector('[data-hl-inq-note]');
    var name = String((form.querySelector('[name="name"]') || {}).value || '').trim();
    if (!name) { if (note) note.textContent = T('name'); return; }
    var payload = {
      kind: 'hotel_inquiry',
      name: name,
      phone: String((form.querySelector('[name="phone"]') || {}).value || '').trim(),
      email: String((form.querySelector('[name="email"]') || {}).value || '').trim(),
      message: String((form.querySelector('[name="message"]') || {}).value || '').trim(),
      lang: langCode(),
      status: 'new',
      site: SITE_NAME
    };
    if (note) note.textContent = T('searching');
    fetch(SB_URL + '/rest/v1/inquiries', {
      method: 'POST',
      headers: {
        'apikey': SB_KEY,
        'Authorization': 'Bearer ' + SB_KEY,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify(payload)
    }).then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      if (note) { note.className = 'hl-inq-note ok'; note.textContent = T('sent'); }
      form.reset();
      try {
        var local = JSON.parse(localStorage.getItem('hl_inq') || '[]');
        local.unshift(payload);
        localStorage.setItem('hl_inq', JSON.stringify(local.slice(0, 20)));
      } catch (e) { }
      /* 🔔 실예약 알림 — 고객(이메일·문자) · 지역 파트너 · 판매사·기업 · 본사 (2026-12-20) */
      try {
        if (window.MTA_NOTIFY) {
          var reg = window.MTA_NOTIFY.regionFromCountry(apiCountry());
          window.MTA_NOTIFY.send('inquiry', Object.assign({}, payload, { title: (item && item.name) || '', region: reg }), { site: SITE_NAME, region: reg });
        }
      } catch (e2) { /* 알림 실패가 문의를 막지 않음 */ }
    }).catch(function () {
      if (note) { note.className = 'hl-inq-note err'; note.textContent = T('sendFail', { p: PHONE }); }
    });
  }

  /* --------------------------------------------------------------- 마운트 */
  function bindRoot(el) {
    if (el.getAttribute('data-hl-bound') === '1') return;
    el.setAttribute('data-hl-bound', '1');
    el.addEventListener('submit', function (e) {
      var f = e.target.closest && e.target.closest('[data-hl-form]');
      if (!f) return;
      e.preventDefault();
      var qi = el.querySelector('[data-hl="q"]');
      var q = qi ? String(qi.value || '').trim() : '';
      if (q && q !== String(state.q || '').trim()) { hlSubmitQuery(el, q); return; }
      search();
    });
    el.addEventListener('input', function (e) {
      var t = e.target;
      if (!t || !t.getAttribute) return;
      if (t.getAttribute('data-hl') === 'q') hlAcPaint(el, t.value);
    });
    el.addEventListener('keydown', function (e) {
      var t = e.target;
      if (!t || !t.getAttribute || t.getAttribute('data-hl') !== 'q') return;
      var ac = el.querySelector('[data-hl-ac]');
      if (e.key === 'Enter') {
        e.preventDefault();
        var first = ac && !ac.hidden ? ac.querySelector('.hl-aci') : null;
        if (first) hlPickCity(el, first.getAttribute('data-hl-pickcity'));
        else hlSubmitQuery(el, t.value);
      } else if (e.key === 'Escape') {
        if (ac) ac.hidden = true;
      }
    });
    el.addEventListener('change', function (e) {
      var t = e.target;
      var k = t.getAttribute && t.getAttribute('data-hl');
      if (!k) return;
      if (k === 'country') {
        state.cc = t.value;
        var co = countryOf(state.cc);
        if (co) state.region = co.reg;
        var cl = WCITIES.filter(function (c) { return c.cc === state.cc; });
        state.city = cl.length ? cl[0].id : state.city;
        state.custom = ''; state.q = '';
        save(); render(); search();
      } else if (k === 'city') {
        state.city = t.value;
        if (state.city !== '__custom') {
          var c = cityById(state.city);
          if (c) { state.cc = c.cc; var ctry = countryOf(c.cc); if (ctry) state.region = ctry.reg; }
          state.custom = ''; state.q = '';
        }
        save(); render(); search();
      } else if (k === 'cin') {
        state.cin = t.value;
        if (state.cout <= state.cin) {
          var d = new Date(state.cin + 'T00:00:00');
          d.setDate(d.getDate() + 1);
          state.cout = iso(d);
          var co2 = el.querySelector('[data-hl="cout"]');
          if (co2) { co2.value = state.cout; co2.min = state.cin; }
        }
        save();
      } else if (k === 'cout') {
        state.cout = t.value; save();
      } else if (k === 'adults') {
        state.adults = Number(t.value) || 2; save();
      } else if (k === 'rooms') {
        state.rooms = Number(t.value) || 1; save();
      }
    });
    el.addEventListener('click', function (e) {
      var t = e.target;
      if (!t.closest) return;
      var rg = t.closest('[data-hl-region]');
      if (rg) { e.preventDefault(); hlPickRegion(el, rg.getAttribute('data-hl-region')); return; }
      var pc = t.closest('[data-hl-pickcity]');
      if (pc) { e.preventDefault(); hlPickCity(el, pc.getAttribute('data-hl-pickcity')); return; }
      var open = t.closest('[data-hl-open]');
      if (open) { e.preventDefault(); openModal(open.getAttribute('data-hl-open')); }
    });
  }

  function observe() {
    if (window.MutationObserver) {
      var mo = new MutationObserver(function () { if (!window.__hlBusy) { window.__hlBusy = 1; setTimeout(function () { window.__hlBusy = 0; mount(); }, 40); } });
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
    }
  }

  /* --------------------------------------------------------------- 스타일 */
  function css() {
    if (document.getElementById('hl-css')) return;
    var s = document.createElement('style');
    s.id = 'hl-css';
    s.textContent = [
      '.hl{--hl-ink:#12283A;--hl-mut:#5C7089;--hl-line:#E3EDF2;--hl-teal:#0E6E64;--hl-teal2:#0FA3A0;--hl-soft:#F4FAF9;',
      '  margin:16px 0 10px;padding:14px;border:1px solid var(--hl-line);border-radius:18px;',
      '  background:radial-gradient(120% 90% at 100% 0,#E9F7F4 0,rgba(255,255,255,0) 62%),#fff;',
      '  box-shadow:0 12px 28px -24px rgba(11,60,72,.6);position:relative;overflow:hidden;word-break:keep-all}',
      '.hl *{box-sizing:border-box}',
      '.hl-hd{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:10px}',
      '.hl-ttl h3{margin:0;font-size:18px;line-height:1.3;letter-spacing:-.02em;color:var(--hl-ink)}',
      '.hl-ttl p{margin:3px 0 0;font-size:11.5px;line-height:1.45;color:var(--hl-mut)}',
      '.hl-bg{display:inline-flex;align-items:center;gap:5px;flex:0 0 auto;font-size:10.5px;font-weight:800;',
      '  letter-spacing:.01em;line-height:1.3;padding:5px 8px;border-radius:999px;background:#FFF6E5;color:#8A5B10;border:1px solid #F4E2BC;max-width:52%;text-align:left}',
      '.hl-bg i{width:7px;height:7px;border-radius:50%;background:#D79B2B;flex:0 0 auto}',
      '.hl-bg.on{background:#E9F8F2;color:#0A6B4F;border-color:#BFE7D6}',
      '.hl-bg.on i{background:#12A36B;box-shadow:0 0 0 3px rgba(18,163,107,.16)}',
      '.hl-form{margin:0 0 10px}',
      '.hl-fg{display:grid;grid-template-columns:1fr 1fr;gap:8px}',
      '.hl-c1{grid-column:1/-1}',
      '.hl-f{min-width:0;display:flex;flex-direction:column;gap:4px}',
      '.hl-f>span{font-size:10px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;color:#6B8794}',
      '.hl-f select,.hl-f input{width:100%;height:40px;padding:0 9px;border:1px solid #D8E6EC;border-radius:11px;',
      '  background:#fff;color:var(--hl-ink);font-size:13.5px;font-weight:600;font-family:inherit;-webkit-appearance:none;appearance:none}',
      '.hl-f select{background-image:linear-gradient(45deg,transparent 50%,#7C93A4 50%),linear-gradient(135deg,#7C93A4 50%,transparent 50%);',
      '  background-position:calc(100% - 15px) 17px,calc(100% - 10px) 17px;background-size:5px 5px,5px 5px;background-repeat:no-repeat;padding-right:26px}',
      '.hl-f input[type=date]{font-variant-numeric:tabular-nums}',
      '.hl-go{grid-column:1/-1;height:44px;border:0;border-radius:12px;background:linear-gradient(135deg,#0FA3A0,#06807D);',
      '  color:#fff;font-size:14px;font-weight:800;letter-spacing:-.01em;cursor:pointer;box-shadow:0 10px 20px -14px rgba(6,128,125,.95);font-family:inherit}',
      '.hl-go:active{transform:translateY(1px)}',
      '.hl-custom{display:none;width:100%;margin-top:2px;height:40px;padding:0 11px;border:1px solid #D8E6EC;border-radius:11px;',
      '  font-size:13.5px;font-family:inherit;background:#fff;color:var(--hl-ink)}',
      '.hl-custom.on{display:block}',
      /* 2026-12-22 — 권역 칩 · 나라/도시 선택 · 초성 검색 드롭다운 */
      '.hl-regs{display:flex;gap:6px;overflow-x:auto;-webkit-overflow-scrolling:touch;margin:0 0 10px;padding:1px 1px 3px;scrollbar-width:none}',
      '.hl-regs::-webkit-scrollbar{display:none}',
      '.hl-rg{flex:0 0 auto;border:1px solid #D8E6EC;background:#fff;color:#44606F;border-radius:999px;padding:6px 11px;font-size:11.5px;font-weight:800;font-family:inherit;cursor:pointer;white-space:nowrap;line-height:1.2}',
      '.hl-rg.on{background:#0E6E64;border-color:#0E6E64;color:#fff}',
      '.hl-picks{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 8px}',
      '.hl-sw{grid-column:1/-1;position:relative;min-width:0}',
      '.hl-q{width:100%;height:40px;padding:0 11px;border:1px solid #D8E6EC;border-radius:11px;font-size:13.5px;font-weight:600;font-family:inherit;color:var(--hl-ink);background:#fff}',
      '.hl-q:focus{outline:none;border-color:#0FA3A0;box-shadow:0 0 0 3px rgba(15,163,160,.12)}',
      '.hl-ac{position:absolute;left:0;right:0;top:calc(100% + 4px);z-index:40;background:#fff;border:1px solid #D8E6EC;border-radius:12px;',
      '  box-shadow:0 18px 36px -18px rgba(8,28,38,.45);max-height:292px;overflow-y:auto;padding:4px}',
      '.hl-ac[hidden]{display:none}',
      '.hl-aci{display:flex;align-items:center;gap:6px;width:100%;border:0;background:#fff;padding:9px 10px;border-radius:9px;',
      '  text-align:left;font-family:inherit;cursor:pointer;min-width:0}',
      '.hl-aci:hover,.hl-aci:focus{background:#F0FAF8}',
      '.hl-aci b{font-size:13px;font-weight:800;color:var(--hl-ink);white-space:nowrap}',
      '.hl-aci small{font-size:10.5px;color:#6B8794;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}',
      '.hl-aci span{margin-left:auto;flex:0 0 auto;font-size:10.5px;font-weight:700;color:#0E6E64;background:#EAF8F1;border:1px solid #C6E9D9;border-radius:999px;padding:2px 6px;white-space:nowrap}',
      '.hl-ac-none{padding:10px;font-size:11.5px;line-height:1.5;color:#6B7F8C}',
      '.hl-res{margin-top:2px}',
      '.hl-rh{display:flex;align-items:baseline;justify-content:space-between;gap:8px;padding:6px 2px 2px;flex-wrap:wrap}',
      '.hl-rh b{font-size:12.5px;color:var(--hl-ink)}',
      '.hl-rh span{font-size:11.5px;color:var(--hl-mut);font-variant-numeric:tabular-nums}',
      '.hl-note{margin:4px 2px 10px;font-size:11px;line-height:1.5;color:#6B7F8C;background:#F7FAFB;border:1px dashed #DCE8EE;border-radius:10px;padding:7px 9px}',
      '.hl-grid{display:grid;grid-template-columns:1fr;gap:10px}',
      '.hl-card{display:flex;gap:10px;border:1px solid var(--hl-line);border-radius:14px;background:#fff;padding:8px;align-items:stretch}',
      '.hl-ph{flex:0 0 104px;width:104px;height:104px;border:0;border-radius:11px;overflow:hidden;background:#EDF4F6;padding:0;cursor:pointer;display:flex;align-items:center;justify-content:center}',
      '.hl-ph img{width:100%;height:100%;object-fit:cover;display:block}',
      '.hl-noimg{font-size:26px;color:#9FB4BF}',
      '.hl-bd{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:3px}',
      '.hl-nm{font-size:13.5px;font-weight:800;line-height:1.3;color:var(--hl-ink);letter-spacing:-.01em;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
      '.hl-sub{display:flex;align-items:center;gap:4px;flex-wrap:wrap;font-size:11px;color:var(--hl-mut)}',
      '.hl-stay{margin-top:1px;font-size:11px;font-weight:800;color:#0B6B62;letter-spacing:-.01em}',
      '.hl-stars{color:#E2A93B;font-size:10.5px;letter-spacing:-1px}',
      '.hl-score{background:#0E6E64;color:#fff;border-radius:5px;padding:1px 4px;font-weight:800;font-size:10.5px;font-variant-numeric:tabular-nums}',
      '.hl-rev{font-size:10.5px;color:#7C93A4}',
      '.hl-addr{flex:1 1 100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#7C93A4}',
      '.hl-tags{display:flex;gap:3px;flex-wrap:wrap;margin-top:1px}',
      '.hl-card .hl-tag{font-size:9.5px;padding:2px 5.5px;letter-spacing:-.01em}',
      '.hl-tag{font-size:10px;font-weight:700;padding:2px 6px;border-radius:999px;background:#F1F6F8;color:#4C6474;border:1px solid #E1EBF0}',
      '.hl-tag.ok{background:#EAF8F1;color:#0A6B4F;border-color:#C6E9D9}',
      '.hl-tag.no{background:#FDF0EE;color:#A6402F;border-color:#F3D5CF}',
      '.hl-tag.warn{background:#FFF6E5;color:#8A5B10;border-color:#F4E2BC}',
      '.hl-ft{display:flex;align-items:flex-end;justify-content:space-between;gap:6px;margin-top:auto;padding-top:4px}',
      '.hl-pr{display:flex;flex-direction:column;line-height:1.15}',
      '.hl-pr b{font-size:15px;font-weight:900;color:var(--hl-ink);font-variant-numeric:tabular-nums;letter-spacing:-.02em}',
      '.hl-pr small{font-size:9.5px;color:#7C93A4}',
      '.hl-pr .hl-taxl{font-size:9.5px;font-weight:700;color:#0A6B4F;margin-top:1px}',
      '.hl-pr .hl-taxl.ex{color:#8A5B10}',
      '.hl-more{flex:0 0 auto;border:1px solid #BFE2DC;background:#F2FBF9;color:#0A7F7D;border-radius:9px;padding:6px 8px;font-size:11px;font-weight:800;cursor:pointer;font-family:inherit}',
      '.hl-b2b{margin:9px 2px 0;font-size:10.5px;line-height:1.5;color:#6B7F8C}',
      '.hl-empty{padding:18px 10px;text-align:center;font-size:12px;color:var(--hl-mut);background:var(--hl-soft);border-radius:12px}',
      '.hl-loading{display:flex;align-items:center;justify-content:center;gap:8px}',
      '.hl-spin{width:14px;height:14px;border-radius:50%;border:2px solid #CFE3E8;border-top-color:#0FA3A0;display:inline-block;animation:hlspin .8s linear infinite}',
      '@keyframes hlspin{to{transform:rotate(360deg)}}',
      '@media(max-width:520px){.hl-hd{flex-direction:column;align-items:flex-start;gap:6px}.hl-bg{max-width:100%}}',
      '@media(min-width:680px){.hl-grid{grid-template-columns:1fr 1fr}',
      '  .hl-picks{grid-template-columns:1.7fr 1fr 1.3fr;align-items:end}',
      '  .hl-sw{grid-column:auto}',
      '  .hl-fg{grid-template-columns:1.5fr 1fr .7fr .7fr auto;align-items:end}',
      '  .hl-go{grid-column:auto;height:40px;padding:0 18px;margin-top:19px;white-space:nowrap}}',
      /* ---- 상세 모달 ---- */
      '.hl-m{position:fixed;inset:0;z-index:9400;display:flex;align-items:flex-end;justify-content:center}',
      '.hl-m-bg{position:absolute;inset:0;background:rgba(8,28,38,.55);backdrop-filter:blur(2px)}',
      '.hl-m-card{position:relative;width:100%;max-width:600px;max-height:92vh;background:#fff;border-radius:20px 20px 0 0;',
      '  display:flex;flex-direction:column;overflow:hidden;box-shadow:0 -18px 40px -20px rgba(8,28,38,.6);animation:hlup .22s ease-out}',
      '@keyframes hlup{from{transform:translateY(18px);opacity:.6}to{transform:none;opacity:1}}',
      '@media(min-width:680px){.hl-m{align-items:center}.hl-m-card{border-radius:20px;max-height:88vh}}',
      '.hl-gal{position:relative;flex:0 0 auto;background:#0F2A33}',
      '.hl-gal-scroll{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;height:186px;scrollbar-width:none}',
      '.hl-gal-scroll::-webkit-scrollbar{display:none}',
      '.hl-gal-scroll img{flex:0 0 100%;width:100%;height:186px;object-fit:cover;scroll-snap-align:center;display:block}',
      '.hl-gal-scroll .hl-noimg{flex:0 0 100%;display:flex;align-items:center;justify-content:center;height:186px;font-size:34px;color:#93ABB6}',
      '.hl-m-x{position:absolute;top:10px;right:10px;width:34px;height:34px;border-radius:50%;border:0;background:rgba(8,28,38,.62);color:#fff;font-size:15px;cursor:pointer;display:flex;align-items:center;justify-content:center;font-family:inherit}',
      '.hl-gal-n{position:absolute;bottom:10px;right:10px;background:rgba(8,28,38,.66);color:#fff;font-size:10.5px;font-weight:700;padding:3px 8px;border-radius:999px;font-variant-numeric:tabular-nums}',
      '.hl-m-body{overflow-y:auto;padding:14px 16px 20px;-webkit-overflow-scrolling:touch}',
      '.hl-m-body h3{margin:0;font-size:18px;line-height:1.3;letter-spacing:-.02em;color:var(--hl-ink)}',
      '.hl-m-sub{margin-top:4px;font-size:11.5px;line-height:1.5;color:var(--hl-mut)}',
      '.hl-m-times{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}',
      '.hl-m-times span{font-size:11px;font-weight:700;color:#0A6B4F;background:#EAF8F1;border:1px solid #C6E9D9;border-radius:8px;padding:3px 7px}',
      '.hl-m-stay{margin-top:8px;padding:8px 10px;border-radius:10px;background:#F2FBF9;border:1px solid #CFE8E2;display:flex;flex-direction:column;gap:2px}',
      '.hl-m-stay b{font-size:12.5px;font-weight:800;color:#0B6B62}',
      '.hl-m-stay span{font-size:11px;color:#5C7089}',
      '.hl-m-sec{margin-top:14px;padding-top:12px;border-top:1px solid #EDF3F6}',
      '.hl-m-sec h4{margin:0 0 7px;font-size:12px;font-weight:800;letter-spacing:.02em;color:#0E6E64;text-transform:uppercase}',
      '.hl-m-sec h4 small{font-weight:700;color:#8AA1AC;text-transform:none;letter-spacing:0;margin-left:4px}',
      '.hl-desc{margin:0;font-size:12.5px;line-height:1.65;color:#33475B}',
      '.hl-chips{display:flex;gap:5px;flex-wrap:wrap}',
      '.hl-chips span{font-size:10.5px;font-weight:600;color:#41586A;background:#F3F8FA;border:1px solid #E3EDF2;border-radius:999px;padding:3px 8px}',
      '.hl-rooms{display:flex;flex-direction:column;gap:8px}',
      '.hl-room{display:flex;flex-direction:column;gap:4px;border:1px solid #E3EDF2;border-radius:12px;padding:9px 10px;background:#fff}',
      '.hl-room[hidden]{display:none}',
      '.hl-room.on{border-color:#0FA3A0;background:#F7FDFC;box-shadow:0 0 0 2px rgba(15,163,160,.16)}',
      '.hl-room-h{display:flex;align-items:flex-start;justify-content:space-between;gap:8px}',
      '.hl-room-h>b{font-size:12.5px;line-height:1.35;color:var(--hl-ink);min-width:0;word-break:break-word}',
      '.hl-room-p{flex:0 0 auto;display:flex;flex-direction:column;align-items:flex-end;line-height:1.15;text-align:right}',
      '.hl-room-p b{font-size:14px;font-weight:900;color:var(--hl-ink);font-variant-numeric:tabular-nums}',
      '.hl-room-p small{font-size:9.5px;color:#7C93A4;white-space:nowrap}',
      '.hl-room-m{display:flex;flex-wrap:wrap;gap:2px 8px;align-items:baseline}',
      '.hl-room-m>span{font-size:10.5px;color:#7C93A4}',
      '.hl-room-ft{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:2px}',
      '.hl-room-tax{font-size:9.5px;color:#7C93A4}',
      '.hl-room-tags{display:flex;gap:4px;flex-wrap:wrap;margin:3px 0 1px}',
      '.hl-room-tags .hl-tag{font-size:9.5px;padding:2px 6px;line-height:1.4}',
      '.hl-room-m .hl-room-stay{font-size:10.5px;font-weight:800;color:#0B6B62}',
      '.hl-room-cd{font-style:normal;font-size:10px;font-weight:700;color:#7C93A4}',
      '.hl-room-cd.no{color:#A6402F}',
      '.hl-room-l{min-width:0;display:flex;flex-direction:column;gap:2px}',
      '.hl-room-l b{font-size:12.5px;line-height:1.35;color:var(--hl-ink)}',
      '.hl-room-l span{font-size:10.5px;color:#7C93A4}',
      '.hl-room-l em{font-style:normal;font-size:10.5px;font-weight:700}',
      '.hl-room-l em.ok{color:#0A6B4F}',
      '.hl-room-l em.no{color:#A6402F}',
      '.hl-room-r{flex:0 0 auto;text-align:right;display:flex;flex-direction:column;align-items:flex-end;gap:2px}',
      '.hl-room-r b{font-size:14px;font-weight:900;color:var(--hl-ink);font-variant-numeric:tabular-nums}',
      '.hl-room-r small{font-size:9.5px;color:#7C93A4}',
      '.hl-room-r .hl-room-tax{font-size:9px;color:#7C93A4}',
      '.hl-rfilter{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 8px}',
      '.hl-rf{border:1px solid #D8E6EC;background:#fff;color:#44606F;border-radius:999px;padding:5px 9px;font-size:11px;font-weight:700;font-family:inherit;cursor:pointer}',
      '.hl-rf small{font-weight:800;color:#0F8F86;margin-left:2px}',
      '.hl-rf.on{background:#0E6E64;border-color:#0E6E64;color:#fff}',
      '.hl-rf.on small{color:#CFF3EA}',
      '.hl-sel-note{margin:0 0 7px;font-size:11px;line-height:1.5;color:#5C7089}',
      '.hl-sel-note:empty{display:none}',
      '.hl-sel-now{font-weight:700;color:#0B6B62}',
      '.hl-ask{margin-top:3px;border:0;border-radius:8px;background:#0E6E64;color:#fff;font-size:11px;font-weight:800;padding:6px 9px;cursor:pointer;font-family:inherit}',
      '.hl-ft2{display:inline-flex;gap:5px;align-items:center;margin-left:auto}',
      '.hl-add{margin-top:3px;border:1px solid #BFE7E1;border-radius:8px;background:#F1FBFA;color:#077C79;font-size:11px;font-weight:800;padding:6px 8px;cursor:pointer;font-family:inherit;white-space:nowrap}',
      '.hl-add.on{background:#E1F6F2;border-color:#8FD3CA}',
      '.hl-room-ft{gap:6px;flex-wrap:wrap}',
      '.hl-inq form{display:flex;flex-direction:column;gap:7px}',
      '.hl-irow{display:flex;gap:7px}',
      '.hl-irow input{flex:1 1 0;min-width:0}',
      '.hl-inq input,.hl-inq textarea{width:100%;border:1px solid #D8E6EC;border-radius:10px;padding:9px 10px;font-size:12.5px;font-family:inherit;color:var(--hl-ink);background:#fff}',
      '.hl-inq textarea{resize:vertical;line-height:1.5;min-height:78px}',
      '.hl-inq .hl-go{flex:0 0 auto;height:42px;margin-top:2px}',
      '.hl-inq-note{margin:2px 0 0;font-size:11px;line-height:1.5;color:#6B7F8C;min-height:1em}',
      '.hl-inq-note.ok{color:#0A6B4F;font-weight:700}',
      '.hl-inq-note.err{color:#A6402F}',
      'html[dir=rtl] .hl-m-x{right:auto;left:10px}',
      'html[dir=rtl] .hl-gal-n{right:auto;left:10px}'
    ].join('\n');
    document.head.appendChild(s);
  }

  function mount() {
    /* mm: <section id="hotels"> 안의 자리 */
    var host = document.querySelector('[data-hl-host]');
    if (host) {
      if (host.getAttribute('data-hl-bound') !== '1') {
        mounted.push(host);
        bindRoot(host);
      }
      if (!host.innerHTML.trim()) render();
      autoOnce();
      return;
    }
    /* mt: #hotels 뷰가 그려진 뒤 그 안에 끼워 넣기 */
    var hv = document.getElementById('view-hotels');
    if (!hv || !hv.innerHTML.trim()) return;
    if (hv.querySelector('[data-hl]')) {
      var ex = hv.querySelector('[data-hl]');
      bindRoot(ex);
      if (!ex.innerHTML.trim()) { mounted.push(ex); render(); }
      return;
    }
    var target = hv.querySelector('.container') || hv;
    var head = target.querySelector('.section-head');
    var box = document.createElement('div');
    box.className = 'hl';
    box.setAttribute('data-hl', '1');
    if (head) target.insertBefore(box, head.nextSibling);
    else target.insertBefore(box, target.firstChild);
    mounted.push(box);
    bindRoot(box);
    render();
    autoOnce();
  }

  /* 호텔 화면을 처음 열 때 한 번만 자동 조회 (다른 탭에서는 요청하지 않습니다) */
  var autoStarted = false;
  function autoOnce() {
    if (autoStarted) return;
    autoStarted = true;
    if (view.mode === 'idle') setTimeout(search, 80);
  }

  function boot() {
    css();
    mount();
    observe();
    var hv = document.getElementById('view-hotels');
    if (hv && window.MutationObserver) {
      new MutationObserver(function () { mount(); }).observe(hv, { childList: true, subtree: true });
    }
    /* 문서 언어가 바뀌면 우리 문구도 함께 바뀝니다.
       html[lang] 은 같은 값을 다시 써도 mutation 기록이 남기 때문에, 사이트 번역
       스크립트(mm-i18n)가 그렇게 되풀이해 쓰는 것만으로는 다시 그리지 않고
       언어 코드가 실제로 달라졌을 때만 render() 합니다 (2026-12-11 버그 수정). */
    var lastLang = langCode();
    if (window.MutationObserver) {
      new MutationObserver(function () {
        var l = langCode();
        if (l === lastLang) return;
        lastLang = l;
        render();
      }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    }
  }

  window.HOTELS_LIVE = {
    v: V,
    state: state,
    view: view,
    search: search,
    render: render,
    open: openModal,
    findCity: function (q) { return cityFind(q).map(function (h) { return h.city.id; }); },
    world: { regions: REGIONS, countries: COUNTRIES, cities: WCITIES },
    sample: function () { return SAMPLE; },
    setItems: function (items, query, mode) {
      view.items = items || [];
      view.query = query || null;
      view.mode = mode || 'live';
      render();
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
