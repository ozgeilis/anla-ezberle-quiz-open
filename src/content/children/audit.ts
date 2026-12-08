import {
  childTopics,
  childQuestionPlayable,
  type ChildQuestion,
} from "./model";
export function auditChildQuestions(questions: readonly ChildQuestion[]) {
  const errors: string[] = [];
  const ids = new Set<string>(),
    stems = { tr: new Set<string>(), en: new Set<string>() };
  const normal = (s: string) =>
    s
      .toLocaleLowerCase("tr")
      .replace(/[\p{P}\p{S}\s]+/gu, " ")
      .trim();
  for (const q of questions) {
    if (!/^kids-\d{4}$/.test(q.id) || ids.has(q.id))
      errors.push(`${q.id}: invalid/duplicate ID`);
    ids.add(q.id);
    if (
      q.optionIds.join(",") !== "o1,o2,o3,o4" ||
      q.optionIds[q.correct] !== q.correctOptionId
    )
      errors.push(`${q.id}: option identity drift`);
    if (
      !childTopics.includes(q.topic) ||
      !Number.isInteger(q.correct) ||
      q.correct < 0 ||
      q.correct > 3
    )
      errors.push(`${q.id}: invalid category/answer`);
    for (const lang of ["tr", "en"] as const) {
      const text = q.text[lang];
      if (
        !text?.question.trim() ||
        !text.explanation.trim() ||
        text.options.length !== 4 ||
        new Set(text.options.map(normal)).size !== 4 ||
        text.options.some((o) => !o.trim())
      )
        errors.push(`${q.id}: incomplete ${lang}`);
      const key = normal(text.question);
      if (stems[lang].has(key)) errors.push(`${q.id}: duplicate ${lang} stem`);
      stems[lang].add(key);
    }
    if (
      !q.sources.length ||
      q.sources.some((s) => !s.url.startsWith("https://") || !s.locator.trim())
    )
      errors.push(`${q.id}: missing reference`);
    if (q.review.independentExpert !== false)
      errors.push(`${q.id}: unsupported expert claim`);
  }
  return {
    errors,
    authored: questions.length,
    playable: questions.filter(childQuestionPlayable).length,
    target: 1000,
    releaseReady:
      questions.length === 1000 &&
      questions.every(childQuestionPlayable) &&
      errors.length === 0,
  };
}
