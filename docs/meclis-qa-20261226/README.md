# 26 Aralık 2026 — Bilgi Meclisi ve ödüllü ipucu kabulü

Dal: `fix/journey-ui-polish-20261223`. Devralınan kaynak: `476f9ba`.
Main, canlı Supabase ve mağazalar bu çalışmada değiştirilmez.

## Kapatılan engeller

- Gizlilik testi 26 Aralık tarihini ve kullanıcının seçtiği ipucu reklamını tanıyor.
  Özgün paragraf SHA dosyası değiştirilmedi; yalnız bilinçli değişen cümle testte normalize edildi.
- `SoloSync.tsx` ile `soloSync.ts`, büyük/küçük harfe duyarsız macOS üzerinde aynı
  modül gibi çözülüyordu. Mantık dosyası `solo-sync.ts` olarak taşındı, iki import
  düzeltildi. Sıralama/XP iş mantığı değiştirilmedi.
- İpucu/ek görev düğmesi işlem sürerken de yalnız “Reklam İzle” yazar; işlem
  sırasında düğme devre dışıdır.
- Eski UI testleri yeni dört sekmeli gezinme, ana sayfa selamlaması, ayrı kategori
  rotası ve 13 ses kaynağına uyarlandı. Sürekli saat sesi ayrı bir loop olarak
  ölçülür; cevap/kutlama efektleri hâlâ tek ses kanalıyla denetlenir.
- Yerel testlerde kurulu Chrome seçimi isteğe bağlıdır. Varsayılan CI tarayıcısı
  değişmez. Yeni ödüllü UI testi yalnız HTTP cevabındaki reklam servis portunu
  taklit eder; dosyadaki veya native paketteki reklam kodunu değiştirmez.

- Main’de önceden yayımlanan sıralama gizlilik paragrafları çalışma dalına alındı;
  Meclis/ipucu ekleri ve 26 Aralık tarihi korundu. Main dalı değiştirilmedi.

## Gerçekleştirilen otomatik kontroller

| Kontrol            | Sonuç / sınırı                                                                                                                   |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| Tam test paketi    | 643/643 geçti; son küçük düzeltmelerden sonra 51 ilgili test de geçti                                                            |
| Ayarlar / hesap    | Tüm ekran boyutları ve temalarda görünüm/gezinme; ardından 7 kayıt/kimlik/doğrulama/ayar grubu geçti (sentetik Auth, SMTP değil) |
| TypeScript         | macOS modül adı düzeltmesinden sonra geçti                                                                                       |
| ESLint             | Uygulama ve JS/TS dosyaları geçti; mevcut Expo yapılandırması `.mts` dosyalarını kapsamıyor                                      |
| Web export         | Yerel sahte endpoint ile geçti; production yayını değildir                                                                       |
| Meclis SQL         | Gerçek PostgreSQL 17 üzerinde migration kuralları ve rollback testi geçti                                                        |
| Meclis yükü        | 30 oyuncu, 498 çağrı, ortanca 4 ms, en uzun 66 ms; yerel ölçüm                                                                   |
| Meclis UI          | Ortak ekran, üç telefon, oynayan kurucu; gerçek SQL + sentetik HTTP/Auth, polling yolu geçti                                     |
| Bölüm etkinlikleri | 3/5/7/9/10. bölümler, son hak, ana sayfa oyunları ve rozet geçti                                                                 |
| Yolculuk           | TR/EN, açık/koyu tema, bölüm sonuçları ve kayıt geri yükleme geçti                                                               |
| Hemen Oyna         | 320/390 px, iki tema, ilk tur kolay havuzu, 20 saniye, dört kategori, tekrar ve kalıcı kayıt geçti                               |
| Ses                | Gerçek Chrome AudioContext ile 7 grup geçti; waveform, offline buffer, tercihler, saat/cevap/kutlama, geçmiş koruması            |
| Ödüllü UI          | İki yanlış seçeneği silme, iki harf, reklam sırasında süre durması, iptal/boş reklam, tur başına iki ipucu geçti                 |
| Ek görev           | Gerçek 10 soruluk UI turu, 7 doğru hedefi, tek +50 XP, reload ve aynı gün yeniden ödül almama geçti                              |

Sentetik oyuncular yalnız test fixture'larında kullanıldı; canlıya kayıt/puan
gönderilmedi. Testler gerçek reklam gösterimi veya geliri oluşturmadı.

### Yerel SQL ortamının sınırı

Mac'te Docker daemon olmadığı için izole PostgreSQL kullanıldı. Projenin 31
migration'ı uygulandı. Supabase'in `auth`/`realtime` şemaları test adaptörleriyle
sağlandı; `realtime.send` ve `cron.schedule` testte no-op idi. `pg_cron` extension
satırı yalnız test girdisinden çıkarıldı; migration dosyası değiştirilmedi.
Gerçek Auth servisi, Realtime teslimatı ve saatlik cleanup zamanlayıcısı bu
yerel sonuçtan doğrulanmış sayılamaz. Bunlar ayrı CI/canlı kabul kapılarıdır.
Türkçe ad karşılaştırması UTF-8 locale ile denendi; ilk C-locale fixture hatası
uygulama SQL'i değiştirilerek gizlenmedi.

### Kanıtlar

Git dışındaki `artifacts/meclis-ui/`, `artifacts/leaderboard-ui/`,
`artifacts/rewarded-ui/`, `artifacts/audio-chromium/`, `artifacts/quick-play/`
ve `artifacts/settings-account-ui/` gerçek tarayıcı görüntülerini içerir.
Ödüllü testinin JSON raporu açıkça `adService=simulated`,
`nativeSdkTested=false` der. Eski başarısız denemelerin dosyaları başarı
kanıtı olarak kullanılmaz; son kabul JSON/logları esas alınır.

## iPhone 11

Kullanıcı güncelleme öncesi **119 oyun / 1.250 XP** bildirdi.
Bundle ID `com.kovynelstudio.anlaezberle`, Team `W7CRC43SHP` korunacak.
Mevcut Development profili bu iPhone'u ve Apple Sign-In yetkisini içeriyor.
İmzalama anahtarı çıkarılmayacak; yeni sertifika/profil oluşturulmayacak.

`expo-keep-awake` yeni olduğundan taze yerel native QA derlemesi gerekir.
Yalnız Google test banner/interstitial/rewarded birimleri kullanılacak;
production iOS AdMob App ID ile UMP uygulama eşleşmesi korunacak.
Frankfurt public istemci yapılandırması önceki QA bundle'ından bellekte
karşılaştırıldı; `.env`, servis anahtarı ve kullanıcı dökümü açılmadı.
Uygulama silinmeyecek, veri/izin sıfırlanmayacak, IPA/AAB yapılmayacak.

**Derleme, kurulum ve fiziksel kabul sonucu henüz bu notla ilan edilmez.**
Kesin sonuç ayrı cihaz kaydıyla eklenecek. Native ses, art arda iki test
ödüllü reklam, ipucu/ek görev ve ilerleme karşılaştırması bekliyor.
Canlı Meclis/QR ve iki cihazlı gerçek Realtime ayrıca canlı/web onayına bağlı.

## Yayın engelleri

1. [Canlı geçiş ve geri dönüş planı](./LIVE-PLAN.md) için ayrı onay.
2. Gerçek Realtime + cleanup + iki cihaz/QR kabulü.
3. [Mağaza gizlilik taslağının](./STORE-PRIVACY-DRAFT.md) mevcut konsol
   beyanlarıyla karşılaştırılıp kullanıcı tarafından onaylanması.
4. Önceden eklenen `ez-`, `nq-` ve bulmaca içeriklerinin editoryal inceleme
   durumları korunur. Otomatik kabul, dinî içeriğin bağımsız uzman onayı değildir.
5. Yeni mağaza paketi/numarası ve gönderimi için ayrıca onay. Bu çalışma
   production hazır veya mağazaya gönderildi demek değildir.
