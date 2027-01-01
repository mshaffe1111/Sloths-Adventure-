/**
 * THE FRONT PAGE (Matt, 1-1-2027: "more stable and more about what the game is now"). The loading picture IS the front page: this small
 * script lies in index.html itself (tools/perf/frontplugin.ts), draws the page before any of the game's code is here, and stays: the game
 * only hangs its own doings on the buttons (link.ts) and hides or shows it. So there is one log, one name and one place for everything.
 *
 *   the order on the line   the ground, the log and its name; the board, the doors and the two sloths; the group; then the game's code;
 *                           then the offline store. One after the other: all at once, nothing came before everything had (ENG-W6LEAF, 1-1)
 *   the name                is scored into the log from the first moment, and cut in gold as far as the game is in: it is the loading bar
 *   the boxes               all from layout.ts, before the first picture. What comes late comes up in its own place, and nothing moves
 *   a tap                   counts as soon as a button is seen: the last one waits for the game and is done the moment it is up
 */
import { planCarve, TITLE_LINES } from './carvePlan.ts';
import { slabBox, strokesAt } from './name.ts';
import CAST_ from '../assets/front/cast.json';
import GROUNDS from '../assets/front/grounds.json';
import { air, ink, lit, shadow } from './light.ts';
import { FIELD, GROUP, fromName, layout, shrink, slide, stepIn, type Box, type Layout } from './layout.ts';
import { FRIEND, GUARDIAN, LAYERS, PAIR, PLACES, SNAIL, sceneOf, type Layer } from './places.ts';
import { readState, type FrontState } from './state.ts';
import type { FrontApi, FrontDoing } from './link.ts';

declare const __FRONT_PICS__: Record<string, string>;
declare const __FRONT_VERSION__: string;
declare const __FRONT_DAY__: string;
declare const __FRONT_STORE__: boolean;

const CAST = CAST_ as Record<string, { w: number; h: number; ax: number; ay: number }>, PLAN = planCarve(TITLE_LINES), root = document.getElementById('front')!;
const reduced = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const pixels = () => Math.min(2, window.devicePixelRatio || 1), sharp = () => Math.min(3, window.devicePixelRatio || 1);
let st: FrontState = readState(safe()), L: Layout, hidden = false, covered = false, pend: FrontDoing | null = null, doing: ((d: FrontDoing) => void) | null = null;
function safe(): Storage | null { try { return window.localStorage; } catch { return null; } }
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, to: Element = root): HTMLElementTagNameMap[K] => { const e = document.createElement(tag); e.className = cls; to.appendChild(e); return e; };
const at = (e: HTMLElement, b: Box) => { e.style.left = `${b.x}px`; e.style.top = `${b.y}px`; e.style.width = `${b.w}px`; e.style.height = `${b.h}px`; };

// ---- pictures. `pic`: one the page shows as it is; `cut`: one that is drawn, made a bitmap from its file (from an <img> the first draw would unpack it again, on the main thread: ENG-W6A, 1-1) ----
type Piece = HTMLImageElement | ImageBitmap;
const pics = new Map<string, Promise<HTMLImageElement | null>>(), cuts = new Map<string, { p: Promise<Piece | null>; n: number }>();
/** a picture's address: a file of its own, or (the test link) its place in a pack */
const packs = new Map<string, Promise<Record<string, string>>>();
const address = (name: string): string | Promise<string> => {
  const u = __FRONT_PICS__[name] ?? ''; if (!u.startsWith('pack:')) return u;
  const f = u.slice(5); if (!packs.has(f)) packs.set(f, fetch(f).then((r) => r.json()).catch(() => ({}))); return packs.get(f)!.then((p) => p[name] ?? '');
};
function pic(name: string): Promise<HTMLImageElement | null> {
  let p = pics.get(name);
  if (!p) {
    p = Promise.resolve(address(name)).then((url) => new Promise<HTMLImageElement | null>((done) => {
      if (!url) return done(null);
      const im = new Image();
      im.onload = () => { const ok = () => done(im); if (im.decode) im.decode().then(ok, ok); else ok(); };
      im.onerror = () => { pics.delete(name); done(null); };
      im.src = url;
    }));
    pics.set(name, p);
  }
  return p;
}
/** whoever asks for a piece has it until he lets it go: two may draw with the same one at once (a turn of the phone, another scene), and it is thrown away after the last of them (one closed it while the other still drew, and Pokey and Meeca were missing, 1-1) */
function piece(name: string): Promise<Piece | null> {
  let c = cuts.get(name);
  if (!c) { c = { n: 0, p: Promise.resolve(address(name)).then((url) => (!url ? null : url.startsWith('data:') ? pic(name) : fetch(url).then((r) => (r.ok ? r.blob() : Promise.reject())).then((b) => createImageBitmap(b)).catch(() => pic(name)))) }; cuts.set(name, c); }
  c.n++; return c.p;
}
/** drawn, and not needed before the next turn of the phone: the browser keeps its file */
const letGo = (name: string) => { const c = cuts.get(name); if (!c || --c.n > 0) return; cuts.delete(name); void c.p.then((b) => { if (b && 'close' in b) b.close(); }); };
/** a guardian's piece: the finished game has its own set, with the low sun on them */
const pieceOf = (k: string) => (st.world === 0 && __FRONT_PICS__[`sunrise/${k}`] ? `sunrise/${k}` : k);

// ---- the page's pieces, in the order they lie on each other ----
const ground = el('canvas', 'fr-ground'), floor = el('div', 'fr-floor'), airy = el('div', 'fr-in'), flies = el('div', 'fr-in fr-flies'), back = el('div', 'fr-in'), near = el('canvas', 'fr-ground'), midst = el('div', 'fr-in'), log = el('canvas', 'fr-log fr-soft'), pair = el('canvas', 'fr-soft'), fore = el('div', 'fr-in'),  name = el('canvas', 'fr-name'), over = el('div', 'fr-in fr-over'), ui = el('div', 'fr-ui fr-soft');
ground.classList.add('fr-soft'); near.classList.add('fr-soft');
name.setAttribute('role', 'img'); name.setAttribute('aria-label', 'Sloths: Rainforest Adventures');
pair.id = 'front-pair';
const world = () => sceneOf(st).light ?? (GROUNDS as Record<string, { sky: number[]; shade: number[] }>)[st.world];
const css = (c: number[], a = 1) => `rgba(${c.map((v) => Math.max(0, Math.min(255, v | 0))).join()},${a})`, mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);

// ---- the screen: its free size with the browser's bar SHOWN (svh), so that a bar that comes and goes moves nothing ----
const probe = el('div', 'fr-probe'), tall = el('div', 'fr-tall'), edge = el('div', 'fr-edge');
/** a place in the group (units) on the screen */
const unit = (x: number, y: number): [number, number] => [L.cx + (x - GROUP[L.way].mid) * L.s, L.foot + (y - GROUP[L.way].foot) * L.s];
function place(all = false): boolean {
  const cs = getComputedStyle(probe), n = (v: string) => parseFloat(v) || 0, W = root.clientWidth || window.innerWidth, H = probe.offsetHeight || window.innerHeight;
  const now = slide(layout(W, H, { t: n(cs.paddingTop), r: n(cs.paddingRight), b: n(cs.paddingBottom), l: n(cs.paddingLeft) }, Math.max(H, tall.offsetHeight, window.innerHeight), sceneOf(st).row, sceneOf(st).ropes !== false), sceneOf(st).free?.[H >= W ? 'up' : 'side']);
  if (!all && L && JSON.stringify(L) === JSON.stringify(now)) return false;
  L = now;
  const F = FIELD[L.way], s = L.s, P = PAIR[L.way];
  root.dataset.way = L.way;
  for (const g of [ground, near]) at(g, { x: L.gx, y: L.gy, w: F[0] * L.gs, h: F[1] * L.gs });
  const c = world(), up = L.way === 'up';
  floor.style.background = `linear-gradient(${css(c.shade, 0)}, ${css(mix(c.shade, [0, 0, 0], 0.5), 0.92)} ${up ? 190 : 120}px)`;
  at(floor, { x: 0, y: up ? L.foot - 34 * s : L.H * 0.8, w: W, h: 2000 });
  const [lx, ly] = unit(P.log[1], P.log[2]), lw = P.log[0] * s, lh = (lw * 217) / 475; at(log, { x: lx - lw / 2, y: ly - lh, w: lw, h: lh });
  // (the pair's canvas: room for every frame of their clips, a wave and a cheer wider than they stand)
  const k = 0.5 * (P.pokey[0] + P.meeca[0]) * s, mid = (P.pokey[1] + P.meeca[1]) / 2, [px, py] = unit(mid, P.pokey[2]), two = (sceneOf(st).pair || null)?.[L.way];
  pair.style.display = sceneOf(st).pair === false ? 'none' : ''; pair.classList.toggle('over', !!two?.over);
  if (two) { const j = CAST[two.still], z = (two.h * s) / j.h, [x, y] = unit(two.x, two.y); at(pair, { x: x - j.ax * z, y: y - j.ay * z, w: j.w * z, h: j.h * z }); }
  else at(pair, { x: Math.round(px - k * 1.55), y: Math.round(py - k * 1.5), w: Math.round(k * 3.1), h: Math.round(k * 1.58) });
  at(name, { x: L.name.x - PAD, y: 0, w: L.name.w + 2 * PAD, h: L.name.y + L.name.h + PAD });
  const nm = sceneOf(st).name, sw = nm.swing?.[L.way], Z = fromName(L), tilt = typeof nm.tilt === 'number' ? nm.tilt : nm.tilt[L.way];
  name.style.transform = tilt ? `rotate(${tilt}deg)` : ''; name.style.transformOrigin = sw ? `${Z.x + sw.px * Z.s - (L.name.x - PAD)}px ${Z.y + sw.py * Z.s}px` : `50% ${L.name.y}px`;
  name.classList.toggle('fr-hangs', !!sw); if (sw || tilt) name.dataset.live = '1'; else delete name.dataset.live;
  if (sw) { name.style.setProperty('--from', `${tilt - sw.by}deg`); name.style.setProperty('--till', `${tilt + sw.by}deg`); name.style.setProperty('--secs', `${sw.secs}s`); name.style.animationDelay = `${-(sw.at ?? 0)}s`; }
  log.style.display = sceneOf(st).log ? '' : 'none';
  at(ui, { x: 0, y: 0, w: W, h: H });
  ui.style.fontSize = `${L.label}px`;
  at(ub.sound, L.sound); at(ub.gear, L.gear); at(ub.start, L.sign); at(rowBox, L.row); L.doors.forEach((d, i) => at(ub.doors[i], d));
  ub.start.style.setProperty('--b', `${L.board}px`); ub.start.style.setProperty('--f', `${Math.round(L.sign.w * 0.078)}px`); ui.style.setProperty('--ic', `${L.icon}px`); rowBox.classList.toggle('tight', L.row.w < 330); rowBox.style.display = sceneOf(st).row ? '' : 'none'; ub.start.classList.toggle('cut', sceneOf(st).ropes === false);
  for (const [key, f] of figs) putFigure(key, f);
  [...flies.children].forEach((f, i) => { (f as HTMLElement).style.left = `${(((i * 37 + 9) % 97) / 97) * W}px`; (f as HTMLElement).style.top = `${L.H * (0.3 + ((i * 53) % 40) / 100)}px`; });
  if (stands) void drawPair();
  if (cut === 1) void nameAgain(); else drawName();
  return true;
}

// ---- the board, the doors, the corner, the quiet row ----
const row2 = __FRONT_STORE__ ? '' : '<button type="button" class="fr-ver-b" data-do="check"></button><button type="button" class="fr-ver-b" data-do="refresh">Refresh game</button>';
ui.innerHTML = `<button type="button" class="fr-token" data-do="sound"><i data-pic="sound"></i></button><button type="button" class="fr-token" data-do="settings" data-menu="true" aria-label="Settings"><i data-pic="gear"></i></button>
<button type="button" class="fr-play" data-do="start" data-start="true"><span class="fr-vines"><i data-pic="sign"></i></span><span class="fr-play-t"><i data-pic="play"></i><b></b></span><span class="fr-play-s"></span><span class="fr-come"><i></i></span></button>
${[['map', 'World Map'], ['story', 'Story'], ['satchel', 'Satchel'], ['howto', 'How to Play']].map(([d, t]) => `<button type="button" class="fr-door" data-do="${d}"><span class="fr-door-ic"><i data-pic="leaf"></i><i data-pic="${d}"></i></span><span class="fr-lb">${t}</span></button>`).join('')}
<div class="fr-ver"><span class="fr-ver-l"><b>${__FRONT_VERSION__}</b> <span>${__FRONT_DAY__}</span></span>${row2}</div>`;
const q = (s: string) => ui.querySelector(s) as HTMLElement, ub = { sound: q('[data-do=sound]'), gear: q('[data-do=settings]'), start: q('[data-do=start]'), doors: [...ui.querySelectorAll('.fr-door')] as HTMLElement[] }, rowBox = q('.fr-ver');
const said = { check: 'Check for updates', fresh: false, wait: false, note: '' };
function words() {
  const has = st.stage !== '', sub = said.note || (has ? `${st.stage} <em>·</em> ${st.stars} <i data-pic="star"></i>` : '');
  const put = (e: HTMLElement | null, h: string) => { if (e && e.dataset.h !== h) { e.dataset.h = h; e.innerHTML = h; dress(e); } };
  put(q('.fr-play-t b'), has ? 'CONTINUE' : 'START ADVENTURE'); put(q('.fr-play-s'), sub); ub.start.classList.toggle('one', !sub);
  const n = st.muted ? 'Sound off' : said.wait ? 'Tap for sound' : 'Sound on';
  ub.sound.setAttribute('aria-label', n); ub.sound.title = n; ub.sound.setAttribute('aria-pressed', String(st.muted)); ub.sound.classList.toggle('off', st.muted); ub.sound.classList.toggle('wait', said.wait && !st.muted);
  put(q('[data-do=check]'), said.fresh ? 'New version ready: tap to refresh' : said.check); rowBox.classList.toggle('fresh', said.fresh);
}
function dress(e: Element) { for (const i of e.querySelectorAll<HTMLElement>('i[data-pic]')) { const u = address(i.dataset.pic!), put = (v: string) => { if (v && !i.style.backgroundImage) i.style.backgroundImage = `url("${v}")`; }; if (typeof u === 'string') put(u); else void u.then(put); } }
ui.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLElement>('[data-do]');
  if (!b || covered) return;
  const d = b.dataset.do as FrontDoing;
  if (doing) return doing(d);
  // (the game is not up yet: the tap waits for it, and the page says so at once)
  pend = d; for (const x of ui.querySelectorAll('.held')) x.classList.remove('held'); b.classList.add('held');
  if (d === 'start') { said.note = failed ? 'No connection. Tap to try again' : 'Opening the forest…'; words(); if (failed) location.reload(); }
  coming();
});

// ---- the group ----
interface Fig { cv: HTMLCanvasElement; met: boolean }
const figs = new Map<string, Fig>();
const met = (k: string) => (GUARDIAN[k] ? st.done.includes(GUARDIAN[k]) : true);
const there = (k: string) => { const f = FRIEND[k]; return !f || ((!f.from || st.done.includes(f.from)) && !(f.till && st.done.includes(f.till))); };
/** the room round a figure for his shadow and his mist: shares of his width, units over and under him */
const room = (key: string, wide: number): [number, number, number] => (key === 'croc' ? [wide * 0.2, 34, 16] : [wide * 0.12 + 4, 6, 18]);
const FLOATS = ['eagle', 'monarch', 'dot', 'flicker', 'sentry', 'bud', 'bloom', 'squirrel', 'snail'];
function putFigure(key: string, f: Fig) {
  const p = key === 'snail' ? { k: key, x: SNAIL[L.way][(st.world || 10) - 1][0], y: SNAIL[L.way][(st.world || 10) - 1][1], h: SNAIL.high[L.way], d: 0, e: 0 } : PLACES[L.way].find((x) => x.k === key), j = CAST[key];
  if (!p || !j) { f.cv.style.display = 'none'; return; }
  f.cv.style.display = '';
  const s = L.s, k = (p.h * s) / (j.h - 2), [x, y] = unit(p.x, p.y), [mx, over, under] = room(key, j.w * k);
  // (the General has his hill with him, and his tower on it)
  if (key === 'general') at(f.cv, { x: x - 90 * s, y: y - (p.h + 14) * s, w: 180 * s, h: (p.h + 74) * s });
  else at(f.cv, { x: x - j.ax * k - mx, y: y - j.ay * k - over * s, w: j.w * k + 2 * mx, h: j.h * k + (over + under) * s });
  const n = pieceOf(key), tag = [f.cv.style.width, f.cv.style.height, pixels(), met(key), st.world].join('|');
  if (f.cv.dataset.t === tag) return;
  f.cv.dataset.t = tag;
  void piece(n).then((im) => { if (im && figs.get(key) === f && f.cv.dataset.t === tag) { paint(f.cv, im, p.d, p.e, key, k); f.cv.classList.add('in'); } letGo(n); });
}
/** a soft oval, full in its middle */
function oval(g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, c: (a: number) => string) {
  g.save(); g.translate(x, y); g.scale(1, ry / rx); const o = g.createRadialGradient(0, 0, 0, 0, 0, rx); for (const [t, a] of [[0, 1], [0.35, 0.9], [0.6, 0.68], [0.8, 0.4], [1, 0]]) o.addColorStop(t, c(a)); g.fillStyle = o; g.beginPath(); g.arc(0, 0, rx, 0, 7); g.fill(); g.restore();
}
function paint(cv: HTMLCanvasElement, im: Piece, d: number, e: number, key: string, k: number) {
  const D = pixels(), w = parseFloat(cv.style.width), h = parseFloat(cv.style.height), s = L.s, A = air(st.world), j = CAST[key];
  cv.width = Math.round(w * D); cv.height = Math.round(h * D);
  const g = cv.getContext('2d')!; g.scale(D, D); g.imageSmoothingQuality = 'high';
  const tone = (t: number) => A.fog.map((v) => v * t), blend = (a: number[], b: number[], t: number) => a.map((v, i) => v * t + b[i] * (1 - t));
  if (key === 'general') {
    const y = h - 60 * s, x = w / 2, hill = g.createLinearGradient(0, y, 0, h); hill.addColorStop(0, ink(tone(0.72), 0.95)); hill.addColorStop(1, ink(tone(0.9), 0));
    g.fillStyle = hill; g.beginPath(); g.moveTo(0, h); for (let u = -90; u <= 90; u += 3) g.lineTo(x + u * s, y + (Math.sqrt(u * u + 1200) - 34.6) * 0.55 * s + Math.sin(u * 1.7) * 0.7 * s); g.lineTo(w, h); g.fill();
    // (it goes off softly at both sides)
    const off = g.createLinearGradient(0, 0, w, 0); off.addColorStop(0, '#000'); off.addColorStop(0.3, 'rgba(0,0,0,0)'); off.addColorStop(0.62, 'rgba(0,0,0,0)'); off.addColorStop(0.97, '#000'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = off; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
    // his tower, and the one window that is lit
    g.fillStyle = ink(tone(0.52)); const tx = x + 20 * s, ty = y + 5 * s; g.beginPath(); g.moveTo(tx - 7 * s, ty); g.lineTo(tx - 5.5 * s, ty - 31 * s); g.lineTo(tx - 7.5 * s, ty - 33 * s); g.lineTo(tx - 7.5 * s, ty - 38 * s); for (let i = 0; i < 3; i++) { const q = tx - 7.5 * s + i * 6 * s; g.lineTo(q, ty - 38 * s); g.lineTo(q + 3 * s, ty - 38 * s); g.lineTo(q + 3 * s, ty - 35.5 * s); g.lineTo(q + 6 * s, ty - 35.5 * s); } g.lineTo(tx + 7.5 * s, ty - 33 * s); g.lineTo(tx + 5.5 * s, ty - 31 * s); g.lineTo(tx + 7 * s, ty); g.fill();
    const wy = ty - 24 * s; oval(g, tx, wy, 7 * s, 7 * s, (a) => `rgba(255,200,100,${0.7 * a})`); g.fillStyle = '#ffe3a0'; g.beginPath(); g.arc(tx, wy, 1.5 * s, Math.PI, 0); g.rect(tx - 1.5 * s, wy, 3 * s, 2.8 * s); g.fill();
    const me = document.createElement('canvas'); me.width = Math.round(j.w * k * D); me.height = Math.round(j.h * k * D); const q = me.getContext('2d')!; q.imageSmoothingQuality = 'high'; q.drawImage(im, 0, 0, me.width, me.height); q.globalCompositeOperation = 'source-atop'; q.fillStyle = ink(tone(0.34), 0.85); q.fillRect(0, 0, me.width, me.height);
    g.drawImage(me, x - 12 * s - j.ax * k, y - j.ay * k + 1 * s, j.w * k, j.h * k); return;
  }
  const [mx, over] = room(key, j.w * k), W = j.w * k, H = j.h * k, my = over * s, foot = my + j.ay * k, mid = mx + W / 2, floats = FLOATS.includes(key);
  const me = document.createElement('canvas'); me.width = cv.width; me.height = cv.height; const q = me.getContext('2d')!; q.scale(D, D); q.imageSmoothingQuality = 'high';
  const fill = (c: string, op: GlobalCompositeOperation = 'source-atop') => { q.globalCompositeOperation = op; q.fillStyle = c; q.fillRect(0, 0, w, h); };
  if (!met(key)) {
    // not met yet: his outline, its edge a little soft, in one tone of the world's own air (drawn a few times round itself: a canvas's blur is missing in Safari)
    const b = (0.4 + 0.5 * d) * s; q.globalAlpha = 0.34; for (const [dx, dy] of [[-b, 0], [b, 0], [0, -b], [0, b], [0, 0]]) q.drawImage(im, mx + dx, my + dy, W, H); q.globalAlpha = 1; q.drawImage(im, mx + b, my + b, W - 2 * b, H - 2 * b);
    fill(ink(tone(0.22 * (1 - e) + 0.58 * e)));
    // (he lies before the log's dark end: a mist behind him, or he would be a stain)
    if (key === 'croc') oval(g, mid, foot - H * 0.5, W * 0.69, H * 0.95, (a) => ink(blend(A.glow, A.fog, 0.8), (0.6 + 0.25 * A.o) * a));
    g.globalAlpha = 0.97; g.drawImage(me, 0, 0, w, h); g.globalAlpha = 1;
    if (!floats) oval(g, mid, foot - 3 * s, W * 0.6, (key === 'croc' ? 7 : 17) * s, (a) => ink(blend(A.glow, A.fog, 0.45), 0.55 * a));
    return;
  }
  q.drawImage(im, mx, my, W, H);
  const own = ['dot', 'squirrel', 'flicker', 'bud', 'bloom'].includes(key) ? 0.45 : 1, low = 1 - Math.min(...A.wash);
  if (low > 0.02) { q.globalCompositeOperation = 'multiply'; q.fillStyle = ink(A.wash.map((v) => 1 - (1 - v) * own)); q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'destination-in'; q.drawImage(im, mx, my, W, H); }
  if (A.sink) fill(ink(A.fog, A.sink * own)); if (d) fill(ink(A.fog, 0.4 * d));
  if (!floats || key === 'squirrel') oval(g, mid + 3 * s, foot - 1 * s, W * 0.52, 7 * s, (a) => `rgba(10,12,8,${0.42 * a})`);
  g.drawImage(me, 0, 0, w, h);
}
function people() {
  const want = (sceneOf(st).people ? PLACES[L.way] : []).filter((p) => p.h && CAST[p.k] && there(p.k) && p.k !== 'pokey' && p.k !== 'meeca');
  for (const [k, f] of figs) if (k !== 'snail' && !want.some((p) => p.k === k)) { f.cv.remove(); figs.delete(k); }
  let front = false;
  for (const p of PLACES[L.way]) {
    if (p.k === 'pokey' || p.k === 'meeca') continue;
    if (p.k === 'GROUND' || p.k === 'LOG') { front = front || p.k === 'LOG'; continue; }
    if (!want.includes(p)) continue;
    let f = figs.get(p.k);
    if (!f) { const cv = document.createElement('canvas'); cv.className = 'fr-soft'; cv.dataset.front = p.k; f = { cv, met: met(p.k) }; figs.set(p.k, f); }
    (front ? fore : back).appendChild(f.cv); putFigure(p.k, f);
  }
  layers();
  if (!sceneOf(st).people) { figs.get('snail')?.cv.remove(); figs.delete('snail'); return; }
  let sn = figs.get('snail'); if (!sn) { const cv = document.createElement('canvas'); cv.className = 'fr-soft'; cv.dataset.front = 'snail'; figs.set('snail', (sn = { cv, met: true })); } fore.prepend(sn.cv); putFigure('snail', sn);
}

// ---- what moves: a few soft layers, each on its own, moved by the browser alone (front.css fr-m-*): nothing is drawn again ----
const airs = new Map<string, HTMLCanvasElement>();
/** the layers last asked for, all drawn */
let whole: Promise<unknown> = Promise.resolve();
function layers() {
  const set = sceneOf(st).layers, list: Layer[] = (set && LAYERS[set]?.[L.way]) || [], seen = new Set<string>(), fit = sceneOf(st).fit?.[L.way], less = shrink(L, fit);
  // (who stands there: whoever has come and has not gone yet)
  const done = (k?: string) => !!k && st.done.includes(k), here = (l: Layer) => (!l.from || !!l.before || done(l.from)) && !done(l.till), last = new Map<Element, Element>(), coming: Promise<unknown>[] = [], fresh: HTMLCanvasElement[] = [];
  list.forEach((given, i) => {
    if (!here(given)) return;
    let l = given; if (l.before && !done(l.from)) l = { ...l, pic: l.before }; if (l.steps) { const [x, y] = l.steps[(st.world || 10) - 1]; l = { ...l, x, y }; } if (l.step) l = { ...l, x: l.x - stepIn(L, l.step) }; if (fit && l.hang && less < 1) { const X = (v: number) => fit.px + (v - fit.px) * less, Y = (v: number) => fit.py + (v - fit.py) * less; l = { ...l, x: X(l.x), y: Y(l.y), h: l.h * less, ...(l.w ? { w: l.w * less } : {}), ...(l.px !== undefined ? { px: X(l.px) } : {}), ...(l.py !== undefined ? { py: Y(l.py) } : {}) }; }
    const key = `${set}${i}`, free = l.to === 'name' || l.to === 'screen', to = free && l.z !== 'back' ? (l.z === 'front' ? over : fore) : l.z === 'front' ? fore : l.z === 'mid' ? midst : airy; seen.add(key);
    let cv = airs.get(key); if (!cv) { cv = document.createElement('canvas'); airs.set(key, cv); }
    const own = l.pic[0] === '@', j = own ? null : CAST[l.pic], N = fromName(L), z = l.to === 'name' ? N.s : l.to === 'screen' ? L.W / 100 : l.to === 'ground' ? L.gs : L.s, spot = (ux: number, uy: number): [number, number] => (l.to === 'screen' ? [ux * z, uy * z] : l.to === 'ground' ? [L.cx + (ux - GROUP[L.way].mid) * z, L.gy + (FIELD[L.way][2] + uy - GROUP[L.way].feet) * z] : l.to === 'name' ? [N.x + ux * z, N.y + uy * z] : unit(ux, uy)), h = l.h * z, w = (l.w ?? (j ? (l.h * j.w) / j.h : l.h)) * z, [x, y] = spot(l.x, l.y);
    cv.className = `fr-soft fr-m-${l.move ?? 'none'}`; cv.dataset.live = '1'; { const before = last.get(to), next = before ? before.nextElementSibling : to.querySelector('canvas[data-live]'); if (cv.parentNode !== to || (next !== cv && cv.previousElementSibling !== before)) before ? before.after(cv) : to.insertBefore(cv, next); last.set(to, cv); }
    at(cv, { x: x - w / 2, y: y - h, w, h }); cv.style.setProperty('--secs', `${l.secs ?? 12}s`); cv.style.setProperty('--by', l.move === 'breath' ? String(1 + (l.by ?? 0.01)) : l.move === 'sway' || l.move === 'swing' ? `${l.by ?? 2}deg` : `${(l.by ?? 20) * z}px`); cv.style.setProperty('--o', String(l.o ?? 1)); cv.style.setProperty('--lean', `${l.lean ?? 0}deg`); cv.style.transform = l.lean ? `rotate(${l.lean}deg)` : ''; cv.style.animationDelay = `${-(l.at ?? i * 3.7)}s`; if (l.move === 'swing') { const [ox, oy] = spot(l.px ?? l.x, l.py ?? l.y - l.h); cv.style.transformOrigin = `${ox - (x - w / 2)}px ${oy - (y - h)}px`; }
    const tag = `${Math.round(w)}|${Math.round(h)}|${own ? st.world : ''}|${l.pic}`; if (cv.dataset.t === tag) { if (cv.dataset.on) cv.classList.add('in'); else fresh.push(cv); return; } cv.dataset.t = tag; delete cv.dataset.on; fresh.push(cv);
    if (own) { soft(cv, l.pic, air(st.world).glow); cv.dataset.on = '1'; } else coming.push(piece(l.pic).then((im) => { if (!im || cv!.dataset.t !== tag) return letGo(l.pic); cv!.width = im.width; cv!.height = im.height; stand(cv!, im, l); cv!.dataset.on = '1'; if (l.other?.length && !reduced) now_and_then(cv!, tag, im, l); else letGo(l.pic); }));
  });
  // (all of them at once: nobody pops in one by one)
  const show = () => fresh.forEach((cv) => { if (cv.dataset.on) cv.classList.add('in'); }); whole = soonest(Promise.all(coming), 12000).then(show); void Promise.all(coming).then(show);
  for (const [k, cv] of airs) if (!seen.has(k)) { cv.remove(); airs.delete(k); }
}
/** a figure on its canvas, every one of its pictures alike: mirrored, its foot gone off (one that blinked was rubbed out instead, 1-1) */
function stand(cv: HTMLCanvasElement, im: Piece, l: Layer) {
  const g = cv.getContext('2d')!, w = cv.width, h = cv.height; g.clearRect(0, 0, w, h); g.save(); if (l.flip) { g.translate(w, 0); g.scale(-1, 1); } g.drawImage(im, 0, 0, w, h);
  if (l.sunk) { const e = g.createLinearGradient(0, 0, 0, h); for (const [t, a] of [[0.66, 0], [0.8, 0.45], [0.93, 1]]) e.addColorStop(t, `rgba(0,0,0,${a})`); g.globalCompositeOperation = 'destination-out'; g.fillStyle = e; g.fillRect(0, 0, w, h); } g.restore();
}
/** eyes shut for a moment, a mouth that closes: one of its other stills for `hold` s, every `every` s or so, in its own place */
async function now_and_then(cv: HTMLCanvasElement, tag: string, base: Piece, l: Layer) {
  // (nobody waits for these: the game goes first)
  if (!api.ready) await new Promise((r) => window.addEventListener('sloth-front-ready', r, { once: true }));
  const all = (await Promise.all(l.other!.map(piece))).filter((p): p is Piece => !!p); let k = 0;
  const turn = () => { if (cv.dataset.t !== tag || !cv.isConnected || !all.length) return [l.pic, ...l.other!].forEach(letGo); if (!hidden && !document.hidden) { stand(cv, all[k++ % all.length], l); window.setTimeout(() => { if (cv.dataset.t === tag) stand(cv, base, l); }, (l.hold ?? 0.15) * 1000); } window.setTimeout(turn, ((l.every ?? 5) * (0.7 + 0.6 * ((k * 0.618) % 1)) + (l.hold ?? 0.15)) * 1000); };
  window.setTimeout(turn, (l.every ?? 5) * 600);
}
/** a shaft of light, or a band of mist, in the world's own glow: small (it is soft), drawn once */
function soft(cv: HTMLCanvasElement, what: string, glow: number[]) {
  const mist = what === '@mist', w = (cv.width = mist ? 384 : 64), h = (cv.height = mist ? 48 : 160), g = cv.getContext('2d')!;
  if (mist) { let q = 11; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 16; i++) { const rx = 40 + rnd() * 46, x = rx + rnd() * (w - 2 * rx); oval(g, x, h / 2 + (rnd() - 0.5) * 12, rx, 11 + rnd() * 11, (a) => ink(glow, 0.3 * a)); } return; }
  // (leaning: it comes from the upper left, wider and weaker as it falls)
  const down = g.createLinearGradient(0, 0, 0, h); down.addColorStop(0, ink(glow, 0)); down.addColorStop(0.16, ink(glow, 0.85)); down.addColorStop(1, ink(glow, 0));
  for (let i = 0; i < 8; i++) { const k = i / 8; g.globalAlpha = 0.16; g.fillStyle = down; g.beginPath(); g.moveTo(w * (0.05 + k * 0.08), 0); g.lineTo(w * (0.3 - k * 0.08), 0); g.lineTo(w * (1 - k * 0.22), h); g.lineTo(w * (0.35 + k * 0.22), h); g.fill(); } g.globalAlpha = 1;
}

// ---- Pokey and Meeca: a frame of their own clips each, so the living ones take over where they stand (components/title/pairLife.ts) ----
let living = false, stands = false;
async function drawPair() {
  const all = sceneOf(st).pair, two = (all || null)?.[L.way];
  if (all === false) return;
  if (two) { const im = await piece(two.still); if (!living && im) { pair.width = im.width; pair.height = im.height; pair.getContext('2d')!.drawImage(im, 0, 0); pair.classList.add('in'); } return letGo(two.still); }
  const both = await Promise.all([piece('pokey'), piece('meeca')]), free = () => ['pokey', 'meeca'].forEach(letGo), P = PAIR[L.way], D = sharp();
  if (living || !both[0] || !both[1] || sceneOf(st).pair !== all) return free();
  const w = parseFloat(pair.style.width), h = parseFloat(pair.style.height), x0 = parseFloat(pair.style.left), y0 = parseFloat(pair.style.top);
  pair.width = Math.round(w * D); pair.height = Math.round(h * D);
  const g = pair.getContext('2d')!; g.scale(D, D);
  (['pokey', 'meeca'] as const).forEach((k, i) => {
    const im = both[i]!, j = CAST[k], [tall, ux, uy] = P[k], [x, y] = unit(ux, uy), z = (P.pokey[0] * L.s) / 448.7;
    shadow(g, x - x0, y - y0, tall * L.s * 0.25); lit(g, st.world, x - x0, y - y0, tall * L.s, D, (c) => c.drawImage(im, -j.ax * z, -j.ay * z, j.w * z, j.h * z));
  });
  pair.classList.add('in'); free();
}

// ---- the name ----
let cut = 0, want = 0, slab: Piece | null = null, gold: Piece | null = null, vine: Piece | null = null, carving = 0;
const still = document.createElement('canvas'), mask = document.createElement('canvas');
/** room round the name's box for the log's soft shadow */
const PAD = 30;
function drawName() {
  if (!slab || !L) return;
  const D = sharp(), W = L.name.w, y0 = L.name.y, w = Math.round((W + 2 * PAD) * D), h = Math.round((y0 + L.name.h + PAD) * D), nw = Math.round(W * D), b = slabBox(W), key = `${w}x${h}|${!!vine}`;
  if (still.dataset.k !== key) {
    still.dataset.k = key; still.width = w; still.height = h;
    const g = still.getContext('2d')!; g.scale(D, D); g.translate(PAD, 0); g.imageSmoothingQuality = 'high';
    // (what it hangs from is above the screen: the vines run to its edge)
    if (vine && sceneOf(st).name.vines) for (const [u, m] of [[0.2, 1], [0.66, -1]]) { const vw = W * 0.075, vh = (vw * vine.height) / vine.width; for (let y = y0 + b.y + b.h * 0.3 - vh; y > -vh; y -= vh - 1) { g.save(); g.translate(b.x + b.w * u, y); g.scale(m, 1); g.drawImage(vine, -vw / 2, 0, vw, vh); g.restore(); } }
    g.save(); g.shadowColor = 'rgba(10,6,2,.45)'; g.shadowBlur = 14 * D; g.shadowOffsetY = 5 * D; g.drawImage(slab, b.x, y0 + b.y, b.w, b.h); g.restore();
    // the name as it is scored in before the knife
    g.translate(0, y0); g.lineJoin = g.lineCap = 'round';
    for (const [o, c] of [[0.9, 'rgba(40,18,6,.5)'], [0, 'rgba(255,236,196,.62)']] as const) for (const r of strokesAt(PLAN, W, 99)) { g.strokeStyle = c; g.lineWidth = r.width * 0.3; line(g, r.lines, o, o); }
  }
  if (name.width !== w || name.height !== h) { name.width = w; name.height = h; }
  const c = name.getContext('2d')!; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); c.drawImage(still, 0, 0);
  if (!gold || cut <= 0) return;
  if (cut >= 1) { c.imageSmoothingQuality = 'high'; c.drawImage(gold, PAD * D, y0 * D, nw, (nw * gold.height) / gold.width); return; }
  mask.width = nw; mask.height = Math.round(L.name.h * D);
  const g = mask.getContext('2d')!; g.scale(D, D); g.lineJoin = 'round'; g.lineCap = 'butt';
  for (const r of strokesAt(PLAN, W, cut * PLAN.end)) { g.lineWidth = r.width * 1.9; line(g, r.lines, 0, 0); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.drawImage(gold, 0, 0, nw, (nw * gold.height) / gold.width);
  c.drawImage(mask, Math.round(PAD * D), Math.round(y0 * D));
}
function line(g: CanvasRenderingContext2D, lines: number[][], dx: number, dy: number) { g.beginPath(); for (const p of lines) { if (p.length < 4) continue; g.moveTo(p[0] + dx, p[1] + dy); for (let k = 2; k < p.length; k += 2) g.lineTo(p[k] + dx, p[k + 1] + dy); } g.stroke(); }
/** the first name's own pictures: had from the start until it is cut */
let told = 0, cutFrom: string[] = [];
const nameParts = () => { const n = sceneOf(st).name; return [n.log, n.letters, ...(n.vines ? ['vine'] : [])]; };
/** carved: its pictures go (6 MB), and the page that is drawn stays; a turn of the phone asks for them again */
function done(had: string[]) { slab = gold = vine = null; had.forEach(letGo); still.width = still.height = mask.width = mask.height = 1; still.dataset.k = ''; }
async function nameAgain() { const had = nameParts(), [a, b, c] = await Promise.all(had.map(piece)); if (had[0] !== nameParts()[0]) return had.forEach(letGo); slab = a; gold = b; vine = c ?? null; drawName(); done(had); }
/** the knife goes as far as the game is in, never faster than a hand could, and never stands quite still while it waits */
function carve(now: number) {
  carving = 0;
  const dt = told ? Math.min(0.1, (now - told) / 1000) : 0; told = now;
  want = Math.max(want, Math.min(0.95, want + dt * 0.003), due(now));
  const next = reduced ? want : Math.min(want, cut + dt * Math.max(api.ready ? 0.34 : 0.05, Math.min(0.7, (want - cut) * 2.4)));
  if (next > cut && (next - cut > 0.0015 || next >= want)) { cut = next > 0.999 ? 1 : next; if (!hidden) drawName(); if (cut === 1) done(cutFrom); }
  if (cut < 1) carving = window.setTimeout(() => requestAnimationFrame(carve), 30);
}
/** the game's files share the line and come in all at once, at the very end: counted by file, the bar stood at 59% as the game opened (filmed, 1-1). So it goes by the clock: how long they will take, by the line this page's own pictures came over, and the slower of the two counts for nothing */
let from = 0, takes = 1, asking = 0;
const due = (now: number) => { if (!from) return 0; const x = (now - from) / takes; return 0.26 + 0.72 * (x < 1 ? 0.9 * x : 0.9 + 0.1 * (1 - Math.exp(-(x - 1) * 2.5))); };
function clock(kb: number) {
  const seen = performance.getEntriesByType('resource') as PerformanceResourceTiming[], came = seen.filter((e) => e.startTime >= asking && e.responseEnd > 0 && e.encodedBodySize > 0); let size = 0, t0 = Infinity, t1 = 0, way = 1e9;
  for (const e of came) { size += e.encodedBodySize / 1024; t0 = Math.min(t0, e.startTime); t1 = Math.max(t1, e.responseEnd); way = Math.min(way, Math.max(0, e.responseStart - e.startTime)); }
  // (and the phone reads and starts the code after it: about a sixth on top, two seconds at least on a slow line)
  const line = size && t1 > t0 ? (kb / size) * Math.max(20, t1 - t0 - way) + way : 4000; takes = Math.max(700, Math.min(90000, line * 0.92 + Math.min(1200, line * 0.3))); from = performance.now();
}
const in_ = (p: number) => { want = Math.max(want, p); };
/** under the words of the board: how much of the game is in, from the tap on until it opens. It never stands still */
function coming() { ub.start.classList.toggle('coming', !!pend && !failed); if (pend) { ub.start.style.setProperty('--come', String(Math.max(0.05, want))); window.setTimeout(coming, 120); } }

// ---- the loading, one thing after the other ----
let mine: ((d: FrontDoing) => void) | null = null;
let failed = false, resting = false, faces: Promise<unknown> = Promise.resolve();
const api: FrontApi = {
  ready: false, pair,
  connect(f) {
    if (api.ready) { doing = f; return; }
    mine = f;
    void soonest(faces, 2500).then(async () => {
      // (the bar runs out to its end before the game answers)
      in_(1); if (pend) { ub.start.style.setProperty('--come', '1'); ub.start.classList.add('full'); await new Promise((r) => setTimeout(r, 240)); }
      if (!mine) return;
      const d = pend; pend = null; doing = mine; api.ready = true; coming(); for (const x of ui.querySelectorAll('.held')) x.classList.remove('held'); said.note = ''; words();
      document.documentElement.dataset.front = 'ready'; window.dispatchEvent(new Event('sloth-front-ready')); if (d) doing(d);
    });
  },
  disconnect(f) { if (doing === f) doing = null; if (mine === f) mine = null; },
  say(w) { Object.assign(said, w); if (w.muted !== undefined) st.muted = w.muted; words(); },
  refresh() {
    const n = readState(safe());
    if (JSON.stringify(n) === JSON.stringify(st)) return;
    const other = sceneOf(st) !== sceneOf(n), turned = n.world !== st.world || other; st = n; words();
    if (turned && !resting && L) void scene();
    if (!L) return;
    // (another picture, another name, other things standing: everything gets its place again, and while the page is hidden, so that who comes back sees it whole. To be measured it has to be there for that moment: nothing is painted in between)
    if (other) { root.style.display = ''; place(true); if (hidden) root.style.display = 'none'; }
    people();
  },
  show() { void api.wake(); hidden = false; root.style.display = ''; root.classList.remove('leave', 'quiet'); if (place()) people(); ui.classList.add('in'); },
  hide() { hidden = true; root.style.display = 'none'; },
  leave() { root.classList.add('leave'); },
  rest() { if (!hidden) return; resting = true; for (const cv of [ground, near]) { cv.width = cv.height = 1; cv.dataset.k = ''; } },
  wake() { if (!resting) return Promise.resolve(); resting = false; return scene(); },
  cover(on) { covered = on; root.classList.toggle('covered', on); },
  live(on) { living = on; if (!on) void drawPair(); },
  layout: () => L, state: () => st, pics: pic,
};
window.__front = api;
/** the ground of the world he is in now. A new one is laid in only when it is here: till then the old one stands */
function scene() {
  const n = st.world, c = world(); root.style.background = `linear-gradient(${css(c.sky)} 0%, ${css(mix(c.sky, c.shade, 0.5))} 48%, ${css(c.shade)} 75%)`;
  const way = L.way;
  // (drawn once, so that the browser does not unpack them anew whenever something small moves before them)
  const own = sceneOf(st).ground, g = own === 'world' ? `w${n}` : own;
  const want = [`${g}-${way}`, `${g}-${way}-near`, 'log'].map((k) => (__FRONT_PICS__[k] && (k !== 'log' || sceneOf(st).log) ? k : '')), free = () => want.forEach((k) => k && letGo(k));
  return Promise.all(want.map((k) => (k ? piece(k) : null))).then((ims) => {
    if (st.world !== n || L.way !== way || sceneOf(st).ground !== own) return free();
    [ground, near, log].forEach((cv, i) => { const im = ims[i], key = `${i < 2 ? g + way : ''}`; if (!im) { if (i === 1) { cv.classList.remove('in'); cv.width = cv.height = 1; } return; } if (cv.dataset.k !== key) { cv.dataset.k = key; cv.width = im.width; cv.height = im.height; cv.getContext('2d')!.drawImage(im, 0, 0); } cv.classList.add('in'); });
    free();
  });
}
const soonest = (p: Promise<unknown>, ms: number) => Promise.race([p, new Promise((r) => setTimeout(r, ms))]);
const asked = new URLSearchParams(`${location.search.slice(1)}&${location.hash.slice(1)}`);
async function open() {
  // (an address that leads straight into a level, or a tester's gate: the picture stands, its buttons don't)
  if (['autostart', 'fixture', 'ctest'].some((k) => asked.has(k)) || /ctest/.test(location.hash)) root.classList.add('quiet');
  place(); words(); requestAnimationFrame(carve); const grounds = scene();
  cutFrom = nameParts(); const names = Promise.all([piece(cutFrom[0]).then((i) => { slab = i; drawName(); name.classList.add('in'); }), cutFrom[2] ? piece(cutFrom[2]).then((i) => { vine = i; drawName(); }) : null]);
  await soonest(Promise.all([names, grounds, piece(cutFrom[1]).then((i) => { gold = i; })]), 9000); in_(0.08);
  const fonts = document.fonts ? Promise.all(["400 20px 'FrontFun'", "700 16px 'FrontUi'"].map((f) => document.fonts.load(f).catch(() => 0))) : 0;
  const kit = Promise.all([...new Set([...ui.querySelectorAll<HTMLElement>('i[data-pic]')].map((i) => i.dataset.pic!))].map(pic));
  stands = true; const two = Promise.resolve(drawPair());
  await soonest(Promise.all([kit, fonts]), 9000); dress(ui); ui.classList.add('in'); await soonest(two, 4000); in_(0.16);
  asking = performance.now(); people(); /* (the whole picture before the game: its 4 MB would share the line with it, and it stood complete at 6.5 s and not at 4, 1-1) */ await soonest(Promise.all([whole, ...[...figs.keys()].map((k) => cuts.get(pieceOf(k))?.p)]), 12000); in_(0.26);
  if (!reduced) for (let i = 0; i < 9; i++) el('i', '', flies).style.animationDelay = `${-i * 1.7}s`; place(true);
  game();
}
/** the game's own files: the tags the build put aside (index.html's <template id="game">), its style sheet before its code */
function game() {
  const t = document.getElementById('game') as HTMLTemplateElement | null, tags = t ? [...t.content.querySelectorAll('link, script')] as HTMLElement[] : [];
  const all = tags.reduce((a, e) => a + Number(e.dataset.kb ?? 1), 0); let got = 0; clock(all);
  const hang = (e: HTMLElement) => new Promise<void>((done) => {
    const n = document.createElement(e.tagName) as HTMLLinkElement & HTMLScriptElement; for (const a of e.attributes) n.setAttribute(a.name, a.value);
    n.onload = () => { got += Number(e.dataset.kb ?? 1); in_(0.26 + 0.66 * (got / all)); done(); }; n.onerror = () => { if (n.tagName === 'SCRIPT') { failed = true; if (pend === 'start') { said.note = 'No connection. Tap to try again'; words(); } } done(); }; document.head.appendChild(n);
  });
  const code = tags.filter((e) => e.tagName === 'SCRIPT'), sheets = tags.filter((e) => e.getAttribute('rel') === 'stylesheet'), ahead = tags.filter((e) => e.getAttribute('rel') === 'modulepreload');
  // (its letters with its style sheet: the first card came up in a stand-in)
  const first = Promise.all(sheets.map(hang)); faces = first.then(() => Promise.all(['900', '700', '500'].map((w) => `${w} 16px Outfit`).concat("400 20px 'Cherry Bomb One'").map((f) => document.fonts?.load(f).catch(() => 0)))); ahead.forEach((e) => void hang(e)); void first.then(() => code.forEach((e) => void hang(e)));
}
let turn = 0;
const turned = () => { clearTimeout(turn); const go = () => { const was = L?.way; if (!hidden && L && place()) { if (L.way !== was) void scene(); people(); } }; go(); turn = window.setTimeout(go, 250); };
window.addEventListener('resize', turned);
// (a phone tells the notch's new side a moment AFTER it has turned, and sends no word of its own: the boxes that hold those widths are watched)
if ('ResizeObserver' in window) { const eye = new ResizeObserver(turned); eye.observe(probe); eye.observe(edge); }
void open();
