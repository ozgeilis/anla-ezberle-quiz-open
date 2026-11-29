import test from "node:test";
import assert from "node:assert/strict";
import {
  appendDuelEvent,
  createDemoDocument,
  demoPlayers,
  restoreDemo,
  type DuelCommand,
} from "../src/domain/duel/machine";
import { gameQuestion } from "../src/content/questions/registry";
import { localizedGameQuestion } from "../src/localization/questions/game-presentation";
import { TranslationUnavailable } from "../src/localization/questions/catalog";

test("two demo roles retain canonical grading, immutable records and option order with English draft presentation", () => {
  let doc = createDemoDocument(Date.parse("2026-11-29T12:00:00Z"));
  const send = (command: DuelCommand) => {
    doc = appendDuelEvent(doc, {
      ...command,
      at: restoreDemo(doc).updatedAt + 1,
    });
  };
  send({ type: "invite" });
  for (const role of ["a", "b"] as const) {
    const playerId = demoPlayers[role].id;
    send({ type: "start", playerId });
    for (let index = 0; index < 10; index++) {
      const session = restoreDemo(doc).players[role].session!;
      const id = session.questionIds[index]!;
      const before = JSON.stringify(doc);
      const canonical = gameQuestion(session, id)!;
      assert.deepEqual(localizedGameQuestion(session, id, "tr"), canonical);
      // Runtime must still reject unapproved drafts. Unit fixtures opt in explicitly.
      assert.throws(
        () => localizedGameQuestion(session, id, "en"),
        TranslationUnavailable,
      );
      const shown = localizedGameQuestion(session, id, "en", true)!;
      assert.equal(shown.correct, canonical.correct);
      assert.equal(shown.id, canonical.id);
      assert.deepEqual(shown.source, canonical.source);
      assert.equal(shown.options.length, 4);
      assert.equal(JSON.stringify(doc), before);
      send({
        type: "answer",
        playerId,
        option:
          role === "b" && index === 9
            ? (canonical.correct + 1) % 4
            : canonical.correct,
      });
      if (index < 9) send({ type: "next", playerId });
    }
    send({ type: "finish", playerId });
  }
  send({ type: "resolve" });
  const completed = restoreDemo(doc);
  assert.equal(completed.state, "completed");
  assert.equal(completed.outcome?.winner, "a");
  assert.equal(completed.outcome?.a.score, 1000);
  assert.equal(completed.outcome?.b.score, 900);
  assert.deepEqual(
    completed.players.a.result?.questionIds,
    completed.players.b.result?.questionIds,
  );
  assert.deepEqual(
    completed.players.a.result?.optionOrders,
    completed.players.b.result?.optionOrders,
  );
});
