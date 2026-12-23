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

## Yayından önce bitmesi gerekenler

1. **Dini içerik incelemesi:** 1.001 kolay soru ve 223 bulmaca hâlâ taslak.
2. **Ödüllü reklam birimleri:** AdMob'da iOS ve Android için birer tane açılıp
   `ADMOB_IOS_REWARDED_ID` ve `ADMOB_ANDROID_REWARDED_ID` olarak girilmeli.
   Girilmezse son şans reklamı üretimde çalışmaz.
3. **Gizlilik metni:** Varsayılan sıralama, otomatik kullanıcı adı ve ödüllü
   reklam metne eklendi. Web'deki gizlilik sayfası yayına alınmalı; Google Play
   Veri Güvenliği ve App Store gizlilik yanıtları buna göre kontrol edilmeli.
4. **Gerçek cihaz denemesi:** iPhone 11 ve bir Android telefon.
5. **Sürüm numarası:** App Store'da 0.1.4 yayında (23 Aralık'ta görüldü).
   Google Play'deki son sürüm derlemeden önce panelden doğrulanmalı.
6. **AB satıcı doğrulaması:** 2 Kasım'da gönderildi, Apple incelemesinde.
   Bitene kadar 27 AB ülkesinde satış kapalı.
