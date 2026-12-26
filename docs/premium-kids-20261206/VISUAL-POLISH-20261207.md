# Premium arayüz son işçilik — 7 Aralık 2026

Aynı `feat/premium-kids-20261206` dalı ve taslak PR #37. Bu çalışma görsel sunumla sınırlıdır; native paket veya yayın yapılmadı.

## Tamamlanan görsel değişiklikler

- **Ana sayfa:** Onaylı logo ile tek marka başlığı; özgün SVG mimari/hilal çizimi, daha belirgin başlık ve altın gradyanlı Hemen Oyna butonu. Fildişi yüzeyler, ince malzeme kenarları ve tutarlı ikon yuvaları. “Bilgini konuştur” altında soru sayısı bulunmaz. Dar ekranda dekorasyon gizlenir; uzun İngilizce başlık doğal biçimde sarılır.
- **Profil:** Açık temada da zümrüt oyuncu kartı; altın avatar çerçevesi, okunabilir kullanıcı adı/seviye ve XP çizgisi. İstatistiklerde gerçek kayıtlar korunarak sayı/etiket hiyerarşisi güçlendirildi. Rozet vitrini ayrı sunum yuvaları kullanır; kazanılmamış ödül veya sahte istatistik eklenmez.
- **Rozetler:** Eski mücevher istisnası/ışıltılı çizimler yerine tek özgün, statik vektör madalyon ailesi. Kazanılmış ve kilitli durumlar ikon/metinle ayrılır; tier kimlikleri ve ödül mantığı aynı. Tablet gridinin 760 genişlik sınırıyla uyuşmayan 900 tabanlı kart hesabı düzeltildi.
- **Yarışma:** Zümrüt üst sahne, fildişi çerçeveli soru yüzeyi, daha belirgin A–D seçenekleri ve ince ilerleme çizgileri. Doğru/yanlış geri bildirimleri ve sayaç okunabilirliği korunur. Zümrüt sahnedeki tamamlanan soru işaretleri iki temada da yeterli kontrast sağlar.

Mevcut Manrope 400/500/600/700, Expo LinearGradient ve react-native-svg kullanılır. Yeni font, bitmap veya native bağımlılık eklenmedi. Çocukların sıcak öğrenme teması ve reklamsız akışı değişmedi.

## Gerçek tarayıcı kontrolü

Yalnız bağımsız yerel `127.0.0.1:8167` önizlemesi; prototype içeriği, misafir ve yerel kayıt. Gerçek hesap, reklam veya backend işlemi yapılmadı.

| Boyut / dil / tema     | Kontrol edilen ekranlar              |
| ---------------------- | ------------------------------------ |
| 390 × 844 / TR / açık  | Ana sayfa, profil, rozetler          |
| 320 × 844 / EN / açık  | Ana sayfa, profil, rozetler, yarışma |
| 390 × 844 / EN / koyu  | Ana sayfa                            |
| 768 × 1024 / EN / koyu | Rozetler, profil                     |

İncelenen dar ekranlarda ve tablette belge genişliği viewport genişliğiyle aynı; yatay taşma görülmedi. Ekran görüntüleri `screenshots/polish-20261207/` içindedir. Bütün olası cihaz/tema/dil birleşimlerinin test edildiği iddia edilmez.

Yerel bir 10 soruluk TR turunda bir süre aşımı ve cevap geri bildirimi gözlendi; sonuç **200 skor / 20 XP / 1 oyun** olarak kaydedildi. Tema/dil değişimi ve sayfa yeniden yüklemesinden sonra aynı değerler Profil'de görüldü. Yeni madalyonla kazanılan İlk Adım rozeti ve detay penceresi açıldı. EN yarışmasının soru ve dört seçenek yerleşimi ayrıca 320 pikselde görüldü; bu ikinci deneme tamamlanmadan normal çıkış onayıyla bırakıldı. Native SDK reklam kabulü yapıldığı iddia edilmez.

## Kod ve hedefli doğrulama

- TypeScript: başarılı.
- Değişen kaynakların ESLint kontrolü: başarılı, sıfır uyarı.
- İçerik/geçmiş, profil/rozet, geri bildirim, tur-sonu reklam sırası ve palet için **37 hedefli test başarılı**. Son ilerleme rengi düzeltmesinden sonra paletin **5 testi yeniden başarılı**; bu 42 farklı test değildir.
- Yeni renk çiftleri için AA metin kontrastı; koyu yarışma sahnesindeki başarı/hata işaretleri için en az 3:1 kontrast denetimi eklendi.
- `QuizScreen` state, cevap, süre, kaydetme, tur tamamlama ve reklam mantığı önceki kaynağa eşittir; yalnız tema okuması ve JSX/stiller değişir.
- 3.000 yetişkin sorusunun SHA-256 değeri korunur: `f78feafbf0f8c140200fcaa5c1f1e2be0a6845783c8d1922c9bb30380735600c`.
- Reklam runtime'ı, GameProvider ve çocuk ekranı değişmedi. Auth, soru havuzları, XP hesapları, Supabase, native/store yapılandırması değiştirilmedi.

Geliştirme modunda mevcut sonuç SVG'sinin `accessible=false` DOM uyarısı ve mevcut `usePreventRemove` uyarısı gözlendi. Stack mevcut `ResultExperience` bileşenini işaret eder; bu bileşen ve yönlendirme mantığı bu görsel çalışmada değiştirilmedi. Tur/sonuç kaydı tamamlandı. Bu uyarılar yokmuş gibi raporlanmaz.

## Kalan kabul sınırı

Bu son işçilik için fiziksel iPhone/Android, Xcode/Gradle derlemesi, native Dynamic Type ve ekran okuyucu kabulü yapılmadı. Tarayıcı kanıtları bunların yerine geçmez. Main, canlı site, Supabase, Android Alpha ve mağazalar değişmedi. Görsel sunum kodda ve tarayıcıda tamamlandı; bütün ürünün yayına hazır olduğu iddia edilmez.

[TR ana sayfa](screenshots/polish-20261207/home-tr-light-390.jpg) · [TR profil](screenshots/polish-20261207/profile-tr-light-390.jpg) · [EN rozetler](screenshots/polish-20261207/badges-en-light-320.jpg) · [EN yarışma](screenshots/polish-20261207/quiz-en-light-320.jpg)

## İlk GitHub CI sonucu ve takip

`945921f` için profilin 12 kabul grubu geçti; ardından ana sayfa alt kontrolü eski tasarımdaki dört farklı 3px üst kenarı zorunlu tuttuğu için durdu. Yeni ortak ince kenar tasarımına göre bu eski CSS koşulu güncellendi; eşit kart boyutları, görünür/opak yüzey, yatay taşma, gerçek skor/rozet değerleri, tıklama ve geçmiş koruma kontrolleri korunur. Uygulama runtime'ı bu test düzeltmesinde değiştirilmedi. [İlk iş kaydı](https://github.com/ozgeilis/anla-ezberle-quiz-open/actions/runs/47810923905).

Aynı kaynağın v74 build/SQL/ACL/skor ve tarayıcı Hemen Oyna kontrolü geçti. İzole e-posta kabulü başlamadan SMTP container imajı `public.ecr.aws/supabase/mailpit:v1.31.3` indirmesi `toomanyrequests: Rate exceeded` ile durdu. Bu çalışma Auth kodunu veya canlı ayarı değiştirmez; altyapı hatası başarı sayılmadı. [İlk iş kaydı](https://github.com/ozgeilis/anla-ezberle-quiz-open/actions/runs/47810923736). Sonraki CI sonucu PR'da ayrıca bildirilir.

## Büyük yazı kesilmesi düzeltmesi

Takip kaynağı `a8ffa3c` v74/izole Auth e-posta kontrolünü geçti. Profilin 12 grubu yine geçti; ana sayfanın %150 metin stres kontrolü skor/rozet değerlerinin satır kutusunda 2px dikey kesilme buldu (`scrollHeight 56 > height 54`, iki satırda `110 > 108`). 28px kalın/tabular sayılarda 36px satır yüksekliği yetersizdi. Ana sayfa ve aynı sayı rolünü kullanan profil istatistikleri 40px satır yüksekliğine alındı. Test toleransı veya yazı büyütme özelliği değiştirilmedi; %150/%200 kontrolleri aynen duruyor. Üç profil ekran görüntüsü güncel kaynakla yeniden alındı. Yeni CI sonucu PR'da ayrıca kaydedilir.
