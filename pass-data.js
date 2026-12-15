/*
  MAN TO MAN Korea / MEMBERS Tour — proprietary file: pass-data.js
  Origin: MTM-ORIGIN-20261216-KPASSPASS
  © 2026 MAN TO MAN Korea · MEMBERS Tour. All rights reserved.
  Unauthorized reproduction, distribution or automated collection is prohibited.
  https://memberstourkorea.com/rights.html

  Korea Pass · World Pass 보강 상품 (2026-12-16)
  · 국내(인바운드) 5종 · 해외(아웃바운드) 8종 — 요금은 price: null (파트너 입력 예정)
  · 상품 문구는 I18N(tour.<id>.*)에 넣고, 목록 항목은 DATA.tours / DATA.outbound 에 추가합니다.
  · DATA 정의 뒤, 화면을 그리기 전에 읽힙니다.
*/


Object.assign(I18N, {
 "tour.jej03.title": {
  "ko": "제주 인바운드 2박 3일 — 성산일출봉·우도·한라산 (외국인 고객)",
  "en": "Jeju Inbound 2N3D — Seongsan Ilchulbong, Udo, Hallasan (foreign guests)",
  "zh": "济州入境 3天2晚 — 城山日出峰·牛岛·汉拏山（外国客人）",
  "ja": "済州 訪韓 2泊3日 — 城山日出峰・牛島・漢拏山（外国人向け）",
  "ru": "Чеджу, въездной тур 2 ночи / 3 дня — Сонсан Ильчульбон, Удо, Халласан"
 },
 "tour.jej03.desc": {
  "ko": "제주공항에서 바로 시작하는 2박 3일. 협재 해변과 오설록, 한라산 어리목 코스, 성산일출봉과 우도까지 제주의 동·서부를 한 번에 봅니다. 영어·중국어 가이드와 전용 차량으로 이동하고, 숙소는 서귀포와 제주시 3성 호텔입니다.",
  "en": "Three days from Jeju airport: Hyeopjae beach and O'sulloc, the Eorimok trail on Hallasan, then Seongsan Ilchulbong and Udo by ferry. Private vehicle with an English- or Chinese-speaking guide, 3-star hotels in Seogwipo and Jeju City.",
  "zh": "从济州机场开始的3天2晚。西部挟才海滩与绿茶博物馆、汉拏山御里牧路线、城山日出峰与牛岛一次看完。含中文或英文导游、专车，西归浦与济州市3星酒店。",
  "ja": "済州空港から始まる2泊3日。挟才ビーチと緑茶博物館、漢拏山の御里牧コース、城山日出峰と牛島まで東西を一度に巡ります。英語または中国語ガイドと専用車、西帰浦と済州市の3つ星ホテル。",
  "ru": "Три дня с аэропорта Чеджу: пляж Хёпдже и музей чая, тропа Оримок на Халласан, затем Сонсан Ильчульбон и остров Удо. Гид на английском или китайском, личный автомобиль, отели 3* в Согвипхо и Чеджу."
 },
 "tour.jej03.hl": {
  "ko": "성산일출봉 입장 · 우도 도선 왕복 포함|한라산 어리목 코스 (코스 축약 가능)|영어·중국어 가이드 + 전용 차량",
  "en": "Seongsan Ilchulbong and return ferry to Udo included|Eorimok trail on Hallasan, can be shortened|English or Chinese guide with a private vehicle"
 },
 "tour.jej03.itin": {
  "ko": "1일차 제주공항 → 서귀포 — 10:30 제주국제공항 도착 · 가이드 미팅 · 전용차량으로 서부 이동 · 11:30 협재 해변 · 13:00 점심(해물뚝배기) · 14:30 오설록 티뮤지엄 · 16:30 천지연폭포 · 18:00 서귀포 숙소 체크인 · 19:00 저녁(흑돼지 구이)|2일차 한라산 → 서귀포 — 08:00 호텔 조식 · 09:00 한라산 어리목 탐방로 (윗세오름 왕복 약 3시간, 코스 축약 가능) · 13:00 점심(고기국수) · 15:00 서귀포 매일올레시장 · 17:00 자유시간 · 19:00 저녁(갈치조림)|3일차 성산일출봉 → 우도 → 제주공항 — 07:30 호텔 조식 · 09:00 성산일출봉 (입장 후 왕복 약 1시간) · 11:00 종달리항에서 우도 도선 (10분) · 11:30 우도 봉까페·지삿개 해안 · 13:30 점심(땅콩 아이스크림·해산물) · 15:30 제주공항 이동 · 17:00 출국",
  "en": "Day 1 Jeju Airport → Seogwipo — 10:30 Arrive at Jeju International Airport and meet the guide · private vehicle to the west coast · 11:30 Hyeopjae beach · 13:00 Lunch (seafood hot pot) · 14:30 O'sulloc Tea Museum · 16:30 Cheonjiyeon waterfall · 18:00 Check in at Seogwipo · 19:00 Dinner (black pork barbecue)|Day 2 Hallasan → Seogwipo — 08:00 Hotel breakfast · 09:00 Eorimok trail on Hallasan (about 3 hours round trip to Witseoreum, can be shortened) · 13:00 Lunch (pork noodle soup) · 15:00 Seogwipo Maeil Olle market · 17:00 Free time · 19:00 Dinner (braised hairtail)|Day 3 Seongsan Ilchulbong → Udo → Airport — 07:30 Hotel breakfast · 09:00 Seongsan Ilchulbong (about 1 hour round trip) · 11:00 Ferry to Udo from Jongdal port (10 minutes) · 11:30 Bong Cafe and Jisatgae coast on Udo · 13:30 Lunch (peanut ice cream, seafood) · 15:30 Transfer to the airport · 17:00 Departure"
 },
 "tour.jej03.stays": {
  "ko": "3성 호텔 2박 (2인 1실 · 조식 포함)",
  "en": "2 nights in 3-star hotels, twin sharing with breakfast"
 },
 "tour.jej03.inc": {
  "ko": "3성 호텔 2박 (2인 1실 · 조식 포함)|전용 차량·기사 (인원에 맞춰 배정)|영어 또는 중국어 가이드|성산일출봉 · 우도 도선 왕복|공항 송·영|여행자보험 (국내 보험사 기준)",
  "en": "2 nights in 3-star hotels, twin sharing with breakfast|Private vehicle and driver sized to the group|English- or Chinese-speaking guide|Seongsan Ilchulbong entry and return ferry to Udo|Airport transfers|Travel insurance (Korean insurer basis)"
 },
 "tour.jej03.exc": {
  "ko": "왕복 항공료 · 유류할증료 · 공항세|조식 외 식사|개인 경비 · 기사·가이드 팁|1인 1실 사용 시 추가 요금|선택 관광 (요트·승마)",
  "en": "Return airfare, fuel surcharge and airport taxes|Meals other than breakfast|Personal expenses, guide and driver tips|Single-room supplement|Optional activities (yacht, horse riding)"
 },
 "tour.jej03.tags": {
  "ko": "#인바운드 #제주 #성산일출봉 #우도 #한라산",
  "en": "#인바운드 #제주 #성산일출봉 #우도 #한라산"
 },
 "tour.jej03.meet": {
  "ko": "10:30 제주국제공항 국내선 도착층|18:00 서귀포 호텔 로비",
  "en": "10:30 Jeju airport domestic arrivals|18:00 Seogwipo hotel lobby"
 },
 "tour.jej03.city": {
  "ko": "제주 · 서귀포",
  "en": "Jeju · Seogwipo"
 },
 "tour.jej04.title": {
  "ko": "제주 인바운드 3박 4일 — 동부·서부·우도·올레길 여유 일정 (외국인 고객)",
  "en": "Jeju Inbound 3N4D — east, west, Udo and an Olle trail at an easy pace (foreign guests)",
  "zh": "济州入境 4天3晚 — 东部·西部·牛岛·偶来小路（外国客人）",
  "ja": "済州 訪韓 3泊4日 — 東部・西部・牛島・オレギル（外国人向け）",
  "ru": "Чеджу, въездной тур 3 ночи / 4 дня — восток, запад, Удо и тропа Олле"
 },
 "tour.jej04.desc": {
  "ko": "3박을 제주에서 보내는 여유 일정입니다. 첫날 서부 해변과 오설록, 둘째 날 한라산과 올레길, 셋째 날 성산일출봉과 우도, 마지막 날 동문시장과 카페에서 마무리합니다. 이동 거리를 줄여 하루 2~3곳만 봅니다.",
  "en": "Three nights on Jeju with a shorter drive each day: the west coast and O'sulloc, Hallasan and an Olle trail, Seongsan Ilchulbong with Udo, and Dongmun market before the flight. Two to three stops a day.",
  "zh": "在济州住3晚的悠闲行程。第一天西部海岸与绿茶博物馆，第二天汉拏山与偶来小路，第三天城山日出峰与牛岛，最后一天东门市场与咖啡店。每天只安排2~3处。",
  "ja": "済州に3泊するゆったり日程。初日は西海岸と緑茶博物館、2日目は漢拏山とオレギル、3日目は城山日出峰と牛島、最終日は東門市場とカフェ。1日2〜3か所に絞ります。",
  "ru": "Три ночи на Чеджу в спокойном темпе: западное побережье и музей чая, Халласан и тропа Олле, Сонсан Ильчульбон с островом Удо, рынок Тонмун перед вылетом. Две-три точки в день."
 },
 "tour.jej04.hl": {
  "ko": "하루 2~3곳만 도는 여유 일정|올레 7코스 일부 산책|성산일출봉 · 우도 · 사려니숲길",
  "en": "Two or three stops a day|A walk on part of Olle trail 7|Seongsan Ilchulbong, Udo and Saryeoni forest"
 },
 "tour.jej04.itin": {
  "ko": "1일차 제주공항 → 서부 → 서귀포 — 11:00 제주국제공항 도착 · 가이드 미팅 · 협재 해변 · 점심 · 오설록 티뮤지엄 · 17:00 서귀포 숙소 체크인|2일차 한라산 → 올레 7코스 — 08:00 조식 · 09:00 한라산 어리목~윗세오름 · 13:00 점심 · 15:00 올레 7코스 일부 (외돌개~월평) · 18:30 저녁|3일차 성산일출봉 → 우도 — 07:30 조식 · 09:00 성산일출봉 · 11:00 우도 도선 · 우도 순환 (봉까페·검멀레) · 16:00 제주시 이동 · 18:00 동문야시장|4일차 제주시 → 공항 — 08:30 조식 · 09:30 사려니숲길 (약 1시간 30분) · 12:00 점심 · 14:00 카페·면세점 · 16:00 제주공항 · 18:00 출국",
  "en": "Day 1 Jeju Airport → west coast → Seogwipo — 11:00 Arrive at Jeju airport and meet the guide · Hyeopjae beach · lunch · O'sulloc Tea Museum · 17:00 Check in at Seogwipo|Day 2 Hallasan → Olle trail 7 — 08:00 Breakfast · 09:00 Eorimok to Witseoreum on Hallasan · 13:00 Lunch · 15:00 Part of Olle trail 7 (Oedolgae to Wolpyeong) · 18:30 Dinner|Day 3 Seongsan Ilchulbong → Udo — 07:30 Breakfast · 09:00 Seongsan Ilchulbong · 11:00 Ferry to Udo and the island loop (Bong Cafe, Geommeolle) · 16:00 Drive to Jeju City · 18:00 Dongmun night market|Day 4 Jeju City → airport — 08:30 Breakfast · 09:30 Saryeoni forest path (about 1 h 30) · 12:00 Lunch · 14:00 Café and duty free · 16:00 Jeju airport · 18:00 Departure"
 },
 "tour.jej04.stays": {
  "ko": "3성 호텔 3박 (2인 1실 · 조식 포함)",
  "en": "3 nights in 3-star hotels, twin sharing with breakfast"
 },
 "tour.jej04.inc": {
  "ko": "3성 호텔 3박 (2인 1실 · 조식 포함)|전용 차량·기사|영어 또는 중국어 가이드|성산일출봉 · 우도 도선 왕복|공항 송·영|여행자보험",
  "en": "3 nights in 3-star hotels, twin sharing with breakfast|Private vehicle and driver|English- or Chinese-speaking guide|Seongsan Ilchulbong entry and return ferry to Udo|Airport transfers|Travel insurance"
 },
 "tour.jej04.exc": {
  "ko": "왕복 항공료 · 유류할증료 · 공항세|조식 외 식사|개인 경비 · 팁|1인 1실 추가 요금|선택 관광",
  "en": "Return airfare, fuel surcharge and airport taxes|Meals other than breakfast|Personal expenses and tips|Single supplement|Optional activities"
 },
 "tour.jej04.tags": {
  "ko": "#인바운드 #제주 #올레길 #우도 #3박4일",
  "en": "#인바운드 #제주 #올레길 #우도 #3박4일"
 },
 "tour.jej04.meet": {
  "ko": "11:00 제주국제공항 국내선 도착층",
  "en": "11:00 Jeju airport domestic arrivals"
 },
 "tour.jej04.city": {
  "ko": "제주 · 서귀포",
  "en": "Jeju · Seogwipo"
 },
 "tour.dmz01.title": {
  "ko": "DMZ + 서울 핵심 당일 — 임진각·제3땅굴·경복궁 (외국인 고객)",
  "en": "DMZ & Seoul Highlights Day Tour — Imjingak, Third Tunnel, Gyeongbokgung (foreign guests)",
  "zh": "DMZ + 首尔精华一日游 — 临津阁·第三地道·景福宫（外国客人）",
  "ja": "DMZ＋ソウル中心部 日帰り — 臨津閣・第3トンネル・景福宮（外国人向け）",
  "ru": "ДМЗ и центр Сеула за день — Имджингак, третий тоннель, Кёнбоккун"
 },
 "tour.dmz01.desc": {
  "ko": "오전에 DMZ를 보고 오후에 서울 핵심을 도는 하루 일정입니다. 임진각 평화누리공원과 제3땅굴, 도라전망대를 다녀온 뒤 경복궁과 북촌한옥마을, 광장시장을 둘러봅니다. 출입 절차가 있어 여권을 반드시 지참합니다.",
  "en": "The DMZ in the morning and central Seoul in the afternoon: Imjingak peace park, the Third Tunnel and Dora observatory, then Gyeongbokgung, Bukchon hanok village and Gwangjang market. Passports are required for the DMZ checkpoint.",
  "zh": "上午看DMZ、下午看首尔精华的一日行程。临津阁和平公园、第三地道、都罗展望台，之后是景福宫、北村韩屋村与广藏市场。通关需护照。",
  "ja": "午前にDMZ、午後にソウル中心部を回る一日。臨津閣平和公園、第3トンネル、都羅展望台のあと、景福宮・北村韓屋村・広蔵市場へ。検問所のためパスポートが必要です。",
  "ru": "Утром ДМЗ, днём центр Сеула: парк Имджингак, третий тоннель и смотровая площадка Тора, затем Кёнбоккун, квартал ханок Пукчхон и рынок Кванджан. Для КПП нужен паспорт."
 },
 "tour.dmz01.hl": {
  "ko": "임진각 · 제3땅굴 · 도라전망대|오후 경복궁 · 북촌 · 광장시장|호텔 픽업·드롭 포함 (여권 필수)",
  "en": "Imjingak, Third Tunnel and Dora Observatory|Gyeongbokgung, Bukchon and Gwangjang in the afternoon|Hotel pick-up and drop-off, passport required"
 },
 "tour.dmz01.itin": {
  "ko": "1일차 서울 → DMZ → 서울 — 08:00 서울 시내 호텔 로비 집결 · 가이드 미팅·여권 확인 · 09:00 임진각 평화누리공원 (자유의 다리·망배단) · 10:00 제3땅굴 (모노레일 하차 후 도보 관람) · 11:00 도라전망대 — 북한 개성 조망 · 도라산역 · 12:30 점심 (장단 콩 요리) · 14:00 경복궁 — 수문장 교대 의식·근정전·경회루 · 15:30 북촌한옥마을 한옥 골목 산책 · 16:30 광장시장 — 빈대떡·육회 시식 · 18:00 서울 시내 호텔 도착·해산",
  "en": "Day 1 Seoul → DMZ → Seoul — 08:00 Meet in the hotel lobby, passport check with the guide · 09:00 Imjingak Peace Park (Freedom Bridge, Mangbaedan) · 10:00 Third Tunnel, monorail down and a walk in the tunnel · 11:00 Dora Observatory over Kaesong, then Dorasan Station · 12:30 Lunch (Jangdan bean dishes) · 14:00 Gyeongbokgung with the guard change, Geunjeongjeon and Gyeonghoeru · 15:30 Bukchon hanok alleys · 16:30 Gwangjang market, mung-bean pancakes and beef tartare · 18:00 Back at the Seoul hotel and drop-off"
 },
 "tour.dmz01.stays": {
  "ko": "숙박 없음 (당일 투어)",
  "en": "No overnight stay (day tour)"
 },
 "tour.dmz01.inc": {
  "ko": "전용 차량·기사 (호텔 픽업·드롭)|영어 또는 중국어 가이드|DMZ 입장료 · 제3땅굴 모노레일|경복궁 입장료|광장시장 시식 1종|여행자보험",
  "en": "Private vehicle and driver with hotel pick-up and drop-off|English- or Chinese-speaking guide|DMZ entry and Third Tunnel monorail|Gyeongbokgung admission|One tasting at Gwangjang market|Travel insurance"
 },
 "tour.dmz01.exc": {
  "ko": "점심·저녁 식사|개인 경비|기사·가이드 팁|호텔 숙박",
  "en": "Lunch and dinner|Personal expenses|Guide and driver tips|Hotel accommodation"
 },
 "tour.dmz01.tags": {
  "ko": "#인바운드 #DMZ #경복궁 #당일",
  "en": "#인바운드 #DMZ #경복궁 #당일"
 },
 "tour.dmz01.meet": {
  "ko": "08:00 서울 시내 호텔 로비",
  "en": "08:00 Hotel lobby in central Seoul"
 },
 "tour.dmz01.city": {
  "ko": "파주 · 서울",
  "en": "Paju · Seoul"
 },
 "tour.dmz02.title": {
  "ko": "DMZ + 서울 핵심 1박 2일 — 임진각·북촌·남산 야경 (외국인 고객)",
  "en": "DMZ & Seoul 1N2D — Imjingak, Bukchon, Namsan at night (foreign guests)",
  "zh": "DMZ + 首尔精华 2天1晚 — 临津阁·北村·南山夜景（外国客人）",
  "ja": "DMZ＋ソウル 1泊2日 — 臨津閣・北村・南山夜景（外国人向け）",
  "ru": "ДМЗ и Сеул, 1 ночь / 2 дня — Имджингак, Пукчхон, ночной Нamsan"
 },
 "tour.dmz02.desc": {
  "ko": "DMZ를 오전에 보고 서울에서 하룻밤 자는 1박 2일입니다. 첫날 임진각과 제3땅굴, 오후에는 경복궁과 북촌, 저녁에는 남산과 한강 야경을 봅니다. 둘째 날은 광장시장과 인사동, 면세점으로 마무리합니다.",
  "en": "The DMZ in the morning, then a night in Seoul: Imjingak and the Third Tunnel, Gyeongbokgung and Bukchon in the afternoon, Namsan and the Han River at night. Day two covers Gwangjang market, Insadong and duty free.",
  "zh": "上午看DMZ、在首尔住一晚的2天1晚。第一天临津阁与第三地道，下午景福宫与北村，晚上南山与汉江夜景；第二天广藏市场、仁寺洞与免税店。",
  "ja": "午前にDMZ、ソウルに1泊する1泊2日。初日は臨津閣と第3トンネル、午後は景福宮と北村、夜は南山と漢江の夜景。2日目は広蔵市場・仁寺洞・免税店。",
  "ru": "ДМЗ утром и ночь в Сеуле: Имджингак и третий тоннель, днём Кёнбоккун и Пукчхон, вечером Нamsan и набережная Хан. На второй день рынок Кванджан, Инсадон и дьюти-фри."
 },
 "tour.dmz02.hl": {
  "ko": "DMZ 오전 + 서울 1박|남산 · 한강 야경|4성 호텔 1박 포함",
  "en": "DMZ in the morning, a night in Seoul|Namsan and the Han River at night|One night in a 4-star hotel"
 },
 "tour.dmz02.itin": {
  "ko": "1일차 DMZ → 서울 — 08:00 호텔 출발 · 09:00 임진각 · 10:00 제3땅굴·도라전망대 · 12:30 점심 · 14:00 경복궁(수문장 교대) · 15:30 북촌한옥마을 · 17:00 호텔 체크인 · 18:30 저녁(삼겹살) · 20:00 남산 N서울타워 야경|2일차 서울 → 출국 — 08:00 조식 · 09:00 광장시장 시식 · 11:00 인사동 · 13:00 점심(전통 한정식) · 14:30 면세점 · 16:00 공항 이동 또는 시내 해산",
  "en": "Day 1 DMZ → Seoul — 08:00 Leave the hotel · 09:00 Imjingak · 10:00 Third Tunnel and Dora Observatory · 12:30 Lunch · 14:00 Gyeongbokgung with the guard change · 15:30 Bukchon hanok village · 17:00 Hotel check-in · 18:30 Dinner (grilled pork) · 20:00 Namsan Seoul Tower at night|Day 2 Seoul → departure — 08:00 Breakfast · 09:00 Gwangjang market tastings · 11:00 Insadong · 13:00 Lunch (traditional set menu) · 14:30 Duty free · 16:00 Transfer to the airport or finish in the city"
 },
 "tour.dmz02.stays": {
  "ko": "4성 호텔 1박 (2인 1실 · 조식 포함)",
  "en": "1 night in a 4-star hotel, twin sharing with breakfast"
 },
 "tour.dmz02.inc": {
  "ko": "4성 호텔 1박 (2인 1실 · 조식 포함)|전용 차량·기사|영어 또는 중국어 가이드|DMZ 입장료·모노레일|경복궁·N서울타워 입장료|여행자보험",
  "en": "1 night in a 4-star hotel, twin sharing with breakfast|Private vehicle and driver|English- or Chinese-speaking guide|DMZ entry and monorail|Gyeongbokgung and N Seoul Tower admission|Travel insurance"
 },
 "tour.dmz02.exc": {
  "ko": "왕복 항공료|조식 외 식사|개인 경비 · 팁|1인 1실 추가 요금",
  "en": "Return airfare|Meals other than breakfast|Personal expenses and tips|Single supplement"
 },
 "tour.dmz02.tags": {
  "ko": "#인바운드 #DMZ #남산야경 #1박2일",
  "en": "#인바운드 #DMZ #남산야경 #1박2일"
 },
 "tour.dmz02.meet": {
  "ko": "08:00 서울 시내 호텔 로비",
  "en": "08:00 Hotel lobby in central Seoul"
 },
 "tour.dmz02.city": {
  "ko": "파주 · 서울",
  "en": "Paju · Seoul"
 },
 "tour.jju02.title": {
  "ko": "전주 한옥마을 미식 1박 2일 — 비빔밥·막걸리·경기전 (외국인 고객)",
  "en": "Jeonju Hanok Village Food 1N2D — bibimbap, makgeolli, Gyeonggijeon (foreign guests)",
  "zh": "全州韩屋村美食 2天1晚 — 拌饭·米酒·庆基殿（外国客人）",
  "ja": "全州ハノクマウル美食 1泊2日 — ビビンバ・マッコリ・慶基殿（外国人向け）",
  "ru": "Чонджу, деревня ханок и еда, 1 ночь / 2 дня — пибимпап, макколли, Кёнгиджон"
 },
 "tour.jju02.desc": {
  "ko": "전주에서 한옥에 묵으며 한국의 맛을 보는 1박 2일입니다. 첫날 한옥마을과 경기전, 전동성당을 걷고 비빔밥과 막걸리를 맛봅니다. 둘째 날은 남부시장과 한옥 카페에서 아침을 하고 서울로 돌아옵니다.",
  "en": "A night in a hanok in Jeonju for the food: the hanok village, Gyeonggijeon and Jeondong cathedral on day one with bibimbap and makgeolli, then Nambu market and a hanok café before returning to Seoul.",
  "zh": "在全州韩屋住一晚、品尝韩国味道的2天1晚。第一天韩屋村、庆基殿、殿洞圣堂，配全州拌饭与米酒；第二天南部市场与韩屋咖啡后返回首尔。",
  "ja": "全州のハノクに泊まり韓国の味を楽しむ1泊2日。初日はハノクマウル、慶基殿、殿洞聖堂とビビンバ・マッコリ。2日目は南部市場とハノクカフェのあとソウルへ。",
  "ru": "Ночь в ханоке в Чонджу: деревня ханок, Кёнгиджон и собор Чондон с пибимпапом и макколли, затем рынок Намбу и кафе в ханоке перед возвращением в Сеул."
 },
 "tour.jju02.hl": {
  "ko": "한옥 숙소 1박 (온돌)|전주비빔밥 · 막걸리 미식|경기전 · 한복 대여 1시간",
  "en": "One night in a hanok with ondol room|Bibimbap and makgeolli|Gyeonggijeon and an hour of hanbok rental"
 },
 "tour.jju02.itin": {
  "ko": "1일차 서울 → 전주 — 08:00 서울 출발 · 전용차량으로 2시간 40분 · 11:00 전주 도착 · 11:30 전주비빔밥 점심 · 13:00 경기전 · 14:30 한옥마을 산책 (한복 대여 가능) · 16:00 전동성당 · 17:00 한옥 숙소 체크인 · 18:30 막걸리·전주 10미 저녁|2일차 전주 → 서울 — 08:00 남부시장 아침 (모주·콩나물국밥) · 10:00 한옥 카페 · 11:30 오목대 · 13:00 점심 · 14:30 서울로 이동 · 17:30 서울 도착",
  "en": "Day 1 Seoul → Jeonju — 08:00 Leave Seoul, 2 h 40 by private vehicle · 11:00 Arrive in Jeonju · 11:30 Bibimbap lunch · 13:00 Gyeonggijeon · 14:30 Walk the hanok village (hanbok rental available) · 16:00 Jeondong cathedral · 17:00 Check in at a hanok stay · 18:30 Makgeolli and the ten tastes of Jeonju for dinner|Day 2 Jeonju → Seoul — 08:00 Nambu market breakfast (moju, bean-sprout soup) · 10:00 A hanok café · 11:30 Omokdae · 13:00 Lunch · 14:30 Drive to Seoul · 17:30 Arrive in Seoul"
 },
 "tour.jju02.stays": {
  "ko": "한옥 숙소 1박 (2인 1실 · 온돌)",
  "en": "1 night in a hanok stay, twin sharing with ondol room"
 },
 "tour.jju02.inc": {
  "ko": "한옥 숙소 1박 (2인 1실 · 온돌)|전용 차량·기사 (서울 왕복)|영어 가이드|경기전 입장료|한복 대여 1시간|여행자보험",
  "en": "1 night in a hanok stay, twin sharing with ondol room|Private vehicle and driver, Seoul round trip|English-speaking guide|Gyeonggijeon admission|One hour of hanbok rental|Travel insurance"
 },
 "tour.jju02.exc": {
  "ko": "식사 (현지 식당에서 각자 결제)|개인 경비 · 팁|1인 1실 추가 요금",
  "en": "Meals, paid at each restaurant|Personal expenses and tips|Single supplement"
 },
 "tour.jju02.tags": {
  "ko": "#인바운드 #전주 #한옥마을 #미식",
  "en": "#인바운드 #전주 #한옥마을 #미식"
 },
 "tour.jju02.meet": {
  "ko": "08:00 서울 시내 호텔 로비",
  "en": "08:00 Hotel lobby in central Seoul"
 },
 "tour.jju02.city": {
  "ko": "전주",
  "en": "Jeonju"
 },
 "tour.tyo04.title": {
  "ko": "도쿄·하코네 3박 4일 — 시부야·아사쿠사·온천 1박",
  "en": "Tokyo & Hakone 3N4D — Shibuya, Asakusa and a night in an onsen",
  "zh": "东京·箱根 4天3晚 — 涩谷·浅草·温泉一晚",
  "ja": "東京・箱根 3泊4日 — 渋谷・浅草・温泉1泊",
  "ru": "Токио и Хаконе, 3 ночи / 4 дня — Сибуя, Асакуса и ночь в онсэне"
 },
 "tour.tyo04.desc": {
  "ko": "도쿄 시내 2박과 하코네 온천 1박을 묶은 일정입니다. 시부야·신주쿠와 아사쿠사를 걷고, 하코네에서 노천탕과 아시노 호수, 오와쿠다니를 봅니다. 마지막 날은 도쿄로 돌아와 쇼핑 후 돌아옵니다.",
  "en": "Two nights in Tokyo and one in a Hakone onsen: Shibuya, Shinjuku and Asakusa, then Hakone's open-air baths, Lake Ashi and Owakudani, back to Tokyo for a last shopping day.",
  "zh": "东京市区2晚加箱根温泉1晚的行程。走过涩谷、新宿与浅草，在箱根看露天温泉、芦之湖与大涌谷，最后一天回东京购物。",
  "ja": "都内2泊と箱根温泉1泊。渋谷・新宿・浅草を歩き、箱根では露天風呂と芦ノ湖、大涌谷へ。最終日は東京に戻って買い物。",
  "ru": "Две ночи в Токио и одна в онсэне Хаконе: Сибуя, Синдзюку и Асакуса, затем открытые ванны, озеро Аси и Овакудани, обратно в Токио за покупками."
 },
 "tour.tyo04.hl": {
  "ko": "시부야 · 신주쿠 · 아사쿠사|하코네 온천 1박 (노천탕)|로망스카 · 로프웨이 · 유람선 포함",
  "en": "Shibuya, Shinjuku and Asakusa|A night in a Hakone onsen with open-air bath|Romancecar, ropeway and lake cruise included"
 },
 "tour.tyo04.itin": {
  "ko": "1일차 인천 → 나리타 → 도쿄 — 09:20 인천국제공항 출발 · 11:40 나리타 도착 · 스카이라이너로 도쿄역 이동 · 시부야 스크램블 교차로·하치코 상 (13:30) · 신주쿠 도쿄도청 전망대 (17:00) · 도쿄 숙소 체크인|2일차 도쿄 — 08:00 호텔 조식 · 09:00 아사쿠사 센소지·나카미세 (10:00) · 12:00 점심(우나기) · 13:30 우에노·아메요코 · 16:00 아키하바라 · 18:30 긴자 저녁|3일차 하코네 — 08:00 조식 · 오다큐 로망스카로 하코네 유모토 (약 2시간) · 11:00 하코네 로프웨이·오와쿠다니 (11:30) · 13:00 아시노 호수 유람선 · 15:30 숙소 체크인 · 노천탕 · 18:00 회석정식|4일차 하코네 → 도쿄 → 인천 — 08:30 조식 · 10:00 하코네 신사 · 12:30 신주쿠 이동 · 14:00 쇼핑 (이세탄·도큐핸즈) · 16:30 나리타 이동 · 19:40 인천 도착",
  "en": "Day 1 Incheon → Narita → Tokyo — 09:20 Depart Incheon · 11:40 Arrive Narita · Skyliner to Tokyo Station · 13:30 Shibuya crossing and Hachiko · 17:00 Shinjuku Metropolitan Government observatory · check in|Day 2 Tokyo — 08:00 Breakfast · 10:00 Senso-ji and Nakamise in Asakusa · 12:00 Eel lunch · 13:30 Ueno and Ameyoko · 16:00 Akihabara · 18:30 Dinner in Ginza|Day 3 Hakone — 08:00 Breakfast · Romancecar to Hakone-Yumoto (about 2 h) · 11:30 Hakone ropeway and Owakudani · 13:00 Lake Ashi cruise · 15:30 Check in and open-air bath · 18:00 Kaiseki dinner|Day 4 Hakone → Tokyo → Incheon — 08:30 Breakfast · 10:00 Hakone Shrine · 12:30 To Shinjuku · 14:00 Shopping (Isetan, Tokyu Hands) · 16:30 To Narita · 19:40 Arrive Incheon"
 },
 "tour.tyo04.stays": {
  "ko": "호텔 3박 (2인 1실 · 조식 포함, 하코네 온천 1박)",
  "en": "Hotel (to be confirmed)"
 },
 "tour.tyo04.inc": {
  "ko": "왕복 항공료 · 유류할증료 · 공항세|호텔 3박 (2인 1실 · 조식 포함, 하코네 온천 1박)|하코네 로망스카 왕복|하코네 로프웨이·유람선|한국어 가이드 (2일차·3일차)|여행자보험",
  "en": "Return airfare, fuel surcharge and airport taxes|3 nights with breakfast in twin rooms, including one onsen night|Return Romancecar to Hakone|Hakone ropeway and lake cruise|Korean-speaking guide on days 2 and 3|Travel insurance"
 },
 "tour.tyo04.exc": {
  "ko": "점심·저녁 식사|개인 교통비 (스이카 충전)|개인 경비 · 팁|1인 1실 추가 요금|선택 관광",
  "en": "Lunch and dinner|Local transport top-ups (Suica)|Personal expenses and tips|Single supplement|Optional activities"
 },
 "tour.tyo04.tags": {
  "ko": "#도쿄 #하코네 #온천 #3박4일",
  "en": "#도쿄 #하코네 #온천 #3박4일"
 },
 "tour.tyo04.meet": {
  "ko": "07:20 인천국제공항 3층 출국장|13:30 시부야 하치코 동상 앞",
  "en": "07:20 Incheon airport, level 3 departures|13:30 Hachiko statue, Shibuya"
 },
 "tour.tyo04.city": {
  "ko": "도쿄 · 하코네",
  "en": "Tokyo · Hakone"
 },
 "tour.osa04.title": {
  "ko": "오사카·교토 3박 4일 — 도톤보리·후시미이나리·기요미즈데라",
  "en": "Osaka & Kyoto 3N4D — Dotonbori, Fushimi Inari, Kiyomizu-dera",
  "zh": "大阪·京都 4天3晚 — 道顿堀·伏见稻荷·清水寺",
  "ja": "大阪・京都 3泊4日 — 道頓堀・伏見稲荷・清水寺",
  "ru": "Осака и Киото, 3 ночи / 4 дня — Дотонбори, Фусими Инари, Киёмидзудэра"
 },
 "tour.osa04.desc": {
  "ko": "오사카 2박과 교토 1박으로 두 도시를 가까이서 보는 일정입니다. 도톤보리와 오사카성, 교토의 후시미이나리와 기요미즈데라, 아라시바야시 대나무숲을 둘러보고 나라까지 하루 더합니다.",
  "en": "Two nights in Osaka and one in Kyoto: Dotonbori and Osaka Castle, Fushimi Inari, Kiyomizu-dera and the Arashiyama bamboo grove, with a day in Nara.",
  "zh": "大阪2晚加京都1晚，近距离看两座城市。道顿堀与大阪城、京都的伏见稻荷与清水寺、岚山竹林，再加一天奈良。",
  "ja": "大阪2泊と京都1泊で二都市を近くで見る日程。道頓堀と大阪城、京都の伏見稲荷・清水寺・嵐山竹林、さらに奈良を一日。",
  "ru": "Две ночи в Осаке и одна в Киото: Дотонбори и замок, Фусими Инари, Киёмидзудэра и бамбуковая роща Арасияма, плюс день в Наре."
 },
 "tour.osa04.hl": {
  "ko": "오사카 2박 + 교토 1박|후시미이나리 · 기요미즈데라|나라 사슴공원 하루",
  "en": "Two nights in Osaka, one in Kyoto|Fushimi Inari and Kiyomizu-dera|A day at Nara Park"
 },
 "tour.osa04.itin": {
  "ko": "1일차 인천 → 간사이 → 오사카 — 09:00 인천국제공항 출발 · 10:50 간사이 도착 · 난카이 라피트로 난바 이동 · 13:00 도톤보리 점심(타코야키·오코노미야키) · 15:00 신사이바시 · 18:00 오사카 숙소 체크인|2일차 오사카 — 08:30 조식 · 09:30 오사카성 · 12:00 점심(구시카쓰) · 13:30 구로몬 시장 · 15:30 우메다 공중정원 · 18:30 신세카이 저녁(쿠시카쓰)|3일차 교토 — 08:00 조식 후 교토 이동 (약 1시간) · 09:30 후시미이나리 센본도리 · 11:30 기요미즈데라·산넨자카 · 13:00 점심(유도후) · 15:00 아라시야마 대나무숲·도게츠교 · 18:00 교토 숙소 체크인|4일차 나라 → 간사이 → 인천 — 08:30 조식 · 09:30 나라 도다이지·사슴공원 · 12:00 점심 · 14:00 간사이공항 이동 · 18:00 인천 도착",
  "en": "Day 1 Incheon → Kansai → Osaka — 09:00 Depart Incheon · 10:50 Arrive Kansai · Nankai Rapi:t to Namba · 13:00 Dotonbori lunch (takoyaki, okonomiyaki) · 15:00 Shinsaibashi · 18:00 Check in|Day 2 Osaka — 08:30 Breakfast · 09:30 Osaka Castle · 12:00 Kushikatsu lunch · 13:30 Kuromon market · 15:30 Umeda Sky Building · 18:30 Dinner in Shinsekai|Day 3 Kyoto — 08:00 Breakfast, then to Kyoto (about 1 h) · 09:30 Fushimi Inari senbon torii · 11:30 Kiyomizu-dera and Sannenzaka · 13:00 Yudofu lunch · 15:00 Arashiyama bamboo grove and Togetsukyo · 18:00 Check in at Kyoto|Day 4 Nara → Kansai → Incheon — 08:30 Breakfast · 09:30 Todai-ji and Nara Park deer · 12:00 Lunch · 14:00 To Kansai airport · 18:00 Arrive Incheon"
 },
 "tour.osa04.stays": {
  "ko": "호텔 3박 (2인 1실 · 조식 포함)",
  "en": "Hotel (to be confirmed)"
 },
 "tour.osa04.inc": {
  "ko": "왕복 항공료 · 유류할증료 · 공항세|호텔 3박 (2인 1실 · 조식 포함)|공항철도·전용차량 (일정 구간)|오사카성·기요미즈데라·도다이지 입장료|한국어 가이드 (2~4일차)|여행자보험",
  "en": "Return airfare, fuel surcharge and airport taxes|3 nights with breakfast in twin rooms|Airport rail and private vehicle on itinerary legs|Osaka Castle, Kiyomizu-dera and Todai-ji admission|Korean-speaking guide on days 2–4|Travel insurance"
 },
 "tour.osa04.exc": {
  "ko": "점심·저녁 식사|개인 교통비|개인 경비 · 팁|1인 1실 추가 요금",
  "en": "Lunch and dinner|Local transport|Personal expenses and tips|Single supplement"
 },
 "tour.osa04.tags": {
  "ko": "#오사카 #교토 #나라 #3박4일",
  "en": "#오사카 #교토 #나라 #3박4일"
 },
 "tour.osa04.meet": {
  "ko": "07:10 인천국제공항 3층 출국장",
  "en": "07:10 Incheon airport, level 3 departures"
 },
 "tour.osa04.city": {
  "ko": "오사카 · 교토 · 나라",
  "en": "Osaka · Kyoto · Nara"
 },
 "tour.hkd05.title": {
  "ko": "북해도 4박 5일 — 삿포로·오타루·후라노·비에이",
  "en": "Hokkaido 4N5D — Sapporo, Otaru, Furano and Biei",
  "zh": "北海道 5天4晚 — 札幌·小樽·富良野·美瑛",
  "ja": "北海道 4泊5日 — 札幌・小樽・富良野・美瑛",
  "ru": "Хоккайдо, 4 ночи / 5 дней — Саппоро, Отару, Фурано и Биэй"
 },
 "tour.hkd05.desc": {
  "ko": "삿포로 2박과 온천 1박, 후라노·비에이 1박으로 북해도를 둘러봅니다. 계절에 따라 눈 축제(2월)와 라벤더(7월), 단풍(10월)이 달라지므로 출발 시기를 확인합니다. 이동 거리가 길어 전용 차량으로 다닙니다.",
  "en": "Two nights in Sapporo, one in an onsen and one in Furano: the snow festival in February, lavender in July and autumn colour in October. Distances are long, so a private vehicle is used throughout.",
  "zh": "札幌2晚加温泉1晚、富良野1晚游北海道。2月雪祭、7月薰衣草、10月红叶随季节不同，出发前请确认时期。移动距离长，全程使用专车。",
  "ja": "札幌2泊と温泉1泊、富良野1泊で北海道を巡ります。2月の雪まつり、7月のラベンダー、10月の紅葉と季節で景色が変わります。移動が長いため専用車を使用。",
  "ru": "Две ночи в Саппоро, ночь в онсэне и ночь в Фурано: снежный фестиваль в феврале, лаванда в июле, осенние краски в октябре. Расстояния большие, поэтому всю дорогу личный автомобиль."
 },
 "tour.hkd05.hl": {
  "ko": "삿포로 · 오타루 · 후라노|온천 1박 포함|계절별 꽃과 눈 (2월·7월·10월)",
  "en": "Sapporo, Otaru and Furano|One onsen night included|Seasonal flowers and snow (Feb, Jul, Oct)"
 },
 "tour.hkd05.itin": {
  "ko": "1일차 인천 → 신치토세 → 삿포로 — 10:30 인천 출발 · 13:10 신치토세 도착 · JR 쾌속 에어포트로 삿포로 (40분) · 15:00 오도리 공원·시계탑 · 18:00 스스키노 저녁(징기스칸)|2일차 오타루 — 08:30 조식 · 09:30 오타루 운하·오르골당 (11:00) · 12:30 점심(스시) · 14:00 오타루 유리공방 · 16:30 삿포로 귀환 · 18:30 삿포로 라멘|3일차 후라노·비에이 — 08:00 조식 후 전용차량 출발 (약 2시간 30분) · 11:00 비에이 켄과 메리 나무·청의 호수 · 13:00 점심(커리) · 15:00 후라노 팜토미타 (계절꽃) · 18:00 후라노 온천 숙소|4일차 후라노 → 삿포로 — 08:30 조식 · 10:00 시로가네 폭포·청지 · 12:30 점심 · 14:00 삿포로 이동 · 16:00 삿포로 맥주 박물관 · 18:30 스스키노 자유 시간|5일차 삿포로 → 신치토세 → 인천 — 08:30 조식 · 10:00 니조 시장 · 12:00 신치토세 공항 이동 · 16:30 인천 도착",
  "en": "Day 1 Incheon → New Chitose → Sapporo — 10:30 Depart Incheon · 13:10 Arrive New Chitose · JR rapid to Sapporo (40 min) · 15:00 Odori Park and the clock tower · 18:00 Genghis Khan dinner in Susukino|Day 2 Otaru — 08:30 Breakfast · 11:00 Otaru canal and music box hall · 12:30 Sushi lunch · 14:00 Glass workshops · 16:30 Back to Sapporo · 18:30 Sapporo ramen|Day 3 Furano and Biei — 08:00 Breakfast, then drive (about 2 h 30) · 11:00 Biei's Ken and Mary trees and Shirogane blue pond · 13:00 Curry lunch · 15:00 Farm Tomita in season · 18:00 Onsen stay in Furano|Day 4 Furano → Sapporo — 08:30 Breakfast · 10:00 Shirahige falls and blue pond · 12:30 Lunch · 14:00 Drive to Sapporo · 16:00 Sapporo beer museum · 18:30 Free evening in Susukino|Day 5 Sapporo → New Chitose → Incheon — 08:30 Breakfast · 10:00 Nijo market · 12:00 To New Chitose · 16:30 Arrive Incheon"
 },
 "tour.hkd05.stays": {
  "ko": "호텔 4박 (2인 1실 · 조식 포함, 온천 1박)",
  "en": "Hotel (to be confirmed)"
 },
 "tour.hkd05.inc": {
  "ko": "왕복 항공료 · 유류할증료 · 공항세|호텔 4박 (2인 1실 · 조식 포함, 온천 1박)|전용 차량·기사 (3~4일차)|JR 공항 왕복|한국어 가이드|여행자보험",
  "en": "Return airfare, fuel surcharge and airport taxes|4 nights with breakfast in twin rooms, including one onsen night|Private vehicle and driver on days 3–4|JR airport transfers|Korean-speaking guide|Travel insurance"
 },
 "tour.hkd05.exc": {
  "ko": "점심·저녁 식사|개인 경비 · 팁|1인 1실 추가 요금|선택 관광 (스키·열기구)",
  "en": "Lunch and dinner|Personal expenses and tips|Single supplement|Optional activities (skiing, balloon)"
 },
 "tour.hkd05.tags": {
  "ko": "#북해도 #삿포로 #후라노 #온천",
  "en": "#북해도 #삿포로 #후라노 #온천"
 },
 "tour.hkd05.meet": {
  "ko": "08:30 인천국제공항 3층 출국장",
  "en": "08:30 Incheon airport, level 3 departures"
 },
 "tour.hkd05.city": {
  "ko": "삿포로 · 오타루 · 후라노",
  "en": "Sapporo · Otaru · Furano"
 },
 "tour.dad06.title": {
  "ko": "다낭·호이안 4박 6일 — 바나힐 골든브리지·호이안 야시장·자유일정 2일",
  "en": "Da Nang & Hoi An 4N6D — Golden Bridge, Hoi An night market, two free days",
  "zh": "岘港·会安 6天4晚 — 巴拿山金桥·会安夜市·自由活动2天",
  "ja": "ダナン・ホイアン 4泊6日 — バーナーヒルズ・ホイアン夜市・自由2日",
  "ru": "Дананг и Хойан, 4 ночи / 6 дней — Золотой мост, ночной рынок, два свободных дня"
 },
 "tour.dad06.desc": {
  "ko": "다낭 4박으로 바다와 호이안을 천천히 보는 일정입니다. 미케비치와 오행산, 바나힐 골든브리지, 호이안 야시장을 보고 자유일정을 이틀 둡니다. 새벽 도착 항공편 기준으로 첫날은 휴식과 해변만 잡았습니다.",
  "en": "Four nights in Da Nang at an easier pace: My Khe and the Marble Mountains, the Golden Bridge at Ba Na Hills, Hoi An night market, and two free days. Day one stays light for a dawn arrival.",
  "zh": "岘港4晚，慢慢看海与会安。美溪海滩与五行山、巴拿山金桥、会安古城夜市，另留两天自由活动。第一天按凌晨航班安排为休息与海滩。",
  "ja": "ダナン4泊で海とホイアンをゆっくり。ミーケービーチと五行山、バーナーヒルズのゴールデンブリッジ、ホイアン旧市街の夜市、自由日2日。初日は早朝便に合わせ休息とビーチ。",
  "ru": "Четыре ночи в Дананге без спешки: пляж Микхе и Мраморные горы, Золотой мост в Бана-Хиллз, ночной рынок Хойана и два свободных дня."
 },
 "tour.dad06.hl": {
  "ko": "다낭 4박 · 자유일정 2일|바나힐 골든브리지 · 호이안 야시장|미케비치 · 오행산",
  "en": "Four nights in Da Nang with two free days|Golden Bridge and Hoi An night market|My Khe beach and the Marble Mountains"
 },
 "tour.dad06.itin": {
  "ko": "1일차 인천 → 다낭 — 21:40 인천 출발 · 00:40 다낭 도착 (현지 시각) · 호텔 이동·휴식|2일차 다낭 — 09:30 조식 후 미케비치 · 12:00 점심(미꽝) · 14:00 오행산 (마블마운틴) · 17:30 한강 용다리 야경 · 19:00 해산물 저녁|3일차 바나힐 — 08:00 조식 · 09:00 바나힐 케이블카·골든브리지 · 12:00 뷔페 점심 · 14:30 프렌치빌리지·판타지파크 · 18:00 다낭 귀환|4일차 호이안 — 09:00 조식 후 호이안 이동 (40분) · 10:30 올드타운·일본교 · 12:30 점심(까오러우) · 14:00 재봉·가죽 공방 · 17:30 야시장·등불배 · 20:00 다낭 귀환|5일차 자유일정 — 09:00 조식 · 종일 자유 (리조트 풀·마사지·한시장 쇼핑) · 선택: 호이안 쿠킹클래스|6일차 다낭 → 인천 — 08:00 조식 · 09:30 한시장·카페 · 12:00 공항 이동 · 18:00 인천 도착",
  "en": "Day 1 Incheon → Da Nang — 21:40 Depart Incheon · 00:40 Arrive Da Nang · transfer and rest|Day 2 Da Nang — 09:30 Breakfast then My Khe beach · 12:00 Mi Quang lunch · 14:00 Marble Mountains · 17:30 Dragon Bridge at night · 19:00 Seafood dinner|Day 3 Ba Na Hills — 08:00 Breakfast · 09:00 Cable car and Golden Bridge · 12:00 Buffet lunch · 14:30 French Village and Fantasy Park · 18:00 Back to Da Nang|Day 4 Hoi An — 09:00 Breakfast, then 40 minutes to Hoi An · 10:30 Old town and Japanese bridge · 12:30 Cao lau lunch · 14:00 Tailors and leather shops · 17:30 Night market and lantern boat · 20:00 Back to Da Nang|Day 5 Free day — 09:00 Breakfast · The day is yours (resort pool, massage, Han market) · Optional Hoi An cooking class|Day 6 Da Nang → Incheon — 08:00 Breakfast · 09:30 Han market and a café · 12:00 To the airport · 18:00 Arrive Incheon"
 },
 "tour.dad06.stays": {
  "ko": "호텔 4박 (2인 1실 · 조식 포함)",
  "en": "Hotel (to be confirmed)"
 },
 "tour.dad06.inc": {
  "ko": "왕복 항공료 · 유류할증료 · 공항세|호텔 4박 (2인 1실 · 조식 포함)|공항·일정 전용차량|바나힐 케이블카·입장료|한국어 가이드|여행자보험",
  "en": "Return airfare, fuel surcharge and airport taxes|4 nights with breakfast in twin rooms|Private vehicle for the airport and itinerary|Ba Na Hills cable car and entry|Korean-speaking guide|Travel insurance"
 },
 "tour.dad06.exc": {
  "ko": "점심·저녁 식사|개인 경비 · 팁 (가이드·기사 하루 3~5달러)|1인 1실 추가 요금|마사지·선택 관광",
  "en": "Lunch and dinner|Personal expenses and tips (USD 3–5 a day for guide and driver)|Single supplement|Massage and optional tours"
 },
 "tour.dad06.tags": {
  "ko": "#다낭 #호이안 #바나힐 #4박6일",
  "en": "#다낭 #호이안 #바나힐 #4박6일"
 },
 "tour.dad06.meet": {
  "ko": "19:40 인천국제공항 3층 출국장",
  "en": "19:40 Incheon airport, level 3 departures"
 },
 "tour.dad06.city": {
  "ko": "다낭 · 호이안",
  "en": "Da Nang · Hoi An"
 },
 "tour.bkk06.title": {
  "ko": "방콕·파타야 4박 6일 — 왕궁·담넌사두악 수상시장·코란섬",
  "en": "Bangkok & Pattaya 4N6D — Grand Palace, Damnoen Saduak, Koh Larn",
  "zh": "曼谷·芭提雅 6天4晚 — 大皇宫·丹嫩沙多水上市场·格兰岛",
  "ja": "バンコク・パタヤ 4泊6日 — 王宮・ダムヌンサドゥアック水上マーケット・ラン島",
  "ru": "Бангкок и Паттайя, 4 ночи / 6 дней — Королевский дворец, плавучий рынок, остров Лан"
 },
 "tour.bkk06.desc": {
  "ko": "방콕 3박과 파타야 1박으로 도시와 바다를 함께 보는 4박 6일입니다. 왕궁과 왓포·왓아룬, 담넌사두악 수상시장, 코란섬, 짜뚜짝 시장을 하루씩 나눠 담았습니다. 차량 이동이 긴 날은 오전을 비워 두었습니다.",
  "en": "Three nights in Bangkok and one in Pattaya: the Grand Palace, Wat Pho and Wat Arun, the Damnoen Saduak floating market, Koh Larn and Chatuchak, with free mornings before the longer drives.",
  "zh": "曼谷3晚加芭提雅1晚，6天4晚。大皇宫与卧佛寺·郑王庙、丹嫩沙多水上市场、格兰岛、乍都乍市场各占一天。车程长的日子上午留空。",
  "ja": "バンコク3泊とパタヤ1泊の4泊6日。王宮とワットポー・ワットアルン、ダムヌンサドゥアック水上マーケット、ラン島、チャトゥチャック市場を一日ずつ。移動が長い日は午前を空けています。",
  "ru": "Три ночи в Бангкоке и одна в Паттайе: Королевский дворец, Ват Пхо и Ват Арун, плавучий рынок Дамнен Садуак, остров Лан и Чатучак. В дни длинных переездов утро свободно."
 },
 "tour.bkk06.hl": {
  "ko": "방콕 3박 + 파타야 1박|담넌사두악 수상시장 · 코란섬|왕궁 · 왓포 · 왓아룬",
  "en": "Three nights in Bangkok, one in Pattaya|Damnoen Saduak floating market and Koh Larn|Grand Palace, Wat Pho and Wat Arun"
 },
 "tour.bkk06.itin": {
  "ko": "1일차 인천 → 방콕 — 19:30 인천 출발 · 23:20 방콕 도착 · 호텔 이동·휴식|2일차 방콕 왕궁 — 09:30 조식 · 10:30 왕궁·왓프라깨우 · 12:00 점심(팟타이) · 13:30 왓포·왓아룬 · 17:30 차오프라야 유람선 야경 · 19:30 저녁(똠양꿍)|3일차 담넌사두악 → 파타야 — 07:00 조식 후 출발 · 08:30 담넌사두악 수상시장 (보트 1시간) · 11:30 점심 · 13:00 파타야 이동 (약 2시간) · 15:30 해변·호텔 체크인 · 19:00 야시장 저녁|4일차 코란섬 → 방콕 — 08:30 조식 · 09:30 코란섬 (배 30분, 반나절) · 13:30 점심 · 15:00 방콕 이동 · 18:00 아시아티크 야시장 · 21:00 호텔|5일차 방콕 자유 — 09:00 조식 · 10:00 짜뚜짝 시장 (주말) 또는 아이콘시암 · 13:00 점심 · 15:00 타이 마사지 · 18:30 카오산 거리 자유|6일차 방콕 → 인천 — 07:30 조식 · 09:00 공항 이동 · 18:30 인천 도착",
  "en": "Day 1 Incheon → Bangkok — 19:30 Depart Incheon · 23:20 Arrive Bangkok · transfer and rest|Day 2 Bangkok, Grand Palace — 09:30 Breakfast · 10:30 Grand Palace and Wat Phra Kaew · 12:00 Pad thai lunch · 13:30 Wat Pho and Wat Arun · 17:30 Chao Phraya dinner cruise · 19:30 Tom yum dinner|Day 3 Damnoen Saduak → Pattaya — 07:00 Breakfast and leave · 08:30 Damnoen Saduak floating market (1 h boat) · 11:30 Lunch · 13:00 Drive to Pattaya (about 2 h) · 15:30 Beach and check-in · 19:00 Night market dinner|Day 4 Koh Larn → Bangkok — 08:30 Breakfast · 09:30 Koh Larn (30 min by boat, half day) · 13:30 Lunch · 15:00 Drive to Bangkok · 18:00 Asiatique night market · 21:00 Hotel|Day 5 Bangkok, free — 09:00 Breakfast · 10:00 Chatuchak market at the weekend, otherwise IconSiam · 13:00 Lunch · 15:00 Thai massage · 18:30 Free evening on Khao San road|Day 6 Bangkok → Incheon — 07:30 Breakfast · 09:00 To the airport · 18:30 Arrive Incheon"
 },
 "tour.bkk06.stays": {
  "ko": "호텔 4박 (2인 1실 · 조식 포함)",
  "en": "Hotel (to be confirmed)"
 },
 "tour.bkk06.inc": {
  "ko": "왕복 항공료 · 유류할증료 · 공항세|호텔 4박 (2인 1실 · 조식 포함)|공항·일정 전용차량|왕궁·왓포·왓아룬 입장료|담넌사두악 보트 · 코란섬 왕복 배편|한국어 가이드|여행자보험",
  "en": "Return airfare, fuel surcharge and airport taxes|4 nights with breakfast in twin rooms|Private vehicle for the airport and itinerary|Grand Palace, Wat Pho and Wat Arun admission|Damnoen Saduak boat and return boat to Koh Larn|Korean-speaking guide|Travel insurance"
 },
 "tour.bkk06.exc": {
  "ko": "점심·저녁 식사|개인 경비 · 마사지 팁(50~100밧)|1인 1실 추가 요금|선택 관광 (코란섬 투어 요금)",
  "en": "Lunch and dinner|Personal expenses and massage tips (THB 50–100)|Single supplement|Optional tours, including the Koh Larn trip"
 },
 "tour.bkk06.tags": {
  "ko": "#방콕 #파타야 #수상시장 #4박6일",
  "en": "#방콕 #파타야 #수상시장 #4박6일"
 },
 "tour.bkk06.meet": {
  "ko": "17:30 인천국제공항 3층 출국장",
  "en": "17:30 Incheon airport, level 3 departures"
 },
 "tour.bkk06.city": {
  "ko": "방콕 · 파타야",
  "en": "Bangkok · Pattaya"
 },
 "tour.pqc05.title": {
  "ko": "푸꾸옥 3박 5일 — 사파리·선셋타운·스노클링",
  "en": "Phu Quoc 3N5D — safari, Sunset Town and snorkelling",
  "zh": "富国岛 5天3晚 — 野生动物园·日落镇·浮潜",
  "ja": "フーコック 3泊5日 — サファリ・サンセットタウン・シュノーケリング",
  "ru": "Фукуок, 3 ночи / 5 дней — сафари, Сансет-Таун, снорклинг"
 },
 "tour.pqc05.desc": {
  "ko": "푸꾸옥 섬에서 3박을 쉬는 일정입니다. 사파리와 선셋타운, 케이블카와 스노클링, 야시장을 하루씩 나눠 담았습니다. 리조트 수영장에서 쉬는 시간을 오후마다 넣었습니다.",
  "en": "Three nights on Phu Quoc: the safari, Sunset Town, the cable car and snorkelling, and the night market on separate days, with pool time each afternoon.",
  "zh": "在富国岛休息3晚的行程。野生动物园与日落镇、缆车与浮潜、夜市各占一天，每天下午留出泳池时间。",
  "ja": "フーコック島で3泊。サファリとサンセットタウン、ケーブルカーとシュノーケリング、夜市を一日ずつ分け、毎午後はプールの時間にしました。",
  "ru": "Три ночи на Фукуоке: сафари и Сансет-Таун, канатная дорога и снорклинг, ночной рынок — по одному пункту в день, каждый полдень у бассейна."
 },
 "tour.pqc05.hl": {
  "ko": "리조트 3박 · 오후는 수영장|빈펄 사파리 · 선셋타운 케이블카|남부 3개 섬 스노클링",
  "en": "Three nights in a resort, afternoons by the pool|Vinpearl Safari and the Sunset Town cable car|Snorkelling around three southern islands"
 },
 "tour.pqc05.itin": {
  "ko": "1일차 인천 → 푸꾸옥 — 20:00 인천 출발 · 00:30 푸꾸옥 도착 · 리조트 이동·휴식|2일차 푸꾸옥 — 09:00 조식 · 10:00 빈펄 사파리 (약 3시간) · 13:30 점심 · 15:00 리조트 수영장 · 18:30 야시장(딘까우) 저녁|3일차 푸꾸옥 — 08:30 조식 · 09:00 남부 스노클링 투어 (반나절, 3개 섬) · 13:30 점심(선상) · 16:00 선셋타운·혼똔 케이블카 · 18:30 선셋 세레모니 관람|4일차 푸꾸옥 — 09:00 조식 · 10:00 그랜드월드·베트남 국풍마을 · 13:00 점심 · 15:00 리조트 자유시간·마사지 · 18:30 해산물 저녁|5일차 푸꾸옥 → 인천 — 08:00 조식 · 09:30 공항 이동 · 17:00 인천 도착",
  "en": "Day 1 Incheon → Phu Quoc — 20:00 Depart Incheon · 00:30 Arrive Phu Quoc · transfer and rest|Day 2 Phu Quoc — 09:00 Breakfast · 10:00 Vinpearl Safari (about 3 h) · 13:30 Lunch · 15:00 Resort pool · 18:30 Dinh Cau night market|Day 3 Phu Quoc — 08:30 Breakfast · 09:00 Southern snorkelling half-day (three islands) · 13:30 Lunch on board · 16:00 Sunset Town and Hon Thom cable car · 18:30 Sunset ceremony|Day 4 Phu Quoc — 09:00 Breakfast · 10:00 Grand World and the Vietnamese village · 13:00 Lunch · 15:00 Free time at the resort, massage · 18:30 Seafood dinner|Day 5 Phu Quoc → Incheon — 08:00 Breakfast · 09:30 To the airport · 17:00 Arrive Incheon"
 },
 "tour.pqc05.stays": {
  "ko": "리조트 3박 (2인 1실 · 조식 포함)",
  "en": "3 nights with breakfast in a twin resort room"
 },
 "tour.pqc05.inc": {
  "ko": "왕복 항공료 · 유류할증료 · 공항세|리조트 3박 (2인 1실 · 조식 포함)|공항·일정 전용차량|빈펄 사파리·케이블카 입장료|한국어 가이드|여행자보험",
  "en": "Return airfare, fuel surcharge and airport taxes|3 nights with breakfast in a twin resort room|Private vehicle for the airport and itinerary|Vinpearl Safari and cable car tickets|Korean-speaking guide|Travel insurance"
 },
 "tour.pqc05.exc": {
  "ko": "점심·저녁 식사|개인 경비 · 팁|1인 1실 추가 요금|마사지·선택 관광",
  "en": "Lunch and dinner|Personal expenses and tips|Single supplement|Massage and optional tours"
 },
 "tour.pqc05.tags": {
  "ko": "#푸꾸옥 #사파리 #선셋타운 #3박5일",
  "en": "#푸꾸옥 #사파리 #선셋타운 #3박5일"
 },
 "tour.pqc05.meet": {
  "ko": "18:00 인천국제공항 3층 출국장",
  "en": "18:00 Incheon airport, level 3 departures"
 },
 "tour.pqc05.city": {
  "ko": "푸꾸옥",
  "en": "Phu Quoc"
 },
 "tour.usw09.title": {
  "ko": "미서부 핵심 7박 9일 — LA·그랜드캐니언·라스베이거스·샌프란시스코",
  "en": "US West Coast 7N9D — LA, Grand Canyon, Las Vegas, San Francisco",
  "zh": "美西精华 9天7晚 — 洛杉矶·大峡谷·拉斯维加斯·旧金山",
  "ja": "アメリカ西部 7泊9日 — LA・グランドキャニオン・ラスベガス・サンフランシスコ",
  "ru": "Запад США, 7 ночей / 9 дней — Лос-Анджелес, Гранд-Каньон, Лас-Вегас, Сан-Франциско"
 },
 "tour.usw09.desc": {
  "ko": "미서부를 차로 도는 7박 9일입니다. LA와 샌디에이고, 그랜드캐니언과 라스베이거스, 요세미티를 거쳐 샌프란시스코에서 마무리합니다. 하루 이동 거리가 긴 구간은 중간에 호텔을 두었습니다.",
  "en": "Nine days driving the west: Los Angeles and San Diego, the Grand Canyon and Las Vegas, Yosemite and San Francisco, with hotel stops on longer driving days.",
  "zh": "开车走美西的7晚9天。洛杉矶与圣地亚哥、大峡谷与拉斯维加斯，经优胜美地到旧金山结束。车程长的日子中途安排酒店。",
  "ja": "車で巡る西海岸7泊9日。LAとサンディエゴ、グランドキャニオンとラスベガス、ヨセミテを経てサンフランシスコへ。移動が長い日は途中にホテルを置きます。",
  "ru": "Девять дней на машине по западу: Лос-Анджелес и Сан-Диего, Гранд-Каньон и Лас-Вегас, Йосемити и Сан-Франциско. В длинные переезды ночёвка по пути."
 },
 "tour.usw09.hl": {
  "ko": "LA · 그랜드캐니언 · 라스베이거스|요세미티 · 샌프란시스코|전 일정 전용 차량·기사",
  "en": "LA, the Grand Canyon and Las Vegas|Yosemite and San Francisco|Private vehicle and driver throughout"
 },
 "tour.usw09.itin": {
  "ko": "1일차 인천 → LA — 14:00 인천 출발 · 09:30 LA 도착 (같은 날) · 그리피스 천문대·할리우드 사인 · 18:00 호텔|2일차 LA — 09:00 조식 · 10:00 산타모니카·베니스비치 · 13:00 점심 · 15:00 게티센터 · 18:30 코리아타운 저녁|3일차 LA → 샌디에이고 → 라스베이거스 — 08:00 출발 · 10:30 샌디에이고 발보아파크·라호야 해변 · 13:00 점심 · 14:30 라스베이거스 이동 (약 5시간) · 20:00 스트립 야경|4일차 그랜드캐니언 — 07:00 조식 후 출발 · 11:30 그랜드캐니언 사우스림·매더포인트 · 13:00 점심 · 16:00 데저트뷰 전망대 · 19:00 라스베이거스 귀환|5일차 라스베이거스 → 프레즈노 — 09:00 조식 · 10:00 프리미엄 아울렛 · 13:00 점심 · 14:30 프레즈노 이동 (약 4시간 30분) · 19:00 호텔|6일차 요세미티 → 샌프란시스코 — 07:30 출발 · 10:00 요세미티 국립공원 (엘캐피탄·터널뷰) · 13:00 점심 · 15:00 샌프란시스코 이동 · 19:00 호텔|7일차 샌프란시스코 — 09:00 조식 · 10:00 금문교·소살리토 · 13:00 점심(클램차우더) · 14:30 피셔맨스워프·피어39 · 17:30 유니언스퀘어|8일차 샌프란시스코 → 인천 — 09:00 조식 · 10:00 트윈픽스·롬바드스트리트 · 12:00 점심 · 14:00 공항 이동 · 16:30 출국|9일차 인천 도착 — 21:00 인천국제공항 도착 · 해산",
  "en": "Day 1 Incheon → LA — 14:00 Depart Incheon · 09:30 Arrive LA · Griffith Observatory and the Hollywood sign · 18:00 Hotel|Day 2 LA — 09:00 Breakfast · 10:00 Santa Monica and Venice Beach · 13:00 Lunch · 15:00 Getty Center · 18:30 Dinner in Koreatown|Day 3 LA → San Diego → Las Vegas — 08:00 Leave · 10:30 Balboa Park and La Jolla · 13:00 Lunch · 14:30 Drive to Las Vegas (about 5 h) · 20:00 The Strip at night|Day 4 Grand Canyon — 07:00 Breakfast and drive · 11:30 South Rim and Mather Point · 13:00 Lunch · 16:00 Desert View · 19:00 Back in Las Vegas|Day 5 Las Vegas → Fresno — 09:00 Breakfast · 10:00 Premium outlets · 13:00 Lunch · 14:30 Drive to Fresno (about 4 h 30) · 19:00 Hotel|Day 6 Yosemite → San Francisco — 07:30 Leave · 10:00 Yosemite (El Capitan, Tunnel View) · 13:00 Lunch · 15:00 Drive to San Francisco · 19:00 Hotel|Day 7 San Francisco — 09:00 Breakfast · 10:00 Golden Gate Bridge and Sausalito · 13:00 Clam chowder lunch · 14:30 Fisherman's Wharf and Pier 39 · 17:30 Union Square|Day 8 San Francisco → Incheon — 09:00 Breakfast · 10:00 Twin Peaks and Lombard Street · 12:00 Lunch · 14:00 To the airport · 16:30 Departure|Day 9 Arrive Incheon — 21:00 Arrive at Incheon airport"
 },
 "tour.usw09.stays": {
  "ko": "호텔 7박 (2인 1실 · 조식 포함)",
  "en": "Hotel (to be confirmed)"
 },
 "tour.usw09.inc": {
  "ko": "왕복 항공료 · 유류할증료 · 공항세|호텔 7박 (2인 1실 · 조식 포함)|전용 차량·기사 (전 일정)|그랜드캐니언·요세미티 입장료|한국어 가이드|여행자보험",
  "en": "Return airfare, fuel surcharge and airport taxes|7 nights with breakfast in twin rooms|Private vehicle and driver throughout|Grand Canyon and Yosemite entry|Korean-speaking guide|Travel insurance"
 },
 "tour.usw09.exc": {
  "ko": "점심·저녁 식사|팁 (가이드·기사 하루 10~15달러, 식당 15~20%)|1인 1실 추가 요금|ESTA 수수료 · 선택 관광",
  "en": "Lunch and dinner|Tips (USD 10–15 a day for guide and driver, 15–20% in restaurants)|Single supplement|ESTA fee and optional tours"
 },
 "tour.usw09.tags": {
  "ko": "#미서부 #그랜드캐니언 #라스베이거스 #7박9일",
  "en": "#미서부 #그랜드캐니언 #라스베이거스 #7박9일"
 },
 "tour.usw09.meet": {
  "ko": "11:30 인천국제공항 3층 출국장",
  "en": "11:30 Incheon airport, level 3 departures"
 },
 "tour.usw09.city": {
  "ko": "LA · 라스베이거스 · 샌프란시스코",
  "en": "LA · Las Vegas · San Francisco"
 },
 "tour.sydg06.title": {
  "ko": "시드니·골드코스트 4박 6일 — 오페라하우스·본다이·서퍼스파라다이스",
  "en": "Sydney & Gold Coast 4N6D — Opera House, Bondi, Surfers Paradise",
  "zh": "悉尼·黄金海岸 6天4晚 — 歌剧院·邦迪·冲浪者天堂",
  "ja": "シドニー・ゴールドコースト 4泊6日 — オペラハウス・ボンダイ・サーファーズパラダイス",
  "ru": "Сидней и Золотой берег, 4 ночи / 6 дней — Опера, Бонди, Серферс-Парадайз"
 },
 "tour.sydg06.desc": {
  "ko": "시드니 3박과 골드코스트 1박으로 호주의 도시와 해변을 함께 보는 일정입니다. 오페라하우스와 하버브리지, 본다이 해변 산책로, 블루마운틴, 골드코스트 서퍼스파라다이스를 둘러봅니다.",
  "en": "Three nights in Sydney and one on the Gold Coast: the Opera House and Harbour Bridge, the Bondi coastal walk, the Blue Mountains and Surfers Paradise.",
  "zh": "悉尼3晚加黄金海岸1晚。歌剧院与海港大桥、邦迪海岸步道、蓝山、黄金海岸冲浪者天堂与库伦宾野生动物园。",
  "ja": "シドニー3泊とゴールドコースト1泊。オペラハウスとハーバーブリッジ、ボンダイ海岸ウォーク、ブルーマウンテン、サーファーズパラダイスとカランビン野生動物園。",
  "ru": "Три ночи в Сиднее и одна на Золотом берегу: Опера и Харбор-Бридж, тропа Бонди, Голубые горы, Серферс-Парадайз и заповедник Каррамбин."
 },
 "tour.sydg06.hl": {
  "ko": "시드니 3박 + 골드코스트 1박|오페라하우스 · 본다이 산책로|블루마운틴 · 커런빈 동물원",
  "en": "Three nights in Sydney, one on the Gold Coast|Opera House and the Bondi coastal walk|Blue Mountains and Currumbin wildlife"
 },
 "tour.sydg06.itin": {
  "ko": "1일차 인천 → 시드니 — 18:40 인천 출발 · 07:00 시드니 도착 (다음 날) · 호텔 짐 보관 후 오페라하우스·하버브리지 (09:30)|2일차 시드니 — 09:00 조식 · 10:00 본다이 비치~쿠지 해안 산책 (약 2시간) · 13:00 점심 · 15:00 로열 보타닉가든·미세스 맥쿼리스 포인트 · 18:00 달링하버 저녁|3일차 블루마운틴 — 08:00 출발 · 10:00 에코포인트·삼자매봉 · 12:00 점심 · 13:30 시닉월드 케이블카·기차 · 17:30 시드니 귀환|4일차 시드니 → 골드코스트 — 08:30 조식 · 10:00 시드니 공항 이동 · 12:30 골드코스트 도착 · 14:00 서퍼스파라다이스 해변 · 18:00 야경 산책|5일차 골드코스트 — 09:00 조식 · 10:00 커런빈야생동물원 (코알라·캥거루) · 12:30 점심 · 14:00 스카이포인트 전망대 · 16:00 자유시간|6일차 골드코스트 → 인천 — 08:00 조식 · 09:30 공항 이동 · 18:30 인천 도착",
  "en": "Day 1 Incheon → Sydney — 18:40 Depart Incheon · 07:00 Arrive Sydney · leave bags and see the Opera House and Harbour Bridge at 09:30|Day 2 Sydney — 09:00 Breakfast · 10:00 Bondi to Coogee coastal walk (about 2 h) · 13:00 Lunch · 15:00 Royal Botanic Garden and Mrs Macquarie's Point · 18:00 Dinner at Darling Harbour|Day 3 Blue Mountains — 08:00 Leave · 10:00 Echo Point and the Three Sisters · 12:00 Lunch · 13:30 Scenic World cable car and railway · 17:30 Back in Sydney|Day 4 Sydney → Gold Coast — 08:30 Breakfast · 10:00 To Sydney airport · 12:30 Arrive Gold Coast · 14:00 Surfers Paradise beach · 18:00 Evening walk|Day 5 Gold Coast — 09:00 Breakfast · 10:00 Currumbin Wildlife Sanctuary (koalas, kangaroos) · 12:30 Lunch · 14:00 SkyPoint observation deck · 16:00 Free time|Day 6 Gold Coast → Incheon — 08:00 Breakfast · 09:30 To the airport · 18:30 Arrive Incheon"
 },
 "tour.sydg06.stays": {
  "ko": "호텔 4박 (2인 1실 · 조식 포함)",
  "en": "Hotel (to be confirmed)"
 },
 "tour.sydg06.inc": {
  "ko": "왕복 항공료 · 유류할증료 · 공항세|호텔 4박 (2인 1실 · 조식 포함)|국내선(시드니→골드코스트) 항공|전용 차량·기사 (일정 구간)|블루마운틴·커런빈 입장료|여행자보험",
  "en": "Return airfare, fuel surcharge and airport taxes|4 nights with breakfast in twin rooms|Domestic flight Sydney to Gold Coast|Private vehicle and driver on itinerary legs|Blue Mountains and Currumbin entry|Travel insurance"
 },
 "tour.sydg06.exc": {
  "ko": "점심·저녁 식사|개인 경비 (팁 문화 없음)|1인 1실 추가 요금|선택 관광",
  "en": "Lunch and dinner|Personal expenses (no tipping culture)|Single supplement|Optional activities"
 },
 "tour.sydg06.tags": {
  "ko": "#시드니 #골드코스트 #본다이 #4박6일",
  "en": "#시드니 #골드코스트 #본다이 #4박6일"
 },
 "tour.sydg06.meet": {
  "ko": "16:30 인천국제공항 3층 출국장",
  "en": "16:30 Incheon airport, level 3 departures"
 },
 "tour.sydg06.city": {
  "ko": "시드니 · 골드코스트",
  "en": "Sydney · Gold Coast"
 }
});

/* 목록에 추가 — 같은 코드가 이미 있으면 넣지 않습니다 */
(function () {
  var has = {};
  (DATA.tours || []).forEach(function (x) { has[x.code] = 1; });
  (DATA.outbound || []).forEach(function (x) { has[x.code] = 1; });
  var addTours = [
 {
  "id": "jej03",
  "code": "MTA-IN-JEJ3",
  "cat": "inbound",
  "scope": "inbound",
  "badges": [
   "bus"
  ],
  "popular": false,
  "region": "inbound",
  "price": null,
  "priceB2B": null,
  "nights": 2,
  "days": 3,
  "theme": "city",
  "deps": [],
  "spec": [],
  "hotelGrade": "3",
  "inc": [],
  "flightKeys": [],
  "excKeys": [],
  "priv": true,
  "style": [
   "family",
   "group"
  ],
  "gallery": [],
  "tz": "Asia/Seoul",
  "rooms": [
   1,
   2
  ],
  "roomJoin": false,
  "care": [
   "airportPickup",
   "guide",
   "car",
   "emergency"
  ],
  "guide": true,
  "markets": [
   "zh",
   "sea",
   "jp",
   "eu",
   "ru"
  ]
 },
 {
  "id": "jej04",
  "code": "MTA-IN-JEJ4",
  "cat": "inbound",
  "scope": "inbound",
  "badges": [
   "bus"
  ],
  "popular": false,
  "region": "inbound",
  "price": null,
  "priceB2B": null,
  "nights": 3,
  "days": 4,
  "theme": "city",
  "deps": [],
  "spec": [],
  "hotelGrade": "3",
  "inc": [],
  "flightKeys": [],
  "excKeys": [],
  "priv": true,
  "style": [
   "family",
   "senior",
   "group"
  ],
  "gallery": [],
  "tz": "Asia/Seoul",
  "rooms": [
   1,
   2
  ],
  "roomJoin": false,
  "care": [
   "airportPickup",
   "guide",
   "car",
   "emergency"
  ],
  "guide": true,
  "markets": [
   "zh",
   "sea",
   "jp",
   "eu",
   "ru"
  ]
 },
 {
  "id": "dmz01",
  "code": "MTA-IN-DMZ1",
  "cat": "inbound",
  "scope": "inbound",
  "badges": [
   "bus"
  ],
  "popular": false,
  "region": "inbound",
  "price": null,
  "priceB2B": null,
  "nights": 0,
  "days": 1,
  "theme": "city",
  "deps": [],
  "spec": [],
  "hotelGrade": "3",
  "inc": [],
  "flightKeys": [],
  "excKeys": [],
  "priv": true,
  "style": [
   "family",
   "group"
  ],
  "gallery": [],
  "tz": "Asia/Seoul",
  "rooms": [
   1,
   2
  ],
  "roomJoin": false,
  "care": [
   "airportPickup",
   "guide",
   "car",
   "emergency"
  ],
  "guide": true,
  "markets": [
   "zh",
   "sea",
   "jp",
   "eu",
   "ru",
   "latam"
  ]
 },
 {
  "id": "dmz02",
  "code": "MTA-IN-DMZ2",
  "cat": "inbound",
  "scope": "inbound",
  "badges": [
   "bus"
  ],
  "popular": false,
  "region": "inbound",
  "price": null,
  "priceB2B": null,
  "nights": 1,
  "days": 2,
  "theme": "city",
  "deps": [],
  "spec": [],
  "hotelGrade": "4",
  "inc": [],
  "flightKeys": [],
  "excKeys": [],
  "priv": true,
  "style": [
   "family",
   "senior",
   "group"
  ],
  "gallery": [],
  "tz": "Asia/Seoul",
  "rooms": [
   1,
   2
  ],
  "roomJoin": false,
  "care": [
   "airportPickup",
   "desk",
   "guide",
   "car",
   "emergency"
  ],
  "guide": true,
  "markets": [
   "zh",
   "sea",
   "jp",
   "eu",
   "ru",
   "latam"
  ]
 },
 {
  "id": "jju02",
  "code": "MTA-IN-JJU2",
  "cat": "inbound",
  "scope": "inbound",
  "badges": [
   "bus"
  ],
  "popular": false,
  "region": "inbound",
  "price": null,
  "priceB2B": null,
  "nights": 1,
  "days": 2,
  "theme": "city",
  "deps": [],
  "spec": [],
  "hotelGrade": "3",
  "inc": [],
  "flightKeys": [],
  "excKeys": [],
  "priv": true,
  "style": [
   "family",
   "group"
  ],
  "gallery": [],
  "tz": "Asia/Seoul",
  "rooms": [
   1,
   2
  ],
  "roomJoin": false,
  "care": [
   "guide",
   "car",
   "emergency"
  ],
  "guide": true,
  "markets": [
   "zh",
   "jp",
   "eu"
  ]
 }
];
  var addOb = [
 {
  "id": "tyo04",
  "code": "MTA-OB-TYO4",
  "cat": "japan",
  "scope": "outbound",
  "badges": [
   "flight"
  ],
  "popular": false,
  "region": "japan",
  "price": null,
  "priceB2B": null,
  "nights": 3,
  "days": 4,
  "theme": "city",
  "deps": [],
  "spec": [],
  "hotelGrade": "4",
  "inc": [],
  "flightKeys": [],
  "excKeys": [],
  "priv": true,
  "style": [
   "family",
   "senior"
  ],
  "gallery": [],
  "tz": "Asia/Tokyo",
  "rooms": [
   1,
   2
  ],
  "roomJoin": false,
  "care": [
   "airportPickup",
   "desk",
   "emergency"
  ],
  "guide": true,
  "markets": [],
  "supCountry": "도쿄 · 하코네"
 },
 {
  "id": "osa04",
  "code": "MTA-OB-OSA4",
  "cat": "japan",
  "scope": "outbound",
  "badges": [
   "flight"
  ],
  "popular": false,
  "region": "japan",
  "price": null,
  "priceB2B": null,
  "nights": 3,
  "days": 4,
  "theme": "city",
  "deps": [],
  "spec": [],
  "hotelGrade": "3",
  "inc": [],
  "flightKeys": [],
  "excKeys": [],
  "priv": true,
  "style": [
   "family",
   "group"
  ],
  "gallery": [],
  "tz": "Asia/Tokyo",
  "rooms": [
   1,
   2
  ],
  "roomJoin": false,
  "care": [
   "airportPickup",
   "desk",
   "emergency"
  ],
  "guide": true,
  "markets": [],
  "supCountry": "오사카 · 교토 · 나라"
 },
 {
  "id": "hkd05",
  "code": "MTA-OB-HKD5",
  "cat": "japan",
  "scope": "outbound",
  "badges": [
   "flight"
  ],
  "popular": false,
  "region": "japan",
  "price": null,
  "priceB2B": null,
  "nights": 4,
  "days": 5,
  "theme": "coast",
  "deps": [],
  "spec": [],
  "hotelGrade": "4",
  "inc": [],
  "flightKeys": [],
  "excKeys": [],
  "priv": true,
  "style": [
   "family",
   "group"
  ],
  "gallery": [],
  "tz": "Asia/Tokyo",
  "rooms": [
   1,
   2
  ],
  "roomJoin": false,
  "care": [
   "airportPickup",
   "desk",
   "car",
   "emergency"
  ],
  "guide": true,
  "markets": [],
  "supCountry": "삿포로 · 오타루 · 후라노"
 },
 {
  "id": "dad06",
  "code": "MTA-OB-DAD6",
  "cat": "vietnam",
  "scope": "outbound",
  "badges": [
   "flight"
  ],
  "popular": false,
  "region": "vietnam",
  "price": null,
  "priceB2B": null,
  "nights": 4,
  "days": 6,
  "theme": "island",
  "deps": [],
  "spec": [],
  "hotelGrade": "4",
  "inc": [],
  "flightKeys": [],
  "excKeys": [],
  "priv": true,
  "style": [
   "family",
   "group"
  ],
  "gallery": [],
  "tz": "Asia/Ho_Chi_Minh",
  "rooms": [
   1,
   2
  ],
  "roomJoin": false,
  "care": [
   "airportPickup",
   "desk",
   "emergency"
  ],
  "guide": true,
  "markets": [],
  "supCountry": "다낭 · 호이안"
 },
 {
  "id": "bkk06",
  "code": "MTA-OB-BKK6",
  "cat": "thailand",
  "scope": "outbound",
  "badges": [
   "flight"
  ],
  "popular": false,
  "region": "thailand",
  "price": null,
  "priceB2B": null,
  "nights": 4,
  "days": 6,
  "theme": "city",
  "deps": [],
  "spec": [],
  "hotelGrade": "4",
  "inc": [],
  "flightKeys": [],
  "excKeys": [],
  "priv": true,
  "style": [
   "family",
   "group",
   "senior"
  ],
  "gallery": [],
  "tz": "Asia/Bangkok",
  "rooms": [
   1,
   2
  ],
  "roomJoin": false,
  "care": [
   "airportPickup",
   "desk",
   "emergency"
  ],
  "guide": true,
  "markets": [],
  "supCountry": "방콕 · 파타야"
 },
 {
  "id": "pqc05",
  "code": "MTA-OB-PQC5",
  "cat": "vietnam",
  "scope": "outbound",
  "badges": [
   "flight"
  ],
  "popular": false,
  "region": "vietnam",
  "price": null,
  "priceB2B": null,
  "nights": 3,
  "days": 5,
  "theme": "island",
  "deps": [],
  "spec": [],
  "hotelGrade": "4",
  "inc": [],
  "flightKeys": [],
  "excKeys": [],
  "priv": true,
  "style": [
   "family",
   "group"
  ],
  "gallery": [],
  "tz": "Asia/Ho_Chi_Minh",
  "rooms": [
   1,
   2
  ],
  "roomJoin": false,
  "care": [
   "airportPickup",
   "desk",
   "emergency"
  ],
  "guide": true,
  "markets": [],
  "supCountry": "푸꾸옥"
 },
 {
  "id": "usw09",
  "code": "MTA-OB-USW9",
  "cat": "america",
  "scope": "outbound",
  "badges": [
   "flight"
  ],
  "popular": false,
  "region": "america",
  "price": null,
  "priceB2B": null,
  "nights": 7,
  "days": 9,
  "theme": "coast",
  "deps": [],
  "spec": [],
  "hotelGrade": "3",
  "inc": [],
  "flightKeys": [],
  "excKeys": [],
  "priv": true,
  "style": [
   "family",
   "senior",
   "group"
  ],
  "gallery": [],
  "tz": "America/Los_Angeles",
  "rooms": [
   1,
   2
  ],
  "roomJoin": false,
  "care": [
   "airportPickup",
   "desk",
   "car",
   "emergency"
  ],
  "guide": true,
  "markets": [],
  "supCountry": "LA · 라스베이거스 · 샌프란시스코"
 },
 {
  "id": "sydg06",
  "code": "MTA-OB-SYDG6",
  "cat": "oceania",
  "scope": "outbound",
  "badges": [
   "flight"
  ],
  "popular": false,
  "region": "oceania",
  "price": null,
  "priceB2B": null,
  "nights": 4,
  "days": 6,
  "theme": "island",
  "deps": [],
  "spec": [],
  "hotelGrade": "4",
  "inc": [],
  "flightKeys": [],
  "excKeys": [],
  "priv": true,
  "style": [
   "family",
   "group",
   "senior"
  ],
  "gallery": [],
  "tz": "Australia/Sydney",
  "rooms": [
   1,
   2
  ],
  "roomJoin": false,
  "care": [
   "airportPickup",
   "desk",
   "emergency"
  ],
  "guide": true,
  "markets": [],
  "supCountry": "시드니 · 골드코스트"
 }
];
  addTours.forEach(function (x) { if (!has[x.code]) { DATA.tours.push(x); has[x.code] = 1; } });
  addOb.forEach(function (x) { if (!has[x.code]) { DATA.outbound.push(x); has[x.code] = 1; } });
})();
