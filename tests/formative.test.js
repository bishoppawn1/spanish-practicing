import test from "node:test";
import assert from "node:assert/strict";
import { formativeCards, formativeTerms, formativeChallenges } from "../src/formative.js";
import { createSession, submitTypedAnswer, useHint } from "../src/quiz.js";

test("the full quiz includes each term and Spanish clue once in either direction", () => {
  assert.equal(formativeTerms.length, 136);
  assert.equal(formativeChallenges.length, 18);
  for (const direction of ["en-es", "es-en"]) {
    const session = createSession(formativeCards, formativeTerms, { direction });
    assert.equal(Object.keys(session.cardStates).length, 154);
    for (const question of session.questions) {
      assert.equal(new Set(question.options).size, 4, question.prompt);
      assert.ok(question.options.includes(question.answer));
      if (question.card.challenge) {
        assert.equal(question.direction, "es-es");
        assert.ok(question.options.every(option => formativeTerms.some(term => term.es === option || term.es.split(" / ").includes(option))));
      } else {
        assert.equal(question.direction, direction);
        assert.ok(question.options.every(option => formativeTerms.includes(question.optionCards[option])));
      }
    }
  }
});

test("the maternal grandmother clue accepts natural Spanish answers", () => {
  const clue = formativeChallenges.find(c => c.en === "la abuela");
  for (const answer of ["abuela", "mi abuela", "la abuela", "mi tía"]) {
    const session = createSession([clue], formativeTerms, {mode: "typed"});
    assert.ok(submitTypedAnswer(session, answer));
    assert.equal(session.correct, Number(answer !== "mi tía"));
  }
  const practice = createSession([clue], formativeTerms);
  assert.ok(useHint(practice));
  assert.equal(practice.questions[0].eliminated.length, 2);
  assert.equal(practice.answered, 0);
});
