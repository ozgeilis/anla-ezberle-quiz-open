import ts from "typescript";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const visible = new Set([
  "title",
  "subtitle",
  "label",
  "description",
  "message",
  "placeholder",
  "accessibilityLabel",
  "accessibilityHint",
  "emptyText",
  "buttonText",
]);
const rows: {
  key: string;
  source: string;
  locations: { file: string; line: number; kind: string }[];
}[] = [];
const byText = new Map<string, (typeof rows)[number]>();
function walk(dir: string) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const file = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (
        !file.startsWith("src/content") &&
        !file.startsWith("src/localization")
      )
        walk(file);
      continue;
    }
    if (!/\.tsx?$/.test(file)) continue;
    const source = ts.createSourceFile(
      file,
      readFileSync(file, "utf8"),
      ts.ScriptTarget.Latest,
      true,
    );
    function visit(node: ts.Node) {
      let text = "",
        kind = "";
      if (ts.isJsxText(node)) {
        text = node.getText().replace(/\s+/g, " ").trim();
        kind = "jsx-text";
      }
      if (ts.isStringLiteralLike(node)) {
        const parent = node.parent;
        const name = ts.isJsxAttribute(parent)
          ? parent.name.getText()
          : ts.isPropertyAssignment(parent)
            ? parent.name.getText().replace(/["']/g, "")
            : "";
        if (visible.has(name)) {
          text = node.text;
          kind = "presentation-property";
        } else if (/[çğıöşüÇĞİÖŞÜ]/.test(node.text)) {
          text = node.text;
          kind = "turkish-literal-needs-triage";
        }
      }
      if (text && /\p{L}/u.test(text)) {
        const found = byText.get(text) ?? {
          key:
            "ui." +
            createHash("sha256").update(text).digest("hex").slice(0, 16),
          source: text,
          locations: [],
        };
        if (!byText.has(text)) {
          rows.push(found);
          byText.set(text, found);
        }
        found.locations.push({
          file,
          line: source.getLineAndCharacterOfPosition(node.getStart()).line + 1,
          kind,
        });
      }
      ts.forEachChild(node, visit);
    }
    visit(source);
  }
}
walk("src");
const report = {
  status:
    "candidate inventory, not certified completeness or automatically translated strings",
  excludes: [
    "frozen question banks (separately audited)",
    "localization dictionaries",
  ],
  limitations: [
    "Dynamic templates and backend/email templates need a separate manual audit",
    "Proper names, usernames and source publication titles must not be blindly translated",
  ],
  uniqueCandidates: rows.length,
  rows: rows.sort((a, b) => a.key.localeCompare(b.key)),
};
writeFileSync(
  "docs/localization-20261129/ui-inventory.json",
  JSON.stringify(report, null, 2) + "\n",
);
console.log(
  JSON.stringify({
    uniqueCandidates: report.uniqueCandidates,
    status: report.status,
  }),
);
