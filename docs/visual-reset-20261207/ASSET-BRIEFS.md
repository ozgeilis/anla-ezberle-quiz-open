> Onay sonrası durum: günlük, ilerleme ve iki sonuç görseli üretildi, 12 dosya `assets/art/trivia/` üzerinden entegre edildi. Üç pin tek atlas olarak kullanılıyor; mevcut katalog kimlikleri korunuyor. Aşağıdaki brief tablosu ilk tasarım checkpoint’idir. Güncel boyut/hash listesi RUNTIME-ART.json, ek üretimler INTEGRATION-ART.json içindedir. Native kabul henüz yok.

# İslami Quiz — illüstrasyon üretim brief'leri

Bu dosya sanat yönü onayı içindir. `art/` altında üretilmiş PNG bulunması, native kullanım/export/paket onayı anlamına gelmez. Ortak referans: `art/hero.png`. Kullanılan built-in image_gen promptları `PROMPTS.json` dosyasındadır; CLI/API fallback kullanılmadı.

## Ortak aile

Dokulu editoryal 3D: kâğıt, kumaş, mat seramik ve ahşap; yumuşak stüdyo ışığı; net siluet; yetişkin öğrenme/keşif nesneleri. Turkuaz, ölçülü mercan, sarı ve indigo. Yüzlü maskot, oyuncak plastik, kumar/casino, tekrar eden desen, altın UI çerçevesi veya başka oyunun karakter/ikonu yok. Başlıklara ya da butonlara metin görselin içine basılmaz. Dinî metin/uydurma Arapça üretilmez; kitap sayfaları boş kalır. Geçit/pavyonlar temsilîdir; tarihî mekân rekonstrüksiyonu değildir.

Tüm teslimlerde orijinal kaynak korunur. Native entegrasyon onaylanırsa gerekli görünür boyut için 2×/3× export, alfa kenarı ve küçük boyut kontrolü yapılır. PNG iOS/Android için temel ortak adaydır; yeni native kütüphane önerilmiyor. Dosya boyutu kazancı henüz ölçülmedi; sıkıştırma vaadi verilmez.

| Varlık | Durum | Görsel brief / teslim hedefi |
|---|---|---|
| Ana sayfa kahramanı | `art/hero.png` üretildi | Açık kitap, mercan soru işareti, indigo pusula ve sarı ayraç. Ana sayfada yaklaşık 220 dp; kaynak en az 1024 kare, şeffaf. Metin ve CTA ayrı UI katmanı. |
| Kur'an | `art/quran.png` üretildi | Yazısız açık kitap ve ahşap rahle; turkuaz kapak, mercan ayraç. 64–96 dp siluet kontrolü; 512/768 kare export adayı. |
| Siyer | `art/siyer.png` üretildi | Mercan ciltli kronik, temsilî taş geçit ve yaprak. Peygamber veya tarihî kişi tasviri yok. 512/768 kare export adayı. |
| İbadet | `art/fikih.png` üretildi | Katlanmış turkuaz seccade, indigo tesbih ve seramik su kabı. Mezhebe özgü uygulama anlatısı yok. 512/768 kare export adayı. |
| Tarih | `art/history.png` üretildi | İndigo yön/keşif aleti ve yazısız tarihî harita rulosu. Gerçek antika doğruluğu iddiası yok. 512/768 kare export adayı. |
| Arkadaşlarınla Oyna | `art/social.png` üretildi | Birbirine kumaş şeritle bağlanan iki yarışma butonu; mercan/indigo ayrımı. 3:2 kaynak; yaklaşık 120 dp yatay kullanım. Yumuşak renkli alfa ışıması son exportta ayrıca karara bağlanmalı. |
| Günlük yarışma | **Üretilmedi; brief hazır** | Aynı kumaş/seramik malzemelerle takvim yaprağı ve tek sarı güneş diski; turkuaz bağlayıcı, mercan tarih işareti. Rakam/metin görselde yer almaz; gerçek gün UI'dan gelir. 768 kare şeffaf kaynak, 64–100 dp. |
| İlerleme / başarı sahnesi | **Bağımsız sahne üretilmedi; brief hazır** | Basamaklara dönüşen kitap sayfaları, indigo keşif aleti, sarı ayraç yolu. Yükseliş ve öğrenme; para/coin/şans çarkı yok. 1024 kare şeffaf kaynak. Profil XP, seviye ve başarı verileri görselin içine yazılmaz. |
| Rozet/pin ailesi | `art/badges.png`: üç pinlik **tek konsept levhası** | Kitap, pusula ve alev; aynı perspektif ve malzeme. Altın madalya/taşlı mücevher yerine mat renkli koleksiyon pini. Ayrı şeffaf pin dosyaları ve mevcut 82 rozetin kapsama/eşleme listesi henüz hazır değildir. Mevcut ID, kazanma şartı ve XP kuralı değişmez. |
| Sonuç başarı ailesi | **Üretilmedi; brief hazır** | Başarıda açılan kitap + yükselen ayraç; öğrenme/tekrar durumunda sakin kitap + keşif yolu. Her iki ruh hali aynı ailede; yargılayıcı üzgün yüz, bahis/kupa yağmuru veya sahte skor yok. 1024 kare; sonuç/XP metni ayrı. |
| Çocuklar İçin kapak | `art/children.png` üretildi | Kitaptan açılan sıcak öğrenme bahçesi ve küçük temsilî pavyon. Aynı işçilik; yalnız bu alanda daha yumuşak ışık. 3:2 kaynak. Renkli alfa ışımaları ve küçük görünümde ayrıntı yoğunluğu son exportta ayrıca değerlendirilecek. Reklam veya sosyal hesap çağrısı eklenmez. |

## Eksiklerin açık listesi

- Günlük, bağımsız ilerleme ve sonuç görselleri henüz üretilmedi.
- Üç pin ayrı native dosyalar değildir; tam rozet ailesi ve mevcut katalogla birebir eşleme bekliyor.
- Sosyal/çocuk kaynaklarında yumuşak renkli alfa ışımaları var. Bunlar onay maketinde görülüyor; nihai alfa matı kabul edilmiş sayılmaz.
- Nihai boyutlar, sıkıştırma, 1×/2×/3× exportlar, karanlık tema varyantları ve fiziksel iOS/Android küçük-boyut kabulü yapılmadı.
- Bu aşamada onaylanan uygulama ikonu, splash veya mağaza simgesi üretilmedi/değiştirilmedi.

Dosya denetimi: sekiz yeni PNG'nin tamamında gerçek şeffaf pikseller bulundu. Sosyal ve çocuk kaynaklarında alfa üst sınırı 254 (tam opak piksel yok); bu yüzden alfa kabulü özellikle açık tutulur. Onay öncesi görünüm taslağı olarak kullanıldılar, production export yapılmadı.
