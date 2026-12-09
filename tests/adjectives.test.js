import test from "node:test";
import assert from "node:assert/strict";
import { adjectiveCategories, adjectiveTerms, adjectiveChallenges } from "../src/adjectives.js";
import { formativeTerms } from "../src/formative.js";
import { makeQuestion, createSession, submitTypedAnswer } from "../src/quiz.js";

test("each adjective filter supports four distinct adjective choices in both directions", () => {
  assert.equal(adjectiveTerms.length, 37);
  assert.equal(adjectiveChallenges.length, 10);
  const all = [...adjectiveTerms, ...adjectiveChallenges];
  assert.equal(new Set(all.map(card => card.id)).size, all.length);
  for (const category of adjectiveCategories) {
    const terms = adjectiveTerms.filter(term => term.category === category);
    for (const term of terms) {
      assert.ok(formativeTerms.some(source => source.es === term.es && source.en === term.en));
    }
    for (const card of all.filter(card => card.category === category)) {
      for (const direction of ["en-es", "es-en"]) {
        const q = makeQuestion(card, terms, direction);
        assert.equal(new Set(q.options).size, 4);
        assert.ok(q.options.every(option => terms.some(term => term[q.direction === "es-en" ? "en" : "es"] === option)));
        assert.ok(q.options.includes(q.answer));
      }
    }
  }
});

test("adjective translation cards accept alternate source words and feminine forms", () => {
  for (const [meaning, translations] of [
    ["annoying", ["molestoso", "fastidioso", "molestosa", "fastidiosa"]],
    ["handsome", ["guapo", "guapa"]],
    ["smart", ["inteligente"]],
  ]) {
    const term = adjectiveTerms.find(card => card.en === meaning);
    for (const translation of translations) {
      const session = createSession([term], adjectiveTerms, {direction: "en-es", mode: "typed"});
      submitTypedAnswer(session, translation);
      assert.equal(session.correct, 1, translation);
    }
  }
});
