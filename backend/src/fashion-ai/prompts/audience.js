// [style-designer merge] NEW file. One place that turns { gender, age } into the words the two prompts need.
//
//   gender: "male" | "female" | "boy" | "girl"
//           ("boy" / "girl" is the old way to say a TEENAGE boy / girl, so it still works)
//   age:    "adult" | "teen" | "child"
//           (default "adult", but "boy" / "girl" without an age mean "teen")
//
// Called with nothing (or only "male" / "female" / "boy" / "girl") it gives exactly the words the prompts used before.
const words = {
  male: {
    adult: { possessive: "men's", person: "man", titleWord: "مردانه" },
    teen: { possessive: "teen boys'", person: "teenage boy", titleWord: "پسرانه" },
    child: { possessive: "boys'", person: "young boy", titleWord: "پسرانه" },
  },
  female: {
    adult: { possessive: "women's", person: "woman", titleWord: "زنانه" },
    teen: { possessive: "teen girls'", person: "teenage girl", titleWord: "دخترانه" },
    child: { possessive: "girls'", person: "young girl", titleWord: "دخترانه" },
  },
};

export function resolveAudience({ gender = "male", age } = {}) {
  const sex = gender === "female" || gender === "girl" ? "female" : "male";
  const legacyTeen = gender === "boy" || gender === "girl";
  const resolvedAge = ["adult", "teen", "child"].includes(age) ? age : legacyTeen ? "teen" : "adult";
  return { sex, age: resolvedAge, ...words[sex][resolvedAge] };
}

export default resolveAudience;
