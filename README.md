# ¡Hola! — Spanish Practicing

**[Open the app on GitHub Pages](https://bishoppawn1.github.io/spanish-practicing/)**

A text-only learning app for Spanish greetings, introductions, calendar vocabulary, weather, activities, food, and common expressions. Includes all 98 cards from [Spanish Greetings and Introductions Wes](https://quizlet.com/1203332246/spanish-greetings-and-introductions-wes-flash-cards/) by Maritza_Wesberry, plus 60 distinct entries from the five worksheets supplied by the user. No flashcard images, accounts, backend, or API keys.

## Practice

- Choose **Multiple choice** or **Type the answer** before starting. In typed mode, enter an answer or use **Speak answer** for browser speech recognition when available, then confirm it. In either mode, **I got the answer correct** and **I got the answer wrong** let you self-check aloud without selecting or typing. These buttons work during practice and tests.
- Click **Start practicing** for shuffled questions.
- A card is marked practiced the first time it appears in a practice round. Later rounds select only cards not yet shown, so (for example) a 20-card round followed by a 30-card round uses 30 different cards. The setup shows how many new cards remain; if fewer remain than requested, the round uses all remaining new cards. **Reset practiced cards** clears this history so every card can be selected again.
- During practice, use **Mark as already done** on a card to reduce its chance of appearing in future sessions. Incorrect confirmed answers are saved as difficult cards and receive a much higher selection weight. This history stays in this browser and can be changed by marking a card done again after a miss.
- After a skip, the card goes second in the remaining pile (one card ahead of it). Answer it correctly and it goes fourth (three cards ahead). Answer it correctly again and it goes into a random slot in the remaining pile. A correct answer at that final appearance completes it. Another skip restarts this sequence. If the pile is too short for a scheduled position, the card goes at the end.
- A wrong answer finishes that card for the round and records a miss, including during a skip review. Use the results screen to start a separate round of missed cards. Cards answered correctly on the first try are complete immediately.
- Sessions mix English → Spanish and Spanish → English questions by default, initially alternating languages with a random starting language; skipped questions may change that order. You can also select a single direction. Choose 10, 20, 30, 40, 50, or all 158 questions.
- In multiple-choice mode, select an answer; in typed mode, enter or dictate one. Press **Confirm answer** to submit. Typed answers accept contracted and expanded forms (for example, “I'm” and “I am”), either side of a slash-separated alternative, or the full displayed answer. Equivalent title forms such as “sir” and “Mr.” can be entered separately. For gender shorthand such as `amigo/a` or `encantado(a)`, either the masculine or feminine form is accepted. Formal/familiar labels, `(Yo)`, `(name)`, and parenthetical title abbreviations are optional. Spanish formal/familiar verb forms still need to match the prompt. Correct answers display a large green **Correct!** banner.
- Track **correct out of answered** by unique card. The answered count increases on the first confirmed answer; the correct count increases when the card is completed correctly. Repeat reviews do not inflate either count. The progress bar tracks completed cards.
- The **Skipped** counter records each skip during the session, including skipping the same question again. It stays separate from the score and resets with a new session.
- In multiple-choice mode, **Hint** removes two wrong choices, without counting an answer. Distractors match the kind of answer requested where the set has enough choices.
- Related distractors prioritize the formal/familiar versions of the same name, age, and origin questions when available. Source slash-separated answers stay intact.
- **Show correct answer** is available before answering in both formats. Revealing does not affect the score or prevent an answer. After a wrong answer or skip, the button appears next to **Continue to next question**; the answer stays hidden until revealed.
- **Skip** is available during practice. It leaves the score and answered count unchanged; after you continue, the skipped card returns directly after the next card. A practice session finishes after every card has met its review requirement.
- After a practice round, choose **Test these cards** to take a test on the exact same cards in a newly randomized order. Tests have no skip button and score one attempt per card; missed answers are shown in results without being requeued.
- Choose **Review** on the results screen to practice the missed cards. Repeat that set even after a perfect score, or drill just the cards missed again. Each course keeps its latest missed set available from setup in this browser.
- Browse or search all 158 terms in Vocabulary. Switching tabs preserves the session; returning to setup or reloading starts fresh.
- Use keys **1–4** to select a multiple-choice answer, or Tab and Enter to navigate. There is no timer.

## Development

Use Node.js 22+ for tests/build and Python 3 for the preview server. No npm dependencies need to be installed.

```sh
npm run dev
```

Open http://127.0.0.1:5173. JavaScript modules require HTTP instead of opening `index.html` directly.

```sh
npm test
npm run build
```

`dist/` contains only publishable static files. Relative paths support the GitHub Pages project URL. Google Fonts supplies typography with local sans-serif fallbacks; all learning content and app logic are bundled locally.

## GitHub Pages

The workflow tests, builds, and deploys pushes to `main`. In **Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions** once. Then run **Test and deploy GitHub Pages** from Actions, or push a commit. The app is published at:

https://bishoppawn1.github.io/spanish-practicing/

## Vocabulary source notes

All 98 source entries are included, including synonymous cards. Images are intentionally omitted. Accents, capitalization, spacing, apostrophes, and ellipses were lightly standardized (for example, `Perdón`, `mío`, `Quién`, `días`, and `frío`). The source's `el profesor / el maestro` translation was corrected from “teacher (male/female)” to “teacher (male).” Equivalent or overlapping translations are excluded from each other's distractor choices to avoid ambiguous questions.

The 60 added entries were transcribed from the printed Spanish and English columns in `IMG_0208.heic` through `IMG_0212.heic`. Repeated rows across photos (`hacer la tarea`, `las papas fritas`, `la pizza`, and `también`) appear once. The worksheet spelling and translation were corrected in these places: `A mi` → `A mí`, `Depués de` → `después de`, `to iceskate` → `To ice-skate`, `soft drinks` → `soft drink` for singular `el refresco`, and `tv` → `TV`. Capitalization and ellipses were standardized. The handwritten tracing column was not treated as new vocabulary. Close meanings such as `practicar deportes`/`jugar deportes`, `leer libros`/`leer un libro`, and `patinar`/`patinar sobre hielo` are excluded from each other's distractors.

Edit vocabulary and equivalence groups in `src/cards.js`. Keep the source link and notes up to date. Agent workflow and push requirements are in [AGENTS.md](./AGENTS.md).

## La Familia y la Ropa

[Open the separate family and clothing quiz](https://bishoppawn1.github.io/spanish-practicing/?quiz=familia-y-ropa). It includes all 136 vocabulary cards from the [Formative practice set](https://app.formative.com/practice/sets/6aea007546fabf7aa4bca372) and 18 original questions with Spanish prompts and answers. A full round contains 154 questions. Select any combination of **Clothing** (including accessories), **Family**, and **Other** (verbs, places, descriptions, colors, and weather). A Spanish clue belongs to the category of its answer. Choose a question pool and enter the exact number of available cards to practice, from one to all remaining cards. **Spanish questions only** draws from the 18 clues. A skipped card can appear again for review during the round. The course menu saves completed practice cards in this browser, including Spanish clues. Returning to setup or reloading keeps that progress. New rounds draw from the remaining cards, and cards still awaiting review stay eligible. **Reset course progress** makes the full set available again.

The vocabulary follows the source order and keeps alternate terms together. Spanish spelling corrections include `pelirrojo`, `grosero`, and `el reloj`. Translations use “red-haired” for *pelirrojo*, “rude” for *grosero*, “careful” for *cuidadoso*, and “countryside” for *el campo*. The sunglasses card specifies *las gafas de sol*. The weather cards use natural English, including “it's cool,” “it's raining,” and “it's snowing.” Clothing entries use “high heels” and “swimsuit.”

## Tener y ser

[Open the Tener y ser quiz](https://bishoppawn1.github.io/spanish-practicing/?quiz=tener-y-ser). Each use has two sentence translations and one Spanish question asking you to identify the use in English. The eight tener topics are possession, hair, skin color, family, age, eyes, physical needs, and obligations (*tener que* + infinitive). The ser questions distinguish physical description, personality characteristics, and relationships. Search the quiz terms by sentence or use to see examples with their Spanish and English labels.

Choose **Tener use names only** to translate the eight category names in either direction. For example, “physical needs” pairs with *las necesidades físicas*. These cards also appear in the full course.

Choose Tener, Ser, or both. The quiz shares the family course’s question counts, language directions, answer formats, hints, skip reviews, scoring, missed-card review, and end-of-round test. Each course saves its own completed cards.

## Descriptive adjectives

[Open the descriptive adjectives quiz](https://bishoppawn1.github.io/spanish-practicing/?quiz=descriptive-adjectives). Practice appearance, personality, colors, and other descriptions from La Familia y la Ropa. All 37 cards are direct translations. Choose English to Spanish, Spanish to English, or both. For “annoying,” either *fastidioso* or *molestoso* is correct. Translation cards accept masculine and feminine adjective forms. This course saves its own progress and missed cards.

## Frequency words

[Open the frequency words quiz](https://bishoppawn1.github.io/spanish-practicing/?quiz=frequency-words). Translate 20 common expressions in either direction. Choose **General frequency** for terms like *siempre* and *a veces*, **Specific timing** for phrases like *dos veces al día*, or both. The quiz accepts either term in a pair such as *nunca / jamás* and saves progress separately.
