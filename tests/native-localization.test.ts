import type { ExpoConfig } from "expo/config";
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { mkdtemp, mkdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import appConfig from "../app.config";
import base from "../app.json";
import tr from "../src/localization/native/tr.json";
import en from "../src/localization/native/en.json";
import az from "../src/localization/native/az.json";
import ar from "../src/localization/native/ar.json";

const require = createRequire(join(process.cwd(), "package.json"));
const pluginRoot = dirname(
  require.resolve("@expo/config-plugins", {
    paths: [dirname(require.resolve("expo/package.json"))],
  }),
);
const { getResolvedLocalesAsync } = require(
  join(pluginRoot, "utils/locales.js"),
) as {
  getResolvedLocalesAsync: (
    root: string,
    locales: Record<string, string>,
    platform: "ios" | "android",
  ) => Promise<{ localesMap: Record<string, Record<string, string>> }>;
};

test("installed Expo resolver separates iOS ATT/name strings from Android app names without adding native permissions", async () => {
  const locales = {
    tr: "./src/localization/native/tr.json",
    en: "./src/localization/native/en.json",
    az: "./src/localization/native/az.json",
    ar: "./src/localization/native/ar.json",
  };
  const ios = await getResolvedLocalesAsync(process.cwd(), locales, "ios");
  const android = await getResolvedLocalesAsync(
    process.cwd(),
    locales,
    "android",
  );
  assert.deepEqual(ios.localesMap, {
    tr: tr.ios,
    en: en.ios,
    az: az.ios,
    ar: ar.ios,
  });
  assert.deepEqual(android.localesMap, {
    tr: tr.android,
    en: en.android,
    az: az.android,
    ar: ar.android,
  });
  assert(!("NSUserTrackingUsageDescription" in android.localesMap.en!));
  const config = appConfig({
    config: base.expo as ExpoConfig,
    projectRoot: process.cwd(),
    staticConfigPath: null,
    packageJsonPath: null,
  });
  assert.deepEqual(config.locales, locales);
  assert.equal(config.name, base.expo.name);
  assert.equal(config.android?.package, base.expo.android.package);
  assert.equal(config.ios?.infoPlist?.CFBundleDisplayName, base.expo.name);
  assert.equal(config.ios?.infoPlist?.CFBundleDevelopmentRegion, "en");
  assert.equal(config.ios?.infoPlist?.CFBundleAllowMixedLocalizations, true);
  const ads = config.plugins?.find(
    (plugin) =>
      Array.isArray(plugin) && plugin[0] === "react-native-google-mobile-ads",
  );
  if (Array.isArray(ads) && ads[1]?.userTrackingUsageDescription)
    assert.equal(
      ads[1].userTrackingUsageDescription,
      tr.ios.NSUserTrackingUsageDescription,
    );
});

test("installed Expo Android locale writer emits two language resources without touching the default app name", async () => {
  const root = await mkdtemp(join(tmpdir(), "islamic-quiz-locales-"));
  const { setLocalesAsync } = require(
    join(pluginRoot, "android/Locales.js"),
  ) as {
    setLocalesAsync: (
      config: { locales: Record<string, object> },
      options: { projectRoot: string },
    ) => Promise<unknown>;
  };
  try {
    const res = join(root, "android/app/src/main/res");
    await mkdir(join(res, "values"), { recursive: true });
    await setLocalesAsync({ locales: { tr, en } }, { projectRoot: root });
    const xml = await readFile(join(res, "values-b+en/strings.xml"), "utf8");
    assert.match(xml, /name="app_name"/);
    assert.match(xml, /Islamic Quiz/);
    assert(!xml.includes("NSUserTrackingUsageDescription"));
    assert.match(
      await readFile(join(res, "values-b+tr/strings.xml"), "utf8"),
      /İslami Quiz/,
    );
    await assert.rejects(readFile(join(res, "values/strings.xml")), {
      code: "ENOENT",
    });
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
