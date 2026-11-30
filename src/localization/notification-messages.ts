/** Notification presentation only; delivery, preference keys and permissions are unchanged. */
export const notificationMessages = {
  tr: {
    "notifications.channel": "Arkadaşlar ve oyunlar",
    "notifications.error.language":
      "Bildirim dili güncellenemedi. Yeniden dene.",
    "notifications.friends.title": "Arkadaşlık İstekleri",
    "notifications.friends.detail":
      "Yeni arkadaşlık isteği geldiğinde haber al.",
    "notifications.invites.title": "Oyun Davetleri",
    "notifications.invites.detail":
      "Arkadaşların seni yarışmaya davet ettiğinde haber al.",
    "notifications.results.title": "Maç Sonuçları",
    "notifications.results.detail":
      "Çevrimiçi yarışmanın sonucu hazır olduğunda haber al.",
    "notifications.rooms.title": "Oda Bildirimleri",
    "notifications.rooms.detail":
      "Katıldığın odada oyun başladığında haber al.",
    "notifications.push.title": "Push Bildirimleri",
    "notifications.push.detail":
      "Telefonuna gelen sosyal oyun bildirimlerini yönet.",
    "notifications.preferences":
      "Ana anahtar kapandığında alt tercihlerin korunur. Uygulama içi gelen bildirimler bu ayardan bağımsızdır.",
    "notifications.signIn":
      "Sosyal bildirimler için doğrulanmış hesabınla giriş yap. Misafir oyun kayıtların korunur.",
    "notifications.connect": "Hesabını Bağla",
    "notifications.unsupported":
      "Telefon push bildirimi bu ortamda kullanılamaz. Desteklenen fiziksel Android veya iPhone uygulama derlemesi gerekir; web ve Expo Go bu akışa dahil değildir.",
    "notifications.disabled":
      "Push gönderimi henüz bu sunucuda etkinleştirilmedi. Sistem izni istenmedi.",
    "notifications.denied":
      "Telefonun bildirim izni kapalı. İzin verdiğinde tekrar buradan açabilirsin.",
    "notifications.system.open": "Telefon Bildirim Ayarlarını Aç",
    "notifications.system.path":
      "Telefon Ayarları → Uygulamalar → {app} → Bildirimler yolundan izin verebilirsin.",
    "notifications.refresh": "Durumu Yenile",
    "notifications.allow.title": "Bildirimlere izin ver",
    "notifications.allow.body":
      "Arkadaşlık istekleri ve oyun gelişmeleri için telefon bildirimi alabilirsin. Bir sonraki adımda sistem izni sorulur. İstediğin zaman buradan kapatabilirsin.",
    "notifications.continue": "Devam Et",
    "notifications.error.get":
      "Bildirim ayarları şu anda alınamıyor. Kayıtlı tercihlerin korunuyor; yeniden dene.",
    "notifications.error.disabled": "Push gönderimi henüz sunucuda açılmadı.",
    "notifications.error.save":
      "Tercihin kaydedilemedi; önceki ayarın korundu.",
    "notifications.error.permission": "Bu cihazda bildirim izni yok.",
    "notifications.error.eas": "EAS bildirim yapılandırması eksik.",
    "notifications.error.response": "Bildirim yanıtı okunamadı.",
    "notifications.error.unconfigured": "Çevrimiçi servis yapılandırılmadı.",
    "notifications.error.actor": "Aktif hesabın değişti. Yeniden giriş yap.",
    "notifications.error.server":
      "Bildirim ayarları sunucusuna ulaşılamıyor. Tercihlerin değiştirilmedi.",
    "notifications.error.revoke":
      "Bu cihazın bildirim kaydı kapatılamadı. Yeniden çıkış yapmayı dene.",
    "notifications.error.pending":
      "Bildirim hedefi bu cihazda kaydedilemedi. Yeniden girişte bildirimi tekrar açman gerekebilir.",
    "notifications.error.listeners":
      "Bildirim bağlantısı kurulamadı. Ayarlardan yeniden dene.",
    "notifications.error.differentAccount":
      "Bu bildirim farklı bir hesaba ait. İlgili hesabınla giriş yapıp bildirimi yeniden açabilirsin.",
    "notifications.error.otherAccount":
      "Bu bildirim başka bir hesabına ait. İlgili hesabınla giriş yap.",
    "notifications.error.generic":
      "Bildirim işlemi tamamlanamadı. Yeniden dene.",
  },
  en: {
    "notifications.channel": "Friends and games",
    "notifications.error.language":
      "The notification language could not be updated. Try again.",
    "notifications.friends.title": "Friend Requests",
    "notifications.friends.detail":
      "Get notified when a new friend request arrives.",
    "notifications.invites.title": "Game Invitations",
    "notifications.invites.detail":
      "Get notified when friends invite you to a quiz.",
    "notifications.results.title": "Match Results",
    "notifications.results.detail":
      "Get notified when your online quiz result is ready.",
    "notifications.rooms.title": "Room Notifications",
    "notifications.rooms.detail":
      "Get notified when a game starts in a room you joined.",
    "notifications.push.title": "Push Notifications",
    "notifications.push.detail":
      "Manage social game notifications sent to your phone.",
    "notifications.preferences":
      "Turning off the master switch preserves your individual preferences. In-app notifications are independent of this setting.",
    "notifications.signIn":
      "Sign in with your verified account for social notifications. Your guest game records are preserved.",
    "notifications.connect": "Connect Your Account",
    "notifications.unsupported":
      "Phone push notifications are unavailable in this environment. A supported app build on a physical Android device or iPhone is required; web and Expo Go are not included in this flow.",
    "notifications.disabled":
      "Push delivery has not yet been enabled on this server. System permission was not requested.",
    "notifications.denied":
      "Notification permission is off on your phone. After granting permission, you can enable it again here.",
    "notifications.system.open": "Open Phone Notification Settings",
    "notifications.system.path":
      "You can grant permission in Phone Settings → Apps → {app} → Notifications.",
    "notifications.refresh": "Refresh Status",
    "notifications.allow.title": "Allow Notifications",
    "notifications.allow.body":
      "You can receive phone notifications about friend requests and game updates. System permission is requested in the next step. You can turn this off here at any time.",
    "notifications.continue": "Continue",
    "notifications.error.get":
      "Notification settings cannot be retrieved right now. Your saved preferences are preserved; try again.",
    "notifications.error.disabled":
      "Push delivery is not yet enabled on the server.",
    "notifications.error.save":
      "Your preference could not be saved; the previous setting was preserved.",
    "notifications.error.permission":
      "Notification permission is not granted on this device.",
    "notifications.error.eas": "The EAS notification configuration is missing.",
    "notifications.error.response":
      "The notification response could not be read.",
    "notifications.error.unconfigured": "The online service is not configured.",
    "notifications.error.actor": "Your active account changed. Sign in again.",
    "notifications.error.server":
      "The notification settings server cannot be reached. Your preferences were not changed.",
    "notifications.error.revoke":
      "This device's notification registration could not be disabled. Try signing out again.",
    "notifications.error.pending":
      "The notification destination could not be saved on this device. You may need to reopen the notification after signing in again.",
    "notifications.error.listeners":
      "The notification connection could not be established. Try again from Settings.",
    "notifications.error.differentAccount":
      "This notification belongs to a different account. Sign in with that account and reopen the notification.",
    "notifications.error.otherAccount":
      "This notification belongs to another of your accounts. Sign in with that account.",
    "notifications.error.generic":
      "The notification action could not be completed. Try again.",
  },
} as const;
