/* ============================================================================
   MAN TO MAN Korea / MEMBERS Tour — World Pass · Korea Pass (2026-12-16)
   · 국내(인바운드) 상단 「Korea Pass」 대시보드 · 해외(아웃바운드) 상단 「World Pass」
   · 두 사이트 공통 파일입니다. 사이트 구분은 window.PP_SITE ('mm' | 'mt').
   · 환율은 사이트가 이미 받아 두는 실시간 환율(window.WFX.rates())을 그대로 읽고,
     아직 없으면 참고 환율로 표시합니다.
   · 문구: 화면 뼈대(라벨·섹션·안내)는 15개 국어, 현지 스팟·팁 안내문은 한/영.
   ========================================================================== */
(function () {
  'use strict';
  if (window.PP && window.PP.v === '20261217a') return;

  var SITE = window.PP_SITE || (/mantomankorea/.test(location.hostname) ? 'mm' : 'mt');
  var LANG_CODES = ['ko', 'en', 'zh', 'zh-TW', 'ja', 'ru', 'es', 'vi', 'th', 'id', 'fr', 'ar', 'hi'];

  /* ---- 15개 국어 라벨 --------------------------------------------------- */
  var L = {
    'kp.sub': { ko: '인바운드 여행자를 위한 올인원 패스', en: 'All-in-one pass for inbound travellers', zh: '为入境游客打造的一站式通行证', 'zh-TW': '為入境旅客打造的一站式通行證', ja: '訪韓旅行者のためのオールインワンパス', ru: 'Единый пропуск для въездных туристов', es: 'Pase todo en uno para viajeros entrantes', vi: 'Thẻ tất cả trong một cho khách đến Hàn Quốc', th: 'พาสครบวงจรสำหรับนักท่องเที่ยวขาเข้า', id: 'Pass serba ada untuk wisatawan masuk', fr: 'Pass tout-en-un pour les voyageurs entrants', ar: 'بطاقة شاملة للقادمين إلى كوريا', hi: 'इनबाउंड यात्रियों के लिए ऑल-इन-वन पास' },
    'wp.sub': { ko: '나라별 맞춤 여행 패스', en: 'Country-fit travel pass', zh: '按国家定制的旅行通行证', 'zh-TW': '依國家打造的旅行通行證', ja: '国別に合わせた旅のパス', ru: 'Пропуск под каждую страну', es: 'Pase a medida por país', vi: 'Thẻ du lịch riêng cho từng nước', th: 'พาสท่องเที่ยวเฉพาะประเทศ', id: 'Pass perjalanan sesuai negara', fr: 'Pass sur mesure par pays', ar: 'بطاقة سفر مخصّصة لكل بلد', hi: 'देश के अनुसार ट्रैवल पास' },
    'b.outbound': { ko: '아웃바운드', en: 'Outbound', zh: '出境', 'zh-TW': '出境', ja: '海外', ru: 'Выездной', es: 'Saliente', vi: 'Khách đi', th: 'ขาออก', id: 'Keluar', fr: 'Sortant', ar: 'مغادر', hi: 'आउटबाउंड' },
    'b.inbound': { ko: '인바운드 전용', en: 'Inbound', zh: '入境专用', 'zh-TW': '入境專用', ja: '訪韓専用', ru: 'Въездной', es: 'Entrante', vi: 'Khách đến', th: 'ขาเข้า', id: 'Masuk', fr: 'Entrant', ar: 'قادم', hi: 'इनबाउंड' },
    'b.langs': { ko: '15개 국어', en: '15 languages', zh: '15种语言', 'zh-TW': '15種語言', ja: '15言語', ru: '15 языков', es: '15 idiomas', vi: '15 ngôn ngữ', th: '15 ภาษา', id: '15 bahasa', fr: '15 langues', de: '15 Sprachen', ar: '15 لغة', hi: '15 भाषाएँ', el: '15 γλώσσες', he: '15 שפות' },
    'b.live': { ko: '실시간 환율', en: 'Live FX', zh: '实时汇率', 'zh-TW': '即時匯率', ja: 'リアルタイム為替', ru: 'Курс в реальном времени', es: 'Tipo de cambio en vivo', vi: 'Tỷ giá trực tiếp', th: 'อัตราแลกเปลี่ยนสด', id: 'Kurs langsung', fr: 'Taux en direct', ar: 'سعر صرف مباشر', hi: 'लाइव विनिमय दर' },
    'b.ref': { ko: '참고 환율', en: 'Reference rate', zh: '参考汇率', 'zh-TW': '參考匯率', ja: '参考レート', ru: 'Справочный курс', es: 'Tipo de referencia', vi: 'Tỷ giá tham khảo', th: 'อัตราอ้างอิง', id: 'Kurs acuan', fr: 'Taux indicatif', ar: 'سعر مرجعي', hi: 'संदर्भ दर' },
    'fx.pay': { ko: '내가 낼 금액', en: 'You pay', zh: '支付金额', 'zh-TW': '支付金額', ja: '支払う金額', ru: 'Вы платите', es: 'Pagas', vi: 'Bạn trả', th: 'คุณจ่าย', id: 'Anda bayar', fr: 'Vous payez', ar: 'تدفع', hi: 'आप भुगतान' },
    'fx.get': { ko: '받는 금액', en: 'You get', zh: '换得金额', 'zh-TW': '換得金額', ja: '受け取る金額', ru: 'Вы получаете', es: 'Recibes', vi: 'Bạn nhận', th: 'คุณได้รับ', id: 'Anda terima', fr: 'Vous recevez', ar: 'تستلم', hi: 'आपको मिले' },
    'fx.rate': { ko: '기준 환율', en: 'Rate', zh: '汇率', 'zh-TW': '匯率', ja: 'レート', ru: 'Курс', es: 'Tasa', vi: 'Tỷ giá', th: 'อัตรา', id: 'Kurs', fr: 'Taux', ar: 'السعر', hi: 'दर' },
    'fx.updated': { ko: '갱신', en: 'updated', zh: '更新', 'zh-TW': '更新', ja: '更新', ru: 'обновлено', es: 'actualizado', vi: 'cập nhật', th: 'อัปเดต', id: 'diperbarui', fr: 'mise à jour', ar: 'تحديث', hi: 'अपडेट' },
    'fx.note': { ko: '결제·환전할 때 실제 금액은 다를 수 있습니다.', en: 'The amount at payment or exchange may differ.', zh: '实际支付或兑换金额可能不同。', 'zh-TW': '實際支付或兌換金額可能不同。', ja: '実際の支払い・両替額は異なる場合があります。', ru: 'Фактическая сумма при оплате или обмене может отличаться.', es: 'El importe real al pagar o cambiar puede variar.', vi: 'Số tiền thực tế khi thanh toán hoặc đổi có thể khác.', th: 'จำนวนจริงตอนชำระหรือแลกอาจต่างออกไป', id: 'Jumlah sebenarnya saat membayar atau menukar bisa berbeda.', fr: 'Le montant réel au paiement ou au change peut différer.', ar: 'قد يختلف المبلغ الفعلي عند الدفع أو الصرف.', hi: 'भुगतान या एक्सचेंज पर वास्तविक राशि भिन्न हो सकती है।' },
    'uni.title': { ko: 'All-in-One 여행 도구', en: 'Everything, one app', zh: '一站式旅行工具', 'zh-TW': '一站式旅行工具', ja: 'オールインワンの旅ツール', ru: 'Всё в одном приложении', es: 'Todo en una app', vi: 'Mọi thứ trong một ứng dụng', th: 'ทุกอย่างในแอปเดียว', id: 'Semua dalam satu aplikasi', fr: 'Tout dans une app', ar: 'كل شيء في تطبيق واحد', hi: 'सब कुछ एक ऐप में' },
    'uni.sub': { ko: '한국 번호 없이도 되는 것들', en: 'No Korean phone number needed', zh: '没有韩国号码也能用', 'zh-TW': '沒有韓國號碼也能用', ja: '韓国の番号がなくても使える', ru: 'Без корейского номера', es: 'Sin número coreano', vi: 'Không cần số điện thoại Hàn', th: 'ไม่ต้องมีเบอร์เกาหลี', id: 'Tanpa nomor Korea', fr: 'Sans numéro coréen', ar: 'بدون رقم كوري', hi: 'कोरियाई नंबर के बिना' },
    'apps.title': { ko: '현지 필수 앱·교통', en: 'Apps & getting around', zh: '当地必备应用与交通', 'zh-TW': '當地必備應用與交通', ja: '現地アプリと交通', ru: 'Приложения и транспорт', es: 'Apps y transporte', vi: 'Ứng dụng & đi lại', th: 'แอปและเดินทาง', id: 'Aplikasi & transportasi', fr: 'Apps et transports', ar: 'التطبيقات والتنقل', hi: 'ऐप और आवागमन' },
    'apps.sub': { ko: '도착하면 바로 쓰는 것들', en: 'Ready the moment you land', zh: '落地即可使用', 'zh-TW': '落地即可使用', ja: '着いたらすぐ使える', ru: 'Готово сразу по прилёте', es: 'Listo al aterrizar', vi: 'Dùng ngay khi đến', th: 'พร้อมใช้ทันทีที่ถึง', id: 'Siap saat tiba', fr: 'Prêt dès l’arrivée', ar: 'جاهز فور الوصول', hi: 'पहुँचते ही तैयार' },
    'spot.sub': { ko: '현지인이 친구에게 보내는 곳', en: 'Places locals send friends to', zh: '当地人推荐给朋友的地方', 'zh-TW': '當地人推薦給朋友的地方', ja: '地元の人が友人にすすめる場所', ru: 'Куда местные зовут друзей', es: 'Lugares que los locales recomiendan', vi: 'Nơi người bản xứ giới thiệu', th: 'ที่ที่คนท้องถิ่นแนะนำ', id: 'Tempat warga mengajak teman', fr: 'Ce que les locaux conseillent', ar: 'أماكن يوصي بها أهل البلد', hi: 'जहाँ स्थानीय दोस्तों को भेजते हैं' },
    'spot.titleW': { ko: '로컬 큐레이션', en: 'Local picks', zh: '当地精选', 'zh-TW': '當地精選', ja: 'ローカル厳選', ru: 'Выбор местных', es: 'Selección local', vi: 'Chọn lọc bản địa', th: 'คัดโดยคนท้องถิ่น', id: 'Pilihan lokal', fr: 'Sélection locale', ar: 'اختيارات محلية', hi: 'स्थानीय पसंद' },
    'spot.subW': { ko: '그 나라 사람들이 가는 곳', en: 'Where the locals go', zh: '当地人常去的地方', 'zh-TW': '當地人常去的地方', ja: 'その国の人が行く場所', ru: 'Куда ходят сами местные', es: 'A donde van los locales', vi: 'Nơi người bản địa đến', th: 'ที่ที่คนในประเทศไป', id: 'Tempat warga setempat pergi', fr: 'Où vont les habitants', ar: 'حيث يذهب أهل البلد', hi: 'जहाँ स्थानीय लोग जाते हैं' },
    'tip.badge': { ko: '팁 없음', en: 'No tipping', zh: '无需小费', 'zh-TW': '無需小費', ja: 'チップ不要', ru: 'Без чаевых', es: 'Sin propina', vi: 'Không tiền tip', th: 'ไม่ต้องทิป', id: 'Tanpa tip', fr: 'Pas de pourboire', ar: 'لا إكراميات', hi: 'टिप नहीं' },
    'tip.badge.some': { ko: '소액 팁', en: 'Small tips', zh: '小额小费', 'zh-TW': '小額小費', ja: '少額チップ', ru: 'Небольшие чаевые', es: 'Propina pequeña', vi: 'Tip nhỏ', th: 'ทิปเล็กน้อย', id: 'Tip kecil', fr: 'Petit pourboire', ar: 'إكرامية صغيرة', hi: 'छोटी टिप' },
    'tip.badge.need': { ko: '팁 필수', en: 'Tipping expected', zh: '需付小费', 'zh-TW': '需付小費', ja: 'チップ必須', ru: 'Чаевые обязательны', es: 'Propina esperada', vi: 'Cần tip', th: 'ต้องให้ทิป', id: 'Tip diharapkan', fr: 'Pourboire attendu', ar: 'الإكرامية متوقعة', hi: 'टिप अपेक्षित' },
    'tip.kr.title': { ko: '한국 매너 · 팁 없음', en: 'Korea etiquette · no tipping', zh: '韩国礼仪·无需小费', 'zh-TW': '韓國禮儀·無需小費', ja: '韓国のマナー・チップ不要', ru: 'Этикет Кореи · без чаевых', es: 'Etiqueta coreana · sin propina', vi: 'Phép tắc Hàn Quốc · không tip', th: 'มารยาทเกาหลี · ไม่ต้องทิป', id: 'Etiket Korea · tanpa tip', fr: 'Étiquette coréenne · sans pourboire', ar: 'آداب كوريا · بلا إكراميات', hi: 'कोरिया शिष्टाचार · टिप नहीं' },
    'tip.kr.body': { ko: '한국은 어디서도 팁을 주지 않습니다. 봉사료가 계산서에 이미 들어 있습니다.', en: 'Tipping is not expected anywhere in Korea — service charge is already in the bill.', zh: '韩国任何地方都不用给小费，服务费已包含在账单里。', 'zh-TW': '韓國任何地方都不用給小費，服務費已包含在帳單裡。', ja: '韓国ではどこでもチップは不要です。サービス料は会計に含まれています。', ru: 'В Корее чаевые не приняты — сервисный сбор уже включён в счёт.', es: 'En Corea no se deja propina: el servicio ya está incluido en la cuenta.', vi: 'Ở Hàn Quốc không cần tip — phí phục vụ đã có trong hoá đơn.', th: 'ที่เกาหลีไม่ต้องให้ทิป ค่าบริการรวมในบิลแล้ว', id: 'Di Korea tidak perlu tip — biaya layanan sudah termasuk.', fr: 'En Corée, le pourboire ne se pratique pas : le service est déjà dans l’addition.', ar: 'لا تُتوقع الإكرامية في كوريا، فبدل الخدمة مضاف إلى الفاتورة.', hi: 'कोरिया में टिप नहीं दी जाती — सेवा शुल्क बिल में शामिल है।' },
    'tip.kr.l1': { ko: '두 손으로 물건·잔을 받으면 예의입니다.', en: 'Take things and pour drinks with both hands.', zh: '用双手接物、倒酒是礼貌。', 'zh-TW': '用雙手接物、倒酒是禮貌。', ja: '物やお酒は両手で受け渡すのが礼儀です。', ru: 'Предметы и напитки подавайте двумя руками.', es: 'Recibe las cosas y sirve con las dos manos.', vi: 'Nhận đồ và rót rượu bằng hai tay.', th: 'รับของหรือรินเหล้าด้วยสองมือ', id: 'Terima barang dan tuang minuman dengan dua tangan.', fr: 'Recevez les objets et servez à deux mains.', ar: 'تلقَّ الأشياء واسكب الشراب بكلتا اليدين.', hi: 'चीज़ें और पेय दोनों हाथों से लें।' },
    'tip.kr.l2': { ko: '지하철·버스에서는 통화를 짧게, 노약자석은 비워 둡니다.', en: 'Keep calls short on the subway and leave priority seats free.', zh: '地铁上通话简短，老弱席位请留空。', 'zh-TW': '地鐵上通話簡短，博愛座請留空。', ja: '地下鉄では通話は短く、優先席は空けます。', ru: 'В метро говорите кратко, места для старших не занимайте.', es: 'Habla breve en el metro y deja libres los asientos preferentes.', vi: 'Gọi ngắn trên tàu điện và để trống ghế ưu tiên.', th: 'คุยสั้น ๆ บนรถไฟใต้ดินและเว้นที่นั่งสำรอง', id: 'Bicara singkat di subway dan kosongkan kursi prioritas.', fr: 'Restez bref au téléphone dans le métro et laissez les places réservées.', ar: 'أوجز المكالمات في المترو واترك مقاعد الأولوية فارغة.', hi: 'मेट्रो में छोटी कॉल करें और प्राथमिकता सीट खाली रखें।' },
    'tip.kr.l3': { ko: '젓가락을 밥에 세워 두지 않고, 술은 윗사람 잔이 빈 뒤에 따릅니다.', en: 'Never stand chopsticks in rice; pour for elders first when their glass is empty.', zh: '筷子不要插在饭里，长辈杯空后再斟酒。', 'zh-TW': '筷子不要插在飯裡，長輩杯空後再斟酒。', ja: '箸を立てず、目上のグラスが空いてから注ぎます。', ru: 'Не втыкайте палочки в рис; наливайте старшим, когда бокал пуст.', es: 'No claves los palillos en el arroz; sirve a los mayores cuando su vaso esté vacío.', vi: 'Không cắm đũa vào cơm; rót rượu cho người lớn khi ly đã cạn.', th: 'ไม่ปักตะเกียบในข้าว รินเหล้าให้ผู้อาวุโสเมื่อแก้วว่าง', id: 'Jangan menancapkan sumpit di nasi; tuang untuk yang lebih tua saat gelasnya kosong.', fr: 'Ne plantez pas les baguettes dans le riz ; servez les aînés quand leur verre est vide.', ar: 'لا تغرس العصي في الأرز، واسكب للكبار عندما يفرغ كأسهم.', hi: 'चावल में चॉपस्टिक न खड़ी करें; बड़ों का गिलास खाली होने पर डालें।' },
    'mk.all': { ko: '전체', en: 'All markets', zh: '全部', 'zh-TW': '全部', ja: 'すべて', ru: 'Все рынки', es: 'Todos', vi: 'Tất cả', th: 'ทั้งหมด', id: 'Semua', fr: 'Tous', ar: 'الكل', hi: 'सभी' },
    'mk.zh': { ko: '중화권', en: 'Greater China', zh: '大中华区', 'zh-TW': '大中華區', ja: '中華圏', ru: 'Большой Китай', es: 'Gran China', vi: 'Đại Trung Hoa', th: 'จีนแผ่นดินใหญ่', id: 'Tiongkok Raya', fr: 'Grande Chine', ar: 'الصين الكبرى', hi: 'ग्रेटर चाइना' },
    'mk.sea': { ko: '동남아권', en: 'Southeast Asia', zh: '东南亚', 'zh-TW': '東南亞', ja: '東南アジア', ru: 'Юго-Восточная Азия', es: 'Sudeste asiático', vi: 'Đông Nam Á', th: 'เอเชียตะวันออกเฉียงใต้', id: 'Asia Tenggara', fr: 'Asie du Sud-Est', ar: 'جنوب شرق آسيا', hi: 'दक्षिण-पूर्व एशिया' },
    'mk.jp': { ko: '일본', en: 'Japan', zh: '日本', 'zh-TW': '日本', ja: '日本', ru: 'Япония', es: 'Japón', vi: 'Nhật Bản', th: 'ญี่ปุ่น', id: 'Jepang', fr: 'Japon', ar: 'اليابان', hi: 'जापान' },
    'mk.eu': { ko: '미주·유럽', en: 'Americas & Europe', zh: '美洲·欧洲', 'zh-TW': '美洲·歐洲', ja: '米州・欧州', ru: 'Америка и Европа', es: 'América y Europa', vi: 'Mỹ & châu Âu', th: 'อเมริกาและยุโรป', id: 'Amerika & Eropa', fr: 'Amériques et Europe', ar: 'الأمريكتان وأوروبا', hi: 'अमेरिका और यूरोप' },
    'mk.ru': { ko: '러시아·CIS', en: 'Russia & CIS', zh: '俄罗斯·独联体', 'zh-TW': '俄羅斯·獨立國協', ja: 'ロシア・CIS', ru: 'Россия и СНГ', es: 'Rusia y CEI', vi: 'Nga & SNG', th: 'รัสเซียและ CIS', id: 'Rusia & CIS', fr: 'Russie et CEI', ar: 'روسيا ورابطة الدول', hi: 'रूस और सीआईएस' },
    'mk.latam': { ko: '중남미·중동', en: 'Latin America & Middle East', zh: '中南美·中东', 'zh-TW': '中南美·中東', ja: '中南米・中東', ru: 'Латинская Америка и Ближний Восток', es: 'Latinoamérica y Oriente Medio', vi: 'Mỹ Latinh & Trung Đông', th: 'ละตินอเมริกาและตะวันออกกลาง', id: 'Amerika Latin & Timur Tengah', fr: 'Amérique latine et Moyen-Orient', ar: 'أمريكا اللاتينية والشرق الأوسط', hi: 'लैटिन अमेरिका और मध्य पूर्व' },
    'wp.pick': { ko: '국가·지역 선택', en: 'Choose a country', zh: '选择国家/地区', 'zh-TW': '選擇國家/地區', ja: '国・地域を選ぶ', ru: 'Выберите страну', es: 'Elige un país', vi: 'Chọn quốc gia', th: 'เลือกประเทศ', id: 'Pilih negara', fr: 'Choisir un pays', ar: 'اختر البلد', hi: 'देश चुनें' },
    'mk.pick': { ko: '방한 시장 선택', en: 'Choose a source market', zh: '选择客源市场', 'zh-TW': '選擇客源市場', ja: '市場を選ぶ', ru: 'Выберите рынок', es: 'Elige el mercado', vi: 'Chọn thị trường', th: 'เลือกตลาด', id: 'Pilih pasar', fr: 'Choisir le marché', ar: 'اختر السوق', hi: 'बाज़ार चुनें' },
    'w.all': { ko: '전체', en: 'All', zh: '全部', 'zh-TW': '全部', ja: 'すべて', ru: 'Все', es: 'Todos', vi: 'Tất cả', th: 'ทั้งหมด', id: 'Semua', fr: 'Tout', ar: 'الكل', hi: 'सभी' },
    'w.cn': { ko: '중국', en: 'China', zh: '中国', 'zh-TW': '中國', ja: '中国', ru: 'Китай', es: 'China', vi: 'Trung Quốc', th: 'จีน', id: 'Tiongkok', fr: 'Chine', ar: 'الصين', hi: 'चीन' },
    'w.jp': { ko: '일본', en: 'Japan', zh: '日本', 'zh-TW': '日本', ja: '日本', ru: 'Япония', es: 'Japón', vi: 'Nhật Bản', th: 'ญี่ปุ่น', id: 'Jepang', fr: 'Japon', ar: 'اليابان', hi: 'जापान' },
    'w.vn': { ko: '베트남', en: 'Vietnam', zh: '越南', 'zh-TW': '越南', ja: 'ベトナム', ru: 'Вьетнам', es: 'Vietnam', vi: 'Việt Nam', th: 'เวียดนาม', id: 'Vietnam', fr: 'Vietnam', ar: 'فيتنام', hi: 'वियतनाम' },
    'w.th': { ko: '태국', en: 'Thailand', zh: '泰国', 'zh-TW': '泰國', ja: 'タイ', ru: 'Таиланд', es: 'Tailandia', vi: 'Thái Lan', th: 'ไทย', id: 'Thailand', fr: 'Thaïlande', ar: 'تايلاند', hi: 'थाईलैंड' },
    'w.tw': { ko: '대만', en: 'Taiwan', zh: '台湾', 'zh-TW': '台灣', ja: '台湾', ru: 'Тайвань', es: 'Taiwán', vi: 'Đài Loan', th: 'ไต้หวัน', id: 'Taiwan', fr: 'Taïwan', ar: 'تايوان', hi: 'ताइवान' },
    'w.eu': { ko: '유럽', en: 'Europe', zh: '欧洲', 'zh-TW': '歐洲', ja: 'ヨーロッパ', ru: 'Европа', es: 'Europa', vi: 'Châu Âu', th: 'ยุโรป', id: 'Eropa', fr: 'Europe', ar: 'أوروبا', hi: 'यूरोप' },
    'w.cau': { ko: '코카서스', en: 'Caucasus', zh: '高加索', 'zh-TW': '高加索', ja: 'コーカサス', ru: 'Кавказ', es: 'Cáucaso', vi: 'Caucasus', th: 'คอเคซัส', id: 'Kaukasus', fr: 'Caucase', ar: 'القوقاز', hi: 'कॉकेशस' },
    'w.ca': { ko: '중앙아시아', en: 'Central Asia', zh: '中亚', 'zh-TW': '中亞', ja: '中央アジア', ru: 'Центральная Азия', es: 'Asia Central', vi: 'Trung Á', th: 'เอเชียกลาง', id: 'Asia Tengah', fr: 'Asie centrale', ar: 'آسيا الوسطى', hi: 'मध्य एशिया' },
    'w.us': { ko: '미주', en: 'Americas', zh: '美洲', 'zh-TW': '美洲', ja: '米州', ru: 'Америка', es: 'América', vi: 'Châu Mỹ', th: 'อเมริกา', id: 'Amerika', fr: 'Amériques', ar: 'الأمريكتان', hi: 'अमेरिका' },
    'w.oce': { ko: '대양주', en: 'Oceania', zh: '大洋洲', 'zh-TW': '大洋洲', ja: 'オセアニア', ru: 'Океания', es: 'Oceanía', vi: 'Châu Đại Dương', th: 'โอเชียเนีย', id: 'Oseania', fr: 'Océanie', ar: 'أوقيانوسيا', hi: 'ओशिनिया' },
    'w.afr': { ko: '아프리카', en: 'Africa', zh: '非洲', 'zh-TW': '非洲', ja: 'アフリカ', ru: 'Африка', es: 'África', vi: 'Châu Phi', th: 'แอฟริกา', id: 'Afrika', fr: 'Afrique', ar: 'أفريقيا', hi: 'अफ्रीका' },
    'm.close': { ko: '닫기', en: 'Close', zh: '关闭', 'zh-TW': '關閉', ja: '閉じる', ru: 'Закрыть', es: 'Cerrar', vi: 'Đóng', th: 'ปิด', id: 'Tutup', fr: 'Fermer', ar: 'إغلاق', hi: 'बंद करें' },
    'm.link': { ko: '사이트에서 이어서 보기', en: 'Continue on the site', zh: '在网站上继续', 'zh-TW': '在網站上繼續', ja: 'サイトで続きを見る', ru: 'Продолжить на сайте', es: 'Continuar en el sitio', vi: 'Xem tiếp trên trang', th: 'ดูต่อบนเว็บไซต์', id: 'Lanjut di situs', fr: 'Continuer sur le site', ar: 'المتابعة على الموقع', hi: 'साइट पर जारी रखें' },
    'spots.all': { ko: '전체 추천', en: 'All picks', zh: '全部推荐', 'zh-TW': '全部推薦', ja: 'すべての提案', ru: 'Все подборки', es: 'Todas', vi: 'Tất cả gợi ý', th: 'ทั้งหมด', id: 'Semua pilihan', fr: 'Toutes', ar: 'كل الاختيارات', hi: 'सभी सुझाव' },

    /* 2026-12-17 — AI 통역 · AI 맞춤 설계 (pp-tools.js 와 같은 이름) */
    'tool.tr': { ko: 'AI 통역', en: 'AI interpreter', zh: 'AI 翻译', 'zh-TW': 'AI 翻譯', ja: 'AI 通訳', ru: 'AI-переводчик', es: 'Intérprete IA', vi: 'Phiên dịch AI', th: 'ล่าม AI', id: 'Penerjemah AI', fr: 'Interprète IA', de: 'KI-Dolmetscher', ar: 'مترجم ذكي', hi: 'AI दुभाषिया' },
    'tool.tr.sub': { ko: '18문장 · 듣기 · 크게 보기', en: '18 phrases · listen · show big' },
    'tool.pl': { ko: 'AI 맞춤 설계', en: 'AI trip design', zh: 'AI 定制行程', 'zh-TW': 'AI 訂製行程', ja: 'AI オーダーメイド', ru: 'AI-подбор', es: 'Diseño IA', vi: 'Thiết kế AI', th: 'ออกแบบทริป AI', id: 'Desain AI', fr: 'Voyage IA', de: 'KI-Reise', ar: 'تصميم ذكي', hi: 'AI यात्रा' },
    'tool.pl.sub': { ko: '도시·기간·스타일로 일정', en: 'city · length · style' },
    'bn.title': { ko: 'AI 맞춤 설계', en: 'AI trip design', zh: 'AI 定制行程', 'zh-TW': 'AI 訂製行程', ja: 'AI オーダーメイド', ru: 'AI-подбор тура', es: 'Diseño IA', vi: 'Thiết kế AI', th: 'ออกแบบทริป AI', id: 'Desain AI', fr: 'Voyage IA', de: 'KI-Reise', ar: 'تصميم ذكي', hi: 'AI यात्रा' },
    'bn.kicker': { ko: 'AI 원스톱 설계·견적', en: 'One-stop design & quote', zh: '一站式设计与报价', 'zh-TW': '一站式設計與報價', ja: 'ワンストップ設計・見積', ru: 'Дизайн и расчёт', es: 'Diseño y cotización', vi: 'Thiết kế & báo giá', th: 'ออกแบบและเสนอราคา', id: 'Desain & penawaran', fr: 'Design et devis', de: 'Planung & Angebot', ar: 'تصميم وتسعير', hi: 'डिज़ाइन और कोटेशन' },
    'bn.sub': { ko: '도시·기간·스타일만 고르면 일자별 일정과 상품을 함께 짜 드립니다.', en: 'Pick a city, length and style — we build a day-by-day plan with products.' },
    'bn.cta': { ko: '설계 열기', en: 'Open', zh: '打开', 'zh-TW': '開啟', ja: '開く', ru: 'Открыть', es: 'Abrir', vi: 'Mở', th: 'เปิด', id: 'Buka', fr: 'Ouvrir', de: 'Öffnen', ar: 'افتح', hi: 'खोलें' }
  };

  /* 타일 이름 — 15개 국어 */
  var TILE_L = {
    ai: { ko: 'AI 통역', en: 'AI interpreter', zh: 'AI 翻译', 'zh-TW': 'AI 翻譯', ja: 'AI 通訳', ru: 'AI-переводчик', es: 'Intérprete IA', vi: 'Phiên dịch AI', th: 'ล่าม AI', id: 'Penerjemah AI', fr: 'Interprète IA', ar: 'مترجم ذكي', hi: 'AI दुभाषिया' },
    lens: { ko: '메뉴판 렌즈', en: 'Menu lens', zh: '菜单镜头', 'zh-TW': '菜單鏡頭', ja: 'メニューレンズ', ru: 'Перевод меню', es: 'Lente de menús', vi: 'Ống kính menu', th: 'เลนส์เมนู', id: 'Lensa menu', fr: 'Traduction de menu', ar: 'ترجمة القائمة', hi: 'मेन्यू लेंस' },
    esim: { ko: 'eSIM', en: 'eSIM', zh: 'eSIM', 'zh-TW': 'eSIM', ja: 'eSIM', ru: 'eSIM', es: 'eSIM', vi: 'eSIM', th: 'eSIM', id: 'eSIM', fr: 'eSIM', ar: 'eSIM', hi: 'eSIM' },
    tm: { ko: 'T-money·AREX', en: 'T-money · AREX', zh: 'T-money·机场铁路', 'zh-TW': 'T-money·機場鐵路', ja: 'T-money・AREX', ru: 'T-money · AREX', es: 'T-money · AREX', vi: 'T-money · AREX', th: 'T-money · AREX', id: 'T-money · AREX', fr: 'T-money · AREX', ar: 'T-money · AREX', hi: 'T-money · AREX' },
    plan: { ko: 'AI 맞춤 설계', en: 'AI design', zh: 'AI 定制', 'zh-TW': 'AI 訂製', ja: 'AI 設計', ru: 'AI-подбор', es: 'Diseño IA', vi: 'Thiết kế AI', th: 'ออกแบบ AI', id: 'Desain AI', fr: 'Voyage IA', de: 'KI-Plan', ar: 'تصميم ذكي', hi: 'AI यात्रा' },
    dlv: { ko: '배달', en: 'Delivery', zh: '外卖', 'zh-TW': '外送', ja: 'デリバリー', ru: 'Доставка', es: 'Entrega', vi: 'Giao hàng', th: 'เดลิเวอรี', id: 'Antar', fr: 'Livraison', ar: 'توصيل', hi: 'डिलीवरी' },
    tax: { ko: '텍스리펀', en: 'Tax refund', zh: '退税', 'zh-TW': '退稅', ja: '免税還付', ru: 'Tax free', es: 'Devolución de IVA', vi: 'Hoàn thuế', th: 'คืนภาษี', id: 'Pengembalian pajak', fr: 'Détaxe', ar: 'استرداد الضريبة', hi: 'टैक्स रिफंड' },
    ktx: { ko: 'KTX·기차', en: 'KTX & rail', zh: 'KTX·火车', 'zh-TW': 'KTX·火車', ja: 'KTX・鉄道', ru: 'KTX и поезда', es: 'KTX y tren', vi: 'KTX & tàu', th: 'KTX และรถไฟ', id: 'KTX & kereta', fr: 'KTX et train', ar: 'KTX والقطار', hi: 'KTX और ट्रेन' },
    qt: { ko: '단체 견적', en: 'Group quote', zh: '团体报价', 'zh-TW': '團體報價', ja: '団体見積', ru: 'Групповая смета', es: 'Presupuesto de grupo', vi: 'Báo giá đoàn', th: 'ใบเสนอราคาหมู่คณะ', id: 'Penawaran grup', fr: 'Devis groupe', ar: 'عرض سعر للمجموعة', hi: 'समूह कोटेशन' },
    sos: { ko: '1330 SOS', en: '1330 SOS', zh: '1330 求助', 'zh-TW': '1330 求助', ja: '1330 SOS', ru: '1330 SOS', es: '1330 SOS', vi: '1330 SOS', th: '1330 SOS', id: '1330 SOS', fr: '1330 SOS', ar: '1330 SOS', hi: '1330 SOS' }
  };

  /* 타일 안내문 — 한/영 */
  var TILE_B = {
    ai: { ko: 'Mtalk에서 15개 국어로 바로 통역합니다. 여행 중 매장·택시에서 화면을 보여 주세요.', en: 'Live two-way interpretation in 13 languages in Mtalk. Show the screen in a shop or a taxi.' },
    lens: { ko: '메뉴판·표지판을 사진으로 찍으면 번역해 줍니다. 시장·식당에서 특히 편합니다.', en: 'Photograph a menu or sign and it is translated. Handy at markets and small restaurants.' },
    esim: { ko: '도착 전에 eSIM을 설치하면 공항에서 바로 데이터를 씁니다. 한국 번호는 필요 없습니다.', en: 'Install an eSIM before landing and you have data at the airport — no Korean number needed.' },
    tm: { ko: 'T-money는 편의점에서 사서 충전하고 버스·지하철·택시에 씁니다. 공항철도 AREX는 인천공항 → 서울역 43분입니다.', en: 'Buy and top up a T-money card at any convenience store for buses, subway and taxis. AREX runs Incheon Airport to Seoul Station in 43 minutes.' },
    dlv: { ko: '한국 번호가 없어도 채팅으로 주문할 수 있습니다. 채널에서 메뉴를 고르면 담당자가 연결해 드립니다.', en: 'Order by chat without a Korean phone number — pick from the channel menu and our staff connect you.' },
    tax: { ko: '여권만 있으면 매장에서 즉시 환급(1회 100만 원 이하)을 받거나, 공항에서 QR로 신청합니다.', en: 'With your passport you can get an instant refund in store (up to ₩1,000,000 per sale) or claim by QR at the airport.' },
    ktx: { ko: '서울 → 부산 2시간 40분. 코레일 앱이나 역 창구에서 여권으로 발권합니다.', en: 'Seoul to Busan in 2 h 40 min. Book on the Korail app or at the station counter with your passport.' },
    sos: { ko: '1330은 24시간 관광 통역·안내입니다. 급하면 119(구급·소방), 112(경찰)로 바로 연락합니다.', en: '1330 is 24-hour tourist help and interpretation. In an emergency call 119 (ambulance, fire) or 112 (police).' },
    qt: { ko: '단체·워크숍 인원을 고르면 45인승 차량 대수까지 계산해 견적서로 바로 뽑아 드립니다.', en: 'Pick the group size and we work out the 45-seat coaches and print the quote.' },
    plan: { ko: '도시·기간·스타일을 고르면 일자별 일정과 실제 상품을 함께 짜 드립니다. 담아 두면 상담으로 이어집니다.', en: 'Choose a city, length and style and we build a day-by-day plan with real products. Save it and it goes to consultation.' }
  };

  /* ---- 국내(인바운드) 권역별 추천 스팟 -------------------------------- */
  /* 사진은 두 사이트에 이미 있는 국내 사진만 씁니다. */
  var K_SPOT = {
    all: [
      { ph: 'images/dom-jeju-signature.webp', n: { ko: '제주', en: 'Jeju Island' }, tag: { ko: '화산섬 · 1시간 05분 비행', en: 'Volcano island · 1 h 05 flight' } },
      { ph: 'images/dom-seoul-day.webp', n: { ko: '경복궁', en: 'Gyeongbokgung' }, tag: { ko: '한복 입으면 무료입장', en: 'Free entry in hanbok' } },
      { ph: 'images/dom-busan.webp', n: { ko: '부산', en: 'Busan' }, tag: { ko: '해변 · KTX 2시간 40분', en: 'Beaches · 2 h 40 by KTX' } },
      { ph: '', n: { ko: '성수동', en: 'Seongsu-dong' }, tag: { ko: '공장을 고친 카페 거리', en: 'Cafés in old shoe factories' } },
      { ph: '', n: { ko: '북촌한옥마을', en: 'Bukchon Hanok Village' }, tag: { ko: '600년 한옥 골목', en: '600-year-old hanok alleys' } },
      { ph: '', n: { ko: '명동', en: 'Myeongdong' }, tag: { ko: '쇼핑 · 즉시 세금환급', en: 'Shopping · instant tax refund' } },
      { ph: '', n: { ko: '홍대', en: 'Hongdae' }, tag: { ko: '공연 · 야시장 · 심야 카페', en: 'Busking, night market, late cafés' } }
    ],
    zh: [
      { ph: '', n: { ko: '명동', en: 'Myeongdong' }, tag: { ko: '면세점 · 화장품 · 환전', en: 'Duty free · beauty · money change' } },
      { ph: '', n: { ko: '성수동', en: 'Seongsu-dong' }, tag: { ko: '카페 · 편집숍 · 사진', en: 'Cafés, select shops, photos' } },
      { ph: 'images/dom-seoul-day.webp', n: { ko: '경복궁', en: 'Gyeongbokgung' }, tag: { ko: '한복 입으면 무료입장', en: 'Free entry in hanbok' } },
      { ph: '', n: { ko: '신세계·롯데 면세점', en: 'Shinsegae · Lotte duty free' }, tag: { ko: '여권으로 즉시 환급', en: 'Instant refund with passport' } },
      { ph: '', n: { ko: '홍대', en: 'Hongdae' }, tag: { ko: '심야 쇼핑 · 길거리 음식', en: 'Late shopping · street food' } }
    ],
    sea: [
      { ph: 'images/dom-gangneung.webp', n: { ko: '에버랜드', en: 'Everland' }, tag: { ko: '테마파크 · 겨울 눈썰매', en: 'Theme park · winter sledding' } },
      { ph: '', n: { ko: '남이섬', en: 'Nami Island' }, tag: { ko: '겨울 눈길 · 드라마 촬영지', en: 'Snow lanes · drama locations' } },
      { ph: '', n: { ko: '이태원', en: 'Itaewon' }, tag: { ko: '할랄 식당 · 모스크', en: 'Halal restaurants · mosque' } },
      { ph: '', n: { ko: '홍대', en: 'Hongdae' }, tag: { ko: '길거리 공연 · 야시장', en: 'Busking · night market' } },
      { ph: 'images/dom-ski-yongpyong.webp', n: { ko: '용평·비발디파크', en: 'Yongpyong · Vivaldi Park' }, tag: { ko: '겨울 스키 · 눈 체험', en: 'Ski and snow fun' } }
    ],
    jp: [
      { ph: '', n: { ko: '성수동', en: 'Seongsu-dong' }, tag: { ko: '오래된 공장을 고친 카페', en: 'Cafés in renovated factories' } },
      { ph: '', n: { ko: '광장시장', en: 'Gwangjang Market' }, tag: { ko: '빈대떡 · 육회 · 미식', en: 'Mung-bean pancakes, beef tartare' } },
      { ph: '', n: { ko: '북촌한옥마을', en: 'Bukchon Hanok Village' }, tag: { ko: '한복 대여 · 골목 산책', en: 'Hanbok rental · alley walks' } },
      { ph: '', n: { ko: '익선동', en: 'Ikseon-dong' }, tag: { ko: '한옥을 고친 바·카페', en: 'Hanok bars and cafés' } },
      { ph: '', n: { ko: '홍대', en: 'Hongdae' }, tag: { ko: '라이브 · 편집숍', en: 'Live music · select shops' } }
    ],
    eu: [
      { ph: 'images/dom-seoul-day.webp', n: { ko: 'DMZ', en: 'DMZ' }, tag: { ko: '분단의 현장 · 안보 투어', en: 'The divided peninsula' } },
      { ph: '', n: { ko: '북촌한옥마을', en: 'Bukchon Hanok Village' }, tag: { ko: '600년 한옥 골목', en: '600-year-old hanok alleys' } },
      { ph: '', n: { ko: '템플스테이', en: 'Temple stay' }, tag: { ko: '사찰에서 하룻밤', en: 'A night at a mountain temple' } },
      { ph: '', n: { ko: '남산 N서울타워', en: 'Namsan Seoul Tower' }, tag: { ko: '서울 야경', en: 'Seoul at night' } },
      { ph: 'images/dom-busan.webp', n: { ko: '부산', en: 'Busan' }, tag: { ko: '해변 · 자갈치시장', en: 'Beaches · Jagalchi market' } }
    ],
    ru: [
      { ph: '', n: { ko: '홍대·K-pop 성지', en: 'Hongdae · K-pop spots' }, tag: { ko: '댄스 · 노래방 · 굿즈', en: 'Dance, karaoke, goods' } },
      { ph: '', n: { ko: '성수동', en: 'Seongsu-dong' }, tag: { ko: 'K-컬처 카페 · 팝업', en: 'K-culture cafés and pop-ups' } },
      { ph: 'images/dom-busan.webp', n: { ko: '부산', en: 'Busan' }, tag: { ko: '바다 · 온천', en: 'Sea and hot springs' } },
      { ph: 'images/dom-gyeongju.webp', n: { ko: '경주', en: 'Gyeongju' }, tag: { ko: '천년 고도 · 야경', en: 'Thousand-year capital' } },
      { ph: '', n: { ko: '아침고요수목원', en: 'Garden of Morning Calm' }, tag: { ko: '정원 · 사진', en: 'Gardens and photos' } }
    ],
    latam: [
      { ph: '', n: { ko: '명동', en: 'Myeongdong' }, tag: { ko: '쇼핑 · 길거리 음식', en: 'Shopping · street food' } },
      { ph: '', n: { ko: '남산 N서울타워', en: 'Namsan Seoul Tower' }, tag: { ko: '서울 야경', en: 'Seoul at night' } },
      { ph: '', n: { ko: '한강공원', en: 'Hangang Park' }, tag: { ko: '치맥 · 피크닉', en: 'Chicken and beer by the river' } },
      { ph: '', n: { ko: '홍대', en: 'Hongdae' }, tag: { ko: '야시장 · 공연', en: 'Night market · gigs' } },
      { ph: 'images/dom-seoul-day.webp', n: { ko: '경복궁', en: 'Gyeongbokgung' }, tag: { ko: '한복 입으면 무료입장', en: 'Free entry in hanbok' } }
    ]
  };

  /* ---- 해외(아웃바운드) 나라별 패스 ------------------------------------ */
  var W = {
    japan: {
      chips: 'japan', cur: ['JPY', 'USD'],
      apps: [
        ['🚃', 'Suica · PASMO', '교통카드 — 편의점·택시도 결제', 'Transit IC card, also for shops and taxis'],
        ['🗺', 'Google Maps', '전철 환승·도보 길찾기', 'Transit routing and walking'],
        ['🧭', 'Japan Transit', '환승 시간·요금 비교', 'Transfer times and fares'],
        ['🚨', 'NERV', '지진·긴급 알림', 'Earthquake and emergency alerts'],
        ['💬', 'LINE', '숙소·가이드 연락', 'Contact with hotels and guides']
      ],
      spots: [
        ['도쿄 시부야', 'Shibuya, Tokyo', '스크램블 교차로·야경', 'Scramble crossing at night'],
        ['하코네 온천', 'Hakone onsen', '노천탕에서 후지산', 'Open-air bath with Mt Fuji'],
        ['아사쿠사', 'Asakusa', '센소지·전통 상점가', 'Senso-ji and old shops'],
        ['시부야 스카이', 'Shibuya Sky', '도쿄를 내려다보는 전망대', 'Rooftop view over Tokyo'],
        ['가마쿠라', 'Kamakura', '바다·대불·전철 1시간', 'Sea, Great Buddha, 1 h by train']
      ],
      tip: { badge: 'none', title: { ko: '일본 매너 · 팁 없음', en: 'Japan etiquette · no tipping' },
        body: { ko: '일본은 팁을 주지 않습니다. 거스름돈은 그대로 받고, 봉사료도 없습니다.', en: 'No tipping in Japan — take the change as it is given and there is no service charge.' },
        list: [{ ko: '전철 안에서는 통화를 삼가고, 줄은 한 줄로 서 주세요.', en: 'Keep calls off on trains and queue in a single line.' },
               { ko: '젓가락을 밥에 세우거나 그릇 위에 걸치지 않습니다.', en: 'Never stand chopsticks in rice or lay them across a bowl.' },
               { ko: '온천은 씻은 뒤에 들어가고, 수건은 물에 담그지 않습니다.', en: 'Wash before entering an onsen; keep the towel out of the water.' }] }
    },
    china: {
      chips: 'china', cur: ['CNY', 'USD'],
      apps: [
        ['💙', 'Alipay', 'QR 결제·택시·기차 예매', 'QR pay, taxis, rail tickets'],
        ['💚', 'WeChat Pay', '결제·연락·미니프로그램', 'Pay, chat and mini-programs'],
        ['🗺', '高德地圖 Amap', '중국 정밀 지도·실시간 버스', 'Accurate maps and live buses'],
        ['🍜', '大眾點評 Dianping', '식당 평점·대기 예약', 'Restaurant ratings and queues'],
        ['🚄', '12306', '중국 철도 공식 예매', 'Official rail booking'],
        ['🛡', 'Visa-free entry', '2026.12.1 발표 — 2028.12.31까지 연장(30일)', 'Visa-free to 31 Dec 2028 (30 days)']
      ],
      spots: [
        ['상하이 와이탄', 'The Bund, Shanghai', '야경·식민지 시대 건축', 'Night views and old facades'],
        ['구이저우 황궈수', 'Huangguoshu, Guizhou', '동양 최대 폭포', 'One of Asia’s great waterfalls'],
        ['항저우 시후', 'West Lake, Hangzhou', '호수 산책·차밭', 'Lake walks and tea fields'],
        ['양저우 슬림호', 'Slender West Lake', '정원·야경', 'Gardens and evening lights'],
        ['베이징 자금성', 'Forbidden City', '600년 황궁', 'Six centuries of emperors']
      ],
      tip: { badge: 'none', title: { ko: '중국 매너 · 팁 없음', en: 'China etiquette · no tipping' },
        body: { ko: '중국은 팁이 없습니다. 계산서에 봉사료가 붙는 곳도 드뭅니다. 결제는 QR이 기본입니다.', en: 'No tipping in China and service charges are rare. QR payment is the default.' },
        list: [{ ko: '가게에서 QR을 찍거나, 계산대에서 결제 코드를 보여 주세요.', en: 'Scan the shop QR or show your payment code at the till.' },
               { ko: '기차·입장권은 여권 실명으로 예매합니다.', en: 'Rail and attraction tickets are booked under your passport name.' },
               { ko: '무비자 입국은 관광·친지·경유·교류 목적 30일까지입니다.', en: 'Visa-free entry covers tourism, family, transit and exchange visits up to 30 days.' }] }
    },
    vietnam: {
      chips: 'vietnam', cur: ['VND', 'USD'],
      apps: [
        ['🚗', 'Grab', '택시·오토바이·음식 배달', 'Car, bike and food delivery'],
        ['🗺', 'Google Maps', '길찾기·리뷰', 'Routes and reviews'],
        ['💬', 'Zalo', '현지인 연락·숙소 소통', 'Local messaging'],
        ['📶', 'eSIM · SIM', '공항에서 즉시 개통', 'Activate at the airport'],
        ['💵', 'Money change', 'USD → VND, 시내 금은방이 공항보다 낫습니다', 'Change USD in town, better than the airport']
      ],
      spots: [
        ['다낭 미케비치', 'My Khe Beach, Da Nang', '새벽 해수욕·해산물', 'Dawn swims and seafood'],
        ['호이안 올드타운', 'Hoi An Old Town', '등불 골목·야시장', 'Lantern lanes and night market'],
        ['바나힐 골든브리지', 'Ba Na Hills', '케이블카·손 다리', 'Cable car and Golden Bridge'],
        ['하노이 36거리', 'Hanoi Old Quarter', '쌀국수·커피', 'Pho and egg coffee'],
        ['푸꾸옥', 'Phu Quoc', '긴 해변·선셋', 'Long beaches and sunsets']
      ],
      tip: { badge: 'some', title: { ko: '베트남 매너 · 소액 팁', en: 'Vietnam etiquette · small tips' },
        body: { ko: '식당은 팁이 없지만, 가이드·기사·마사지에는 소액 팁을 줍니다.', en: 'Restaurants do not expect tips; guides, drivers and massages take a small one.' },
        list: [{ ko: '가이드·기사 하루 3~5달러 정도가 일반적입니다.', en: 'Around USD 3–5 a day for guides and drivers.' },
               { ko: '마사지·스파는 5~10%를 더합니다.', en: 'Add 5–10% at a massage or spa.' },
               { ko: '시장에서는 흥정이 보통입니다.', en: 'Bargaining is normal in markets.' }] }
    },
    thailand: {
      chips: 'thailand', cur: ['THB', 'USD'],
      apps: [
        ['🚗', 'Grab · Bolt', '택시·오토바이 호출', 'Cars and motorbike taxis'],
        ['🚇', 'BTS · MRT', '방콕 도심 이동', 'Bangkok city rail'],
        ['🗺', 'Google Maps', '길찾기·영업시간', 'Routes and hours'],
        ['💬', 'LINE', '숙소·가이드 연락', 'Hotels and guides'],
        ['📶', 'eSIM · SIM', '공항·편의점 개통', 'Airport or convenience store']
      ],
      spots: [
        ['방콕 왓아룬', 'Wat Arun, Bangkok', '새벽 사원·차오프라야', 'Temple at dawn on the river'],
        ['짜뚜짝 시장', 'Chatuchak Market', '주말 시장·공예', 'Weekend market'],
        ['파타야', 'Pattaya', '해변·야시장', 'Beach and night market'],
        ['치앙마이', 'Chiang Mai', '올드시티·사원', 'Old city temples'],
        ['푸켓', 'Phuket', '섬·스노클링', 'Islands and snorkelling']
      ],
      tip: { badge: 'some', title: { ko: '태국 매너 · 소액 팁', en: 'Thailand etiquette · small tips' },
        body: { ko: '서비스차지 10%가 붙는 식당은 팁이 필요 없습니다. 마사지·택시는 잔돈을 남기는 정도가 보통입니다.', en: 'Restaurants with a 10% service charge need no tip; at a massage or in a taxi, leaving the change is usual.' },
        list: [{ ko: '마사지 50~100밧, 호텔 포터 20~50밧.', en: 'THB 50–100 for massage, THB 20–50 for a porter.' },
               { ko: '사원에서는 어깨·무릎을 가리는 옷을 입습니다.', en: 'Cover shoulders and knees at temples.' },
               { ko: '왕실·불상은 존중해야 합니다.', en: 'Show respect to the monarchy and Buddha images.' }] }
    },
    taiwan: {
      chips: 'taiwan', cur: ['TWD', 'USD'],
      apps: [
        ['🎫', 'EasyCard 悠遊卡', '지하철·편의점·자전거', 'Metro, shops and bikes'],
        ['🚄', 'THSR', '타이베이 → 가오슝 1시간 30분', 'Taipei to Kaohsiung in 1 h 30'],
        ['🗺', 'Google Maps', '길찾기·야시장', 'Routes and night markets'],
        ['🚲', 'YouBike', '도심 자전거 대여', 'City bike share']
      ],
      spots: [
        ['타이베이 101', 'Taipei 101', '전망대·야경', 'Observation deck at night'],
        ['스린 야시장', 'Shilin Night Market', '야시장·치킨', 'Night market food'],
        ['지우펀', 'Jiufen', '산성 골목·홍등', 'Hillside lanes and lanterns'],
        ['가오슝', 'Kaohsiung', '항구·러브강', 'Harbour and Love River']
      ],
      tip: { badge: 'none', title: { ko: '대만 매너 · 팁 없음', en: 'Taiwan etiquette · no tipping' },
        body: { ko: '대만은 팁이 없습니다. 식당 봉사료는 계산서에 포함되어 있고, 택시도 잔돈만 받습니다.', en: 'No tipping in Taiwan — service is in the bill and taxis just take the fare.' },
        list: [{ ko: '지하철 안에서는 음료·식사가 금지입니다.', en: 'No food or drink on the metro.' },
               { ko: '편의점·야시장은 현금과 카드가 모두 됩니다.', en: 'Convenience stores and night markets take cash and cards.' },
               { ko: '에스컬레이터는 오른쪽에 서 주세요.', en: 'Stand on the right of the escalator.' }] }
    },
    europe: {
      chips: 'europe', cur: ['EUR', 'GBP', 'CHF'],
      apps: [
        ['🚄', 'Rail Europe', '국가 간 기차 예매', 'Cross-border rail'],
        ['🚇', 'Citymapper', '도시 교통 실시간', 'Live city transport'],
        ['🗺', 'Google Maps', '도보·대중교통', 'Walking and transit'],
        ['💳', 'Wise · Revolut', '환전 수수료 낮은 카드', 'Low-fee travel cards'],
        ['🧾', 'Tax refund', '비EU 거주자 부가세 환급', 'VAT refund for non-EU visitors']
      ],
      spots: [
        ['파리 에펠탑', 'Eiffel Tower, Paris', '야경·세느강', 'Night lights on the Seine'],
        ['바르셀로나 사그라다', 'Sagrada Família', '가우디 성당', 'Gaudí’s basilica'],
        ['프라하 구시가지', 'Prague Old Town', '광장·천문시계', 'Square and astronomical clock'],
        ['비엔나', 'Vienna', '궁전·카페', 'Palaces and coffee houses'],
        ['로마', 'Rome', '콜로세움·바티칸', 'Colosseum and the Vatican']
      ],
      tip: { badge: 'some', title: { ko: '유럽 매너 · 서비스차지', en: 'Europe · service charge' },
        body: { ko: '식당 계산서에 봉사료(servizio·service)가 포함된 경우가 많습니다. 포함이 아니면 5~10%를 더합니다.', en: 'Many bills already include service. When it is not included, add 5–10%.' },
        list: [{ ko: '카드로 계산할 때 팁을 따로 물어보는 경우가 있습니다.', en: 'Card machines often ask if you want to add a tip.' },
               { ko: '지하철·관광지에서 소매치기를 조심하세요.', en: 'Watch for pickpockets on the metro and at sights.' },
               { ko: '텍스리펀은 여권과 영수증이 필요합니다.', en: 'Tax refunds need your passport and receipts.' }] }
    },
    caucasus: {
      chips: 'caucasus', cur: ['GEL', 'AMD', 'USD'],
      apps: [
        ['🚕', 'Yandex Go', '택시 호출(조지아·아제르바이잔)', 'Taxi app in Georgia and Azerbaijan'],
        ['🗺', 'Google Maps', '도심·성지 이동', 'City and monastery routes'],
        ['📶', 'Local SIM', '공항 개통 · 데이터 중심', 'Airport SIM, data first'],
        ['⛰', 'Mountain tours', '4WD·가이드가 필요한 구간', '4WD and guide sections']
      ],
      spots: [
        ['트빌리시 구시가', 'Tbilisi Old Town', '온천·성당·골목', 'Baths, churches, lanes'],
        ['카즈베기', 'Kazbegi', '게르게티 성삼위 교회', 'Gergeti Trinity Church'],
        ['예레반 아라랏', 'Yerevan · Ararat', '노아의 방주가 머문 산', 'The mountain of the ark'],
        ['바쿠 구시가', 'Baku Old City', '메이든 타워·성곽', 'Maiden Tower and walls'],
        ['세반 호수', 'Lake Sevan', '고산 호수·수도원', 'High lake and monastery']
      ],
      tip: { badge: 'none', title: { ko: '코카서스 매너 · 팁', en: 'Caucasus etiquette · tips' },
        body: { ko: '조지아는 봉사료가 포함된 곳이 많고, 아르메니아·아제르바이잔은 소액 팁이 일반적입니다.', en: 'In Georgia service is often included; in Armenia and Azerbaijan a small tip is usual.' },
        list: [{ ko: '가이드·기사 하루 5~10달러가 무난합니다.', en: 'USD 5–10 a day for guides and drivers.' },
               { ko: '술자리에서 건배를 권하면 잔을 들어 응합니다.', en: 'Join the toast when invited.' },
               { ko: '사원·수도원에서는 긴 바지·스카프를 준비하세요.', en: 'Bring long trousers and a scarf for monasteries.' }] }
    },
    centralasia: {
      chips: 'centralasia', cur: ['KZT', 'UZS', 'KGS'],
      apps: [
        ['🚕', 'Yandex Go', '택시 호출(알마티·타슈켄트)', 'Taxi app in Almaty and Tashkent'],
        ['🗺', '2GIS', '중앙아시아 정밀 지도', 'Detailed regional maps'],
        ['📶', 'Local SIM', '공항 개통 · 데이터 중심', 'Airport SIM'],
        ['⛰', 'Altitude & onsen', '해발 2,000m 이상 일정은 여유 있게', 'Allow time above 2,000 m']
      ],
      spots: [
        ['알마티', 'Almaty', '산·케이블카·시장', 'Mountains, cable car, market'],
        ['사마르칸트', 'Samarkand', '레기스탄 광장', 'Registan Square'],
        ['부하라', 'Bukhara', '실크로드 구시가', 'Silk Road old town'],
        ['타슈켄트', 'Tashkent', '지하철·차이하나', 'Metro and tea houses']
      ],
      tip: { badge: 'some', title: { ko: '중앙아시아 매너 · 소액 팁', en: 'Central Asia · small tips' },
        body: { ko: '식당 봉사료는 대개 없고, 가이드·기사에게 소액 팁을 줍니다.', en: 'Service is rarely charged; guides and drivers get a small tip.' },
        list: [{ ko: '가이드·기사 하루 5~10달러 정도가 무난합니다.', en: 'USD 5–10 a day for guides and drivers.' },
               { ko: '차이하나(찻집)에서는 차를 먼저 권합니다.', en: 'Tea is poured first at a chaikhana.' },
               { ko: '사원·모스크에서 여성은 머리를 가립니다.', en: 'Women cover their heads in mosques.' }] }
    },
    america: {
      chips: 'america', cur: ['USD', 'CAD'],
      apps: [
        ['🛂', 'ESTA', '입국 전 온라인 신청(2년 유효)', 'Online entry permit, valid 2 years'],
        ['🗺', 'Google Maps', '차량·대중교통', 'Driving and transit'],
        ['🚕', 'Uber · Lyft', '도시 이동', 'City rides'],
        ['📶', 'eSIM', '도착 즉시 개통', 'Data on arrival'],
        ['🚗', '렌터카', '국제 면허증 권장', 'International permit advised']
      ],
      spots: [
        ['그랜드캐니언', 'Grand Canyon', '사우스림 일몰', 'Sunset on the South Rim'],
        ['라스베이거스', 'Las Vegas', '스트립·쇼', 'The Strip and shows'],
        ['로스앤젤레스', 'Los Angeles', '할리우드·해변', 'Hollywood and beaches'],
        ['뉴욕', 'New York', '타임스스퀘어·센트럴파크', 'Times Square and Central Park'],
        ['샌프란시스코', 'San Francisco', '금문교·피어39', 'Golden Gate and Pier 39']
      ],
      tip: { badge: 'need', title: { ko: '미주 매너 · 팁 15~20%', en: 'Americas · tip 15–20%' },
        body: { ko: '팁은 사실상 필수입니다. 세일즈택스(주별 부가세)는 표시 가격에 없어서 계산서에서 더 붙습니다.', en: 'Tipping is expected. Sales tax is added at the till, so the bill is higher than the shelf price.' },
        list: [{ ko: '식당 15~20%, 바 1잔당 1~2달러.', en: '15–20% in restaurants, USD 1–2 per drink at a bar.' },
               { ko: '호텔 하우스키핑 하루 2~5달러, 포터 1~2달러.', en: 'USD 2–5 a day for housekeeping, 1–2 per bag.' },
               { ko: '택시·우버는 10~15%를 앱에서 더합니다.', en: 'Add 10–15% in a taxi or on Uber.' }] }
    },
    oceania: {
      chips: 'oceania', cur: ['AUD', 'NZD', 'USD'],
      apps: [
        ['🎫', 'Opal · Myki', '시드니·멜버른 교통카드', 'Sydney and Melbourne transit cards'],
        ['🗺', 'Google Maps', '대중교통·드라이브', 'Transit and drives'],
        ['🚕', 'Uber · DiDi', '도시 이동', 'City rides'],
        ['📶', 'eSIM', '도착 즉시 개통', 'Data on arrival'],
        ['🏖', 'UV index', '한낮 자외선 매우 높음', 'UV is extreme at midday']
      ],
      spots: [
        ['시드니 오페라하우스', 'Sydney Opera House', '하버 브리지·야경', 'Harbour Bridge views'],
        ['본다이 비치', 'Bondi Beach', '해변 산책로', 'Coastal walk'],
        ['골드코스트', 'Gold Coast', '서퍼스파라다이스', 'Surfers Paradise'],
        ['블루마운틴', 'Blue Mountains', '삼자매봉·트레킹', 'Three Sisters and trails'],
        ['멜버른', 'Melbourne', '골목 카페·스트리트아트', 'Laneway cafés and street art']
      ],
      tip: { badge: 'none', title: { ko: '대양주 매너 · 팁 없음', en: 'Oceania · no tipping' },
        body: { ko: '호주·뉴질랜드는 팁이 없습니다. 직원 급여에 서비스가 포함되어 있습니다.', en: 'No tipping in Australia or New Zealand — service is in the wage.' },
        list: [{ ko: '카페·펍에서 잔돈을 남기는 정도는 자유입니다.', en: 'Leaving change at a café or pub is optional.' },
               { ko: '자외선이 매우 강합니다. 선크림·모자를 챙기세요.', en: 'UV is extreme — sunscreen and a hat.' },
               { ko: '해변은 깃발이 꽂힌 구간에서만 수영합니다.', en: 'Swim between the flags.' }] }
    },
    africa: {
      chips: 'africa', cur: ['ZAR', 'KES', 'TZS', 'USD'],
      apps: [
        ['🚙', 'Land operator car', '사파리·이동은 랜드사 차량', 'Safari transfers by the land operator'],
        ['🗺', 'Offline maps', '전원·통신이 끊기는 구간 대비', 'For areas without signal'],
        ['🦟', 'Malaria prevention', '예방약·모기장 확인', 'Prophylaxis and nets'],
        ['💵', 'Cash', '달러 소액권 준비', 'Small US dollar notes']
      ],
      spots: [
        ['케이프타운', 'Cape Town', '테이블마운틴', 'Table Mountain'],
        ['크루거', 'Kruger', '빅5 사파리', 'Big Five safari'],
        ['세렝게티', 'Serengeti', '대이동', 'The great migration'],
        ['빅토리아폭포', 'Victoria Falls', '폭포·헬기 투어', 'Falls and helicopter flights'],
        ['나미브 사막', 'Namib Desert', '붉은 모래언덕', 'Red dunes']
      ],
      tip: { badge: 'some', title: { ko: '아프리카 매너 · 소액 팁', en: 'Africa · small tips' },
        body: { ko: '사파리 가이드·기사에게는 하루 단위 팁이 일반적입니다. 호텔 포터는 소액으로 충분합니다.', en: 'Safari guides and drivers get a daily tip; a small note is enough for a porter.' },
        list: [{ ko: '가이드 하루 10~15달러, 포터 1~2달러.', en: 'USD 10–15 a day for a guide, 1–2 for a porter.' },
               { ko: '사파리 중에는 차에서 내리지 않습니다.', en: 'Stay in the vehicle on safari.' },
               { ko: '사진 촬영 전에 사람에게 양해를 구하세요.', en: 'Ask before photographing people.' }] }
    },
    all: {
      chips: 'all', cur: ['USD', 'JPY', 'CNY', 'EUR', 'VND', 'THB', 'KZT', 'UZS'],
      apps: [
        ['🗺', 'Google Maps', '오프라인 지도 미리 저장', '오프라인 지도를 미리 저장하세요'],
        ['📶', 'eSIM', '출발 전 설치', '출발 전에 설치하면 도착 즉시 씁니다'],
        ['💳', 'Travel card', '수수료·환율 확인', '해외결제 수수료와 환율을 확인하세요'],
        ['🛂', 'Visa & entry', '비자·ESTA·무비자 기간 확인', '비자·ESTA·무비자 체류 기간을 확인하세요'],
        ['🆘', 'Consular line', '+82-2-3210-0404', '외교부 영사 콜센터 24시간'],
        ['🧾', 'Tax refund', '여권·영수증 보관', '여권과 영수증을 챙기세요']
      ],
      spots: [
        ['도쿄', 'Tokyo', '야경 · 온천 · 미식', 'City lights, onsen, food'],
        ['다낭', 'Da Nang', '해변 · 골목 · 야시장', 'Beach, old town, night market'],
        ['방콕', 'Bangkok', '왕궁 · 수상시장 · 마사지', 'Palaces, floating markets, massage'],
        ['시드니', 'Sydney', '하버 · 해변 산책', 'Harbour and coastal walks'],
        ['미서부', 'US West', '국립공원 · 사막 · 도시', 'National parks, desert, cities']
      ],
      tip: { badge: 'some', title: { ko: '나라마다 다른 팁 문화', en: 'Tipping differs by country' },
        body: { ko: '일본·중국·대만·호주는 팁이 없고, 미주는 15~20%, 유럽은 서비스차지 포함이 일반적입니다.', en: 'No tipping in Japan, China, Taiwan or Australia; 15–20% in the Americas; service charge in Europe.' },
        list: [{ ko: '나라를 고르면 그 나라 기준으로 바뀝니다.', en: 'Pick a country above and this card changes.' },
               { ko: '결제 전에 계산서의 봉사료 항목을 확인하세요.', en: 'Check the service line on the bill first.' }] }
    }
  };

  /* ---- 상태 ------------------------------------------------------------ */
  var S = {
    krAmt: 10000, krCur: 'USD',
    wAmt: {}, wCur: {},
    open: null,
    lang: 'ko'
  };
  /* 2026-12-16 — 국가×세부지역 2단계 분류 라벨 */
  Object.assign(L, {"w.sea": {"ko": "동남아", "en": "Southeast Asia", "zh": "东南亚", "zh-TW": "東南亞", "ja": "東南アジア", "ru": "Юго-Восточная Азия", "es": "Sudeste asiático", "vi": "Đông Nam Á", "th": "เอเชียตะวันออกเฉียงใต้", "id": "Asia Tenggara", "fr": "Asie du Sud-Est", "ar": "جنوب شرق آسيا", "hi": "दक्षिण-पूर्व एशिया"}, "w.russia_ca": {"ko": "러시아·중앙아", "en": "Russia & Central Asia", "zh": "俄罗斯·中亚", "zh-TW": "俄羅斯·中亞", "ja": "ロシア・中央アジア", "ru": "Россия и Центральная Азия", "es": "Rusia y Asia Central", "vi": "Nga·Trung Á", "th": "รัสเซีย·เอเชียกลาง", "id": "Rusia & Asia Tengah", "fr": "Russie et Asie centrale", "ar": "روسيا وآسيا الوسطى", "hi": "रूस और मध्य एशिया"}});
  /* ======================= PP_ENTRY_20261216 ============================
     🛂 입국신고 · QR — 해외(아웃바운드) 국가별 공식 신고서와 한국(인바운드) 입국 절차
     · 정부 공식 사이트만 넣습니다. 유료 대행·사칭 사이트는 넣지 않습니다.
     · 제출 시점·요금은 2026-12-16 확인 기준이며, 화면에도 그 사실을 적습니다.
     ==================================================================== */
  Object.assign(L, {
    'en.title': { ko: '입국신고 · QR 바로가기', en: 'Entry card & QR', zh: '入境申报 · 二维码', 'zh-TW': '入境申報 · 二維碼', ja: '入国申告・QR', ru: 'Въездная карта и QR', es: 'Tarjeta de entrada y QR', vi: 'Khai báo nhập cảnh & QR', th: 'บัตรขาเข้าและ QR', id: 'Kartu kedatangan & QR', fr: 'Carte d’arrivée et QR', ar: 'بطاقة الدخول ورمز QR', hi: 'एंट्री कार्ड और QR' },
    'en.sub': { ko: '나라를 고르면 그 나라 공식 신고서로 바로 갑니다', en: 'Straight to each country’s official form', zh: '选择国家即进入该国官方申报页', 'zh-TW': '選擇國家即進入該國官方申報頁', ja: '国を選ぶと公式の申告ページが開きます', ru: 'Прямые ссылки на официальные формы', es: 'Enlace directo al formulario oficial', vi: 'Liên kết thẳng tới biểu mẫu chính thức', th: 'ลิงก์ตรงไปยังแบบฟอร์มราชการ', id: 'Tautan langsung ke formulir resmi', fr: 'Lien direct vers le formulaire officiel', ar: 'روابط مباشرة إلى النموذج الرسمي', hi: 'सीधे आधिकारिक फ़ॉर्म पर' },
    'en.official': { ko: '정부 공식 사이트만 연결했습니다 — 유료 대행·사칭 사이트를 조심하세요.', en: 'Official government sites only — beware paid look-alike sites.', zh: '仅链接政府官方网站 — 当心收费的仿冒网站。', 'zh-TW': '僅連結政府官方網站 — 當心收費的仿冒網站。', ja: '政府公式サイトのみリンクしています — 有料代行・偽サイトにご注意ください。', ru: 'Только официальные госсайты — остерегайтесь платных подделок.', es: 'Solo sitios oficiales del gobierno: cuidado con las webs falsas de pago.', vi: 'Chỉ liên kết trang chính thức của chính phủ — cảnh giác trang giả thu phí.', th: 'ลิงก์เฉพาะเว็บราชการเท่านั้น — ระวังเว็บปลอมที่เรียกเก็บเงิน', id: 'Hanya situs resmi pemerintah — waspadai situs palsu berbayar.', fr: 'Uniquement les sites officiels — méfiez-vous des faux sites payants.', ar: 'روابط لمواقع حكومية رسمية فقط — احذر المواقع المزيفة المدفوعة.', hi: 'केवल सरकारी आधिकारिक साइटें — पैसे लेने वाली नकली साइटों से सावधान।' },
    'en.all': { ko: '9개국 한눈에', en: 'All 9 at a glance', zh: '9国一覧', 'zh-TW': '9國一覽', ja: '9か国を一覧', ru: 'Все 9 стран', es: 'Los 9 países', vi: 'Cả 9 nước', th: 'ทั้ง 9 ประเทศ', id: '9 negara sekaligus', fr: 'Les 9 pays', ar: 'تسعة بلدان في مكان واحد', hi: 'सभी 9 देश' },
    'en.free': { ko: '무료', en: 'Free', zh: '免费', 'zh-TW': '免費', ja: '無料', ru: 'Бесплатно', es: 'Gratis', vi: 'Miễn phí', th: 'ฟรี', id: 'Gratis', fr: 'Gratuit', ar: 'مجاناً', hi: 'मुफ़्त' },
    'en.of': { ko: '공식', en: 'Official', zh: '官方', 'zh-TW': '官方', ja: '公式', ru: 'Офиц.', es: 'Oficial', vi: 'Chính thức', th: 'ทางการ', id: 'Resmi', fr: 'Officiel', ar: 'رسمي', hi: 'आधिकारिक' },
    'en.paid': { ko: '유료', en: 'Paid', zh: '收费', 'zh-TW': '收費', ja: '有料', ru: 'Платно', es: 'De pago', vi: 'Có phí', th: 'มีค่าใช้จ่าย', id: 'Berbayar', fr: 'Payant', ar: 'مدفوع', hi: 'शुल्क' },
    'en.more': { ko: '전체 보기', en: 'See all', zh: '查看全部', 'zh-TW': '查看全部', ja: 'すべて見る', ru: 'Все страны', es: 'Ver todo', vi: 'Xem tất cả', th: 'ดูทั้งหมด', id: 'Lihat semua', fr: 'Voir tout', ar: 'عرض الكل', hi: 'सभी देखें' },
    'en.none': { ko: '이 권역의 입국 서류는 국가마다 다릅니다. 「전체」에서 자주 가는 9개국을 한눈에 보세요.', en: 'Entry rules here differ by country. Open “All” to see the nine most-booked countries.', zh: '该地区的入境手续各国不同。请在“全部”中一次查看常去的9个国家。', 'zh-TW': '該地區的入境手續各國不同。請在「全部」中一次查看常去的9個國家。', ja: 'この地域の入国手続きは国ごとに異なります。「すべて」でよく行く9か国を一覧できます。', ru: 'Правила въезда здесь различаются по странам. Откройте «Все», чтобы увидеть девять популярных стран.', es: 'Los requisitos varían según el país. Abre «Todos» para ver los nueve países más frecuentes.', vi: 'Thủ tục nhập cảnh khác nhau theo từng nước. Mở “Tất cả” để xem 9 nước phổ biến.', th: 'ขั้นตอนเข้าเมืองต่างกันในแต่ละประเทศ เปิด “ทั้งหมด” เพื่อดู 9 ประเทศยอดนิยม', id: 'Aturan masuk berbeda tiap negara. Buka “Semua” untuk melihat sembilan negara populer.', fr: 'Les formalités varient selon le pays. Ouvrez « Tout » pour voir les neuf pays les plus demandés.', ar: 'تختلف إجراءات الدخول بين البلدان. افتح «الكل» لرؤية البلدان التسعة الأكثر طلباً.', hi: 'यहाँ प्रवेश नियम देश के अनुसार बदलते हैं। “सभी” खोलकर लोकप्रिय नौ देश देखें।' },
    'en.kr.title': { ko: '한국 입국신고 · 전자여행허가', en: 'Korea entry card & K-ETA', zh: '韩国入境申报 · 电子旅行许可', 'zh-TW': '韓國入境申報 · 電子旅行許可', ja: '韓国入国申告・K-ETA', ru: 'Въезд в Корею: карта и K-ETA', es: 'Entrada a Corea: tarjeta y K-ETA', vi: 'Khai báo nhập cảnh Hàn Quốc & K-ETA', th: 'บัตรขาเข้าเกาหลีและ K-ETA', id: 'Kartu kedatangan Korea & K-ETA', fr: 'Carte d’arrivée Corée et K-ETA', ar: 'بطاقة الدخول إلى كوريا وK-ETA', hi: 'कोरिया एंट्री कार्ड और K-ETA' },
    'en.kr.sub': { ko: '외국인 방한객이 출발 전에 하는 절차', en: 'What foreign visitors complete before flying to Korea', zh: '外国旅客访韩前需要办理的手续', 'zh-TW': '外國旅客訪韓前需要辦理的流程', ja: '訪韓前に済ませておく手続き', ru: 'Что оформляют иностранцы до вылета в Корею', es: 'Trámites que hacen los visitantes antes de volar a Corea', vi: 'Thủ tục khách nước ngoài làm trước khi đến Hàn Quốc', th: 'ขั้นตอนที่ชาวต่างชาติทำก่อนเดินทางเข้าเกาหลี', id: 'Prosedur yang diselesaikan wisatawan asing sebelum ke Korea', fr: 'Démarches des visiteurs étrangers avant le vol pour la Corée', ar: 'الإجراءات التي يكملها الزائر الأجنبي قبل السفر إلى كوريا', hi: 'कोरिया जाने से पहले विदेशी यात्री क्या करते हैं' },
    'en.eacwarn': { ko: '전자입국신고(e-Arrival Card)는 2027-01-06까지 시스템 점검 중입니다. 그동안은 기내·공항의 종이 입국신고서를 작성하세요.', en: 'The e-Arrival Card system is under maintenance until 6 Jan 2027. Use the paper arrival card on the plane or at the airport.', zh: '电子入境申报系统维护至2027年1月6日。期间请在机上或机场填写纸质入境卡。', 'zh-TW': '電子入境申報系統維護至2027年1月6日。期間請在機上或機場填寫紙本入境卡。', ja: '電子入国申告は2027年1月6日までメンテナンス中です。期間中は機内・空港の紙の入国カードをご利用ください。', ru: 'Система e-Arrival Card на техобслуживании до 6 января 2027 г. Используйте бумажную карту в самолёте или аэропорту.', es: 'El sistema de tarjeta electrónica está en mantenimiento hasta el 6 de enero de 2027. Use la tarjeta de papel en el avión o el aeropuerto.', vi: 'Hệ thống khai báo điện tử đang bảo trì đến 06/01/2027. Trong thời gian này hãy điền thẻ giấy trên máy bay hoặc tại sân bay.', th: 'ระบบบัตรขาเข้าอิเล็กทรอนิกส์ปิดปรับปรุงถึง 6 ม.ค. 2027 ระหว่างนี้ใช้บัตรกระดาษบนเครื่องหรือที่สนามบิน', id: 'Sistem kartu kedatangan elektronik dalam perawatan hingga 6 Jan 2027. Gunakan kartu kertas di pesawat atau bandara.', fr: 'Le système de carte d’arrivée électronique est en maintenance jusqu’au 6 janvier 2027. Utilisez la carte papier dans l’avion ou à l’aéroport.', ar: 'نظام بطاقة الدخول الإلكترونية قيد الصيانة حتى 6 يناير 2027. استخدم البطاقة الورقية في الطائرة أو المطار.', hi: 'ई-अराइवल कार्ड सिस्टम 6 जनवरी 2027 तक रखरखाव में है। तब तक विमान या हवाई अड्डे पर कागज़ी कार्ड भरें।' },
    'w.ph': { ko: '필리핀', en: 'Philippines', zh: '菲律宾', 'zh-TW': '菲律賓', ja: 'フィリピン', ru: 'Филиппины', es: 'Filipinas', vi: 'Philippines', th: 'ฟิลิปปินส์', id: 'Filipina', fr: 'Philippines', ar: 'الفلبين', hi: 'फ़िलीपींस' },
    'w.id': { ko: '인도네시아', en: 'Indonesia', zh: '印度尼西亚', 'zh-TW': '印尼', ja: 'インドネシア', ru: 'Индонезия', es: 'Indonesia', vi: 'Indonesia', th: 'อินโดนีเซีย', id: 'Indonesia', fr: 'Indonésie', ar: 'إندونيسيا', hi: 'इंडोनेशिया' },
    'w.sg': { ko: '싱가포르', en: 'Singapore', zh: '新加坡', 'zh-TW': '新加坡', ja: 'シンガポール', ru: 'Сингапур', es: 'Singapur', vi: 'Singapore', th: 'สิงคโปร์', id: 'Singapura', fr: 'Singapour', ar: 'سنغافورة', hi: 'सिंगापुर' },
    'w.usa': { ko: '미국', en: 'USA', zh: '美国', 'zh-TW': '美國', ja: 'アメリカ', ru: 'США', es: 'EE. UU.', vi: 'Hoa Kỳ', th: 'สหรัฐฯ', id: 'AS', fr: 'États-Unis', ar: 'الولايات المتحدة', hi: 'अमेरिका' },
    'w.kr': { ko: '대한민국', en: 'Korea', zh: '韩国', 'zh-TW': '韓國', ja: '韓国', ru: 'Корея', es: 'Corea', vi: 'Hàn Quốc', th: 'เกาหลี', id: 'Korea', fr: 'Corée', ar: 'كوريا', hi: 'कोरिया' }
  });

  /* 제출 시점 — 15개 국어 */
  var WIN = {
    before: { ko: '도착 전', en: 'Before arrival', zh: '抵达前', 'zh-TW': '抵達前', ja: '到着前', ru: 'До прилёта', es: 'Antes de llegar', vi: 'Trước khi đến', th: 'ก่อนถึง', id: 'Sebelum tiba', fr: 'Avant l’arrivée', ar: 'قبل الوصول', hi: 'आगमन से पहले' },
    d7: { ko: '도착 7일 이내', en: 'Within 7 days', zh: '抵达前7天内', 'zh-TW': '抵達前7天內', ja: '到着7日前から', ru: 'За 7 дней', es: '7 días antes', vi: 'Trong 7 ngày', th: 'ภายใน 7 วัน', id: 'Dalam 7 hari', fr: '7 jours avant', ar: 'خلال 7 أيام', hi: '7 दिन के भीतर' },
    d3: { ko: '도착 3일 전부터', en: 'From 3 days before', zh: '抵达前3天起', 'zh-TW': '抵達前3天起', ja: '到着3日前から', ru: 'За 3 дня', es: 'Desde 3 días antes', vi: 'Từ 3 ngày trước', th: 'ตั้งแต่ 3 วันก่อน', id: 'Mulai 3 hari sebelum', fr: 'À partir de 3 jours avant', ar: 'منذ 3 أيام', hi: '3 दिन पहले से' },
    h72: { ko: '출발 72시간 이내', en: 'Within 72 h', zh: '出发前72小时内', 'zh-TW': '出發前72小時內', ja: '出発72時間以内', ru: 'За 72 часа', es: 'Dentro de 72 h', vi: 'Trong 72 giờ', th: 'ภายใน 72 ชม.', id: 'Dalam 72 jam', fr: 'Sous 72 h', ar: 'خلال 72 ساعة', hi: '72 घंटे के भीतर' },
    visa: { ko: '출발 3~5일 전', en: '3–5 days before', zh: '出发前3~5天', 'zh-TW': '出發前3~5天', ja: '出発3~5日前', ru: 'За 3–5 дней', es: '3–5 días antes', vi: 'Trước 3–5 ngày', th: 'ก่อน 3–5 วัน', id: '3–5 hari sebelumnya', fr: '3–5 jours avant', ar: 'قبل 3–5 أيام', hi: '3–5 दिन पहले' }
  };

  /* 신고서 종류 — 15개 국어 (브랜드명은 그대로 둡니다) */
  var TY = {
    arrival: { ko: '온라인 입국카드', en: 'Online arrival card', zh: '在线入境卡', 'zh-TW': '線上入境卡', ja: 'オンライン入国カード', ru: 'Электронная въездная карта', es: 'Tarjeta de entrada online', vi: 'Tờ khai nhập cảnh trực tuyến', th: 'บัตรขาเข้าออนไลน์', id: 'Kartu kedatangan online', fr: 'Carte d’arrivée en ligne', ar: 'بطاقة دخول إلكترونية', hi: 'ऑनलाइन आगमन कार्ड' },
    evisa: { ko: '전자비자', en: 'e-Visa', zh: '电子签证', 'zh-TW': '電子簽證', ja: '電子ビザ', ru: 'Электронная виза', es: 'Visado electrónico', vi: 'Thị thực điện tử', th: 'วีซ่าอิเล็กทรอนิกส์', id: 'e-Visa', fr: 'e-Visa', ar: 'تأشيرة إلكترونية', hi: 'ई-वीज़ा' },
    pai: { ko: '사전 입국정보', en: 'Pre-arrival info', zh: '入境信息预报', 'zh-TW': '入境資訊預報', ja: '事前入国情報', ru: 'Предварительные данные', es: 'Información previa', vi: 'Khai báo trước', th: 'ข้อมูลก่อนเดินทาง', id: 'Info pra-kedatangan', fr: 'Infos préalables', ar: 'بيانات مسبقة', hi: 'पूर्व-आगमन सूचना' },
    decl: { ko: '통합 입국신고', en: 'Arrival declaration', zh: '综合入境申报', 'zh-TW': '整合入境申報', ja: '統合入国申告', ru: 'Единая декларация', es: 'Declaración de entrada', vi: 'Khai báo nhập cảnh tổng hợp', th: 'ใบประกาศขาเข้าแบบรวม', id: 'Deklarasi kedatangan', fr: 'Déclaration d’arrivée', ar: 'إقرار دخول موحّد', hi: 'एकीकृत आगमन घोषणा' },
    qr: { ko: '입국·세관 QR', en: 'Immigration & customs QR', zh: '入境·海关二维码', 'zh-TW': '入境·海關二維碼', ja: '入国・税関QR', ru: 'QR для границы и таможни', es: 'QR de inmigración y aduana', vi: 'QR nhập cảnh & hải quan', th: 'QR ตรวจคนเข้าเมืองและศุลกากร', id: 'QR imigrasi & bea cukai', fr: 'QR immigration et douanes', ar: 'رمز الدخول والجمارك', hi: 'इमीग्रेशन और कस्टम QR' },
    eta: { ko: '전자여행허가', en: 'Travel authorization', zh: '电子旅行许可', 'zh-TW': '電子旅行許可', ja: '電子渡航認証', ru: 'Электронное разрешение', es: 'Autorización de viaje', vi: 'Giấy phép du lịch điện tử', th: 'การอนุญาตเดินทางอิเล็กทรอนิกส์', id: 'Izin perjalanan elektronik', fr: 'Autorisation de voyage', ar: 'تصريح سفر إلكتروني', hi: 'इलेक्ट्रॉनिक यात्रा अनुमति' }
  };

  /* 공식 사이트 — 2026-12-16 확인. 유료 대행·사칭 사이트는 넣지 않습니다. */
  var ENTRY = [
    { c: 'cn', region: 'china', grp: 'china', flag: '🇨🇳', brand: 'NIA', ty: 'arrival', win: 'before', fee: 'free',
      url: 'https://s.nia.gov.cn/ArrivalCardFillingPC/',
      note: { ko: '위챗·알리페이 「NIA 12367」 미니프로그램이나 공항 QR로도 됩니다. 단체비자·24시간 경유·패스트트랙 등 7가지는 면제입니다.', en: 'Also in the WeChat/Alipay “NIA 12367” mini program or by airport QR. Seven cases are exempt, including group visas, 24-hour transit and e-channel arrivals.' } },
    { c: 'vn', region: 'vietnam', grp: 'sea', flag: '🇻🇳', brand: 'evisa.gov.vn', ty: 'evisa', win: 'visa', fee: 'paid',
      url: 'https://evisa.gov.vn',
      note: { ko: '45일 무비자는 그대로입니다. 45일을 넘기거나 여러 번 들어올 때만 필요합니다 — 단수 US$25 · 복수 US$50.', en: 'Visa-free stays up to 45 days are unchanged; apply only for longer or multiple entries — US$25 single, US$50 multiple.' } },
    { c: 'vn', region: 'vietnam', grp: 'sea', flag: '🇻🇳', brand: 'PAI', ty: 'pai', win: 'd3', fee: 'free',
      url: 'https://prearrival.immigration.gov.vn',
      note: { ko: '도착 3일 전부터 미리 내면 입국심사 대기가 줄어듭니다.', en: 'Submit from three days before arrival to shorten the immigration queue.' } },
    { c: 'tw', region: 'taiwan', grp: 'taiwan', flag: '🇹🇼', brand: 'TWAC', ty: 'arrival', win: 'd7', fee: 'free',
      url: 'https://twac.immigration.gov.tw',
      note: { ko: '도착 7일 이내 제출 · 무료. 수수료를 받는 대행 사칭 사이트가 많습니다.', en: 'Submit within seven days of arrival, free. Many look-alike agents charge for it.' } },
    { c: 'ph', region: 'sea', grp: 'sea', flag: '🇵🇭', brand: 'eTravel', ty: 'decl', win: 'h72', fee: 'free',
      url: 'https://www.etravel.gov.ph',
      note: { ko: '출발 72시간 이내 필수 · 무료. eGovPH 앱에서도 됩니다.', en: 'Required within 72 hours of departure, free. Also available in the eGovPH app.' } },
    { c: 'jp', region: 'japan', grp: 'japan', flag: '🇯🇵', brand: 'Visit Japan Web', ty: 'qr', win: 'before', fee: 'free',
      url: 'https://services.digital.go.jp/visit-japan-web',
      note: { ko: '입국심사·세관 QR을 한 번에 등록합니다. 등록은 출발 전 언제든 되고, QR은 휴대폰으로 제시합니다.', en: 'Registers the immigration and customs QR in one place. Register any time before departure and show the QR on your phone.' } },
    { c: 'th', region: 'thailand', grp: 'sea', flag: '🇹🇭', brand: 'TDAC', ty: 'arrival', win: 'd3', fee: 'free',
      url: 'https://tdac.immigration.go.th',
      note: { ko: '도착 3일 전부터 · 무료. 종이 입국카드를 대신합니다.', en: 'From three days before arrival, free — it replaces the paper arrival card.' } },
    { c: 'id', region: 'sea', grp: 'sea', flag: '🇮🇩', brand: 'All Indonesia', ty: 'decl', win: 'd3', fee: 'free',
      url: 'https://allindonesia.imigrasi.go.id',
      note: { ko: '도착 3일 전부터 · 무료. 입국·세관·검역을 한 번에 냅니다(발리 포함).', en: 'From three days before arrival, free — immigration, customs and health in one form, Bali included.' } },
    { c: 'sg', region: 'sea', grp: 'sea', flag: '🇸🇬', brand: 'SGAC', ty: 'arrival', win: 'd3', fee: 'free',
      url: 'https://eservices.ica.gov.sg/sgarrivalcard',
      note: { ko: '도착 3일 전부터 · 무료. 환승만 하는 승객은 내지 않습니다.', en: 'From three days before arrival, free. Transit passengers do not submit one.' } },
    { c: 'usa', region: 'america', grp: 'america', flag: '🇺🇸', brand: 'ESTA', ty: 'eta', win: 'h72', fee: 'paid',
      url: 'https://esta.cbp.dhs.gov',
      note: { ko: '공식 수수료 US$40.62(2026-10-16 기준) · 승인 후 2년. 수수료를 더 받는 대행 사이트가 많습니다.', en: 'Official fee US$40.62 (from 16 Oct 2026), valid two years. Many agents charge more for the same form.' } },
    { c: 'kr', region: 'korea', grp: 'korea', flag: '🇰🇷', brand: 'e-Arrival Card', ty: 'arrival', win: 'd3', fee: 'free', kr: 1,
      url: 'https://www.e-arrivalcard.go.kr' },
    { c: 'kr', region: 'korea', grp: 'korea', flag: '🇰🇷', brand: 'K-ETA', ty: 'eta', win: 'h72', fee: 'paid', kr: 1,
      url: 'https://www.k-eta.go.kr',
      note: { ko: '수수료 10,000원 · 심사 보통 72시간 · 유효 3년. K-ETA가 있으면 입국신고서가 면제됩니다.', en: '₩10,000, usually reviewed within 72 hours, valid three years. K-ETA holders are exempt from the arrival card.' } }
  ];

  /* 권역 → 그 권역에 보여 줄 신고서 */
  function entryItems(kind, region) {
    var out = [], i, e;
    for (i = 0; i < ENTRY.length; i++) {
      e = ENTRY[i];
      if (kind === 'korea') { if (e.kr) out.push(e); continue; }
      if (e.kr) continue;
      if (!region || region === 'all') { out.push(e); continue; }
      if (region === 'sea') { if (e.grp === 'sea') out.push(e); continue; }
      if (e.region === region) out.push(e);
    }
    return out;
  }

  function entryCardHTML(e) {
    var cn = T('w.' + e.c);
    var ty = TL(TY[e.ty]);
    var win = WIN[e.win] ? TL(WIN[e.win]) : '';
    return '<a class="pp-ent" href="' + esc(e.url) + '" target="_blank" rel="noopener noreferrer"' +
      ' aria-label="' + esc(cn + ' · ' + e.brand + ' · ' + ty + ' · ' + T('en.official')) + '">' +
      '<span class="pp-ent-h"><i aria-hidden="true">' + e.flag + '</i><b>' + esc(cn) + '</b>' +
      '<span class="of">' + esc(T('en.of')) + ' ↗</span></span>' +
      '<span class="pp-ent-n">' + esc(e.brand) + ' <em>' + esc(ty) + '</em></span>' +
      '<span class="pp-ent-m"><i class="' + (e.fee === 'paid' ? 'pd' : 'fr') + '">' +
      esc(e.fee === 'paid' ? T('en.paid') : T('en.free')) + '</i><i>' + esc(win) +
      '</i></span></a>';
  }

  /* ---- 입국신고 · QR 섹션 ------------------------------------------------ */
  /* ---- AI 통역 · AI 맞춤 설계 도구 줄 (2026-12-17) ---------------------- */
  function toolsHTML(kind) {
    var k = kind === 'world' ? 'out' : 'in';
    return '<div class="pp-tools">' +
      '<button type="button" class="pp-tool" data-pp-act="tool" data-pp-tool="tr" data-pp-mode="' + k + '">' +
      '<i aria-hidden="true">🗣</i><span><b>' + esc(T('tool.tr')) + '</b><small>' + esc(T('tool.tr.sub')) + '</small></span></button>' +
      '<button type="button" class="pp-tool pl" data-pp-act="tool" data-pp-tool="pl" data-pp-mode="' + k + '">' +
      '<i aria-hidden="true">✨</i><span><b>' + esc(T('tool.pl')) + '</b><small>' + esc(T('tool.pl.sub')) + '</small></span></button>' +
      '</div>';
  }

  /* ---- AI 맞춤 설계 배너 (참고 화면의 원스톱 설계 배너 자리) ------------ */
  function bannerHTML(kind) {
    return '<button type="button" class="pp-bn" data-pp-act="tool" data-pp-tool="pl" data-pp-mode="' + (kind === 'world' ? 'out' : 'in') + '">' +
      '<span class="pp-bn-k">' + esc(T('bn.kicker')) + '</span>' +
      '<span class="pp-bn-t"><b>' + esc(T('bn.title')) + '</b><em>' + esc(T('bn.cta')) + ' →</em></span>' +
      '<span class="pp-bn-s">' + esc(T('bn.sub')) + '</span></button>';
  }

  function entryHTML(kind, region) {
    var items = entryItems(kind, region);
    var title = kind === 'korea' ? T('en.kr.title') : T('en.title');
    var sub = items.length ? (kind === 'korea' ? T('en.kr.sub') : T('en.sub')) : '';
    var body = items.length
      ? '<div class="pp-ent-grid">' + items.map(entryCardHTML).join('') + '</div>'
      : '<p class="pp-ent-none">' + esc(T('en.none')) + '</p>';
    var tips = '';
    if (items.length && items.length <= 2) {
      tips = items.filter(function (e) { return e.note; }).map(function (e) {
        return '<p class="pp-ent-tip">' + esc(TL(e.note)) + '</p>';
      }).join('');
    }
    var warn = kind === 'korea' ? '<p class="pp-ent-warn">⚠ ' + esc(T('en.eacwarn')) + '</p>' : '';
    var more = (kind === 'world' && region && region !== 'all')
      ? '<button type="button" class="pp-ent-all" data-pp-act="wr" data-pp-r="all">' +
        esc(T('en.all')) + ' →</button>' : '';
    return '<div class="pp-sec pp-ent-sec"><div class="pp-sec-h"><span class="pp-uni" aria-hidden="true">🛂</span>' +
      '<h3>' + esc(title) + '</h3>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div>' +
      body + tips + warn + '<p class="pp-ent-note">' + esc(T('en.official')) + '</p>' + more + '</div>';
  }

  /* 참고 환율(1단위 = ?원) — 실시간 환율이 없을 때만 씁니다 */
  var REF = { USD: 1380, JPY: 9.3, CNY: 195, EUR: 1500, GBP: 1760, CHF: 1600, RUB: 17.4, TWD: 43, THB: 38.5,
    VND: 0.054, KZT: 2.75, UZS: 0.11, KGS: 16.5, AUD: 920, NZD: 840, CAD: 1010, GEL: 500, AMD: 3.5, AZN: 810,
    ZAR: 76, KES: 10.7, TZS: 0.53, IDR: 0.087, MYR: 310, PHP: 24, SGD: 1020, AED: 376, TRY: 40, MNT: 0.40 };

  function T(k) {
    var row = L[k];
    if (!row) return k;
    return row[S.lang] || row.en || row.ko;
  }
  function TL(obj) { return obj ? (obj[S.lang] || obj.en || obj.ko || '') : ''; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  /* 스팟 사진이 없을 때 — 설명에 맞는 그림문자 하나 (같은 핀만 반복되지 않게) */
  function spotEmo(tag, i) {
    var s = String(tag || '');
    if (/온천|温泉|つぼ|탕|spa|bath|онс/i.test(s)) return '♨️';
    if (/해변|비치|beach|바다|sea|coast|해수|mor|бич|пляж/i.test(s)) return '🏖';
    if (/사원|신사|성당|수도원|사찰|사원|temple|shrine|church|-ji|モスク|собор|храм/i.test(s)) return '⛩';
    if (/야경|야시|night|夜景|暮|ноч/i.test(s)) return '🌃';
    if (/시장|market|street food|먹거리|夜市|рынок/i.test(s)) return '🍜';
    if (/폭포|협곡|산|사막|국립공원|산책|트레킹|canyon|falls|mountain|desert|national|трек|горы/i.test(s)) return '🏞';
    if (/섬|island|pearl|сафари|safari|wild/i.test(s)) return '🐘';
    if (/카페|café|cafe|편집숍|shop|쇼핑|shopping|duty|caf|покуп/i.test(s)) return '☕';
    var def = ['🏙', '🏞', '🌆', '🍜', '🏖', '⛩'];
    return def[i % def.length];
  }
  function num(n) { return Number(n || 0).toLocaleString('en-US'); }
  function dec(n, d) {
    var v = Number(n || 0);
    var s = v.toFixed(d || 0);
    return Number(s).toLocaleString('en-US', { maximumFractionDigits: d || 0 });
  }

  /* ---- 환율 ------------------------------------------------------------ */
  function rates() {
    var live = null;
    try { if (window.WFX && typeof window.WFX.rates === 'function') live = window.WFX.rates(); } catch (e) { }
    var per = {}, liveOn = false, i, c;
    if (live && Number(live.USD) > 0) { liveOn = true; for (c in live) if (Number(live[c]) > 0) per[c] = Number(live[c]); }
    for (i = 0; i < LANG_CODES.length; i++) { /* noop — 형식 유지 */ }
    var out = {};
    for (c in REF) out[c] = (liveOn && per[c]) ? per[c] : REF[c];
    return { per: out, live: liveOn };
  }
  function at() {
    var d = new Date(), p = function (n) { return ('0' + n).slice(-2); };
    return p(d.getMonth() + 1) + '.' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  /* ---- 공용 조각 ------------------------------------------------------- */
  function headHTML(kind) {
    var r = rates();
    var mark = kind === 'korea'
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19V5M4 15.5 12 6M6.5 12.5 15 19"/><circle cx="18.4" cy="6.2" r="2.1" fill="currentColor" stroke="none"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.6"/><path d="M3.6 9.4h16.8M3.6 14.6h16.8M12 3.5c2.5 2.4 3.8 5.3 3.8 8.5S14.5 18.1 12 20.5C9.5 18.1 8.2 15.2 8.2 12S9.5 5.9 12 3.5z"/></svg>';
    var title = kind === 'korea' ? 'Korea Pass' : 'World Pass';
    var sub = (kind === 'korea' ? T('kp.sub') : T('wp.sub')) + ' · ' + T('b.langs');
    var b1 = kind === 'korea' ? T('b.inbound') : T('b.outbound');
    var b2 = r.live ? T('b.live') : T('b.ref');
    return '<div class="pp-head"><div class="pp-brand"><span class="pp-mark" aria-hidden="true">' + mark + '</span>' +
      '<span class="pp-tt"><b>' + title + '</b><span>' + esc(sub) + '</span></span></div>' +
      '<span class="pp-badges"><span class="pp-bd">' + esc(b1) + '</span>' +
      '<span class="pp-bd' + (r.live ? ' live' : '') + '"><i></i>' + esc(b2) + '</span></span></div>';
  }

  function fxHTML(kind, curs, amt, cur) {
    var r = rates(), per = r.per[cur] || 1;
    var krw = Math.round(Number(amt || 0));
    var got = krw / per;
    var dp = per >= 100 ? 0 : (per >= 10 ? 1 : (per >= 1 ? 2 : 4));
    var unit = per >= 1 ? dec(per, per >= 100 ? 0 : 1) : dec(per, 4);
    var opts = curs.map(function (c) {
      return '<option value="' + c + '"' + (c === cur ? ' selected' : '') + '>' + c + '</option>';
    }).join('');
    return '<div class="pp-fx">' +
      '<div class="pp-fx-h"><em aria-hidden="true">💱</em>' + esc(kind === 'korea' ? 'KRW ↔ ' + cur : cur + ' ↔ KRW') +
      '<span>' + esc(r.live ? T('b.live') : T('b.ref')) + ' · ' + esc(at()) + '</span></div>' +
      '<div class="pp-fx-row">' +
      '<label class="pp-fx-in"><b>₩</b><input type="text" inputmode="numeric" data-pp-amt="' + kind + '" value="' + num(krw) + '" aria-label="' + esc(T('fx.pay')) + ' KRW"></label>' +
      '<button type="button" class="pp-fx-swap" data-pp-act="swap" data-pp-kind="' + kind + '" aria-label="swap">⇄</button>' +
      '<select class="pp-fx-sel" data-pp-cur="' + kind + '" aria-label="' + esc(T('fx.get')) + '">' + opts + '</select>' +
      '</div>' +
      '<div class="pp-fx-out"><span class="k">' + esc(T('fx.get')) + '</span>' +
      '<span class="v" data-pp-out="' + kind + '">' + dec(got, dp) + '<small>' + cur + '</small></span></div>' +
      '<p class="pp-fx-rate">1 ' + cur + ' = <b>₩' + unit + '</b> · ' + esc(T('fx.note')) + '</p>' +
      '</div>';
  }

  function tilesHTML(kind) {
    /* 2026-12-17 — 단체 견적 타일 추가 · 해외(World Pass)에도 도구 타일을 둡니다 */
    var list = kind === 'korea'
      ? ['ai', 'lens', 'esim', 'tm', 'dlv', 'tax', 'ktx', 'sos', 'qt']
      : ['ai', 'qt', 'tax', 'sos'];
    if (!list.length) return '';
    var memoKey = kind + '_' + S.lang;
    var t = tilesHTML[memoKey] || (tilesHTML[memoKey] = list.map(function (k) {
      var emo = { ai: '🗣', lens: '📷', esim: '📶', tm: '🚌', dlv: '🛵', tax: '🧾', ktx: '🚄', sos: '☎️', qt: '🧭' }[k];
      return '<button type="button" class="pp-tile" data-pp-act="tile" data-pp-t="' + k + '">' +
        '<i aria-hidden="true">' + emo + '</i><b>' + esc(TL(TILE_L[k])) + '</b></button>';
    }).join(''));
    var title = kind === 'korea' ? T('uni.title') : T('apps.title');
    var sub = kind === 'korea' ? T('uni.sub') : T('apps.sub');
    return '<div class="pp-sec"><div class="pp-sec-h"><span class="pp-uni" aria-hidden="true">✦</span><h3>' +
      esc(title) + '</h3><p>' + esc(sub) + '</p></div><div class="pp-grid">' + t + '</div></div>';
  }

  function appsHTML(list) {
    return '<div class="pp-sec"><div class="pp-sec-h"><span class="pp-uni" aria-hidden="true">✦</span><h3>' +
      esc(T('apps.title')) + '</h3><p>' + esc(T('apps.sub')) + '</p></div><div class="pp-grid">' +
      list.map(function (a) {
        return '<button type="button" class="pp-tile" data-pp-act="app" data-pp-a="' + esc(a[1]) + '">' +
          '<i aria-hidden="true">' + a[0] + '</i><b>' + esc(a[1]) + '</b></button>';
      }).join('') + '</div></div>';
  }

  function spotsHTML(kind, key) {
    var list = kind === 'korea' ? (K_SPOT[key] || K_SPOT.all) : (W[key] || W.all).spots;
    var title = kind === 'korea' ? 'Curated in Korea' : T('spot.titleW');
    var sub = kind === 'korea' ? T('spot.sub') : T('spot.subW');
    return '<div class="pp-sec"><div class="pp-sec-h"><span class="pp-uni" aria-hidden="true">📍</span><h3>' +
      esc(title) + '</h3><p>' + esc(sub) + '</p></div><div class="pp-rail">' +
      list.map(function (s, i) {
        var ko = S.lang === 'ko';
        var n = kind === 'korea' ? TL(s.n) : (ko ? s[0] : s[1]);
        var tg = kind === 'korea' ? TL(s.tag) : (ko ? s[2] : (s[3] || s[2]));
        var ph = kind === 'korea' ? (s.ph || '') : '';
        return '<button type="button" class="pp-spot" data-pp-act="spot" data-pp-s="' + i + '">' +
          '<span class="pp-spot-img g' + (i % 4) + '">' + (ph
            ? '<img src="' + ph + '" alt="" loading="lazy" decoding="async">'
            : '<em>' + spotEmo(tg, i) + '</em>') + '</span>' +
          '<span class="pp-spot-b"><b>' + esc(n) + '</b><span>' + esc(tg) + '</span></span></button>';
      }).join('') + '</div></div>';
  }

  function tipHTML(kind, key) {
    if (kind === 'korea') {
      return '<div class="pp-tip"><div class="pp-tip-h"><i aria-hidden="true">🤝</i><b>' + esc(T('tip.kr.title')) + '</b>' +
        '<em>' + esc(T('tip.badge')) + '</em></div><p>' + esc(T('tip.kr.body')) + '</p><ul>' +
        ['tip.kr.l1', 'tip.kr.l2', 'tip.kr.l3'].map(function (k) { return '<li>' + esc(T(k)) + '</li>'; }).join('') +
        '</ul></div>';
    }
    var t = (W[key] || W.all).tip;
    var badge = t.badge === 'need' ? T('tip.badge.need') : (t.badge === 'some' ? T('tip.badge.some') : T('tip.badge'));
    return '<div class="pp-tip"><div class="pp-tip-h"><i aria-hidden="true">🤝</i><b>' + esc(TL(t.title)) + '</b>' +
      '<em>' + esc(badge) + '</em></div><p>' + esc(TL(t.body)) + '</p><ul>' +
      (t.list || []).map(function (x) { return '<li>' + esc(TL(x)) + '</li>'; }).join('') + '</ul></div>';
  }

  /* ---- Korea Pass (국내·인바운드) -------------------------------------- */
  var MK = [['all', 'mk.all'], ['zh', 'mk.zh'], ['sea', 'mk.sea'], ['jp', 'mk.jp'], ['eu', 'mk.eu'], ['ru', 'mk.ru'], ['latam', 'mk.latam']];

  function koreaChips(market) {
    return '<div class="pp-cap">' + esc(T('mk.pick')) + '</div>' +
      '<div class="pp-chips" role="group" aria-label="' + esc(T('mk.pick')) + '">' +
      MK.map(function (m) {
        return '<button type="button" class="pp-chip' + (m[0] === market ? ' on' : '') + '" data-pp-act="mk" data-pp-mk="' + m[0] +
          '" aria-pressed="' + (m[0] === market ? 'true' : 'false') + '">' + esc(T(m[1])) + '</button>';
      }).join('') + '</div>';
  }

  function useLang(ctx) {
    if (ctx && ctx.lang) {
      var lg = String(ctx.lang);
      if (LANG_CODES.indexOf(lg) >= 0) S.lang = lg;
      else if (lg.split('-')[0] === 'zh') S.lang = 'zh';
      else if (LANG_CODES.indexOf(lg.split('-')[0]) >= 0) S.lang = lg.split('-')[0];
    }
  }

  function korea(ctx) {
    useLang(ctx);
    var market = (ctx && ctx.market) || 'all';
    return '<div class="pp-wrap" id="ppKorea">' +
      headHTML('korea') + koreaChips(market) +
      fxHTML('kr', ['USD', 'CNY', 'JPY', 'EUR', 'RUB', 'TWD', 'THB', 'VND'], S.krAmt, S.krCur) +
      bannerHTML('korea') +
      toolsHTML('korea') +
      entryHTML('korea') +
      tilesHTML('korea') +
      spotsHTML('korea', market) +
      tipHTML('korea') +
      '</div>';
  }

  /* ---- World Pass (해외·아웃바운드) ------------------------------------ */
  /* 2026-12-16 — 사이트 필터와 같은 1차 대권역 칩(동남아·러시아·중앙아)으로 맞춥니다 */
  var WCHIP = [['all', 'w.all'], ['china', 'w.cn'], ['japan', 'w.jp'], ['sea', 'w.sea'],
    ['taiwan', 'w.tw'], ['europe', 'w.eu'], ['russia_ca', 'w.russia_ca'], ['america', 'w.us'],
    ['oceania', 'w.oce'], ['africa', 'w.afr']];

  /* 2026-12-16 — 국가×세부지역 2단계 분류: 대권역 키(sea·russia_ca)를 월드패스 키로 이어 줍니다 */
  var WMAP = { sea: 'vietnam', russia_ca: 'caucasus' };
  function worldKey(r) {
    if (!r || r === 'all') return 'all';
    if (W[r]) return r;
    if (WMAP[r] && W[WMAP[r]]) return WMAP[r];
    if (r === 'africacont') return 'africa';
    if (W[r]) return r;
    return 'all';
  }

  function worldChips(region) {
    var cur = worldKey(region);
    return '<div class="pp-cap">' + esc(T('wp.pick')) + '</div>' +
      '<div class="pp-chips" role="group" aria-label="' + esc(T('wp.pick')) + '">' +
      WCHIP.map(function (c) {
        var on = (c[0] === 'all' && cur === 'all') || c[0] === region || (c[0] === cur);
        return '<button type="button" class="pp-chip' + (on ? ' on' : '') + '" data-pp-act="wr" data-pp-r="' + c[0] +
          '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(T(c[1])) + '</button>';
      }).join('') + '</div>';
  }

  function world(ctx) {
    useLang(ctx);
    var region = (ctx && ctx.region) || 'all';
    var key = worldKey(region);
    var p = W[key] || W.all;
    var curs = p.cur || ['USD'];
    var cur = S.wCur[key] || curs[0];
    var amt = S.wAmt[key] == null ? 100000 : S.wAmt[key];
    return '<div class="pp-wrap" id="ppWorld">' +
      headHTML('world') + worldChips(region) +
      fxHTML('wd', curs, amt, cur) +
      bannerHTML('world') +
      toolsHTML('world') +
      entryHTML('world', region) +
      tilesHTML('world') +
      appsHTML(p.apps) +
      spotsHTML('world', key) +
      tipHTML('world', key) +
      '</div>';
  }

  /* ---- 모달 ------------------------------------------------------------ */
  function modalHTML() {
    if (!S.open) return '';
    var body = S.open.body || [];
    return '<div class="pp-mod on" id="ppMod" role="dialog" aria-modal="true">' +
      '<div class="pp-sheet" role="document">' +
      '<div class="pp-sheet-h"><i aria-hidden="true">' + (S.open.emo || '✦') + '</i><span><b>' + esc(S.open.title || '') + '</b>' +
      '<span>' + esc(S.open.sub || '') + '</span></span>' +
      '<button type="button" class="pp-x" data-pp-act="close" aria-label="' + esc(T('m.close')) + '">✕</button></div>' +
      '<ul>' + body.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
      (S.open.href ? '<a class="pp-go" href="' + esc(S.open.href) + '">' + esc(S.open.hrefLabel || T('m.link')) + ' →</a>' : '') +
      '</div></div>';
  }

  function openTile(k) {
    /* 2026-12-17 — 「AI 통역」 타일은 사이트의 통역 화면(pp-tools.js)을 바로 엽니다 */
    var kind = (S.ctx && S.ctx.kind) === 'world' ? 'world' : 'korea';
    var mode = kind === 'world' ? 'out' : 'in';
    if (k === 'ai' && window.PPTOOLS && PPTOOLS.translator) { PPTOOLS.translator({ mode: mode, lang: S.lang }); return; }
    if (k === 'plan' && window.PPTOOLS && PPTOOLS.planner) { PPTOOLS.planner({ mode: mode }); return; }
    /* 2026-12-17 — 단체 견적 · 택스리펀드 계산기 · 24시간 긴급 SOS */
    if (k === 'qt' && window.PPTOOLS && PPTOOLS.quote) { PPTOOLS.quote({ mode: mode }); return; }
    if (k === 'tax' && window.PPTOOLS && PPTOOLS.tax) { PPTOOLS.tax(); return; }
    if (k === 'sos' && window.PPTOOLS && PPTOOLS.sos) { PPTOOLS.sos({ mode: mode }); return; }
    var b = TILE_B[k];
    /* Mtalk 는 두 사이트 모두 /talk.html 로 열립니다 */
    var links = { ai: '/talk.html', dlv: '/talk.html', tm: '', lens: '', esim: '', tax: '', ktx: '', sos: '' };
    S.open = {
      emo: { ai: '🗣', lens: '📷', esim: '📶', tm: '🚌', dlv: '🛵', tax: '🧾', ktx: '🚄', sos: '☎️' }[k] || '✦',
      title: TL(TILE_L[k]),
      sub: T('kp.sub'),
      body: [TL(b)],
      href: links[k] || ''
    };
    draw();
  }
  function openApp(name) {
    var found = null, i, j;
    for (i in W) {
      if (!W[i].apps) continue;
      for (j = 0; j < W[i].apps.length; j++) if (W[i].apps[j][1] === name) { found = W[i].apps[j]; break; }
      if (found) break;
    }
    if (!found) return;
    S.open = { emo: found[0], title: found[1], sub: T('apps.sub'), body: [S.lang === 'ko' ? found[2] : found[3]], href: '' };
    draw();
  }
  function openSpot(kind, key, i) {
    var s = kind === 'korea' ? (K_SPOT[key] || K_SPOT.all)[i] : (W[key] || W.all).spots[i];
    if (!s) return;
    if (kind === 'korea') {
      S.open = { emo: '📍', title: TL(s.n), sub: TL(s.tag), body: [T('spot.sub')], href: '' };
    } else {
      S.open = { emo: '📍', title: s[1], sub: s[2], body: [s[3] || ''], href: '' };
    }
    draw();
  }

  /* ---- 그리기 ---------------------------------------------------------- */
  var HOST = null;
  function draw(ctx) {
    if (!S.mountEl) S.mountEl = 'passDash';
    if (ctx) S.ctx = ctx;
    var c = S.ctx || {};
    useLang(c);
    var kind = c.kind;
    var mod = document.getElementById('ppMod');
    if (mod && mod.parentNode) mod.parentNode.removeChild(mod);
    if (S.mountEl && document.getElementById(S.mountEl)) HOST = document.getElementById(S.mountEl);
    if (HOST) {
      if (kind === 'korea') HOST.innerHTML = korea(c);
      else if (kind === 'world') HOST.innerHTML = world(c);
      else HOST.innerHTML = '';
      HOST.hidden = !kind;
    }
    if (document.body) {
      var wrap = document.createElement('div');
      wrap.innerHTML = modalHTML();
      if (wrap.firstChild) document.body.appendChild(wrap.firstChild);
    }
  }

  /* ---- 이벤트 ---------------------------------------------------------- */
  function setSiteRegion(r) {
    try {
      /* 2026-12-16 — 사이트 필터는 대권역(동남아·러시아·중앙아) 단위입니다 */
      var g = (r === 'vietnam' || r === 'thailand') ? 'sea' : ((r === 'caucasus' || r === 'centralasia') ? 'russia_ca' : r);
      if (SITE === 'mm') {
        var b = document.querySelector('#chips [data-r="' + g + '"]') || document.querySelector('#chips [data-r="' + r + '"]');
        if (b) { b.click(); return true; }
      } else {
        var b2 = document.querySelector('[data-act="ob-region"][data-r="' + g + '"]') || document.querySelector('[data-act="ob-region"][data-r="' + r + '"]');
        if (b2) { b2.click(); return true; }
        var b3 = document.querySelector('#obCountries [data-r="' + g + '"]') || document.querySelector('#obCountries [data-r="' + r + '"]');
        if (b3) { b3.click(); return true; }
      }
    } catch (e) { }
    return false;
  }
  function setMarket(mk) {
    try {
      if (SITE === 'mm') {
        var b = document.querySelector('#mktChips [data-mk="' + mk + '"]');
        if (b) { b.click(); return true; }
      } else {
        var b2 = document.querySelector('[data-act="tour-mk"][data-mk="' + mk + '"]');
        if (b2) { b2.click(); return true; }
      }
    } catch (e) { }
    return false;
  }

  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-pp-act]') : null;
    if (!el) return;
    var act = el.getAttribute('data-pp-act');
    if (act === 'tile') { e.preventDefault(); openTile(el.getAttribute('data-pp-t')); return; }
    if (act === 'tool') {
      e.preventDefault();
      var tl = el.getAttribute('data-pp-tool');
      var md = el.getAttribute('data-pp-mode') || ((S.ctx && S.ctx.kind === 'world') ? 'out' : 'in');
      if (window.PPTOOLS) {
        if (tl === 'pl') PPTOOLS.planner({ mode: md });
        else PPTOOLS.translator({ mode: md, lang: S.lang });
        return;
      }
      openTile(tl === 'pl' ? 'plan' : 'ai');
      return;
    }
    if (act === 'app') { e.preventDefault(); openApp(el.getAttribute('data-pp-a')); return; }
    if (act === 'close') { e.preventDefault(); S.open = null; draw(); return; }
    if (act === 'swap') {
      e.preventDefault();
      var kind = el.getAttribute('data-pp-kind');
      var inp = document.querySelector('[data-pp-amt="' + kind + '"]');
      if (!inp) return;
      var raw = Number(String(inp.value).replace(/[^0-9.]/g, '')) || 0;
      var cur = kind === 'kr' ? S.krCur : (S.wCur[worldKey(S.ctx && S.ctx.region)] || 'USD');
      var per = rates().per[cur] || 1;
      var converted = Math.round(raw * per);
      if (kind === 'kr') { S.krAmt = converted; if (S.ctx) S.ctx.kind = 'korea'; }
      else { S.wAmt[worldKey(S.ctx && S.ctx.region)] = converted; }
      draw();
      return;
    }
    if (act === 'mk') {
      e.preventDefault();
      var mk = el.getAttribute('data-pp-mk');
      if (!setMarket(mk)) { S.ctx = S.ctx || {}; S.ctx.market = mk; draw(); }
      return;
    }
    if (act === 'wr') {
      e.preventDefault();
      var r = el.getAttribute('data-pp-r');
      if (!setSiteRegion(r)) { S.ctx = S.ctx || {}; S.ctx.region = r; draw(); }
      return;
    }
    if (act === 'spot') {
      e.preventDefault();
      var i = Number(el.getAttribute('data-pp-s'));
      var c = S.ctx || {};
      if (c.kind === 'korea') openSpot('korea', c.market || 'all', i);
      else openSpot('world', worldKey(c.region), i);
      return;
    }
  }, true);

  /* 화면 언어가 바뀌면(맨투맨 엔진은 DOM 글자만 바꿉니다) 대시보드를 다시 그립니다 */
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-lang], [data-act="lang"]') : null;
    if (!el) return;
    var code = el.getAttribute('data-lang') || el.getAttribute('data-code') || '';
    setTimeout(function () {
      var lg = '';
      try { if (window.MM_I18N && typeof window.MM_I18N.lang === 'function') lg = window.MM_I18N.lang(); } catch (x) { }
      if (!lg) { try { lg = localStorage.getItem('mm_lang') || ''; } catch (x) { } }
      if (lg && LANG_CODES.indexOf(lg) >= 0) { S.lang = lg; if (S.ctx) S.ctx.lang = lg; }
      if (HOST || document.getElementById('passDash')) draw();
    }, 320);
  }, true);

  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!el || el.tagName !== 'INPUT') return;
    var kind = el.getAttribute('data-pp-amt');
    if (!kind) return;
    var n = Number(String(el.value).replace(/[^0-9.]/g, '')) || 0;
    if (kind === 'kr') S.krAmt = n; else S.wAmt[worldKey(S.ctx && S.ctx.region)] = n;
    var cur = kind === 'kr' ? S.krCur : (S.wCur[worldKey(S.ctx && S.ctx.region)] || (W[worldKey(S.ctx && S.ctx.region)] || W.all).cur[0]);
    var per = rates().per[cur] || 1;
    var out = document.querySelector('[data-pp-out="' + kind + '"]');
    if (out) {
      var dp = per >= 100 ? 0 : (per >= 10 ? 1 : (per >= 1 ? 2 : 4));
      out.innerHTML = dec(n / per, dp) + '<small>' + cur + '</small>';
    }
  }, true);

  document.addEventListener('change', function (e) {
    var el = e.target;
    if (!el || !el.getAttribute) return;
    var kind = el.getAttribute('data-pp-cur');
    if (!kind) return;
    if (kind === 'kr') S.krCur = el.value;
    else S.wCur[worldKey(S.ctx && S.ctx.region)] = el.value;
    draw();
  }, true);

  /* 아랍어 등 RTL은 사이트가 html[dir]을 바꿉니다 — 바뀌면 한 번 더 그립니다 */
  try {
    new MutationObserver(function () {
      var d = document.documentElement.getAttribute('dir');
      if (d && S.lastDir && d !== S.lastDir) { S.lastDir = d; draw(); }
      else S.lastDir = d || 'ltr';
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['dir', 'lang'] });
  } catch (e) { }

  window.PP = {
    v: '20261217a',
    korea: korea,
    world: world,
    draw: draw,
    mount: function (id) { S.mountEl = id; },
    tile: openTile,
    lang: function (v) { if (v) { S.lang = v; } return S.lang; },
    state: S,
    _L: L, _W: W, _K: K_SPOT, _ENTRY: ENTRY
  };

  /* 맨투맨 언어 엔진은 DOM 글자만 바꿉니다 — 언어가 바뀌면 카드도 다시 그립니다 */
  function hookLang() {
    if (!window.MM_I18N || window.MM_I18N.__ppHooked || typeof window.MM_I18N.set !== 'function') return;
    var orig = window.MM_I18N.set;
    window.MM_I18N.set = function (code, opt) {
      try { orig(code, opt); } catch (e) { }
      setTimeout(function () {
        var lg = code;
        try { if (window.MM_I18N.canonical) lg = window.MM_I18N.canonical(code) || code; } catch (e) { }
        if (LANG_CODES.indexOf(lg) >= 0) { S.lang = lg; if (S.ctx) S.ctx.lang = lg; }
        if (HOST || document.getElementById('passDash')) draw();
      }, 60);
    };
    window.MM_I18N.__ppHooked = true;
  }
  try {
    hookLang();
    document.addEventListener('DOMContentLoaded', hookLang);
    setTimeout(hookLang, 400);
    setTimeout(hookLang, 1800);
  } catch (e) { }
})();
