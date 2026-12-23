// Turn editor HTML into one line of plain text.
export const plainText = (html: string) =>
  html
    .replace(/<[^>]*>/g, ' ')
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
      block
        .replace(/<br[^>]*>/g, '\n')
        .replace(/<[^>]*>/g, '')
        .replace(/&(?:nbsp|lt|gt|quot|#39|amp);/g, (entity) => ENTITIES[entity])
        .trim()
    );
