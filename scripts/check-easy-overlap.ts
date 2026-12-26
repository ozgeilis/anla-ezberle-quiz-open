// Lists easy questions whose fact already exists in the 3,000-question bank.
import easy from "../src/content/easy/easy-v1.json";
import { questions } from "../src/content/questions";
const stop = new Set(
  "hangi hangisidir kimdir nedir denir verilir hangisi olan için bir ile veya kaç adı neye peygamber peygamberin sûre sûresi suresi kur'an kur'an'da ayet göre olarak".split(
    " ",
  ),
);
const fold = (s: string) =>
  s
    .toLocaleLowerCase("tr")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[‘ʿʾ]/g, "")
    .replace(/[’']/g, " ")
    .replace(/[^\p{L}\d ]/gu, " ");
const words = (s: string) =>
  new Set(
    fold(s)
      .split(/\s+/)
      .filter((w) => w.length > 2 && !stop.has(w))
      .map((w) => w.slice(0, 5)),
  );
const bank = questions.map((q) => ({
  q,
  a: fold(q.options.find((o) => o.id === q.correctOptionId)!.text)
    .replace(/^hz /, "")
    .trim(),
  w: words(q.question),
}));
for (const e of easy) {
  const a = fold(e.tr[2 + e.correct]!)
      .replace(/^hz +/, "")
      .trim(),
    w = words(e.tr[0]!);
  const hits = bank
    .filter((b) => b.a === a || b.a.includes(a) || a.includes(b.a))
    .map((b) => ({
      b,
      n: [...w].filter((x) => b.w.has(x)).length / Math.min(w.size, b.w.size),
    }))
    .filter((h) => h.n >= 0.34)
    .sort((x, y) => y.n - x.n);
  if (hits[0])
    console.log(
      `${e.id} ${hits[0].n.toFixed(2)} ${e.tr[0]} [${a}] <> ${hits[0].b.q.id} ${hits[0].b.q.question}`,
    );
  // The same fact asked the other way round.
  if (a.length > 3)
    for (const b of bank)
      if (
        b.a.length > 3 &&
        fold(e.tr[0]!).includes(b.a.slice(0, 7)) &&
        fold(b.q.question).includes(a.slice(0, 7)) &&
        b.q.question.length < 110
      )
        console.log(
          `${e.id} REV ${e.tr[0]} [${a}] <> ${b.q.id} ${b.q.question} [${b.a}]`,
        );
}

// Two easy questions about one fact.
const own = easy.map((e) => ({
  e,
  a: fold(e.tr[2 + e.correct]!).trim(),
  w: words(e.tr[0]!),
}));
own.forEach((x, i) =>
  own.slice(i + 1).forEach((y) => {
    const n =
      [...x.w].filter((k) => y.w.has(k)).length / Math.min(x.w.size, y.w.size);
    if (x.a === y.a && n >= 0.34)
      console.log(
        `${y.e.id} SELF ${y.e.tr[0]} [${y.a}] <> ${x.e.id} ${x.e.tr[0]}`,
      );
  }),
);
