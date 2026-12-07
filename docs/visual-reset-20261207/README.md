# İslami Quiz — yeni sanat yönü / onay paketi

**7 Aralık 2026. Kullanıcı sanat yönünü ve tüm ekranlara uygulanmasını onayladı.**

Güncel uygulama ve doğrulama kapsamı: [IMPLEMENTATION-20261207.md](IMPLEMENTATION-20261207.md). Aşağıdaki önce/öneri paftaları tasarım onayının tarihî kanıtıdır; native uygulama çekimleri değildir.

Mevcut kaynak: `feat/premium-kids-20261206` / `83441d8`. PR #37 taslak; main `84fbe5b`. Tasarım aşaması yalnız bu klasördeydi. Onay sonrası runtime entegrasyonu aynı dalda yapıldı; mağaza/native yapılandırması, soru bankaları ve backend değiştirilmedi.

## Önceki yön neden yeterli değildi?

- Kimlik büyük ölçüde koyu panel, altın çizgi, standart ikon ve kart ayrımına dayanıyordu; ayırt edici büyük bir görsel anlatı yoktu.
- Ekranların çoğu aynı ağırlıktaki yüzeylerden oluşuyordu. Ana eylem, oyuncu kimliği ve oyun içeriği birbirinden yeterince ayrışmıyordu.
- Küçük geometrik süsler ve madalyonlar teknik olarak temiz olsa da kendi başına bir mobil oyun sanat yönü oluşturmuyordu.
- Otomatik testler davranış/taşma için değerlidir; sanat kalitesi veya kullanıcı beğenisi onayı değildir.

## Yeni öneri: “Bilgiyle yola çık”

Açık oyun sahnesi ve dokulu, özgün editoryal nesneler. Hikâyeyi kitap, pusula, ayraç ve yarışma nesneleri taşır. Yetişkin uygulamada yüzlü maskot, oyuncak plastik veya tekrarlanan dinî desen kullanılmaz. Trivia Crack'ten alınan fikir yalnız açık eylem, hızlı anlaşılır oyun hiyerarşisi ve enerjidir; karakter/ikon/ekran/marka kopyalanmaz.

| Rol | Önerilen renk |
|---|---|
| Ana eylem / navigasyon | Derin turkuaz `#075E68` |
| Enerji / aktif adım | Ölçülü mercan `#EE7059` |
| Başarı / XP ayrıntısı | Sıcak sarı `#F3C754` |
| Sosyal / keşif vurgusu | İndigo `#6158A8` |
| Açık sahne | Kırık beyaz `#F9F8F4` |
| Ana metin | Antrasit `#202C34` |

Renkler her ekranda eşit kullanılmaz. Ana sayfada tek güçlü turkuaz CTA; indigo sosyal bölümde, sarı küçük XP/günlük işaretlerinde. Yarışmada tek yanıt durumu ve sayaç baskındır. Doğru/yanlış için semantik yeşil/kırmızı, işaret ve metin birlikte kalır. Mevcut yeşil-altın logo `art/approved-logo.png` olarak **aynı dosya baytlarıyla** kullanıldı; arayüzün tamamını logo renkleriyle boyamıyoruz.

## Font ve üç ekran

**Öneri C:** Outfit 600–700 başlık/oyuncu adı/sayılar + Plus Jakarta Sans 400–600 gövde/soru/etiketler. Manrope zorunlu tutulmadı; aynı gerçek makette Manrope ve tek başına Jakarta ile karşılaştırıldı. Yerel TTF'ler ve OFL lisansları `fonts/` içindedir. Üçünde Türkçe `İı Ğğ Şş Çç Öö Üü` glifleri ve `tnum` özelliği font tablolarından doğrulandı (`FONT-CHECK.json`). Sayı rollerinde tabular rakamlar kullanılır. Onay sonrasında altı sabit ağırlık mevcut font yükleyicisine bağlandı; benzersiz native font kimlikleri ve glif kanıtı `STATIC-FONT-EXPORTS.json` içindedir.

- **Ana Sayfa:** Kart içine kapanmayan büyük keşif illüstrasyonu; güçlü Hemen Oyna, dört görsel kategori, daha küçük günlük eylem; ayrı arkadaş ve çocuk bantları. Görünen dört konu yalnız ana sayfa örneğidir; gerçek kategoriler ve 3.000 soru yeniden sınıflandırılmadı.
- **Yarışma:** Açık soru sahnesi, okunabilir dairesel sayaç, yalın ve büyük seçenekler; doğru/yanlış/süre doldu durumları. Örnek mevcut `quran-002` kaydının soru/seçenek/`o3` doğru cevap kimliğini korur. Sayaç **yanıtlanmış/durmuş** halde 00:14 örneğidir; bu maket çalışan oyun veya süre testi değildir.
- **Profilim:** Daha doğal kullanıcı adı, başlangıç harfli örnek avatar, açık XP/sayı hiyerarşisi ve üç pinlik sanat yönü. Deniz Kaya / @denizquiz kurgusal örnektir; gerçek profil değiştirilmedi. Sayılar karşılaştırma için yerel örnekteki 1 oyun / 200 skor / %20 / 20 XP'dir. İkinci/üçüncü pinler kilitli görsel örnekleridir; katalogdaki kazanma şartları değiştirilmedi.

## Görsel dosyalar

| Pafta | Dosya |
|---|---|
| Ana Sayfa önce / öneri | [Ana Sayfa önce / öneri](preview/compare-home.html) |
| Yarışma önce / öneri | [Yarışma önce / öneri](preview/compare-quiz.html) |
| Profilim önce / öneri | [Profilim önce / öneri](preview/compare-profile.html) |
| Gerçek font karşılaştırması | [font-comparison.jpg](mockups/font-comparison.jpg) |
| İllüstrasyon ailesi / palet | [İllüstrasyon ailesi paftası](preview/art-direction.html) |
| Cevap durumları | [answer-states.jpg](mockups/answer-states.jpg) |

Sol ekranlar **mevcut PR kaynağının gerçek yerel React Native Web çekimleridir**; App Store paketinin veya fiziksel telefonun ekranı oldukları iddia edilmez. Sağ ekranlar 390 × 844 **statik HTML/CSS tasarım maketleridir**, native ekran değildir. Durum çubuğu, örnek isim ve seçilen soru gibi sunum farkları bulunur. İllüstrasyonlar screenshot arka planı veya kopya uygulama ekranı olarak kullanılmadı; ayrı üretilmiş PNG'ler yerleşime bağlandı.

## Varlık ve uygulanabilirlik durumu

İlk sekiz özgün kaynak PNG'ye günlük yarışma, ilerleme ve iki sonuç ruh hâli eklendi: toplam 12 dosya, tek runtime noktası `assets/art/trivia/`. Mevcut 82 rozet, değişmeyen ID/kazanma kurallarıyla kitap/pusula/alev pin ailesine eşlenir; bunlar 82 ayrı çizim değildir. Sosyal/çocuk kapağındaki yumuşak alfa görünümü kaynakta korundu. Native küçük boyut, cihaz belleği ve son paket boyutu kabulü hâlâ yapılmalıdır. Sıkıştırma veya indirme tasarrufu iddia edilmez. [RUNTIME-ART.json](RUNTIME-ART.json), [INTEGRATION-ART.json](INTEGRATION-ART.json).

Yerleşim mevcut React Native `View`, `Text`, `Image`, `ScrollView` ve mevcut `react-native-svg` ile uygulanabilir. Büyük illüstrasyonlar PNG katmanlarıdır; basit geometrik şekiller onların yerine geçirilmez. Küçük navigasyon/sayaç sembolleri yardımcı UI geometrisidir. Native uygulamada CSS conic-gradient taşınmaz; mevcut SVG sayaç geometrisi görsel role bağlanır, zaman/arka plan/cevap mantığı korunur. Yeni native kütüphane gerekmez. Fontlar mevcut Expo font yükleyicisine bağlandı; yeni native kütüphane eklenmedi.

## Onay ve entegrasyon sınırı

Kullanıcının “onaylıyorum tüm ekranları düzenle” talimatıyla üç ekran kapısı açıldı; ortak bileşenler ve diğer ekranlar aynı yönde güncellendi. Değişiklikler sunumla sınırlıdır. Main merge, IPA/AAB, mağaza, canlı web veya Supabase işlemi yapılmadı. Fiziksel iOS/Android/Dynamic Type kabulü bu revizyonda yapılmış sayılmaz. Önceki QA sonuçları bu yeni tasarımın cihaz kabulü yerine kullanılmaz.

Resmî font kaynakları: [Outfit](https://github.com/google/fonts/tree/main/ofl/outfit), [Plus Jakarta Sans](https://github.com/google/fonts/tree/main/ofl/plusjakartasans), [Manrope](https://github.com/google/fonts/tree/main/ofl/manrope).

## Teslim notu

Üç önce/öneri çiftinin tekil JPEG'leri gerçekten **390 × 844** pikseldir. `REVIEW.html` tüm bu çiftleri gömülü olarak yan yana açar; internet veya yerel sunucu gerektirmez. Ayrı karşılaştırma HTML dosyaları da hazırdır. Tarayıcı erişimi son pafta dışa aktarımı sırasında kapandığı için üç nihai birleşik JPEG ve illüstrasyon paftasının ekran çekimi tamamlanmadı. `comparison-home-first-attempt.jpg` ölçüleri eşleşmeyen tarihî ilk denemedir, teslim paftası değildir. Nihai değerlendirmede tekil JPEG çiftleri veya `REVIEW.html` kullanılmalıdır.

İlk tasarım checkpoint’i `REVIEW-MANIFEST.json` içinde korunur. Onay sonrası güncel testler ve kalan kabul işleri ayrı entegrasyon raporundadır.
