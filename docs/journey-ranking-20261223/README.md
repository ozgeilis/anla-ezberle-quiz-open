# Yolculuk, sıralama ve iki tema — 23 Aralık 2026

Taban: `feat/premium-kids-20261206` / `b78a175` (PR #37). Çalışma: `feat/journey-ranking-20261223`.
Bu PR önce #37 üzerine incelenir; main, mağazalar, canlı backend veya Alpha değiştirilmez.

## Uygulanan davranış

- Ana sayfa, yarışma/sonuç, yolculuk, profil ve sıralama aynı açık/koyu semantik renk sistemini kullanır. Sistem teması, kayıtlı seçim, azaltılmış hareket, TR/EN korunur.
- 100 aşama / 10 bölüm; değişmez v1 manifestinde mevcut onaylı v74 bankasından 1.000 farklı soru kimliği. Yeni soru oluşturulmadı; 3.000 yetişkin sorusu/çevirisi değiştirilmedi.
- Her aşama 10 soru: 6–7 doğru 1 yıldız, 8–9 doğru 2, 10 doğru 3. Başarısız aşama sonraki aşamayı açmaz. En iyi yıldız korunur.
- İlerleme ayrı kayıt/XP deposu oluşturmaz: başarıyla kaydedilen eski uyumlu GameRecord listesine eklenen isteğe bağlı journey alanından türetilir. Mevcut tekrar XP koruması sürer.
- Sıralama gerçek sunucu sonucunu kullanır; sahte oyuncu/skor yok. Ekrana dönüşte yenilenir; ad, katılım, görünürlük ve doğrulanmış oyun eksikleri görünür.
- Global sıralama sunucuda doğrulanmış **çevrimiçi** XP içindir. Yerel/çevrimdışı yolculuk XP'si sunucuya güvenilir puan olarak gönderilmez.
- Tur sonu reklam, sonuç ekranından önce mevcut iki turda bir döngüyü kullanır. Banner/UMP/ATT/yaş/hesap silme/Auth iş mantığı değişmedi. Çocuk alanı bu mağaza kapsamı dışında kalır.
- Yeni logo aynı deseni açık turkuaz zeminde korur; mevcut tek kaynak export sistemi iOS/Android/Play/in-app yollarını üretir.

## Canlı sıralamada okunan durum

23 Aralık: doğru Frankfurt projesinde yalnız SELECT ile kontrol edildi.
Özellik bayrağı açık; 26 etkin profil, 4 katılım açık, 7 görünür/adlı profil, 13 doğrulanmış skor projeksiyonu; 51 oyun/3.010 çevrimiçi XP. Ledger/projeksiyon farkı 0.
Mevcut tüm uygunluk koşulları birleşince global listede **0 oyuncu**: görünürlük/katılım engeli.
Kullanıcı varsayılanları açık istedi. Hazır migration:
`supabase/migrations/20261223155453_default_open_player_rankings.sql`.
**23 Aralık 2026’da sahibinin onayıyla canlıya uygulandı: 23 profil yedeklenip açıldı, global listede 8 oyuncu.** Yeni varsayılanlar true; etkin mevcut profiller yedeklenerek açılır; kullanıcı sonradan kapatabilir.
Ardından `20261223155758_default_usernames.sql` (aynı gün, sahibinin onayıyla): adı olmayan 12 profile ve yeni hesaplara `oyuncu_123456` biçiminde kullanıcı adı verir; seçilmiş adlara dokunmaz. Global listede 13 oyuncu. 0 maçlı hesaplar bilinçli olarak listelenmez.
Yedek özel/RLS/revoked ve hesap silmede cascade olur. Geri dönüş sonraki kullanıcı seçimlerini ezmez.
Canlı işlemden önce CI SQL sonucu, etkilenecek satır sayısı, SHA ve ayrı dar canlı onayı gerekir.
Geri dönüş: [ROLLBACK-RANKING-DEFAULTS.sql](ROLLBACK-RANKING-DEFAULTS.sql).

## Doğrulama

- 66 hedefli test geçti: 100 gerçek engine aşaması, 1.000 TR/EN cevap anahtarı, eski kayıt/XP, tekrar ödülü, kilitler, beş tur ve iki reklam adayı, timeout/idempotency.
- Tam yerel 585 testte 584 geçti; tek hata değişen gizlilik tarihi beklentisiydi. Beklenti yeni beyan tarihine güncellendi; ilgili test yeniden kontrol edilir.
- TypeScript ve ESLint ilk kontrolleri geçti; son dosyalar için sonuçlar PR CI'da da izlenir.
- Logo export ve bütünlük check geçti; native paket oluşturulmadı.
- Yerel Chromium mobil 390×844 açık/koyu ana sayfa ve açık yolculuk görüldü. SVG accessible prop web uyarısı tespit edilip düzeltildi.
- Yeni CI UI kabulü TR/EN × açık/koyu: gerçek 10 soruluk tur, 3 yıldız, sonraki aşama, yeniden açılışta kayıt, profil ve 320px yerleşim.
- Bu Mac'te Docker/Postgres yok. SQL/Edge ve otomatik Chromium, PR'daki izole ephemeral CI işlerinde doğrulanır; canlıda test verisi oluşturulmaz.
- **Yeni kaynak fiziksel iPhone/Android'de test edilmedi.** Önceki kaynak kabulünü bu kaynak için başarı saymayın.
- Main merge, canlı migration, mağaza güncellemesi, IPA/AAB ve gerçek reklam gösterimi yapılmadı.

## Devam sırası

1. PR CI'da type/lint/content/unit, izole SQL/Edge ve Chromium sonuçlarını oku; başarısızlığı kapat.
2. İki tema gerçek ekran görsellerini incele; konsept görsellerini uygulama ekranı diye sunma.
3. Varsayılan sıralama açılımını somut planla onaya sun; web gizlilik açıklamasını da yayın planına dahil et.
4. Kullanıcı isterse mevcut veriyi silmeden tek QA güncellemesi ve dar fiziksel kabul; ayrı imza/paket kapıları korunur.
5. #37/#38 bağımlılıklarını ve main farkını yeniden değerlendir. Onaysız merge veya mağaza paketi yok.

## Görsel ve oyun dilimi (b8457a7 üzerine, inceleme bekliyor)

- Harita, sıralama, sonuç ve ana sayfa kullanıcının 01/02 paftalarına göre yeniden kuruldu. Yazı ailesi Figtree (OFL); Jakarta yalnız bilimsel harfler için kalır.
- `landscape-vivid.jpg`, mevcut `landscape.png` kaynağından renk/keskinlik işlemiyle türetildi; yeni görsel üretilmedi.
- 40 etkinlik bölümü: her onlukta 3 boşluk doldurma, 5 doğru/yanlış, 7 harf bulmacası, 10 karma final. Hepsi aynı soru kimliği, cevap anahtarı ve kaynaklı açıklamadan türetilir; yeni soru metni yazılmadı. `src/domain/journey/activities.ts`
- `journey-v1.json` henüz yayımlanmadığı için `scripts/arrange-journey-activities.ts` ile yeniden dizildi. Yayımdan sonra değiştirilmez; yeni sürüm açılır.
- Eşleştir ve Sırala: `src/content/puzzles`, 159 bulmaca, üç dilde. Kaynak maddeleri tek tek işlenmedi; `reviewStatus: draft`. **Yayından önce editör incelemesi gerekir.** Sûre sırası ve âyet sayıları iki bağımsız veri setiyle karşılaştırıldı.
- Tekrar yok: Hemen Oyna, yolculuk, günlük, dört ayrı oyun ve son hak, oyuncunun geçmişindeki soru ve bilgileri dışarıda bırakır. Yinelenen bölüm yeni sorularla gelir. Çevrimiçi oda/düello soruları sunucudan seçilir; bu değişiklik onları kapsamaz.
- Ana sayfada kategori yerine dört oyun var. `/categories` yolu eski bağlantılar için durur, arayüzden açılmaz.
- Arapça yalnız `EXPO_PUBLIC_ARABIC=preview` derlemesinde görünür. Normal derlemede Arapça telefon İngilizce açılır. Durum: oyun arayüzü ve bütün bulmacalar + 30 soru (bölüm 1–3). Sayfalar `docs/arabic`, üretim `scripts/build-arabic-batch.ts`.
- Son hak: yalnız 5 doğruda (geçiş 6), tur başına bir kez, bölümün türünde tek soru. Doğruysa 1 yıldız; XP eklemez. Kayıt `GameRecord.rescue`.
- Ödüllü reklam isteğe bağlıdır. Canlı birim `ADMOB_IOS_REWARDED_ID` / `ADMOB_ANDROID_REWARDED_ID` verilmezse veya reklam hazır değilse hak ücretsiz açılır. Gerçek ödüllü reklam cihazda denenmedi.
- Kabul: `scripts/journey-activities-smoke.mts`, `tests/journey-activities.test.ts`.
- Supabase değişmedi. Fiziksel cihaz testi yapılmadı.

## Kolay sorular ve 100 bölüm planı (23 Aralık 2026)

- `docs/easy/questions.txt`: 1.001 yeni kolay soru (TR/EN), 3.000 soruluk bankanın dışında, `reviewStatus: draft`. Yayımlanan bir ID silinmez veya yeniden kullanılmaz; kayıtlı oyunlar ona bağlıdır. `pnpm exec tsx scripts/build-easy-questions.ts` JSON'u üretir; `scripts/check-easy-overlap.ts` bankayla çakışmayı listeler; aynı bilgi `same-as.txt` ile bağlanır.
- `scripts/plan-journey-difficulty.ts` 100 bölümü dizer: 1–50 arasında en az yarısı yeni kolay içerik, zor soru yok; 51'den sonra zor soru 1'den 4'e çıkar.
- Harita kilidi `StageUnlock.tsx`: yalnız bölüm ilk kez geçildiğinde, bir kez oynar.
