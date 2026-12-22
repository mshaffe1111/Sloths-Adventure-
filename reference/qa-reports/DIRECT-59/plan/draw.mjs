// DIRECT-59 (a): every room of 5-9 to one scale (1 px = 1 world px, his height 89), and the level's height line. node draw.mjs
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
// a room: x from its left side, h over its door's floor. f: floors [x0, x1, h, thin?]; p: pieces; way: his way; miss: [x, h, words]
const R = [
  { n: '1 SEATING', say: 'Turn your back. The chair brings itself.', rise: 220, low: -40, door: 30, f: [[0, 370, 0], [370, 440, 220]],
    p: [['chair', 149, 0, 'starts here'], ['chairGhost', 267, 0, 'stops here, 5.9 s']], way: [[30, 0], [348, 0], [285, 84], [330, 190], [400, 220]], miss: [215, 0, 'stands still too far back: it seats him'] },
  { n: '2 CAKES', say: 'The cookie goes nowhere. Stand on it.', rise: 240, low: -115, door: 30, f: [[0, 100, 0], [300, 440, 240]],
    p: [['jelly', 102, -90, 196, 96], ['cookie', 108, 0, 'breaks 1.1 s']], way: [[30, 0], [170, 0], [190, -90], [270, 294], [400, 240]], miss: [262, 60, 'jumps at the cliff (no cost: the jelly has him)'] },
  { n: '3 SILK, three notes', say: 'Wait for the tune, then walk it.', rise: 165, low: -60, door: 20, f: [[0, 90, 0], [364, 440, 165]],
    p: [['pad', 138, 40, '1'], ['pad', 226, 80, '2'], ['pad', 314, 120, '3']], way: [[20, 0], [138, 40], [226, 80], [314, 120], [400, 165]], miss: [250, 20, 'goes before note 2'] },
  { n: '4 SILK, five notes', say: 'Three up. Two back. One leap.', rise: 280, low: -45, door: 20, f: [[0, 90, 0], [364, 440, 165, 1], [90, 172, 310, 1], [364, 440, 280, 1]],
    p: [['pad', 138, 40, '1'], ['pad', 226, 80, '2'], ['pad', 314, 120, '3'], ['pad', 313, 215, '4'], ['pad', 221, 262, '5']], way: [[20, 0], [138, 40], [226, 80], [314, 120], [405, 165], [313, 215], [221, 262], [125, 310], [260, 385], [400, 280]], miss: [265, 200, 'off the post while note 5 is folding'] },
  { n: '5 TEA, the cloth', say: 'Over is his. Under is yours.', rise: 0, low: -40, door: 30, f: [[0, 440, 0]],
    p: [['cloth', 130, 0, 200], ['butler', 220, 200, 'pours true on the top']], way: [[30, 0], [110, 0], [230, 8], [350, 0], [400, 0]], miss: [230, 72, 'hops onto the table: soft, and poured on'] },
  { n: '6 TEA, the flower', say: 'He pours where you were. Be by the flower, then don\'t.', rise: 230, low: -40, door: 30, f: [[0, 360, 0], [360, 440, 230]],
    p: [['flower', 270, 0], ['butler', 240, 200, 'three pours, Easy one']], way: [[30, 0], [270, 0], [200, 0], [270, 64], [320, 300], [400, 230]], miss: [270, 20, 'stays to watch'] },
  { n: '7 THE VIEW, one flower', say: 'Light, bark, dark.', rise: 190, low: -60, door: 30, f: [[0, 102, 0], [196, 284, 95, 1], [368, 440, 190]],
    p: [['moon', 76, 0, 'A'], ['petal', 148, 45, 'light A'], ['shade', 325, 143, 'shade A']], way: [[30, 0], [148, 75], [240, 95], [325, 143], [400, 190]], miss: [325, 60, 'leaves the bark with the light still on'] },
  { n: '8 THE VIEW, two flowers', say: 'One breathes in as the other breathes out.', rise: 190, low: -60, door: 30, f: [[0, 102, 0], [196, 284, 95, 1], [368, 440, 190]],
    p: [['moon', 76, 0, 'A'], ['petal', 148, 45, 'light A'], ['petal', 325, 143, 'light B'], ['moon', 428, 190, 'B']], way: [[30, 0], [148, 75], [240, 95], [325, 173], [400, 190]], miss: [148, 100, 'stands on the petal to look'] },
  { n: '9 THE EMPTY ROOM', say: 'That\'s it? It\'s just a chair?', rise: 0, low: -40, door: 30, f: [[0, 440, 0]],
    p: [['armchair', 220, 0, 'never moves'], ['card', 285, 0]], way: [[30, 0], [150, 0], [220, 110], [300, 0], [400, 0]], miss: [220, 40, 'sits, to see what happens'] },
  { n: '10 THE SAME ROOM', say: 'It is not just a chair. (no line: he finds out)', rise: 220, low: -40, door: 30, f: [[0, 370, 0], [370, 440, 220]],
    p: [['chair', 220, 0, 'where it stood before'], ['card', 160, 0], ['chairGhost', 267, 0, '']], way: [[30, 0], [140, 0], [225, 112], [348, 0], [285, 84], [330, 190], [400, 220]], miss: [215, 0, 'laughs, stops, and is seated'] },
  { n: '11 COOKIE AND NOTE', say: 'Listen from the bark, not from the biscuit.', rise: 170, low: -100, door: 22, f: [[0, 95, 0], [95, 360, -60], [364, 440, 36, 1], [90, 172, 200, 1], [364, 440, 170, 1]],
    p: [['cookie', 150, 0, 'breaks 1.1 s'], ['pad', 313, 96, '1'], ['pad', 221, 150, '2']], way: [[22, 0], [215, 0], [400, 36], [313, 96], [221, 150], [125, 200], [260, 275], [400, 170]], miss: [215, 0, 'waits for the tune on the cookie'] },
  { n: '12 POUR AND MOONLIGHT', say: 'Wait for the light, but don\'t stand still.', rise: 110, low: -60, door: 30, f: [[0, 320, 0], [400, 440, 110]],
    p: [['butler', 190, 206, 'pours where he waits'], ['petal', 358, 56, 'light'], ['moon', 425, 110, '']], way: [[30, 0], [230, 0], [140, 0], [300, 0], [358, 86], [415, 110]], miss: [190, 20, 'stands still to watch the flower'] },
];
const H = 460, W = 440, esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
function wrap(s, n) { const o = ['']; for (const w of s.split(' ')) { if ((o[o.length - 1] + ' ' + w).trim().length > n) o.push(w); else o[o.length - 1] = (o[o.length - 1] + ' ' + w).trim(); } return o; }
function room(r) {
  const y = (h) => H + r.low - h; const o = [];
  const box = (x, h, w, d, c, extra = '') => o.push(`<rect x="${x}" y="${y(h)}" width="${w}" height="${d}" fill="${c}" ${extra}/>`);
  const txt = (x, h, s, c = '#333', a = 'middle', z = 12) => o.push(`<text x="${x}" y="${y(h)}" fill="${c}" font-size="${z}" text-anchor="${a}">${esc(s)}</text>`);
  for (const [a, b, h, thin] of r.f) box(a, h, b - a, thin ? 26 : 900, '#8a6a48', 'stroke="#5a4028"');
  for (const [k, x, h, a, b] of r.p) {
    if (k === 'chair' || k === 'chairGhost') { const g = k === 'chairGhost' ? 'fill-opacity="0.15" stroke="#7a3f9a" stroke-dasharray="5 4"' : 'stroke="#4b2466"'; box(x - 39, h + 84, 30, 84, '#9a5cc0', g); box(x - 9, h + 34, 48, 34, '#e58bb5', g); if (a) txt(x, h + (k === 'chair' ? 92 : 106), a); }
    if (k === 'armchair') { box(x - 62, h + 56, 30, 56, '#9a5cc0', 'stroke="#4b2466"'); box(x + 32, h + 56, 30, 56, '#9a5cc0', 'stroke="#4b2466"'); box(x - 32, h + 34, 64, 34, '#e58bb5', 'stroke="#4b2466"'); txt(x, h + 130, a); }
    if (k === 'card') { box(x, h + 40, 60, 24, '#fff6da', 'stroke="#7a6a40"'); txt(x + 30, h + 24, 'Mr. Pokey', '#333', 'middle', 11); }
    if (k === 'jelly') { box(x, h, a, b, '#e0486e', 'rx="26" fill-opacity="0.75"'); txt(x + a / 2, h - 40, 'big jelly', '#fff'); }
    if (k === 'cookie') { box(x, h, 130, 26, '#d79a4a', 'stroke="#8a5a1c" stroke-dasharray="7 3"'); txt(x + 65, h + 8, a); }
    if (k === 'pad') { box(x - 48, h, 96, 16, '#4fa04a', 'stroke="#22601f"'); txt(x, h - 13, a, '#fff', 'middle', 13); }
    if (k === 'cloth') { box(x, h + 72, a, 60, '#f3e8f3', 'stroke="#9a7a9a"'); txt(x + a / 2, h + 32, 'cloth: soft on top, dry below'); }
    if (k === 'butler') { o.push(`<line x1="${x - 100}" x2="${x + 100}" y1="${y(h)}" y2="${y(h)}" stroke="#5a4028" stroke-width="6"/>`); box(x - 20, h + 74, 40, 74, '#b8a0d8', 'stroke="#4b2466"'); o.push(`<line x1="${x + 30}" x2="${x + 30}" y1="${y(h + 40)}" y2="${y(0)}" stroke="#c98a2a" stroke-width="7" stroke-opacity="0.45"/>`); txt(x, h + 82, a); }
    if (k === 'flower') { box(x - 35, h + 64, 70, 14, '#f08ac0', 'stroke="#903060"'); box(x - 5, h + 50, 10, 50, '#4a8a4a'); txt(x + 40, h + 24, 'thirsty', '#333', 'start'); }
    if (k === 'moon') { o.push(`<circle cx="${x}" cy="${y(h + 70)}" r="16" fill="#eef" stroke="#667"/>`); box(x - 3, h + 54, 6, 54, '#4a8a4a'); if (a) txt(x, h + 75, a, '#223', 'middle', 13); }
    if (k === 'petal' || k === 'shade') { box(x - 37, h, 74, 20, k === 'petal' ? '#f7e27a' : '#56607a', 'stroke="#333"'); txt(x, h - 14, a, k === 'petal' ? '#333' : '#fff', 'middle', 11); }
  }
  const out = r.f.filter((f) => f[1] === 440).map((f) => f[2]).sort((a, b) => b - a)[0];
  for (const [x, h, c] of [[0, 0, '#777'], [440, out, '#e0a020']]) o.push(`<path d="M${x - 30} ${y(h)} v-70 a30 30 0 0 1 60 0 v70" fill="none" stroke="${c}" stroke-width="6"/>`);
  o.push(`<g transform="translate(${r.door + 4} ${y(0)})" fill="#a8703c" stroke="#5a3514"><ellipse cx="0" cy="-30" rx="19" ry="30"/><circle cx="0" cy="-71" r="18"/></g>`);
  o.push(`<polyline points="${r.way.map(([x, h]) => `${x},${y(h + 14)}`).join(' ')}" fill="none" stroke="#1668d8" stroke-width="4" stroke-linejoin="round" stroke-dasharray="10 5" marker-end="url(#a)"/>`);
  const [mx, mh] = r.miss; o.push(`<g stroke="#d02020" stroke-width="6"><line x1="${mx - 11}" y1="${y(mh + 12) - 11}" x2="${mx + 11}" y2="${y(mh + 12) + 11}"/><line x1="${mx + 11}" y1="${y(mh + 12) - 11}" x2="${mx - 11}" y2="${y(mh + 12) + 11}"/></g>`);
  return `<div class="r"><h2>${esc(r.n)}</h2><p>${esc(r.say)}</p><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><marker id="a" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" fill="#1668d8"/></marker></defs><rect width="${W}" height="${H}" fill="#dfe4f4"/>${o.join('')}</svg><p class="m">Miss: ${esc(r.miss[2])}</p></div>`;
}
// the height line: [x, height over the foot]
export const LINE = [[0, 0], [400, 0], [600, 45], [800, 90], [1000, 135], [1440, 355], [1880, 595], [2040, 595], [2200, 640], [2640, 805], [3080, 1085], [3520, 1085], [3960, 1315], [4110, 1345], [4260, 1375], [4700, 1565], [5140, 1755], [5580, 1755], [5820, 1775], [6060, 1795], [6500, 2015], [6940, 2185], [7380, 2295], [7500, 2320], [7620, 2345], [7740, 2370], [7860, 2395], [8360, 2395]];
const k = 0.215, marks = [['foot: menu', 200, 0], ['flag', 900, 110], ['flag', 2040, 595], ['flag', 4110, 1345], ['flag', 5660, 1760], ['golden post', 5930, 1785], ['flag', 7560, 2330], ['table, crowd, door', 8100, 2395]];
const strip = `<svg width="1840" height="640" viewBox="0 0 1840 640"><rect width="1840" height="640" fill="#dfe4f4"/><polyline points="${LINE.flatMap(([x, h], i) => { const p = LINE[i - 1]; return p ? [`${20 + x * k},${600 - p[1] * k}`, `${20 + x * k},${600 - h * k}`] : [`${20 + x * k},${600 - h * k}`]; }).join(' ')}" fill="none" stroke="#5a4028" stroke-width="4"/>${[1000, 1440, 2200, 2640, 3080, 3520, 4260, 4700, 5140, 6060, 6500, 6940].map((x, i) => { const h = LINE.find((q) => q[0] === x)[1]; return `<rect x="${20 + x * k}" y="${600 - (h + 420) * k}" width="${440 * k}" height="${460 * k}" fill="${i > 8 ? '#e8c060' : i === 8 ? '#fff' : '#9a5cc0'}" fill-opacity="0.35" stroke="#4b2466"/><text x="${20 + (x + 220) * k}" y="${600 - (h + 440) * k}" text-anchor="middle" font-size="15">${i + 1}</text>`; }).join('')}${marks.map(([t, x, h]) => `<circle cx="${20 + x * k}" cy="${600 - h * k}" r="6" fill="#d02020"/><text x="${20 + x * k}" y="${622 - h * k}" text-anchor="middle" font-size="13">${t}</text>`).join('')}</svg>`;
const css = 'body{margin:0;padding:20px;font:14px sans-serif;background:#fff;width:1840px}.g{display:grid;grid-template-columns:repeat(4,440px);gap:22px}h2{font-size:19px;margin:0}p{margin:3px 0 6px;height:18px;white-space:nowrap;overflow:hidden}.m{color:#b01010}h1{font-size:24px;margin:4px 0 12px}svg{display:block}';
const b = await chromium.launch();
const shot = async (name, body, w) => { const p = await b.newPage({ viewport: { width: w, height: 800 } }); await p.setContent(`<style>${css}</style>${body}`); await p.screenshot({ path: name, fullPage: true, type: 'jpeg', quality: 85 }); await p.close(); };
for (let i = 0; i < 3; i++) await shot(`rooms-${i * 4 + 1}-${i * 4 + 4}.jpg`, `<h1>5-9 Table for One, Normal. One px is one world px; he is 89 tall. Blue: his way. Red: the likeliest miss.</h1><div class="g">${R.slice(i * 4, i * 4 + 4).map(room).join('')}</div>`, 1880);
await shot('height-line.jpg', `<h1>The climb: 8,360 px long, 2,395 px up (Normal). Boxes are the rooms, gold the last three.</h1>${strip}`, 1880);
await b.close();
