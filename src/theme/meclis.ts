/** Bilgi Meclisi is a party: saturated stages, one colour per moment. */
export const meclisStages = {
  entry: ["#5A22D6", "#8A25D8", "#D3208F"],
  lobby: ["#5A22D6", "#8A25D8", "#D3208F"],
  ready: ["#D6246E", "#E03A3A", "#D95A00"],
  answer: ["#2A2FD0", "#1558E0", "#0A74C9"],
  reveal: ["#3B1FB0", "#5A2BD6", "#7A32E0"],
  board: ["#00696B", "#00857D", "#078A5E"],
  completed: ["#35128F", "#7A1FC0", "#C81E86"],
  right: ["#04743F", "#079455", "#0A8F7A"],
  wrong: ["#A3123F", "#D12B4A", "#C2410C"],
  waiting: ["#2A2FD0", "#1558E0", "#0A74C9"],
} as const;
export type MeclisStageTone = keyof typeof meclisStages;
/** A colour never stands alone: each choice also has its own shape. */
export const meclisAnswers = [
  { shape: "star", fill: "#E0187A", edge: "#9C0C52", ink: "#FFFFFF" },
  { shape: "crescent", fill: "#1565F9", edge: "#0B3FA8", ink: "#FFFFFF" },
  { shape: "arch", fill: "#FFB81A", edge: "#C47F00", ink: "#3A2300" },
  { shape: "lantern", fill: "#07874E", edge: "#045631", ink: "#FFFFFF" },
] as const;
/** What an answer becomes once the right one is known. */
export const answerVerdicts = {
  right: { fill: "#07874E", edge: "#045631", ink: "#FFFFFF" },
  wrong: { fill: "#C4213F", edge: "#8E1530", ink: "#FFFFFF" },
} as const;
export type MeclisShape = (typeof meclisAnswers)[number]["shape"];
export const meclisTeams = [
  { fill: "#E0187A", edge: "#9C0C52", ink: "#FFFFFF" },
  { fill: "#1565F9", edge: "#0B3FA8", ink: "#FFFFFF" },
  { fill: "#FFB81A", edge: "#C47F00", ink: "#3A2300" },
  { fill: "#07874E", edge: "#045631", ink: "#FFFFFF" },
] as const;
export const meclisThemeLook = {
  mixed: { icon: "shuffle", colors: ["#6A36F0", "#A02BE0"] },
  ramadan: { icon: "moon", colors: ["#1B3FD8", "#0A74C9"] },
  kandil: { icon: "sunrise", colors: ["#C2570A", "#D6246E"] },
  siyer: { icon: "map", colors: ["#04743F", "#0A8F7A"] },
  quran: { icon: "book-open", colors: ["#00696B", "#0A8AA0"] },
  family: { icon: "home", colors: ["#D3208F", "#E03A3A"] },
} as const;
export const meclisMedals = [
  ["#FFE27A", "#F2A900"],
  ["#F1F6FF", "#A9BEDC"],
  ["#FFC08A", "#D97A35"],
] as const;
