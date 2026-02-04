/**
 * Parse @ElementName tokens from a prompt string
 * Returns array of unique element names found
 */
export function parseElementNames(prompt: string): string[] {
  // Match @ElementName patterns (alphanumeric, underscores, hyphens)
  const regex = /@([A-Za-z][A-Za-z0-9_-]*)/g;
  const matches = prompt.matchAll(regex);
  const names = new Set<string>();

  for (const match of matches) {
    names.add(match[1]);
  }

  return Array.from(names);
}

/**
 * Check if a position in the prompt is after an @ symbol
 * Used for autocomplete trigger detection
 */
export function getElementMentionAtCursor(
  text: string,
  cursorPosition: number
): { start: number; query: string } | null {
  // Look backwards from cursor to find @
  let start = cursorPosition - 1;

  while (start >= 0) {
    const char = text[start];

    // If we hit a space or newline before @, no mention
    if (char === " " || char === "\n" || char === "\t") {
      return null;
    }

    // Found the @ symbol
    if (char === "@") {
      const query = text.slice(start + 1, cursorPosition);
      // Validate query only contains valid chars
      if (/^[A-Za-z][A-Za-z0-9_-]*$/.test(query) || query === "") {
        return { start, query };
      }
      return null;
    }

    start--;
  }

  return null;
}

/**
 * Insert element name at the mention position
 */
export function insertElementMention(
  text: string,
  mentionStart: number,
  cursorPosition: number,
  elementName: string
): { newText: string; newCursorPosition: number } {
  const before = text.slice(0, mentionStart);
  const after = text.slice(cursorPosition);
  const newText = `${before}@${elementName} ${after}`;
  const newCursorPosition = mentionStart + elementName.length + 2; // +2 for @ and space

  return { newText, newCursorPosition };
}
