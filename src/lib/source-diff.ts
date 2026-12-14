export function changedExcerpt(before: string, after: string) {
  let first = 0;
  while (first < before.length && first < after.length && before[first] === after[first]) first++;
  const start = Math.max(0, first - 70);
  return { previous: before.slice(start, first + 130), current: after.slice(start, first + 130) };
}

export function canonicalTesseraTerms(text: string) {
  return text.replace(/Last updated \d+ (?:minutes?|hours?|days?) ago/g, "Last updated [relative]");
}
