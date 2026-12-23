/** Quiz presentation only. Questions, clocks, answer indices and round completion are unchanged. */
export const quizMessages = {
  tr: {
    "quiz.translationPaused":
      "Bu sorunun onaylı çevirisi bulunamadı. Yanıtların korunuyor; görünmeyen soru için sayaç başlatılmadı.",
    "quiz.languageBound":
      "Bu turun soruları {language} olarak devam eder. Yeni dil sonraki turda uygulanır.",
    "quiz.language.tr": "Türkçe",
    "quiz.language.en": "İngilizce",
    "quiz.language.ar": "Arapça",
    "quiz.subtitle": "İslami Bilgi Yarışması",
    "quiz.demo.player": "Yerel Demo · Oyuncu {slot}",
    "quiz.demo": "Yerel demo",
    "quiz.question": "Soru {number} / 10",
    "quiz.answered": "Yanıtlanan sorular",
    "quiz.leave.label": "Yarışmadan ayrıl",
    "quiz.leave.open": "Oyundan çıkış onayını aç",
    "quiz.empty.title": "Yeni bir tura hazır mısın?",
    "quiz.empty.demo":
      "Demo turu şu an açık değil. Maç ekranından devam edebilirsin.",
    "quiz.empty.solo":
      "Aktif yarışma yok. Yeniden açılan uygulamada yalnızca tamamlanmış yarışmalar korunur.",
    "quiz.demo.back": "Demo maça dön",
    "quiz.home": "Ana sayfaya dön",
    "quiz.announce.demo":
      "Yanıtın kilitlendi. Maç sonunda iki skor karşılaştırılacak.",
    "quiz.announce.timeout": "Süre doldu. Soru cevapsız.",
    "quiz.announce.correct": "Doğru cevap!",
    "quiz.announce.wrong": "Yanlış cevap.",
    "quiz.announce.answer":
      "{status} Doğru yanıt: {answer}. Birazdan sonraki soru.",
    "quiz.option.correct": ", doğru cevap",
    "quiz.option.wrong": ", yanlış seçimin",
    "quiz.feedback.demo": "Yanıtın kilitlendi",
    "quiz.feedback.timeout": "Süre doldu · Cevapsız",
    "quiz.feedback.correct": "Harika, doğru cevap!",
    "quiz.feedback.wrong": "Yanlış cevap · Doğru yanıt yeşille gösterildi",
    "quiz.score": "{score} puan",
    "quiz.demo.answers": "{count}/10 yanıt · Demo",
    "quiz.saving": "Sonuç kaydediliyor…",
    "quiz.next": "Birazdan otomatik devam…",
    "quiz.choose": "Cevabını seç",
    "quiz.leave.title": "Turdan ayrılmak istiyor musun?",
    "quiz.leave.demo":
      "Ayrılırsan demo maç iptal edilir. Tek oyunculu kayıtların etkilenmez.",
    "quiz.leave.solo":
      "Bu tur henüz tamamlanmadı. Ayrılırsan bu turdaki yanıtlar ve puanlar kaydedilmez.",
    "quiz.continue": "Oyuna devam et",
    "quiz.leave.confirm": "Turdan ayrıl",
    "quiz.error": "Demo işlemi tamamlanamadı.",
    "quiz.timer.stopped": "Sayaç durdu",
    "quiz.timer.remaining": "Kalan süre {seconds} saniye",
    "quiz.timer.locked": "KİLİTLENDİ",
    "quiz.timer.unit": "sn",
    "quiz.timer.title": "KALAN SÜRE",
  },
  en: {
    "quiz.translationPaused":
      "An approved translation for this question is unavailable. Your answers are retained; the timer has not started for the hidden question.",
    "quiz.languageBound":
      "This round's questions remain in {language}. Your selected language applies to the next round.",
    "quiz.language.tr": "Turkish",
    "quiz.language.en": "English",
    "quiz.language.ar": "Arabic",
    "quiz.subtitle": "Islamic Knowledge Quiz",
    "quiz.demo.player": "Local Demo · Player {slot}",
    "quiz.demo": "Local demo",
    "quiz.question": "Question {number} / 10",
    "quiz.answered": "Questions answered",
    "quiz.leave.label": "Leave quiz",
    "quiz.leave.open": "Open game exit confirmation",
    "quiz.empty.title": "Ready for a new round?",
    "quiz.empty.demo":
      "The demo round is not active. You can continue from the match screen.",
    "quiz.empty.solo":
      "There is no active quiz. Only completed quizzes are kept when the app is reopened.",
    "quiz.demo.back": "Back to demo match",
    "quiz.home": "Return home",
    "quiz.announce.demo":
      "Your answer is locked. Both scores will be compared at the end of the match.",
    "quiz.announce.timeout": "Time is up. The question is unanswered.",
    "quiz.announce.correct": "Correct answer!",
    "quiz.announce.wrong": "Incorrect answer.",
    "quiz.announce.answer":
      "{status} Correct answer: {answer}. The next question will follow shortly.",
    "quiz.option.correct": ", correct answer",
    "quiz.option.wrong": ", your incorrect choice",
    "quiz.feedback.demo": "Your answer is locked",
    "quiz.feedback.timeout": "Time is up · Unanswered",
    "quiz.feedback.correct": "Great, correct answer!",
    "quiz.feedback.wrong":
      "Incorrect answer · The correct answer is shown in green",
    "quiz.score": "{score} points",
    "quiz.demo.answers": "{count}/10 answers · Demo",
    "quiz.saving": "Saving result…",
    "quiz.next": "Continuing automatically shortly…",
    "quiz.choose": "Choose your answer",
    "quiz.leave.title": "Leave this round?",
    "quiz.leave.demo":
      "Leaving cancels the demo match. Your solo records are unaffected.",
    "quiz.leave.solo":
      "This round is not complete. If you leave, its answers and points will not be saved.",
    "quiz.continue": "Continue playing",
    "quiz.leave.confirm": "Leave round",
    "quiz.error": "The demo action could not be completed.",
    "quiz.timer.stopped": "Timer stopped",
    "quiz.timer.remaining": "Time remaining: {seconds} seconds",
    "quiz.timer.locked": "LOCKED",
    "quiz.timer.unit": "sec",
    "quiz.timer.title": "TIME LEFT",
  },
} as const;
