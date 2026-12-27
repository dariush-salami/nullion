// Stills and the README banner, drawn with the film's own ring so everything matches.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Mark, Ring } from './Film';

const INK = '#0B0D12', SIGNAL = '#FF4D00';
const type: React.CSSProperties = { fontFamily: "'Funnel Display Variable', sans-serif", color: INK, letterSpacing: '-0.05em', whiteSpace: 'nowrap', lineHeight: 1 };
const TAU = Math.PI * 2;

/** 1280 x 420, a four second loop. */
export const Banner: React.FC = () => {
  const f = useCurrentFrame(), a = (f / 120) * TAU;
  return (
    <AbsoluteFill style={{ background: SIGNAL, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'translate(0px, -150px) scale(0.6667)', transformOrigin: '0 0' }}>
        <Ring pose={() => ({ bg: SIGNAL, cut: INK, zoom: 0.415, x: 0.5, y: 0, yaw: 0.5 + Math.sin(a) * 0.28, pitch: -0.35 + Math.cos(a) * 0.14, split: 0.05, slide: 0.16 + Math.sin(a) * 0.05, spin: (f / 120) * (TAU / 8) })} />
      </div>
      <div style={{ ...type, position: 'absolute', left: 64, top: 128, fontSize: 136, fontWeight: 620 }}>Nullion</div>
      <div style={{ ...type, position: 'absolute', left: 70, top: 280, fontSize: 38, fontWeight: 500, letterSpacing: '-0.025em' }}>Superintelligence, at rest.</div>
    </AbsoluteFill>
  );
};

/** 1200 x 627, what LinkedIn shows. */
export const Share: React.FC = () => (
  <AbsoluteFill style={{ background: SIGNAL, overflow: 'hidden' }}>
    <div style={{ position: 'absolute', width: 1920, height: 1080, transform: 'translate(-40px, -92px) scale(0.6667)', transformOrigin: '0 0' }}>
      <Ring pose={() => ({ bg: SIGNAL, cut: INK, zoom: 0.405, x: 0, y: 0.04, yaw: 0.5, pitch: -0.35, split: 0.05, slide: 0.17, roll: -0.05 })} />
    </div>
    <div style={{ position: 'absolute', left: 44, top: 36, display: 'flex', alignItems: 'center', gap: 12 }}><Mark size={44} /><span style={{ ...type, fontSize: 42, fontWeight: 640, letterSpacing: '-0.035em' }}>Nullion</span></div>
    <div style={{ ...type, position: 'absolute', left: 0, right: 0, bottom: 44, textAlign: 'center', fontSize: 99, fontWeight: 580 }}>Superintelligence, at rest.</div>
  </AbsoluteFill>
);

/** The film's cover: the play button sits in the hole. */
export const Cover: React.FC = () => (
  <AbsoluteFill><Ring pose={() => ({ bg: SIGNAL, cut: INK, zoom: 1.02, yaw: 0.16, pitch: -0.12, split: 0.05, slide: 0.15, spin: 0.2 })} /></AbsoluteFill>
);
