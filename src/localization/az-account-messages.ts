import type { MessageKey } from "./messages";
/** Sign-in, privacy, advertising and account deletion in Azerbaijani. */
export const azerbaijaniAccountMessages: Partial<Record<MessageKey, string>> = {
  "auth.email": "E-poçt",
  "auth.password": "Şifrə",
  "auth.repeatPassword": "Şifrəni təkrarla",
  "auth.or": "— və ya —",
  "auth.google": "Google ilə Davam Et",
  "auth.connecting": "Qoşulur…",
  "auth.google.closed": "Google ilə giriş hələ qapalı sınaqdadır.",
  "auth.forgot": "Şifrəmi Unutdum",
  "auth.verifyEmail": "E-poçtunu təsdiqlə",
  "auth.accountSubtitle": "{app} hesabın",
  "auth.recovery.instructions":
    "Hesabının e-poçt ünvanını yaz. Gələn təhlükəsiz keçiddən yeni şifrəni yarada bilərsən.",
  "auth.verify.instructions":
    "Təsdiq gözləyən hesabın üçün yeni keçid istə. Gələnlər və spam qovluğunu yoxla.",
  "auth.sending": "Göndərilir…",
  "auth.reset.send": "Şifrə Sıfırlama Keçidi Göndər",
  "auth.verify.resend": "Təsdiq Məktubunu Yenidən Göndər",
  "auth.reset.sent":
    "Bu ünvanla uyğun hesab varsa, şifrə sıfırlama keçidi göndərildi. E-poçtunu yoxla. Yenidən istəmək üçün ən azı 60 saniyə gözlə.",
  "auth.verify.sent":
    "Bu ünvanla təsdiq gözləyən hesab varsa, yeni keçid göndərildi. E-poçtunu yoxla. Yenidən istəmək üçün ən azı 60 saniyə gözlə.",
  "auth.reset.requested": "Şifrə Sıfırlama İstəyi Alındı",
  "auth.verify.requested": "Təsdiq Keçidi İstəndi",
  "auth.email.failed": "E-poçt Göndərilmədi",
  "auth.email.retry": "E-poçt göndərilmədi. Yenidən cəhd et.",
  "auth.link.singleUse":
    "Keçid yalnız bir dəfə işləyir. Ən son gələn məktubdakı keçidi istifadə et.",
  "auth.back": "Giriş Ekranına Qayıt",
  "auth.newPassword.title": "Yeni Şifrə Yarat",
  "auth.verifyAccount": "Hesabını təsdiqlə",
  "auth.secureAccount": "Təhlükəsiz onlayn hesabın",
  "auth.newPassword": "Yeni şifrə",
  "auth.newPassword.repeat": "Yeni şifrəni təkrarla",
  "auth.password.valid": "Şifrə uyğundur.",
  "auth.password.mismatch": "Şifrələr uyğun gəlmir.",
  "auth.password.save": "Yeni Şifrəni Yadda Saxla",
  "auth.password.saved": "Şifrən Yadda Saxlandı",
  "auth.password.savedMessage": "Şifrən yadda saxlandı.",
  "auth.password.signIn": "Yeni şifrənlə daxil ola bilərsən.",
  "auth.password.failed": "Şifrə Yadda Saxlanmadı",
  "auth.connection.retry": "Bağlantını yoxlayıb yenidən cəhd et.",
  "auth.profile": "Profilimə Keç",
  "auth.verify.newLink": "Yeni Təsdiq Keçidi İstə",
  "auth.reset.request": "Şifrə Sıfırlama Keçidi İstə",
  "auth.register": "Hesab yarat",
  "auth.signIn": "Daxil ol",
  "auth.register.button": "Hesabımı Yarat",
  "auth.signingIn": "Daxil olunur…",
  "auth.registration.closed":
    "E-poçt xidməti qurulanda yeni hesab qeydiyyatı açılacaq. Mövcud hesabınla daxil olub duel oynaya bilərsən.",
  "auth.register.pending": "Təsdiq Gözlənilir",
  "auth.register.requested":
    "Qeydiyyat istəyin alındı. Uyğun hesab üçün gələn təsdiq məktubundakı keçidi aç. E-poçt təsdiqlənmədən onlayn hesabın aktiv olmur.",
  "auth.register.switchLabel": "Hesab Yarat",
  "auth.signIn.switchLabel": "Giriş ekranına qayıt",
  "auth.signIn.switch": "Hesabın var? Daxil Ol",
  "auth.register.switch": "Hesabın yoxdur? Qeydiyyatdan Keç",
  "auth.verify.mine": "E-poçtumu Təsdiqlə",
  "auth.operation.failed": "Hesab Əməliyyatı Tamamlanmadı",
  "auth.online.title": "Onlayn duel",
  "auth.online.subtitle": "Dostunu tap, yarışa çağır, birlikdə kəşf et.",
  "auth.online.verified": "Serverdə təsdiqlənən onlayn duel",
  "auth.online.unconfigured": "Onlayn xidmət hazır deyil",
  "auth.online.unconfiguredDetail":
    "Bu cihazda bağlantı qurulmayıb. Məşq və təkbaşına oyun işləməyə davam edir.",
  "auth.session.checking": "Təhlükəsiz sessiya yoxlanılır…",
  "auth.error.generic":
    "Hesab əməliyyatı tamamlanmadı. Məlumatlarını və bağlantını yoxla.",
  "auth.error.passwordGuidance":
    "Şifrə ən azı 8 simvol olmalı; böyük hərf, kiçik hərf, rəqəm və xüsusi simvol ehtiva etməlidir.",
  "auth.error.passwordLong": "Şifrə ən çox 128 simvol olmalıdır.",
  "auth.error.invalidCredentials":
    "E-poçt və ya şifrə uyğun gəlmədi. Məlumatlarını yoxla.",
  "auth.error.invalidEmail": "Düzgün e-poçt ünvanı yaz.",
  "auth.error.validation": "Məlumatlarını yoxlayıb yenidən cəhd et.",
  "auth.error.timeout":
    "Əməliyyatın vaxtı bitdi. Bağlantını yoxlayıb yenidən cəhd et.",
  "auth.error.emailService":
    "E-poçt əməliyyatı tamamlanmadı. Göndərmə xidmətində müvəqqəti problem ola bilər. Bir az sonra yenidən cəhd et.",
  "auth.error.emailDisabled": "E-poçt ilə giriş müvəqqəti işləmir.",
  "auth.error.sessionLink":
    "Sessiyan bitdi. Yeni keçid istə və ya yenidən daxil ol.",
  "auth.error.session": "Sessiyan bitdi. Yenidən daxil ol.",
  "auth.error.verifier":
    "Keçid bu cihazın sessiyası ilə uyğun gəlmir. E-poçt başqa cihazda təsdiqlənmiş ola bilər. Giriş ekranına qayıt və ya bu cihazdan yeni keçid istə.",
  "auth.error.verifierMissing":
    "E-poçtun başqa brauzerdə və ya cihazda təsdiqlənmiş ola bilər; burada təhlükəsiz sessiya məlumatı tapılmadı. Giriş ekranından davam et və ya bu cihazdan yeni keçid istə.",
  "auth.error.flowExpired":
    "Təhlükəsiz giriş keçidinin vaxtı bitdi. E-poçtun təsdiqlənibsə, giriş ekranından davam et. Təsdiqlənməyibsə, yeni təsdiq keçidi istə.",
  "auth.error.flowMissing":
    "Bu giriş keçidi istifadə olunub və ya artıq etibarlı deyil. E-poçtunu təsdiqləmisənsə, giriş ekranından davam et; təsdiqləməmisənsə, yeni keçid istə.",
  "auth.error.reauthentication":
    "Təhlükəsizlik üçün yeni şifrə sıfırlama keçidi istə.",
  "auth.error.signupDisabled": "Yeni hesab qeydiyyatı hələ açılmayıb.",
  "auth.error.emailNotAuthorized":
    "Təsdiq məktubu göndərilmir. E-poçt xidməti hələ hamı üçün açılmayıb.",
  "auth.error.emailUnconfirmed":
    "E-poçt ünvanını təsdiqlədikdən sonra daxil ola bilərsən.",
  "auth.error.emailRateLimit":
    "E-poçt göndərmə limitinə çatıldı. Bir müddət sonra yenidən cəhd et.",
  "auth.error.rateLimit":
    "Çox sayda cəhd edildi. Bir müddət sonra yenidən cəhd et.",
  "auth.error.otpExpired":
    "Təsdiq keçidi etibarsızdır və ya vaxtı bitib. Yeni keçid istə.",
  "auth.error.userExists":
    "Bu ünvanla hesab mövcuddur. Daxil ola və ya şifrəni sıfırlaya bilərsən.",
  "auth.error.samePassword": "Yeni şifrən əvvəlki şifrənlə eyni ola bilməz.",
  "auth.error.weakPassword": "Daha güclü şifrə seç.",
  "auth.error.network":
    "Hesab xidmətinə qoşulmaq olmadı. Bağlantını yoxlayıb yenidən cəhd et.",
  "auth.error.server":
    "Hesab xidməti müvəqqəti işləmir. Bir az sonra yenidən cəhd et.",
  "auth.callback.checking": "Təsdiq keçidi yoxlanılır…",
  "auth.callback.googleMissing":
    "Google qayıdış keçidi alınmadı. Giriş ekranından yenidən başla.",
  "auth.callback.missing":
    "Bu keçiddə sessiya məlumatı yoxdur. Məktubdakı keçidi bu cihazda yenidən aç. Keçidi başqa cihazda tamamlamısansa, giriş ekranına qayıt.",
  "auth.callback.config": "Xidmət qurulmayıb.",
  "auth.callback.googleUnverified":
    "Google sessiyası təsdiqlənmədi. Yenidən daxil ol.",
  "auth.callback.recoveryReady": "Yeni şifrəni təyin edə bilərsən.",
  "auth.callback.verified": "E-poçtun təsdiqləndi. Profilin açılır…",
  "auth.callback.failed": "Təsdiq tamamlanmadı.",
  "auth.callback.sessionExpired":
    "Bu keçidin sessiyası bitdi. Giriş ekranına qayıt.",
  "auth.callback.invalid": "Keçid etibarsızdır. Məktubdakı keçidi yenidən aç.",
  "auth.callback.newLink": "Təsdiq keçidi etibarsızdır. Yeni keçid istə.",
  "auth.callback.unsupported":
    "Bu təsdiq keçidi dəstəklənmir. Yeni keçid istə.",
  "auth.callback.emailIncomplete":
    "E-poçt təsdiqi tamamlanmadı. Yeni təsdiq keçidi istə.",
  "auth.google.cancelled": "Google girişi ləğv edildi.",
  "auth.google.accountChanged":
    "Aktiv hesab dəyişdi. Google girişini yenidən başlat.",
  "auth.google.unverified": "Google girişi təsdiqlənmədi. Yenidən cəhd et.",
  "auth.google.serverAccount": "Google hesabı serverdə təsdiqlənmədi.",
  "auth.google.sessionSave": "Google sessiyası yadda saxlanmadı.",
  "auth.google.update": "Google girişi üçün tətbiqin yeni versiyası lazımdır.",
  "auth.google.disabled": "Google ilə giriş hələ qapalı sınağa açılmayıb.",
  "auth.signOutFirst": "Əvvəlcə mövcud hesabından təhlükəsiz çıx.",
  "auth.google.start": "Google bağlantısı başlamadı. Yenidən cəhd et.",
  "auth.google.network":
    "Google girişi tamamlanmadı. Bağlantını yoxlayıb yenidən cəhd et.",
  "auth.google.serverComplete":
    "Google girişi serverdə tamamlanmadı. Yenidən cəhd et.",
  "auth.google.serverVerify":
    "Google girişi serverdə təsdiqlənmədi. Yenidən cəhd et.",
  "auth.apple.cancelled": "Apple girişi ləğv edildi.",
  "auth.apple.serverAccount": "Apple hesabı serverdə təsdiqlənmədi.",
  "auth.apple.accountChanged": "Aktiv hesab dəyişdi. Yenidən cəhd et.",
  "auth.apple.sessionSave":
    "Apple sessiyası yadda saxlanmadı. Yenidən cəhd et.",
  "auth.apple.network":
    "Apple girişinə qoşulmaq olmadı. Bağlantını yoxlayıb yenidən cəhd et.",
  "auth.apple.serverClosed":
    "Apple girişi serverdə tamamlanmadı. Sınaq icazəni yoxla.",
  "auth.cooldown": "Yeni e-poçt istəməzdən əvvəl {seconds} saniyə gözlə.",
  "auth.apple.unavailable": "Apple ilə giriş hələ bu versiyada işləmir.",
  "auth.apple.busy": "Apple girişi artıq davam edir.",
  "auth.account.unconfigured": "Hesab xidməti qurulmayıb.",
  "auth.register.unavailable":
    "Yeni hesab üçün e-poçt xidməti hələ hazır deyil.",
  "auth.email.security":
    "E-poçt təsdiqi təhlükəsizlik ayarı aktiv deyil. Daha sonra yenidən cəhd et.",
  "auth.signOut.failed": "Çıxış tamamlanmadı. Bağlantını yoxla.",
  "auth.storage.read":
    "Cihazdakı sessiya oxunmadı. Sessiya təmizliyini yenidən yoxla.",
  "auth.changed.noAction":
    "Aktiv hesab dəyişdi. Yeni hesabında heç nə edilmədi.",
  "auth.erasure.localCleanup":
    "Server hesabın silindi; cihazdakı sessiya təmizlənmədi. Yenidən cəhd et.",
  "auth.notice.signOut":
    "Onlayn sessiya bağlandı. Cihazdakı qeydlərin qorunur.",
  "auth.notice.sessionRead":
    "Təhlükəsiz sessiya oxunmadı. Yenidən daxil olmaq lazımdır.",
  "auth.notice.storage":
    "Sessiya yaddaşına çıxış yoxdur. Təkbaşına oyun işləyir.",
  "privacy.control": "Məlumatların və hesabın üzərində nəzarət səndədir",
  "privacy.updated": "Son yenilənmə: 30 dekabr 2026",
  "privacy.language.title": "Dil seçimin",
  "privacy.language.body":
    "Dil seçimin cihazında saxlanır. Təsdiq və şifrə sıfırlama məktublarını uyğun dildə göndərmək üçün dil məlumatı Supabase Auth istəyinə əlavə olunur. Hesabında bildirişlər işləyirsə və cihazında açılıbsa, bildiriş mətnlərini hazırlamaq üçün dil məlumatı həmin cihazın Supabase bildiriş qeydində saxlanır. Tətbiq bu seçimi reklam istəklərinə əlavə etmir; reklam SDK-larının emal edə bildiyi məlumatlar aşağıda izah olunur.",
  "privacy.intro":
    "{app} ({legacy}) xidmətini {developer} təqdim edir. Məxfilik, giriş, düzəliş və hesab silmə istəkləri üçün kovynelstudio@gmail.com ünvanına yaza bilərsən. Şifrə, təsdiq kodu və ya sessiya açarı göndərməyini istəmirik.",
  "privacy.device.title": "Cihazındakı məlumatlar",
  "privacy.device.body":
    "Təkbaşına oyun tarixçəsi, cihazdakı XP və nişanlar, avatar, görünüş və səs seçimləri cihazında saxlanır. Hesabına daxil olmadığın müddətdə bu irəliləyiş serverə göndərilmir. Hesabını silmək bu müstəqil oyun tarixçəsini silmir. Hesaba bağlı gözləyən onlayn əməliyyatlar və cihaz sessiyası təmizlənir; bu cihazda görünən ad Oyunçu olaraq sıfırlanır. Digər cihazlardakı qeydlər uzaqdan silinə bilməz.",
  "privacy.online.title": "Onlayn xidmət üçün emal olunan məlumatlar",
  "privacy.online.body":
    "E-poçt və kimlik təsdiqi məlumatları sessiya açmaq və hesabı qorumaq üçün Supabase Auth tərəfindən emal olunur. Şifrən oyun cədvəllərinə və ya tətbiqin jurnallarına yazılmır. Profil adı, unikal istifadəçi adı, avatar və görünürlük seçimləri; dostluqlar, dəvətlər, bildirişlər, otaq və oyun cavabları və serverdə hesablanan xallar oyun və sosial imkanları təmin etmək üçün saxlanır. Mikrofon qeydi aparılmır.",
  "privacy.google":
    "Google ilə giriş işləyəndə Google hesabının təsdiqlənmiş e-poçtu, hesab kimliyi və icazə verdiyin əsas profil məlumatları Supabase üzərindən sessiya açmaq üçün emal olunur. Google şifrən tətbiqə ötürülmür. Google ilə yeni hesab yaratmaq və onlayn giriş server icazələrindən asılıdır.",
  "privacy.apple":
    "Apple ilə Giriş işləyəndə Apple hesab kimliyi, icazə verdiyin e-poçt və ilk girişdə paylaşıla bilən ad məlumatları Supabase üzərindən kimlik təsdiqi üçün emal olunur. “E-poçtumu Gizlət” seçilsə, Apple-ın yaratdığı xüsusi yönləndirmə ünvanı istifadə oluna bilər. Apple şifrən tətbiqə ötürülmür. Apple və Google ilə qeydiyyat və onlayn giriş istifadə olunan versiyada provayderin və server icazələrinin aktiv olmasından asılıdır. Tətbiqi TestFlight və ya mağazadan quraşdırmaq öz-özlüyündə hesab yaratmır. Hesabsız oyun mümkündür.",
  "privacy.visibility.title": "Kimlər görə bilər?",
  "privacy.visibility.body":
    "Axtarış, dostluq, otaq və sıralama ekranları yalnız icazəli profil və oyun məlumatlarını göstərir. E-poçt, şifrə və sessiya açarları digər oyunçulara göstərilmir. Yerləşdirmə üçün Vercel, kimlik təsdiqi və verilənlər bazası üçün Supabase, hesab məktublarının çatdırılması üçün e-poçt xidmətləri istifadə olunur. Texniki giriş qeydləri təhlükəsizlik, xətaların araşdırılması və xidmətin təminatı üçün bu provayderlər tərəfindən emal oluna bilər. İstifadəçi məlumatlarını satmırıq.",
  "privacy.safety.title": "Oyunçu təhlükəsizliyi və şikayətlər",
  "privacy.safety.body":
    "Aktiv olduqda əngəlləmə əlaqələri dostluq istəyi və oyun dəvəti göndərməyi məhdudlaşdırmaq üçün saxlanır. Şikayətdə şikayətçi və hədəf hesabın kimliyi, səbəb kodu, istəyə bağlı izah, hədəf oyunçunun görünən adı və istifadəçi adının surəti, vaxt, baxış vəziyyəti və moderator qərarı qeyd olunur. İzaha şifrə, təsdiq kodu və ya lazımsız şəxsi məlumat əlavə etmə. Şikayət qeydlərinə yalnız səlahiyyətli moderator baxa bilər; şikayətçinin kimliyi hədəf oyunçuya göstərilmir. Etiraz və dəstək üçün kovynelstudio@gmail.com ünvanı var. Əngəlləmək və şikayət etmək hesabı, XP-ni və ya oyun tarixçəsini öz-özünə silmir.",
  "privacy.push.title": "Telefon bildirişləri",
  "privacy.push.body":
    "Bildiriş göndərilməsi hazırda yalnız icazəli qapalı sınaq hesabları üçündür; hamıya açıq deyil. Yalnız hesabına daxil olmusansa və telefonunun bildiriş icazəsi açıqdırsa, cihazın bildiriş tokeni, bağlı sessiya kimliyi, platforma və hesab üzrə bildiriş seçimləri saxlanır. Göndərmə üçün token və ümumi hadisə mesajı Expo Push Service üzərindən Google FCM və ya Apple APNs ilə emal olunur; e-poçt, şifrə və sual cavabları bildirişə əlavə olunmur. Bu provayderlərin öz saxlama müddətləri ayrıca yoxlanmalıdır. Əsas düyməni bağlamaq alt seçimlərini silmir; sistem icazəsi telefon ayarlarından idarə olunur.",
  "privacy.push.retention":
    "Hesabdan çıxanda bu cihazın bildiriş qeydi bağlanır; hesab silinəndə bağlı tokenlər və seçimlər serverdən silinir. Aktiv göndərici baxımı 90 gündür görünməyən və ya sessiyası etibarsız cihaz qeydlərini və 7 günü keçən bildiriş əməliyyat qeydlərini təmizləyir. Göndərilmiş telefon bildirişi geri qaytarıla bilməz. Provayderin qəbul cavabı həqiqi cihaza çatdırılma zəmanəti deyil.",
  "privacy.reminders.body":
    "Xatırlatma bildirişləri ayrıdır: telefonunun bildiriş icazəsi açıqdırsa, onları telefonunun özü cihazındakı oyun qeydlərinə əsasən qurur. Bunun üçün serverə və ya başqa xidmətə məlumat göndərilmir. Telefonunun bildiriş ayarlarından istədiyin vaxt bağlaya bilərsən.",
  "privacy.ads.title": "Reklamlar və reklam sınağı",
  "privacy.ads.web":
    "Bu veb versiyada reklam göstərilmir. Android qapalı sınaq paketləri Google sınaq reklamlarını istifadə edir. Bu çərçivədə Google Analytics və ya Firebase Analytics aktiv edilmir. Reklam SDK-sının aşağıda izah olunan öz texniki ölçmələri bundan ayrıdır.",
  "privacy.ads.iosSdk":
    "Reklamı aktiv olan iOS paketlərində Google Mobile Ads və User Messaging Platform istifadə olunur. İnkişaf və qəbul paketləri Google sınaq reklamlarını, yayımlanan reklamlı paket isə iOS üçün həqiqi reklam bölmələrini istifadə edir. Google IP ünvanını və ondan əldə edilən təxmini yeri, cihaz və tətbiq identifikatorlarını, reklam göstərilməsi və qarşılıqlı əlaqə məlumatlarını, nasazlıq və performans məlumatlarını reklam təqdimatı, ölçmə, analiz və sui-istifadənin qarşısını almaq üçün emal edə bilər. Hesab e-poçtunu, sual cavablarını, xalını və ya dini maraq profilini reklam istəklərinə əlavə etmirik. Lazımi Google məxfilik icazələri və iOS-da Apple izləmə vəziyyəti yoxlanmadan reklam istəyi başlamır. Apple izləmə icazəsini rədd etsən, Google IDFA-nı reklam istəyinə əlavə etmir; fərdiləşdirilməmiş reklamlar lazımi Google icazələri çərçivəsində yenə istənə bilər. Publisher first-party ID iOS-da bağlı saxlanır. İzləmə icazəsi üçün oyundaxili mükafat verilmir, oyun imkanları məhdudlaşdırılmır. 0.2.2 versiyasından etibarən, Google icazə seçimlərin imkan verəndə, tətbiqin hansı reklamdan yükləndiyini saymaq üçün Google Analytics for Firebase istifadə olunur. Bunun üçün tətbiqə məxsus təsadüfi quraşdırma identifikatoru, ilk açılış və sessiya məlumatı, tətbiq versiyası, cihaz modeli, dil və IP-dən əldə edilən təxmini yer Google-a göndərilir; IDFA, e-poçtun, istifadəçi adın, sual cavabların və xalın göndərilmir, bu məlumatlar reklamın fərdiləşdirilməsində istifadə olunmur. 0.2.3 versiyasından etibarən bir turun başladığı, bitdiyi və xatırlatma bildirişinə toxunulduğu da sayılır; hansı sualların gəldiyi və nə cavab verdiyin göndərilmir. İcazə verməsən, ölçmə heç başlamır; icazəni geri götürəndə dayanır.",
  "privacy.ads.androidSdk":
    "Reklamı aktiv olan Android versiyalarında Google Mobile Ads və Google User Messaging Platform istifadə olunur. Qapalı sınaq və qəbul paketlərində Google sınaq reklamları, yayımlanan reklamlı Android paketində isə Android üçün həqiqi reklam bölmələri istifadə olunur. Hər iki növ reklam Google ilə şəbəkə bağlantısı qura bilər; IP ünvanı və ona bağlı təxmini yer, cihaz və ya tətbiq identifikatorları, reklamla qarşılıqlı əlaqə və diaqnostika məlumatları reklam təqdimatı, ölçmə və sui-istifadənin qarşısını almaq üçün emal oluna bilər. Reklamın sınaq reklamı olması məlumatın emal olunmadığı demək deyil. Reklam istəyinə hesab e-poçtunu, sual cavablarını, xalını və ya dini maraq profilini əlavə etmirik. Android reklam identifikatoru və AdServices icazələri əngəllənir; bu, digər texniki identifikatorların heç emal olunmadığına zəmanət deyil. Yaş və ya doğum tarixi toplanmır və yaşı bilinməyən istifadəçilər yetkin sayılmır. Həm UMP, həm də reklam istəkləri razılıq yaşından aşağı üçün uyğun emal işarəsi ilə, fərdiləşdirilməmiş reklam və ümumi auditoriya (G) məzmun həddi ilə hazırlanır. Bu qoruma reklam təqdimatını məhdudlaşdıra bilər. Google lazımi icazələrin olduğunu təsdiqləmədən reklam istəyi başlamır; reklamın gəlməməsi oyuna və ya nəticənin yadda saxlanmasına mane olmur. 0.2.3 versiyasından etibarən, Google icazə seçimlərin imkan verəndə, tətbiqin hansı reklamdan yükləndiyini və oyunun nə qədər oynandığını saymaq üçün Google Analytics for Firebase istifadə olunur. Bunun üçün tətbiqə məxsus təsadüfi quraşdırma identifikatoru, ilk açılış və sessiya məlumatı, bir turun başladığı və bitdiyi, xatırlatma bildirişinə toxunulduğu, tətbiq versiyası, cihaz modeli, dil və IP-dən əldə edilən təxmini yer Google-a göndərilir; reklam identifikatoru, Android identifikatoru, e-poçtun, istifadəçi adın, sual cavabların və xalın göndərilmir, bu məlumatlar reklamın fərdiləşdirilməsində istifadə olunmur. İcazə verməsən, ölçmə başlamır; icazəni geri götürəndə dayanır.",
  "privacy.ads.iosPolicy":
    "Reklamlı iOS versiyasında yaş və ya doğum tarixi istənmir və yaşı bilinməyən istifadəçilərin yetkin olduğu güman edilmir. Buna görə reklam istəkləri hamı üçün fərdiləşdirilməmiş ayarla və ümumi auditoriyaya uyğun (G) məzmun həddi ilə göndərilir. Yaş təsdiqi və ya ayrıca reklam açma düyməsi yoxdur: lazımi məxfilik şərtləri ödənəndə ana səhifədə banner reklam və oyundan sonra keçid reklamı avtomatik göstərilə bilər. Yarış və sual vaxtı zamanı reklam öz-özünə açılmır; yalnız kömək üçün mükafatlı reklamı sən seçəndə açılır və vaxt dayanır. Tətbiq ilk açılışda Google User Messaging Platform (UMP) tələblərini tətbiq edir; bölgəndə lazımdırsa, Google icazə forması göstərilir və Google reklam istəyinə icazə vermirsə, reklam başlamır. Sonra iOS-da izləmə üçün lazım olan Apple Tətbiq İzləmə Şəffaflığı (ATT) icazəsi istənir. ATT icazəsini rədd etsən, bu icazəni tələb edən izləmə aparılmır və IDFA istifadə olunmur; izləmə olmayan, icazəli reklamlar yenə göstərilə bilər və Google yuxarıda izah olunan bəzi reklam məlumatlarını (məs. IP ünvanı, təxmini yer, reklamla qarşılıqlı əlaqə və diaqnostika) emal etməyə davam edə bilər. ATT qərarını iOS Ayarlar → Məxfilik və Təhlükəsizlik → İzləmə bölməsindən dəyişə bilərsən. Google-un bölgə üzrə məxfilik seçimləri, bölgəndə təqdim olunursa, Ayarlar → Məxfilik → Reklam Məxfilik Seçimləri bölməsindən yenidən açıla bilər; lazımi icazənin geri götürülməsi sonrakı reklam istəklərini dayandırır. Bu, provayderin mövcud qeydlərini geriyə doğru silmir. UMP təkbaşına bütün yerli hüquqi tələblərin ödənildiyi demək deyil. Google-un məlumat emalı və saxlama şərtləri də qüvvədədir: https://policies.google.com/privacy",
  "privacy.deletion.title": "Hesabını silmək",
  "privacy.deletion.method":
    "Profil → Ayarlar → Hesab → Hesabımı Sil yolunu və ya aşağıdakı veb səhifəni istifadə edə bilərsən. Tətbiqi yenidən yükləmək lazım deyil. İki təsdiq və yenidən kimlik təsdiqi istənir. E-poçt və şifrə hesabında cari şifrə; dəstəklənən Google hesabında isə təsdiqlənmiş hesab e-poçtuna göndərilən birdəfəlik kod istifadə olunur. Xidmətin vəziyyəti və əməliyyatın nəticəsi silmə səhifəsində göstərilir. Dəstək istəyi göndərmək hesabın dərhal silindiyi demək deyil.",
  "privacy.deletion.apple":
    "Dəstəklənən Apple hesabında cari Apple təsdiqi istifadə olunur; yalnız Apple ilə açılan hesabdan tətbiq şifrəsi istənmir. Apple icazəsinin ləğvi təhlükəsiz server axınında tamamlanmadan hesab silinmiş kimi göstərilmir. Şəbəkə xətasında əməliyyatın vəziyyəti yoxlanaraq təhlükəsiz təkrar cəhd təklif olunur.",
  "privacy.deletion.effects":
    "Uğurlu silmədə Auth hesabı və sessiya yeniləmə qeydləri, onlayn profil və kimlik məlumatları, dostluqlar və dəvətlər, şəxsi bildirişlər, öz cavab və xalların və sənə aid fayllar silinir. Ortaq oyunlarda kimlik bağlantın götürülür; digər oyunçuların qazandığı xallar qorunur. Davam edən əlaqəli oyunlar ləğv edilir. Silmək geri qaytarıla bilməz; server təsdiqi olmadan tamamlandı deyilmir.",
  "privacy.retention.title": "Saxlama və texniki hədlər",
  "privacy.retention.moderation":
    "Hesab silinəndə bu hesaba birbaşa bağlı şikayətlərdəki sərbəst mətn, ad və istifadəçi adı surətləri və əlaqəli moderasiya qeydləri təmizlənir. Eyni qeydin sosial məhdudiyyət səbəbi surəti də təmizlənir; digər oyunçuların məhdudiyyəti bununla götürülmür. Silinən hesabın kimlik bağlantıları götürülür. Qərarların səbəb kodu, vəziyyəti və vaxtı kimi minimum yoxlama qeydləri səlahiyyətli baxış üçün qala bilər. Qeyd başqa oyunçu ilə hələ əlaqəlidirsə, tam anonim olduğu deyilmir. Hesab istifadədə ikən bu qeydlər üçün avtomatik müddətli silmə hələ tətbiq olunmur; saxlama və silmə istəkləri dəstək ünvanından izlənir.",
  "privacy.retention.providers":
    "Hesab məlumatları hesab istifadə olunduğu müddətdə saxlanır və təsdiqlənmiş silmə zamanı aktiv sistemdən silinir. Tətbiqin verilənlər bazasındakı əlaqəli Auth yoxlama hadisələri e-poçt, istifadəçi kimliyi və IP çıxarılaraq kimliksizləşdirilir. Mövcud Free mühitdə planlı Supabase verilənlər bazası ehtiyat surəti yoxdur. Provayderlərin müstəqil əməliyyat və təhlükəsizlik jurnalları ani hesab silmənin əhatəsinə daxil deyil. Bu daxili qeydlərin dəqiq saxlama müddətləri hələ provayder tərəfindən təsdiqlənməyib. Bu barədə ətraflı məlumat istəmək və ya istəyi izləmək üçün dəstək ünvanını istifadə edə bilərsən.",
  "privacy.title": "Məxfilik Siyasəti",
  "privacy.username.body":
    "Özün seçməsən, hesabına adından götürülməyən, təsadüfi nömrəli istifadəçi adı verilir. Bunu Profil Təfərrüatlarından dəyişə bilərsən.",
  "privacy.ranking.body":
    "Hesabı ilə oynayan hər kəs sıralamada yer alır. Avatarın, görünən adın, istifadəçi adın, XP-n və oyun sayın siyahıda göstərilir. Ümumi sıralamada görünmək istəmirsənsə, Profil Təfərrüatlarında “Oyunçu axtarışında tapıla bilərəm” seçimini bağlaya bilərsən; qəbul etdiyin dostların səni görməyə davam edir.",
  "privacy.meclis.body":
    "Bilik Məclisinə hesabsız qoşulanda yalnız ləqəb və avatar istənir; bunları və xalını otaqdakı hər kəs görür. Ləqəb, avatar və verilən cavablar otağın vaxtı bitəndən sonra, ən geci beş saat ərzində silinir. Sui-istifadənin qarşısını almaq üçün şəbəkə ünvanın yalnız geri çevrilə bilməyən xülasə kimi qısa müddət saxlanılır. Özün yazdığın yarışlar sən onları və ya hesabını silənə qədər saxlanılır; iştirakçılar sualları görür. Şikayət edilən yarışın sualları yoxlama üçün saxlanılır. Ləqəb kimi tam adını yazmamağı tövsiyə edirik.",
  "privacy.solo.body":
    "Hesabına daxil olanda bu cihazda tamamladığın təkbaşına oyunların kimliyi, qazandığın XP və bitmə vaxtı ümumi və həftəlik sıralama üçün serverimizə göndərilir. Daxil olmazdan əvvəl oynadığın oyunlar da buna daxildir. Suallar və verdiyin cavablar göndərilmir. Bu qeydlər hesabını siləndə silinir.",
  "privacy.ads.rewarded":
    "Bir mərhələni az fərqlə keçə bilməyəndə əlavə sual haqqı, sual zamanı kömək və gündəlik əlavə tapşırıq üçün mükafatlı reklam təklif oluna bilər. Bu reklamlar istəyə bağlıdır və yalnız sən seçəndə açılır.",
  "privacy.openDeletion": "Hesab silmə səhifəsini aç",
  "privacy.contact": "Kovynel Studio ilə əlaqə",
  "ads.banner.live": "Reklam",
  "ads.banner.test": "Sınaq reklamı",
  "ads.privacy.title": "Reklam Məxfilik Seçimləri",
  "ads.privacy.live": "Bu versiya Google AdMob reklamlarını istifadə edir.",
  "ads.privacy.test":
    "Bu sınaq versiyası yalnız Google-un sınaq reklamlarını istifadə edir.",
  "ads.privacy.placement":
    "Məxfilik şərtləri uyğundursa, ana səhifədə və oyundan sonra reklam göstərilir; sual zamanı reklam göstərilmir. Doğum tarixin və ya yaşın istənmir; reklamlar hamı üçün fərdiləşdirilməmiş və ümumi auditoriyaya uyğun məzmunla istənir.",
  "ads.privacy.prepare": "Reklam icazələrini yenidən yoxla",
  "ads.privacy.options": "Google reklam məxfilik seçimləri",
  "ads.privacy.data":
    "Google cihaz, şəbəkə və reklamla qarşılıqlı əlaqə məlumatlarını emal edə bilər.",
  "ads.privacy.att":
    "Apple izləmə icazəsini rədd etsən, IDFA istifadə olunmur; qərarını iOS Ayarlar → Məxfilik və Təhlükəsizlik → İzləmə bölməsindən dəyişə bilərsən.",
  "ads.privacy.revoke":
    "Google məxfilik forması bölgəndə təqdim olunursa, icazələrini yuxarıdakı düymə ilə dəyişə və ya geri götürə bilərsən.",
  "ads.privacy.checking": "Google reklam icazələri yoxlanılır…",
  "ads.privacy.ready":
    "Məxfilik yoxlamaları tamamlandı. Uyğun yerlərdə reklam göstərilə bilər.",
  "ads.privacy.notReady":
    "Reklamlar hazır deyil. Lazımi icazələr ana səhifədə yoxlanılır; istəsən, burada yenidən cəhd edə bilərsən.",
  "ads.error.disabled": "Bu versiyada reklam icazə xidməti işləmir.",
  "ads.error.read": "Reklam seçimləri hələ oxunmadı. Yenidən cəhd et.",
  "ads.error.busy":
    "Bir reklam icazə əməliyyatı davam edir. Bitməsini gözləyib yenidən cəhd et.",
  "ads.error.playing":
    "Davam edən oyunu bitir və ya oyundan çıx; sonra məxfilik seçimlərini yenidən aç.",
  "ads.error.background":
    "Tətbiq ön plana qayıdanda məxfilik seçimlərini yenidən yoxla.",
  "ads.error.route":
    "Reklam icazələrini Ana Səhifə və ya Ayarlar → Məxfilik ekranından aça bilərsən.",
  "ads.error.interrupted":
    "Tətbiq arxa plana keçdiyi üçün icazə yoxlaması tamamlanmadı. Yenidən cəhd et.",
  "ads.error.denied":
    "Seçimlərinə görə reklamlar bağlıdır; oyuna reklamsız davam edə bilərsən.",
  "ads.error.noForm":
    "Google bu cihaz üçün yenidən açıla bilən icazə forması təqdim etmir. Bu əməliyyat icazə seçimlərini dəyişmədi.",
  "ads.error.service":
    "Reklam icazə xidməti hazırlanmadı. Oyun reklamsız işləməyə davam edir.",
  "ads.error.storage": "Reklam seçimləri oxunmadı; reklamlar bağlıdır.",
  "ads.error.generic":
    "Reklam məxfilik əməliyyatı tamamlanmadı. Oyuna davam edə bilərsən.",
  "delete.title": "Hesabımı Sil",
  "delete.control": "Hesabın üzərində nəzarət səndədir",
  "delete.effects":
    "Bu əməliyyat hesabdan çıxmaqdan fərqlidir və geri qaytarılmır. E-poçt/giriş hesabın, onlayn profilin, dostluqların, bildirişlərin, öz cavabların və onlayn xalların silinir.",
  "delete.others":
    "Digər oyunçuların qazandığı xallar qorunur; ortaq tarixçədə sənə aid kimlik bağlantıları götürülür. Davam edən əlaqəli oyunlar ləğv edilir.",
  "delete.local":
    "Bu cihazdakı təkbaşına oyun tarixçəsi, XP, nişanlar, avatar və ayarlar qorunur. Profil adı Oyunçu olaraq sıfırlanır; hesabına aid gözləyən cavab və dəvət qeydləri və sessiya təmizlənir. Başqa cihazlardakı qeydləri bu əməliyyat silə bilməz.",
  "delete.checking": "Xidmətin vəziyyəti yoxlanılır…",
  "delete.disabled":
    "Hesab silmə xidməti hələ aktiv deyil. Server yeniləməsi gözlənilir; hesabında heç nə edilmədi.",
  "delete.serverDone":
    "Server hesabın silindi. Bu cihazdakı sessiya təmizliyi tamamlanmadan çıxış uğurlu sayılmayacaq.",
  "delete.cleanup.retry": "Cihaz sessiyasını yenidən təmizlə",
  "delete.signIn": "Hesabımla daxil ol",
  "delete.steps": "Hesabımı silmə addımlarını aç",
  "delete.appleHelp":
    "Apple hesabını silərkən iPhone tətbiqində yenidən Apple təsdiqi lazımdır. Digər cihazlarda dəstək ünvanımızdan kömək istəyə bilərsən.",
  "delete.emailHelp":
    "E-poçt və ya Google hesabını bu səhifədən də silə bilərsən. Əməliyyatın vəziyyəti serverin cavabından sonra göstərilir.",
  "delete.support": "Dəstək vasitəsilə silmə istəyi",
  "delete.privacy": "Məxfilik məlumatını oxu",
  "delete.permanent": "Hesabı həmişəlik silmək",
  "delete.warning":
    "Onlayn hesabın və sənə aid server məlumatları həmişəlik silinir. Cihazdakı təkbaşına oyun qeydlərin qorunur. Bunu geri qaytara bilməzsən.",
  "delete.next": "Anladım, ikinci təsdiqə keç",
  "delete.final": "Son təsdiq və kimlik yoxlaması",
  "delete.appleInstruction":
    "{word} yazıb davam edəndə Apple hesabınla yenidən təsdiq istənir. Tətbiq şifrəsi lazım deyil. Apple icazəsi ləğv edilmədən hesabın silinmir.",
  "delete.googleInstruction":
    "E-poçtuna göndərilən birdəfəlik kodu daxil et və {word} yaz. Kod bu hesaba bağlıdır; beş dəqiqə etibarlıdır.",
  "delete.passwordInstruction":
    "Yalnız daxil olduğun hesab silinə bilər. Davam etmək üçün cari şifrəni daxil et və {word} yaz. Əvvəlcə fayllar təmizlənir; xəta olsa, hesabın açıq qalarkən bəzi fayllar silinmiş ola bilər.",
  "delete.usePassword": "Şifrəm varsa, şifrə ilə təsdiqlə",
  "delete.useCode": "E-poçt kodu ilə təsdiqlə",
  "delete.code.sending": "Təsdiq kodu göndərilir…",
  "delete.code.send": "Təsdiq kodu göndər",
  "delete.code.label": "Hesab silmə təsdiq kodu",
  "delete.password.label": "Hesab silmək üçün cari şifrə",
  "delete.confirmation.label": "Silmə təsdiqi, {word} yaz",
  "delete.waiting": "Serverdən silmə təsdiqi gözlənilir…",
  "delete.retry": "Silməni yenidən yoxla",
  "delete.button": "Hesabımı həmişəlik sil",
  "delete.mailSubject": "{app} hesab silmə istəyi",
  "delete.error.session": "Cihaz sessiyası oxunmadı. Təmizliyi yenidən yoxla.",
  "delete.error.actor":
    "Aktiv hesab dəyişdi; yeni hesabının məlumatları təmizlənmədi.",
  "delete.error.profile":
    "Server hesabın silindi; cihazındakı profil adı təmizlənmədi. Yenidən cəhd et.",
  "delete.error.service":
    "Xidmətin vəziyyəti öyrənilmədi. Yenidən açıb təkrar cəhd et.",
  "delete.error.status": "Xidmətin vəziyyəti öyrənilmədi.",
  "delete.error.sessionChanged": "Sessiya dəyişdi. Yenidən daxil ol.",
  "delete.error.codeUnconfirmed":
    "Silmənin tamamlandığı təsdiqlənmədi. Yeni kod istəyib təkrar cəhd et. Daxil ola bilmirsənsə, dəstək ünvanına yaz.",
  "delete.error.passwordUnconfirmed":
    "Silmənin tamamlandığı təsdiqlənmədi. Şifrəni və bağlantını yoxla. Fayl təmizliyi başlamış ola bilər; daxil ola bilmirsənsə, dəstək ünvanına yaz. Server təsdiqi olmadan tamamlandı deyilmir.",
  "delete.error.unconfirmed": "Silmə təsdiqlənmədi.",
  "delete.error.cleanup": "Cihaz təmizliyi tamamlanmadı.",
  "delete.error.mail":
    "E-poçt tətbiqi açılmadı. kovynelstudio@gmail.com ünvanına yaza bilərsən; şifrə və ya kod göndərmə.",
  "delete.error.codeSend":
    "Kod göndərilmədi. Google hesabını silmək hələ açılmamış ola bilər; bir az sonra yenidən cəhd et.",
  "delete.code.sent":
    "Kod e-poçtuna göndərildi. Beş dəqiqə ərzində istifadə et.",
  "delete.error.code": "Kod göndərilmədi.",
  "delete.apple.actor": "Aktiv hesab dəyişdi. Yenidən daxil ol.",
  "delete.apple.proof": "Yeni Apple təsdiqi lazımdır. Təkrar cəhd et.",
  "delete.apple.unavailable":
    "Apple hesab silmə xidməti hələ hazır deyil. Hesabında heç nə edilmədi.",
  "delete.apple.unconfirmed":
    "Silmənin tamamlandığı təsdiqlənmədi. Eyni əməliyyatı yenidən yoxla; daxil ola bilmirsənsə, dəstək ünvanına yaz.",
  "delete.apple.actorPreserved":
    "Aktiv hesab dəyişdi; yeni hesabına toxunulmadı.",
  "delete.apple.device":
    "Apple ilə açılmış hesabını Apple girişini dəstəkləyən iPhone tətbiqindən silə bilərsən. Dəstək ünvanımızdan da kömək istəyə bilərsən.",
  "delete.apple.start": "Apple təsdiqi başlamadı.",
  "delete.apple.cancelled":
    "Apple təsdiqi tamamlanmadı və ya ləğv edildi. Hesabın silinmədi.",
  "delete.apple.code": "Apple təsdiq kodu alınmadı. Təkrar cəhd et.",
  "delete.apple.retrySame":
    "Silmə təsdiqlənmədi. Eyni əməliyyatı yenidən yoxla.",
  "delete.apple.retry": "Silmə təsdiqlənmədi. Yenidən cəhd et.",
};
