# Meclis / ipucu reklamı — mağaza beyanı inceleme taslağı

26 Aralık 2026. Konsollara kaydedilmedi. Mevcut canlı App Privacy/Data Safety
cevapları bu çalışmada okunup eşleştirilmiş değildir; “beyanlar tamam” denmez.

## Uygulama verisi ve önerilen alanlar

| Veri/işlem                                                     | Apple alanı                                                                                                 | Google Play alanı                                                                         | Amaç / bağlantı                                                                                       |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Oda misafirinin takma adı, oda oyuncu kimliği ve avatar seçimi | Identifiers → User ID (screen name/assigned ID); avatar indeksi fotoğraf toplama değildir                   | Personal info → User IDs                                                                  | App functionality; oda kimliğine bağlıdır, “hesapsız = anonim” denmez                                 |
| Oda cevapları, süre/seri puanı, sonuç ve takım                 | User Content → Gameplay Content                                                                             | App activity → Other actions (gameplay)                                                   | App functionality; oyuncu kimliğine bağlı, reklama aktarılmaz                                         |
| Kurucunun yazdığı soru/seçenek/açıklama ve şikâyet içeriği     | User Content → Gameplay Content; bağımsız destek şikâyeti için Customer Support ayrıca incelenir            | App activity → Other user-generated content                                               | App functionality, fraud prevention/security; kurucu hesabına bağlı                                   |
| Ödüllü reklamın açılması/etkileşimi, SDK reklam verisi         | Usage Data → Advertising Data / Product Interaction ve SDK'nın gerçekten kullandığı ID/diagnostics alanları | App activity → App interactions; SDK'nın bildirdiği Device or other IDs / diagnostics vb. | Third-Party Advertising / Advertising or marketing; SDK akışı ve ATT/UMP koşullarıyla değerlendirilir |
| Kısa süreli ağ adresi özeti                                    | Kullanım amacına göre güvenlik/identifier değerlendirmesi                                                   | SDK ve backend akışına göre IDs/Other info değerlendirmesi                                | Güvenlik; tek yönlü hash kimliksizleştirme garantisi değildir                                         |

Tablo, önceki Name/email/Auth/SDK beyanlarını silmez. Takma ad için gerçek
ad zorunlu tutulmaz. Kullanıcıya ait fotoğraf/mikrofon/konum izni eklenmedi.
Supabase operasyonel loglarının IP içerebilmesi, uygulama tablosunda yalnız
özet saklanmasından ayrı değerlendirilir. Sunucuya gönderilip saatlerce
saklanan oda cevapları sırf kısa süreli diye ephemeral kabul edilmez.

Meclis adı/cevapları AdMob'a hedefleme verisi olarak gönderilmiyor. Bu veri
alanlarına otomatik tracking=yes verilmez; SDK'nın üçüncü taraf verilerle
birleştirmesi ayrıca denetlenir. SDK'nın topladığı tüm veriler için tracking=no
veya “hiç veri toplanmıyor” sonucu da çıkarılmaz.

## Ödüllü reklam değişikliği

- Yeni otomatik reklam sıklığı eklenmedi: mevcut geçiş reklamı 3 turda bir.
- Son hak iki ödüllü reklam; ipucu ve ek görev bir ödüllü reklam.
- İpucu yalnız açık kullanıcı dokunuşuyla açılır; soru süresi tutulur.
- Ödül verilmeden harf/seçenek ipucu veya ek görev verilmez; uygun reklam
  yoksa oyun kapanmaz. Test reklamları production geliri kanıtlamaz.
- UMP/ATT/personalizasyon korumaları korunur. Sistem izinlerinin uygulanmış
  olduğu yalnız kod incelemesinden yeni fiziksel kabul diye ilan edilmez.

## Yayın öncesi yapılacaklar

1. Mevcut iki konsolun beyanları kullanıcı hesabıyla salt okunur karşılaştırılır.
2. Kurulu Google Mobile Ads/UMP/Google Sign-In sürümlerinin gerçek manifest ve
   toplanan verileriyle birleştirilir; mevcut SDK veri türleri kaldırılmaz.
3. Kullanıcı, alan bazındaki farkları onaylar; ardından yalnız gerekli alanlar
   kaydedilir. Bu belgede mağaza formuna kaydetme yetkisi verilmez.
4. Gizlilik web sayfasındaki Meclis/ödüllü reklam metni aynı onaylı kaynakla
   yayınlanır. Oda saklama süresinin gerçek cron çalışmasıyla eşleşmesi gerekir.

## Resmî kaynaklar (26 Aralık 2026 kontrolü)

- [Apple App Privacy definitions](https://developer.apple.com/app-store/app-privacy-details/)
- [Google Play Data Safety definitions](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en)
- [Google Mobile Ads iOS disclosure](https://developers.google.com/admob/ios/privacy/data-disclosure)
- [Google Mobile Ads Android disclosure](https://developers.google.com/admob/android/privacy/play-data-disclosure)

SDK rehberleri uygulamaya özel nihai beyanın yerini tutmaz. Yukarıdaki alanlar
mevcut formla karşılaştırılacak taslaktır; hukuki/mağaza onayı alınmış sayılmaz.
