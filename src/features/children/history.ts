import type { ChildRecord } from "./round";
export function decodeChildHistory(raw: string | null): ChildRecord[] {
  if (raw === null) return [];
  const data: unknown = JSON.parse(raw);
  if (
    !data ||
    typeof data !== "object" ||
    !("version" in data) ||
    data.version !== 1 ||
    !("records" in data) ||
    !Array.isArray(data.records)
  )
    throw Error("Unknown child history format");
  if (
    !data.records.every((r: unknown): r is ChildRecord => {
      if (!r || typeof r !== "object") return false;
      const x = r as Record<string, unknown>;
      return (
        typeof x.id === "string" &&
        typeof x.completedAt === "string" &&
        (x.language === "tr" || x.language === "en") &&
        Array.isArray(x.ids) &&
        x.ids.length === 10 &&
        x.ids.every((id) => typeof id === "string" && id.startsWith("kids-")) &&
        new Set(x.ids).size === 10 &&
        Array.isArray(x.answers) &&
        x.answers.length === 10 &&
        x.answers.every((a) => Number.isInteger(a) && a >= 0 && a <= 3) &&
        Number.isInteger(x.correct) &&
        Number(x.correct) >= 0 &&
        Number(x.correct) <= 10
      );
    })
  )
    throw Error("Invalid child history; preserve stored value");
  return data.records;
}
export function appendChildRecord(
  history: readonly ChildRecord[],
  record: ChildRecord,
) {
  return history.some((r) => r.id === record.id)
    ? [...history]
    : [...history, record];
}
