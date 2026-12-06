import { childQuestions } from "../src/content/children/catalog";
import { auditChildQuestions } from "../src/content/children/audit";
const result = auditChildQuestions(childQuestions);
console.log(JSON.stringify(result, null, 2));
if (
  result.errors.length ||
  (process.argv.includes("--release") && !result.releaseReady)
)
  process.exitCode = 1;
