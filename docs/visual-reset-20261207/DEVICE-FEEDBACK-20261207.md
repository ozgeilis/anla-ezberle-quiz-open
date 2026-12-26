# iPhone geri bildirimi — doğrudan Ana Sayfa ve sıralama

## Kapsam

Kullanıcı QA22 üzerinde yeni görselleri ve ilerlemenin korunduğunu onayladı. Çocuk alanındaki sağ üst kilidi bulmanın zor olduğunu, ek işlem olmadan Ana Sayfa istediğini ve sıralamanın görünümünü beğenmediğini bildirdi. Bu revizyon aynı PR #37 içindedir.

- Çocuk başlığında açık `Ana Sayfa / Home` düğmesi; kilit ve matematik penceresi kaldırıldı. Android geri düğmesi aynı çıkışı kullanır. Tamamlanmış turun kaydı beklerken veya başarısızken veri kaybını önleyen engel korunur.
- Sıralamanın ilk üç oyuncusu yatay, hizalı oyuncu satırlarında sunulur. Gerçek sıralar, avatarlar, kullanıcı adları ve XP korunur; uydurma puan/oyuncu yoktur. Diğer sıralar aynı hizalamayı sürdürür.
- Kişisel rekorlar açık 2×2 istatistik düzeni, sade geçmiş satırları ve ayrı hizalanmış skorlarla gösterilir. Sekmeler ve uzun kullanıcı adları için dar ekran alanları ayrılır.
- Leaderboard API, katılım tercihi, hesaplar, skor/XP hesaplaması, kayıt biçimi, yetişkin/çocuk soru verileri ve reklam sıklığı değişmez.

## Kontroller

- TypeScript ve değişen kaynaklarda sıfır uyarılı ESLint geçti.
- Çocuk içerik/izolasyon, sıralama birleştirme, profil sayımı ve tema kontrastı: 16/16 hedefli test geçti.
- Çocuk dönüş kapısı başka bir kaynak tarafından kullanılmadığı doğrulanıp kaldırıldı.
- Yerel tarayıcı erişimi kapalı; bu revizyon için tarayıcı veya fiziksel görsel kabulü henüz tamamlanmış sayılmaz. Sonraki tek QA güncellemesinde yalnız değişen iki alan kontrol edilecek; giriş ve beş tur testleri tekrarlanmayacak.

## Yayın sınırı

Çocuk alanı reklamsız kalır. Doğrudan Ana Sayfa erişimi yetişkin sağlayıcılarına geri döner; bu bir yaş tespiti veya ebeveyn onayı değildir. Bir bölümün reklamsız olması, bütün uygulamanın karma hedef kitle/reklam SDK uyumluluğunu kanıtlamaz.

Google Play Families politikasının Ads SDKs bölümü, çocuklarla büyükleri birlikte hedefleyen reklamlı uygulamalarda yaş taraması ister. Çocuk/yaşı bilinmeyen kullanıcı verilerini SDK'lara aktarmama koşulları da ayrıca geçerlidir. Mevcut yetişkin açılışının SDK akışı değiştirilmedi. Kullanıcının önceki yaş seçimi eklememe talimatı korunduğundan bu konu mağaza gönderimi öncesi açık ürün kararıdır; sessizce yaş kapısı eklenmedi.

Kaynaklar: [Google Play Families](https://support.google.com/googleplay/android-developer/answer/9893335?hl=en), [Apple App Review 1.3, 2.3.8 ve 5.1.4](https://developer.apple.com/app-store/review/guidelines/).

Main merge, canlı backend ve mağaza yayını bu revizyonda yapılmaz. Yerel QA paketi mevcut onaylı native grafiği kullanacak; yeni native derleme veya IPA gerektirmez. iOS ve Android ortak kaynakları güncellenir, Android mağaza paketi/Alpha otomatik değişmez.
