import {
  journeyStage,
  JOURNEY_VERSION,
  type JourneyRef,
} from "../journey/catalog";
import { journeyProgress } from "../journey/progress";
import type { JourneyRescue } from "../journey/rescue";
import {
  CURRENT_TIMING_VERSION,
  questionLimitMs,
  type TimingVersion,
} from "./question-clock";
import {
  DifficultyCounts,
  GameStage,
  isGameStage,
  stageDefinition,
} from "./stages";
import { selectionConceptKeys } from "./concepts";
import { quickPlayMix, type QuickPlayMix } from "./quick-play";
import { isEasyQuestion } from "../../content/easy";
import { rewardSummary } from "../scoring/rewards";
import {
  recentlyUnseenPool,
  seenQuestions,
  unseenQuestionPool,
} from "./history";
import { activityPool, freshJourneyQuestions } from "../journey/fresh";
import { freeActivities, type FreeActivity } from "../journey/activities";
import { playBank, stageBank } from "../../content/play";
import type { Language } from "../../localization/language";
import { puzzles } from "../../content/puzzles";
import {
  PLAY_CATEGORY_VERSION,
  type PlayCategoryVersion,
  categoryPool,
  isPlayCategory,
  type PlayCategoryId,
} from "./play-categories";
import {
  BANK_VERSION,
  CategoryId,
  Difficulty,
  Question,
  ContentChannel,
  categories,
} from "../../content/questions";

import { gameQuestion, GameContent } from "../../content/questions/registry";
import type { LearningTopicId } from "../../content/questions/learning-topics-v1";
import {
  isLearningTopic,
  learningTopicPool,
  LEARNING_TOPIC_VERSION,
  type LearningTopicVersion,
} from "./learning";

export type Mode = "mixed" | "focus" | "daily";
export interface Answer {
  questionId: string;
  option: number;
  at: number;
  timedOut?: true;
  openedAt?: number;
}
export interface Session extends GameContent {
  journey?: JourneyRef;
  /** A round of one activity, open to the whole bank. */
  activity?: FreeActivity;
  /** Today's extra quest, opened with an ad. */
  extraQuest?: true;
  quickPlay?: true;
  timingVersion?: TimingVersion;
  questionOpenedAt?: number;
  playCategory?: PlayCategoryId;
  playCategoryVersion?: PlayCategoryVersion;
  replay?: true;
  rewardVersion?: 1;
  id: string;
  mode: Mode;
  focus?: CategoryId;
  difficulty?: Difficulty;
  stage?: GameStage;
  learningTopic?: LearningTopicId;
  learningTopicVersion?: LearningTopicVersion;
  dailyKey?: string;
  questionIds: string[];
  startedAt: number;
  cursor: number;
  answers: Answer[];
}
export interface GameRecord extends Omit<
  Session,
  "cursor" | "questionOpenedAt"
> {
  completedAt: number;
  /** Optional last question of a narrowly missed journey stage. Never adds XP. */
  rescue?: JourneyRescue;
}
export function shuffle<T>(items: readonly T[], random = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}
export function dateKey(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Istanbul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}
function seeded(key: string) {
  let seed = [...key].reduce(
    (n, ch) => (Math.imul(n, 31) + ch.charCodeAt(0)) | 0,
    7,
  );
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
    return (seed >>> 0) / 4294967296;
  };
}
export { selectionConceptKeys } from "./concepts";
// Hedefler: karma 3/3/2/2, odak 5 + diğer kategorilerden 2/2/1.
// Önce son turda görülmeyenler, sonra görülenler; eşit öncelikler karıştırılır.
export function selectQuestions(
  pool: readonly Question[],
  mode: Mode,
  focus: CategoryId | undefined,
  recentIds: readonly string[] = [],
  random = Math.random,
): Question[] {
  if (mode === "focus" && !focus)
    throw new Error("Odaklı tur için kategori seçilmelidir.");
  const recent = new Set(recentIds);
  const recentConcepts = new Set(
    pool.filter((q) => recent.has(q.id)).flatMap(selectionConceptKeys),
  );
  const priority = (q: Question) =>
    recent.has(q.id)
      ? 2
      : selectionConceptKeys(q).some((key) => recentConcepts.has(key))
        ? 1
        : 0;
  const categoryOrder = shuffle(
    categories.map((c) => c.id),
    random,
  );
  const targets =
    mode === "focus"
      ? [
          { id: focus!, count: 5 },
          ...categoryOrder
            .filter((id) => id !== focus)
            .map((id, i) => ({ id, count: i < 2 ? 2 : 1 })),
        ]
      : categoryOrder.map((id, i) => ({ id, count: i < 2 ? 3 : 2 }));
  const selected: Question[] = [];
  const usedIds = new Set<string>();
  const groups = new Set<string>();
  for (const { id, count } of targets) {
    const candidates = shuffle(
      pool.filter((q) => q.categoryId === id),
      random,
    ).sort((a, b) => priority(a) - priority(b));
    let picked = 0;
    for (const q of candidates) {
      const keys = selectionConceptKeys(q);
      if (usedIds.has(q.id) || keys.some((key) => groups.has(key))) continue;
      selected.push(q);
      usedIds.add(q.id);
      for (const key of keys) groups.add(key);
      if (++picked === count) break;
    }
    if (picked < count)
      throw new Error(
        `${categories.find((c) => c.id === id)!.title} kategorisinde bu tur için yeterli bağımsız, oynanabilir soru yok. Başka bir kategori deneyebilirsin.`,
      );
  }
  return shuffle(selected, random);
}
// Find pairwise-independent questions without changing the bank, random
// state, session sequence or player history. Greedy alone can wrongly reject a
// valid pool when an early question conflicts with two otherwise valid ones.
export function independentQuestions(
  candidates: readonly Question[],
  quotas?: DifficultyCounts,
  size = 10,
): Question[] | null {
  if (
    !Number.isInteger(size) ||
    size < 1 ||
    size > 15 ||
    (quotas && Object.values(quotas).reduce((a, b) => a + b, 0) !== size)
  )
    return null;
  const entries = candidates.map((question) => ({
    question,
    keys: new Set([`id:${question.id}`, ...selectionConceptKeys(question)]),
  }));
  type Entry = (typeof entries)[number];
  const overlaps = (a: Entry, b: Entry) =>
    [...a.keys].some((key) => b.keys.has(key));
  // Partition remaining candidates into cliques sharing a conflict key.
  // At most one can be chosen per clique; this is a safe upper bound, never
  // a claim that different cliques are necessarily compatible.
  const upperBound = (remaining: readonly Entry[], needed: number) => {
    let rest = [...remaining];
    let groups = 0;
    while (rest.length && groups < needed) {
      const counts = new Map<string, number>();
      for (const entry of rest)
        for (const key of entry.keys)
          counts.set(key, (counts.get(key) ?? 0) + 1);
      let largest = "",
        count = 0;
      for (const [key, size] of counts)
        if (size > count) {
          largest = key;
          count = size;
        }
      rest = rest.filter((entry) => !entry.keys.has(largest));
      groups++;
    }
    return groups;
  };
  const search = (
    remaining: readonly Entry[],
    needed: number,
    counts?: DifficultyCounts,
  ): Entry[] | null => {
    if (!needed) return [];
    if (remaining.length < needed) return null;
    if (
      counts &&
      (["easy", "medium", "hard"] as const).some(
        (d) =>
          upperBound(
            remaining.filter((e) => e.question.difficulty === d),
            counts[d],
          ) < counts[d],
      )
    )
      return null;
    // Preserve preferred/recent ordering in the common case without a search.
    const greedy: Entry[] = [];
    const greedyCounts = { easy: 0, medium: 0, hard: 0 };
    for (const entry of remaining) {
      if (
        counts &&
        greedyCounts[entry.question.difficulty] >=
          counts[entry.question.difficulty]
      )
        continue;
      if (greedy.every((chosen) => !overlaps(chosen, entry))) {
        greedy.push(entry);
        greedyCounts[entry.question.difficulty]++;
      }
      if (greedy.length === needed) return greedy;
    }
    if (upperBound(remaining, needed) < needed) return null;
    for (let i = 0; i <= remaining.length - needed; i++) {
      const first = remaining[i]!;
      if (counts && !counts[first.question.difficulty]) continue;
      const tail = remaining
        .slice(i + 1)
        .filter((entry) => !overlaps(first, entry));
      const nextCounts = counts
        ? {
            ...counts,
            [first.question.difficulty]: counts[first.question.difficulty] - 1,
          }
        : undefined;
      const found = search(tail, needed - 1, nextCounts);
      if (found) return [first, ...found];
    }
    return null;
  };
  return search(entries, size, quotas)?.map((entry) => entry.question) ?? null;
}

function difficultyPool(
  pool: readonly Question[],
  difficulty: Difficulty,
  category?: CategoryId,
) {
  return pool.filter(
    (q) =>
      q.difficulty === difficulty && (!category || q.categoryId === category),
  );
}

// The preparation screen and the real selector use this same exact constraint
// solver. Feasibility does not consume RNG or create/modify a session.
export function assessDifficultyRound(
  pool: readonly Question[],
  difficulty: Difficulty,
  category?: CategoryId,
) {
  const eligible = difficultyPool(pool, difficulty, category);
  return {
    eligibleCount: eligible.length,
    canStart: independentQuestions(eligible) !== null,
  };
}

// Reuse the existing independent-question solver. Four category witnesses keep
// quick play mixed while the remaining six slots satisfy the same level quota.
// Search alternative witnesses rather than greedily rejecting a valid pool.
export function selectQuickPlayQuestions(
  pool: readonly Question[],
  counts: DifficultyCounts,
  recentIds: readonly string[] = [],
  random = Math.random,
): Question[] {
  if (
    Object.values(counts).some((n) => !Number.isSafeInteger(n) || n < 0) ||
    counts.easy + counts.medium + counts.hard !== 10
  )
    throw new Error(
      "Hemen Oyna için 10 soruluk geçerli zorluk dağılımı gerekir.",
    );
  const recent = new Set(recentIds);
  const candidates = shuffle(pool, random).sort(
    (a, b) => Number(recent.has(a.id)) - Number(recent.has(b.id)),
  );
  const order = shuffle(
    categories.map((c) => c.id),
    random,
  ).sort(
    (a, b) =>
      candidates.filter((q) => q.categoryId === a && counts[q.difficulty] > 0)
        .length -
      candidates.filter((q) => q.categoryId === b && counts[q.difficulty] > 0)
        .length,
  );
  const search = (
    remaining: readonly Question[],
    quota: DifficultyCounts,
    categoryIndex: number,
  ): Question[] | null => {
    if (categoryIndex === order.length)
      return independentQuestions(remaining, quota, 6);
    if (
      (["easy", "medium", "hard"] as const).some(
        (d) => remaining.filter((q) => q.difficulty === d).length < quota[d],
      ) ||
      order
        .slice(categoryIndex)
        .some(
          (id) =>
            !remaining.some(
              (q) => q.categoryId === id && quota[q.difficulty] > 0,
            ),
        )
    )
      return null;
    for (const q of remaining) {
      if (q.categoryId !== order[categoryIndex] || quota[q.difficulty] === 0)
        continue;
      const used = new Set(selectionConceptKeys(q));
      const tail = remaining.filter(
        (next) =>
          next.id !== q.id &&
          !selectionConceptKeys(next).some((key) => used.has(key)),
      );
      const found = search(
        tail,
        { ...quota, [q.difficulty]: quota[q.difficulty] - 1 },
        categoryIndex + 1,
      );
      if (found) return [q, ...found];
    }
    return null;
  };
  const result = search(candidates, counts, 0);
  if (!result)
    throw new Error(
      "Bu seviyede dört kategoriden yeterli bağımsız yeni soru yok. Kategori ve zorluk seçerek devam edebilirsin.",
    );
  const rank = { easy: 0, medium: 1, hard: 2 };
  return shuffle(result, random).sort(
    (a, b) => rank[a.difficulty] - rank[b.difficulty],
  );
}

/** A verse number or a long text cannot be weighed up in twenty seconds. */
const plain = (q: Question) =>
  q.question.length <= 90 &&
  !/\d+\/\d+/.test(q.question) &&
  q.options.every((o) => o.text.length <= 32);

/**
 * Everyday questions first claim their places; the rest prefers questions that
 * read quickly. Both spread over the subjects and never repeat a fact. When a
 * nearly finished bank cannot fill this exactly, the strict selector decides.
 */
export function selectQuickPlayMix(
  pool: readonly Question[],
  mix: QuickPlayMix,
  recentIds: readonly string[] = [],
  random = Math.random,
): Question[] {
  const recent = new Set(recentIds),
    used = new Set<string>(),
    chosen: Question[] = [];
  const mixed = shuffle(pool, random);
  const draw = (size: number, fits: (q: Question) => boolean) => {
    const eligible = mixed.filter(fits);
    for (let n = 0; n < size; n++) {
      const cost = (q: Question) =>
        chosen.filter((c) => c.categoryId === q.categoryId).length +
        (plain(q) ? 0 : 20) +
        (recent.has(q.id) ? 100 : 0);
      let best: Question | undefined,
        lowest = Infinity;
      for (const q of eligible) {
        const price = cost(q);
        if (
          price < lowest &&
          !selectionConceptKeys(q).some((key) => used.has(key))
        ) {
          best = q;
          lowest = price;
        }
      }
      if (!best) return;
      chosen.push(best);
      for (const key of selectionConceptKeys(best)) used.add(key);
    }
  };
  draw(mix.everyday, (q) => isEasyQuestion(q.id));
  const everyday = chosen.length;
  // Out of new everyday questions: ordinary easy ones take their places.
  draw(
    mix.easy + mix.everyday - everyday,
    (q) => q.difficulty === "easy" && !isEasyQuestion(q.id),
  );
  draw(mix.medium, (q) => q.difficulty === "medium");
  draw(mix.hard, (q) => q.difficulty === "hard");
  if (
    chosen.length !== 10 ||
    new Set(chosen.map((q) => q.categoryId)).size !== categories.length
  )
    return selectQuickPlayQuestions(
      pool,
      {
        easy: mix.everyday + mix.easy,
        medium: mix.medium,
        hard: mix.hard,
      },
      recentIds,
      random,
    );
  // An everyday question returns every other turn instead of all at the start.
  const others = 10 - everyday;
  const place = (i: number) =>
    i < everyday
      ? (i * 10) / everyday
      : ((i - everyday + 1) * 10) / others - 0.5;
  return chosen
    .map((q, i) => ({ q, at: place(i) }))
    .sort((a, b) => a.at - b.at)
    .map(({ q }) => q);
}

// Difficulty rounds use all four subject areas, without demanding a rigid
// 3/3/2/2 split that might exclude a sparse difficulty/category pairing.
export function selectDifficultyQuestions(
  pool: readonly Question[],
  difficulty: Difficulty,
  recentIds: readonly string[] = [],
  random = Math.random,
  category?: CategoryId,
): Question[] {
  const recent = new Set(recentIds);
  const eligible = difficultyPool(pool, difficulty, category);
  const recentConcepts = new Set(
    eligible.filter((q) => recent.has(q.id)).flatMap(selectionConceptKeys),
  );
  const candidates = shuffle(eligible, random).sort((a, b) => {
    const priority = (q: Question) =>
      recent.has(q.id)
        ? 2
        : selectionConceptKeys(q).some((key) => recentConcepts.has(key))
          ? 1
          : 0;
    return priority(a) - priority(b);
  });
  const selected = independentQuestions(candidates);
  if (!selected)
    throw new Error(
      category
        ? "Bu kategori ve zorluk seviyesinde yeterli bağımsız soru yok."
        : "Bu zorluk seviyesinde yeterli bağımsız soru yok.",
    );
  return shuffle(selected, random);
}

export function assessStageRound(pool: readonly Question[], stage: GameStage) {
  const counts = stageDefinition(stage).counts;
  const eligible = pool.filter((q) => counts[q.difficulty] > 0);
  return {
    eligibleCount: eligible.length,
    canStart: independentQuestions(eligible, counts) !== null,
  };
}
export function selectStageQuestions(
  pool: readonly Question[],
  stage: GameStage,
  recentIds: readonly string[] = [],
  random = Math.random,
) {
  const counts = stageDefinition(stage).counts;
  const recent = new Set(recentIds);
  const recentConcepts = new Set(
    pool.filter((q) => recent.has(q.id)).flatMap(selectionConceptKeys),
  );
  const priority = (q: Question) =>
    recent.has(q.id)
      ? 2
      : selectionConceptKeys(q).some((k) => recentConcepts.has(k))
        ? 1
        : 0;
  const candidates = shuffle(
    pool.filter((q) => counts[q.difficulty] > 0),
    random,
  ).sort((a, b) => priority(a) - priority(b));
  const selected = independentQuestions(candidates, counts);
  if (!selected)
    throw new Error(
      "Bu aşama için hedef dağılımda 10 bağımsız soru yok. Başka konu veya aşama seç.",
    );
  return shuffle(selected, random);
}

let sequence = 0;
function canFillQuickPlay(pool: readonly Question[], mix: QuickPlayMix) {
  try {
    selectQuickPlayMix(pool, mix, [], () => 0.5);
    return true;
  } catch {
    return false;
  }
}
function activityQuestions(
  activity: FreeActivity,
  available: readonly Question[],
  history: readonly GameRecord[],
  random: () => number,
) {
  const draw = (fitting: readonly Question[], size: number) => {
    const pick = (pool: readonly Question[]) =>
      independentQuestions(shuffle(pool, random), undefined, size);
    const chosen =
      pick(unseenQuestionPool(fitting, history)) ??
      pick(recentlyUnseenPool(fitting, history, (p) => pick(p) !== null));
    if (!chosen) throw new Error("Bu oyun türü şu anda başlatılamıyor.");
    return chosen;
  };
  if (activity !== "puzzle") {
    // Six easy ones keep a casual game friendly; any level fills the rest.
    const pool = activityPool(activity, available);
    const easy = independentQuestions(
      shuffle(
        unseenQuestionPool(
          pool.filter((q) => q.difficulty === "easy"),
          history,
        ),
        random,
      ),
      undefined,
      6,
    );
    const used = new Set((easy ?? []).flatMap(selectionConceptKeys));
    const rest = independentQuestions(
      shuffle(
        unseenQuestionPool(pool, history).filter((q) =>
          selectionConceptKeys(q).every((key) => !used.has(key)),
        ),
        random,
      ),
      undefined,
      4,
    );
    return easy && rest ? shuffle([...easy, ...rest], random) : draw(pool, 10);
  }
  return draw(puzzles, 10);
}
/** Same shared daily set, with only this player's repeats swapped out. */
function withoutRepeats(
  chosen: readonly Question[],
  pool: readonly Question[],
  history: readonly GameRecord[],
  random: () => number,
) {
  const seen = seenQuestions(history);
  const result = [...chosen];
  chosen.forEach((q, i) => {
    if (!seen(q)) return;
    const others = new Set(
      result.flatMap((o, j) => (j === i ? [] : selectionConceptKeys(o))),
    );
    const next = shuffle(
      pool.filter(
        (o) =>
          o.categoryId === q.categoryId &&
          o.difficulty === q.difficulty &&
          !seen(o) &&
          selectionConceptKeys(o).every((k) => !others.has(k)),
      ),
      random,
    )[0];
    if (next) result[i] = next;
  });
  return result;
}
export function assessFreshRound(
  pool: readonly Question[],
  options: { difficulty?: Difficulty; stage?: GameStage },
  history: readonly GameRecord[] = [],
) {
  const assess = (p: readonly Question[]) =>
    options.stage
      ? assessStageRound(p, options.stage)
      : options.difficulty
        ? assessDifficultyRound(p, options.difficulty)
        : {
            eligibleCount: p.length,
            canStart: independentQuestions(p) !== null,
          };
  const full = assess(pool),
    fresh = assess(unseenQuestionPool(pool, history));
  return {
    eligibleCount: full.eligibleCount,
    freshCount: fresh.eligibleCount,
    canStart: fresh.canStart,
    exhausted: full.canStart && !fresh.canStart,
    canReplay: full.canStart && !fresh.canStart,
  };
}
export class NewQuestionsExhaustedError extends Error {
  constructor() {
    super(
      "Bu kategorideki yeni soruları tamamladın. Kalan yeni sorular bu seçimde 10 bağımsız soruluk tur oluşturmuyor. İstersen başka bir seçim yap veya yeniden oynamayı seç.",
    );
  }
}
export function createSession(
  mode: Mode = "mixed",
  focus?: CategoryId,
  now = Date.now(),
  options: {
    timed?: boolean;
    channel?: ContentChannel;
    /** Rounds draw only from what exists in the reader's language. */
    language?: Language;
    recentIds?: readonly string[];
    random?: () => number;
    difficulty?: Difficulty;
    stage?: GameStage;
    learningTopic?: LearningTopicId;
    playCategory?: PlayCategoryId;
    history?: readonly GameRecord[];
    allowReplay?: boolean;
    quickPlay?: boolean;
    journeyStage?: number;
    activity?: FreeActivity;
    extraQuest?: boolean;
  } = {},
): Session {
  if (
    options.quickPlay &&
    (mode !== "mixed" ||
      focus !== undefined ||
      options.difficulty ||
      options.stage ||
      options.learningTopic ||
      options.playCategory)
  )
    throw new Error(
      "Hemen Oyna yalnız kategori seçilmemiş karma turda kullanılabilir.",
    );
  if (
    options.stage !== undefined &&
    (!isGameStage(options.stage) ||
      mode !== "mixed" ||
      focus !== undefined ||
      options.difficulty !== undefined)
  )
    throw new Error(
      "Oyun aşaması yalnız karma veya öğrenme turunda, ayrı zorluk filtresi olmadan seçilebilir.",
    );
  const key = mode === "daily" ? dateKey(new Date(now)) : undefined;
  const random = key
    ? seeded(`${key}:bank-${BANK_VERSION}`)
    : (options.random ?? Math.random);
  if (options.difficulty && mode === "daily")
    throw new Error("Günün yarışmasında zorluk filtresi kullanılamaz.");
  if (options.difficulty && mode === "focus" && !focus)
    throw new Error("Odaklı tur için kategori seçilmelidir.");
  if (
    options.learningTopic !== undefined &&
    (!isLearningTopic(options.learningTopic) ||
      mode !== "mixed" ||
      focus !== undefined ||
      (!options.difficulty && !options.stage))
  )
    throw new Error(
      "Öğrenme turu için geçerli bir konu ve zorluk seçilmelidir.",
    );
  if (
    options.playCategory !== undefined &&
    (!isPlayCategory(options.playCategory) ||
      options.playCategory === "children" ||
      options.learningTopic !== undefined ||
      mode !== "mixed" ||
      focus !== undefined ||
      (!options.difficulty && !options.stage))
  )
    throw new Error(
      options.playCategory === "children"
        ? "Çocuklar İçin hazırlanıyor: kaynak ve yaş uygunluğu incelemesi tamamlanmadı."
        : "Yarışma için tek bir geçerli kategori ve zorluk seç.",
    );
  const journey =
    options.journeyStage === undefined
      ? undefined
      : journeyStage(options.journeyStage);
  if (
    options.journeyStage !== undefined &&
    (!journey ||
      mode !== "mixed" ||
      focus ||
      options.quickPlay ||
      options.stage ||
      options.difficulty ||
      options.learningTopic ||
      options.playCategory ||
      options.journeyStage > journeyProgress(options.history ?? []).unlocked)
  )
    throw new Error("Bu yolculuk aşaması henüz açılamıyor.");
  if (
    options.activity !== undefined &&
    (!freeActivities.includes(options.activity) ||
      mode !== "mixed" ||
      focus ||
      options.quickPlay ||
      options.stage ||
      options.difficulty ||
      options.learningTopic ||
      options.playCategory ||
      options.journeyStage !== undefined)
  )
    throw new Error("Bu oyun türü şu anda başlatılamıyor.");
  const available = playBank(options.channel, options.language);
  const subjectQuestions = options.playCategory
    ? categoryPool(available, options.playCategory)
    : options.learningTopic
      ? learningTopicPool(available, options.learningTopic)
      : options.quickPlay
        ? stageBank(options.channel, options.language)
        : available;
  const quickMix = options.quickPlay
    ? quickPlayMix(rewardSummary(options.history ?? []))
    : undefined;
  const status =
    journey || options.activity
      ? { exhausted: false }
      : quickMix
        ? {
            exhausted: !canFillQuickPlay(
              unseenQuestionPool(subjectQuestions, options.history ?? []),
              quickMix,
            ),
          }
        : !key && options.history?.length
          ? assessFreshRound(subjectQuestions, options, options.history)
          : { exhausted: false };
  if (!key && !quickMix && status.exhausted && !options.allowReplay)
    throw new NewQuestionsExhaustedError();
  // Quick Play never stops: once everything is new to nobody, the questions
  // of the most recent rounds stay out for as long as the bank allows.
  const replay =
    !key &&
    status.exhausted &&
    (options.allowReplay === true || quickMix !== undefined);
  const allQuestions = key
    ? subjectQuestions
    : replay
      ? recentlyUnseenPool(subjectQuestions, options.history ?? [], (p) =>
          quickMix
            ? canFillQuickPlay(p, quickMix)
            : assessFreshRound(p, options).canStart,
        )
      : unseenQuestionPool(subjectQuestions, options.history ?? []);
  // Preserve the fixed daily selection and legacy focus quotas. Mixed rounds
  // may use any ten fresh independent facts when old broad quotas are exhausted.
  const mixedSelection = () => {
    try {
      return selectQuestions(
        allQuestions,
        mode,
        focus,
        key ? [] : options.recentIds,
        random,
      );
    } catch (error) {
      if (mode !== "mixed" || !options.history?.length) throw error;
      const fresh = independentQuestions(shuffle(allQuestions, random));
      if (!fresh) throw error;
      return fresh;
    }
  };
  const pool = journey
    ? freshJourneyQuestions(
        journey,
        stageBank(options.channel, options.language),
        options.history ?? [],
      )
    : options.activity
      ? activityQuestions(
          options.activity,
          stageBank(options.channel, options.language),
          options.history ?? [],
          random,
        )
      : quickMix
        ? selectQuickPlayMix(allQuestions, quickMix, options.recentIds, random)
        : options.stage
          ? selectStageQuestions(
              allQuestions,
              options.stage,
              options.recentIds,
              random,
            )
          : options.difficulty
            ? selectDifficultyQuestions(
                allQuestions,
                options.difficulty,
                options.recentIds,
                random,
                mode === "focus" ? focus : undefined,
              )
            : key
              ? withoutRepeats(
                  mixedSelection(),
                  available,
                  options.history ?? [],
                  random,
                )
              : mixedSelection();
  return {
    ...(journey
      ? { journey: { version: JOURNEY_VERSION, stage: journey.id } }
      : {}),
    ...(options.activity ? { activity: options.activity } : {}),
    ...(options.activity && options.extraQuest
      ? { extraQuest: true as const }
      : {}),
    ...(options.quickPlay ? { quickPlay: true as const } : {}),
    ...(options.playCategory
      ? {
          playCategory: options.playCategory,
          playCategoryVersion: PLAY_CATEGORY_VERSION,
        }
      : {}),
    ...(replay ? { replay: true as const } : {}),
    ...(options.timed
      ? { timingVersion: CURRENT_TIMING_VERSION, questionOpenedAt: now }
      : {}),
    rewardVersion: 1,
    id: `quiz-${now}-${++sequence}-${Math.random().toString(36).slice(2, 10)}`,
    mode,
    ...(mode === "focus" ? { focus } : {}),
    ...(options.difficulty ? { difficulty: options.difficulty } : {}),
    ...(options.stage ? { stage: options.stage } : {}),
    ...(options.learningTopic
      ? {
          learningTopic: options.learningTopic,
          learningTopicVersion: LEARNING_TOPIC_VERSION,
        }
      : {}),
    ...(key ? { dailyKey: key } : {}),
    bankVersion: BANK_VERSION,
    optionOrders: Object.fromEntries(
      pool.map((q) => [
        q.id,
        shuffle(
          q.options.map((o) => o.id),
          random,
        ),
      ]),
    ),
    questionIds: pool.map((q) => q.id),
    startedAt: now,
    cursor: 0,
    answers: [],
  };
}
export function answerQuestion(
  session: Session,
  option: number,
  now = Date.now(),
): Session {
  const id = session.questionIds[session.cursor];
  if (
    session.timingVersion !== undefined &&
    (session.questionOpenedAt === undefined || now < session.questionOpenedAt)
  )
    return session;
  if (
    session.timingVersion !== undefined &&
    now >=
      (session.questionOpenedAt ?? Infinity) +
        questionLimitMs(session.timingVersion, id)
  )
    return expireQuestion(session, now);
  if (
    !id ||
    !Number.isInteger(option) ||
    option < 0 ||
    option > 3 ||
    session.answers.some((a) => a.questionId === id)
  )
    return session;
  return {
    ...session,
    answers: [
      ...session.answers,
      {
        questionId: id,
        option,
        ...(session.timingVersion !== undefined
          ? { openedAt: session.questionOpenedAt }
          : {}),
        at: Math.max(now, session.startedAt, session.answers.at(-1)?.at ?? 0),
      },
    ],
  };
}
export function expireQuestion(session: Session, now = Date.now()): Session {
  const id = session.questionIds[session.cursor];
  const openedAt = session.questionOpenedAt;
  if (
    session.timingVersion === undefined ||
    !id ||
    openedAt === undefined ||
    now < openedAt + questionLimitMs(session.timingVersion, id) ||
    session.answers.some((a) => a.questionId === id)
  )
    return session;
  return {
    ...session,
    answers: [
      ...session.answers,
      {
        questionId: id,
        option: -1,
        timedOut: true,
        openedAt,
        at: Math.max(
          openedAt + questionLimitMs(session.timingVersion, id),
          session.answers.at(-1)?.at ?? 0,
        ),
      },
    ],
  };
}
export function advanceQuestion(session: Session, now = Date.now()): Session {
  if (
    session.cursor >= 9 ||
    !session.answers.some(
      (a) => a.questionId === session.questionIds[session.cursor],
    )
  )
    return session;
  return {
    ...session,
    cursor: session.cursor + 1,
    ...(session.timingVersion !== undefined
      ? { questionOpenedAt: Math.max(now, session.answers.at(-1)!.at) }
      : {}),
  };
}
export function finishSession(session: Session): GameRecord {
  if (session.answers.length !== 10 || new Set(session.questionIds).size !== 10)
    throw new Error("Yarışma henüz tamamlanmadı.");
  const { cursor: _cursor, questionOpenedAt: _openedAt, ...record } = session;
  return { ...record, completedAt: session.answers[9]!.at };
}
export function stats(
  game: GameContent & Pick<GameRecord, "answers" | "startedAt" | "completedAt">,
) {
  const correct = game.answers.filter(
    (a) => gameQuestion(game, a.questionId)?.correct === a.option,
  ).length;
  const unanswered = game.answers.filter((a) => a.timedOut === true).length;
  return {
    correct,
    wrong: game.answers.length - correct - unanswered,
    ...(unanswered ? { unanswered } : {}),
    score: correct * 100,
    seconds: Math.max(
      0,
      Math.floor((game.completedAt - game.startedAt) / 1000),
    ),
  };
}
export function formatTime(seconds: number) {
  return `${Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`;
}
