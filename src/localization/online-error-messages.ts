/** Safe display messages for existing server codes. No request or authorization changes. */
export const onlineErrorMessages = {
  tr: {
    "online.error.PLAYER_UNAVAILABLE":
      "Bu oyuncuyla yeni bağlantı kurulamıyor.",
    "online.error.SOCIAL_RESTRICTED":
      "Çevrimiçi sosyal işlemlerin kısıtlandı. Destek adresimizden inceleme isteyebilirsin.",
    "online.error.PROFILE_CONTENT_REJECTED":
      "Bu ad uygun değil. Başka bir ad seç.",
    "online.error.SAFETY_NOT_READY":
      "Oyuncu güvenliği servisi için sunucu güncellemesi bekleniyor.",
    "online.error.REPORT_RATE_LIMIT":
      "Günlük şikâyet sınırına ulaştın. Acil bir durum için destek adresimize yaz.",
    "online.error.LEADERBOARD_NOT_READY":
      "Çevrimiçi sıralama şu anda kullanılamıyor. Kişisel rekorların cihazında duruyor.",
    "online.error.LIVE_NOT_READY":
      "Canlı odalar şu anda kullanılamıyor. Bireysel yarışmalarına devam edebilirsin.",
    "online.error.INVALID_ROOM":
      "Oda kodu geçersiz veya odanın süresi dolmuş. Arkadaşından yeni kod iste.",
    "online.error.ROOM_NOT_FOUND":
      "Bu odaya erişimin yok. Davet koduyla yeniden katıl.",
    "online.error.ROOM_FULL": "Bu oda dolu. En fazla 8 oyuncu katılabilir.",
    "online.error.HOST_ONLY": "Bu işlemi yalnızca oda sahibi yapabilir.",
    "online.error.ROOM_NOT_READY":
      "En az iki oyuncu katılmalı ve herkes hazır olmalı.",
    "online.error.ROOM_CLOSED":
      "Bu oda kapanmış veya yarışma başlamış. Güncel durumu yenile.",
    "online.error.UPDATE_REQUIRED":
      "Bu yarışma için uygulamanı güncellemen gerekiyor. Eski oyun kayıtların korunuyor.",
    "online.error.ANSWER_LATE":
      "Bu sorunun süresi doldu. Cevap kabul edilmedi; güncel soruyu yenile.",
    "online.error.LIVE_POOL_INSUFFICIENT":
      "Bu kategori ve seviyede yeterli bağımsız soru yok. Başka bir birleşim seç.",
    "online.error.INVALID_BADGE":
      "Yalnızca kazandığın en fazla üç rozeti vitrine ekleyebilirsin.",
    "online.error.REGISTRATION_CLOSED":
      "Yeni hesapların çevrimiçi erişimi henüz açılmadı.",
    "online.error.SELF_CHALLENGE": "Kendine meydan okuyamazsın.",
    "online.error.CHALLENGE_EXISTS":
      "Bu oyuncuyla bekleyen bir düello davetin var. Davetler bölümünü kontrol et.",
    "online.error.CHALLENGE_NOT_FOUND":
      "Düello daveti bulunamadı veya sana ait değil.",
    "online.error.CHALLENGE_FORBIDDEN":
      "Bu daveti yalnız ilgili oyuncu yanıtlayabilir.",
    "online.error.CHALLENGE_CLOSED":
      "Bu davet yanıtlanmış, iptal edilmiş veya süresi dolmuş.",
    "online.error.NOTIFICATION_NOT_FOUND": "Bildirim artık bulunamıyor.",
    "online.error.INVALID_USERNAME":
      "3–20 küçük harf, rakam veya alt çizgi kullan. Bu kullanıcı adına izin verilmiyor.",
    "online.error.USERNAME_TAKEN":
      "Bu kullanıcı adı alınmış. Başka bir ad dene.",
    "online.error.INVALID_SEARCH":
      "Aramak için en az 3 küçük harf, rakam veya alt çizgi yaz.",
    "online.error.USERNAME_REQUIRED":
      "Önce profilinden bir kullanıcı adı oluştur.",
    "online.error.SELF_FRIEND": "Kendine arkadaşlık isteği gönderemezsin.",
    "online.error.FRIEND_EXISTS":
      "Bu oyuncuyla zaten arkadaşsınız veya bekleyen bir isteğiniz var.",
    "online.error.PLAYER_NOT_FOUND":
      "Oyuncu bulunamadı veya bulunabilirliğini kapattı.",
    "online.error.FRIEND_NOT_FOUND":
      "Arkadaşlık isteği artık bulunamıyor. Listeyi yenile.",
    "online.error.FRIEND_FORBIDDEN": "Bu arkadaşlık işlemi için yetkin yok.",
    "online.error.SIGN_IN_REQUIRED":
      "Kalıcı, doğrulanmış bir çevrimiçi hesapla giriş yap.",
    "online.error.NETWORK":
      "Bağlantı kurulamadı. Sunucudan yenile; bekleyen yanıt varsa aynı istek kimliğiyle yeniden gönderilebilir.",
    "online.error.SESSION_EXPIRED":
      "Çevrimiçi oturumun sona erdi. Yeniden giriş yap; yerel oyun kayıtların korunuyor.",
    "online.error.NOT_CONFIGURED":
      "Çevrimiçi servis henüz yapılandırılmadı. Antrenman ve yerel demo kullanılabilir.",
    "online.error.CLOSED_TEST_ONLY":
      "Bu hesabın çevrimiçi erişimi kapalı. Hesap desteğiyle iletişime geç.",
    "online.error.EMAIL_NOT_VERIFIED":
      "E-posta doğrulaması tamamlanmadan çevrimiçi maç açılamaz.",
    "online.error.WAIT_FOR_A":
      "Önce Oyuncu A turunu tamamlamalı. Daha sonra sunucudan yenile.",
    "online.error.MATCH_NOT_FOUND": "Bu maça erişimin yok veya maç bulunamadı.",
    "online.error.INVALID_INVITE":
      "Davet geçersiz. Davet sahibinden yeni bağlantı iste.",
    "online.error.INVITE_CLOSED":
      "Davet kullanılmış, kapatılmış veya süresi dolmuş.",
    "online.error.SELF_JOIN": "Kendi maçına rakip olarak katılamazsın.",
    "online.error.MATCH_CLOSED":
      "Bu maç tamamlanmış, iptal edilmiş veya süresi dolmuş. Durumu yenile.",
    "online.error.ANSWER_LOCKED":
      "Bu yanıt kilitli. Güncel durumu sunucudan yenile.",
    "online.error.IDEMPOTENCY_CONFLICT":
      "Bu istek daha önce başka bir yanıtla kaydedilmiş. Sunucudan yenile.",
    "online.error.RATE_LIMIT":
      "İşlem sınırına ulaştın. Bir süre bekleyip yeniden dene.",
    "online.error.INVALID_NAME":
      "Profil adı 3–24 karakter olmalı; bağlantı veya kontrol karakteri içermemeli.",
    "online.error.CANNOT_CANCEL":
      "Rakip başladığı için maç iptal edilemiyor. Sonra geri dönüp devam edebilirsin.",
    "online.error.SERVICE_UNAVAILABLE":
      "Çevrimiçi servis hazır değil veya geçici olarak kullanılamıyor. Yerel oyun çalışmaya devam eder.",
    "online.error.CONTENT_NOT_READY":
      "Sunucunun seçili test soru havuzu henüz hazır değil.",
  },
  en: {
    "online.error.PLAYER_UNAVAILABLE":
      "A new connection cannot be made with this player.",
    "online.error.SOCIAL_RESTRICTED":
      "Your online social actions are restricted. You can request a review through our support address.",
    "online.error.PROFILE_CONTENT_REJECTED":
      "This name is inappropriate. Choose another name.",
    "online.error.SAFETY_NOT_READY":
      "The player safety service is awaiting a server update.",
    "online.error.REPORT_RATE_LIMIT":
      "You have reached the daily report limit. For an urgent issue, write to our support address.",
    "online.error.LEADERBOARD_NOT_READY":
      "Online rankings are currently unavailable. Your personal records remain on your device.",
    "online.error.LIVE_NOT_READY":
      "Live rooms are currently unavailable. You can continue your solo quizzes.",
    "online.error.INVALID_ROOM":
      "The room code is invalid or the room has expired. Ask your friend for a new code.",
    "online.error.ROOM_NOT_FOUND":
      "You do not have access to this room. Join again with an invitation code.",
    "online.error.ROOM_FULL": "This room is full. Up to 8 players can join.",
    "online.error.HOST_ONLY": "Only the host can perform this action.",
    "online.error.ROOM_NOT_READY":
      "At least two players must join and everyone must be ready.",
    "online.error.ROOM_CLOSED":
      "This room has closed or the quiz has started. Refresh its status.",
    "online.error.UPDATE_REQUIRED":
      "You need to update the app for this quiz. Your old game records are preserved.",
    "online.error.ANSWER_LATE":
      "Time has run out for this question. The answer was not accepted; refresh the current question.",
    "online.error.LIVE_POOL_INSUFFICIENT":
      "There are not enough independent questions for this category and level. Choose a different combination.",
    "online.error.INVALID_BADGE":
      "You can add only earned badges to the showcase, up to three.",
    "online.error.REGISTRATION_CLOSED":
      "Online access for new accounts is not yet open.",
    "online.error.SELF_CHALLENGE": "You cannot challenge yourself.",
    "online.error.CHALLENGE_EXISTS":
      "You have a pending duel invitation with this player. Check Invitations.",
    "online.error.CHALLENGE_NOT_FOUND":
      "The duel invitation was not found or does not belong to you.",
    "online.error.CHALLENGE_FORBIDDEN":
      "Only the relevant player can reply to this invitation.",
    "online.error.CHALLENGE_CLOSED":
      "This invitation has been answered, cancelled or has expired.",
    "online.error.NOTIFICATION_NOT_FOUND":
      "The notification can no longer be found.",
    "online.error.INVALID_USERNAME":
      "Use 3–20 lowercase letters, numbers or underscores. This username is not allowed.",
    "online.error.USERNAME_TAKEN": "This username is taken. Try another.",
    "online.error.INVALID_SEARCH":
      "Enter at least 3 lowercase letters, numbers or underscores to search.",
    "online.error.USERNAME_REQUIRED":
      "First create a username in your profile.",
    "online.error.SELF_FRIEND": "You cannot send yourself a friend request.",
    "online.error.FRIEND_EXISTS":
      "You are already friends with this player or have a pending request.",
    "online.error.PLAYER_NOT_FOUND":
      "The player was not found or has turned off discoverability.",
    "online.error.FRIEND_NOT_FOUND":
      "The friend request can no longer be found. Refresh the list.",
    "online.error.FRIEND_FORBIDDEN":
      "You are not authorized for this friendship action.",
    "online.error.SIGN_IN_REQUIRED":
      "Sign in with a permanent, verified online account.",
    "online.error.NETWORK":
      "The connection could not be established. Refresh from the server; a pending answer can be resent with the same request ID.",
    "online.error.SESSION_EXPIRED":
      "Your online session has expired. Sign in again; your local game records are preserved.",
    "online.error.NOT_CONFIGURED":
      "The online service is not yet configured. Practice and the local demo remain available.",
    "online.error.CLOSED_TEST_ONLY":
      "Online access is closed for this account. Contact account support.",
    "online.error.EMAIL_NOT_VERIFIED":
      "An online match cannot be opened before email verification is complete.",
    "online.error.WAIT_FOR_A":
      "Player A must finish their round first. Then refresh from the server.",
    "online.error.MATCH_NOT_FOUND":
      "You do not have access to this match or it was not found.",
    "online.error.INVALID_INVITE":
      "The invitation is invalid. Ask the host for a new link.",
    "online.error.INVITE_CLOSED":
      "The invitation has been used, closed or has expired.",
    "online.error.SELF_JOIN": "You cannot join your own match as the opponent.",
    "online.error.MATCH_CLOSED":
      "This match has been completed, cancelled or has expired. Refresh its status.",
    "online.error.ANSWER_LOCKED":
      "This answer is locked. Refresh the current status from the server.",
    "online.error.IDEMPOTENCY_CONFLICT":
      "This request was previously recorded with a different answer. Refresh from the server.",
    "online.error.RATE_LIMIT":
      "You have reached the action limit. Wait a while and try again.",
    "online.error.INVALID_NAME":
      "The profile name must contain 3–24 characters, with no links or control characters.",
    "online.error.CANNOT_CANCEL":
      "The match cannot be cancelled because your opponent has started. You can return and continue later.",
    "online.error.SERVICE_UNAVAILABLE":
      "The online service is not ready or is temporarily unavailable. Local play continues to work.",
    "online.error.CONTENT_NOT_READY":
      "The server's selected test question pool is not yet ready.",
  },
} as const;
