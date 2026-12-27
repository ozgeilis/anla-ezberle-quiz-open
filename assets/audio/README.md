# Anla & Ezberle — özgün ses koleksiyonu

Bu 11 kısa efekt, bu proje için `scripts/generate-game-audio.py` ile sıfırdan sentezlenmiştir. Hazır kayıt, sample, üçüncü taraf beste, Kur’an tilaveti, ezan veya başka dinî ses kullanılmaz. Üretim kaynağı ve SHA-256 özetleri bu depoda tutulur. Bilinen yarışma programlarının sesleri veya melodileri taklit edilmez.

İki uzun parça `scripts/generate-ambient-audio.py` ile üretilir: `ney.mp3` ve `ticking.mp3` (tick.wav, her saniyede bir). `ney.mp3` Hicaz makamında, düyek usulünde özgün bir ezgidir; var olan bir beste içermez. Ney tınısı kayıtlı bir bambu flütten, bendir kayıtlı bir davuldan elde edilir; iki kayıt da Fluid (R3) GM koleksiyonundandır (MIT lisansı, `scripts/fixtures/ney/LICENSE`). 27 Aralık 2026’da sahibinin “kilise müziği gibi” geri bildirimi üzerine yenilendi: sürekli tutulan alt ses ve kubbe yankısı kaldırıldı. Müzik Ayarlar > Ses bölümünden efektlerden ayrı kapatılır; soru ekranlarında kendiliğinden kısılır.

27 Ekim 2026 Samsung A04 geri bildirimi sonrası efektler yeniden üretildi. Elektronik bip yerine kısa, tok, ahşap rezonanslı onaylar; süre sonunda yumuşak düşük tonlu vuruşlar kullanılır. 120 ms saat tıkı mekanik çift darbe içerir. Önceki düşük seviyeli tik dosyası ve tik için ek ses kısması kaldırıldı; kayıtlı ses tercihi değişmez. Mono 24 kHz PCM16 WAV, toplam 331.204 bayt; efektler 0,08–1,55 saniye arasıdır. `manifest.json` süre, tepe, RMS ve içerik özetlerini içerir. Tepe seviyesi en fazla 0,56; tik 0,50. Teknik ölçümler Android hoparlöründe duyulabilirlik veya öznel dinleme kabulünün yerine geçmez.

27 Aralık 2026’da sahibinin isteğiyle doğru ve yanlış sesleri yenilendi. `wrong.wav` “hayır, bu değil” der gibi iki heceli bir “ı-ıh”tır: gırtlak ve ağız boşluğu matematiksel olarak sentezlenir, hiç kimsenin sesi veya kaydı değildir. `correct.wav` hızla yükselen dört kanun teli ve küçük bir çıngıraktır; o da kayıt içermez.

| Dosya         | Olay                                                                 |
| ------------- | -------------------------------------------------------------------- |
| tap.wav       | Hafif düğme tıklaması                                                |
| select.wav    | Kategori/seçenek seçimi veya sonucu henüz açıklanmayan sunucu yanıtı |
| correct.wav   | Kabul edilmiş ve doğruluğu açıklanmış yanıt                          |
| wrong.wav     | Kabul edilmiş ve yanlışlığı açıklanmış yanıt                         |
| next.wav      | Gerçek soru geçişi                                                   |
| timeout.wav   | Sunucunun açıkladığı cevapsız süre sonu                              |
| completed.wav | Yarışma bitişi                                                       |
| perfect.wav   | Açıklanmış tam doğru sonuç                                           |
| badge.wav     | Yeni rozet grubu                                                     |
| levelUp.wav   | Gerçek seviye artışı                                                 |
| tick.wav      | 10 saniyelik soru süresi, efektlerle aynı sessiz/ses düzeyi tercihi  |
