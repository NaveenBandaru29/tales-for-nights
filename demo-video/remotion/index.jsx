import React from 'react';
import { Composition, registerRoot, staticFile } from 'remotion';
import { loadFont } from '@remotion/fonts';
import { FPS, LENGTH, shots } from './edit.mjs';
import { Film } from './Film.jsx';

loadFont({ family: 'Instrument Serif', url: staticFile('fonts/d902bc2bfdd0a4cb-s.p.1g73gv09-xcb6.woff2') });
loadFont({ family: 'Outfit', url: staticFile('fonts/c0680f1bdb3a2e90-s.p.1gsd1jahc5dg_.woff2'), weight: '100 900' });

// The cursor path of each recording is read before the film starts.
const readLogs = async ({ props }) => {
  const logs = Object.fromEntries(await Promise.all(shots.map(async ({ take }) => [take, await (await fetch(staticFile(`footage/${take}.json`))).json()])));
  return { props: { ...props, logs } };
};

registerRoot(() => <Composition id="Film" component={Film} width={1920} height={1080} fps={FPS} durationInFrames={Math.round(LENGTH * FPS)} defaultProps={{ logs: {} }} calculateMetadata={readLogs} />);
