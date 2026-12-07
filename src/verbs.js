// Each use has two translation cards and a separate Spanish identification question.
const uses = [
  {
    id: "possession", verb: "Tener", label: "la posesión", meaning: "possession", classLabel: "possessions",
    examples: [["Ana tiene una bicicleta.", "Ana has a bicycle.", ["Ana has a bike."]], ["Pablo tiene un reloj.", "Pablo has a watch."]],
    clue: "Clara tiene dos bufandas.", distractors: ["age", "hair", "needs"],
  },
  {
    id: "hair", verb: "Tener", label: "el pelo", meaning: "hair",
    examples: [["Clara tiene el pelo largo.", "Clara has long hair."], ["Luis tiene el pelo negro.", "Luis has black hair."]],
    clue: "Eva tiene el pelo rubio.", distractors: ["eyes", "skin", "family"],
  },
  {
    id: "skin", verb: "Tener", label: "el color de la piel", meaning: "skin color",
    examples: [["Ana tiene la piel clara.", "Ana has light skin.", ["Ana has fair skin."]], ["Luis tiene la piel oscura.", "Luis has dark skin."]],
    clue: "Eva tiene la piel clara.", distractors: ["hair", "eyes", "age"],
  },
  {
    id: "family", verb: "Tener", label: "la familia", meaning: "family",
    examples: [["Eva tiene dos hermanos.", "Eva has two brothers.", ["Eva has two siblings."]], ["Pablo tiene una hija.", "Pablo has a daughter."]],
    clue: "Ana tiene tres hermanas.", distractors: ["age", "needs", "obligations"],
  },
  {
    id: "age", verb: "Tener", label: "la edad", meaning: "age",
    examples: [["Luis tiene doce años.", "Luis is twelve years old.", ["Luis is 12 years old.", "Luis is twelve.", "Luis is 12."]], ["Ana tiene diez años.", "Ana is ten years old.", ["Ana is 10 years old.", "Ana is ten.", "Ana is 10."]]],
    clue: "Eva tiene quince años.", distractors: ["family", "eyes", "obligations"],
  },
  {
    id: "eyes", verb: "Tener", label: "los ojos", meaning: "eyes",
    examples: [["Rosa tiene los ojos verdes.", "Rosa has green eyes."], ["Eva tiene los ojos azules.", "Eva has blue eyes."]],
    clue: "Luis tiene los ojos marrones.", distractors: ["hair", "skin", "age"],
  },
  {
    id: "needs", verb: "Tener", label: "las necesidades físicas", meaning: "physical needs",
    examples: [["Ana y Pablo tienen frío.", "Ana and Pablo are cold.", ["Ana and Pablo feel cold."]], ["Pablo tiene frío.", "Pablo is cold.", ["Pablo feels cold."]]],
    clue: "Luis y Eva tienen frío.", distractors: ["obligations", "family", "possession"],
  },
  {
    id: "obligations", verb: "Tener", label: "las obligaciones", meaning: "obligations", detail: "tener que + infinitive",
    examples: [["Luis tiene que estudiar.", "Luis has to study.", ["Luis must study."]], ["Ana y Eva tienen que leer.", "Ana and Eva have to read.", ["Ana and Eva must read."]]],
    clue: "Rosa tiene que hacer la tarea.", distractors: ["needs", "age", "possession"],
  },
  {
    id: "description", verb: "Ser", label: "la descripción", meaning: "description", detail: "appearance",
    examples: [["Ana es alta.", "Ana is tall."], ["El abrigo de Luis es negro.", "Luis's coat is black."]],
    clue: "Los ojos de Eva son verdes.", distractors: ["characteristic", "relationship", "age"],
  },
  {
    id: "characteristic", verb: "Ser", label: "la característica", meaning: "characteristic", detail: "personality",
    examples: [["Pablo es paciente.", "Pablo is patient."], ["Rosa es amable.", "Rosa is kind."]],
    clue: "Luis es cariñoso.", distractors: ["description", "relationship", "possession"],
  },
  {
    id: "relationship", verb: "Ser", label: "la relación", meaning: "relationship",
    examples: [["Eva es mi prima.", "Eva is my cousin."], ["Pablo es mi tío.", "Pablo is my uncle."]],
    clue: "Clara es mi hermana.", distractors: ["description", "characteristic", "age"],
  },
];

const englishLabels = new Map(uses.map(use => [use.id, use.meaning]));

export const verbTerms = uses.flatMap(({ id, verb, label, meaning, detail, examples }) =>
  examples.map(([es, en, englishAlternatives = []], index) => ({
    id: `verbs-${id}-${index + 1}`, es, en, englishAlternatives, category: verb, family: id,
    equivalent: `verbs-${id}-${index + 1}`, useLabel: `${label} · ${meaning}${detail ? ` (${detail})` : ""}`,
  })),
);

export const tenerUseNames = uses.filter(use => use.verb === "Tener").map(use => ({
  id: `verbs-${use.id}-label`,
  es: use.label,
  en: use.classLabel ?? use.meaning,
  englishAlternatives: use.classLabel ? [use.meaning] : [],
  category: use.verb,
  family: "use-name",
  equivalent: `verbs-${use.id}-label`,
}));

export const verbChallenges = uses.map(({ id, verb, meaning, classLabel, clue, distractors }) => ({
  id: `verbs-${id}-use`,
  category: verb,
  family: id,
  es: `«${clue}» ¿Qué uso de ${verb.toLowerCase()} es?`,
  en: meaning,
  englishAlternatives: classLabel ? [classLabel] : [],
  challenge: { answerLanguage: "en", distractors: distractors.map(key => englishLabels.get(key)) },
}));
