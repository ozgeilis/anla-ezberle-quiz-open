/** Translates existing privacy statements; does not configure or request ads. */
export const adPrivacyMessages = {
  tr: {
    "ads.banner.live": "Reklam",
    "ads.banner.test": "Test reklamı",
    "ads.privacy.title": "Reklam Gizlilik Tercihleri",
    "ads.privacy.live": "Bu sürüm Google AdMob reklamlarını kullanır.",
    "ads.privacy.test":
      "Bu test sürümü yalnız Google’ın test reklamlarını kullanır.",
    "ads.privacy.placement":
      "Gizlilik koşulları uygunsa ana sayfada ve tur sonrasında reklam gösterilir; soru sırasında reklam gösterilmez. Doğum tarihin veya yaşın istenmez; reklamlar herkes için kişiselleştirilmemiş ve genel izleyiciye uygun içerikle istenir.",
    "ads.privacy.prepare": "Reklam izinlerini yeniden kontrol et",
    "ads.privacy.options": "Google reklam gizlilik seçenekleri",
    "ads.privacy.data":
      "Google cihaz/ağ ve reklam etkileşimi verilerini işleyebilir.",
    "ads.privacy.att":
      "Apple takip iznini reddedersen IDFA kullanılmaz; kararını iOS Ayarlar → Gizlilik ve Güvenlik → Takip bölümünden değiştirebilirsin.",
    "ads.privacy.revoke":
      "Google gizlilik formu bölgende sunuluyorsa izinlerini yukarıdaki düğmeyle değiştirebilir veya geri alabilirsin.",
    "ads.privacy.checking": "Google reklam izinleri kontrol ediliyor…",
    "ads.privacy.ready":
      "Gizlilik kontrolleri tamamlandı. Uygun reklam alanlarında reklam gösterilebilir.",
    "ads.privacy.notReady":
      "Reklamlar hazır değil. Gerekli izinler ana sayfada kontrol edilir; istersen burada yeniden deneyebilirsin.",
    "ads.error.disabled": "Bu sürümde reklam izin hizmeti kullanılamıyor.",
    "ads.error.read": "Reklam tercihleri henüz okunamadı. Lütfen yeniden dene.",
    "ads.error.busy":
      "Bir reklam izin işlemi devam ediyor. Bitmesini bekleyip yeniden dene.",
    "ads.error.playing":
      "Devam eden turu bitir veya turdan çık; ardından gizlilik seçeneklerini yeniden aç.",
    "ads.error.background":
      "Uygulama ön plana döndüğünde gizlilik seçeneklerini yeniden dene.",
    "ads.error.route":
      "Reklam izinlerini Ana Sayfa veya Ayarlar → Gizlilik ekranından açabilirsin.",
    "ads.error.interrupted":
      "Uygulama arka plana geçtiği için izin kontrolü tamamlanmadı. Yeniden dene.",
    "ads.error.denied":
      "Tercihlerine göre reklamlar kapalı; oyuna reklamsız devam edebilirsin.",
    "ads.error.noForm":
      "Google bu cihaz için yeniden açılabilir bir izin formu sunmuyor. Bu işlem izin tercihlerini değiştirmedi.",
    "ads.error.service":
      "Reklam izin hizmeti hazırlanamadı. Oyun reklamsız çalışmaya devam ediyor.",
    "ads.error.storage": "Reklam tercihleri okunamadı; reklamlar kapalı.",
    "ads.error.generic":
      "Reklam gizlilik işlemi tamamlanamadı. Oyuna devam edebilirsin.",
  },
  en: {
    "ads.banner.live": "Advertisement",
    "ads.banner.test": "Test ad",
    "ads.privacy.title": "Ad Privacy Preferences",
    "ads.privacy.live": "This version uses Google AdMob ads.",
    "ads.privacy.test": "This test version uses only Google's test ads.",
    "ads.privacy.placement":
      "When privacy conditions allow, ads appear on Home and after rounds, never during a question. Your age or date of birth is not requested; ad requests are non-personalized and use content suitable for a general audience for everyone.",
    "ads.privacy.prepare": "Recheck Ad Permissions",
    "ads.privacy.options": "Google Ad Privacy Options",
    "ads.privacy.data":
      "Google may process device/network and ad interaction data.",
    "ads.privacy.att":
      "If you deny Apple tracking permission, IDFA is not used. You can change your choice in iOS Settings → Privacy & Security → Tracking.",
    "ads.privacy.revoke":
      "If the Google privacy form is available in your region, use the button above to change or withdraw your consent.",
    "ads.privacy.checking": "Checking Google ad permissions…",
    "ads.privacy.ready":
      "Privacy checks are complete. Ads may appear in eligible placements.",
    "ads.privacy.notReady":
      "Ads are not ready. Required permissions are checked on Home; you can also try again here.",
    "ads.error.disabled":
      "The ad consent service is unavailable in this version.",
    "ads.error.read":
      "Ad preferences have not been read yet. Please try again.",
    "ads.error.busy":
      "An ad consent action is in progress. Wait for it to finish and try again.",
    "ads.error.playing":
      "Finish or leave the current round, then reopen the privacy options.",
    "ads.error.background":
      "Try the privacy options again when the app is in the foreground.",
    "ads.error.route":
      "You can open ad permissions from Home or Settings → Privacy.",
    "ads.error.interrupted":
      "The permission check was interrupted when the app went into the background. Try again.",
    "ads.error.denied":
      "Ads are off according to your preferences; you can continue playing without ads.",
    "ads.error.noForm":
      "Google does not offer a reopenable consent form for this device. This action did not change your consent preferences.",
    "ads.error.service":
      "The ad consent service could not be prepared. The game continues without ads.",
    "ads.error.storage": "Ad preferences could not be read; ads are off.",
    "ads.error.generic":
      "The ad privacy action could not be completed. You can continue playing.",
  },
} as const;
