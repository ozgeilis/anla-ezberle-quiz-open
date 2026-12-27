import assert from "node:assert/strict";
import test from "node:test";
import {
  createPushRegistrationQueue,
  registerWithFallback,
} from "../src/localization/push-registration";
import { pushCopy } from "../supabase/functions/push-dispatch/copy";
import { pushDispatchHandler } from "../supabase/functions/push-dispatch/handler";

test("a late device registration uses the current language and cannot overtake a newer registration", async () => {
  const queue = createPushRegistrationQueue({ language: "tr", active: true });
  const enqueue = queue.register;
  const calls: string[] = [];
  let release!: () => void;
  const first = enqueue(async (locale) => {
    calls.push(locale);
    await new Promise<void>((r) => {
      release = r;
    });
  });
  await Promise.resolve();
  await Promise.resolve();
  queue.update({ language: "en", active: true });
  const second = enqueue(async (locale) => {
    calls.push(locale);
  });
  assert.deepEqual(calls, ["tr"]);
  release();
  await Promise.all([first, second]);
  assert.deepEqual(calls, ["tr", "en"]);
  queue.deactivate();
  await assert.rejects(
    enqueue(async () => {
      throw Error("must not send");
    }),
    /no longer active/,
  );
  queue.update({ language: "en", active: true });
  await assert.rejects(
    enqueue(async () => {
      throw Error("offline");
    }),
    /offline/,
  );
  assert.equal(await enqueue(async (locale) => locale), "en");
});

test("every server notification kind has English text without changing the authorized envelope or retry policy", async () => {
  const kinds = [
    "friend_request",
    "friend_accepted",
    "challenge_received",
    "challenge_accepted",
    "match_completed",
    "turn_ready",
    "room_started",
  ];
  for (const kind of kinds) {
    assert(pushCopy(kind, "en")?.every((s) => s.trim()));
    assert.notDeepEqual(pushCopy(kind, "en"), pushCopy(kind, "tr"));
    assert.deepEqual(pushCopy(kind, undefined), pushCopy(kind, "tr"));
    const own = pushCopy(kind, "az");
    assert(
      own?.every((s) => /[əıöğçşü]/i.test(s)),
      kind,
    );
    assert.notDeepEqual(own, pushCopy(kind, "tr"));
    const arabic = pushCopy(kind, "ar");
    assert.equal(arabic?.length, 2);
    for (const s of arabic!)
      assert(/\p{Script=Arabic}/u.test(s) && !/[a-z]/i.test(s), kind);
  }
  for (const invalid of ["fr", "EN", "constructor", null, true, {}, 1])
    assert.equal(pushCopy("friend_request", invalid), undefined);
  assert.equal(pushCopy("toString", "en"), undefined);
  const sent: Record<string, unknown>[] = [];
  const envelope = {
    version: 1,
    source: "inbox",
    notificationId: "synthetic-event",
    recipientId: "synthetic-actor",
  };
  const response = await pushDispatchHandler({
    secret: "synthetic-local-secret",
    expoAccessToken: "synthetic-local-expo",
    rpc: async (operation) =>
      operation === "claim"
        ? [
            {
              id: "synthetic-job",
              token: "ExpoPushToken[synthetic_only]",
              kind: "friend_request",
              language: "en",
              ...envelope,
            },
          ]
        : operation === "authorize"
          ? true
          : operation === "receipts"
            ? []
            : { saved: true },
    fetch: async (_url, options) => {
      sent.push(JSON.parse(String(options?.body)));
      return new Response(
        JSON.stringify({ data: { status: "ok", id: "synthetic-ticket" } }),
      );
    },
  })(
    new Request("http://local.invalid", {
      method: "POST",
      headers: { Authorization: "Bearer synthetic-local-secret" },
    }),
  );
  assert.equal(response.status, 200);
  assert.equal(sent.length, 1);
  assert.deepEqual(sent[0]!.data, envelope);
  assert.equal(sent[0]!.title, "You have a new friend request!");
});

test("an Azerbaijani phone registers for Azerbaijani notifications, Turkish on an older server", async () => {
  const queue = createPushRegistrationQueue({ language: "az", active: true });
  assert.equal(await queue.register(async (locale) => locale), "az");
  const refuse = (code: string) => {
    const sent: string[] = [];
    const send = async (language: string) => {
      sent.push(language);
      if (language !== "tr") throw Object.assign(Error("refused"), { code });
      return language;
    };
    return { sent, send };
  };
  const old = refuse("P0001");
  assert.equal(await registerWithFallback("az", old.send), "tr");
  assert.deepEqual(old.sent, ["az", "tr"]);
  const arabic = refuse("P0001");
  const sent = arabic.sent;
  await assert.rejects(registerWithFallback("ar", arabic.send), /refused/);
  assert.deepEqual(sent, ["ar", "en"]);
  const offline = refuse("UNAVAILABLE");
  await assert.rejects(registerWithFallback("az", offline.send), /refused/);
  assert.deepEqual(offline.sent, ["az"]);
  const english = refuse("P0001");
  await assert.rejects(registerWithFallback("en", english.send), /refused/);
});
