// Words on the preview picture of a tale. The picture has one font, with Latin
// letters only, and a letter it does not have would come out as an empty box.

const EMOJI = /(?![©®™])\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}\uFE0E\uFE0F\u200D\u20E3]/gu;

/** The letters in app/assets/tale-card/InstrumentSerif.ttf. */
const IN_FONT =
  /^[ -~\u00A0-\u00A3\u00A5\u00A7-\u00AB\u00AE-\u00B0\u00B4\u00B6-\u00B8\u00BA\u00BB\u00BF-\u0107\u010A-\u0113\u0116-\u011B\u011E-\u0123\u0126\u0127\u012A\u012B\u012E-\u0133\u0136\u0137\u0139-\u013E\u0141-\u0148\u014A-\u014D\u0150-\u015B\u015E-\u0161\u0164\u0165\u016A-\u017E\u0218-\u021B\u1E80-\u1E85\u1E9E\u1EF2\u1EF3\u2013\u2014\u2018-\u201A\u201C-\u201E\u2022\u2026\u2039\u203A\u20AC\u2122\u2212]+$/;

/** The text without emoji, or null when the font cannot write all of it. */
export function cardText(text?: string | null) {
  const line = (text ?? '').normalize('NFC').replace(EMOJI, '').replace(/\s+/g, ' ').trim();
  return IN_FONT.test(line) ? line : null;
}
