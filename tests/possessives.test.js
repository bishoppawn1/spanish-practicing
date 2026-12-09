import test from "node:test";
import assert from "node:assert/strict";
import { possessiveTerms, possessiveChallenges } from "../src/possessives.js";
import { makeQuestion, createSession, submitTypedAnswer } from "../src/quiz.js";

test("each noun-number filter offers four distinct choices for every possessive exercise", () => {
  const all = [...possessiveTerms, ...possessiveChallenges];
  assert.equal(new Set(all.map(card => card.id)).size, 38);
  assert.equal(new Set(possessiveTerms.map(card => card.es)).size, 14);
  for (const category of ["Singular nouns", "Plural nouns"]) {
    const pool = possessiveTerms.filter(card => card.category === category);
    for (const card of all.filter(card => card.category === category)) {
      for (const direction of ["es-en", "en-es"]) {
        const q = makeQuestion(card, pool, direction);
        assert.match(q.prompt, /___/);
        assert.equal(new Set(q.options).size, 4);
        assert.ok(q.options.includes(q.answer));
        assert.equal(q.answer, card.challenge || direction === "es-en" ? card.en : card.es);
      }
    }
  }
});

test("tu and mi are possessives while tú and mí are pronouns", () => {
  for (const [answer, pronoun] of [["tu", "tú"], ["mi", "mí"]]) {
    const card = possessiveTerms.find(term => term.es === answer);
    for (const value of [answer, pronoun]) {
      const session = createSession([card], possessiveTerms, {direction: "en-es", mode: "typed"});
      submitTypedAnswer(session, value);
      assert.equal(session.correct, Number(value === answer));
    }
  }
});
