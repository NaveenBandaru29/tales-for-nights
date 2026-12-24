/* The shape of the stardust trail: a curve through the chapters, with dots and
   small stars scattered along it. No React here, only numbers. */

export interface Point {
  x: number;
  y: number;
}

export interface ChapterBox {
  top: number;
  height: number;
}

export interface TrailMark {
  /** Place on the trail, from 0 (start) to 1 (end). */
  at: number;
  d: string;
  /** `glow` is a round patch of soft light, `dots` a short row, `star` one star. */
  kind: 'glow' | 'dots' | 'star';
  width?: number;
  opacity: number;
}

/** Stops on wide screens: chapter, place down the chapter, place across the page. */
const WIDE_STOPS: [chapter: number, down: number, across: number][] = [
  [0, 0.77, 0.285],
  [0, 0.9, 0.4],
  [0, 0.98, 0.54],
  [1, 0.1, 0.66],
  [1, 0.34, 0.745],
  [1, 0.66, 0.755],
  [1, 0.92, 0.67],
  [2, 0.1, 0.53],
  [2, 0.34, 0.38],
  [2, 0.66, 0.285],
  [2, 0.95, 0.27],
  [3, 0.16, 0.32],
  [3, 0.36, 0.43],
  [3, 0.52, 0.56],
];

/** Stops on phones, where the picture stands above its card. */
const NARROW_STOPS: typeof WIDE_STOPS = [
  [0, 0.52, 0.16],
  [0, 0.78, 0.62],
  [1, 0.02, 0.9],
  [1, 0.5, 0.55],
  [1, 0.98, 0.1],
  [2, 0.5, 0.5],
  [2, 0.98, 0.9],
  [3, 0.4, 0.55],
  [3, 0.62, 0.3],
];

export function trailStops(width: number, boxes: ChapterBox[]): Point[] {
  const stops = width >= 700 ? WIDE_STOPS : NARROW_STOPS;
  return stops.map(([chapter, down, across]) => ({
    x: across * width,
    y: boxes[chapter].top + down * boxes[chapter].height,
  }));
}

/** A smooth curve through all stops (Catmull-Rom, written as cubic Béziers). */
export function curveThrough(points: Point[]) {
  const n = (value: number) => value.toFixed(1);
  let d = `M${n(points[0].x)} ${n(points[0].y)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const before = points[i - 1] ?? points[i];
    const from = points[i];
    const to = points[i + 1];
    const after = points[i + 2] ?? to;
    d += `C${n(from.x + (to.x - before.x) / 6)} ${n(from.y + (to.y - before.y) / 6)} ${n(to.x - (after.x - from.x) / 6)} ${n(to.y - (after.y - from.y) / 6)} ${n(to.x)} ${n(to.y)}`;
  }
  return d;
}

/** Repeats the same "random" numbers, so the stars stay put after a resize. */
function seededRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

function starPath({ x, y }: Point, radius: number, points: 4 | 8) {
  const steps = points * 2;
  let d = '';
  for (let i = 0; i < steps; i++) {
    const angle = (i / steps) * Math.PI * 2 - Math.PI / 2;
    const isTip = i % 2 === 0;
    // On an eight-pointed star every second tip is shorter.
    const tip = points === 8 && i % 4 === 2 ? radius * 0.5 : radius;
    const r = isTip ? tip : radius * (points === 8 ? 0.12 : 0.2);
    d += `${i ? 'L' : 'M'}${(x + Math.cos(angle) * r).toFixed(1)} ${(y + Math.sin(angle) * r).toFixed(1)}`;
  }
  return `${d}Z`;
}

const DOTS_PER_MARK = 6;

const STRANDS = [
  { spacing: 9, width: 2.4, opacity: 0.85, gap: 0, offset: () => 0 },
  { spacing: 8, width: 1.6, opacity: 0.6, gap: 0.12, offset: (at: number) => 34 + Math.sin(at * 21) * 16 },
  { spacing: 11, width: 1.6, opacity: 0.45, gap: 0.45, offset: (at: number) => -30 + Math.cos(at * 17) * 14 },
];

/** Everything that lights up along the trail, sorted from start to end. */
export function trailMarks(samples: Point[], length: number, scale: number): TrailMark[] {
  const random = seededRandom(29);
  const marks: TrailMark[] = [];

  // The point at a distance along the trail, moved sideways by `side`.
  const pointAt = (distance: number, side: number): Point => {
    const index = Math.min(samples.length - 2, Math.max(0, Math.round((distance / length) * (samples.length - 1))));
    const a = samples[index];
    const b = samples[index + 1];
    const step = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return { x: a.x - ((b.y - a.y) / step) * side, y: a.y + ((b.x - a.x) / step) * side };
  };

  // Soft light under the trail, a little brighter in some places than in others.
  for (let distance = 0; distance < length; distance += 34) {
    const { x, y } = pointAt(distance, Math.sin(distance / 90) * 12 * scale);
    const r = (46 + Math.sin(distance / 130) * 16) * (scale < 1 ? 0.7 : 1);
    marks.push({
      at: distance / length,
      d: `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`,
      kind: 'glow',
      opacity: 0.6 + Math.sin(distance / 170) * 0.4,
    });
  }

  for (const { spacing, width, opacity, gap, offset } of STRANDS) {
    for (let start = 0; start < length; start += spacing * DOTS_PER_MARK) {
      // Slow waves, so the side strands come and go in long pieces.
      if (gap && Math.sin((start / length) * 40 + width * 9 + spacing) < gap * 2 - 1) continue;
      let d = '';
      for (let i = 0; i < DOTS_PER_MARK && start + i * spacing < length; i++) {
        const distance = start + i * spacing;
        const { x, y } = pointAt(distance, offset(distance / length) * scale);
        d += `M${x.toFixed(1)} ${y.toFixed(1)}h.01`;
      }
      marks.push({ at: start / length, d, kind: 'dots', width, opacity });
    }
  }

  for (let distance = 20; distance < length; distance += 17 + random() * 20) {
    const side = (random() - 0.5) * 170 * scale;
    const isSpeck = random() < 0.45;
    const radius = isSpeck ? 1.6 + random() * 1.4 : 4 + random() * 6;
    marks.push({
      at: distance / length,
      d: starPath(pointAt(distance, side), radius, 4),
      kind: 'star',
      opacity: 0.55 + random() * 0.4,
    });
  }

  for (let distance = 90; distance < length; distance += 300 + random() * 160) {
    const side = (random() < 0.5 ? -1 : 1) * (26 + random() * 34) * scale;
    marks.push({
      at: distance / length,
      d: starPath(pointAt(distance, side), 17 + random() * 6, 8),
      kind: 'star',
      opacity: 0.9,
    });
  }

  return marks.sort((a, b) => a.at - b.at);
}
