/* ==========================================================================
   📊 MTA MINI ERP — 여행 모객·정산 + MK 쇼핑 주문·정산 (v20261207d)
   Self-contained module for <section id="view-erp"> (hash #erp).
     · 여행 탭 : 행사별 목표/확정/대기/취소/잔여석 · 룸 배정 · 입출금 · 파트너 커미션 3~5%
     · MK 탭   : 상품별 주문 · 배송 상태 · 판매 수수료 6~8% · 구매확정 +3일 셀러 정산
     · 권한    : 본사 관리자(전체·원가·순이익·정산 승인) / 파트너·셀러(자기 것만)
   Every date, amount and name here is DEMO data kept in localStorage.
   Nothing touches the existing Supabase tables; erp_events · erp_orders can be
   attached later without changing this file's interface.
   ========================================================================== */
(function () {
  'use strict';
  var V = '20261207f';
  if (window.ERP && window.ERP.v === V) return;

  var K = 'mta_erp_v1';
  var SB = { url: 'https://bbrdnbmhdpkxvzoqtbjs.supabase.co', key: 'sb_publishable_KRQt77DpmURpjOVdbA8Qpg_plVaDsHT' };
  var LANGS = ['ko', 'en', 'zh', 'ja', 'ru', 'es', 'vi'];
  var LOC = { ko: 'ko-KR', en: 'en-US', zh: 'zh-CN', ja: 'ja-JP', ru: 'ru-RU', es: 'es-ES', vi: 'vi-VN' };

  /* --------------------------------------------------------------- i18n
     Every row is [ko, en, zh, ja, ru, es, vi] — all seven languages filled.
     ERP.i18nAudit() checks the whole table plus every key this screen used. */
  var I18 = {
    'erp.mk.notYet': ['구매확정 전', 'Not confirmed', '未确认收货', '購入確定前', 'Без подтверждения', 'Sin confirmar', 'Chưa xác nhận'],
    'erp.eyebrow': ['MTA 미니 ERP · 모객 · 정산', 'MTA Mini ERP · Bookings & Settlement', 'MTA 迷你 ERP · 招客与结算', 'MTA ミニERP・集客・精算', 'MTA мини-ERP · брони и расчёты', 'MTA Mini ERP · cupos y liquidación', 'MTA Mini ERP · khách & quyết toán'],
    'erp.title': ['여행·MK 쇼핑 통합 미니 ERP', 'Travel & MK Shopping Mini ERP', '旅游与 MK 购物一体化迷你 ERP', '旅行・MKショッピング統合ミニERP', 'Мини-ERP для туров и MK Shopping', 'Mini ERP de viajes y MK Shopping', 'Mini ERP du lịch & MK Shopping'],
    'erp.sub': ['여행 모객·입출금과 MK 쇼핑 주문·정산을 한 화면에서. 장부와 정산 기준은 업종별로 따로 관리합니다.', 'Travel bookings & cash flow and MK Shopping orders & payouts in one screen — kept on separate ledgers.', '旅行招客与收支、MK 购物订单与结算同屏管理，账本与结算规则按业态分开。', '旅行の集客・入出金とMKショッピングの注文・精算を1画面に。台帳と精算基準は業態ごとに分けています。', 'Брони и платежи туров и заказы с расчётами MK Shopping на одном экране — с раздельными книгами.', 'Reservas y cobros de viajes y pedidos y liquidaciones de MK Shopping en una sola pantalla, con libros separados.', 'Đặt chỗ, thu chi tour và đơn hàng, quyết toán MK Shopping trên một màn hình, sổ sách tách riêng.'],
    'erp.demo': ['시연용 데모 데이터', 'Demo data for presentation', '演示用数据', 'デモ用データ', 'Демо-данные', 'Datos de demostración', 'Dữ liệu demo'],
    'erp.local': ['이 기기 저장', 'Saved on this device', '保存在本机', 'この端末に保存', 'Сохранено на устройстве', 'Guardado en este dispositivo', 'Lưu trên thiết bị'],
    'erp.sb': ['Supabase 연동 가능', 'Supabase ready', '可对接 Supabase', 'Supabase 連携可能', 'Готово к Supabase', 'Listo para Supabase', 'Sẵn sàng Supabase'],
    'erp.sb.check': ['연결 확인', 'Check link', '检查连接', '接続確認', 'Проверить связь', 'Comprobar', 'Kiểm tra'],
    'erp.sb.checking': ['확인 중…', 'Checking…', '检查中…', '確認中…', 'Проверяем…', 'Comprobando…', 'Đang kiểm tra…'],
    'erp.sb.ok': ['Supabase 응답 정상 · 새 테이블만 연결하면 서버 저장', 'Supabase answered · attach the new tables to sync', 'Supabase 响应正常 · 接入新表即可云端保存', 'Supabase 応答OK · 新テーブル接続でサーバー保存', 'Supabase отвечает · подключите таблицы для синхронизации', 'Supabase responde · conecte las tablas nuevas', 'Supabase phản hồi tốt · gắn bảng mới để đồng bộ'],
    'erp.sb.fail': ['지금은 로컬 저장으로 동작합니다', 'Working in local storage for now', '当前以本地存储运行', '現在はローカル保存で動作します', 'Пока работаем на локальном хранилище', 'Por ahora funciona en almacenamiento local', 'Hiện lưu cục bộ'],

    'erp.tab.travel': ['여행 ERP', 'Travel ERP', '旅游 ERP', '旅行ERP', 'Туры ERP', 'ERP de viajes', 'ERP du lịch'],
    'erp.tab.travelSub': ['모객·룸·마진 3~5%', 'Bookings · rooms · 3–5% margin', '招客·房间·毛利 3~5%', '集客・ルーム・マージン3〜5%', 'Брони · номера · маржа 3–5%', 'Cupos · habitaciones · 3–5%', 'Khách · phòng · biên 3–5%'],
    'erp.tab.mk': ['MK 쇼핑 ERP', 'MK Shopping ERP', 'MK 购物 ERP', 'MKショッピングERP', 'MK Shopping ERP', 'MK Shopping ERP', 'MK Shopping ERP'],
    'erp.tab.mkSub': ['주문·+3일 정산·6~8%', 'Orders · payout +3 days · 6–8%', '订单·+3天结算·6~8%', '注文・+3日精算・6〜8%', 'Заказы · выплата +3 дня · 6–8%', 'Pedidos · pago +3 días · 6–8%', 'Đơn · quyết toán +3 ngày · 6–8%'],

    'erp.role': ['보기 권한', 'View as', '查看权限', '表示権限', 'Права просмотра', 'Ver como', 'Quyền xem'],
    'erp.role.admin': ['본사 관리자', 'HQ admin', '总部管理员', '本部管理者', 'Админ HQ', 'Admin central', 'Quản trị HQ'],
    'erp.role.partner': ['파트너', 'Partner', '合作伙伴', 'パートナー', 'Партнёр', 'Socio', 'Đối tác'],
    'erp.role.seller': ['셀러', 'Seller', '卖家', 'セラー', 'Продавец', 'Vendedor', 'Người bán'],
    'erp.role.viewingAdmin': ['본사 전체 보기', 'HQ — all partners', '总部全部视图', '本部・全体表示', 'HQ — все партнёры', 'Central — todos', 'HQ — toàn bộ'],
    'erp.role.viewingPartner': ['{name} 파트너 보기', '{name} — partner view', '{name} 合作伙伴视图', '{name} パートナー表示', 'Партнёр: {name}', 'Vista de {name}', 'Đối tác {name}'],
    'erp.role.viewingSeller': ['{name} 셀러 보기', '{name} — seller view', '{name} 卖家视图', '{name} セラー表示', 'Продавец: {name}', 'Vista de {name}', 'Người bán {name}'],
    'erp.role.scopeAdmin': ['전체 행사 · 전체 파트너 · 원가/순이익 · 정산 승인', 'All events · all partners · cost & profit · approvals', '全部活动·全部伙伴·成本/利润·结算审批', '全イベント・全パートナー・原価/利益・精算承認', 'Все события · партнёры · себестоимость и прибыль · утверждение', 'Todos los eventos · socios · coste y beneficio · aprobaciones', 'Tất cả sự kiện · đối tác · giá vốn, lợi nhuận · duyệt quyết toán'],
    'erp.role.scopePartner': ['내 모객·잔여석·내 커미션만 표시 (타사 실적·원가 비공개)', 'Only my bookings, seats and commission (no costs or other partners)', '仅显示我的招客、余位与佣金（他人业绩与成本不可见）', '自分の集客・残席・報酬のみ（他社実績・原価は非表示）', 'Только мои брони, места и комиссия (без затрат и других партнёров)', 'Solo mis cupos, plazas y comisión (sin costes ni otros socios)', 'Chỉ khách, chỗ trống và hoa hồng của tôi (ẩn giá vốn, đối thủ)'],
    'erp.role.scopeSeller': ['내 주문·내 정산만 표시', 'Only my orders and payouts', '仅显示我的订单与结算', '自分の注文・精算のみ表示', 'Только мои заказы и выплаты', 'Solo mis pedidos y liquidaciones', 'Chỉ đơn hàng và quyết toán của tôi'],

    'erp.pin.title': ['본사 관리자 코드', 'HQ admin code', '总部管理员代码', '本部管理者コード', 'Код администратора HQ', 'Código de administrador', 'Mã quản trị HQ'],
    'erp.pin.sub': ['본사 보기에는 관리자 코드가 필요합니다.', 'The HQ view needs the admin code.', '总部视图需要管理员代码。', '本部表示には管理者コードが必要です。', 'Для просмотра HQ нужен код администратора.', 'La vista central requiere el código de administrador.', 'Chế độ HQ cần mã quản trị.'],
    'erp.pin.ph': ['코드 입력', 'Enter code', '输入代码', 'コードを入力', 'Введите код', 'Introduce el código', 'Nhập mã'],
    'erp.pin.ok': ['확인', 'Open', '确认', '確認', 'Открыть', 'Abrir', 'Mở'],
    'erp.pin.cancel': ['취소', 'Cancel', '取消', 'キャンセル', 'Отмена', 'Cancelar', 'Hủy'],
    'erp.pin.err': ['코드가 맞지 않습니다. 다시 확인해 주세요.', 'That code is not right. Please check it.', '代码不正确，请重新确认。', 'コードが違います。もう一度ご確認ください。', 'Неверный код. Проверьте ещё раз.', 'El código no es correcto. Revísalo.', 'Mã không đúng. Vui lòng kiểm tra lại.'],
    'erp.pin.hint': ['시연용 코드 보기', 'Show demo code', '查看演示代码', 'デモ用コードを見る', 'Показать демо-код', 'Ver código demo', 'Xem mã demo'],
    'erp.pin.hintText': ['시연 코드 · MTA-ADMIN-2027', 'Demo code · MTA-ADMIN-2027', '演示代码 · MTA-ADMIN-2027', 'デモコード · MTA-ADMIN-2027', 'Демо-код · MTA-ADMIN-2027', 'Código demo · MTA-ADMIN-2027', 'Mã demo · MTA-ADMIN-2027'],
    'erp.pin.partnerCode': ['파트너 코드(MTA2027)를 넣으면 데모 파트너 목록이 열립니다.', 'Enter the partner code (MTA2027) to open the demo partner list.', '输入合作伙伴代码（MTA2027）可打开演示伙伴列表。', 'パートナーコード（MTA2027）でデモパートナー一覧が開きます。', 'Код партнёра (MTA2027) открывает список демо-партнёров.', 'El código de socio (MTA2027) abre la lista de socios demo.', 'Mã đối tác (MTA2027) mở danh sách đối tác demo.'],
    'erp.picker.title': ['데모 파트너 선택', 'Choose a demo partner', '选择演示伙伴', 'デモパートナーを選択', 'Выберите демо-партнёра', 'Elige un socio demo', 'Chọn đối tác demo'],
    'erp.picker.sub': ['실서비스에서는 파트너 코드(MTA2027)로 본인 계정만 열립니다.', 'In production the partner code (MTA2027) opens only your own account.', '正式服务中，合作伙伴代码（MTA2027）只打开本人账户。', '本番ではパートナーコード（MTA2027）で本人アカウントのみ開きます。', 'В рабочей версии код партнёра (MTA2027) открывает только свой кабинет.', 'En producción, el código de socio (MTA2027) abre solo su cuenta.', 'Khi chạy thật, mã đối tác (MTA2027) chỉ mở tài khoản của chính họ.'],
    'erp.picker.travel': ['여행 파트너 (현지여행사)', 'Travel partners (local agencies)', '旅游伙伴（地接社）', '旅行パートナー（現地旅行社）', 'Турпартнёры (местные агентства)', 'Socios de viaje (agencias locales)', 'Đối tác du lịch (công ty địa phương)'],
    'erp.picker.mk': ['MK 쇼핑 셀러', 'MK Shopping sellers', 'MK 购物卖家', 'MKショッピングセラー', 'Продавцы MK Shopping', 'Vendedores MK Shopping', 'Người bán MK Shopping'],
    'erp.picker.note': ['선택하면 그 파트너·셀러의 모객·정산만 보입니다. 언제든 본인 코드로 되돌릴 수 있습니다.', 'Pick one to see only that partner’s bookings and payouts. Switch back with the admin code anytime.', '选择后仅显示该伙伴的招客与结算，可随时用管理员代码切回。', '選ぶとその提携先の集客・精算だけを表示。管理者コードでいつでも戻せます。', 'Покажет только брони и выплаты выбранного партнёра. Вернуться можно по коду администратора.', 'Verá solo los cupos y pagos de ese socio. Vuelva con el código de administrador.', 'Chỉ hiện khách và quyết toán của đối tác đó. Quay lại bằng mã quản trị.'],
    'erp.picker.events': ['행사 {n}개', '{n} events', '{n} 个活动', 'イベント {n}件', 'Событий: {n}', '{n} eventos', '{n} sự kiện'],
    'erp.picker.orders': ['주문 {n}건', '{n} orders', '{n} 笔订单', '注文 {n}件', 'Заказов: {n}', '{n} pedidos', '{n} đơn'],

    'erp.f.all': ['전체', 'All', '全部', 'すべて', 'Все', 'Todos', 'Tất cả'],
    'erp.f.domestic': ['국내', 'Domestic', '国内', '国内', 'По Корее', 'Nacional', 'Nội địa'],
    'erp.f.overseas': ['해외', 'Overseas', '海外', '海外', 'За рубеж', 'Exterior', 'Nước ngoài'],
    'erp.f.region': ['지역·국가', 'Region', '地区·国家', '地域・国', 'Регион', 'Región', 'Khu vực'],
    'erp.f.regionAll': ['전체 지역', 'All regions', '全部地区', '全地域', 'Все регионы', 'Todas las regiones', 'Tất cả khu vực'],
    'erp.f.partner': ['담당 파트너', 'Partner', '负责伙伴', '担当パートナー', 'Партнёр', 'Socio', 'Đối tác'],
    'erp.f.partnerAll': ['전체 파트너', 'All partners', '全部伙伴', '全パートナー', 'Все партнёры', 'Todos los socios', 'Tất cả đối tác'],
    'erp.f.catAll': ['전체', 'All', '全部', 'すべて', 'Все', 'Todos', 'Tất cả'],
    'erp.f.catDomestic': ['국내유통', 'Korea retail', '国内流通', '国内流通', 'Ритейл в Корее', 'Retail Corea', 'Bán lẻ Hàn'],
    'erp.f.catDirect': ['해외직구', 'Direct import', '海外直购', '海外直購入', 'Прямой импорт', 'Compra directa', 'Mua trực tiếp'],
    'erp.f.catTrade': ['수출입', 'Export & import', '进出口', '輸出入', 'Экспорт/импорт', 'Exportación', 'Xuất nhập khẩu'],
    'erp.f.seller': ['셀러', 'Seller', '卖家', 'セラー', 'Продавец', 'Vendedor', 'Người bán'],
    'erp.f.sellerAll': ['전체 셀러', 'All sellers', '全部卖家', '全セラー', 'Все продавцы', 'Todos los vendedores', 'Tất cả người bán'],
    'erp.f.reset': ['초기화', 'Reset', '重置', 'リセット', 'Сброс', 'Restablecer', 'Đặt lại'],
    'erp.f.count': ['{n}건', '{n} items', '{n} 项', '{n}件', '{n} шт.', '{n} reg.', '{n} mục'],

    'erp.k.sales': ['총 매출(계약)', 'Contract sales', '合同销售额', '契約売上', 'Продажи по договорам', 'Ventas contratadas', 'Doanh thu hợp đồng'],
    'erp.k.paid': ['입금액', 'Collected', '已收款', '入金額', 'Поступило', 'Cobrado', 'Đã thu'],
    'erp.k.cost': ['수배지출(원가)', 'Supplier cost', '采购支出（成本）', '手配支出（原価）', 'Затраты на поставщиков', 'Coste proveedor', 'Chi phí nhà cung cấp'],
    'erp.k.due': ['미수금', 'Outstanding', '未收款', '未収金', 'Дебиторка', 'Pendiente de cobro', 'Còn phải thu'],
    'erp.k.profit': ['예상 순이익', 'Expected profit', '预计净利润', '予想純利益', 'Ожидаемая прибыль', 'Beneficio previsto', 'Lợi nhuận dự kiến'],
    'erp.k.comm': ['파트너 커미션', 'Partner commission', '伙伴佣金', 'パートナー報酬', 'Комиссия партнёров', 'Comisión de socios', 'Hoa hồng đối tác'],
    'erp.k.paidRate': ['입금률 {n}%', '{n}% collected', '收款率 {n}%', '入金率 {n}%', 'Оплачено {n}%', '{n}% cobrado', 'Đã thu {n}%'],
    'erp.k.margin': ['마진 {n}%', '{n}% margin', '利润率 {n}%', 'マージン {n}%', 'Маржа {n}%', 'Margen {n}%', 'Biên {n}%'],
    'erp.k.myConf': ['내 모객 확정', 'My confirmed', '我的确认人数', '自分の確定数', 'Мои подтверждённые', 'Mis confirmados', 'Khách đã chốt'],
    'erp.k.myLeft': ['내 잔여석', 'My seats left', '我的余位', '自分の残席', 'Мои свободные места', 'Mis plazas libres', 'Chỗ còn lại'],
    'erp.k.myComm': ['내 커미션(예정)', 'My commission (due)', '我的佣金（预计）', '自分の報酬（予定）', 'Моя комиссия (ожид.)', 'Mi comisión (prevista)', 'Hoa hồng của tôi (dự kiến)'],
    'erp.k.mySettled': ['정산 완료', 'Paid out', '已结算', '精算済み', 'Выплачено', 'Liquidado', 'Đã quyết toán'],
    'erp.k.myEvents': ['내 행사', 'My events', '我的活动', '自分のイベント', 'Мои события', 'Mis eventos', 'Sự kiện của tôi'],
    'erp.k.names': ['{n}명', '{n} pax', '{n} 人', '{n}名', '{n} чел.', '{n} pers.', '{n} khách'],

    'erp.board.title': ['모객 현황판', 'Booking board', '招客看板', '集客ボード', 'Доска броней', 'Tablero de cupos', 'Bảng khách'],
    'erp.board.sub': ['목표 대비 확정·대기·잔여석 · 카드에서 바로 ±1', 'Target vs confirmed, waiting and seats left — ±1 right on the card', '目标对比确认、候补与余位 · 卡片上直接 ±1', '目標に対する確定・キャンセル待ち・残席 · カードで±1', 'Цель, подтверждено, лист ожидания and свободные места — ±1 на карточке', 'Objetivo frente a confirmados, en espera y plazas — ±1 en la tarjeta', 'Mục tiêu, đã chốt, chờ và chỗ trống — ±1 ngay trên thẻ'],
    'erp.board.target': ['목표', 'Target', '目标', '目標', 'Цель', 'Objetivo', 'Mục tiêu'],
    'erp.board.conf': ['확정', 'Confirmed', '确认', '確定', 'Подтв.', 'Confirmado', 'Đã chốt'],
    'erp.board.wait': ['대기', 'Waiting', '候补', 'キャンセル待ち', 'Ожидание', 'En espera', 'Chờ'],
    'erp.board.cancel': ['취소', 'Cancelled', '取消', '取消', 'Отмена', 'Cancelado', 'Đã hủy'],
    'erp.board.left': ['잔여석', 'Seats left', '余位', '残席', 'Свободно', 'Plazas', 'Còn lại'],
    'erp.board.rate': ['모객률 {n}%', '{n}% filled', '招客率 {n}%', '集客率 {n}%', 'Заполнено {n}%', 'Ocupado {n}%', 'Lấp đầy {n}%'],
    'erp.badge.ready': ['출발 확정', 'Departure confirmed', '出发已确认', '出発確定', 'Выезд подтверждён', 'Salida confirmada', 'Đã chốt khởi hành'],
    'erp.badge.collecting': ['모객중', 'Collecting', '招客中', '集客中', 'Набор', 'Captando', 'Đang nhận khách'],
    'erp.room.twin': ['트윈', 'Twin', '双床', 'ツイン', 'Твин', 'Doble twin', 'Twin'],
    'erp.room.double': ['더블', 'Double', '大床', 'ダブル', 'Дабл', 'Doble', 'Double'],
    'erp.room.single': ['싱글', 'Single', '单人间', 'シングル', 'Сингл', 'Individual', 'Single'],
    'erp.room.day': ['당일 · 룸 없음', 'Day trip · no rooms', '当日往返 · 无住宿', '日帰り・ルームなし', '1 день · без ночёвки', 'Un día · sin hotel', 'Trong ngày · không phòng'],
    'erp.room.title': ['룸 배정', 'Rooms', '房间分配', 'ルーム割当', 'Размещение', 'Habitaciones', 'Phân phòng'],
    'erp.ev.add': ['1명 추가', 'Add one', '增加1人', '1名追加', 'Добавить 1', 'Añadir 1', 'Thêm 1'],
    'erp.ev.sub': ['1명 취소', 'Remove one', '减少1人', '1名取消', 'Убрать 1', 'Quitar 1', 'Bớt 1'],
    'erp.ev.detail': ['상세', 'Detail', '详情', '詳細', 'Детали', 'Detalle', 'Chi tiết'],
    'erp.ev.dep': ['출발 {d}', 'Departs {d}', '出发 {d}', '出発 {d}', 'Выезд {d}', 'Salida {d}', 'Khởi hành {d}'],
    'erp.ev.day': ['D-{n}', 'D-{n}', 'D-{n}', 'D-{n}', 'D-{n}', 'D-{n}', 'D-{n}'],
    'erp.ev.today': ['오늘 출발', 'Departs today', '今天出发', '本日出発', 'Выезд сегодня', 'Sale hoy', 'Khởi hành hôm nay'],
    'erp.ev.past': ['출발 완료', 'Departed', '已出发', '出発済み', 'Выехал', 'Salido', 'Đã khởi hành'],
    'erp.ev.commShort': ['내 커미션 {v}', 'My commission {v}', '我的佣金 {v}', '自分の報酬 {v}', 'Моя комиссия {v}', 'Mi comisión {v}', 'Hoa hồng {v}'],
    'erp.ev.paidLine': ['입금 {p} · 미수 {d}', 'Collected {p} · due {d}', '已收 {p} · 未收 {d}', '入金 {p} · 未収 {d}', 'Поступило {p} · долг {d}', 'Cobrado {p} · pendiente {d}', 'Đã thu {p} · còn {d}'],
    'erp.empty': ['조건에 맞는 행사가 없습니다.', 'No events match this filter.', '没有符合条件的活动。', '条件に合うイベントがありません。', 'Нет событий по этому фильтру.', 'No hay eventos con este filtro.', 'Không có sự kiện phù hợp.'],
    'erp.emptyMK': ['조건에 맞는 주문이 없습니다.', 'No orders match this filter.', '没有符合条件的订单。', '条件に合う注文がありません。', 'Нет заказов по этому фильтру.', 'No hay pedidos con este filtro.', 'Không có đơn phù hợp.'],
    'erp.noTravel': ['MK 셀러 계정에는 여행 ERP 장부가 없습니다. 파트너 보기로 전환해 보세요.', 'An MK seller account has no travel ledger. Switch to a travel partner.', 'MK 卖家账户没有旅行 ERP 账本，请切换到旅游伙伴。', 'MKセラーには旅行ERPの台帳がありません。旅行パートナーに切り替えてください。', 'У продавца MK нет книги туров. Переключитесь на турпартнёра.', 'Una cuenta de vendedor MK no tiene libro de viajes. Cambie a socio de viajes.', 'Tài khoản người bán MK không có sổ tour. Chuyển sang đối tác du lịch.'],
    'erp.noMK': ['여행 파트너 계정에는 MK 쇼핑 정산이 없습니다. 셀러 보기로 전환해 보세요.', 'A travel partner has no MK Shopping payouts. Switch to a seller.', '旅游伙伴账户没有 MK 购物结算，请切换到卖家。', '旅行パートナーにはMKショッピング精算がありません。セラーに切り替えてください。', 'У турпартнёра нет выплат MK Shopping. Переключитесь на продавца.', 'Un socio de viajes no tiene liquidaciones MK. Cambie a vendedor.', 'Đối tác du lịch không có quyết toán MK. Chuyển sang người bán.'],

    'erp.tv.dash': ['월별 예약현황', 'Bookings by month', '按月预订', '月別予約状況', 'Брони по месяцам', 'Reservas por mes', 'Đặt chỗ theo tháng'],
    'erp.tv.board': ['행사·모객 현황판', 'Event board', '活动看板', 'イベントボード', 'Доска событий', 'Tablero de eventos', 'Bảng sự kiện'],
    'erp.dash.title': ['월별 · 날짜별 · 국가·지역별 예약현황', 'Bookings by month, date, country and region', '按月份、日期、国家与地区查看预订', '月別・日付別・国・地域別の予約状況', 'Брони по месяцам, датам, странам и регионам', 'Reservas por mes, fecha, país y región', 'Đặt chỗ theo tháng, ngày, quốc gia, khu vực'],
    'erp.dash.sub': ['최고 관리자 전사 통합 뷰 — 월을 고르면 국가·지역별 모객·확정·매출이 한눈에 들어옵니다.', 'HQ company-wide view — pick a month and see bookings, confirmed departures and sales by country and region at a glance.', '总部全公司视图：选择月份即可一目了然地查看各国与各地区的招客、确认出团与销售额。', '本部・全社統合ビュー。月を選ぶと国・地域別の集客・確定・売上が一目で分かります。', 'Сводный вид HQ: выберите месяц и увидите брони, подтверждённые выезды и продажи по странам и регионам.', 'Vista central de toda la empresa: elige un mes y verás cupos, salidas confirmadas y ventas por país y región.', 'Chế độ tổng hợp HQ: chọn tháng để xem khách, chuyến đã chốt và doanh thu theo quốc gia, khu vực.'],
    'erp.dash.subPartner': ['내 담당 행사의 월별·국가·지역 예약현황만 표시됩니다. 전사 통합 매출·마진은 보이지 않습니다.', 'Only your own events appear, by month, country and region. Company-wide sales and margins stay hidden.', '仅显示本人负责活动的月度、国家与地区预订，全公司销售额与毛利不可见。', 'ご担当イベントの月別・国・地域別の予約状況のみ表示され、全社の売上・マージンは表示されません。', 'Показаны только ваши события по месяцам, странам и регионам. Общие продажи и маржа скрыты.', 'Solo aparecen tus eventos por mes, país y región. Las ventas y márgenes de toda la empresa quedan ocultos.', 'Chỉ hiện sự kiện của bạn theo tháng, quốc gia, khu vực. Doanh thu và biên toàn công ty được ẩn.'],
    'erp.dash.admin': ['🔐 최고 관리자 전용 · 전사 통합', '🔐 Company-wide · HQ admin', '🔐 仅最高管理员 · 全公司', '🔐 最高管理者専用・全社', '🔐 Только HQ-администратор · вся компания', '🔐 Solo administrador central · toda la empresa', '🔐 Chỉ quản trị cấp cao · toàn công ty'],
    'erp.dash.partner': ['👤 {name} 담당 행사만', '👤 {name} — own events only', '👤 仅 {name} 负责的活动', '👤 {name} 担当イベントのみ', '👤 Только события {name}', '👤 Solo eventos de {name}', '👤 Chỉ sự kiện của {name}'],
    'erp.dash.lock': ['전사 통합 매출·마진과 타 파트너 실적은 최고 관리자 보기에서만 표시됩니다.', 'Company-wide sales, margins and other partners are shown only in the HQ admin view.', '全公司销售额、毛利与其他伙伴业绩仅在最高管理员视图中显示。', '全社の売上・マージン・他パートナー実績は最高管理者表示でのみ表示されます。', 'Общие продажи, маржа и другие партнёры видны только в режиме HQ-администратора.', 'Las ventas globales, márgenes y otros socios solo se ven en la vista de administrador central.', 'Doanh thu, biên và đối tác khác chỉ hiển thị ở chế độ quản trị cấp cao.'],
    'erp.mo.all': ['전체 기간', 'All months', '全部月份', '全期間', 'Все месяцы', 'Todos los meses', 'Tất cả tháng'],
    'erp.mo.prev': ['이전 달', 'Previous month', '上个月', '前月', 'Предыдущий месяц', 'Mes anterior', 'Tháng trước'],
    'erp.mo.next': ['다음 달', 'Next month', '下个月', '翌月', 'Следующий месяц', 'Mes siguiente', 'Tháng sau'],
    'erp.cty.all': ['전체 국가', 'All countries', '全部国家', 'すべての国', 'Все страны', 'Todos los países', 'Tất cả quốc gia'],
    'erp.cty.title': ['국가별 집계', 'By country', '按国家汇总', '国別集計', 'По странам', 'Por país', 'Theo quốc gia'],
    'erp.cty.hint': ['국가를 누르면 그 나라의 지역별 집계와 날짜별 예약만 보입니다.', 'Tap a country to see only its regions and dates.', '点击国家即可只看该国的地区汇总与日期预订。', '国を選ぶとその国の地域別集計と日付別予約だけを表示します。', 'Нажмите страну — останутся только её регионы и даты.', 'Toca un país para ver solo sus regiones y fechas.', 'Nhấn quốc gia để chỉ xem khu vực và ngày của nước đó.'],
    'erp.rg.title': ['지역별 집계', 'By region', '按地区汇总', '地域別集計', 'По регионам', 'Por región', 'Theo khu vực'],
    'erp.dl.title': ['날짜별 예약현황', 'Bookings by date', '按日期预订', '日付別予約状況', 'Брони по датам', 'Reservas por fecha', 'Đặt chỗ theo ngày'],
    'erp.dl.sub': ['출발일 오름차순 · 행을 누르면 모객·입출금 상세', 'Earliest departure first · tap a row for bookings and cash', '按出发日期排序 · 点击行查看招客与收支', '出発日順 · 行をタップで集客・入出金の詳細', 'По дате выезда · нажмите строку для деталей', 'Por fecha de salida · toca una fila para ver el detalle', 'Theo ngày khởi hành · nhấn dòng để xem chi tiết'],
    'erp.c.date': ['날짜', 'Date', '日期', '日付', 'Дата', 'Fecha', 'Ngày'],
    'erp.c.country': ['국가', 'Country', '国家', '国', 'Страна', 'País', 'Quốc gia'],
    'erp.c.region': ['지역', 'Region', '地区', '地域', 'Регион', 'Región', 'Khu vực'],
    'erp.c.product': ['상품', 'Product', '商品', '商品', 'Продукт', 'Producto', 'Sản phẩm'],
    'erp.c.partner': ['담당', 'Partner', '负责伙伴', '担当', 'Партнёр', 'Socio', 'Đối tác'],
    'erp.c.pax': ['모객/정원', 'Booked/Capacity', '招客/定员', '集客/定員', 'Брони/мест', 'Cupos/plazas', 'Khách/chỗ'],
    'erp.c.fill': ['달성률', 'Fill', '达成率', '達成率', 'Заполн.', 'Ocupación', 'Lấp đầy'],
    'erp.c.state': ['상태', 'Status', '状态', '状態', 'Статус', 'Estado', 'Trạng thái'],
    'erp.c.book': ['예약', 'Bookings', '预订', '予約', 'Брони', 'Reservas', 'Đặt chỗ'],
    'erp.c.sales': ['예상 매출', 'Expected sales', '预计销售额', '予想売上', 'Ожид. продажи', 'Ventas previstas', 'Doanh thu dự kiến'],
    'erp.c.profit': ['예상 마진', 'Expected margin', '预计毛利', '予想マージン', 'Ожид. маржа', 'Margen previsto', 'Biên dự kiến'],
    'erp.c.comm': ['내 커미션', 'My commission', '我的佣金', '自分の報酬', 'Моя комиссия', 'Mi comisión', 'Hoa hồng của tôi'],
    'erp.a.events': ['행사', 'Events', '活动', 'イベント', 'События', 'Eventos', 'Sự kiện'],
    'erp.a.conf': ['모객', 'Booked', '招客', '集客', 'Брони', 'Cupos', 'Khách'],
    'erp.a.target': ['정원', 'Capacity', '定员', '定員', 'Мест', 'Plazas', 'Chỗ'],
    'erp.a.ready': ['출발확정', 'Confirmed', '出团确认', '出発確定', 'Выезд подтв.', 'Salidas conf.', 'Đã chốt'],
    'erp.a.wait': ['대기', 'Waiting', '候补', 'キャンセル待ち', 'Ожидание', 'En espera', 'Chờ'],
    'erp.a.comm': ['예상 커미션', 'Expected commission', '预计佣金', '予想報酬', 'Ожид. комиссия', 'Comisión prevista', 'Hoa hồng dự kiến'],
    'erp.a.book': ['예약 건', 'Bookings', '预订笔数', '予約件数', 'Брони', 'Reservas', 'Số đặt chỗ'],
    'erp.a.profit': ['예상 순이익', 'Expected profit', '预计净利润', '予想純利益', 'Ожид. прибыль', 'Beneficio previsto', 'Lợi nhuận dự kiến'],
    'erp.dash.empty': ['이 달에는 등록된 행사가 없습니다.', 'No events in this month.', '本月没有登记的活动。', 'この月に登録されたイベントはありません。', 'В этом месяце событий нет.', 'No hay eventos este mes.', 'Tháng này chưa có sự kiện.'],
    'erp.dash.none': ['이 조건에 맞는 행사가 없습니다.', 'No events match this filter.', '没有符合条件的活动。', '条件に合うイベントがありません。', 'Нет событий по этому фильтру.', 'No hay eventos con este filtro.', 'Không có sự kiện phù hợp.'],

    'erp.set.title': ['파트너 커미션 정산', 'Partner commission', '伙伴佣金结算', 'パートナー報酬精算', 'Комиссия партнёров', 'Comisión de socios', 'Hoa hồng đối tác'],
    'erp.set.sub': ['마진 3~5% 기준 · 본사 승인 후 지급', '3–5% margin · paid after HQ approval', '按毛利 3~5% · 总部批准后支付', 'マージン3〜5%基準 · 本部承認後に支払', 'Маржа 3–5% · выплата после утверждения HQ', 'Margen 3–5% · pago tras aprobación', 'Biên 3–5% · chi sau khi HQ duyệt'],
    'erp.set.mine': ['내 정산 내역', 'My payouts', '我的结算明细', '自分の精算明細', 'Мои выплаты', 'Mis liquidaciones', 'Quyết toán của tôi'],
    'erp.set.partner': ['파트너', 'Partner', '伙伴', 'パートナー', 'Партнёр', 'Socio', 'Đối tác'],
    'erp.set.event': ['행사', 'Event', '活动', 'イベント', 'Событие', 'Evento', 'Sự kiện'],
    'erp.set.rate': ['커미션율', 'Rate', '佣金率', '報酬率', 'Ставка', 'Tasa', 'Tỷ lệ'],
    'erp.set.amount': ['커미션', 'Commission', '佣金', '報酬', 'Комиссия', 'Comisión', 'Hoa hồng'],
    'erp.set.status': ['상태', 'Status', '状态', '状態', 'Статус', 'Estado', 'Trạng thái'],
    'erp.set.wait': ['정산 예정', 'Scheduled', '待结算', '精算予定', 'К выплате', 'Pendiente', 'Chờ quyết toán'],
    'erp.set.approved': ['승인 완료', 'Approved', '已批准', '承認済み', 'Утверждено', 'Aprobado', 'Đã duyệt'],
    'erp.set.approve': ['정산 승인', 'Approve', '批准结算', '精算承認', 'Утвердить', 'Aprobar', 'Duyệt'],
    'erp.set.toast': ['정산을 승인했습니다.', 'Payout approved.', '结算已批准。', '精算を承認しました。', 'Выплата утверждена.', 'Liquidación aprobada.', 'Đã duyệt quyết toán.'],

    'erp.mk.orders': ['총 주문', 'Orders', '总订单', '総注文', 'Заказы', 'Pedidos', 'Tổng đơn'],
    'erp.mk.gmv': ['결제금액', 'Paid amount', '付款金额', '決済金額', 'Оплачено', 'Importe pagado', 'Số tiền thanh toán'],
    'erp.mk.fee': ['판매 수수료', 'Sales fee', '销售手续费', '販売手数料', 'Комиссия с продаж', 'Comisión de venta', 'Phí bán hàng'],
    'erp.mk.pending': ['정산 예정액', 'Scheduled payout', '待结算金额', '精算予定額', 'К выплате', 'Liquidación prevista', 'Tiền chờ quyết toán'],
    'erp.mk.pendingSub': ['구매확정 +3일 기준', 'confirmed +3 days', '确认收货 +3天', '購入確定 +3日', 'подтверждение +3 дня', 'confirmado +3 días', 'xác nhận +3 ngày'],
    'erp.mk.ready': ['정산 가능', 'Ready to pay', '可结算', '精算可能', 'Можно выплачивать', 'Listo para pagar', 'Có thể trả'],
    'erp.mk.settled': ['정산 완료', 'Paid out', '已结算', '精算済み', 'Выплачено', 'Liquidado', 'Đã trả'],
    'erp.mk.table': ['주문·정산 현황', 'Orders & settlement', '订单与结算', '注文・精算状況', 'Заказы и расчёты', 'Pedidos y liquidación', 'Đơn hàng & quyết toán'],
    'erp.mk.tableSub': ['상품·셀러별 주문 · 구매확정 +3일 뒤 정산 · 수수료 6~8%', 'Orders by product and seller · payout 3 days after confirmation · 6–8% fee', '按商品·卖家订单 · 确认收货 +3天结算 · 手续费 6~8%', '商品・セラー別注文 · 購入確定+3日後に精算 · 手数料6〜8%', 'Заказы по товарам и продавцам · выплата через 3 дня после подтверждения · 6–8%', 'Pedidos por producto y vendedor · pago 3 días tras confirmar · 6–8%', 'Đơn theo sản phẩm, người bán · trả sau xác nhận 3 ngày · phí 6–8%'],
    'erp.mk.no': ['주문번호', 'Order', '订单号', '注文番号', 'Заказ', 'Pedido', 'Mã đơn'],
    'erp.mk.product': ['상품', 'Product', '商品', '商品', 'Товар', 'Producto', 'Sản phẩm'],
    'erp.mk.seller': ['셀러', 'Seller', '卖家', 'セラー', 'Продавец', 'Vendedor', 'Người bán'],
    'erp.mk.cat': ['구분', 'Type', '类别', '区分', 'Тип', 'Tipo', 'Loại'],
    'erp.mk.paidAt': ['결제일', 'Paid on', '付款日', '決済日', 'Дата оплаты', 'Fecha de pago', 'Ngày thanh toán'],
    'erp.mk.amount': ['결제금액', 'Amount', '付款金额', '決済額', 'Сумма', 'Importe', 'Số tiền'],
    'erp.mk.rate': ['수수료율', 'Fee %', '费率', '手数料率', 'Ставка', '% comisión', 'Phí %'],
    'erp.mk.feeAmt': ['수수료', 'Fee', '手续费', '手数料', 'Комиссия', 'Comisión', 'Phí'],
    'erp.mk.net': ['정산액', 'Net payout', '结算额', '精算額', 'К выплате', 'A liquidar', 'Tiền nhận'],
    'erp.mk.ship': ['배송상태', 'Delivery', '配送状态', '配送状況', 'Доставка', 'Entrega', 'Giao hàng'],
    'erp.mk.settle': ['정산', 'Payout', '结算', '精算', 'Выплата', 'Liquidación', 'Quyết toán'],
    'erp.mk.action': ['처리', 'Action', '处理', '操作', 'Действие', 'Acción', 'Xử lý'],
    'erp.mk.due': ['{d} 정산', 'Payout {d}', '{d} 结算', '{d} 精算', 'Выплата {d}', 'Pago {d}', 'Trả {d}'],
    'erp.mk.dday': ['D-{n}', 'D-{n}', 'D-{n}', 'D-{n}', 'D-{n}', 'D-{n}', 'D-{n}'],
    'erp.mk.nextShip': ['배송중으로', 'Mark shipped', '改为配送中', '配送中にする', 'В доставку', 'Marcar enviado', 'Chuyển đang giao'],
    'erp.mk.nextConf': ['구매확정', 'Confirm receipt', '确认收货', '購入確定', 'Подтвердить', 'Confirmar', 'Xác nhận'],
    'erp.mk.approve': ['정산 승인', 'Approve payout', '批准结算', '精算承認', 'Утвердить', 'Aprobar pago', 'Duyệt trả'],
    'erp.mk.sellers': ['셀러별 정산 요약', 'Payout by seller', '按卖家结算汇总', 'セラー別精算', 'Выплаты по продавцам', 'Liquidación por vendedor', 'Quyết toán theo người bán'],
    'erp.mk.products': ['상품별 판매·정산', 'Sales & payout by product', '按商品销售与结算', '商品別の販売・精算', 'Продажи и выплаты по товарам', 'Ventas y liquidación por producto', 'Bán hàng & quyết toán theo sản phẩm'],
    'erp.mk.sumOrders': ['주문', 'Orders', '订单', '注文', 'Заказы', 'Pedidos', 'Đơn'],
    'erp.mk.sumGmv': ['결제금액', 'Paid', '付款额', '決済額', 'Оплачено', 'Pagado', 'Đã trả'],
    'erp.mk.sumFee': ['수수료', 'Fee', '手续费', '手数料', 'Комиссия', 'Comisión', 'Phí'],
    'erp.mk.sumPending': ['정산 예정', 'Scheduled', '待结算', '精算予定', 'К выплате', 'Pendiente', 'Chờ trả'],
    'erp.mk.sumReady': ['정산 가능', 'Ready', '可结算', '精算可能', 'Можно платить', 'Disponible', 'Có thể trả'],
    'erp.mk.sumSettled': ['정산 완료', 'Paid', '已结算', '精算済み', 'Выплачено', 'Liquidado', 'Đã trả'],
    'erp.st.paid': ['결제완료', 'Paid', '已付款', '決済完了', 'Оплачен', 'Pagado', 'Đã thanh toán'],
    'erp.st.ship': ['배송중', 'Shipping', '配送中', '配送中', 'В доставке', 'Enviando', 'Đang giao'],
    'erp.st.conf': ['구매확정', 'Confirmed', '已确认收货', '購入確定', 'Подтверждён', 'Confirmado', 'Đã xác nhận'],
    'erp.mk.toast': ['배송 상태를 바꿨습니다.', 'Delivery status updated.', '配送状态已更新。', '配送状況を変更しました。', 'Статус доставки обновлён.', 'Estado de entrega actualizado.', 'Đã cập nhật trạng thái giao hàng.'],
    'erp.mk.toastSettled': ['셀러 정산을 승인했습니다.', 'Seller payout approved.', '卖家结算已批准。', 'セラー精算を承認しました。', 'Выплата продавцу утверждена.', 'Liquidación del vendedor aprobada.', 'Đã duyệt quyết toán người bán.'],

    'erp.md.title': ['행사 상세 · 모객·입출금', 'Event detail · bookings & cash', '活动详情 · 招客与收支', 'イベント詳細 · 集客・入出金', 'Событие · брони и платежи', 'Evento · cupos y caja', 'Chi tiết · khách & thu chi'],
    'erp.md.people': ['모객 인원', 'Bookings', '招客人数', '集客人数', 'Брони', 'Cupos', 'Khách'],
    'erp.md.money': ['입출금 · 마진', 'Cash flow & margin', '收支与毛利', '入出金・マージン', 'Платежи и маржа', 'Caja y margen', 'Thu chi & biên'],
    'erp.md.price': ['1인 판매가', 'Price / person', '人均售价', '1名販売価格', 'Цена за чел.', 'Precio por persona', 'Giá mỗi khách'],
    'erp.md.paid': ['입금액', 'Collected', '已收款', '入金額', 'Поступило', 'Cobrado', 'Đã thu'],
    'erp.md.cost': ['수배지출', 'Supplier cost', '采购支出', '手配支出', 'Затраты', 'Coste', 'Chi phí'],
    'erp.md.rate': ['파트너 커미션율(%)', 'Partner rate (%)', '伙伴佣金率(%)', 'パートナー報酬率(%)', 'Ставка партнёра (%)', 'Tasa socio (%)', 'Tỷ lệ đối tác (%)'],
    'erp.md.sales': ['계약 매출', 'Contract sales', '合同销售额', '契約売上', 'Продажи', 'Ventas', 'Doanh thu'],
    'erp.md.due': ['미수금', 'Outstanding', '未收款', '未収金', 'Долг', 'Pendiente', 'Còn thu'],
    'erp.md.comm': ['파트너 커미션', 'Commission', '伙伴佣金', 'パートナー報酬', 'Комиссия', 'Comisión', 'Hoa hồng'],
    'erp.md.profit': ['예상 순이익', 'Expected profit', '预计净利润', '予想純利益', 'Прибыль', 'Beneficio', 'Lợi nhuận'],
    'erp.md.ready': ['출발 확정으로 표시', 'Mark departure confirmed', '标记为出发确认', '出発確定にする', 'Подтвердить выезд', 'Marcar salida confirmada', 'Đánh dấu đã chốt'],
    'erp.md.save': ['저장', 'Save', '保存', '保存', 'Сохранить', 'Guardar', 'Lưu'],
    'erp.md.cancel': ['닫기', 'Close', '关闭', '閉じる', 'Закрыть', 'Cerrar', 'Đóng'],
    'erp.md.saved': ['저장했습니다.', 'Saved.', '已保存。', '保存しました。', 'Сохранено.', 'Guardado.', 'Đã lưu.'],
    'erp.md.memo': ['메모', 'Note', '备注', 'メモ', 'Заметка', 'Nota', 'Ghi chú'],
    'erp.md.memoPh': ['예: 45인승 버스 1대 · 가이드 김○○', 'e.g. one 45-seat coach · guide Kim', '例：45座大巴1台 · 导游金○○', '例：45人乗りバス1台・ガイド金○○', 'Напр.: автобус на 45 мест · гид Ким', 'Ej.: autobús de 45 plazas · guía Kim', 'VD: xe 45 chỗ · HDV Kim'],
    'erp.md.auto': ['트윈은 확정 인원에서 자동 계산됩니다.', 'Twin rooms are derived from the confirmed pax.', '双床房按确认人数自动计算。', 'ツインは確定人数から自動計算されます。', 'Твины считаются из подтверждённых гостей.', 'Las twins se calculan con los confirmados.', 'Phòng twin tự tính theo số khách đã chốt.'],
    'erp.md.hidden': ['본사 원가·순이익은 파트너 화면에 표시되지 않습니다.', 'HQ cost and profit are never shown to partners.', '总部成本与利润不会显示给伙伴。', '本部の原価・利益はパートナー画面に出ません。', 'Себестоимость и прибыль не показываются партнёрам.', 'El coste y beneficio no se muestran a los socios.', 'Giá vốn, lợi nhuận không hiện cho đối tác.'],
    'erp.toast.saved': ['저장했습니다. 이 기기에 반영됩니다.', 'Saved on this device.', '已保存到本机。', 'この端末に保存しました。', 'Сохранено на этом устройстве.', 'Guardado en este dispositivo.', 'Đã lưu trên thiết bị này.'],
    'erp.toast.partner': ['데모 파트너 보기로 전환했습니다.', 'Switched to the demo partner view.', '已切换到演示伙伴视图。', 'デモパートナー表示に切り替えました。', 'Переключено на демо-партнёра.', 'Cambiado a la vista de socio demo.', 'Đã chuyển sang đối tác demo.'],
    'erp.toast.admin': ['본사 관리자 보기로 전환했습니다.', 'Switched to the HQ admin view.', '已切换到总部管理员视图。', '本部管理者表示に切り替えました。', 'Переключено на админа HQ.', 'Cambiado a administrador central.', 'Đã chuyển sang quản trị HQ.'],
    'erp.foot': ['시연용 데모입니다. 실제 정산·입금은 담당자가 확정합니다. 저장은 이 브라우저(localStorage)에 남습니다.', 'Demo only. Real payouts and receipts are confirmed by staff. Data stays in this browser (localStorage).', '仅为演示。实际结算与收款由负责人确认，数据保存在本浏览器。', 'デモです。実際の精算・入金は担当者が確定します。保存はこのブラウザ（localStorage）です。', 'Демо. Реальные расчёты подтверждает сотрудник. Данные хранятся в этом браузере (localStorage).', 'Solo demo. Los pagos y cobros reales los confirma el equipo. Los datos quedan en este navegador.', 'Chỉ là demo. Nhân viên xác nhận thanh toán thật. Dữ liệu lưu trong trình duyệt này.'],
    'erp.reset': ['데모 데이터 초기화', 'Reset demo data', '重置演示数据', 'デモデータ初期化', 'Сбросить демо-данные', 'Restablecer datos demo', 'Đặt lại dữ liệu demo'],
    'erp.reset.confirm': ['저장된 시연 데이터를 처음 상태로 되돌릴까요?', 'Reset the saved demo data to its first state?', '将已保存的演示数据恢复到初始状态？', '保存したデモデータを初期状態に戻しますか？', 'Вернуть сохранённые демо-данные в исходное состояние?', '¿Restablecer los datos demo guardados al estado inicial?', 'Đặt lại dữ liệu demo đã lưu về trạng thái ban đầu?'],
    'erp.reset.done': ['데모 데이터를 처음 상태로 되돌렸습니다.', 'Demo data reset to its first state.', '演示数据已恢复到初始状态。', 'デモデータを初期状態に戻しました。', 'Демо-данные сброшены.', 'Datos demo restablecidos.', 'Đã đặt lại dữ liệu demo.'],

    'erp.ev.namhae': ['남해 2박3일', 'Namhae 3D2N', '南海 3天2晚', '南海 2泊3日', 'Намхэ 3д/2н', 'Namhae 3D2N', 'Namhae 3N2Đ'],
    'erp.ev.yeosu': ['여수 2박3일', 'Yeosu 3D2N', '丽水 3天2晚', '麗水 2泊3日', 'Йосу 3д/2н', 'Yeosu 3D2N', 'Yeosu 3N2Đ'],
    'erp.ev.gyeongju': ['경주 2박3일', 'Gyeongju 3D2N', '庆州 3天2晚', '慶州 2泊3日', 'Кёнджу 3д/2н', 'Gyeongju 3D2N', 'Gyeongju 3N2Đ'],
    'erp.ev.jeju': ['제주 2박3일', 'Jeju 3D2N', '济州 3天2晚', '済州 2泊3日', 'Чеджу 3д/2н', 'Jeju 3D2N', 'Jeju 3N2Đ'],
    'erp.ev.seoul': ['서울 당일 인센티브', 'Seoul Day Incentive', '首尔一日激励游', 'ソウル日帰りインセンティブ', 'Сеул, 1 день (инсентив)', 'Seúl 1 día (incentivo)', 'Seoul 1 ngày (incentive)'],
    'erp.ev.kyushu': ['규슈 3일', 'Kyushu 3D', '九州 3天', '九州 3日', 'Кюсю 3 дня', 'Kyushu 3D', 'Kyushu 3 ngày'],
    'erp.ev.sapa': ['사파 4일', 'Sapa 4D', '沙巴 4天', 'サパ 4日', 'Сапа 4 дня', 'Sapa 4D', 'Sapa 4 ngày'],
    'erp.ev.shanghai': ['상해 2박3일', 'Shanghai 3D2N', '上海 3天2晚', '上海 2泊3日', 'Шанхай 3д/2н', 'Shanghái 3D2N', 'Thượng Hải 3N2Đ'],
    'erp.ev.hk': ['홍콩·마카오 4박6일', 'Hong Kong · Macau 6D5N', '香港·澳门 6天5晚', '香港・マカオ 5泊6日', 'Гонконг и Макао 6д/5н', 'Hong Kong y Macao 6D5N', 'Hong Kong · Macau 5N6Đ'],
    'erp.ev.danang': ['다낭 3박4일', 'Da Nang 4D3N', '岘港 4天3晚', 'ダナン 3泊4日', 'Дананг 4д/3н', 'Da Nang 4D3N', 'Đà Nẵng 3N4Đ'],

    'erp.rg.gyeongnam': ['경상남도', 'Gyeongnam', '庆尚南道', '慶尚南道', 'Кённам', 'Gyeongnam', 'Gyeongnam'],
    'erp.rg.jeonnam': ['전라남도', 'Jeonnam', '全罗南道', '全羅南道', 'Чолланам', 'Jeonnam', 'Jeonnam'],
    'erp.rg.gyeongbuk': ['경상북도', 'Gyeongbuk', '庆尚北道', '慶尚北道', 'Кёнбук', 'Gyeongbuk', 'Gyeongbuk'],
    'erp.rg.jeju': ['제주', 'Jeju', '济州', '済州', 'Чеджу', 'Jeju', 'Jeju'],
    'erp.rg.seoul': ['서울', 'Seoul', '首尔', 'ソウル', 'Сеул', 'Seúl', 'Seoul'],
    'erp.rg.fukuoka': ['후쿠오카', 'Fukuoka', '福冈', '福岡', 'Фукуока', 'Fukuoka', 'Fukuoka'],
    'erp.rg.sapa': ['사파', 'Sapa', '沙巴', 'サパ', 'Сапа', 'Sapa', 'Sapa'],
    'erp.rg.shanghai': ['상해', 'Shanghai', '上海', '上海', 'Шанхай', 'Shanghái', 'Thượng Hải'],
    'erp.rg.hk': ['홍콩·마카오', 'Hong Kong · Macau', '香港·澳门', '香港・マカオ', 'Гонконг и Макао', 'Hong Kong y Macao', 'Hong Kong · Macau'],
    'erp.rg.danang': ['다낭', 'Da Nang', '岘港', 'ダナン', 'Дананг', 'Da Nang', 'Đà Nẵng'],

    'erp.ct.kr': ['대한민국', 'Korea', '韩国', '韓国', 'Корея', 'Corea', 'Hàn Quốc'],
    'erp.ct.jp': ['일본', 'Japan', '日本', '日本', 'Япония', 'Japón', 'Nhật Bản'],
    'erp.ct.vn': ['베트남', 'Vietnam', '越南', 'ベトナム', 'Вьетнам', 'Vietnam', 'Việt Nam'],
    'erp.ct.cn': ['중국', 'China', '中国', '中国', 'Китай', 'China', 'Trung Quốc'],
    'erp.ct.hk': ['홍콩', 'Hong Kong', '香港', '香港', 'Гонконг', 'Hong Kong', 'Hong Kong'],

    'erp.pt.namhae': ['남해관광개발', 'Namhae Tourism Dev.', '南海观光开发', '南海観光開発', 'Namhae Tourism', 'Namhae Tourism', 'Namhae Tourism'],
    'erp.pt.yeosu': ['여수블루투어', 'Yeosu Blue Tour', '丽水蓝色之旅', '麗水ブルーツアー', 'Yeosu Blue Tour', 'Yeosu Blue Tour', 'Yeosu Blue Tour'],
    'erp.pt.gyeongju': ['경주한옥투어', 'Gyeongju Hanok Tour', '庆州韩屋游', '慶州韓屋ツアー', 'Gyeongju Hanok', 'Gyeongju Hanok', 'Gyeongju Hanok'],
    'erp.pt.jeju': ['제주오션투어', 'Jeju Ocean Tour', '济州海洋游', '済州オーシャンツアー', 'Jeju Ocean', 'Jeju Ocean', 'Jeju Ocean'],
    'erp.pt.kyushu': ['규슈 에코트래블', 'Kyushu Eco Travel', '九州生态旅游', '九州エコトラベル', 'Kyushu Eco', 'Kyushu Eco', 'Kyushu Eco'],
    'erp.pt.sapa': ['사파노이 트래블', 'Sapa Noi Travel', '沙巴诺伊旅游', 'サパノイトラベル', 'Sapa Noi', 'Sapa Noi', 'Sapa Noi'],
    'erp.pt.shanghai': ['상해금강여행사', 'Shanghai Geumgang', '上海金刚旅行社', '上海金剛旅行社', 'Shanghai Geumgang', 'Shanghai Geumgang', 'Shanghai Geumgang'],
    'erp.pt.hk': ['홍콩골든투어', 'HK Golden Tour', '香港金旅', '香港ゴールデンツアー', 'HK Golden', 'HK Golden', 'HK Golden'],
    'erp.pt.danang': ['다낭선라이즈', 'Da Nang Sunrise', '岘港日出', 'ダナンサンライズ', 'Da Nang Sunrise', 'Da Nang Sunrise', 'Da Nang Sunrise'],
    'erp.pt.kyushuTravel': ['규슈 에코트래블', 'Kyushu Eco Travel', '九州生态旅游', '九州エコトラベル', 'Kyushu Eco', 'Kyushu Eco', 'Kyushu Eco'],

    'erp.ct.th': ['태국', 'Thailand', '泰国', 'タイ', 'Таиланд', 'Tailandia', 'Thái Lan'],
    'erp.ct.tw': ['대만', 'Taiwan', '台湾', '台湾', 'Тайвань', 'Taiwán', 'Đài Loan'],
    'erp.ct.eu': ['유럽', 'Europe', '欧洲', 'ヨーロッパ', 'Европа', 'Europa', 'Châu Âu'],

    'erp.rg.okinawa': ['오키나와', 'Okinawa', '冲绳', '沖縄', 'Окинава', 'Okinawa', 'Okinawa'],
    'erp.rg.guizhou': ['구이저우', 'Guizhou', '贵州', '貴州', 'Гуйчжоу', 'Guizhou', 'Quý Châu'],
    'erp.rg.zhangjiajie': ['장가계', 'Zhangjiajie', '张家界', '張家界', 'Чжанцзяцзе', 'Zhangjiajie', 'Trương Gia Giới'],
    'erp.rg.hanoi': ['하노이', 'Hanoi', '河内', 'ハノイ', 'Ханой', 'Hanói', 'Hà Nội'],
    'erp.rg.bangkok': ['방콕', 'Bangkok', '曼谷', 'バンコク', 'Бангкок', 'Bangkok', 'Bangkok'],
    'erp.rg.taipei': ['타이베이', 'Taipei', '台北', '台北', 'Тайбэй', 'Taipéi', 'Đài Bắc'],
    'erp.rg.kaohsiung': ['가오슝', 'Kaohsiung', '高雄', '高雄', 'Гаосюн', 'Kaohsiung', 'Cao Hùng'],
    'erp.rg.paris': ['파리', 'Paris', '巴黎', 'パリ', 'Париж', 'París', 'Paris'],

    'erp.ev.guizhou': ['구이저우 4박5일', 'Guizhou 5D4N', '贵州 5天4晚', '貴州 4泊5日', 'Гуйчжоу 5д/4н', 'Guizhou 5D4N', 'Quý Châu 4N5Đ'],
    'erp.ev.okinawa': ['오키나와 2박3일', 'Okinawa 3D2N', '冲绳 3天2晚', '沖縄 2泊3日', 'Окинава 3д/2н', 'Okinawa 3D2N', 'Okinawa 3N2Đ'],
    'erp.ev.hanoi': ['하노이 3박4일', 'Hanoi 4D3N', '河内 4天3晚', 'ハノイ 3泊4日', 'Ханой 4д/3н', 'Hanói 4D3N', 'Hà Nội 3N4Đ'],
    'erp.ev.bangkok': ['방콕 3박4일', 'Bangkok 4D3N', '曼谷 4天3晚', 'バンコク 3泊4日', 'Бангкок 4д/3н', 'Bangkok 4D3N', 'Bangkok 3N4Đ'],
    'erp.ev.taipei': ['타이베이 2박3일', 'Taipei 3D2N', '台北 3天2晚', '台北 2泊3日', 'Тайбэй 3д/2н', 'Taipéi 3D2N', 'Đài Bắc 3N2Đ'],
    'erp.ev.kaohsiung': ['가오슝 2박3일', 'Kaohsiung 3D2N', '高雄 3天2晚', '高雄 2泊3日', 'Гаосюн 3д/2н', 'Kaohsiung 3D2N', 'Cao Hùng 3N2Đ'],
    'erp.ev.zhangjiajie': ['장가계 4박5일', 'Zhangjiajie 5D4N', '张家界 5天4晚', '張家界 4泊5日', 'Чжанцзяцзе 5д/4н', 'Zhangjiajie 5D4N', 'Trương Gia Giới 4N5Đ'],
    'erp.ev.paris': ['파리·서유럽 6박7일', 'Paris & West Europe 7D6N', '巴黎·西欧 7天6晚', 'パリ・西欧 6泊7日', 'Париж и Западная Европа 7д/6н', 'París y Europa Occidental 7D6N', 'Paris & Tây Âu 6N7Đ'],
    'erp.ev.fukuokaGolf': ['후쿠오카 골프 2박3일', 'Fukuoka Golf 3D2N', '福冈高尔夫 3天2晚', '福岡ゴルフ 2泊3日', 'Гольф Фукуока 3д/2н', 'Golf Fukuoka 3D2N', 'Golf Fukuoka 3N2Đ'],
    'erp.ev.jejuSpring': ['제주 봄맞이 2박3일', 'Jeju Spring 3D2N', '济州春季 3天2晚', '済州スプリング 2泊3日', 'Чеджу весной 3д/2н', 'Jeju primavera 3D2N', 'Jeju mùa xuân 3N2Đ'],

    'erp.pt.guizhou': ['구이저우 산수여행', 'Guizhou Shanshui', '贵州山水旅游', '貴州山水旅行', 'Guizhou Shanshui', 'Guizhou Shanshui', 'Guizhou Shanshui'],
    'erp.pt.okinawa': ['오키나와 블루시', 'Okinawa Blue Sea', '冲绳蓝海', '沖縄ブルーシー', 'Okinawa Blue Sea', 'Okinawa Blue Sea', 'Okinawa Blue Sea'],
    'erp.pt.hanoi': ['하노이 로터스', 'Hanoi Lotus', '河内莲花', 'ハノイロータス', 'Hanoi Lotus', 'Hanoi Lotus', 'Hanoi Lotus'],
    'erp.pt.bangkok': ['방콕 사왓디', 'Bangkok Sawasdee', '曼谷沙瓦迪', 'バンコクサワディー', 'Bangkok Sawasdee', 'Bangkok Sawasdee', 'Bangkok Sawasdee'],
    'erp.pt.taipei': ['타이베이 원더', 'Taipei Wonder', '台北万达', '台北ワンダー', 'Taipei Wonder', 'Taipei Wonder', 'Taipei Wonder'],
    'erp.pt.kaohsiung': ['가오슝 하버', 'Kaohsiung Harbor', '高雄港湾', '高雄ハーバー', 'Kaohsiung Harbor', 'Kaohsiung Harbor', 'Kaohsiung Harbor'],
    'erp.pt.zhangjiajie': ['장가계 천문', 'Zhangjiajie Tianmen', '张家界天门', '張家界天門', 'Zhangjiajie Tianmen', 'Zhangjiajie Tianmen', 'Zhangjiajie Tianmen'],
    'erp.pt.paris': ['파리 유로투어', 'Paris Euro Tour', '巴黎欧旅', 'パリユーロツアー', 'Paris Euro Tour', 'Paris Euro Tour', 'Paris Euro Tour'],
    'erp.pt.fukuokaGolf': ['후쿠오카 골프클럽', 'Fukuoka Golf Club', '福冈高尔夫俱乐部', '福岡ゴルフクラブ', 'Fukuoka Golf Club', 'Fukuoka Golf Club', 'Fukuoka Golf Club'],

    'erp.sl.jeju': ['제주푸드랩', 'Jeju Food Lab', '济州食品实验室', '済州フードラボ', 'Jeju Food Lab', 'Jeju Food Lab', 'Jeju Food Lab'],
    'erp.sl.hansam': ['한삼인몰', 'Hansamin Mall', '韩参人商城', '韓参人モール', 'Hansamin', 'Hansamin', 'Hansamin'],
    'erp.sl.glow': ['글로우K', 'Glow K', 'Glow K', 'Glow K', 'Glow K', 'Glow K', 'Glow K'],
    'erp.sl.koreamart': ['코리아마트 재팬', 'Korea Mart Japan', 'Korea Mart Japan', 'コリアマートジャパン', 'Korea Mart Japan', 'Korea Mart Japan', 'Korea Mart Japan'],
    'erp.sl.seoulfood': ['서울푸드 수출부', 'Seoul Food Export', '首尔食品出口部', 'ソウルフード輸出部', 'Seoul Food Export', 'Seoul Food Export', 'Seoul Food Export'],
    'erp.sl.tech': ['테크몰', 'Tech Mall', 'Tech Mall', 'テックモール', 'Tech Mall', 'Tech Mall', 'Tech Mall'],

    'erp.pd.gamgyul': ['제주 감귤 초콜릿 세트', 'Jeju Tangerine Chocolate Set', '济州柑橘巧克力礼盒', '済州みかんチョコレート', 'Шоколад с мандарином Чеджу', 'Chocolates de mandarina de Jeju', 'Socola quýt Jeju'],
    'erp.pd.hongsam': ['홍삼정 30포', 'Red Ginseng Extract 30', '红参精 30包', '紅参エキス 30包', 'Красный женьшень, 30 шт.', 'Ginseng rojo 30 sobres', 'Hồng sâm 30 gói'],
    'erp.pd.skincare': ['K-뷰티 스킨케어 3종', 'K-Beauty Skincare Trio', 'K-Beauty 护肤三件套', 'Kビューティー スキンケア3点', 'K-Beauty, набор 3 шт.', 'K-Beauty trío facial', 'Bộ dưỡng da K-Beauty 3 món'],
    'erp.pd.kimchi': ['김치·된장 세트', 'Kimchi & Doenjang Set', '泡菜·大酱套装', 'キムチ・テンジャンセット', 'Кимчи и твенджан', 'Kimchi y doenjang', 'Kimchi & tương đậu'],
    'erp.pd.ramen': ['라면·과자 모둠', 'Ramen & Snack Box', '拉面零食组合', 'ラーメン・お菓子セット', 'Рамен и снеки', 'Caja de ramen y snacks', 'Hộp mì & bánh'],
    'erp.pd.massager': ['무선 마사지건', 'Cordless Massage Gun', '无线按摩枪', 'コードレスマッサージガン', 'Массажный пистолет', 'Pistola de masaje', 'Súng massage không dây'],

    'erp.mk.catDomestic': ['국내유통', 'Korea retail', '国内流通', '国内流通', 'Ритейл Корея', 'Retail Corea', 'Bán lẻ Hàn'],
    'erp.mk.catDirect': ['해외직구', 'Direct import', '海外直购', '海外直購入', 'Прямой импорт', 'Compra directa', 'Mua trực tiếp'],
    'erp.mk.catTrade': ['수출입', 'Export/import', '进出口', '輸出入', 'Экспорт/импорт', 'Exportación', 'Xuất nhập khẩu']
  };

  var used = {};
  var LANG = 'ko';
  function t(key, vars) {
    used[key] = 1;
    var row = I18[key];
    var i = LANGS.indexOf(LANG); if (i < 0) i = 0;
    var s = row ? (row[i] || row[1] || row[0]) : key;
    if (vars) for (var k in vars) s = s.split('{' + k + '}').join(vars[k]);
    return s;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function num(n) { n = Math.round(Number(n) || 0); return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function won(n) { var v = Math.round(Number(n) || 0); return '₩' + (v < 0 ? '-' : '') + num(Math.abs(v)); }
  function mm(n) { n = Number(n) || 0; return n >= 100000000 ? (n / 100000000).toFixed(1) + '억' : Math.round(n / 10000) + '만'; }
  function pct(a, b) { return b > 0 ? Math.round(a / b * 100) : 0; }
  function clamp(n, lo, hi) { n = Number(n) || 0; if (n < lo) n = lo; if (n > hi) n = hi; return n; }

  /* ------------------------------------------------------------- dates */
  function ymd(d) { var m = d.getMonth() + 1, dd = d.getDate(); return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (dd < 10 ? '0' : '') + dd; }
  /* this month + <off>, on <day> (clamped to that month's last day) — demo dates
     stay in the months ahead whenever the demo is first opened. */
  function md(off, day) {
    var n = new Date(), y = n.getFullYear(), m = n.getMonth() + off;
    var last = new Date(y, m + 1, 0).getDate();
    return ymd(new Date(y, m, Math.min(day, last)));
  }
  function d2(s) { var p = String(s).split('-'); return new Date(+p[0], (+p[1] || 1) - 1, +p[2] || 1); }
  function addDays(s, n) { var d = d2(s); d.setDate(d.getDate() + n); return ymd(d); }
  function todayStr() { return ymd(new Date()); }
  function diffDays(from, to) { return Math.round((d2(to) - d2(from)) / 86400000); }
  function fdate(s) {
    if (!s) return '';
    try { return d2(s).toLocaleDateString(LOC[LANG] || 'en-US', { year: 'numeric', month: 'short', day: 'numeric', weekday: 'short' }); }
    catch (e) { return s; }
  }
  function fdateShort(s) {
    if (!s) return '';
    try { return d2(s).toLocaleDateString(LOC[LANG] || 'en-US', { month: 'short', day: 'numeric' }); }
    catch (e) { return s; }
  }

  /* --------------------------------------------------------------- demo data */
  function seed() {
    var T = todayStr();
    /* Demo departures spread over this month and the next three, in eight
       countries and their regions, so every month chip has real numbers. */
    var ev = [
      { id: 'ev_kyushu', key: 'erp.ev.kyushu', scope: 'overseas', country: 'erp.ct.jp', region: 'erp.rg.fukuoka', dep: md(0, 10), nights: 2, partner: 'erp.pt.kyushu', target: 24, conf: 24, wait: 1, cancel: 0, book: 3, ready: true, rooms: { double: 4, single: 0 }, price: 1290000, paid: 30960000, cost: 25200000, commRate: 4.0, settle: false, memo: '하카타 4성 · 전용 버스 28인승' },
      { id: 'ev_namhae', key: 'erp.ev.namhae', scope: 'domestic', country: 'erp.ct.kr', region: 'erp.rg.gyeongnam', dep: md(0, 12), nights: 2, partner: 'erp.pt.namhae', target: 40, conf: 40, wait: 3, cancel: 1, book: 4, ready: true, rooms: { double: 1, single: 0 }, price: 590000, paid: 21600000, cost: 18400000, commRate: 4.5, settle: false, memo: '45인승 버스 1대 · 가이드 1명' },
      { id: 'ev_sapa', key: 'erp.ev.sapa', scope: 'overseas', country: 'erp.ct.vn', region: 'erp.rg.sapa', dep: md(0, 14), nights: 3, partner: 'erp.pt.sapa', target: 20, conf: 18, wait: 2, cancel: 1, book: 3, ready: true, rooms: { double: 1, single: 2 }, price: 890000, paid: 13000000, cost: 12700000, commRate: 3.5, settle: false, memo: '판시판 열차 · 산악 리조트 3박' },
      { id: 'ev_jeju', key: 'erp.ev.jeju', scope: 'domestic', country: 'erp.ct.kr', region: 'erp.rg.jeju', dep: md(0, 17), nights: 2, partner: 'erp.pt.jeju', target: 30, conf: 30, wait: 0, cancel: 2, book: 2, ready: true, rooms: { double: 3, single: 0 }, price: 780000, paid: 23400000, cost: 18900000, commRate: 4.0, settle: false, memo: '오션뷰 리조트 · 김포–제주 왕복' },
      { id: 'ev_yeosu', key: 'erp.ev.yeosu', scope: 'domestic', country: 'erp.ct.kr', region: 'erp.rg.jeonnam', dep: md(0, 20), nights: 2, partner: 'erp.pt.yeosu', target: 36, conf: 32, wait: 2, cancel: 0, book: 3, ready: false, rooms: { double: 2, single: 2 }, price: 560000, paid: 14000000, cost: 14000000, commRate: 4.0, settle: false, memo: '' },
      { id: 'ev_shanghai', key: 'erp.ev.shanghai', scope: 'overseas', country: 'erp.ct.cn', region: 'erp.rg.shanghai', dep: md(0, 23), nights: 2, partner: 'erp.pt.shanghai', target: 32, conf: 20, wait: 3, cancel: 0, book: 2, ready: false, rooms: { double: 2, single: 0 }, price: 950000, paid: 9500000, cost: 15000000, commRate: 4.5, settle: false, memo: '대한항공 · Grand Central Hotel' },
      { id: 'ev_hk', key: 'erp.ev.hk', scope: 'overseas', country: 'erp.ct.hk', region: 'erp.rg.hk', dep: md(0, 29), nights: 5, partner: 'erp.pt.hk', target: 28, conf: 26, wait: 2, cancel: 1, book: 4, ready: true, rooms: { double: 3, single: 0 }, price: 1450000, paid: 20000000, cost: 30500000, commRate: 4.0, settle: false, memo: '마카오 페리 왕복 포함' },
      { id: 'ev_danang', key: 'erp.ev.danang', scope: 'overseas', country: 'erp.ct.vn', region: 'erp.rg.danang', dep: md(1, 5), nights: 3, partner: 'erp.pt.danang', target: 24, conf: 12, wait: 5, cancel: 0, book: 2, ready: false, rooms: { double: 1, single: 0 }, price: 1190000, paid: 4000000, cost: 11300000, commRate: 3.5, settle: false, memo: '' },
      { id: 'ev_guizhou', key: 'erp.ev.guizhou', scope: 'overseas', country: 'erp.ct.cn', region: 'erp.rg.guizhou', dep: md(1, 8), nights: 4, partner: 'erp.pt.guizhou', target: 32, conf: 30, wait: 1, cancel: 0, book: 3, ready: true, rooms: { double: 2, single: 0 }, price: 1080000, paid: 21600000, cost: 26800000, commRate: 4.0, settle: false, memo: 'MTA-OB-GZ5 · 황과수 폭포 · 시진 고성' },
      { id: 'ev_okinawa', key: 'erp.ev.okinawa', scope: 'overseas', country: 'erp.ct.jp', region: 'erp.rg.okinawa', dep: md(1, 12), nights: 2, partner: 'erp.pt.okinawa', target: 24, conf: 16, wait: 3, cancel: 0, book: 2, ready: false, rooms: { double: 2, single: 0 }, price: 1150000, paid: 9200000, cost: 14200000, commRate: 4.0, settle: false, memo: '' },
      { id: 'ev_seoul', key: 'erp.ev.seoul', scope: 'domestic', country: 'erp.ct.kr', region: 'erp.rg.seoul', dep: md(1, 16), nights: 0, partner: 'erp.pt.gyeongju', target: 80, conf: 64, wait: 6, cancel: 2, book: 5, ready: false, rooms: null, price: 190000, paid: 9120000, cost: 9600000, commRate: 5.0, settle: false, memo: '기업 인센티브 · 당일 3코스' },
      { id: 'ev_hanoi', key: 'erp.ev.hanoi', scope: 'overseas', country: 'erp.ct.vn', region: 'erp.rg.hanoi', dep: md(1, 22), nights: 3, partner: 'erp.pt.hanoi', target: 28, conf: 28, wait: 0, cancel: 1, book: 3, ready: true, rooms: { double: 3, single: 0 }, price: 820000, paid: 22960000, cost: 19600000, commRate: 3.5, settle: false, memo: '하롱베이 선상 숙박 1박 포함' },
      { id: 'ev_bangkok', key: 'erp.ev.bangkok', scope: 'overseas', country: 'erp.ct.th', region: 'erp.rg.bangkok', dep: md(1, 27), nights: 3, partner: 'erp.pt.bangkok', target: 30, conf: 18, wait: 4, cancel: 0, book: 2, ready: false, rooms: { double: 2, single: 0 }, price: 990000, paid: 11880000, cost: 16200000, commRate: 4.0, settle: false, memo: '' },
      { id: 'ev_taipei', key: 'erp.ev.taipei', scope: 'overseas', country: 'erp.ct.tw', region: 'erp.rg.taipei', dep: md(2, 4), nights: 2, partner: 'erp.pt.taipei', target: 26, conf: 26, wait: 1, cancel: 0, book: 3, ready: true, rooms: { double: 2, single: 0 }, price: 870000, paid: 22620000, cost: 18400000, commRate: 4.0, settle: false, memo: '지우펀 · 스펀 천등 · 예류' },
      { id: 'ev_kaohsiung', key: 'erp.ev.kaohsiung', scope: 'overseas', country: 'erp.ct.tw', region: 'erp.rg.kaohsiung', dep: md(2, 9), nights: 2, partner: 'erp.pt.kaohsiung', target: 24, conf: 14, wait: 2, cancel: 1, book: 2, ready: false, rooms: { double: 1, single: 0 }, price: 840000, paid: 7000000, cost: 11200000, commRate: 3.5, settle: false, memo: '' },
      { id: 'ev_zhangjiajie', key: 'erp.ev.zhangjiajie', scope: 'overseas', country: 'erp.ct.cn', region: 'erp.rg.zhangjiajie', dep: md(2, 15), nights: 4, partner: 'erp.pt.zhangjiajie', target: 30, conf: 22, wait: 2, cancel: 0, book: 3, ready: false, rooms: { double: 2, single: 1 }, price: 1120000, paid: 15000000, cost: 21400000, commRate: 4.0, settle: false, memo: '천문산 유리잔도 · 장가계 국가삼림공원' },
      { id: 'ev_gyeongju', key: 'erp.ev.gyeongju', scope: 'domestic', country: 'erp.ct.kr', region: 'erp.rg.gyeongbuk', dep: md(2, 22), nights: 2, partner: 'erp.pt.gyeongju', target: 40, conf: 28, wait: 4, cancel: 1, book: 4, ready: false, rooms: { double: 0, single: 4 }, price: 520000, paid: 8400000, cost: 11500000, commRate: 3.5, settle: false, memo: '' },
      { id: 'ev_paris', key: 'erp.ev.paris', scope: 'overseas', country: 'erp.ct.eu', region: 'erp.rg.paris', dep: md(3, 5), nights: 6, partner: 'erp.pt.paris', target: 32, conf: 18, wait: 2, cancel: 1, book: 2, ready: false, rooms: { double: 4, single: 0 }, price: 3450000, paid: 22000000, cost: 51000000, commRate: 4.0, settle: false, memo: '파리 4박 · 루브르 · 베르사유 · 샤를드골 직항' },
      { id: 'ev_fukuoka_golf', key: 'erp.ev.fukuokaGolf', scope: 'overseas', country: 'erp.ct.jp', region: 'erp.rg.fukuoka', dep: md(3, 12), nights: 2, partner: 'erp.pt.fukuokaGolf', target: 16, conf: 16, wait: 0, cancel: 0, book: 2, ready: true, rooms: { double: 2, single: 0 }, price: 1580000, paid: 25280000, cost: 20500000, commRate: 3.5, settle: false, memo: '36홀 · 전용 캐디 · 셔틀' },
      { id: 'ev_jeju_spring', key: 'erp.ev.jejuSpring', scope: 'domestic', country: 'erp.ct.kr', region: 'erp.rg.jeju', dep: md(3, 20), nights: 2, partner: 'erp.pt.jeju', target: 30, conf: 20, wait: 5, cancel: 0, book: 3, ready: false, rooms: { double: 2, single: 0 }, price: 690000, paid: 9900000, cost: 13800000, commRate: 4.0, settle: false, memo: '유채꽃 · 성산일출봉 · 오름 트레킹' }
    ];
    var pd = {
      gamgyul: { key: 'erp.pd.gamgyul', seller: 'erp.sl.jeju', cat: 'domestic', price: 39000 },
      hongsam: { key: 'erp.pd.hongsam', seller: 'erp.sl.hansam', cat: 'domestic', price: 89000 },
      skincare: { key: 'erp.pd.skincare', seller: 'erp.sl.glow', cat: 'direct', price: 65000 },
      kimchi: { key: 'erp.pd.kimchi', seller: 'erp.sl.koreamart', cat: 'trade', price: 54000 },
      ramen: { key: 'erp.pd.ramen', seller: 'erp.sl.seoulfood', cat: 'trade', price: 32000 },
      massager: { key: 'erp.pd.massager', seller: 'erp.sl.tech', cat: 'direct', price: 129000 }
    };
    /* [product, paid days ago, qty, fee %, stage 0 paid · 1 shipping · 2 confirmed · 3 settled] */
    var rows = [
      ['gamgyul', 1, 2, 7.5, 0], ['hongsam', 2, 1, 8.0, 0], ['skincare', 3, 3, 7.0, 1],
      ['kimchi', 3, 2, 8.0, 1], ['ramen', 4, 5, 6.5, 1], ['massager', 5, 1, 7.5, 2],
      ['gamgyul', 6, 4, 7.0, 2], ['hongsam', 7, 2, 8.0, 3], ['skincare', 8, 2, 7.0, 3],
      ['kimchi', 9, 3, 6.0, 2], ['ramen', 10, 8, 6.5, 3], ['massager', 11, 2, 7.5, 3],
      ['gamgyul', 12, 1, 7.0, 3], ['kimchi', 13, 3, 6.5, 3], ['skincare', 14, 5, 8.0, 3],
      ['kimchi', 15, 1, 6.0, 2], ['ramen', 16, 6, 6.5, 3], ['massager', 17, 1, 8.0, 3],
      ['gamgyul', 0, 3, 7.5, 0], ['hongsam', 0, 1, 7.0, 0], ['skincare', 1, 1, 7.5, 1],
      ['kimchi', 2, 4, 8.0, 0], ['ramen', 5, 2, 6.0, 1], ['massager', 6, 3, 6.5, 2],
      ['gamgyul', 8, 2, 6.5, 2], ['hongsam', 9, 1, 7.5, 3], ['gamgyul', 18, 4, 7.0, 3],
      ['kimchi', 19, 2, 6.5, 3], ['ramen', 20, 10, 6.0, 3], ['massager', 21, 1, 7.0, 3]
    ];
    var seq = {};
    var orders = [];
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i], p = pd[r[0]];
      var paidAt = addDays(T, -r[1]);
      var confAt = r[4] >= 2 ? addDays(paidAt, 2) : '';
      var due = confAt ? addDays(confAt, 3) : '';
      var tag = paidAt.replace(/-/g, '').slice(2);
      seq[tag] = (seq[tag] || 0) + 1;
      orders.push({
        id: 'MK' + tag + '-' + (seq[tag] < 10 ? '0' : '') + seq[tag],
        pd: r[0], seller: p.seller, cat: p.cat, qty: r[2],
        amount: p.price * r[2], feeRate: r[3], paidAt: paidAt,
        status: r[4] >= 2 ? 'conf' : (r[4] === 1 ? 'ship' : 'paid'),
        confirmedAt: confAt, settled: r[4] === 3, settledAt: r[4] === 3 ? due : ''
      });
    }
    orders.sort(function (a, b) { return a.paidAt < b.paidAt ? 1 : (a.paidAt > b.paidAt ? -1 : 0); });
    return { v: 2, seededAt: T, role: 'admin', partner: '', seller: '', events: ev, orders: orders };
  }

  /* --------------------------------------------------------------- store */
  var S = null;
  var U = { tab: 'travel', tv: 'dash', mo: '', ct: 'all', drg: 'all', scope: 'all', region: 'all', partner: 'all', cat: 'all', seller: 'all', m: null, pin: null, pick: null, pinErr: '', hint: false, sb: '' };
  var ROOT = null;

  function load() {
    try {
      var raw = localStorage.getItem(K);
      if (raw) {
        var d = JSON.parse(raw);
        if (d && d.events && d.orders) {
          if (d.v === 2) return d;
          /* v1 → v2: the demo set now spans four months and eight countries.
             Rebuild the event ledger, keep the MK order progress the demo had. */
          var s = seed();
          if (d.orders && d.orders.length) s.orders = d.orders;
          if (d.role === 'partner' && d.partner) s.role = 'partner';
          if (d.role === 'partner' && d.partner) s.partner = d.partner;
          if (d.role === 'seller' && d.seller) { s.role = 'seller'; s.seller = d.seller; }
          try { localStorage.setItem(K, JSON.stringify(s)); } catch (e2) { /* private mode */ }
          return s;
        }
      }
    } catch (e) { /* private mode */ }
    return seed();
  }
  function save() { try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) { /* private mode */ } }

  function isAdmin() { return S.role === 'admin'; }

  /* --------------------------------------------------------------- calc */
  function calc(e) {
    var target = +e.target || 0, conf = +e.conf || 0, wait = +e.wait || 0, cancel = +e.cancel || 0;
    var left = Math.max(0, target - conf - wait);
    var sales = conf * (+e.price || 0);
    var paid = +e.paid || 0;
    var cost = +e.cost || 0;
    var comm = Math.round(sales * (+e.commRate || 0) / 100);
    var due = Math.max(0, sales - paid);
    var profit = sales - cost - comm;
    var twin = 0;
    if (e.rooms) twin = Math.max(0, Math.ceil((conf - (+e.rooms.double || 0) * 2 - (+e.rooms.single || 0)) / 2));
    return { target: target, conf: conf, wait: wait, cancel: cancel, left: left, sales: sales, paid: paid, cost: cost, comm: comm, due: due, profit: profit, twin: twin, fill: pct(conf, target) };
  }
  function ocalc(o) {
    var amt = +o.amount || 0, fee = Math.round(amt * (+o.feeRate || 0) / 100), net = amt - fee;
    var due = o.confirmedAt ? addDays(o.confirmedAt, 3) : '';
    var payable = !!(o.confirmedAt && diffDays(todayStr(), due) <= 0);
    var dday = o.confirmedAt ? diffDays(todayStr(), due) : null;
    return { amt: amt, fee: fee, net: net, due: due, payable: payable && !o.settled, dday: dday, settled: !!o.settled };
  }
  function sum(arr, f) { var t2 = 0; for (var i = 0; i < arr.length; i++) t2 += f(arr[i]) || 0; return t2; }

  /* --------------------------------------------------------------- lists */
  function evList() {
    var out = S.events.slice();
    if (S.role === 'partner') out = out.filter(function (e) { return e.partner === S.partner; });
    if (S.role === 'seller') return [];
    if (U.scope !== 'all') out = out.filter(function (e) { return e.scope === U.scope; });
    if (U.region !== 'all') out = out.filter(function (e) { return e.region === U.region; });
    if (U.partner !== 'all' && S.role === 'admin') out = out.filter(function (e) { return e.partner === U.partner; });
    out.sort(function (a, b) { return a.dep < b.dep ? -1 : (a.dep > b.dep ? 1 : 0); });
    return out;
  }
  function ordList() {
    var out = S.orders.slice();
    if (S.role === 'seller') out = out.filter(function (o) { return o.seller === S.seller; });
    if (S.role === 'partner') return [];
    if (U.cat !== 'all') out = out.filter(function (o) { return o.cat === U.cat; });
    if (U.seller !== 'all' && S.role === 'admin') out = out.filter(function (o) { return o.seller === U.seller; });
    out.sort(function (a, b) { return a.paidAt < b.paidAt ? 1 : (a.paidAt > b.paidAt ? -1 : 0); });
    return out;
  }
  function opt(list, cur, allKey) {
    var h = '<option value="all"' + (cur === 'all' ? ' selected' : '') + '>' + esc(t(allKey)) + '</option>';
    for (var i = 0; i < list.length; i++) {
      h += '<option value="' + esc(list[i][0]) + '"' + (cur === list[i][0] ? ' selected' : '') + '>' + esc(list[i][1]) + '</option>';
    }
    return h;
  }
  function uniq(arr) { var o = {}, out = []; for (var i = 0; i < arr.length; i++) if (!o[arr[i]]) { o[arr[i]] = 1; out.push(arr[i]); } return out; }

  /* --------------------------------------------------------------- render */
  function hero() {
    var sbTxt = U.sb === 'checking' ? t('erp.sb.checking') : t('erp.sb');
    return '<div class="erp-hero"><div class="container">' +
      '<span class="erp-eyebrow"><i></i>' + esc(t('erp.eyebrow')) + '</span>' +
      '<h1>' + esc(t('erp.title')) + '</h1>' +
      '<p>' + esc(t('erp.sub')) + '</p>' +
      '<div class="erp-metarow">' +
        '<span class="erp-mchip"><span class="dot"></span>' + esc(t('erp.demo')) + '</span>' +
        '<span class="erp-mchip">💾 ' + esc(t('erp.local')) + '</span>' +
        '<button type="button" class="erp-mchip sb" data-erp="sb">' +
          '<span class="dot' + (U.sb === 'fail' ? ' wait' : '') + '"></span>' + esc(sbTxt) +
          (U.sb ? '' : ' · ' + esc(t('erp.sb.check'))) + '</button>' +
        '<span class="erp-mchip">📅 <b>' + esc(fdate(todayStr())) + '</b></span>' +
      '</div></div></div>';
  }

  function tabs() {
    var tr = S.events.filter(function (e) { return S.role !== 'partner' || e.partner === S.partner; }).length;
    var mk = S.role === 'partner' ? 0 : S.orders.filter(function (o) { return S.role !== 'seller' || o.seller === S.seller; }).length;
    return '<div class="erp-tabs" role="tablist">' +
      '<button type="button" role="tab" aria-selected="' + (U.tab === 'travel') + '" class="erp-tab' + (U.tab === 'travel' ? ' on' : '') + '" data-erp="tab" data-v="travel">' +
        '<span class="ic">✈️</span><span class="tx"><b>' + esc(t('erp.tab.travel')) + '</b><small>' + esc(t('erp.tab.travelSub')) + '</small></span><span class="n">' + tr + '</span></button>' +
      '<button type="button" role="tab" aria-selected="' + (U.tab === 'mk') + '" class="erp-tab' + (U.tab === 'mk' ? ' on' : '') + '" data-erp="tab" data-v="mk">' +
        '<span class="ic">🛍️</span><span class="tx"><b>' + esc(t('erp.tab.mk')) + '</b><small>' + esc(t('erp.tab.mkSub')) + '</small></span><span class="n">' + mk + '</span></button>' +
      '</div>';
  }

  function roleBar() {
    var name = '', view = '', scope = '';
    if (S.role === 'admin') { view = t('erp.role.viewingAdmin'); scope = t('erp.role.scopeAdmin'); }
    else if (S.role === 'partner') { name = t(S.partner); view = t('erp.role.viewingPartner', { name: name }); scope = t('erp.role.scopePartner'); }
    else { name = t(S.seller); view = t('erp.role.viewingSeller', { name: name }); scope = t('erp.role.scopeSeller'); }
    function b(role, label, locked) {
      return '<button type="button" class="' + (S.role === role ? 'on' : '') + '" data-erp="role" data-v="' + role + '">' +
        esc(label) + (locked ? '<span class="lk">🔒</span>' : '') + '</button>';
    }
    return '<div class="erp-rolebar">' +
      '<div class="erp-roleinfo"><b>' + esc(view) + '</b><small>' + esc(scope) + '</small></div>' +
      '<div class="erp-seg" role="group" aria-label="' + esc(t('erp.role')) + '">' +
        b('admin', t('erp.role.admin'), S.role !== 'admin') + b('partner', t('erp.role.partner'), false) + b('seller', t('erp.role.seller'), false) +
      '</div></div>';
  }

  function foot() {
    var resetBtn = isAdmin()
      ? ' <button type="button" class="erp-mchip sb" style="margin-left:6px;background:#fff;color:#0A7F7D;border-color:#CDE9E3" data-erp="reset-demo">↺ ' + esc(t('erp.reset')) + '</button>'
      : '';
    return '<div class="erp-note">ℹ️ <span>' + esc(t('erp.foot')) + resetBtn + '</span></div>';
  }

  /* ---- travel ---- */
  function travelView() {
    if (S.role === 'seller') return '<div class="erp-empty" style="margin-top:18px">🛍️ ' + esc(t('erp.noTravel')) + '</div>';
    var h = subNav();
    if (U.tv === 'board') {
      var list = evList();
      h += filtersTravel(list) + kpisTravel(list) + boardSection(list) + settleSection(list);
    } else {
      h += dashView();
    }
    return h;
  }

  function subNav() {
    var cur = scopeEvents().filter(function (e) { return ymOf(e.dep) === curYm(); }).length;
    function b(v, ic, label, n) {
      return '<button type="button" role="tab" aria-selected="' + (U.tv === v) + '" class="erp-subtab' + (U.tv === v ? ' on' : '') + '" data-erp="tv" data-v="' + v + '">' +
        '<span class="ic">' + ic + '</span><b>' + esc(label) + '</b>' + (n ? '<span class="n">' + n + '</span>' : '') + '</button>';
    }
    return '<div class="erp-subnav" role="tablist">' + b('dash', '📅', t('erp.tv.dash'), cur) + b('board', '📋', t('erp.tv.board'), 0) + '</div>';
  }

  function filtersTravel(list) {
    var regions = uniq(list.map(function (e) { return e.region; })).sort();
    var partners = uniq(S.events.map(function (e) { return e.partner; })).sort();
    var scopes = [['all', 'erp.f.all'], ['domestic', 'erp.f.domestic'], ['overseas', 'erp.f.overseas']];
    var chips = '';
    for (var i = 0; i < scopes.length; i++) {
      chips += '<button type="button" class="erp-chip' + (U.scope === scopes[i][0] ? ' on' : '') + '" data-erp="scope" data-v="' + scopes[i][0] + '">' + esc(t(scopes[i][1])) + '</button>';
    }
    return '<div class="erp-filters"><div class="erp-frow">' +
      '<div class="erp-chips" role="group">' + chips + '</div>' +
      '<span class="erp-count">' + esc(t('erp.f.count', { n: list.length })) + '</span>' +
      '<button type="button" class="erp-reset" data-erp="reset">↺ ' + esc(t('erp.f.reset')) + '</button>' +
      '</div><div class="erp-frow">' +
      '<label class="erp-sel"><span class="lbl">' + esc(t('erp.f.region')) + '</span><select data-erp-f="region">' +
        opt(regions.map(function (r) { return [r, t(r)]; }), U.region, 'erp.f.regionAll') + '</select></label>' +
      (isAdmin() ? '<label class="erp-sel"><span class="lbl">' + esc(t('erp.f.partner')) + '</span><select data-erp-f="partner">' +
        opt(partners.map(function (p) { return [p, t(p)]; }), U.partner, 'erp.f.partnerAll') + '</select></label>' : '') +
      '</div></div>';
  }

  function kpi(cls, label, value, sub) {
    return '<div class="erp-kpi' + (cls ? ' ' + cls : '') + '"><small>' + esc(label) + '</small><b>' + value + '</b>' +
      (sub ? '<span class="sub">' + sub + '</span>' : '') + '</div>';
  }

  function kpisTravel(list) {
    var h = '<div class="erp-kpis">';
    if (isAdmin()) {
      var sales = sum(list, function (e) { return calc(e).sales; });
      var paid = sum(list, function (e) { return +e.paid || 0; });
      var cost = sum(list, function (e) { return +e.cost || 0; });
      var due = sum(list, function (e) { return calc(e).due; });
      var comm = sum(list, function (e) { return calc(e).comm; });
      var profit = sales - cost - comm;
      var pax = sum(list, function (e) { return +e.conf || 0; });
      h += kpi('hl', t('erp.k.sales'), won(sales), esc(t('erp.k.names', { n: num(pax) })));
      h += kpi('', t('erp.k.paid'), won(paid), esc(t('erp.k.paidRate', { n: pct(paid, sales) })));
      h += kpi('', t('erp.k.cost'), won(cost), '');
      h += kpi('warn', t('erp.k.due'), won(due), '');
      h += kpi('ok', t('erp.k.profit'), won(profit), esc(t('erp.k.margin', { n: pct(profit, sales) })));
      h += kpi('', t('erp.k.comm'), won(comm), '3–5%');
    } else {
      var conf = sum(list, function (e) { return +e.conf || 0; });
      var left = sum(list, function (e) { return calc(e).left; });
      var c1 = sum(list.filter(function (e) { return !e.settle; }), function (e) { return calc(e).comm; });
      var c2 = sum(list.filter(function (e) { return e.settle; }), function (e) { return calc(e).comm; });
      h += kpi('hl', t('erp.k.myConf'), num(conf), '');
      h += kpi('warn', t('erp.k.myLeft'), num(left), '');
      h += kpi('ok', t('erp.k.myComm'), won(c1), '');
      h += kpi('', t('erp.k.mySettled'), won(c2), '');
      h += kpi('', t('erp.k.myEvents'), num(list.length), '');
    }
    h += '</div>';
    return h;
  }

  function boardSection(list) {
    var h = '<section class="erp-sec"><div class="erp-sech"><div><h2>📋 ' + esc(t('erp.board.title')) + '</h2>' +
      '<p>' + esc(t('erp.board.sub')) + '</p></div></div>';
    if (!list.length) return h + '<div class="erp-empty">' + esc(t('erp.empty')) + '</div></section>';
    h += '<div class="erp-board">';
    for (var i = 0; i < list.length; i++) h += evCard(list[i]);
    return h + '</div></section>';
  }

  function evCard(e) {
    var c = calc(e), dd = diffDays(todayStr(), e.dep);
    var dcls = dd < 0 ? 'done' : (dd <= 3 ? 'soon' : '');
    var dTxt = dd < 0 ? t('erp.ev.past') : (dd === 0 ? t('erp.ev.today') : t('erp.ev.day', { n: dd }));
    var confP = c.target ? Math.min(100, c.conf / c.target * 100) : 0;
    var waitP = c.target ? Math.min(100 - confP, c.wait / c.target * 100) : 0;
    var cancP = c.target ? Math.min(100 - confP - waitP, c.cancel / c.target * 100) : 0;
    var rooms = e.rooms
      ? '<span class="room">🛏 ' + esc(t('erp.room.twin')) + ' ' + c.twin + '</span>' +
        '<span class="room">' + esc(t('erp.room.double')) + ' ' + (+e.rooms.double || 0) + '</span>' +
        '<span class="room">' + esc(t('erp.room.single')) + ' ' + (+e.rooms.single || 0) + '</span>'
      : '<span class="room day">' + esc(t('erp.room.day')) + '</span>';
    var money = isAdmin()
      ? '<div class="erp-evmeta" style="margin-top:2px">💰 ' + esc(t('erp.ev.paidLine', { p: won(c.paid), d: won(c.due) })) + '</div>'
      : '<div class="erp-evmeta" style="margin-top:2px"><span class="comm">' + esc(t('erp.ev.commShort', { v: won(c.comm) })) + '</span></div>';
    return '<article class="erp-ev' + (e.ready ? ' ready' : '') + (dd < 0 ? ' past' : '') + '">' +
      '<div class="erp-evtop">' +
        '<span class="erp-badge ' + (e.scope === 'domestic' ? 'dom' : 'out') + '">' + (e.scope === 'domestic' ? '🇰🇷' : '🌏') + ' ' + esc(t(e.country)) + '</span>' +
        '<span class="erp-badge ' + (e.ready ? 'ready' : 'wait') + '">' + (e.ready ? '✓ ' : '… ') + esc(t(e.ready ? 'erp.badge.ready' : 'erp.badge.collecting')) + '</span>' +
        '<span class="erp-badge dday ' + dcls + '">' + esc(dTxt) + '</span>' +
      '</div>' +
      '<h3>' + esc(t(e.key)) + '</h3>' +
      '<div class="sub">' + esc(t(e.region)) + ' · <b>' + esc(t(e.partner)) + '</b><br>' + esc(t('erp.ev.dep', { d: fdate(e.dep) })) + '</div>' +
      '<div class="erp-people">' +
        '<div><b>' + c.target + '</b><span>' + esc(t('erp.board.target')) + '</span></div>' +
        '<div class="conf"><b>' + c.conf + '</b><span>' + esc(t('erp.board.conf')) + '</span></div>' +
        '<div><b>' + c.wait + '</b><span>' + esc(t('erp.board.wait')) + '</span></div>' +
        '<div><b>' + c.cancel + '</b><span>' + esc(t('erp.board.cancel')) + '</span></div>' +
        '<div class="left"><b>' + c.left + '</b><span>' + esc(t('erp.board.left')) + '</span></div>' +
      '</div>' +
      '<div class="erp-bar" title="' + esc(t('erp.board.rate', { n: c.fill })) + '"><i class="c" style="width:' + confP.toFixed(1) + '%"></i><i class="w" style="width:' + waitP.toFixed(1) + '%"></i><i class="x" style="width:' + cancP.toFixed(1) + '%"></i></div>' +
      '<div class="erp-evmeta">' + rooms + '</div>' + money +
      '<div class="erp-evfoot">' +
        '<button type="button" class="erp-step" data-erp="ev-dec" data-id="' + esc(e.id) + '" aria-label="' + esc(t('erp.ev.sub')) + '" title="' + esc(t('erp.ev.sub')) + '">−</button>' +
        '<button type="button" class="erp-step plus" data-erp="ev-inc" data-id="' + esc(e.id) + '" aria-label="' + esc(t('erp.ev.add')) + '" title="' + esc(t('erp.ev.add')) + '">+</button>' +
        '<button type="button" class="erp-more" data-erp="ev-open" data-id="' + esc(e.id) + '">' + esc(t('erp.ev.detail')) + ' ›</button>' +
      '</div></article>';
  }

  /* ------------------------------------------------- 월별·날짜별·국가·지역 대시보드
     최고 관리자(전사) / 파트너(본인 담당만) 두 범위로 같은 화면을 그립니다.
     파트너 범위에서는 타 파트너·전사 매출과 원가·마진이 생성되지 않습니다. */
  var CORDER = ['erp.ct.kr', 'erp.ct.jp', 'erp.ct.cn', 'erp.ct.vn', 'erp.ct.th', 'erp.ct.tw', 'erp.ct.hk', 'erp.ct.eu'];
  var CFLAG = { 'erp.ct.kr': '🇰🇷', 'erp.ct.jp': '🇯🇵', 'erp.ct.cn': '🇨🇳', 'erp.ct.vn': '🇻🇳', 'erp.ct.th': '🇹🇭', 'erp.ct.tw': '🇹🇼', 'erp.ct.hk': '🇭🇰', 'erp.ct.eu': '🇪🇺' };

  function scopeEvents() {
    var out = S.events.slice();
    if (S.role === 'partner') out = out.filter(function (e) { return e.partner === S.partner; });
    if (S.role === 'seller') return [];
    return out;
  }
  function ymOf(dep) { return String(dep || '').slice(0, 7); }
  function curYm() { return todayStr().slice(0, 7); }
  function monthKeys() {
    var m = uniq(scopeEvents().map(function (e) { return ymOf(e.dep); })).sort();
    var c = curYm();
    if (m.indexOf(c) < 0) { m.push(c); m.sort(); }
    return m;
  }
  function fmon(ym) {
    try { return d2(ym + '-01').toLocaleDateString(LOC[LANG] || 'en-US', { year: 'numeric', month: 'long' }); }
    catch (e) { return ym; }
  }
  function fwd(s) {
    try { return d2(s).toLocaleDateString(LOC[LANG] || 'en-US', { month: 'numeric', day: 'numeric', weekday: 'short' }); }
    catch (e) { return s; }
  }
  function byDep(a, b) {
    if (a.dep !== b.dep) return a.dep < b.dep ? -1 : 1;
    return a.country < b.country ? -1 : (a.country > b.country ? 1 : 0);
  }
  function agg(list) {
    var a = { n: list.length, conf: 0, target: 0, wait: 0, cancel: 0, ready: 0, book: 0, sales: 0, comm: 0, cost: 0, paid: 0 };
    for (var i = 0; i < list.length; i++) {
      var e = list[i], c = calc(e);
      a.conf += c.conf; a.target += c.target; a.wait += c.wait; a.cancel += c.cancel;
      a.book += (+e.book || 0); a.sales += c.sales; a.comm += c.comm; a.cost += c.cost; a.paid += c.paid;
      if (e.ready) a.ready++;
    }
    a.left = Math.max(0, a.target - a.conf - a.wait);
    a.fill = pct(a.conf, a.target);
    a.profit = a.sales - a.cost - a.comm;
    return a;
  }

  function dashView() {
    var all = scopeEvents();
    var months = monthKeys();
    var mo = U.mo || curYm();
    if (mo !== 'all' && months.indexOf(mo) < 0) mo = curYm();
    var inMonth = mo === 'all' ? all : all.filter(function (e) { return ymOf(e.dep) === mo; });

    var map = {}, order = [];
    for (var i = 0; i < inMonth.length; i++) {
      var e = inMonth[i];
      if (!map[e.country]) { map[e.country] = []; order.push(e.country); }
      map[e.country].push(e);
    }
    order.sort(function (a, b) {
      var ia = CORDER.indexOf(a), ib = CORDER.indexOf(b);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
    var ct = U.ct || 'all';
    if (ct !== 'all' && !map[ct]) ct = 'all';
    var inCty = ct === 'all' ? inMonth : map[ct];
    var rgs = uniq(inCty.map(function (e) { return e.region; }));
    rgs.sort(function (a, b) { return t(a) < t(b) ? -1 : (t(a) > t(b) ? 1 : 0); });
    var drg = U.drg || 'all';
    if (drg !== 'all' && rgs.indexOf(drg) < 0) drg = 'all';
    var rows = (drg === 'all' ? inCty.slice() : inCty.filter(function (e) { return e.region === drg; }));
    rows.sort(byDep);

    var A = agg(inMonth), AC = agg(inCty), AR = agg(rows);
    var adm = isAdmin();

    var h = '<section class="erp-sec erp-dash"><div class="erp-sech"><div><h2>📅 ' + esc(t('erp.dash.title')) + '</h2>' +
      '<p>' + esc(t(adm ? 'erp.dash.sub' : 'erp.dash.subPartner')) + '</p></div>' +
      '<span class="erp-scope' + (adm ? ' admin' : '') + '">' +
      esc(adm ? t('erp.dash.admin') : t('erp.dash.partner', { name: S.partner ? t(S.partner) : '' })) + '</span></div>';

    /* ---- month selector ---- */
    var mi = months.indexOf(mo);
    h += '<div class="erp-mobar">' +
      '<button type="button" class="erp-mobtn" data-erp="mo-move" data-v="-1" aria-label="' + esc(t('erp.mo.prev')) + '" title="' + esc(t('erp.mo.prev')) + '"' + (mi <= 0 ? ' data-dis="1"' : '') + '>‹</button>' +
      '<div class="erp-mochips" role="group" aria-label="' + esc(t('erp.mo.all')) + '">' +
      '<button type="button" class="erp-chip' + (mo === 'all' ? ' on' : '') + '" data-erp="mo" data-v="all">' + esc(t('erp.mo.all')) + '</button>';
    for (var m = 0; m < months.length; m++) {
      h += '<button type="button" class="erp-chip' + (mo === months[m] ? ' on' : '') + '" data-erp="mo" data-v="' + esc(months[m]) + '">' + esc(fmon(months[m])) + '</button>';
    }
    h += '</div><button type="button" class="erp-mobtn" data-erp="mo-move" data-v="1" aria-label="' + esc(t('erp.mo.next')) + '" title="' + esc(t('erp.mo.next')) + '"' +
      ((mo !== 'all' && mi >= months.length - 1) || (mo === 'all' && !months.length) ? ' data-dis="1"' : '') + '>›</button></div>';

    h += '<div class="erp-dsum">' +
      '<span class="k">' + esc(t('erp.a.events')) + ' <b>' + num(A.n) + '</b></span>' +
      '<span class="k">' + esc(t('erp.a.conf')) + ' <b>' + num(A.conf) + '</b>/' + num(A.target) + '</span>' +
      '<span class="k">' + esc(t('erp.a.ready')) + ' <b>' + num(A.ready) + '</b></span>' +
      '<span class="k">' + esc(t('erp.a.wait')) + ' <b>' + num(A.wait) + '</b></span>' +
      '<span class="k">' + esc(t('erp.a.book')) + ' <b>' + num(A.book) + '</b></span>' +
      (adm ? '<span class="k">' + esc(t('erp.c.sales')) + ' <b>' + won(A.sales) + '</b></span>' : '') +
      '</div>';

    /* ---- KPI row ---- */
    h += '<div class="erp-kpis">' +
      kpi('hl', t('erp.a.conf') + ' / ' + t('erp.a.target'), num(A.conf) + ' / ' + num(A.target), esc(t('erp.board.rate', { n: A.fill }))) +
      (adm
        ? kpi('', t('erp.c.sales'), won(A.sales), esc(t('erp.a.book')) + ' ' + num(A.book)) +
          kpi('ok', t('erp.a.profit'), won(A.profit), esc(t('erp.k.margin', { n: pct(A.profit, A.sales) }))) +
          kpi('', t('erp.a.ready') + ' · ' + t('erp.a.wait'), num(A.ready) + ' · ' + num(A.wait), esc(t('erp.a.events')) + ' ' + num(A.n))
        : kpi('ok', t('erp.a.comm'), won(A.comm), '') +
          kpi('', t('erp.a.ready') + ' · ' + t('erp.a.wait'), num(A.ready) + ' · ' + num(A.wait), esc(t('erp.a.events')) + ' ' + num(A.n)) +
          kpi('warn', t('erp.a.book'), num(A.book), '')
      ) +
      '</div>';

    /* ---- country cards ---- */
    h += '<div class="erp-cthead"><h3>🌏 ' + esc(t('erp.cty.title')) + '</h3><span class="hi">' + esc(t('erp.cty.hint')) + '</span></div>' +
      '<div class="erp-ctgrid">' + ctyCard('all', '🌏', t('erp.cty.all'), A, ct === 'all');
    for (var c2 = 0; c2 < order.length; c2++) {
      h += ctyCard(order[c2], CFLAG[order[c2]] || '🌏', t(order[c2]), agg(map[order[c2]]), ct === order[c2]);
    }
    h += '</div>';

    /* ---- regions of the selected country ---- */
    if (ct !== 'all') {
      h += '<div class="erp-rgpanel"><div class="erp-rghead"><h3>🗺 ' + esc(t('erp.rg.title')) + ' · ' + esc(t(ct)) + '</h3>' +
        '<span class="tot">' + esc(adm ? t('erp.c.sales') : t('erp.a.comm')) + ' ' + won(adm ? AC.sales : AC.comm) + '</span></div>' +
        '<div class="erp-rgchips" role="group">' +
        '<button type="button" class="erp-chip' + (drg === 'all' ? ' on' : '') + '" data-erp="drg" data-v="all">' + esc(t('erp.f.regionAll')) + '</button>';
      for (var r = 0; r < rgs.length; r++) {
        h += '<button type="button" class="erp-chip' + (drg === rgs[r] ? ' on' : '') + '" data-erp="drg" data-v="' + esc(rgs[r]) + '">' + esc(t(rgs[r])) + '</button>';
      }
      h += '</div><div class="erp-tblwrap"><table class="erp-tbl erp-rgtbl"><thead><tr>' +
        '<th>' + esc(t('erp.c.region')) + '</th>' +
        '<th class="num c-rg-ev">' + esc(t('erp.a.events')) + '</th>' +
        '<th class="num">' + esc(t('erp.c.pax')) + '</th>' +
        '<th class="num">' + esc(t('erp.a.ready')) + '</th>' +
        '<th class="num c-rg-bk">' + esc(t('erp.a.book')) + '</th>' +
        '<th class="num">' + esc(adm ? t('erp.c.sales') : t('erp.a.comm')) + '</th>' +
        '</tr></thead><tbody>';
      for (var r2 = 0; r2 < rgs.length; r2++) {
        var g = agg(inCty.filter(function (x) { return x.region === rgs[r2]; }));
        h += '<tr data-erp="drg" data-v="' + esc(rgs[r2]) + '"' + (drg === rgs[r2] ? ' class="on"' : '') + '>' +
          '<td><span class="nm">' + esc(t(rgs[r2])) + '</span></td>' +
          '<td class="num c-rg-ev">' + num(g.n) + '</td>' +
          '<td class="num">' + num(g.conf) + ' / ' + num(g.target) + '</td>' +
          '<td class="num">' + num(g.ready) + '</td>' +
          '<td class="num c-rg-bk">' + num(g.book) + '</td>' +
          '<td class="num">' + won(adm ? g.sales : g.comm) + '</td></tr>';
      }
      h += '</tbody></table></div></div>';
    }

    /* ---- dated list ---- */
    h += '<div class="erp-dlhead"><div><h3>📅 ' + esc(t('erp.dl.title')) + '</h3><p>' + esc(t('erp.dl.sub')) + '</p></div>' +
      '<span class="erp-count">' + esc(t('erp.f.count', { n: rows.length })) + ' · ' + esc(t('erp.a.conf')) + ' ' + num(AR.conf) + '</span></div>';
    if (!rows.length) {
      h += '<div class="erp-empty">' + esc(t(mo === 'all' ? 'erp.dash.none' : 'erp.dash.empty')) + '</div>';
    } else {
      h += '<div class="erp-tblwrap d-only"><table class="erp-tbl erp-dtbl"><thead><tr>' +
        '<th>' + esc(t('erp.c.date')) + '</th>' +
        '<th>' + esc(t('erp.c.country')) + '</th>' +
        '<th>' + esc(t('erp.c.region')) + '</th>' +
        '<th>' + esc(t('erp.c.product')) + '</th>' +
        (adm ? '<th>' + esc(t('erp.c.partner')) + '</th>' : '') +
        '<th class="num">' + esc(t('erp.c.pax')) + '</th>' +
        '<th class="num">' + esc(t('erp.c.fill')) + '</th>' +
        '<th>' + esc(t('erp.c.state')) + '</th>' +
        '<th class="num">' + esc(t('erp.c.book')) + '</th>' +
        '<th class="num">' + esc(adm ? t('erp.c.sales') : t('erp.c.comm')) + '</th>' +
        (adm ? '<th class="num">' + esc(t('erp.c.profit')) + '</th>' : '') +
        '<th class="act"></th></tr></thead><tbody>';
      for (var q = 0; q < rows.length; q++) {
        var eq = rows[q], cq = calc(eq);
        h += '<tr data-erp="ev-open" data-id="' + esc(eq.id) + '">' +
          '<td class="mono">' + esc(fwd(eq.dep)) + '</td>' +
          '<td><span class="erp-badge ' + (eq.scope === 'domestic' ? 'dom' : 'out') + '">' + (CFLAG[eq.country] || '🌏') + ' ' + esc(t(eq.country)) + '</span></td>' +
          '<td>' + esc(t(eq.region)) + '</td>' +
          '<td><span class="nm">' + esc(t(eq.key)) + '</span></td>' +
          (adm ? '<td>' + esc(t(eq.partner)) + '</td>' : '') +
          '<td class="num">' + num(cq.conf) + ' / ' + num(cq.target) + '</td>' +
          '<td class="num"><span class="fill' + (cq.fill < 70 ? ' warn' : '') + '">' + cq.fill + '%</span></td>' +
          '<td><span class="erp-badge ' + (eq.ready ? 'ready' : 'wait') + '">' + (eq.ready ? '✓ ' : '… ') + esc(t(eq.ready ? 'erp.badge.ready' : 'erp.badge.collecting')) + '</span></td>' +
          '<td class="num">' + num(eq.book) + '</td>' +
          '<td class="num">' + won(adm ? cq.sales : cq.comm) + '</td>' +
          (adm ? '<td class="num">' + won(cq.profit) + '</td>' : '') +
          '<td class="act"><button type="button" class="erp-step" data-erp="ev-dec" data-id="' + esc(eq.id) + '" aria-label="' + esc(t('erp.ev.sub')) + '">−</button>' +
          '<button type="button" class="erp-step plus" data-erp="ev-inc" data-id="' + esc(eq.id) + '" aria-label="' + esc(t('erp.ev.add')) + '">+</button></td></tr>';
      }
      h += '</tbody></table></div><div class="erp-dlist">';
      for (var q2 = 0; q2 < rows.length; q2++) h += dashCard(rows[q2]);
      h += '</div>';
    }
    return h + '</section>';
  }

  function ctyCard(key, flag, label, a, on) {
    var adm = isAdmin();
    return '<button type="button" class="erp-ctcard' + (on ? ' on' : '') + '" data-erp="ct" data-v="' + esc(key) + '">' +
      '<span class="fl">' + flag + '</span>' +
      '<span class="nm">' + esc(label) + '</span>' +
      '<span class="ln"><b>' + num(a.n) + '</b> ' + esc(t('erp.a.events')) + ' · <b>' + num(a.conf) + '</b>/' + num(a.target) + '</span>' +
      '<span class="bar"><i style="width:' + Math.min(100, a.fill) + '%"></i></span>' +
      '<span class="ft">' + esc(t('erp.a.ready')) + ' ' + num(a.ready) + ' · ' + esc(t('erp.a.wait')) + ' ' + num(a.wait) + ' · ' + esc(t('erp.a.book')) + ' ' + num(a.book) + '</span>' +
      '<span class="mn">' + (adm ? esc(t('erp.c.sales')) + ' ' + won(a.sales) : esc(t('erp.a.comm')) + ' ' + won(a.comm)) + '</span>' +
      '</button>';
  }

  function dashCard(e) {
    var c = calc(e), adm = isAdmin();
    var dd = diffDays(todayStr(), e.dep);
    return '<article class="erp-dcard' + (e.ready ? ' ready' : '') + '" data-erp="ev-open" data-id="' + esc(e.id) + '">' +
      '<div class="hd"><span class="dt">' + esc(fwd(e.dep)) + '</span>' +
      '<span class="erp-badge ' + (e.scope === 'domestic' ? 'dom' : 'out') + '">' + (CFLAG[e.country] || '🌏') + ' ' + esc(t(e.country)) + '</span>' +
      '<span class="erp-badge ' + (e.ready ? 'ready' : 'wait') + '">' + (e.ready ? '✓ ' : '… ') + esc(t(e.ready ? 'erp.badge.ready' : 'erp.badge.collecting')) + '</span>' +
      (dd >= 0 && dd <= 7 ? '<span class="erp-badge dday soon">' + esc(dd === 0 ? t('erp.ev.today') : t('erp.ev.day', { n: dd })) + '</span>' : '') +
      '</div>' +
      '<h3>' + esc(t(e.key)) + '</h3>' +
      '<div class="sub">' + esc(t(e.region)) + (adm ? ' · ' + esc(t(e.partner)) : '') + '</div>' +
      '<div class="g4">' +
        '<div class="conf"><b>' + num(c.conf) + '</b><span>' + esc(t('erp.a.conf')) + '</span></div>' +
        '<div><b>' + num(c.target) + '</b><span>' + esc(t('erp.a.target')) + '</span></div>' +
        '<div><b>' + c.fill + '%</b><span>' + esc(t('erp.c.fill')) + '</span></div>' +
        '<div><b>' + num(e.book) + '</b><span>' + esc(t('erp.c.book')) + '</span></div>' +
      '</div>' +
      '<div class="bar erp-bar" style="height:6px"><i class="c" style="width:' + Math.min(100, c.fill) + '%"></i></div>' +
      '<div class="money">' + esc(adm ? t('erp.c.sales') : t('erp.c.comm')) + ' ' + won(adm ? c.sales : c.comm) +
        (adm ? '<span class="comm">' + esc(t('erp.c.profit')) + ' ' + won(c.profit) + '</span>' : '') + '</div>' +
      '<div class="foot">' +
        '<button type="button" class="erp-step" data-erp="ev-dec" data-id="' + esc(e.id) + '" aria-label="' + esc(t('erp.ev.sub')) + '">−</button>' +
        '<button type="button" class="erp-step plus" data-erp="ev-inc" data-id="' + esc(e.id) + '" aria-label="' + esc(t('erp.ev.add')) + '">+</button>' +
        '<button type="button" class="erp-more" data-erp="ev-open" data-id="' + esc(e.id) + '">' + esc(t('erp.ev.detail')) + ' ›</button>' +
      '</div></article>';
  }

  function settleSection(list) {
    var rows = list.filter(function (e) { return calc(e).comm > 0; });
    var title = isAdmin() ? t('erp.set.title') : t('erp.set.mine');
    var sub = isAdmin() ? t('erp.set.sub') : t('erp.role.scopePartner');
    var h = '<section class="erp-sec"><div class="erp-sech"><div><h2>🤝 ' + esc(title) + '</h2><p>' + esc(sub) + '</p></div></div>' +
      '<div class="erp-tblwrap d-only"><table class="erp-tbl"><thead><tr>' +
      '<th>' + esc(t('erp.set.event')) + '</th>' +
      (isAdmin() ? '<th class="c-seller">' + esc(t('erp.set.partner')) + '</th>' : '') +
      '<th class="c-rate">' + esc(t('erp.set.rate')) + '</th>' +
      '<th style="text-align:right">' + esc(t('erp.set.amount')) + '</th>' +
      '<th>' + esc(t('erp.set.status')) + '</th>' +
      (isAdmin() ? '<th class="act"></th>' : '') +
      '</tr></thead><tbody>';
    if (!rows.length) h += '<tr><td colspan="6" style="text-align:center;color:#8AA6AF">' + esc(t('erp.empty')) + '</td></tr>';
    for (var i = 0; i < rows.length; i++) {
      var e = rows[i], c = calc(e);
      h += '<tr>' +
        '<td><span class="nm">' + esc(t(e.key)) + '<small>' + esc(fdateShort(e.dep)) + '</small></span></td>' +
        (isAdmin() ? '<td class="c-seller">' + esc(t(e.partner)) + '</td>' : '') +
        '<td class="c-rate">' + (+e.commRate).toFixed(1) + '%</td>' +
        '<td class="num">' + won(c.comm) + '</td>' +
        '<td><span class="erp-pill ' + (e.settle ? 'settled' : 'wait') + '">' + esc(t(e.settle ? 'erp.set.approved' : 'erp.set.wait')) + '</span></td>' +
        (isAdmin() ? '<td class="act">' + (e.settle ? '' : '<button type="button" class="erp-btn solid" data-erp="set-approve" data-id="' + esc(e.id) + '">' + esc(t('erp.set.approve')) + '</button>') + '</td>' : '') +
        '</tr>';
    }
    return h + '</tbody></table></div>' + settleCards(rows) + '</section>';
  }

  function settleCards(rows) {
    var h = '<div class="erp-slist">';
    if (!rows.length) return h + '<div class="erp-empty">' + esc(t('erp.empty')) + '</div></div>';
    for (var i = 0; i < rows.length; i++) {
      var e = rows[i], c = calc(e);
      h += '<article class="erp-s"><div class="tx"><b>' + esc(t(e.key)) + '</b>' +
        '<small>' + esc(t(e.partner)) + ' · ' + (+e.commRate).toFixed(1) + '% · ' + esc(fdateShort(e.dep)) + '</small></div>' +
        '<div class="amt"><b>' + won(c.comm) + '</b><small>' + esc(t(e.settle ? 'erp.set.approved' : 'erp.set.wait')) + '</small></div>' +
        (isAdmin() && !e.settle ? '<button type="button" class="erp-btn solid" data-erp="set-approve" data-id="' + esc(e.id) + '">' + esc(t('erp.set.approve')) + '</button>' : '') +
        '</article>';
    }
    return h + '</div>';
  }

  /* ---- MK shopping ---- */
  function mkView() {
    if (S.role === 'partner') return '<div class="erp-empty" style="margin-top:18px">✈️ ' + esc(t('erp.noMK')) + '</div>';
    var list = ordList();
    return filtersMK(list) + kpisMK(list) + ordersSection(list) + productsSection(list) + sellersSection(list);
  }

  function filtersMK(list) {
    var cats = [['all', 'erp.f.catAll'], ['domestic', 'erp.f.catDomestic'], ['direct', 'erp.f.catDirect'], ['trade', 'erp.f.catTrade']];
    var chips = '';
    for (var i = 0; i < cats.length; i++) {
      chips += '<button type="button" class="erp-chip' + (U.cat === cats[i][0] ? ' on' : '') + '" data-erp="cat" data-v="' + cats[i][0] + '">' + esc(t(cats[i][1])) + '</button>';
    }
    var sellers = uniq(S.orders.map(function (o) { return o.seller; })).sort();
    return '<div class="erp-filters"><div class="erp-frow">' +
      '<div class="erp-chips" role="group">' + chips + '</div>' +
      '<span class="erp-count">' + esc(t('erp.f.count', { n: list.length })) + '</span>' +
      '<button type="button" class="erp-reset" data-erp="reset">↺ ' + esc(t('erp.f.reset')) + '</button>' +
      '</div><div class="erp-frow">' +
      (isAdmin() ? '<label class="erp-sel"><span class="lbl">' + esc(t('erp.f.seller')) + '</span><select data-erp-f="seller">' +
        opt(sellers.map(function (s) { return [s, t(s)]; }), U.seller, 'erp.f.sellerAll') + '</select></label>' : '') +
      '</div></div>';
  }

  function kpisMK(list) {
    var gmv = sum(list, function (o) { return +o.amount || 0; });
    var fee = sum(list, function (o) { return ocalc(o).fee; });
    var pend = sum(list.filter(function (o) { var c = ocalc(o); return !c.settled && !c.payable; }), function (o) { return ocalc(o).net; });
    var ready = sum(list.filter(function (o) { return ocalc(o).payable; }), function (o) { return ocalc(o).net; });
    var done = sum(list.filter(function (o) { return o.settled; }), function (o) { return ocalc(o).net; });
    var ship = list.filter(function (o) { return o.status === 'ship'; }).length;
    return '<div class="erp-kpis">' +
      kpi('hl', t('erp.mk.gmv'), won(gmv), '') +
      kpi('', t('erp.mk.orders'), num(list.length), esc(t('erp.st.ship')) + ' ' + ship) +
      kpi('', t('erp.mk.fee'), won(fee), '6–8%') +
      kpi('warn', t('erp.mk.pending'), won(pend + ready), esc(t('erp.mk.pendingSub'))) +
      kpi('ok', t('erp.mk.ready'), won(ready), '') +
      kpi('', t('erp.mk.settled'), won(done), '') +
      '</div>';
  }

  function stPill(o) {
    var k = o.status === 'conf' ? 'conf' : (o.status === 'ship' ? 'ship' : 'paid');
    return '<span class="erp-pill ' + k + '"><i class="erp-dot2"></i>' + esc(t('erp.st.' + k)) + '</span>';
  }
  function settleCell(o) {
    var c = ocalc(o);
    if (c.settled) return '<span class="erp-pill settled">✓ ' + esc(t('erp.mk.settled')) + '</span><small style="display:block;color:#8AA6AF;margin-top:3px">' + esc(fdateShort(o.settledAt)) + '</small>';
    if (!o.confirmedAt) return '<span class="erp-pill wait">' + esc(t('erp.mk.notYet')) + '</span>';
    if (c.payable) return '<span class="erp-pill ready">' + esc(t('erp.mk.ready')) + '</span><small style="display:block;color:#8AA6AF;margin-top:3px">' + esc(t('erp.mk.due', { d: fdateShort(c.due) })) + '</small>';
    return '<span class="erp-pill wait">' + esc(t('erp.mk.dday', { n: c.dday })) + '</span><small style="display:block;color:#8AA6AF;margin-top:3px">' + esc(t('erp.mk.due', { d: fdateShort(c.due) })) + '</small>';
  }
  function orderAction(o) {
    var c = ocalc(o), h = '';
    if (o.status === 'paid') h += '<button type="button" class="erp-btn" data-erp="ord-next" data-id="' + esc(o.id) + '">' + esc(t('erp.mk.nextShip')) + '</button>';
    else if (o.status === 'ship') h += '<button type="button" class="erp-btn" data-erp="ord-next" data-id="' + esc(o.id) + '">' + esc(t('erp.mk.nextConf')) + '</button>';
    else if (isAdmin() && c.payable && !o.settled) h += '<button type="button" class="erp-btn solid" data-erp="ord-settle" data-id="' + esc(o.id) + '">' + esc(t('erp.mk.approve')) + '</button>';
    return h;
  }

  function ordersSection(list) {
    var h = '<section class="erp-sec"><div class="erp-sech"><div><h2>🧾 ' + esc(t('erp.mk.table')) + '</h2><p>' + esc(t('erp.mk.tableSub')) + '</p></div></div>' +
      '<div class="erp-tblwrap d-only"><table class="erp-tbl"><thead><tr>' +
      '<th>' + esc(t('erp.mk.no')) + '</th>' +
      '<th>' + esc(t('erp.mk.product')) + '</th>' +
      (isAdmin() ? '<th class="c-seller">' + esc(t('erp.mk.seller')) + '</th>' : '') +
      '<th class="c-cat">' + esc(t('erp.mk.cat')) + '</th>' +
      '<th class="c-date">' + esc(t('erp.mk.paidAt')) + '</th>' +
      '<th style="text-align:right">' + esc(t('erp.mk.amount')) + '</th>' +
      '<th class="c-rate">' + esc(t('erp.mk.rate')) + '</th>' +
      '<th class="c-fee" style="text-align:right">' + esc(t('erp.mk.feeAmt')) + '</th>' +
      '<th style="text-align:right">' + esc(t('erp.mk.net')) + '</th>' +
      '<th>' + esc(t('erp.mk.ship')) + '</th>' +
      '<th>' + esc(t('erp.mk.settle')) + '</th>' +
      '<th class="act"></th>' +
      '</tr></thead><tbody>';
    if (!list.length) h += '<tr><td colspan="12" style="text-align:center;color:#8AA6AF">' + esc(t('erp.emptyMK')) + '</td></tr>';
    for (var i = 0; i < list.length; i++) {
      var o = list[i], c = ocalc(o);
      h += '<tr>' +
        '<td class="mono">' + esc(o.id) + '</td>' +
        '<td><span class="nm">' + esc(t('erp.pd.' + o.pd)) + '<small>' + o.qty + ' × ' + won(o.amount / o.qty) + '</small></span></td>' +
        (isAdmin() ? '<td class="c-seller">' + esc(t(o.seller)) + '</td>' : '') +
        '<td class="c-cat">' + esc(t('erp.mk.cat' + o.cat.charAt(0).toUpperCase() + o.cat.slice(1))) + '</td>' +
        '<td class="c-date mono">' + esc(o.paidAt) + '</td>' +
        '<td class="num">' + won(c.amt) + '</td>' +
        '<td class="c-rate">' + (+o.feeRate).toFixed(1) + '%</td>' +
        '<td class="c-fee num" style="font-weight:700;color:#6B8683">' + won(c.fee) + '</td>' +
        '<td class="num">' + won(c.net) + '</td>' +
        '<td>' + stPill(o) + '</td>' +
        '<td>' + settleCell(o) + '</td>' +
        '<td class="act">' + orderAction(o) + '</td>' +
        '</tr>';
    }
    return h + '</tbody></table></div>' + orderCards(list) + '</section>';
  }

  function orderCards(list) {
    var h = '<div class="erp-omlist">';
    if (!list.length) return h + '<div class="erp-empty">' + esc(t('erp.emptyMK')) + '</div></div>';
    for (var i = 0; i < list.length; i++) {
      var o = list[i], c = ocalc(o);
      h += '<article class="erp-om">' +
        '<div class="erp-omtop"><span class="mono">' + esc(o.id) + '</span>' + stPill(o) + '</div>' +
        '<h3>' + esc(t('erp.pd.' + o.pd)) + '</h3>' +
        '<div class="meta">' + esc(t(o.seller)) + ' · ' + esc(t('erp.mk.cat' + o.cat.charAt(0).toUpperCase() + o.cat.slice(1))) + ' · ' + o.qty + ' × ' + won(o.amount / o.qty) + ' · ' + esc(fdateShort(o.paidAt)) + '</div>' +
        '<div class="erp-omgrid">' +
          '<div><span>' + esc(t('erp.mk.amount')) + '</span><b>' + won(c.amt) + '</b></div>' +
          '<div><span>' + esc(t('erp.mk.feeAmt')) + ' ' + (+o.feeRate).toFixed(1) + '%</span><b>' + won(c.fee) + '</b></div>' +
          '<div class="net"><span>' + esc(t('erp.mk.net')) + '</span><b>' + won(c.net) + '</b></div>' +
        '</div>' +
        '<div class="erp-omfoot"><span class="st">' + esc(t('erp.mk.settle')) + '</span>' + settleCell(o) + orderAction(o) + '</div>' +
        '</article>';
    }
    return h + '</div>';
  }

  function productsSection(list) {
    if (!isAdmin()) return '';
    var map = {};
    for (var i = 0; i < list.length; i++) {
      var o = list[i], c = ocalc(o), g = map[o.pd] || (map[o.pd] = { n: 0, gmv: 0, fee: 0, pend: 0, ready: 0, seller: o.seller });
      g.n++; g.gmv += c.amt; g.fee += c.fee;
      if (c.settled) { /* paid out */ } else if (c.payable) g.ready += c.net; else g.pend += c.net;
    }
    var keys = Object.keys(map).sort(function (a, b) { return map[b].gmv - map[a].gmv; });
    var h = '<section class="erp-sec"><div class="erp-sech"><div><h2>📦 ' + esc(t('erp.mk.products')) + '</h2><p>' + esc(t('erp.mk.tableSub')) + '</p></div></div>' +
      '<div class="erp-tblwrap"><table class="erp-tbl"><thead><tr>' +
      '<th>' + esc(t('erp.mk.product')) + '</th>' +
      '<th class="c-seller">' + esc(t('erp.mk.seller')) + '</th>' +
      '<th style="text-align:right">' + esc(t('erp.mk.sumOrders')) + '</th>' +
      '<th style="text-align:right">' + esc(t('erp.mk.sumGmv')) + '</th>' +
      '<th class="c-fee" style="text-align:right">' + esc(t('erp.mk.sumFee')) + '</th>' +
      '<th style="text-align:right">' + esc(t('erp.mk.sumPending')) + '</th>' +
      '<th style="text-align:right">' + esc(t('erp.mk.sumReady')) + '</th>' +
      '</tr></thead><tbody>';
    for (var k = 0; k < keys.length; k++) {
      var key = keys[k], g2 = map[key];
      h += '<tr><td><span class="nm">' + esc(t('erp.pd.' + key)) + '</span></td>' +
        '<td class="c-seller">' + esc(t(g2.seller)) + '</td>' +
        '<td class="num">' + g2.n + '</td>' +
        '<td class="num">' + won(g2.gmv) + '</td>' +
        '<td class="c-fee num" style="font-weight:700;color:#6B8683">' + won(g2.fee) + '</td>' +
        '<td class="num" style="color:#B4720E">' + won(g2.pend) + '</td>' +
        '<td class="num" style="color:#0A7F5F">' + won(g2.ready) + '</td></tr>';
    }
    return h + '</tbody></table></div></section>';
  }

  function sellersSection(list) {
    if (!isAdmin()) return '';
    var map = {};
    for (var i = 0; i < list.length; i++) {
      var o = list[i], c = ocalc(o), g = map[o.seller] || (map[o.seller] = { n: 0, gmv: 0, fee: 0, pend: 0, ready: 0, done: 0 });
      g.n++; g.gmv += c.amt; g.fee += c.fee;
      if (c.settled) g.done += c.net; else if (c.payable) g.ready += c.net; else g.pend += c.net;
    }
    var keys = Object.keys(map).sort(function (a, b) { return map[b].gmv - map[a].gmv; });
    var h = '<section class="erp-sec"><div class="erp-sech"><div><h2>🏪 ' + esc(t('erp.mk.sellers')) + '</h2><p>' + esc(t('erp.mk.tableSub')) + '</p></div></div>' +
      '<div class="erp-tblwrap"><table class="erp-tbl"><thead><tr>' +
      '<th>' + esc(t('erp.mk.seller')) + '</th>' +
      '<th style="text-align:right">' + esc(t('erp.mk.sumOrders')) + '</th>' +
      '<th style="text-align:right">' + esc(t('erp.mk.sumGmv')) + '</th>' +
      '<th class="c-fee" style="text-align:right">' + esc(t('erp.mk.sumFee')) + '</th>' +
      '<th style="text-align:right">' + esc(t('erp.mk.sumPending')) + '</th>' +
      '<th style="text-align:right">' + esc(t('erp.mk.sumReady')) + '</th>' +
      '<th class="c-done" style="text-align:right">' + esc(t('erp.mk.sumSettled')) + '</th>' +
      '</tr></thead><tbody>';
    for (var k = 0; k < keys.length; k++) {
      var s = keys[k], g2 = map[s];
      h += '<tr><td><span class="nm">' + esc(t(s)) + '</span></td>' +
        '<td class="num">' + g2.n + '</td>' +
        '<td class="num">' + won(g2.gmv) + '</td>' +
        '<td class="c-fee num" style="font-weight:700;color:#6B8683">' + won(g2.fee) + '</td>' +
        '<td class="num" style="color:#B4720E">' + won(g2.pend) + '</td>' +
        '<td class="num" style="color:#0A7F5F">' + won(g2.ready) + '</td>' +
        '<td class="c-done num" style="color:#6B8683">' + won(g2.done) + '</td></tr>';
    }
    return h + '</tbody></table></div></section>';
  }

  /* ---- overlays ---- */
  function overlays() {
    var h = '';
    if (U.m) h += modalEvent();
    if (U.pin) h += modalPin();
    if (U.pick) h += modalPick();
    return h;
  }

  function modalEvent() {
    var e = null;
    for (var i = 0; i < S.events.length; i++) if (S.events[i].id === U.m.id) e = S.events[i];
    if (!e) return '';
    var c = calc(e);
    return '<div class="erp-ov" data-erp="ev-bg"><div class="erp-modal" role="dialog" aria-modal="true" aria-label="' + esc(t('erp.md.title')) + '">' +
      '<header><div><b>' + esc(t(e.key)) + '</b><small>' + esc(t(e.region)) + ' · ' + esc(t(e.partner)) + ' · ' + esc(fdate(e.dep)) + '</small></div>' +
      '<button type="button" class="erp-x" data-erp="ev-close" aria-label="' + esc(t('erp.md.cancel')) + '">✕</button></header>' +
      '<div class="body">' +
        '<fieldset class="erp-fieldset"><h4>' + esc(t('erp.md.people')) + '</h4><div class="erp-grid5">' +
          mi('target', t('erp.board.target'), e.target) + mi('conf', t('erp.board.conf'), e.conf) +
          mi('wait', t('erp.board.wait'), e.wait) + mi('cancel', t('erp.board.cancel'), e.cancel) +
          '<div class="erp-fld"><label>' + esc(t('erp.board.left')) + '</label><input id="erpLeft" value="' + c.left + '" disabled></div>' +
        '</div>' +
        '<label class="erp-toggle" style="margin-top:8px"><input type="checkbox" id="erpReady"' + (e.ready ? ' checked' : '') + (isAdmin() ? '' : ' disabled') + '> ' + esc(t('erp.md.ready')) + '</label></fieldset>' +
        (e.rooms ? '<fieldset class="erp-fieldset"><h4>' + esc(t('erp.room.title')) + '</h4><div class="erp-grid3">' +
          mi('double', t('erp.room.double'), e.rooms.double) + mi('single', t('erp.room.single'), e.rooms.single) +
          '<div class="erp-fld"><label>' + esc(t('erp.room.twin')) + '</label><input id="erpTwin" value="' + c.twin + '" disabled></div>' +
        '</div><p class="erp-hint">' + esc(t('erp.md.auto')) + '</p></fieldset>' : '') +
        '<fieldset class="erp-fieldset"><h4>' + esc(t('erp.md.money')) + '</h4>' +
        (isAdmin() ? '<div class="erp-grid2">' +
          mi('price', t('erp.md.price'), e.price, 1) + mi('commRate', t('erp.md.rate'), e.commRate) +
          mi('paid', t('erp.md.paid'), e.paid, 1) + mi('cost', t('erp.md.cost'), e.cost, 1) +
        '</div>' : '') +
        '<div class="erp-calc" style="margin-top:9px">' +
          '<div><span>' + esc(t('erp.md.sales')) + '</span><b id="erpCSales">' + won(c.sales) + '</b></div>' +
          (isAdmin() ? '<div><span>' + esc(t('erp.md.due')) + '</span><b id="erpCDue">' + won(c.due) + '</b></div>' : '') +
          '<div><span>' + esc(t('erp.md.comm')) + '</span><b id="erpCComm">' + won(c.comm) + '</b></div>' +
          (isAdmin() ? '<div><span>' + esc(t('erp.md.profit')) + '</span><b id="erpCProfit" class="' + (c.profit >= 0 ? 'pos' : 'neg') + '">' + won(c.profit) + '</b></div>' : '') +
        '</div>' +
        '<div class="erp-fld" style="margin-top:9px"><label>' + esc(t('erp.md.memo')) + '</label><textarea id="erpMemo" placeholder="' + esc(t('erp.md.memoPh')) + '">' + esc(e.memo || '') + '</textarea></div>' +
        (isAdmin() ? '' : '<p class="erp-hint">' + esc(t('erp.md.hidden')) + '</p>') +
        '</fieldset></div>' +
      '<footer><button type="button" class="erp-btn ghost" data-erp="ev-close">' + esc(t('erp.md.cancel')) + '</button>' +
      '<button type="button" class="erp-btn solid" data-erp="ev-save" data-id="' + esc(e.id) + '">' + esc(t('erp.md.save')) + '</button></footer>' +
      '</div></div>';
  }
  function mi(name, label, val, money) {
    var v = money ? num(val) : esc(val);
    return '<div class="erp-fld"><label>' + esc(label) + '</label><input id="erp_' + name + '" data-mf="' + name + '" type="' + (money ? 'text' : 'number') + '" inputmode="numeric" value="' + v + '"></div>';
  }

  function modalPin() {
    return '<div class="erp-ov" data-erp="pin-bg"><div class="erp-modal" style="width:min(420px,100%)" role="dialog" aria-modal="true" aria-label="' + esc(t('erp.pin.title')) + '">' +
      '<header><div><b>🔒 ' + esc(t('erp.pin.title')) + '</b><small>' + esc(t('erp.pin.sub')) + '</small></div>' +
      '<button type="button" class="erp-x" data-erp="pin-close" aria-label="' + esc(t('erp.pin.cancel')) + '">✕</button></header>' +
      '<div class="body"><div class="erp-fld"><label>' + esc(t('erp.role.admin')) + '</label>' +
      '<input id="erpPin" type="password" autocomplete="off" placeholder="' + esc(t('erp.pin.ph')) + '" value=""></div>' +
      (U.pinErr ? '<div class="erp-err">' + esc(t('erp.pin.err')) + '</div>' : '') +
      '<p class="erp-hint">' + esc(t('erp.pin.partnerCode')) + '</p>' +
      '<button type="button" class="erp-btn ghost" style="margin-top:6px" data-erp="pin-hint">' + esc(t('erp.pin.hint')) + '</button>' +
      (U.hint ? '<code class="erp-code">' + esc(t('erp.pin.hintText')) + '</code>' : '') +
      '</div><footer><button type="button" class="erp-btn ghost" data-erp="pin-close">' + esc(t('erp.pin.cancel')) + '</button>' +
      '<button type="button" class="erp-btn solid" data-erp="pin-ok">' + esc(t('erp.pin.ok')) + '</button></footer></div></div>';
  }

  function modalPick() {
    var travel = S.events.map(function (e) { return e.partner; }).filter(function (v, i, a) { return a.indexOf(v) === i; });
    var sellers = S.orders.map(function (o) { return o.seller; }).filter(function (v, i, a) { return a.indexOf(v) === i; });
    function countEv(p) { var n = 0; for (var i = 0; i < S.events.length; i++) if (S.events[i].partner === p) n++; return n; }
    function countOrd(s) { var n = 0; for (var i = 0; i < S.orders.length; i++) if (S.orders[i].seller === s) n++; return n; }
    function rows(arr, kind, icon) {
      var h = '';
      for (var i = 0; i < arr.length; i++) {
        var sub = kind === 'partner' ? t('erp.picker.events', { n: countEv(arr[i]) }) : t('erp.picker.orders', { n: countOrd(arr[i]) });
        h += '<button type="button" class="erp-pick" data-erp="pick-go" data-kind="' + kind + '" data-v="' + esc(arr[i]) + '">' +
          '<span class="av">' + icon + '</span><span class="tx"><b>' + esc(t(arr[i])) + '</b><small>' + esc(sub) + '</small></span>' +
          '<span class="go">›</span></button>';
      }
      return h;
    }
    return '<div class="erp-ov" data-erp="pick-bg"><div class="erp-modal" role="dialog" aria-modal="true" aria-label="' + esc(t('erp.picker.title')) + '">' +
      '<header><div><b>' + esc(t('erp.picker.title')) + '</b><small>' + esc(t('erp.picker.sub')) + '</small></div>' +
      '<button type="button" class="erp-x" data-erp="pick-close" aria-label="' + esc(t('erp.md.cancel')) + '">✕</button></header>' +
      '<div class="body">' +
      '<h4 style="margin:0 0 7px;font-size:11px;font-weight:800;letter-spacing:.06em;color:#0A8D86">' + esc(t('erp.picker.travel')) + '</h4>' +
      '<div class="erp-picklist">' + rows(travel, 'partner', '✈️') + '</div>' +
      '<h4 style="margin:14px 0 7px;font-size:11px;font-weight:800;letter-spacing:.06em;color:#0A8D86">' + esc(t('erp.picker.mk')) + '</h4>' +
      '<div class="erp-picklist">' + rows(sellers, 'seller', '🛍️') + '</div>' +
      '<p class="erp-hint">' + esc(t('erp.picker.note')) + '</p></div></div></div>';
  }

  /* --------------------------------------------------------------- paint */
  function paint() {
    if (!ROOT) return;
    var y = window.pageYOffset || 0;
    ROOT.innerHTML = hero() + '<div class="container">' + tabs() + roleBar() +
      '<div id="erpPane">' + (U.tab === 'travel' ? travelView() : mkView()) + '</div>' + foot() + '</div>' + overlays();
    try { window.scrollTo(0, y); } catch (e) { /* ignore */ }
  }

  var toastEl = null;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'erp-toast';
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { toastEl.classList.remove('on'); }, 2400);
  }

  function commit() { save(); paint(); }
  function evById(id) { for (var i = 0; i < S.events.length; i++) if (S.events[i].id === id) return S.events[i]; return null; }
  function ordById(id) { for (var i = 0; i < S.orders.length; i++) if (S.orders[i].id === id) return S.orders[i]; return null; }

  function modalPreview() {
    var cur = U.m ? evById(U.m.id) : null;
    function v(id, fallback) { var el = document.getElementById(id); return el ? (+String(el.value).replace(/[^\d.-]/g, '') || 0) : (+fallback || 0); }
    var price = v('erp_price', cur && cur.price);
    var conf = v('erp_conf', cur && cur.conf);
    var paid = v('erp_paid', cur && cur.paid);
    var cost = v('erp_cost', cur && cur.cost);
    var rate = v('erp_commRate', cur && cur.commRate);
    var dbl = v('erp_double', cur && cur.rooms && cur.rooms.double);
    var sgl = v('erp_single', cur && cur.rooms && cur.rooms.single);
    var wait = v('erp_wait', cur && cur.wait);
    var target = v('erp_target', cur && cur.target);
    var sales = conf * price, comm = Math.round(sales * rate / 100), due = Math.max(0, sales - paid), profit = sales - cost - comm;
    set('erpCSales', won(sales)); set('erpCDue', won(due)); set('erpCComm', won(comm));
    var pf = document.getElementById('erpCProfit'); if (pf) { pf.textContent = won(profit); pf.className = profit >= 0 ? 'pos' : 'neg'; }
    set('erpLeft', Math.max(0, target - conf - wait));
    set('erpTwin', Math.max(0, Math.ceil((conf - dbl * 2 - sgl) / 2)));
  }
  function set(id, v) { var el = document.getElementById(id); if (el) el.value = v; }

  /* --------------------------------------------------------------- events */
  function wire(root) {
    if (root.__erpWired) return;
    root.__erpWired = true;

    root.addEventListener('click', function (ev) {
      var el = ev.target && ev.target.closest ? ev.target.closest('[data-erp]') : null;
      if (!el || !root.contains(el)) return;
      var act = el.getAttribute('data-erp'), v = el.getAttribute('data-v'), id = el.getAttribute('data-id');

      if (act === 'tab') { U.tab = v; paint(); return; }
      if (act === 'tv') { U.tv = v; paint(); return; }
      if (act === 'mo') { U.mo = v; U.ct = 'all'; U.drg = 'all'; paint(); return; }
      if (act === 'mo-move') {
        var mm2 = monthKeys();
        if (U.mo === 'all') { U.mo = v === '1' ? (mm2[0] || curYm()) : (mm2[mm2.length - 1] || curYm()); }
        else {
          var ix = mm2.indexOf(U.mo) + (+v);
          if (ix >= 0 && ix < mm2.length) U.mo = mm2[ix];
        }
        U.ct = 'all'; U.drg = 'all'; paint(); return;
      }
      if (act === 'ct') { U.ct = v; U.drg = 'all'; paint(); return; }
      if (act === 'drg') { U.drg = v; paint(); return; }
      if (act === 'scope') { U.scope = v; U.region = 'all'; paint(); return; }
      if (act === 'cat') { U.cat = v; paint(); return; }
      if (act === 'reset') { U.scope = 'all'; U.region = 'all'; U.partner = 'all'; U.cat = 'all'; U.seller = 'all'; U.mo = ''; U.ct = 'all'; U.drg = 'all'; paint(); return; }

      if (act === 'role') {
        if (v === 'admin') {
          if (S.role === 'admin') return;
          U.pin = true; U.pinErr = ''; U.hint = false; paint(); return;
        }
        U.pick = v; paint(); return;
      }
      if (act === 'pin-close') { U.pin = null; U.pinErr = ''; paint(); return; }
      if (act === 'pin-hint') { U.hint = true; paint(); return; }
      if (act === 'pin-ok') {
        var p = (document.getElementById('erpPin') || {}).value || '';
        p = String(p).trim().toUpperCase();
        if (p === 'MTA-ADMIN-2027' || p === 'MTA-ADMIN-2027'.replace(/-/g, '')) {
          S.role = 'admin'; U.pin = null; U.pinErr = ''; U.hint = false; commit(); toast(t('erp.toast.admin')); return;
        }
        if (p === 'MTA2027') { U.pin = null; U.pinErr = ''; U.pick = 'partner'; U.tab = 'travel'; paint(); return; }
        U.pinErr = '1'; U.hint = false; paint(); return;
      }
      if (act === 'pin-bg') { if (ev.target === el) { U.pin = null; U.pinErr = ''; paint(); } return; }

      if (act === 'pick-close' || act === 'pick-bg') {
        if (act === 'pick-bg' && ev.target !== el) return;
        U.pick = null; paint(); return;
      }
      if (act === 'pick-go') {
        var kind = el.getAttribute('data-kind');
        if (kind === 'partner') { S.role = 'partner'; S.partner = v; U.tab = 'travel'; }
        else { S.role = 'seller'; S.seller = v; U.tab = 'mk'; }
        U.pick = null; commit(); toast(t('erp.toast.partner')); return;
      }

      if (act === 'ev-inc' || act === 'ev-dec') {
        var e = evById(id); if (!e) return;
        if (act === 'ev-inc') { if ((+e.conf || 0) + (+e.wait || 0) >= (+e.target || 0)) { /* keep going: overbooking is real */ } e.conf = (+e.conf || 0) + 1; }
        else e.conf = Math.max(0, (+e.conf || 0) - 1);
        commit(); return;
      }
      if (act === 'ev-open') { U.m = { id: id }; paint(); return; }
      if (act === 'ev-close') { U.m = null; paint(); return; }
      if (act === 'ev-bg') { if (ev.target === el) { U.m = null; paint(); } return; }
      if (act === 'ev-save') {
        var e2 = evById(el.getAttribute('data-id')); if (!e2) return;
        e2.target = clamp(val('erp_target'), 0, 9999);
        e2.conf = clamp(val('erp_conf'), 0, 9999);
        e2.wait = clamp(val('erp_wait'), 0, 9999);
        e2.cancel = clamp(val('erp_cancel'), 0, 9999);
        if (e2.rooms) { e2.rooms.double = clamp(val('erp_double'), 0, 999); e2.rooms.single = clamp(val('erp_single'), 0, 999); }
        e2.price = clamp(valOr('erp_price', e2.price), 0, 100000000);
        e2.paid = clamp(valOr('erp_paid', e2.paid), 0, 100000000000);
        e2.cost = clamp(valOr('erp_cost', e2.cost), 0, 100000000000);
        e2.commRate = clamp(valOr('erp_commRate', e2.commRate), 0, 20);
        var rd = document.getElementById('erpReady'); if (rd && isAdmin()) e2.ready = !!rd.checked;
        var mm2 = document.getElementById('erpMemo'); e2.memo = mm2 ? String(mm2.value).slice(0, 200) : '';
        U.m = null; commit(); toast(t('erp.md.saved')); return;
      }
      if (act === 'set-approve') {
        var e3 = evById(id); if (!e3) return;
        e3.settle = true; commit(); toast(t('erp.set.toast')); return;
      }
      if (act === 'ord-next') {
        var o = ordById(id); if (!o) return;
        if (o.status === 'paid') o.status = 'ship';
        else if (o.status === 'ship') { o.status = 'conf'; o.confirmedAt = todayStr(); }
        commit(); toast(t('erp.mk.toast')); return;
      }
      if (act === 'ord-settle') {
        var o2 = ordById(id); if (!o2) return;
        o2.settled = true; o2.settledAt = todayStr(); commit(); toast(t('erp.mk.toastSettled')); return;
      }
      if (act === 'reset-demo') {
        var yes = true;
        try { yes = window.confirm(t('erp.reset.confirm')); } catch (e) { yes = true; }
        if (yes) { reset(); toast(t('erp.reset.done')); }
        return;
      }
      if (act === 'sb') {
        U.sb = 'checking'; paint();
        var ctl = window.AbortController ? new AbortController() : null;
        var tm = setTimeout(function () { if (ctl) ctl.abort(); }, 6000);
        var opts = { method: 'GET', headers: { apikey: SB.key, Authorization: 'Bearer ' + SB.key } };
        if (ctl) opts.signal = ctl.signal;
        fetch(SB.url + '/auth/v1/health', opts).then(function (r) {
          clearTimeout(tm); U.sb = r && r.ok ? 'ok' : 'fail'; paint();
          toast(t(U.sb === 'ok' ? 'erp.sb.ok' : 'erp.sb.fail'));
        })['catch'](function () {
          clearTimeout(tm); U.sb = 'fail'; paint(); toast(t('erp.sb.fail'));
        });
        return;
      }
    });

    root.addEventListener('change', function (ev) {
      var el = ev.target;
      if (!el || !el.getAttribute) return;
      var f = el.getAttribute('data-erp-f');
      if (f) {
        var v = el.value;
        if (f === 'region') U.region = v;
        if (f === 'partner') U.partner = v;
        if (f === 'seller') U.seller = v;
        paint(); return;
      }
      if (el.getAttribute('data-mf')) modalPreview();
    });
    root.addEventListener('input', function (ev) {
      var el = ev.target;
      if (el && el.getAttribute && el.getAttribute('data-mf')) modalPreview();
    });
    root.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Enter') return;
      if (ev.target && ev.target.id === 'erpPin') {
        ev.preventDefault();
        var ok = root.querySelector('[data-erp="pin-ok"]');
        if (ok) ok.click();
      }
    });
  }
  function val(id) { var el = document.getElementById(id); return el ? +String(el.value).replace(/[^\d.-]/g, '') || 0 : 0; }
  function valOr(id, cur) { var el = document.getElementById(id); return el ? (+String(el.value).replace(/[^\d.-]/g, '') || 0) : (+cur || 0); }

  /* --------------------------------------------------------------- mount */
  function mount(el, opts) {
    if (!el) return;
    ROOT = el;
    if (opts && opts.lang && LANGS.indexOf(opts.lang) >= 0) LANG = opts.lang;
    if (!LANG) LANG = 'ko';
    if (!S) S = load();
    wire(el);
    paint();
  }

  function audit() {
    var bad = [], keys = Object.keys(I18);
    for (var i = 0; i < keys.length; i++) {
      var row = I18[keys[i]];
      if (!row || row.length !== LANGS.length) { bad.push(keys[i]); continue; }
      for (var j = 0; j < row.length; j++) if (!row[j]) { bad.push(keys[i]); break; }
    }
    var miss = [], uk = Object.keys(used);
    for (var k = 0; k < uk.length; k++) if (!I18[uk[k]]) miss.push(uk[k]);
    return { version: V, langs: LANGS.slice(), keys: keys.length, badRows: bad, usedKeys: uk.length, usedMissing: miss };
  }
  function reset() { try { localStorage.removeItem(K); } catch (e) { /* ignore */ } S = seed(); U.m = null; U.pin = null; U.pick = null; paint(); }

  window.ERP = {
    v: V,
    mount: mount,
    audit: audit,
    reset: reset,
    lang: function (l) { if (LANGS.indexOf(l) >= 0) { LANG = l; paint(); } return LANG; },
    state: function () { return S; },
    ui: function () { return U; }
  };

  /* Direct #erp load: the main app boots before this file is parsed, so it
     could not mount us yet — mount ourselves once the DOM is ready. */
  function boot() {
    var el = document.getElementById('view-erp');
    if (!el || el.__erpWired) return;
    var h = location.hash || '';
    if (h.indexOf('#erp') !== 0) return;
    var lang = '';
    try {
      var hl = String(document.documentElement.lang || '').slice(0, 2).toLowerCase();
      if (LANGS.indexOf(hl) >= 0) lang = hl;
    } catch (e) { /* ignore */ }
    if (!lang) {
      try {
        var st = JSON.parse(localStorage.getItem('morningkorea_demo_v1') || 'null');
        if (st && LANGS.indexOf(st.lang) >= 0) lang = st.lang;
      } catch (e2) { /* ignore */ }
    }
    mount(el, { lang: lang || 'ko' });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
