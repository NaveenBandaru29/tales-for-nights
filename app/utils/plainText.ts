/**
 * Replace what `pattern` finds up to the last `end`. A pattern that starts with "<"
 * looks for its end from every "<". After the last end that search always fails, and
 * a long text made of "<" would keep the server busy for half a minute.
 */
export function replaceUpTo(html: string, end: string, pattern: RegExp, by: string) {
  const last = html.lastIndexOf(end);
  if (last < 0) return html;
  const stop = last + end.length;
  return html.slice(0, stop).replace(pattern, by) + html.slice(stop);
}

const replaceTags = (html: string, by: string) => replaceUpTo(html, '>', /<[^>]*>/g, by);

// Turn editor HTML into one line of plain text.
export const plainText = (html: string) =>
  replaceTags(html, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** True when the editor holds no words and nothing else to show. */
export const isBlankHtml = (html: string) => !plainText(html) && !/<(?:img|table|hr)\b/i.test(html);

const ENTITIES: Record<string, string> = {
  '&nbsp;': ' ',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&amp;': '&',
};

// Turn editor HTML into its lines of plain text, one for each paragraph. An
// empty paragraph stays, because writers use it as a gap.
export const textParagraphs = (html: string) =>
  html
    .split(/<\/(?:p|h[1-6]|pre)>/)
    .slice(0, -1)
    .map((block) =>
      replaceTags(replaceUpTo(block, '>', /<br[^>]*>/g, '\n'), '')
        .replace(/&(?:nbsp|lt|gt|quot|#39|amp);/g, (entity) => ENTITIES[entity])
        .trim()
    );

/** The words of a piece as a reader sees them, without the empty lines. */
export const readableText = (html: string) =>
  textParagraphs(html).filter(Boolean).join('\n') || plainText(html);
