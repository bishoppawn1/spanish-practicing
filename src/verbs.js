// Each use has two translation cards and a separate Spanish identification question.
const uses = [
  {
    id: "age", verb: "Tener", label: "la edad", meaning: "age",
    examples: [["Luis tiene doce años.", "Luis is twelve years old.", ["Luis is 12 years old.", "Luis is twelve.", "Luis is 12."]], ["Ana tiene diez años.", "Ana is ten years old.", ["Ana is 10 years old.", "Ana is ten.", "Ana is 10."]]],
    clue: "Eva tiene quince años.", distractors: ["possession", "cold", "sleepiness"],
  },
  {
    id: "possession", verb: "Tener", label: "la posesión", meaning: "possession",
    examples: [["Ana tiene una bicicleta.", "Ana has a bicycle.", ["Ana has a bike."]], ["Pablo tiene un reloj.", "Pablo has a watch."]],
    clue: "Clara tiene dos bufandas.", distractors: ["age", "hunger", "fear"],
  },
  {
    id: "hunger", verb: "Tener", label: "el hambre", meaning: "hunger",
    examples: [["Pablo tiene hambre.", "Pablo is hungry."], ["Ana y Luis tienen hambre.", "Ana and Luis are hungry."]],
    clue: "Eva tiene hambre.", distractors: ["thirst", "heat", "sleepiness"],
  },
  {
    id: "thirst", verb: "Tener", label: "la sed", meaning: "thirst",
    examples: [["Rosa tiene sed.", "Rosa is thirsty."], ["Eva y Ana tienen sed.", "Eva and Ana are thirsty."]],
    clue: "Luis tiene sed.", distractors: ["hunger", "cold", "fear"],
  },
  {
    id: "heat", verb: "Tener", label: "el calor", meaning: "feeling hot",
    examples: [["Ana tiene calor.", "Ana feels hot.", ["Ana is hot."]], ["Luis y Eva tienen calor.", "Luis and Eva feel hot.", ["Luis and Eva are hot."]]],
    clue: "Rosa tiene calor.", distractors: ["cold", "thirst", "fear"],
  },
  {
    id: "cold", verb: "Tener", label: "el frío", meaning: "feeling cold",
    examples: [["Luis tiene frío.", "Luis feels cold.", ["Luis is cold."]], ["Ana y Rosa tienen frío.", "Ana and Rosa feel cold.", ["Ana and Rosa are cold."]]],
    clue: "Pablo tiene frío.", distractors: ["heat", "sleepiness", "hunger"],
  },
  {
    id: "sleepiness", verb: "Tener", label: "el sueño", meaning: "sleepiness",
    examples: [["Eva tiene sueño.", "Eva is sleepy."], ["Rosa y Luis tienen sueño.", "Rosa and Luis are sleepy."]],
    clue: "Clara tiene sueño.", distractors: ["fear", "cold", "thirst"],
  },
  {
    id: "fear", verb: "Tener", label: "el miedo", meaning: "fear",
    examples: [["Luis tiene miedo.", "Luis is afraid.", ["Luis is scared."]], ["Ana y Eva tienen miedo.", "Ana and Eva are afraid.", ["Ana and Eva are scared."]]],
    clue: "Rosa tiene miedo.", distractors: ["thirst", "hunger", "heat"],
  },
  {
    id: "description", verb: "Ser", label: "la descripción", meaning: "description (appearance)",
    examples: [["Ana es alta.", "Ana is tall."], ["El abrigo de Luis es negro.", "Luis's coat is black."]],
    clue: "Los ojos de Eva son verdes.", distractors: ["characteristic", "relationship", "age"],
  },
  {
    id: "characteristic", verb: "Ser", label: "la característica", meaning: "characteristic (personality)",
    examples: [["Pablo es paciente.", "Pablo is patient."], ["Rosa es amable.", "Rosa is kind."]],
    clue: "Luis es cariñoso.", distractors: ["description", "relationship", "possession"],
  },
  {
    id: "relationship", verb: "Ser", label: "la relación", meaning: "relationship",
    examples: [["Eva es mi prima.", "Eva is my cousin."], ["Pablo es mi tío.", "Pablo is my uncle."]],
    clue: "Clara es mi hermana.", distractors: ["description", "characteristic", "age"],
  },
];

const labels = new Map(uses.map(use => [use.id, use.label]));

export const verbTerms = uses.flatMap(({ id, verb, meaning, examples }) =>
  examples.map(([es, en, englishAlternatives = []], index) => ({
    id: `verbs-${id}-${index + 1}`, es, en, englishAlternatives, category: verb, family: id,
    equivalent: `verbs-${id}-${index + 1}`, useLabel: `${labels.get(id)} · ${meaning}`,
  })),
);

export const verbChallenges = uses.map(({ id, verb, label, clue, distractors }) => ({
  id: `verbs-${id}-use`,
  category: verb,
  family: id,
  es: `«${clue}» ¿Qué uso de ${verb.toLowerCase()} es?`,
  en: label,
  challenge: { distractors: distractors.map(key => labels.get(key)) },
}));
