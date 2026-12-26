# Onaylanan sanat yönü — uygulama entegrasyonu

Kullanıcı onayı: “onaylıyorum tüm ekranları düzenle”. Aynı `feat/premium-kids-20261206` dalı ve taslak PR #37 kullanılır. Main veya mağaza yayını değildir.

## Uygulanan ekranlar

- Ana sayfa: açık keşif sahnesi, gerçek hero PNG, turkuaz Hemen Oyna; dört illüstrasyonlu konu kısayolu, açık günlük satırı, indigo arkadaş bandı, ayrı sıcak çocuk girişi. Kahraman altında soru sayısı yok. Kategori seçimi ve mevcut kısa yollar korunur.
- Yarışma: sade soru alanı, SVG dairesel sayaç, açık ve geniş cevaplar; doğru/yanlış renk, simge ve metinle bildirilir. Saat, ses, cevap kabulü, son soru ve reklam tetikleme mantığı değiştirilmedi.
- Profil: ortalanan gerçek oyuncu kimliği, mevcut seçili avatar, XP/level, açık istatistikler ve üç pinlik koleksiyon ailesi. Mevcut avatar kimlikleri/tercihleri korunur; onay maketinin örnek kişisi gerçek kullanıcıya yazılmaz.
- Kategoriler/hazırlık: gerçek kategori illüstrasyonları, sade seçim durumları; kimlik/kazanım/soru sırası değişmez.
- Sonuç: başarı/ilerleme/yeniden deneme için aynı aileden bitmap sahneler; skor/XP, hareket azaltma ve eylemler korunur.
- Arkadaşlık, çevrimiçi/lobi/özel oda ve demo: sosyal illüstrasyon, açık indigo yüzeyler; canlı soru/cevaplar ortak sakin hiyerarşi. Mevcut sunucu ve bağımsız ilerleme protokolü değişmez.
- Sıralama/kişisel geçmiş ve rozetler: ilerleme illüstrasyonu, mevcut gerçek sayılar, pin atlası; 82 mevcut rozet 3 görsel aileye eşlenir, 82 ayrı çizim üretilmiş değildir.
- Ayarlar, hesap/giriş/e-posta/silme/bildirim alt sayfaları: ortak Jakarta/Outfit, yeni semantik yüzeyler, sade gruplar ve mevcut kontroller. Kişiselleştirme önizlemesi gerçek yeni ana sayfa yönünü temsil eder; taslak kaydet/iptal davranışı korunur.
- Çocuk alanı: sıcak kapak ve aynı yazı ailesi; mevcut ayrı öğrenme ve reklamsız provider sınırı korunur. Yeni reklam veya yaş seçimi eklenmez.

## Tasarım ve dosyalar

`assets/art/trivia/` 12 özgün kaynak PNG’nin tek runtime noktasıdır. Günlük, ilerleme, başarı ve öğrenme/tekrar sahneleri onay sonrası aynı ailede üretildi. Kaynak görüntüler kırpılmadı/yeniden boyutlandırılmadı; pin atlası normal RN Image/View ile ekranda dilimlenir. Ağırlık/boyut/hash listesi `RUNTIME-ART.json` içindedir. Görseller yaklaşık 22 MiB kaynak alanı kullanır; bu, mağaza indirme boyutu veya ölçülmüş paket artışı değildir. Native bellek/küçük boyut kabulü yapılmadan paket etkisi kesinleştirilmez.

`assets/fonts/trivia/` altı sabit font dosyası ve OFL lisanslarını içerir. Her kalınlık farklı native family/PostScript adına sahiptir; Outfit’in eksik ilmî transliterasyon glifleri içeren başlıklar Jakarta’ya yönelir. Türkçe glifler ve Jakarta transliterasyonları font tablolarından denetlendi. Sistem erişilebilir metin ölçekleme kapatılmadı; mevcut çarpan sınırları korunur.

`GameIllustration` dekoratif bitmap katmanıdır; metinler ve etkileşimler gerçek React Native bileşenleridir. Yeni runtime/native bağımlılık yok. Koyu tema semantik renklerle korunur; açık tema artık kalıcı koyu zümrüt sahne kullanmaz.

## Doğrulama durumu

- TypeScript: geçti.
- ESLint: son kaynakta sıfır uyarıyla geçti.
- İlk tam koşu: 571 test, 570 geçti; mor yüzeyde ikincil metin kontrastı başarısızdı. Metin koyulaştırıldı; aynı 5 renk testi ve 2 yeni font/glif testi geçti. Son sosyal sunum değişiklikleri ardından 38 hedefli çocuk/canlı oda/ses/reklam sırası/renk/font testi de geçti. Hatalı ilk koşu gizlenmiyor.
- Web dışa aktarımı: geçti; 6 statik font + Feather çıktıda doğrulandı, 7 gerçek public font yolu hazırlandı. Native build değildir.
- Korunan kaynak baytları: yetişkin v74, GameProvider, native reklam motoru, çocuk shell ve onaylı logo eşit (`PROTECTED-SOURCES.json`).
- GitHub `2eeb3e2` ekran kontrolleri sıralama, Google giriş UI, kategori yerleşimi, push, oyun UI ve ses senaryolarında geçti. Bildirim başlığı dar ekranda sıkıştı; okundu eylemi küçük ekranda alt satıra taşındı. Sonuç senaryosunda ana sayfanın yeni Kategoriler başlığı eski sayfa-geçiş beklemesini erken tamamlıyordu; gerçek `category-scroll` listesi beklenir, 6 kategori şartı korunur. Sonuç testi önce 5 gerçek yerel tur/5 başarı seviyesi kısmını geçti; ilk tüm koşu başarılı sayılmaz.
- Aynı CI başında izole Auth/SMTP kabulü de başarısızdı. Ayrıntılı log erişimi HTTP 403; yalnız çıkış kodu görüldü. İlgili backend/Auth kaynakları değiştirilmedi; bu iş başarılı sayılmaz ve uygulama/hesap ayarlarına müdahale edilmedi.
- Gerçek tarayıcı görsel kabulü: erişim engeli nedeniyle bekliyor. Araç “Local browser access is unavailable for this chat” döndü. Kullanıcıdan yalnız yerel Playwright alternatifi istendi; izin gelmeden çalıştırılmadı.
- Fiziksel iPhone, fiziksel Android, native simülatör: bu revizyonda yapılmadı. Önceki sonuçlar yeni ekran başarısı sayılmaz.

## Yayın öncesi kalanlar

Gerçek uygulama ekranlarını onay maketleriyle karşılaştırma; TR/EN açık/koyu ve dar/geniş yerleşim kabulü; ardından yeni revision için fiziksel cihaz/Dynamic Type ve bitmap bellek kabulü. Çocuk içeriğinin bağımsız uzman/eğitimci doğrulaması ve bütün uygulamanın çocuk/SDK/mağaza gizlilik incelemesi önceki PR’da açık kalır; bu görsel değişiklikler o kapıları kapatmaz. Çocuk alanında reklam çağrısı eklenmediği, tüm uygulamanın hukuki uyumluluk sertifikası değildir.

Main merge, canlı backend, IPA/AAB, mağaza yükleme/gönderim veya herkese açık yayın yapılmadı.

## Sonraki CI checkpoint'i

`e4d3924` üzerinde 17 kontrolden 16’sı geçti; bildirim başlığı ve beş sonuç/kategori dönüşü düzeltmeleri doğrulandı. Profil, TR/EN ve izole Auth/SMTP de geçti. Tek kalan ayarlar kontrolü, selamlamadaki noktanın oyuncu adının kendi metnine eklenmesi nedeniyle `Ayşe` tam eşleşmesini bulamadı. Nokta ad span’inden selamlama cümlesine taşındı; görünen cümle değişmez, gerçek ad ve testin tam ad şartı korunur. Sonraki revizyon için kapanış CI sonucu ayrıca değerlendirilir.
