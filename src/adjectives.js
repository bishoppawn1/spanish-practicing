import { formativeTerms } from "./formative.js?v=20261211-1";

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
