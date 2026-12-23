/**
 * Quote card image generator.
 *
 * Draws a portrait "paper and ink" card on a canvas and downloads it as a PNG.
 * It matches the dark design tokens used across the app.
 */

export type QuoteCardData = {
  /** Main text: the tale description, or the raw/charm content. */
  text: string;
  /** Optional heading, shown above the text. */
  title?: string;
  /** Author shown at the bottom. Without one, the card has no author line. */
  author?: string | null;
  /** Downloaded file name. Defaults to a slug of the title. */
  fileName?: string;
};

const WIDTH = 1080;
const HEIGHT = 1350;
const PAD_X = 104;
const TOP_LINE_Y = 140;
const TEXT_TOP = 270;
const FOOTER_Y = 1140;
const MAX_WIDTH = WIDTH - PAD_X * 2;
const SITE_NAME = "Tales for Nights";

const COLORS = {
  bg: "#0e0d0b",
  ink: "#f3eee3",
  brass: "#d9a45f",
  muted: "#a49d8e",
};

const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = 'system-ui, -apple-system, "Segoe UI", sans-serif';

function wrapParagraph(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";

  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function truncate(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let result = text;
  while (result.length > 1 && ctx.measureText(`${result}…`).width > maxWidth) {
    result = result.slice(0, -1);
  }
  return `${result}…`;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/** Convert stored rich-text HTML into readable plain text. */
export function stripHtml(html: string): string {
  if (!html) return "";
  if (typeof document === "undefined") {
    return html
      .replace(/<\/(p|div|li|h[1-6]|blockquote|tr)>/gi, "\n")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<[^>]+>/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }
  const withBreaks = html
    .replace(/<\/(p|div|li|h[1-6]|blockquote|tr)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "");

  // A parsed document never runs scripts or loads anything, `innerHTML` can.
  const text = new DOMParser().parseFromString(withBreaks, "text/html").body.textContent;
  return (text || "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Build the quote card on a canvas and return it as a PNG blob. */
export async function renderQuoteCard(data: QuoteCardData): Promise<Blob> {
  const body = (data.text || "").trim();
  if (!body) throw new Error("Nothing to draw on the quote card.");

  const title = (data.title || "").trim();
  const author = (data.author || "").trim();

  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not supported in this browser.");

  // Background.
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Short brass rule at the top.
  ctx.fillStyle = COLORS.brass;
  ctx.fillRect(PAD_X, TOP_LINE_Y, 64, 4);

  // Site name under the rule.
  ctx.fillStyle = COLORS.muted;
  ctx.font = `400 28px ${SANS}`;
  ctx.fillText(SITE_NAME, PAD_X, TOP_LINE_Y + 52);

  const available = FOOTER_Y - TEXT_TOP - 80;
  const hasTitle = Boolean(title);

  // Title heading: keep a fixed, readable size. Shrink it only when the title
  // itself is very long, never because the description is long.
  let titleSize = 64;
  let titleLineHeight = Math.round(titleSize * 1.45);
  let titleLines: string[] = [];
  if (hasTitle) {
    for (; titleSize >= 40; titleSize -= 2) {
      ctx.font = `600 ${titleSize}px ${SERIF}`;
      titleLineHeight = Math.round(titleSize * 1.45);
      titleLines = wrapParagraph(ctx, title, MAX_WIDTH);
      if (titleLines.length * titleLineHeight <= available * 0.6) break;
    }
  }

  const gap = hasTitle ? 44 : 0;
  const titleHeight = titleLines.length * titleLineHeight + gap;

  // Body: shrink to fit the space left under the title.
  const paragraphs = body
    .split(/\n+/)
    .map((paragraph) => paragraph.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  const buildBodyLines = (): string[] => {
    const lines: string[] = [];
    paragraphs.forEach((paragraph, index) => {
      if (index > 0) lines.push("");
      lines.push(...wrapParagraph(ctx, paragraph, MAX_WIDTH));
    });
    return lines;
  };

  let bodySize = hasTitle ? 32 : 60;
  let bodyLineHeight = Math.round(bodySize * 1.6);
  let bodyLines: string[] = [];

  for (; bodySize >= 24; bodySize -= 2) {
    ctx.font = `400 ${bodySize}px ${SERIF}`;
    bodyLineHeight = Math.round(bodySize * 1.6);
    bodyLines = buildBodyLines();
    if (titleHeight + bodyLines.length * bodyLineHeight <= available) break;
  }

  // Very long text: keep only the body lines that fit and mark the cut.
  const maxBodyLines = Math.floor((available - titleHeight) / bodyLineHeight);
  if (bodyLines.length > maxBodyLines && maxBodyLines > 0) {
    bodyLines = bodyLines.slice(0, maxBodyLines);
    const last = bodyLines.length - 1;
    ctx.font = `400 ${bodySize}px ${SERIF}`;
    bodyLines[last] = truncate(ctx, `${bodyLines[last]}…`, MAX_WIDTH);
  }

  ctx.textBaseline = "alphabetic";

  // Center the text block between the top rule and the author line, so short
  // cards do not look crammed against the top.
  const blockHeight = titleHeight + bodyLines.length * bodyLineHeight;
  let y = TEXT_TOP + Math.max(0, Math.round((available - blockHeight) / 2));

  // Title as heading.
  if (titleLines.length > 0) {
    ctx.fillStyle = COLORS.ink;
    ctx.font = `600 ${titleSize}px ${SERIF}`;
    for (const line of titleLines) {
      ctx.fillText(line, PAD_X, y);
      y += titleLineHeight;
    }
    y += gap;
  }

  // Description as subheading, or the quote itself when there is no title.
  ctx.fillStyle = hasTitle ? COLORS.muted : COLORS.ink;
  ctx.font = `400 ${bodySize}px ${SERIF}`;
  for (const line of bodyLines) {
    if (line === "") {
      y += Math.round(bodyLineHeight * 0.4);
      continue;
    }
    ctx.fillText(line, PAD_X, y);
    y += bodyLineHeight;
  }

  // Author at the bottom.
  if (author) {
    ctx.fillStyle = COLORS.muted;
    ctx.font = `400 28px ${SANS}`;
    ctx.fillText(truncate(ctx, `— ${author}`, MAX_WIDTH), PAD_X, FOOTER_Y);
  }

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Could not create the image."));
    }, "image/png");
  });
}

/** Render the quote card and start a PNG download. */
export async function downloadQuoteCard(data: QuoteCardData): Promise<void> {
  const blob = await renderQuoteCard(data);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = data.fileName || `${slugify(data.title || "quote-card")}.png`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
