/** Auth presentation copy only; verification and session logic remain unchanged. */
export const authMessages = {
  tr: {
    "auth.email": "E-posta",
    "auth.password": "Şifre",
    "auth.repeatPassword": "Şifreyi tekrarla",
    "auth.or": "— veya —",
    "auth.google": "Google ile Devam Et",
    "auth.connecting": "Bağlanıyor…",
    "auth.google.closed": "Google ile giriş kapalı test hazırlığında.",
    "auth.forgot": "Şifremi Unuttum",
    "auth.verifyEmail": "E-postanı doğrula",
    "auth.accountSubtitle": "{app} hesabın",
    "auth.recovery.instructions":
      "Hesabının e-posta adresini yaz. Gelen güvenli bağlantıdan yeni şifreni oluşturabilirsin.",
    "auth.verify.instructions":
      "Doğrulama bekleyen hesabın için yeni bir bağlantı iste. Gelen kutunu ve spam klasörünü kontrol et.",
    "auth.sending": "Gönderiliyor…",
    "auth.reset.send": "Şifre Sıfırlama Bağlantısı Gönder",
    "auth.verify.resend": "Doğrulama E-postasını Yeniden Gönder",
    "auth.reset.sent":
      "Bu adresle uygun bir hesap varsa şifre sıfırlama bağlantısı gönderildi. E-postanı kontrol et. Yeniden istemek için en az 60 saniye bekle.",
    "auth.verify.sent":
      "Bu adresle doğrulama bekleyen bir hesap varsa yeni bağlantı gönderildi. E-postanı kontrol et. Yeniden istemek için en az 60 saniye bekle.",
    "auth.reset.requested": "Şifre Sıfırlama İsteği Alındı",
    "auth.verify.requested": "Doğrulama Bağlantısı İstendi",
    "auth.email.failed": "E-posta Gönderilemedi",
    "auth.email.retry": "E-posta gönderilemedi. Yeniden dene.",
    "auth.link.singleUse":
      "Bağlantı tek kullanımlıktır. Yalnızca en son gelen e-postadaki bağlantıyı kullan.",
    "auth.back": "Giriş Ekranına Dön",
    "auth.newPassword.title": "Yeni Şifre Oluştur",
    "auth.verifyAccount": "Hesabını doğrula",
    "auth.secureAccount": "Güvenli çevrimiçi hesabın",
    "auth.newPassword": "Yeni şifre",
    "auth.newPassword.repeat": "Yeni şifreyi tekrarla",
    "auth.password.valid": "Şifre uygun.",
    "auth.password.mismatch": "Şifreler eşleşmiyor.",
    "auth.password.save": "Yeni Şifreyi Kaydet",
    "auth.password.saved": "Şifren Kaydedildi",
    "auth.password.savedMessage": "Şifren kaydedildi.",
    "auth.password.signIn": "Yeni şifrenle giriş yapabilirsin.",
    "auth.password.failed": "Şifre Kaydedilemedi",
    "auth.connection.retry": "Bağlantını kontrol edip yeniden dene.",
    "auth.profile": "Profilime Git",
    "auth.verify.newLink": "Yeni Doğrulama Bağlantısı İste",
    "auth.reset.request": "Şifre Sıfırlama Bağlantısı İste",
    "auth.register": "Hesap oluştur",
    "auth.signIn": "Giriş yap",
    "auth.register.button": "Hesabımı Oluştur",
    "auth.signingIn": "Giriş yapılıyor…",
    "auth.registration.closed":
      "E-posta servisi yapılandırılınca yeni hesap kaydı açılacak. Mevcut hesabınla giriş yapıp düello oynayabilirsin.",
    "auth.register.pending": "Doğrulama Bekleniyor",
    "auth.register.requested":
      "Kayıt isteğin alındı. Uygun bir hesap için gelen doğrulama e-postasındaki bağlantıyı aç. E-posta doğrulanmadan çevrimiçi hesabın etkinleşmez.",
    "auth.register.switchLabel": "Hesap Oluştur",
    "auth.signIn.switchLabel": "Giriş ekranına dön",
    "auth.signIn.switch": "Hesabın var mı? Giriş Yap",
    "auth.register.switch": "Hesabın yok mu? Kayıt Ol",
    "auth.verify.mine": "E-postamı Doğrula",
    "auth.operation.failed": "Hesap İşlemi Tamamlanamadı",
    "auth.online.title": "Çevrimiçi düello",
    "auth.online.subtitle": "Arkadaşını bul, meydan oku, birlikte keşfet.",
    "auth.online.verified": "Sunucuda doğrulanan çevrimiçi düello",
    "auth.online.unconfigured": "Çevrimiçi servis hazır değil",
    "auth.online.unconfiguredDetail":
      "Bu cihazda geliştirme bağlantısı yapılandırılmadı. Antrenman ve yerel iki oyunculu demo çalışmaya devam eder.",
    "auth.session.checking": "Güvenli oturum kontrol ediliyor…",
    "auth.error.generic":
      "Hesap işlemi tamamlanamadı. Bilgilerini ve bağlantını kontrol et.",
    "auth.error.passwordGuidance":
      "Şifre en az 8 karakter olmalı; büyük harf, küçük harf, rakam ve özel karakter içermeli.",
    "auth.error.passwordLong": "Şifre en fazla 128 karakter olmalı.",
    "auth.error.invalidCredentials":
      "E-posta veya şifre eşleşmedi. Bilgilerini kontrol et.",
    "auth.error.invalidEmail": "Geçerli bir e-posta adresi yaz.",
    "auth.error.validation": "Bilgilerini kontrol edip yeniden dene.",
    "auth.error.timeout":
      "İşlem zaman aşımına uğradı. Bağlantını kontrol edip yeniden dene.",
    "auth.error.emailService":
      "E-posta işlemi tamamlanamadı. Gönderim servisinde geçici bir sorun olabilir. Biraz sonra yeniden dene.",
    "auth.error.emailDisabled":
      "E-posta ile giriş geçici olarak kullanılamıyor.",
    "auth.error.sessionLink":
      "Oturumun sona erdi. Yeni bir bağlantı iste veya yeniden giriş yap.",
    "auth.error.session": "Oturumun sona erdi. Yeniden giriş yap.",
    "auth.error.verifier":
      "Bağlantı bu cihazın oturumuyla eşleşmiyor. E-posta başka cihazda doğrulanmış olabilir. Güvenli giriş için giriş ekranına dön veya bu cihazdan yeni bağlantı iste.",
    "auth.error.verifierMissing":
      "E-postan başka tarayıcıda veya cihazda doğrulanmış olabilir; burada güvenli oturum bilgisi bulunamadı. Giriş ekranından devam et veya bu cihazdan yeni bağlantı iste.",
    "auth.error.flowExpired":
      "Güvenli giriş bağlantısının süresi doldu. E-posta doğrulaman tamamlandıysa giriş ekranından devam et. Tamamlanmadıysa yeni bir doğrulama bağlantısı iste.",
    "auth.error.flowMissing":
      "Bu giriş bağlantısı kullanılmış veya artık geçerli değil. E-postanı doğruladıysan giriş ekranından devam et; doğrulamadıysan yeni bir bağlantı iste.",
    "auth.error.reauthentication":
      "Güvenlik için yeni bir şifre sıfırlama bağlantısı iste.",
    "auth.error.signupDisabled": "Yeni hesap kaydı henüz açılmadı.",
    "auth.error.emailNotAuthorized":
      "Doğrulama e-postası gönderilemiyor. E-posta servisi henüz genel kullanıma açılmadı.",
    "auth.error.emailUnconfirmed":
      "E-posta adresini doğruladıktan sonra giriş yapabilirsin.",
    "auth.error.emailRateLimit":
      "E-posta gönderim sınırına ulaşıldı. Bir süre sonra yeniden dene.",
    "auth.error.rateLimit":
      "Çok fazla deneme yapıldı. Bir süre sonra yeniden dene.",
    "auth.error.otpExpired":
      "Doğrulama bağlantısı geçersiz veya süresi dolmuş. Yeni bağlantı iste.",
    "auth.error.userExists":
      "Bu adresle bir hesap bulunuyor. Giriş yapabilir veya şifreni sıfırlayabilirsin.",
    "auth.error.samePassword": "Yeni şifren önceki şifrenle aynı olamaz.",
    "auth.error.weakPassword": "Daha güçlü bir şifre seç.",
    "auth.error.network":
      "Hesap servisine ulaşılamadı. Bağlantını kontrol edip yeniden dene.",
    "auth.error.server":
      "Hesap servisi geçici olarak kullanılamıyor. Biraz sonra yeniden dene.",
    "auth.callback.checking": "Doğrulama bağlantısı kontrol ediliyor…",
    "auth.callback.googleMissing":
      "Google dönüş bağlantısı alınamadı. Giriş ekranından yeniden başlat.",
    "auth.callback.missing":
      "Bu bağlantıda oturum bilgisi yok. E-postandaki bağlantıyı bu cihazda yeniden aç. Bağlantıyı başka cihazda tamamladıysan güvenli giriş için giriş ekranına dön.",
    "auth.callback.config": "Servis yapılandırılmadı.",
    "auth.callback.googleUnverified":
      "Google oturumu doğrulanamadı. Yeniden giriş yap.",
    "auth.callback.recoveryReady": "Yeni şifreni belirleyebilirsin.",
    "auth.callback.verified": "E-postan doğrulandı. Profilin açılıyor…",
    "auth.callback.failed": "Doğrulama tamamlanamadı.",
    "auth.callback.sessionExpired":
      "Bu bağlantının oturumu sona erdi. Güvenli giriş için giriş ekranına dön.",
    "auth.callback.invalid":
      "Bağlantı geçersiz. E-postandaki bağlantıyı yeniden aç.",
    "auth.callback.newLink":
      "Doğrulama bağlantısı geçersiz. Yeni bir bağlantı iste.",
    "auth.callback.unsupported":
      "Bu doğrulama bağlantısı desteklenmiyor. Yeni bir bağlantı iste.",
    "auth.callback.emailIncomplete":
      "E-posta doğrulaması tamamlanamadı. Yeni bir doğrulama bağlantısı iste.",
    "auth.google.cancelled": "Google girişi iptal edildi.",
    "auth.google.accountChanged":
      "Aktif hesap değişti. Google girişini yeniden başlat.",
    "auth.google.unverified": "Google girişi doğrulanamadı. Yeniden dene.",
    "auth.google.serverAccount": "Google hesabı sunucuda doğrulanamadı.",
    "auth.google.sessionSave": "Google oturumu kaydedilemedi.",
    "auth.google.update":
      "Google girişi için güncel uygulama derlemesi gerekli.",
    "auth.google.disabled": "Google ile giriş henüz kapalı teste açılmadı.",
    "auth.signOutFirst": "Önce mevcut hesabından güvenli çıkış yap.",
    "auth.google.start": "Google bağlantısı başlatılamadı. Yeniden dene.",
    "auth.google.network":
      "Google girişi tamamlanamadı. Bağlantını kontrol edip yeniden dene.",
    "auth.google.serverComplete":
      "Google girişi sunucuda tamamlanamadı. Yeniden dene.",
    "auth.google.serverVerify":
      "Google girişi sunucuda doğrulanamadı. Yeniden dene.",
    "auth.apple.cancelled": "Apple girişi iptal edildi.",
    "auth.apple.serverAccount": "Apple hesabı sunucuda doğrulanamadı.",
    "auth.apple.accountChanged": "Aktif hesap değişti. Yeniden dene.",
    "auth.apple.sessionSave":
      "Apple oturumu güvenle kaydedilemedi. Yeniden dene.",
    "auth.apple.network":
      "Apple girişine ulaşılamadı. Bağlantını kontrol edip yeniden dene.",
    "auth.apple.serverClosed":
      "Apple girişi sunucuda tamamlanamadı. Kapalı test yetkini kontrol et.",
    "auth.cooldown": "Yeni e-posta istemeden önce {seconds} saniye bekle.",
    "common.ok": "Tamam",
    "auth.apple.unavailable":
      "Apple ile giriş henüz bu sürümde kullanılamıyor.",
    "auth.apple.busy": "Apple girişi zaten sürüyor.",
    "auth.account.unconfigured": "Hesap servisi yapılandırılmadı.",
    "auth.register.unavailable":
      "Yeni hesap kaydı için e-posta servisi henüz hazır değil.",
    "auth.email.security":
      "E-posta doğrulama güvenlik ayarı etkin değil. Lütfen daha sonra yeniden dene.",
    "auth.signOut.failed": "Çıkış tamamlanamadı. Bağlantını kontrol et.",
    "auth.storage.read":
      "Cihaz oturumu okunamadı. Oturum temizliğini yeniden dene.",
    "auth.changed.noAction":
      "Aktif hesap değişti. Yeni hesabında işlem yapılmadı.",
    "auth.erasure.localCleanup":
      "Sunucu hesabın silindi; cihaz oturumu temizlenemedi. Yeniden dene.",
    "auth.notice.signOut":
      "Çevrimiçi oturum kapandı. Yerel kayıtların korunuyor.",
    "auth.notice.sessionRead":
      "Güvenli oturum okunamadı. Yeniden giriş gerekli.",
    "auth.notice.storage":
      "Oturum depolamasına erişilemiyor. Yerel oyun kullanılabilir.",
  },
  en: {
    "auth.email": "Email",
    "auth.password": "Password",
    "auth.repeatPassword": "Repeat password",
    "auth.or": "— or —",
    "auth.google": "Continue with Google",
    "auth.connecting": "Connecting…",
    "auth.google.closed":
      "Google sign-in is being prepared for closed testing.",
    "auth.forgot": "Forgot Password",
    "auth.verifyEmail": "Verify your email",
    "auth.accountSubtitle": "Your {app} account",
    "auth.recovery.instructions":
      "Enter your account's email address. Use the secure link you receive to create a new password.",
    "auth.verify.instructions":
      "Request a new link for your account awaiting verification. Check your inbox and spam folder.",
    "auth.sending": "Sending…",
    "auth.reset.send": "Send Password Reset Link",
    "auth.verify.resend": "Resend Verification Email",
    "auth.reset.sent":
      "If an eligible account exists for this address, a password reset link has been sent. Check your email. Wait at least 60 seconds before requesting another.",
    "auth.verify.sent":
      "If an account for this address is awaiting verification, a new link has been sent. Check your email. Wait at least 60 seconds before requesting another.",
    "auth.reset.requested": "Password Reset Requested",
    "auth.verify.requested": "Verification Link Requested",
    "auth.email.failed": "Email Could Not Be Sent",
    "auth.email.retry": "The email could not be sent. Try again.",
    "auth.link.singleUse":
      "The link can only be used once. Use only the link in the most recent email.",
    "auth.back": "Back to Sign-In",
    "auth.newPassword.title": "Create a New Password",
    "auth.verifyAccount": "Verify your account",
    "auth.secureAccount": "Your secure online account",
    "auth.newPassword": "New password",
    "auth.newPassword.repeat": "Repeat new password",
    "auth.password.valid": "Password meets the requirements.",
    "auth.password.mismatch": "Passwords do not match.",
    "auth.password.save": "Save New Password",
    "auth.password.saved": "Password Saved",
    "auth.password.savedMessage": "Your password has been saved.",
    "auth.password.signIn": "You can sign in with your new password.",
    "auth.password.failed": "Password Could Not Be Saved",
    "auth.connection.retry": "Check your connection and try again.",
    "auth.profile": "Go to My Profile",
    "auth.verify.newLink": "Request a New Verification Link",
    "auth.reset.request": "Request a Password Reset Link",
    "auth.register": "Create an account",
    "auth.signIn": "Sign in",
    "auth.register.button": "Create My Account",
    "auth.signingIn": "Signing in…",
    "auth.registration.closed":
      "Registration will open once the email service is configured. You can sign in and play duels with an existing account.",
    "auth.register.pending": "Awaiting Verification",
    "auth.register.requested":
      "Your registration request was received. For an eligible account, open the link in the verification email. Your online account is not activated until the email is verified.",
    "auth.register.switchLabel": "Create Account",
    "auth.signIn.switchLabel": "Back to sign-in",
    "auth.signIn.switch": "Already have an account? Sign In",
    "auth.register.switch": "Don't have an account? Sign Up",
    "auth.verify.mine": "Verify My Email",
    "auth.operation.failed": "Account Action Could Not Be Completed",
    "auth.online.title": "Online Duel",
    "auth.online.subtitle":
      "Find a friend, challenge them and discover together.",
    "auth.online.verified": "Server-verified online duel",
    "auth.online.unconfigured": "Online Service Is Not Ready",
    "auth.online.unconfiguredDetail":
      "The development connection is not configured on this device. Practice and the local two-player demo remain available.",
    "auth.session.checking": "Checking your secure session…",
    "auth.error.generic":
      "The account action could not be completed. Check your details and connection.",
    "auth.error.passwordGuidance":
      "Use at least 8 characters, including an uppercase letter, a lowercase letter, a number and a special character.",
    "auth.error.passwordLong":
      "The password must be no more than 128 characters.",
    "auth.error.invalidCredentials":
      "The email or password did not match. Check your details.",
    "auth.error.invalidEmail": "Enter a valid email address.",
    "auth.error.validation": "Check your details and try again.",
    "auth.error.timeout":
      "The action timed out. Check your connection and try again.",
    "auth.error.emailService":
      "The email action could not be completed. The delivery service may have a temporary problem. Try again later.",
    "auth.error.emailDisabled": "Email sign-in is temporarily unavailable.",
    "auth.error.sessionLink":
      "Your session has expired. Request a new link or sign in again.",
    "auth.error.session": "Your session has expired. Sign in again.",
    "auth.error.verifier":
      "The link does not match the session on this device. The email may have been verified elsewhere. Return to sign-in or request a new link on this device.",
    "auth.error.verifierMissing":
      "Your email may have been verified in another browser or on another device; no secure session information was found here. Continue from sign-in or request a new link on this device.",
    "auth.error.flowExpired":
      "The secure sign-in link has expired. If your email is verified, continue from sign-in. Otherwise, request a new verification link.",
    "auth.error.flowMissing":
      "This sign-in link has been used or is no longer valid. If you verified your email, continue from sign-in; otherwise, request a new link.",
    "auth.error.reauthentication":
      "For your security, request a new password reset link.",
    "auth.error.signupDisabled": "New account registration is not yet open.",
    "auth.error.emailNotAuthorized":
      "The verification email cannot be sent. The email service is not yet open for general use.",
    "auth.error.emailUnconfirmed":
      "You can sign in after verifying your email address.",
    "auth.error.emailRateLimit":
      "The email sending limit has been reached. Try again later.",
    "auth.error.rateLimit": "Too many attempts. Try again later.",
    "auth.error.otpExpired":
      "The verification link is invalid or has expired. Request a new link.",
    "auth.error.userExists":
      "An account exists for this address. You can sign in or reset your password.",
    "auth.error.samePassword":
      "Your new password cannot be the same as the previous one.",
    "auth.error.weakPassword": "Choose a stronger password.",
    "auth.error.network":
      "The account service could not be reached. Check your connection and try again.",
    "auth.error.server":
      "The account service is temporarily unavailable. Try again later.",
    "auth.callback.checking": "Checking the verification link…",
    "auth.callback.googleMissing":
      "The Google return link was not received. Start again from sign-in.",
    "auth.callback.missing":
      "This link contains no session information. Open the email link again on this device. If you completed it elsewhere, return to sign-in to access your account securely.",
    "auth.callback.config": "The service is not configured.",
    "auth.callback.googleUnverified":
      "The Google session could not be verified. Sign in again.",
    "auth.callback.recoveryReady": "You can now choose a new password.",
    "auth.callback.verified":
      "Your email has been verified. Opening your profile…",
    "auth.callback.failed": "Verification could not be completed.",
    "auth.callback.sessionExpired":
      "This link's session has expired. Return to sign-in to access your account securely.",
    "auth.callback.invalid":
      "The link is invalid. Open the link in your email again.",
    "auth.callback.newLink":
      "The verification link is invalid. Request a new link.",
    "auth.callback.unsupported":
      "This verification link is not supported. Request a new link.",
    "auth.callback.emailIncomplete":
      "Email verification could not be completed. Request a new verification link.",
    "auth.google.cancelled": "Google sign-in was cancelled.",
    "auth.google.accountChanged":
      "The active account changed. Start Google sign-in again.",
    "auth.google.unverified":
      "Google sign-in could not be verified. Try again.",
    "auth.google.serverAccount":
      "The Google account could not be verified on the server.",
    "auth.google.sessionSave": "The Google session could not be saved.",
    "auth.google.update": "Google sign-in requires an updated app build.",
    "auth.google.disabled":
      "Google sign-in is not yet enabled for closed testing.",
    "auth.signOutFirst": "First sign out of your current account securely.",
    "auth.google.start":
      "The Google connection could not be started. Try again.",
    "auth.google.network":
      "Google sign-in could not be completed. Check your connection and try again.",
    "auth.google.serverComplete":
      "Google sign-in could not be completed on the server. Try again.",
    "auth.google.serverVerify":
      "Google sign-in could not be verified on the server. Try again.",
    "auth.apple.cancelled": "Apple sign-in was cancelled.",
    "auth.apple.serverAccount":
      "The Apple account could not be verified on the server.",
    "auth.apple.accountChanged": "The active account changed. Try again.",
    "auth.apple.sessionSave":
      "The Apple session could not be saved securely. Try again.",
    "auth.apple.network":
      "Apple sign-in could not be reached. Check your connection and try again.",
    "auth.apple.serverClosed":
      "Apple sign-in could not be completed on the server. Check your closed-test access.",
    "auth.cooldown": "Wait {seconds} seconds before requesting another email.",
    "common.ok": "OK",
    "auth.apple.unavailable":
      "Apple sign-in is not yet available in this version.",
    "auth.apple.busy": "Apple sign-in is already in progress.",
    "auth.account.unconfigured": "The account service is not configured.",
    "auth.register.unavailable":
      "The email service is not yet ready for new account registration.",
    "auth.email.security":
      "The email verification security setting is not enabled. Please try again later.",
    "auth.signOut.failed":
      "Sign-out could not be completed. Check your connection.",
    "auth.storage.read":
      "The device session could not be read. Try clearing the session again.",
    "auth.changed.noAction":
      "The active account changed. No action was taken on the new account.",
    "auth.erasure.localCleanup":
      "Your server account was deleted, but the device session could not be cleared. Try again.",
    "auth.notice.signOut":
      "Your online session ended. Your local records are preserved.",
    "auth.notice.sessionRead":
      "The secure session could not be read. Please sign in again.",
    "auth.notice.storage":
      "Session storage is unavailable. Local play remains available.",
  },
} as const;
