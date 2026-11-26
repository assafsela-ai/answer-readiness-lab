const ignored = new Set(
  "a an and are as at be by can could do does for from had has have how i if in is it its me my of on or our should so than that the their there they this to use was were what when where which who will with would you your".split(" ")
);

function tokens(text) {
  return (text.normalize("NFKC").toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [])
    .map((word) => word.length > 4 ? word.replace(/s$/, "") : word);
}

function containsPhrase(text, phrase) {
  const query = tokens(phrase);
  return query.length > 0 && ` ${tokens(text).join(" ")} `.includes(` ${query.join(" ")} `);
}

export function passages(text) {
  return text.trim().split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean);
}

export function matchExpected(blocks, groups) {
  if (!groups.length || groups.some((group) => !group.length)) return [];
  return blocks.filter((block) =>
    groups.every((group) => group.some((phrase) => containsPhrase(block, phrase)))
  );
}

export function findCandidates(question, text, expected = []) {
  const terms = [...new Set(tokens(question).filter((word) => word.length > 1 && !ignored.has(word)))];
  const facts = [...new Set(expected.map((item) => item.trim()).filter(Boolean))];
  const candidates = passages(text)
    .map((block, index) => {
      const words = new Set(tokens(block));
      const matchedTerms = terms.filter((term) => words.has(term));
      const matchedFacts = facts.filter((phrase) => containsPhrase(block, phrase));
      return { index, text: block, matchedTerms, matchedFacts };
    })
    .filter((item) => item.matchedTerms.length || item.matchedFacts.length)
    .sort((a, b) => b.matchedFacts.length - a.matchedFacts.length || b.matchedTerms.length - a.matchedTerms.length);
  const missingPhrases = facts.filter((phrase) => !candidates.some((item) => item.matchedFacts.includes(phrase)));
  return { candidates: candidates.slice(0, 3), missingPhrases };
}
