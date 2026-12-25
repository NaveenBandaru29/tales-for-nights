// The form and the API both use these, so they always agree.

/** The most a comment may hold, counted the way a reader sees it. */
export const COMMENT_LIMIT = 1000;

/** One emoji can be ten or more units of text. Nothing longer than this is even counted. */
const MAX_UNITS = 16 * COMMENT_LIMIT;

/** Control characters, and the marks that turn the direction of the text after them. */
const HIDDEN = /[\u0000-\u0009\u000B-\u001F\u007F-\u009F\u202A-\u202E\u2066-\u2069]/g;

/** A letter, a number, a sign or an emoji: something a reader can see. */
const VISIBLE = /[\p{L}\p{N}\p{P}\p{S}]/u;

/** How long a text looks: an emoji counts as one, also one made of several parts. */
export function commentLength(text: string): number {
  // A few old browsers cannot do this. The API still counts it right.
  if (typeof Intl.Segmenter !== 'function') return [...text].length;
  return [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(text)].length;
}

/** The text as it is stored: no hidden characters, and at most one empty line in a row. */
export const cleanComment = (text: string) =>
  text
    .replace(/\r\n?/g, '\n')
    .replace(/\t/g, ' ')
    .replace(HIDDEN, '')
    .replace(/\n\s*\n\s*\n/g, '\n\n')
    .trim();

/** What is wrong with a cleaned text, or null when it may be posted. */
export function commentError(text: string): string | null {
  if (!VISIBLE.test(text)) return 'Write something first.';
  if (text.length > MAX_UNITS || commentLength(text) > COMMENT_LIMIT) {
    return `Your comment is too long. Use up to ${COMMENT_LIMIT.toLocaleString('en')} characters.`;
  }
  return null;
}
