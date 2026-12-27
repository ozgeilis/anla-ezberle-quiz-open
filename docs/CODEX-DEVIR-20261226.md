# Codex devir talimatı — 26 Aralık 2026

> **Güncelleme, 26 Aralık 2026 19.05:** Kullanıcının onayıyla migration canlıya kuruldu (`20261226160336`), işlevler
> denenen kaynakla özet eşleşmesiyle doğrulandı ve `enabled=true` yapıldı. Ek görev hedefi 6 doğru oldu.
> Dal 19.20'de PR #42 ile `main`'e birleştirildi. Gerçek iki cihazlı oda, Realtime ve kare kod denemesi henüz yapılmadı.

Dal: `fix/journey-ui-polish-20261223` (yalnız bu dalda çalış). Önce `AGENTS.md` ve bu dosyayı oku.
Kullanıcı Türkçe konuşur; kısa ve sade Türkçe yanıt ver.

## Kullanıcının koyduğu kurallar

- `main` birleştirmesi, canlı Supabase değişikliği, mağazaya yükleme/inceleme: kullanıcının açık onayı olmadan yapılmaz.
- Parola, token, servis anahtarı, `.env`, `*.private.*` veya kullanıcı dökümü açılmaz, istenmez, Git'e konmaz.
- İşler verilen sırayla, atlanmadan yapılır. Değişen ekranların görüntüsü kullanıcıya gönderilir.
- Her şey gerçekten test edilir; yapılmamış cihaz testi yapılmış gibi yazılmaz.
- Arayüzde "aşama" değil "bölüm". Gereksiz bilgi yazısı eklenmez. Turkuaz logo kalır.
- Reklam düğmesinde yalnız "Reklam İzle" yazar. Geçiş reklamı 3 turda bir; son hak iki ödüllü reklam.
- Uygulamada "Kahoot" adı kullanılmaz; sahte oyuncu veya skor konmaz.
- Arapça beklemede, çocuk bölümü ertelendi. `ez-`, `pz-`, `nq-` soru kimlikleri değişmez.
- Prettier yalnız dokunulan dosyalarda; `src/content/` topluca biçimlendirilmez.

## Bu gönderimde ne var

Kullanıcının istekleri: Bilgi Meclisi için önerilen yedi özelliğin hepsi, canlı renkler ve sağlam sunucu;
bulmacada harf ipucu, iki yanlış şıkkı silme ve ek günlük görev için ödüllü reklam;
iPhone 11'e aktarma ve GitHub'a push.

### Bilgi Meclisi (kod yazıldı)

- Ortak ekran (TV/tablet), telefonda dört renkli düğme, kod/kare ile hesapsız katılım, hız ve seri puanı,
  ara sıralama, kürsü, 2–4 takım, altı hazır konu, kendi sorularını yazma, 30 kişiye kadar.
- Ekranlar `src/features/meclis/`, kurallar `src/domain/meclis/`, konular `src/content/meclis.ts`,
  renkler `src/theme/meclis.ts`, metinler `src/localization/meclis-messages.ts`, rota `src/app/meclis.tsx`.
  Girişler: ana sayfa kartı ve `/live`.
- Sunucu: `supabase/migrations/20261226160000_bilgi_meclisi.sql`. **Canlıya uygulanmadı.**
  Tek RPC `meclis_command`; `quiz_private.meclis_config.enabled` kapalı başlar.
  Kurucu doğrulanmış hesap ister; misafirin yalnız belirteç özeti saklanır. Meclis XP vermez.

### Ödüllü reklamlar (kod yazıldı)

- `HintCard.tsx`: soruda iki yanlışı siler veya harf açar; tur başına en çok 2. Reklam sırasında soru süresi durur.
- `ExtraQuest.tsx`: günlük ek görev, 6 doğru, +50 XP. Sunucuya `quest-(gün+50000)` diye gider;
  yürürlükteki sunucu kuralına uyar, yeni sunucu değişikliği istemez.
- Reklam hazır değilse kart görünmez; oyun kilitlenmez.

## Yapılan denemeler

- `tests/sql/meclis.sql` yerel PostgreSQL'de geçti. Yük denemesi (`scripts/meclis-load.mjs`): 30 oyuncu, 498 çağrı, ortanca 5 ms.
- Hazır konulardaki 1951 sorunun hepsi sunucunun soru denetiminden geçti.
- `scripts/meclis-smoke.mjs`: 1 ortak ekran + 3 telefon + oynayan kurucu, gerçek SQL ile uçtan uca geçti.
  Canlı bildirim (realtime) bu denemede kapalıydı; yalnız düzenli sorgulama yolu denendi.
- Ödüllü reklamlar tarayıcıda sahte reklamla denendi: seçenek silme, harf açma, süre durması, ek görev turu.
- TypeScript temiz. Son tam testte 643 testin 642'si geçti.

## Bitmeyenler — bu sırayla

1. **Kalan test hatası:** `tests/localization.test.ts` (yaklaşık satır 552), gizlilik metni testi.
   `privacy.updated` İngilizce beklentisi "26 December 2026" olmalı. `privacy.ads.iosPolicy` cümlesi bilerek değişti
   (ipucu reklamı soru sırasında açılabilir); test eski SHA'yı bekliyor. Oradaki `.replace(...)` örneği gibi
   yeni cümleyi eskiye çevirerek karşılaştır; eski özeti değiştirme.
2. **Son tekrar:** Web çıktısı alındıktan sonra Meclis, `journey-activities-smoke.mts` ve `journey-smoke.mjs`
   denemeleri yeniden başlatıldı ama yarıda durduruldu; sonuç yok. Tam test, `tsc`, eslint ile birlikte tekrar çalıştır.
   Eski ve bizden önce de kalan denemeler: `audio-smoke`, `quick-play-smoke`, `settings-account-smoke`.
3. **Ekran görüntüleri:** Kullanıcıya henüz gönderilmedi. Meclis denemesi bunları `artifacts/meclis-ui/` içine yazar
   (Git dışı). Ana sayfa, ipucu ve ek görev görüntüleri reklam gerektirdiği için ayrıca çekilmeli.
4. **iPhone 11'e aktarma:** Yapılmadı. Kullanıcının Mac'inde bu daldan yeni yerel derleme gerekir;
   `expo-keep-awake` yeni bir yerel modüldür, eski derleme yetmez.
   Telefonda dene: sesler, art arda iki reklam, ipucu ve ek görev reklamı, karekod.
   Sunucu adımı onaylanmadan Meclis telefonda açılsa da oda kurulamaz.
5. **Onay bekleyen canlı adımlar:** (a) migration'ı canlıya uygulama, (b) `meclis_config.enabled=true`,
   (c) web sürümünü yayımlama (karekod `https://anla-ezberle-quiz.vercel.app/meclis?code=…` açar),
   (d) yeni mağaza sürümü. Hiçbiri için henüz onay alınmadı.
6. Canlıdan sonra gerçek realtime bağlantısını iki cihazla dene.
7. Mağaza gizlilik yanıtlarına misafir takma adı, oda cevapları ve ipucu reklamını ekle.
   Diğer mağaza notları: `store/surum-20261223/MAGAZA-HAZIRLIK.md`.

## Çalıştırma

```sh
pnpm install
npx tsc --noEmit
npx eslint src scripts tests
pnpm exec tsx --test tests/*.test.ts
```

Tarayıcı denemesi için web çıktısı sahte sunucu adresiyle alınır ve `dist` 8117'de, bilinmeyen yollar
`index.html`'e düşecek biçimde sunulur:

```sh
export EXPO_PUBLIC_SUPABASE_URL=http://127.0.0.1:55431
export EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_ci_fixture_not_real
pnpm export:web
```

`RUNNER_TEMP/visual-node` içine `playwright` ve `pg` kurulur. `MECLIS_PG`, bütün migration'ların uygulandığı
**yerel** veritabanını gösterir (ör. `supabase start`); betikler yerel olmayan adresi reddeder.

```sh
SETTINGS_ORIGIN=http://127.0.0.1:8117 node scripts/meclis-smoke.mjs
node scripts/meclis-load.mjs
```

SQL kural testi `.github/workflows/leaderboard.yml` içine eklendi; GitHub'da henüz çalıştığı görülmedi.
