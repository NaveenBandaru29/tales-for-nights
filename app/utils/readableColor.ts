/**
 * A colour a writer picked, made light or dark enough to read in the theme of the
 * reader. The hue stays. `--text-l-min` and `--text-l-max` in `globals.css` set the
 * limits, so the switch of the theme needs no script. The saved text keeps the
 * colour as it was picked.
 */
export const readableColor = (color: string) =>
  `oklch(from ${color} clamp(var(--text-l-min), l, var(--text-l-max)) c h)`;
