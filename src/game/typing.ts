export function keyMatchesExpected(key: string, expected: string): boolean {
  if (expected === " ") {
    return key === " " || key === "Spacebar";
  }

  if (key.length !== 1) {
    return false;
  }

  if (/^[a-z]$/i.test(expected)) {
    return key.toLowerCase() === expected.toLowerCase();
  }

  return key === expected;
}

export function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  const tag = target.tagName.toLowerCase();
  return (
    target.isContentEditable ||
    tag === "input" ||
    tag === "textarea" ||
    tag === "select"
  );
}

export function isWordBoundary(sentence: string, nextIndex: number): boolean {
  return nextIndex >= sentence.length || sentence[nextIndex] === " ";
}
