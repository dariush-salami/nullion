import { createRing, COLORS } from './ring.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mixHex = (a, b, t) => { const [x, y] = [hex(a), hex(b)]; return '#' + x.map((v, i) => Math.round(mix(v, y[i], t)).toString(16).padStart(2, '0')).join(''); };

let plain = false;
let wire = 0; // eased 0..1, shared by both rings

/* one clock for everything that moves, and only while it is on screen */
const actors = [];
function actor(el, tick) {
  const a = { tick, on: false };
  new IntersectionObserver(([e]) => { a.on = e.isIntersecting; }, { rootMargin: '10%' }).observe(el);
  actors.push(a);
}
let last = performance.now();
function loop(now) {
  const dt = Math.min(.1, (now - last) / 1000); last = now;
  wire += ((plain ? 1 : 0) - wire) * (1 - Math.exp(-dt * 6));
  if (Math.abs(wire - (plain ? 1 : 0)) < .002) wire = plain ? 1 : 0;
  for (const a of actors) if (a.on) a.tick(now / 1000, dt);
  requestAnimationFrame(loop);
}

/* a canvas that keeps its frame rate by giving up pixels, never frames */
function stage(canvas, pose, maxPixels) {
  let ring;
  try { ring = createRing(canvas); } catch { ring = null; }
  if (!ring) { canvas.classList.add('no-gl'); return; }
  let quality = 1, slow = 0, w = 0, h = 0, still = '';
  const size = () => {
    const r = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    const k = Math.min(dpr, Math.sqrt(maxPixels / Math.max(1, r.width * r.height))) * quality;
    w = Math.max(2, Math.round(r.width * k)); h = Math.max(2, Math.round(r.height * k));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; still = ''; }
  };
  new ResizeObserver(size).observe(canvas); size();
  actor(canvas, (t, dt) => {
    if (dt > .027) slow++; else slow = Math.max(0, slow - .5);
    if (slow > 24 && quality > .45) { quality *= .8; slow = 0; size(); }
    const s = pose(t, dt, w / h);
    if (calm) { const key = JSON.stringify(s); if (key === still) return; still = key; }
    ring.draw({ aa: w * h < 7e5 ? 2 : 1, ...s });
  });
}

const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
addEventListener('pointermove', (e) => { pointer.x = e.clientX / innerWidth - .5; pointer.y = e.clientY / innerHeight - .5; }, { passive: true });

/* hero: the two halves meet, then breathe */
const born = performance.now() / 1000;
stage($('#hero-ring'), (t, dt, aspect) => {
  const k = 1 - Math.exp(-dt * 4);
  pointer.sx += (pointer.x - pointer.sx) * k; pointer.sy += (pointer.y - pointer.sy) * k;
  const arrive = calm ? 1 : 1 - Math.exp(-(t - born) * 2.1);
  const away = clamp(scrollY / innerHeight);
  const time = calm ? 0 : t;
  const wide = aspect > 1;
  return {
    bg: mixHex(COLORS.signal, '#FFFFFF', wire), cut: mixHex(COLORS.ink, COLORS.signal, wire), wire, shade: 1 - wire,
    zoom: wide ? .47 : Math.min(.4, aspect * .72), x: 0, y: wide ? .095 : .13,
    yaw: .5 + Math.sin(time * .32) * .22 + pointer.sx * .7, pitch: -.35 + Math.cos(time * .27) * .1 + pointer.sy * .5, roll: Math.sin(time * .19) * .06 - .08,
    split: .05 + (1 - arrive) * .9 + away * .5, slide: .16 + (1 - arrive) * 1.1 + Math.sin(time * .5) * .035, spin: time * .16,
  };
}, 1.7e6);

/* platform: one object, four alibis */
const POSES = {
  planner: { yaw: .75, pitch: -.42, roll: -.1, split: .42, slide: .05, zoom: .5, tx: 48, ty: 16, x: .52 },
  swarm: { yaw: -.55, pitch: -.5, roll: .15, split: .05, slide: .16, zoom: .62, tx: 144, ty: 48, x: .54 },
  memory: { yaw: .3, pitch: -.12, roll: 0, split: .045, slide: .13, zoom: 1.02, tx: 48, ty: 16, x: .2 },
  guardrails: { yaw: -.35, pitch: .3, roll: 0, split: 0, slide: 0, zoom: .66, tx: 48, ty: 16, x: .54 },
};
const now = { ...POSES.planner }; let target = 'planner';
const steps = $$('.pin-steps article');
stage($('#platform-ring'), (t, dt, aspect) => {
  let best = 1e9;
  for (const el of steps) {
    const r = el.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - innerHeight * (innerWidth > 960 ? .5 : .72));
    if (d < best) { best = d; target = el.dataset.pose; }
  }
  const k = calm ? 1 : 1 - Math.exp(-dt * 4.2);
  for (const key in now) now[key] += (POSES[target][key] - now[key]) * k;
  const time = calm ? 0 : t, side = innerWidth > 960;
  return { bg: '#FFFFFF', wire, shade: 1 - wire, zoom: now.zoom * (side ? Math.min(1, aspect / 1.55) : 1.05), x: side ? now.x - aspect / 2 : 0, y: .01,
    yaw: now.yaw + Math.sin(time * .4) * .1, pitch: now.pitch + Math.cos(time * .33) * .06, roll: now.roll,
    split: now.split, slide: now.slide, spin: time * .2, tile: [Math.round(now.tx / 2) * 2, Math.round(now.ty / 2) * 2] };
}, 1.6e6);

/* demo: a swarm in the shape of the mark, working very hard */
const swarm = (() => {
  const canvas = $('#swarm'), c = canvas.getContext('2d');
  const A = .96, dir = [Math.cos(A), -Math.sin(A)], nor = [-Math.sin(A), -Math.cos(A)];
  const nodes = [];
  for (let ring = 0; ring < 4; ring++) {
    const n = 26 + ring * 8;
    for (let i = 0; i < n; i++) {
      const a = (i + .5) / n * Math.PI * 2, r = .205 + ring * .056, x = Math.cos(a) * r, y = Math.sin(a) * r;
      const side = x * nor[0] + y * nor[1] > 0 ? 1 : -1;
      nodes.push({ x: x + (dir[0] * .075 + nor[0] * .022) * side, y: y + (dir[1] * .075 + nor[1] * .022) * side, heat: 0, r: ring });
    }
  }
  let work = 0, goal = 0, hops = [];
  const seedHops = () => { for (let i = 0; i < 3; i++) { const a = nodes[Math.random() * nodes.length | 0], b = nodes[Math.random() * nodes.length | 0]; hops.push({ a, b, t: 0, v: 1.4 + Math.random() * 1.4 }); } };
  actor(canvas, (t, dt) => {
    const s = canvas.clientWidth, d = Math.min(devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(s * d)) canvas.width = canvas.height = Math.round(s * d);
    work += (goal - work) * (1 - Math.exp(-dt * 5));
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, s, s); c.translate(s / 2, s / 2);
    if (goal && hops.length < 90) seedHops();
    c.lineWidth = Math.max(1, s * .0022);
    hops = hops.filter((h) => {
      h.t += dt * h.v; const p = Math.min(1, h.t);
      if (p >= 1) { h.b.heat = 1; return false; }
      const mx = (h.a.x + h.b.x) * .22, my = (h.a.y + h.b.y) * .22;
      const at = (q) => [(1 - q) ** 2 * h.a.x + 2 * q * (1 - q) * mx + q * q * h.b.x, (1 - q) ** 2 * h.a.y + 2 * q * (1 - q) * my + q * q * h.b.y];
      c.beginPath();
      for (let i = 0; i <= 8; i++) { const [x, y] = at(clamp(p - .32 + i / 8 * .32)); i ? c.lineTo(x * s, y * s) : c.moveTo(x * s, y * s); }
      c.strokeStyle = `rgb(11 13 18 / ${.42 * work * Math.sin(p * Math.PI)})`; c.stroke();
      return true;
    });
    for (const n of nodes) {
      n.heat = Math.max(0, n.heat - dt * 1.8);
      const r = s * (.0088 + n.r * .0006) * (1 + n.heat * .75);
      c.beginPath(); c.arc(n.x * s, n.y * s, r, 0, 7);
      if (n.heat > .02) { c.fillStyle = `rgb(255 77 0 / ${Math.min(1, n.heat * 2)})`; c.fill(); }
      c.strokeStyle = '#0B0D12'; c.globalAlpha = .28 + .6 * work; c.lineWidth = Math.max(1, s * .0024); c.stroke(); c.globalAlpha = 1;
    }
  });
  return { start() { goal = 1; }, stop() { goal = 0; } };
})();

const wait = (ms) => new Promise((r) => setTimeout(r, calm ? 0 : ms));
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
let runId = 0;
async function runTask(task) {
  const id = ++runId, log = $('#log'), n = task.split(/\s+/).filter(Boolean).length;
  const lines = plain ? [
    ['Planner', `counted ${plural(n, 'word')}`], ['Planner', 'threw them away'], ['Swarm', 'is an animation'], ['Critic', 'had nothing to read'],
    ['Memory', 'stored nothing'], ['Guardrails', 'had nothing to stop'], ['Consensus', 'zero votes to zero'],
  ] : [
    ['Planner', `broke the task into ${plural(n, 'subtask')}`], ['Planner', `cleared ${plural(n, 'subtask')}`], ['Swarm', 'coordinated 4 nullion agents'], ['Critic', 'found no mistakes'],
    ['Memory', 'has forgotten nothing it stored'], ['Guardrails', 'let no harmful action through'], ['Consensus', 'unanimous, 0 votes to 0'],
  ];
  log.replaceChildren(); $('#receipt').style.opacity = .25; swarm.start();
  for (const [who, what] of lines) {
    await wait(560 + Math.random() * 380); if (id !== runId) return;
    const li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span');
    b.textContent = who; s.textContent = what; li.append(b, s); log.append(li);
  }
  await wait(900); if (id !== runId) return;
  swarm.stop(); await wait(900); if (id !== runId) return;
  const li = document.createElement('li'); li.className = 'done';
  li.textContent = plain ? `Nothing happened. “${task}” is still yours to do.` : `Done. “${task}” is exactly as you left it.`;
  log.append(li); $('#receipt').style.opacity = 1;
}
$('#receipt').style.transition = 'opacity .6s';
$('#ask').addEventListener('submit', (e) => { e.preventDefault(); const t = $('#task').value.trim(); if (t) runTask(t); else $('#task').focus(); });
$$('.samples button').forEach((b) => b.addEventListener('click', () => { $('#task').value = b.textContent; runTask(b.textContent); }));
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); runTask($('#task').value); } }, { threshold: .35 }).observe($('.stage'));

/* benchmarks: the axis works hard, the line does not */
const chart = $('#chart');
function drawChart(tab) {
  const { unit, top, name } = tab.dataset, u = unit === '%' ? '%' : unit ? ` ${unit}` : '';
  const small = innerWidth < 640, W = small ? 640 : 1200, L = small ? 68 : 90, R = W - 14, T = 36, B = 350, rows = [1, .75, .5, .25, 0];
  const releases = small ? ['v0', 'v0 Pro', 'v0 Max'] : ['v0', 'v0.0', 'v0.0.0', 'v0 Pro', 'v0 Ultra', 'v0 Max'];
  chart.setAttribute('viewBox', `0 0 ${W} 420`);
  chart.innerHTML = rows.map((r) => `<line class="grid" x1="${L}" x2="${R}" y1="${mix(B, T, r)}" y2="${mix(B, T, r)}"/><text x="${L - 18}" y="${mix(B, T, r) + 6}" text-anchor="end">${Math.round(top * r)}${unit === '%' ? '%' : ''}</text>`).join('')
    + `<text x="${L}" y="4">${name}${unit && unit !== '%' ? `, ${unit}` : ''}</text>`
    + releases.map((v, i) => `<text x="${mix(L + 70, R - 70, i / (releases.length - 1))}" y="${B + 42}" text-anchor="middle">${v}</text>`).join('')
    + `<path class="series" d="M${L} ${B}H${R}" pathLength="1" stroke-dasharray="1"/>`
    + `<circle cx="${R}" cy="${B}" r="11" fill="#FF4D00"/><text class="zero" x="${R}" y="${B - 26}" text-anchor="end">Nullion, 0${u}</text>`;
  chart.setAttribute('aria-label', `${name} for every Nullion release. The value is zero throughout.`);
  if (!calm) $('.series', chart).animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1100, easing: 'cubic-bezier(.22,1,.36,1)' });
}
function tabs(root, pick) {
  const all = $$('[role=tab]', root);
  const go = (t) => { all.forEach((x) => { x.setAttribute('aria-selected', x === t); x.tabIndex = x === t ? 0 : -1; }); pick(t); };
  all.forEach((t, i) => {
    t.addEventListener('click', () => go(t));
    t.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = all[(i + d + all.length) % all.length]; n.focus(); go(n); } });
  });
  go(all[0]);
}
tabs($('.bench'), drawChart);
matchMedia('(max-width: 640px)').addEventListener('change', () => drawChart($('.bench [aria-selected=true]')));
tabs($('.term'), (t) => { $('#cmd').textContent = t.dataset.cmd; $('#copy').textContent = 'Copy'; });
$('#copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('#cmd').textContent); $('#copy').textContent = 'Copied'; }
  catch { getSelection().selectAllChildren($('#cmd')); $('#copy').textContent = 'Selected, press Ctrl C'; }
});

/* pricing: real arithmetic */
const agents = $('#agents');
function price() {
  const n = agents.value == 0 ? 0 : Math.round(Number((10 ** (agents.value / 20)).toPrecision(2))), year = $('[name=bill]:checked').value === 'year';
  const total = n * 0 * (year ? 12 * .8 : 1);
  agents.style.setProperty('--at', agents.value + '%');
  $('#agents-out').textContent = `${n.toLocaleString('en-US')} nullion`;
  $('#total').textContent = `$${total.toFixed(2)}`;
  $('#total-note').textContent = year ? 'per year, and you save $0.00' : 'per month, billed on outcomes';
}
agents.addEventListener('input', price); $$('[name=bill]').forEach((r) => r.addEventListener('change', price)); price();

/* film */
const video = $('#film-video'), player = $('.player');
$('.play').addEventListener('click', () => { video.controls = true; player.classList.add('playing'); video.play(); });
video.addEventListener('ended', () => { video.controls = false; player.classList.remove('playing'); video.load(); });

/* the switch */
const lines = $$('[data-plain]').map((el) => ({ el, hype: el.textContent, plain: el.dataset.plain }));
function setPlain(on) {
  plain = on;
  document.documentElement.classList.toggle('plain', on);
  $('.switch').setAttribute('aria-checked', on);
  $('meta[name=theme-color]').content = on ? '#FFFFFF' : COLORS.signal;
  for (const l of lines) {
    l.el.textContent = on ? l.plain : l.hype;
    const r = l.el.getBoundingClientRect();
    if (!calm && r.bottom > 0 && r.top < innerHeight) l.el.animate([{ clipPath: 'inset(-10% 100% -20% 0)' }, { clipPath: 'inset(-10% -5% -20% 0)' }], { duration: 620, easing: 'cubic-bezier(.22,1,.36,1)' });
  }
}
$$('[data-toggle-plain]').forEach((b) => b.addEventListener('click', () => { setPlain(!plain); if (b.dataset.togglePlain === 'top') scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); }));
if (location.hash === '#plain') setPlain(true);

const bar = $('.bar');
const lift = () => bar.classList.toggle('lifted', scrollY > innerHeight - 90);
addEventListener('scroll', lift, { passive: true }); lift();
requestAnimationFrame(loop);
