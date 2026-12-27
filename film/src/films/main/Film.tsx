// Nullion, the launch film. One task, start to finish, where the finish is nothing.
// Cut to "Deep Urban" at 124 BPM from its first beat: the track's own drop lands on frame 479.
import React, { useLayoutEffect, useRef } from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import { accel, approach, at, clamp, Cues, db, ease, logScale, mix, rand, settle, softShadow, useTyped } from '../../kit';
import { sfx } from '../../sfx';
import { createRing, type RingState } from './ring.js';

const INK = '#0B0D12', PAPER = '#F2F4F7', WHITE = '#FFFFFF', SIGNAL = '#FF4D00', MUTED = '#565D6B', LINE = '#DDE2E9';
const FONT = "'Funnel Display Variable', sans-serif";

// beats at 124 BPM, 30 fps: 14.516 frames
export const T = {
  press: 87, // beat 6
  swarm: 102, // 7
  dive: 199, // 14, less the lead of the move
  tasks: 212,
  whip: 340, // lands on beat 24 (348)
  inbox: 348,
  toast: 377, // 26, the music stops here
  push: 414,
  mail: 450, // 31
  drop: 479, // 33
  latency: 537, // 37
  output: 595, // 41
  sink: 639,
  raise: 653, // 45
  zero: 726, // 50
  out: 792,
  lockup: 827, // 57
  line: 856, // 59
  end: 936,
} as const;

export const JOINS = [{ at: 87, len: 18 }, { at: 199, len: 18 }, { at: 338, len: 20 }, { at: 476, len: 12 }, { at: 639, len: 22 }, { at: 790, len: 24 }];

const type: React.CSSProperties = { fontFamily: FONT, fontWeight: 540, letterSpacing: '-0.035em', whiteSpace: 'nowrap', lineHeight: 1.1 };
const MARK = 'M78.13 6.61A45.97 45.97 0 0 0 25.39 81.93L39.64 61.59A21.14 21.14 0 0 1 63.88 26.95ZM21.87 93.39A45.97 45.97 0 0 0 74.61 18.07L60.36 38.41A21.14 21.14 0 0 1 36.12 73.05Z';
export const Mark: React.FC<{ size: number; color?: string }> = ({ size, color = INK }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ display: 'block', flex: 'none' }}><path d={MARK} fill={color} /></svg>
);

/** A centred line that arrives near its place and settles: a small rise behind its own baseline, no fade. */
const Line: React.FC<{ from: number; to?: number; y?: number; size?: number; color?: string; weight?: number; children: React.ReactNode }> = ({ from, to = 1e9, y = 540, size = 84, color = INK, weight = 540, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const p = approach(f, from - 2, 3);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y - size * 0.62, height: size * 1.24, overflow: 'hidden', textAlign: 'center' }}>
      <div style={{ ...type, fontSize: size, color, fontWeight: weight, lineHeight: 1.24, transform: `translateY(${mix(p, size * 1.1, 0)}px) scale(${1 + 0.0004 * (f - from)})` }}>{children}</div>
    </div>
  );
};

/* ---- the ring: one WebGL context for the whole film, copied into each view ---- */
let shared: { canvas: HTMLCanvasElement; ring: NonNullable<ReturnType<typeof createRing>> } | null = null;
export const Ring: React.FC<{ pose: (f: number) => RingState; samples?: number }> = ({ pose, samples = 1 }) => {
  const f = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    if (!shared) {
      const canvas = document.createElement('canvas'); canvas.width = 1920; canvas.height = 1080;
      const ring = createRing(canvas, { preserve: true });
      if (!ring) throw new Error('This film needs WebGL 2');
      shared = { canvas, ring };
    }
    const c = ref.current!.getContext('2d')!;
    // a 180 degree shutter where the ring moves fast
    for (let i = 0; i < samples; i++) {
      shared.ring.draw({ aa: samples > 1 ? 1 : 2, ...pose(f + (i / samples) * 0.5) });
      c.globalAlpha = 1 / (i + 1); c.drawImage(shared.canvas, 0, 0);
    }
  });
  return <canvas ref={ref} width={1920} height={1080} style={{ position: 'absolute', inset: 0 }} />;
};

/* ---- 1. the task ---- */
const composerCam = (f: number) => { const p = settle(f, 6, 13); return { x: mix(p, 330, 0), zoom: logScale(1.86, 1.24, p) * (1 + 0.0004 * f) }; };
const Composer: React.FC = () => {
  const f = useCurrentFrame();
  const typed = useTyped('Reply to all 412 emails', -14, 13).shown;
  const press = at(f, T.press - 5, 5, ease.inOut) - at(f, T.press, 10, ease.out);
  const cam = composerCam(f);
  return (
    <AbsoluteFill style={{ background: SIGNAL }}>
      <Line from={-20} y={268} size={78}>Hand it any task</Line>
      <AbsoluteFill style={{ transform: `translate(${cam.x}px, 0) scale(${cam.zoom})`, transformOrigin: '960px 572px' }}>
        <div style={{ position: 'absolute', left: 410, top: 492, width: 1100, height: 150, borderRadius: 75, background: WHITE, boxShadow: softShadow(5, SIGNAL), display: 'flex', alignItems: 'center', padding: '0 22px 0 62px', boxSizing: 'border-box' }}>
          <div style={{ ...type, fontSize: 56, fontWeight: 480, color: INK, flex: 1, display: 'flex', alignItems: 'center' }}>
            {typed}<i style={{ width: 4, height: 62, marginLeft: 7, background: SIGNAL, opacity: f % 30 < 18 || f < 62 ? 1 : 0 }} />
          </div>
          <div style={{ width: 106, height: 106, borderRadius: 53, background: INK, transform: `scale(${1 - 0.12 * press})`, display: 'grid', placeItems: 'center' }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke={WHITE} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" /></svg>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
// where the send button sits on screen when it is pressed
const atPress = composerCam(T.press);
const BUTTON = { x: 960 + (1435 - 960) * atPress.zoom + atPress.x, y: 572 + (567 - 572) * atPress.zoom };

/* ---- 2. the swarm: 1,320 agents standing in the shape of the mark ---- */
const A = 0.96, DX = Math.cos(A), DY = -Math.sin(A), NX = -Math.sin(A), NY = -Math.cos(A);
const NODES = (() => {
  const out: { x: number; y: number; s: number }[] = [];
  for (let r = 0; r < 9; r++) {
    const n = 92 + r * 13, rad = 372 + r * 33;
    for (let i = 0; i < n; i++) {
      const a = ((i + (r % 2) / 2) / n) * Math.PI * 2, x = Math.cos(a) * rad, y = Math.sin(a) * rad, side = x * NX + y * NY > 0 ? 1 : -1;
      out.push({ x: x + (DX * 78 + NX * 20) * side, y: y + (DY * 78 + NY * 20) * side, s: rand(out.length + 1) });
    }
  }
  return out;
})();
const HOPS = Array.from({ length: 460 }, (_, i) => ({ a: Math.floor(rand(i * 3 + 1) * NODES.length), b: Math.floor(rand(i * 3 + 2) * NODES.length), t: 84 + rand(i * 3 + 3) * 128, d: 13 + rand(i + 900) * 13 }));
const Swarm: React.FC = () => {
  const f = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const zoom = logScale(5.4, 1, settle(f, T.press - 4, 13)) * logScale(1, 5.2, accel(f, T.dive, 17, 1.2));
  const turn = mix(settle(f, T.press - 4, 26), -0.55, 0) + (f - T.press) * 0.0009;
  useLayoutEffect(() => {
    const c = ref.current!.getContext('2d')!;
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = INK; c.fillRect(0, 0, 1920, 1080);
    c.translate(960, 540); c.scale(zoom, zoom); c.rotate(turn);
    const heat = new Float32Array(NODES.length);
    c.lineCap = 'round';
    for (const h of HOPS) {
      const p = (f - h.t) / h.d, a = NODES[h.a], b = NODES[h.b];
      if (p >= 1) heat[h.b] = Math.max(heat[h.b], 1 - (f - h.t - h.d) / 16);
      if (p <= 0 || p >= 1.3) continue;
      const mx = (a.x + b.x) * 0.36, my = (a.y + b.y) * 0.36;
      c.beginPath();
      for (let i = 0; i <= 14; i++) {
        const q = clamp(p - 0.3 + (i / 14) * 0.3), u = 1 - q;
        const x = u * u * a.x + 2 * u * q * mx + q * q * b.x, y = u * u * a.y + 2 * u * q * my + q * q * b.y;
        if (i) c.lineTo(x, y); else c.moveTo(x, y);
      }
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.7; c.stroke();
    }
    NODES.forEach((n, i) => {
      const h = clamp(heat[i]);
      c.beginPath(); c.arc(n.x, n.y, 6.6 + h * 5, 0, 7);
      if (h > 0) { c.fillStyle = `rgba(255,77,0,${Math.min(1, h * 1.8)})`; c.fill(); }
      c.strokeStyle = h > 0.05 ? 'rgba(255,120,60,.9)' : `rgba(255,255,255,${0.42 + n.s * 0.4})`; c.lineWidth = 1.8; c.stroke();
    });
  });
  const count = Math.round(logScale(4, 4200, settle(f, T.swarm - 6, 13)) / (f > T.swarm + 62 ? 100 : 1)) * (f > T.swarm + 62 ? 100 : 1);
  return (
    <AbsoluteFill style={{ background: INK }}>
      <canvas ref={ref} width={1920} height={1080} style={{ position: 'absolute', inset: 0 }} />
      <AbsoluteFill style={{ transform: `scale(${logScale(1, 5.2, accel(f, T.dive, 17, 1.2))})` }}>
        <Line from={T.swarm + 8} to={T.dive + 7} y={512} size={82} color={WHITE}><span style={{ fontVariantNumeric: 'tabular-nums' }}>{Math.min(4200, count).toLocaleString('en-US')}</span></Line>
        <Line from={T.swarm + 16} to={T.dive + 7} y={594} size={56} color={WHITE} weight={460}>nullion agents</Line>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---- 3. the work ---- */
const STEPS: [string, number][] = [['Read the request', 218], ['Wrote a plan', 240], ['Reviewed the plan', 260], ['Planned the review', 277], ['Reviewed the review', 291], ['Reached consensus', 303], ['Chose not to act', 314]];
const DONE = 331;
const Tasks: React.FC = () => {
  const f = useCurrentFrame();
  let rows = 0; for (const [, t] of STEPS) rows += settle(f, t - 2, 3);
  const h = 134 + rows * 84 + 18, done = STEPS.filter((_, i) => f >= (STEPS[i + 1]?.[1] ?? DONE)).length;
  const wide = settle(f, 296, 9);
  const zoom = logScale(2.05, 1.12, wide) * (1 + 0.0005 * (f - T.tasks));
  let row = 0; for (const [, t] of STEPS.slice(1)) row += settle(f, t - 5, 4.5);
  const focusY = mix(wide, 540 - 370 + 96 + row * 84, 540), focusX = mix(wide, 860, 960);
  const go = accel(f, T.whip, 8, 1.55);
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <AbsoluteFill style={{ transform: `translateY(${-go * 980}px) translate(960px, 540px) scale(${zoom}) translate(${-focusX}px, ${-focusY}px)`, transformOrigin: '0 0', filter: go > 0.01 ? `blur(${go * 16}px)` : undefined }}>
        <div style={{ position: 'absolute', left: 430, top: 540 - 740 / 2, width: 1060, height: h, borderRadius: 34, background: WHITE, boxShadow: softShadow(4, PAPER), overflow: 'hidden' }}>
          <div style={{ height: 116, display: 'flex', alignItems: 'center', gap: 22, padding: '0 44px', borderBottom: `2px solid ${LINE}` }}>
            <Mark size={50} color={SIGNAL} />
            <span style={{ ...type, fontSize: 40, color: INK, flex: 1 }}>Reply to all 412 emails</span>
            <span style={{ ...type, fontSize: 32, color: MUTED, fontWeight: 460, letterSpacing: 0, fontVariantNumeric: 'tabular-nums' }}>{done} of 7</span>
          </div>
          {STEPS.map(([label, t], i) => {
            if (f < t - 2) return null;
            const close = STEPS[i + 1]?.[1] ?? DONE, ok = f >= close, p = approach(f, t - 2, 2.5), tick = at(f, close, 7, ease.out), pop = approach(f, close, 2);
            return (
              <div key={label} style={{ position: 'absolute', left: 44, right: 44, top: 134 + i * 84, height: 84, display: 'flex', alignItems: 'center', gap: 26, transform: `translateY(${mix(p, 34, 0)}px)`, opacity: clamp(p * 2) }}>
                <svg width="46" height="46" viewBox="0 0 46 46">
                  {ok ? (<><circle cx="23" cy="23" r={21 * mix(pop, 0.7, 1)} fill={SIGNAL} /><path d="M13.5 23.5 20.5 30 33 16.5" fill="none" stroke={INK} strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - tick} /></>)
                    : (<><circle cx="23" cy="23" r="19" fill="none" stroke={LINE} strokeWidth="5" /><circle cx="23" cy="23" r="19" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" strokeDasharray="34 200" transform={`rotate(${f * 23} 23 23)`} /></>)}
                </svg>
                <span style={{ ...type, fontSize: 42, fontWeight: 480, color: INK, letterSpacing: '-0.02em' }}>{label}</span>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---- 4. the result ---- */
const MAIL: [string, string, string][] = [
  ['Priya N.', 'Re: Re: Re: quick question', '09:12'], ['Facilities', 'The fridge on 3 has been emptied', '09:08'], ['Tom B.', 'Following up on my follow-up', '08:57'], ['Elena R.', 'Can you resend the deck?', '08:51'],
  ['Billing', 'Invoice overdue, third notice', '08:40'], ['Marcus L.', 'Urgent, no rush', '08:33'], ['Calendar', 'Sync about the sync moved to 4 pm', '08:20'], ['Hana K.', 'Did you see my last email?', '08:02'], ['Priya N.', 'Re: Re: quick question', '07:58'],
];
const Inbox: React.FC = () => {
  const f = useCurrentFrame();
  const land = approach(f, T.inbox - 1, 3.4), late = f >= T.mail, drop = settle(f, T.mail, 3.2);
  const p = settle(f, T.push, 15), zoom = logScale(1.0, 2.75, p) * (1 + 0.00035 * (f - T.inbox));
  const toast = approach(f, T.toast, 4), rows = late ? [['Tom B.', 'Any update on this?', '09:14'] as [string, string, string], ...MAIL] : MAIL;
  const count = <span style={{ fontVariantNumeric: 'tabular-nums' }}>{late ? 413 : 412}</span>;
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <AbsoluteFill style={{ transform: `translateY(${mix(land, 900, 0)}px) translate(${p * 1590}px, ${p * 690}px) scale(${zoom})`, filter: land < 0.97 ? `blur(${(1 - land) * 14}px)` : undefined }}>
        <div style={{ position: 'absolute', left: 170, top: 96, width: 1580, height: 888, borderRadius: 30, background: WHITE, boxShadow: softShadow(5, PAPER), overflow: 'hidden', display: 'flex' }}>
          <div style={{ width: 380, background: '#F7F9FB', borderRight: `2px solid ${LINE}`, padding: '40px 26px', boxSizing: 'border-box' }}>
            <div style={{ ...type, fontSize: 36, color: INK, padding: '0 20px 28px' }}>Mail</div>
            {[['Inbox', count], ['Drafts', null], ['Sent', <span key="s">0</span>]].map(([name, n], i) => (
              <div key={i} style={{ ...type, letterSpacing: '-0.015em', fontSize: 32, fontWeight: i ? 440 : 620, color: i ? MUTED : INK, display: 'flex', justifyContent: 'space-between', padding: '17px 20px', borderRadius: 16, background: i ? undefined : '#E8ECF1' }}>
                <span>{name}</span><span style={{ color: i ? MUTED : INK }}>{n}</span>
              </div>
            ))}
          </div>
          <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
            <div style={{ transform: `translateY(${late ? mix(drop, -98, 0) : 0}px)` }}>
              {rows.map(([who, what, when], i) => (
                <div key={who + what} style={{ height: 98, borderBottom: `2px solid ${LINE}`, display: 'flex', alignItems: 'center', padding: '0 38px', gap: 24, fontFamily: FONT, fontSize: 30, color: INK, boxSizing: 'border-box', background: late && i === 0 ? `rgba(255,77,0,${0.16 * (1 - at(f, T.mail + 6, 26, ease.inOut))})` : undefined }}>
                  <i style={{ width: 15, height: 15, borderRadius: 8, background: SIGNAL, flex: 'none' }} />
                  <b style={{ width: 190, fontWeight: 620, letterSpacing: '-0.015em' }}>{who}</b>
                  <span style={{ flex: 1, fontWeight: 440, letterSpacing: '-0.01em' }}>{what}</span>
                  <span style={{ color: MUTED, fontVariantNumeric: 'tabular-nums' }}>{when}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </AbsoluteFill>
      {f >= T.toast && (
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: mix(toast, -190, 86), display: 'flex', justifyContent: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 26, background: INK, borderRadius: 40, padding: '30px 52px 30px 40px', boxShadow: softShadow(6, PAPER) }}>
            <Mark size={62} color={SIGNAL} />
            <span style={{ ...type, fontSize: 54, color: WHITE, letterSpacing: '-0.025em' }}>All done. 0 emails sent.</span>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ---- 5. the triumph ---- */
const claims = (f: number): RingState => {
  const shut = 1 - approach(f, T.drop - 4, 2.6), whirl = settle(f, T.latency - 6, 9), open = settle(f, T.output - 3, 8), sink = accel(f, T.sink - 2, 16, 1.32);
  const back = settle(f, T.sink - 16, 5);
  const zoom = logScale(1.5, 1.38, settle(f, T.drop, 30)) * logScale(1, 9.5, sink);
  return {
    bg: SIGNAL, cut: INK, shade: 1, zoom,
    split: 0.045 + shut * 1.5 + (open - back) * 1.15, slide: 0.13 + shut * 0.5 + (open - back) * 0.6,
    roll: whirl * Math.PI * 2 + (f - T.drop) * 0.0011, yaw: Math.sin((f - T.drop) * 0.03) * 0.13 * (1 - sink), pitch: Math.cos((f - T.drop) * 0.026) * 0.1 * (1 - sink),
    spin: (f - T.drop) * 0.012 + whirl * 1.4, x: 0.4878 * zoom * (1 - Math.pow(1 - sink, 4)), y: 0,
  };
};
const Claims: React.FC = () => {
  const f = useCurrentFrame();
  const fast = (f > T.drop - 5 && f < T.drop + 12) || (f > T.latency - 7 && f < T.latency + 44) || (f > T.output - 4 && f < T.output + 24) || f > T.sink - 18;
  return (
    <AbsoluteFill style={{ background: SIGNAL }}>
      <Ring pose={claims} samples={f > T.sink + 4 ? 16 : fast ? 7 : 1} />
      <Line from={T.drop + 1} to={T.latency} size={124}>Zero errors</Line>
      <Line from={T.latency} to={T.output} size={124}>Zero latency</Line>
      <Line from={T.output} to={T.sink + 4} size={124}>Zero output</Line>
    </AbsoluteFill>
  );
};

/* ---- 6. the round: the same checkerboard, from inside it ---- */
const Raise: React.FC = () => {
  const f = useCurrentFrame();
  const tile = logScale(430, 620, approach(f, T.raise - 4, 6)) * (1 + 0.0007 * (f - T.raise)) * logScale(1, 1.7, accel(f, T.out - 8, 8, 1.4));
  const g = Math.round(mix(approach(f, T.raise, 6), 203, 225));
  const lift = settle(f, T.zero - 8, 6);
  return (
    <AbsoluteFill style={{ background: WHITE }}>
      <AbsoluteFill style={{ backgroundImage: `conic-gradient(rgb(${g},${g + 4},${g + 10}) 25%, #fff 0 50%, rgb(${g},${g + 4},${g + 10}) 0 75%, #fff 0)`, backgroundSize: `${tile * 2}px ${tile * 2}px`, backgroundPosition: `calc(50% + ${tile * 0.5}px) calc(50% + ${tile * 0.5}px)` }} />
      <div style={{ position: 'absolute', inset: 0, transform: `translateY(${-lift * 74}px)` }}>
        <Line from={T.raise + 5} size={132}>We raised $4.2 nullion</Line>
      </div>
      <Line from={T.zero} y={622} size={72} weight={460}>One nullion is zero</Line>
    </AbsoluteFill>
  );
};

/* ---- 7. the name ---- */
const finale = (f: number): RingState => {
  const p = settle(f, T.out - 1, 8), side = settle(f, T.lockup - 12, 7);
  const zoom = logScale(11, 0.62, p) * logScale(1, 0.36, side);
  return {
    bg: SIGNAL, cut: INK, shade: 1, zoom,
    x: 0.4878 * zoom * (1 - settle(f, T.out + 3, 6)) - side * 0.341, y: side * 0.062,
    split: mix(p, 0.045, 0.055), slide: mix(settle(f, T.lockup - 14, 6), 0.0, 0.17), roll: mix(settle(f, T.out - 4, 13), -1.6, 0),
    yaw: Math.sin((f - T.lockup) * 0.022) * 0.16, pitch: -0.05 + Math.cos((f - T.lockup) * 0.02) * 0.08, spin: (f - T.out) * 0.012,
  };
};
const Finale: React.FC = () => {
  const f = useCurrentFrame();
  const p = approach(f, T.lockup - 5, 3.2);
  return (
    <AbsoluteFill style={{ background: SIGNAL }}>
      <Ring pose={finale} samples={f < T.out + 12 ? 14 : f < T.lockup + 14 ? 6 : 1} />
      {f >= T.lockup - 5 && (
        <div style={{ position: 'absolute', left: 808, top: 344, height: 270, width: 1000, overflow: 'hidden' }}>
          <div style={{ ...type, fontSize: 236, fontWeight: 600, letterSpacing: '-0.06em', color: INK, lineHeight: '262px', transform: `translateX(${mix(p, -1000, 0)}px)` }}>Nullion</div>
        </div>
      )}
      <Line from={T.line} y={716} size={66} weight={480}>Superintelligence, at rest</Line>
      <Line from={T.line + 14} y={972} size={42} weight={480}>Nullion is satire. One nullion is zero.</Line>
    </AbsoluteFill>
  );
};

/** The next scene opens inside a circle that grows by a constant ratio until it covers the frame. */
const Open: React.FC<{ at: number; dur: number; x: number; y: number; r: number; children: React.ReactNode }> = ({ at: start, dur, x, y, r, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = at(f, start, dur, ease.inOut);
  return <AbsoluteFill style={{ clipPath: p >= 1 ? undefined : `circle(${logScale(r, 2100, p)}px at ${x}px ${y}px)` }}>{children}</AbsoluteFill>;
};

// the bed: the track's quiet opening, lifted a little, a true silence for the joke, then the drop
const bed = (f: number) => {
  if (f < T.toast) return 0.74 * at(f, 0, 3, ease.linear) * (1 - at(f, T.toast - 4, 4, ease.linear));
  if (f < T.drop - 1) return 0;
  return 0.62 * (1 - at(f, T.end - 52, 50, ease.inOut));
};

const cues = [
  ...[2, 9, 17, 24, 33, 41, 50, 58].map((f, i) => ({ at: f, ...sfx['mixkit-1125'], volume: db(-21 - (i % 3)), rate: 1 + (i % 4) * 0.04 })),
  { at: T.press, ...sfx['mixkit-3124'], volume: db(-13) },
  ...STEPS.slice(1).map(([, t], i) => ({ at: t, ...sfx['kenney-interface-tick_001'], volume: db(-17 + i * 0.5) })),
  { at: DONE, ...sfx['kenney-interface-click_001'], volume: db(-13) },
  { at: T.toast + 3, ...sfx['kenney-interface-bong_001'], volume: db(-12) },
  { at: T.mail, ...sfx['mixkit-3124'], volume: db(-14) },
];

export const Film: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: SIGNAL }}>
      {f < T.press + 18 && <Composer />}
      {f >= T.press - 1 && f < T.dive + 20 && <Open at={T.press - 1} dur={16} x={BUTTON.x} y={BUTTON.y} r={66}><Swarm /></Open>}
      {f >= T.dive && f < T.inbox && <Open at={T.dive} dur={18} x={960} y={540} r={3}><Tasks /></Open>}
      {f >= T.inbox && f < T.drop && <Inbox />}
      {f >= T.drop && f < T.raise && <Claims />}
      {f >= T.raise && f < T.out && <Raise />}
      {f >= T.out && <Finale />}
      <Audio src={staticFile('music/urban.mp3')} volume={bed} />
      <Cues cues={cues} />
    </AbsoluteFill>
  );
};
export const duration = T.end;
