import React from 'react';
import { AbsoluteFill, Easing, Freeze, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { Video } from '@remotion/media';
import { endOf, FPS, timeOf } from './edit.mjs';

const glide = Easing.bezier(0.5, 0, 0.12, 1);
const push = Easing.bezier(0.7, 0, 0.12, 1);
const both = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const mix = (a, b, k) => a + (b - a) * k;
export const sec = (s) => Math.round(s * FPS);

const cursorAt = (log, f) => log.cursor[Math.max(0, Math.min(log.cursor.length - 1, Math.round(f)))];

function camera(shot, log, t) {
  const point = (p) => (Array.isArray(p) ? p : cursorAt(log, p.f).slice(0, 2));
  const key = ([, p, s, at]) => [...point(p), s, ...(at ?? [960, 540])];
  const keys = shot.cam;
  let i = keys.findIndex((k) => k[0] > t);
  if (i === 0) i = 1;
  let v;
  if (i < 0) v = key(keys[keys.length - 1]);
  else {
    const a = key(keys[i - 1]), b = key(keys[i]);
    const k = glide(Math.max(0, Math.min(1, (t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]))));
    v = a.map((x, n) => (n === 2 ? a[2] * (b[2] / a[2]) ** k : mix(x, b[n], k)));
  }
  let [cx, cy, s, sx, sy] = v;
  let x = sx - cx * s, y = sy - cy * s;
  if (s >= 1.4999) { x = Math.min(0, Math.max(1920 - 1280 * s, x)); y = Math.min(0, Math.max(1080 - 720 * s, y)); }
  return { x, y, s };
}

function Cursor({ log, frame, cam, clicks, t }) {
  const [x, y] = cursorAt(log, frame);
  const near = clicks.map((c) => t - c).find((d) => d > -0.12 && d < 0.5);
  const press = near === undefined ? 1 : interpolate(near, [-0.12, 0, 0.16], [1, 0.8, 1], both);
  const ring = near !== undefined && near >= 0 ? near / 0.5 : null;
  const px = cam.x + x * cam.s, py = cam.y + y * cam.s;
  return (
    <>
      {ring !== null && <div style={{ position: 'absolute', left: px - 46, top: py - 46, width: 92, height: 92, borderRadius: '50%', border: '4px solid #D9A45F', opacity: (1 - ring) * 0.9, transform: `scale(${0.3 + Easing.out(Easing.cubic)(ring) * 0.9})` }} />}
      <svg width="54" height="62" viewBox="0 0 27 31" style={{ position: 'absolute', left: px - 4, top: py - 3, transform: `scale(${press})`, transformOrigin: '4px 3px', filter: 'drop-shadow(0 4px 7px rgba(0,0,0,.42))' }}>
        <path d="M2 1.5v23.2l5.9-5.4 3.8 8.8 4.2-1.8-3.8-8.6h8.1z" fill="#FFFDF8" stroke="#1B1813" strokeWidth="1.7" strokeLinejoin="round" />
      </svg>
    </>
  );
}

const Footage = ({ take, first, rate = 1 }) => (
  <Video src={staticFile(`footage/${take}.mp4`)} trimBefore={first} playbackRate={rate} muted style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
);

export function Shot({ shot, log }) {
  const now = useCurrentFrame() + sec(shot.from), t = now / FPS;
  const seg = endOf(shot.seg, log.cursor.length);
  const part = seg.find(([a, b]) => t >= a && t < b) ?? seg[seg.length - 1];
  const frame = part[2] + Math.min(1, (t - part[0]) / (part[1] - part[0])) * (part[3] - part[2]);
  const cam = camera(shot, log, t);
  const clicks = log.clicks.map((f) => timeOf(seg, f)).filter((c) => c !== null);
  const isCard = Math.max(0, Math.min(1, (1.5 - cam.s) / 0.25));

  const move = { opacity: 1, x: 0, y: 0, scale: 1, origin: '50% 50%' };
  if (shot.enter) {
    const [kind, dur] = shot.enter, raw = Math.min(1, (t - shot.from) / dur), k = push(raw);
    if (kind === 'fade') move.opacity = raw;
    if (kind === 'up') move.y = 1080 * (1 - k);
    if (kind === 'rise') move.y = 1080 * (1 - Easing.out(Easing.cubic)(raw));
    if (kind === 'left') move.x = 1920 * (1 - k);
  }
  if (shot.exit) {
    const [kind, dur] = shot.exit, raw = Math.max(0, (t - (shot.to - dur)) / dur), k = push(raw);
    if (kind === 'fade' && raw > 0) move.opacity = 1 - raw;
    if (kind === 'up' && raw > 0) move.y = -1080 * k;
    if (kind === 'left' && raw > 0) move.x = -1920 * k;
    // The sent piece becomes the first row of the review queue.
    if (kind === 'queue' && raw > 0) { move.scale = mix(1, 0.3, k); move.y = mix(0, 190, k); move.x = mix(0, -250, k); move.opacity = interpolate(raw, [0.72, 1], [1, 0], both); }
  }
  const ground = shot.light ? '#E8E3D6' : '#080706';
  const shrinking = move.scale < 1;
  const showCursor = !shot.bare && (!shot.show || (t >= shot.show[0] && t < shot.show[1]));
  const swept = shot.sweep ? timeOf(seg, shot.sweep) : null;
  const radius = swept !== null && t >= swept ? push(Math.min(1, (t - swept) / 1.25)) * 1420 : null;
  const [bx, by] = shot.sweep ? cursorAt(log, shot.sweep) : [0, 0];

  return (
    <AbsoluteFill style={{ backgroundColor: shrinking ? 'transparent' : ground, opacity: move.opacity, transform: `translate(${move.x}px, ${move.y}px) scale(${move.scale})`, overflow: 'hidden', borderRadius: shrinking ? 40 : 0 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1280, height: 720, transformOrigin: '0 0', transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.s})`, overflow: 'hidden', borderRadius: 14 * isCard,
        boxShadow: isCard ? `0 0 0 1.5px ${shot.light ? 'rgba(27,24,19,.16)' : 'rgba(217,164,95,.26)'}, 0 40px 90px rgba(0,0,0,${shot.light ? 0.16 : 0.6})` : 'none' }}>
        {seg.map(([a, b, c, d]) => (
          <Sequence key={a} layout="none" from={sec(a) - sec(shot.from)} durationInFrames={sec(b) - sec(a)}>
            <Footage take={shot.take} first={c} rate={(d - c) / (sec(b) - sec(a))} />
          </Sequence>
        ))}
        {radius !== null && radius < 1420 && (
          <div style={{ position: 'absolute', inset: 0, maskImage: `radial-gradient(circle at ${bx}px ${by}px, transparent ${Math.max(0, radius - 14)}px, #000 ${radius}px)` }}>
            <Freeze frame={0}><Footage take={shot.take} first={shot.sweep - 2} /></Freeze>
          </div>
        )}
      </div>
      {showCursor && <Cursor log={log} frame={frame} cam={cam} clicks={clicks} t={t} />}
    </AbsoluteFill>
  );
}
