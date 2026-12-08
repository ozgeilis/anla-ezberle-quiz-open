# Çocuk bölümü reklam kararı ve önceki teknik inceleme

Tarih: 2026-12-06. Aynı taslak PR #37 kapsamındadır. Bu belge reklamların etkinleştirildiği, mağaza uyumu sağlandığı veya fiziksel cihaz kabulünün geçtiği anlamına gelmez.

## Güncel karar — 2026-12-07

Kullanıcının son talimatı: **“çocuklar bölümü için o zaman direkt reklam olmasın.”** Önceki çocuk bölümünde reklam hedefi kaldırılmıştır. Aşağıdaki reklam etkinleştirme taslağı tarihî incelemedir; uygulanacak iş listesi veya izin değildir.

- Çocuk bölümünde banner, geçiş, ödüllü reklam veya yeni reklam isteği olmayacak. Mevcut kaynak zaten bunu sağlar: `AudienceShell`, çocuk bölümünü `AdProvider` dışında açar; çocuk bileşenleri reklam API'si çağırmaz.
- Yetişkin reklam akışı, birimleri, sıklığı, UMP ve ATT ayarları korunur. Yeni yaş aralığı ekranı veya ebeveyn onayı adımı eklenmez.
- Bu karar için uygulama kodu, SDK, AdMob, mağaza veya canlı backend ayarı değiştirilmedi. Yeni build ya da cihaz testi yapılmadı.
- Çocuk reklamının açılması artık yayın için gerekli bir iş değildir. Önceden yetişkin ana sayfasında başlayan SDK/ağ işlemleri, hedef kitle beyanları ve native kabulün açık durumu ayrıca değerlendirilmelidir. Bölümde reklam olmaması veya ebeveyn gözetimi, bütün uygulamanın mağaza uyumunun kendiliğinden doğrulandığı anlamına gelmez.

## Önceki inceleme — çocuk reklamı hedefi artık geçerli değil

## Doğrulanmış engel

[Google Play Families](https://support.google.com/googleplay/android-developer/answer/9893335?hl=en), tam metindeki **Ads and Monetization → Ads SDKs** bölümünde, çocukları ve daha büyük kullanıcıları birlikte hedefleyen reklamlı uygulamalarda yaş kontrolü ister. Çocuk bölümü eklemek, uygulamayı yetişkin ürünü olarak tanımlamakla bu şartın dışında bırakmaz. Çocuğun yetişkin telefonunu kullanması da oyuncunun yetişkin olduğunu kanıtlamaz.

Aynı politikanın APIs/SDKs kısmındaki çocuk verisi toplamayan uygulama alternatifi, reklam bölümündeki açık yaş kontrolü şartını kaldıran bir istisna değildir. Bütün bilinmeyen kullanıcıları çocuk korumalarıyla işlemek veri bakımından daha ihtiyatlıdır, ancak tek başına yaş kontrolü olmadan karma hedef kitleye izin verildiğinin kanıtı değildir. Bu iki ürün koşulunu şu an uyumlu diye onaylayamıyoruz. Kullanıcının talimatını aşarak yaş ekranı eklemek veya yetişkin reklamlarını küresel olarak değiştirmek yapılmayacak.

[Apple 1.3 ve 5.1.4](https://developer.apple.com/app-store/review/guidelines/#kids-category) ayrıca çocuk gizliliğini düzenler. Bir çocuk bölümü bütün uygulamanın otomatik Kids Category olduğu anlamına gelmez. Kids Category seçilirse üçüncü taraf reklamlar için daha dar koşullar ve bağlamsal reklam sağlayıcısının reklam materyallerini insan incelemesinden geçirmesi gibi kanıtlar gerekir. Bu istisnanın mevcut AdMob kurulumu için karşılandığı doğrulanmadı. Mevcut kategori veya canlı beyan değiştirilmedi.

## Kaynak koddan saptananlar

| Konu                      | Doğrulanan durum                                                                                                                                                                                                                                                                                            | Sonuç                                                                                                                                                                                |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Yetişkin reklam runtime'ı | `src/features/ads/runtime.native.tsx`: `tagForChildDirectedTreatment: false`; G içerik sınırı ve NPA istekleri                                                                                                                                                                                              | G/NPA ayarı çocuklara yönelik işleme ayarının yerine geçmez. Bu runtime çocuklara doğrudan bağlanamaz.                                                                               |
| iOS takip                 | Runtime iOS'ta UMP kararını ATT akışına bağlar                                                                                                                                                                                                                                                              | Çocuk reklam yolu yetişkin ATT/kimlik kullanımını miras almamalı.                                                                                                                    |
| SDK başlangıcı            | İlk açılışta yetişkin ana sayfa, çocuk bölümü seçilmeden önce SDK işlemlerini başlatabilir                                                                                                                                                                                                                  | Sadece çocuk ekranında bayrak değiştirmek bütün uygulamanın çocuk verisi sınırını doğrulamaz.                                                                                        |
| Ortak SDK ayarı           | Google RequestConfiguration uygulama genelidir                                                                                                                                                                                                                                                              | Aynı işlemde yetişkin/çocuk sağlayıcılarının yarışması veya eski reklam nesnelerinin taşınması önlenmeli. React sağlayıcısını ayırmak yeterli kanıt değil.                           |
| Android izinleri          | `app.config.ts`: AD_ID ve AdServices kimlik/konu/attribution izinleri engelli                                                                                                                                                                                                                               | Korunacak; tek başına SDK'nın tüm veri davranışının denetimi sayılmaz.                                                                                                               |
| SDK bağımlılıkları        | Sabit RN Google Mobile Ads **17.4.0**; paket podspec/Gradle varsayılanları iOS GMA **13.10.0**, UMP **3.1.0**; Android classic GMA **25.5.0**, UMP **4.0.0**                                                                                                                                                | Bunlar mevcut bağımlılık kaynaklarından okundu. Bu PR için yeni native paket üretilmedi; derlenmiş son paketin kanıtı değildir.                                                      |
| Families SDK listesi      | [Google listesi](https://support.google.com/googleplay/android-developer/answer/12955712?hl=en) AdMob 19.0.0 ve sonrasını listeler; kesin sürüm durumunu SDK Index'ten kontrol etmeyi ister. [SDK Index](https://play.google.com/sdks/details/com-google-android-gms-play-services-ads) 25.5.0'ı gösteriyor | Okunabilen sayfa bireysel sürümün Families durumunu göstermedi. Kesin sürüm uygunluğu doğrulandı diye işaretlenmedi. Wrapper/mediation veya tüm uygulama için sertifika iddiası yok. |

## Önceki etkinleştirme taslağı — uygulanmayacak

Bu bölüm önceki çocuk reklamı isteği için hazırlanmıştı. **2026-12-07 kararıyla etkin iş kapsamından çıkarıldı; reklam kodu yazılmayacak.**

1. Önce hedef kitle/yaş kontrolü çelişkisi çözülecek ve çocuk ekranından önce başlayan SDK/veri akışı için doğrulanabilir sınır belirlenecek. Varsayılan ana sayfa kullanıcısı telefon sahibine bakılarak yetişkin sayılmayacak.
2. Çocuk istekleri için gerçek native SDK'nın desteklediği çocuk işlem sinyali (`ageRestrictedTreatment: child` veya doğrulanmış eşdeğer TFCD), G içerik sınırı ve gerekli rıza yaş sinyalleri **SDK initialize / ilk istekten önce** uygulanacak. UMP sinyali ile GMA sinyalinin ayrı olduğu dikkate alınacak. NPA tek başına yeterli sayılmayacak.
3. Çocuk yolunda kişiselleştirme, yeniden pazarlama, IDFA/AAID kullanımı veya ATT isteği yapılmayacak. Yayıncı birinci taraf kimliği ve diğer SDK/veri kaynakları da bu sınıra göre kontrol edilecek. Yetişkin UMP/ATT rızası çocuk rızası yerine kullanılmayacak.
4. İlk en dar yerleşim önerisi: konu listesi veya kaydedilmiş sonuçta, oyun düğmelerinden ayrılmış ve **Reklam / Ad** etiketli tek banner. Soru/cevap ekranında reklam, reklam izlemeye zorlama veya ödül yok. Çocuklara yetişkin tur sonu geçiş reklamı otomatik taşınmayacak. İleride tam ekran biçimi istenirse beş saniyede kapatılabilirlik gibi Families biçim şartları ayrıca kanıtlanmalı; SDK biçimini seçmek bu kanıt değildir.
5. Yetişkin reklam nesneleri/listener'ları çocuk alanına taşınmayacak; ortak SDK yapılandırması seri uygulanacak. Eski yetişkin isteği, bölüm değişimi veya geciken callback çocuk reklamını yanlış ayarla başlatamayacak. SDK'nın iç ağ işlemleri yalnız React cleanup'a güvenilerek durmuş sayılmayacak.
6. SDK, rıza veya politika koşulu belirsiz/hatalıysa reklam istenmeyecek; öğrenme ve yerel kayıt devam edecek. Reklam yüklenmesini bekleyen ekran eklenmeyecek.
7. Kesin SDK sürümü/ad kaynakları, AdMob uygulama/hesap içeriği ayarları, mağaza hedef kitle/yaş derecesi, App Privacy/Data Safety ve gizlilik metni karşılaştırılacak. Bunlar şu anda canlıda değiştirilmez.

Olası uygulama noktaları: `src/app/_layout.tsx` (SDK başlangıç sınırı), `src/features/ads/runtime.native.tsx` ve mevcut consent/initialization katmanı (uygulama genelinde seri yapılandırma), çocuk katalog/sonuç bileşenleri (onaylanan yerleşim), mevcut TR/EN reklam etiketleri. Yeni SDK veya ayrı AdMob uygulaması oluşturmak bu planın parçası değildir.

## Önceki çocuk reklamı kabul taslağı — artık planlanmıyor

- Otomatik: çocuk ayarı ilk SDK çağrısından önce; UMP/GMA sinyallerinin ayrı uygulanması; yetişkin rızasının taşınmaması; geç callback/bölüm değişimi; SDK ve ağ hatasında öğrenmenin devamı; kayıt/XP ayrılığı.
- Native QA: yalnız test reklamlarıyla iOS ve Android; ilk açılış, yetişkin → çocuk → yeniden açılış; gerçek SDK istek ayarları ve kimlik aktarımı denetimi. Test banner'ı görmek tek başına çocuk gizliliği onayı sayılmaz.
- Yapılmayanlar: çocuk reklamı native testi, çocuk SDK ağ denetimi, yeni IPA/AAB, AdMob/mağaza/live backend değişikliği. Bu belge için bunların hiçbiri başarılı olarak kaydedilmez.

Google teknik kaynakları: [Android targeting](https://developers.google.com/admob/android/targeting), [iOS targeting](https://developers.google.com/admob/ios/targeting). Her ikisi de ayarların ortak SDK yapılandırmasına uygulandığını ve initialize öncesinde kurulması gerektiğini açıklar; iOS çocuk bayrağı IDFA aktarımını önler. Bu, uygulamanın diğer SDK'larının otomatik olarak uyumlu olduğu anlamına gelmez.
