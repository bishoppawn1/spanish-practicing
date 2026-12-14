import { cards } from "./cards.js?v=20261213-1";
import { formativeChallenges, formativeTerms } from "./formative.js?v=20261213-1";
import { verbTerms, verbChallenges, tenerUseNames } from "./verbs.js?v=20261213-1";
import { adjectiveCategories, adjectiveTerms } from "./adjectives.js?v=20261213-1";
import { frequencyCategories, frequencyTerms } from "./frequency.js?v=20261213-1";
import {
  shuffle,
  createSession,
  skipQuestion,
  advanceQuestion,
  useHint,
  selectAnswer,
  confirmAnswer,
  submitTypedAnswer,
  unpracticedCards,
  markAnswerCorrect,
  markAnswerWrong,
} from "./quiz.js?v=20261213-1";

const answerFormatOptions = '<option value="multiple-choice">Multiple choice</option><option value="typed">Type the answer</option>';

const main = document.querySelector("#main");
const practiceTab = document.querySelector("#practice-tab");
const formativeTab = document.querySelector("#formative-tab");
const verbsTab = document.querySelector("#verbs-tab");
const adjectivesTab = document.querySelector("#adjectives-tab");
const frequencyTab = document.querySelector("#frequency-tab");
const vocabularyTab = document.querySelector("#vocabulary-tab");
let session = null;
const sessions = { original: null, formative: null, verbs: null, adjectives: null, frequency: null };
let activeSet = "original";
let direction = "mixed";
let count = cards.length;
let mode = "multiple-choice";
let screen = "home";
let speechRecognition = null;
const progressStorageKey = "spanish-practicing-card-progress-v1";
const cardProgress = loadCardProgress();
const practiceHistoryKey = "spanish-practicing-practiced-cards-v1";
const practicedCardIds = new Set(loadPracticeHistory(practiceHistoryKey, cards));
function createCourse({ title, intro, categories, terms, challenges = [], useNames, historyKey, categoryOf }) {
  const pool = [...terms, ...challenges];
  return {
    title, intro, categories, terms, historyKey, pool, categoryOf,
    pools: {
      all: { label: challenges.length ? "Vocabulary and Spanish questions" : "Vocabulary", cards: pool },
      ...(challenges.length ? { clues: { label: "Spanish questions only", cards: challenges } } : {}),
      ...(useNames ? { names: { label: "Tener use names only", cards: useNames } } : {}),
    },
    completed: new Set(loadPracticeHistory(historyKey, pool)),
    selectedCategories: new Set(categories),
    direction: "mixed",
    count: null,
    selectedPool: "all",
    mode: "multiple-choice",
  };
}
const courses = {
  formative: createCourse({
    title: "La Familia y la Ropa",
    intro: `A separate quiz with ${formativeTerms.length} Formative terms and ${formativeChallenges.length} Spanish questions.`,
    categories: ["Clothing", "Family", "Other"],
    terms: formativeTerms, challenges: formativeChallenges,
    historyKey: "spanish-practicing-formative-completed-v1",
    categoryOf: quizCategory,
  }),
  adjectives: createCourse({
    title: "Descriptive adjectives",
    intro: `Practice ${adjectiveTerms.length} adjectives from La Familia y la Ropa in English and Spanish.`,
    categories: adjectiveCategories,
    terms: adjectiveTerms,
    historyKey: "spanish-practicing-adjectives-completed-v1",
    categoryOf: card => card.category,
  }),
  frequency: createCourse({
    title: "Frequency words",
    intro: `Practice ${frequencyTerms.length} words and phrases for how often something happens.`,
    categories: frequencyCategories,
    terms: frequencyTerms,
    historyKey: "spanish-practicing-frequency-completed-v1",
    categoryOf: card => card.category,
  }),
  verbs: createCourse({
    title: "Tener y ser",
    intro: "Practice tener for possession, hair, skin color, family, age, eyes, physical needs, and obligations (tener que). For ser, description covers appearance, characteristic covers personality, and relationship tells how people are related.",
    categories: ["Tener", "Ser"],
    terms: [...verbTerms, ...tenerUseNames], challenges: verbChallenges, useNames: tenerUseNames,
    historyKey: "spanish-practicing-tener-ser-completed-v1",
    categoryOf: card => card.category,
  }),
};
const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
const displayAnswer = (value) =>
  value
    .replace(/\s*\(name\)/gi, "")
    .replace(/\(yo\)\s*/gi, "")
    .replace(/o\(a\)/gi, "o/a");
const arrow = '<span aria-hidden="true">↗</span>';

function setScreen(name) {
  screen = name;
  const tabs = { original: practiceTab, formative: formativeTab, verbs: verbsTab, adjectives: adjectivesTab, frequency: frequencyTab, vocabulary: vocabularyTab };
  const current = name === "vocabulary" ? vocabularyTab : tabs[activeSet];
  for (const tab of Object.values(tabs)) {
    tab.classList.toggle("active", tab === current);
    if (tab === current) tab.setAttribute("aria-current", "page");
    else tab.removeAttribute("aria-current");
  }
}
function focusHeading() {
  main.querySelector("h1")?.focus();
}

function loadCardProgress() {
  try {
    const stored = JSON.parse(localStorage.getItem(progressStorageKey) ?? "{}");
    return stored && typeof stored === "object" && !Array.isArray(stored)
      ? stored
      : {};
  } catch {
    return {};
  }
}

function saveCardProgress() {
  try {
    localStorage.setItem(progressStorageKey, JSON.stringify(cardProgress));
  } catch {
    // Keep this session usable when browser storage is unavailable.
  }
}

function loadPracticeHistory(key, pool) {
  try {
    const stored = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(stored)
      ? stored.filter((id) => pool.some((card) => card.id === id))
      : [];
  } catch {
    return [];
  }
}

function savePracticeHistory(key, ids) {
  try {
    localStorage.setItem(
      key,
      JSON.stringify([...ids]),
    );
  } catch {
    // Keep practice available when browser storage is unavailable.
  }
}

const lastMissed = {};
function missedStorageKey() {
  return `spanish-practicing-${activeSet}-last-missed-v1`;
}

function showSavedReviewButton() {
  const pool = courses[activeSet]?.pool ?? cards;
  if (!lastMissed[activeSet]) {
    const ids = new Set(loadPracticeHistory(missedStorageKey(), pool));
    lastMissed[activeSet] = pool.filter(card => ids.has(card.id));
  }
  const saved = lastMissed[activeSet];
  if (!saved.length) return;
  const button = document.createElement("button");
  button.className = "secondary";
  button.textContent = `Review last missed cards (${saved.length})`;
  button.onclick = () => startReview(saved);
  main.querySelector(".setup-card").append(button);
}

function markPracticed(card) {
  if (!practicedCardIds.has(card.id)) {
    practicedCardIds.add(card.id);
    savePracticeHistory(practiceHistoryKey, practicedCardIds);
  }
}

function updatePracticeAvailability() {
  const available = cards.length - practicedCardIds.size;
  const length = document.querySelector("#count");
  const start = document.querySelector("#start");
  const status = document.querySelector("#practice-history");
  if (!length || !start || !status) return;
  const requested = Number(length.value);
  const roundSize = Math.min(requested, available);
  status.textContent = `${practicedCardIds.size} of ${cards.length} cards practiced · ${available} new cards available${available < requested ? ` · next round will contain ${roundSize}` : ""}`;
  start.disabled = available === 0;
  start.innerHTML = available
    ? `Start practicing ${roundSize === requested ? requested : roundSize} new ${roundSize === 1 ? "card" : "cards"} ${arrow}`
    : "No new cards available";
}

function practiceWeights() {
  return Object.fromEntries(
    cards.map((card) => {
      const progress = cardProgress[card.id] ?? {};
      const weight = progress.done
        ? 0.1
        : 1 + Math.min(10, Math.max(0, Number(progress.misses) || 0)) * 4;
      return [card.id, weight];
    }),
  );
}

function markCardDone(card, done) {
  const progress =
    cardProgress[card.id] && typeof cardProgress[card.id] === "object"
      ? cardProgress[card.id]
      : (cardProgress[card.id] = { misses: 0 });
  progress.done = done;
  saveCardProgress();
}

function recordMiss(card) {
  const progress =
    cardProgress[card.id] && typeof cardProgress[card.id] === "object"
      ? cardProgress[card.id]
      : (cardProgress[card.id] = { misses: 0 });
  progress.done = false;
  progress.misses = Math.min(10, (Number(progress.misses) || 0) + 1);
  saveCardProgress();
}

function showHome() {
  if (courses[activeSet]) return showCourseHome();
  setScreen("home");
  main.innerHTML = `
    <section class="welcome"><div><h1 tabindex="-1">Spanish practice</h1><p class="intro">${cards.length} terms: greetings, introductions, calendar, weather, activities, food, and expressions.</p></div></section>
    <section class="home-grid" aria-label="Practice setup"><div class="setup-card"><h2>Practice setup</h2><div class="setup-options"><label>Practice direction<select id="direction"><option value="mixed">Both English and Spanish</option><option value="es-en">Spanish → English</option><option value="en-es">English → Spanish</option></select></label><label>Session length<select id="count"><option value="10">10 questions</option><option value="20">20 questions</option><option value="30">30 questions</option><option value="40">40 questions</option><option value="50">50 questions</option><option value="${cards.length}">All ${cards.length} questions</option></select></label><label>Answer format<select id="mode">${answerFormatOptions}</select></label></div><button class="primary start" id="start">Start practicing ${arrow}</button><p class="muted" id="practice-history" role="status"></p><button class="text-button" id="reset-practice">Reset practiced cards</button></div><aside class="topics-card"><h2>Vocabulary</h2><p class="muted">Review or search all ${cards.length} Spanish terms and their English translations.</p><button id="browse" class="text-button">View vocabulary <span aria-hidden="true">→</span></button></aside></section>`;
  showSavedReviewButton();
  document.querySelector("#direction").value = direction;
  document.querySelector("#count").value = String(count);
  document.querySelector("#mode").value = mode;
  document.querySelector("#direction").onchange = (event) => {
    direction = event.target.value;
  };
  document.querySelector("#mode").onchange = (event) => {
    mode = event.target.value;
  };
  document.querySelector("#count").onchange = (event) => {
    count = Number(event.target.value);
    updatePracticeAvailability();
  };
  document.querySelector("#start").onclick = startNewRound;
  document.querySelector("#reset-practice").onclick = () => {
    practicedCardIds.clear();
    savePracticeHistory(practiceHistoryKey, practicedCardIds);
    updatePracticeAvailability();
  };
  updatePracticeAvailability();
  document.querySelector("#browse").onclick = () => showVocabulary();
}
function quizCategory({ category }) {
  if (category === "Accessories" || category === "Clothing") return "Clothing";
  if (category === "Family") return "Family";
  return "Other";
}

function selectedCourseCards(pool) {
  const course = courses[activeSet];
  return pool.filter(card => course.selectedCategories.has(course.categoryOf(card)));
}

function unfinishedCourseCards() {
  const course = courses[activeSet];
  return unpracticedCards(course.pools[course.selectedPool].cards, course.completed);
}

function updateCourseAvailability(syncCount = false) {
  const course = courses[activeSet];
  const unfinished = unfinishedCourseCards();
  const remaining = selectedCourseCards(unfinished).length;
  for (const category of course.categories) {
    const count = unfinished.filter(card => course.categoryOf(card) === category).length;
    document.querySelector(`[data-remaining="${category}"]`).textContent = `(${count} left)`;
  }
  const input = document.querySelector("#formative-count");
  input.max = String(remaining);
  input.disabled = remaining === 0;
  if (syncCount) input.value = remaining ? String(Math.min(course.count ?? remaining, remaining)) : "";
  const size = input.valueAsNumber;
  const valid = remaining > 0 && input.validity.valid;
  const start = document.querySelector("#start-formative");
  start.disabled = !valid;
  start.textContent = valid ? `Start practicing ${size} ${size === 1 ? "card" : "cards"}`
    : remaining || !course.selectedCategories.size ? "Start practicing" : "No cards remaining";
  document.querySelector("#formative-history").textContent =
    `${course.completed.size} of ${course.pool.length} cards completed · ${remaining} remaining for this selection` +
    (!course.selectedCategories.size ? " · Select at least one category." : remaining && !valid ? ` · Enter a whole number from 1 to ${remaining}.` : "");
  document.querySelector("#reset-formative").disabled = course.completed.size === 0;
}

function showCourseHome() {
  const course = courses[activeSet];
  const poolSelector = Object.keys(course.pools).length > 1
    ? `<label>Question pool<select id="formative-pool">${Object.entries(course.pools).map(([key, pool]) => `<option value="${key}">${pool.label}</option>`).join("")}</select></label>` : "";
  setScreen("course-home");
  main.innerHTML = `<section class="welcome"><div><h1 tabindex="-1">${course.title}</h1><p class="intro">${course.intro}</p></div></section><section class="home-grid" aria-label="${course.title} quiz setup"><div class="setup-card"><h2>Quiz setup</h2>
    <fieldset id="quiz-categories"><legend>Categories</legend>
      ${course.categories.map(name => `<label><input type="checkbox" value="${name}" ${course.selectedCategories.has(name) ? "checked" : ""}> ${name} <span data-remaining="${name}"></span></label>`).join("")}
    </fieldset>
    <div class="setup-options"><label>Vocabulary direction<select id="formative-direction"><option value="mixed">Both English and Spanish</option><option value="es-en">Spanish → English</option><option value="en-es">English → Spanish</option></select></label>${poolSelector}<label>Number of questions<input id="formative-count" type="number" inputmode="numeric" min="1" step="1" required aria-describedby="formative-history"></label><label>Answer format<select id="formative-mode">${answerFormatOptions}</select></label></div><button class="primary start" id="start-formative">Start practicing</button><p class="muted" id="formative-history" role="status"></p><button class="text-button" id="reset-formative">Reset course progress</button></div><aside class="topics-card"><h2>Quiz terms</h2><p class="muted">Review the ${course.terms.length} terms in this quiz.</p><button id="browse-formative" class="text-button">View quiz terms <span aria-hidden="true">→</span></button></aside></section>`;
  showSavedReviewButton();
  document.querySelector("#quiz-categories").onchange = ({ target }) => {
    if (target.checked) course.selectedCategories.add(target.value);
    else course.selectedCategories.delete(target.value);
    updateCourseAvailability(true);
  };
  document.querySelector("#formative-direction").value = course.direction;
  document.querySelector("#formative-mode").value = course.mode;
  document.querySelector("#formative-direction").onchange = (event) => { course.direction = event.target.value; };
  const poolInput = document.querySelector("#formative-pool");
  if (poolInput) {
    poolInput.value = course.selectedPool;
    poolInput.onchange = () => {
      course.selectedPool = poolInput.value;
      updateCourseAvailability(true);
    };
  }
  document.querySelector("#formative-count").oninput = (event) => {
    if (event.target.validity.valid) course.count = event.target.valueAsNumber;
    updateCourseAvailability();
  };
  document.querySelector("#formative-mode").onchange = (event) => { course.mode = event.target.value; };
  document.querySelector("#reset-formative").onclick = () => {
    course.completed.clear();
    savePracticeHistory(course.historyKey, course.completed);
    updateCourseAvailability(true);
  };
  updateCourseAvailability(true);
  document.querySelector("#start-formative").onclick = startNewRound;
  document.querySelector("#browse-formative").onclick = () => showVocabulary(course);
}
function startNewRound() {
  const course = courses[activeSet];
  if (course) {
    const remaining = selectedCourseCards(unfinishedCourseCards());
    if (!remaining.length) {
      sessions[activeSet] = session = null;
      return showHome();
    }
    const size = Math.min(remaining.length, course.count ?? remaining.length);
    if (remaining.length === size) return startSession(remaining);
    if (size === 1 || course.selectedPool !== "all") return startSession(remaining, size);
    const terms = shuffle(remaining.filter(card => !card.challenge));
    const clues = shuffle(remaining.filter(card => card.challenge));
    const targetClues = Math.min(Math.ceil(size / 5), Math.max(4, Math.round(size / 10)));
    const termCount = Math.min(terms.length, size - Math.min(clues.length, targetClues));
    startSession([...terms.slice(0, termCount), ...clues.slice(0, size - termCount)]);
    return;
  }
  const freshCards = unpracticedCards(cards, practicedCardIds);
  if (!freshCards.length) {
    showHome();
    return;
  }
  startSession(freshCards, Math.min(count, freshCards.length));
}
function showLinkedReviewSetup() {
  const course = courses[activeSet];
  setScreen("review-setup");
  main.innerHTML = `<section class="welcome"><h1 tabindex="-1">Missed-card quiz</h1></section>
    <section class="setup-card" aria-label="Missed-card quiz setup">
      <label>Answer format<select id="review-mode">${answerFormatOptions}</select></label>
      <button class="primary start" id="start-review">Start practicing ${linkedCards.length} ${linkedCards.length === 1 ? "card" : "cards"}</button>
    </section>`;
  const format = document.querySelector("#review-mode");
  format.value = course?.mode ?? mode;
  document.querySelector("#start-review").onclick = () => {
    if (course) course.mode = format.value;
    else mode = format.value;
    startReview(linkedCards);
  };
  focusHeading();
}

function returnToSetup() {
  const linkedReview = session.reviewSet === linkedCards;
  sessions[activeSet] = null;
  session = null;
  if (linkedReview) return showLinkedReviewSetup();
  showHome();
  focusHeading();
}

function startReview(selected, reviewSet = selected) {
  startSession(selected, selected.length, { reviewSet });
}

function startSession(selected, size = selected.length, { reviewSet = null, testMode = false } = {}) {
  const course = courses[activeSet];
  stopSpeechRecognition();
  const distractors = course && !reviewSet ? selectedCourseCards(course.terms) : course?.terms ?? cards;
  session = createSession(selected, distractors, {
    direction: course?.direction ?? direction,
    count: size,
    mode: course?.mode ?? mode,
    weights: course || reviewSet || testMode ? {} : practiceWeights(),
    testMode,
  });
  session.reviewSet = reviewSet;
  sessions[activeSet] = session;
  renderQuestion();
}

function renderQuestion(focusTarget) {
  const course = courses[activeSet];
  stopSpeechRecognition();
  if (session.index >= session.questions.length) return showResults();
  setScreen("question");
  const question = session.questions[session.index];
  if (activeSet === "original" && !session.testMode && !session.reviewSet) markPracticed(question.card);
  const response =
    session.responses[session.index] ??
    (session.questions[session.index]?.skipped
      ? { correct: false, choice: null }
      : null);
  if (course && !session.testMode && !session.reviewSet &&
      session.cardStates[question.card.id].complete && !course.completed.has(question.card.id)) {
    course.completed.add(question.card.id);
    savePracticeHistory(course.historyKey, course.completed);
  }
  const showCorrect = question.revealed || response?.correct;
  const total = session.questions.length;
  const isDone = Boolean(cardProgress[question.card.id]?.done);
  const directionLabel = question.direction === "es-es"
    ? "SPANISH → SPANISH"
    : question.direction === "es-en" ? "SPANISH → ENGLISH" : "ENGLISH → SPANISH";
  const answerLanguage = question.direction === "es-en" ? "en" : "es";
  const promptLanguage = question.direction === "en-es" ? "en" : "es";
  const taskLabel = question.card.challenge ? "ANSWER" : "MEANING";
  main.innerHTML = `<section class="practice-shell"><div class="practice-top"><button class="text-button" id="back">← ${course ? "Quiz" : "Practice"} setup</button><span class="pill">${session.testMode ? "TEST · " : ""}${directionLabel}</span></div><div class="progress-heading"><span>Question <b>${session.index + 1}</b> of ${total}</span><div class="session-stats"><span id="score" role="status"><b>${session.correct}</b> correct out of <b>${session.answered}</b> answered</span>${session.testMode ? "" : `<span id="skipped-count" role="status"><b>${session.skipCount}</b> skipped</span>`}</div></div><progress max="${session.totalCards}" value="${session.completed}" aria-label="Cards completed">${session.completed} / ${session.totalCards}</progress><div class="question-card"><div class="question-meta"><span class="eyebrow">${session.testMode ? "TEST · " : ""}${session.mode === "typed" ? "TYPE THE" : "CHOOSE THE"} ${answerLanguage === "en" ? "ENGLISH" : "SPANISH"} ${taskLabel}</span>${activeSet === "original" ? `<button id="mark-done" class="known-toggle" type="button" aria-pressed="${isDone}">${isDone ? "Marked as already done" : "Mark as already done"}</button>` : ""}</div>${response ? `<div tabindex="-1" class="feedback ${response.correct ? "success" : "try-again"}"><strong><span aria-hidden="true">${response.correct ? "✓" : response.choice === null ? "→" : "✕"}</span> ${response.correct ? "Correct!" : response.choice === null ? "Skipped" : "Incorrect"}</strong>${response.reviewPending && response.correct ? "<span>This card will appear again.</span>" : ""}${question.skipped && !question.revealed ? "<span>Still unanswered. This question will appear again.</span>" : ""}</div>` : ""}<h1 tabindex="-1" lang="${promptLanguage}">${escapeHtml(question.prompt)}</h1>${question.revealed ? `<p class="revealed-answer" role="status" tabindex="-1">Correct answer: <strong lang="${answerLanguage}">${escapeHtml(displayAnswer(question.answer))}</strong></p>` : ""}${question.eliminated.length ? '<p class="question-hint" role="status">Two wrong choices removed.</p>' : ""}${
    session.mode === "typed"
      ? `<div class="typed-answer"><label for="typed-answer">Your answer</label><div class="typed-controls"><input id="typed-answer" type="text" autocomplete="off" value="${escapeHtml(response?.choice ?? "")}" ${response ? "disabled" : ""} aria-label="Your ${answerLanguage === "en" ? "English" : "Spanish"} answer"><button id="speak" class="secondary" type="button" ${response ? "disabled" : ""}>🎙 Speak answer</button></div><p id="speech-status" class="speech-status" role="status" aria-live="polite">Speech input uses your browser's speech recognition, when available.</p></div>`
      : `<div class="answers">${question.options
          .map((option, index) => {
            const right = showCorrect && option === question.answer;
            const wrong =
              response && !response.correct && option === response.choice;
            const eliminated = question.eliminated.includes(option);
            const selected = !response && question.selected === option;
            return `<button class="answer ${right ? "right" : ""} ${wrong ? "wrong" : ""} ${eliminated ? "eliminated" : ""} ${selected ? "selected" : ""}" aria-pressed="${selected}" data-choice="${index}" ${response || eliminated ? "disabled" : ""}><span class="answer-letter" aria-hidden="true">${String.fromCharCode(65 + index)}</span><span lang="${answerLanguage}">${escapeHtml(option)}</span>${right ? '<span class="answer-state">✓ Correct</span>' : wrong ? '<span class="answer-state">✕ Your answer</span>' : eliminated ? '<span class="answer-state">Removed by hint</span>' : selected ? '<span class="answer-state">Selected</span>' : ""}</button>`;
          })
          .join("")}</div>`
  }<div class="question-bottom">${response ? `<div class="feedback-actions">${!response.correct ? `<button id="reveal" class="secondary" ${question.revealed ? "disabled" : ""}>${question.revealed ? "Correct answer shown" : "Show correct answer"}</button>` : ""}<button id="next" class="primary">${!question.skipped && session.index + 1 === total ? "See results" : "Continue to next question"} <span aria-hidden="true">→</span></button></div>` : `<div class="question-tools">${session.mode === "multiple-choice" ? `<button id="hint" class="secondary" ${question.eliminated.length ? "disabled" : ""}>${question.eliminated.length ? "Hint used" : "Hint"}</button>` : ""}<button id="reveal" class="secondary" ${question.revealed ? "disabled" : ""}>${question.revealed ? "Correct answer shown" : "Show correct answer"}</button>${session.testMode ? "" : '<button id="skip" class="text-button">Skip <span aria-hidden="true">→</span></button>'}</div><div class="answer-actions"><button id="self-check" class="secondary" type="button">I got the answer correct</button><button id="self-check-wrong" class="secondary" type="button">I got the answer wrong</button><button id="confirm" class="primary" ${session.mode === "typed" ? "disabled" : question.selected === null ? "disabled" : ""}>Confirm answer</button></div>`}</div></div></section>`;
  document.querySelector("#back").onclick = returnToSetup;
  if (activeSet === "original")
    document.querySelector("#mark-done").onclick = () => {
      markCardDone(question.card, !cardProgress[question.card.id]?.done);
      renderQuestion("mark-done");
    };
  document.querySelectorAll("[data-choice]").forEach((button) => {
    button.onclick = () =>
      chooseAnswer(question.options[Number(button.dataset.choice)]);
  });
  if (response) {
    document.querySelector("#next").onclick = nextQuestion;
    const reveal = document.querySelector("#reveal");
    if (reveal)
      reveal.onclick = () => {
        question.revealed = true;
        renderQuestion("next");
      };
    document
      .querySelector(focusTarget ? `#${focusTarget}` : ".feedback")
      .focus();
  } else {
    document.querySelector("#reveal").onclick = () => {
      question.revealed = true;
      renderQuestion("revealed-answer");
    };
    if (session.mode === "typed") {
      const input = document.querySelector("#typed-answer");
      const confirm = document.querySelector("#confirm");
      confirm.disabled = !input.value.trim();
      input.oninput = () => {
        confirm.disabled = !input.value.trim();
      };
      input.onkeydown = (event) => {
        if (event.key === "Enter" && !confirm.disabled) confirm.click();
      };
      document.querySelector("#speak").onclick = toggleSpeechRecognition;
      if (focusTarget === "revealed-answer")
        document.querySelector(".revealed-answer").focus();
      else if (focusTarget === "mark-done")
        document.querySelector("#mark-done").focus();
      else if (focusTarget === "answer") input.focus();
      else if (focusTarget === "confirm")
        document.querySelector("#confirm").focus();
      else focusHeading();
    }
    document.querySelector("#confirm").onclick = () => {
      const submitted =
        session.mode === "typed"
          ? submitTypedAnswer(
              session,
              document.querySelector("#typed-answer").value,
            )
          : confirmAnswer(session);
      if (submitted) {
        const response = session.responses[session.index];
        if (activeSet === "original" && !response.correct) recordMiss(question.card);
        renderQuestion();
        announceResult();
      }
    };
    document.querySelector("#self-check").onclick = () => {
      if (markAnswerCorrect(session)) {
        renderQuestion();
        announceResult();
      }
    };
    document.querySelector("#self-check-wrong").onclick = () => {
      if (markAnswerWrong(session)) {
        if (activeSet === "original") recordMiss(question.card);
        renderQuestion();
        announceResult();
      }
    };
    const skip = document.querySelector("#skip");
    if (skip)
      skip.onclick = () => {
        if (skipQuestion(session)) {
          renderQuestion();
          announceResult();
        }
      };
    const hint = document.querySelector("#hint");
    if (hint)
      hint.onclick = () => {
        if (useHint(session)) renderQuestion("answer");
      };
    if (session.mode === "typed") return;
    if (focusTarget === "selection")
      document.querySelector('.answer[aria-pressed="true"]').focus();
    else if (focusTarget === "answer")
      document.querySelector(".answer:not(:disabled)").focus();
    else if (focusTarget === "confirm")
      document.querySelector("#confirm").focus();
    else if (focusTarget === "revealed-answer")
      document.querySelector(".revealed-answer").focus();
    else if (focusTarget === "mark-done")
      document.querySelector("#mark-done").focus();
    else focusHeading();
  }
}
function stopSpeechRecognition() {
  if (speechRecognition) {
    speechRecognition.onend = null;
    speechRecognition.stop();
    speechRecognition = null;
  }
}
function toggleSpeechRecognition() {
  const Recognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;
  const button = document.querySelector("#speak");
  const status = document.querySelector("#speech-status");
  if (!Recognition) {
    status.textContent =
      "Speech recognition is not available in this browser. You can type your answer instead.";
    button.disabled = true;
    return;
  }
  if (speechRecognition) {
    stopSpeechRecognition();
    button.textContent = "🎙 Speak answer";
    status.textContent = "Speech input stopped.";
    return;
  }
  const recognition = new Recognition();
  speechRecognition = recognition;
  recognition.lang =
    session.questions[session.index].direction === "es-en" ? "en-US" : "es-ES";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.onstart = () => {
    button.textContent = "Stop listening";
    status.textContent = "Listening…";
  };
  recognition.onresult = (event) => {
    document.querySelector("#typed-answer").value =
      event.results[0][0].transcript;
    document
      .querySelector("#typed-answer")
      .dispatchEvent(new Event("input", { bubbles: true }));
    status.textContent = `Heard: ${event.results[0][0].transcript}`;
  };
  recognition.onerror = (event) => {
    status.textContent =
      event.error === "not-allowed"
        ? "Microphone access was denied. You can type your answer instead."
        : "Speech input could not capture an answer. Try again or type it instead.";
  };
  recognition.onend = () => {
    if (speechRecognition === recognition) {
      speechRecognition = null;
      button.textContent = "🎙 Speak answer";
    }
  };
  try {
    recognition.start();
  } catch {
    speechRecognition = null;
    status.textContent =
      "Speech input could not start. You can type your answer instead.";
  }
}
function chooseAnswer(choice) {
  if (selectAnswer(session, choice)) renderQuestion("selection");
}
function announceResult() {
  const response =
    session.responses[session.index] ??
    (session.questions[session.index]?.skipped
      ? { correct: false, choice: null }
      : null);
  document.querySelector("#announcement").textContent = response.correct
    ? response.reviewPending
      ? `Correct. This card will appear again. ${session.correct} correct out of ${session.answered} answered.`
      : `Correct! ${session.correct} correct out of ${session.answered} answered.`
    : response.choice === null
      ? `Question skipped. ${session.skipCount} skipped so far. It remains unanswered and will appear again.`
      : "Incorrect. You can show the correct answer or continue.";
}
function nextQuestion() {
  document.querySelector("#announcement").textContent = "";
  if (advanceQuestion(session)) renderQuestion();
}

function showResults() {
  setScreen("results");
  const missed = Object.values(session.cardStates)
    .filter((state) => state.missed)
    .map((state) => state.card);
  const roundCards = Object.values(session.cardStates).map(state => state.card);
  const reviewSet = session.reviewSet;
  if (missed.length && !reviewSet) {
    lastMissed[activeSet] = missed;
    savePracticeHistory(missedStorageKey(), missed.map(card => card.id));
  }
  const percentage = Math.round((session.correct / session.answered) * 100);
  main.innerHTML = `<section class="results"><h1 tabindex="-1">${session.testMode ? "Test results" : courses[activeSet] ? "Quiz results" : "Practice results"}</h1><div class="result-score"><strong>${session.correct}<span> / ${session.answered}</span></strong><p>cards completed correctly out of ${session.answered} answered</p><p>${session.skipCount} skipped</p><span class="pill">${Number.isFinite(percentage) ? percentage : 0}% ACCURACY</span></div><div class="result-actions">${missed.length ? `<button id="retry" class="primary">Review ${missed.length} ${missed.length === 1 ? "miss" : "misses"} ${arrow}</button>` : ""}${!session.testMode ? `<button id="test-cards" class="${missed.length ? "secondary" : "primary"}">Test these ${session.totalCards} cards</button>` : ""}<button id="again" class="secondary">${reviewSet ? `Repeat ${roundCards.length === 1 ? "this card" : `these ${roundCards.length} cards`}` : "Practice again ↗"}</button>${reviewSet && reviewSet.length > roundCards.length ? `<button id="full-review" class="secondary">Review all ${reviewSet.length} original misses</button>` : ""}<button id="setup" class="text-button">Back to setup</button></div>${missed.length ? `<div class="review"><h2>Missed cards</h2>${missed.map((card) => `<div class="review-row"><span lang="es">${escapeHtml(card.es)}</span><span>${escapeHtml(card.en)}</span></div>`).join("")}</div>` : ""}</section>`;
  if (missed.length)
    document.querySelector("#retry").onclick = () => startReview(missed, reviewSet ?? missed);
  const testButton = document.querySelector("#test-cards");
  if (testButton) {
    testButton.onclick = () => startSession(roundCards, roundCards.length, { testMode: true, reviewSet });
  }
  document.querySelector("#again").onclick = reviewSet ? () => startReview(roundCards, reviewSet) : startNewRound;
  const fullReview = document.querySelector("#full-review");
  if (fullReview) fullReview.onclick = () => startReview(reviewSet);
  document.querySelector("#setup").onclick = returnToSetup;
  focusHeading();
}

function showVocabulary(course = null) {
  stopSpeechRecognition();
  const terms = course ? course.terms : cards;
  setScreen(course ? "course-vocabulary" : "vocabulary");
  main.innerHTML = `<section class="vocabulary"><h1 tabindex="-1">${course ? course.title : "Vocabulary"}</h1><p class="intro">All ${terms.length} Spanish terms and their English translations.</p><label class="search-label" for="search">Find a word or phrase</label><input id="search" type="search" placeholder="Search in Spanish or English" autocomplete="off"><div class="word-count" id="word-count" role="status"></div><div id="word-list"></div></section>`;
  const draw = () => {
    const simplify = (text) =>
      text
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "")
        .toLowerCase();
    const query = simplify(document.querySelector("#search").value.trim());
    const filtered = terms.filter((card) =>
      simplify(`${card.es} ${card.en} ${card.category} ${card.useLabel ?? ""}`).includes(query),
    );
    document.querySelector("#word-count").textContent =
      `${filtered.length} of ${terms.length} terms`;
    document.querySelector("#word-list").innerHTML = filtered.length
      ? filtered
          .map(
            (card) =>
              `<div class="word-row"><span class="word-number">${String(terms.indexOf(card) + 1).padStart(2, "0")}</span><strong lang="es">${escapeHtml(card.es)}</strong><span>${escapeHtml(card.en)}${card.useLabel ? `<small class="use-label">${escapeHtml(card.useLabel)}</small>` : ""}</span></div>`,
          )
          .join("")
      : '<p class="empty-state">No matching terms. Try another Spanish or English word.</p>';
  };
  document.querySelector("#search").oninput = draw;
  draw();
  focusHeading();
}
function activateSet(name) {
  activeSet = name;
  session = sessions[name];
  if (session) renderQuestion();
  else { showHome(); focusHeading(); }
}
practiceTab.onclick = () => activateSet("original");
formativeTab.onclick = () => activateSet("formative");
verbsTab.onclick = () => activateSet("verbs");
adjectivesTab.onclick = () => activateSet("adjectives");
frequencyTab.onclick = () => activateSet("frequency");
vocabularyTab.onclick = () => showVocabulary();
document.addEventListener("keydown", (event) => {
  if (
    screen !== "question" ||
    event.repeat ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey
  )
    return;
  if (/^(INPUT|SELECT|TEXTAREA)$/.test(event.target.tagName)) return;
  if (/^[1-4]$/.test(event.key) && !session.responses[session.index]) {
    event.preventDefault();
    chooseAnswer(
      session.questions[session.index].options[Number(event.key) - 1],
    );
  }
});
const params = new URLSearchParams(location.search);
const quizSlug = params.get("quiz");
if (quizSlug === "familia-y-ropa") activeSet = "formative";
if (quizSlug === "tener-y-ser") activeSet = "verbs";
if (quizSlug === "descriptive-adjectives" || quizSlug === "possessive-adjectives") activeSet = "adjectives";
if (quizSlug === "frequency-words") activeSet = "frequency";
const reviewIds = new Set((params.get("review") ?? "").split(","));
const linkedCards = (courses[activeSet]?.pool ?? cards).filter(card => reviewIds.has(card.id));
if (linkedCards.length) showLinkedReviewSetup();
else showHome();
