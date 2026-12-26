import { readFileSync } from "node:fs";
import { checkChildReviewEvidence } from "./fixtures/children-review";
import { childQuestions } from "../src/content/children/catalog";
import { auditChildQuestions } from "../src/content/children/audit";
const result = auditChildQuestions(childQuestions);
const evidence = JSON.parse(
  readFileSync("docs/premium-kids-20261206/CONTENT-REVIEW.json", "utf8"),
);
result.errors.push(
  ...checkChildReviewEvidence(childQuestions, evidence.reviews),
);
if (
  evidence.authored !== result.authored ||
  evidence.compared !== result.playable
)
  result.errors.push("Editorial report counts differ from the actual bank");
result.releaseReady &&= result.errors.length === 0;
console.log(JSON.stringify(result, null, 2));
if (
  result.errors.length ||
  (process.argv.includes("--release") && !result.releaseReady)
)
  process.exitCode = 1;
