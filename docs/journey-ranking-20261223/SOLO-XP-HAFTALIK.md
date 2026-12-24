# Tek oyunculu XP ve haftalık sıralama (24 Aralık 2026)

Sahip kararı: hesaplı oyuncuların bütün XP'si sıralamaya sayılır; "Bu Hafta" listesi her pazartesi 00.00'da (İstanbul) sıfırlanır.

- XP'yi telefon bildirir, sunucu doğrulayamaz; yalnızca sınırlar: tur başına 100, günde 5.000, ilk eşitlemeden önceki turlar için toplam 20.000 XP.
- Gönderilen: tur kimliği, XP, bitiş zamanı. Soru ve yanıt gönderilmez. Aynı tur ikinci kez veya ikinci hesaba sayılmaz.
- Eski uygulama sürümleri aynı uçları kullanmayı sürdürür; `period` verilmezse eski davranış geçerlidir.

## Canlıya alma sırası

24 Aralık 2026: 1–3 sahip onayıyla uygulandı (PR #41, `online-duel` sürüm 27). 4 bekliyor.

1. `/privacy` metni (main üzerinden).
2. `20261224071727_solo_xp_weekly_ranking.sql`; kaynak özeti uyuşmazsa kendiliğinden durur.
3. `online-duel` işlevi.
4. Uygulamanın yeni sürümü.

Durdurmak için `online-duel` işlevinden `solo_sync` satırı çıkarılır. Eski puana dönmek için `leaderboard_projection.solo_xp` ve `solo_games` sıfırlanır; diğer kaynaklar değişmez.
