// DIRECT-59 (a): every room of 5-9 to one scale (1 px = 1 world px, his height 89), and the stairwell they make. node draw.mjs
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
// a room: x from its left side, h over its door's floor. f: floors [x0, x1, h, thin?]; p: pieces; way: his way; miss: [x, h, words]
const R = [
  { n: '1 SEATING', say: 'Turn your back. The chair brings itself.', low: -40, door: 30, f: [[0, 370, 0], [370, 440, 220]], out: 220,
    p: [['chair', 149, 0, 'starts here'], ['chairGhost', 267, 0, 'stops here']], way: [[30, 0], [348, 0], [285, 84], [330, 190], [400, 220]], miss: [215, 0, 'stands still too far back: it seats him'] },
  { n: '2 CAKES', say: 'The cookie goes nowhere. Stand on it.', low: -115, door: 30, f: [[0, 100, 0], [300, 440, 240]], out: 240,
    p: [['jelly', 102, -90, 196, 96], ['cookie', 108, 0, '']], way: [[30, 0], [170, 0], [190, -90], [270, 294], [400, 240]], miss: [262, 60, 'jumps at the cliff (no cost: the jelly has him)'] },
  { n: '3 A TUNE', say: 'Three notes. Wait, then walk them.', low: -60, door: 20, f: [[0, 90, 0], [364, 440, 200]], out: 200,
    p: [['pad', 138, 50, '1'], ['pad', 226, 100, '2'], ['pad', 314, 150, '3']], way: [[20, 0], [138, 50], [226, 100], [314, 150], [400, 200]], miss: [250, 30, 'goes before note 2'] },
  { n: '4 AND ITS ANSWER (goes left)', say: 'The same tune, back over his own head.', low: -60, door: 420, dir: -1, f: [[350, 440, 0], [0, 76, 200]], out: 200,
    p: [['pad', 302, 50, '1'], ['pad', 214, 100, '2'], ['pad', 126, 150, '3']], way: [[420, 0], [302, 50], [214, 100], [126, 150], [40, 200]], miss: [190, 30, 'runs it to the old rhythm'] },
  { n: '5 UNDER THE CLOTH (goes left, flat)', say: 'There is no over. Creep.', low: -40, door: 410, dir: -1, f: [[0, 440, 0], [120, 320, 330, 214]], out: 0,
    p: [['cloth', 120, 0, 200]], way: [[410, 0], [340, 0], [220, 8], [100, 0], [40, 0]], miss: [345, 40, 'none that costs: he bumps the cupboard'] },
  { n: '6 THIRSTY (out by the ceiling)', say: 'Run past it. There, back, there.', low: -40, door: 30, f: [[0, 360, 0], [360, 440, 230], [130, 440, 335, 24]], out: null, ceil: 335,
    p: [['flower', 270, 0], ['butler', 215, 200, ''], ['petals', 205, 0], ['petals', 325, 0]], way: [[30, 0], [330, 0], [200, 0], [270, 64], [325, 300], [400, 230], [400, 345]], miss: [270, 20, 'stops to watch the third pour'] },
  { n: '7 THE VIEW', say: 'Three petals on one breath.', low: -60, door: 30, f: [[0, 102, 0], [372, 440, 226]], out: 226,
    p: [['moon', 76, 0, ''], ['petal', 148, 56, 'light'], ['petal', 238, 112, 'light'], ['petal', 328, 168, 'light']], way: [[30, 0], [148, 86], [238, 142], [328, 198], [400, 226]], miss: [238, 120, 'stops on a petal to look'] },
  { n: '9 THE EMPTY ROOM', say: 'That\'s it? It\'s just a chair?', low: -40, door: 30, f: [[0, 440, 0]], out: 0,
    p: [['chair', 220, 0, 'never moves'], ['card', 290, 0]], way: [[30, 0], [140, 0], [220, 125], [310, 0], [400, 0]], miss: [235, 34, 'sits, to see what happens'] },
  { n: '10 THE SAME ROOM', say: '(no line: he finds out)', low: -40, door: 30, f: [[0, 370, 0], [370, 440, 220]], out: 220,
    p: [['chair', 220, 0, 'the same picture'], ['chairGhost', 267, 0, '']], way: [[30, 0], [140, 0], [220, 125], [348, 0], [285, 84], [330, 190], [400, 220]], miss: [315, 0, 'stands too near its seat, laughing'] },
  { n: '11 THE LAST ROOM', say: 'Cookie. Tune. Turn. One long leap.', low: -100, door: 22, f: [[0, 95, 0], [95, 360, -60], [364, 440, 36, 24], [10, 90, 232, 24], [364, 440, 256, 24]], out: 256,
    p: [['cookie', 150, 0, ''], ['pad', 314, 86, '1'], ['pad', 226, 136, '2'], ['pad', 138, 186, '3']], way: [[22, 0], [215, 0], [400, 36], [314, 86], [226, 136], [138, 186], [50, 232], [230, 330], [400, 256]], miss: [215, 0, 'listens to the tune from the cookie'] },
];
const H = 460, W = 440, esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
function wrap(s, n) { const o = ['']; for (const w of s.split(' ')) { if ((o[o.length - 1] + ' ' + w).trim().length > n) o.push(w); else o[o.length - 1] = (o[o.length - 1] + ' ' + w).trim(); } return o; }
function room(r) {
  const y = (h) => H + r.low - h; const o = [];
  const box = (x, h, w, d, c, extra = '') => o.push(`<rect x="${x}" y="${y(h)}" width="${w}" height="${d}" fill="${c}" ${extra}/>`);
  const txt = (x, h, s, c = '#333', a = 'middle', z = 12) => o.push(`<text x="${x}" y="${y(h)}" fill="${c}" font-size="${z}" text-anchor="${a}">${esc(s)}</text>`);
  for (const [a, b, h, thin] of r.f) box(a, h, b - a, thin ? (thin === 1 ? 26 : thin) : 900, '#8a6a48', 'stroke="#5a4028"');
  for (const [k, x, h, a, b] of r.p) {
    if (k === 'chair' || k === 'chairGhost') { const g = k === 'chairGhost' ? 'fill-opacity="0.15" stroke="#7a3f9a" stroke-dasharray="5 4"' : 'stroke="#4b2466"'; box(x - 39, h + 84, 30, 84, '#9a5cc0', g); box(x - 9, h + 34, 48, 34, '#e58bb5', g); if (a) txt(x, h + (k === 'chair' ? 92 : 106), a); }
    if (k === 'armchair') { box(x - 62, h + 56, 30, 56, '#9a5cc0', 'stroke="#4b2466"'); box(x + 32, h + 56, 30, 56, '#9a5cc0', 'stroke="#4b2466"'); box(x - 32, h + 34, 64, 34, '#e58bb5', 'stroke="#4b2466"'); txt(x, h + 130, a); }
    if (k === 'card') { box(x, h + 40, 60, 24, '#fff6da', 'stroke="#7a6a40"'); txt(x + 30, h + 24, 'Mr. Pokey', '#333', 'middle', 11); }
    if (k === 'petals') for (let i = 0; i < 3; i++) o.push(`<circle cx="${x - 14 + i * 14}" cy="${y(h + 50 + (i % 2) * 10)}" r="6" fill="#f29ac0"/>`);
    if (k === 'jelly') { box(x, h, a, b, '#e0486e', 'rx="26" fill-opacity="0.75"'); txt(x + a / 2, h - 40, 'big jelly', '#fff'); }
    if (k === 'cookie') { box(x, h, 130, 26, '#d79a4a', 'stroke="#8a5a1c" stroke-dasharray="7 3"'); txt(x + 65, h + 8, a); }
    if (k === 'pad') { box(x - 48, h, 96, 16, '#4fa04a', 'stroke="#22601f"'); txt(x, h - 13, a, '#fff', 'middle', 13); }
    if (k === 'cloth') { box(x, h + 72, a, 60, '#f3e8f3', 'stroke="#9a7a9a"'); txt(x + a / 2, h + 32, 'cloth: soft on top, dry below'); }
    if (k === 'butler') { o.push(`<line x1="${x - 100}" x2="${x + 100}" y1="${y(h)}" y2="${y(h)}" stroke="#5a4028" stroke-width="6"/>`); box(x - 20, h + 74, 40, 74, '#b8a0d8', 'stroke="#4b2466"'); o.push(`<line x1="${x + 30}" x2="${x + 30}" y1="${y(h + 40)}" y2="${y(0)}" stroke="#c98a2a" stroke-width="7" stroke-opacity="0.45"/>`); txt(x, h + 82, a); }
    if (k === 'flower') { box(x - 35, h + 64, 70, 14, '#f08ac0', 'stroke="#903060"'); box(x - 5, h + 50, 10, 50, '#4a8a4a'); txt(x + 40, h + 24, 'thirsty', '#333', 'start'); }
    if (k === 'moon') { o.push(`<circle cx="${x}" cy="${y(h + 70)}" r="16" fill="#eef" stroke="#667"/>`); box(x - 3, h + 54, 6, 54, '#4a8a4a'); if (a) txt(x, h + 75, a, '#223', 'middle', 13); }
    if (k === 'petal' || k === 'shade') { box(x - 37, h, 74, 20, k === 'petal' ? '#f7e27a' : '#56607a', 'stroke="#333"'); txt(x, h - 14, a, k === 'petal' ? '#333' : '#fff', 'middle', 11); }
  }
  const L = r.dir === -1, gates = [[L ? 440 : 0, 0, '#777'], ...(r.out === null ? [] : [[L ? 0 : 440, r.out, '#e0a020']])];
  for (const [x, h, c] of gates) o.push(`<path d="M${x - 30} ${y(h)} v-70 a30 30 0 0 1 60 0 v70" fill="none" stroke="${c}" stroke-width="6"/>`);
  if (r.ceil) o.push(`<path d="M365 ${y(r.ceil)} h70" stroke="#e0a020" stroke-width="8"/>`);
  o.push(`<g transform="translate(${r.door + (L ? -4 : 4)} ${y(0)})" fill="#a8703c" stroke="#5a3514"><ellipse cx="0" cy="-30" rx="19" ry="30"/><circle cx="0" cy="-71" r="18"/></g>`);
  o.push(`<polyline points="${r.way.map(([x, h]) => `${x},${y(h + 14)}`).join(' ')}" fill="none" stroke="#1668d8" stroke-width="4" stroke-linejoin="round" stroke-dasharray="10 5" marker-end="url(#a)"/>`);
  const [mx, mh] = r.miss; o.push(`<g stroke="#d02020" stroke-width="6"><line x1="${mx - 11}" y1="${y(mh + 12) - 11}" x2="${mx + 11}" y2="${y(mh + 12) + 11}"/><line x1="${mx + 11}" y1="${y(mh + 12) - 11}" x2="${mx - 11}" y2="${y(mh + 12) + 11}"/></g>`);
  return `<div class="r"><h2>${esc(r.n)}</h2><p>${esc(r.say)}</p><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><marker id="a" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" fill="#1668d8"/></marker></defs><rect width="${W}" height="${H}" fill="#dfe4f4"/>${o.join('')}</svg><p class="m">Miss: ${esc(r.miss[2])}</p></div>`;
}
// the stairwell: [name, left x, its door's height over the foot, way]
const WELL = [['1', 1000, 135], ['2', 1440, 355], ['3', 2200, 640], ['4', 2200, 960, -1], ['5', 1760, 1160, -1], ['6', 1760, 1500], ['7', 2200, 1835], ['9', 2940, 2100], ['10', 3860, 2140], ['11', 4300, 2360]];
const PATH = [[0, 0], [1000, 135], [1440, 355], [1880, 595], [2200, 640], [2640, 840], [2900, 900], [2640, 960], [2200, 1160], [1760, 1160], [1560, 1160], [1560, 1500], [1760, 1500], [2160, 1730], [2160, 1835], [2200, 1835], [2640, 2061], [2940, 2100], [3380, 2100], [3860, 2140], [4300, 2360], [4740, 2616], [5140, 2716], [5740, 2716]];
const STOPS = [['menu, butler', 330, 0], ['flag', 900, 135], ['flag', 2040, 610], ['flag, he turns', 2860, 900], ['flag, a vine up, he turns', 1500, 1160], ['flag', 2790, 2075], ['flag', 3460, 2100], ['golden post', 3730, 2140], ['flag', 4850, 2640], ['table, crowd, door', 5500, 2716]];
const k = 0.3, px = (x) => 40 + x * k, py = (h) => 1010 - h * k;
const strip = `<svg width="1800" height="1060" viewBox="0 0 1800 1060"><rect width="1800" height="1060" fill="#dfe4f4"/>${WELL.map(([n, x, h, d]) => `<rect x="${px(x)}" y="${py(h + 320)}" width="${440 * k}" height="${320 * k}" fill="${n === '9' ? '#fff' : d ? '#58a8d8' : h > 2110 ? '#e8c060' : '#9a5cc0'}" fill-opacity="0.45" stroke="#4b2466"/><text x="${px(x + 220)}" y="${py(h + 235)}" text-anchor="middle" font-size="22">${n}${d ? ' ←' : ''}</text>`).join('')}<polyline points="${PATH.map(([x, h]) => `${px(x)},${py(h)}`).join(' ')}" fill="none" stroke="#1668d8" stroke-width="4" stroke-linejoin="round"/>${STOPS.map(([t, x, h]) => `<circle cx="${px(x)}" cy="${py(h)}" r="6" fill="#d02020"/><text x="${px(x)}" y="${py(h) + 20}" text-anchor="middle" font-size="13">${t}</text>`).join('')}</svg>`;
const css = 'body{margin:0;padding:20px;font:14px sans-serif;background:#fff;width:1840px}.g{display:grid;grid-template-columns:repeat(4,440px);gap:22px}h2{font-size:19px;margin:0}p{margin:3px 0 6px;height:18px;white-space:nowrap;overflow:hidden}.m{color:#b01010}h1{font-size:24px;margin:4px 0 12px}svg{display:block}';
const b = await chromium.launch();
const shot = async (name, body, w) => { const p = await b.newPage({ viewport: { width: w, height: 800 } }); await p.setContent(`<style>${css}</style>${body}`); await p.screenshot({ path: name, fullPage: true, type: 'jpeg', quality: 85 }); await p.close(); };
for (const [i, name] of ['rooms-1-4', 'rooms-5-7-9', 'rooms-10-11'].entries()) await shot(`${name}.jpg`, `<h1>5-9 Table for One, Normal. One px is one world px; he is 89 tall. Blue: his way. Red: the likeliest miss.</h1><div class="g">${R.slice(i * 4, i * 4 + 4).map(room).join('')}</div>`, 1880);
await shot('stairwell.jpg', `<h1>The stairwell: 5,740 px wide, 2,716 px up (Normal). Blue rooms go left, gold are the last two, white is the empty one.</h1>${strip}`, 1880);
await b.close();
