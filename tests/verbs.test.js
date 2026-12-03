import test from "node:test";
import assert from "node:assert/strict";
import { verbTerms, verbChallenges } from "../src/verbs.js";
import { makeQuestion, createSession, submitTypedAnswer } from "../src/quiz.js";

test("each verb filter covers every use with translations and a four-choice Spanish clue", () => {
  const pool = [...verbTerms, ...verbChallenges];
  assert.equal(new Set(pool.map(card => card.id)).size, pool.length);
  for (const [verb, useCount] of [["Tener", 8], ["Ser", 3]]) {
    const terms = verbTerms.filter(card => card.category === verb);
    const clues = verbChallenges.filter(card => card.category === verb);
    assert.equal(new Set(clues.map(card => card.family)).size, useCount);
    for (const clue of clues) {
      assert.equal(terms.filter(card => card.family === clue.family).length, 2);
    }
    for (const card of [...terms, ...clues]) {
      for (const direction of ["es-en", "en-es"]) {
        const question = makeQuestion(card, terms, direction);
        assert.equal(question.direction, card.challenge ? "es-es" : direction);
        assert.equal(new Set(question.options).size, 4);
        assert.ok(question.options.every(Boolean));
        assert.ok(question.options.includes(question.answer));
      }
    }
  }
});

test("the tener questions follow the eight uses on the class list in order", () => {
  assert.deepEqual(verbChallenges.filter(card => card.category === "Tener").map(card => card.en), [
    "la posesión", "el pelo", "el color de la piel", "la familia",
    "la edad", "los ojos", "las necesidades físicas", "las obligaciones",
  ]);
});

test("typed translations accept alternative English wording in the English direction", () => {
  const card = verbTerms.find(card => card.es === "Luis tiene que estudiar.");
  for (const [direction, score] of [["es-en", 1], ["en-es", 0]]) {
    const session = createSession([card], verbTerms, { direction, mode: "typed" });
    submitTypedAnswer(session, "Luis must study");
    assert.equal(session.correct, score);
  }
});
