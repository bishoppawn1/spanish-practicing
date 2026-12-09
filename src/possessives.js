// Each translation supplies the noun. Shared forms such as su also identify the owner.
const examples = [
  // Key, Spanish possessive, English possessive, noun, translation, plural, owner cues.
  ["my-coat", "mi", "my", "abrigo", "coat"],
  ["my-skirts", "mis", "my", "faldas", "skirts", true],
  ["tu-watch", "tu", "your", "reloj", "watch", false, null, "tú"],
  ["tu-glasses", "tus", "your", "lentes", "glasses", true, null, "tú"],
  ["usted-shirt", "su", "your", "camisa", "shirt", false, "de usted", "usted"],
  ["usted-rings", "sus", "your", "anillos", "rings", true, "de usted", "usted"],
  ["his-hat", "su", "his", "sombrero", "hat", false, "de él"],
  ["his-shoes", "sus", "his", "zapatos", "shoes", true, "de él"],
  ["her-scarf", "su", "her", "bufanda", "scarf", false, "de ella"],
  ["her-gloves", "sus", "her", "guantes", "gloves", true, "de ella"],
  ["its-house", "su", "its", "casa", "house", false, "del animal"],
  ["its-eyes", "sus", "its", "ojos", "eyes", true, "del animal"],
  ["our-uncle", "nuestro", "our", "tío", "uncle"],
  ["our-aunt", "nuestra", "our", "tía", "aunt"],
  ["our-uncles", "nuestros", "our", "tíos", "uncles", true],
  ["our-aunts", "nuestras", "our", "tías", "aunts", true],
  ["vosotros-brother", "vuestro", "your", "hermano", "brother", false, "de vosotros", "vosotros"],
  ["vosotros-sister", "vuestra", "your", "hermana", "sister", false, "de vosotros", "vosotros"],
  ["vosotros-hats", "vuestros", "your", "sombreros", "hats", true, "de vosotros", "vosotros"],
  ["vosotras-shirts", "vuestras", "your", "camisas", "shirts", true, "de vosotras", "vosotras"],
  ["ustedes-store", "su", "your", "tienda", "store", false, "de ustedes", "ustedes"],
  ["ustedes-houses", "sus", "your", "casas", "houses", true, "de ustedes", "ustedes"],
  ["their-school", "su", "their", "escuela", "school", false, "de ellos"],
  ["their-jackets", "sus", "their", "chaquetas", "jackets", true, "de ellas"],
];

export const possessiveTerms = examples.map(([key, es, en, noun, translation, plural, owner, address]) => {
  const spanish = `${es} ${noun}${owner ? ` (${owner})` : ""}`;
  const english = `${en} ${translation}${address ? ` (${address})` : ""}`;
  return {
    id: `possessive-${key}`, es, en, family: "possessive", equivalent: key,
    category: plural ? "Plural nouns" : "Singular nouns",
    prompts: { "es-en": `${spanish} → ___ ${translation}`, "en-es": `${english} → ___ ${noun}` },
    useLabel: `${spanish} · ${english}`,
  };
});

const blanks = [
  ["my-coat", "Yo tengo un abrigo. Es ___ abrigo.", ["mis", "tu", "su"]],
  ["my-skirts", "Yo tengo dos faldas. Son ___ faldas.", ["mi", "tus", "sus"]],
  ["tu-watch", "Tú tienes un reloj. Es ___ reloj.", ["tus", "mi", "su"]],
  ["tu-glasses", "Tú tienes unos lentes. Son ___ lentes.", ["tu", "mis", "sus"]],
  ["usted-shirt", "Usted tiene una camisa. Es ___ camisa.", ["sus", "tu", "mi"]],
  ["their-jackets", "Ellas tienen dos chaquetas. Son ___ chaquetas.", ["su", "tus", "mis"]],
  ["our-uncle", "El hermano de nuestra madre es ___ tío.", ["nuestra", "nuestros", "nuestras"]],
  ["our-aunt", "La hermana de nuestro padre es ___ tía.", ["nuestro", "nuestros", "nuestras"]],
  ["our-uncles", "Los hermanos de nuestra madre son ___ tíos.", ["nuestro", "nuestra", "nuestras"]],
  ["our-aunts", "Las hermanas de nuestro padre son ___ tías.", ["nuestro", "nuestra", "nuestros"]],
  ["vosotros-brother", "Vosotros tenéis un hermano. Es ___ hermano.", ["vuestra", "vuestros", "vuestras"]],
  ["vosotros-sister", "Vosotros tenéis una hermana. Es ___ hermana.", ["vuestro", "vuestros", "vuestras"]],
  ["vosotros-hats", "Vosotros tenéis dos sombreros. Son ___ sombreros.", ["vuestro", "vuestra", "vuestras"]],
  ["vosotras-shirts", "Vosotras tenéis dos camisas. Son ___ camisas.", ["vuestro", "vuestra", "vuestros"]],
];

export const possessiveChallenges = blanks.map(([key, prompt, distractors]) => {
  const term = possessiveTerms.find(card => card.equivalent === key);
  return {
    id: `${term.id}-blank`, category: term.category, family: term.family,
    es: prompt, en: term.es, challenge: { distractors },
  };
});
