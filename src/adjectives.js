import { formativeTerms } from "./formative.js?v=20261209-2";

const groups = {
  Appearance: ["athletic", "tall", "short", "blonde", "red-haired", "beautiful", "handsome", "ugly", "young", "old"],
  Personality: ["kind", "nice", "loving", "careful", "friendly", "strict", "smart", "patient", "rude", "annoying", "unpleasant"],
  Colors: ["black", "brown", "blue", "gray", "green", "white"],
  "Other descriptions": ["big", "small", "long", "interesting", "boring", "cold", "hot", "tight", "loose", "medium"],
};
export const adjectiveCategories = Object.keys(groups);

const englishAlternatives = {
  blonde: ["blond"], handsome: ["good-looking"], beautiful: ["pretty"],
  smart: ["intelligent"], gray: ["grey"], big: ["large"],
};
const categoryByMeaning = new Map(Object.entries(groups).flatMap(([category, meanings]) =>
  meanings.map(meaning => [meaning, category]),
));

export const adjectiveTerms = formativeTerms.filter(term => categoryByMeaning.has(term.en)).map(term => ({
  ...term,
  category: categoryByMeaning.get(term.en),
  englishAlternatives: englishAlternatives[term.en] ?? [],
  spanishAlternatives: term.es.split(" / ").flatMap(word => {
    if (word.endsWith("o")) return [word.slice(0, -1) + "a"];
    return word === "mediana" ? ["mediano"] : [];
  }),
  equivalent: ["handsome", "beautiful"].includes(term.en) ? "attractive" : term.equivalent,
}));

// Use masculine singular subjects for clues whose answers use the source's masculine forms.
const clues = [
  ["handsome", "Ana dice que su hermano es guapo y que su tío es alto. ¿Cómo es su hermano?", ["tall", "short", "old"]],
  ["young", "Luis tiene doce años y su abuelo tiene ochenta años. ¿Luis es joven o viejo?", ["old", "blonde", "red-haired"]],
  ["tall", "Pablo es bajo y su hermano es alto. ¿Cómo es el hermano de Pablo?", ["short", "young", "athletic"]],
  ["smart", "Eva dice que su primo es inteligente y que su tío es paciente. ¿Cómo es su primo?", ["patient", "rude", "strict"]],
  ["annoying", "Luis dice que su primo es molestoso y que su hermano es cuidadoso. ¿Cómo es su primo?", ["careful", "friendly", "loving"]],
  ["patient", "Mi hermano es estricto y mi abuelo es paciente. ¿Cómo es mi abuelo?", ["strict", "smart", "kind"]],
  ["green", "Ana lleva un abrigo verde y un vestido azul. ¿De qué color es el abrigo?", ["blue", "gray", "white"]],
  ["black", "El pelo de Pablo es negro y sus ojos son verdes. ¿De qué color es su pelo?", ["green", "brown", "gray"]],
  ["long", "Mi abrigo es largo y mi suéter es pequeño. ¿Cómo es mi abrigo?", ["small", "big", "tight"]],
  ["loose", "El suéter de Luis es flojo y su abrigo es apretado. ¿Cómo es su suéter?", ["tight", "long", "small"]],
];
const termsByMeaning = new Map(adjectiveTerms.map(term => [term.en, term]));

export const adjectiveChallenges = clues.map(([meaning, prompt, distractors]) => {
  const term = termsByMeaning.get(meaning);
  return {
    id: `adjective-clue-${term.id}`, category: term.category, family: "Challenge",
    es: prompt, en: term.es,
    challenge: { distractors: distractors.map(key => termsByMeaning.get(key).es) },
  };
});
