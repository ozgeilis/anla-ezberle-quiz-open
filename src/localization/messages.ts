import { arabicMessages } from "./ar-messages";
import { azerbaijaniMessages } from "./az-messages";
import type { Language } from "./language";
import { journeyMessages } from "./journey-messages";
import { premiumMessages } from "./premium-messages";
import { demoMessages } from "./demo-messages";
import { liveMessages } from "./live-messages";
import { meclisMessages } from "./meclis-messages";
import { shellMessages } from "./shell-messages";
import { rankingMessages } from "./ranking-messages";
import { playerMessages } from "./player-messages";
import { quizMessages } from "./quiz-messages";
import { resultMessages } from "./result-messages";
import { onlineViewMessages } from "./online-view-messages";
import { socialMessages } from "./social-messages";
import { onlineErrorMessages } from "./online-error-messages";
import { notificationMessages } from "./notification-messages";
import { reminderMessages } from "./reminder-messages";
import { privacyMessages } from "./privacy-messages";
import { profileMessages } from "./profile-messages";
import { adPrivacyMessages } from "./ad-privacy-messages";
import { deletionMessages } from "./deletion-messages";
import { preferenceMessages } from "./preference-messages";
import { authMessages } from "./auth-messages";
import { catalogueMessages } from "./catalogue-messages";
/** Stable presentation keys. Game IDs, backend keys and error codes stay unchanged. */
export const messages = {
  tr: {
    ...journeyMessages.tr,
    ...premiumMessages.tr,
    ...demoMessages.tr,
    ...catalogueMessages.tr,
    ...authMessages.tr,
    ...socialMessages.tr,
    ...playerMessages.tr,
    ...rankingMessages.tr,
    ...shellMessages.tr,
    ...liveMessages.tr,
    ...meclisMessages.tr,
    ...onlineViewMessages.tr,
    ...resultMessages.tr,
    ...quizMessages.tr,
    ...onlineErrorMessages.tr,
    ...notificationMessages.tr,
    ...reminderMessages.tr,
    ...privacyMessages.tr,
    ...profileMessages.tr,
    ...adPrivacyMessages.tr,
    ...deletionMessages.tr,
    ...preferenceMessages.tr,
    "settings.profile.title": "Profil",
    "settings.profile.subtitle": "Profilini ve avatarını düzenle",
    "settings.sound.title": "Ses",
    "settings.sound.subtitle": "Müziği ve sesleri ayarla",
    "settings.theme.title": "Tema",
    "settings.theme.subtitle": "Açık, koyu veya sistem temasını seç",
    "settings.account.title": "Hesap",
    "settings.account.subtitle": "Giriş, hesap güvenliği ve hesap silme",
    "settings.notifications.title": "Bildirimler",
    "settings.notifications.subtitle": "Bildirim tercihlerini yönet",
    "settings.privacy.title": "Gizlilik",
    "settings.privacy.subtitle": "Gizlilik politikası ve veri tercihleri",
    "settings.help.title": "Yardım",
    "settings.help.subtitle": "Destek ve uygulama hakkında",
    "settings.notifications.heading": "Bildirim Ayarları",
    "settings.sound.heading": "Ses Ayarları",
    "settings.profile.open": "Profil detaylarını aç",
    "settings.accountApp": "Hesap ve Uygulama",
    "settings.other": "Diğer",
    "settings.group.account": "Hesap",
    "settings.group.app": "Uygulama",
    "settings.group.privacy": "Gizlilik ve reklam",
    "settings.group.support": "Destek",
    "settings.value.on": "Açık",
    "settings.value.off": "Kapalı",
    "settings.value.signedIn": "Bağlı",
    "settings.value.guest": "Misafir",
    "settings.data.title": "Verilerin ve gizlilik",
    "settings.data.body":
      "Yerel tek oyunculu ilerlemen bu cihazda; çevrimiçi profilin hesabında saklanır. Oyuncu arama görünürlüğünü mevcut profil düzenleyicisinden yönetebilirsin.",
    "settings.privacy.open": "Gizlilik Politikasını Aç",
    "settings.visibility": "Profil görünürlüğünü yönet",
    "settings.help.legacy": "Anla & Ezberle bilgi oyunu",
    "settings.help.body":
      "Yolculukta bölümleri sırayla geç, yıldızları topla. Çevrimiçi oyun için doğrulanmış hesabınla giriş yap. Hesap silme ve gizlilik bilgileri uygulama kurulmadan da web sitemizde açılabilir.",
    "settings.support": "Destek",
    "settings.support.email":
      "kovynelstudio@gmail.com adresine e-posta gönderebilirsin.",
    "settings.missing": "Böyle bir ayar bölümü bulunamadı.",
    "settings.return": "Ayarlara Dön",
    "player.level": "Seviye {level}",
    "player.levelProgress": "Seviye ilerlemesi",
    "player.maxLevel": "En üst seviye",
    "player.open": "Profilini aç",
    "player.hello": "Merhaba",
    "nav.inbox": "Davetler ve Bildirimler",
    "nav.unread": "Davetler ve Bildirimler, {count} okunmamış",
    "profile.stats.otherSubject": "Diğer kategori",
    "app.title": "İslami Quiz",
    "app.title.primary": "İslami",
    "app.title.secondary": "Quiz",
    "app.subtitle": "İslami Bilgi Oyunu",
    "app.slogan": "Bilgini sına, öğren, ilerle!",
    "nav.home": "Ana Sayfa",
    "nav.categories": "Kategoriler",
    "nav.ranking": "Sıralama",
    "nav.badges": "Rozetler",
    "nav.profile": "Profil",
    "nav.main": "Ana gezinme",
    "nav.settings": "Ayarlar",
    "nav.back": "Ayarlardan geri dön",
    "home.play": "Hemen Oyna",
    "home.play.label": "Hemen Oyna, kategorilerden karışık 10 soru",
    "home.choose": "Kategori ve zorluk seç",
    "home.daily": "Günün Yarışması",
    "home.daily.start": "Bugünün yarışmasına katıl",
    "home.daily.completed": "{score} puan · Tamamlandı",
    "home.daily.review": "Günün Yarışması tamamlandı, skor geçmişini gör",
    "home.daily.label": "Günün Yarışması, 10 soru ile başla",
    "home.social": "Arkadaşlarınla Oyna",
    "home.social.detail": "Oda kur veya katıl",
    "home.progress": "İlerleme Özeti",
    "home.score": "Son Skor",
    "home.score.label": "Son skor ve kişisel geçmiş",
    "home.badges.label": "Kazanılan rozetler",
    "home.help": "Nasıl oynanır?",
    "home.help.title": "Bilgiyle ilerle!",
    "home.help.rules":
      "Her turda 10 soru var. Her soru için 20 saniye; doğru yanıt 100, yanlış veya cevapsız yanıt 0 puan. Açıklama sırasında sayaç durur.",
    "home.help.xp":
      "Yeni soru setindeki her doğru cevap 10 yerel XP kazandırır. İlk seviye için 100 XP gerekir; sonraki seviyelerde hedef kademeli artar. Bugünün üç görevini bitirince 50 XP daha kazanırsın. Yalnız biten turlar kaydedilir.",
    "home.help.review":
      "Yanıtlarını sonuç ekranından açıklamalarıyla inceleyebilirsin.",
    "common.understood": "Anladım",
    "common.retry": "Tekrar dene",
    "dialog.back": "Geri Dön",
    "language.title": "Dil / Language",
    "language.detail": "Uygulamanın dilini seç",
    "language.tr": "Türkçe",
    "language.en": "English",
    "language.az": "Azərbaycanca",
    "language.saveError":
      "Dil tercihi kaydedilemedi. Mevcut dilin korundu; tekrar deneyebilirsin.",
    "language.readError":
      "Dil tercihi okunamadı. Cihaz dili kullanılıyor; yeniden deneyebilirsin.",
    "language.roundNotice":
      "Dil tercihin kaydedildi. Devam eden turun soru sırası ve cevapların korunur; soru dili yeni turda değişir.",
    "language.unavailable": "Bu içerik için onaylı İngilizce çeviri henüz yok.",
    "language.preview":
      "İngilizce geliştirme önizlemesidir. Çevirilerin son incelemesi ve tüm oyun akışlarının kabulü henüz tamamlanmadı.",
  },
  en: {
    ...journeyMessages.en,
    ...premiumMessages.en,
    ...demoMessages.en,
    ...catalogueMessages.en,
    ...authMessages.en,
    ...socialMessages.en,
    ...playerMessages.en,
    ...rankingMessages.en,
    ...shellMessages.en,
    ...liveMessages.en,
    ...meclisMessages.en,
    ...onlineViewMessages.en,
    ...resultMessages.en,
    ...quizMessages.en,
    ...onlineErrorMessages.en,
    ...notificationMessages.en,
    ...reminderMessages.en,
    ...privacyMessages.en,
    ...profileMessages.en,
    ...adPrivacyMessages.en,
    ...deletionMessages.en,
    ...preferenceMessages.en,
    "settings.profile.title": "Profile",
    "settings.profile.subtitle": "Edit your profile and avatar",
    "settings.sound.title": "Sound",
    "settings.sound.subtitle": "Adjust music and sounds",
    "settings.theme.title": "Theme",
    "settings.theme.subtitle": "Choose light, dark or system theme",
    "settings.account.title": "Account",
    "settings.account.subtitle": "Sign-in, account security and deletion",
    "settings.notifications.title": "Notifications",
    "settings.notifications.subtitle": "Manage notification preferences",
    "settings.privacy.title": "Privacy",
    "settings.privacy.subtitle": "Privacy policy and data preferences",
    "settings.help.title": "Help",
    "settings.help.subtitle": "Support and about this app",
    "settings.notifications.heading": "Notification Settings",
    "settings.sound.heading": "Sound Settings",
    "settings.profile.open": "Open profile details",
    "settings.accountApp": "Account and App",
    "settings.other": "More",
    "settings.group.account": "Account",
    "settings.group.app": "App",
    "settings.group.privacy": "Privacy and ads",
    "settings.group.support": "Support",
    "settings.value.on": "On",
    "settings.value.off": "Off",
    "settings.value.signedIn": "Signed in",
    "settings.value.guest": "Guest",
    "settings.data.title": "Your data and privacy",
    "settings.data.body":
      "Local solo progress is stored on this device; your online profile is stored in your account. Manage your visibility in player searches through the profile editor.",
    "settings.privacy.open": "Open Privacy Policy",
    "settings.visibility": "Manage profile visibility",
    "settings.help.legacy":
      "The knowledge game originally called Anla & Ezberle",
    "settings.help.body":
      "Clear the journey stage by stage and collect the stars. Sign in with a verified account to play online. Account deletion and privacy information are also available on our website without installing the app.",
    "settings.support": "Support",
    "settings.support.email": "You can email kovynelstudio@gmail.com.",
    "settings.missing": "This settings section could not be found.",
    "settings.return": "Back to Settings",
    "player.level": "Level {level}",
    "player.levelProgress": "Level progress",
    "player.maxLevel": "Maximum level",
    "player.open": "Open your profile",
    "player.hello": "Hello",
    "nav.inbox": "Invitations and notifications",
    "nav.unread": "Invitations and notifications, {count} unread",
    "profile.stats.otherSubject": "Other category",
    "app.title": "Islamic Quiz",
    "app.title.primary": "Islamic",
    "app.title.secondary": "Quiz",
    "app.subtitle": "An Islamic Knowledge Game",
    "app.slogan": "Test your knowledge, learn and progress!",
    "nav.home": "Home",
    "nav.categories": "Categories",
    "nav.ranking": "Rankings",
    "nav.badges": "Badges",
    "nav.profile": "Profile",
    "nav.main": "Main navigation",
    "nav.settings": "Settings",
    "nav.back": "Back from settings",
    "home.play": "Quick Play",
    "home.play.label": "Quick Play, 10 mixed questions from the categories",
    "home.choose": "Choose a category and difficulty",
    "home.daily": "Daily Quiz",
    "home.daily.start": "Take today's quiz",
    "home.daily.completed": "{score} points · Completed",
    "home.daily.review": "Daily Quiz completed, view score history",
    "home.daily.label": "Daily Quiz, start with 10 questions",
    "home.social": "Play with Friends",
    "home.social.detail": "Create or join a room",
    "home.progress": "Your Progress",
    "home.score": "Latest Score",
    "home.score.label": "Latest score and personal history",
    "home.badges.label": "Earned badges",
    "home.help": "How to play",
    "home.help.title": "Grow your knowledge!",
    "home.help.rules":
      "Each round has 10 questions and each question has 20 seconds. A correct answer earns 100 points; a wrong or unanswered question earns 0. The timer pauses during the explanation.",
    "home.help.xp":
      "Each correct answer in a new question set earns 10 local XP. The first level requires 100 XP, and the target gradually increases at later levels. Finishing today's three quests adds 50 XP. Only completed rounds are saved.",
    "home.help.review":
      "Review your answers and their explanations on the results screen.",
    "common.understood": "Got it",
    "common.retry": "Try again",
    "dialog.back": "Go back",
    "language.title": "Dil / Language",
    "language.detail": "Choose the app language",
    "language.tr": "Türkçe",
    "language.en": "English",
    "language.az": "Azərbaycanca",
    "language.saveError":
      "Your language preference could not be saved. The current language was kept; you can try again.",
    "language.readError":
      "Your language preference could not be read. The device language is being used; you can try again.",
    "language.roundNotice":
      "Your language preference was saved. The current round's question order and answers are preserved; the question language changes for the next round.",
    "language.unavailable":
      "An approved English translation is not yet available for this content.",
    "language.preview":
      "English development preview: final translation review and acceptance of all game flows are not yet complete.",
  },
} as const;
export type MessageKey = keyof typeof messages.tr;
export function translate(
  language: Language,
  key: MessageKey,
  values: Readonly<Record<string, string | number>> = {},
): string {
  const text =
    language === "ar"
      ? (arabicMessages[key] ?? messages.en[key])
      : language === "az"
        ? (azerbaijaniMessages[key] ?? messages.tr[key])
        : messages[language][key];
  return text.replace(/\{(\w+)\}/g, (token, name: string) =>
    Object.hasOwn(values, name) ? String(values[name]) : token,
  );
}
