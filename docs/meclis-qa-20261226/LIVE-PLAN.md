# Bilgi Meclisi — uygulanmamış canlı geçiş planı

> **Güncelleme, 26 Aralık 2026 19.05:** Kullanıcının onayıyla migration canlıya kuruldu (`20261226160336`), işlevler
> denenen kaynakla özet eşleşmesiyle doğrulandı ve `enabled=true` yapıldı. Ek görev hedefi 6 doğru oldu.
> Gerçek iki cihazlı oda, Realtime ve kare kod denemesi henüz yapılmadı.

Bu belge onay isteğine hazırlanmış plandır; uygulama yetkisi değildir.
Hedef yalnız İslami Quiz Frankfurt projesi `mqyuihiobkomjfipxehj`.

## Değiştirilecek kaynak

`supabase/migrations/20261226160000_bilgi_meclisi.sql`

SHA-256:
`38cf84a984b5124874899e543127ffbdae3b06ded482fce01fca18d3aeb3bbe5`

Yeni Meclis tabloları, kısıtlar, güvenli RPC, tetikleyici ve saatlik cleanup.
Migration varsayılan `enabled=false` ile başlar. Eski oyun/XP/sıralama
tablolarını taşımaz, Meclis XP vermez. Auth/RLS'nin mevcut kuralları, başka
uygulama ve kanallar, imzalama ve mağazalar kapsam dışıdır.

## Sıra

1. Aynı hash, beklenen migration geçmişi, PostgreSQL locale/extension'ları,
   `auth.uid`, `realtime.send`, `cron.schedule`, mevcut RLS/izinler doğrulanır.
   Gerçek Supabase CI kabulü sonuçlanmadan canlı adım başlatılmaz.
2. Ayrı kullanıcı onayıyla migration tek transaction'da uygulanır. Kilit ve
   statement süreleri migration içinde sınırlandırılmıştır. Bayrak kapalı kalır.
3. Yeni şemada RLS/FORCE RLS ve tüm helper izinleri, anon/authenticated RPC
   yetkisi, bayrak kapalıyken `MECLIS_NOT_READY`, cron işi ve Realtime değişim
   bildirimi salt okunur kontrollerle doğrulanır. Kullanıcı/XP kayıtlarıyla
   ilgili migration dışı sorgu/yazma yapılmaz.
4. Ayrı web/main yayın onayıyla `/meclis?code=…` rotasını içeren aynı kaynak
   yayımlanır. Eski web/uygulama akışları korunur. QR'nin yalnız PNG'de
   görünmesi yeterli değildir; gerçek kamera, bağlantı ve oda katılımı gerekir.
5. Etkinleştirme için ayrıca onayla yalnız aşağıdaki bayrak açılır:

```sql
BEGIN;
SET LOCAL lock_timeout = '5s';
UPDATE quiz_private.meclis_config SET enabled = true WHERE singleton;
COMMIT;
```

6. Kullanıcının test hesabıyla bir oda ve iki cihaz: katılım, 30 kişi sınırı,
   Realtime aboneliğinin gerçekten bağlanması/bildirim alması, anlık sayılar,
   doğru cevabın zamanından önce sızmaması, kopma/yeniden bağlanma, ara
   sıralama ve kürsü. Realtime kapatıldığında polling fallback ayrı raporlanır.
7. Saatlik `anla-meclis-cleanup` işinin aktif olduğu ve örnek oda verilerinin
   belirtilen saklama süresinde temizlendiği doğrulanır. Test hesabı/oyunu
   kullanımı ayrıca yetkilendirilir; işletim hesabı kendiliğinden kullanılmaz.
8. Bundan sonra mağaza gizlilik formu ve yeni sürüm gönderimi ayrı onayla.

## Geri dönüş

En küçük güvenli geri dönüş yalnız bayrağı kapatmaktır:

```sql
BEGIN;
SET LOCAL lock_timeout = '5s';
UPDATE quiz_private.meclis_config SET enabled = false WHERE singleton;
COMMIT;
```

Yeni Meclis komutları durur; eski oyunlar/XP değişmez. Bu global kill switch
mevcut Meclis odalarını da durdurur; bakım mesajı beklenir. Tablolar veya
oyuncu kayıtları acil geri dönüşte silinmez. Cleanup açık tutulur. Web,
önceki doğrulanmış yayına döndürülür. Tam şema kaldırma, başka nesneleri
`CASCADE` ile silme veya cron kapatma bu planın onay kapsamına dahil değildir.

## Açık sınırlar

- Yerel PostgreSQL testi gerçek Realtime/Auth/cron kabulü değildir.
- Yeni native QA kurulumu canlı migration/etkinleştirme yetkisi vermez.
- Meclis canlıya açılmadan QR ile tam oda kabulü tamamlanamaz.
- Bu dosyadaki SQL henüz canlıda çalıştırılmadı.
