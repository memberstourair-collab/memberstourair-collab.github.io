/*
  MEMBERS Tour / MAN TO MAN Korea — proprietary file: mta-taxonomy.js
  Origin: MTA-ORIGIN-20261209-62B21139
  © 2026 MAN TO MAN Korea · MEMBERS Tour. All rights reserved.
  Unauthorized reproduction, distribution or automated collection is prohibited.
  https://memberstourkorea.com/rights.html
*/
/* ============================================================================
   MTA TAXONOMY — 국가 × 세부지역 2단계 분류 (2026-12-16)
   · 해외: 대권역(중국·일본·동남아·유럽·미주·대양주·러시아·중앙아·대만·홍콩·아프리카·골프) → 세부지역
   · 국내(인바운드): 송출 시장 권역(중화권·동남아권·일본·미주·유럽·러시아·CIS·중남미·중동) → 세부 시장
   · 두 사이트(index.html) 와 미니 ERP(erp.js), 파트너 상품 등록 폼이 함께 읽습니다.
   · 라벨은 13개 국어 [ko,en,zh,zh-TW,ja,ru,es,vi,th,id,fr,ar,hi] 배열.
   ========================================================================== */
(function () {
  'use strict';
  if (window.MTA_TAX && window.MTA_TAX.v === '20261219a') return;
  var LANGS = ['ko','en','zh','zh-TW','ja','ru','es','vi','th','id','fr','ar','hi'];
  var L = {"g.all": ["전체", "All", "全部", "全部", "すべて", "Все", "Todos", "Tất cả", "ทั้งหมด", "Semua", "Tous", "الكل", "सभी"], "g.korea": ["국내", "Korea", "国内", "國內", "国内", "Корея", "Corea", "Nội địa", "ในประเทศ", "Domestik", "National", "محلي", "घरेलू"], "g.china": ["중국", "China", "中国", "中國", "中国", "Китай", "China", "Trung Quốc", "จีน", "Tiongkok", "Chine", "الصين", "चीन"], "g.japan": ["일본", "Japan", "日本", "日本", "日本", "Япония", "Japón", "Nhật Bản", "ญี่ปุ่น", "Jepang", "Japon", "اليابان", "जापान"], "g.sea": ["동남아", "Southeast Asia", "东南亚", "東南亞", "東南アジア", "Юго-Восточная Азия", "Sudeste asiático", "Đông Nam Á", "เอเชียตะวันออกเฉียงใต้", "Asia Tenggara", "Asie du Sud-Est", "جنوب شرق آسيا", "दक्षिण-पूर्व एशिया"], "g.europe": ["유럽", "Europe", "欧洲", "歐洲", "ヨーロッパ", "Европа", "Europa", "Châu Âu", "ยุโรป", "Eropa", "Europe", "أوروبا", "यूरोप"], "g.america": ["미주", "Americas", "美洲", "美洲", "米州", "Америка", "América", "Châu Mỹ", "อเมริกา", "Amerika", "Amériques", "الأمريكتان", "अमेरिका"], "g.oceania": ["대양주", "Oceania", "大洋洲", "大洋洲", "オセアニア", "Океания", "Oceanía", "Châu Đại Dương", "โอเชียเนีย", "Oseania", "Océanie", "أوقيانوسيا", "ओशिनिया"], "g.russia_ca": ["러시아·중앙아", "Russia & Central Asia", "俄罗斯·中亚", "俄羅斯·中亞", "ロシア・中央アジア", "Россия и Центральная Азия", "Rusia y Asia Central", "Nga·Trung Á", "รัสเซีย·เอเชียกลาง", "Rusia & Asia Tengah", "Russie et Asie centrale", "روسيا وآسيا الوسطى", "रूस और मध्य एशिया"], "g.taiwan": ["대만·홍콩", "Taiwan & Hong Kong", "台湾·香港", "台灣·香港", "台湾・香港", "Тайвань и Гонконг", "Taiwán y Hong Kong", "Đài Loan·Hồng Kông", "ไต้หวัน·ฮ่องกง", "Taiwan & Hong Kong", "Taïwan et Hong Kong", "تايوان وهونغ كونغ", "ताइवान और हॉन्गकॉन्ग"], "g.africa": ["아프리카", "Africa", "非洲", "非洲", "アフリカ", "Африка", "África", "Châu Phi", "แอฟริกา", "Afrika", "Afrique", "أفريقيا", "अफ़्रीका"], "g.golf": ["골프", "Golf", "高尔夫", "高爾夫", "ゴルフ", "Гольф", "Golf", "Golf", "กอล์ฟ", "Golf", "Golf", "الغولف", "गोल्फ़"], "g.ski": ["스키", "Ski", "滑雪", "滑雪", "スキー", "Лыжи", "Esquí", "Trượt tuyết", "สกี", "Ski", "Ski", "التزلج", "स्की"], "g.market": ["전통시장", "Traditional markets", "传统市场", "傳統市場", "伝統市場", "Традиционные рынки", "Mercados tradicionales", "Chợ truyền thống", "ตลาดดั้งเดิม", "Pasar tradisional", "Marchés traditionnels", "الأسواق التقليدية", "पारंपरिक बाज़ार"], "g.other": ["기타", "Other", "其他", "其他", "その他", "Другое", "Otros", "Khác", "อื่นๆ", "Lainnya", "Autres", "أخرى", "अन्य"], "s.china.zhangjiajie": ["장가계", "Zhangjiajie", "张家界", "張家界", "張家界", "Чжанцзяцзе", "Zhangjiajie", "Trương Gia Giới", "จางเจียเจี้ย", "Zhangjiajie", "Zhangjiajie", "تشانغجياتشيه", "झांगजियाजी"], "s.china.huangshan": ["황산", "Huangshan", "黄山", "黃山", "黄山", "Хуаншань", "Huangshan", "Hoàng Sơn", "หวงซาน", "Huangshan", "Huangshan", "هوانغشان", "हुआंगशान"], "s.china.shanghai": ["상해", "Shanghai", "上海", "上海", "上海", "Шанхай", "Shanghái", "Thượng Hải", "เซี่ยงไฮ้", "Shanghai", "Shanghai", "شنغهاي", "शंघाई"], "s.china.beijing": ["북경", "Beijing", "北京", "北京", "北京", "Пекин", "Pekín", "Bắc Kinh", "ปักกิ่ง", "Beijing", "Pékin", "بكين", "बीजिंग"], "s.china.yangzhou": ["양저우", "Yangzhou", "扬州", "揚州", "揚州", "Янчжоу", "Yangzhou", "Dương Châu", "หยางโจว", "Yangzhou", "Yangzhou", "يانغتشو", "यांगझोऊ"], "s.china.guangzhou": ["광저우", "Guangzhou", "广州", "廣州", "広州", "Гуанчжоу", "Cantón", "Quảng Châu", "กว่างโจว", "Guangzhou", "Canton", "قوانغتشو", "ग्वांगझू"], "s.china.guilin": ["계림", "Guilin", "桂林", "桂林", "桂林", "Гуйлинь", "Guilin", "Quế Lâm", "กุ้ยหลิน", "Guilin", "Guilin", "قوي لين", "गुइलिन"], "s.china.guizhou": ["구이저우", "Guizhou", "贵州", "貴州", "貴州", "Гуйчжоу", "Guizhou", "Quý Châu", "กุ้ยโจว", "Guizhou", "Guizhou", "قويتشو", "गुइझोऊ"], "s.china.haikou": ["해구(하이난)", "Haikou (Hainan)", "海口（海南）", "海口（海南）", "海口（海南）", "Хайкоу (Хайнань)", "Haikou (Hainan)", "Hải Khẩu (Hải Nam)", "ไหโข่ว (ไหหลำ)", "Haikou (Hainan)", "Haikou (Hainan)", "هايكو (هاينان)", "हैकोऊ (हैनान)"], "s.china.wuyishan": ["무이산", "Wuyi Mountain", "武夷山", "武夷山", "武夷山", "Уишань", "Wuyi", "Trương Nghi Sơn", "ภูเขาอูยีซาน", "Gunung Wuyi", "Mont Wuyi", "وويشان", "वूयी पर्वत"], "s.china.jiangxi": ["장시성", "Jiangxi", "江西", "江西", "江西省", "Цзянси", "Jiangxi", "Giang Tây", "มณฑลเจียงซี", "Jiangxi", "Jiangxi", "جيانغشي", "जियांग्शी"], "s.china.hongkong": ["홍콩·마카오", "Hong Kong · Macau", "香港·澳门", "香港·澳門", "香港・マカオ", "Гонконг и Макао", "Hong Kong y Macao", "Hồng Kông·Ma Cao", "ฮ่องกง·มาเก๊า", "Hong Kong & Makau", "Hong Kong et Macao", "هونغ كونغ وماكاو", "हॉन्गकॉन्ग और मकाऊ"], "s.china.southwest": ["서남·화남 일주", "Southwest & South China", "西南·华南环线", "西南·華南環線", "西南・華南周遊", "Юго-Запад и Юг Китая", "Suroeste y sur de China", "Tây Nam·Hoa Nam", "ตะวันตกเฉียงใต้·จีนใต้", "Tiongkok Barat Daya & Selatan", "Sud-Ouest et Sud de la Chine", "جنوب غرب وجنوب الصين", "दक्षिण-पश्चिम और दक्षिण चीन"], "s.china.other": ["기타 중국", "Other China", "中国其他", "中國其他", "その他（中国）", "Другой Китай", "Otros de China", "Trung Quốc khác", "จีนอื่นๆ", "Tiongkok lainnya", "Autres régions de Chine", "مناطق أخرى من الصين", "अन्य चीन"], "s.japan.tokyo": ["도쿄/관동", "Tokyo / Kanto", "东京·关东", "東京·關東", "東京・関東", "Токио и Канто", "Tokio y Kanto", "Tokyo·Kanto", "โตเกียว·คันโต", "Tokyo & Kanto", "Tokyo et Kantō", "طوكيو وكانتو", "टोक्यो और कांटो"], "s.japan.kansai": ["오사카/간사이", "Osaka / Kansai", "大阪·关西", "大阪·關西", "大阪・関西", "Осака и Кансай", "Osaka y Kansai", "Osaka·Kansai", "โอซาก้า·คันไซ", "Osaka & Kansai", "Osaka et Kansai", "أوساكا وكانساي", "ओसाका और कान्साई"], "s.japan.kyushu": ["큐슈(후쿠오카·대마도)", "Kyushu (Fukuoka · Tsushima)", "九州（福冈·对马）", "九州（福岡·對馬）", "九州（福岡・対馬）", "Кюсю (Фукуока, Цусима)", "Kyushu (Fukuoka y Tsushima)", "Kyushu (Fukuoka·Tsushima)", "คิวชู (ฟุกุโอกะ·สึชิมะ)", "Kyushu (Fukuoka & Tsushima)", "Kyushu (Fukuoka et Tsushima)", "كيوشو (فوكوكا وتسوشيما)", "क्यूशू (फुकुओका और सुशिमा)"], "s.japan.hokkaido": ["북해도", "Hokkaido", "北海道", "北海道", "北海道", "Хоккайдо", "Hokkaido", "Hokkaido", "ฮอกไกโด", "Hokkaido", "Hokkaïdo", "هوكايدو", "होक्काइदो"], "s.japan.okinawa": ["오키나와", "Okinawa", "冲绳", "沖繩", "沖縄", "Окинава", "Okinawa", "Okinawa", "โอกินาวา", "Okinawa", "Okinawa", "أوكيناوا", "ओकिनावा"], "s.japan.other": ["기타 일본", "Other Japan", "日本其他", "日本其他", "その他（日本）", "Другая Япония", "Otras zonas de Japón", "Nhật Bản khác", "ญี่ปุ่นอื่นๆ", "Jepang lainnya", "Autres régions du Japon", "مناطق أخرى من اليابان", "अन्य जापान"], "s.sea.danang": ["다낭", "Da Nang", "岘港", "峴港", "ダナン", "Дананг", "Da Nang", "Đà Nẵng", "ดานัง", "Da Nang", "Đà Nẵng", "دانانغ", "दा नांग"], "s.sea.hanoi_sapa": ["하노이/사파", "Hanoi / Sapa", "河内·沙巴", "河內·沙壩", "ハノイ・サパ", "Ханой и Сапа", "Hanói y Sapa", "Hà Nội·Sapa", "ฮานอย·ซาปา", "Hanoi & Sapa", "Hanoï et Sapa", "هانوي وسابا", "हनोई और सापा"], "s.sea.nhatrang_phuquoc": ["나트랑/푸꾸옥", "Nha Trang / Phu Quoc", "芽庄·富国", "芽莊·富國", "ニャチャン・フーコック", "Нячанг и Фукуок", "Nha Trang y Phú Quốc", "Nha Trang·Phú Quốc", "นาตรัง·ฟูก๊วก", "Nha Trang & Phu Quoc", "Nha Trang et Phú Quốc", "نها ترانغ وفو كوك", "ना ट्रांग और फू क्वोक"], "s.sea.thailand": ["방콕/태국", "Bangkok / Thailand", "曼谷·泰国", "曼谷·泰國", "バンコク・タイ", "Бангкок и Таиланд", "Bangkok y Tailandia", "Bangkok·Thái Lan", "กรุงเทพฯ·ไทย", "Bangkok & Thailand", "Bangkok et Thaïlande", "بانكوك وتايلاند", "बैंकॉक और थाईलैंड"], "s.sea.bali_sg": ["발리/싱가포르", "Bali / Singapore", "巴厘岛·新加坡", "峇里島·新加坡", "バリ・シンガポール", "Бали и Сингапур", "Bali y Singapur", "Bali·Singapore", "บาหลี·สิงคโปร์", "Bali & Singapura", "Bali et Singapour", "بالي وسنغافورة", "बाली और सिंगापुर"], "s.sea.malaysia": ["말레이시아", "Malaysia", "马来西亚", "馬來西亞", "マレーシア", "Малайзия", "Malasia", "Malaysia", "มาเลเซีย", "Malaysia", "Malaisie", "ماليزيا", "मलेशिया"], "s.sea.philippines": ["필리핀", "Philippines", "菲律宾", "菲律賓", "フィリピン", "Филиппины", "Filipinas", "Philippines", "ฟิลิปปินส์", "Filipina", "Philippines", "الفلبين", "फ़िलीपींस"], "s.sea.other": ["기타 동남아", "Other Southeast Asia", "东南亚其他", "東南亞其他", "その他（東南アジア）", "Другая Юго-Восточная Азия", "Otros del sudeste asiático", "Đông Nam Á khác", "เอเชียตะวันออกเฉียงใต้อื่นๆ", "Asia Tenggara lainnya", "Autres régions d’Asie du Sud-Est", "مناطق أخرى من جنوب شرق آسيا", "अन्य दक्षिण-पूर्व एशिया"], "s.europe.west": ["서유럽", "Western Europe", "西欧", "西歐", "西ヨーロッパ", "Западная Европа", "Europa Occidental", "Tây Âu", "ยุโรปตะวันตก", "Eropa Barat", "Europe de l’Ouest", "أوروبا الغربية", "पश्चिमी यूरोप"], "s.europe.east": ["동유럽", "Eastern Europe", "东欧", "東歐", "東ヨーロッパ", "Восточная Европа", "Europa Oriental", "Đông Âu", "ยุโรปตะวันออก", "Eropa Timur", "Europe de l’Est", "أوروبا الشرقية", "पूर्वी यूरोप"], "s.europe.north": ["북유럽", "Northern Europe", "北欧", "北歐", "北ヨーロッパ", "Северная Европа", "Europa del Norte", "Bắc Âu", "ยุโรปเหนือ", "Eropa Utara", "Europe du Nord", "أوروبا الشمالية", "उत्तरी यूरोप"], "s.europe.caucasus_med": ["코카서스/지중해", "Caucasus / Mediterranean", "高加索·地中海", "高加索·地中海", "コーカサス・地中海", "Кавказ и Средиземноморье", "Cáucaso y Mediterráneo", "Kavkaz·Địa Trung Hải", "คอเคซัส·เมดิเตอร์เรเนียน", "Kaukasus & Mediterania", "Caucase et Méditerranée", "القوقاز والبحر المتوسط", "काकेशस और भूमध्य सागर"], "s.europe.other": ["기타 유럽", "Other Europe", "欧洲其他", "歐洲其他", "その他（ヨーロッパ）", "Другая Европа", "Otras zonas de Europa", "Châu Âu khác", "ยุโรปอื่นๆ", "Eropa lainnya", "Autres régions d’Europe", "مناطق أخرى من أوروبا", "अन्य यूरोप"], "s.america.useast": ["미동부", "US East", "美东", "美東", "アメリカ東部", "Восток США", "Este de EE. UU.", "Miền Đông Hoa Kỳ", "สหรัฐฝั่งตะวันออก", "AS Timur", "Est des États-Unis", "شرق الولايات المتحدة", "पूर्वी अमेरिका"], "s.america.uswest": ["미서부", "US West", "美西", "美西", "アメリカ西部", "Запад США", "Oeste de EE. UU.", "Miền Tây Hoa Kỳ", "สหรัฐฝั่งตะวันตก", "AS Barat", "Ouest des États-Unis", "غرب الولايات المتحدة", "पश्चिमी अमेरिका"], "s.america.north_canada": ["미북부/캐나다", "US North / Canada", "美北·加拿大", "美北·加拿大", "アメリカ北部・カナダ", "Север США и Канада", "Norte de EE. UU. y Canadá", "Miền Bắc Hoa Kỳ·Canada", "สหรัฐฝั่งเหนือ·แคนาดา", "AS Utara & Kanada", "Nord des États-Unis et Canada", "شمال الولايات المتحدة وكندا", "उत्तरी अमेरिका और कनाडा"], "s.america.hawaii": ["하와이", "Hawaii", "夏威夷", "夏威夷", "ハワイ", "Гавайи", "Hawái", "Hawaii", "ฮาวาย", "Hawaii", "Hawaï", "هاواي", "हवाई"], "s.america.other": ["기타 미주", "Other Americas", "美洲其他", "美洲其他", "その他（米州）", "Другая Америка", "Otras Américas", "Châu Mỹ khác", "อเมริกาอื่นๆ", "Amerika lainnya", "Autres régions d’Amérique", "مناطق أخرى من الأمريكتين", "अन्य अमेरिका"], "s.oceania.sydney": ["시드니", "Sydney", "悉尼", "雪梨", "シドニー", "Сидней", "Sídney", "Sydney", "ซิดนีย์", "Sydney", "Sydney", "سيدني", "सिडनी"], "s.oceania.goldcoast": ["골드코스트", "Gold Coast", "黄金海岸", "黃金海岸", "ゴールドコースト", "Голд-Кост", "Gold Coast", "Gold Coast", "โกลด์โคสต์", "Gold Coast", "Gold Coast", "جولد كوست", "गोल्ड कोस्ट"], "s.oceania.newzealand": ["뉴질랜드", "New Zealand", "新西兰", "紐西蘭", "ニュージーランド", "Новая Зеландия", "Nueva Zelanda", "New Zealand", "นิวซีแลนด์", "Selandia Baru", "Nouvelle-Zélande", "نيوزيلندا", "न्यूज़ीलैंड"], "s.oceania.guam": ["괌/남태평양", "Guam / South Pacific", "关岛·南太平洋", "關島·南太平洋", "グアム・南太平洋", "Гуам и Южная Пацифика", "Guam y Pacífico Sur", "Guam·Nam Thái Bình Dương", "กวม·แปซิฟิกใต้", "Guam & Pasifik Selatan", "Guam et Pacifique Sud", "غوام وجنوب المحيط الهادئ", "गुआम और दक्षिण प्रशांत"], "s.oceania.other": ["기타 대양주", "Other Oceania", "大洋洲其他", "大洋洲其他", "その他（オセアニア）", "Другая Океания", "Otras zonas de Oceanía", "Châu Đại Dương khác", "โอเชียเนียอื่นๆ", "Oseania lainnya", "Autres régions d’Océanie", "مناطق أخرى من أوقيانوسيا", "अन्य ओशिनिया"], "s.russia_ca.moscow": ["모스크바/상트", "Moscow / St. Petersburg", "莫斯科·圣彼得堡", "莫斯科·聖彼得堡", "モスクワ・サンクトペテルブルク", "Москва и Санкт-Петербург", "Moscú y San Petersburgo", "Moskva·Saint Petersburg", "มอสโก·เซนต์ปีเตอร์สเบิร์ก", "Moskwa & Sankt Peterburg", "Moscou et Saint-Pétersbourg", "موسكو وسانت بطرسبرغ", "मॉस्को और सेंट पीटर्सबर्ग"], "s.russia_ca.vladivostok": ["블라디보스토크", "Vladivostok", "符拉迪沃斯托克", "符拉迪沃斯托克", "ウラジオストク", "Владивосток", "Vladivostok", "Vladivostok", "วลาดีวอสตอค", "Vladivostok", "Vladivostok", "فلاديفوستوك", "व्लादिवोस्तोक"], "s.russia_ca.almaty": ["알마티", "Almaty", "阿拉木图", "阿拉木圖", "アルマトイ", "Алматы", "Almatý", "Almaty", "อัลมาตี", "Almaty", "Almaty", "ألماتي", "अल्माटी"], "s.russia_ca.uzbekistan": ["우즈베키스탄", "Uzbekistan", "乌兹别克斯坦", "烏茲別克斯坦", "ウズベキスタン", "Узбекистан", "Uzbekistán", "Uzbekistan", "อุซเบกิสถาน", "Uzbekistan", "Ouzbékistan", "أوزبكستان", "उज़्बेकिस्तान"], "s.russia_ca.caucasus": ["코카서스", "Caucasus", "高加索", "高加索", "コーカサス", "Кавказ", "Cáucaso", "Kavkaz", "คอเคซัส", "Kaukasus", "Caucase", "القوقاز", "काकेशस"], "s.russia_ca.other": ["기타 러시아·중앙아", "Other Russia & Central Asia", "其他俄罗斯·中亚", "其他俄羅斯·中亞", "その他（ロシア・中央アジア）", "Другая Россия и Центральная Азия", "Otras zonas de Rusia y Asia Central", "Nga·Trung Á khác", "รัสเซีย·เอเชียกลางอื่นๆ", "Rusia & Asia Tengah lainnya", "Autres régions de Russie et d’Asie centrale", "مناطق أخرى من روسيا وآسيا الوسطى", "अन्य रूस और मध्य एशिया"], "s.taiwan.taipei": ["타이베이", "Taipei", "台北", "台北", "台北", "Тайбэй", "Taipéi", "Đài Bắc", "ไทเป", "Taipei", "Taipei", "تايبيه", "ताइपेई"], "s.taiwan.hongkong": ["홍콩·마카오", "Hong Kong · Macau", "香港·澳门", "香港·澳門", "香港・マカオ", "Гонконг и Макао", "Hong Kong y Macao", "Hồng Kông·Ma Cao", "ฮ่องกง·มาเก๊า", "Hong Kong & Makau", "Hong Kong et Macao", "هونغ كونغ وماكاو", "हॉन्गकॉन्ग और मकाऊ"], "s.taiwan.kaohsiung": ["가오슝", "Kaohsiung", "高雄", "高雄", "高雄", "Гаосюн", "Kaohsiung", "Cao Hùng", "เกาสง", "Kaohsiung", "Kaohsiung", "كاوهسيونغ", "काओशियोंग"], "s.taiwan.other": ["기타 대만", "Other Taiwan", "台湾其他", "台灣其他", "その他（台湾）", "Другой Тайвань", "Otras zonas de Taiwán", "Đài Loan khác", "ไต้หวันอื่นๆ", "Taiwan lainnya", "Autres régions de Taïwan", "مناطق أخرى من تايوان", "अन्य ताइवान"], "s.africa.southafrica": ["남아공", "South Africa", "南非", "南非", "南アフリカ", "ЮАР", "Sudáfrica", "Nam Phi", "แอฟริกาใต้", "Afrika Selatan", "Afrique du Sud", "جنوب أفريقيا", "दक्षिण अफ़्रीका"], "s.africa.kenya_tanzania": ["케냐·탄자니아", "Kenya · Tanzania", "肯尼亚·坦桑尼亚", "肯亞·坦尚尼亞", "ケニア・タンザニア", "Кения и Танзания", "Kenia y Tanzania", "Kenya·Tanzania", "เคนยา·แทนซาเนีย", "Kenya & Tanzania", "Kenya et Tanzanie", "كينيا وتنزانيا", "केन्या और तंज़ानिया"], "s.africa.namibia_zimbabwe": ["나미비아·짐바브웨", "Namibia · Zimbabwe", "纳米比亚·津巴布韦", "納米比亞·辛巴威", "ナミビア・ジンバブエ", "Намибия и Зимбабве", "Namibia y Zimbabue", "Namibia·Zimbabwe", "นามิเบีย·ซิมบับเว", "Namibia & Zimbabwe", "Namibie et Zimbabwe", "ناميبيا وزيمبابوي", "नामीबिया और ज़िम्बाब्वे"], "s.africa.madagascar": ["마다가스카르", "Madagascar", "马达加斯加", "馬達加斯加", "マダガスカル", "Мадагаскар", "Madagascar", "Madagascar", "มาดากัสการ์", "Madagaskar", "Madagascar", "مدغشقر", "मेडागास्कर"], "s.africa.other": ["기타 아프리카", "Other Africa", "非洲其他", "非洲其他", "その他（アフリカ）", "Другая Африка", "Otras zonas de África", "Châu Phi khác", "แอฟริกาอื่นๆ", "Afrika lainnya", "Autres régions d’Afrique", "مناطق أخرى من أفريقيا", "अन्य अफ़्रीका"], "s.golf.korea": ["국내", "Korea", "国内", "國內", "国内", "Корея", "Corea", "Nội địa", "ในประเทศ", "Domestik", "National", "محلي", "घरेलू"], "s.golf.japan": ["일본", "Japan", "日本", "日本", "日本", "Япония", "Japón", "Nhật Bản", "ญี่ปุ่น", "Jepang", "Japon", "اليابان", "जापान"], "s.golf.sea": ["동남아", "Southeast Asia", "东南亚", "東南亞", "東南アジア", "Юго-Восточная Азия", "Sudeste asiático", "Đông Nam Á", "เอเชียตะวันออกเฉียงใต้", "Asia Tenggara", "Asie du Sud-Est", "جنوب شرق آسيا", "दक्षिण-पूर्व एशिया"], "s.golf.china": ["중국", "China", "中国", "中國", "中国", "Китай", "China", "Trung Quốc", "จีน", "Tiongkok", "Chine", "الصين", "चीन"], "s.golf.other": ["기타", "Other", "其他", "其他", "その他", "Другое", "Otros", "Khác", "อื่นๆ", "Lainnya", "Autres", "أخرى", "अन्य"], "m.zh": ["중화권", "Greater China", "大中华区", "大中華區", "中華圏", "Большой Китай", "Gran China", "Đại Trung Hoa", "จีนGreater China", "Tiongkok Raya", "Grande Chine", "الصين الكبرى", "ग्रेटर चाइना"], "m.sea": ["동남아권", "Southeast Asia", "东南亚", "東南亞", "東南アジア", "Юго-Восточная Азия", "Sudeste asiático", "Đông Nam Á", "เอเชียตะวันออกเฉียงใต้", "Asia Tenggara", "Asie du Sud-Est", "جنوب شرق آسيا", "दक्षिण-पूर्व एशिया"], "m.jp": ["일본", "Japan", "日本", "日本", "日本", "Япония", "Japón", "Nhật Bản", "ญี่ปุ่น", "Jepang", "Japon", "اليابان", "जापान"], "m.eu": ["미주·유럽", "Americas & Europe", "美洲·欧洲", "美洲·歐洲", "米州・ヨーロッパ", "Америка и Европа", "América y Europa", "Châu Mỹ·Châu Âu", "อเมริกา·ยุโรป", "Amerika & Eropa", "Amériques et Europe", "الأمريكتان وأوروبا", "अमेरिका और यूरोप"], "m.ru": ["러시아·CIS", "Russia & CIS", "俄罗斯·独联体", "俄羅斯·獨立國協", "ロシア・CIS", "Россия и СНГ", "Rusia y CEI", "Nga·SNG", "รัสเซีย·CIS", "Rusia & CIS", "Russie et CEI", "روسيا ورابطة الدول المستقلة", "रूस और सीआईएस"], "m.latam": ["중남미·중동", "Latin America & Middle East", "中南美·中东", "中南美·中東", "中南米・中東", "Латинская Америка и Ближний Восток", "América Latina y Oriente Medio", "Mỹ Latinh·Trung Đông", "ลาตินอเมริกา·ตะวันออกกลาง", "Amerika Latin & Timur Tengah", "Amérique latine et Moyen-Orient", "أمريكا اللاتينية والشرق الأوسط", "लैटिन अमेरिका और मध्य पूर्व"], "m.all": ["전체", "All", "全部", "全部", "すべて", "Все", "Todos", "Tất cả", "ทั้งหมด", "Semua", "Tous", "الكل", "सभी"], "ms.zh.cn": ["중국(본토)", "Mainland China", "中国大陆", "中國大陸", "中国本土", "Материковый Китай", "China continental", "Trung Quốc đại lục", "จีนแผ่นดินใหญ่", "Tiongkok Daratan", "Chine continentale", "الصين القارية", "मुख्य भूमि चीन"], "ms.zh.hk": ["홍콩", "Hong Kong", "香港", "香港", "香港", "Гонконг", "Hong Kong", "Hồng Kông", "ฮ่องกง", "Hong Kong", "Hong Kong", "هونغ كونغ", "हॉन्गकॉन्ग"], "ms.zh.tw": ["대만", "Taiwan", "台湾", "台灣", "台湾", "Тайвань", "Taiwán", "Đài Loan", "ไต้หวัน", "Taiwan", "Taïwan", "تايوان", "ताइवान"], "ms.sea.vn": ["베트남", "Vietnam", "越南", "越南", "ベトナム", "Вьетнам", "Vietnam", "Việt Nam", "เวียดนาม", "Vietnam", "Viêt Nam", "فيتنام", "वियतनाम"], "ms.sea.th": ["태국", "Thailand", "泰国", "泰國", "タイ", "Таиланд", "Tailandia", "Thái Lan", "ไทย", "Thailand", "Thaïlande", "تايلاند", "थाईलैंड"], "ms.sea.ph": ["필리핀", "Philippines", "菲律宾", "菲律賓", "フィリピン", "Филиппины", "Filipinas", "Philippines", "ฟิลิปปินส์", "Filipina", "Philippines", "الفلبين", "फ़िलीपींस"], "ms.sea.sg": ["싱가포르", "Singapore", "新加坡", "新加坡", "シンガポール", "Сингапур", "Singapur", "Singapore", "สิงคโปร์", "Singapura", "Singapour", "سنغافورة", "सिंगापुर"], "ms.sea.etc": ["기타", "Other", "其他", "其他", "その他", "Другие", "Otros", "Khác", "อื่นๆ", "Lainnya", "Autres", "أخرى", "अन्य"], "ms.eu.us": ["미국", "United States", "美国", "美國", "アメリカ", "США", "Estados Unidos", "Hoa Kỳ", "สหรัฐอเมริกา", "Amerika Serikat", "États-Unis", "الولايات المتحدة", "संयुक्त राज्य अमेरिका"], "ms.eu.ca": ["캐나다", "Canada", "加拿大", "加拿大", "カナダ", "Канада", "Canadá", "Canada", "แคนาดา", "Kanada", "Canada", "كندا", "कनाडा"], "ms.eu.eu": ["유럽", "Europe", "欧洲", "歐洲", "ヨーロッパ", "Европа", "Europa", "Châu Âu", "ยุโรป", "Eropa", "Europe", "أوروبا", "यूरोप"], "ms.ru.ru": ["러시아", "Russia", "俄罗斯", "俄羅斯", "ロシア", "Россия", "Rusia", "Nga", "รัสเซีย", "Rusia", "Russie", "روسيا", "रूस"], "ms.ru.kz": ["카자흐스탄", "Kazakhstan", "哈萨克斯坦", "哈薩克", "カザフスタン", "Казахстан", "Kazajistán", "Kazakhstan", "คาซัคสถาน", "Kazakhstan", "Kazakhstan", "كازاخستان", "कज़ाख़िस्तान"], "ms.ru.uz": ["우즈베키스탄", "Uzbekistan", "乌兹别克斯坦", "烏茲別克斯坦", "ウズベキスタン", "Узбекистан", "Uzbekistán", "Uzbekistan", "อุซเบกิสถาน", "Uzbekistan", "Ouzbékistan", "أوزبكستان", "उज़्बेकिस्तान"], "ms.latam.latam": ["중남미", "Latin America", "中南美", "中南美", "中南米", "Латинская Америка", "América Latina", "Mỹ Latinh", "ลาตินอเมริกา", "Amerika Latin", "Amérique latine", "أمريكا اللاتينية", "लैटिन अमेरिका"], "ms.latam.me": ["중동", "Middle East", "中东", "中東", "中東", "Ближний Восток", "Oriente Medio", "Trung Đông", "ตะวันออกกลาง", "Timur Tengah", "Moyen-Orient", "الشرق الأوسط", "मध्य पूर्व"], "g.world": ["세계일주", "World Tours", "环游世界", "環遊世界", "世界一周", "Кругосветные туры", "Vuelta al mundo", "Vòng quanh thế giới", "รอบโลก", "Keliling dunia", "Tour du monde", "رحلات حول العالم", "विश्व यात्रा"], "s.world.global": ["4대륙 일주", "Four-continent loop", "四大洲环游", "四大洲環遊", "4大陸周遊", "Четыре континента", "Vuelta por cuatro continentes", "Bốn châu lục", "สี่ทวีป", "Empat benua", "Boucle de quatre continents", "جولة أربع قارات", "चार महाद्वीप यात्रा"], "s.china.silkroad": ["실크로드·서북", "Silk Road & Northwest", "丝绸之路·西北", "絲路·西北", "シルクロード・西北", "Шёлковый путь · Северо-Запад", "Ruta de la Seda · Noroeste", "Con đường tơ lụa · Tây Bắc", "เส้นทางสายไหม · ตะวันตกเฉียงเหนือ", "Jalur Sutra · Barat Laut", "Route de la Soie · Nord-Ouest", "طريق الحرير · الشمال الغربي", "रेशम मार्ग · उत्तर-पश्चिम"], "s.china.china_all": ["중국 전국일주", "China Grand Tour", "中国全境环游", "中國全境環遊", "中国周遊", "Вся страна · Китай", "Gran vuelta por China", "Vòng quanh Trung Quốc", "ทัวร์จีนรอบประเทศ", "Keliling Tiongkok", "Grand tour de Chine", "جولة الصين الكبرى", "चीन की विशाल यात्रा"], "s.sea.vietnam_all": ["베트남 종단 일주", "Vietnam Grand Tour", "越南纵贯全境", "越南縱貫全境", "ベトナム縦断周遊", "Вьетнам с севера на юг", "Vietnam de norte a sur", "Xuyên Việt", "เวียดนามเหนือจรดใต้", "Vietnam utara–selatan", "Vietnam du nord au sud", "فيتنام من الشمال إلى الجنوب", "वियतनाम उत्तर से दक्षिण"]};
  var OUT = [{"key": "all", "lab": "g.all", "subs": []}, {"key": "world", "lab": "g.world", "subs": [{"key": "global", "lab": "s.world.global"}]}, {"key": "china", "lab": "g.china", "subs": [{"key": "china_all", "lab": "s.china.china_all"}, {"key": "silkroad", "lab": "s.china.silkroad"}, {"key": "zhangjiajie", "lab": "s.china.zhangjiajie"}, {"key": "huangshan", "lab": "s.china.huangshan"}, {"key": "shanghai", "lab": "s.china.shanghai"}, {"key": "beijing", "lab": "s.china.beijing"}, {"key": "yangzhou", "lab": "s.china.yangzhou"}, {"key": "guangzhou", "lab": "s.china.guangzhou"}, {"key": "guilin", "lab": "s.china.guilin"}, {"key": "southwest", "lab": "s.china.southwest"}, {"key": "guizhou", "lab": "s.china.guizhou"}, {"key": "haikou", "lab": "s.china.haikou"}, {"key": "wuyishan", "lab": "s.china.wuyishan"}, {"key": "jiangxi", "lab": "s.china.jiangxi"}, {"key": "hongkong", "lab": "s.china.hongkong"}, {"key": "other", "lab": "s.china.other"}]}, {"key": "japan", "lab": "g.japan", "subs": [{"key": "tokyo", "lab": "s.japan.tokyo"}, {"key": "kansai", "lab": "s.japan.kansai"}, {"key": "kyushu", "lab": "s.japan.kyushu"}, {"key": "hokkaido", "lab": "s.japan.hokkaido"}, {"key": "okinawa", "lab": "s.japan.okinawa"}, {"key": "other", "lab": "s.japan.other"}]}, {"key": "sea", "lab": "g.sea", "subs": [{"key": "vietnam_all", "lab": "s.sea.vietnam_all"}, {"key": "danang", "lab": "s.sea.danang"}, {"key": "hanoi_sapa", "lab": "s.sea.hanoi_sapa"}, {"key": "nhatrang_phuquoc", "lab": "s.sea.nhatrang_phuquoc"}, {"key": "thailand", "lab": "s.sea.thailand"}, {"key": "bali_sg", "lab": "s.sea.bali_sg"}, {"key": "malaysia", "lab": "s.sea.malaysia"}, {"key": "philippines", "lab": "s.sea.philippines"}, {"key": "other", "lab": "s.sea.other"}]}, {"key": "europe", "lab": "g.europe", "subs": [{"key": "west", "lab": "s.europe.west"}, {"key": "east", "lab": "s.europe.east"}, {"key": "north", "lab": "s.europe.north"}, {"key": "caucasus_med", "lab": "s.europe.caucasus_med"}, {"key": "other", "lab": "s.europe.other"}]}, {"key": "america", "lab": "g.america", "subs": [{"key": "useast", "lab": "s.america.useast"}, {"key": "uswest", "lab": "s.america.uswest"}, {"key": "north_canada", "lab": "s.america.north_canada"}, {"key": "hawaii", "lab": "s.america.hawaii"}, {"key": "other", "lab": "s.america.other"}]}, {"key": "oceania", "lab": "g.oceania", "subs": [{"key": "sydney", "lab": "s.oceania.sydney"}, {"key": "goldcoast", "lab": "s.oceania.goldcoast"}, {"key": "newzealand", "lab": "s.oceania.newzealand"}, {"key": "guam", "lab": "s.oceania.guam"}, {"key": "other", "lab": "s.oceania.other"}]}, {"key": "russia_ca", "lab": "g.russia_ca", "subs": [{"key": "moscow", "lab": "s.russia_ca.moscow"}, {"key": "vladivostok", "lab": "s.russia_ca.vladivostok"}, {"key": "almaty", "lab": "s.russia_ca.almaty"}, {"key": "uzbekistan", "lab": "s.russia_ca.uzbekistan"}, {"key": "caucasus", "lab": "s.russia_ca.caucasus"}, {"key": "other", "lab": "s.russia_ca.other"}]}, {"key": "taiwan", "lab": "g.taiwan", "subs": [{"key": "taipei", "lab": "s.taiwan.taipei"}, {"key": "hongkong", "lab": "s.taiwan.hongkong"}, {"key": "kaohsiung", "lab": "s.taiwan.kaohsiung"}, {"key": "other", "lab": "s.taiwan.other"}]}, {"key": "africa", "lab": "g.africa", "subs": [{"key": "southafrica", "lab": "s.africa.southafrica"}, {"key": "kenya_tanzania", "lab": "s.africa.kenya_tanzania"}, {"key": "namibia_zimbabwe", "lab": "s.africa.namibia_zimbabwe"}, {"key": "madagascar", "lab": "s.africa.madagascar"}, {"key": "other", "lab": "s.africa.other"}]}, {"key": "golf", "lab": "g.golf", "subs": [{"key": "korea", "lab": "s.golf.korea"}, {"key": "japan", "lab": "s.golf.japan"}, {"key": "sea", "lab": "s.golf.sea"}, {"key": "china", "lab": "s.golf.china"}, {"key": "other", "lab": "s.golf.other"}]}, {"key": "other", "lab": "g.other", "subs": []}];
  var MARKETS = [{"key": "zh", "lab": "m.zh", "subs": [{"key": "cn", "lab": "ms.zh.cn"}, {"key": "hk", "lab": "ms.zh.hk"}, {"key": "tw", "lab": "ms.zh.tw"}]}, {"key": "sea", "lab": "m.sea", "subs": [{"key": "vn", "lab": "ms.sea.vn"}, {"key": "th", "lab": "ms.sea.th"}, {"key": "ph", "lab": "ms.sea.ph"}, {"key": "sg", "lab": "ms.sea.sg"}, {"key": "etc", "lab": "ms.sea.etc"}]}, {"key": "jp", "lab": "m.jp", "subs": []}, {"key": "eu", "lab": "m.eu", "subs": [{"key": "us", "lab": "ms.eu.us"}, {"key": "ca", "lab": "ms.eu.ca"}, {"key": "eu", "lab": "ms.eu.eu"}]}, {"key": "ru", "lab": "m.ru", "subs": [{"key": "ru", "lab": "ms.ru.ru"}, {"key": "kz", "lab": "ms.ru.kz"}, {"key": "uz", "lab": "ms.ru.uz"}]}, {"key": "latam", "lab": "m.latam", "subs": [{"key": "latam", "lab": "ms.latam.latam"}, {"key": "me", "lab": "ms.latam.me"}]}];
  var CODE_SUB = {"MTA-OB-SOU": {g: "china", s: ["guangzhou", "guilin"]}, "MTA-OB-KIX": "kansai", "MTA-OB-KYU4": "kyushu", "MTA-OB-CTS4": "hokkaido", "MTA-GF16": "kyushu", "MTA-FIT-OSA3": "kansai", "MTA-FIT-TYO4": "tokyo", "MTA-OB-TYO4": "tokyo", "MTA-OB-OSA4": "kansai", "MTA-OB-HKD5": "hokkaido", "MTA-OB-SAP3": "hanoi_sapa", "MTA-OB-DAD": "danang", "MTA-OB-DAD5": "danang", "MTA-VN-NHA5": "nhatrang_phuquoc", "MTA-VN-PQC5": "nhatrang_phuquoc", "MTA-VN-DAD4": "danang", "MTA-OB-DAD6": "danang", "MTA-OB-PQC5": "nhatrang_phuquoc", "MTA-OB-BKK5": "thailand", "MTA-OB-BKK6": "thailand", "MTA-OB-KCH": "malaysia", "MTA-OB-TPE4": "taipei", "MTA-OB-HKG4": "hongkong", "MTA-OB-WYS4": "wuyishan", "MTA-OB-HAK3": "haikou", "MTA-OB-HAK4": "haikou", "MTA-OB-HAK23": "haikou", "MTA-OB-HAK34F": "haikou", "MTA-OB-HAK34T": "haikou", "MTA-OB-HAK45": "haikou", "MTA-OB-GZ5": "guizhou", "MTA-OB-GZ5D": "guizhou", "MTA-OB-GZ4D": "guizhou", "MTA-OB-YZ3": "yangzhou", "MTA-OB-YZ4": "yangzhou", "MTA-OB-WXG4": "jiangxi", "MTA-OB-LSN4": "jiangxi", "MTA-OB-JXC6": "jiangxi", "MTA-OB-CAN3": "guangzhou", "MTA-OB-CAN4": "guangzhou", "MTA-OB-CN12": "southwest", "MTA-OB-EUR10": "east", "MTA-OB-ESP9": "west", "MTA-FIT-PAR7": "west", "MTA-WD-ATC7": "east", "MTA-WD-ESP8": "west", "MTA-OB-SYD6": "sydney", "MTA-OB-GUM4": "guam", "MTA-OB-SYDG6": "goldcoast", "MTA-OB-HNL6": "hawaii", "MTA-NA-QBC3": "north_canada", "MTA-NA-RKY4": "north_canada", "MTA-NA-AUR4": "north_canada", "MTA-NA-WST7": "uswest", "MTA-OB-USW9": "uswest", "MTA-AF-CPT2": "southafrica", "MTA-AF-PEN1": "southafrica", "MTA-AF-VF3": "namibia_zimbabwe", "MTA-AF-VF7": "namibia_zimbabwe", "MTA-AF-SOA11": "namibia_zimbabwe", "MTA-AF-NAM4": "namibia_zimbabwe", "MTA-AF-ALL14": "southafrica", "MTA-AF-KT7": "kenya_tanzania", "MTA-AF-SER4": "kenya_tanzania", "MTA-AF-SK7": "kenya_tanzania", "MTA-AF-KIL6": "kenya_tanzania", "MTA-AF-MDG8": "madagascar", "MTA-AF-TRK20": "southafrica", "MTA-AF-CPT30": "southafrica", "MTA-AF-VIP": "other", "MTA-WD-CAU10": "caucasus", "MTA-WD-CAU8": "caucasus", "MTA-WD-ALA5": "almaty", "MTA-WD-ALG5": "almaty", "MTA-WD-ALA6": "almaty", "MTA-WD-UZB6": "uzbekistan", "MTA-OB-JPALL": "other", "MTA-OB-TWALL": "other", "MTA-OB-THALL": "thailand", "MTA-OB-PHALL": "philippines", "MTA-OB-IDALL": "bali_sg", "MTA-OB-MYALL": "malaysia", "MTA-OB-EUALL": "west", "MTA-OB-ESALL": "west", "MTA-OB-EEALL": "east", "MTA-OB-NEALL": "north", "MTA-OB-TRALL": "caucasus_med", "MTA-OB-USALL": "useast", "MTA-OB-CAALL": "north_canada", "MTA-OB-AUALL": "sydney", "MTA-OB-NZALL": "newzealand", "MTA-OB-RUALL": "moscow", "MTA-OB-CENALL": "uzbekistan", "MTA-OB-EGALL": "other", "MTA-OB-MAALL": "other", "MTA-OB-KEALL": "kenya_tanzania"};
  var CODE_MKSUB = {"MTA-IN-SEOLAK5": ["cn"], "MTA-IN-BUSAN5": ["cn"], "MTA-IN-GYEONGJU5": ["cn"], "MTA-IN-GGI5": ["cn"], "MTA-IN-CHUNCHEON5": ["cn"], "MTA-RU-CHERRY7": ["ru"], "MTA-RU-MAY7": ["ru"], "MTA-RU-AUTUMN9": ["ru"], "MTA-RU-AUTUMN7": ["ru"], "MTA-RU-VAC7": ["ru"], "MTA-RU-SBG6": ["ru"], "MTA-RU-SBG7": ["ru"], "MTA-RU-SBG7CNY": ["ru"], "MTA-RU-STD7": ["ru"], "MTA-RU-LT6": ["ru"], "MTA-RU-LT7": ["ru"], "MTA-RU-KPOP7": ["ru"], "MTA-RU-KCUL7": ["ru"]};
  var KW_SUB = [["zhangjiajie", ["장가계", "장자제", "zhangjiajie"]], ["huangshan", ["황산", "huangshan"]], ["shanghai", ["상해", "상하이", "shanghai"]], ["beijing", ["북경", "베이징", "beijing"]], ["yangzhou", ["양저우", "양주", "yangzhou"]], ["guangzhou", ["광저우", "광주(중국)", "광주", "guangzhou", "canton"]], ["guilin", ["계림", "구이린", "양삭", "guilin", "yangshuo"]], ["guizhou", ["구이저우", "귀양", "guizhou", "guiyang"]], ["haikou", ["해구", "하이커우", "하이난", "haikou", "hainan"]], ["wuyishan", ["무이산", "상요", "wuyishan"]], ["jiangxi", ["장시성", "망선곡", "여산", "난창", "경덕진", "jiangxi", "망선"]], ["hongkong", ["홍콩", "마카오", "hong kong", "macau", "마카오"]], ["tokyo", ["도쿄", "동경", "하코네", "가마쿠라", "tokyo", "hakone", "kamakura"]], ["kansai", ["오사카", "교토", "나라", "간사이", "osaka", "kyoto", "nara", "kansai"]], ["kyushu", ["큐슈", "후쿠오카", "벳부", "유후인", "가고시마", "대마도", "kyushu", "fukuoka", "kagoshima", "tsushima"]], ["hokkaido", ["북해도", "홋카이도", "삿포로", "hokkaido", "sapporo"]], ["okinawa", ["오키나와", "okinawa"]], ["danang", ["다낭", "호이안", "da nang", "danang", "hoi an"]], ["hanoi_sapa", ["하노이", "사파", "판시판", "hanoi", "sapa"]], ["nhatrang_phuquoc", ["나트랑", "달랏", "푸꾸옥", "nha trang", "phu quoc"]], ["thailand", ["방콕", "파타야", "푸켓", "치앙마이", "태국", "bangkok", "pattaya", "phuket", "thailand"]], ["bali_sg", ["발리", "싱가포르", "bali", "singapore"]], ["malaysia", ["말레이시아", "쿠칭", "코타키나발루", "malaysia", "kuching"]], ["philippines", ["필리핀", "세부", "보라카이", "마닐라", "philippines", "cebu", "boracay"]], ["useast", ["미동부", "뉴욕", "워싱턴", "보스턴", "useast", "new york"]], ["uswest", ["미서부", "라스베가스", "그랜드캐년", "로스앤젤레스", "샌프란시스코", "uswest", "las vegas"]], ["north_canada", ["캐나다", "밴프", "퀘벡", "몬트리올", "옐로나이프", "로키", "canada", "banff", "yellowknife"]], ["hawaii", ["하와이", "hawaii"]], ["sydney", ["시드니", "sydney"]], ["goldcoast", ["골드코스트", "gold coast"]], ["newzealand", ["뉴질랜드", "new zealand"]], ["guam", ["괌", "사이판", "남태평양", "guam", "saipan"]], ["moscow", ["모스크바", "상트", "moscow", "st. petersburg"]], ["vladivostok", ["블라디보스토크", "vladivostok", "연해주"]], ["almaty", ["알마티", "천산", "almaty"]], ["uzbekistan", ["우즈베키스탄", "타슈켄트", "사마르칸드", "uzbekistan", "tashkent"]], ["caucasus", ["코카서스", "아르메니아", "조지아", "아제르바이잔", "caucasus", "armenia", "georgia"]], ["taipei", ["타이베이", "지우펀", "야류", "스펀", "taipei", "jiufen"]], ["kaohsiung", ["가오슝", "까오슝", "kaohsiung"]], ["southafrica", ["케이프타운", "남아공", "south africa", "cape town"]], ["kenya_tanzania", ["케냐", "탄자니아", "세렝게티", "킬리만자로", "kenya", "tanzania", "serengeti", "kilimanjaro"]], ["namibia_zimbabwe", ["나미비아", "짐바브웨", "빅토리아 폭포", "namibia", "zimbabwe", "victoria falls"]], ["madagascar", ["마다가스카르", "madagascar"]], ["east", ["동유럽", "체코", "오스트리아", "헝가리", "크로아티아", "프라하", "비엔나", "부다페스트", "eastern europe", "prague", "vienna", "budapest", "croatia"]], ["north", ["북유럽", "노르웨이", "아이슬란드", "핀란드", "스웨덴", "northern europe", "norway", "iceland"]], ["caucasus_med", ["지중해", "그리스", "터키", "이스라엘", "mediterranean", "greece", "turkey"]], ["west", ["서유럽", "프랑스", "스위스", "이탈리아", "스페인", "포르투갈", "영국", "독일", "파리", "런던", "western europe", "france", "swiss", "italy", "spain", "portugal", "london", "paris"]]];

  var ALIAS = {
    vietnam: 'sea', thailand: 'sea', malaysia: 'sea', philippines: 'sea', singapore: 'sea', indonesia: 'sea',
    caucasus: 'russia_ca', centralasia: 'russia_ca', russia: 'russia_ca',
    'russia-ca': 'russia_ca', russiaca: 'russia_ca',
    jeju: 'korea', inbound: 'korea', domestic: 'korea',
    hongkong: 'taiwan', 'zh': 'china', 'cn': 'china', jp: 'japan', 'zh-cn': 'china',
    'europe': 'europe', 'eu': 'europe', 'america': 'america', 'us': 'america',
    'ocean': 'oceania', 'australia': 'oceania', 'sea': 'sea', 'southeastasia': 'sea', 'southeast-asia': 'sea'
  };
  /* 2026-12-17 — 사전에 없는 언어(그리스어·히브리어 등)는 한국어가 아니라 영어로 */
  function li(lang) { var i = LANGS.indexOf(String(lang || 'ko')); return i < 0 ? LANGS.indexOf('en') : i; }
  function Lb(id, lang) { var a = L[id]; if (!a) return id; return a[li(lang)] || a[1] || a[0]; }
  function arr(list) { var o = {}, i; for (i = 0; i < list.length; i++) o[list[i].key] = list[i]; return o; }
  var OUTM = arr(OUT), MKM = arr(MARKETS);

  function normGroup(g) { var k = String(g || '').toLowerCase(); if (OUTM[k]) return k; if (ALIAS[k]) return ALIAS[k]; return k; }
  function outGroup(key) { return OUTM[normGroup(key)] || null; }
  function groupLabel(key, lang) { var g = OUTM[normGroup(key)]; return g ? Lb(g.lab, lang) : String(key || ''); }
  function firstLang(lang) { return li(lang) === 0 ? 'ko' : lang; }
  /* color label that is actually useful for both dictionary engines in non-Korean UI */
  function subsOf(groupKey) { var g = outGroup(groupKey); if (!g) return []; return g.subs.slice(); }
  function subLabel(groupKey, subKey, lang) {
    var g = outGroup(groupKey); if (!g) return subKey;
    for (var i = 0; i < g.subs.length; i++) if (g.subs[i].key === subKey) return Lb(g.subs[i].lab, lang);
    return subKey;
  }
  function market(key) { var k = String(key || '').toLowerCase(); return MKM[k] || null; }
  function marketLabel(key, lang) { var m = market(key); return m ? Lb(m.lab, lang) : String(key || ''); }
  function marketSubs(mk) { var m = market(mk); return m ? m.subs.slice() : []; }
  function marketSubLabel(mk, sub, lang) {
    var m = market(mk); if (!m) return sub;
    for (var i = 0; i < m.subs.length; i++) if (m.subs[i].key === sub) return Lb(m.subs[i].lab, lang);
    return sub;
  }

  /* ---- product → group / subregion --------------------------------------- */
  var REGION_GROUP = {
    china: 'china', japan: 'japan', vietnam: 'sea', thailand: 'sea', malaysia: 'sea', philippines: 'sea',
    indonesia: 'sea', singapore: 'sea', taiwan: 'taiwan', 'hongkong': 'taiwan',
    europe: 'europe', america: 'america', oceania: 'oceania',
    caucasus: 'russia_ca', centralasia: 'russia_ca', russia: 'russia_ca',
    africa: 'africa', southafrica: 'africa', namibia: 'africa', zimbabwe: 'africa', kenya: 'africa',
    tanzania: 'africa', madagascar: 'africa',
    korea: 'korea', jeju: 'korea', inbound: 'korea', world: 'world'
  };
  function groupOf(p) {
    if (!p) return 'other';
    if (p.taxGroup) return normGroup(p.taxGroup);
    if (p.group && OUTM[p.group]) return p.group;
    var r = String(p.region || '');
    if (REGION_GROUP[r]) return REGION_GROUP[r];
    if (OUTM[r]) return r;
    var cs = CODE_SUB[p.code];
    if (cs && cs.g) return cs.g;
    return 'other';
  }
  /* 상품 이름·요약에서 세부지역 키워드를 모두 찾습니다 (2026-12-20 확인 — 「광저우·계림」처럼
     두 도시가 함께 든 상품이 두 칩에 모두 뜨도록 첫 번째 하나만 쓰지 않습니다). */
  function kwSubs(p) {
    var s = String(((p && (p.ko || p.title || p.title_ko || '')) || '') + ' ' +
                   ((p && p.en) || '') + ' ' + ((p && (p.sum || p.summary_ko)) || '')).toLowerCase();
    var out = [];
    if (!s) return out;
    for (var i = 0; i < KW_SUB.length; i++) {
      var k = KW_SUB[i][0], kws = KW_SUB[i][1];
      if (out.indexOf(k) >= 0) continue;
      for (var j = 0; j < kws.length; j++) {
        var kw = String(kws[j]).toLowerCase();
        if (kw && s.indexOf(kw) >= 0) { out.push(k); break; }
      }
    }
    return out;
  }
  function kwSub(p) { var a = kwSubs(p); return a.length ? a[0] : ''; }
  /* 상품이 걸리는 세부지역 전체 — 코드표 → 이름 키워드 순서로 모으고,
     그 그룹의 칩에 실제로 있는 키만 남깁니다. 하나도 없으면 기타(other)로 보냅니다. */
  function productSubs(p) {
    if (!p) return [];
    if (Array.isArray(p.subregions) && p.subregions.length) return p.subregions.slice();
    if (p.subregion) return [p.subregion];
    if (p.taxSub) return [p.taxSub];
    var g = groupOf(p), gs = subsOf(g), out = [], i;
    var cs = CODE_SUB[p.code];
    if (cs) {
      var sv = (typeof cs === 'string') ? cs : cs.s;
      (Array.isArray(sv) ? sv : [sv]).forEach(function (k) { if (k && out.indexOf(k) < 0) out.push(k); });
    }
    if (!out.length) {
      kwSubs(p).forEach(function (k) {
        for (i = 0; i < gs.length; i++) if (gs[i].key === k) { if (out.indexOf(k) < 0) out.push(k); break; }
      });
    }
    if (!out.length) {
      for (i = 0; i < gs.length; i++) if (gs[i].key === 'other') { out.push('other'); break; }
    }
    return out;
  }
  function subOf(p) { var a = productSubs(p); return a.length ? a[0] : ''; }
  function subLabelOf(p, lang) { return subLabel(groupOf(p), subOf(p), lang) || ''; }
  function golfSubOf(p) {
    if (!p) return '';
    if (p.region === 'korea' || p.region === 'jeju') return 'korea';
    var g = groupOf(p);
    if (g === 'korea') return 'korea';
    if (g === 'japan' || g === 'sea' || g === 'china') return g;
    return 'other';
  }

  /* ---- inbound / domestic source-market (submarket) ----------------------- */
  var MK_ALIAS = { zh: 'zh', 'zh-cn': 'zh', cn: 'zh', china: 'zh', 'zh-tw': 'zh',
    sea: 'sea', vn: 'sea', th: 'sea', ph: 'sea', sg: 'sea', id: 'sea', my: 'sea',
    jp: 'jp', ja: 'jp', japan: 'jp', eu: 'eu', us: 'eu', ca: 'eu', europe: 'eu', en: 'eu',
    ru: 'ru', cis: 'ru', latam: 'latam', me: 'latam' };
  var ALL_MK = ['zh', 'sea', 'jp', 'eu', 'ru', 'latam'];
  function normMarket(m) { var k = String(m || '').toLowerCase(); return MK_ALIAS[k] || k; }
  function marketsOf(p) {
    if (p && p.markets && p.markets.length) {
      var out = [], i;
      for (i = 0; i < p.markets.length; i++) { var k = normMarket(p.markets[i]); if (k && out.indexOf(k) < 0) out.push(k); }
      if (out.length) return out;
    }
    return ALL_MK.slice();
  }
  function submarketsOf(p) {
    if (p && p.submarkets && p.submarkets.length) return p.submarkets.slice();
    if (p && p.code && CODE_MKSUB[p.code]) return CODE_MKSUB[p.code].slice();
    /* no market tags at all → only shown on the group's 「전체」 sub chip (keeps the old behaviour) */
    if (!(p && p.markets && p.markets.length)) return null;
    /* derive: every sub of every market the product is sold to */
    var mks = marketsOf(p), out = [], i, j;
    for (i = 0; i < mks.length; i++) {
      var ms = marketSubs(mks[i]);
      for (j = 0; j < ms.length; j++) if (out.indexOf(ms[j].key) < 0) out.push(ms[j].key);
    }
    if (!out.length) {
      /* market with no subs (e.g. jp) → mark all */
      for (i = 0; i < mks.length; i++) { var s = 'all:' + mks[i]; if (out.indexOf(s) < 0) out.push(s); }
    }
    return out;
  }
  function matchSubmarket(p, mk, sub) {
    if (!mk || mk === 'all') return true;
    if (marketsOf(p).indexOf(mk) < 0) return false;
    if (!sub || sub === 'all') return true;
    var list = submarketsOf(p);
    if (!list || !list.length) return false;
    return list.indexOf(sub) >= 0 || list.indexOf('all:' + mk) >= 0;
  }
  function matchOutbound(p, group, sub) {
    var g = normGroup(group);
    if (!g || g === 'all') return true;
    if (g === 'golf') {
      if (!/^MTA-GF/.test(String(p.code || ''))) return false;
      return (!sub || sub === 'all') || golfSubOf(p) === sub;
    }
    if (g === 'korea') return p.region === 'korea' || p.region === 'jeju' || p.region === 'inbound';
    if (groupOf(p) !== g) return false;
    if (!sub || sub === 'all') return true;
    return productSubs(p).indexOf(sub) >= 0;
  }

  window.MTA_TAX = {
    v: '20261220a',
    langs: LANGS,
    label: Lb,
    out: OUT,
    marketsList: MARKETS,
    normGroup: normGroup,
    groupOf: groupOf,
    outGroup: outGroup,
    groupLabel: groupLabel,
    subsOf: subsOf,
    subLabel: subLabel,
    subOf: subOf,
    productSubs: productSubs,
    kwSubs: kwSubs,
    subLabelOf: subLabelOf,
    golfSubOf: golfSubOf,
    market: market,
    marketLabel: marketLabel,
    marketSubs: marketSubs,
    marketSubLabel: marketSubLabel,
    marketsOf: marketsOf,
    submarketsOf: submarketsOf,
    matchSubmarket: matchSubmarket,
    matchOutbound: matchOutbound,
    codeSub: CODE_SUB
  };
})();

