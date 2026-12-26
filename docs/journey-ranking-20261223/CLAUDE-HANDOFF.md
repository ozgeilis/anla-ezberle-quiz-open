# Claude / sonraki oturum için devam

Amaç: onaylanan canlı, yetişkinlere uygun İslami Quiz UI + 100 aşamalı yolculuk + çalışan gerçek global sıralama.
Çalışma dalı `feat/journey-ranking-20261223`; worktree `/Users/ozge/.codex/worktrees/journey-ranking-20261223/anla-ezberle-quiz-open`.
Taban `b78a175`, açık PR #37'nin dalı `feat/premium-kids-20261206`. Main'i kendiliğinden değiştirme.

Önce bu klasördeki README ve AGENTS.md'yi, git status/log'u, yeni PR CI sonuçlarını oku.
Hazır manifesti, 3.000 soruyu veya İngilizce çevirileri yeniden üretme.
Kaynakta JourneyScreen / JourneySummary / JourneyResult gerçek RN ekranlarıdır; önceki mockup PNG'leri arayüz değildir.
İki tema zorunlu: açık beyaz/lavanta/turkuaz, koyu gece mavisi/turkuaz. Sistem ve kayıtlı tercih korunur.
Mevcut logo deseni korunarak açık turkuaz kaynak/export eklendi; tek config kaynağını kullan.

Sıralama için canlı doğru proje `mqyuihiobkomjfipxehj` Frankfurt. Salt okunur kontrolde enabled=true, eligible global=0; skor projeksiyonu sağlam.
Kullanıcı tüm kullanıcılarda katılım ve genel görünürlük varsayılan açık istedi.
Migration 23 Aralık 2026’da sahibinin onayıyla canlıya uygulandı (sürüm 20261223155453); mevcut flag'leri özel yedekle açar, sonraki açık kullanıcı seçimleri rollback'te korunur.
Kullanıcıların avatar kullanması e-posta veya diğer özel alanların yayınlanmasına izin vermez; mevcut dar DTO, verified game/account/username ve RLS kapıları korunur.
Global XP yalnız doğrulanmış çevrimiçi oyundan gelir; yerel yolculuk XP'sini istemciden güvenilir sunucu skoruna dönüştürme.

Testleri gereksiz tekrarlatma; CI hata/son değişiklik gerekçesine göre çalıştır.
Fiziksel kabul yapılmadıysa başarılı deme. Parola/kod/link isteme.
Main, canlı Supabase, production imzası, upload ve manuel yayın kapılarını aşma. Yeni native paket üretme.
Çocuk bölümü mevcut mağaza güncellemesinden ertelendi; yeni yaş/reklam sistemi ekleme.
Reklam sıklığı iki turda bir, sonuçtan önce; eski yeniden yükleme korumasını koru.
