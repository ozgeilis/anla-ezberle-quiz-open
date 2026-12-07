# İslami Quiz — yetişkin arayüz güncellemesi için mağaza kapsamı

## Sahibin son kararı

7 Aralık 2026: “güncellemeleri mağazalara gönder” talimatından sonra sahibi, **“Çocuk bölümünü bu mağaza güncellemesinden ertele”** ve **“Yeni turkuaz logoyu kullan”** seçeneklerini seçti. Bu kapsam App Store ve Google Play inceleme hazırlığı/gönderimidir. Main merge, canlı Supabase, Android Alpha ve manuel herkese açık yayın bu değişiklikle yapılmaz.

## Pakete girecekler

- Onaylanan açık arayüz, ortak Outfit/Jakarta tipografi ve özgün illüstrasyonlar.
- Güncellenmiş Sıralama/Rekorlarım görünümü.
- Turkuaz zemin, mat sıcak sarı ve kırık beyazla aynı hilal/soru/kitap kimliğini koruyan yeni logo; mevcut tek noktadan üretilen iOS/Android/splash/favicon/in-app ve Play ikonları.
- Korunan 3.000 yetişkin sorusu, TR/EN, Hemen Oyna, hesaplar, Google/Apple, e-posta, skor/XP, mevcut reklam sıklığı ve UMP/ATT politikası.

## Ertelenen çocuk bölümü

Yalnız ana sayfa kartını gizlemekle yetinilmedi: uygulama kökünden çocuk shell/provider importları da çıkarıldı. Üretim açılışı eski çocuk modu anahtarını okumaz ve çocuk ekranına dönmez. Çocuk modülü veya kataloğunu import eden bir yetişkin runtime kaynağı kalmadığı otomatik denetlenir; dışa aktarılan JS'de `kids-0001` / `kids-1000` yokluğu ayrıca kontrol edilir.

1.000 iki dilli soru, kaynak/çeviri inceleme defteri, çocuk ekranları ve doğrudan Ana Sayfa düzeltmesi Git'te kalır. Çocuk geçmişi anahtarı veya yetişkin kayıtlarına hiçbir silme/yazma eklenmedi. İleride etkinleştirme yeni gözden geçirilmiş kaynak/paket gerektirir; uzaktan açma bayrağı veya inceleme sırasında farklı davranış yoktur. Bu mağaza güncellemesi çocuklara yönelik olarak tanıtılmayacak; yeni çocuk ekranı mağaza görsellerine eklenmeyecek.

## Logo üretimi

Yeni kaynak: `assets/branding/islami-quiz-logo-ui-20261207.png`, SHA-256 `f9e2643366abbe1ca69b5f556900cdf7a8c7aee445d1334e9fee2b28913a8032`. Eski onaylı kaynak ayrı dosyasında korunur. Yerleşik Imagegen, mevcut logoyu düzenleme hedefi ve yeni hero illüstrasyonunu yalnız materyal/renk referansı olarak kullandı. Referans oyun veya başka markadan görsel alınmadı. Tam üretim metni `LOGO-REFINEMENT-PROMPT.txt` içindedir.

Mevcut üretim betiği orijinali tekrar çizmeden yalnız orantılı export yapar. iOS 1024 RGB opak, Play 512 RGBA, adaptif foreground 1024 RGBA, uygulama içi işaret 128 ve favicon 64. Android'de kaynak karesinin tamamı 440 px yerleşimle 66/108 güvenli daire içine alınır; düz turkuaz çevre işletim sistemi maskesine uzanır. Kaynak bozulmaz, kesilmez, renk değiştirilmez. `--check` çıktıları ve güvenli alanı denetler.

## Doğrulama checkpoint'i

- Çocuk ertelemesi ve ikon değişikliklerinden sonra TypeScript, değişen kaynak ESLint ve 18 hedefli test geçti.
- Mevcut deterministik ikon üretimi / `--check` geçti; iOS RGB, Play RGBA ve çıktı boyutları doğrulandı.
- Web export geçti: 34 JS dosyasında ertelenen çocuk soru kimlikleri yok; yeni uygulama içi marka işareti çıktıda mevcut.
- Önceki `3d3c527` üzerinde 17 GitHub kontrolü geçti; bu sonuç yeni commit'e ait sayılmaz.
- Yeni logo ve bu yetişkin-only kaynak için henüz fiziksel cihaz, Android emülatör veya native production paket kabulü yapılmadı. Önceki QA23 kurulumu ve veri karşılaştırması farklı kaynak içindir.
- Apple resmî herkese açık kaydında sürüm 0.1.3 doğrulandı. Yeni sürüm/build numaraları ve Google Play mevcut sürümü özel mağaza erişimiyle ayrıca doğrulanacak.

Tarayıcı aracı kullanıcı erişimi yeniden açtıktan sonra da “Local browser access is unavailable for this chat” dönüyor. Mevcut resmî CLI/API erişimi araştırılıyor; yükleme veya gönderim yapılmış sayılmaz. Yeni paketler yalnız güncel kaynak ve gerçek production yapılandırması doğrulandıktan sonra hazırlanır. Mağaza gizlilik/SDK beyanları yetişkin-only davranışına göre kontrol edilir; yasal sözleşme veya yeni hukuki taahhüt otomatik kabul edilmez.

## Sürüm hazırlığı

Production profilleri 0.1.4 olarak hazırlanır; Alpha ve test profillerinin sürüm davranışı değişmez. iOS ön kontrolündeki kesin sürüm kapısı da aynı değeri ister. Bu yerel hazırlık, mağazada sürüm kaydı oluşturulduğu veya kullanılmamış build numarası ayrıldığı anlamına gelmez. Mağaza/CLI envanteri doğrulanmadan yeni production derlemesi başlatılmaz.

## Build aracı ve sürüm kapısı

Resmî npm kaynağından EAS CLI 28.2.0 yalnız özel araç klasörüne kuruldu; uygulamanın Expo/RN/SDK veya paket bağımlılıkları değiştirilmedi. Mevcut Expo oturumu sahibi doğrulandı. EAS envanterinde son Android production 0.1.3 / versionCode 8 bulunuyor; EAS'te iOS build kaydı yok. Bu liste Google Play'in yayımlanmış sürümü veya Apple'ın kullanılmamış build numarası için tek başına kanıt değildir.

0.1.4 değişikliği ilk build-profile testinde eski 0.1.3 kesin sürüm kontrolüne takıldı (25 testin 24'ü geçti). Kontrolün iki production sürüm beklentisi 0.1.4 ile eşleştirildi; ilgili 10 build-profile testi tekrar geçti. Mevcut güvenlik/onay koşulları gevşetilmedi; tüm build onay kapıları kapalı kaldı. Yeni IPA, AAB veya QA APK talebi gönderilmedi.

## Kaynak yükleme arşivi düzeltmesi

İlk Android QA kaynak yüklemesi 168 MB arşivin sonuna yaklaşırken EPIPE ile kesildi. Uzak API bu commit için **0 build** döndürdü; ikinci QA işi oluşturulmuş sayılmaz. Resmî EAS `build:inspect --stage archive` çıktısında `.git` 124.056.977 bayt yer tutuyordu. Kurulu CLI'nin Git istemcisi `ignore.ignores('.git')` kontrolü yapıyor; eski `/.git/` kuralı bu çıplak yol kontrolünü karşılamıyordu. `.easignore` kuralı `/.git` olarak düzeltildi. Ayrıca ayrı yüklenecek mağaza görselleri/metinleri `/store/` arşiv dışına alındı. Gerçek Git geçmişine, worktree'ye veya mağaza dosyalarına silme uygulanmadı.

Bu yalnız kaynak aktarım arşivi düzeltmesidir; uygulamanın mağaza indirme boyutunda tasarruf iddiası değildir. Yeniden denemeden önce arşivde `.git`, özel kayıtlar/anahtarlar ve mağaza görselleri olmadığı; gerekli Swift/podspec/native modül ve runtime kaynaklarının korunduğu doğrulanır.
