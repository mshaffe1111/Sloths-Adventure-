/**
 * THE NEIGHBOURS' STAND-INS (ENG-W6HERD): one sheet, one frame list, until ART-W6 paints them. The turtle, the caiman and the heron are cut from
 * Matt's own painted atlases already in the game; the manatee and her calf, which nobody has painted yet, are drawn here.
 *   node tools/art/neighbours/standins.mjs <out dir>   writes neighbours.webp and neighboursAtlasData.ts THERE, never into the game: its sheet there is ART-W6's paint now
 * A painted frame drops in by its name: the same name, its own rect, `w` its width in the game (px, Pokey stands 89), (ax, ay) the point of it (game px)
 * that lies on the middle of the back's floor.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const dir = process.argv[2];
if (!dir || path.resolve(dir).startsWith(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', 'src'))) { console.log('an out dir, please, and not in src: the game\'s own sheet is painted (ART-W6)'); process.exit(1); }
fs.mkdirSync(dir, { recursive: true });
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const url = (f) => `data:image/webp;base64,${fs.readFileSync(path.join(root, f)).toString('base64')}`;
const src = { turtle: url('src/assets/enemies/turtle-atlas.webp'), caiman: url('src/assets/enemies/caiman-atlas.webp'), w2: url('src/assets/props/w2-props.webp') };
const browser = await chromium.launch();
const page = await browser.newPage();
const out = await page.evaluate(async (src) => {
  const D = 2, TAU = Math.PI * 2, img = {};
  for (const k of Object.keys(src)) { const i = new Image(); i.src = src[k]; await i.decode(); img[k] = i; }
  const INK = '#2a2620';
  /** a sea cow, facing right; `s` her size, `baby`: a big head and big eyes on a small body. `face`: calm, blink, half, wide, chew */
  const cow = (g, face, baby, only = false) => {
    const skin = baby ? '#a9b0ad' : '#8d9896', dark = baby ? '#87908e' : '#6c7775', pale = baby ? '#cfd3cd' : '#b9c0ba';
    const body = () => {
      g.beginPath(); g.moveTo(34, 122); g.bezierCurveTo(48, 84, 66, 44, 108, 41); g.lineTo(238, 40); g.bezierCurveTo(262, 42, 276, 58, 282, 84); g.bezierCurveTo(286, 122, 258, 150, 204, 156); g.bezierCurveTo(140, 162, 82, 152, 34, 134); g.closePath();
    };
    g.lineJoin = g.lineCap = 'round';
    if (!only) {
    // the tail: one broad paddle
    g.beginPath(); g.moveTo(44, 124); g.bezierCurveTo(26, 104, 4, 104, 3, 122); g.bezierCurveTo(2, 142, 26, 146, 46, 134); g.closePath(); g.fillStyle = dark; g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
    body(); g.fillStyle = skin; g.fill();
    g.save(); body(); g.clip();
    const sh = g.createLinearGradient(0, 40, 0, 158); sh.addColorStop(0, 'rgba(255,255,255,0.22)'); sh.addColorStop(0.3, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(30,40,46,0.42)'); g.fillStyle = sh; g.fillRect(0, 0, 340, 200);
    // soft folds
    g.strokeStyle = 'rgba(40,46,46,0.32)'; g.lineWidth = 2; for (const [x, a] of [[96, 0], [148, 4], [204, 2], [246, -4]]) { g.beginPath(); g.moveTo(x, 78 + a); g.quadraticCurveTo(x - 9, 100, x - 3, 126); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,0.16)'; for (const [x, y, r] of [[128, 92, 7], [182, 108, 9], [222, 86, 6], [88, 116, 6]]) { g.beginPath(); g.ellipse(x, y, r * 1.5, r, 0, 0, TAU); g.fill(); }
    g.restore();
    body(); g.strokeStyle = INK; g.lineWidth = 3.2; g.stroke();
    // the moss on her back, thin, in patches, following it: where he stands
    const moss = (x0, x1, d) => {
      const y = (x) => 40 + Math.pow((x - 170) / 88, 4) * 5, n = Math.round((x1 - x0) / 9);
      g.beginPath(); g.moveTo(x0, y(x0) + 5);
      for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; g.quadraticCurveTo(x - 4, y(x) - 4 - (i % 3), x, y(x) - (i % 2 ? 3 : 0.5)); }
      for (let i = n; i >= 0; i--) { const x = x0 + ((x1 - x0) * i) / n, e = Math.sin((i / n) * Math.PI); g.quadraticCurveTo(x + 5, y(x) + 3 + e * (d + (i % 2 ? 7 : 1)), x, y(x) + 3 + e * d); }
      g.closePath(); g.fillStyle = '#5c7440'; g.fill(); g.strokeStyle = 'rgba(42,38,32,0.85)'; g.lineWidth = 2; g.stroke();
      g.strokeStyle = '#8ba35c'; g.lineWidth = 2.6; g.beginPath(); for (let i = 1; i < n; i++) { const x = x0 + ((x1 - x0) * i) / n; if (i % 3 === 0) continue; g.moveTo(x - 3, y(x) + 0.5); g.lineTo(x + 3, y(x) - 0.5); } g.stroke();
    };
    moss(86, 168, 10); moss(158, 226, 15); moss(220, 252, 5);
    // the flipper
    g.beginPath(); g.moveTo(214, 118); g.bezierCurveTo(228, 132, 236, 150, 226, 166); g.bezierCurveTo(212, 172, 198, 152, 194, 128); g.closePath(); g.fillStyle = dark; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.8; g.stroke();
    }
    // the head (`only`: nothing else, out of the water and looking up)
    const hs = only ? (baby ? 0.86 : 1.02) : baby ? 1.28 : 1, hx = only ? 50 : baby ? 276 : 280, hy = only ? 46 : baby ? 56 : 60;
    g.save(); g.translate(hx, hy); if (only) g.rotate(-0.42); g.scale(hs, hs);
    const wide = face === 'wide' ? 1 : face === 'half' ? 0.5 : 0, up = face === 'out' ? -14 : -10 * wide, puff = face === 'in' ? 1 : 0;
    const head = () => { g.beginPath(); g.moveTo(-30, 18); g.bezierCurveTo(-34, -18, -14, -36 + up, 8, -34 + up); g.bezierCurveTo(26, -32 + up, 34, -18 + up, 42, -6 + up); g.bezierCurveTo(50, 8 + up, 46, 20 + up * 0.4, 34, 24); g.bezierCurveTo(14, 34 + 14 * wide, -16, 38, -30, 18); g.closePath(); };
    head(); g.fillStyle = skin; g.fill();
    g.save(); head(); g.clip(); const hg = g.createLinearGradient(0, -36, 0, 36); hg.addColorStop(0, 'rgba(255,255,255,0.28)'); hg.addColorStop(0.45, 'rgba(255,255,255,0)'); hg.addColorStop(1, 'rgba(30,40,46,0.35)'); g.fillStyle = hg; g.fillRect(-60, -60, 130, 120); g.restore();
    head(); g.strokeStyle = INK; g.lineWidth = 3.2 / hs; g.stroke();
    // (no seam where the head meets the neck)
    if (!only) g.fillStyle = skin; g.beginPath(); g.ellipse(-24, 6, 12, 18, 0.2, 0, TAU); if (!only) g.fill();
    // the muzzle: two soft jowls, whiskers
    if (wide) {
      g.beginPath(); g.ellipse(27, 8 - 2 * wide, 13 + 4 * wide, 8 + 15 * wide, -0.25, 0, TAU); g.fillStyle = '#5a2b33'; g.fill(); g.lineWidth = 2.8 / hs; g.stroke();
      g.save(); g.beginPath(); g.ellipse(27, 8 - 2 * wide, 12 + 4 * wide, 7 + 15 * wide, -0.25, 0, TAU); g.clip(); g.fillStyle = '#d9808a'; g.beginPath(); g.ellipse(24, 20 + 6 * wide, 12, 9, -0.2, 0, TAU); g.fill(); g.restore();
      g.beginPath(); g.ellipse(33, -12 - 9 * wide, 14, 8, 0.3, 0, TAU); g.fillStyle = pale; g.fill(); g.lineWidth = 2.6 / hs; g.stroke();
    } else {
      const drop = face === 'chew' ? 3 : 0;
      // (a deep breath in: her cheeks fill)
      if (puff) { g.beginPath(); g.ellipse(16, 13, 21, 18, 0.1, 0, TAU); g.fillStyle = pale; g.fill(); g.lineWidth = 2.8 / hs; g.stroke(); }
      g.beginPath(); g.ellipse(27, 15 + drop, 15, 9, 0.1, 0, TAU); g.fillStyle = dark; g.fill(); g.lineWidth = 2.4 / hs; g.stroke();
      g.beginPath(); g.ellipse(31, 5, 18, 13, 0.16, 0, TAU); g.fillStyle = pale; g.fill(); g.lineWidth = 2.8 / hs; g.stroke();
      g.beginPath(); g.moveTo(14, 13); g.quadraticCurveTo(8, 15, 5, 9); g.stroke();
    }
    g.fillStyle = INK; for (const [x, y] of [[41, -3], [34, -5]]) { g.beginPath(); g.ellipse(x, y + up * 1.1, 2.4, 1.6, 0.4, 0, TAU); g.fill(); }
    if (face === 'out') { g.beginPath(); g.ellipse(45, 2, 4.4, 6, -0.3, 0, TAU); g.fillStyle = '#5a2b33'; g.fill(); g.lineWidth = 2.2; g.stroke(); }
    if (!wide) { g.fillStyle = 'rgba(42,38,32,0.7)'; for (const [x, y] of [[24, 8], [30, 11], [37, 10], [28, 4]]) { g.beginPath(); g.arc(x, y, 1.1, 0, TAU); g.fill(); } }
    // the eye: small, and kind
    const ex = 6, ey = -9 + up * 0.7, er = baby ? 5.6 : 4.4;
    if (face === 'calm' || face === 'chew') { g.fillStyle = '#1d1712'; g.beginPath(); g.arc(ex, ey, er, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + 1.6, ey - 1.7, er * 0.38, 0, TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(ex - 7, ey - 6); g.quadraticCurveTo(ex, ey - 10, ex + 6, ey - 7); g.stroke(); }
    else { g.strokeStyle = INK; g.lineWidth = 2.6; g.beginPath(); g.arc(ex, ey - 2, er + 1, 0.25, Math.PI - 0.25); g.stroke(); }
    g.fillStyle = 'rgba(224,140,130,0.4)'; g.beginPath(); g.ellipse(ex - 6, ey + 13, 7, 4.5, 0, 0, TAU); g.fill();
    g.restore();
  };
  const cut = (g, sheet, f, k, dx = 0, dy = 0) => g.drawImage(img[sheet], f[0], f[1], f[2], f[3], dx, dy, f[2] * k, f[3] * k);
  const poly = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
  // a turtle: Matt's snapper, asleep in the sun (its cross eye shut), and its open mouth as a yawn
  const TK = 0.68;
  /** his snapper made kind: its frown painted out in its own skin, a shut eye, a soft brow, a small shut smile */
  const kind = (g, k) => {
    g.fillStyle = k.skin;
    for (const [x, y, rx, ry, a] of [k.brow, [k.eye[0], k.eye[1], 13, 9, 0.1], k.mouth]) { g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, TAU); g.fill(); }
    g.strokeStyle = INK; g.lineCap = 'round';
    g.lineWidth = 2.6; g.beginPath(); g.arc(k.eye[0], k.eye[1] - 3, 7.5, 0.35, Math.PI - 0.35); g.stroke();
    g.lineWidth = 1.8; g.beginPath(); g.arc(k.eye[0] - 1, k.eye[1] - 1, 13, Math.PI + 0.75, TAU - 0.75); g.stroke();
    g.lineWidth = 2.4; g.beginPath(); g.moveTo(k.mouth[0] - 13, k.mouth[1] - 3); g.quadraticCurveTo(k.mouth[0], k.mouth[1] + 6, k.mouth[0] + 13, k.mouth[1] - 5); g.stroke();
    g.fillStyle = 'rgba(214,140,120,0.35)'; g.beginPath(); g.ellipse(k.mouth[0] - 17, k.mouth[1] - 5, 6, 4, 0, 0, TAU); g.fill();
  };
  const turtle = (yawn) => (g) => {
    if (yawn) { cut(g, 'turtle', [507, 190, 265, 218], TK); return; }
    cut(g, 'turtle', [288, 412, 234, 161], TK);
    kind(g, { eye: [174 * TK, 91 * TK], brow: [180 * TK, 81 * TK, 19, 6.5, 0.18], mouth: [188 * TK, 111 * TK, 15, 6.5, 0], skin: '#74846f' });
  };
  // a caiman: Matt's, asleep; basking, its mouth a little open; and wide, the same head with its upper jaw swung up
  const CK = 1.12, REST = [0, 395, 230, 56], BASK = [655, 188, 225, 61];
  const lid = (g, x, y) => { g.fillStyle = '#7f7d38'; g.beginPath(); g.ellipse(x, y, 6.2, 5.6, 0, 0, TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.arc(x, y - 1.5, 5, 0.3, Math.PI - 0.3); g.stroke(); };
  /** a paler back than Matt's, so he stands out on dark water: the light from above, only where he is painted */
  const light = (g) => { g.save(); g.globalCompositeOperation = 'source-atop'; const f = g.createLinearGradient(0, 16, 0, 96); f.addColorStop(0, 'rgba(236,232,176,0.42)'); f.addColorStop(0.6, 'rgba(226,222,170,0.2)'); f.addColorStop(1, 'rgba(226,222,170,0.05)'); g.fillStyle = f; g.fillRect(0, 0, 262, 96); g.restore(); };
  const caiman = (open) => (g) => {
    if (!open) { g.save(); g.translate(0, 30); cut(g, 'caiman', REST, CK); g.restore(); light(g); return; }
    g.save(); g.translate(0, 26); g.scale(CK, CK);
    const jaw = [[161, 3], [168, -2], [180, -2], [227, -2], [227, 12], [206, 23], [190, 24], [174, 25], [163, 17]], hinge = [168, 22];
    g.save(); g.beginPath(); g.rect(-5, -30, 260, 120); jaw.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip('evenodd'); g.drawImage(img.caiman, ...BASK, 0, 0, 225, 61); g.restore();
    const a = open === 2 ? -0.62 : -0.1;
    // the inside of the mouth between the jaws
    if (open === 2) { g.fillStyle = '#b2303f'; g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.moveTo(168, 14); g.quadraticCurveTo(180, 2, 204, -6); g.quadraticCurveTo(194, 14, 208, 36); g.lineTo(176, 33); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#d6838a'; g.beginPath(); g.ellipse(188, 31, 13, 4.5, 0.15, 0, TAU); g.fill(); }
    g.save(); g.translate(...hinge); g.rotate(a); g.translate(-hinge[0], -hinge[1]); poly(g, jaw); g.clip(); g.drawImage(img.caiman, ...BASK, 0, 0, 225, 61); g.restore();
    const e = [176, 13], r = [hinge[0] + Math.cos(a) * (e[0] - hinge[0]) - Math.sin(a) * (e[1] - hinge[1]), hinge[1] + Math.sin(a) * (e[0] - hinge[0]) + Math.cos(a) * (e[1] - hinge[1])];
    lid(g, ...r);
    g.restore();
    light(g);
  };
  // a heron: Matt's, its body on its leg, and its head alone; the neck between them is drawn as it bends (neighboursArt.ts)
  const HK = 0.66, LOOK = [1099, 2170, 242, 422];
  const heronBody = (g) => {
    g.save(); g.translate(-70 * HK, -128 * HK);
    // the leg goes on down into the water
    g.strokeStyle = INK; g.lineWidth = 8; g.lineCap = 'round'; for (const x of [150, 170]) { g.beginPath(); g.moveTo(x * HK, 280 * HK); g.lineTo((x - 5) * HK, 430 * HK); g.stroke(); } g.strokeStyle = '#d8c078'; g.lineWidth = 4.6; for (const x of [150, 170]) { g.beginPath(); g.moveTo(x * HK, 280 * HK); g.lineTo((x - 5) * HK, 430 * HK); g.stroke(); }
    g.save(); g.scale(HK, HK); poly(g, [[78, 158], [92, 140], [112, 138], [132, 138], [222, 220], [222, 312], [168, 268], [120, 274], [92, 226]]); g.clip(); g.drawImage(img.w2, ...LOOK, 0, 0, 242, 422); g.restore();
    g.restore();
  };
  const heronHead = (open) => (g) => {
    g.save(); g.scale(HK, HK); g.translate(0, 12);
    const head = [[-4, 16], [44, 6], [62, 6], [74, -4], [126, -4], [126, 42], [104, 34], [104, 46], [82, 46], [80, 34], [66, 33], [-4, 33]];
    if (open) { g.fillStyle = '#7d2f38'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(66, 26); g.lineTo(18, 24); g.lineTo(26, 44); g.lineTo(64, 34); g.closePath(); g.fill(); g.fillStyle = '#e0a34a'; g.beginPath(); g.moveTo(68, 32); g.lineTo(18, 50); g.lineTo(62, 40); g.closePath(); g.fill(); g.stroke(); }
    g.save(); if (open) { g.translate(70, 24); g.rotate(0.22); g.translate(-70, -24); } poly(g, head); g.clip(); g.drawImage(img.w2, ...LOOK, 0, 0, 242, 422); g.restore();
    g.restore();
  };
  const F = {};
  const add = (name, w, h, ax, ay, paint, what) => { F[name] = { w, h, ax, ay, paint, what }; };
  const faces = { calm: 'awake, kind', blink: 'eyes shut (a blink, asleep, going under)', half: 'the yawn beginning', wide: 'the yawn, wide', chew: 'chewing', in: 'a deep slow breath in, her cheeks full', out: 'the great breath out, her lips a round o' };
  for (const [f, what] of Object.entries(faces)) add(`manatee-${f}`, 336, 176, 168, 40, (g) => cow(g, f, false), what);
  const CS = 0.64;
  for (const [f, what] of Object.entries(faces)) if (!['chew', 'in', 'out'].includes(f)) add(`calf-${f}`, Math.ceil(344 * CS), Math.ceil(176 * CS), 168 * CS, 40 * CS, (g) => { g.scale(CS, CS); cow(g, f, true); }, what);
  // the ones who come up only to look: heads
  for (const who of ['manatee', 'calf']) for (const f of ['calm', 'wide']) add(`${who}-peek${f === 'wide' ? '-wide' : ''}`, 112, 96, 50, 40, (g) => cow(g, f, who === 'calf', true), f === 'wide' ? 'only its head out of the water, looking up: yawning' : 'only its head out of the water, looking up at him');
  // (the turtle who comes up to look: the face on bare gray skin, the moss only on the shell behind it, so nobody takes it for an owl)
  const turtleUp = (wide) => (g) => {
    const oy = wide ? 8 : 0, SKIN = '#98a093', LOW = '#7b8478', BEAK = '#c9c3a6';
    g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.save(); g.translate(0, oy);
    // the rim of its shell, mossy, behind
    g.beginPath(); g.moveTo(-6, 98); g.bezierCurveTo(-8, 56, 14, 44, 40, 60); g.lineTo(46, 98); g.closePath(); g.fillStyle = '#6d6a4c'; g.fill(); g.lineWidth = 3; g.stroke();
    g.beginPath(); g.moveTo(-6, 72); g.bezierCurveTo(0, 48, 18, 42, 40, 56); g.quadraticCurveTo(30, 62, 22, 58); g.quadraticCurveTo(12, 70, 4, 64); g.quadraticCurveTo(0, 74, -6, 72); g.closePath(); g.fillStyle = '#5f7a43'; g.fill(); g.lineWidth = 2; g.stroke();
    // neck and head
    g.beginPath(); g.moveTo(26, 98); g.bezierCurveTo(24, 76, 18, 60, 20, 42); g.bezierCurveTo(22, 14, 62, 8, 78, 24); g.bezierCurveTo(88, 32, 94, 40, 94, 47); g.bezierCurveTo(90, 60, 74, 64, 62, 64); g.bezierCurveTo(58, 76, 60, 86, 62, 98); g.closePath(); g.fillStyle = SKIN; g.fill(); g.lineWidth = 3.2; g.stroke();
    g.fillStyle = LOW; g.beginPath(); g.moveTo(30, 97); g.bezierCurveTo(30, 82, 34, 72, 46, 66); g.lineTo(60, 66); g.bezierCurveTo(57, 78, 58, 88, 60, 97); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(42,38,32,0.45)'; g.lineWidth = 1.8; for (const y of [74, 82, 90]) { g.beginPath(); g.moveTo(30, y); g.quadraticCurveTo(42, y + 5, 55, y - 1); g.stroke(); }
    g.strokeStyle = INK;
    if (wide) {
      g.save(); g.fillStyle = '#7d2f38'; g.lineWidth = 2.8; g.beginPath(); g.moveTo(58, 44); g.lineTo(96, 26); g.bezierCurveTo(98, 50, 92, 74, 74, 80); g.bezierCurveTo(62, 74, 58, 58, 58, 44); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#d6838a'; g.beginPath(); g.ellipse(76, 66, 10, 7, -0.5, 0, TAU); g.fill();
      g.fillStyle = BEAK; g.beginPath(); g.moveTo(58, 42); g.quadraticCurveTo(76, 22, 99, 20); g.quadraticCurveTo(99, 28, 95, 34); g.quadraticCurveTo(76, 34, 60, 48); g.closePath(); g.fill(); g.lineWidth = 2.6; g.stroke();
      g.beginPath(); g.moveTo(60, 62); g.quadraticCurveTo(66, 80, 80, 80); g.quadraticCurveTo(76, 88, 66, 84); g.quadraticCurveTo(58, 76, 58, 64); g.closePath(); g.fillStyle = BEAK; g.fill(); g.stroke(); g.restore();
    } else {
      // a horny beak, and a long gentle smile
      g.beginPath(); g.moveTo(74, 28); g.bezierCurveTo(86, 32, 93, 40, 94, 47); g.quadraticCurveTo(84, 54, 72, 52); g.quadraticCurveTo(68, 40, 74, 28); g.closePath(); g.fillStyle = BEAK; g.fill(); g.lineWidth = 2.4; g.stroke();
      g.beginPath(); g.moveTo(93, 48); g.quadraticCurveTo(76, 58, 58, 48); g.lineWidth = 2.6; g.stroke();
      g.fillStyle = INK; g.beginPath(); g.ellipse(86, 37, 1.8, 1.3, 0.5, 0, TAU); g.fill();
    }
    g.lineWidth = 2.8; g.beginPath(); g.arc(50, 30, 7, 0.3, Math.PI - 0.3); g.stroke(); g.lineWidth = 1.8; g.beginPath(); g.arc(49, 33, 14, Math.PI + 0.8, TAU - 0.8); g.stroke();
    g.fillStyle = 'rgba(224,140,130,0.4)'; g.beginPath(); g.ellipse(42, 46, 7, 4.5, 0, 0, TAU); g.fill();
    g.restore();
  };
  add('turtle-peek', 104, 96, 44, 40, turtleUp(false), 'only its head and neck, looking up at him, asleep on its feet: gray skin, a pale beak; moss only on the shell behind');
  add('turtle-peek-wide', 104, 104, 44, 48, turtleUp(true), 'only its head and neck: the yawn');
  add('turtle-calm', 160, 110, 80, 10, turtle(false), 'asleep in the sun, its shell flat enough to stand on');
  add('turtle-wide', 181, 149, 72, 31, turtle(true), 'the yawn, wide');
  add('caiman-calm', 258, 94, 120, 44, caiman(0), 'asleep, its mouth shut: all of it is a floor');
  add('caiman-half', 262, 96, 120, 40, caiman(1), 'its mouth opening');
  add('caiman-wide', 262, 96, 120, 40, caiman(2), 'the yawn: its upper jaw straight up, nothing there to stand on');
  add('heron-body', 104, 200, 14, 14, heronBody, 'its body and legs, no neck: (ax, ay) is where the neck begins');
  add('heron-calm', 86, 40, 42, 8, heronHead(false), 'its head and bill, seen from the side, looking left; the crown is the floor');
  add('heron-wide', 86, 46, 42, 8, heronHead(true), 'its yawn');
  // the water round them (NOT rings: rings on this water mean somebody is coming up)
  const dash = (g, pts, w) => { for (const [c, l] of [['rgba(35,43,46,0.55)', w + 2], ['#eef5f2', w]]) { g.strokeStyle = c; g.lineWidth = l; g.lineCap = 'round'; g.beginPath(); for (const [x0, y0, cx, cy, x1, y1] of pts) { g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); } g.stroke(); } };
  add('lap', 46, 12, 23, 5, (g) => dash(g, [[5, 4, 16, 9, 28, 7], [34, 6, 38, 6, 41, 4]], 2.2), 'the water lapping where a body meets it: short flat dashes, never a ring');
  add('wake', 54, 14, 27, 6, (g) => dash(g, [[48, 3, 30, 4, 5, 10], [44, 9, 34, 9, 24, 11]], 2.4), 'behind one that swims: two long dashes, drifting back');
  add('bubble', 20, 20, 10, 10, (g) => { g.beginPath(); g.arc(10, 10, 8, 0, TAU); g.fillStyle = 'rgba(255,255,255,0.9)'; g.fill(); g.strokeStyle = 'rgba(60,84,90,0.85)'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = 'rgba(176,206,212,0.8)'; g.beginPath(); g.ellipse(12, 12.5, 4.2, 3.4, 0.6, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(7.4, 7, 2.6, 0, TAU); g.fill(); }, 'a bubble in front of its nose, before it goes under: white, big enough to see');
  // (the herd is heard first: small rings that jump all over the water at each beat; white birds; and more of them, far off in the haze)
  add('tremble', 48, 14, 24, 7, (g) => { for (const [rx, ry, l, a] of [[21, 5, 2.2, 0.8], [10, 2.4, 1.9, 1]]) { g.strokeStyle = `rgba(245,251,249,${a})`; g.lineWidth = l; g.beginPath(); g.ellipse(24, 7, rx, ry, 0, 0, TAU); g.stroke(); } }, 'a small flat ring that jumps where the water trembles: many at once, all over it');
  const bird = (up) => (g) => { g.lineJoin = 'round'; g.lineCap = 'round'; const wing = up ? [[[24, 22], [12, 14, 8, 6, 5, 2], [16, 4, 26, 10, 31, 20]], [[27, 21], [28, 12, 32, 6, 38, 3], [38, 12, 36, 18, 32, 23]]] : [[[24, 22], [16, 24, 10, 32, 8, 40], [18, 38, 28, 32, 32, 24]]]; g.fillStyle = '#f3f6f1'; g.strokeStyle = 'rgba(42,46,46,0.8)'; g.lineWidth = 1.7; for (const [m, a, b] of wing) { g.beginPath(); g.moveTo(...m); g.bezierCurveTo(...a); g.bezierCurveTo(...b); g.closePath(); g.fill(); g.stroke(); } g.beginPath(); g.moveTo(4, 26); g.bezierCurveTo(14, 20, 26, 18, 38, 20); g.bezierCurveTo(42, 16, 47, 16, 49, 19); g.bezierCurveTo(47, 23, 42, 24, 38, 25); g.bezierCurveTo(28, 30, 14, 29, 4, 26); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#d99a3c'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(49, 19); g.lineTo(56, 20.5); g.stroke(); };
  add('bird-up', 60, 44, 28, 22, bird(true), 'a white bird going up, its wings up');
  add('bird-down', 60, 44, 28, 22, bird(false), 'a white bird going up, its wings down');
  // (far off: no dark line round them, a pale light along their backs, the mist's own colours; a head with a nose, so they are somebody)
  const FAR = '#8da3a4', RIM = 'rgba(222,233,229,0.9)', NOSE = '#b3c4c2', SOFT = 'rgba(62,82,86,0.75)';
  const farOff = (w, h, back, head) => (g) => {
    const hump = new Path2D(); hump.moveTo(3, h); hump.bezierCurveTo(w * 0.06, h - back * 1.32, w * 0.5, h - back * 1.32, w * 0.68, h); hump.closePath();
    g.fillStyle = FAR; g.fill(hump); g.save(); g.clip(hump); g.strokeStyle = RIM; g.lineWidth = 5; g.beginPath(); g.moveTo(3, h); g.bezierCurveTo(w * 0.06, h - back * 1.32, w * 0.5, h - back * 1.32, w * 0.68, h); g.stroke(); g.restore();
    if (!head) return;
    const [x, y, r] = head;
    g.fillStyle = FAR; g.beginPath(); g.ellipse(x - r * 0.2, y, r * 1.05, r, 0.15, 0, TAU); g.fill(); g.fillRect(x - r * 1.1, y, r * 1.9, h - y);
    g.strokeStyle = RIM; g.lineWidth = 2.4; g.beginPath(); g.ellipse(x - r * 0.2, y, r * 0.95, r * 0.9, 0.15, Math.PI + 0.5, TAU - 0.5); g.stroke();
    g.fillStyle = NOSE; g.beginPath(); g.ellipse(x + r * 0.62, y + r * 0.28, r * 0.66, r * 0.5, 0.15, 0, TAU); g.fill();
    g.fillStyle = SOFT; for (const [dx, dy, q] of [[0.05, -0.18, 1.9], [0.8, 0.05, 1.1], [1.02, 0.12, 1.1]]) { g.beginPath(); g.arc(x + r * dx, y + r * dy, q, 0, TAU); g.fill(); }
  };
  /** its foot melts into the water */
  const melt = (h, f) => (g) => { f(g); g.save(); g.globalCompositeOperation = 'destination-out'; const m = g.createLinearGradient(0, h - 11, 0, h - 1); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = m; g.fillRect(0, h - 11, 130, 12); g.restore(); };
  add('far-manatee', 118, 42, 56, 41, melt(42, farOff(118, 42, 26, [92, 24, 16])), 'far off in the mist, pale, no dark line: a long back, a head and its nose');
  add('far-turtle', 84, 40, 42, 39, melt(40, (g) => { farOff(96, 40, 30, null)(g); g.fillStyle = 'rgba(126,152,132,0.75)'; g.beginPath(); g.ellipse(32, 19, 21, 7, 0, Math.PI, TAU); g.fill(); g.fillStyle = FAR; g.beginPath(); g.moveTo(50, 40); g.quadraticCurveTo(58, 24, 68, 20); g.lineTo(76, 32); g.quadraticCurveTo(68, 36, 68, 40); g.closePath(); g.fill(); g.beginPath(); g.ellipse(72, 25, 10, 8, -0.1, 0, TAU); g.fill(); g.strokeStyle = RIM; g.lineWidth = 2; g.beginPath(); g.ellipse(72, 25, 9, 7, -0.1, Math.PI + 0.4, TAU - 0.4); g.stroke(); g.fillStyle = SOFT; g.beginPath(); g.arc(75, 23, 1.6, 0, TAU); g.fill(); }), 'far off in the mist: a turtle, its high shell and small head');
  add('far-calf', 74, 32, 36, 31, melt(32, farOff(74, 32, 16, [54, 18, 12])), 'far off in the mist: a calf, mostly head');
  add('mist', 100, 24, 50, 23, (g) => { const f = g.createLinearGradient(0, 0, 0, 24); f.addColorStop(0, 'rgba(150,170,172,0)'); f.addColorStop(0.35, 'rgba(142,164,166,0.5)'); f.addColorStop(1, 'rgba(112,130,134,0.85)'); g.fillStyle = f; g.fillRect(0, 0, 102, 24); const e = g.createLinearGradient(0, 0, 78, 0); e.addColorStop(0, 'rgba(0,0,0,1)'); e.addColorStop(0.5, 'rgba(0,0,0,0.45)'); e.addColorStop(1, 'rgba(0,0,0,0)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = e; g.fillRect(0, 0, 78, 24); g.globalCompositeOperation = 'source-over'; }, 'its left end melting away (80 px), then the mist along the far edge of the water, drawn as wide as the view: the far herd stands in it');
  add('puff', 30, 26, 15, 13, (g) => { g.lineCap = 'round'; for (const [c, l] of [['rgba(35,43,46,0.45)', 5], ['#f1f6f3', 2.8]]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.moveTo(9, 23); g.quadraticCurveTo(5, 12, 13, 5); g.moveTo(20, 21); g.quadraticCurveTo(17, 13, 23, 8); g.stroke(); } }, 'her breath: two short curls of air going up');
  add('arch', 420, 250, 210, 30, (g) => {
    const X = 210, path = (pts) => { g.beginPath(); pts.forEach((p, i) => (i ? g.bezierCurveTo(...p) : g.moveTo(...p))); };
    const limb = (pts, w, bark, dark, lit = 0.6) => { g.lineCap = 'round'; path(pts); g.strokeStyle = INK; g.lineWidth = w + 5; g.stroke(); g.strokeStyle = dark; g.lineWidth = w; g.stroke(); g.save(); g.translate(-w * 0.12, -w * 0.14); path(pts); g.strokeStyle = bark; g.lineWidth = w * lit; g.stroke(); g.restore(); };
    // a mangrove's prop roots: one body bending over, others springing off it at their own heights, down into the water
    const back = ['#76694f', '#55493a'], front = ['#a99a7b', '#77694f'];
    for (const d of [-1, 1]) {
      const m = d > 0 ? 6 : 0;
      limb([[X + d * 104, 34], [X + d * 118, 84, X + d * 96, 150, X + d * (108 + m), 256]], 7, ...back);
      limb([[X + d * 150, 60], [X + d * 196, 74, X + d * 204, 150, X + d * 200, 256]], 8, ...back);
      limb([[X + d * 130, 40], [X + d * 140, 110, X + d * 128, 170, X + d * (136 - m), 256]], 9, ...front);
    }
    // (the body itself: up out of the water on the left, over, and down on the right, thinner)
    limb([[X - 172, 256], [X - 176, 150, X - 172, 62, X - 132, 38]], 15, ...front);
    limb([[X + 166, 256], [X + 176, 160, X + 168, 66, X + 130, 38]], 12, ...front);
    limb([[X - 140, 42], [X - 104, 18, X - 50, 34, X, 36], [X + 48, 34, X + 96, 20, X + 138, 42]], 20, '#c9bc9c', '#8b7d62');
    // worn pale by claws where his hands go, a few long scratches, no two alike
    g.save(); g.translate(0, 2); path([[X - 118, 31], [X - 80, 25, X - 44, 34, X, 36], [X + 44, 34, X + 80, 26, X + 116, 31]]); g.strokeStyle = '#e6dcc2'; g.lineWidth = 7; g.stroke(); g.restore();
    g.lineCap = 'round'; g.strokeStyle = 'rgba(110,94,68,0.8)'; g.lineWidth = 1.8; for (const [x, n, y] of [[-104, 3, 30], [-62, 4, 29], [-18, 3, 34], [30, 4, 35], [78, 3, 29]]) for (let k = 0; k < n; k++) { g.beginPath(); g.moveTo(X + x + k * 6, y - 4); g.quadraticCurveTo(X + x + k * 6 - 1, y + 2, X + x + k * 6 - 4, y + 9 - (k % 2) * 3); g.stroke(); }
    // moss over the bend, a strand or two hanging
    g.fillStyle = '#5c7440'; g.strokeStyle = 'rgba(42,38,32,0.8)'; g.lineWidth = 1.8;
    for (const [x, y, w] of [[-148, 34, 30], [-96, 20, 24], [96, 21, 20], [142, 36, 26]]) { g.beginPath(); g.moveTo(X + x - w, y + 8); g.quadraticCurveTo(X + x - w * 0.5, y - 9, X + x, y - 7); g.quadraticCurveTo(X + x + w * 0.6, y - 9, X + x + w, y + 7); g.quadraticCurveTo(X + x + w * 0.5, y + 3, X + x + w * 0.2, y + 9); g.quadraticCurveTo(X + x - w * 0.3, y + 3, X + x - w, y + 8); g.closePath(); g.fill(); g.stroke(); }
    g.strokeStyle = '#6f8a4c'; g.lineWidth = 2.6; for (const [x, y, l] of [[-154, 44, 34], [-146, 46, 22], [150, 46, 30], [158, 50, 18]]) { g.beginPath(); g.moveTo(X + x, y); g.quadraticCurveTo(X + x + 4, y + l * 0.5, X + x - 1, y + l); g.stroke(); }
  }, 'a pale claw-worn mangrove root bending over the water on its prop roots: his hands go on its underside');
  add('foam', 88, 44, 44, 34, (g) => {
    // (round heaps, no two alike, on a line that melts into the water)
    const heaps = [[9, 32, 7], [19, 26, 10], [31, 21, 11], [42, 13, 12], [55, 19, 12], [66, 27, 9], [76, 30, 9], [83, 34, 5], [25, 33, 9], [48, 30, 13], [63, 34, 8]];
    const lay = document.createElement('canvas'); lay.width = 88 * D; lay.height = 44 * D; const q = lay.getContext('2d'); q.scale(D, D);
    q.fillStyle = 'rgba(92,120,126,0.8)'; for (const [x, y, r] of heaps) { q.beginPath(); q.arc(x, y, r + 1.4, 0, TAU); q.fill(); }
    q.fillStyle = '#ffffff'; for (const [x, y, r] of heaps) { q.beginPath(); q.arc(x, y, r, 0, TAU); q.fill(); }
    q.fillStyle = 'rgba(188,212,216,0.75)'; for (const [x, y, r] of [[21, 31, 6], [34, 28, 6], [46, 23, 7], [58, 28, 7], [70, 33, 5]]) { q.beginPath(); q.arc(x, y, r, 0.15, Math.PI - 0.15); q.fill(); }
    q.globalCompositeOperation = 'destination-out'; const f = q.createLinearGradient(0, 30, 0, 43); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, 'rgba(0,0,0,1)'); q.fillStyle = f; q.fillRect(0, 28, 88, 16);
    g.drawImage(lay, 0, 0, 88, 44);
    g.fillStyle = '#ffffff'; for (const [x, y, r] of [[28, 5, 2.4], [52, 3, 1.8], [64, 10, 2.2], [12, 17, 1.8]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  }, 'white water heaped up round a back as it goes under NOW: round, uneven, melting into the water line');
  add('tail', 74, 92, 37, 14, (g) => { g.lineJoin = 'round'; g.beginPath(); g.moveTo(28, 92); g.bezierCurveTo(30, 62, 26, 52, 12, 40); g.bezierCurveTo(-4, 24, 12, 4, 37, 6); g.bezierCurveTo(62, 4, 78, 24, 62, 40); g.bezierCurveTo(48, 52, 46, 62, 48, 92); g.closePath(); g.fillStyle = '#7c8886'; g.fill(); g.strokeStyle = INK; g.lineWidth = 3.2; g.stroke(); g.strokeStyle = 'rgba(40,46,46,0.4)'; g.lineWidth = 2; for (const d of [-1, 0, 1]) { g.beginPath(); g.moveTo(37 + d * 15, 16 + Math.abs(d) * 4); g.quadraticCurveTo(37 + d * 9, 30, 37 + d * 3, 44); g.stroke(); } }, 'her tail, a round paddle, up out of the water as she goes under nose first');
  // packed in rows
  const W = 2048, P = 4, pos = {}; let x = 0, y = 0, row = 0;
  for (const [n, f] of Object.entries(F).sort((a, b) => b[1].h - a[1].h)) { const w = Math.ceil(f.w * D), h = Math.ceil(f.h * D); if (x + w > W) { x = 0; y += row + P; row = 0; } pos[n] = { x, y, w, h }; x += w + P; row = Math.max(row, h); }
  const c = document.createElement('canvas'); c.width = W; c.height = y + row; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
  const data = {};
  for (const [n, f] of Object.entries(F)) { const p = pos[n]; g.save(); g.translate(p.x, p.y); g.beginPath(); g.rect(0, 0, p.w, p.h); g.clip(); g.scale(D, D); f.paint(g); g.restore(); data[n] = { x: p.x, y: p.y, w: p.w, h: p.h, gw: f.w, ax: +f.ax.toFixed(1), ay: +f.ay.toFixed(1), what: f.what }; }
  return { png: c.toDataURL('image/png'), data, size: [c.width, c.height] };
}, src);
await browser.close();
const png = path.join(process.env.TMPDIR || '/tmp', `neighbours-${process.pid}.png`), webp = path.join(dir, 'neighbours.webp');
fs.writeFileSync(png, Buffer.from(out.png.split(',')[1], 'base64'));
execFileSync('python3', ['-c', 'import sys; from PIL import Image; Image.open(sys.argv[1]).save(sys.argv[2], quality=88, method=6)', png, webp]);
fs.unlinkSync(png);
const rows = Object.entries(out.data).map(([n, f]) => `  '${n}': ${JSON.stringify(f).replace(/"([a-z]+)":/g, '$1: ').replace(/"/g, "'").replace(/,(?=[a-z])/g, ', ')},`).join('\n');
fs.writeFileSync(path.join(dir, 'neighboursAtlasData.ts'), `/** STAND-INS, made by tools/art/neighbours/standins.mjs (ENG-W6HERD): the neighbours' one sheet. Everybody looks right but the heron, who looks left.\n *  x, y, w, h: the frame on the sheet; gw: how wide it is drawn (game px, Pokey stands 89); (ax, ay): the point of it, in game px, on the middle of the back's floor */\nexport const NEIGHBOUR_FRAMES = {\n${rows}\n} as const;\nexport type NeighbourFrame = keyof typeof NEIGHBOUR_FRAMES;\n`);
console.log(out.size, fs.statSync(webp).size);
