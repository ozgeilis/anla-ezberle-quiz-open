/** Shell copy only; notification ownership and persistence operations remain unchanged. */
export const shellMessages = {
  tr: {
    "shell.inbox.friend_request": "Yeni arkadaşlık isteğin var",
    "shell.inbox.friend_accepted": "Arkadaşlık isteğin kabul edildi",
    "shell.inbox.challenge_received": "Sana meydan okuyan bir oyuncu var",
    "shell.inbox.challenge_accepted": "Düello daveti kabul edildi",
    "shell.inbox.challenge_declined": "Düello daveti reddedildi",
    "shell.inbox.challenge_cancelled": "Düello daveti iptal edildi",
    "shell.inbox.turn_ready": "Rakibin turunu tamamladı",
    "shell.inbox.match_completed": "Düellonun sonucu hazır",

    "shell.notFound.title": "Bu ekranı bulamadık",
    "shell.notFound.subtitle": "Yeni bir keşif için ana sayfaya dön.",
    "shell.notFound.detail":
      "Bağlantı eski veya eksik olabilir. Oyun kayıtların bu işlemden etkilenmez.",
    "shell.notFound.home": "Ana sayfaya dön",
    "shell.inbox.unread": "Bildirimler: {count} okunmamış",
    "shell.inbox.any": "Bildirimlerin var",
    "shell.inbox.signIn":
      "Bu bildirimi görmek için ilgili hesabınla giriş yap.",
    "shell.inbox.invalid": "Bildirim bağlantısı geçerli değil.",
    "shell.inbox.loading": "Bildirim yükleniyor…",
    "shell.inbox.missing": "Bildirim bulunamadı veya bu hesaba ait değil.",
    "shell.inbox.failed":
      "Bildirim alınamadı. Bağlantını kontrol edip yeniden dene.",
    "shell.storage.retry": "Kaydı yeniden oku",
    "shell.storage.read":
      "Yerel kayıt okunamadı. Mevcut veri korunuyor; puan ve profil kaydı kapalı.",
    "shell.storage.write":
      "Kayıt tamamlanamadı. Önceki verin korundu; yeniden kaydetmeyi deneyebilirsin.",
    "shell.storage.start":
      "Önce kayıtlarını yükle veya son yarışmanı yeniden kaydet. Soru geçmişin güvenle okunmadan yeni tur başlatılamaz.",
    "shell.storage.generic": "İşlem tamamlanamadı. Lütfen yeniden dene.",
  },
  en: {
    "shell.inbox.friend_request": "You have a new friend request",
    "shell.inbox.friend_accepted": "Your friend request was accepted",
    "shell.inbox.challenge_received": "A player has challenged you",
    "shell.inbox.challenge_accepted": "Duel invitation accepted",
    "shell.inbox.challenge_declined": "Duel invitation declined",
    "shell.inbox.challenge_cancelled": "Duel invitation cancelled",
    "shell.inbox.turn_ready": "Your opponent finished their round",
    "shell.inbox.match_completed": "Your duel result is ready",

    "shell.notFound.title": "We could not find this screen",
    "shell.notFound.subtitle": "Return home for a new discovery.",
    "shell.notFound.detail":
      "The link may be outdated or incomplete. Your game records are not affected.",
    "shell.notFound.home": "Return home",
    "shell.inbox.unread": "Notifications: {count} unread",
    "shell.inbox.any": "You have notifications",
    "shell.inbox.signIn":
      "Sign in with the account that received this notification.",
    "shell.inbox.invalid": "This notification link is invalid.",
    "shell.inbox.loading": "Loading notification…",
    "shell.inbox.missing":
      "The notification was not found or does not belong to this account.",
    "shell.inbox.failed":
      "The notification could not be loaded. Check your connection and try again.",
    "shell.storage.retry": "Read saved data again",
    "shell.storage.read":
      "Local saved data could not be read. Existing data is preserved; saving scores and profile changes is disabled.",
    "shell.storage.write":
      "Saving could not be completed. Your previous data is preserved; you can try saving again.",
    "shell.storage.start":
      "First load your records or save your last quiz again. A new round cannot start until your question history has been read safely.",
    "shell.storage.generic":
      "This operation could not be completed. Please try again.",
  },
} as const;
