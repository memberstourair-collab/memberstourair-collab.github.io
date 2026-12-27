/*
  MEMBERS Tour / MAN TO MAN Korea — proprietary file: mta-auth.js
  © 2026 MAN TO MAN Korea · MEMBERS Tour. All rights reserved.
  Unauthorized reproduction, distribution or automated collection is prohibited.
  https://memberstourkorea.com/rights.html · https://mantomankorea.com/rights.html

  회원가입 · 소셜 로그인 · 내 계정 — 두 사이트 공용 (2026-12-16)
  · 이메일·비밀번호 가입/로그인 = Supabase Auth 실동작 (signUp · token?grant_type=password · logout)
  · 소셜 4종(카카오 · 구글 · 네이버 · Apple) = Supabase /auth/v1/authorize 리다이렉트
    - 아직 Provider 가 켜지지 않았으면 /auth/v1/settings 로 먼저 확인하고,
      화면을 떠나지 않은 채 안내만 띄웁니다(크래시 없음).
    - 네이버는 Supabase Custom Provider 「custom:naver」 (2026-12-25 개통 · naver-userinfo Edge Function 경유)
      · /auth/v1/settings 의 external 목록에는 custom:* 이 오지 않으므로 설정 확인 없이 바로 authorize 로 보냅니다.
  · 비회원(게스트) 이용은 그대로 — 로그인은 선택입니다 (Apple App Store 심사 규정).
  · 로그인하면 이름·이메일·연락처가 「내 예약」과 Mtalk 에 자동으로 채워집니다.
  · member_profiles 저장(로그인한 본인 행만, RLS) — 표가 없으면 조용히 건너뜁니다.
  13개 국어 UI.
*/
(function () {
  'use strict';
  var V = '20261225a';
  if (window.MTA_ACCOUNT && window.MTA_ACCOUNT.v === V) return;

  var SB = {
    url: 'https://bbrdnbmhdpkxvzoqtbjs.supabase.co',
    key: 'sb_publishable_KRQt77DpmURpjOVdbA8Qpg_plVaDsHT'
  };
  var HN = String(location.hostname || '');
  var SITE = window.MTA_BOOK_SITE ||
    (document.documentElement.getAttribute('data-site') || '') ||
    (/mantoman|mm\./i.test(HN) ? 'mm' : (/memberstour|mt\./i.test(HN) ? 'mt' : '')) || 'mt';
  SITE = (SITE === 'mm') ? 'mm' : 'mt';
  var IS_MM = SITE === 'mm';
  var BRAND = IS_MM ? '맨투맨코리아' : '멤버스투어';

  var K = {
    sess: 'mta_auth_session_v1',
    prof: 'mta_member_profile_v1',
    who: 'mta_mybook_who_v1',
    talk: 'mta_talk_me_' + SITE + '_v1'
  };

  /* ---------------------------------------------------------------- i18n */
  var LANGS = ['ko', 'en', 'zh', 'ja', 'ru', 'es', 'vi', 'th', 'id', 'zh-TW', 'fr', 'ar', 'hi'];
  var LNAME = {
    ko: '한국어', en: 'English', zh: '中文', ja: '日本語', ru: 'Русский', es: 'Español',
    vi: 'Tiếng Việt', th: 'ไทย', id: 'Bahasa Indonesia', 'zh-TW': '繁體中文',
    fr: 'Français', ar: 'العربية', hi: 'हिन्दी'
  };
  var STR = {
    btn: ['로그인', 'Sign in', '登录', 'ログイン', 'Вход', 'Entrar', 'Đăng nhập', 'เข้าสู่ระบบ', 'Masuk', '登入', 'Connexion', 'تسجيل الدخول', 'साइन इन'],
    btnJoin: ['로그인 · 내 계정', 'Sign in · My account', '登录 · 我的账户', 'ログイン・マイページ', 'Вход · Мой аккаунт', 'Entrar · Mi cuenta', 'Đăng nhập · Tài khoản', 'เข้าสู่ระบบ · บัญชีของฉัน', 'Masuk ·Akun saya', '登入 · 我的帳戶', 'Connexion · Mon compte', 'تسجيل الدخول · حسابي', 'साइन इन · मेरा खाता'],
    title: ['로그인 · 회원가입', 'Sign in · Join', '登录 · 注册', 'ログイン・会員登録', 'Вход · Регистрация', 'Entrar · Registrarse', 'Đăng nhập · Đăng ký', 'เข้าสู่ระบบ · สมัคร', 'Masuk · Daftar', '登入 · 註冊', 'Connexion · Inscription', 'تسجيل الدخول · إنشاء حساب', 'साइन इन · सदस्यता'],
    sub: ['가입하면 예약·후기가 한 계정에 모입니다. 로그인 없이도 그대로 이용하실 수 있어요.',
      'One account keeps your bookings and reviews together. You can use everything without signing in.',
      '一个账户集中管理预订和评价。不登录也能照常使用。',
      '一つのアカウントに予約とレビューがまとまります。ログインなしでも利用できます。',
      'Один аккаунт хранит брони и отзывы. Всем можно пользоваться и без входа.',
      'Una cuenta reúne tus reservas y opiniones. Puedes usar todo sin iniciar sesión.',
      'Một tài khoản lưu đơn đặt chỗ và đánh giá. Bạn vẫn dùng bình thường khi không đăng nhập.',
      'บัญชีเดียวรวมการจองและรีวิว ใช้งานได้โดยไม่ต้องเข้าสู่ระบบ',
      'Satu akun menyimpan pesanan dan ulasan. Semua bisa dipakai tanpa masuk.',
      '一個帳戶集中管理預訂與評論。不登入也能照常使用。',
      'Un compte réunit réservations et avis. Tout reste utilisable sans connexion.',
      'حساب واحد يجمع حجوزاتك وتقييماتك. ويمكنك الاستخدام دون تسجيل الدخول.',
      'एक खाते में बुकिंग और समीक्षाएँ। बिना साइन इन भी सब कुछ चलेगा।'],
    tabIn: ['로그인', 'Sign in', '登录', 'ログイン', 'Вход', 'Entrar', 'Đăng nhập', 'เข้าสู่ระบบ', 'Masuk', '登入', 'Connexion', 'تسجيل الدخول', 'साइन इन'],
    tabJoin: ['회원가입', 'Join', '注册', '会員登録', 'Регистрация', 'Registrarse', 'Đăng ký', 'สมัครสมาชิก', 'Daftar', '註冊', 'Inscription', 'إنشاء حساب', 'सदस्यता'],
    email: ['이메일', 'Email', '邮箱', 'メール', 'Эл. почта', 'Correo', 'Email', 'อีเมล', 'Email', '電子郵件', 'E-mail', 'البريد الإلكتروني', 'ईमेल'],
    password: ['비밀번호', 'Password', '密码', 'パスワード', 'Пароль', 'Contraseña', 'Mật khẩu', 'รหัสผ่าน', 'Kata sandi', '密碼', 'Mot de passe', 'كلمة المرور', 'पासवर्ड'],
    pwPh: ['6자 이상', 'At least 6 characters', '至少6位', '6文字以上', 'Не менее 6 символов', 'Mínimo 6 caracteres', 'Ít nhất 6 ký tự', 'อย่างน้อย 6 ตัว', 'Minimal 6 karakter', '至少6個字元', '6 caractères minimum', '6 أحرف على الأقل', 'कम से कम 6 अक्षर'],
    name: ['이름', 'Name', '姓名', 'お名前', 'Имя', 'Nombre', 'Họ tên', 'ชื่อ', 'Nama', '姓名', 'Nom', 'الاسم', 'नाम'],
    phone: ['연락처', 'Phone', '联系电话', '連絡先', 'Телефон', 'Teléfono', 'Điện thoại', 'โทรศัพท์', 'Telepon', '聯絡電話', 'Téléphone', 'الهاتف', 'फ़ोन'],
    phonePh: ['010-0000-0000', '010-0000-0000', '010-0000-0000', '010-0000-0000', '010-0000-0000', '010-0000-0000', '010-0000-0000', '010-0000-0000', '010-0000-0000', '010-0000-0000', '010-0000-0000', '010-0000-0000', '010-0000-0000'],
    doIn: ['로그인', 'Sign in', '登录', 'ログインする', 'Войти', 'Entrar', 'Đăng nhập', 'เข้าสู่ระบบ', 'Masuk', '登入', 'Se connecter', 'تسجيل الدخول', 'साइन इन करें'],
    doJoin: ['3초 가입', 'Join in 3 seconds', '3秒注册', '3秒で登録', 'Регистрация за 3 сек', 'Registro en 3 s', 'Đăng ký 3 giây', 'สมัครใน 3 วินาที', 'Daftar 3 detik', '3秒註冊', 'Inscription en 3 s', 'تسجيل في 3 ثوانٍ', '3 सेकंड में सदस्यता'],
    or: ['또는', 'or', '或', 'または', 'или', 'o', 'hoặc', 'หรือ', 'atau', '或', 'ou', 'أو', 'या'],
    socialSoon: ['소셜 로그인 연동 준비 중입니다. 지금은 이메일 3초 가입으로 바로 이용하실 수 있어요!',
      'Social sign-in is being connected. For now you can join in 3 seconds with your email!',
      '社交账号登录正在接入中。现在可以用邮箱3秒注册并使用！',
      'ソーシャルログインは連携準備中です。今はメールで3秒登録してご利用いただけます。',
      'Вход через соцсети подключается. Пока можно зарегистрироваться по e-mail за 3 секунды!',
      'El acceso social se está conectando. Por ahora puedes registrarte con tu email en 3 segundos.',
      'Đăng nhập mạng xã hội đang được kết nối. Hiện bạn có thể đăng ký bằng email trong 3 giây!',
      'กำลังเชื่อมต่อการเข้าสู่ระบบด้วยโซเชียล ตอนนี้สมัครด้วยอีเมลได้ใน 3 วินาที',
      'Masuk lewat media sosial sedang disiapkan. Sekarang daftar dengan email dalam 3 detik!',
      '社群登入正在接入中。現在可用電子郵件3秒註冊！',
      'La connexion sociale est en cours. En attendant, inscrivez-vous par e-mail en 3 s !',
      'تسجيل الدخول عبر الشبكات الاجتماعية قيد الإعداد. حالياً يمكنك التسجيل بالبريد في 3 ثوانٍ.',
      'सोशल साइन-इन जोड़ा जा रहा है। अभी ईमेल से 3 सेकंड में सदस्यता लें!'],
    kakao: ['카카오톡으로 로그인', 'Continue with Kakao', '用Kakao登录', 'Kakaoでログイン', 'Войти через Kakao', 'Continuar con Kakao', 'Đăng nhập bằng Kakao', 'เข้าสู่ระบบด้วย Kakao', 'Masuk dengan Kakao', '用Kakao登入', 'Continuer avec Kakao', 'المتابعة عبر كاكاو', 'Kakao से जारी रखें'],
    google: ['Google로 로그인', 'Continue with Google', '用Google登录', 'Googleでログイン', 'Войти через Google', 'Continuar con Google', 'Đăng nhập bằng Google', 'เข้าสู่ระบบด้วย Google', 'Masuk dengan Google', '用Google登入', 'Continuer avec Google', 'المتابعة عبر Google', 'Google से जारी रखें'],
    naver: ['네이버로 로그인', 'Continue with Naver', '用Naver登录', 'Naverでログイン', 'Войти через Naver', 'Continuar con Naver', 'Đăng nhập bằng Naver', 'เข้าสู่ระบบด้วย Naver', 'Masuk dengan Naver', '用Naver登入', 'Continuer avec Naver', 'المتابعة عبر نيفر', 'Naver से जारी रखें'],
    apple: ['Apple로 로그인', 'Continue with Apple', '用Apple登录', 'Appleでログイン', 'Войти через Apple', 'Continuar con Apple', 'Đăng nhập bằng Apple', 'เข้าสู่ระบบด้วย Apple', 'Masuk dengan Apple', '用Apple登入', 'Continuer avec Apple', 'المتابعة عبر Apple', 'Apple से जारी रखें'],
    guest: ['비회원으로 계속 이용', 'Continue as a guest', '以非会员继续', 'ゲストのまま続ける', 'Продолжить как гость', 'Seguir como invitado', 'Tiếp tục với tư cách khách', 'ใช้งานต่อโดยไม่สมัคร', 'Lanjut sebagai tamu', '以訪客身分繼續', 'Continuer en invité', 'المتابعة كزائر', 'अतिथि के रूप में जारी रखें'],
    needMail: ['이메일을 정확히 적어 주세요.', 'Please enter a valid email.', '请正确填写邮箱。', 'メールアドレスを正しく入力してください。', 'Укажите корректный e-mail.', 'Escribe un email válido.', 'Vui lòng nhập email chính xác.', 'กรุณากรอกอีเมลให้ถูกต้อง', 'Tulis email dengan benar.', '請正確填寫電子郵件。', 'Indiquez un e-mail valide.', 'أدخل بريداً صحيحاً.', 'कृपया सही ईमेल लिखें।'],
    needPw: ['비밀번호는 6자 이상이어야 합니다.', 'Password must be at least 6 characters.', '密码至少6位。', 'パスワードは6文字以上必要です。', 'Пароль не короче 6 символов.', 'La contraseña necesita 6 caracteres.', 'Mật khẩu cần ít nhất 6 ký tự.', 'รหัสผ่านอย่างน้อย 6 ตัว', 'Kata sandi minimal 6 karakter.', '密碼至少6個字元。', '6 caractères minimum.', 'كلمة المرور 6 أحرف على الأقل.', 'पासवर्ड कम से कम 6 अक्षर।'],
    needName: ['이름을 적어 주세요.', 'Please enter your name.', '请填写姓名。', 'お名前を入力してください。', 'Укажите имя.', 'Escribe tu nombre.', 'Vui lòng nhập họ tên.', 'กรุณากรอกชื่อ', 'Isi nama Anda.', '請填寫姓名。', 'Indiquez votre nom.', 'أدخل اسمك.', 'कृपया नाम लिखें।'],
    badLogin: ['이메일 또는 비밀번호가 맞지 않습니다.', 'Email or password is not correct.', '邮箱或密码不正确。', 'メールまたはパスワードが違います。', 'Неверный e-mail или пароль.', 'Email o contraseña incorrectos.', 'Email hoặc mật khẩu không đúng.', 'อีเมลหรือรหัสผ่านไม่ถูกต้อง', 'Email atau kata sandi salah.', '電子郵件或密碼不正確。', 'E-mail ou mot de passe incorrect.', 'البريد أو كلمة المرور غير صحيحة.', 'ईमेल या पासवर्ड सही नहीं है।'],
    exists: ['이미 가입된 이메일입니다. 로그인해 주세요.', 'This email is already registered. Please sign in.', '该邮箱已注册，请登录。', 'このメールは登録済みです。ログインしてください。', 'Этот e-mail уже зарегистрирован. Войдите.', 'Este email ya está registrado. Inicia sesión.', 'Email này đã đăng ký. Hãy đăng nhập.', 'อีเมลนี้สมัครแล้ว กรุณาเข้าสู่ระบบ', 'Email ini sudah terdaftar. Silakan masuk.', '此電子郵件已註冊，請登入。', 'Cet e-mail est déjà inscrit. Connectez-vous.', 'هذا البريد مسجل. سجّل الدخول.', 'यह ईमेल पहले से पंजीकृत है। साइन इन करें।'],
    mailSent: ['확인 메일을 보냈습니다. 메일의 링크를 누르면 가입이 완료됩니다. (지금도 주문·예약은 그대로 하실 수 있어요.)',
      'We sent a confirmation email. Tap the link in it to finish joining. (You can keep booking in the meantime.)',
      '已发送确认邮件。点击邮件中的链接即可完成注册。（期间仍可预订。）',
      '確認メールを送りました。メールのリンクを押すと登録が完了します。（その間も予約できます。）',
      'Мы отправили письмо для подтверждения. Нажмите ссылку в нём. (Бронировать можно уже сейчас.)',
      'Enviamos un correo de confirmación. Pulsa el enlace para terminar. (Puedes seguir reservando.)',
      'Đã gửi email xác nhận. Nhấn liên kết trong email để hoàn tất. (Bạn vẫn đặt chỗ được ngay.)',
      'ส่งอีเมลยืนยันแล้ว กดลิงก์ในอีเมลเพื่อเสร็จสิ้น (จองได้ตามปกติ)',
      'Email konfirmasi terkirim. Klik tautan di email untuk selesai. (Anda tetap bisa memesan.)',
      '已寄出確認郵件。點擊信中連結即可完成註冊。（期間仍可預訂。）',
      'E-mail de confirmation envoyé. Cliquez sur le lien pour finir. (Vous pouvez réserver entre-temps.)',
      'أرسلنا بريد التأكيد. اضغط الرابط لإكمال التسجيل. (يمكنك الحجز الآن أيضاً.)',
      'पुष्टि ईमेल भेजा गया। लिंक दबाकर पूरा करें। (अभी भी बुकिंग कर सकते हैं।)'],
    joined: ['가입하고 로그인했습니다. 이름·연락처가 예약서에 자동으로 채워집니다.', 'You are signed in. Your name and phone now fill in automatically.', '已登录。姓名和电话会自动填入预订。', '登録してログインしました。お名前と連絡先が自動で入ります。', 'Вы вошли. Имя и телефон подставляются автоматически.', 'Sesión iniciada. Tu nombre y teléfono se rellenan solos.', 'Đã đăng nhập. Tên và số điện thoại tự điền.', 'เข้าสู่ระบบแล้ว ชื่อและเบอร์จะถูกกรอกอัตโนมัติ', 'Sudah masuk. Nama dan telepon terisi otomatis.', '已登入。姓名與電話會自動填入。', 'Connecté. Nom et téléphone se remplissent seuls.', 'تم تسجيل الدخول. يُملأ الاسم والهاتف تلقائياً.', 'साइन इन हो गया। नाम और फ़ोन अपने आप भरेंगे।'],
    hello: ['로그인됨', 'Signed in', '已登录', 'ログイン中', 'Вы вошли', 'Sesión iniciada', 'Đã đăng nhập', 'เข้าสู่ระบบแล้ว', 'Sudah masuk', '已登入', 'Connecté', 'تم الدخول', 'साइन इन'],
    myBook: ['내 예약 열기', 'Open my bookings', '打开我的预订', '予約一覧を開く', 'Мои брони', 'Mis reservas', 'Đặt chỗ của tôi', 'การจองของฉัน', 'Pesanan saya', '我的預訂', 'Mes réservations', 'حجوزاتي', 'मेरी बुकिंग'],
    talk: ['Mtalk 열기', 'Open Mtalk', '打开Mtalk', 'Mtalkを開く', 'Открыть Mtalk', 'Abrir Mtalk', 'Mở Mtalk', 'เปิด Mtalk', 'Buka Mtalk', '開啟 Mtalk', 'Ouvrir Mtalk', 'افتح Mtalk', 'Mtalk खोलें'],
    out: ['로그아웃', 'Sign out', '退出登录', 'ログアウト', 'Выйти', 'Cerrar sesión', 'Đăng xuất', 'ออกจากระบบ', 'Keluar', '登出', 'Déconnexion', 'تسجيل الخروج', 'साइन आउट'],
    saved: ['내 계정 정보를 저장했습니다.', 'Your account details were saved.', '已保存账户信息。', 'アカウント情報を保存しました。', 'Данные аккаунта сохранены.', 'Datos de la cuenta guardados.', 'Đã lưu thông tin tài khoản.', 'บันทึกข้อมูลบัญชีแล้ว', 'Detail akun tersimpan.', '已儲存帳戶資料。', 'Informations enregistrées.', 'تم حفظ بيانات الحساب.', 'खाता विवरण सहेजा गया।'],
    saveBtn: ['저장', 'Save', '保存', '保存', 'Сохранить', 'Guardar', 'Lưu', 'บันทึก', 'Simpan', '儲存', 'Enregistrer', 'حفظ', 'सहेजें'],
    pwReset: ['비밀번호를 잊으셨나요?', 'Forgot your password?', '忘记密码？', 'パスワードをお忘れですか？', 'Забыли пароль?', '¿Olvidaste tu contraseña?', 'Quên mật khẩu?', 'ลืมรหัสผ่าน?', 'Lupa kata sandi?', '忘記密碼？', 'Mot de passe oublié ?', 'نسيت كلمة المرور؟', 'पासवर्ड भूल गए?'],
    pwResetSent: ['비밀번호 재설정 메일을 보냈습니다.', 'Password reset email sent.', '已发送密码重置邮件。', 'パスワード再設定メールを送りました。', 'Письмо для сброса пароля отправлено.', 'Correo de restablecimiento enviado.', 'Đã gửi email đặt lại mật khẩu.', 'ส่งอีเมลรีเซ็ตรหัสผ่านแล้ว', 'Email reset kata sandi terkirim.', '已寄出密碼重設郵件。', 'E-mail de réinitialisation envoyé.', 'أُرسل بريد إعادة تعيين كلمة المرور.', 'पासवर्ड रीसेट ईमेल भेजा गया।'],
    offline: ['지금은 서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.', 'Could not reach the server. Please try again shortly.', '暂时无法连接服务器，请稍后再试。', 'サーバーに接続できませんでした。しばらくして再度お試しください。', 'Не удалось связаться с сервером. Повторите позже.', 'No se pudo conectar. Inténtalo más tarde.', 'Không kết nối được máy chủ. Thử lại sau.', 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ลองใหม่ภายหลัง', 'Tidak bisa terhubung ke server. Coba lagi nanti.', '暫時無法連線伺服器，請稍後再試。', 'Serveur injoignable. Réessayez.', 'تعذر الاتصال بالخادم. حاول لاحقاً.', 'सर्वर से संपर्क नहीं हुआ। थोड़ी देर बाद कोशिश करें।'],
    emailOnly: ['이메일', 'Email', '邮箱', 'メール', 'Эл. почта', 'Correo', 'Email', 'อีเมล', 'Email', '電子郵件', 'E-mail', 'البريد', 'ईमेल'],
    guestNote: ['로그인하지 않아도 예약·상담·Mtalk 모두 그대로 이용하실 수 있습니다.', 'Booking, inquiries and Mtalk all work without signing in.', '不登录也能预订、咨询并使用Mtalk。', 'ログインしなくても予約・相談・Mtalkはそのまま使えます。', 'Бронирование, консультации и Mtalk доступны без входа.', 'Puedes reservar, consultar y usar Mtalk sin iniciar sesión.', 'Đặt chỗ, tư vấn và Mtalk vẫn dùng được khi không đăng nhập.', 'จอง สอบถาม และ Mtalk ใช้ได้โดยไม่ต้องเข้าสู่ระบบ', 'Pesan, tanya dan Mtalk tetap bisa tanpa masuk.', '不登入也能預訂、諮詢並使用Mtalk。', 'Réservation, demandes et Mtalk fonctionnent sans connexion.', 'الحجز والاستفسار وMtalk تعمل دون تسجيل دخول.', 'बिना साइन इन भी बुकिंग, पूछताछ और Mtalk चलते हैं।'],
    close: ['닫기', 'Close', '关闭', '閉じる', 'Закрыть', 'Cerrar', 'Đóng', 'ปิด', 'Tutup', '關閉', 'Fermer', 'إغلاق', 'बंद करें'],
    acct: ['내 계정', 'My account', '我的账户', 'マイページ', 'Мой аккаунт', 'Mi cuenta', 'Tài khoản của tôi', 'บัญชีของฉัน', 'Akun saya', '我的帳戶', 'Mon compte', 'حسابي', 'मेरा खाता'],
    delTitle: ['회원 탈퇴 (계정 삭제)', 'Delete account', '注销账户（删除账号）', '退会（アカウント削除）', 'Удаление аккаунта', 'Eliminar cuenta', 'Xóa tài khoản', 'ลบบัญชี (ลบบัญชีผู้ใช้)', 'Hapus akun', '刪除帳戶（帳號刪除）', 'Supprimer le compte', 'حذف الحساب', 'खाता हटाएँ'],
    delBtn: ['회원 탈퇴 (계정 삭제)', 'Delete my account', '注销账户（删除账号）', '退会する（アカウント削除）', 'Удалить аккаунт', 'Eliminar mi cuenta', 'Xóa tài khoản của tôi', 'ลบบัญชีของฉัน', 'Hapus akun saya', '刪除我的帳戶', 'Supprimer mon compte', 'حذف حسابي', 'मेरा खाता हटाएँ'],
    delNote: ['탈퇴하면 계정과 저장된 프로필 정보가 삭제되며 복구할 수 없습니다.',
      'Deleting removes your account and saved profile. It cannot be undone.',
      '注销后账号和已保存的个人资料将被删除，无法恢复。',
      '退会するとアカウントと保存されたプロフィール情報が削除され、元に戻せません。',
      'Аккаунт и сохранённый профиль будут удалены без возможности восстановления.',
      'Se eliminarán tu cuenta y tu perfil guardado, sin posibilidad de recuperarlos.',
      'Tài khoản và hồ sơ đã lưu sẽ bị xóa và không thể khôi phục.',
      'บัญชีและข้อมูลโปรไฟล์ที่บันทึกไว้จะถูกลบและกู้คืนไม่ได้',
      'Akun dan profil tersimpan akan dihapus dan tidak dapat dikembalikan.',
      '刪除後帳號與已儲存的個人資料將被刪除，無法復原。',
      'La suppression efface votre compte et votre profil enregistré, sans retour possible.',
      'سيُحذف حسابك وبياناتك المحفوظة ولا يمكن استرجاعها.',
      'खाता और सहेजी गई प्रोफ़ाइल हट जाएगी, वापस नहीं आएगी।'],
    delWarn: ['정말 탈퇴하시겠습니까? 계정 및 저장된 프로필 정보가 삭제되며 복구할 수 없습니다.',
      'Are you sure you want to delete your account? Your account and saved profile will be deleted and cannot be recovered.',
      '确定要注销吗？账号及已保存的个人资料将被删除，无法恢复。',
      '本当に退会しますか？アカウントと保存されたプロフィール情報が削除され、復元できません。',
      'Вы действительно хотите удалить аккаунт? Аккаунт и сохранённый профиль будут удалены без возможности восстановления.',
      '¿Seguro que quieres eliminar tu cuenta? La cuenta y el perfil guardado se borrarán y no se podrán recuperar.',
      'Bạn có chắc muốn xóa tài khoản? Tài khoản và hồ sơ đã lưu sẽ bị xóa, không thể khôi phục.',
      'แน่ใจหรือไม่ว่าจะลบบัญชี? บัญชีและข้อมูลโปรไฟล์จะถูกลบและกู้คืนไม่ได้',
      'Yakin ingin menghapus akun? Akun dan profil tersimpan akan dihapus dan tidak dapat dikembalikan.',
      '確定要刪除帳戶嗎？帳號及已儲存的個人資料將被刪除，無法復原。',
      'Voulez-vous vraiment supprimer votre compte ? Le compte et le profil enregistré seront supprimés, sans retour possible.',
      'هل تريد حذف حسابك فعلاً؟ سيُحذف الحساب وبياناتك المحفوظة ولا يمكن استرجاعها.',
      'क्या आप वाकई खाता हटाना चाहते हैं? खाता और सहेजी गई प्रोफ़ाइल हट जाएगी, वापस नहीं आएगी।'],
    delGo: ['탈퇴하기', 'Delete account', '确认注销', '退会する', 'Удалить аккаунт', 'Eliminar cuenta', 'Xóa tài khoản', 'ลบบัญชี', 'Hapus akun', '確認刪除', 'Supprimer le compte', 'حذف الحساب', 'खाता हटाएँ'],
    delNo: ['탈퇴하지 않기', 'Keep my account', '暂不注销', '退会しない', 'Оставить аккаунт', 'Mantener mi cuenta', 'Giữ tài khoản', 'ไม่ลบบัญชี', 'Tetap simpan akun', '暫不刪除', 'Conserver mon compte', 'الاحتفاظ بحسابي', 'खाता रहने दें'],
    delBusy: ['삭제 중…', 'Deleting…', '正在删除…', '削除中…', 'Удаление…', 'Eliminando…', 'Đang xóa…', 'กำลังลบ…', 'Menghapus…', '刪除中…', 'Suppression…', 'جارٍ الحذف…', 'हटाया जा रहा है…'],
    delDone: ['회원 탈퇴가 완료되었습니다. 계정과 저장된 프로필 정보가 삭제되었습니다.',
      'Your account has been deleted. Your profile data is gone.',
      '注销完成。账号与个人资料已删除。',
      '退会が完了しました。アカウントとプロフィール情報を削除しました。',
      'Аккаунт удалён. Данные профиля удалены.',
      'Cuenta eliminada. Tus datos de perfil se han borrado.',
      'Đã xóa tài khoản. Dữ liệu hồ sơ đã được xóa.',
      'ลบบัญชีเรียบร้อยแล้ว ข้อมูลโปรไฟล์ถูกลบแล้ว',
      'Akun telah dihapus. Data profil sudah dihapus.',
      '帳戶已刪除，個人資料已清除。',
      'Compte supprimé. Les données du profil sont effacées.',
      'تم حذف الحساب وبيانات الملف الشخصي.',
      'खाता हटा दिया गया। प्रोफ़ाइल जानकारी भी मिट गई।']
  };
  var LANG = 'ko';
  function langOfPage() {
    var l = '';
    if (window.MM_I18N && window.MM_I18N.lang) { l = window.MM_I18N.lang(); }
    if (!l) {
      var dl = document.documentElement.getAttribute('lang') || '';
      if (dl) l = dl;
    }
    if (!l) { try { l = localStorage.getItem(IS_MM ? 'mm_lang' : 'mta_lang') || 'ko'; } catch (e) { l = 'ko'; } }
    l = String(l).replace('_', '-');
    if (/^zh-(tw|hant|hk)/i.test(l)) return 'zh-TW';
    if (/^zh/i.test(l)) return 'zh';
    var base = l.split('-')[0].toLowerCase();
    return LANGS.indexOf(base) >= 0 ? base : 'ko';
  }
  function T(k) {
    var row = STR[k];
    if (!row) return k;
    var i = LANGS.indexOf(LANG);
    return row[i < 0 ? 0 : i] || row[0];
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function lsGet(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } }

  /* ------------------------------------------------------------- state */
  var S = { user: null, token: '', refresh: '', exp: 0, prof: {}, busy: false, tab: 'in', open: false, providers: null, msg: '', err: '', del: '' };

  function tokenLive() {
    return !!(S.token && S.exp && S.exp - 30000 > Date.now());
  }
  function saveSess() {
    lsSet(K.sess, S.token ? {
      access_token: S.token, refresh_token: S.refresh, expires_at: S.exp,
      user: S.user ? { id: S.user.id, email: S.user.email, user_metadata: S.user.user_metadata || {} } : null
    } : null);
  }
  function loadSess() {
    var v = lsGet(K.sess, null);
    if (!v || !v.access_token) return;
    S.token = v.access_token; S.refresh = v.refresh_token || ''; S.exp = Number(v.expires_at) || 0;
    S.user = v.user || null;
  }
  function profFromUser(u, extra) {
    var md = (u && u.user_metadata) || {};
    var p = {
      id: (u && u.id) || '',
      email: (u && u.email) || md.email || '',
      name: md.full_name || md.name || md.display_name || '',
      phone: md.phone || '',
      lang: LANG,
      site: SITE
    };
    if (extra) { if (extra.name) p.name = extra.name; if (extra.phone) p.phone = extra.phone; }
    return p;
  }

  /* --------------------------------------------------------- Supabase */
  function api(path, opt) {
    opt = opt || {};
    var hd = { 'apikey': SB.key, 'Content-Type': 'application/json' };
    hd['Authorization'] = 'Bearer ' + (opt.token || SB.key);
    if (opt.pin) hd['x-partner-pin'] = opt.pin;
    var o = { method: opt.method || 'GET', headers: hd, cache: 'no-store' };
    if (opt.body !== undefined) o.body = JSON.stringify(opt.body);
    var url = SB.url.replace(/\/+$/, '') + (opt.rest ? '/rest/v1/' : '/auth/v1/') + path;
    return fetch(url, o).then(function (res) {
      return res.text().then(function (txt) {
        var data = null;
        try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = txt; }
        if (!res.ok) {
          var err = new Error('sb ' + res.status);
          err.status = res.status; err.data = data;
          throw err;
        }
        return data;
      });
    });
  }
  function errMsg(e) {
    var d = e && e.data;
    var code = (d && (d.error_code || d.code)) || '';
    var m = (d && (d.msg || d.message || d.error_description || d.error)) || '';
    if (/invalid_credentials|invalid grant/i.test(code + ' ' + m)) return 'badLogin';
    if (/user_already_exists|already registered|email_exists/i.test(code + ' ' + m)) return 'exists';
    if (/weak_password/i.test(code)) return 'needPw';
    if (/validation_failed|invalid email/i.test(code + ' ' + m)) return 'needMail';
    return 'offline';
  }
  function settings() {
    if (S.providers) return Promise.resolve(S.providers);
    return api('settings').then(function (d) {
      S.providers = (d && d.external) || {};
      return S.providers;
    }).catch(function () { S.providers = null; return null; });
  }
  function setFromToken(d) {
    if (!d || !d.access_token) return false;
    S.token = d.access_token;
    S.refresh = d.refresh_token || S.refresh;
    S.exp = Date.now() + (Number(d.expires_in) || 3600) * 1000;
    S.user = d.user || S.user;
    saveSess();
    return true;
  }
  function refreshSess() {
    if (!S.refresh) return Promise.resolve(false);
    return api('token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: S.refresh } })
      .then(function (d) { return setFromToken(d); })
      .catch(function () { clearSess(); return false; });
  }
  function clearSess() {
    S.token = ''; S.refresh = ''; S.exp = 0; S.user = null;
    lsDel(K.sess);
  }
  function me() {
    if (!S.token) return Promise.resolve(null);
    return api('user', { token: S.token }).then(function (u) {
      if (u && u.id) { S.user = u; saveSess(); }
      return u;
    }).catch(function (e) {
      if (e && e.status === 401) {
        return refreshSess().then(function (ok) {
          if (!ok) return null;
          return api('user', { token: S.token }).then(function (u) { S.user = u; saveSess(); return u; }).catch(function () { return null; });
        });
      }
      return null;
    });
  }

  /* ---------------------------------------------------- profile side effects */
  function applyProfile() {
    var p = S.prof || {};
    if (!p.name && !p.phone && !p.email) return;
    /* 「내 예약」 — 비어 있는 칸만 채웁니다(손님이 직접 적은 값은 건드리지 않음) */
    var who = lsGet(K.who, {}) || {};
    var changed = false;
    if (p.name && !who.name) { who.name = p.name; changed = true; }
    if (p.phone && !who.phone) { who.phone = p.phone; changed = true; }
    if (p.email && !who.email) { who.email = p.email; changed = true; }
    if (changed) lsSet(K.who, who);
    /* Mtalk — 이름 기본값 */
    var tm = lsGet(K.talk, null) || {};
    if (p.name && !tm.name) { tm.name = p.name; lsSet(K.talk, tm); }
    try {
      window.dispatchEvent(new CustomEvent('mta:account', { detail: { profile: p, user: S.user } }));
    } catch (e) { /* older browsers */ }
    if (window.MTA_BOOK && window.MTA_BOOK.refreshWho) { try { window.MTA_BOOK.refreshWho(); } catch (e) { /* ignore */ } }
  }
  function saveMemberRow2() {
    var p = S.prof || {};
    if (!S.token || !p.id) return;
    fetch(SB.url + '/rest/v1/member_profiles?on_conflict=id', {
      method: 'POST', cache: 'no-store',
      headers: {
        'apikey': SB.key, 'Authorization': 'Bearer ' + S.token,
        'Content-Type': 'application/json', 'Prefer': 'resolution=merge-duplicates,return=minimal'
      },
      body: JSON.stringify([{ id: p.id, email: p.email || '', name: p.name || '', phone: p.phone || '', lang: p.lang || LANG, site: p.site || SITE, updated_at: new Date().toISOString() }])
    }).catch(function () { /* 표가 아직 없으면 조용히 넘어갑니다 */ });
  }
  function setSessionFromData(d, extra) {
    setFromToken(d);
    S.prof = profFromUser(S.user, extra);
    lsSet(K.prof, S.prof);
    applyProfile();
    saveMemberRow2();
    paintButton();
    if (S.open) render();
  }

  /* ------------------------------------------------------------- actions */
  function signIn(email, password) {
    S.busy = true; S.err = '';
    return api('token?grant_type=password', { method: 'POST', body: { email: email, password: password } })
      .then(function (d) {
        setSessionFromData(d, null);
        S.busy = false;
        S.msg = T('joined');
        render();
        toast(T('joined'));
      })
      .catch(function (e) {
        S.busy = false;
        S.err = T(errMsg(e));
        render();
      });
  }
  function signUp(email, password, name, phone) {
    S.busy = true; S.err = '';
    return api('signup', { method: 'POST', body: { email: email, password: password, data: { full_name: name, phone: phone } } })
      .then(function (d) {
        S.busy = false;
        if (d && d.access_token) {
          setSessionFromData(d, { name: name, phone: phone });
          S.msg = T('joined');
          render(); toast(T('joined'));
          return;
        }
        /* 확인 메일이 필요한 프로젝트 — 비회원으로 그대로 쓰되 이름·연락처는 미리 채워 둡니다 */
        if (d && d.id) {
          if (d.identities && d.identities.length === 0) { S.err = T('exists'); render(); return; }
          S.prof = { id: d.id, email: email, name: name, phone: phone, lang: LANG, site: SITE };
          lsSet(K.prof, S.prof);
          applyProfile();
        }
        S.msg = T('mailSent');
        render(); toast(T('mailSent'));
      })
      .catch(function (e) {
        S.busy = false;
        S.err = T(errMsg(e));
        render();
      });
  }
  function resetPw(email) {
    if (!email) { S.err = T('needMail'); render(); return; }
    api('recover', { method: 'POST', body: { email: email } })
      .then(function () { S.err = ''; S.msg = T('pwResetSent'); render(); toast(T('pwResetSent')); })
      .catch(function () { S.err = T('offline'); render(); });
  }
  function signOut() {
    var t = S.token;
    clearSess();
    S.prof = {};
    lsDel(K.prof);
    paintButton();
    render();
    try { window.dispatchEvent(new CustomEvent('mta:account', { detail: { profile: {}, user: null } })); } catch (e) { /* older browsers */ }
    if (t) api('logout', { method: 'POST', token: t }).catch(function () { /* 이미 만료 */ });
    toast(T('out'));
  }
  /* --------------------------------------------------- 회원 탈퇴(계정 삭제) */
  /* Apple App Store 5.1.1(v) — 앱 안에서 계정을 직접 지울 수 있어야 합니다.
     1) 서버: delete_my_account() RPC(설치되어 있으면 auth 계정까지 삭제)
              → RPC 가 없으면(404) member_profiles 에서 내 행을 직접 삭제
     2) 기기: 로그인 세션·프로필·예약서 이름/연락처·Mtalk 이름·세션스토리지·쿠키를 비웁니다
     3) 화면: 서버 응답과 관계없이 비회원(로그아웃) 상태로 되돌리고 완료 안내를 띄웁니다 */
  function purgeLocal() {
    lsDel(K.sess); lsDel(K.prof); lsDel(K.who); lsDel(K.talk);
    try {
      var drop = [], ls = window.localStorage;
      for (var i = 0; i < ls.length; i++) {
        var k = ls.key(i) || '';
        if (/^mta_auth_|^mta_member_|^mta_mybook_|^mta_talk_me_/.test(k)) drop.push(k);
      }
      for (var j = 0; j < drop.length; j++) { try { ls.removeItem(drop[j]); } catch (e) { /* ignore */ } }
    } catch (e) { /* private mode */ }
    try { window.sessionStorage.clear(); } catch (e) { /* ignore */ }
    try {
      var host = String(location.hostname || '');
      var doms = ['', '; domain=' + host, '; domain=.' + host.replace(/^www\./, '')];
      var parts = String(document.cookie || '').split(';');
      for (var c = 0; c < parts.length; c++) {
        var nm = parts[c].split('=')[0].trim();
        if (!nm) continue;
        for (var d = 0; d < doms.length; d++) document.cookie = nm + '=; Max-Age=0; path=/' + doms[d];
      }
    } catch (e) { /* ignore */ }
  }
  function finishDelete() {
    var t = S.token;
    S.token = ''; S.refresh = ''; S.exp = 0; S.user = null; S.prof = {}; S.del = ''; S.busy = false;
    purgeLocal();
    S.msg = T('delDone'); S.err = '';
    paintButton();
    try {
      window.dispatchEvent(new CustomEvent('mta:account', { detail: { profile: {}, user: null, deleted: true } }));
    } catch (e) { /* older browsers */ }
    if (window.MTA_BOOK && window.MTA_BOOK.refreshWho) { try { window.MTA_BOOK.refreshWho(); } catch (e) { /* ignore */ } }
    purgeLocal(); /* 예약서 모듈이 다시 저장했을 수 있는 이름·연락처까지 마지막으로 한 번 더 */
    render();
    toast(T('delDone'));
    /* 서버 로그아웃 — 계정이 이미 지워졌으면 401, 무시합니다 */
    if (t) api('logout', { method: 'POST', token: t }).catch(function () { /* already gone */ });
  }
  function deleteAccount() {
    if (!S.user && !S.token) { S.del = ''; render(); return; }
    S.del = 'busy'; S.err = ''; S.msg = ''; S.busy = true;
    render();
    var uid = (S.user && S.user.id) || (S.prof && S.prof.id) || '';
    var tk = S.token;
    var ask = function () {
      try {
        return api('rpc/delete_my_account', { method: 'POST', rest: true, token: tk, body: {} });
      } catch (e) { return Promise.reject(e); }
    };
    ask().then(finishDelete).catch(function () {
      /* RPC(SQL) 가 아직 없으면(404) 또는 막혀 있으면 표에서 내 행을 직접 지웁니다 */
      if (!uid || !tk) { finishDelete(); return; }
      var row;
      try {
        row = api('member_profiles?id=eq.' + encodeURIComponent(uid), { method: 'DELETE', rest: true, token: tk });
      } catch (e) { row = Promise.reject(e); }
      row.then(finishDelete).catch(finishDelete);
    });
  }

  function oauth(provider) {
    settings().then(function (ext) {
      /* Supabase /auth/v1/settings 의 external 목록에는 custom:* 프로바이더(예: custom:naver)가 오지 않습니다.
         (2026-12-25 확인: external = { apple, google, kakao … } 만 있고 custom:naver 키 없음)
         그래서 custom:* 은 설정 목록 확인 없이 바로 /auth/v1/authorize 로 보냅니다. */
      var ok = /^custom:/.test(provider) || !!(ext && ext[provider]);
      if (!ok) { S.err = ''; S.msg = T('socialSoon'); render(); return; }
      var back = location.origin + location.pathname;
      var url = SB.url + '/auth/v1/authorize?provider=' + encodeURIComponent(provider) +
        '&redirect_to=' + encodeURIComponent(back);
      location.href = url;
    }).catch(function () { S.msg = T('socialSoon'); render(); });
  }

  /* OAuth 리다이렉트로 돌아올 때: #access_token=...&refresh_token=... */
  function takeHashSession() {
    var h = String(location.hash || '');
    if (h.indexOf('access_token=') < 0) return false;
    var parts = h.replace(/^#/, '').split('&'), o = {};
    parts.forEach(function (kv) { var p = kv.split('='); o[decodeURIComponent(p[0])] = decodeURIComponent((p[1] || '').replace(/\+/g, ' ')); });
    if (!o.access_token) return false;
    S.token = o.access_token; S.refresh = o.refresh_token || '';
    S.exp = Date.now() + (Number(o.expires_in) || 3600) * 1000;
    saveSess();
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ignore */ }
    return true;
  }

  /* ------------------------------------------------------------------ UI */
  var CSS = '' +
    '.mtaA-fab{display:inline-flex;align-items:center;gap:6px;font-weight:800;letter-spacing:-.02em;cursor:pointer}' +
    '#mtaAModal{position:fixed;inset:0;z-index:2147482000;display:none}' +
    '#mtaAModal.on{display:block}' +
    '#mtaAModal .mtaA-dim{position:absolute;inset:0;background:rgba(8,26,40,.5);backdrop-filter:blur(2px)}' +
    '#mtaAModal .mtaA-card{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(420px,calc(100vw - 24px));max-height:calc(100% - 32px);overflow:auto;background:#fff;border-radius:20px;box-shadow:0 24px 60px rgba(8,26,40,.28);padding:18px 18px 16px;font-size:13px;color:#0D2E2C;line-height:1.5}' +
    '#mtaAModal .mtaA-x{position:absolute;right:12px;top:12px;width:32px;height:32px;border:0;border-radius:50%;background:#F1F5F6;color:#4A6563;font-size:15px;font-weight:800;cursor:pointer}' +
    '#mtaAModal h3{margin:0 0 4px;font-size:17px;letter-spacing:-.03em;color:#0B2239}' +
    '#mtaAModal p.mtaA-sub{margin:0 0 12px;font-size:11.5px;color:#5E7B79;line-height:1.55}' +
    '#mtaAModal .mtaA-tabs{display:grid;grid-template-columns:1fr 1fr;gap:4px;background:#F2F7F7;border-radius:12px;padding:4px;margin:0 0 12px}' +
    '#mtaAModal .mtaA-tab{height:36px;border:0;border-radius:9px;background:transparent;color:#4A6563;font-weight:800;font-size:12.5px;cursor:pointer}' +
    '#mtaAModal .mtaA-tab.on{background:#fff;color:#06807D;box-shadow:0 2px 8px rgba(8,26,40,.08)}' +
    '#mtaAModal label.mtaA-f{display:block;margin:0 0 8px}' +
    '#mtaAModal label.mtaA-f span{display:block;font-size:11px;font-weight:800;color:#4A6563;margin:0 0 3px}' +
    '#mtaAModal label.mtaA-f input{width:100%;height:42px;border:1px solid #D5E4E2;border-radius:11px;padding:0 11px;font-size:16px;color:#0D2E2C;background:#fff}' +
    '#mtaAModal .mtaA-go{width:100%;height:44px;border:0;border-radius:12px;background:linear-gradient(135deg,#0B8F8C,#12AFAB);color:#fff;font-weight:900;font-size:13.5px;letter-spacing:-.02em;cursor:pointer;margin:4px 0 0}' +
    '#mtaAModal .mtaA-or{display:flex;align-items:center;gap:8px;margin:14px 0 10px;color:#8AA3A1;font-size:11px;font-weight:800}' +
    '#mtaAModal .mtaA-or:before,#mtaAModal .mtaA-or:after{content:"";flex:1;height:1px;background:#E4EDEC}' +
    '#mtaAModal .mtaA-soc{display:grid;gap:7px}' +
    '#mtaAModal .mtaA-s{display:flex;align-items:center;gap:9px;height:44px;border:1px solid #DDE7E6;border-radius:12px;background:#fff;font-weight:800;font-size:12.5px;color:#123;cursor:pointer;padding:0 12px}' +
    '#mtaAModal .mtaA-s i{width:22px;height:22px;border-radius:6px;display:grid;place-items:center;font-style:normal;font-size:12px;font-weight:900;color:#fff}' +
    '#mtaAModal .mtaA-s.k i{background:#FEE500;color:#3C1E1E}' +
    '#mtaAModal .mtaA-s.g i{background:#fff;color:#4285F4;border:1px solid #DADCE0}' +
    '#mtaAModal .mtaA-s.n i{background:#03C75A}' +
    '#mtaAModal .mtaA-s.a i{background:#111}' +
    '#mtaAModal .mtaA-note{font-size:10.5px;color:#7C9391;margin:9px 0 0;line-height:1.5}' +
    '#mtaAModal .mtaA-msg{margin:10px 0 0;border-radius:11px;padding:9px 11px;font-size:11.5px;line-height:1.5}' +
    '#mtaAModal .mtaA-msg.ok{background:#E9F8F3;color:#0A6B55;border:1px solid #C7EBDF}' +
    '#mtaAModal .mtaA-msg.bad{background:#FCEEEC;color:#8C4038;border:1px solid #F3D6D0}' +
    '#mtaAModal .mtaA-me{display:grid;gap:8px}' +
    '#mtaAModal .mtaA-me .who{display:flex;align-items:center;gap:10px;background:#F5FAF9;border:1px solid #DDF0EC;border-radius:14px;padding:11px 12px}' +
    '#mtaAModal .mtaA-me .av{width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,#0B8F8C,#12AFAB);color:#fff;display:grid;place-items:center;font-weight:900;font-size:15px}' +
    '#mtaAModal .mtaA-me .who b{display:block;font-size:13px;color:#0B2239}' +
    '#mtaAModal .mtaA-me .who small{font-size:11px;color:#5E7B79}' +
    '#mtaAModal .mtaA-row{display:flex;gap:7px;flex-wrap:wrap}' +
    '#mtaAModal .mtaA-row a,#mtaAModal .mtaA-row button{flex:1;min-width:120px;height:40px;border-radius:11px;border:1px solid #DDE7E6;background:#fff;color:#0D6E6B;font-weight:800;font-size:12px;display:flex;align-items:center;justify-content:center;text-decoration:none;cursor:pointer}' +
    '#mtaAModal .mtaA-out{width:100%;height:40px;border-radius:11px;border:1px solid #F0DAD6;background:#FFF7F6;color:#8C4038;font-weight:800;font-size:12px;cursor:pointer}' +
    '#mtaAModal .mtaA-danger{margin:14px 0 0;padding:11px 0 0;border-top:1px dashed #E1ECEA}' +
    '#mtaAModal .mtaA-danger p{margin:0 0 7px;font-size:10.5px;line-height:1.5;color:#7C8B89;text-align:center}' +
    '#mtaAModal .mtaA-del{width:100%;height:42px;border-radius:12px;border:1px solid #EFD3CD;background:#fff;color:#B4453A;font-weight:900;font-size:12.5px;cursor:pointer}' +
    '#mtaAModal .mtaA-del:active{background:#FDF3F1}' +
    '#mtaAModal .mtaA-warn{background:#FCEEEC;border:1px solid #F3D6D0;color:#8C4038;border-radius:13px;padding:12px;font-size:12.5px;font-weight:800;line-height:1.55;margin:10px 0 12px}' +
    '#mtaAModal .mtaA-delgo{width:100%;height:46px;border:0;border-radius:12px;background:#C0453A;color:#fff;font-weight:900;font-size:14px;letter-spacing:-.02em;cursor:pointer;margin:0 0 8px}' +
    '#mtaAModal .mtaA-delgo[disabled]{opacity:.65;cursor:default}' +
    '#mtaAModal .mtaA-delno{width:100%;height:44px;border:1px solid #DDE7E6;border-radius:12px;background:#fff;color:#0D6E6B;font-weight:800;font-size:13px;cursor:pointer}' +
    '#mtaAModal .mtaA-delno[disabled]{opacity:.6;cursor:default}' +
    '#mtaAModal .mtaA-guest{display:block;width:100%;margin-top:10px;border:0;background:none;color:#6C8684;font-size:11.5px;font-weight:700;text-decoration:underline;cursor:pointer}' +
    '#mtaABar{position:fixed;left:50%;bottom:calc(16px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147481900;background:#0B2239;color:#fff;border-radius:999px;padding:9px 15px;font-size:11.5px;font-weight:700;max-width:min(92vw,420px);text-align:center;box-shadow:0 10px 26px rgba(8,26,40,.3);display:none}' +
    '#mtaABar.on{display:block}' +
    '#mtaABar b{color:#7FE3DB}' +
    '@media(max-width:430px){#mtaAModal .mtaA-card{padding:16px 14px 14px;border-radius:18px}#mtaLoginBtn .ab-txt{display:none}#mtaLoginBtn{min-width:0;width:30px;height:30px;padding:0;justify-content:center;border-radius:50%}.top-actions>.ghost[data-act=mybookings]{display:none}#mtaLoginBtn .ab-ico{font-size:15px}}';

  function css() {
    if (document.getElementById('mtaAuthCss')) return;
    var st = document.createElement('style');
    st.id = 'mtaAuthCss';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function toast(msg) {
    var el = document.getElementById('mtaABar');
    if (!el) {
      el = document.createElement('div');
      el.id = 'mtaABar';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove('on'); }, 3200);
  }

  function buttonHTML() {
    var u = S.user, nm = (S.prof && S.prof.name) || '';
    if (u) {
      var ini = nm ? nm.slice(0, 1) : '🙂';
      return '<span class="ab-ico" aria-hidden="true" style="display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;background:#0B8F8C;color:#fff;font-size:11px;font-weight:900">' + esc(ini) + '</span>' +
        '<span class="ab-txt">' + esc(nm || T('hello')) + '</span>';
    }
    return '<span class="ab-ico" aria-hidden="true">👤</span><span class="ab-txt">' + esc(T('btn')) + '</span>';
  }

  function paintButton() {
    var btn = document.getElementById('mtaLoginBtn');
    if (btn) {
      btn.innerHTML = buttonHTML();
      btn.setAttribute('aria-label', S.user ? T('acct') : T('btnJoin'));
      btn.setAttribute('title', S.user ? T('acct') : T('btnJoin'));
    }
    var ab = document.getElementById('authBtn');
    if (ab) {
      var lab = document.getElementById('authLabel');
      if (lab) lab.textContent = S.user ? ((S.prof && S.prof.name) || T('hello')) : (IS_MM ? T('btn') : T('acct'));
      ab.setAttribute('aria-label', S.user ? T('acct') : T('btn'));
    }
    var tk = document.getElementById('mtaTalkLoginBtn');
    if (tk) tk.innerHTML = '<span class="lbl">' + esc(S.user ? ((S.prof && S.prof.name) || '👤') : T('btn')) + '</span>';
  }

  function mountButtons() {
    css();
    var page = /\/talk\.html?$/.test(location.pathname) ? 'talk' : 'main';
    if (page === 'talk') {
      var tools = document.querySelector('.tk-top .tools');
      var tb0 = document.getElementById('mtaTalkLoginBtn');
      if (tb0 && !tb0.getAttribute('data-mta-bound')) {
        tb0.setAttribute('data-mta-bound', '1');
        tb0.addEventListener('click', function (e) { e.preventDefault(); open(); });
      }
      if (tools && !tb0) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'tk-hbtn';
        b.id = 'mtaTalkLoginBtn';
        b.setAttribute('aria-label', T('btn'));
        b.innerHTML = '<span class="lbl">' + esc(T('btn')) + '</span>';
        b.addEventListener('click', open);
        tools.insertBefore(b, tools.firstChild);
      }
      return;
    }
    /* mt: 기존 회원 버튼을 그대로 씁니다(동작만 이 모듈로) */
    var ab = document.getElementById('authBtn');
    if (ab) {
      ab.removeAttribute('data-act');
      if (!ab.getAttribute('data-mta-bound')) {
        ab.setAttribute('data-mta-bound', '1');
        ab.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); open(); }, true);
      }
      return;
    }
    /* mm: 헤더 오른쪽에 「로그인 · 내 계정」 */
    var top = document.querySelector('.top-actions');
    var ex = document.getElementById('mtaLoginBtn');
    if (ex && !ex.getAttribute('data-mta-bound')) {
      ex.setAttribute('data-mta-bound', '1');
      ex.addEventListener('click', function (e) { e.preventDefault(); open(); });
    }
    if (top && !ex) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ghost mtaA-fab';
      btn.id = 'mtaLoginBtn';
      btn.setAttribute('aria-label', T('btnJoin'));
      btn.innerHTML = buttonHTML();
      btn.addEventListener('click', open);
      var anchor = top.querySelector('.lang');
      top.insertBefore(btn, anchor ? anchor.nextSibling : top.firstChild);
    }
  }

  /* 「내 예약」 패널 상단에도 계정 줄 */
  function paintBookStrip() {
    var head = document.querySelector('#mbkSheet .mbk-head');
    if (!head) {
      var x = document.querySelector('#mbkSheet [data-mbk-close]');
      head = (x && x.closest) ? x.closest('.mbk-head') : null;
    }
    if (!head) return;
    if (head.parentNode && head.parentNode.querySelector('[data-mta-acct]')) return;
    var el = document.createElement('button');
    el.type = 'button';
    el.setAttribute('data-mta-acct', '1');
    el.style.cssText = 'width:100%;border:1px solid #DDF0EC;background:#F5FAF9;border-radius:11px;padding:8px 10px;margin:0 0 8px;font-size:11.5px;font-weight:800;color:#0D6E6B;text-align:left;cursor:pointer';
    el.textContent = S.user
      ? '👤 ' + ((S.prof && S.prof.name) || S.user.email || '') + ' · ' + T('acct')
      : '👤 ' + T('btnJoin');
    el.addEventListener('click', open);
    head.parentNode.insertBefore(el, head.nextSibling);
  }

  function modalHTML() {
    var h = '<div class="mtaA-dim" data-mta-a-close></div><div class="mtaA-card" role="dialog" aria-modal="true" aria-label="' + esc(T('title')) + '">' +
      '<button type="button" class="mtaA-x" data-mta-a-close aria-label="' + esc(T('close')) + '">✕</button>';
    if (S.user) {
      var p = S.prof || {}, nm = p.name || (S.user.user_metadata && S.user.user_metadata.full_name) || '';
      /* 회원 탈퇴 — 2단계 확인 화면 (Apple 5.1.1(v)) */
      if (S.del === 'ask' || S.del === 'busy') {
        h += '<h3>' + esc(T('delTitle')) + '</h3>' +
          '<p class="mtaA-sub">' + esc(S.user.email || p.email || '') + '</p>' +
          '<div class="mtaA-warn" role="alert">' + esc(T('delWarn')) + '</div>' +
          '<button type="button" class="mtaA-delgo" id="mtaADelGo"' + (S.del === 'busy' ? ' disabled aria-busy="true"' : '') + '>' + esc(S.del === 'busy' ? T('delBusy') : T('delGo')) + '</button>' +
          '<button type="button" class="mtaA-delno" id="mtaADelNo"' + (S.del === 'busy' ? ' disabled' : '') + '>' + esc(T('delNo')) + '</button>';
        if (S.err) h += '<div class="mtaA-msg bad">' + esc(S.err) + '</div>';
        return h + '</div>';
      }
      h += '<h3>' + esc(T('acct')) + '</h3><p class="mtaA-sub">' + esc(T('hello')) + ' · ' + esc(nm || S.user.email || '') + '</p>' +
        '<div class="mtaA-me">' +
        '<div class="who"><span class="av">' + esc((nm || '🙂').slice(0, 1)) + '</span><span><b>' + esc(nm || '—') + '</b><small>' + esc(S.user.email || p.email || '') + (p.phone ? ' · ' + esc(p.phone) : '') + '</small></span></div>' +
        '<label class="mtaA-f"><span>' + esc(T('name')) + '</span><input id="mtaAName" maxlength="40" value="' + esc(nm) + '"></label>' +
        '<label class="mtaA-f"><span>' + esc(T('phone')) + '</span><input id="mtaAPhone" inputmode="tel" maxlength="24" value="' + esc(p.phone || '') + '"></label>' +
        '<button type="button" class="mtaA-go" id="mtaASave">' + esc(T('saveBtn')) + '</button>' +
        '<div class="mtaA-row"><a href="' + (IS_MM ? '/' : '/') + '" data-mta-a-book>' + esc(T('myBook')) + '</a><a href="/talk.html">' + esc(T('talk')) + '</a></div>' +
        '<button type="button" class="mtaA-out" id="mtaAOut">' + esc(T('out')) + '</button>' +
        '<div class="mtaA-danger"><p>' + esc(T('delNote')) + '</p>' +
        '<button type="button" class="mtaA-del" id="mtaADel">' + esc(T('delBtn')) + '</button></div>' +
        '</div>';
      if (S.msg) h += '<div class="mtaA-msg ok">' + esc(S.msg) + '</div>';
      if (S.err) h += '<div class="mtaA-msg bad">' + esc(S.err) + '</div>';
      return h + '</div>';
    }
    var join = S.tab === 'join';
    h += '<h3>' + esc(T(join ? 'title' : 'title')) + '</h3><p class="mtaA-sub">' + esc(T('sub')) + '</p>' +
      '<div class="mtaA-tabs"><button type="button" class="mtaA-tab' + (join ? '' : ' on') + '" data-mta-a-tab="in">' + esc(T('tabIn')) + '</button>' +
      '<button type="button" class="mtaA-tab' + (join ? ' on' : '') + '" data-mta-a-tab="join">' + esc(T('tabJoin')) + '</button></div>' +
      '<form id="mtaAForm" autocomplete="on">';
    if (join) {
      h += '<label class="mtaA-f"><span>' + esc(T('name')) + '</span><input id="mtaAName" name="name" maxlength="40" autocomplete="name" value="' + esc((S.prof && S.prof.name) || '') + '"></label>' +
        '<label class="mtaA-f"><span>' + esc(T('phone')) + '</span><input id="mtaAPhone" name="phone" inputmode="tel" maxlength="24" autocomplete="tel" placeholder="' + esc(T('phonePh')) + '" value="' + esc((S.prof && S.prof.phone) || '') + '"></label>';
    }
    h += '<label class="mtaA-f"><span>' + esc(T('email')) + '</span><input id="mtaAEmail" name="email" type="email" autocomplete="email" inputmode="email" value="' + esc((S.prof && S.prof.email) || '') + '"></label>' +
      '<label class="mtaA-f"><span>' + esc(T('password')) + '</span><input id="mtaAPw" name="password" type="password" autocomplete="' + (join ? 'new-password' : 'current-password') + '" placeholder="' + esc(T('pwPh')) + '"></label>' +
      '<button type="submit" class="mtaA-go" id="mtaAGo">' + esc(join ? T('doJoin') : T('doIn')) + '</button></form>';
    if (!join) h += '<p class="mtaA-note"><a href="#" id="mtaAForgot" style="color:#0D6E6B;font-weight:800">' + esc(T('pwReset')) + '</a></p>';
    h += '<div class="mtaA-or">' + esc(T('or')) + '</div><div class="mtaA-soc">' +
      '<button type="button" class="mtaA-s k" data-mta-a-oauth="kakao"><i>K</i>' + esc(T('kakao')) + '</button>' +
      '<button type="button" class="mtaA-s g" data-mta-a-oauth="google"><i>G</i>' + esc(T('google')) + '</button>' +
      '<button type="button" class="mtaA-s n" data-mta-a-oauth="custom:naver"><i>N</i>' + esc(T('naver')) + '</button>' +
      '<button type="button" class="mtaA-s a" data-mta-a-oauth="apple"><i><svg viewBox="0 0 24 24" width="12" height="12" fill="#fff" aria-hidden="true"><path d="M16.7 12.9c0-2.1 1.7-3.1 1.8-3.2-1-1.4-2.5-1.6-3-1.7-1.3-.1-2.5.7-3.2.7-.7 0-1.7-.7-2.8-.7-1.4 0-2.7.8-3.5 2.1-1.5 2.6-.4 6.4 1 8.5.7 1 1.5 2.2 2.6 2.1 1-.1 1.4-.7 2.7-.7 1.2 0 1.6.7 2.7.7 1.1 0 1.8-1 2.5-2 .8-1.2 1.1-2.3 1.1-2.4-.1 0-2.4-.9-2.4-3.6zM14.6 6.2c.6-.7 1-1.7.9-2.7-.9 0-2 .6-2.6 1.3-.6.6-1 1.6-.9 2.6 1 .1 2-.5 2.6-1.2z"/></svg></i>' + esc(T('apple')) + '</button>' +
      '</div>';
    if (S.msg) h += '<div class="mtaA-msg ok">' + esc(S.msg) + '</div>';
    if (S.err) h += '<div class="mtaA-msg bad">' + esc(S.err) + '</div>';
    h += '<p class="mtaA-note">' + esc(T('guestNote')) + '</p>' +
      '<button type="button" class="mtaA-guest" data-mta-a-close>' + esc(T('guest')) + '</button>';
    return h + '</div>';
  }

  function render() {
    var m = document.getElementById('mtaAModal');
    if (!m) return;
    m.innerHTML = modalHTML();
    var form = document.getElementById('mtaAForm');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var em = String((document.getElementById('mtaAEmail') || {}).value || '').trim();
        var pw = String((document.getElementById('mtaAPw') || {}).value || '');
        var nm = String((document.getElementById('mtaAName') || {}).value || '').trim();
        var ph = String((document.getElementById('mtaAPhone') || {}).value || '').trim();
        S.msg = '';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { S.err = T('needMail'); render(); return; }
        if (pw.length < 6) { S.err = T('needPw'); render(); return; }
        if (S.tab === 'join') {
          if (nm.length < 1) { S.err = T('needName'); render(); return; }
          signUp(em, pw, nm, ph);
        } else signIn(em, pw);
      });
    }
    var save = document.getElementById('mtaASave');
    if (save) save.addEventListener('click', function () {
      var nm = String((document.getElementById('mtaAName') || {}).value || '').trim();
      var ph = String((document.getElementById('mtaAPhone') || {}).value || '').trim();
      S.prof.name = nm; S.prof.phone = ph;
      lsSet(K.prof, S.prof);
      /* 기존 예약서 값도 새 값으로 (로그인 사용자가 직접 고친 값) */
      var who = lsGet(K.who, {}) || {};
      who.name = nm; who.phone = ph; if (S.prof.email) who.email = S.prof.email;
      lsSet(K.who, who);
      applyProfile();
      paintButton();
      saveMemberRow2();
      S.msg = T('saved'); S.err = '';
      render();
      toast(T('saved'));
    });
    var out = document.getElementById('mtaAOut');
    if (out) out.addEventListener('click', signOut);
    var del = document.getElementById('mtaADel');
    if (del) del.addEventListener('click', function () { S.del = 'ask'; S.msg = ''; S.err = ''; render(); });
    var delNo = document.getElementById('mtaADelNo');
    if (delNo) delNo.addEventListener('click', function () { S.del = ''; S.msg = ''; S.err = ''; render(); });
    var delGo = document.getElementById('mtaADelGo');
    if (delGo) delGo.addEventListener('click', function () { if (S.del === 'busy') return; deleteAccount(); });
    var fg = document.getElementById('mtaAForgot');
    if (fg) fg.addEventListener('click', function (e) {
      e.preventDefault();
      resetPw(String((document.getElementById('mtaAEmail') || {}).value || '').trim());
    });
    paintButton();
  }

  function open(tab) {
    css();
    S.tab = tab || S.tab || 'in';
    S.msg = ''; S.err = ''; S.del = '';
    S.prof = lsGet(K.prof, null) || S.prof || {};
    var m = document.getElementById('mtaAModal');
    if (!m) {
      m = document.createElement('div');
      m.id = 'mtaAModal';
      document.body.appendChild(m);
    }
    m.classList.add('on');
    S.open = true;
    render();
    settings();
    var f = document.getElementById('mtaAEmail');
    if (f && !S.user) setTimeout(function () { try { f.focus(); } catch (e) { /* ignore */ } }, 120);
  }
  function close() {
    var m = document.getElementById('mtaAModal');
    if (m) m.classList.remove('on');
    S.open = false;
    S.del = '';
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var cl = t.closest('[data-mta-a-close]');
    if (cl) { e.preventDefault(); close(); return; }
    var tb = t.closest('[data-mta-a-tab]');
    if (tb) { e.preventDefault(); S.tab = tb.getAttribute('data-mta-a-tab'); S.msg = ''; S.err = ''; render(); return; }
    var so = t.closest('[data-mta-a-oauth]');
    if (so) { e.preventDefault(); oauth(so.getAttribute('data-mta-a-oauth')); return; }
    var bk = t.closest('[data-mta-a-book]');
    if (bk) {
      e.preventDefault();
      close();
      if (window.MTA_BOOK && window.MTA_BOOK.open) window.MTA_BOOK.open();
      else if (typeof window.openMyBookings === 'function') window.openMyBookings();
      return;
    }
  }, false);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && S.open) close(); });

  /* --------------------------------------------------------------- boot */
  function boot() {
    LANG = langOfPage();
    loadSess();
    S.prof = lsGet(K.prof, null) || {};
    mountButtons();
    paintButton();
    if (takeHashSession()) {
      me().then(function (u) {
        if (!u) return;
        S.prof = profFromUser(u, S.prof);
        lsSet(K.prof, S.prof);
        applyProfile();
        saveMemberRow2();
        paintButton();
        toast(T('joined'));
      });
    } else if (S.token) {
      me().then(function (u) {
        if (!u) { paintButton(); return; }
        if (!S.prof.name) S.prof = profFromUser(u, S.prof);
        lsSet(K.prof, S.prof);
        applyProfile();
        paintButton();
      });
    } else if (S.prof.name || S.prof.phone) {
      applyProfile();
    }
    /* 동적으로 그려지는 헤더·패널 */
    try {
      new MutationObserver(function () {
        if (!document.getElementById('mtaTalkLoginBtn') && /\/talk\.html?$/.test(location.pathname)) mountButtons();
        if (!document.getElementById('mtaLoginBtn') && !document.getElementById('authBtn') && !/\/talk\.html?$/.test(location.pathname)) mountButtons();
        paintBookStrip();
      }).observe(document.body, { childList: true, subtree: true });
    } catch (e) { /* older browsers */ }
    /* 페이지 언어가 바뀌면 버튼 라벨도 */
    try {
      new MutationObserver(function () {
        var l = langOfPage();
        if (l !== LANG) { LANG = l; paintButton(); if (S.open) render(); }
      }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
    } catch (e) { /* older browsers */ }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.MTA_ACCOUNT = {
    v: V,
    open: open,
    close: close,
    user: function () { return S.user; },
    profile: function () { return S.prof || {}; },
    signedIn: function () { return !!S.user; },
    signOut: signOut,
    askDelete: function () { open(); S.del = 'ask'; render(); },
    authHeader: function () { return S.token ? { Authorization: 'Bearer ' + S.token } : {}; },
    lang: function () { return LANG; },
    setLang: function (l) { if (LANGS.indexOf(l) >= 0) { LANG = l; paintButton(); } }
  };
})();
