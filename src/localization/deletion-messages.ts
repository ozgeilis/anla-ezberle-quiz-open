/** Account/deletion presentation only; no server operation or proof data is localized. */
export const deletionMessages = {
  tr: {
    "delete.title": "Hesabımı Sil",
    "delete.control": "Hesabın üzerindeki kontrol sende",
    "delete.effects":
      "Bu işlem hesaptan çıkıştan farklıdır ve geri alınamaz. E-posta/giriş hesabın, çevrimiçi profilin, arkadaşlıkların, bildirimlerin, kendi yanıtların ve çevrimiçi puanların silinir.",
    "delete.others":
      "Diğer oyuncuların kazanılmış puanları korunur; ortak geçmişte sana ait kimlik bağlantıları kaldırılır. Devam eden ilişkili maçlar iptal edilir.",
    "delete.local":
      "Bu cihazdaki tek oyunculu geçmiş, XP, rozetler, avatar ve ayarlar korunur. Profil adı Oyuncu olarak sıfırlanır; hesabına ait çevrimiçi bekleyen yanıt/davet kayıtları ve oturum temizlenir. Başka cihazlardaki yerel kayıtları bu işlem silemez.",
    "delete.checking": "Servis durumu kontrol ediliyor…",
    "delete.disabled":
      "Hesap silme servisi henüz etkin değil. Sunucu güncellemesi bekleniyor; hesabında işlem yapılmadı.",
    "delete.serverDone":
      "Sunucu hesabın silindi. Bu cihazdaki oturum temizliği tamamlanmadan çıkış başarılı sayılmayacak.",
    "delete.cleanup.retry": "Cihaz oturumunu temizlemeyi yeniden dene",
    "delete.signIn": "Hesabımla giriş yap",
    "delete.steps": "Hesabımı silme adımlarını aç",
    "delete.appleHelp":
      "Apple hesabını silerken iPhone uygulamasında yeniden Apple doğrulaması gerekir. Diğer cihazlarda destek adresimizden yardım isteyebilirsin.",
    "delete.emailHelp":
      "E-posta veya Google hesabını bu sayfadan da silebilirsin. İşlem durumu sunucu yanıtından sonra gösterilir.",
    "delete.support": "Destek üzerinden silme talebi",
    "delete.privacy": "Gizlilik bilgisini oku",
    "delete.permanent": "Kalıcı hesap silme",
    "delete.warning":
      "Çevrimiçi hesabın ve sana ait sunucu verileri kalıcı silinir. Yerel tek oyunculu kayıtların korunur. Bu işlemi geri alamazsın.",
    "delete.next": "Anladım, ikinci onaya geç",
    "delete.final": "Son onay ve kimlik doğrulama",
    "delete.appleInstruction":
      "{word} yazıp devam ettiğinde Apple hesabınla yeniden doğrulama istenir. Uygulama parolası gerekmez. Apple yetkisi iptal edilmeden hesabın silinmez.",
    "delete.googleInstruction":
      "E-postana gönderilen tek kullanımlık kodu gir ve {word} yaz. Kod bu hesaba bağlıdır; beş dakika geçerlidir.",
    "delete.passwordInstruction":
      "Yalnız giriş yaptığın hesap silinebilir. Devam etmek için güncel parolanı gir ve {word} yaz. Dosyalar önce temizlenir; bir hata oluşursa hesabın açık kalırken bazı dosyalar silinmiş olabilir.",
    "delete.usePassword": "Şifrem varsa şifreyle doğrula",
    "delete.useCode": "E-posta koduyla doğrula",
    "delete.code.sending": "Doğrulama kodu gönderiliyor…",
    "delete.code.send": "Doğrulama kodu gönder",
    "delete.code.label": "Hesap silme doğrulama kodu",
    "delete.password.label": "Hesap silme için güncel parola",
    "delete.confirmation.label": "Silme onayı, {word} yaz",
    "delete.waiting": "Sunucudan silme onayı bekleniyor…",
    "delete.retry": "Silme işlemini yeniden dene",
    "delete.button": "Hesabımı kalıcı olarak sil",
    "delete.mailSubject": "{app} hesap silme talebi",
    "delete.error.session":
      "Cihaz oturumu okunamadı. Yerel temizliği yeniden dene.",
    "delete.error.actor":
      "Aktif hesap değişti; yeni hesabının verileri temizlenmedi.",
    "delete.error.profile":
      "Sunucu hesabın silindi; cihazındaki profil adı temizlenemedi. Yeniden dene.",
    "delete.error.service":
      "Servis durumuna ulaşılamadı. Yeniden açıp tekrar dene.",
    "delete.error.status": "Servis durumuna ulaşılamadı.",
    "delete.error.sessionChanged": "Oturum değişti. Yeniden giriş yap.",
    "delete.error.codeUnconfirmed":
      "Silme tamamlandığı doğrulanamadı. Yeni bir kod isteyip tekrar dene. Giriş yapamıyorsan destek adresine ulaş.",
    "delete.error.passwordUnconfirmed":
      "Silme tamamlandığı doğrulanamadı. Şifreni ve bağlantını kontrol et. Dosya temizliği başlamış olabilir; giriş yapamıyorsan destek adresine ulaş. Sunucu onayı olmadan tamamlandı denmez.",
    "delete.error.unconfirmed": "Silme doğrulanamadı.",
    "delete.error.cleanup": "Yerel temizlik tamamlanamadı.",
    "delete.error.mail":
      "E-posta uygulaması açılamadı. kovynelstudio@gmail.com adresine yazabilirsin; parola veya kod gönderme.",
    "delete.error.codeSend":
      "Kod gönderilemedi. Google hesap silme henüz açılmamış olabilir; biraz sonra yeniden dene.",
    "delete.code.sent": "Kod e-postana gönderildi. Beş dakika içinde kullan.",
    "delete.error.code": "Kod gönderilemedi.",
    "delete.apple.actor": "Aktif hesap değişti. Yeniden giriş yap.",
    "delete.apple.proof":
      "Yeni Apple kimlik doğrulaması gerekiyor. Tekrar dene.",
    "delete.apple.unavailable":
      "Apple hesap silme servisi henüz hazır değil. Hesabında işlem yapılmadı.",
    "delete.apple.unconfirmed":
      "Silme tamamlandığı doğrulanamadı. Aynı işlemi yeniden dene; giriş yapamıyorsan destek adresine ulaş.",
    "delete.apple.actorPreserved":
      "Aktif hesap değişti; yeni hesabına dokunulmadı.",
    "delete.apple.device":
      "Apple ile açılmış hesabını Apple girişini destekleyen iPhone uygulamasından silebilirsin. Destek adresimizden de yardım isteyebilirsin.",
    "delete.apple.start": "Apple doğrulaması başlatılamadı.",
    "delete.apple.cancelled":
      "Apple doğrulaması tamamlanmadı veya iptal edildi. Hesabın silinmedi.",
    "delete.apple.code": "Apple doğrulama kodu alınamadı. Tekrar dene.",
    "delete.apple.retrySame": "Silme doğrulanamadı. Aynı işlemi yeniden dene.",
    "delete.apple.retry": "Silme doğrulanamadı. Yeniden dene.",
    "account.online": "Çevrimiçi hesabın",
    "progress.owner.title": "Bu ilerleme senin mi?",
    "progress.owner.message":
      "Bu telefonda {games} oyunluk, {xp} XP'lik bir ilerleme var. Başka bir hesapla oynadıysan “Hayır” de; ilerleme silinmez, o hesapla girdiğinde yeniden sorulur.",
    "progress.owner.yes": "Evet, bu hesabın",
    "progress.owner.no": "Hayır, baştan başla",
    "account.guest": "Misafir Oyuncu",
    "account.verified": "E-posta doğrulandı",
    "account.unverified": "E-posta doğrulamanı tamamla",
    "account.resetPassword": "Şifremi sıfırla",
    "account.signingOut": "Çıkış yapılıyor…",
    "account.signOut": "Hesaptan Çık",
    "account.signedOut": "Oturum Kapatıldı",
    "account.localPreserved":
      "İlerlemen, XP ve rozetlerin bu telefonda hesabına ayrılmış olarak korunuyor.",
    "account.signOut.failed": "Çıkış tamamlanamadı",
    "account.connection": "Bağlantını kontrol edip yeniden dene.",
    "account.localGuest":
      "Yerel oyun geçmişin bu cihazda korunur. Çevrimiçi özellikler için hesabını bağla.",
    "account.connect": "Hesap Oluştur / Giriş Yap",
    "account.verifyEmail": "E-posta doğrulama",
    "account.deletion": "Hesap silme",
    "account.deletion.detail":
      "Kalıcı silme ve güvenli kimlik doğrulaması için mevcut hesap silme ekranına geç.",
  },
  en: {
    "delete.title": "Delete My Account",
    "delete.control": "You control your account",
    "delete.effects":
      "This differs from signing out and cannot be undone. Your email/sign-in account, online profile, friendships, notifications, your answers and online scores are deleted.",
    "delete.others":
      "Other players' earned points are preserved; links to your identity are removed from shared history. Related matches in progress are cancelled.",
    "delete.local":
      "Your solo history, XP, badges, avatar and settings on this device are preserved. Your local profile name is reset to its default; pending online answer/invitation records belonging to your account and the session are cleared. This cannot erase local records on other devices.",
    "delete.checking": "Checking service status…",
    "delete.disabled":
      "Account deletion is not yet enabled. A server update is pending; no action was taken on your account.",
    "delete.serverDone":
      "Your server account has been deleted. Sign-out will not be considered successful until session cleanup on this device is complete.",
    "delete.cleanup.retry": "Retry Device Session Cleanup",
    "delete.signIn": "Sign In to My Account",
    "delete.steps": "Open Account Deletion Steps",
    "delete.appleHelp":
      "Deleting your Apple-linked app account requires Apple reauthentication in the iPhone app. On other devices, you can ask for help at our support address.",
    "delete.emailHelp":
      "You can also delete your email- or Google-linked app account from this page. The result is shown after the server responds.",
    "delete.support": "Request Deletion Through Support",
    "delete.privacy": "Read Privacy Information",
    "delete.permanent": "Permanent Account Deletion",
    "delete.warning":
      "Your online account and your server data are permanently deleted. Your local solo records are preserved. You cannot undo this action.",
    "delete.next": "I Understand, Continue to Second Confirmation",
    "delete.final": "Final Confirmation and Identity Verification",
    "delete.appleInstruction":
      "Type {word} and continue to reauthenticate with your Apple account. No app password is required. Your app account is not deleted before Apple authorization is revoked.",
    "delete.googleInstruction":
      "Enter the one-time code sent to your email and type {word}. The code is tied to this account and is valid for five minutes.",
    "delete.passwordInstruction":
      "Only the account you are signed in to can be deleted. Enter your current password and type {word} to continue. Files are cleared first; if an error occurs, some files may have been deleted while the account remains open.",
    "delete.usePassword": "Verify with a Password If I Have One",
    "delete.useCode": "Verify with an Email Code",
    "delete.code.sending": "Sending verification code…",
    "delete.code.send": "Send Verification Code",
    "delete.code.label": "Account deletion verification code",
    "delete.password.label": "Current password for account deletion",
    "delete.confirmation.label": "Deletion confirmation, type {word}",
    "delete.waiting": "Waiting for deletion confirmation from the server…",
    "delete.retry": "Retry Account Deletion",
    "delete.button": "Permanently Delete My Account",
    "delete.mailSubject": "{app} account deletion request",
    "delete.error.session":
      "The device session could not be read. Retry local cleanup.",
    "delete.error.actor":
      "The active account changed; the new account’s data was not cleared.",
    "delete.error.profile":
      "Your server account was deleted, but the profile name on this device could not be cleared. Try again.",
    "delete.error.service":
      "Service status could not be reached. Reopen this page and try again.",
    "delete.error.status": "Service status could not be reached.",
    "delete.error.sessionChanged": "The session changed. Sign in again.",
    "delete.error.codeUnconfirmed":
      "Deletion could not be confirmed. Request a new code and try again. Contact support if you cannot sign in.",
    "delete.error.passwordUnconfirmed":
      "Deletion could not be confirmed. Check your password and connection. File cleanup may have started; contact support if you cannot sign in. Completion is not reported without server confirmation.",
    "delete.error.unconfirmed": "Deletion could not be confirmed.",
    "delete.error.cleanup": "Local cleanup could not be completed.",
    "delete.error.mail":
      "The email app could not be opened. You can write to kovynelstudio@gmail.com; do not send a password or code.",
    "delete.error.codeSend":
      "The code could not be sent. Google-linked account deletion may not yet be enabled; try again later.",
    "delete.code.sent":
      "The code was sent to your email. Use it within five minutes.",
    "delete.error.code": "The code could not be sent.",
    "delete.apple.actor": "The active account changed. Sign in again.",
    "delete.apple.proof":
      "Fresh Apple identity verification is required. Try again.",
    "delete.apple.unavailable":
      "Apple-linked account deletion is not yet ready. No action was taken on your account.",
    "delete.apple.unconfirmed":
      "Deletion could not be confirmed. Retry the same action; contact support if you cannot sign in.",
    "delete.apple.actorPreserved":
      "The active account changed; the new account was not touched.",
    "delete.apple.device":
      "You can delete your Apple-linked app account from the iPhone app that supports Apple sign-in. You can also request help at our support address.",
    "delete.apple.start": "Apple verification could not be started.",
    "delete.apple.cancelled":
      "Apple verification was not completed or was cancelled. Your account was not deleted.",
    "delete.apple.code":
      "The Apple verification code could not be obtained. Try again.",
    "delete.apple.retrySame":
      "Deletion could not be confirmed. Retry the same action.",
    "delete.apple.retry": "Deletion could not be confirmed. Try again.",
    "account.online": "Your Online Account",
    "progress.owner.title": "Is this progress yours?",
    "progress.owner.message":
      "This phone has progress from {games} games, worth {xp} XP. If you played with another account, choose No. Nothing is deleted; you will be asked again when you sign in with that account.",
    "progress.owner.yes": "Yes, this account's",
    "progress.owner.no": "No, start fresh",
    "account.guest": "Guest Player",
    "account.verified": "Email verified",
    "account.unverified": "Complete email verification",
    "account.resetPassword": "Reset My Password",
    "account.signingOut": "Signing out…",
    "account.signOut": "Sign Out",
    "account.signedOut": "Signed Out",
    "account.localPreserved":
      "Your progress, XP and badges stay on this phone, kept for your account.",
    "account.signOut.failed": "Sign-Out Could Not Be Completed",
    "account.connection": "Check your connection and try again.",
    "account.localGuest":
      "Your local game history is preserved on this device. Connect your account for online features.",
    "account.connect": "Create Account / Sign In",
    "account.verifyEmail": "Email Verification",
    "account.deletion": "Account Deletion",
    "account.deletion.detail":
      "Open the account deletion screen for permanent deletion and secure identity verification.",
  },
} as const;
