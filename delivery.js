/*
  MEMBERS Tour / MAN TO MAN Korea — proprietary file: delivery.js
  Origin: MTA-ORIGIN-20261209-62B21139
  © 2026 MAN TO MAN Korea · MEMBERS Tour. All rights reserved.
  Unauthorized reproduction, distribution or automated collection is prohibited.
  https://memberstourkorea.com/rights.html
*/
/* ==========================================================================
   🍗 K-FOOD DELIVERY — 외국인 게스트 한국 음식 배달 대행 (inbound guests only)
   Self-contained view module for memberstourkorea.com (#delivery).
     · renders inside <section id="view-delivery"> — app.js calls KFDELIVERY.mount(el)
     · 7 languages: ko · en · zh · ja · ru · es · vi (follows the site's language)
     · menu → basket → delivery form → request reference KFD-YYYYMMDD-####
     · requests are kept in localStorage and also posted to the shared delivery_orders
       table on Supabase (local copy stays as the fallback; unsynced ones retry later)
   All DOM hooks are data-kfd* attributes, so nothing collides with the site's handlers.
   v20261206f — 연락 방법에 카카오톡·웨이신(WeChat)·라인(LINE) 추가 (WhatsApp·이메일 포함 5종)
   ========================================================================== */
(function () {
  'use strict';
  if (window.KFDELIVERY && window.KFDELIVERY.v === '20261206f') return;

  var V = '20261206f';
  var STORE = 'morningkorea_demo_v1';       /* the site's own state key (lang lives here) */
  var K_ORD = 'kfd_orders_v1';
  var K_CART = 'kfd_cart_v1';
  var IMG = 'images/delivery/';
  var TEL = '070-7547-5947';
  var MAIL = 'memberstour@kakao.com';
  var SB = {
    url: 'https://bbrdnbmhdpkxvzoqtbjs.supabase.co',
    key: 'sb_publishable_KRQt77DpmURpjOVdbA8Qpg_plVaDsHT',   /* publishable key 만 */
    table: 'delivery_orders'
  };
  var DELIVERY_FEE = 4000;                  /* estimated, 참고값 */
  var FEE_RATE = 0.15, FEE_MIN = 3000;

  var LANGS = [
    ['ko', '한국어'], ['en', 'English'], ['zh', '中文'], ['ja', '日本語'],
    ['ru', 'Русский'], ['es', 'Español'], ['vi', 'Tiếng Việt']
  ];
  var SHORT = { ko: 'KO', en: 'EN', zh: 'ZH', ja: 'JA', ru: 'RU', es: 'ES', vi: 'VI' };

  /* ------------------------------------------------------------------ i18n */
  var I = {
    'hero.kicker': { ko: '외국인 게스트 전용 서비스', en: 'For international guests', zh: '仅限外国客人', ja: '外国人ゲスト専用', ru: 'Только для иностранных гостей', es: 'Solo para huéspedes internacionales', vi: 'Dành riêng cho khách quốc tế' },
    'hero.title': { ko: '한국 음식, 호텔 방까지 배달해 드립니다', en: 'Korean food, delivered to your hotel room', zh: '韩国美食，直送您的酒店房间', ja: '韓国のグルメをホテルのお部屋まで', ru: 'Корейская еда — прямо в номер отеля', es: 'Comida coreana, directo a tu habitación', vi: 'Đồ ăn Hàn Quốc, giao tận phòng khách sạn' },
    'hero.sub': { ko: '치킨·분식·한식까지 7개 국어로 고르고 주문하세요. 매장 주문과 결제는 저희 담당자가 확인해 드립니다.', en: 'Choose chicken, street snacks or Korean classics in your own language. Our team places the order and confirms the payment for you.', zh: '用您的语言挑选炸鸡、小吃和韩餐。下单与付款由我们的专员为您确认。', ja: 'チキン・粉食・韓国料理を母語で選んで注文。お店への注文とお支払いはスタッフが確認します。', ru: 'Выберите курицу, уличные закуски или корейскую классику на своём языке. Наш сотрудник оформит заказ и подтвердит оплату.', es: 'Elige pollo, comida callejera o clásicos coreanos en tu idioma. Nuestro equipo hace el pedido y confirma el pago.', vi: 'Chọn gà rán, ăn vặt hay món Hàn bằng ngôn ngữ của bạn. Nhân viên chúng tôi đặt món và xác nhận thanh toán.' },
    'hero.lang': { ko: '언어', en: 'Language', zh: '语言', ja: '言語', ru: 'Язык', es: 'Idioma', vi: 'Ngôn ngữ' },
    'hero.stat1': { ko: '인기 메뉴', en: 'Popular dishes', zh: '人气菜品', ja: '人気メニュー', ru: 'Блюда', es: 'Platos', vi: 'Món ăn' },
    'hero.stat2': { ko: '지원 언어', en: 'Languages', zh: '支持语言', ja: '対応言語', ru: 'Языка', es: 'Idiomas', vi: 'Ngôn ngữ' },
    'hero.stat3': { ko: '담당자 확인', en: 'Staff check', zh: '专员确认', ja: 'スタッフ確認', ru: 'Проверка staff', es: 'Revisión del equipo', vi: 'Nhân viên xác nhận' },
    'hero.cta1': { ko: '메뉴 고르기', en: 'Browse the menu', zh: '浏览菜单', ja: 'メニューを見る', ru: 'Смотреть меню', es: 'Ver el menú', vi: 'Xem thực đơn' },
    'hero.cta2': { ko: '바로 주문하기', en: 'Order now', zh: '立即下单', ja: '今すぐ注文', ru: 'Заказать', es: 'Pedir ahora', vi: 'Đặt món ngay' },

    'how.title': { ko: '이렇게 진행됩니다', en: 'How it works', zh: '下单流程', ja: 'ご利用の流れ', ru: 'Как это работает', es: 'Cómo funciona', vi: 'Quy trình đặt món' },
    'how.1t': { ko: '메뉴를 고르세요', en: 'Pick your dishes', zh: '挑选菜品', ja: '料理を選ぶ', ru: 'Выберите блюда', es: 'Elige tus platos', vi: 'Chọn món' },
    'how.1s': { ko: '인기 메뉴를 담거나, 구글 지도·인스타그램에서 본 매장과 메뉴를 그대로 적어 주세요.', en: 'Add a popular dish, or type the restaurant and menu you saw on Google Maps or Instagram.', zh: '加入人气菜品，或直接填写您在谷歌地图、Instagram 上看到的店名和菜单。', ja: '人気メニューを選ぶか、GoogleマップやInstagramで見たお店・メニューをそのままご記入ください。', ru: 'Добавьте популярное блюдо или впишите ресторан и меню, которые вы видели в Google Maps или Instagram.', es: 'Añade un plato popular o escribe el restaurante y el menú que viste en Google Maps o Instagram.', vi: 'Thêm món phổ biến, hoặc ghi tên quán và món bạn thấy trên Google Maps hay Instagram.' },
    'how.2t': { ko: '저희가 확인합니다', en: 'We confirm', zh: '我们为您确认', ja: 'スタッフが確認します', ru: 'Мы подтверждаем', es: 'Nosotros confirmamos', vi: 'Chúng tôi xác nhận' },
    'how.2s': { ko: '주문 접수 후 담당자가 매장 영업 여부, 배달 가능 시간, 알레르기 요청을 확인합니다.', en: 'After you send the request, our staff checks the shop, the delivery time and your allergy notes.', zh: '收到订单后，专员会确认店铺营业、可配送时间与过敏备注。', ja: 'ご依頼後、スタッフが店の営業状況・配達可能時間・アレルギーをご確認します。', ru: 'После заявки сотрудник проверит работу ресторана, время доставки и пожелания по аллергии.', es: 'Tras tu solicitud, nuestro equipo comprueba el local, el horario de entrega y tus notas de alergia.', vi: 'Sau khi gửi yêu cầu, nhân viên kiểm tra quán, thời gian giao và ghi chú dị ứng của bạn.' },
    'how.3t': { ko: '결제하고 받으세요', en: 'Pay and enjoy', zh: '付款并收货', ja: 'お支払いして受け取り', ru: 'Оплатите и получите', es: 'Paga y recibe', vi: 'Thanh toán và nhận món' },
    'how.3s': { ko: '결제 링크를 보내드리거나 투어 정산에 합산해 드립니다. 음식은 호텔 로비나 문 앞으로 배달됩니다.', en: 'We send a payment link or add it to your tour settlement. The food is delivered to your hotel lobby or door.', zh: '我们会发送付款链接，或计入您的行程结算。餐点送至酒店大堂或房门口。', ja: 'お支払いリンクをお送りするか、ツアー精算に合算します。お料理はホテルのロビーまたはお部屋のドアまでお届けします。', ru: 'Мы пришлём ссылку на оплату или включим сумму в расчёт по туру. Еду доставят в лобби отеля или к двери номера.', es: 'Te enviamos un enlace de pago o lo sumamos a la liquidación del tour. La comida llega al lobby o a la puerta de tu habitación.', vi: 'Chúng tôi gửi link thanh toán hoặc cộng vào quyết toán tour. Đồ ăn được giao tới sảnh khách sạn hoặc cửa phòng.' },

    'menu.title': { ko: '인기 메뉴', en: 'Popular dishes', zh: '人气菜品', ja: '人気メニュー', ru: 'Популярные блюда', es: 'Platos populares', vi: 'Món phổ biến' },
    'menu.sub': { ko: '가격은 참고용 예시입니다. 실제 금액은 매장과 시간대에 따라 달라집니다.', en: 'Prices are indicative. The final amount depends on the shop and the time.', zh: '价格为参考示例，实际金额因店铺和时段而异。', ja: '価格は目安です。実際の金額は店舗・時間帯により異なります。', ru: 'Цены примерные. Итоговая сумма зависит от ресторана и времени.', es: 'Los precios son orientativos. El importe final depende del local y la hora.', vi: 'Giá chỉ mang tính tham khảo. Số tiền thực tế tùy quán và thời điểm.' },
    'menu.count': { ko: '{n}개 메뉴', en: '{n} dishes', zh: '{n} 个菜品', ja: '{n}品', ru: 'Блюд: {n}', es: '{n} platos', vi: '{n} món' },
    'menu.popular': { ko: '인기', en: 'Popular', zh: '热门', ja: '人気', ru: 'Хит', es: 'Popular', vi: 'Hot' },
    'menu.add': { ko: '담기', en: 'Add', zh: '加入', ja: '追加', ru: 'Добавить', es: 'Añadir', vi: 'Thêm' },
    'menu.added': { ko: '담김', en: 'Added', zh: '已加入', ja: '追加済', ru: 'Готово', es: 'Añadido', vi: 'Đã thêm' },
    'menu.perPortion': { ko: '1인분 참고가', en: 'per portion', zh: '每份参考价', ja: '1人前の目安', ru: 'за порцию', es: 'por ración', vi: 'mỗi phần' },
    'menu.empty': { ko: '이 분류에는 아직 메뉴가 없습니다.', en: 'No dishes in this category yet.', zh: '该分类暂无菜品。', ja: 'この分類のメニューはまだありません。', ru: 'В этой категории пока нет блюд.', es: 'Todavía no hay platos en esta categoría.', vi: 'Danh mục này chưa có món.' },
    'menu.spice': { ko: '맵기', en: 'Spice', zh: '辣度', ja: '辛さ', ru: 'Острота', es: 'Picante', vi: 'Độ cay' },

    'cat.all': { ko: '전체', en: 'All', zh: '全部', ja: 'すべて', ru: 'Все', es: 'Todos', vi: 'Tất cả' },
    'cat.chicken': { ko: '치킨', en: 'Chicken', zh: '炸鸡', ja: 'チキン', ru: 'Курица', es: 'Pollo', vi: 'Gà rán' },
    'cat.bunsik': { ko: '분식·야식', en: 'Snacks & late night', zh: '小吃·宵夜', ja: '粉食・夜食', ru: 'Закуски', es: 'Callejera', vi: 'Ăn vặt' },
    'cat.hansik': { ko: '한식·보쌈', en: 'Korean & bossam', zh: '韩餐·包肉', ja: '韓国料理・ポッサム', ru: 'Корейская кухня', es: 'Cocina coreana', vi: 'Món Hàn' },
    'cat.jungsik': { ko: '중식·마라', en: 'Chinese & mala', zh: '中餐·麻辣', ja: '中華・マーラー', ru: 'Китайская и мала', es: 'China y mala', vi: 'Trung Hoa & mala' },
    'cat.cafe': { ko: '카페·디저트', en: 'Cafe & dessert', zh: '咖啡·甜点', ja: 'カフェ・デザート', ru: 'Кофе и десерты', es: 'Café y postre', vi: 'Cà phê & tráng miệng' },

    'custom.title': { ko: '원하는 매장·메뉴 직접 입력', en: 'Add any restaurant or dish', zh: '填写想吃的店铺和菜单', ja: 'お店・メニューを自由入力', ru: 'Свой ресторан или блюдо', es: 'Escribe tu restaurante o plato', vi: 'Tự nhập quán hoặc món' },
    'custom.sub': { ko: '구글 지도나 인스타그램에서 본 맛집 이름과 메뉴를 그대로 적어 주세요.', en: 'Type the restaurant and dishes you found on Google Maps or Instagram — exactly as you saw them.', zh: '请填写您在谷歌地图或 Instagram 上看到的店名和菜单。', ja: 'GoogleマップやInstagramで見たお店とメニューをそのままご記入ください。', ru: 'Впишите ресторан и блюда, которые вы нашли в Google Maps или Instagram.', es: 'Escribe el restaurante y los platos que viste en Google Maps o Instagram, tal como aparecen.', vi: 'Ghi tên quán và món bạn thấy trên Google Maps hay Instagram, đúng như bạn đã xem.' },
    'custom.ph': { ko: '예: 성수동 OO떡볶이 떡볶이 2인분 순한맛, 김밥 1줄', en: 'e.g. Myeongdong Kyoja — 2 kalguksu, 1 dumpling, mild', zh: '例：明洞饺子 刀削面2碗、饺子1份，微辣', ja: '例：明洞餃子 カルグクス2、餃子1、辛さ控えめ', ru: 'напр. Myeongdong Kyoja — 2 кальгуксу, 1 манду, не остро', es: 'ej. Myeongdong Kyoja — 2 kalguksu, 1 dumpling, poco picante', vi: 'VD: Myeongdong Kyoja — 2 kalguksu, 1 dumpling, ít cay' },
    'custom.add': { ko: '요청에 담기', en: 'Add to my request', zh: '加入我的订单', ja: '注文に追加', ru: 'Добавить в заказ', es: 'Añadir a mi pedido', vi: 'Thêm vào yêu cầu' },
    'custom.tag': { ko: '직접 입력', en: 'Custom', zh: '自填', ja: '自由入力', ru: 'Своё', es: 'Propio', vi: 'Tự nhập' },
    'custom.err': { ko: '매장이나 메뉴를 먼저 적어 주세요.', en: 'Please type the restaurant or dish first.', zh: '请先填写店名或菜单。', ja: 'お店かメニューをご記入ください。', ru: 'Сначала впишите ресторан или блюдо.', es: 'Escribe primero el restaurante o el plato.', vi: 'Hãy ghi quán hoặc món trước.' },
    'custom.added': { ko: '요청에 담았습니다. 아래에서 배달 정보를 채워 주세요.', en: 'Added to your request — now fill in the delivery details below.', zh: '已加入订单，请在下方填写配送信息。', ja: '注文に追加しました。下でお届け先をご記入ください。', ru: 'Добавлено. Заполните данные доставки ниже.', es: 'Añadido. Rellena los datos de entrega abajo.', vi: 'Đã thêm. Hãy điền thông tin giao hàng bên dưới.' },

    'form.title': { ko: '배달 정보 입력', en: 'Delivery details', zh: '填写配送信息', ja: 'お届け先の入力', ru: 'Данные для доставки', es: 'Datos de entrega', vi: 'Thông tin giao hàng' },
    'form.sub': { ko: '머무시는 호텔과 연락 방법을 알려 주세요.', en: 'Tell us where you are staying and how to reach you.', zh: '请告知您的酒店和联系方式。', ja: 'ご滞在のホテルとご連絡先をお知らせください。', ru: 'Укажите отель и способ связи с вами.', es: 'Dinos dónde te alojas y cómo contactarte.', vi: 'Cho chúng tôi biết khách sạn và cách liên hệ.' },
    'form.hotel': { ko: '호텔명 또는 주소', en: 'Hotel name or address', zh: '酒店名称或地址', ja: 'ホテル名または住所', ru: 'Отель или адрес', es: 'Hotel o dirección', vi: 'Tên khách sạn hoặc địa chỉ' },
    'form.hotelPh': { ko: '예: 나인트리 프리미어 명동2', en: 'e.g. Nine Tree Premier Hotel Myeongdong 2', zh: '例：Nine Tree Premier Hotel Myeongdong 2', ja: '例：ナインツリープレミアホテル明洞2', ru: 'напр. Nine Tree Premier Hotel Myeongdong 2', es: 'ej. Nine Tree Premier Hotel Myeongdong 2', vi: 'VD: Nine Tree Premier Hotel Myeongdong 2' },
    'form.room': { ko: '호실 (Room No.)', en: 'Room number', zh: '房间号', ja: '部屋番号', ru: 'Номер комнаты', es: 'Número de habitación', vi: 'Số phòng' },
    'form.roomPh': { ko: '예: 1208', en: 'e.g. 1208', zh: '例：1208', ja: '例：1208', ru: 'напр. 1208', es: 'ej. 1208', vi: 'VD: 1208' },
    'form.contact': { ko: '연락처 (WhatsApp · 카카오톡 · 웨이신 · 라인 · 이메일)', en: 'Contact (WhatsApp, KakaoTalk, WeChat, LINE or email)', zh: '联系方式（WhatsApp·KakaoTalk·微信·LINE·邮箱）', ja: '連絡先（WhatsApp・カカオトーク・WeChat・LINE・メール）', ru: 'Контакт (WhatsApp, KakaoTalk, WeChat, LINE или e-mail)', es: 'Contacto (WhatsApp, KakaoTalk, WeChat, LINE o correo)', vi: 'Liên hệ (WhatsApp, KakaoTalk, WeChat, LINE hoặc email)' },
    'form.contactPh': { ko: '예: WhatsApp +1 415 555 0132 · WeChat ID · LINE ID', en: 'e.g. WhatsApp +1 415 555 0132 · WeChat ID · LINE ID', zh: '例：WhatsApp +1 415 555 0132 · 微信号 · LINE ID', ja: '例：WhatsApp +1 415 555 0132 · WeChat ID · LINE ID', ru: 'напр. WhatsApp +1 415 555 0132 · WeChat ID · LINE ID', es: 'ej. WhatsApp +1 415 555 0132 · WeChat ID · LINE ID', vi: 'VD: WhatsApp +1 415 555 0132 · WeChat ID · LINE ID' },
    'form.channel': { ko: '연락 방법', en: 'Preferred channel', zh: '联系渠道', ja: '連絡方法', ru: 'Способ связи', es: 'Canal preferido', vi: 'Kênh liên hệ' },
    'form.ch.whatsapp': { ko: 'WhatsApp', en: 'WhatsApp', zh: 'WhatsApp', ja: 'WhatsApp', ru: 'WhatsApp', es: 'WhatsApp', vi: 'WhatsApp' },
    'form.ch.email': { ko: '이메일', en: 'Email', zh: '邮箱', ja: 'メール', ru: 'E-mail', es: 'Correo', vi: 'Email' },
    'form.ch.kakao': { ko: '카카오톡', en: 'KakaoTalk', zh: 'KakaoTalk', ja: 'カカオトーク', ru: 'KakaoTalk', es: 'KakaoTalk', vi: 'KakaoTalk' },
    'form.ch.wechat': { ko: '웨이신 (WeChat)', en: 'WeChat', zh: '微信 (WeChat)', ja: 'WeChat（微信）', ru: 'WeChat', es: 'WeChat', vi: 'WeChat' },
    'form.ch.line': { ko: '라인 (LINE)', en: 'LINE', zh: 'LINE', ja: 'LINE', ru: 'LINE', es: 'LINE', vi: 'LINE' },
    'form.ch.other': { ko: '기타', en: 'Other', zh: '其他', ja: 'その他', ru: 'Другое', es: 'Otro', vi: 'Khác' },
    'form.when': { ko: '희망 시간', en: 'Delivery time', zh: '送达时间', ja: 'ご希望の時間', ru: 'Время доставки', es: 'Hora de entrega', vi: 'Thời gian giao' },
    'form.now': { ko: '지금 바로', en: 'As soon as possible', zh: '立即配送', ja: '今すぐ', ru: 'Сейчас', es: 'Lo antes posible', vi: 'Giao ngay' },
    'form.nowSub': { ko: '보통 40~70분', en: 'usually 40–70 min', zh: '通常40~70分钟', ja: '通常40〜70分', ru: 'обычно 40–70 мин', es: 'normalmente 40–70 min', vi: 'thường 40–70 phút' },
    'form.later': { ko: '예약 시간', en: 'Scheduled time', zh: '预约时间', ja: '時間指定', ru: 'Назначенное время', es: 'Hora programada', vi: 'Hẹn giờ' },
    'form.laterSub': { ko: '원하는 시각에 맞춰 드립니다', en: 'we deliver at the time you pick', zh: '按您选择的时间送达', ja: 'ご指定の時刻にお届け', ru: 'доставим к выбранному времени', es: 'entregamos a la hora que elijas', vi: 'giao đúng giờ bạn chọn' },
    'form.at': { ko: '배달 받을 시각', en: 'Deliver at', zh: '送达时间', ja: 'お届け日時', ru: 'Дата и время', es: 'Fecha y hora', vi: 'Thời điểm giao' },
    'form.pax': { ko: '식사 인원', en: 'How many people', zh: '用餐人数', ja: '人数', ru: 'Сколько человек', es: 'Cuántas personas', vi: 'Số người' },
    'form.paxUnit': { ko: '명', en: 'people', zh: '人', ja: '名', ru: 'чел.', es: 'personas', vi: 'người' },
    'form.door': { ko: '문 앞에 두고 가 주세요', en: 'Leave the bag at the door', zh: '请放在房门口', ja: 'ドア前に置いてください', ru: 'Оставить у двери', es: 'Dejar en la puerta', vi: 'Để trước cửa phòng' },
    'form.doorSub': { ko: '벨을 누르지 말고 문 앞에 놓아 달라고 기사님께 요청합니다.', en: 'We ask the rider not to ring the bell and to leave the bag at your door.', zh: '我们会请骑手不按门铃，把餐袋放在门口。', ja: '配達員にベルを鳴らさずドア前に置くよう依頼します。', ru: 'Попросим курьера не звонить в дверь и оставить пакет у двери.', es: 'Pedimos al repartidor que no llame al timbre y deje la bolsa en la puerta.', vi: 'Chúng tôi dặn shipper không bấm chuông và để túi trước cửa.' },
    'form.allergy': { ko: '알레르기·맵기·기타 요청', en: 'Allergies, spice level, other requests', zh: '过敏·辣度·其他要求', ja: 'アレルギー・辛さ・ご要望', ru: 'Аллергия, острота, пожелания', es: 'Alergias, picante, peticiones', vi: 'Dị ứng, độ cay, yêu cầu khác' },
    'form.allergyPh': { ko: '예: 땅콩 알레르기, 순한맛, 젓가락 2개, 고기 빼주세요', en: 'e.g. peanut allergy, mild, 2 chopsticks, no pork', zh: '例：花生过敏、微辣、筷子2双、不要猪肉', ja: '例：ピーナッツアレルギー、辛さ控えめ、箸2膳、豚肉抜き', ru: 'напр.: аллергия на арахис, не остро, 2 палочки, без свинины', es: 'ej. alergia al cacahuete, poco picante, 2 palillos, sin cerdo', vi: 'VD: dị ứng đậu phộng, ít cay, 2 đôi đũa, không thịt heo' },
    'form.pay.title': { ko: '결제 방식 안내', en: 'How payment works', zh: '付款方式', ja: 'お支払い方法', ru: 'Способ оплаты', es: 'Forma de pago', vi: 'Cách thanh toán' },
    'form.pay.1': { ko: '① 호텔 컨시어지 확인 후 카드·간편결제 링크를 보내드립니다.', en: '① After checking with your hotel concierge, we send a card or mobile-pay link.', zh: '① 与酒店礼宾确认后，我们会发送银行卡或快捷支付链接。', ja: '① ホテルのコンシェルジュと確認のうえ、カード・モバイル決済のリンクをお送りします。', ru: '① После согласования с консьержем отеля пришлём ссылку на оплату картой или через мобильный платёж.', es: '① Tras confirmar con el conserje del hotel, te enviamos un enlace de pago con tarjeta o móvil.', vi: '① Sau khi xác nhận với lễ tân khách sạn, chúng tôi gửi link thanh toán thẻ hoặc ví điện thoại.' },
    'form.pay.2': { ko: '② 투어 비용과 함께 정산에 합산할 수 있습니다(팀·단체).', en: '② We can add it to your tour settlement (teams and groups).', zh: '② 可计入您的行程结算（团队）。', ja: '② ツアー精算に合算できます（団体）。', ru: '② Можно включить в расчёт по туру (для групп).', es: '② Podemos sumarlo a la liquidación del tour (grupos).', vi: '② Có thể cộng vào quyết toán tour (đoàn/nhóm).' },
    'form.pay.3': { ko: '③ 호텔 프런트 결제나 현장 결제도 담당자가 안내해 드립니다.', en: '③ Our staff can also arrange payment at the hotel front desk or on delivery.', zh: '③ 专员也可安排在前台或送达时付款。', ja: '③ フロント払い・配達時払いもスタッフがご案内します。', ru: '③ Сотрудник также организует оплату на ресепшене или при доставке.', es: '③ Nuestro equipo también puede gestionar el pago en recepción o al entregar.', vi: '③ Nhân viên cũng có thể sắp xếp thanh toán tại lễ tân hoặc khi nhận hàng.' },
    'form.pay.fee': { ko: '대행 수수료: 음식값·배달비와 별도로 주문 금액의 15%(최소 ₩3,000)가 붙습니다. 아래 금액은 예상 참고 금액입니다.', en: 'Service fee: 15% of the order (min ₩3,000) on top of food and delivery. The amount below is an estimate.', zh: '代订服务费：在餐费、配送费之外另收订单金额的15%（最低₩3,000）。下方为预估金额。', ja: '手配料：料理代・配達料とは別に注文額の15%（最低₩3,000）。下の金額は概算です。', ru: 'Сервисный сбор: 15% от суммы заказа (мин. ₩3,000) сверх еды и доставки. Сумма ниже — ориентировочная.', es: 'Gestión: 15% del pedido (mín. ₩3,000) además de la comida y la entrega. El importe de abajo es una estimación.', vi: 'Phí dịch vụ: 15% giá trị đơn (tối thiểu ₩3,000), ngoài tiền món và phí giao. Số dưới đây là tạm tính.' },
    'form.agree': { ko: '위 내용을 확인했고, 담당자 확인 후 결제·배달 안내를 받겠습니다.', en: 'I have read the details and will follow the payment and delivery instructions from your team.', zh: '我已确认以上内容，并接受专员发来的付款与配送说明。', ja: '内容を確認し、スタッフからのお支払い・配達のご案内に従います。', ru: 'Я ознакомился с условиями и приму инструкции по оплате и доставке от вашего сотрудника.', es: 'He leído los detalles y seguiré las instrucciones de pago y entrega de su equipo.', vi: 'Tôi đã đọc thông tin và sẽ làm theo hướng dẫn thanh toán, giao hàng của nhân viên.' },
    'form.submit': { ko: '주문 요청 보내기', en: 'Send my request', zh: '提交订单', ja: '注文を送る', ru: 'Отправить заказ', es: 'Enviar mi pedido', vi: 'Gửi yêu cầu' },
    'form.needItems': { ko: '메뉴를 하나 이상 담거나, 원하는 매장·메뉴를 직접 적어 주세요.', en: 'Add at least one dish, or type the restaurant and menu you want.', zh: '请至少加入一个菜品，或填写想吃的店铺和菜单。', ja: 'メニューを1つ以上選ぶか、お店・メニューをご記入ください。', ru: 'Добавьте хотя бы одно блюдо или впишите ресторан и меню.', es: 'Añade al menos un plato o escribe el restaurante y el menú.', vi: 'Hãy thêm ít nhất một món hoặc ghi quán và món bạn muốn.' },
    'form.needHotel': { ko: '호텔명(또는 주소)을 입력해 주세요.', en: 'Please enter your hotel or address.', zh: '请填写酒店名称或地址。', ja: 'ホテル名または住所をご記入ください。', ru: 'Укажите отель или адрес.', es: 'Introduce tu hotel o dirección.', vi: 'Vui lòng nhập khách sạn hoặc địa chỉ.' },
    'form.needRoom': { ko: '호실(Room No.)을 입력해 주세요.', en: 'Please enter your room number.', zh: '请填写房间号。', ja: '部屋番号をご記入ください。', ru: 'Укажите номер комнаты.', es: 'Introduce el número de habitación.', vi: 'Vui lòng nhập số phòng.' },
    'form.needContact': { ko: '연락처를 입력해 주세요 (WhatsApp·카카오톡·웨이신·라인·이메일).', en: 'Please enter a contact — WhatsApp, KakaoTalk, WeChat, LINE or email.', zh: '请填写联系方式（WhatsApp·KakaoTalk·微信·LINE·邮箱）。', ja: '連絡先をご記入ください（WhatsApp・カカオトーク・WeChat・LINE・メール）。', ru: 'Укажите контакт — WhatsApp, KakaoTalk, WeChat, LINE или e-mail.', es: 'Introduce un contacto: WhatsApp, KakaoTalk, WeChat, LINE o correo.', vi: 'Vui lòng nhập liên hệ — WhatsApp, KakaoTalk, WeChat, LINE hoặc email.' },
    'form.needTime': { ko: '배달 받을 시각을 선택해 주세요.', en: 'Please choose the delivery time.', zh: '请选择送达时间。', ja: 'お届け日時を選んでください。', ru: 'Выберите время доставки.', es: 'Elige la hora de entrega.', vi: 'Vui lòng chọn thời điểm giao.' },
    'form.needAgree': { ko: '결제·배달 안내 확인에 동의해 주세요.', en: 'Please tick the confirmation box.', zh: '请勾选确认。', ja: '確認欄にチェックしてください。', ru: 'Отметьте подтверждение.', es: 'Marca la casilla de confirmación.', vi: 'Vui lòng tích ô xác nhận.' },

    'bk.title': { ko: '주문 내역', en: 'Your order', zh: '我的订单', ja: 'ご注文内容', ru: 'Ваш заказ', es: 'Tu pedido', vi: 'Đơn của bạn' },
    'bk.empty': { ko: '아직 담긴 메뉴가 없습니다. 위에서 인기 메뉴를 담아 보세요.', en: 'Nothing added yet — add a popular dish above.', zh: '还没有选择菜品，请在上方加入人气菜品。', ja: 'まだ何も入っていません。上の人気メニューから追加してください。', ru: 'Пока ничего не выбрано — добавьте блюдо выше.', es: 'Aún no hay nada. Añade un plato arriba.', vi: 'Chưa có món nào. Hãy thêm món ở trên.' },
    'bk.food': { ko: '음식 참고가', en: 'Food (est.)', zh: '餐费（参考）', ja: '料理代（目安）', ru: 'Еда (примерно)', es: 'Comida (aprox.)', vi: 'Tiền món (tạm tính)' },
    'bk.delivery': { ko: '배달비 (참고)', en: 'Delivery (est.)', zh: '配送费（参考）', ja: '配達料（目安）', ru: 'Доставка (примерно)', es: 'Entrega (aprox.)', vi: 'Phí giao (tạm tính)' },
    'bk.fee': { ko: '대행 수수료 15%', en: 'Service fee 15%', zh: '代订服务费 15%', ja: '手配料 15%', ru: 'Сервисный сбор 15%', es: 'Gestión 15%', vi: 'Phí dịch vụ 15%' },
    'bk.total': { ko: '예상 합계', en: 'Estimated total', zh: '预计合计', ja: '概算合計', ru: 'Ориентировочно', es: 'Total estimado', vi: 'Tạm tính' },
    'bk.est': { ko: '참고', en: 'est.', zh: '参考', ja: '目安', ru: 'примерно', es: 'aprox.', vi: 'tạm tính' },
    'bk.custom': { ko: '직접 입력', en: 'Custom request', zh: '自填内容', ja: '自由入力', ru: 'Свой заказ', es: 'Pedido propio', vi: 'Yêu cầu tự nhập' },

    'done.title': { ko: '주문 요청이 접수되었습니다', en: 'Your request is in', zh: '订单已收到', ja: 'ご注文を受け付けました', ru: 'Заявка принята', es: 'Solicitud recibida', vi: 'Đã nhận yêu cầu' },
    'done.sub': { ko: '담당자가 내용을 확인한 뒤 고르신 연락 방법(WhatsApp·카카오톡·웨이신·라인·이메일)으로 결제와 배달 안내를 드립니다. 연락이 늦으면 고객센터로 알려 주세요.', en: 'Our team checks the order, then sends payment and delivery details on the channel you chose — WhatsApp, KakaoTalk, WeChat, LINE or email. If we are slow to reply, please call the desk.', zh: '专员确认后，会通过您选择的联系方式（WhatsApp·KakaoTalk·微信·LINE·邮箱）告知付款与配送事宜。如联系较慢，请致电客服。', ja: 'スタッフが確認のうえ、お選びの連絡方法（WhatsApp・カカオトーク・WeChat・LINE・メール）でお支払い・配達をご案内します。ご連絡が遅い場合はお電話ください。', ru: 'Сотрудник проверит заказ и пришлёт данные об оплате и доставке выбранным вами способом: WhatsApp, KakaoTalk, WeChat, LINE или e-mail. Если ответ задержится, позвоните нам.', es: 'Nuestro equipo revisa el pedido y te envía el pago y la entrega por el canal que elegiste: WhatsApp, KakaoTalk, WeChat, LINE o correo. Si tardamos, llámanos.', vi: 'Nhân viên kiểm tra đơn rồi gửi hướng dẫn thanh toán và giao hàng qua kênh bạn chọn — WhatsApp, KakaoTalk, WeChat, LINE hoặc email. Nếu chậm, bạn hãy gọi cho chúng tôi.' },
    'done.ref': { ko: '접수번호', en: 'Reference', zh: '受理编号', ja: '受付番号', ru: 'Номер заявки', es: 'Referencia', vi: 'Mã yêu cầu' },
    'done.items': { ko: '메뉴', en: 'Items', zh: '菜品', ja: 'メニュー', ru: 'Блюда', es: 'Platos', vi: 'Món' },
    'done.place': { ko: '배달지', en: 'Deliver to', zh: '配送地址', ja: 'お届け先', ru: 'Адрес', es: 'Entrega', vi: 'Giao đến' },
    'done.time': { ko: '시간', en: 'Time', zh: '时间', ja: '時間', ru: 'Время', es: 'Hora', vi: 'Thời gian' },
    'done.channel': { ko: '연락 방법', en: 'Channel', zh: '联系渠道', ja: '連絡方法', ru: 'Связь', es: 'Canal', vi: 'Kênh' },
    'done.new': { ko: '새 주문 만들기', en: 'Start a new order', zh: '再下一单', ja: '新しく注文する', ru: 'Новый заказ', es: 'Nuevo pedido', vi: 'Đặt đơn mới' },
    'done.mine': { ko: '내 요청 보기', en: 'See my requests', zh: '查看我的订单', ja: '自分の依頼を見る', ru: 'Мои заявки', es: 'Mis solicitudes', vi: 'Xem yêu cầu' },

    'mine.title': { ko: '내 요청', en: 'My requests', zh: '我的订单', ja: '自分の依頼', ru: 'Мои заявки', es: 'Mis solicitudes', vi: 'Yêu cầu của tôi' },
    'mine.sub': { ko: '이 기기에만 저장된 데모 접수입니다. 실제 확정은 담당자 연락으로 이루어집니다.', en: 'Demo requests kept on this device only. Real confirmation comes from our staff.', zh: '仅保存在本机的演示订单，实际确认以专员联系为准。', ja: 'この端末にのみ保存されるデモ受付です。正式な確定はスタッフの連絡で行います。', ru: 'Демо-заявки, сохранённые только на этом устройстве. Подтверждение — от нашего сотрудника.', es: 'Solicitudes demo guardadas solo en este dispositivo. La confirmación real la da nuestro equipo.', vi: 'Yêu cầu demo chỉ lưu trên thiết bị này. Xác nhận thật do nhân viên gửi.' },
    'mine.empty': { ko: '아직 보낸 요청이 없습니다.', en: 'No requests sent yet.', zh: '还没有提交订单。', ja: 'まだ依頼はありません。', ru: 'Заявок пока нет.', es: 'Aún no has enviado solicitudes.', vi: 'Chưa có yêu cầu nào.' },
    'mine.wait': { ko: '접수 대기', en: 'Awaiting confirmation', zh: '等待确认', ja: '確認待ち', ru: 'Ожидает подтверждения', es: 'Pendiente', vi: 'Chờ xác nhận' },
    'mine.del': { ko: '삭제', en: 'Delete', zh: '删除', ja: '削除', ru: 'Удалить', es: 'Eliminar', vi: 'Xóa' },
    'mine.delAsk': { ko: '이 요청을 삭제할까요?', en: 'Delete this request?', zh: '要删除这个订单吗？', ja: 'この依頼を削除しますか？', ru: 'Удалить эту заявку?', es: '¿Eliminar esta solicitud?', vi: 'Xóa yêu cầu này?' },

    'fee.title': { ko: '요금 안내', en: 'What the price includes', zh: '费用说明', ja: '料金のご案内', ru: 'Из чего состоит сумма', es: 'Qué incluye el precio', vi: 'Giá gồm những gì' },
    'fee.1': { ko: '음식값 — 매장 메뉴 가격 그대로', en: 'Food — the shop’s menu price, unchanged', zh: '餐费 — 按店铺菜单原价', ja: '料理代 — 店のメニュー価格のまま', ru: 'Еда — цена по меню ресторана', es: 'Comida — el precio del menú del local', vi: 'Tiền món — đúng giá menu của quán' },
    'fee.2': { ko: '배달비 — 보통 ₩3,000~6,000 (거리·시간대에 따라)', en: 'Delivery — usually ₩3,000–6,000 (by distance and time)', zh: '配送费 — 通常₩3,000~6,000（按距离和时段）', ja: '配達料 — 通常₩3,000〜6,000（距離・時間帯による）', ru: 'Доставка — обычно ₩3,000–6,000 (по расстоянию и времени)', es: 'Entrega — normalmente ₩3,000–6,000 (según distancia y hora)', vi: 'Phí giao — thường ₩3,000–6,000 (tùy quãng đường, giờ)' },
    'fee.3': { ko: '대행 수수료 — 주문 금액의 15%, 최소 ₩3,000', en: 'Service fee — 15% of the order, min ₩3,000', zh: '代订服务费 — 订单金额的15%，最低₩3,000', ja: '手配料 — 注文額の15%、最低₩3,000', ru: 'Сервисный сбор — 15% от суммы заказа, мин. ₩3,000', es: 'Gestión — 15% del pedido, mínimo ₩3,000', vi: 'Phí dịch vụ — 15% giá trị đơn, tối thiểu ₩3,000' },
    'fee.note': { ko: '표시된 가격은 모두 예시입니다. 실제 금액은 담당자가 매장 영수증과 함께 안내드립니다.', en: 'All prices shown are examples. Our staff confirms the real amount with the shop receipt.', zh: '以上价格均为示例，实际金额由专员连同店铺小票一并告知。', ja: '表示価格はすべて目安です。実際の金額は店のレシートとあわせてスタッフがご案内します。', ru: 'Все цены — примерные. Реальную сумму сотрудник подтвердит вместе с чеком ресторана.', es: 'Todos los precios son ejemplos. Nuestro equipo confirma el importe real con el recibo del local.', vi: 'Mọi giá hiển thị chỉ là ví dụ. Nhân viên xác nhận số tiền thật kèm hóa đơn của quán.' },

    'help.title': { ko: '도움이 필요하신가요?', en: 'Need a hand?', zh: '需要帮助吗？', ja: 'お困りですか？', ru: 'Нужна помощь?', es: '¿Necesitas ayuda?', vi: 'Cần hỗ trợ?' },
    'help.sub': { ko: '전화 {tel} · {mail} · 지니 AI에게도 물어보세요.', en: 'Call {tel} · {mail} · or ask Genie AI in the corner.', zh: '电话 {tel} · {mail} · 也可以问右下角的 Genie AI。', ja: '電話 {tel} · {mail} · 右下のGenie AIにもお尋ねください。', ru: 'Тел. {tel} · {mail} · или спросите Genie AI в углу.', es: 'Llama al {tel} · {mail} · o pregunta a Genie AI.', vi: 'Gọi {tel} · {mail} · hoặc hỏi Genie AI ở góc màn hình.' },
    'fine': { ko: '멤버스투어가 인바운드 게스트를 위해 운영하는 주문 대행 서비스입니다. 표시된 가격·배달비·수수료는 예시이며 최종 금액은 담당자 확인 후 안내됩니다.', en: 'A food-order service run by MEMBERS Tour for inbound guests. Prices, delivery and fees shown are examples; our staff confirms the final amount.', zh: '这是 MEMBERS Tour 为入境客人提供的代订餐服务。所示价格、配送费与手续费均为示例，最终金额由专员确认。', ja: 'MEMBERS Tourが訪韓ゲスト向けに運営する注文代行サービスです。表示の価格・配達料・手数料は目安で、最終金額はスタッフが確認のうえご案内します。', ru: 'Сервис заказа еды от MEMBERS Tour для иностранных гостей. Цены, доставка и сборы указаны примерно — итоговую сумму подтвердит сотрудник.', es: 'Servicio de pedidos de MEMBERS Tour para huéspedes internacionales. Precios, entrega y gestión son ejemplos; nuestro equipo confirma el importe final.', vi: 'Dịch vụ đặt món của MEMBERS Tour dành cho khách quốc tế. Giá, phí giao và phí dịch vụ chỉ là ví dụ; nhân viên xác nhận số tiền cuối cùng.' }
  };

  /* ------------------------------------------------------------------ data */
  var CATS = ['all', 'chicken', 'bunsik', 'hansik', 'jungsik', 'cafe'];

  var DISHES = [
    {
      id: 'd01', cat: 'chicken', img: IMG + 'chicken-honey.jpg', price: 23000, popular: true, spice: 0,
      n: { ko: '허니콤보 치킨', en: 'Honey-glazed fried chicken', zh: '蜂蜜炸鸡', ja: 'ハニーグレーズチキン', ru: 'Курица в медовой глазури', es: 'Pollo con glaseado de miel', vi: 'Gà rán sốt mật ong' },
      d: { ko: '달콤한 허니 글레이즈 닭날개 8조각', en: '8 honey-glazed wings, sweet and crispy', zh: '蜂蜜鸡翅8块，外酥里嫩', ja: 'はちみつ照り手羽先8本、甘くサクサク', ru: '8 крылышек в медовой глазури, хрустящие', es: '8 alitas glaseadas con miel, crujientes', vi: '8 cánh gà áo sốt mật ong, giòn ngọt' }
    },
    {
      id: 'd02', cat: 'chicken', img: IMG + 'chicken-cheese.jpg', price: 21000, popular: true, spice: 0,
      n: { ko: '뿌링클 치킨', en: 'Cheese-seasoned fried chicken', zh: '芝士粉炸鸡', ja: 'チーズパウダーチキン', ru: 'Курица в сырной присыпке', es: 'Pollo con polvo de queso', vi: 'Gà rán phô mai' },
      d: { ko: '치즈 시즈닝을 뿌린 바삭한 치킨 한 마리', en: 'Whole fried chicken dusted with sweet cheese powder', zh: '整只炸鸡撒上香甜芝士粉', ja: '甘いチーズパウダーをまぶした丸鶏チキン', ru: 'Целая курица в сладковатой сырной присыпке', es: 'Pollo entero espolvoreado con queso dulce', vi: 'Gà nguyên con rắc bột phô mai ngọt' }
    },
    {
      id: 'd03', cat: 'bunsik', img: IMG + 'tteokbokki.jpg', price: 12000, popular: true, spice: 2,
      n: { ko: '떡볶이 + 모둠튀김', en: 'Tteokbokki & fried snacks', zh: '辣炒年糕 + 炸物拼盘', ja: 'トッポッキ＋揚げ物', ru: 'Ттокпокки с жареным ассорти', es: 'Tteokbokki con fritos', vi: 'Tteokbokki & đồ chiên' },
      d: { ko: '매콤한 떡볶이에 김말이·오징어튀김 모둠', en: 'Spicy rice cakes with assorted fried snacks', zh: '香辣年糕配什锦炸物', ja: '辛いトッポッキと揚げ物のセット', ru: 'Острые рисовые клёцки и ассорти жареного', es: 'Pastelitos de arroz picantes con fritos', vi: 'Bánh gạo cay kèm đồ chiên thập cẩm' }
    },
    {
      id: 'd04', cat: 'bunsik', img: IMG + 'kimbap-ramen.jpg', price: 9500, popular: false, spice: 1,
      n: { ko: '김밥 + 라면 세트', en: 'Gimbap & ramen set', zh: '紫菜包饭 + 拉面套餐', ja: 'キンパ＋ラーメンセット', ru: 'Кимпаб и рамен', es: 'Gimbap y ramen', vi: 'Cơm cuộn & mì ramen' },
      d: { ko: '김밥 한 줄과 얼큰한 라면 한 그릇', en: 'A roll of gimbap with a bowl of ramen', zh: '一条紫菜包饭配一碗拉面', ja: 'キンパ1本とラーメン1杯', ru: 'Ролл кимпаб и тарелка рамена', es: 'Un rollo de gimbap y un bol de ramen', vi: 'Một cuộn kimbap và một tô mì ramen' }
    },
    {
      id: 'd05', cat: 'hansik', img: IMG + 'jokbal-bossam.jpg', price: 32000, popular: true, spice: 0,
      n: { ko: '족발·보쌈 (소)', en: 'Jokbal & bossam (small)', zh: '猪蹄·白切肉（小份）', ja: 'チョッパル・ポッサム（小）', ru: 'Чокпаль и поссам (малый)', es: 'Jokbal y bossam (pequeño)', vi: 'Jokbal & bossam (nhỏ)' },
      d: { ko: '촉촉한 수육과 족발, 상추쌈·새우젓 세트', en: 'Braised pork trotters and boiled pork with lettuce wraps', zh: '卤猪蹄与白切肉，配生菜包饭', ja: 'やわらかい豚足と茹で豚、サンチュ包み付き', ru: 'Тушёные свиные ножки и отварная свинина с салатом', es: 'Manitas de cerdo y cerdo cocido con lechuga', vi: 'Chân giò hầm và thịt luộc cuốn xà lách' }
    },
    {
      id: 'd06', cat: 'hansik', img: IMG + 'kimchi-jjigae.jpg', price: 11000, popular: false, spice: 2,
      n: { ko: '김치찌개 정식', en: 'Kimchi stew set', zh: '泡菜汤套餐', ja: 'キムチチゲ定食', ru: 'Кимчи-чиге (сет)', es: 'Estofado de kimchi (menú)', vi: 'Set canh kimchi' },
      d: { ko: '돼지고기 김치찌개에 밥·반찬 4종', en: 'Kimchi and pork stew with rice and four side dishes', zh: '泡菜猪肉汤配米饭和四样小菜', ja: '豚肉キムチチゲにご飯とおかず4品', ru: 'Суп кимчи со свининой, рис и 4 закуски', es: 'Estofado de kimchi y cerdo con arroz y 4 acompañamientos', vi: 'Canh kimchi thịt heo, cơm và 4 món phụ' }
    },
    {
      id: 'd07', cat: 'jungsik', img: IMG + 'jajang-tangsuyuk.jpg', price: 18000, popular: false, spice: 0,
      n: { ko: '짜장면 + 탕수육 (소)', en: 'Jajangmyeon & sweet-sour pork', zh: '炸酱面 + 糖醋肉（小份）', ja: 'チャジャンミョン＋タンスユク（小）', ru: 'Чжачжанмён и тансуюк', es: 'Jajangmyeon y cerdo agridulce', vi: 'Mì jajang & heo chua ngọt' },
      d: { ko: '달콤한 짜장면과 바삭한 탕수육 소접시', en: 'Black bean noodles with a small plate of sweet and sour pork', zh: '香浓炸酱面配小份糖醋肉', ja: '甘口ジャージャー麺とタンスユク小皿', ru: 'Лапша с чёрным соусом и свинина в кисло-сладком соусе', es: 'Fideos con salsa de judía negra y cerdo agridulce', vi: 'Mì sốt đậu đen và thịt heo chua ngọt' }
    },
    {
      id: 'd08', cat: 'jungsik', img: IMG + 'malatang.jpg', price: 14000, popular: true, spice: 3,
      n: { ko: '마라탕 (1인)', en: 'Malatang (1 person)', zh: '麻辣烫（单人）', ja: 'マーラータン（1人前）', ru: 'Малатан (1 порция)', es: 'Malatang (1 persona)', vi: 'Malatang (1 người)' },
      d: { ko: '원하는 맵기로 조절하는 마라탕, 채소·두부·고기', en: 'Mala soup with vegetables, tofu and meat — you pick the spice level', zh: '蔬菜、豆腐、肉片，自选辣度', ja: '野菜・豆腐・肉入り、辛さを選べます', ru: 'Суп мала с овощами, тофу и мясом, острота на выбор', es: 'Sopa mala con verduras, tofu y carne, picante a tu gusto', vi: 'Canh mala với rau, đậu phụ, thịt — bạn chọn độ cay' }
    },
    {
      id: 'd09', cat: 'cafe', img: IMG + 'cafe-dessert.jpg', price: 7500, popular: false, spice: 0,
      n: { ko: '아이스 아메리카노 + 디저트', en: 'Iced americano & dessert', zh: '冰美式 + 甜点', ja: 'アイスアメリカーノ＋デザート', ru: 'Айс-американо и десерт', es: 'Americano helado y postre', vi: 'Americano đá & tráng miệng' },
      d: { ko: '시원한 아메리카노와 크루아상·케이크 중 1', en: 'A tall iced americano with a croissant or a slice of cake', zh: '大杯冰美式配可颂或蛋糕一块', ja: 'アイスコーヒー1杯とクロワッサンまたはケーキ', ru: 'Большой айс-американо с круассаном или тортом', es: 'Americano helado con cruasán o porción de tarta', vi: 'Ly americano đá kèm croissant hoặc bánh' }
    },
    {
      id: 'd10', cat: 'bunsik', img: IMG + 'sundae-fry.jpg', price: 10000, popular: false, spice: 1,
      n: { ko: '순대·모둠튀김 (야식)', en: 'Sundae & fried platter', zh: '血肠·炸物拼盘', ja: 'スンデ・揚げ物盛り', ru: 'Сундэ и жареное ассорти', es: 'Sundae y fritos', vi: 'Sundae & đồ chiên' },
      d: { ko: '순대와 모둠튀김, 떡볶이 소스', en: 'Korean blood sausage with assorted fried snacks and tteokbokki sauce', zh: '韩式血肠与什锦炸物，配辣酱', ja: '韓国スンデと揚げ物の盛り合わせ、トッポッキソース付き', ru: 'Кровяная колбаса и ассорти жареного с соусом ттокпокки', es: 'Morcilla coreana con fritos variados y salsa de tteokbokki', vi: 'Dồi huyết Hàn Quốc và đồ chiên thập cẩm sốt tteokbokki' }
    }
  ];

  /* ----------------------------------------------------------------- state */
  var S = {
    lang: 'en',
    cat: 'all',
    items: [],      /* [{id, qty}] */
    custom: '',
    form: { hotel: '', room: '', contact: '', ch: 'whatsapp', when: 'now', at: '', pax: 2, door: false, allergy: '', agree: false },
    done: null,
    el: null
  };

  function t(k, v) {
    var r = I[k];
    var s = r ? (r[S.lang] || r.en) : k;
    if (v) for (var q in v) s = s.split('{' + q + '}').join(v[q]);
    return s;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function won(n) { return '₩' + (Math.round(Number(n) || 0)).toLocaleString('en-US'); }
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function isLang(l) { for (var i = 0; i < LANGS.length; i++) if (LANGS[i][0] === l) return true; return false; }

  function siteLang() {
    /* the site's own bridge first, then its saved state, then <html lang> */
    try { if (window.__MK && typeof window.__MK.lang === 'function') { var l1 = window.__MK.lang(); if (isLang(l1)) return l1; } } catch (e) { /* ignore */ }
    try { var d = JSON.parse(localStorage.getItem(STORE) || 'null'); if (d && isLang(d.lang)) return d.lang; } catch (e) { /* ignore */ }
    var h = String(document.documentElement.lang || '').slice(0, 2).toLowerCase();
    return isLang(h) ? h : 'en';
  }
  function setSiteLang(l) {
    if (!isLang(l)) return false;
    if (window.__MK && typeof window.__MK.setLang === 'function') { window.__MK.setLang(l); return true; }
    var b = document.querySelector('#langSheet button[data-lang="' + l + '"]');
    if (b) { b.click(); return true; }
    return false;
  }

  function dish(id) { for (var i = 0; i < DISHES.length; i++) if (DISHES[i].id === id) return DISHES[i]; return null; }
  function lineOf(it) { var d = dish(it.id); return d ? d.price * it.qty : 0; }
  function subtotal() { var s = 0; for (var i = 0; i < S.items.length; i++) s += lineOf(S.items[i]); return s; }
  function feeOf(sub) { return Math.max(FEE_MIN, Math.round(sub * FEE_RATE / 100) * 100); }
  function totals() {
    var sub = subtotal();
    var del = sub > 0 ? DELIVERY_FEE : 0;
    var fee = sub > 0 ? feeOf(sub) : 0;
    return { sub: sub, del: del, fee: fee, total: sub + del + fee };
  }
  function count() { var n = 0; for (var i = 0; i < S.items.length; i++) n += S.items[i].qty; return n; }

  function saveCart() { lsSet(K_CART, { items: S.items, custom: S.custom }); }
  function loadCart() {
    var c = lsGet(K_CART, null);
    if (!c || !c.items) return;
    S.items = [];
    for (var i = 0; i < c.items.length; i++) {
      var d = dish(c.items[i].id);
      if (d && c.items[i].qty > 0) S.items.push({ id: d.id, qty: Math.min(20, parseInt(c.items[i].qty, 10) || 1) });
    }
    S.custom = typeof c.custom === 'string' ? c.custom : '';
  }

  /* --------------------------------------------------------------- orders */
  function kstStamp() {
    var p;
    try { p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
    catch (e) { var d = new Date(); p = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
    return String(p).replace(/-/g, '');
  }
  function nextRef() {
    var day = kstStamp();
    /* 접수번호 KFD-YYYYMMDD-XXXX
       기기별 일련번호(0001…)는 같은 날 손님 두 분이 같이 주문하면 번호가 겹쳐
       서버(unique)가 두 번째 주문을 거절합니다. 4자리 난수로 겹치지 않게 합니다. */
    var tail = '';
    try {
      var buf = new Uint32Array(1);
      (window.crypto || window.msCrypto).getRandomValues(buf);
      tail = ('000' + buf[0].toString(36).toUpperCase()).slice(-4);
    } catch (e) { tail = ''; }
    if (tail.length < 4) tail = ('000' + Math.floor(Math.random() * 1679616).toString(36).toUpperCase()).slice(-4);
    return 'KFD-' + day + '-' + tail;
  }
  function orders() { return lsGet(K_ORD, []) || []; }
  function saveOrders(list) { lsSet(K_ORD, list.slice(0, 30)); }
  function markSynced(ref, ok) {
    var list = orders(), hit = false;
    for (var i = 0; i < list.length; i++) if (list[i].ref === ref) { list[i].synced = !!ok; hit = true; }
    if (hit) saveOrders(list);
  }
  /* shared database — 손님(anon) 키는 '넣기(INSERT)'만 됩니다.
     · ?on_conflict= / Prefer: return=representation 은 SELECT·UPDATE 권한을 요구해
       401(42501)로 거절됩니다. 그래서 순수 INSERT + Prefer: return=minimal 만 씁니다.
     · 실패·오프라인은 조용히 넘기고 localStorage 사본을 남긴 뒤, 다음 방문 때 다시 올립니다. */
  function sbSaveOrder(o) {
    if (!window.fetch) return Promise.resolve(false);
    var body;
    try {
      body = JSON.stringify({
        ref: o.ref, lang: o.lang, hotel: o.hotel, room: o.room,
        contact: o.contact, contact_ch: o.ch, when_type: o.when, at_time: o.atTime || null,
        pax: o.pax, door: o.door, allergy: o.allergy, items: o.items, custom: o.custom,
        subtotal: o.sub, delivery_fee: o.del, service_fee: o.fee, total: o.total,
        status: 'new', site: 'members'
      });
    } catch (e) { return Promise.resolve(false); }
    return fetch(SB.url + '/rest/v1/' + SB.table, {
      method: 'POST',
      headers: {
        'apikey': SB.key, 'Authorization': 'Bearer ' + SB.key,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: body,
      keepalive: true
    }).then(function (r) {
      /* 201 = 접수 완료 · 409 = 같은 접수번호가 이미 들어가 있음(재전송) */
      return r.ok || r.status === 409;
    }).catch(function () { return false; });
  }
  function syncOrder(o) {
    return sbSaveOrder(o).then(function (ok) { markSynced(o.ref, ok); return ok; });
  }
  /* 오프라인이었거나 서버가 잠깐 막혔던 주문을 다음 방문 때 다시 올립니다(3일 이내). */
  function flushUnsynced() {
    var list = orders();
    for (var i = 0; i < list.length; i++) {
      var o = list[i];
      if (!o || o.synced !== false) continue;
      var t = Date.parse(o.at || '');
      if (t && Date.now() - t > 3 * 864e5) continue;
      syncOrder(o);
    }
  }

  function kstText(iso) {
    try {
      return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
    } catch (e) {
      return String(iso || '').replace('T', ' ').slice(0, 16);
    }
  }
  function whenText(o) {
    if (o.when === 'later' && o.atTime) {
      return String(o.atTime).replace('T', ' ').slice(0, 16);
    }
    return t('form.now');
  }
  function itemsText(o) {
    var bits = [];
    for (var i = 0; i < o.items.length; i++) {
      var d = dish(o.items[i].id);
      if (d) bits.push((d.n[S.lang] || d.n.en) + ' ×' + o.items[i].qty);
    }
    if (o.custom) bits.push(t('custom.tag') + ': ' + o.custom);
    return bits.join(' · ');
  }

  /* ---------------------------------------------------------------- render */
  function langChips() {
    return '<div class="kfd-langs" role="group" aria-label="' + esc(t('hero.lang')) + '">' + LANGS.map(function (l) {
      return '<button type="button" class="' + (S.lang === l[0] ? 'on' : '') + '" data-kfd="lang" data-lang="' + l[0] + '">' +
        l[1] + ' <span>' + SHORT[l[0]] + '</span></button>';
    }).join('') + '</div>';
  }

  function heroHTML() {
    return '<div class="hero hero--kfd"><div class="hero-inner"><div class="hero-copy">' +
      '<span class="kicker"><i class="dot"></i>' + esc(t('hero.kicker')) + '</span>' +
      '<h1>' + esc(t('hero.title')) + '</h1>' +
      '<p>' + esc(t('hero.sub')) + '</p>' +
      '<div class="hero-cta">' +
      '<button type="button" class="btn btn-primary" data-kfd="go-menu">🍗 ' + esc(t('hero.cta1')) + '</button>' +
      '<button type="button" class="btn btn-ghost" data-kfd="go-form">🧾 ' + esc(t('hero.cta2')) + '</button>' +
      '</div>' +
      '<div class="hero-stats">' +
      '<div><b>' + DISHES.length + '</b><span>' + esc(t('hero.stat1')) + '</span></div>' +
      '<div><b>' + LANGS.length + '</b><span>' + esc(t('hero.stat2')) + '</span></div>' +
      '<div><b>1:1</b><span>' + esc(t('hero.stat3')) + '</span></div>' +
      '</div>' +
      langChips() +
      '</div></div></div>';
  }

  function howHTML() {
    var steps = [1, 2, 3].map(function (i) {
      return '<div class="kfd-step"><i>' + i + '</i><div><b>' + esc(t('how.' + i + 't')) + '</b>' +
        '<p>' + esc(t('how.' + i + 's')) + '</p></div></div>';
    }).join('');
    return '<div class="kfd-sec"><div class="section-head"><div><h2>' + esc(t('how.title')) + '</h2></div></div>' +
      '<div class="kfd-how">' + steps + '</div></div>';
  }

  function chipsHTML() {
    return '<div class="chip-row" id="kfdChips">' + CATS.map(function (c) {
      return '<button type="button" class="chip' + (S.cat === c ? ' on' : '') + '" data-kfd="cat" data-c="' + c + '">' +
        esc(t('cat.' + c)) + '</button>';
    }).join('') + '</div>';
  }
  function cardHTML(d) {
    var on = false, qty = 0;
    for (var i = 0; i < S.items.length; i++) if (S.items[i].id === d.id) { on = true; qty = S.items[i].qty; }
    var spice = d.spice ? '<span class="spice">' + '🌶'.repeat(d.spice) + '</span>' : '';
    return '<article class="kfd-card' + (on ? ' on' : '') + '">' +
      '<div class="ph"><img src="' + d.img + '" alt="' + esc(d.n[S.lang] || d.n.en) + '" loading="lazy" width="900" height="675">' +
      (d.popular ? '<span class="bdg">★ ' + esc(t('menu.popular')) + '</span>' : '') + spice + '</div>' +
      '<div class="cb">' +
      '<div class="nm"><span class="nm-t">' + esc(d.n[S.lang] || d.n.en) + '</span>' +
      (S.lang === 'ko' ? '' : '<em>' + esc(d.n.ko) + '</em>') + '</div>' +
      '<p class="ds">' + esc(d.d[S.lang] || d.d.en) + '</p>' +
      '<div class="ft"><span class="pr">' + won(d.price) + '<small>' + esc(t('menu.perPortion')) + '</small></span>' +
      '<button type="button" class="kfd-add" data-kfd="add" data-id="' + d.id + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
      (on ? '✓ ' + esc(t('menu.added')) + (qty > 1 ? ' ' + qty : '') : '+ ' + esc(t('menu.add'))) + '</button>' +
      '</div></div></article>';
  }
  function gridHTML() {
    var list = DISHES.filter(function (d) { return S.cat === 'all' || d.cat === S.cat; });
    return '<div class="kfd-grid" id="kfdGrid">' + (list.length ? list.map(cardHTML).join('')
      : '<div class="empty" style="grid-column:1/-1"><div class="ico">🍽️</div><h3>' + esc(t('menu.empty')) + '</h3></div>') + '</div>';
  }
  function menuHTML() {
    return '<div class="kfd-sec" id="kfdMenu"><div class="section-head"><div><h2>' + esc(t('menu.title')) + '</h2>' +
      '<p>' + esc(t('menu.sub')) + '</p></div>' +
      '<span class="count-pill">' + esc(t('menu.count', { n: DISHES.length })) + '</span></div>' +
      chipsHTML() + '<div id="kfdGridWrap">' + gridHTML() + '</div></div>';
  }

  function customHTML() {
    return '<div class="kfd-custom" id="kfdCustomBox">' +
      '<h3>✍️ ' + esc(t('custom.title')) + '</h3>' +
      '<p>' + esc(t('custom.sub')) + '</p>' +
      '<textarea id="kfdCustom" rows="3" placeholder="' + esc(t('custom.ph')) + '">' + esc(S.custom) + '</textarea>' +
      '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:9px">' +
      '<button type="button" class="btn btn-light" style="height:42px;border:1px solid var(--teal);color:var(--teal)" data-kfd="custom-add">+ ' + esc(t('custom.add')) + '</button>' +
      '<span class="kfd-note" id="kfdCustomMsg" style="margin:0"></span>' +
      '</div></div>';
  }

  function basketHTML() {
    var rows = S.items.map(function (it) {
      var d = dish(it.id);
      if (!d) return '';
      return '<li><span class="t"><b>' + esc(d.n[S.lang] || d.n.en) + '</b><small>' + won(d.price) + ' × ' + it.qty +
        ' = ' + won(d.price * it.qty) + '</small></span>' +
        '<span class="q"><button type="button" data-kfd="q-" data-id="' + d.id + '" aria-label="-">−</button>' +
        '<b>' + it.qty + '</b>' +
        '<button type="button" data-kfd="q+" data-id="' + d.id + '" aria-label="+">+</button></span></li>';
    }).join('');
    if (S.custom.trim()) {
      rows += '<li><span class="t"><b>' + esc(t('bk.custom')) + '</b><small>' + esc(S.custom.trim().slice(0, 90)) + '</small></span>' +
        '<span class="q"><button type="button" data-kfd="custom-del" aria-label="×">×</button></span></li>';
    }
    var T = totals();
    var sum = T.sub > 0 ? '<div class="kfd-sum">' +
      '<div class="r"><span>' + esc(t('bk.food')) + '</span><b>' + won(T.sub) + '</b></div>' +
      '<div class="r"><span>' + esc(t('bk.delivery')) + '</span><b>' + won(T.del) + '</b></div>' +
      '<div class="r"><span>' + esc(t('bk.fee')) + '</span><b>' + won(T.fee) + '</b></div>' +
      '<div class="r tot"><span>' + esc(t('bk.total')) + ' <span class="est">' + esc(t('bk.est')) + '</span></span><b>' + won(T.total) + '</b></div>' +
      '</div>' : '';
    return '<div class="kfd-panel kfd-basket" id="kfdBasket">' +
      '<div class="kfd-bk-head"><h3>🧺 ' + esc(t('bk.title')) + '</h3>' +
      '<span class="kfd-bk-n">' + count() + '</span></div>' +
      (rows ? '<ul class="kfd-bk-list">' + rows + '</ul>' : '<div class="kfd-bk-empty"><span>🍽️</span>' + esc(t('bk.empty')) + '</div>') +
      sum + '</div>';
  }

  function basketColHTML() {
    return '<div class="kfd-basket-col" id="kfdBasketCol">' + basketHTML() + '</div>';
  }

  function formHTML() {
    var f = S.form;
    return '<div class="kfd-panel" id="kfdForm">' +
      '<h3>📝 ' + esc(t('form.title')) + '</h3>' +
      '<p class="kfd-note" style="margin:-6px 0 12px">' + esc(t('form.sub')) + '</p>' +
      '<div class="kfd-err" id="kfdErr" role="alert"></div>' +

      '<div class="kfd-row"><label class="kfd-f"><span class="kfd-lab">' + esc(t('form.hotel')) + '<span class="req">*</span></span>' +
      '<input type="text" id="kfdHotel" autocomplete="organization" placeholder="' + esc(t('form.hotelPh')) + '" value="' + esc(f.hotel) + '"></label>' +
      '<label class="kfd-f"><span class="kfd-lab">' + esc(t('form.room')) + '<span class="req">*</span></span>' +
      '<input type="text" id="kfdRoom" inputmode="numeric" autocomplete="off" placeholder="' + esc(t('form.roomPh')) + '" value="' + esc(f.room) + '"></label></div>' +

      '<div class="kfd-row one"><label class="kfd-f"><span class="kfd-lab">' + esc(t('form.contact')) + '<span class="req">*</span></span>' +
      '<input type="text" id="kfdContact" autocomplete="off" placeholder="' + esc(t('form.contactPh')) + '" value="' + esc(f.contact) + '"></label></div>' +

      '<div class="kfd-row"><label class="kfd-f"><span class="kfd-lab">' + esc(t('form.channel')) + '</span>' +
      '<select id="kfdCh">' +
      ['whatsapp', 'kakao', 'wechat', 'line', 'email', 'other'].map(function (c) {
        return '<option value="' + c + '"' + (f.ch === c ? ' selected' : '') + '>' + esc(t('form.ch.' + c)) + '</option>';
      }).join('') + '</select></label>' +
      '<label class="kfd-f"><span class="kfd-lab">' + esc(t('form.pax')) + '</span>' +
      '<input type="number" id="kfdPax" min="1" max="30" step="1" inputmode="numeric" value="' + (parseInt(f.pax, 10) || 1) + '"></label></div>' +

      '<div class="kfd-lab">' + esc(t('form.when')) + '</div>' +
      '<div class="kfd-choice" id="kfdWhen">' +
      '<button type="button" class="' + (f.when === 'now' ? 'on' : '') + '" data-kfd="when" data-v="now"><b>' + esc(t('form.now')) + '</b><small>' + esc(t('form.nowSub')) + '</small></button>' +
      '<button type="button" class="' + (f.when === 'later' ? 'on' : '') + '" data-kfd="when" data-v="later"><b>' + esc(t('form.later')) + '</b><small>' + esc(t('form.laterSub')) + '</small></button>' +
      '</div>' +
      '<div class="kfd-row one" id="kfdAtWrap"' + (f.when === 'later' ? '' : ' hidden') + '>' +
      '<label class="kfd-f"><span class="kfd-lab">' + esc(t('form.at')) + '</span>' +
      '<input type="datetime-local" id="kfdAt" value="' + esc(f.at) + '"></label></div>' +

      '<label class="kfd-check"><input type="checkbox" id="kfdDoor"' + (f.door ? ' checked' : '') + '>' +
      '<span><b>' + esc(t('form.door')) + '</b><br>' + esc(t('form.doorSub')) + '</span></label>' +

      '<div class="kfd-row one"><label class="kfd-f"><span class="kfd-lab">' + esc(t('form.allergy')) + '<span class="opt">' + esc(t('form.ch.other')) + '</span></span>' +
      '<textarea id="kfdAllergy" rows="2" placeholder="' + esc(t('form.allergyPh')) + '">' + esc(f.allergy) + '</textarea></label></div>' +

      '<div class="kfd-pay"><b>💳 ' + esc(t('form.pay.title')) + '</b><ol>' +
      '<li>' + esc(t('form.pay.1')) + '</li><li>' + esc(t('form.pay.2')) + '</li><li>' + esc(t('form.pay.3')) + '</li></ol>' +
      '<span class="fee">' + esc(t('form.pay.fee')) + '</span></div>' +

      '<label class="kfd-check"><input type="checkbox" id="kfdAgree"' + (f.agree ? ' checked' : '') + '>' +
      '<span>' + esc(t('form.agree')) + '</span></label>' +

      '<button type="button" class="kfd-submit" id="kfdSend" data-kfd="send">' + esc(t('form.submit')) + ' →</button>' +
      '</div>';
  }

  function orderBlockHTML() {
    return '<div class="kfd-sec" id="kfdOrder">' +
      '<div id="kfdDone"></div>' +
      '<div class="kfd-cols">' + formHTML() + basketColHTML() + '</div></div>';
  }

  function doneHTML(o) {
    return '<div class="kfd-done" id="kfdDoneCard">' +
      '<div class="ic">✓</div>' +
      '<h3>' + esc(t('done.title')) + '</h3>' +
      '<p>' + esc(t('done.sub')) + '</p>' +
      '<div class="kfd-ref"><span><small>' + esc(t('done.ref')) + '</small><b>' + esc(o.ref) + '</b></span>' +
      '<button type="button" class="kfd-add" data-kfd="copy-ref" data-ref="' + esc(o.ref) + '">⧉</button></div>' +
      '<div class="dl">' +
      '<div><span>' + esc(t('done.items')) + '</span><span>' + esc(itemsText(o)) + '</span></div>' +
      '<div><span>' + esc(t('done.place')) + '</span><span>' + esc(o.hotel + (o.room ? ' · ' + o.room : '')) + '</span></div>' +
      '<div><span>' + esc(t('done.time')) + '</span><span>' + esc(whenText(o)) + '</span></div>' +
      '<div><span>' + esc(t('done.channel')) + '</span><span>' + esc(t('form.ch.' + o.ch)) + '</span></div>' +
      '</div>' +
      '<div class="btns"><button type="button" class="pri" data-kfd="go-mine">' + esc(t('done.mine')) + '</button>' +
      '<button type="button" data-kfd="new">' + esc(t('done.new')) + '</button></div>' +
      '</div>';
  }

  function mineHTML() {
    var list = orders();
    var body = list.length ? list.map(function (o) {
      return '<div class="kfd-ord">' +
        '<div class="hd"><b>' + esc(o.ref) + '</b><span class="st">' + esc(t('mine.wait')) + '</span>' +
        '<span class="at">' + esc(kstText(o.at)) + '</span></div>' +
        '<p>' + esc(itemsText(o)) + '</p>' +
        '<p>' + esc(o.hotel + (o.room ? ' · ' + o.room : '') + ' · ' + whenText(o)) + '</p>' +
        '<div class="ft"><span>' + won(o.total) + '</span>' +
        '<button type="button" data-kfd="del" data-ref="' + esc(o.ref) + '">' + esc(t('mine.del')) + '</button></div></div>';
    }).join('') : '<div class="kfd-bk-empty" style="background:#fff;border:1px dashed #D5DFEA;border-radius:14px">' + esc(t('mine.empty')) + '</div>';
    return '<div class="kfd-sec" id="kfdMine"><div class="section-head"><div><h2>' + esc(t('mine.title')) + '</h2>' +
      '<p>' + esc(t('mine.sub')) + '</p></div><span class="count-pill">' + list.length + '</span></div>' +
      '<div class="kfd-mine">' + body + '</div></div>';
  }

  function feeHTML() {
    return '<div class="kfd-sec"><div class="kfd-panel">' +
      '<h3>🧾 ' + esc(t('fee.title')) + '</h3>' +
      '<ul style="margin:0 0 8px;padding-left:17px">' +
      '<li style="font-size:12.5px;line-height:1.6;color:#3F5169">' + esc(t('fee.1')) + '</li>' +
      '<li style="font-size:12.5px;line-height:1.6;color:#3F5169">' + esc(t('fee.2')) + '</li>' +
      '<li style="font-size:12.5px;line-height:1.6;color:#3F5169">' + esc(t('fee.3')) + '</li></ul>' +
      '<p class="kfd-note">' + esc(t('fee.note')) + '</p></div></div>';
  }

  function helpHTML() {
    return '<div class="kfd-help"><span class="ic">☎️</span><div><b>' + esc(t('help.title')) + '</b>' +
      '<p>' + t('help.sub', { tel: '<a href="tel:+827075475947">' + TEL + '</a>', mail: '<a href="mailto:' + MAIL + '">' + MAIL + '</a>' }) + '</p>' +
      '</div></div>' +
      '<p class="kfd-fine">' + esc(t('fine')) + '</p>';
  }

  function page() {
    return '<div class="kfd">' + heroHTML() + '<div class="container">' +
      howHTML() + menuHTML() + customHTML() + orderBlockHTML() + mineHTML() + feeHTML() + helpHTML() +
      '</div></div>';
  }

  /* ------------------------------------------------------------- scrolling */
  /* the site keeps the header and the channel shelf sticky, so a plain
     scrollIntoView would park our section underneath them */
  function barOffset() {
    var h = 0;
    var hd = document.querySelector('.app-header');
    var cb = document.getElementById('channelBar');
    if (hd) h += hd.getBoundingClientRect().height;
    if (cb && cb.offsetParent !== null) h += cb.getBoundingClientRect().height;
    return h;
  }
  function scrollToEl(el) {
    if (!el) return;
    var y = el.getBoundingClientRect().top + window.pageYOffset - barOffset() - 10;
    try { window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' }); }
    catch (e) { window.scrollTo(0, Math.max(0, y)); }
  }

  /* ---------------------------------------------------------------- errors */
  function showErr(msg) {
    var e = document.getElementById('kfdErr');
    if (!e) return;
    e.textContent = msg;
    e.classList.add('on');
    scrollToEl(e);
  }
  function clearErr() {
    var e = document.getElementById('kfdErr');
    if (e) { e.classList.remove('on'); e.textContent = ''; }
  }

  /* ---------------------------------------------------------------- mount */
  function repaintMenu() {
    var wrap = document.getElementById('kfdGridWrap');
    if (wrap) wrap.innerHTML = gridHTML();
    var chips = document.getElementById('kfdChips');
    if (chips) Array.prototype.forEach.call(chips.querySelectorAll('button'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-c') === S.cat);
    });
  }
  function repaintBasket() {
    var col = document.getElementById('kfdBasketCol');
    if (col) col.innerHTML = basketHTML();
  }
  function repaintMine() {
    var m = document.getElementById('kfdMine');
    if (m) m.outerHTML = mineHTML();
  }

  function addItem(id, delta) {
    var found = null;
    for (var i = 0; i < S.items.length; i++) if (S.items[i].id === id) found = S.items[i];
    if (!found) { if (delta > 0) S.items.push({ id: id, qty: 1 }); }
    else {
      found.qty += delta;
      if (found.qty <= 0) S.items = S.items.filter(function (x) { return x.id !== id; });
      if (found.qty > 20) found.qty = 20;
    }
    saveCart();
    repaintMenu();
    repaintBasket();
  }

  function submit() {
    clearErr();
    var custom = S.custom.trim();
    if (!S.items.length && !custom) { showErr(t('form.needItems')); return; }
    var f = S.form;
    if (!String(f.hotel).trim()) { showErr(t('form.needHotel')); return; }
    if (!String(f.room).trim()) { showErr(t('form.needRoom')); return; }
    if (!String(f.contact).trim()) { showErr(t('form.needContact')); return; }
    if (f.when === 'later' && !f.at) { showErr(t('form.needTime')); return; }
    if (!f.agree) { showErr(t('form.needAgree')); return; }

    var T = totals();
    var o = {
      ref: nextRef(),
      at: new Date().toISOString(),
      lang: S.lang,
      items: S.items.map(function (x) { return { id: x.id, qty: x.qty }; }),
      custom: custom,
      hotel: String(f.hotel).trim(),
      room: String(f.room).trim(),
      contact: String(f.contact).trim(),
      ch: f.ch,
      when: f.when,
      atTime: f.when === 'later' ? f.at : '',
      pax: parseInt(f.pax, 10) || 1,
      door: !!f.door,
      allergy: String(f.allergy).trim(),
      sub: T.sub, del: T.del, fee: T.fee, total: T.total
    };
    var list = orders();
    list.unshift(o);
    saveOrders(list);
    syncOrder(o);

    S.done = o;
    S.items = [];
    S.custom = '';
    f.agree = false;
    saveCart();

    var host = document.getElementById('kfdDone');
    if (host) host.innerHTML = doneHTML(o);
    repaintMenu();
    repaintBasket();
    repaintMine();
    var card = document.getElementById('kfdDoneCard');
    if (card) scrollToEl(card);
  }

  function bind(el) {
    el.onclick = function (ev) {
      var b = ev.target.closest ? ev.target.closest('[data-kfd]') : null;
      if (!b || !el.contains(b)) return;
      var act = b.getAttribute('data-kfd');
      if (act === 'lang') {
        var l = b.getAttribute('data-lang');
        if (!setSiteLang(l)) { S.lang = l; el.innerHTML = page(); bind(el); }
        return;
      }
      if (act === 'cat') { S.cat = b.getAttribute('data-c'); repaintMenu(); return; }
      if (act === 'add') { addItem(b.getAttribute('data-id'), 1); return; }
      if (act === 'q+') { addItem(b.getAttribute('data-id'), 1); return; }
      if (act === 'q-') { addItem(b.getAttribute('data-id'), -1); return; }
      if (act === 'custom-add') {
        var box = document.getElementById('kfdCustom');
        var msg = document.getElementById('kfdCustomMsg');
        S.custom = box ? box.value : S.custom;
        if (!S.custom.trim()) {
          if (msg) { msg.textContent = t('custom.err'); msg.style.color = '#B4413A'; }
          return;
        }
        saveCart();
        if (msg) { msg.textContent = '✓ ' + t('custom.added'); msg.style.color = '#0A7F7D'; }
        repaintBasket();
        return;
      }
      if (act === 'custom-del') {
        S.custom = '';
        var box2 = document.getElementById('kfdCustom');
        if (box2) box2.value = '';
        saveCart(); repaintBasket();
        return;
      }
      if (act === 'when') {
        S.form.when = b.getAttribute('data-v');
        Array.prototype.forEach.call(b.parentNode.querySelectorAll('button'), function (x) {
          x.classList.toggle('on', x === b);
        });
        var wrap = document.getElementById('kfdAtWrap');
        if (wrap) wrap.hidden = S.form.when !== 'later';
        return;
      }
      if (act === 'send') { submit(); return; }
      if (act === 'new') {
        S.done = null;
        var h = document.getElementById('kfdDone');
        if (h) h.innerHTML = '';
        var m = document.getElementById('kfdCustomMsg');
        if (m) m.textContent = '';
        scrollToEl(document.getElementById('kfdMenu'));
        return;
      }
      if (act === 'go-mine') {
        var mi = document.getElementById('kfdMine');
        scrollToEl(mi);
        return;
      }
      if (act === 'go-menu') {
        scrollToEl(document.getElementById('kfdMenu'));
        return;
      }
      if (act === 'go-form') {
        scrollToEl(document.getElementById('kfdForm'));
        return;
      }
      if (act === 'copy-ref') {
        var ref = b.getAttribute('data-ref') || '';
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ref);
        } catch (e) { /* ignore */ }
        b.textContent = '✓';
        return;
      }
      if (act === 'del') {
        var r = b.getAttribute('data-ref');
        if (!window.confirm(t('mine.delAsk'))) return;
        saveOrders(orders().filter(function (o) { return o.ref !== r; }));
        repaintMine();
        return;
      }
    };

    el.oninput = function (ev) {
      var id = ev.target && ev.target.id;
      var v = ev.target ? ev.target.value : '';
      if (id === 'kfdHotel') S.form.hotel = v;
      else if (id === 'kfdRoom') S.form.room = v;
      else if (id === 'kfdContact') S.form.contact = v;
      else if (id === 'kfdPax') S.form.pax = v;
      else if (id === 'kfdAllergy') S.form.allergy = v;
      else if (id === 'kfdAt') S.form.at = v;
      else if (id === 'kfdCustom') S.custom = v;
    };
    el.onchange = function (ev) {
      var id = ev.target && ev.target.id;
      if (id === 'kfdCh') S.form.ch = ev.target.value;
      else if (id === 'kfdDoor') S.form.door = !!ev.target.checked;
      else if (id === 'kfdAgree') S.form.agree = !!ev.target.checked;
      else if (id === 'kfdAt') S.form.at = ev.target.value;
    };
  }

  function mount(el) {
    if (!el) return;
    S.el = el;
    var lang = siteLang();
    /* the site calls renderAll() for unrelated things too (rates, currency) —
       leave a view that is already drawn in the right language alone, so a
       guest typing into the form does not lose the caret */
    if (el.firstChild && el.getAttribute('data-kfd-lang') === lang) { S.lang = lang; return; }
    S.lang = lang;
    el.setAttribute('data-kfd-lang', S.lang);
    el.innerHTML = page();
    bind(el);
    if (S.done) {
      var host = document.getElementById('kfdDone');
      if (host) host.innerHTML = doneHTML(S.done);
    }
  }

  loadCart();
  flushUnsynced();

  /* The site's app boot can run before this file is parsed, so a direct deep link
     (#delivery on first load) may find the view still empty. Fill it ourselves. */
  function selfMount() {
    var el = document.getElementById('view-delivery');
    if (!el) return;
    var head = (location.hash || '').replace(/^#/, '').split('/')[0];
    if (head !== 'delivery') return;
    if (!el.firstChild) mount(el);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(selfMount, 0); });
  else setTimeout(selfMount, 0);
  window.addEventListener('load', function () { setTimeout(selfMount, 60); });
  window.addEventListener('hashchange', function () { setTimeout(selfMount, 40); });

  window.KFDELIVERY = {
    v: V,
    mount: mount,
    setLang: function (l) { if (isLang(l) && S.lang !== l) { S.lang = l; if (S.el) { S.el.setAttribute('data-kfd-lang', ''); mount(S.el); } } },
    lang: function () { return S.lang; },
    orders: function () { return orders(); },
    cart: function () { return { items: S.items.map(function (x) { return { id: x.id, qty: x.qty }; }), custom: S.custom }; },
    totals: function () { return totals(); },
    add: function (id) { addItem(id, 1); },
    reset: function () { S.items = []; S.custom = ''; saveCart(); if (S.el) { S.el.setAttribute('data-kfd-lang', ''); mount(S.el); } }
  };
})();
