/*
  MEMBERS Tour / MAN TO MAN Korea — proprietary file: region-routing-v2.js
  Origin: MTA-ORIGIN-20261209-62B21139
  © 2026 MAN TO MAN Korea · MEMBERS Tour. All rights reserved.
  https://memberstourkorea.com/rights.html
*/
/* ============================================================================
   🗺️ region_routing v2 — 공용 3단 지역 선택 · 검색 · 시차 계산 모듈 (2026-12-25)
   · 두 사이트(mt · mm)가 같은 파일을 씁니다. (mt/region-routing-v2.js = mm/region-routing-v2.js)
   · region_nodes SQL(마이그레이션)이 아직 실행되지 않았어도 동작하도록 경량 정적 폴백을 내장합니다.
     (L1 12 대륙·권역 › L2 237 국가 › L3 462 지역·도시 — 숨은 지역 43개 포함 · IANA 타임존)
   · 검색: 한글 · 영문 · 초성(ㄷㄴ → 다낭/대만 …)
   · 시차: 브라우저 내장 Intl.DateTimeFormat 만 사용 (외부 API 비용 0 · 서머타임 자동 반영)
   · 영업일 월~금(공휴일 표는 서버 routing_holidays 로 추후 확장) · 현지 09:00~18:00
   · 퇴근 임박 버퍼 17:00~18:00 · 18:00 이후·주말·09:00 이전 → 다음 영업일(현지) 09:00
   ========================================================================== */
(function () {
  'use strict';
  if (window.RRV2 && window.RRV2.VERSION === '20261225a') return;

  /* [code, level, name_ko, name_en, lat, lng, tz, is_hidden(0/1), keywords(| 구분), tagline] */
  var DATA = [["sea",1,"동남아","Southeast Asia",5,112,"Asia/Bangkok",0,"sea|southeast asia",""],["neasia",1,"동북아","Northeast Asia",37,127,"Asia/Seoul",0,"neasia|northeast asia",""],["sasia",1,"남아시아","South Asia",21,79,"Asia/Kolkata",0,"sasia|south asia",""],["casia",1,"중앙아시아","Central Asia",42,66,"Asia/Almaty",0,"casia|central asia",""],["me",1,"중동","Middle East",27,47,"Asia/Riyadh",0,"me|middle east",""],["eu",1,"유럽","Europe",50,13,"Europe/Paris",0,"eu|europe",""],["namerica",1,"북미","North America",46,-100,"America/New_York",0,"namerica|north america",""],["latam",1,"중남미·카리브","Latin America & Caribbean",5,-72,"America/Sao_Paulo",0,"latam|latin america & caribbean",""],["af",1,"아프리카","Africa",3,20,"Africa/Nairobi",0,"af|africa",""],["oceania",1,"대양주","Oceania",-25,140,"Australia/Sydney",0,"oceania|oceania",""],["antarctic",1,"남극권","Antarctic",-72,20,"Antarctica/McMurdo",0,"antarctic|antarctic",""],["other",1,"기타 권역","Other regions",15,0,"UTC",0,"other|other regions",""],["sea/tl",2,"동티모르","East Timor",-8.8,125.85,"Asia/Dili",0,"",""],["sea/la",2,"라오스","Laos",19.43,102.53,"Asia/Vientiane",0,"라오스|laos",""],["sea/my",2,"말레이시아","Malaysia",2.53,113.84,"Asia/Kuala_Lumpur",0,"말레이시아|malaysia",""],["sea/mm",2,"미얀마","Myanmar",21.57,95.8,"Asia/Yangon",0,"미얀마|버마|myanmar|burma",""],["sea/vn",2,"베트남","Vietnam",21.72,105.39,"Asia/Ho_Chi_Minh",0,"베트남|월남|vietnam",""],["sea/bn",2,"브루나이","Brunei",4.45,114.55,"Asia/Brunei",0,"브루나이|brunei",""],["sea/sg",2,"싱가포르","Singapore",1.37,103.82,"Asia/Singapore",0,"싱가포르|싱가폴|singapore",""],["sea/id",2,"인도네시아","Indonesia",-0.95,101.89,"Asia/Jakarta",0,"인도네시아|indonesia",""],["sea/kh",2,"캄보디아","Cambodia",12.65,104.5,"Asia/Phnom_Penh",0,"캄보디아|cambodia",""],["sea/th",2,"태국","Thailand",15.46,101.07,"Asia/Bangkok",0,"태국|타이|thailand",""],["sea/ph",2,"필리핀","Philippines",11.2,122.47,"Asia/Manila",0,"필리핀|philippines",""],["neasia/tw",2,"대만","Taiwan",23.65,120.87,"Asia/Taipei",0,"대만|타이완|taiwan",""],["neasia/kr",2,"대한민국","South Korea",36.38,128.13,"Asia/Seoul",0,"한국|코리아|southkorea|korea",""],["neasia/mo",2,"마카오","Macau",22.13,113.56,"Asia/Macau",0,"마카오|마카우|macau|macao",""],["neasia/mn",2,"몽골","Mongolia",46,104.15,"Asia/Ulaanbaatar",0,"몽골|몽고|mongolia",""],["neasia/kp",2,"북한","North Korea",39.89,126.44,"Asia/Pyongyang",0,"북한|조선|northkorea",""],["neasia/jp",2,"일본","Japan",36.14,138.44,"Asia/Tokyo",0,"일본|japan|nippon",""],["neasia/cn",2,"중국","People's Republic of China",32.5,106.34,"Asia/Shanghai",0,"중국|중국본토|china|prc",""],["neasia/hk",2,"홍콩","Hong Kong",22.45,114.1,"Asia/Hong_Kong",0,"홍콩|hongkong",""],["sasia/np",2,"네팔","Nepal",28.3,83.64,"Asia/Kathmandu",0,"네팔|nepal",""],["sasia/mv",2,"몰디브","Maldives",4.17,73.51,"Indian/Maldives",0,"몰디브|몰디브제도|maldives",""],["sasia/bd",2,"방글라데시","Bangladesh",24.21,89.68,"Asia/Dhaka",0,"",""],["sasia/bt",2,"부탄","Bhutan",27.54,90.04,"Asia/Thimphu",0,"부탄|bhutan",""],["sasia/lk",2,"스리랑카","Sri Lanka",7.58,80.7,"Asia/Colombo",0,"스리랑카|srilanka",""],["sasia/af",2,"아프가니스탄","Afghanistan",34.16,66.5,"Asia/Kabul",0,"",""],["sasia/in",2,"인도","India",22.69,79.36,"Asia/Kolkata",0,"인도|india",""],["sasia/pk",2,"파키스탄","Pakistan",29.33,68.55,"Asia/Karachi",0,"",""],["casia/am",2,"아르메니아","Armenia",40.46,44.8,"Asia/Yerevan",0,"",""],["casia/az",2,"아제르바이잔","Azerbaijan",40.4,47.21,"Asia/Baku",0,"",""],["casia/uz",2,"우즈베키스탄","Uzbekistan",41.69,64.01,"Asia/Tashkent",0,"우즈베키스탄|우즈벡|uzbekistan",""],["casia/ge",2,"조지아","Georgia",41.87,43.74,"Asia/Tbilisi",0,"",""],["casia/kz",2,"카자흐스탄","Kazakhstan",49.05,68.69,"Asia/Almaty",0,"카자흐스탄|카작|kazakhstan",""],["casia/kg",2,"키르기스스탄","Kyrgyzstan",41.67,74.53,"Asia/Bishkek",0,"",""],["casia/tj",2,"타지키스탄","Tajikistan",38.2,72.59,"Asia/Dushanbe",0,"",""],["casia/tm",2,"투르크메니스탄","Turkmenistan",39.86,58.68,"Asia/Ashgabat",0,"",""],["me/lb",2,"레바논","Lebanon",34.13,35.99,"Asia/Beirut",0,"",""],["me/bh",2,"바레인","Bahrain",26.06,50.55,"Asia/Bahrain",0,"",""],["me/sa",2,"사우디아라비아","Saudi Arabia",23.81,44.7,"Asia/Riyadh",0,"사우디|사우디아라비아|saudi",""],["me/sy",2,"시리아","Syria",35.01,38.28,"Asia/Damascus",0,"",""],["me/ae",2,"아랍에미리트","United Arab Emirates",23.47,54.55,"Asia/Dubai",0,"아랍에미리트|uae|에미레이트",""],["me/ye",2,"예멘","Yemen",15.33,45.87,"Asia/Aden",0,"",""],["me/om",2,"오만","Oman",22.12,57.34,"Asia/Muscat",0,"",""],["me/jo",2,"요르단","Jordan",30.81,36.38,"Asia/Amman",0,"",""],["me/iq",2,"이라크","Iraq",33.09,43.26,"Asia/Baghdad",0,"",""],["me/ir",2,"이란","Iran",32.17,54.93,"Asia/Tehran",0,"",""],["me/il",2,"이스라엘","Israel",30.91,34.85,"Asia/Jerusalem",0,"",""],["me/qa",2,"카타르","Qatar",25.24,51.14,"Asia/Qatar",0,"",""],["me/kw",2,"쿠웨이트","Kuwait",29.41,47.31,"Asia/Kuwait",0,"",""],["me/ps",2,"팔레스타인","Palestine",32.05,35.29,"Asia/Hebron",0,"",""],["eu/gg",2,"건지섬","Guernsey",49.46,-2.56,"Europe/Guernsey",0,"",""],["eu/gr",2,"그리스","Greece",39.49,21.73,"Europe/Athens",0,"그리스|greece",""],["eu/nl",2,"네덜란드","Netherlands",52.42,5.61,"Europe/Amsterdam",0,"네덜란드|화란|holland|netherlands",""],["eu/no",2,"노르웨이","Norway",61.36,9.68,"Europe/Oslo",0,"노르웨이|norway",""],["eu/dk",2,"덴마크","Denmark",55.97,9.02,"Europe/Copenhagen",0,"덴마크|denmark",""],["eu/de",2,"독일","Germany",50.96,9.68,"Europe/Berlin",0,"독일|도이칠란드|germany",""],["eu/lv",2,"라트비아","Latvia",57.07,25.46,"Europe/Riga",0,"",""],["eu/ru",2,"러시아","Russia",58.25,44.69,"Europe/Moscow",0,"러시아|러시아연방|russia",""],["eu/ro",2,"루마니아","Romania",45.73,24.97,"Europe/Bucharest",0,"",""],["eu/lu",2,"룩셈부르크","Luxembourg",49.73,6.08,"Europe/Luxembourg",0,"",""],["eu/lt",2,"리투아니아","Lithuania",55.1,24.09,"Europe/Vilnius",0,"",""],["eu/li",2,"리히텐슈타인","Liechtenstein",47.11,9.56,"Europe/Vaduz",0,"",""],["eu/im",2,"맨섬","Isle of Man",54.22,-4.53,"Europe/Isle_of_Man",0,"",""],["eu/mc",2,"모나코","Monaco",43.74,7.4,"Europe/Monaco",0,"",""],["eu/me",2,"몬테네그로","Montenegro",42.8,19.14,"Europe/Podgorica",0,"",""],["eu/md",2,"몰도바","Moldova",47.43,28.49,"Europe/Chisinau",0,"",""],["eu/mt",2,"몰타","Malta",35.89,14.43,"Europe/Malta",0,"",""],["eu/va",2,"바티칸","Vatican City",41.9,12.45,"Europe/Vatican",0,"",""],["eu/be",2,"벨기에","Belgium",50.79,4.8,"Europe/Brussels",0,"",""],["eu/by",2,"벨라루스","Belarus",53.82,28.42,"Europe/Minsk",0,"",""],["eu/ba",2,"보스니아헤르체고비나","Bosnia and Herzegovina",44.09,18.07,"Europe/Sarajevo",0,"",""],["eu/mk",2,"북마케도니아","North Macedonia",41.56,21.56,"Europe/Skopje",0,"",""],["eu/bg",2,"불가리아","Bulgaria",42.51,25.16,"Europe/Sofia",0,"",""],["eu/sm",2,"산마리노","San Marino",43.93,12.44,"Europe/San_Marino",0,"",""],["eu/rs",2,"세르비아","Serbia",44.19,20.79,"Europe/Belgrade",0,"",""],["eu/se",2,"스웨덴","Sweden",65.86,19.02,"Europe/Stockholm",0,"스웨덴|sweden",""],["eu/ch",2,"스위스","Switzerland",46.72,7.46,"Europe/Zurich",0,"스위스|swiss|switzerland",""],["eu/es",2,"스페인","Spain",40.09,-3.46,"Europe/Madrid",0,"스페인|에스파냐|spain",""],["eu/sk",2,"슬로바키아","Slovakia",48.73,19.05,"Europe/Bratislava",0,"",""],["eu/si",2,"슬로베니아","Slovenia",46.06,14.92,"Europe/Ljubljana",0,"",""],["eu/is",2,"아이슬란드","Iceland",64.78,-18.67,"Atlantic/Reykjavik",0,"아이슬란드|iceland",""],["eu/ie",2,"아일랜드","Ireland",53.08,-7.8,"Europe/Dublin",0,"아일랜드|ireland",""],["eu/ad",2,"안도라","Andorra",42.55,1.54,"Europe/Andorra",0,"",""],["eu/al",2,"알바니아","Albania",40.65,20.11,"Europe/Tirane",0,"",""],["eu/ee",2,"에스토니아","Estonia",58.72,25.87,"Europe/Tallinn",0,"",""],["eu/gb",2,"영국","United Kingdom",54.4,-2.12,"Europe/London",0,"영국|잉글랜드|uk|britain|england",""],["eu/at",2,"오스트리아","Austria",47.52,14.13,"Europe/Vienna",0,"오스트리아|austria",""],["eu/ax",2,"올란드제도","Åland",60.16,19.87,"Europe/Mariehamn",0,"",""],["eu/ua",2,"우크라이나","Ukraine",49.72,32.14,"Europe/Kyiv",0,"",""],["eu/it",2,"이탈리아","Italy",44.73,11.08,"Europe/Rome",0,"이탈리아|이태리|italy",""],["eu/je",2,"저지섬","Jersey",49.22,-2.09,"Europe/Jersey",0,"",""],["eu/cz",2,"체코","Czech Republic",49.88,15.38,"Europe/Prague",0,"체코|체코공화국|czech|czechia",""],["eu/xk",2,"코소보","Kosovo",42.59,20.86,"Europe/Belgrade",0,"",""],["eu/hr",2,"크로아티아","Croatia",45.81,16.37,"Europe/Zagreb",0,"크로아티아|croatia",""],["eu/cy",2,"키프로스","Cyprus",34.91,33.08,"Asia/Nicosia",0,"",""],["eu/tr",2,"튀르키예","Turkey",39.35,34.51,"Europe/Istanbul",0,"튀르키예|터키|turkey|turkiye",""],["eu/fo",2,"페로제도","Faroe Islands",62.19,-7.06,"Atlantic/Faroe",0,"",""],["eu/pt",2,"포르투갈","Portugal",39.61,-8.27,"Europe/Lisbon",0,"포르투갈|portugal",""],["eu/pl",2,"폴란드","Poland",51.99,19.49,"Europe/Warsaw",0,"폴란드|poland",""],["eu/fr",2,"프랑스","France",46.7,2.55,"Europe/Paris",0,"프랑스|france",""],["eu/fi",2,"핀란드","Finland",63.25,27.28,"Europe/Helsinki",0,"핀란드|finland",""],["eu/hu",2,"헝가리","Hungary",47.09,19.45,"Europe/Budapest",0,"헝가리|헝가리|hungary",""],["namerica/gl",2,"그린란드","Greenland",74.32,-39.34,"America/Nuuk",0,"",""],["namerica/us",2,"미국","United States of America",39.54,-97.48,"America/New_York",0,"미국|미합중국|usa|america|unitedstates",""],["namerica/bm",2,"버뮤다","Bermuda",32.3,-64.76,"Atlantic/Bermuda",0,"",""],["namerica/pm",2,"생피에르 미클롱","Saint Pierre and Miquelon",47.04,-56.33,"America/Miquelon",0,"",""],["namerica/ca",2,"캐나다","Canada",60.32,-101.91,"America/Toronto",0,"캐나다|canada",""],["latam/gy",2,"가이아나","Guyana",5.12,-58.94,"America/Guyana",0,"",""],["latam/gt",2,"과테말라","Guatemala",14.98,-90.5,"America/Guatemala",0,"",""],["latam/gd",2,"그레나다","Grenada",12.11,-61.68,"America/Grenada",0,"",""],["latam/ni",2,"니카라과","Nicaragua",12.67,-85.07,"America/Managua",0,"",""],["latam/do",2,"도미니카 공화국","Dominican Republic",19.1,-70.65,"America/Santo_Domingo",0,"",""],["latam/dm",2,"도미니카 연방","Dominica",15.46,-61.34,"America/Dominica",0,"",""],["latam/mx",2,"멕시코","Mexico",23.92,-102.29,"America/Mexico_City",0,"멕시코|mexico",""],["latam/ms",2,"몬트세랫","Montserrat",16.74,-62.19,"America/Montserrat",0,"",""],["latam/vi",2,"미국령 버진아일랜드","United States Virgin Islands",17.75,-64.78,"America/St_Thomas",0,"",""],["latam/bb",2,"바베이도스","Barbados",13.16,-59.57,"America/Barbados",0,"",""],["latam/bs",2,"바하마","The Bahamas",26.4,-77.15,"America/Nassau",0,"",""],["latam/ve",2,"베네수엘라","Venezuela",7.18,-64.6,"America/Caracas",0,"",""],["latam/bz",2,"벨리즈","Belize",17.2,-88.71,"America/Belize",0,"",""],["latam/bo",2,"볼리비아","Bolivia",-16.67,-64.59,"America/La_Paz",0,"",""],["latam/br",2,"브라질","Brazil",-12.1,-49.56,"America/Sao_Paulo",0,"브라질|brazil",""],["latam/mf",2,"생마르탱","Saint Martin",18.08,-63.05,"America/Marigot",0,"",""],["latam/bl",2,"생바르텔레미","Saint Barthélemy",17.9,-62.83,"America/St_Barthelemy",0,"",""],["latam/lc",2,"세인트루시아","Saint Lucia",13.89,-60.98,"America/St_Lucia",0,"",""],["latam/vc",2,"세인트빈센트그레나딘","Saint Vincent and the Grenadines",13.09,-61.34,"America/St_Vincent",0,"",""],["latam/kn",2,"세인트키츠네비스","Saint Kitts and Nevis",17.34,-62.76,"America/St_Kitts",0,"",""],["latam/sr",2,"수리남","Suriname",4.14,-55.91,"America/Paramaribo",0,"",""],["latam/sx",2,"신트마르턴","Sint Maarten",18.04,-63.07,"America/Lower_Princes",0,"",""],["latam/aw",2,"아루바","Aruba",12.52,-69.97,"America/Aruba",0,"",""],["latam/ar",2,"아르헨티나","Argentina",-33.5,-64.17,"America/Argentina/Buenos_Aires",0,"아르헨티나|argentina",""],["latam/ht",2,"아이티","Haiti",19.26,-72.22,"America/Port-au-Prince",0,"",""],["latam/ag",2,"앤티가 바부다","Antigua and Barbuda",17.35,-61.79,"America/Antigua",0,"",""],["latam/ai",2,"앵귈라","Anguilla",18.24,-63.03,"America/Anguilla",0,"",""],["latam/ec",2,"에콰도르","Ecuador",-1.26,-78.19,"America/Guayaquil",0,"",""],["latam/sv",2,"엘살바도르","El Salvador",13.69,-88.89,"America/El_Salvador",0,"",""],["latam/vg",2,"영국령 버진아일랜드","British Virgin Islands",18.43,-64.64,"America/Tortola",0,"",""],["latam/hn",2,"온두라스","Honduras",14.79,-86.89,"America/Tegucigalpa",0,"",""],["latam/uy",2,"우루과이","Uruguay",-32.96,-55.97,"America/Montevideo",0,"",""],["latam/jm",2,"자메이카","Jamaica",18.14,-77.32,"America/Jamaica",0,"",""],["latam/cl",2,"칠레","Chile",-38.15,-72.32,"America/Santiago",0,"칠레|chile",""],["latam/ky",2,"케이맨 제도","Cayman Islands",19.32,-81.24,"America/Cayman",0,"",""],["latam/cr",2,"코스타리카","Costa Rica",10.07,-84.08,"America/Costa_Rica",0,"",""],["latam/co",2,"콜롬비아","Colombia",3.37,-73.17,"America/Bogota",0,"",""],["latam/cu",2,"쿠바","Cuba",21.33,-77.98,"America/Havana",0,"쿠바|cuba",""],["latam/cw",2,"퀴라소","Curaçao",12.15,-68.92,"America/Curacao",0,"",""],["latam/tc",2,"터크스 케이커스 제도","Turks and Caicos Islands",21.82,-71.75,"America/Grand_Turk",0,"",""],["latam/tt",2,"트리니다드토바고","Trinidad and Tobago",11,-60.92,"America/Port_of_Spain",0,"",""],["latam/pa",2,"파나마","Panama",8.72,-80.35,"America/Panama",0,"",""],["latam/py",2,"파라과이","Paraguay",-21.67,-60.15,"America/Asuncion",0,"",""],["latam/pe",2,"페루","Peru",-12.98,-72.9,"America/Lima",0,"페루|peru",""],["latam/fk",2,"포클랜드 제도","Falkland Islands",-51.61,-58.74,"Atlantic/Stanley",0,"",""],["latam/pr",2,"푸에르토리코","Puerto Rico",18.23,-66.48,"America/Puerto_Rico",0,"",""],["af/gh",2,"가나","Ghana",7.72,-1.04,"Africa/Accra",0,"",""],["af/ga",2,"가봉","Gabon",-0.44,11.84,"Africa/Libreville",0,"",""],["af/gm",2,"감비아","The Gambia",13.64,-15,"Africa/Banjul",0,"",""],["af/gn",2,"기니","Guinea",10.62,-10.02,"Africa/Conakry",0,"",""],["af/gw",2,"기니비사우","Guinea-Bissau",12.16,-14.52,"Africa/Bissau",0,"",""],["af/na",2,"나미비아","Namibia",-20.58,17.11,"Africa/Windhoek",0,"",""],["af/ng",2,"나이지리아","Nigeria",9.44,7.5,"Africa/Lagos",0,"",""],["af/ss",2,"남수단","South Sudan",7.23,30.39,"Africa/Juba",0,"",""],["af/za",2,"남아프리카공화국","South Africa",-29.71,23.67,"Africa/Johannesburg",0,"남아공|남아프리카공화국|southafrica",""],["af/ne",2,"니제르","Niger",17.45,9.5,"Africa/Niamey",0,"",""],["af/lr",2,"라이베리아","Liberia",6.45,-9.46,"Africa/Monrovia",0,"",""],["af/ls",2,"레소토","Lesotho",-29.48,28.25,"Africa/Maseru",0,"",""],["af/rw",2,"르완다","Rwanda",-1.9,30.1,"Africa/Kigali",0,"",""],["af/ly",2,"리비아","Libya",26.64,18.01,"Africa/Tripoli",0,"",""],["af/mg",2,"마다가스카르","Madagascar",-18.63,46.7,"Indian/Antananarivo",0,"",""],["af/mw",2,"말라위","Malawi",-13.39,33.61,"Africa/Blantyre",0,"",""],["af/ml",2,"말리","Mali",18.69,-2.04,"Africa/Bamako",0,"",""],["af/ma",2,"모로코","Morocco",31.65,-7.19,"Africa/Casablanca",0,"모로코|morocco",""],["af/mu",2,"모리셔스","Mauritius",-20.3,57.57,"Indian/Mauritius",0,"",""],["af/mr",2,"모리타니","Mauritania",19.59,-9.74,"Africa/Nouakchott",0,"",""],["af/mz",2,"모잠비크","Mozambique",-13.94,37.84,"Africa/Maputo",0,"",""],["af/bj",2,"베냉","Benin",10.32,2.35,"Africa/Porto-Novo",0,"",""],["af/bw",2,"보츠와나","Botswana",-22.1,24.18,"Africa/Gaborone",0,"",""],["af/bi",2,"부룬디","Burundi",-3.33,29.92,"Africa/Bujumbura",0,"",""],["af/bf",2,"부르키나파소","Burkina Faso",12.67,-1.36,"Africa/Ouagadougou",0,"",""],["af/st",2,"상투메프린시페","São Tomé and Príncipe",0.97,7.02,"Africa/Sao_Tome",0,"",""],["af/eh",2,"서사하라","Western Sahara",23.97,-12.63,"Africa/El_Aaiun",0,"",""],["af/sn",2,"세네갈","Senegal",15.14,-14.78,"Africa/Dakar",0,"",""],["af/sc",2,"세이셸","Seychelles",-4.68,55.48,"Indian/Mahe",0,"",""],["af/sh",2,"세인트헬레나","Saint Helena",-15.95,-5.71,"Atlantic/St_Helena",0,"",""],["af/so",2,"소말리아","Somalia",3.57,45.19,"Africa/Mogadishu",0,"",""],["af/sd",2,"수단","Sudan",16.33,29.26,"Africa/Khartoum",0,"",""],["af/sl",2,"시에라리온","Sierra Leone",8.62,-11.76,"Africa/Freetown",0,"",""],["af/dz",2,"알제리","Algeria",27.4,2.81,"Africa/Algiers",0,"",""],["af/ao",2,"앙골라","Angola",-12.18,17.98,"Africa/Luanda",0,"",""],["af/er",2,"에리트레아","Eritrea",15.79,38.29,"Africa/Asmara",0,"",""],["af/sz",2,"에스와티니","Eswatini",-26.53,31.47,"Africa/Mbabane",0,"",""],["af/et",2,"에티오피아","Ethiopia",8.03,39.09,"Africa/Addis_Ababa",0,"",""],["af/ug",2,"우간다","Uganda",1.97,32.95,"Africa/Kampala",0,"",""],["af/eg",2,"이집트","Egypt",26.19,29.45,"Africa/Cairo",0,"이집트|egypt",""],["af/zm",2,"잠비아","Zambia",-14.66,26.4,"Africa/Lusaka",0,"",""],["af/gq",2,"적도기니","Equatorial Guinea",2.33,8.99,"Africa/Malabo",0,"",""],["af/cf",2,"중앙아프리카공화국","Central African Republic",6.99,20.91,"Africa/Bangui",0,"",""],["af/dj",2,"지부티","Djibouti",11.98,42.5,"Africa/Djibouti",0,"",""],["af/zw",2,"짐바브웨","Zimbabwe",-18.91,29.93,"Africa/Harare",0,"",""],["af/td",2,"차드","Chad",15.14,18.65,"Africa/Ndjamena",0,"",""],["af/cm",2,"카메룬","Cameroon",4.59,12.47,"Africa/Douala",0,"",""],["af/cv",2,"카보베르데","Cape Verde",15.07,-23.64,"Atlantic/Cape_Verde",0,"",""],["af/ke",2,"케냐","Kenya",0.55,37.91,"Africa/Nairobi",0,"케냐|kenya",""],["af/km",2,"코모로","Comoros",-11.73,43.32,"Indian/Comoro",0,"",""],["af/ci",2,"코트디부아르","Ivory Coast",7.49,-5.57,"Africa/Abidjan",0,"",""],["af/cg",2,"콩고공화국","Republic of the Congo",0.14,15.9,"Africa/Brazzaville",0,"",""],["af/cd",2,"콩고민주공화국","Democratic Republic of the Congo",-1.86,23.46,"Africa/Kinshasa",0,"",""],["af/tz",2,"탄자니아","Tanzania",-6.05,34.96,"Africa/Dar_es_Salaam",0,"탄자니아|tanzania",""],["af/tg",2,"토고","Togo",8.81,1.06,"Africa/Lome",0,"",""],["af/tn",2,"튀니지","Tunisia",33.69,9.01,"Africa/Tunis",0,"",""],["oceania/gu",2,"괌","Guam",13.35,144.7,"Pacific/Guam",0,"괌|guam",""],["oceania/nr",2,"나우루","Nauru",-0.52,166.93,"Pacific/Nauru",0,"",""],["oceania/nf",2,"노퍽섬","Norfolk Island",-29.03,167.95,"Pacific/Norfolk",0,"",""],["oceania/nc",2,"누벨칼레도니","New Caledonia",-21.06,165.08,"Pacific/Noumea",0,"",""],["oceania/nz",2,"뉴질랜드","New Zealand",-39.76,172.79,"Pacific/Auckland",0,"뉴질랜드|newzealand",""],["oceania/nu",2,"니우에","Niue",-19.05,-169.86,"Pacific/Niue",0,"",""],["oceania/mh",2,"마셜제도","Marshall Islands",7.08,171.19,"Pacific/Majuro",0,"",""],["oceania/fm",2,"미크로네시아","Federated States of Micronesia",6.89,158.23,"Pacific/Pohnpei",0,"",""],["oceania/vu",2,"바누아투","Vanuatu",-15.37,166.91,"Pacific/Efate",0,"",""],["oceania/mp",2,"북마리아나제도","Northern Mariana Islands",15.19,145.73,"Pacific/Saipan",0,"사이판|북마리아나|saipan",""],["oceania/ws",2,"사모아","Samoa",-13.64,-172.44,"Pacific/Apia",0,"",""],["oceania/sb",2,"솔로몬제도","Solomon Islands",-8.03,159.17,"Pacific/Guadalcanal",0,"",""],["oceania/as",2,"아메리칸사모아","American Samoa",-14.33,-170.75,"Pacific/Pago_Pago",0,"",""],["oceania/wf",2,"왈리스푸투나","Wallis and Futuna",-14.29,-178.14,"Pacific/Wallis",0,"",""],["oceania/ck",2,"쿡제도","Cook Islands",-21.22,-159.79,"Pacific/Rarotonga",0,"",""],["oceania/ki",2,"키리바시","Kiribati",1.82,-157.38,"Pacific/Tarawa",0,"",""],["oceania/to",2,"통가","Tonga",-21.21,-175.16,"Pacific/Tongatapu",0,"",""],["oceania/tv",2,"투발루","Tuvalu",-8.51,179.21,"Pacific/Funafuti",0,"",""],["oceania/pg",2,"파푸아뉴기니","Papua New Guinea",-5.7,143.91,"Pacific/Port_Moresby",0,"파푸아뉴기니|png",""],["oceania/pw",2,"팔라우","Palau",7.52,134.58,"Pacific/Palau",0,"",""],["oceania/pf",2,"프랑스령폴리네시아","French Polynesia",-17.63,-149.46,"Pacific/Tahiti",0,"",""],["oceania/fj",2,"피지","Fiji",-17.83,177.98,"Pacific/Fiji",0,"피지|fiji",""],["oceania/pn",2,"핏케언제도","Pitcairn Islands",-24.36,-128.32,"Pacific/Pitcairn",0,"",""],["oceania/au",2,"호주","Australia",-24.13,134.05,"Australia/Sydney",0,"호주|오스트레일리아|australia",""],["antarctic/aq",2,"남극","Antarctica",-79.84,35.89,"Antarctica/McMurdo",0,"남극|남극대륙|antarctica",""],["antarctic/gs",2,"사우스조지아 사우스샌드위치 제도","South Georgia and the South Sandwich Islands",-55.68,-31.06,"Atlantic/South_Georgia",0,"",""],["antarctic/tf",2,"프랑스령 남방 및 남극","French Southern and Antarctic Lands",-49.3,69.12,"Indian/Kerguelen",0,"",""],["antarctic/hm",2,"허드 맥도널드 제도","Heard Island and McDonald Islands",-53.1,73.51,"Indian/Kerguelen",0,"",""],["other/io",2,"영국령 인도양 지역","British Indian Ocean Territory",-6.19,71.35,"Indian/Chagos",0,"",""],["sea/vn/danang",3,"다낭","Da Nang",16.06,108.25,"Asia/Ho_Chi_Minh",0,"다낭",""],["sea/vn/hanoi",3,"하노이","Hanoi",21.0353,105.8481,"Asia/Ho_Chi_Minh",0,"하노이",""],["sea/vn/hochiminhcity",3,"호찌민","Ho Chi Minh City",10.782,106.6931,"Asia/Ho_Chi_Minh",0,"호치민|사이공|hochiminh|saigon",""],["sea/vn/nhatrang",3,"나트랑","Nha Trang",12.2388,109.1967,"Asia/Ho_Chi_Minh",0,"",""],["sea/vn/phuquoc",3,"푸꾸옥","Phu Quoc",10.2899,103.984,"Asia/Ho_Chi_Minh",0,"푸국",""],["sea/vn/dalat",3,"달랏","Da Lat",11.9404,108.4583,"Asia/Ho_Chi_Minh",0,"달랏",""],["sea/vn/halong",3,"하롱","Ha Long",20.9712,107.0448,"Asia/Ho_Chi_Minh",0,"하롱베이",""],["sea/vn/hue",3,"후에","Hue",16.4637,107.5909,"Asia/Ho_Chi_Minh",0,"",""],["sea/vn/sapa",3,"사파","Sapa",22.3364,103.8438,"Asia/Ho_Chi_Minh",0,"",""],["sea/vn/hoian",3,"호이안","Hoi An",15.8801,108.338,"Asia/Ho_Chi_Minh",0,"",""],["sea/th/bangkok",3,"방콕","Bangkok",13.7519,100.5147,"Asia/Bangkok",0,"",""],["sea/th/chiangmai",3,"치앙마이","Chiang Mai",18.8,98.98,"Asia/Bangkok",0,"",""],["sea/th/phuket",3,"푸켓","Phuket",7.8804,98.3923,"Asia/Bangkok",0,"",""],["sea/th/pattaya",3,"파타야","Pattaya",12.9236,100.8825,"Asia/Bangkok",0,"",""],["sea/th/krabi",3,"끄라비","Krabi",8.0863,98.9063,"Asia/Bangkok",0,"크라비",""],["sea/th/kosamui",3,"코사무이","Ko Samui",9.512,100.0136,"Asia/Bangkok",0,"사무이",""],["sea/th/chiangrai",3,"치앙라이","Chiang Rai",19.9105,99.8406,"Asia/Bangkok",0,"",""],["sea/id/balidenpasar",3,"발리","Bali (Denpasar)",-8.6705,115.2126,"Asia/Makassar",0,"덴파사르|denpasar|발리",""],["sea/id/jakarta",3,"자카르타","Jakarta",-6.1725,106.8275,"Asia/Jakarta",0,"",""],["sea/id/yogyakarta",3,"족자카르타","Yogyakarta",-7.7956,110.3695,"Asia/Jakarta",0,"족자|요그야카르타",""],["sea/id/lombok",3,"롬복","Lombok",-8.58,116.1,"Asia/Makassar",0,"",""],["sea/ph/manila",3,"마닐라","Manila",14.6061,120.9803,"Asia/Manila",0,"",""],["sea/ph/cebu",3,"세부","Cebu",10.3219,123.8981,"Asia/Manila",0,"",""],["sea/ph/boracay",3,"보라카이","Boracay",11.9674,121.9248,"Asia/Manila",0,"",""],["sea/ph/davao",3,"다바오","Davao",7.112,125.6281,"Asia/Manila",0,"",""],["sea/ph/palawan",3,"팔라완","Palawan",9.8349,118.7384,"Asia/Manila",0,"",""],["sea/my/kualalumpur",3,"쿠알라룸푸르","Kuala Lumpur",3.1686,101.698,"Asia/Kuala_Lumpur",0,"쿠알라|KL",""],["sea/my/kotakinabalu",3,"코타키나발루","Kota Kinabalu",5.9804,116.0735,"Asia/Kuala_Lumpur",0,"코타키나발루",""],["sea/my/georgetown",3,"페낭","George Town",5.4136,100.3294,"Asia/Kuala_Lumpur",0,"조지타운|페낭",""],["sea/my/langkawi",3,"랑카위","Langkawi",6.352,99.8,"Asia/Kuala_Lumpur",0,"",""],["sea/sg/singapore",3,"싱가포르","Singapore",1.295,103.8539,"Asia/Singapore",0,"싱가폴",""],["sea/kh/siemreap",3,"씨엠립","Siem Reap",13.3666,103.85,"Asia/Phnom_Penh",0,"시엠립|앙코르",""],["sea/kh/phnompenh",3,"프놈펜","Phnom Penh",11.552,104.9147,"Asia/Phnom_Penh",0,"프놈펜",""],["sea/kh/sihanoukville",3,"시아누크빌","Sihanoukville",10.6267,103.522,"Asia/Phnom_Penh",0,"",""],["sea/la/vientiane",3,"비엔티안","Vientiane",17.9667,102.6,"Asia/Vientiane",0,"비엔티엔",""],["sea/la/luangprabang",3,"루앙프라방","Luang Prabang",19.8833,102.1333,"Asia/Vientiane",0,"루앙프라방",""],["sea/mm/yangon",3,"양곤","Yangon",16.7853,96.1647,"Asia/Yangon",0,"랑군",""],["sea/mm/mandalay",3,"만달레이","Mandalay",21.9719,96.0831,"Asia/Yangon",0,"",""],["sea/mm/bagan",3,"바간","Bagan",21.1717,94.8585,"Asia/Yangon",0,"",""],["sea/bn/bandarseribegawan",3,"반다르스리브가완","Bandar Seri Begawan",4.8833,114.9333,"Asia/Brunei",0,"브루나이 수도",""],["sea/tl/dili",3,"딜리","Dili",-8.5594,125.5795,"Asia/Dili",0,"",""],["neasia/jp/tokyo",3,"도쿄","Tokyo",35.687,139.7495,"Asia/Tokyo",0,"동경|tokyo",""],["neasia/jp/osaka",3,"오사카","Osaka",34.6937,135.5023,"Asia/Tokyo",0,"오사카|교토",""],["neasia/jp/kyoto",3,"교토","Kyoto",35.0319,135.7481,"Asia/Tokyo",0,"",""],["neasia/jp/fukuoka",3,"후쿠오카","Fukuoka",33.597,130.4081,"Asia/Tokyo",0,"하카타",""],["neasia/jp/sapporo",3,"삿포로","Sapporo",43.0769,141.3381,"Asia/Tokyo",0,"",""],["neasia/jp/okinawanaha",3,"오키나와","Okinawa (Naha)",26.2124,127.6809,"Asia/Tokyo",0,"나하|naha",""],["neasia/jp/nagoya",3,"나고야","Nagoya",35.1569,136.913,"Asia/Tokyo",0,"",""],["neasia/jp/yokohama",3,"요코하마","Yokohama",35.4437,139.638,"Asia/Tokyo",0,"",""],["neasia/jp/kobe",3,"고베","Kobe",34.6901,135.1955,"Asia/Tokyo",0,"",""],["neasia/jp/hiroshima",3,"히로시마","Hiroshima",34.3898,132.441,"Asia/Tokyo",0,"",""],["neasia/jp/kumamoto",3,"구마모토","Kumamoto",32.8031,130.7079,"Asia/Tokyo",0,"",""],["neasia/jp/kagoshima",3,"가고시마","Kagoshima",31.5966,130.5571,"Asia/Tokyo",0,"",""],["neasia/jp/kanazawa",3,"가나자와","Kanazawa",36.5613,136.6562,"Asia/Tokyo",0,"",""],["neasia/jp/matsuyama",3,"마쓰야마","Matsuyama",33.8455,132.7658,"Asia/Tokyo",0,"",""],["neasia/jp/nikko",3,"닛코","Nikko",36.7199,139.6982,"Asia/Tokyo",0,"",""],["neasia/jp/hakodate",3,"하코다테","Hakodate",41.795,140.74,"Asia/Tokyo",0,"",""],["neasia/jp/otaru",3,"오타루","Otaru",43.1907,140.9947,"Asia/Tokyo",0,"",""],["neasia/jp/beppu",3,"벳푸","Beppu",33.2846,131.4913,"Asia/Tokyo",0,"",""],["neasia/jp/yufuin",3,"유후인","Yufuin",33.2646,131.381,"Asia/Tokyo",0,"",""],["neasia/jp/fujinomiya",3,"후지","Fujinomiya",35.3833,138.6167,"Asia/Tokyo",0,"후지산|가와구치",""],["neasia/jp/shizuoka",3,"시즈오카","Shizuoka",34.9756,138.3828,"Asia/Tokyo",0,"",""],["neasia/jp/niigata",3,"니가타","Niigata",37.9161,139.0364,"Asia/Tokyo",0,"",""],["neasia/jp/takamatsu",3,"다카마쓰","Takamatsu",34.3428,134.0466,"Asia/Tokyo",0,"",""],["neasia/jp/nagasaki",3,"나가사키","Nagasaki",32.765,129.885,"Asia/Tokyo",0,"",""],["neasia/cn/beijing",3,"베이징","Beijing",39.9308,116.3863,"Asia/Shanghai",0,"북경|peking",""],["neasia/cn/shanghai",3,"상하이","Shanghai",31.2184,121.4346,"Asia/Shanghai",0,"상해",""],["neasia/cn/guangzhou",3,"광저우","Guangzhou",23.1469,113.3231,"Asia/Shanghai",0,"광주",""],["neasia/cn/shenzhen",3,"선전","Shenzhen",22.5543,114.1202,"Asia/Shanghai",0,"",""],["neasia/cn/chengdu",3,"청두","Chengdu",30.6719,104.0681,"Asia/Shanghai",0,"성도",""],["neasia/cn/xian",3,"시안","Xi'an",34.277,108.8931,"Asia/Shanghai",0,"서안",""],["neasia/cn/hangzhou",3,"항저우","Hangzhou",30.2519,120.1681,"Asia/Shanghai",0,"항주",""],["neasia/cn/nanjing",3,"난징","Nanjing",32.052,118.778,"Asia/Shanghai",0,"남경",""],["neasia/cn/suzhou",3,"쑤저우","Suzhou",31.3024,120.6181,"Asia/Shanghai",0,"소주|수주",""],["neasia/cn/chongqing",3,"충칭","Chongqing",29.5669,106.593,"Asia/Shanghai",0,"중경",""],["neasia/cn/kunming",3,"쿤밍","Kunming",25.0719,102.678,"Asia/Shanghai",0,"곤명",""],["neasia/cn/guilin",3,"구이린","Guilin",25.2819,110.2781,"Asia/Shanghai",0,"계림",""],["neasia/cn/zhangjiajie",3,"장가계","Zhangjiajie",29.1171,110.4792,"Asia/Shanghai",0,"",""],["neasia/cn/huangshan",3,"황산","Huangshan",29.7147,118.3375,"Asia/Shanghai",0,"황산시",""],["neasia/cn/harbin",3,"하얼빈","Harbin",45.7519,126.648,"Asia/Shanghai",0,"합이빈",""],["neasia/cn/qingdao",3,"칭다오","Qingdao",36.0919,120.3281,"Asia/Shanghai",0,"청도",""],["neasia/cn/dalian",3,"다롄","Dalian",38.9248,121.6279,"Asia/Shanghai",0,"대련",""],["neasia/cn/xiamen",3,"샤먼","Xiamen",24.4519,118.0781,"Asia/Shanghai",0,"하문",""],["neasia/cn/haikou",3,"하이커우","Haikou",20.044,110.1999,"Asia/Shanghai",0,"해구",""],["neasia/cn/sanya",3,"싼야","Sanya",18.2528,109.5119,"Asia/Shanghai",0,"삼아",""],["neasia/cn/lijiang",3,"리장","Lijiang",26.8721,100.2299,"Asia/Shanghai",0,"여강",""],["neasia/cn/tianjin",3,"톈진","Tianjin",39.132,117.1981,"Asia/Shanghai",0,"천진",""],["neasia/cn/shenyang",3,"선양","Shenyang",41.8069,123.448,"Asia/Shanghai",0,"심양",""],["neasia/cn/jinan",3,"지난","Jinan",36.6769,116.9931,"Asia/Shanghai",0,"제남",""],["neasia/cn/zhengzhou",3,"정저우","Zhengzhou",34.7569,113.6631,"Asia/Shanghai",0,"정주",""],["neasia/cn/wuhan",3,"우한","Wuhan",30.582,114.2681,"Asia/Shanghai",0,"무한",""],["neasia/cn/changsha",3,"창사","Changsha",28.2019,112.968,"Asia/Shanghai",0,"장사",""],["neasia/cn/fuzhou",3,"푸저우","Fuzhou",26.0819,119.2981,"Asia/Shanghai",0,"복주",""],["neasia/cn/yangzhou",3,"양저우","Yangzhou",32.3942,119.4129,"Asia/Shanghai",0,"양주",""],["neasia/cn/wuyishan",3,"우이산","Wuyishan",27.7566,118.0353,"Asia/Shanghai",0,"무이산",""],["neasia/cn/jingdezhen",3,"징더전","Jingdezhen",29.2687,117.1784,"Asia/Shanghai",0,"경덕진",""],["neasia/cn/urumqi",3,"우루무치","Urumqi",43.807,87.5731,"Asia/Shanghai",0,"위구르",""],["neasia/cn/lhasa",3,"라싸","Lhasa",29.645,91.1,"Asia/Shanghai",0,"티베트",""],["neasia/tw/taipei",3,"타이베이","Taipei",25.0358,121.5683,"Asia/Taipei",0,"대북|타이페이",""],["neasia/tw/kaohsiung",3,"가오슝","Kaohsiung",22.6333,120.2666,"Asia/Taipei",0,"고웅",""],["neasia/tw/taichung",3,"타이중","Taichung",24.1521,120.6817,"Asia/Taipei",0,"대중",""],["neasia/tw/tainan",3,"타이난","Tainan",22.9999,120.2269,"Asia/Taipei",0,"대남",""],["neasia/tw/hualien",3,"화롄","Hualien",23.9911,121.6112,"Asia/Taipei",0,"화련",""],["neasia/hk/hongkong",3,"홍콩","Hong Kong",22.3069,114.1831,"Asia/Hong_Kong",0,"",""],["neasia/mo/macau",3,"마카오","Macau",22.203,113.545,"Asia/Macau",0,"마카우",""],["neasia/mn/ulaanbaatar",3,"울란바토르","Ulaanbaatar",47.9186,106.9147,"Asia/Ulaanbaatar",0,"울란바타르|ULN",""],["neasia/kp/pyongyang",3,"평양","Pyongyang",39.0214,125.7527,"Asia/Pyongyang",0,"",""],["sasia/in/newdelhi",3,"뉴델리","New Delhi",28.6,77.2,"Asia/Kolkata",0,"뉴델리|델리",""],["sasia/in/delhi",3,"델리","Delhi",28.6719,77.2281,"Asia/Kolkata",0,"",""],["sasia/in/mumbai",3,"뭄바이","Mumbai",19.0189,72.855,"Asia/Kolkata",0,"봄베이",""],["sasia/in/bengaluru",3,"벵갈루루","Bengaluru",12.9719,77.5581,"Asia/Kolkata",0,"방갈로르",""],["sasia/in/chennai",3,"첸나이","Chennai",13.0919,80.2781,"Asia/Kolkata",0,"마드라스",""],["sasia/in/kolkata",3,"콜카타","Kolkata",22.4969,88.3227,"Asia/Kolkata",0,"캘커타",""],["sasia/in/agra",3,"아그라","Agra",27.1724,78.0131,"Asia/Kolkata",0,"타지마할",""],["sasia/in/jaipur",3,"자이푸르","Jaipur",26.9231,75.808,"Asia/Kolkata",0,"",""],["sasia/in/varanasi",3,"바라나시","Varanasi",25.3319,82.9981,"Asia/Kolkata",0,"베나레스",""],["sasia/in/panaji",3,"고아","Panaji",15.4909,73.8278,"Asia/Kolkata",0,"파나지|고아주",""],["sasia/in/kochi",3,"코치","Kochi",10.017,76.222,"Asia/Kolkata",0,"코친",""],["sasia/in/hyderabad",3,"하이데라바드","Hyderabad",17.4019,78.478,"Asia/Kolkata",0,"",""],["sasia/in/amritsar",3,"암리차르","Amritsar",31.6419,74.868,"Asia/Kolkata",0,"",""],["sasia/in/dharamshala",3,"다람살라","Dharamshala",32.219,76.3234,"Asia/Kolkata",0,"",""],["sasia/np/kathmandu",3,"카트만두","Kathmandu",27.7186,85.3147,"Asia/Kathmandu",0,"카트만더|KTM",""],["sasia/np/pokhara",3,"포카라","Pokhara",28.2096,83.9856,"Asia/Kathmandu",0,"",""],["sasia/lk/colombo",3,"콜롬보","Colombo",6.932,79.8578,"Asia/Colombo",0,"",""],["sasia/lk/kandy",3,"캔디","Kandy",7.28,80.67,"Asia/Colombo",0,"",""],["sasia/mv/male",3,"말레","Malé",4.1667,73.4999,"Indian/Maldives",0,"말레시티",""],["sasia/bt/thimphu",3,"팀푸","Thimphu",27.473,89.639,"Asia/Thimphu",0,"",""],["sasia/bd/dhaka",3,"다카","Dhaka",23.725,90.4066,"Asia/Dhaka",0,"다카",""],["sasia/pk/islamabad",3,"이슬라마바드","Islamabad",33.7019,73.1647,"Asia/Karachi",0,"",""],["sasia/pk/lahore",3,"라호르","Lahore",31.5619,74.3481,"Asia/Karachi",0,"",""],["sasia/af/kabul",3,"카불","Kabul",34.5186,69.1813,"Asia/Kabul",0,"",""],["casia/kz/almaty",3,"알마티","Almaty",43.3269,76.9131,"Asia/Almaty",0,"알마아타",""],["casia/kz/astana",3,"아스타나","Astana",51.1694,71.4491,"Asia/Almaty",0,"누르술탄",""],["casia/uz/tashkent",3,"타슈켄트","Tashkent",41.3136,69.293,"Asia/Tashkent",0,"타쉬켄트",""],["casia/uz/samarkand",3,"사마르칸트","Samarkand",39.67,66.945,"Asia/Tashkent",0,"",""],["casia/uz/bukhara",3,"부하라","Bukhara",39.78,64.43,"Asia/Tashkent",0,"",""],["casia/uz/khiva",3,"히바","Khiva",41.3783,60.3639,"Asia/Tashkent",0,"",""],["casia/kg/bishkek",3,"비슈케크","Bishkek",42.875,74.5833,"Asia/Bishkek",0,"비쉬켁",""],["casia/tj/dushanbe",3,"두샨베","Dushanbe",38.56,68.7739,"Asia/Dushanbe",0,"",""],["casia/tm/ashgabat",3,"아슈하바트","Ashgabat",37.95,58.3833,"Asia/Ashgabat",0,"",""],["casia/ge/tbilisi",3,"트빌리시","Tbilisi",41.727,44.7888,"Asia/Tbilisi",0,"트비리시",""],["casia/am/yerevan",3,"예레반","Yerevan",40.1831,44.5116,"Asia/Yerevan",0,"에레반",""],["casia/az/baku",3,"바쿠","Baku",40.3972,49.8603,"Asia/Baku",0,"",""],["me/ae/dubai",3,"두바이","Dubai",25.2319,55.278,"Asia/Dubai",0,"",""],["me/ae/abudhabi",3,"아부다비","Abu Dhabi",24.4667,54.3666,"Asia/Dubai",0,"",""],["me/ae/sharjah",3,"샤르자","Sharjah",25.3463,55.4209,"Asia/Dubai",0,"",""],["me/sa/riyadh",3,"리야드","Riyadh",24.6428,46.7708,"Asia/Riyadh",0,"",""],["me/sa/jeddah",3,"제다","Jeddah",21.5188,39.2173,"Asia/Riyadh",0,"젯다",""],["me/sa/medina",3,"메디나","Medina",24.5019,39.5781,"Asia/Riyadh",0,"",""],["me/sa/mecca",3,"메카","Mecca",21.3891,39.8579,"Asia/Riyadh",0,"",""],["me/qa/doha",3,"도하","Doha",25.2866,51.533,"Asia/Qatar",0,"",""],["me/kw/kuwaitcity",3,"쿠웨이트시티","Kuwait City",29.3717,47.9764,"Asia/Kuwait",0,"쿠웨이트",""],["me/bh/manama",3,"마나마","Manama",26.2361,50.5831,"Asia/Bahrain",0,"",""],["me/om/muscat",3,"무스카트","Muscat",23.6133,58.5933,"Asia/Muscat",0,"",""],["me/jo/amman",3,"암만","Amman",31.952,35.9314,"Asia/Amman",0,"",""],["me/jo/wadimusa",3,"페트라","Wadi Musa",30.322,35.48,"Asia/Amman",0,"페트라|와디무사",""],["me/il/jerusalem",3,"예루살렘","Jerusalem",31.7784,35.2066,"Asia/Jerusalem",0,"",""],["me/il/telaviv",3,"텔아비브","Tel Aviv",32.0819,34.7681,"Asia/Jerusalem",0,"",""],["me/lb/beirut",3,"베이루트","Beirut",33.8739,35.5078,"Asia/Beirut",0,"",""],["me/ir/tehran",3,"테헤란","Tehran",35.6739,51.4224,"Asia/Tehran",0,"",""],["me/ir/isfahan",3,"이스파한","Isfahan",32.702,51.6981,"Asia/Tehran",0,"",""],["me/ir/shiraz",3,"쉬라즈","Shiraz",29.6319,52.5681,"Asia/Tehran",0,"",""],["me/iq/baghdad",3,"바그다드","Baghdad",33.3406,44.3919,"Asia/Baghdad",0,"",""],["me/ye/sanaa",3,"사나","Sanaa",15.3567,44.2046,"Asia/Aden",0,"",""],["me/sy/damascus",3,"다마스쿠스","Damascus",33.502,36.2981,"Asia/Damascus",0,"",""],["me/ps/ramallah",3,"라말라","Ramallah",31.9029,35.2062,"Asia/Hebron",0,"",""],["eu/gb/london",3,"런던","London",51.5019,-0.1187,"Europe/London",0,"",""],["eu/gb/edinburgh",3,"에든버러","Edinburgh",55.9483,-3.2191,"Europe/London",0,"",""],["eu/gb/manchester",3,"맨체스터","Manchester",53.5024,-2.2499,"Europe/London",0,"",""],["eu/gb/oxford",3,"옥스포드","Oxford",51.752,-1.2577,"Europe/London",0,"옥스퍼드",""],["eu/gb/cambridge",3,"케임브리지","Cambridge",52.2053,0.1218,"Europe/London",0,"",""],["eu/gb/liverpool",3,"리버풀","Liverpool",53.4084,-2.9916,"Europe/London",0,"",""],["eu/gb/glasgow",3,"글래스고","Glasgow",55.8764,-4.2527,"Europe/London",0,"",""],["eu/gb/belfast",3,"벨파스트","Belfast",54.6,-5.96,"Europe/London",0,"",""],["eu/fr/paris",3,"파리","Paris",48.8686,2.3314,"Europe/Paris",0,"",""],["eu/fr/nice",3,"니스","Nice",43.7102,7.262,"Europe/Paris",0,"",""],["eu/fr/lyon",3,"리옹","Lyon",45.772,4.8281,"Europe/Paris",0,"",""],["eu/fr/marseille",3,"마르세유","Marseille",43.2919,5.3731,"Europe/Paris",0,"",""],["eu/fr/bordeaux",3,"보르도","Bordeaux",44.852,-0.597,"Europe/Paris",0,"",""],["eu/fr/strasbourg",3,"스트라스부르","Strasbourg",48.58,7.75,"Europe/Paris",0,"",""],["eu/fr/avignon",3,"아비뇽","Avignon",43.9493,4.8055,"Europe/Paris",0,"",""],["eu/fr/cannes",3,"칸","Cannes",43.5528,7.0174,"Europe/Paris",0,"깐",""],["eu/it/rome",3,"로마","Rome",41.8979,12.4813,"Europe/Rome",0,"",""],["eu/it/milan",3,"밀라노","Milan",45.4719,9.2031,"Europe/Rome",0,"",""],["eu/it/venice",3,"베네치아","Venice",45.4387,12.335,"Europe/Rome",0,"베니스",""],["eu/it/florence",3,"피렌체","Florence",43.78,11.25,"Europe/Rome",0,"피렌제",""],["eu/it/naples",3,"나폴리","Naples",40.842,14.2431,"Europe/Rome",0,"",""],["eu/it/verona",3,"베로나","Verona",45.4384,10.9916,"Europe/Rome",0,"",""],["eu/it/turin",3,"토리노","Turin",45.0723,7.668,"Europe/Rome",0,"",""],["eu/it/bologna",3,"볼로냐","Bologna",44.5004,11.34,"Europe/Rome",0,"",""],["eu/it/palermo",3,"팔레르모","Palermo",38.127,13.3481,"Europe/Rome",0,"",""],["eu/it/catania",3,"카타니아","Catania",37.5,15.08,"Europe/Rome",0,"",""],["eu/es/madrid",3,"마드리드","Madrid",40.402,-3.6853,"Europe/Madrid",0,"",""],["eu/es/barcelona",3,"바르셀로나","Barcelona",41.3852,2.1814,"Europe/Madrid",0,"",""],["eu/es/seville",3,"세비야","Seville",37.405,-5.98,"Europe/Madrid",0,"",""],["eu/es/granada",3,"그라나다","Granada",37.1773,-3.5986,"Europe/Madrid",0,"",""],["eu/es/valencia",3,"발렌시아","Valencia",39.487,-0.402,"Europe/Madrid",0,"",""],["eu/es/bilbao",3,"빌바오","Bilbao",43.25,-2.93,"Europe/Madrid",0,"",""],["eu/es/malaga",3,"말라가","Malaga",36.7213,-4.4214,"Europe/Madrid",0,"",""],["eu/pt/lisbon",3,"리스본","Lisbon",38.7247,-9.1468,"Europe/Lisbon",0,"리스보아",""],["eu/pt/porto",3,"포르투","Porto",41.1579,-8.6291,"Europe/Lisbon",0,"오포르투",""],["eu/de/berlin",3,"베를린","Berlin",52.5238,13.3996,"Europe/Berlin",0,"",""],["eu/de/munich",3,"뮌헨","Munich",48.1319,11.573,"Europe/Berlin",0,"뮨헨",""],["eu/de/frankfurt",3,"프랑크푸르트","Frankfurt",50.1,8.675,"Europe/Berlin",0,"",""],["eu/de/hamburg",3,"함부르크","Hamburg",53.552,9.9981,"Europe/Berlin",0,"",""],["eu/de/cologne",3,"쾰른","Cologne",50.9375,6.9603,"Europe/Berlin",0,"쾰른|쾨ln",""],["eu/de/heidelberg",3,"하이델베르크","Heidelberg",49.3988,8.6724,"Europe/Berlin",0,"",""],["eu/de/dresden",3,"드레스덴","Dresden",51.05,13.75,"Europe/Berlin",0,"",""],["eu/de/nuremberg",3,"뉘른베르크","Nuremberg",49.4521,11.0767,"Europe/Berlin",0,"뉘른베르그",""],["eu/ch/zurich",3,"취리히","Zurich",47.3769,8.5417,"Europe/Zurich",0,"쮜리히",""],["eu/ch/geneva",3,"제네바","Geneva",46.21,6.14,"Europe/Zurich",0,"",""],["eu/ch/lucerne",3,"루체른","Lucerne",47.0502,8.3093,"Europe/Zurich",0,"",""],["eu/ch/interlaken",3,"인터라켄","Interlaken",46.6863,7.8632,"Europe/Zurich",0,"",""],["eu/ch/bern",3,"베른","Bern",46.9167,7.467,"Europe/Zurich",0,"",""],["eu/ch/basel",3,"바젤","Basel",47.5596,7.5886,"Europe/Zurich",0,"",""],["eu/at/vienna",3,"빈","Vienna",48.202,16.3647,"Europe/Vienna",0,"비엔나|wien",""],["eu/at/salzburg",3,"잘츠부르크","Salzburg",47.8095,13.055,"Europe/Vienna",0,"살츠부르크",""],["eu/at/innsbruck",3,"인스브루크","Innsbruck",47.2692,11.4041,"Europe/Vienna",0,"",""],["eu/cz/prague",3,"프라하","Prague",50.0853,14.464,"Europe/Prague",0,"프라그",""],["eu/cz/ceskykrumlov",3,"체스키크룸로프","Český Krumlov",48.8127,14.3175,"Europe/Prague",0,"체스키|크룸로프",""],["eu/hu/budapest",3,"부다페스트","Budapest",47.502,19.0814,"Europe/Budapest",0,"",""],["eu/pl/warsaw",3,"바르샤바","Warsaw",52.2519,20.9981,"Europe/Warsaw",0,"",""],["eu/pl/krakow",3,"크라쿠프","Krakow",50.0647,19.945,"Europe/Warsaw",0,"크라코프",""],["eu/hr/zagreb",3,"자그레브","Zagreb",45.8,16,"Europe/Zagreb",0,"",""],["eu/hr/dubrovnik",3,"두브로브니크","Dubrovnik",42.6507,18.0944,"Europe/Zagreb",0,"",""],["eu/hr/split",3,"스플리트","Split",43.5081,16.4402,"Europe/Zagreb",0,"",""],["eu/si/ljubljana",3,"류블랴나","Ljubljana",46.0553,14.515,"Europe/Ljubljana",0,"",""],["eu/sk/bratislava",3,"브라티슬라바","Bratislava",48.15,17.117,"Europe/Bratislava",0,"",""],["eu/gr/athens",3,"아테네","Athens",37.9853,23.7314,"Europe/Athens",0,"",""],["eu/gr/fira",3,"산토리니","Fira",36.4166,25.4317,"Europe/Athens",0,"산토리니|santorini",""],["eu/gr/mykonos",3,"미코노스","Mykonos",37.4467,25.3289,"Europe/Athens",0,"",""],["eu/gr/thessaloniki",3,"테살로니키","Thessaloniki",40.6981,22.8831,"Europe/Athens",0,"",""],["eu/tr/istanbul",3,"이스탄불","Istanbul",41.1069,29.0081,"Europe/Istanbul",0,"",""],["eu/tr/ankara",3,"앙카라","Ankara",39.9292,32.8624,"Europe/Istanbul",0,"",""],["eu/tr/goreme",3,"카파도키아","Göreme",38.6431,34.8289,"Europe/Istanbul",0,"괴레메|카파도키아",""],["eu/tr/antalya",3,"안탈리아","Antalya",36.8969,30.7133,"Europe/Istanbul",0,"",""],["eu/tr/izmir",3,"이즈미르","Izmir",38.4237,27.1428,"Europe/Istanbul",0,"",""],["eu/nl/amsterdam",3,"암스테르담","Amsterdam",52.3519,4.9147,"Europe/Amsterdam",0,"",""],["eu/nl/rotterdam",3,"로테르담","Rotterdam",51.9244,4.4777,"Europe/Amsterdam",0,"",""],["eu/be/brussels",3,"브뤼셀","Brussels",50.8353,4.3314,"Europe/Brussels",0,"",""],["eu/be/bruges",3,"브뤼헤","Bruges",51.2093,3.2247,"Europe/Brussels",0,"브뤼주",""],["eu/lu/luxembourg",3,"룩셈부르크","Luxembourg",49.6117,6.13,"Europe/Luxembourg",0,"",""],["eu/dk/copenhagen",3,"코펜하겐","Copenhagen",55.6761,12.5683,"Europe/Copenhagen",0,"코펜하겐",""],["eu/no/oslo",3,"오슬로","Oslo",59.9186,10.748,"Europe/Oslo",0,"",""],["eu/no/bergen",3,"베르겐","Bergen",60.391,5.3245,"Europe/Oslo",0,"",""],["eu/no/troms",3,"트롬쇠","Tromsø",69.6351,18.992,"Europe/Oslo",0,"트롬소",""],["eu/se/stockholm",3,"스톡홀름","Stockholm",59.3527,18.0954,"Europe/Stockholm",0,"",""],["eu/se/gothenburg",3,"예테보리","Gothenburg",57.7089,11.9746,"Europe/Stockholm",0,"예테보리",""],["eu/fi/helsinki",3,"헬싱키","Helsinki",60.1775,24.9322,"Europe/Helsinki",0,"",""],["eu/fi/rovaniemi",3,"로바니에미","Rovaniemi",66.5,25.7159,"Europe/Helsinki",0,"",""],["eu/is/reykjavik",3,"레이캬비크","Reykjavik",64.1466,-21.9426,"Atlantic/Reykjavik",0,"",""],["eu/ie/dublin",3,"더블린","Dublin",53.335,-6.2509,"Europe/Dublin",0,"",""],["eu/ro/bucharest",3,"부쿠레슈티","Bucharest",44.4353,26.098,"Europe/Bucharest",0,"",""],["eu/bg/sofia",3,"소피아","Sofia",42.6853,23.3147,"Europe/Sofia",0,"",""],["eu/rs/belgrade",3,"베오그라드","Belgrade",44.8206,20.466,"Europe/Belgrade",0,"",""],["eu/ru/moscow",3,"모스크바","Moscow",55.7541,37.6136,"Europe/Moscow",0,"",""],["eu/ru/stpetersburg",3,"상트페테르부르크","St. Petersburg",59.9311,30.3609,"Europe/Moscow",0,"상트|stpetersburg",""],["eu/ru/vladivostok",3,"블라디보스토크","Vladivostok",43.13,131.91,"Asia/Vladivostok",0,"블라디보스톡",""],["eu/ru/irkutsk",3,"이르쿠츠크","Irkutsk",52.32,104.245,"Asia/Irkutsk",0,"바이칼",""],["eu/ee/tallinn",3,"탈린","Tallinn",59.4339,24.728,"Europe/Tallinn",0,"",""],["eu/lv/riga",3,"리가","Riga",56.95,24.1,"Europe/Riga",0,"",""],["eu/lt/vilnius",3,"빌뉴스","Vilnius",54.6834,25.3166,"Europe/Vilnius",0,"",""],["eu/mt/valletta",3,"발레타","Valletta",35.8997,14.5147,"Europe/Malta",0,"",""],["eu/mc/monaco",3,"모나코","Monaco",43.7396,7.4069,"Europe/Monaco",0,"",""],["eu/ua/kyiv",3,"키이우","Kyiv",50.4353,30.5147,"Europe/Kyiv",0,"키예프",""],["eu/cy/nicosia",3,"니코시아","Nicosia",35.1667,33.3666,"Asia/Nicosia",0,"",""],["namerica/us/newyork",3,"뉴욕","New York",40.7519,-73.982,"America/New_York",0,"뉴요크",""],["namerica/us/losangeles",3,"로스앤젤레스","Los Angeles",33.9919,-118.1819,"America/Los_Angeles",0,"LA|엘에이",""],["namerica/us/sanfrancisco",3,"샌프란시스코","San Francisco",37.7692,-122.4172,"America/Los_Angeles",0,"샌프란",""],["namerica/us/lasvegas",3,"라스베이거스","Las Vegas",36.2119,-115.222,"America/Los_Angeles",0,"라스베가스",""],["namerica/us/chicago",3,"시카고","Chicago",41.8319,-87.752,"America/Chicago",0,"",""],["namerica/us/washingtondc",3,"워싱턴","Washington, D.C.",38.9072,-77.0369,"America/New_York",0,"워싱턴D.C|워싱턴 dc",""],["namerica/us/boston",3,"보스턴","Boston",42.3319,-71.072,"America/New_York",0,"",""],["namerica/us/miami",3,"마이애미","Miami",25.7896,-80.2261,"America/New_York",0,"",""],["namerica/us/seattle",3,"시애틀","Seattle",47.5719,-122.3419,"America/Los_Angeles",0,"",""],["namerica/us/honolulu",3,"호놀룰루","Honolulu",21.3088,-157.8599,"Pacific/Honolulu",0,"하와이",""],["namerica/us/anchorage",3,"앵커리지","Anchorage",61.22,-149.9002,"America/Anchorage",0,"알래스카",""],["namerica/us/sandiego",3,"샌디에이고","San Diego",32.822,-117.1819,"America/Los_Angeles",0,"샌디에고",""],["namerica/us/orlando",3,"올랜도","Orlando",28.5119,-81.382,"America/New_York",0,"",""],["namerica/us/dallas",3,"댈러스","Dallas",32.822,-96.842,"America/Chicago",0,"",""],["namerica/us/denver",3,"덴버","Denver",39.7411,-104.986,"America/Denver",0,"",""],["namerica/us/phoenix",3,"피닉스","Phoenix",33.5419,-112.0719,"America/Phoenix",0,"",""],["namerica/us/philadelphia",3,"필라델피아","Philadelphia",40.0019,-75.1719,"America/New_York",0,"",""],["namerica/us/atlanta",3,"애틀랜타","Atlanta",33.832,-84.4019,"America/New_York",0,"",""],["namerica/us/neworleans",3,"뉴올리언스","New Orleans",29.9969,-90.0419,"America/Chicago",0,"",""],["namerica/us/saltlakecity",3,"솔트레이크시티","Salt Lake City",40.777,-111.932,"America/Denver",0,"",""],["namerica/ca/toronto",3,"토론토","Toronto",43.7019,-79.422,"America/Toronto",0,"",""],["namerica/ca/vancouver",3,"밴쿠버","Vancouver",49.2754,-123.1236,"America/Vancouver",0,"",""],["namerica/ca/montreal",3,"몬트리올","Montreal",45.5017,-73.5673,"America/Toronto",0,"몬트리얼",""],["namerica/ca/ottawa",3,"오타와","Ottawa",45.4186,-75.702,"America/Toronto",0,"",""],["namerica/ca/calgary",3,"캘거리","Calgary",51.0849,-114.0819,"America/Edmonton",0,"",""],["namerica/ca/quebeccity",3,"퀘벡시티","Quebec City",46.8139,-71.208,"America/Toronto",0,"퀘벡",""],["namerica/ca/victoria",3,"빅토리아","Victoria",48.4333,-123.35,"America/Vancouver",0,"",""],["namerica/ca/banff",3,"밴프","Banff",51.1784,-115.5708,"America/Edmonton",0,"",""],["latam/mx/mexicocity",3,"멕시코시티","Mexico City",19.4444,-99.1329,"America/Mexico_City",0,"",""],["latam/mx/cancun",3,"칸쿤","Cancún",21.17,-86.83,"America/Cancun",0,"칸쿤",""],["latam/mx/guadalajara",3,"과달라하라","Guadalajara",20.672,-103.332,"America/Mexico_City",0,"",""],["latam/cu/havana",3,"하바나","Havana",23.1339,-82.3661,"America/Havana",0,"아바나",""],["latam/cu/varadero",3,"바라데로","Varadero",23.1564,-81.2446,"America/Havana",0,"",""],["latam/do/santodomingo",3,"산토도밍고","Santo Domingo",18.472,-69.902,"America/Santo_Domingo",0,"",""],["latam/do/puntacana",3,"푼타카나","Punta Cana",18.5601,-68.3725,"America/Santo_Domingo",0,"",""],["latam/jm/kingston",3,"킹스턴","Kingston",17.9771,-76.7674,"America/Jamaica",0,"",""],["latam/jm/montegobay",3,"몬테고베이","Montego Bay",18.4762,-77.8939,"America/Jamaica",0,"",""],["latam/br/saopaulo",3,"상파울루","São Paulo",-23.5567,-46.627,"America/Sao_Paulo",0,"상파울로|sao paulo",""],["latam/br/riodejaneiro",3,"리우데자네이루","Rio de Janeiro",-22.9231,-43.227,"America/Sao_Paulo",0,"리우",""],["latam/br/brasilia",3,"브라질리아","Brasília",-15.7814,-47.918,"America/Sao_Paulo",0,"",""],["latam/br/fozdoiguacu",3,"포스두이구아수","Foz do Iguaçu",-25.5478,-54.5882,"America/Sao_Paulo",0,"이과수",""],["latam/ar/buenosaires",3,"부에노스아이레스","Buenos Aires",-34.6006,-58.3995,"America/Argentina/Buenos_Aires",0,"부에노스",""],["latam/ar/ushuaia",3,"우수아이아","Ushuaia",-54.8019,-68.303,"America/Argentina/Buenos_Aires",0,"",""],["latam/pe/lima",3,"리마","Lima",-12.0461,-77.052,"America/Lima",0,"",""],["latam/pe/cusco",3,"쿠스코","Cusco",-13.525,-71.9722,"America/Lima",0,"쿠즈코|마추픽추",""],["latam/cl/santiago",3,"산티아고","Santiago",-33.4481,-70.669,"America/Santiago",0,"",""],["latam/cl/valparaiso",3,"발파라이소","Valparaíso",-33.0458,-71.623,"America/Santiago",0,"",""],["latam/cl/puntaarenas",3,"푼타아레나스","Punta Arenas",-53.165,-70.94,"America/Punta_Arenas",0,"",""],["latam/co/bogota",3,"보고타","Bogotá",4.711,-74.0721,"America/Bogota",0,"보고타",""],["latam/co/medellin",3,"메데인","Medellín",6.2769,-75.577,"America/Bogota",0,"",""],["latam/co/cartagena",3,"카르타헤나","Cartagena",10.4017,-75.5163,"America/Bogota",0,"",""],["latam/ec/quito",3,"키토","Quito",-0.213,-78.502,"America/Guayaquil",0,"",""],["latam/ec/guayaquil",3,"과야킬","Guayaquil",-2.2181,-79.922,"America/Guayaquil",0,"",""],["latam/bo/lapaz",3,"라파스","La Paz",-16.496,-68.1519,"America/La_Paz",0,"",""],["latam/bo/uyuni",3,"우유니","Uyuni",-20.4629,-66.825,"America/La_Paz",0,"우유니소금사막",""],["latam/pa/panamacity",3,"파나마시티","Panama City",8.97,-79.535,"America/Panama",0,"파나마",""],["latam/cr/sanjose",3,"산호세","San José",9.937,-84.086,"America/Costa_Rica",0,"",""],["latam/gt/guatemalacity",3,"과테말라시티","Guatemala City",14.6231,-90.5289,"America/Guatemala",0,"",""],["latam/pr/sanjuan",3,"산후안","San Juan",18.44,-66.13,"America/Puerto_Rico",0,"",""],["af/eg/cairo",3,"카이로","Cairo",30.0519,31.248,"Africa/Cairo",0,"",""],["af/eg/luxor",3,"룩소르","Luxor",25.7,32.65,"Africa/Cairo",0,"",""],["af/eg/alexandria",3,"알렉산드리아","Alexandria",31.202,29.948,"Africa/Cairo",0,"",""],["af/eg/aswan",3,"아스완","Aswan",24.0875,32.8989,"Africa/Cairo",0,"",""],["af/eg/hurghada",3,"후르가다","Hurghada",27.2579,33.8116,"Africa/Cairo",0,"",""],["af/eg/sharmelsheikh",3,"샤름엘셰이크","Sharm El Sheikh",27.9158,34.33,"Africa/Cairo",0,"샤름",""],["af/ma/marrakesh",3,"마라케시","Marrakesh",31.6319,-8.0019,"Africa/Casablanca",0,"마라케쉬",""],["af/ma/casablanca",3,"카사블랑카","Casablanca",33.6019,-7.6183,"Africa/Casablanca",0,"",""],["af/ma/fes",3,"페스","Fes",34.0181,-5.0078,"Africa/Casablanca",0,"페즈",""],["af/ma/rabat",3,"라바트","Rabat",34.0253,-6.8364,"Africa/Casablanca",0,"",""],["af/ma/tangier",3,"탕헤르","Tangier",35.7595,-5.834,"Africa/Casablanca",0,"탕제",""],["af/tn/tunis",3,"튀니스","Tunis",36.8028,10.1797,"Africa/Tunis",0,"튀니지 수도",""],["af/za/capetown",3,"케이프타운","Cape Town",-33.9181,18.433,"Africa/Johannesburg",0,"",""],["af/za/johannesburg",3,"요하네스버그","Johannesburg",-26.1681,28.0281,"Africa/Johannesburg",0,"요하네스버그",""],["af/za/durban",3,"더반","Durban",-29.8631,30.9781,"Africa/Johannesburg",0,"",""],["af/ke/nairobi",3,"나이로비","Nairobi",-1.2814,36.8147,"Africa/Nairobi",0,"",""],["af/ke/mombasa",3,"몸바사","Mombasa",-4.0381,39.688,"Africa/Nairobi",0,"",""],["af/tz/daressalaam",3,"다르에스살람","Dar es Salaam",-6.7981,39.2664,"Africa/Dar_es_Salaam",0,"",""],["af/tz/arusha",3,"아루샤","Arusha",-3.36,36.67,"Africa/Dar_es_Salaam",0,"",""],["af/tz/zanzibar",3,"잔지바르","Zanzibar",-6.16,39.2,"Africa/Dar_es_Salaam",0,"",""],["af/et/addisababa",3,"아디스아바바","Addis Ababa",9.0353,38.6981,"Africa/Addis_Ababa",0,"",""],["af/na/windhoek",3,"빈트후크","Windhoek",-22.57,17.0835,"Africa/Windhoek",0,"",""],["af/zw/harare",3,"하라레","Harare",-17.8158,31.0428,"Africa/Harare",0,"",""],["af/zw/victoriafalls",3,"빅토리아폴스","Victoria Falls",-17.9243,25.8572,"Africa/Harare",0,"빅토리아폭포",""],["af/bw/gaborone",3,"가보로네","Gaborone",-24.6463,25.9119,"Africa/Gaborone",0,"",""],["af/bw/maun",3,"마운","Maun",-19.9953,23.4181,"Africa/Gaborone",0,"",""],["af/mg/antananarivo",3,"안타나나리보","Antananarivo",-18.9147,47.5147,"Indian/Antananarivo",0,"",""],["af/mu/portlouis",3,"포트루이스","Port Louis",-20.1666,57.5,"Indian/Mauritius",0,"",""],["af/sc/victoria",3,"빅토리아","Victoria",-4.6166,55.45,"Indian/Mahe",0,"세이셸",""],["af/rw/kigali",3,"키갈리","Kigali",-1.9516,30.0586,"Africa/Kigali",0,"",""],["af/ug/kampala",3,"캄팔라","Kampala",0.3186,32.5814,"Africa/Kampala",0,"",""],["af/gh/accra",3,"아크라","Accra",5.552,-0.2187,"Africa/Accra",0,"",""],["af/ng/lagos",3,"라고스","Lagos",6.4452,3.3896,"Africa/Lagos",0,"",""],["af/ng/abuja",3,"아부자","Abuja",9.0853,7.5314,"Africa/Lagos",0,"",""],["af/sn/dakar",3,"다카르","Dakar",14.7178,-17.4751,"Africa/Dakar",0,"",""],["af/dz/algiers",3,"알제","Algiers",36.765,3.0486,"Africa/Algiers",0,"",""],["oceania/au/sydney",3,"시드니","Sydney",-33.9181,151.1832,"Australia/Sydney",0,"",""],["oceania/au/melbourne",3,"멜버른","Melbourne",-37.8181,144.9731,"Australia/Melbourne",0,"",""],["oceania/au/brisbane",3,"브리즈번","Brisbane",-27.4531,153.0331,"Australia/Brisbane",0,"",""],["oceania/au/goldcoast",3,"골드코스트","Gold Coast",-28.0815,153.4482,"Australia/Brisbane",0,"",""],["oceania/au/cairns",3,"케언즈","Cairns",-16.8878,145.7633,"Australia/Brisbane",0,"케언즈|케즈",""],["oceania/au/perth",3,"퍼스","Perth",-31.9531,115.8381,"Australia/Perth",0,"",""],["oceania/au/adelaide",3,"애들레이드","Adelaide",-34.933,138.5981,"Australia/Adelaide",0,"",""],["oceania/au/hobart",3,"호바트","Hobart",-42.85,147.295,"Australia/Hobart",0,"",""],["oceania/au/yulara",3,"울루루","Yulara",-25.2406,130.9889,"Australia/Darwin",0,"에어즈록|ayers rock",""],["oceania/au/darwin",3,"다윈","Darwin",-12.4254,130.85,"Australia/Darwin",0,"",""],["oceania/au/canberra",3,"캔버라","Canberra",-35.283,149.129,"Australia/Sydney",0,"",""],["oceania/nz/auckland",3,"오클랜드","Auckland",-36.8481,174.763,"Pacific/Auckland",0,"",""],["oceania/nz/queenstown",3,"퀸스타운","Queenstown",-45.0312,168.6626,"Pacific/Auckland",0,"",""],["oceania/nz/christchurch",3,"크라이스트처치","Christchurch",-43.535,172.63,"Pacific/Auckland",0,"크라이스트처치",""],["oceania/nz/wellington",3,"웰링턴","Wellington",-41.3,174.7833,"Pacific/Auckland",0,"",""],["oceania/nz/rotorua",3,"로토루아","Rotorua",-38.1368,176.2497,"Pacific/Auckland",0,"",""],["oceania/mp/saipan",3,"사이판","Saipan",15.1778,145.7509,"Pacific/Saipan",0,"",""],["oceania/gu/hagatna",3,"하갓냐","Hagåtña",13.4763,144.7505,"Pacific/Guam",0,"괌|투몬|하갓냐",""],["oceania/fj/nadi",3,"난디","Nadi",-17.7765,177.4356,"Pacific/Fiji",0,"",""],["oceania/fj/suva",3,"수바","Suva",-18.133,178.4417,"Pacific/Fiji",0,"",""],["oceania/pf/papeete",3,"타히티","Papeete",-17.5334,-149.5667,"Pacific/Tahiti",0,"파페에테|보라보라",""],["oceania/pf/borabora",3,"보라보라","Bora Bora",-16.5004,-151.7415,"Pacific/Tahiti",0,"",""],["oceania/pw/koror",3,"코롤","Koror",7.3419,134.4792,"Pacific/Palau",0,"팔라우",""],["oceania/pg/portmoresby",3,"포트모르즈비","Port Moresby",-9.4647,147.1925,"Pacific/Port_Moresby",0,"",""],["oceania/ws/apia",3,"아피아","Apia",-13.8415,-171.7386,"Pacific/Apia",0,"",""],["oceania/vu/portvila",3,"포트빌라","Port Vila",-17.7334,168.3166,"Pacific/Efate",0,"",""],["oceania/nc/noumea",3,"누메아","Nouméa",-22.2625,166.4443,"Pacific/Noumea",0,"",""],["oceania/ck/avarua",3,"아바루아","Avarua",-21.2075,-159.771,"Pacific/Rarotonga",0,"라로통가",""],["antarctic/aq/antarcticpeninsula",3,"남극반도","Antarctic Peninsula",-65,-62,"Antarctica/McMurdo",0,"남극",""],["antarctic/aq/kinggeorgeisland",3,"킹조지섬","King George Island",-62,-58,"Antarctica/McMurdo",0,"킹죠지",""],["antarctic/aq/rosssea",3,"로스해","Ross Sea",-75,175,"Antarctica/McMurdo",0,"",""],["antarctic/aq/southgeorgia",3,"사우스조지아","South Georgia",-54.5,-37,"Antarctica/McMurdo",0,"",""],["neasia/kr/seoul",3,"서울","Seoul",37.5665,126.978,"Asia/Seoul",0,"서울|seoul|명동|강남|홍대|여의도",""],["neasia/kr/busan",3,"부산","Busan",35.1796,129.0756,"Asia/Seoul",0,"부산|busan|해운대|광안리",""],["neasia/kr/jeju",3,"제주","Jeju",33.4996,126.5312,"Asia/Seoul",0,"제주|jeju|서귀포|성산",""],["neasia/kr/gyeongju",3,"경주","Gyeongju",35.8562,129.2247,"Asia/Seoul",0,"경주|gyeongju|불국사",""],["neasia/kr/gangneung",3,"강릉","Gangneung",37.7519,128.8761,"Asia/Seoul",0,"강릉|gangneung|주문진",""],["neasia/kr/sokcho",3,"속초","Sokcho",38.207,128.5918,"Asia/Seoul",0,"속초|sokcho|설악산",""],["neasia/kr/yangyang",3,"양양","Yangyang",38.0754,128.619,"Asia/Seoul",0,"양양|yangyang|양양공항",""],["neasia/kr/yeosu",3,"여수","Yeosu",34.7604,127.6622,"Asia/Seoul",0,"여수|yeosu",""],["neasia/kr/namhae",3,"남해","Namhae",34.8377,127.8924,"Asia/Seoul",0,"남해|namhae",""],["neasia/kr/incheon",3,"인천","Incheon",37.4563,126.7052,"Asia/Seoul",0,"인천|incheon|인천공항",""],["neasia/kr/jeonju",3,"전주","Jeonju",35.8242,127.148,"Asia/Seoul",0,"전주|jeonju|한옥마을",""],["neasia/kr/namwon",3,"남원","Namwon",35.4164,127.3903,"Asia/Seoul",0,"남원|namwon|광한루",""],["neasia/kr/cheongju",3,"청주","Cheongju",36.6424,127.489,"Asia/Seoul",0,"청주|cheongju|청주공항",""],["neasia/kr/daejeon",3,"대전","Daejeon",36.3504,127.3845,"Asia/Seoul",0,"대전|daejeon",""],["neasia/kr/daegu",3,"대구","Daegu",35.8714,128.6014,"Asia/Seoul",0,"대구|daegu",""],["neasia/kr/gwangju",3,"광주","Gwangju",35.1595,126.8526,"Asia/Seoul",0,"광주|gwangju",""],["neasia/kr/ulsan",3,"울산","Ulsan",35.5384,129.3114,"Asia/Seoul",0,"울산|ulsan|간절곶",""],["neasia/kr/suwon",3,"수원","Suwon",37.2636,127.0286,"Asia/Seoul",0,"수원|suwon",""],["neasia/kr/chuncheon",3,"춘천","Chuncheon",37.8813,127.73,"Asia/Seoul",0,"춘천|chuncheon|남이섬",""],["neasia/kr/andong",3,"안동","Andong",36.5684,128.7294,"Asia/Seoul",0,"안동|andong|하회마을",""],["neasia/kr/pohang",3,"포항","Pohang",36.019,129.3435,"Asia/Seoul",0,"포항|pohang",""],["neasia/kr/tongyeong",3,"통영","Tongyeong",34.8544,128.4333,"Asia/Seoul",0,"통영|tongyeong",""],["neasia/kr/geoje",3,"거제","Geoje",34.88,128.6211,"Asia/Seoul",0,"거제|geoje",""],["neasia/kr/mokpo",3,"목포","Mokpo",34.8118,126.3922,"Asia/Seoul",0,"목포|mokpo",""],["neasia/kr/suncheon",3,"순천","Suncheon",34.9506,127.4872,"Asia/Seoul",0,"순천|suncheon",""],["neasia/kr/gunsan",3,"군산","Gunsan",35.9676,126.7368,"Asia/Seoul",0,"군산|gunsan",""],["sea/vn/hagiang",3,"하장","Ha Giang",22.8233,104.9836,"Asia/Ho_Chi_Minh",1,"하강|hagiang|ha giang loop|하장 루프","북베트남 산악 루프의 숨은 관문"],["sea/vn/condao",3,"꼰다오","Con Dao",8.6833,106.6167,"Asia/Ho_Chi_Minh",1,"콘다오|condao|con dao","남부 앞바다의 조용한 섬"],["sea/vn/muine",3,"무이네","Mui Ne",10.9333,108.2833,"Asia/Ho_Chi_Minh",1,"무이네|muine|mui ne","바람과 모래언덕의 해변"],["sea/la/luangprabang2",3,"루앙프라방","Luang Prabang",19.886,102.135,"Asia/Vientiane",1,"루앙|luangprabang|luang prabang","메콩강 옛 왕국의 고도"],["sea/mm/bagan2",3,"바간","Bagan",21.1717,94.8585,"Asia/Yangon",1,"바간|bagan","천년 사원 평원"],["sea/id/komodo",3,"코모도","Komodo",-8.55,119.49,"Asia/Jakarta",1,"코모도|komodo|플로레스|flores","코모도 왕도마뱀의 섬"],["sea/id/rajaampat",3,"라자암팟","Raja Ampat",-0.5,130.0,"Asia/Jakarta",1,"라자암팟|rajaampat|raja ampat","세계 최고의 산호 바다"],["neasia/cn/guizhou",3,"구이저우","Guizhou",26.647,106.63,"Asia/Shanghai",1,"귀양|구이양|guiyang|guizhou|샤오치컹|리보","비경의 고원·소수민족 마을"],["neasia/cn/gansu",3,"간쑤","Gansu",40.142,94.662,"Asia/Shanghai",1,"감숙|둔황|돈황|dunhuang|gansu","실크로드 사막과 막고굴"],["neasia/cn/innermongolia",3,"내몽고","Inner Mongolia",40.842,111.75,"Asia/Shanghai",1,"후허하오터|호화호특|hohhot|inner mongolia","초원과 사막의 변경"],["neasia/cn/kashgar",3,"카슈가르","Kashgar",39.47,75.99,"Asia/Shanghai",1,"카슈가르|kashgar|신장|위구르","서역 실크로드의 오아시스"],["neasia/mn/gobi",3,"고비사막","Gobi",43.57,104.42,"Asia/Ulaanbaatar",1,"고비|달란자드가드|gobi|dalanzadgad","별이 쏟아지는 사막"],["sasia/bt/bhutan",3,"부탄","Bhutan",27.47,89.64,"Asia/Thimphu",1,"부탄|bhutan|티푸","힌말라야의 마지막 왕국"],["sasia/np/pokhara2",3,"포카라","Pokhara",28.21,83.99,"Asia/Kathmandu",1,"포카라|pokhara|안나푸르나","히말라야 호수의 도시"],["sasia/lk/srilanka",3,"스리랑카","Sri Lanka",6.93,79.85,"Asia/Colombo",1,"스리랑카|콜롬보|srilanka|sri lanka","인도의 눈물"],["sasia/mv/maldives",3,"몰디브","Maldives",4.175,73.509,"Indian/Maldives",1,"몰디브|말레|maldives","산호초 위의 수상 빌라"],["casia/kg/issykkul",3,"이식쿨","Issyk-Kul",42.45,77.25,"Asia/Bishkek",1,"이식쿨|issykul|issyk kul","천산의 푸른 호수"],["casia/tj/dushanbe2",3,"두샨베","Dushanbe",38.56,68.78,"Asia/Dushanbe",1,"두샨베|타지키스탄|dushanbe|tajikistan|파미르","파미르의 지붕"],["me/jo/petra",3,"페트라","Petra",30.32,35.45,"Asia/Amman",1,"페트라|요르단|petra|jordan","붉은 바위의 고대 도시"],["me/om/salalah",3,"살랄라","Salalah",17.015,54.092,"Asia/Muscat",1,"살랄라|오만|salalah|oman","아라비아의 몬순 해안"],["me/sa/alula",3,"알울라","AlUla",26.61,37.92,"Asia/Riyadh",1,"알울라|alula|al ula|사우디","나바테아 문명의 사암 계곡"],["eu/is/goldencircle",3,"골든서클","Golden Circle",64.14,-20.33,"Atlantic/Reykjavik",1,"골든서클|geysir|괴이시르|아이슬란드|iceland","간헐천·폭포 순환 코스"],["eu/fo/faroeislands",3,"페로제도","Faroe Islands",62.0,-6.77,"Atlantic/Faroe",1,"페로|페로제도|faroe|faroes","대서양 끝의 초록 절벽"],["eu/al/albania",3,"알바니아","Albania",41.33,19.82,"Europe/Tirane",1,"알바니아|티라나|albania|tirana","발칸의 숨은 해안"],["eu/si/bled",3,"블레드","Bled",46.37,14.11,"Europe/Ljubljana",1,"블레드|bled|슬로베니아","호수 위의 섬"],["latam/pe/machupicchu",3,"마추픽추","Machu Picchu",-13.16,-72.54,"America/Lima",1,"마추픽추|마추피추|machu picchu|machupicchu","안데스의 잃어버린 도시"],["latam/cl/atacama",3,"아타카마","Atacama",-22.91,-68.2,"America/Santiago",1,"아타카마|산페드로|atacama","세계에서 가장 마른 사막"],["latam/ec/galapagos",3,"갈라파고스","Galapagos",-0.95,-90.97,"America/Guayaquil",1,"갈라파고스|galapagos","다윈의 진화 실험실"],["latam/cr/costarica",3,"코스타리카","Costa Rica",9.93,-84.08,"America/Costa_Rica",1,"코스타리카|산호세|costarica|costa rica","푸른 화산과 열대우림"],["af/ma/merzouga",3,"메르주가","Merzouga",31.08,-4.01,"Africa/Casablanca",1,"메르주가|사하라|merzouga|sahara","사하라 사구의 밤"],["af/et/ethiopia",3,"에티오피아","Ethiopia",9.03,38.74,"Africa/Addis_Ababa",1,"에티오피아|아디스아바바|ethiopia","인류의 고향"],["af/tz/zanzibar2",3,"잔지바르","Zanzibar",-6.16,39.19,"Africa/Dar_es_Salaam",1,"잔지바르|zanzibar","향신료의 섬"],["af/sc/seychelles",3,"세이셸","Seychelles",-4.62,55.45,"Indian/Mahe",1,"세이셸|seychelles","인도양의 화강암 섬"],["af/mu/mauritius",3,"모리셔스","Mauritius",-20.16,57.5,"Indian/Mauritius",1,"모리셔스|mauritius","설탕과 사파이어의 섬"],["af/rw/rwanda",3,"르완다","Rwanda",-1.94,30.06,"Africa/Kigali",1,"르완다|키갈리|rwanda|kigali","천개의 언덕"],["oceania/fj/fiji",3,"피지","Fiji",-17.8,177.42,"Pacific/Fiji",1,"피지|fiji|나디","남태평양의 섬나라"],["oceania/pf/tahiti",3,"타히티","Tahiti",-17.53,-149.57,"Pacific/Tahiti",1,"타히티|보라보라|tahiti|bora bora","왈리스의 섬"],["oceania/ck/cookislands",3,"쿡제도","Cook Islands",-21.21,-159.77,"Pacific/Rarotonga",1,"쿡제도|라로통가|cook islands|rarotonga","폴리네시아의 숨은 섬"],["oceania/vu/vanuatu",3,"바누아투","Vanuatu",-17.73,168.32,"Pacific/Efate",1,"바누아투|vanuatu","불과 물의 섬"],["sea/my/kuching",3,"쿠칭","Kuching",1.5533,110.3592,"Asia/Kuala_Lumpur",1,"쿠칭|kuching|사라왁|sarawak|보르네오|borneo","보르네오의 고양이 도시"],["neasia/jp/toyama",3,"도야마","Toyama",36.6953,137.2113,"Asia/Tokyo",1,"도야마|toyama|히미|himii|호쿠리쿠","북알프스와 형형색색의 지방 전차"],["antarctic/aq/antarctica",3,"남극","Antarctica",-77.85,166.67,"Antarctica/McMurdo",1,"남극|antartica|antarctica|맥머도","빙하의 마지막 대륙"]];

  var BY = {}, LIST = [], KIDS = {};
  var CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';

  function chosung(s) {
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c >= 0xAC00 && c <= 0xD7A3) out += CHO[Math.floor((c - 0xAC00) / 588)];
      else if (c >= 0x3131 && c <= 0x314E) out += String.fromCharCode(c);
      else if (/[a-zA-Z0-9]/.test(s.charAt(i))) out += s.charAt(i).toLowerCase();
    }
    return out;
  }
  function isChosungOnly(q) {
    for (var i = 0; i < q.length; i++) {
      var c = q.charCodeAt(i);
      if (!((c >= 0x3131 && c <= 0x314E) || c === 32)) return false;
    }
    return q.replace(/\s/g, '').length > 0;
  }
  function norm(s) { return String(s == null ? '' : s).toLowerCase().replace(/\s+/g, ''); }

  DATA.forEach(function (r) {
    var n = {
      code: r[0], level: r[1], name_ko: r[2], name_en: r[3], lat: r[4], lng: r[5], tz: r[6],
      is_hidden: !!r[7], keywords: r[8] ? String(r[8]).split('|') : [], tagline: r[9] || '',
      parent_code: r[0].indexOf('/') >= 0 ? r[0].replace(/\/[^/]+$/, '') : null,
      _k: norm(r[2]), _e: norm(r[3]), _c: chosung(r[2] + ' ' + (r[3] || '')), _cho: chosung(r[2]), _kw: norm(r[8] || ''), _ch: ''
    };
    BY[n.code] = n;
    LIST.push(n);
    if (n.parent_code) { (KIDS[n.parent_code] = KIDS[n.parent_code] || []).push(n); }
  });
  LIST.forEach(function (n) {
    var p = n.parent_code ? BY[n.parent_code] : null;
    n._ch = p ? chosung(p.name_ko + ' ' + n.name_ko) : n._c;
  });
  Object.keys(KIDS).forEach(function (k) {
    KIDS[k].sort(function (a, b) { return (a.level - b.level) || (a.name_ko < b.name_ko ? -1 : 1); });
  });

  /* ---------------------------------------------------------------- 다국어 UI 문구 (ko/en/ja/zh, 그 밖은 en) */
  var TXT = {
    ko: {
      'search.ph': '지역·도시 검색 (한글 · 영문 · 초성)  예: 다낭, guizhou, ㄷㄴ',
      'search.none': '검색 결과가 없습니다. 다른 이름(영문·초성)으로도 찾아보세요.',
      'search.reset': '지역 다시 고르기', 'search.sel': '선택한 지역',
      'lvl1': '대륙·권역', 'lvl2': '국가', 'lvl3': '지역·도시', 'hidden': '숨은 지역',
      'all': '전체', 'ph': '지역을 검색하거나 칩을 눌러 고르세요',
      'type': '취급 유형', 'theme': '특수 테마', 'req': '(하나 이상 필수)', 'opt': '(선택)',
      't.package': '패키지', 't.fit': '자유여행', 't.incentive': '인센티브·단체',
      'th.golf': '골프', 'th.pilgrimage': '성지순례', 'th.school': '학단·교육', 'th.mice': 'MICE', 'th.airport': '공항 미팅·샌딩',
      'need.region': '지역을 하나 이상 골라 주세요.', 'need.type': '취급 유형을 하나 이상 골라 주세요.',
      'tm.local': '현지 시각', 'tm.kor': '한국 대비', 'tm.open': '영업중', 'tm.buffer': '퇴근 임박', 'tm.off': '영업 종료', 'tm.weekend': '주말', 'tm.before': '영업 전',
      'tm.hours': '영업 09:00~18:00 (월~금)', 'tm.first': '예상 첫 견적', 'tm.max': '최대 24시간 마감', 'tm.next': '다음 영업일 09:00',
      'js.weekend': '일', 'js.weekday': '월화수목금토',
      'rm.after': '6시 이후 견적 요청건은 명일(다음 영업일) 09:00부터 진행됩니다',
      'rm.weekend': '주말 접수 건은 다음 영업일 09:00부터 진행됩니다',
      'rm.buffer': '퇴근 임박 시간대 접수 건은 다음 영업일 09:00부터 진행됩니다',
      'rm.before': '현지 영업 시작(09:00) 이후 순차적으로 진행됩니다'
    },
    en: {
      'search.ph': 'Search region or city (Korean · English · initials)  e.g. Da Nang, guizhou',
      'search.none': 'No match. Try another name or English spelling.', 'search.reset': 'Choose again', 'search.sel': 'Selected',
      'lvl1': 'Continent / region', 'lvl2': 'Country', 'lvl3': 'City / area', 'hidden': 'Hidden gem',
      'all': 'All', 'ph': 'Search a place or tap a chip',
      'type': 'Service type', 'theme': 'Special theme', 'req': '(at least one)', 'opt': '(optional)',
      't.package': 'Package', 't.fit': 'Independent travel', 't.incentive': 'Incentive · Group',
      'th.golf': 'Golf', 'th.pilgrimage': 'Pilgrimage', 'th.school': 'Student & study', 'th.mice': 'MICE', 'th.airport': 'Airport meet & greet · transfer',
      'need.region': 'Please pick at least one region.', 'need.type': 'Please pick at least one service type.',
      'tm.local': 'Local time', 'tm.kor': 'vs. Korea', 'tm.open': 'Open', 'tm.buffer': 'Closing soon', 'tm.off': 'Closed', 'tm.weekend': 'Weekend', 'tm.before': 'Before opening',
      'tm.hours': 'Business 09:00–18:00 (Mon–Fri)', 'tm.first': 'First quote (est.)', 'tm.max': 'Max 24h deadline', 'tm.next': 'Next business day 09:00',
      'js.weekend': 'Sun', 'js.weekday': 'MonTueWedThuFriSat',
      'rm.after': 'Requests received after 6 PM local time are processed from 09:00 on the next business day.',
      'rm.weekend': 'Weekend requests are processed from 09:00 on the next business day.',
      'rm.buffer': 'Requests received near closing time are processed from 09:00 on the next business day.',
      'rm.before': 'Requests are processed in order after local business hours open at 09:00.'
    },
    ja: {
      'search.ph': '地域・都市を検索（韓国語・英語・頭文字） 例：ダナン, guizhou',
      'search.none': '見つかりません。別の名前や英語でお試しください。', 'search.reset': '地域を選び直す', 'search.sel': '選択した地域',
      'lvl1': '大陸・圏域', 'lvl2': '国', 'lvl3': '地域・都市', 'hidden': '隠れた地域',
      'all': '全体', 'ph': '地域を検索するかチップを押してください',
      'type': '取扱タイプ', 'theme': '特別テーマ', 'req': '（1つ以上必須）', 'opt': '（任意）',
      't.package': 'パッケージ', 't.fit': 'フリープラン', 't.incentive': 'インセンティブ・団体',
      'th.golf': 'ゴルフ', 'th.pilgrimage': '巡礼', 'th.school': '修学・教育', 'th.mice': 'MICE', 'th.airport': '空港ミート・お見送り',
      'need.region': '地域を1つ以上選んでください。', 'need.type': '取扱タイプを1つ以上選んでください。',
      'tm.local': '現地時刻', 'tm.kor': '韓国との差', 'tm.open': '営業中', 'tm.buffer': '終業間近', 'tm.off': '営業終了', 'tm.weekend': '週末', 'tm.before': '営業前',
      'tm.hours': '営業 09:00–18:00（月〜金）', 'tm.first': '初回見積り予定', 'tm.max': '最大24時間期限', 'tm.next': '次の営業日 09:00',
      'js.weekend': '日', 'js.weekday': '月火水木金土',
      'rm.after': '18時以降の依頼は翌営業日 09:00 から順次対応します。',
      'rm.weekend': '週末の依頼は次の営業日 09:00 から対応します。',
      'rm.buffer': '終業間近の依頼は次の営業日 09:00 から対応します。',
      'rm.before': '現地の営業開始（09:00）後に順次対応します。'
    },
    zh: {
      'search.ph': '搜索地区·城市（韩文·英文·首字母） 例：岘港, guizhou',
      'search.none': '没有结果。请换一个名称或英文拼写。', 'search.reset': '重新选择地区', 'search.sel': '已选地区',
      'lvl1': '大洲·区域', 'lvl2': '国家', 'lvl3': '地区·城市', 'hidden': '隐藏地区',
      'all': '全部', 'ph': '搜索地区或点选标签',
      'type': '产品类型', 'theme': '特别主题', 'req': '（至少选1项）', 'opt': '（可选）',
      't.package': '跟团游', 't.fit': '自由行', 't.incentive': '奖励旅游·团体',
      'th.golf': '高尔夫', 'th.pilgrimage': '朝圣', 'th.school': '研学·教育', 'th.mice': 'MICE', 'th.airport': '机场接送机',
      'need.region': '请至少选择一个地区。', 'need.type': '请至少选择一种产品类型。',
      'tm.local': '当地时间', 'tm.kor': '比韩国', 'tm.open': '营业中', 'tm.buffer': '临近下班', 'tm.off': '已下班', 'tm.weekend': '周末', 'tm.before': '营业前',
      'tm.hours': '营业 09:00–18:00（周一至周五）', 'tm.first': '预计首次报价', 'tm.max': '最长24小时截止', 'tm.next': '下一营业日 09:00',
      'js.weekend': '日', 'js.weekday': '一二三四五六日',
      'rm.after': '18点以后的报价请求将于下一营业日 09:00 起依次处理。',
      'rm.weekend': '周末提交的请求将于下一营业日 09:00 起处理。',
      'rm.buffer': '临近下班时间提交的请求将于下一营业日 09:00 起处理。',
      'rm.before': '将于当地营业时间（09:00）开始后依次处理。'
    }
  };
  function langKey(l) {
    l = String(l || 'ko').toLowerCase();
    if (l.indexOf('zh') === 0) return 'zh';
    if (l.indexOf('ja') === 0) return 'ja';
    if (l.indexOf('ko') === 0) return 'ko';
    return 'en';
  }
  function T(lang, key) {
    var d = TXT[langKey(lang)] || TXT.en;
    return d[key] != null ? d[key] : (TXT.en[key] != null ? TXT.en[key] : key);
  }
  function nodeName(n, lang) {
    if (!n) return '';
    return langKey(lang) === 'ko' ? n.name_ko : (n.name_en || n.name_ko);
  }
  function pathLabel(code, lang) {
    var n = BY[code]; if (!n) return code || '';
    var arr = [], cur = n;
    while (cur) { arr.unshift(nodeName(cur, lang)); cur = cur.parent_code ? BY[cur.parent_code] : null; }
    return arr.join(' › ');
  }
  function label(code, lang) { return BY[code] ? nodeName(BY[code], lang) : (code || ''); }

  /* ---------------------------------------------------------------- 검색 */
  function search(q, limit) {
    var s = String(q == null ? '' : q).trim();
    if (!s) return [];
    var lim = limit || 14;
    var nq = norm(s), nq2 = nq.replace(/[\-\s]/g, '');
    var cho = isChosungOnly(s) ? s.replace(/\s/g, '') : '';
    var out = [];
    for (var i = 0; i < LIST.length; i++) {
      var n = LIST[i], sc = 0;
      if (n._k === nq || n._e === nq || n._k.indexOf(nq) === 0 || n._e.indexOf(nq) === 0) sc = 100;
      else if (n._k.indexOf(nq) >= 0 || n._e.indexOf(nq) >= 0) sc = 80;
      else if (nq2 && (n._k.indexOf(nq2) >= 0 || n._e.indexOf(nq2) >= 0)) sc = 70;
      else if (n._kw && n._kw.indexOf(nq) >= 0) sc = 60;
      else if (cho && n._cho === cho) sc = 96;
      else if (cho && n._cho.indexOf(cho) === 0) sc = 60;
      else if (cho && n._ch.indexOf(cho) >= 0) sc = 45;
      if (!sc) continue;
      sc += (4 - n.level) * 3 + (n.is_hidden ? 0 : 1);
      out.push({ n: n, sc: sc });
    }
    out.sort(function (a, b) { return b.sc - a.sc || (a.n.name_ko < b.n.name_ko ? -1 : 1); });
    return out.slice(0, lim).map(function (x) { return x.n; });
  }
  function children(code) { return code ? (KIDS[code] || []) : LIST.filter(function (n) { return n.level === 1; }); }
  function ancestors(code) {
    var out = [], n = BY[code];
    while (n) { out.unshift(n); n = n.parent_code ? BY[n.parent_code] : null; }
    return out;
  }

  /* ---------------------------------------------------------------- 시차·영업시간 계산 (Intl) */
  var WD = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  function pad2(x) { return (x < 10 ? '0' : '') + x; }
  function partsIn(tz, ms) {
    var f = new Intl.DateTimeFormat('en-GB', {
      timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit', weekday: 'short', hourCycle: 'h23'
    });
    var o = {}, ps = f.formatToParts(new Date(ms));
    for (var i = 0; i < ps.length; i++) if (ps[i].type !== 'literal') o[ps[i].type] = ps[i].value;
    var h = parseInt(o.hour, 10); if (h === 24) h = 0;
    return { y: +o.year, mo: +o.month, d: +o.day, h: h, mi: +o.minute, s: +o.second, wd: WD[o.weekday] };
  }
  function offsetMin(tz, ms) {
    var sec = Math.floor(ms / 1000) * 1000;
    var p = partsIn(tz, sec);
    var asUTC = Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi, p.s);
    return Math.round((asUTC - sec) / 60000);
  }
  function fromWall(y, mo, d, h, mi, tz) {
    var guess = Date.UTC(y, mo - 1, d, h, mi, 0);
    var real = guess - offsetMin(tz, guess) * 60000;
    real = guess - offsetMin(tz, real) * 60000;
    return real;
  }
  function nextOpenMs(nowMs, tz) {
    var p = partsIn(tz, nowMs);
    for (var k = 0; k < 16; k++) {
      var dt = new Date(Date.UTC(p.y, p.mo - 1, p.d + k));
      var wd = dt.getUTCDay();
      if (wd === 0 || wd === 6) continue;
      var open = fromWall(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate(), 9, 0, tz);
      if (open > nowMs + 1000) return open;
    }
    return nowMs + 24 * 3600000;
  }
  function addBusinessMinutes(nowMs, tz, mins) {
    var t = nowMs;
    for (var g = 0; g < 120; g++) {
      var p = partsIn(tz, t);
      var biz = p.wd >= 1 && p.wd <= 5;
      var cur = p.h * 60 + p.mi;
      if (!biz || cur >= 1080) { t = nextOpenMs(t, tz); continue; }
      if (cur < 540) { t = fromWall(p.y, p.mo, p.d, 9, 0, tz); continue; }
      var remain = 1080 - cur;
      if (mins <= remain) return t + mins * 60000;
      mins -= remain;
      t = nextOpenMs(t + 1000, tz);
    }
    return t;
  }
  function fmtKst(ms, lang) {
    var p = partsIn('Asia/Seoul', ms);
    var hm = pad2(p.h) + ':' + pad2(p.mi);
    if (langKey(lang) === 'ko') return p.mo + '월 ' + p.d + '일 ' + hm;
    return p.mo + '/' + p.d + ' ' + hm;
  }
  function offsetText(diffMin, lang) {
    var h = Math.floor(Math.abs(diffMin) / 60), m = Math.abs(diffMin) % 60;
    var sign = diffMin >= 0 ? '+' : '-';
    var l = langKey(lang);
    var unit = l === 'ko' ? '시간' : (l === 'ja' ? '時間' : (l === 'zh' ? '小时' : 'h'));
    var body = h + unit + (m ? ' ' + m + (l === 'ko' ? '분' : (l === 'ja' ? '分' : (l === 'zh' ? '分' : 'm'))) : '');
    if (l === 'ko') return '한국보다 ' + sign + body;
    if (l === 'ja') return '韓国より ' + sign + body;
    if (l === 'zh') return '比韩国 ' + sign + body;
    return 'Korea ' + sign + body;
  }
  function timing(codeOrTz, nowMs) {
    var n = BY[codeOrTz];
    var tz = n ? n.tz : (codeOrTz || 'Asia/Seoul');
    var now = nowMs || Date.now();
    try { partsIn(tz, now); } catch (e) { tz = 'Asia/Seoul'; }
    var p = partsIn(tz, now);
    var cur = p.h * 60 + p.mi;
    var biz = p.wd >= 1 && p.wd <= 5;
    var inWork = biz && cur >= 540 && cur < 1080;
    var active = biz && cur >= 540 && cur < 1020;
    var buffer = biz && cur >= 1020 && cur < 1080;
    var afterHours = cur >= 1080;
    var beforeHours = cur < 540;
    var weekend = !biz;
    var estReply = active ? addBusinessMinutes(now, tz, 60) : (nextOpenMs(now, tz) + 60 * 60000);
    var deadline = now + 24 * 3600000;
    var mHours = Math.max(1, Math.ceil((estReply - now) / 3600000));
    var diffMin = offsetMin(tz, now) - offsetMin('Asia/Seoul', now);
    var nextOpen = inWork ? null : nextOpenMs(now, tz);
    return {
      tz: tz, now: now, localParts: p, localTime: pad2(p.h) + ':' + pad2(p.mi),
      localDate: p.y + '-' + pad2(p.mo) + '-' + pad2(p.d), wd: p.wd, weekend: weekend, businessDay: biz,
      inWork: inWork, active: active, buffer: buffer, afterHours: afterHours, beforeHours: beforeHours,
      offsetMin: diffMin, estReply: estReply, deadline: deadline, mHours: mHours, nextOpen: nextOpen,
      state: weekend ? 'weekend' : (afterHours ? 'after' : (buffer ? 'buffer' : (beforeHours ? 'before' : 'open')))
    };
  }
  function typeLabel(type, lang) { return T(lang, 't.' + (type === 'fit' || type === 'incentive' ? type : 'package')); }
  function themeLabel(theme, lang) { return T(lang, 'th.' + theme); }

  /* 고객용 필수 리마크 — 지정 문구 틀 그대로 */
  function remark(opt) {
    opt = opt || {};
    var n = BY[opt.code]; if (!n) return null;
    var lang = opt.lang || 'ko';
    var lk = langKey(lang);
    var tm = timing(n.code, opt.now);
    var region = nodeName(n, lang);
    var ty = typeLabel(opt.type, lang);
    var ot = offsetText(tm.offsetMin, lang);
    var kstEst = fmtKst(tm.estReply, lang);
    var kstDl = fmtKst(tm.deadline, lang);
    var main;
    if (lk === 'ko') {
      main = '[' + region + ' ' + ty + '] 견적이 접수되었습니다. 현재 현지 시각 ' + tm.localTime + '(' + ot + ') 기준으로 약 ' + tm.mHours + '시간 뒤(한국 시각 ' + kstEst + '경) 첫 견적을 보내드릴 예정입니다. (최대 24시간 마감: ' + kstDl + ')';
    } else if (lk === 'ja') {
      main = '[' + region + ' ' + ty + '] 見積りのご依頼を受け付けました。現地時刻 ' + tm.localTime + '（' + ot + '）現在、約 ' + tm.mHours + ' 時間後（韓国時間 ' + kstEst + ' 頃）に最初のお見積りをお送りします。（最大24時間期限：' + kstDl + '）';
    } else if (lk === 'zh') {
      main = '[' + region + ' ' + ty + '] 已收到您的报价请求。当地时间 ' + tm.localTime + '（' + ot + '）起约 ' + tm.mHours + ' 小时后（韩国时间 ' + kstEst + ' 前后）发送首份报价。（最长24小时截止：' + kstDl + '）';
    } else {
      main = '[' + region + ' ' + ty + '] Your quote request has been received. Local time ' + tm.localTime + ' (' + ot + '). The first quote will be sent about ' + tm.mHours + ' hour(s) later (around ' + kstEst + ' KST). (Max 24-hour deadline: ' + kstDl + ')';
    }
    var noticeKey = tm.weekend ? 'rm.weekend' : (tm.afterHours ? 'rm.after' : (tm.buffer ? 'rm.buffer' : (tm.beforeHours ? 'rm.before' : '')));
    var notice = noticeKey ? T(lang, noticeKey) : '';
    return {
      text: main + (notice ? ' ' + notice : ''), main: main, notice: notice, noticeKey: noticeKey,
      timing: tm, code: n.code, region: region, type: ty, lang: lang,
      afterHoursOrWeekend: (tm.weekend || tm.afterHours || tm.buffer || tm.beforeHours)
    };
  }

  /* ---------------------------------------------------------------- 스타일 */
  var CSS = [
    '.rrv2{font-family:inherit;color:inherit;font-size:13px;line-height:1.45}',
    '.rrv2 *{box-sizing:border-box}',
    '.rrv2-search{position:relative;margin-bottom:8px}',
    '.rrv2-search input{width:100%;padding:11px 12px 11px 36px;border:1px solid #cfd8d6;border-radius:12px;font-size:14px;background:#fff;color:#123;outline:none}',
    '.rrv2-search input:focus{border-color:#06807D;box-shadow:0 0 0 3px rgba(6,128,125,.14)}',
    '.rrv2-search:before{content:"🔎";position:absolute;left:11px;top:50%;transform:translateY(-50%);font-size:13px;opacity:.7}',
    '.rrv2-res{position:absolute;left:0;right:0;top:calc(100% + 4px);z-index:60;background:#fff;border:1px solid #cfd8d6;border-radius:12px;box-shadow:0 10px 26px rgba(0,0,0,.14);max-height:290px;overflow:auto}',
    '.rrv2-res[hidden]{display:none}',
    '.rrv2-res button{display:block;width:100%;text-align:left;padding:9px 12px;border:0;border-bottom:1px solid #eef1f0;background:none;cursor:pointer;font:inherit;color:#123}',
    '.rrv2-res button:hover,.rrv2-res button.on{background:#eefaf9}',
    '.rrv2-res .p{display:block;font-size:11px;color:#6b8380;margin-top:1px}',
    '.rrv2-res .hd{font-weight:700}',
    '.rrv2-res .none{padding:12px;color:#6b8380}',
    '.rrv2-crumbs{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:2px 0 8px}',
    '.rrv2-crumbs .path{font-weight:700;color:#06807D;font-size:13px}',
    '.rrv2-crumbs .rst{margin-left:auto;border:1px solid #cfd8d6;background:#fff;border-radius:999px;padding:3px 10px;font-size:11px;color:#465;cursor:pointer}',
    '.rrv2-rows{display:flex;flex-direction:column;gap:6px}',
    '.rrv2-row{display:flex;gap:6px;align-items:flex-start}',
    '.rrv2-row .lb{flex:0 0 58px;font-size:11px;color:#6b8380;padding-top:6px;text-align:right}',
    '.rrv2-chips{display:flex;flex-wrap:wrap;gap:5px;flex:1;min-width:0}',
    '.rrv2-chip{border:1px solid #cfd8d6;background:#fff;color:#234;border-radius:999px;padding:5px 10px;font-size:12px;line-height:1.25;cursor:pointer;white-space:nowrap}',
    '.rrv2-chip:hover{border-color:#06807D;color:#06807D}',
    '.rrv2-chip.on{background:#06807D;border-color:#06807D;color:#fff;font-weight:700}',
    '.rrv2-chip.hid{border-style:dashed}',
    '.rrv2-chip .h{font-size:10px;opacity:.75;margin-left:3px}',
    '.rrv2-ph{color:#6b8380;font-size:12px;padding:6px 0}',
    '.rrv2-time{margin-top:8px;border:1px dashed #b8d8d6;background:#f4fbfa;border-radius:12px;padding:9px 11px;font-size:12px;line-height:1.55}',
    '.rrv2-time b{color:#06807D}',
    '.rrv2-time .st{display:inline-block;border-radius:999px;padding:1px 8px;font-size:11px;font-weight:700;margin-left:4px}',
    '.rrv2-time .st.open{background:#dff5e8;color:#0a6b3c}.rrv2-time .st.buffer{background:#fff0d6;color:#8a5a00}',
    '.rrv2-time .st.after,.rrv2-time .st.weekend,.rrv2-time .st.before{background:#f1e6ff;color:#5a2a99}',
    '.rrv2-remark{margin-top:7px;border-left:3px solid #06807D;background:#fff;border-radius:0 10px 10px 0;padding:8px 10px;font-size:12.5px;color:#123;word-break:keep-all}',
    '.rrv2-remark .nt{display:block;margin-top:4px;color:#8a2f2f;font-weight:700}',
    '.rrv2-add{flex:none;border:1px dashed #06807D;background:#fff;color:#06807D;border-radius:999px;padding:4px 9px;font-size:11px;cursor:pointer;white-space:nowrap;margin-left:4px}',
    '.rrv2-tag{display:inline-flex;align-items:center;gap:4px;background:#06807D;color:#fff;border-radius:999px;padding:3px 4px 3px 10px;font-size:11.5px;font-weight:700;margin:2px 4px 2px 0}',
    '.rrv2-tag button{border:0;background:rgba(255,255,255,.25);color:#fff;border-radius:999px;width:18px;height:18px;line-height:1;cursor:pointer;font-size:10px}'
  ].join('\n');
  function injectCSS() {
    if (document.getElementById('rrv2-css')) return;
    var s = document.createElement('style'); s.id = 'rrv2-css'; s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  /* ---------------------------------------------------------------- 3단 선택 위젯 */
  function mount(el, opts) {
    if (!el) return null;
    injectCSS();
    opts = opts || {};
    var lang = opts.lang || 'ko';
    var multi = !!opts.multi;
    var list = (opts.initialList || []).slice();
    if (opts.initial && BY[opts.initial] && list.indexOf(opts.initial) < 0) list.push(opts.initial);
    var sel = list.length ? list[list.length - 1] : '';
    var path = sel ? ancestors(sel).map(function (n) { return n.code; }) : [];
    var res = [];
    var q = '';

    el.classList.add('rrv2');
    el.classList.toggle('rrv2-multi', multi);
    el.innerHTML =
      '<div class="rrv2-search"><input type="search" class="rrv2-q" autocomplete="off" aria-label="' + esc(T(lang, 'search.ph')) + '"></div>' +
      '<div class="rrv2-res" hidden></div>' +
      '<div class="rrv2-crumbs"></div>' +
      '<div class="rrv2-rows"></div>' +
      '<div class="rrv2-time" hidden></div>' +
      '<div class="rrv2-remark" hidden></div>';

    var qEl = el.querySelector('.rrv2-q');
    var resEl = el.querySelector('.rrv2-res');
    var crEl = el.querySelector('.rrv2-crumbs');
    var rowsEl = el.querySelector('.rrv2-rows');
    var timeEl = el.querySelector('.rrv2-time');
    var remEl = el.querySelector('.rrv2-remark');
    qEl.placeholder = T(lang, 'search.ph');

    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }

    function fire() {
      if (typeof opts.onChange !== 'function') return;
      if (multi) opts.onChange(list.map(function (c) { return BY[c]; }).filter(Boolean), list.slice());
      else opts.onChange(sel ? BY[sel] : null);
    }

    function paintRes() {
      if (!q) { resEl.hidden = true; resEl.innerHTML = ''; return; }
      if (!res.length) {
        resEl.hidden = false;
        resEl.innerHTML = '<div class="none">' + esc(T(lang, 'search.none')) + '</div>';
        return;
      }
      resEl.hidden = false;
      resEl.innerHTML = res.map(function (n) {
        var p = n.parent_code ? pathLabel(n.parent_code, lang) : '';
        var on = multi ? list.indexOf(n.code) >= 0 : n.code === sel;
        return '<button type="button" data-code="' + esc(n.code) + '" class="' + (on ? 'on' : '') + '"><span class="hd">' + esc(nodeName(n, lang)) +
          (n.is_hidden ? ' <small>· ' + esc(T(lang, 'hidden')) + '</small>' : '') +
          '</span><span class="p">' + esc(p) + ' · ' + esc(n.tz) + '</span></button>';
      }).join('');
    }

    function chipHTML(n, depth) {
      var on = multi ? list.indexOf(n.code) >= 0 : (n.code === path[depth]);
      return '<button type="button" class="rrv2-chip' + (on ? ' on' : '') + (n.is_hidden ? ' hid' : '') + '" data-code="' + esc(n.code) + '" data-depth="' + depth + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
        esc(nodeName(n, lang)) + (n.is_hidden ? '<span class="h">' + esc(T(lang, 'hidden')) + '</span>' : '') + '</button>';
    }

    function addBtn(code) {
      if (!multi || !code || list.indexOf(code) >= 0) return '';
      return '<button type="button" class="rrv2-add" data-add="' + esc(code) + '">＋ ' + esc(langKey(lang) === 'ko' ? '이 지역 전체 추가' : 'Add all') + '</button>';
    }

    function paint() {
      var n = sel && !multi ? BY[sel] : null;
      if (multi) {
        crEl.style.display = list.length ? 'flex' : 'none';
        crEl.innerHTML = list.length
          ? list.map(function (c) {
              return '<span class="rrv2-tag">' + esc(pathLabel(c, lang)) + '<button type="button" data-rm="' + esc(c) + '" aria-label="remove">✕</button></span>';
            }).join('') + '<button type="button" class="rst" data-rrv2-reset="1">' + esc(T(lang, 'search.reset')) + '</button>'
          : '';
      } else {
        crEl.style.display = n ? 'flex' : 'none';
        crEl.innerHTML = n
          ? '<span class="path">' + esc(pathLabel(sel, lang)) + '</span><button type="button" class="rst" data-rrv2-reset="1">' + esc(T(lang, 'search.reset')) + '</button>'
          : '';
      }

      var rows = '';
      var curCode = multi ? (path[path.length - 1] || '') : '';
      rows += '<div class="rrv2-row"><span class="lb">' + esc(T(lang, 'lvl1')) + '</span><div class="rrv2-chips">' +
        children('').map(function (c) { return chipHTML(c, 0); }).join('') + '</div>' + (multi ? addBtn(path[0]) : '') + '</div>';
      if (path[0]) {
        rows += '<div class="rrv2-row"><span class="lb">' + esc(T(lang, 'lvl2')) + '</span><div class="rrv2-chips">' +
          children(path[0]).map(function (c) { return chipHTML(c, 1); }).join('') + '</div>' + (multi ? addBtn(path[1]) : '') + '</div>';
      }
      if (path[1]) {
        var l3 = children(path[1]);
        if (l3.length) {
          rows += '<div class="rrv2-row"><span class="lb">' + esc(T(lang, 'lvl3')) + '</span><div class="rrv2-chips">' +
            l3.map(function (c) { return chipHTML(c, 2); }).join('') + '</div></div>';
        }
      }
      rowsEl.innerHTML = rows || ('<div class="rrv2-ph">' + esc(T(lang, 'ph')) + '</div>');
      paintTime();
    }

    function paintTime() {
      if (!opts.showTiming || multi) { timeEl.hidden = true; remEl.hidden = true; return; }
      var n = sel ? BY[sel] : null;
      if (!n) { timeEl.hidden = true; remEl.hidden = true; return; }
      var tm = timing(n.code);
      var stTxt = T(lang, tm.state === 'open' ? 'tm.open' : (tm.state === 'buffer' ? 'tm.buffer' : (tm.state === 'weekend' ? 'tm.weekend' : (tm.state === 'before' ? 'tm.before' : 'tm.off'))));
      timeEl.hidden = false;
      timeEl.innerHTML = '<b>' + esc(nodeName(n, lang)) + '</b> · ' + esc(T(lang, 'tm.local')) + ' <b>' + esc(tm.localTime) + '</b> (' + esc(offsetText(tm.offsetMin, lang)) + ')' +
        '<span class="st ' + tm.state + '">' + esc(stTxt) + '</span><br>' +
        esc(T(lang, 'tm.first')) + ': <b>' + esc(fmtKst(tm.estReply, lang)) + '</b> KST · ' + esc(T(lang, 'tm.max')) + ': ' + esc(fmtKst(tm.deadline, lang)) + ' KST<br>' +
        esc(T(lang, 'tm.hours'));
      var r = remark({ code: n.code, type: opts.type || 'package', lang: lang });
      remEl.hidden = false;
      remEl.innerHTML = '<span>' + esc(r.main) + '</span>' + (r.notice ? '<span class="nt">' + esc(r.notice) + '</span>' : '');
    }

    function multiToggle(code) {
      var n = BY[code]; if (!n) return;
      var idx = list.indexOf(code);
      if (idx >= 0) {
        list.splice(idx, 1);
      } else {
        var anc = ancestors(code).map(function (x) { return x.code; });
        var covered = list.some(function (c) { return c !== code && anc.indexOf(c) >= 0; });
        if (!covered) {
          list = list.filter(function (c) { return c.indexOf(code + '/') !== 0; });
          list.push(code);
        }
      }
      paint(); fire();
    }

    function setCode(code, silent) {
      if (code && !BY[code]) code = '';
      sel = code || '';
      path = sel ? ancestors(sel).map(function (x) { return x.code; }) : [];
      if (multi) { list = sel ? [sel] : []; }
      q = ''; qEl.value = ''; res = []; resEl.hidden = true;
      paint();
      if (!silent) fire();
    }

    function onClick(e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var rm = t.closest('[data-rm]');
      if (rm && multi) { multiToggle(rm.getAttribute('data-rm')); return; }
      var add = t.closest('[data-add]');
      if (add && multi) { multiToggle(add.getAttribute('data-add')); return; }
      if (t.closest('[data-rrv2-reset]')) { setCode(''); if (multi) { list = []; paint(); fire(); } return; }
      var b = t.closest('[data-code]');
      if (!b) return;
      var code = b.getAttribute('data-code');
      if (multi) {
        /* 복수 선택: 검색 결과·칩 모두 같은 규칙 — L3(지역·도시)는 선택 토글, L1/L2 는 하위 칩 펼치기 */
        var n = BY[code];
        if (n && n.level === 3) multiToggle(code);
        path = ancestors(code).map(function (x) { return x.code; });
        q = ''; qEl.value = ''; res = []; resEl.hidden = true;
        paint();
        return;
      }
      setCode(code);
    }
    el.addEventListener('click', onClick);
    qEl.addEventListener('input', function () {
      q = String(qEl.value || '').trim();
      res = q ? search(q, 14) : [];
      paintRes();
    });
    qEl.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { q = ''; qEl.value = ''; res = []; paintRes(); }
      if (e.key === 'Enter' && res.length) { e.preventDefault(); var pick = res[0]; q = ''; qEl.value = ''; res = []; paintRes(); if (multi) { multiToggle(pick.code); path = ancestors(pick.code).map(function (x) { return x.code; }); paint(); } else setCode(pick.code); }
    });

    paint();

    return {
      el: el,
      getCode: function () { return multi ? (list[list.length - 1] || '') : sel; },
      getCodes: function () { return list.slice(); },
      getNode: function () { return (multi ? list[list.length - 1] : sel) ? BY[multi ? list[list.length - 1] : sel] : null; },
      setCode: function (code) { setCode(code, true); },
      setCodes: function (codes) { list = (codes || []).filter(function (c) { return !!BY[c]; }); sel = list[list.length - 1] || ''; path = sel ? ancestors(sel).map(function (x) { return x.code; }) : []; paint(); },
      clear: function () { setCode('', true); if (multi) { list = []; paint(); } },
      setLang: function (l) { lang = l || 'ko'; qEl.placeholder = T(lang, 'search.ph'); paint(); },
      setType: function (ty) { opts.type = ty; paintTime(); },
      refresh: function () { paint(); }
    };
  }

  /* ---------------------------------------------------------------- mm(레거시 2단) 호환 매핑 */
  var L2_TO_LEGACY = {
    'neasia/kr': 'korea', 'neasia/jp': 'japan', 'neasia/cn': 'china', 'neasia/tw': 'taiwan',
    'sea/vn': 'vietnam', 'sea/th': 'thailand', 'sea/ph': 'philippines', 'sea/my': 'malaysia', 'sea/id': 'indonesia',
    'eu': 'europe', 'namerica': 'america', 'latam': 'america', 'oceania': 'oceania', 'af': 'africa',
    'eu/ru': 'russia_ca', 'casia': 'russia_ca'
  };
  var LEGACY_TO_CODE = {
    korea: 'neasia/kr', japan: 'neasia/jp', china: 'neasia/cn', taiwan: 'neasia/tw',
    vietnam: 'sea/vn', thailand: 'sea/th', philippines: 'sea/ph', malaysia: 'sea/my', indonesia: 'sea/id',
    sea_other: 'sea', europe: 'eu', america: 'namerica', oceania: 'oceania', russia_ca: 'casia', africa: 'af'
  };
  var LEGACY_SUB = {
    'korea/seoul': 'neasia/kr/seoul', 'korea/jeju': 'neasia/kr/jeju', 'korea/busan': 'neasia/kr/busan',
    'korea/gyeongju': 'neasia/kr/gyeongju', 'korea/gangwon': 'neasia/kr/gangneung', 'korea/yeosu': 'neasia/kr/yeosu',
    'korea/namhae': 'neasia/kr/namhae', 'korea/incheon': 'neasia/kr/incheon',
    'vietnam/danang': 'sea/vn/danang', 'vietnam/hanoi_sapa': 'sea/vn/hanoi',
    'vietnam/nhatrang_phuquoc': 'sea/vn/nhatrang', 'vietnam/vietnam_all': 'sea/vn', 'thailand/thailand': 'sea/th'
  };
  var CODE_TO_SUB = {
    'sea/vn/danang': 'danang', 'sea/vn/hanoi': 'hanoi_sapa', 'sea/vn/sapa': 'hanoi_sapa',
    'sea/vn/nhatrang': 'nhatrang_phuquoc', 'sea/vn/phuquoc': 'nhatrang_phuquoc', 'sea/vn/dalat': 'nhatrang_phuquoc'
  };
  function legacyFor(code) {
    var n = BY[code]; if (!n) return { region: '', sub: '' };
    var parts = code.split('/');
    var l2 = parts.length >= 2 ? parts[0] + '/' + parts[1] : '';
    var region = L2_TO_LEGACY[l2] || L2_TO_LEGACY[parts[0]] || '';
    if (region === 'korea') region = 'korea';
    var sub = CODE_TO_SUB[code] || '';
    return { region: region, sub: sub };
  }
  function codeForLegacy(regionKey, subKey) {
    if (!regionKey) return '';
    if (subKey && LEGACY_SUB[regionKey + '/' + subKey]) return LEGACY_SUB[regionKey + '/' + subKey];
    return LEGACY_TO_CODE[regionKey] || '';
  }

  window.RRV2 = {
    VERSION: '20261225a',
    LIST: LIST, BY: BY, TXT: TXT,
    search: search, children: children, ancestors: ancestors, node: function (c) { return BY[c] || null; },
    label: label, pathLabel: pathLabel, typeLabel: typeLabel, themeLabel: themeLabel, T: T,
    timing: timing, remark: remark, offsetText: offsetText, fmtKst: fmtKst,
    mount: mount, legacyFor: legacyFor, codeForLegacy: codeForLegacy, injectCSS: injectCSS,
    /* SQL(region_nodes) 이 실행된 뒤에는 DB 마스터를 덮어쓸 수 있습니다 (Phase 2 관리자 승인 지역 연동용) */
    mergeNodes: function (rows) {
      if (!rows || !rows.length) return 0;
      var c = 0;
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i]; if (!r || !r.code) continue;
        var ex = BY[r.code];
        if (ex) {
          if (r.name_ko) { ex.name_ko = r.name_ko; ex._k = norm(r.name_ko); }
          if (r.name_en) { ex.name_en = r.name_en; ex._e = norm(r.name_en); }
          if (r.tz) ex.tz = r.tz;
          if (r.is_hidden != null) ex.is_hidden = !!r.is_hidden;
          if (r.tagline) ex.tagline = r.tagline;
          c++;
        } else {
          var n = {
            code: r.code, level: r.level || (r.code.split('/').length), name_ko: r.name_ko || r.code, name_en: r.name_en || '',
            lat: r.lat, lng: r.lng, tz: r.tz || 'Asia/Seoul', is_hidden: !!r.is_hidden,
            keywords: r.keywords || [], tagline: r.tagline || '',
            parent_code: r.parent_code || (r.code.indexOf('/') >= 0 ? r.code.replace(/\/[^/]+$/, '') : null),
            _k: norm(r.name_ko || r.code), _e: norm(r.name_en || ''), _c: chosung((r.name_ko || '') + ' ' + (r.name_en || '')), _cho: chosung(r.name_ko || ''), _kw: norm((r.keywords || []).join(' ')), _ch: ''
          };
          BY[n.code] = n; LIST.push(n);
          if (n.parent_code) (KIDS[n.parent_code] = KIDS[n.parent_code] || []).push(n);
          c++;
        }
      }
      return c;
    }
  };
})();
