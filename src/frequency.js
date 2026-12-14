const general = [
  ["siempre", "always"],
  ["casi siempre", "almost always", { english: ["nearly always"] }],
  ["normalmente / generalmente", "usually", {
    english: ["normally", "generally"], spanish: ["usualmente", "por lo general"],
  }],
  ["a menudo / con frecuencia", "often", {
    english: ["frequently"], spanish: ["frecuentemente"], group: "often",
  }],
  ["muchas veces", "many times", { english: ["often"], group: "often" }],
  ["a veces", "sometimes", { english: ["at times"], group: "sometimes" }],
  ["de vez en cuando", "from time to time", {
    english: ["occasionally", "once in a while", "every now and then", "sometimes"],
    spanish: ["ocasionalmente"], group: "sometimes",
  }],
  ["rara vez / pocas veces", "rarely", {
    english: ["seldom", "infrequently"], spanish: ["raramente"], group: "rarely",
  }],
  ["casi nunca", "almost never", { english: ["hardly ever", "rarely"], group: "rarely" }],
  ["nunca / jamás", "never"],
];

const specific = [
  ["todos los días", "every day", { spanish: ["cada día", "diariamente"], english: ["daily"] }],
  ["todas las semanas", "every week", {
    spanish: ["cada semana", "semanalmente"], english: ["weekly"], group: "weekly",
  }],
  ["todos los meses", "every month", { spanish: ["cada mes", "mensualmente"], english: ["monthly"] }],
  ["todos los años", "every year", { spanish: ["cada año", "anualmente"], english: ["yearly", "annually"] }],
  ["los fines de semana", "on weekends", {
    spanish: ["cada fin de semana", "todos los fines de semana"],
    english: ["on the weekends", "every weekend", "at weekends"],
  }],
  ["cada dos días", "every other day", { english: ["every two days", "every 2 days"] }],
  ["dos veces al día", "twice a day", {
    spanish: ["dos veces por día"], english: ["twice daily", "two times a day", "twice per day"],
  }],
  ["una vez a la semana", "once a week", {
    spanish: ["una vez por semana"], english: ["once per week", "once weekly", "weekly"], group: "weekly",
  }],
  ["dos veces a la semana", "twice a week", {
    spanish: ["dos veces por semana"], english: ["twice per week", "two times a week", "twice weekly"],
  }],
  ["tres veces al mes", "three times a month", {
    spanish: ["tres veces por mes"], english: ["three times per month", "three times monthly"],
  }],
];

const groups = { "General frequency": general, "Specific timing": specific };
export const frequencyCategories = Object.keys(groups);
export const frequencyTerms = Object.entries(groups).flatMap(([category, entries]) =>
  entries.map(([es, en, alternatives = {}]) => {
    const id = `frequency-${en.replaceAll(" ", "-")}`;
    return {
      id, es, en, category, family: category,
      equivalent: alternatives.group ?? id,
      englishAlternatives: alternatives.english ?? [],
      spanishAlternatives: alternatives.spanish ?? [],
    };
  }),
);
