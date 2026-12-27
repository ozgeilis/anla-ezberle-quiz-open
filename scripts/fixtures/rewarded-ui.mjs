// Isolated browser acceptance only. This adapter replaces the useAds service
// port in the HTTP response, never in the exported files or native application.
// It does not emulate or prove Google SDK delivery, UMP, ATT or a paid impression.
import assert from "node:assert/strict";
export async function installRewardedFixture(context, ready = true) {
  await context.addInitScript((ready) => {
    window.__rewardProbe = { calls: [], ready, resolve: null };
    window.__rewardedAdsContext = {
      ready: true,
      busy: false,
      get rewardReady() {
        return window.__rewardProbe.ready;
      },
      rewardFailed: false,
      prepareReward() {},
      async showRewards(count) {
        window.__rewardProbe.calls.push(count);
        return new Promise((resolve) => {
          window.__rewardProbe.resolve = resolve;
        });
      },
    };
  }, ready);
  await context.route("**/__common-*.js", async (route) => {
    const response = await route.fetch();
    let body = await response.text();
    const hook =
      /useAds=function\(\)\{const (\w+)=\(0,\w+\.useContext\)\(\w+\);if\(!\1\)throw Error\("Reklam sa[^"\n]+"\);return \1\}/g;
    const matches = [...body.matchAll(hook)];
    assert.equal(matches.length, 1, "Exactly the ad context port is adapted");
    const original = matches[0][0],
      value = matches[0][1];
    body = body.replace(
      original,
      original.replace(
        `return ${value}`,
        `return Object.assign({},${value},window.__rewardedAdsContext)`,
      ),
    );
    await route.fulfill({ response, body });
  });
}
export async function settleReward(page, outcome = "earned") {
  await page.waitForFunction(() => window.__rewardProbe.resolve);
  await page.evaluate((outcome) => {
    const resolve = window.__rewardProbe.resolve;
    window.__rewardProbe.resolve = null;
    resolve({ watched: outcome === "earned" ? 1 : 0, outcome });
  }, outcome);
}
