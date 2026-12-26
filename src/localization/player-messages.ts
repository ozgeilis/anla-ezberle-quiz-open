/** Player and safety view copy; account/search/moderation rules and request bodies stay canonical. */
export const playerMessages = {
  tr: {
    "players.title": "Oyuncu Ara",
    "players.subtitle": "Birlikte keşfet, yeni arkadaşlar edin.",
    "players.profile": "Profilime dön",
    "players.signIn":
      "Oyuncu arama ve arkadaşlar için kalıcı, doğrulanmış hesabınla giriş yap. Çevrimdışı oyunların devam eder.",
    "players.signInButton": "Hesaba giriş yap",
    "players.search.label": "Kullanıcı adıyla oyuncu ara",
    "players.search.placeholder": "@kullaniciadi",
    "players.search.hint":
      "Aramak için en az 3 küçük harf, rakam veya alt çizgi yaz.",
    "players.search.busy": "Aranıyor…",
    "players.search.empty": "Bulunabilir oyuncu bulunamadı.",
    "players.search.count": "{count} oyuncu bulundu.",
    "players.xp": "Seviye {level} · {xp} çevrimiçi XP",
    "players.challenge": "Meydan Oku",
    "players.friend.confirmed": "Arkadaşın ✓",
    "players.friend.incomingNotice":
      "Gelen isteğin var; aşağıdan yanıtlayabilirsin.",
    "players.friend.sent": "İstek gönderildi",
    "players.friend.add": "Arkadaş Ekle",
    "players.blocked": "Engellenen Oyuncular",
    "players.friends": "Arkadaşlarım",
    "players.refresh": "Listeyi yenile",
    "players.friends.loading": "Arkadaş listesi yükleniyor…",
    "players.friends.empty":
      "Henüz arkadaşlık kaydın yok. Kullanıcı adıyla arayarak başlayabilirsin.",
    "players.unavailable": "Kullanılamayan oyuncu",
    "players.friend": "Arkadaşın",
    "players.friend.incoming": "Gelen arkadaşlık isteği",
    "players.friend.waiting": "Gönderdiğin istek bekliyor",
    "players.accept": "Kabul Et",
    "players.remove": "Arkadaşlıktan Çıkar",
    "players.decline": "Reddet",
    "players.cancel": "İsteği İptal Et",
    "players.inviteDetail":
      "Oyuncuyu bul, meydan oku ve daveti kabul ettiğinde aynı sorularla düelloya başla.",
    "players.inbox": "Davetler ve Bildirimler · {count}",
    "players.online": "Çevrimiçi Düelloya Git",
    "players.xpDetail":
      "XP yalnız sunucuda tamamlanan çevrimiçi maçlardan gelir. Bu cihazdaki XP ve rozetlerin profilinde kalır. Sonuçlar en çok 20 oyuncu içerir; daha fazla harfle aramanı daralt.",
    "players.sent": "Arkadaşlık isteği gönderildi.",
    "players.accepted": "Arkadaşlık isteği kabul edildi.",
    "players.removed": "Arkadaşlık kaydı kaldırıldı.",
    "socialProfile.title": "Kullanıcı Adı ve Gizlilik",
    "socialProfile.signIn":
      "Yerel profilin korunuyor. Benzersiz kullanıcı adı ve arkadaşlar için doğrulanmış, kalıcı hesabınla giriş yap.",
    "socialProfile.online": "Çevrimiçi hesaba git",
    "socialProfile.unconfigured":
      "Çevrimiçi servis bu derlemede yapılandırılmadı.",
    "socialProfile.xp":
      "Sunucuda doğrulanan çevrimiçi XP: {xp} · Seviye {level}",
    "socialProfile.usernameDetail":
      "Benzersiz @kullanıcı_adın arkadaşlarının seni bulmasını sağlar. Görünen adın ayrı kaydedilir; burada değişmez.",
    "socialProfile.username": "Benzersiz kullanıcı adı",
    "socialProfile.placeholder": "kullanici_adi",
    "socialProfile.checking": "Uygunluk kontrol ediliyor…",
    "socialProfile.available": "Kullanıcı adı uygun ✓",
    "socialProfile.taken": "Bu kullanıcı adı alınmış.",
    "socialProfile.checkFailed":
      "Uygunluk kontrol edilemedi. Bağlantını kontrol et ve yeniden dene.",
    "socialProfile.discoverable": "Oyuncu aramada bulunabilirim",
    "socialProfile.visible":
      "Yalnız adın, avatarın, kullanıcı adın ve çevrimiçi XP’n görünür.",
    "socialProfile.saving": "Kaydediliyor…",
    "socialProfile.save": "Çevrimiçi profili kaydet",
    "socialProfile.tile.players": "Arkadaşlar",
    "socialProfile.tile.inbox": "Bildirimler",
    "socialProfile.tile.blocked": "Engellenenler",
    "socialProfile.refresh": "Yeniden kontrol et",
    "socialProfile.players": "Oyuncu Ara ve Arkadaşlarım",
    "socialProfile.inbox": "Davetler ve Bildirimler",
    "socialProfile.preparing": "Çevrimiçi hesabın hazırlanıyor…",
    "socialProfile.saved": "Kullanıcı Adın Kaydedildi",
    "socialProfile.savedDetail":
      "Benzersiz kullanıcı adın güncellendi. Görünen adın ve diğer profil bilgilerin korundu.",
    "socialProfile.failed": "Profil Kaydedilemedi",
    "socialProfile.notLoaded": "Profil henüz yüklenmedi. Yeniden dene.",
    "socialProfile.wait": "Profil kaydediliyor. Biraz bekle.",
    "socialProfile.unconfirmed": "Sunucu kaydı doğrulamadı. Yeniden dene.",
    "socialProfile.usernameFormat":
      "3–20 küçük harf, rakam ve alt çizgi kullan.",
    "socialProfile.usernameBlocked":
      "Bu kullanıcı adına izin verilmiyor. Başka bir ad seç.",
    "socialProfile.nameBlocked": "Bu ad uygun değil. Başka bir ad seç.",
    "safety.block": "Engelle",
    "safety.report": "Şikâyet Et",
    "safety.waiting": "Oyuncu güvenliği için sunucu güncellemesi bekleniyor.",
    "safety.blockTitle": "Oyuncuyu engelle",
    "safety.reportTitle": "Oyuncuyu şikâyet et",
    "safety.blockDetail":
      "Bu oyuncuyla yeni arkadaşlık ve davetler engellenir. Mevcut arkadaşlığınız ve bekleyen davetler kaldırılır; tamamlanmış maçlar ve puanlar korunur. Engeli daha sonra kaldırabilirsin.",
    "safety.reportDetail":
      "Bir neden seç. Şikâyetin yalnız yetkili moderatörlerce incelenir.",
    "safety.reason.inappropriate_name": "Uygunsuz kullanıcı adı",
    "safety.reason.harassment": "Taciz",
    "safety.reason.spam": "Spam",
    "safety.reason.other": "Diğer",
    "safety.detailsLabel": "Şikâyet açıklaması, isteğe bağlı",
    "safety.detailsPlaceholder": "Kısa açıklama (isteğe bağlı)",
    "safety.detailsInvalid":
      "Açıklama en fazla 500 karakter olmalı; kontrol karakteri içermemeli.",
    "safety.busy": "İşlem sürüyor…",
    "safety.send": "Şikâyeti Gönder",
    "safety.cancel": "Vazgeç",
    "safety.blocked":
      "Oyuncu engellendi. Arkadaşlık ve bekleyen davetler kaldırıldı.",
    "safety.received": "Şikâyetin alındı. Kimliğin karşı oyuncuya gösterilmez.",
    "safety.unblocked":
      "Engel kaldırıldı. Önceki arkadaşlık ve davetler geri yüklenmez.",
    "safety.playersBack": "Oyunculara dön",
    "safety.signIn": "Kalıcı hesabınla giriş yap.",
    "safety.unavailable": "Oyuncu güvenliği servisi henüz kullanılamıyor.",
    "safety.loading": "Engellenen oyuncular yükleniyor…",
    "safety.empty": "Engellediğin oyuncu yok.",
    "safety.unblock": "Engeli Kaldır",
  },
  en: {
    "players.title": "Find Players",
    "players.subtitle": "Explore together and make new friends.",
    "players.profile": "Back to my profile",
    "players.signIn":
      "Sign in with your permanent, verified account to find players and friends. Your offline games remain available.",
    "players.signInButton": "Sign in to your account",
    "players.search.label": "Find a player by username",
    "players.search.placeholder": "@username",
    "players.search.hint":
      "Enter at least 3 lowercase letters, numbers or underscores to search.",
    "players.search.busy": "Searching…",
    "players.search.empty": "No discoverable players found.",
    "players.search.count": "{count} players found.",
    "players.xp": "Level {level} · {xp} online XP",
    "players.challenge": "Challenge",
    "players.friend.confirmed": "Your friend ✓",
    "players.friend.incomingNotice":
      "You have an incoming request; you can respond below.",
    "players.friend.sent": "Request sent",
    "players.friend.add": "Add Friend",
    "players.blocked": "Blocked Players",
    "players.friends": "My Friends",
    "players.refresh": "Refresh list",
    "players.friends.loading": "Loading friends…",
    "players.friends.empty":
      "You have no friendship records yet. Start by searching for a username.",
    "players.unavailable": "Unavailable player",
    "players.friend": "Your friend",
    "players.friend.incoming": "Incoming friend request",
    "players.friend.waiting": "Your request is pending",
    "players.accept": "Accept",
    "players.remove": "Remove Friend",
    "players.decline": "Decline",
    "players.cancel": "Cancel Request",
    "players.inviteDetail":
      "Find a player and challenge them. Once they accept, start a duel with the same questions.",
    "players.inbox": "Invitations and Notifications · {count}",
    "players.online": "Go to Online Duel",
    "players.xpDetail":
      "Online XP comes only from matches completed on the server. Your on-device XP and badges stay in your profile. Results include up to 20 players; enter more letters to narrow your search.",
    "players.sent": "Friend request sent.",
    "players.accepted": "Friend request accepted.",
    "players.removed": "Friendship record removed.",
    "socialProfile.title": "Username and Privacy",
    "socialProfile.signIn":
      "Your local profile is preserved. Sign in with a verified, permanent account for a unique username and friends.",
    "socialProfile.online": "Go to online account",
    "socialProfile.unconfigured":
      "Online services are not configured in this build.",
    "socialProfile.xp": "Server-verified online XP: {xp} · Level {level}",
    "socialProfile.usernameDetail":
      "Your unique @username lets friends find you. Your display name is saved separately and does not change here.",
    "socialProfile.username": "Unique username",
    "socialProfile.placeholder": "username",
    "socialProfile.checking": "Checking availability…",
    "socialProfile.available": "Username available ✓",
    "socialProfile.taken": "This username is taken.",
    "socialProfile.checkFailed":
      "Availability could not be checked. Check your connection and try again.",
    "socialProfile.discoverable": "Let others find me in player searches",
    "socialProfile.visible":
      "Only your name, avatar, username and online XP are visible.",
    "socialProfile.saving": "Saving…",
    "socialProfile.save": "Save online profile",
    "socialProfile.tile.players": "Friends",
    "socialProfile.tile.inbox": "Inbox",
    "socialProfile.tile.blocked": "Blocked",
    "socialProfile.refresh": "Check again",
    "socialProfile.players": "Find Players and My Friends",
    "socialProfile.inbox": "Invitations and Notifications",
    "socialProfile.preparing": "Preparing your online account…",
    "socialProfile.saved": "Username Saved",
    "socialProfile.savedDetail":
      "Your unique username was updated. Your display name and other profile details were preserved.",
    "socialProfile.failed": "Profile Could Not Be Saved",
    "socialProfile.notLoaded": "Your profile has not loaded yet. Try again.",
    "socialProfile.wait": "Your profile is being saved. Please wait.",
    "socialProfile.unconfirmed":
      "The server did not confirm the save. Try again.",
    "socialProfile.usernameFormat":
      "Use 3–20 lowercase letters, digits and underscores.",
    "socialProfile.usernameBlocked":
      "This username is not allowed. Choose another.",
    "socialProfile.nameBlocked":
      "This name is inappropriate. Choose another name.",
    "safety.block": "Block",
    "safety.report": "Report",
    "safety.waiting": "Player safety is awaiting a server update.",
    "safety.blockTitle": "Block player",
    "safety.reportTitle": "Report player",
    "safety.blockDetail":
      "New friendships and invitations with this player will be blocked. Your existing friendship and pending invitations will be removed; completed matches and scores are preserved. You can unblock them later.",
    "safety.reportDetail":
      "Choose a reason. Only authorized moderators review your report.",
    "safety.reason.inappropriate_name": "Inappropriate username",
    "safety.reason.harassment": "Harassment",
    "safety.reason.spam": "Spam",
    "safety.reason.other": "Other",
    "safety.detailsLabel": "Report details, optional",
    "safety.detailsPlaceholder": "Brief description (optional)",
    "safety.detailsInvalid":
      "The description must be at most 500 characters and contain no control characters.",
    "safety.busy": "Processing…",
    "safety.send": "Send Report",
    "safety.cancel": "Cancel",
    "safety.blocked":
      "Player blocked. The friendship and pending invitations were removed.",
    "safety.received":
      "Your report was received. Your identity is not shown to the other player.",
    "safety.unblocked":
      "Player unblocked. Previous friendships and invitations are not restored.",
    "safety.playersBack": "Back to players",
    "safety.signIn": "Sign in with your permanent account.",
    "safety.unavailable": "The player safety service is not yet available.",
    "safety.loading": "Loading blocked players…",
    "safety.empty": "You have no blocked players.",
    "safety.unblock": "Unblock",
  },
} as const;
