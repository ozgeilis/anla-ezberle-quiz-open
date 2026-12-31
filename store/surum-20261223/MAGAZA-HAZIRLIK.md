# Mağaza hazırlığı – yolculuk sürümü (23 Aralık 2026)

Bu klasördeki hiçbir şey mağazaya gönderilmedi. Gönderim, imzalı derleme ve
`main` birleştirmesi proje sahibinin ayrı onayını bekler.

## Hazır olanlar

- `metinler/magaza-metinleri.json`: App Store ve Google Play metinleri (TR, EN)
- `shots.json`: görsel sırası ve başlıklar
- `araclar/`: örnek ilerleme, yerel örnek sunucu, simülatör çekimi, görsel birleştirme
- Çekim işi: `ci/store-captures-20261223` dalı, `store-captures.yml`

Çekimlerde gerçek oyuncu verisi yoktur. Oyuncular ve puanlar kurgusaldır.

## Ekran görüntüsü alternatif metinleri (Google Play, en çok 140 karakter)

| Görsel | TR                                                                 | EN                                                        |
| ------ | ------------------------------------------------------------------ | --------------------------------------------------------- |
| 01     | Bahçeden geçen yol üzerinde numaralı bölümler ve sıradaki bölüm 24 | Numbered stages on a garden path, with stage 24 next      |
| 02     | Doğru yanıtlanmış çoktan seçmeli bir soru                          | A multiple-choice question answered correctly             |
| 03     | Esmâ-i hüsnâyı anlamlarıyla eşleştirme bulmacası                   | A puzzle matching the names of Allah with their meanings  |
| 04     | Üç yıldız ve 10 doğruyla biten bölüm sonucu                        | A finished stage with three stars and 10 correct answers  |
| 05     | Ana sayfada yolculuk, hızlı oyun ve günlük görevler                | Home screen with the journey, quick play and daily quests |
| 06     | Kazanılmış madalyaların olduğu rozet albümü                        | Badge album showing earned medals                         |
| 07     | İlk üç oyuncunun kürsüde olduğu genel sıralama                     | Global ranking with the first three players on a podium   |
| 08     | Seviye, istatistik ve rozetlerin olduğu profil                     | Profile with level, statistics and badges                 |

## App Review notu (gönderilmeden önce sürüm numarası eklenir)

> The app opens as a guest; no account is needed for the 100-stage journey, the
> letter, blank, true/false and matching games, daily quests and badges.
> Open the Journey tab and tap Start. Six correct answers pass a stage.
> If a stage is missed by a small margin, the player may choose to watch a
> rewarded ad for one extra question. It is optional and never shown when it
> could not change the result.
> Friends, duels, live rooms and rankings need a verified account; use the
> reviewer account in the private sign-in fields. New accounts receive a
> neutral automatic username and appear in the ranking by default. To opt out,
> turn off "Let others find me in player searches" in Profile Details.

## Soru denetimi (24 Aralık 2026)

- 1.001 kolay sorunun Türkçesi ve İngilizcesi ile 169 bulmaca satırı tek tek okundu.
  Yanlış cevap anahtarı bulunmadı.
- 114 sûrenin âyet sayıları ayrı bir listeyle karşılaştırıldı; hepsi eşleşti (toplam 6.236).
- Tartışmaya açık veya tarihli bilgiler TDV İslâm Ansiklopedisi ve Diyanet Din İşleri
  Yüksek Kurulu sayfalarından örnek olarak doğrulandı; her soru için kaynak açılmadı.
- Düzeltilenler: birbirine karışabilecek 6 seçenek, belirsiz veya bozuk soru cümleleri,
  açıklamalardaki yanlış büyük harfler, "Fas" yerine "Fes" (şehir).
- Bu bir uzman veya din görevlisi onayı değildir.

## Yayından önce bitmesi gerekenler

1. **Paketler:** `araclar/magaza-surumu.py` Mac'te çalıştırılır (Android bulutta, iOS yerelde).
2. **Gizlilik sayfası:** Uygulamadaki yeni paragraflar web sayfasında da yayımlanmalı;
   Google Play Veri Güvenliği ve App Store gizlilik yanıtları buna göre kontrol edilmeli.
3. **Gerçek cihaz denemesi:** iPhone 11'de son kod. Android yalnız emülatörde denendi.
4. **AB satıcı doğrulaması:** 2 Kasım'da gönderildi, Apple incelemesinde.
   Bitene kadar 27 AB ülkesinde satış kapalı.
5. **Google Play satıcı beyanı:** Şubat 2027'ye kadar hesap sahibi yapmalı.

## Sürümler

- Yeni sürüm: 0.2.0 (iki mağaza). iOS derleme 31, Android sürüm kodu 11'den büyük.
- Yayında: App Store 0.1.4, Google Play 0.1.6 (11).
- Ödüllü reklam birimleri: Android `/1645882756`, iOS `/9831494534`.

## 0.2.1 (24 Aralık 2026)

- 0.2.0 iki mağazada incelemede (iOS 31, Android 12). 0.2.1: iOS 32, Android 13+.
- İçerik: 3 turda bir reklam, son hak için 2 ödüllü reklam, yeni ana sayfa kartı, tek oyunculu XP'nin sıralamaya sayılması ve haftalık liste.
- Kaynak `bc26c6e`; 612 test, tip ve lint geçti. Android emülatörü (çalışma 51535094417): 0 hatalı akış, reklamlar kapalı.
- Denenmeyenler: gerçek telefonda reklamlar, gerçek hesapla XP aktarımı. Mağaza incelemesinden önce TestFlight'ta denenecek.
- iOS 33 incelemeden çekildi: aynı telefonda hesap değişince ilerleme ortak görünüyordu. iOS 34 her hesabın ilerlemesini ayrı tutar; önce TestFlight'ta denenir, sahibi onaylamadan incelemeye gönderilmez.
- iOS 34, sahibinin iPhone denemesinden sonra onun onayıyla 24 Aralık 2026'da incelemeye gönderildi.

### Sonraki güncelleme

- Son hak: düğme "Reklam İzle"; bir dokunuşla iki reklam art arda. Telefonda denenmedi.
- Bulmacada boş kalan I/ı kutusu, hata haklarını gösteren daireler, Eşleştir ve Sırala düzeltmeleri.
- Arka plan müziği yok (ney 31 Aralık 2026'da kaldırıldı); süre sesi tek düzenli kayıt. Tarayıcıda denendi, telefonda denenmedi.
- Azerice: arayüz, 100 bölüm, bulmacalar, kategori soruları. 3.000 çevrimiçi sorunun tamamı ve cihazdaki bankanın 2 soru dışında tümü Azerice. Çeviriyi ana dili Azerice olan biri okumadı.
- Bildirimler Azerice: `20261226172321_push_azerbaijani_language.sql` ve `push-dispatch` 26 Aralık 2026 onayıyla canlıya kuruldu.
- Arapça: arayüz, 100 bölüm, bulmacalar ve oyunda çıkan bütün sorular hazır; 27 Aralık 2026’da uygulamada açıldı (Ayarlar > Dil ve Arapça telefonlar). Mağaza sürümünde henüz yok. Kaldırılmış 205 eski soru yeni oyunlarda çıkmadığı için çevrilmedi. Ana dili Arapça olan biri okumadı.
- Arapça bildirimler ve e-postalar 27 Aralık 2026’da onayla canlıya kuruldu: `push-dispatch` işlevi, `20261227000100_push_arabic_language.sql`, onay / şifre yenileme / silme kodu ("Magic link or OTP") mektupları ve 4 web adresi. İki `anla-ezberle-quiz://…email_language=ar` adresi ayrıca eklenmedi: liste uzunluk sınırına takıldı, `anla-ezberle-quiz://online/auth?**` kuralı onları kapsıyor. Gerçek telefonda bildirim ve gerçek posta kutusunda mektup denenmedi.
- E-postalar üç dilde ve uygulama renklerinde: 26 Aralık 2026'da onayla Supabase'e kondu; gönderen adı "İslami Quiz". Eski metinler Git geçmişinde (`ab02895`).
- Site adresi `islami-quiz.vercel.app` Vercel'de eklendi; eski adres yüklü uygulamalar için açık kalır, yönlendirilmez. Supabase izinleri, şablonlar, `online-duel` ve `account-delete` 26 Aralık 2026 onayıyla canlıda. Mağaza bağlantıları sonraki sürümde değişir.
- Bilgi Meclisi hesapsız kurulabilir (`20261226182734_meclis_guest_hosts.sql`; canlıda). Kendi sorusunu yazmak hesap ister.
- Bilgi Meclisi: 30 kişiye kadar canlı oda, ortak ekran, hesapsız kurma ve katılım, takımlar, kendi sorularını yazma. Sunucu adımı (`20261226160336_bilgi_meclisi.sql`) 26 Aralık 2026 onayıyla canlıya kuruldu ve açıldı. Davet karesi web sitesini açar: önce web sürümü yayımlanmalı.
- Ödüllü reklam: soruda iki yanlışı silme, bulmacada harf ipucu (tur başına en çok 2) ve günlük ek görev (+50 XP). Reklam yoksa kart görünmez. Telefonda denenmedi.
- Gizlilik sayfası değişti (takma ad, ipucu reklamı). Mağaza gizlilik yanıtlarına misafir takma adı ve oda cevapları eklenmeli.
