import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { Video } from '@remotion/media';
import { chapters, FPS, shots, titles } from './edit.mjs';
import { sec, Shot } from './Take.jsx';

const both = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const out = Easing.out(Easing.cubic);
const span = (from, to) => ({ from: sec(from), durationInFrames: sec(to) - sec(from) });
const useSeconds = () => useCurrentFrame() / FPS;

function Title({ title, sub, light, length }) {
  const t = useSeconds(), gone = interpolate(t, [length - 0.35, length], [0, 1], both);
  const word = (delay) => { const k = out(interpolate(t, [delay, delay + 0.6], [0, 1], both)); return { opacity: k * (1 - gone), transform: `translateY(${(1 - k) * 46 - gone * 20}px)` }; };
  return (
    <div style={{ position: 'absolute', left: 96, top: 388, width: 480, color: light ? '#1B1813' : '#F3EEE3' }}>
      <div style={{ fontFamily: 'Instrument Serif', fontSize: title.length > 7 ? 122 : 148, lineHeight: 1, letterSpacing: '-.015em', whiteSpace: 'nowrap', ...word(0.1) }}>{title}</div>
      <div style={{ fontFamily: 'Outfit', fontSize: 36, lineHeight: 1.3, marginTop: 24, width: 400, color: light ? '#6B6353' : '#A49D8E', ...word(0.35) }}>{sub}</div>
    </div>
  );
}

// The real quote card leaves the download button, then its dark paper fills the frame.
function QuoteCard() {
  const t = useSeconds();
  const inn = Easing.out(Easing.exp)(interpolate(t, [0, 0.9], [0, 1], both));
  const fill = Easing.bezier(0.7, 0, 0.2, 1)(interpolate(t, [2.9, 3.55], [0, 1], both));
  const scale = interpolate(inn, [0, 1], [0.05, 0.68]) + fill * 1.55;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: '#E8E3D6', opacity: inn * 0.82 }} />
      <div style={{ position: 'absolute', left: 420, top: -135, width: 1080, height: 1350, transform: `translate(${(1 - inn) * 60}px, ${(1 - inn) * 40}px) scale(${scale}) rotate(${(1 - inn) * -8}deg)`, borderRadius: 22 * (1 - fill), overflow: 'hidden', backgroundColor: '#0E0D0B', boxShadow: '0 60px 130px rgba(27,24,19,.38)' }}>
        <Img src={staticFile('quote-dark.png')} style={{ width: '100%', opacity: interpolate(fill, [0, 0.45], [1, 0], both) }} />
      </div>
      <AbsoluteFill style={{ backgroundColor: '#0E0D0B', opacity: interpolate(fill, [0.8, 1], [0, 1], both) }} />
    </AbsoluteFill>
  );
}

function Phone({ take, x, delay, leave, to, rate, first = 0 }) {
  const t = useSeconds();
  const k = out(interpolate(t, [delay, delay + 0.9], [0, 1], both));
  const go = Easing.bezier(0.7, 0, 0.2, 1)(interpolate(t, [leave, leave + 0.8], [0, 1], both));
  return (
    <div style={{ position: 'absolute', left: x + (to - x) * go - 193, top: 122 + (1 - k) * 960, width: 386, height: 836, borderRadius: 58, padding: 11, boxSizing: 'border-box', backgroundColor: '#1D1A15', boxShadow: '0 0 0 2px #3A342A, 0 50px 100px rgba(0,0,0,.65)' }}>
      <div style={{ width: '100%', height: '100%', borderRadius: 48, overflow: 'hidden' }}>
        <Video src={staticFile(`footage/${take}.mp4`)} trimBefore={first} playbackRate={rate} muted objectFit="cover" style={{ width: '100%', height: '100%' }} />
      </div>
    </div>
  );
}

function PhoneScene() {
  const t = useSeconds();
  const icon = out(interpolate(t, [2.35, 2.9], [0, 1], both)) * interpolate(t, [3.9, 4.2], [1, 0], both);
  const cover = out(interpolate(t, [4.5, 5.4], [0, 1], both));
  return (
    <AbsoluteFill style={{ backgroundColor: '#080706', opacity: interpolate(t, [0, 0.4, 8.2, 8.6], [0, 1, 1, 0], both) }}>
      <Phone take="phone3" x={860} to={800} delay={0.25} leave={4.05} rate={0.6} />
      <Phone take="phone2" x={1280} to={2300} delay={0.4} leave={4.0} rate={0.9} first={20} />
      <Phone take="phone" x={1700} to={2700} delay={0.55} leave={4.0} rate={0.9} />
      <Img src={staticFile('app-icon.png')} style={{ position: 'absolute', left: 100, top: 700, width: 150, borderRadius: 34, opacity: icon, transform: `scale(${0.6 + 0.4 * icon})` }} />
      <div style={{ position: 'absolute', left: 1050 + (1 - cover) * 900, top: 330, width: 800, height: 420, borderRadius: 22, overflow: 'hidden', boxShadow: '0 0 0 1.5px rgba(217,164,95,.3), 0 40px 90px rgba(0,0,0,.6)' }}>
        <Img src={staticFile('preview.png')} style={{ width: '100%' }} />
      </div>
    </AbsoluteFill>
  );
}

export function Film({ logs }) {
  const order = (shot) => (shot.under ? shot.from - 10 : shot.from);
  return (
    <AbsoluteFill style={{ backgroundColor: '#0E0D0B' }}>
      {chapters.slice(0, 2).map((c) => <Chapter key={c.at} {...c} />)}
      <Sequence {...span(62.6, 64)}><AbsoluteFill style={{ backgroundColor: '#0E0D0B' }} /></Sequence>
      {[...shots].sort((a, b) => order(a) - order(b)).map((shot) => (
        <Sequence key={shot.take} name={shot.take} {...span(shot.from, shot.to)}><Shot shot={shot} log={logs[shot.take]} /></Sequence>
      ))}
      <Sequence name="Quote card" {...span(59.75, 63.35)}><QuoteCard /></Sequence>
      <Chapter {...chapters[2]} />
      <Sequence name="Phone" {...span(156.1, 164.7)}><PhoneScene /></Sequence>
      <Chapter {...chapters[3]} />
      {titles.map((x) => <Sequence key={x.title} name={x.title} {...span(x.from, x.to)}><Title {...x} length={x.to - x.from} /></Sequence>)}
    </AbsoluteFill>
  );
}

const Chapter = ({ from, to, at }) => (
  <Sequence name="HyperFrames chapter" {...span(from, to)}><Video src={staticFile('chapters.mp4')} trimBefore={sec(at)} muted style={{ width: '100%', height: '100%' }} /></Sequence>
);
