// Public web bundle only. Server/SMTP credentials must never become Expo variables.
import {
  readFileSync,
  readdirSync,
  mkdirSync,
  copyFileSync,
  writeFileSync,
  existsSync,
} from "node:fs";
import { basename, join } from "node:path";
import { spawnSync } from "node:child_process";

// CI already exported a credential-free fixture; it must exercise the same
// hosting asset checks without loading production public configuration.
const assetsOnly = process.argv.includes("--assets-only");
let result = { status: 0 };
if (!assetsOnly) {
  const names = [
    "EXPO_PUBLIC_SUPABASE_URL",
    "EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  ];
  const publicValues = Object.fromEntries(
    names.map((n) => [n, process.env[n]]),
  );
  for (const path of [".env.local", ".env"]) {
    let text;
    try {
      text = readFileSync(path, "utf8");
    } catch (error) {
      if (error.code === "ENOENT") continue;
      throw error;
    }
    for (const line of text.split(/\r?\n/)) {
      const match = line.match(/^\s*(EXPO_PUBLIC_[A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
      if (!match) continue;
      const [, name, raw] = match;
      if (![...names, "EXPO_PUBLIC_CONTENT_CHANNEL"].includes(name))
        throw new Error("Unexpected Expo public variable; value withheld");
      if (names.includes(name) && !publicValues[name])
        publicValues[name] = raw.replace(/^(["'])(.*)\1$/, "$2");
    }
  }
  for (const name of Object.keys(process.env))
    if (
      name.startsWith("EXPO_PUBLIC_") &&
      ![...names, "EXPO_PUBLIC_CONTENT_CHANNEL"].includes(name)
    )
      throw new Error("Unexpected Expo public variable; value withheld");
  if (
    publicValues.EXPO_PUBLIC_SUPABASE_URL !==
      "https://mqyuihiobkomjfipxehj.supabase.co" ||
    !publicValues.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.startsWith(
      "sb_publishable_",
    )
  )
    throw new Error("Frankfurt URL and publishable client key required");

  result = spawnSync(
    "pnpm",
    ["exec", "expo", "export", "--platform", "web", "--max-workers", "2"],
    {
      stdio: "inherit",
      env: {
        ...process.env,
        ...publicValues,
        EXPO_NO_DOTENV: "1",
        EXPO_PUBLIC_CONTENT_CHANNEL: "production",
      },
    },
  );
  if (result.error) throw new Error("Web export could not start");
}
process.exitCode = result.status ?? 1;
if (result.status === 0) {
  const topicManifest = spawnSync(
    process.execPath,
    ["--import", "tsx", "scripts/export-topic-manifest.ts"],
    { stdio: "inherit" },
  );
  if (topicManifest.error || topicManifest.status !== 0)
    throw new Error("Public topic count manifest could not be generated");
  // Vercel's source upload ignores nested node_modules/.pnpm directories.
  // Keep Expo's URLs and bundle hashes unchanged: serve exported font/image
  // bytes from a public directory through the matching Vercel rewrite.
  const manifest = [];
  mkdirSync("dist/web-assets", { recursive: true });
  const visit = (directory) => {
    if (!existsSync(directory)) return;
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name);
      if (entry.isSymbolicLink())
        throw new Error("Unexpected exported asset link");
      if (entry.isDirectory()) visit(path);
      else {
        const target = join("dist/web-assets", basename(path));
        if (
          existsSync(target) &&
          !readFileSync(target).equals(readFileSync(path))
        )
          throw new Error("Exported asset filename collision");
        copyFileSync(path, target);
        manifest.push({
          path: "/" + path.slice("dist/".length),
          destination: "/web-assets/" + basename(path),
        });
      }
    }
  };
  visit("dist/assets/node_modules");
  const expectedFonts = [
    "figtree-500",
    "figtree-600",
    "figtree-700",
    "figtree-800",
    "elmessiri-700",
    "cairo-500",
    "cairo-600",
    "cairo-700",
    "cairo-800",
    "plusjakartasans-500",
    "plusjakartasans-700",
    "Feather",
  ];
  const fontPaths = [];
  const collectFonts = (directory) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) collectFonts(path);
      else if (entry.name.endsWith(".ttf")) fontPaths.push(path);
    }
  };
  collectFonts("dist/assets");
  // Fonts bundled from local sources (and symlinked node_modules) also need
  // a verified public path. Do not limit the audit to the old npm font folder.
  for (const path of fontPaths) {
    const route = "/" + path.slice("dist/".length);
    if (manifest.some((asset) => asset.path === route)) continue;
    const target = join("dist/web-assets", basename(path));
    if (existsSync(target) && !readFileSync(target).equals(readFileSync(path)))
      throw new Error("Exported font filename collision");
    copyFileSync(path, target);
    manifest.push({
      path: route,
      destination: "/web-assets/" + basename(path),
    });
  }
  const exportedFonts = fontPaths.map((path) => basename(path).split(".")[0]);
  if (
    exportedFonts.length !== expectedFonts.length ||
    expectedFonts.some((font) => !exportedFonts.includes(font))
  )
    throw new Error(
      "Expected eleven loaded Figtree/El Messiri/Cairo/Jakarta fonts and Feather icons",
    );
  writeFileSync("dist/web-assets.json", JSON.stringify(manifest));
  mkdirSync("dist/licenses", { recursive: true });
  for (const file of readdirSync("docs/licenses"))
    copyFileSync(join("docs/licenses", file), join("dist/licenses", file));
  for (const family of ["figtree", "elmessiri", "cairo", "plusjakartasans"])
    copyFileSync(
      `assets/fonts/trivia/${family}-OFL.txt`,
      `dist/licenses/${family}-OFL.txt`,
    );
  console.log(
    `Prepared ${manifest.length} public font/image assets for hosting`,
  );
}
