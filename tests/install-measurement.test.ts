import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

const bundle = "com.kovynelstudio.anlaezberle";
function iosConfig(plist?: string) {
  const env = { ...process.env };
  delete env.GOOGLE_SERVICE_INFO_PLIST;
  return JSON.parse(
    execFileSync(
      "pnpm",
      ["exec", "expo", "config", "--type", "prebuild", "--json"],
      {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
        env: {
          ...env,
          EXPO_NO_DOTENV: "1",
          IOS_BUILD_TARGET: "device",
          IOS_REGISTERED_BUNDLE_ID: bundle,
          ...(plist ? { GOOGLE_SERVICE_INFO_PLIST: plist } : {}),
        },
      },
    ),
  ).ios;
}

test("the Firebase file is optional, must belong to this app, and collection starts switched off", () => {
  const dir = mkdtempSync(join(tmpdir(), "anla-measurement-"));
  try {
    const own = join(dir, "own.plist");
    const other = join(dir, "other.plist");
    writeFileSync(own, `<key>BUNDLE_ID</key><string>${bundle}</string>`);
    writeFileSync(other, "<key>BUNDLE_ID</key><string>com.other.app</string>");
    const plain = iosConfig();
    assert.equal(plain.googleServicesFile, undefined);
    assert.equal(plain.infoPlist.FIREBASE_ANALYTICS_COLLECTION_ENABLED, false);
    assert.equal(iosConfig(own).googleServicesFile, own);
    assert.throws(() => iosConfig(other), /does not match this build/);
    assert.throws(() => iosConfig(join(dir, "missing.plist")), /EAS-managed/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("measuring follows the consent answer and never personalizes or reads the advertising ID", () => {
  const swift = readFileSync(
    "modules/install-measurement/ios/InstallMeasurementModule.swift",
    "utf8",
  );
  assert.match(swift, /guard allowed,/);
  assert.match(swift, /\.adPersonalization: \.denied/);
  assert.match(swift, /setAnalyticsCollectionEnabled\(allowed\)/);
  const pod = readFileSync(
    "modules/install-measurement/ios/InstallMeasurement.podspec",
    "utf8",
  );
  assert.match(pod, /FirebaseAnalytics\/Core/);
  assert.doesNotMatch(pod, /dependency '[^']*IdentitySupport/);
  const runtime = readFileSync("src/features/ads/runtime.native.tsx", "utf8");
  assert.equal(
    runtime.match(/await measureInstalls\(decision\.allowed\)/g)?.length,
    runtime.match(/await consentDecision\(/g)?.length,
  );
});
