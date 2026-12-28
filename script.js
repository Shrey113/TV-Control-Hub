/* TV Control Hub: the living room.
   Two canvases are drawn as the TV's and the phone's screens and put on 3D models (three.js, Data/three.min.js).
   Scrolling picks the scene; the buttons on the 3D phone work. Without WebGL both screens are shown flat. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const narrow = () => innerWidth < 900;
/* Phones get their own version: the room is always on screen and acts out each function. */
const mq = matchMedia('(max-width: 640px)'), handy = () => mq.matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const now = () => performance.now() / 1000;

/* ───────── icons: one set for the page and both screens */
const ICONS = {
  power: 'M12 2v10M18.4 6.6a9 9 0 1 1-12.8 0', keyboard: 'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM6 9h.01M10 9h.01M14 9h.01M18 9h.01M7 15h10',
  link: 'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.700 1.700M14 11a5 5 0 0 0-7.500-.5l-3 3a5 5 0 0 0 7 7l1.700-1.700',
  mic: 'M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3zM19 10v2a7 7 0 0 1-14 0v-2M12 19v3', back: 'M19 12H5M12 19l-7-7 7-7',
  home: 'M3 10l9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z', up: 'M6 15l6-6 6 6', down: 'M6 9l6 6 6-6', left: 'M15 6l-6 6 6 6', right: 'M9 6l6 6-6 6',
  plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', play: 'M7 4l13 8-13 8z', pause: 'M8 5v14M16 5v14', next: 'M5 4l10 8-10 8zM19 5v14', prev: 'M19 20L9 12l10-8zM5 19V5',
  volume: 'M11 5L6 9H2v6h4l5 4zM15.500 8.500a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14', image: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8.500 7a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3M21 15l-5-5L5 21',
  film: 'M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM7 3v18M17 3v18M3 12h18M3 7.500h4M3 16.500h4M17 7.500h4M17 16.500h4', music: 'M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  tv: 'M4 7h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zM17 2l-5 5-5-5', game: 'M6 12h4M8 10v4M15 13h.01M18 11h.01M17.300 5H6.700a4 4 0 0 0-4 3.600C2.600 9.400 2 14.500 2 16a3 3 0 0 0 3 3c1 0 1.500-.5 2-1l1.400-1.400A2 2 0 0 1 9.800 16h4.400a2 2 0 0 1 1.400.6L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.500-.6-6.600-.7-7.400a4 4 0 0 0-4-3.600z',
  star: 'M12 3l2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z', ball: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM2 12h20M12 2c5 6 5 14 0 20M12 2c-5 6-5 14 0 20',
  settings: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6', mouse: 'M12 2a6 6 0 0 1 6 6v8a6 6 0 0 1-12 0V8a6 6 0 0 1 6-6zM12 6v4',
  apps: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', mirror: 'M13 3H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4M8 21h8M12 17v4M17 8l5-5M17 3h5v5',
  folder: 'M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8l-2-3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2z', download: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3',
  sun: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 1v2M12 21v2M4.200 4.200l1.400 1.400M18.400 18.400l1.400 1.400M1 12h2M21 12h2M4.200 19.800l1.400-1.400M18.400 5.600l1.400-1.400', moon: 'M21 12.800A9 9 0 1 1 11.200 3a7 7 0 0 0 9.800 9.800z',
  color: 'M12 3l5.500 6a7.500 7.500 0 1 1-11 0z', check: 'M20 6L9 17l-5-5', menu: 'M4 7h16M4 17h16', wifi: 'M2 9a15 15 0 0 1 20 0M5 13a10 10 0 0 1 14 0M8.500 16.500a5 5 0 0 1 7 0M12 20h.01'
};
$$('[data-icon]').forEach(e => {
  e.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[e.dataset.icon]}"/></svg>`;
});

/* ───────── drawing */
const FONT = 'Figtree, "Segoe UI", system-ui, sans-serif';
const W = '#f2f5f4', SEC = '#a4adaa', GREEN = '#25c685', AMBER = '#f2a93b';
function screen(w, h, scale) {
  const c = document.createElement('canvas');
  c.width = w * scale; c.height = h * scale;
  const g = c.getContext('2d');
  g.scale(scale, scale);
  return { c, g, w, h };
}
const small = narrow();
const TV = screen(1280, 720, small ? 0.8 : 1), PH = screen(380, 810, small ? 1.5 : 1.8);
function box(g, x, y, w, h, r, fill) { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } }
function dot(g, x, y, r, fill) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = fill; g.fill(); }
function txt(g, s, x, y, size, color = W, weight = 400, align = 'left', max) {
  g.font = `${weight} ${size}px ${FONT}`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y, max);
}
const paths = {};
function ico(g, name, cx, cy, size, color, solid) {
  const p = paths[name] ||= new Path2D(ICONS[name]);
  g.save(); g.translate(cx - size / 2, cy - size / 2); g.scale(size / 24, size / 24);
  g.lineWidth = 1.75; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = color;
  if (solid) g.fill(p);
  g.stroke(p); g.restore();
}
function clip(g, x, y, w, h, r, draw) { g.save(); box(g, x, y, w, h, r); g.clip(); draw(); g.restore(); }

/* A landscape in the light of its palette: the pictures, the film and the TV's wallpaper. */
const SCENES = [
  { sky: ['#17394a', '#d9774a', '#f4c27a'], sun: '#ffe6b0', hills: ['#8d5048', '#4a3440', '#1b1c29'] },
  { sky: ['#0d3b4c', '#3fa7a0', '#d6ecd2'], sun: '#fffbe0', hills: ['#5f9f94', '#28695f', '#0d3532'] },
  { sky: ['#20264d', '#7d5a8c', '#f0a58f'], sun: '#ffd9c0', hills: ['#6b4b74', '#3a2f55', '#15162c'] },
  { sky: ['#6fa9cf', '#b9d8e6', '#f5efdc'], sun: '#ffffff', hills: ['#8fae8b', '#4f7d5a', '#22452f'] }
];
function land(g, x, y, w, h, i, t = 0) {
  const s = SCENES[i % SCENES.length];
  clip(g, x, y, w, h, 0, () => {
    const sky = g.createLinearGradient(0, y, 0, y + h * 0.8);
    s.sky.forEach((c, k) => sky.addColorStop(k / 2, c));
    g.fillStyle = sky; g.fillRect(x, y, w, h);
    const sx = x + w * (0.62 + 0.08 * Math.sin(t * 0.1)), sy = y + h * 0.44;
    const halo = g.createRadialGradient(sx, sy, 0, sx, sy, h * 0.6);
    halo.addColorStop(0, s.sun + '99'); halo.addColorStop(1, s.sun + '00');
    g.fillStyle = halo; g.fillRect(x, y, w, h); dot(g, sx, sy, h * 0.085, s.sun);
    s.hills.forEach((c, k) => {
      const base = y + h * (0.6 + k * 0.13), a = h * (0.12 - k * 0.02), v = t * (6 + k * 14);
      g.beginPath(); g.moveTo(x, y + h);
      for (let q = 0; q <= w + 8; q += Math.max(4, w / 90)) {
        const u = (q + v) / h * 2 + k * 9 + i * 3;
        g.lineTo(x + q, base + a * (Math.sin(u) * 0.6 + Math.sin(u * 2.300 + 1) * 0.3 + Math.sin(u * 5.100) * 0.08));
      }
      g.lineTo(x + w, y + h); g.fillStyle = c; g.fill();
    });
  });
}

/* ───────── state */
const STEPS = ['hero', 'remote', 'mouse', 'play', 'mirror', 'sound', 'look', 'apps'];
const sceneNow = () => (handy() && st.forced) || STEPS[step];
let step = 0, stepAt = 0, day = root.dataset.theme === 'day' ? 1 : 0, touched = false;
const tiles = [['Movies', 'film', '#a5483c'], ['Music', 'music', '#1c7f77'], ['Photos', 'image', '#b57a2a'], ['Live TV', 'tv', '#3d5f9e'],
  ['Games', 'game', '#5b7a35'], ['Kids', 'star', '#b85a7a'], ['Sport', 'ball', '#2f7d52'], ['Settings', 'settings', '#4c5552']];
const st = { on: true, powerAt: -9, vol: 32, volAt: -9, x: 0, y: 0, open: -1, openAt: 0, press: '', pressAt: -9, px: 640, py: 400, playing: true, pos: 74, posAt: 0, song: 0, songAt: -9, prevSong: 0, look: 0, app: 0, note: '', noteAt: -9, demo: '', forced: null, demoT: 0, i: 0 };
const SONGS = [
  { title: 'Dust road radio', artist: 'Sample song', cover: ['#c23a26', '#ef8a3c', '#2a0f14'], bg: ['#45180f', '#290e09', '#0f0504'], len: 191 },
  { title: 'Low tide', artist: 'Sample song', cover: ['#0f7f86', '#8fd9c8', '#05242e'], bg: ['#0f3f45', '#092529', '#050e0f'], len: 224 },
  { title: 'Marigold', artist: 'Sample song', cover: ['#d99a1e', '#fbe09a', '#3a2205'], bg: ['#45330f', '#291e09', '#0f0c05'], len: 167 }
];
/* The six ready-made pairs of the app (TvLook) */
const LOOKS = [['Aurora', '#0b6f51', '#2449bc'], ['Ocean', '#11709f', '#3a3fc4'], ['Dusk', '#9f3363', '#5b3fd6'], ['Ember', '#96531b', '#9e2145'], ['Forest', '#4f722b', '#0e6a62'], ['Graphite', '#5a5a60', '#3a3a40']];
const hex = (h, l) => '#' + [0, 8, 4].map(n => { const k = (n + h / 30) % 12, v = l - 0.6 * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return Math.round(v * 255).toString(16).padStart(2, '0'); }).join('');
const pair = () => { if (st.demo !== 'own') return LOOKS[st.look]; const h = (now() - st.demoT) * 45; return ['Your own', hex(h % 360, 0.36), hex((h + 130) % 360, 0.4)]; };
const APPS = [['Movies', 'film', '#a5483c', '84 MB'], ['Music', 'music', '#1c7f77', '62 MB'], ['Photos', 'image', '#b57a2a', '41 MB'], ['Live TV', 'tv', '#3d5f9e', '118 MB'], ['Games', 'game', '#5b7a35', '356 MB']];

function pos() { return st.playing ? st.pos + (now() - st.posAt) : st.pos; }
function setPos(v) { st.pos = v; st.posAt = now(); }
function song(d) { st.prevSong = st.song; st.song = (st.song + d + SONGS.length) % SONGS.length; st.songAt = now(); setPos(0); }
function act(name, auto) {
  if (!auto) { touched = true; takeOver(); }
  st.press = name; st.pressAt = now();
  if (name === 'power') { st.on = !st.on; st.powerAt = now(); return; }
  if (!st.on) return;
  const s = sceneNow(), move = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[name];
  if (move && st.open < 0) { st.x = clamp(st.x + move[0], 0, 3); st.y = clamp(st.y + move[1], 0, 1); }
  if (name === 'ok') { if (st.open < 0) { st.open = st.y * 4 + st.x; st.openAt = now(); } else { st.open = -1; } }
  if (name === 'back' || name === 'home') st.open = -1;
  if (name === 'volup' || name === 'voldown') { st.vol = clamp(st.vol + (name === 'volup' ? 4 : -4), 0, 100); st.volAt = now(); }
  if (name === 'playpause') { setPos(pos()); st.playing = !st.playing; st.posAt = now(); }
  if (name === 'next') s === 'sound' ? song(1) : setPos(pos() + 10);
  if (name === 'prev') s === 'sound' ? song(-1) : setPos(Math.max(0, pos() - 10));
  if (name.startsWith('fav')) { st.open = +name[3]; st.openAt = now(); }
  if (name.startsWith('look')) { st.look = +name[4]; syncLooks(); }
  if (name.startsWith('app')) { st.app = +name[3]; st.noteAt = now(); }
  if (['type', 'link', 'voice'].includes(name)) { st.note = { type: 'Typing from your phone', link: 'Opening a link from your phone', voice: 'Listening' }[name]; st.noteAt = now(); }
}

/* ───────── what the TV shows */
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function launcher(g, t) {
  g.fillStyle = '#0b0f10'; g.fillRect(0, 0, 1280, 720);
  clip(g, 48, 36, 1184, 296, 20, () => {
    land(g, 48, 36, 1184, 296, 0, 3);
    const shade = g.createLinearGradient(48, 0, 800, 0); shade.addColorStop(0, '#0b0f10cc'); shade.addColorStop(1, '#0b0f1000');
    g.fillStyle = shade; g.fillRect(48, 36, 800, 296);
  });
  txt(g, 'Good evening', 88, 240, 44, W, 600); txt(g, 'Pick something from the couch', 88, 288, 24, '#d5dbd9');
  txt(g, '20:30', 1192, 76, 26, W, 500, 'right');
  tiles.forEach(([name, icon, color], i) => {
    const c = i % 4, r = i >> 2, on = c === st.x && r === st.y && sceneNow() !== 'mouse';
    const x = 48 + c * 300, y = 368 + r * 168, k = on ? 6 : 0;
    box(g, x - k, y - k, 284 + 2 * k, 148 + 2 * k, 16, color);
    ico(g, icon, x + 46, y + 48, 44, '#ffffffe6'); txt(g, name, x + 24, y + 116, 24, '#fff', 500);
    if (on) { box(g, x - 12, y - 12, 308, 172, 22); g.lineWidth = 5; g.strokeStyle = '#fff'; g.stroke(); }
  });
  if (st.open >= 0) {
    const [name, icon, color] = tiles[st.open], p = calm ? 1 : 1 - Math.pow(1 - clamp((t - st.openAt) / 0.35), 3);
    const x = 48 + (st.open % 4) * 300, y = 368 + (st.open >> 2) * 168, m = (a, b) => a + (b - a) * p;
    box(g, m(x, 0), m(y, 0), m(284, 1280), m(148, 720), m(16, 0), color);
    g.globalAlpha = p; ico(g, icon, 640, 310, 130, '#fff'); txt(g, name, 640, 440, 56, '#fff', 600, 'center');
    txt(g, 'Press Back on the phone', 640, 500, 26, '#ffffffcc', 400, 'center'); g.globalAlpha = 1;
  }
}
function pointer(g, x, y) {
  g.save(); g.translate(x, y); g.scale(2.300, 2.300); g.beginPath();
  [[0, 0], [0, 17], [4, 13.500], [6.800, 20], [9.600, 18.800], [6.900, 12.500], [12, 12]].forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p));
  g.closePath(); g.fillStyle = '#fff'; g.strokeStyle = '#101413'; g.lineWidth = 1.500; g.fill(); g.stroke(); g.restore();
}
function progress(g, x, y, w, h, done, loaded, color) {
  box(g, x, y, w, h, h / 2, '#ffffff33'); if (loaded) box(g, x, y, w * clamp(loaded), h, h / 2, '#ffffff66');
  if (done > 0) box(g, x, y, Math.max(h, w * clamp(done)), h, h / 2, color); dot(g, x + w * clamp(done), y + h / 2, h * 1.400, color);
}
function cover(g, x, y, s, k) {
  const [a, b, c] = SONGS[k].cover;
  clip(g, x, y, s, s, s * 0.05, () => {
    g.fillStyle = c; g.fillRect(x, y, s, s);
    for (let i = 7; i > 0; i--) {
      g.globalAlpha = 0.25 + (7 - i) * 0.09; g.beginPath(); g.fillStyle = i % 2 ? a : b;
      if (k === 0) g.arc(x + s * 0.5, y + s * 1.050, s * i * 0.115, 0, 7);
      else if (k === 1) g.ellipse(x + s * 0.5, y + s * (1.200 - i * 0.1), s * 0.8, s * 0.2, 0.25, 0, 7);
      else g.ellipse(x + s * 0.5, y + s * 0.5, s * 0.07 * i, s * 0.07 * i * (i % 2 ? 0.6 : 1), i * 0.5, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
  });
}
function wave(g, x, y, w, h, bars, t, color) {
  const half = bars >> 1, pitch = w / bars, bw = pitch * 0.46;
  for (let i = -half; i <= half; i++) {
    const d = Math.abs(i), edge = 1 - d / (half + 1);
    const v = st.playing ? Math.abs(Math.sin(t * 5 - d * 0.7) * 0.5 + Math.sin(t * 7.700 - d * 0.35) * 0.35 + Math.sin(t * 2.300 - d) * 0.15) : 0.05;
    const bh = bw + (h - bw) * v * (0.25 + 0.75 * edge);
    g.globalAlpha = 0.35 + 0.65 * edge; box(g, x + w / 2 + i * pitch - bw / 2, y - bh / 2, bw, bh, bw / 2, color);
  }
  g.globalAlpha = 1;
}
function vertical(g, w, h, colors) { const l = g.createLinearGradient(0, 0, 0, h); colors.forEach((c, i) => l.addColorStop(i / 2, c)); g.fillStyle = l; g.fillRect(0, 0, w, h); }
function drawTV(t) {
  const g = TV.g, s = sceneNow();
  g.globalAlpha = 1;
  if (!st.on) { g.fillStyle = '#050606'; g.fillRect(0, 0, 1280, 720); return; }
  const own = handy() && FN[st.demo]?.tv; if (own) { g.save(); own(g, demoTime(t), t); g.restore(); return; }
  if (s === 'hero' || s === 'remote') launcher(g, t);
  if (s === 'mouse') { launcher(g, t); pointer(g, st.px, st.py); }
  if (s === 'apps') {
    const [name, icon, color] = APPS[st.app], p = clamp((t - st.noteAt) / 0.4);
    g.fillStyle = '#0b0f10'; g.fillRect(0, 0, 1280, 720);
    box(g, 0, 0, 1280, 720, 0, color); g.fillStyle = '#00000059'; g.fillRect(0, 0, 1280, 720);
    g.globalAlpha = calm ? 1 : p; box(g, 550, 200, 180, 180, 40, color); ico(g, icon, 640, 290, 92, '#fff');
    txt(g, name, 640, 450, 60, '#fff', 600, 'center'); txt(g, 'Opened from your phone', 640, 512, 28, '#ffffffcc', 400, 'center'); g.globalAlpha = 1;
  }
  if (s === 'play') {
    const p = pos() % 300;
    land(g, 0, 0, 1280, 720, 1, p);
    const l = g.createLinearGradient(0, 480, 0, 720); l.addColorStop(0, '#00000000'); l.addColorStop(1, '#000000cc'); g.fillStyle = l; g.fillRect(0, 480, 1280, 240);
    txt(g, 'Lake morning.mp4', 64, 584, 34, W, 600); progress(g, 64, 632, 1152, 8, p / 300, p / 300 + 0.3, AMBER);
    txt(g, clock(p), 64, 672, 24, W); txt(g, '5:00', 1216, 672, 24, W, 400, 'right');
    if (!st.playing) { dot(g, 640, 330, 64, '#00000099'); ico(g, 'play', 645, 330, 56, '#fff', true); }
  }
  if (s === 'mirror') {
    g.fillStyle = '#000'; g.fillRect(0, 0, 1280, 720);
    const w = 720 * PH.w / PH.h; g.drawImage(PH.c, 640 - w / 2, 0, w, 720);
  }
  if (s === 'sound') {
    const f = calm ? 1 : clamp((t - st.songAt) / 0.7), a = SONGS[st.song], p = pos() % a.len;
    if (f < 1) vertical(g, 1280, 720, SONGS[st.prevSong].bg);
    g.globalAlpha = f; vertical(g, 1280, 720, a.bg); g.globalAlpha = 1;
    txt(g, 'TV Control Hub', 96, 76, 24, W, 500); cover(g, 96, 160, 424, st.song);
    txt(g, 'Playing from your phone', 596, 196, 22, '#ffffffd9'); txt(g, a.title, 596, 256, 56, W, 600); txt(g, a.artist, 596, 316, 28, '#ffffffd9');
    progress(g, 596, 396, 588, 6, p / a.len, 0, '#fff'); txt(g, clock(p), 596, 436, 20, '#ffffffd9'); txt(g, clock(a.len), 1184, 436, 20, '#ffffffd9', 400, 'right');
    ico(g, 'prev', 632, 524, 32, '#fff', true); dot(g, 732, 524, 44, '#fff'); ico(g, st.playing ? 'pause' : 'play', st.playing ? 732 : 735, 524, 34, '#101413', !st.playing); ico(g, 'next', 832, 524, 32, '#fff', true);
    wave(g, 960, 524, 224, 60, 27, t, '#fff');
  }
  if (s === 'look') {
    const [, a, b] = pair();
    g.fillStyle = '#070909'; g.fillRect(0, 0, 1280, 720);
    [[a, 100, 0], [b, 1216, 720]].forEach(([c, x, y]) => {
      const r = g.createRadialGradient(x, y, 0, x, y, 1060); r.addColorStop(0, c); r.addColorStop(1, c + '00'); g.fillStyle = r; g.fillRect(0, 0, 1280, 720);
    });
    txt(g, 'TV Control Hub', 640, 214, 24, '#ffffffd9', 500, 'center'); txt(g, 'Ready for your phone', 640, 270, 56, W, 600, 'center');
    [['image', 'Photos'], ['film', 'Videos'], ['mirror', 'Mirror']].forEach(([i, n], k) => {
      box(g, 346 + k * 200, 350, 188, 150, 16, k ? '#ffffff1f' : '#ffffff40'); ico(g, i, 440 + k * 200, 408, 46, '#fff'); txt(g, n, 440 + k * 200, 464, 24, '#fff', 500, 'center');
    });
  }
  if (t - st.volAt < 1.600) {
    box(g, 440, 36, 400, 76, 38, '#0b0f10e6'); ico(g, 'volume', 486, 74, 34, W); progress(g, 524, 70, 216, 8, st.vol / 100, 0, '#fff'); txt(g, st.vol, 806, 75, 26, W, 500, 'right');
  }
  if ((s === 'hero' || s === 'remote') && t - st.noteAt < 2) {
    g.font = `500 28px ${FONT}`; const w = g.measureText(st.note).width + 72; box(g, 640 - w / 2, 610, w, 72, 36, '#0b0f10f2'); txt(g, st.note, 640, 647, 28, W, 500, 'center');
  }
  if (t - st.powerAt < 0.5 && !calm) { g.globalAlpha = 1 - clamp((t - st.powerAt) / 0.5); g.fillStyle = '#000'; g.fillRect(0, 0, 1280, 720); g.globalAlpha = 1; }
}

/* ───────── what the phone shows; hits are the places that can be pressed */
let hits = [];
function hit(name, x, y, w, h) { hits.push({ name, x, y, w, h }); return st.press === name && now() - st.pressAt < 0.22; }
const CARD = '#171c1a', RAISE = '#232a27';
function chrome(g, title, sub, tab, back = '#0c100e') {
  g.fillStyle = back; g.fillRect(0, 0, 380, 810);
  txt(g, '20:30', 34, 27, 14, W, 500); box(g, 318, 21, 26, 12, 3, W); dot(g, 190, 26, 9, '#000');
  txt(g, title, 24, 74, 22, W, 600);
  if (sub) { dot(g, 29, 101, 4, GREEN); txt(g, sub, 42, 101, 14, SEC); }
  if (tab !== undefined) {
    box(g, 16, 728, 348, 62, 31, RAISE);
    ['home', 'mouse', 'apps', 'play', 'mirror'].forEach((n, i) => { const x = 50 + i * 70; if (i === tab) box(g, x - 28, 739, 56, 40, 20, '#25c68533'); ico(g, n, x, 759, 22, i === tab ? GREEN : SEC); });
  }
}
function key(g, name, icon, x, y, r, color = W, fill = RAISE) {
  const on = hit(name, x - r - 12, y - r - 12, 2 * r + 24, 2 * r + 24); dot(g, x, y, r, on ? GREEN : fill); ico(g, icon, x, y, r * 0.8, on ? '#08130e' : color);
}
function row(g, y, h, icon, color, a, b, on) {
  box(g, 16, y, 348, h, 14, on ? RAISE : CARD); box(g, 30, y + h / 2 - 21, 42, 42, 10, color); ico(g, icon, 51, y + h / 2, 22, '#fff');
  txt(g, a, 88, y + h / 2 - 10, 16, W, 500); txt(g, b, 88, y + h / 2 + 12, 13, SEC);
}
function toggle(g, x, y, on) { box(g, x, y, 44, 26, 13, on ? GREEN : '#39423e'); dot(g, on ? x + 31 : x + 13, y + 13, 10, '#fff'); }
function drawPhone(t) {
  const g = PH.g, s = sceneNow(); hits = []; g.globalAlpha = 1;
  const own = handy() && FN[st.demo]?.ph; if (own) { g.save(); const done = own(g, demoTime(t), t); g.restore(); if (done !== false) return; }
  if (s === 'hero' || s === 'remote') {
    chrome(g, 'Living room TV', 'Connected', 0);
    box(g, 16, 126, 348, 96, 20, CARD);
    [['power', 'power', 'Power'], ['type', 'keyboard', 'Type'], ['link', 'link', 'Link'], ['voice', 'mic', 'Voice']].forEach(([n, i, l], k) => {
      const x = 60 + k * 87; key(g, n, i, x, 164, 25, n === 'power' ? '#f0635f' : W); txt(g, l, x, 205, 12, SEC, 400, 'center');
    });
    box(g, 16, 238, 348, 394, 20, CARD);
    const cx = 190, cy = 390, R = 128; dot(g, cx, cy, R, RAISE);
    [['up', 0, -1], ['down', 0, 1], ['left', -1, 0], ['right', 1, 0]].forEach(([n, dx, dy]) => {
      const on = hit(n, cx + dx * 90 - 45, cy + dy * 90 - 45, 90, 90), a = Math.atan2(dy, dx);
      if (on) { g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R, a - 0.78, a + 0.78); g.fillStyle = GREEN; g.fill(); }
      ico(g, n, cx + dx * 92, cy + dy * 92, 28, on ? '#08130e' : W);
    });
    const ok = hit('ok', cx - 46, cy - 46, 92, 92); dot(g, cx, cy, 56, CARD); dot(g, cx, cy, 46, ok ? GREEN : '#46514c'); txt(g, 'OK', cx, cy + 1, 18, ok ? '#08130e' : W, 600, 'center');
    [['back', 'back'], ['home', 'home'], ['voldown', 'minus'], ['volup', 'plus']].forEach(([n, i], k) => key(g, n, i, 62 + k * 85, 580, 28));
    box(g, 16, 648, 348, 64, 18, CARD); tiles.slice(0, 5).forEach(([, i, c], k) => { if (handy() && hit('fav' + k, 28 + k * 67, 650, 58, 60)) dot(g, 56 + k * 67, 680, 29, W); dot(g, 56 + k * 67, 680, 22, c); ico(g, i, 56 + k * 67, 680, 20, '#fff'); });
  }
  if (s === 'mouse') {
    chrome(g, 'Mouse', 'Connected', 1); box(g, 16, 126, 348, 584, 28, CARD);
    g.fillStyle = '#2b3430'; for (let y = 150; y < 700; y += 32) for (let x = 38; x < 350; x += 32) { g.beginPath(); g.arc(x, y, 1.500, 0, 7); g.fill(); }
    const x = 40 + st.px / 1280 * 300, y = 160 + st.py / 720 * 510; dot(g, x, y, 42, '#25c68538'); dot(g, x, y, 13, GREEN);
  }
  if (s === 'play') {
    const p = pos() % 300; chrome(g, 'Living room TV', 'Playing on the TV', 3);
    clip(g, 16, 126, 348, 196, 16, () => land(g, 16, 126, 348, 196, 1, p));
    box(g, 16, 338, 348, 160, 16, CARD); txt(g, 'Lake morning.mp4', 34, 364, 16, W, 500);
    progress(g, 34, 392, 312, 5, p / 300, p / 300 + 0.3, AMBER); txt(g, clock(p), 34, 414, 12, SEC); txt(g, '5:00', 346, 414, 12, SEC, 400, 'right');
    key(g, 'prev', 'prev', 112, 458, 24); key(g, 'playpause', st.playing ? 'pause' : 'play', 190, 458, 28, '#08130e', W); key(g, 'next', 'next', 268, 458, 24);
    box(g, 16, 514, 348, 64, 16, CARD); txt(g, 'Run in background', 34, 546, 15, W); toggle(g, 302, 533, true);
    [0, 2, 3].forEach((n, k) => clip(g, 16 + k * 118, 594, 112, 112, 12, () => land(g, 16 + k * 118, 594, 112, 112, n, 5)));
  }
  if (s === 'mirror') {
    const y0 = -((calm ? 40 : 60 + 60 * Math.sin(t * 0.6))); chrome(g, '', '', undefined);
    [0, 3, 2, 1].forEach((n, k) => {
      const y = 116 + y0 + k * 262; clip(g, 16, y, 348, 206, 18, () => land(g, 16, y, 348, 206, n, 5)); txt(g, ['Evening walk', 'Up the hill', 'Last light', 'Lake morning'][k], 18, y + 226, 16, W, 500);
    });
    g.fillStyle = '#0c100e'; g.fillRect(0, 0, 380, 104); txt(g, '20:30', 34, 27, 14, W, 500); box(g, 318, 21, 26, 12, 3, W); dot(g, 190, 26, 9, '#000'); txt(g, 'Holiday photos', 24, 74, 22, W, 600);
  }
  if (s === 'sound') {
    const a = SONGS[st.song], p = pos() % a.len; vertical(g, 380, 810, a.bg); txt(g, '20:30', 34, 27, 14, W, 500); box(g, 318, 21, 26, 12, 3, W); dot(g, 190, 26, 9, '#000');
    txt(g, 'Sound on Living room TV', 190, 78, 14, '#ffffffd9', 400, 'center'); cover(g, 32, 116, 316, st.song);
    txt(g, a.title, 32, 474, 25, W, 600); txt(g, a.artist, 32, 506, 15, '#ffffffd9'); progress(g, 32, 552, 316, 4, p / a.len, 0, '#fff');
    txt(g, clock(p), 32, 576, 12, '#ffffffd9'); txt(g, clock(a.len), 348, 576, 12, '#ffffffd9', 400, 'right');
    key(g, 'prev', 'prev', 92, 656, 28, W, '#ffffff1f'); key(g, 'playpause', st.playing ? 'pause' : 'play', 190, 656, 38, '#101413', '#ffffff'); key(g, 'next', 'next', 288, 656, 28, W, '#ffffff1f');
  }
  if (s === 'look') {
    chrome(g, 'TV background', 'Shown on the TV'); const [, a, b] = pair();
    clip(g, 16, 126, 348, 196, 16, () => {
      g.fillStyle = '#070909'; g.fillRect(16, 126, 348, 196);
      [[a, 40, 126], [b, 350, 322]].forEach(([c, x, y]) => { const r = g.createRadialGradient(x, y, 0, x, y, 290); r.addColorStop(0, c); r.addColorStop(1, c + '00'); g.fillStyle = r; g.fillRect(16, 126, 348, 196); });
    });
    LOOKS.forEach(([n, c1, c2], k) => {
      const x = 75 + (k % 3) * 115, y = 392 + (k / 3 | 0) * 112; hit('look' + k, x - 45, y - 45, 90, 100); const l = g.createLinearGradient(x - 26, y - 26, x + 26, y + 26); l.addColorStop(0, c1); l.addColorStop(1, c2); dot(g, x, y, 30, l);
      if (k === st.look) { g.beginPath(); g.arc(x, y, 36, 0, 7); g.lineWidth = 2.500; g.strokeStyle = W; g.stroke(); } txt(g, n, x, y + 52, 13, k === st.look ? W : SEC, 400, 'center');
    });
    ['Color', 'Strength'].forEach((n, k) => { const y = 624 + k * 54, l = g.createLinearGradient(110, 0, 350, 0); (k ? ['#8a8f8d', b] : ['#d9483b', '#d9b13b', '#3bb35f', '#3ba6d9', '#7a4fd9', '#d9483b']).forEach((c, i, q) => l.addColorStop(i / (q.length - 1), c)); txt(g, n, 24, y, 14, SEC); box(g, 110, y - 5, 240, 10, 5, l); dot(g, k ? 300 : 190 + st.look * 20, y, 11, '#fff'); });
  }
  if (s === 'apps') {
    chrome(g, 'TV apps', 'Connected', 2);
    APPS.forEach(([n, i, c, m], k) => { hit('app' + k, 16, 126 + k * 86, 348, 78); row(g, 126 + k * 86, 78, i, c, n, m, k === st.app); if (k === st.app) { box(g, 284, 126 + k * 86 + 23, 66, 32, 10, GREEN); txt(g, 'Open', 317, 126 + k * 86 + 40, 14, '#08130e', 600, 'center'); } });
    row(g, 566, 70, 'download', '#39423e', 'Install an APK', 'From this phone'); row(g, 644, 70, 'folder', '#39423e', 'Files', 'Browse the TV storage');
  }
}

/* ───────── phones only: every function acted out by the TV and the phone
   s: the scene it plays in, len: seconds, seq: buttons pressed on the way, tick: moves things by hand,
   tv / ph: draw a screen of their own; returning nothing leaves the scene's usual one. */
const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
const typed = (s, d, from = 0.4, speed = 9) => s.slice(0, Math.max(0, Math.floor((d - from) * speed)));
const finger = (g, x, y) => { dot(g, x, y, 32, '#25c68540'); dot(g, x, y, 15, GREEN); };
function wallpaper(g) { land(g, 0, 0, 380, 810, 2, 5); txt(g, '20:30', 34, 27, 14, W, 500); box(g, 318, 21, 26, 12, 3, W); dot(g, 190, 26, 9, '#000'); }
function appIcon(g, x, y, s) { box(g, x, y, s, s, s * 0.24, '#2fbf78'); box(g, x + s * 0.32, y + s * 0.14, s * 0.36, s * 0.76, s * 0.1, '#262d2a'); dot(g, x + s * 0.5, y + s * 0.42, s * 0.12, GREEN); dot(g, x + s * 0.5, y + s * 0.42, s * 0.05, '#262d2a'); dot(g, x + s * 0.39, y + s * 0.22, s * 0.03, '#f0635f'); }
function search(g, text, icon, results) {
  g.fillStyle = '#0b0f10'; g.fillRect(0, 0, 1280, 720); box(g, 96, 72, 1088, 100, 50, '#202725'); ico(g, icon, 152, 122, 44, GREEN); txt(g, text || 'Search', 200, 124, 42, text ? W : SEC, 500);
  if (text) { const w = g.measureText(text).width; box(g, 206 + w, 98, 4, 50, 2, GREEN); }
  if (results > 0) { g.globalAlpha = clamp(results); [0, 3, 1].forEach((n, k) => { clip(g, 96 + k * 370, 232, 348, 230, 18, () => land(g, 96 + k * 370, 232, 348, 230, n, 4)); txt(g, ['Up the mountain', 'The long walk', 'Lake morning'][k], 96 + k * 370, 500, 30, W, 500); }); g.globalAlpha = 1; }
}
const KEYS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
function homeScreen(g) { wallpaper(g); for (let i = 0; i < 8; i++) { const x = 32 + (i % 4) * 84, y = 470 + (i >> 2) * 104; box(g, x, y, 62, 62, 16, ['#a5483c', '#1c7f77', '#b57a2a', '#3d5f9e', '#5b7a35', '#b85a7a', '#4c5552', '#2f7d52'][i]); ico(g, tiles[i][1], x + 31, y + 31, 30, '#fff'); } }
function bigSlider(g, v, y, label) { txt(g, label, 340, y - 60, 34, W, 500); progress(g, 340, y - 6, 600, 12, v, 0, GREEN); }
const spots = f => ({ tick(d) { const [x, y] = f(d); st.px = x; st.py = y; } });
const FN = {
  pad: { s: 'remote', len: 7, seq: [[0.5, 'right'], [1.3, 'right'], [2.1, 'down'], [3, 'ok'], [4.6, 'back'], [5.4, 'left'], [6.1, 'up']] },
  swipe: { s: 'remote', len: 5.4, seq: [[0.7, 'right'], [1.9, 'down'], [3.1, 'left'], [4.3, 'up']],
    ph(g, d) { chrome(g, 'Living room TV', 'Connected', 0); box(g, 16, 126, 348, 586, 28, CARD); txt(g, 'Swipe to move, tap for OK', 190, 676, 14, SEC, 400, 'center');
      const k = Math.floor((d - 0.3) / 1.2), p = ease(((d - 0.3) % 1.2) / 0.6), v = [[1, 0], [0, 1], [-1, 0], [0, -1]][clamp(k, 0, 3)]; if (d > 0.3 && p < 1) { for (let i = 5; i >= 0; i--) { g.globalAlpha = 0.5 - i * 0.08; const q = Math.max(0, p - i * 0.07); dot(g, 190 + v[0] * (q - 0.5) * 210, 400 + v[1] * (q - 0.5) * 210, 20 - i * 2, GREEN); } g.globalAlpha = 1; } } },
  volume: { s: 'remote', len: 6, seq: [[0.4, 'volup'], [0.8, 'volup'], [1.2, 'volup'], [1.6, 'volup'], [2.3, 'voldown'], [2.7, 'voldown'], [3.7, 'power'], [5, 'power']] },
  type: { s: 'remote', len: 5.5, tv(g, d) { search(g, typed('mountain walk', d), 'keyboard', (d - 2.2) * 2); },
    ph(g, d) { const w = typed('mountain walk', d), last = w.length < 13 ? w.at(-1) : ''; chrome(g, 'Type on the TV', 'Living room TV'); box(g, 16, 134, 348, 64, 16, CARD); txt(g, w || 'Start typing', 36, 167, 20, w ? W : SEC); box(g, 0, 500, 380, 310, 0, '#1b211f');
      KEYS.forEach((r, j) => [...r].forEach((c, i) => { const x = 190 + (i - (r.length - 1) / 2) * 36, y = 550 + j * 58; box(g, x - 15, y - 23, 30, 46, 8, c === last ? GREEN : '#333d39'); txt(g, c, x, y, 20, c === last ? '#08130e' : W, 400, 'center'); })); box(g, 95, 704, 190, 44, 10, last === ' ' ? GREEN : '#333d39'); } },
  voice: { s: 'remote', len: 5.5, tv(g, d) { search(g, 'Show me lakes'.split(' ').slice(0, Math.floor((d - 0.6) * 2.2)).join(' ') || 'Listening', 'mic', (d - 2.6) * 2); },
    ph(g, d, t) { chrome(g, 'Speak', 'Living room TV'); const on = d < 2.4, r = on ? 78 + 14 * Math.abs(Math.sin(t * 6)) : 78; dot(g, 190, 380, r + 26, '#25c68522'); dot(g, 190, 380, r, '#25c68544'); dot(g, 190, 380, 60, GREEN); ico(g, 'mic', 190, 380, 56, '#08130e'); txt(g, on ? 'Listening' : 'Show me lakes', 190, 546, 24, W, 500, 'center'); } },
  link: { s: 'remote', len: 5.5, tv(g, d, t) { if (d < 2.2) return launcher(g, t), true; land(g, 0, 0, 1280, 720, 1, t); progress(g, 64, 650, 1152, 8, (d - 2.2) / 60, 0.2, AMBER); txt(g, 'Opened from your phone', 64, 606, 32, W, 500); },
    ph(g, d) { chrome(g, 'Living room TV', 'Connected', 0); box(g, 16, 236, 348, 246, 24, RAISE); txt(g, 'Open a link on the TV', 40, 280, 20, W, 600); box(g, 40, 312, 300, 58, 14, '#0c100e'); txt(g, typed('youtu.be/lake', d, 0.3, 11) || 'Paste a link', 58, 342, 17, d > 0.4 ? W : SEC); const p = d > 1.9 && d < 2.3; box(g, 184, 398, 156, 56, 14, p ? W : GREEN); txt(g, 'Open on TV', 262, 427, 17, '#08130e', 600, 'center'); if (p) finger(g, 262, 430); } },
  fav: { s: 'remote', len: 6, seq: [[0.7, 'fav0'], [2.6, 'fav1'], [4.4, 'fav4'], [5.7, 'back']] },
  shortcut: { s: 'remote', len: 5, seq: [[3, 'right'], [3.8, 'right']],
    ph(g, d) { if (d > 2) return false; homeScreen(g); box(g, 48, 170, 284, 230, 28, '#0c100ecc'); appIcon(g, 146, 194, 88); txt(g, 'Living room TV', 190, 318, 22, W, 600, 'center'); txt(g, 'Opens the remote', 190, 352, 15, SEC, 400, 'center'); if (d > 1.2) finger(g, 190, 250); return true; } },
  cast: { s: 'play', len: 5, tv(g, d) { if (d < 1.6) { g.fillStyle = '#0b0f10'; g.fillRect(0, 0, 1280, 720); ico(g, 'mirror', 640, 320, 110, W); txt(g, 'Connecting', 640, 450, 38, SEC, 400, 'center'); return; } land(g, 0, 0, 1280, 720, 3, 5); },
    ph(g, d) { chrome(g, 'Cast to', 'Google Cast'); [['Living room TV', 'tv'], ['Kitchen Chromecast', 'mirror']].forEach(([n, i], k) => row(g, 134 + k * 88, 76, i, '#39423e', n, k ? 'Ready' : d < 1.6 ? 'Ready' : 'Showing a photo', !k && d > 0.8)); [3, 0, 2, 1].forEach((n, k) => clip(g, 16 + (k % 2) * 178, 336 + (k >> 1) * 178, 170, 170, 14, () => land(g, 16 + (k % 2) * 178, 336 + (k >> 1) * 178, 170, 170, n, 5))); if (d > 0.7 && d < 1.3) finger(g, 200, 172); } },
  move: { s: 'mouse', len: 6, ...spots(d => [640 + 430 * Math.sin(d * 1.05), 380 + 220 * Math.sin(d * 2.1)]) },
  scroll: { s: 'mouse', len: 5, tv(g, d, t) { const y = 380 * ease(Math.sin(d / 5 * Math.PI)); g.save(); g.translate(0, -y); launcher(g, t); g.fillStyle = '#0b0f10'; g.fillRect(0, 718, 1280, 420); [1, 2, 3].forEach((n, k) => clip(g, 48 + k * 400, 730, 384, 330, 18, () => land(g, 48 + k * 400, 730, 384, 330, n, 5))); g.restore(); pointer(g, 640, 360); },
    ph(g, d) { padBase(g, 'Scrolling'); const y = 540 - 260 * ease(Math.sin(d / 5 * Math.PI)); finger(g, 150, y); finger(g, 232, y - 18); } },
  drag: { s: 'mouse', len: 5, tv(g, d) { const v = 0.2 + 0.6 * ease((d - 1.2) / 2.4); g.fillStyle = '#0b0f10'; g.fillRect(0, 0, 1280, 720); bigSlider(g, v, 340, 'Brightness'); bigSlider(g, 0.6, 520, 'Contrast'); pointer(g, 340 + 600 * v, 340); },
    ph(g, d) { padBase(g, d < 1.2 ? 'Hold' : 'Dragging'); const x = 90 + 200 * ease((d - 1.2) / 2.4), r = 30 + 26 * clamp(d / 1.2); dot(g, x, 420, r, '#25c68533'); finger(g, x, 420); } },
  speed: { s: 'mouse', len: 6, tick(d) { const f = d < 3 ? 1 : 3; st.px = 640 + 430 * Math.sin(d * 1.05 * f); st.py = 380 + 120 * Math.sin(d * 2.1 * f); },
    ph(g, d) { const v = d < 3 ? 1 : 4, k = d < 2.6 ? 0.14 : 0.14 + 0.86 * ease((d - 2.6) / 0.5); chrome(g, 'Settings', 'Connected', 1); box(g, 16, 134, 348, 170, 20, CARD); txt(g, 'Mouse speed', 40, 178, 20, W, 500); txt(g, v + '×', 340, 178, 20, GREEN, 600, 'right'); progress(g, 40, 238, 300, 8, k, 0, GREEN); finger(g, 40 + 300 * k, 242); } },
  videos: { s: 'play', len: 7, seq: [[2, 'next'], [3.4, 'playpause'], [4.8, 'playpause']] },
  photos: { s: 'play', len: 6, tv(g, d) { const z = 1 + 0.9 * ease(Math.sin(d / 6 * Math.PI) * 1.4), a = 0.16 * ease((d - 1.6) / 1.4) * ease((5.2 - d) / 1); g.fillStyle = '#000'; g.fillRect(0, 0, 1280, 720); g.save(); g.translate(640, 360); g.scale(z, z); g.rotate(a); land(g, -640, -360, 1280, 720, 0, 5); g.restore(); },
    ph(g, d) { const z = 1 + 0.9 * ease(Math.sin(d / 6 * Math.PI) * 1.4), a = 0.16 * ease((d - 1.6) / 1.4) * ease((5.2 - d) / 1); chrome(g, 'Evening walk', 'On the TV', 3); clip(g, 0, 200, 380, 420, 0, () => { g.translate(190, 410); g.scale(z, z); g.rotate(a); land(g, -190, -107, 380, 214, 0, 5); }); const r = 28 + 70 * (z - 1); finger(g, 190 - r, 410 + r); finger(g, 190 + r, 410 - r); } },
  background: { s: 'play', len: 6, ph(g, d) { homeScreen(g); const y = -130 + 190 * ease(d / 0.6); box(g, 14, y, 352, 132, 24, '#151a18f7'); appIcon(g, 32, y + 20, 36); txt(g, 'Lake morning.mp4', 82, y + 28, 17, W, 600); txt(g, (st.playing ? 'Running' : 'Paused') + ' on Living room TV', 82, y + 52, 14, SEC); txt(g, st.playing ? 'Pause' : 'Play', 40, y + 100, 16, GREEN, 600); txt(g, 'Stop', 130, y + 100, 16, GREEN, 600); if (d > 2.2 && d < 2.7 || d > 4 && d < 4.5) finger(g, 62, y + 100); }, seq: [[2.4, 'playpause'], [4.2, 'playpause']] },
  phonetv: { s: 'mirror', len: 6 },
  tvphone: { s: 'mirror', len: 6, tick(d) { st.px = 640 + 380 * Math.sin(d * 1.05); st.py = 380 + 200 * Math.sin(d * 2.1); }, tv(g, d, t) { launcher(g, t); pointer(g, st.px, st.py); },
    ph(g) { g.fillStyle = '#000'; g.fillRect(0, 0, 380, 810); g.save(); g.translate(380, 0); g.rotate(Math.PI / 2); g.drawImage(TV.c, 67, 0, 676, 380); const x = 67 + st.px / 1280 * 676, y = st.py / 720 * 380; dot(g, x, y, 26, '#25c68555'); g.restore(); } },
  soundonly: { s: 'sound', len: 6, ph(g, d) { chrome(g, 'Mirror', 'Living room TV', 4); box(g, 16, 134, 348, 264, 20, CARD); txt(g, 'What to send', 40, 172, 19, W, 600); const k = d < 1 ? 0 : 2; ['Screen and audio', 'Only screen', 'Only audio'].forEach((n, i) => { const y = 222 + i * 58; g.beginPath(); g.arc(54, y, 11, 0, 7); g.lineWidth = 2.5; g.strokeStyle = i === k ? GREEN : SEC; g.stroke(); if (i === k) dot(g, 54, y, 6, GREEN); txt(g, n, 82, y, 17, W); }); if (d > 0.8 && d < 1.4) finger(g, 54, 338); wave(g, 60, 500, 260, 90, 27, now(), GREEN); txt(g, 'The TV is the speaker', 190, 600, 17, SEC, 400, 'center'); } },
  song: { s: 'sound', len: 6, seq: [[2.6, 'next'], [4.6, 'playpause'], [5.4, 'playpause']] },
  nowplaying: { s: 'play', len: 6, ph(g, d, t) { const p = pos() % 300; chrome(g, 'On the TV now', 'Living room TV', 0); clip(g, 40, 140, 300, 300, 22, () => land(g, 40, 140, 300, 300, 1, p)); txt(g, 'Lake morning', 40, 476, 24, W, 600); progress(g, 40, 516, 300, 5, p / 300, 0, AMBER); txt(g, clock(p), 40, 540, 13, SEC); txt(g, '5:00', 340, 540, 13, SEC, 400, 'right'); key(g, 'prev', 'prev', 96, 620, 28); key(g, 'playpause', st.playing ? 'pause' : 'play', 190, 620, 36, '#08130e', W); key(g, 'next', 'next', 284, 620, 28); }, seq: [[2, 'playpause'], [3.4, 'playpause'], [4.6, 'next']] },
  looks: { s: 'look', len: 7.2, seq: [0, 1, 2, 3, 4, 5].map(i => [i * 1.2, 'look' + i]) },
  own: { s: 'look', len: 8 },
  open: { s: 'apps', len: 6, seq: [[0, 'app0'], [1.5, 'app1'], [3, 'app4'], [4.5, 'app2']] },
  install: { s: 'apps', len: 5.5, tv(g, d) { const p = ease((d - 0.8) / 2.6); g.fillStyle = '#0b0f10'; g.fillRect(0, 0, 1280, 720); box(g, 560, 170, 160, 160, 36, '#2f7d52'); ico(g, p < 1 ? 'download' : 'check', 640, 250, 84, '#fff'); txt(g, 'Trail map', 640, 400, 52, W, 600, 'center'); if (p < 1) progress(g, 440, 474, 400, 10, p, 0, GREEN); else txt(g, 'Installed', 640, 478, 32, GREEN, 500, 'center'); },
    ph(g, d) { const p = ease((d - 0.8) / 2.6); chrome(g, 'Install on the TV', 'Living room TV', 2); row(g, 134, 84, 'download', '#2f7d52', 'Trail map.apk', p < 1 ? `Sending, ${Math.round(p * 100)} %` : 'Installed', true); progress(g, 32, 250, 316, 6, p, 0, GREEN); } },
  files: { s: 'apps', len: 5, tv(g, d) { if (d > 2.4) return land(g, 0, 0, 1280, 720, 2, 5); g.fillStyle = '#0b0f10'; g.fillRect(0, 0, 1280, 720); ico(g, 'folder', 640, 300, 130, GREEN); txt(g, 'Internal storage', 640, 440, 46, W, 600, 'center'); },
    ph(g, d) { chrome(g, 'Files on the TV', 'Internal storage', 2); [['folder', 'Movies', '6 items'], ['folder', 'Download', '3 items'], ['image', 'Last light.jpg', '4.2 MB'], ['film', 'Lake morning.mp4', '1.1 GB']].forEach(([i, n, m], k) => row(g, 134 + k * 88, 78, i, k < 2 ? '#2f7d52' : '#b57a2a', n, m, k === 2 && d > 2)); if (d > 1.9 && d < 2.5) finger(g, 220, 350); } },
  /* setting up */
  get: { s: 'remote', len: 5, tv(g, d, t) { launcher(g, t); return true; }, ph(g, d) { wallpaper(g); const p = ease((d - 0.4) / 2.2); appIcon(g, 110, 240, 160); txt(g, 'TV Control Hub', 190, 446, 26, W, 600, 'center'); if (p < 1) progress(g, 90, 494, 200, 8, p, 0, GREEN); else { box(g, 110, 474, 160, 54, 27, GREEN); txt(g, 'Open', 190, 502, 19, '#08130e', 600, 'center'); } } },
  find: { s: 'remote', len: 5, tv(g, d, t) { launcher(g, t); return true; }, ph(g, d, t) { chrome(g, 'TVs near you', d < 1.4 ? 'Looking on your Wi-Fi' : 'Found 1 TV'); if (d < 1.4) for (let i = 0; i < 3; i++) { const r = ((t * 0.6 + i / 3) % 1); g.globalAlpha = 1 - r; g.beginPath(); g.arc(190, 400, 40 + r * 130, 0, 7); g.lineWidth = 3; g.strokeStyle = GREEN; g.stroke(); g.globalAlpha = 1; } ico(g, 'wifi', 190, 400, 60, d < 1.4 ? W : '#ffffff22'); if (d >= 1.4) { row(g, 134, 88, 'tv', '#2f7d52', 'Living room TV', 'Tap to pair', d > 2.6); if (d > 2.6 && d < 3.3) finger(g, 220, 178); } } },
  code: { s: 'remote', len: 6, tv(g) { g.fillStyle = '#081018'; g.fillRect(0, 0, 1280, 720); txt(g, 'Device pairing request', 640, 220, 42, W, 500, 'center'); txt(g, 'Enter this code on your phone', 640, 282, 28, SEC, 400, 'center'); [...'A7C2F9'].forEach((c, i) => txt(g, c, 390 + i * 100, 410, 96, W, 600, 'center')); },
    ph(g, d) { const w = typed('A7C2F9', d, 0.6, 2.4); chrome(g, 'Pair with your TV', ''); [...'A7C2F9'].forEach((c, i) => { box(g, 20 + i * 58, 210, 50, 68, 12, i < w.length ? RAISE : CARD); if (i < w.length) txt(g, c, 45 + i * 58, 246, 30, W, 600, 'center'); }); const ok = d > 3.8; box(g, 20, 320, 340, 62, 16, ok ? GREEN : '#333d39'); txt(g, ok ? 'Paired' : 'Pair', 190, 352, 20, ok ? '#08130e' : SEC, 600, 'center'); if (ok) { dot(g, 190, 520, 56, '#25c68533'); ico(g, 'check', 190, 520, 60, GREEN); } } },
  adb: { s: 'remote', len: 6, tv(g, d) { launcher(g, 0); g.fillStyle = '#000000b0'; g.fillRect(0, 0, 1280, 720); if (d > 3.6) { dot(g, 640, 330, 80, GREEN); ico(g, 'check', 640, 330, 90, '#08130e'); txt(g, 'Connected', 640, 470, 46, W, 600, 'center'); return; } box(g, 290, 190, 700, 340, 28, '#202725'); txt(g, 'Allow USB debugging?', 340, 260, 40, W, 600); txt(g, 'Your phone asks to connect', 340, 322, 28, SEC); const on = d > 1.6; box(g, 700, 420, 240, 72, 16, on ? GREEN : '#333d39'); txt(g, 'Allow', 820, 457, 30, on ? '#08130e' : W, 600, 'center'); txt(g, 'Cancel', 570, 457, 30, SEC, 500, 'center'); },
    ph(g, d, t) { const ok = d > 3.6; chrome(g, 'Connect ADB', 'Living room TV', 1); dot(g, 190, 350, 90, ok ? GREEN : CARD); ico(g, ok ? 'check' : 'tv', 190, 350, 84, ok ? '#08130e' : W); txt(g, ok ? 'Everything is unlocked' : 'Choose Allow on the TV', 190, 500, 21, W, 500, 'center'); } },
  ready: { s: 'look', len: 7.2, seq: [0, 2, 1].map((v, i) => [i * 2.4, 'look' + v]) }
};
function padBase(g, label) { chrome(g, 'Mouse', 'Connected', 1); box(g, 16, 126, 348, 584, 28, CARD); g.fillStyle = '#2b3430'; for (let y = 150; y < 700; y += 32) for (let x = 38; x < 350; x += 32) { g.beginPath(); g.arc(x, y, 1.5, 0, 7); g.fill(); } txt(g, label, 190, 158, 16, GREEN, 500, 'center'); }

/* What the sheet says about them */
const SHEET = {
  remote: ['The whole remote', [['pad', 'Buttons', 'Arrows, OK, Back and Home. Press them on the phone above, they work'], ['swipe', 'Swipe', 'Don\'t want to look down? Swipe anywhere to move, tap for OK'], ['volume', 'Volume and power', 'Louder, quieter, off. Without searching for the other remote'], ['type', 'Type', 'Write on your phone and the text appears on the TV'], ['voice', 'Speak', 'Say what you are looking for instead of typing it'], ['link', 'Links', 'Paste a YouTube or web link and it opens on the TV'], ['fav', 'App buttons', 'Your favorite TV apps, one tap away under the pad'], ['shortcut', 'Shortcut', 'Put a TV on your home screen and open its remote at once']]],
  mouse: ['A real mouse', [['move', 'Move', 'One finger moves the pointer, a tap clicks. Try it on the phone above'], ['scroll', 'Scroll', 'Two fingers scroll long pages, a two-finger tap goes back'], ['drag', 'Drag', 'Hold, then move: for sliders, maps and lists'], ['speed', 'Speed', 'As slow or as fast as you like, from 0.5 to 4 times']]],
  play: ['Photos and videos', [['videos', 'Videos', 'The next minutes load ahead, so skipping is quick'], ['photos', 'Photos', 'Pinch and turn on the phone, the big picture follows'], ['background', 'In the background', 'Close the app and the film goes on. Pause it from the notification'], ['cast', 'Google Cast', 'Works with a Chromecast too, right after pairing']]],
  mirror: ['Mirror both ways', [['phonetv', 'Phone to TV', 'Everybody sees your screen, up to 60 frames a second'], ['tvphone', 'TV to phone', 'Watch the TV in your hand and control it by touch'], ['soundonly', 'Only the sound', 'Send screen and audio, only the screen, or only the audio']]],
  sound: ['The TV as your speaker', [['song', 'Song on the TV', 'Cover, title and progress, and the room takes on the cover\'s color'], ['nowplaying', 'On the TV now', 'See and pause what a TV app is playing, from your phone']]],
  look: ['Your colors', [['looks', 'Six pairs', 'Ready-made colors for the screens this app shows on the TV'], ['own', 'Your own', 'Or mix two colors yourself and see them on the TV right away']]],
  apps: ['Apps and files', [['open', 'Open apps', 'Everything installed on the TV. Tap one on the phone above'], ['install', 'Install', 'Send an app file from the phone straight to the TV'], ['files', 'Files', 'Look through the TV\'s storage, upload, save and rename']]]
};
const PAIRED = ['pad', 'swipe', 'volume', 'type', 'voice', 'link', 'fav', 'shortcut', 'cast'];
/* The rows of the list below, by their names */
const ROWS = { 'Button pad and swipe pad': 'pad', 'Volume, power and channels': 'volume', Keyboard: 'type', Voice: 'voice', Links: 'link', 'App buttons': 'fav', 'Home screen shortcut': 'shortcut', Touchpad: 'move', Speed: 'speed', 'Google Cast': 'cast', Photos: 'photos', Videos: 'videos', 'Run in background': 'background', 'Phone to TV': 'phonetv', 'TV to phone': 'tvphone', 'What is playing': 'song', 'Now playing on the TV': 'nowplaying', Apps: 'open', Files: 'files', 'TV background': 'looks', 'Stays at home': 'find', 'One small banner': 'videos', 'No login': 'pad', Free: 'looks' };

/* ───────── the room */
const stage = $('#stage'), host = $('#room');
const sheet = $('#sheet'), chipBox = $('#chips'), heroPanel = $('.hero .panel');
let mini = false, auto = true, chip = 0, sheetFor = '', spot = null, spots2 = [], orbit = 0, orbitTo = 0, orbitAt = -9, spin = 1, spinDir = 1, dip = 0, grab = null;
let room = null;
function buildRoom() {
  const T = window.THREE; if (!T) return null;
  let r; try { r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); } catch { return null; }
  r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.ACESFilmicToneMapping; r.shadowMap.enabled = true; host.append(r.domElement);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, 0.1, 60);
  const pm = new T.PMREMGenerator(r); scene.environment = pm.fromScene(new T.RoomEnvironment(), 0.04).texture; pm.dispose();
  const mat = (color, roughness = 0.8, metalness = 0, more) => new T.MeshStandardMaterial({ color, roughness, metalness, ...more });
  const add = (geo, m, x, y, z, parent = scene) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  const cyl = (a, b, h, n = 48, open = false) => new T.CylinderGeometry(a, b, h, n, 1, open);
  const slab = (w, h, rad) => { const s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + rad, y); s.lineTo(x + w - rad, y); s.absarc(x + w - rad, y + rad, rad, -Math.PI / 2, 0); s.lineTo(x + w, y + h - rad); s.absarc(x + w - rad, y + h - rad, rad, 0, Math.PI / 2); s.lineTo(x + rad, y + h); s.absarc(x + rad, y + h - rad, rad, Math.PI / 2, Math.PI); s.lineTo(x, y + rad); s.absarc(x + rad, y + rad, rad, Math.PI, Math.PI * 1.500); return s; };
  const face = (w, h, rad) => { const f = new T.ShapeGeometry(slab(w, h, rad), 12), p = f.attributes.position, uv = []; for (let i = 0; i < p.count; i++) uv.push(p.getX(i) / w + 0.5, p.getY(i) / h + 0.5); f.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); return f; };
  const tex = c => { const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; x.anisotropy = 8; x.generateMipmaps = false; x.minFilter = T.LinearFilter; return x; };

  const wall = mat('#26302c', 0.95), floorM = mat('#1a1512', 0.6), wood = mat('#6a4630', 0.42), dark = mat('#101312', 0.35, 0.4), brass = mat('#b08d57', 0.35, 0.9);
  add(new T.PlaneGeometry(40, 16), wall, 0, 4, -0.95).castShadow = false;
  const floor = add(new T.PlaneGeometry(40, 16), floorM, 0, -1.150, 6); floor.rotation.x = -Math.PI / 2;
  add(new T.RoundedBoxGeometry(5.600, 0.62, 1, 5, 0.04), wood, 0, -0.31, -0.2);
  [-1.400, 0, 1.400].forEach(x => { add(new T.BoxGeometry(0.012, 0.5, 0.01), dark, x, -0.32, 0.302); });
  [-2.400, 2.400].forEach(x => [-0.5, 0.15].forEach(z => add(cyl(0.035, 0.025, 0.55, 16), brass, x, -0.88, z)));

  /* television */
  const tvTex = tex(TV.c), tv = new T.Group(); scene.add(tv);
  add(new T.RoundedBoxGeometry(3.340, 1.910, 0.07, 5, 0.03), dark, 0, 1.080, -0.12, tv);
  const tvFace = new T.Mesh(new T.PlaneGeometry(3.270, 1.840), new T.MeshBasicMaterial({ map: tvTex, toneMapped: false })); tvFace.position.set(0, 1.085, -0.083); tv.add(tvFace);
  [-1.050, 1.050].forEach(x => add(new T.RoundedBoxGeometry(0.05, 0.13, 0.42, 3, 0.02), dark, x, 0.062, -0.1, tv));
  /* its picture on the polished top: the lower part of the screen, upside down and fading out */
  const refl = new T.PlaneGeometry(3.270, 0.42); refl.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 0, 0.3, 1, 0.3], 2)); refl.setAttribute('color', new T.Float32BufferAttribute([1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0], 3));
  const shine = new T.Mesh(refl, new T.MeshBasicMaterial({ map: tvTex, vertexColors: true, blending: T.AdditiveBlending, transparent: true, opacity: 0.3, depthWrite: false })); shine.rotation.x = -Math.PI / 2; shine.position.set(0, 0.003, 0.09); scene.add(shine);
  /* its light on the wall */
  const gc = document.createElement('canvas'); gc.width = gc.height = 256; const gg = gc.getContext('2d'), rg = gg.createRadialGradient(128, 128, 20, 128, 128, 128);
  [[0, 1], [0.35, 0.62], [0.65, 0.2], [1, 0]].forEach(([o, a]) => rg.addColorStop(o, `rgba(255,255,255,${a})`)); gg.fillStyle = rg; gg.fillRect(0, 0, 256, 256);
  const halo = new T.Mesh(new T.PlaneGeometry(8.500, 5.600), new T.MeshBasicMaterial({ map: tex(gc), transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); halo.position.set(0, 1.100, -0.93); scene.add(halo);
  const glow = new T.PointLight('#fff', 6, 9, 1.600); glow.position.set(0, 0.95, 1.100); scene.add(glow);

  /* lamp */
  const lamp = new T.Group(); lamp.position.set(2.250, 0, -0.2); scene.add(lamp);
  add(cyl(0.17, 0.19, 0.03), brass, 0, 0.015, 0, lamp); add(cyl(0.012, 0.012, 0.72, 12), brass, 0, 0.38, 0, lamp);
  const shade = mat('#e9d9bd', 0.9, 0, { emissive: '#ffb765', emissiveIntensity: 0, side: T.DoubleSide }); add(cyl(0.17, 0.28, 0.34, 48, true), shade, 0, 0.87, 0, lamp).castShadow = false;
  const bulb = new T.PointLight('#ffbf7a', 0, 7, 1.700); bulb.position.set(0, 0.9, 0.1); lamp.add(bulb);
  /* books and vase */
  [['#2f7d5b', 0.5, 0], ['#d8c9a8', 0.45, 0.05], ['#a5483c', 0.4, -0.06]].forEach(([c, w, a], i) => { add(new T.RoundedBoxGeometry(w, 0.07, 0.34, 3, 0.012), mat(c, 0.8), -2.060, 0.036 + i * 0.072, -0.2).rotation.y = a; });
  const pts = [[0, 0], [0.1, 0], [0.14, 0.1], [0.12, 0.24], [0.055, 0.34], [0.07, 0.4]].map(p => new T.Vector2(...p)), vase = new T.Group(); vase.position.set(-2.060, 0.22, -0.2); vase.scale.setScalar(0.72); scene.add(vase);
  add(new T.LatheGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p.x, p.y, 0))).getPoints(30).map(p => new T.Vector2(Math.max(0, p.x), p.y)), 40), mat('#cfd6d0', 0.35, 0, { side: T.DoubleSide }), 0, 0, 0, vase);
  const leafM = mat('#4f8a63', 0.7, 0, { side: T.DoubleSide });
  for (let i = 0; i < 6; i++) {
    const a = i * 1.050 + 0.3, l = 0.5 + (i % 3) * 0.14, end = new T.Vector3(Math.cos(a) * l * 0.55, 0.38 + l, Math.sin(a) * l * 0.3), c = new T.CatmullRomCurve3([new T.Vector3(0, 0.2, 0), new T.Vector3(end.x * 0.3, 0.45 + l * 0.35, end.z * 0.3), end]);
    add(new T.TubeGeometry(c, 16, 0.006, 6), leafM, 0, 0, 0, vase);
    for (let k = 1; k < 6; k++) { const p = c.getPoint(0.4 + k * 0.12), f = add(new T.SphereGeometry(0.075, 14, 10), leafM, p.x + (k % 2 ? 0.05 : -0.05), p.y, p.z, vase); f.scale.set(1, 0.42, 0.14); f.rotation.set(0.3, a, k % 2 ? 0.7 : 2.400); }
  }
  /* the old remote from the app's icon, not needed any more */
  const old = new T.Group(); old.position.set(1.600, 0.035, 0.12); old.rotation.set(-Math.PI / 2, 0, -0.9); scene.add(old);
  add(new T.ExtrudeGeometry(slab(0.17, 0.52, 0.06), { depth: 0.03, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 4, curveSegments: 12 }), mat('#2a302e', 0.45), 0, 0, -0.02, old);
  const up = (a, h, c, x, y) => { const o = add(cyl(a, a, h, 28), mat(c, 0.5), x, y, 0.02, old); o.rotation.x = Math.PI / 2; }; up(0.055, 0.016, '#1fb877', 0, 0.09); up(0.024, 0.024, '#2a302e', 0, 0.09); up(0.013, 0.016, '#e5534b', -0.05, 0.2);
  for (let i = 0; i < 6; i++) up(0.015, 0.016, '#68726e', -0.045 + (i % 3) * 0.045, -0.05 - (i / 3 | 0) * 0.055);

  /* phone */
  const phTex = tex(PH.c), phone = new T.Group(); scene.add(phone); const pw = 0.8, ph = pw * 810 / 380;
  add(new T.ExtrudeGeometry(slab(pw + 0.03, ph + 0.03, 0.125), { depth: 0.05, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 5, curveSegments: 20 }), mat('#5e6a65', 0.28, 0.95), 0, 0, -0.062, phone);
  const rim = new T.Mesh(face(pw + 0.034, ph + 0.034, 0.127), new T.MeshBasicMaterial({ color: '#030404' })); rim.position.z = 0.0008; phone.add(rim);
  const phFace = new T.Mesh(face(pw, ph, 0.11), new T.MeshBasicMaterial({ map: phTex, toneMapped: false })); phFace.position.z = 0.003; phone.add(phFace);
  [[0.3, 0.14], [0.08, 0.24]].forEach(([y, h]) => add(new T.BoxGeometry(0.014, h, 0.03), mat('#4a544f', 0.3, 0.95), pw / 2 + 0.029, y + 0.1, -0.035, phone));

  if (handy()) { add(new T.RoundedBoxGeometry(0.34, 0.34, 0.03, 4, 0.014), mat('#46514c', 0.3, 0.9), -0.2, 0.62, -0.085, phone); [[-0.27, 0.69], [-0.13, 0.69], [-0.27, 0.55]].forEach(([x, y]) => { add(cyl(0.05, 0.05, 0.02, 28), dark, x, y, -0.104, phone).rotation.x = Math.PI / 2; }); }

  const hemi = new T.HemisphereLight('#dfe9ff', '#463a30', 0.2), key = new T.SpotLight('#fff0dc', 20, 16, 0.75, 0.8, 1.300); key.position.set(-2.600, 4.400, 4.800); key.target.position.set(0.3, 0.6, 0); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 5;
  scene.add(hemi, key, key.target);
  const N = { wall: new T.Color('#27322e'), floor: new T.Color('#1c1613'), wood: new T.Color('#5b3b28') }, D = { wall: new T.Color('#dcd8cc'), floor: new T.Color('#b39a80'), wood: new T.Color('#a5764f') };
  let lit = -1;
  function light(d) {
    if (d === lit) return; lit = d; const m = (a, b) => a + (b - a) * d;
    wall.color.lerpColors(N.wall, D.wall, d); floorM.color.lerpColors(N.floor, D.floor, d); wood.color.lerpColors(N.wood, D.wood, d); scene.environmentIntensity = m(0.16, 0.62); hemi.intensity = m(0.12, 1.150); key.intensity = m(16, 58);
    shade.emissiveIntensity = m(1.050, 0.05); bulb.intensity = m(5, 0); shine.material.opacity = m(0.34, 0.1); r.toneMappingExposure = m(1.050, 1);
  }
  /* yaw, pitch, target, how much must fit (w, h), then the phone: place, turn, size. Second row: small upright screens. */
  const P = {
    hero: [[-0.2, 0.09, 0.28, 0.86, 0.3, 4.900, 2.650], [1.420, 0.86, 1.500, -0.1, -0.42, 0.06, 1]],
    remote: [[-0.36, 0.1, 0.66, 0.9, 0.7, 3.900, 2.350], [1.050, 0.88, 1.700, -0.1, -0.5, 0.04, 1]],
    mouse: [[0.2, 0.17, 0.1, 0.83, 0.3, 4.400, 2.650], [1.300, 0.62, 1.250, -0.6, 0.02, -0.14, 0.86]],
    play: [[-0.1, 0.05, 0.2, 0.9, 0, 4.500, 2.450], [1.380, 0.7, 0.85, -0.06, -0.3, 0.04, 0.8]],
    mirror: [[0.26, 0.07, 0.15, 0.96, 0.1, 4.200, 2.450], [1.500, 0.84, 0.95, -0.05, 0.12, 0, 0.92]],
    sound: [[-0.26, 0.05, 0.2, 0.92, 0, 4.500, 2.300], [1.440, 0.6, 0.75, -0.08, -0.45, 0.06, 0.68]],
    look: [[0.12, 0.08, 0.1, 0.94, 0.1, 4.700, 2.700], [1.520, 0.76, 1, -0.06, -0.12, 0.03, 0.86]],
    apps: [[-0.3, 0.1, 0.42, 0.92, 0.4, 4.200, 2.450], [1.280, 0.84, 1.350, -0.08, -0.46, 0.05, 0.98]]
  };
  /* Phones: the TV above, and the phone held in front of the viewer. First the room's view, then the
     phone as seen by the viewer: right, up, away, its three turns, size. */
  const PM = {
    hero: [[-0.2, 0.05, 0, 0.3, 0.4, 3.75, 3.5], [0.42, -0.34, 5, -0.1, -0.3, 0.07, 0.8]],
    remote: [[-0.1, 0.05, 0, 0.1, 0.4, 3.75, 3.55], [0.2, -0.45, 5, -0.1, -0.14, 0.03, 0.98]],
    mouse: [[0.14, 0.08, 0, 0.1, 0.4, 3.75, 3.5], [-0.12, -0.45, 5, -0.24, 0.14, -0.05, 0.98]],
    play: [[-0.14, 0.04, 0, 0.1, 0.4, 3.75, 3.45], [0.4, -0.45, 5, -0.08, -0.26, 0.05, 0.92]],
    mirror: [[0.16, 0.05, 0, 0.1, 0.4, 3.75, 3.5], [-0.3, -0.45, 5, -0.08, 0.2, -0.02, 0.92]],
    tvphone: [[0, 0.05, 0, 0.1, 0.4, 3.75, 3.5], [0, -0.68, 5, -0.12, 0, Math.PI / 2, 0.98]],
    sound: [[-0.18, 0.04, 0, 0.1, 0.4, 3.75, 3.45], [0.4, -0.45, 5, -0.08, -0.3, 0.07, 0.92]],
    look: [[0.1, 0.05, 0, 0.1, 0.4, 3.75, 3.45], [0.12, -0.45, 5, -0.08, -0.1, 0.04, 0.94]],
    apps: [[-0.16, 0.05, 0, 0.1, 0.4, 3.75, 3.5], [0.36, -0.45, 5, -0.08, -0.22, 0.05, 0.96]]
  };
  const small3 = { c: [0, 0, 0.3, 0.98, 0.1, 4.1, 2.25], p: [0.66, -0.06, 5, -0.05, -0.22, 0.03, 0.62] }, wide3 = [0.36, -0.3, 5, -0.1, 0, Math.PI / 2, 0.55], hand = new T.Vector3(); let area = null;
  function placeHandy(dt) {
    const demo = PM[st.demo] || PM[sceneNow()], c = mini ? [demo[0][0] * 0.7, 0.05, ...small3.c.slice(2)] : demo[0], p = mini ? st.demo === 'tvphone' ? wide3 : small3.p : demo[1], k = calm ? 1 : 1 - Math.exp(-dt * 5);
    cur.c.forEach((v, i) => cur.c[i] = v + (c[i] - v) * k); cur.p.forEach((v, i) => cur.p[i] = v + (p[i] - v) * k); sx += (mx - sx) * k; sy += (my - sy) * k;
    if (!grab && now() - orbitAt > 1.6) orbitTo *= Math.exp(-dt * 1.4); orbit += (orbitTo - orbit) * (calm ? 1 : 1 - Math.exp(-dt * 12));
    const [top, bottom] = region(), free = Math.max(160, innerHeight - top - bottom), goal = [top + free / 2, free]; area ||= goal; area = area.map((v, i) => v + (goal[i] - v) * k);
    const fit = mini ? 1 : Math.min(1, area[1] / height / 0.62); /* short phones: a smaller phone in the picture */
    cam.fov = 44; const [yaw, pitch, tx, ty0, tz, w, h] = cur.c, ty = ty0 + (1 - fit) * 1.6, vf = Math.tan(cam.fov * Math.PI / 360), hf = vf * cam.aspect, dist = Math.max(w / (2 * hf), h / (2 * vf * area[1] / height));
    const a = clamp(yaw + orbit + sx * 0.07, -1.15, 1.15), b = pitch + sy * 0.035 + Math.abs(orbit) * 0.12; cam.position.set(tx + Math.sin(a) * Math.cos(b) * dist, ty + Math.sin(b) * dist, tz + Math.cos(a) * Math.cos(b) * dist); cam.lookAt(tx, ty, tz); cam.setViewOffset(width, height, 0, height / 2 - area[0], width, height);
    /* the flip between scenes, and the give of a pressed button */
    spin = Math.min(1, spin + dt / 0.85); dip *= Math.exp(-dt * 11); const q = 1 - Math.pow(1 - spin, 3), hop = Math.sin(q * Math.PI);
    cam.updateMatrixWorld(); phone.position.copy(cam.localToWorld(hand.set(cur.p[0] - orbit * 0.12, cur.p[1] * fit + hop * 0.12, -cur.p[2] - dip * 0.09))); phone.rotation.set(cur.p[3] + sy * 0.05 - dip * 0.05, cur.p[4] + a - orbit * 0.6 + sx * 0.1 + (1 - q) * Math.PI * 2 * spinDir, cur.p[5]); phone.scale.setScalar(cur.p[6] * fit);
  }
  const cur = { c: [...P.hero[0]], p: [...P.hero[1]] }; let mx = 0, my = 0, sx = 0, sy = 0, width = 0, height = 0;
  let was = '';
  function size() { const key = host.clientWidth + 'x' + host.clientHeight; if (key === was) return; was = key; width = host.clientWidth; height = host.clientHeight; r.setPixelRatio(Math.min(devicePixelRatio, narrow() ? 1.750 : 2)); r.setSize(width, height); cam.aspect = width / height; }
  function place(dt) {
    if (handy()) return placeHandy(dt); cam.fov = 32;
    const [c, p] = P[sceneNow()], k = calm ? 1 : 1 - Math.exp(-dt * 3.600), side = width >= 900 || height <= 480; /* also phones on their side */
    cur.c.forEach((v, i) => cur.c[i] = v + (c[i] - v) * k); cur.p.forEach((v, i) => cur.p[i] = v + (p[i] - v) * k); sx += (mx - sx) * k; sy += (my - sy) * k;
    const [yaw, pitch, tx, ty, tz, w, h] = cur.c, vf = Math.tan(cam.fov * Math.PI / 360), hf = vf * cam.aspect;
    /* beside the text on wide screens, above it on small ones */
    const dist = side ? Math.max(w / 0.55 / (2 * hf), h / 0.78 / (2 * vf)) : Math.max(w * 0.96 / (2 * hf), h / 0.5 / (2 * vf));
    const a = yaw + sx * 0.07, b = pitch + sy * 0.035; cam.position.set(tx + Math.sin(a) * Math.cos(b) * dist, ty + Math.sin(b) * dist, tz + Math.cos(a) * Math.cos(b) * dist); cam.lookAt(tx, ty, tz);
    cam.setViewOffset(width, height, side ? -width * 0.215 : 0, side ? 0 : height * 0.225, width, height);
    phone.position.set(cur.p[0], cur.p[1], cur.p[2]); phone.rotation.set(cur.p[3] + sy * 0.04, cur.p[4] + sx * 0.08, cur.p[5]); phone.scale.setScalar(cur.p[6]);
  }
  const tiny = document.createElement('canvas'); tiny.width = tiny.height = 4; const tg = tiny.getContext('2d', { willReadFrequently: true }), mean = new T.Color(), aim = new T.Color();
  function feel() { tg.drawImage(TV.c, 0, 0, 4, 4); const d = tg.getImageData(0, 0, 4, 4).data, s = [0, 0, 0]; for (let i = 0; i < 64; i++) if (i % 4 < 3) s[i % 4] += d[i] / 4080; aim.setRGB(...s, T.SRGBColorSpace); }
  const ray = new T.Raycaster(), v2 = new T.Vector2();
  function under(e, mesh) { const b = r.domElement.getBoundingClientRect(); v2.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(v2, cam); return ray.intersectObject(mesh)[0]?.uv; }
  size();
  return {
    size, el: r.domElement, look(x, y) { mx = x; my = y; },
    phoneAt: e => { const uv = under(e, phFace); return uv && [uv.x * 380, (1 - uv.y) * 810]; }, tvAt: e => { const uv = under(e, tvFace); return uv && [uv.x * 1280, (1 - uv.y) * 720]; },
    draw(dt, fresh) {
      if (fresh) { tvTex.needsUpdate = phTex.needsUpdate = true; feel(); } mean.lerp(aim, calm ? 1 : clamp(dt * 5));
      const power = Math.max(mean.r, mean.g, mean.b, 0.001), gain = 1 - day * 0.8; glow.color.copy(mean).multiplyScalar(1 / power); glow.intensity = Math.sqrt(power) * 11 * gain;
      halo.material.color.copy(mean).multiplyScalar(1.250 * gain); light(day); place(dt); r.render(scene, cam);
    }
  };
}
room = buildRoom();
if (!room) { root.classList.add('flat'); host.append(TV.c, PH.c); }

/* ───────── input */
const inBox = p => p && hits.find(h => p[0] >= h.x && p[0] <= h.x + h.w && p[1] >= h.y && p[1] <= h.y + h.h);
function flatAt(e) { const b = PH.c.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * 380, (e.clientY - b.top) / b.height * 810]; }
host.addEventListener('click', e => { const p = room ? room.phoneAt(e) : flatAt(e), h = inBox(p); if (h) act(h.name); else if (handy() && st.demo && p && step + mini > 0) takeOver(); });
let hoverAt = 0;
addEventListener('pointermove', e => {
  if (e.pointerType === 'touch') return;
  if (!calm) room?.look(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1);
  if (sceneNow() === 'mouse' && active) { touched = true; const p = room?.tvAt(e); st.px = p ? p[0] : clamp(e.clientX / innerWidth) * 1240; st.py = p ? p[1] : clamp(e.clientY / innerHeight) * 680; }
  const t = now(); if (t - hoverAt > 0.06 && host.contains(e.target)) { hoverAt = t; host.style.cursor = inBox(room ? room.phoneAt(e) : flatAt(e)) ? 'pointer' : ''; }
}, { passive: true });
$$('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
const swatches = $('#looks');
LOOKS.forEach(([n, a, b], i) => { const e = document.createElement('button'); e.type = 'button'; e.className = 'swatch'; e.style.setProperty('--a', a); e.style.setProperty('--b', b); e.innerHTML = `<i></i>${n}`; e.addEventListener('click', () => act('look' + i)); swatches.append(e); });
function syncLooks() { [...swatches.children].forEach((e, i) => e.setAttribute('aria-pressed', i === st.look)); } syncLooks();

/* ───────── phones only: the sheet, the pinned room and touch */
$$('#functions [data-needs], .why > div').forEach(r => { r.dataset.demo = ROWS[$('dt', r).textContent]; });
$$('.shots > li').forEach((r, i) => { r.dataset.demo = ['get', 'find', 'code', 'pad'][i]; });
$('.adb').dataset.demo = 'adb'; $('.get').dataset.demo = 'ready';
$$('[data-demo]').forEach(r => { spots2.push(r); if (r.matches('.get, .adb')) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'see'; b.setAttribute('aria-label', 'Show in the picture: ' + $('dt, h3', r).textContent); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS.play}"/></svg>`; b.addEventListener('click', () => light(r)); r.append(b); });

function perform(key) {
  const f = FN[key]; st.demo = key; st.forced = f.s; st.demoT = now(); st.i = 0; st.open = -1; st.on = true; st.x = st.y = 0; st.press = ''; st.volAt = st.powerAt = -9; st.song = 0; st.songAt = -9;
  st.playing = true; setPos(f.s === 'play' ? 74 : 13); st.noteAt = f.s === 'apps' ? now() : -9;
}
function light(row) { if (spot !== row) { spot?.classList.remove('lit'); spot = row; row.classList.add('lit'); } perform(row.dataset.demo); }
function turn(dir) { if (!calm) { spin = 0; spinDir = dir; } }
function choose(i, byHand) {
  const list = SHEET[STEPS[step]][1]; chip = (i + list.length) % list.length; if (byHand) auto = false; const [key, , text] = list[chip];
  $('#sheet-text').textContent = text; $('#sheet-need').textContent = PAIRED.includes(key) ? 'After pairing' : 'Needs ADB';
  [...chipBox.children].forEach((c, k) => { c.setAttribute('aria-pressed', k === chip); c.classList.toggle('run', k === chip && auto && !calm); c.style.setProperty('--len', FN[key].len + 's'); });
  const c = chipBox.children[chip]; chipBox.scrollTo({ left: c.offsetLeft - (chipBox.clientWidth - c.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' }); perform(key);
}
function fill() {
  const s = STEPS[step]; if (sheetFor === s) return; sheetFor = s; const [title, list] = SHEET[s]; $('#sheet-title').textContent = title;
  chipBox.replaceChildren(...list.map(([, name], i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = name; b.addEventListener('click', () => choose(i, true)); return b; }));
  auto = true; sheet.classList.remove('in'); void sheet.offsetWidth; sheet.classList.add('in'); choose(0);
}
/* Scrolled past the tour: the room stays on top and plays whatever is being read below it. */
let restT = 0;
function nearest() {
  const line = miniPx() + 96; let best = null, dist = 1e9;
  for (const r of spots2) { if (!r.offsetParent) continue; const b = r.getBoundingClientRect(), d = b.top > line ? b.top - line : b.bottom < line ? line - b.bottom : 0; if (d < dist) { dist = d; best = r; } }
  if (best && best !== spot) light(best);
}
const miniPx = () => Math.max(260, innerHeight * 0.4);
function pickHandy(was) {
  const past = $('.tour').getBoundingClientRect().bottom < innerHeight * 0.7;
  if (past !== mini) { mini = past; stage.classList.toggle('mini', mini); sheetFor = ''; if (mini) { turn(1); spot?.classList.remove('lit'); spot = null; nearest(); } }
  if (mini) { clearTimeout(restT); restT = setTimeout(() => mini && nearest(), 140); return; }
  if (step === 0) { if (st.demo || was !== step) { st.demo = ''; st.forced = null; sheetFor = ''; } } else fill();
  if (was !== step) turn(step > was ? 1 : -1);
  stage.classList.toggle('sheeted', step > 0);
}
function leaveHandy() { mini = false; st.demo = ''; st.forced = null; sheetFor = ''; stage.classList.remove('mini', 'sheeted'); spot?.classList.remove('lit'); spot = null; }
/* The part of the screen that is free for the room */
function region() {
  if (mini) return [56, innerHeight - miniPx()];
  if (step === 0) { const a = $('.actions', heroPanel).getBoundingClientRect().top, b = $('.lead', heroPanel).getBoundingClientRect(), y = heroPanel.parentElement.getBoundingClientRect().top; return [b.bottom - y, innerHeight - (a - y)]; }
  return [60, sheet.offsetHeight + 16];
}
function runDemo(t) {
  const f = FN[st.demo]; if (!f) return; let d = t - st.demoT;
  if (calm) { f.tick?.(f.len * 0.7); return; }
  if (d >= f.len) { if (!mini && auto && step > 0) return choose(chip + 1); st.demoT = t; st.i = 0; d = 0; st.on = true; st.open = -1; }
  while (f.seq && st.i < f.seq.length && d >= f.seq[st.i][0]) act(f.seq[st.i++][1], true);
  f.tick?.(d);
}
const demoTime = t => { const f = FN[st.demo]; return calm ? f.len * 0.7 : clamp(t - st.demoT, 0, f.len); };
/* A press by hand ends the show and leaves the buttons to the visitor. */
function takeOver() { if (!handy()) return; auto = false; st.demo = ''; [...chipBox.children].forEach(c => c.classList.remove('run')); dip = 1; navigator.vibrate?.(8); }

/* Dragging turns the room; on the mouse's touchpad the finger moves the TV's pointer. */
const onPad = e => handy() && sceneNow() === 'mouse' && room?.phoneAt(e);
function steer(e) { const p = room.phoneAt(e); if (!p) return; st.px = clamp((p[0] - 30) / 320) * 1240; st.py = clamp((p[1] - 140) / 560) * 680; }
host.addEventListener('touchstart', e => { if (e.touches.length === 1 && onPad(e.touches[0])) e.preventDefault(); }, { passive: false });
host.addEventListener('pointerdown', e => { if (!handy()) return; const pad = !!onPad(e); grab = { x: e.clientX, from: orbitTo, pad }; if (pad) { takeOver(); steer(e); } });
addEventListener('pointermove', e => { if (!grab || !handy()) return; if (grab.pad) steer(e); else orbitTo = clamp(grab.from - (e.clientX - grab.x) / innerWidth * 1.9, -1.05, 1.05); orbitAt = now(); });
['pointerup', 'pointercancel'].forEach(n => addEventListener(n, () => { grab = null; orbitAt = now(); }));
/* Swiping the sheet sideways goes to the next function */
let sx0 = null; sheet.addEventListener('touchstart', e => { sx0 = e.target.closest('#chips') ? null : e.touches[0].clientX; }, { passive: true });
sheet.addEventListener('touchend', e => { if (sx0 === null) return; const d = e.changedTouches[0].clientX - sx0; if (Math.abs(d) > 40) choose(chip + (d < 0 ? 1 : -1), true); });
/* Tilting the phone moves the room a little, where the browser allows it without asking */
if (!calm && window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission) { let g0 = null; addEventListener('deviceorientation', e => { if (!handy() || e.gamma === null) return; g0 ??= [e.gamma, e.beta]; g0[0] += (e.gamma - g0[0]) * 0.01; g0[1] += (e.beta - g0[1]) * 0.01; room?.look(clamp((e.gamma - g0[0]) / 18, -1, 1) * 1.6, clamp((e.beta - g0[1]) / 18, -1, 1) * 1.6); }); }
mq.addEventListener('change', () => { leaveHandy(); touched = false; room?.size(); pick(); });

/* ───────── scrolling picks the scene */
const panels = $$('.step'), tabs = $$('#tabs a'); let active = true;
function pick() {
  const mid = innerHeight * (handy() ? 0.5 : narrow() ? 0.75 : 0.5), was = step; let best = 0;
  panels.forEach((p, i) => { if (p.getBoundingClientRect().top < mid) best = i; });
  $('.bar').classList.toggle('solid', $('.tour').getBoundingClientRect().bottom < 160);
  if (best !== step) {
  step = best; stepAt = now(); st.open = -1; st.on = true; touched = false; st.playing = true; setPos(STEPS[step] === 'play' ? 74 : 13); st.noteAt = STEPS[step] === 'apps' ? now() : -9;
  tabs.forEach((t, i) => i === step - 1 ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current')); $('#tabs').classList.toggle('on', step > 0);
  }
  if (handy()) pickHandy(was);
}
addEventListener('scroll', pick, { passive: true }); pick();

/* Shows itself until the visitor takes over */
const TOUR = ['right', 'right', 'down', 'ok', 'back', 'left', 'up', 'volup', 'volup', 'left']; let demo = 0, demoAt = 2;
function show(t) {
  if (handy() && st.demo) return runDemo(t);
  const s = sceneNow();
  if (handy() && st.forced) return;
  if (calm || touched || t < demoAt || t - stepAt < 1.200) { if (s === 'mouse' && !touched && !calm) { st.px = 640 + 420 * Math.sin(t * 0.8); st.py = 390 + 210 * Math.sin(t * 1.300); } return; }
  if (s === 'hero' || s === 'remote') { act(TOUR[demo++ % TOUR.length], true); demoAt = t + 1.200; }
  if (s === 'sound') { song(1); demoAt = t + 4.500; }
  if (s === 'look') { act('look' + (st.look + 1) % 6, true); demoAt = t + 2.200; }
  if (s === 'apps') { act('app' + (st.app + 1) % 5, true); demoAt = t + 2.200; }
}

/* ───────── loop: runs only while the room is on screen */
let last = 0, drawn = 0, raf = 0;
function frame() {
  raf = 0; if (!active || document.hidden) return;
  /* half the frames are enough for the small picture above the lists */
  if (handy() && mini && !grab && now() - last < 0.03) { raf = requestAnimationFrame(frame); return; }
  const t = now(), dt = Math.min(0.1, t - last || 0.016); last = t; const goal = root.dataset.theme === 'day' ? 1 : 0; day = calm ? goal : Math.abs(goal - day) < 0.004 ? goal : day + (goal - day) * (1 - Math.exp(-dt * 4));
  show(t); const fresh = t - drawn > 0.031; if (fresh) { drawn = t; drawPhone(t); drawTV(t); } room?.draw(dt, fresh); raf = requestAnimationFrame(frame);
}
const wake = () => { if (!raf) { last = now(); raf = requestAnimationFrame(frame); } };
new IntersectionObserver(e => { active = e[0].isIntersecting; if (active) wake(); }).observe(stage);
document.addEventListener('visibilitychange', wake); addEventListener('resize', () => { room?.size(); pick(); }); wake();

/* ───────── page */
const lamp = $('#lamp');
function theme(v, keep) { root.dataset.theme = v; lamp.setAttribute('aria-pressed', v === 'day'); $('meta[name=theme-color]').content = v === 'day' ? '#f3f1ec' : '#0e1211'; if (keep) try { localStorage.setItem('room', v); } catch {} }
theme(root.dataset.theme || 'night'); lamp.addEventListener('click', () => theme(root.dataset.theme === 'day' ? 'night' : 'day', true));
const menu = $('#menu'), links = $('#links');
menu.addEventListener('click', () => menu.setAttribute('aria-expanded', links.classList.toggle('open'))); links.addEventListener('click', e => { if (e.target.closest('a')) { links.classList.remove('open'); menu.setAttribute('aria-expanded', false); } });
$$('[data-filter]').forEach(b => b.addEventListener('click', () => {
  $$('[data-filter]').forEach(x => x.setAttribute('aria-pressed', x === b)); $$('[data-needs]').forEach(f => f.hidden = b.dataset.filter !== 'all' && f.dataset.needs !== b.dataset.filter); $$('.group').forEach(g => g.hidden = !$('[data-needs]:not([hidden])', g));
}));
/* The newest version's file, whatever it is called; the links lead to the releases page without this. */
fetch('https://api.github.com/repos/Shrey113/TV-Control-Hub/releases/latest').then(r => r.ok ? r.json() : null).then(v => {
  const apk = v?.assets?.find(a => /\.apk$/i.test(a.name)); if (!apk) return;
  $$('[data-download]').forEach(a => a.href = apk.browser_download_url);
  const n = v.tag_name.match(/\d+(\.\d+)+/)?.[0]; $('#version').textContent = `${n ? `Version ${n}, ` : ''}${Math.round(apk.size / 1048576)} MB`;
}).catch(() => {});
})();
