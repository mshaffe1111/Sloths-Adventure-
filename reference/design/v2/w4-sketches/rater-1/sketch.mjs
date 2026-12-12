// Rough key-moment sketches for World 4 (rater 1, round 4). Design only: SVG drawn to PNG at 390x844 with the pre-installed Playwright.
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
import fs from 'node:fs';
const OUT = process.argv[2];
const W = 390, H = 844;

const pokey = (x, y, s = 1, o = {}) => `
<g transform="translate(${x},${y}) scale(${s}) rotate(${o.rot || 0})">
  ${o.leaf ? `<path d="M-70,-120 Q0,-190 70,-120 Q0,-140 -70,-120Z" fill="#5fa04a" stroke="#2f5d25" stroke-width="3"/><line x1="0" y1="-150" x2="0" y2="-60" stroke="#2f5d25" stroke-width="3"/>` : ''}
  <line x1="-14" y1="-40" x2="${o.armsUp ? -26 : -30}" y2="${o.armsUp ? -95 : -10}" stroke="#7a5a3a" stroke-width="10" stroke-linecap="round"/>
  <line x1="14" y1="-40" x2="${o.armsUp ? 26 : 30}" y2="${o.armsUp ? -95 : -10}" stroke="#7a5a3a" stroke-width="10" stroke-linecap="round"/>
  <ellipse cx="0" cy="-30" rx="24" ry="32" fill="#9b7a55" stroke="#5a4029" stroke-width="3"/>
  <circle cx="0" cy="-72" r="18" fill="#c9ab84" stroke="#5a4029" stroke-width="3"/>
  <ellipse cx="-7" cy="-73" rx="7" ry="4" fill="#3b2a1a"/><ellipse cx="7" cy="-73" rx="7" ry="4" fill="#3b2a1a"/>
  <circle cx="-6" cy="-73" r="1.8" fill="#fff"/><circle cx="8" cy="-73" r="1.8" fill="#fff"/>
  <path d="M-5,-64 Q0,-60 5,-64" stroke="#3b2a1a" stroke-width="2" fill="none"/>
  <line x1="-10" y1="0" x2="-14" y2="14" stroke="#7a5a3a" stroke-width="9" stroke-linecap="round"/>
  <line x1="10" y1="0" x2="14" y2="14" stroke="#7a5a3a" stroke-width="9" stroke-linecap="round"/>
</g>`;
const dot = (x, y, s = 1, flip = 1) => `
<g transform="translate(${x},${y}) scale(${s * flip},${s})">
  <ellipse cx="0" cy="0" rx="13" ry="10" fill="#3d8fd6" stroke="#1d4f80" stroke-width="2"/>
  <circle cx="11" cy="-7" r="7" fill="#58a8ea" stroke="#1d4f80" stroke-width="2"/>
  <circle cx="13" cy="-8" r="1.6" fill="#111"/>
  <path d="M17,-7 l7,2 l-7,2z" fill="#f0a020"/>
  <path d="M-4,-4 q-10,-16 -20,-4 q8,2 20,4z" fill="#2c76b8"/>
  <path d="M-12,2 l-12,6 l12,0z" fill="#2c76b8"/>
</g>`;
const label = (x, y, t, anchor = 'start', size = 15) => {
  const w = [...t].length * size * 0.5 + 10, x0 = anchor === 'end' ? x - w + 5 : anchor === 'middle' ? x - w / 2 : x - 5;
  return `<rect x="${x0}" y="${y - size}" width="${w}" height="${size + 7}" rx="5" fill="#ffffff" opacity=".88"/>` +
    `<text x="${x}" y="${y}" font-family="Georgia,serif" font-size="${size}" fill="#1b2a22" text-anchor="${anchor}">${t}</text>`;
};
const arrow = (x1, y1, x2, y2, c = '#c0392b') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="4" marker-end="url(#ah)" stroke-dasharray="8 6"/>`;
const header = (stage, game, line) => `
<rect x="0" y="0" width="${W}" height="92" fill="#ffffffe6"/>
<text x="16" y="30" font-family="Georgia,serif" font-size="21" font-weight="bold" fill="#1b2a22">${stage}</text>
<text x="16" y="52" font-family="Georgia,serif" font-size="14" fill="#55655c">inspired by ${game}</text>
<text x="16" y="78" font-family="Georgia,serif" font-size="14.5" font-style="italic" fill="#1b2a22">${line}</text>`;
const sky = (a, b) => `<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
<marker id="ah" markerWidth="10" markerHeight="10" refX="6" refY="5" orient="auto"><path d="M0,0 L10,5 L0,10z" fill="#c0392b"/></marker>
<radialGradient id="mist" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#sk)"/>`;
const mistBand = (y, h = 160) => `<rect x="0" y="${y}" width="${W}" height="${h}" fill="#ffffff" opacity=".75"/><ellipse cx="120" cy="${y}" rx="180" ry="40" fill="url(#mist)"/><ellipse cx="300" cy="${y + 10}" rx="160" ry="36" fill="url(#mist)"/>`;
const falls = (x, w, y0 = 92, y1 = H) => `<rect x="${x}" y="${y0}" width="${w}" height="${y1 - y0}" fill="#dfeef2" opacity=".85"/>` +
  Array.from({ length: 6 }, (_, i) => `<line x1="${x + 6 + i * (w - 12) / 5}" y1="${y0}" x2="${x + 6 + i * (w - 12) / 5}" y2="${y1}" stroke="#b9d6df" stroke-width="3"/>`).join('');
const rock = (d, c = '#6f6a5c') => `<path d="${d}" fill="${c}" stroke="#4a463c" stroke-width="3"/>`;
const panel = (x, y, w, h, lines) => `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fffaf0" stroke="#1b2a22" stroke-width="3" rx="4"/>` +
  lines.map((t, i) => `<text x="${x + 10}" y="${y + 24 + i * 20}" font-family="Georgia,serif" font-size="14" fill="#1b2a22">${t}</text>`).join('') + `</g>`;

const scenes = {
  '4-1': () => sky('#cfd8d6', '#f4f6f5') + mistBand(700, 144) +
    rock('M60,92 L330,92 L330,260 L280,250 L290,700 L80,700 L70,420 L40,400 Z') +
    rock('M200,250 L330,250 L330,282 L210,282Z', '#57534a') +
    `<path d="M170,300 L175,690" stroke="#3f5a2a" stroke-width="6"/><path d="M178,300 C190,420 160,520 178,690" stroke="#4f6e34" stroke-width="4" fill="none"/>` +
    pokey(176, 540, 1, { armsUp: true }) + dot(200, 455, 1.1, -1) +
    `<line x1="194" y1="458" x2="188" y2="452" stroke="#1d4f80" stroke-width="3"/>` +
    `<ellipse cx="250" cy="420" rx="26" ry="9" fill="#00000055"/><circle cx="250" cy="300" r="12" fill="#5c574c" stroke="#333" stroke-width="2"/>` +
    arrow(250, 315, 250, 400) + label(266, 360, 'loose rock:') + label(266, 378, 'shadow first') +
    panel(16, 108, 230, 96, ['DOT: Don’t you dare say that.', 'Don’t you dare.', '(a painted panel on the ledge,', 'between two pitches)']) +
    label(16, 740, 'the long white nothing below') + label(16, 800, 'Climb a pitch, earn a scene, climb the next.', 'start', 14),
  '4-2': () => sky('#bfe0ec', '#eaf5f7') + falls(250, 110) + mistBand(720, 124) +
    rock('M0,300 L120,300 L120,330 L0,330Z') + rock('M190,300 L250,300 L250,330 L190,330Z') +
    rock('M0,620 L390,620 L390,660 L0,660Z', '#5e7d48') +
    `<ellipse cx="150" cy="615" rx="60" ry="10" fill="#7fae5a"/>` +
    pokey(150, 520, 0.95, { leaf: true, armsUp: true }) +
    `<path d="M300,150 q20,40 -10,80 q-14,22 6,40" stroke="#e8dcc0" stroke-width="10" fill="none" stroke-linecap="round"/>` + label(232, 140, 'the feather') +
    arrow(150, 280, 150, 230) + label(170, 252, 'the gaps he walked past,', 'start', 13) + label(170, 272, 'now a way across', 'start', 13) +
    label(16, 690, 'soft moss: the leaf, taught calm') + dot(60, 580, 1) +
    label(16, 812, 'Hold jump while falling. Then go back over the gaps.', 'start', 13.5),
  '4-3': () => sky('#cfe6d8', '#eef6f0') + mistBand(760, 84) +
    rock('M0,560 L150,560 L150,844 L0,844Z', '#5e7d48') + rock('M270,560 L390,560 L390,844 L270,844Z', '#5e7d48') +
    `<path d="M150,560 C190,548 230,548 262,560" stroke="#3e7b32" stroke-width="12" fill="none" stroke-linecap="round"/>` +
    `<path d="M262,560 c14,-4 18,-22 4,-26 c-10,-2 -14,10 -4,12" stroke="#3e7b32" stroke-width="8" fill="none"/>` +
    pokey(110, 556, 1) + `<circle cx="110" cy="520" r="64" fill="none" stroke="#7fc08a" stroke-width="3" stroke-dasharray="4 6"/>` +
    label(16, 400, 'he stands still... the frond unrolls') + label(16, 424, 'a step, and it stops where it is') +
    `<ellipse cx="330" cy="545" rx="30" ry="22" fill="#d46a8c" stroke="#8a3352" stroke-width="3"/>` + label(374, 500, 'a bud lifts him', 'end') +
    `<rect x="300" y="250" width="70" height="44" fill="#fffaf0" stroke="#8a7a5a" stroke-width="2" transform="rotate(-6 335 272)"/>` +
    `<line x1="250" y1="300" x2="390" y2="300" stroke="#5a4029" stroke-width="8"/>` + label(374, 240, 'Meeca’s note', 'end') +
    label(16, 812, '“Slow is not stopped.” One rule, a new twist each room.', 'start', 13.5),
  '4-4': () => sky('#55606a', '#a9b2b6') +
    `<path d="M250,92 l-20,90 l24,0 l-30,110" stroke="#fff8c0" stroke-width="5" fill="none"/>` +
    rock('M0,92 L40,92 L40,844 L0,844Z', '#4d4a42') + rock('M350,92 L390,92 L390,844 L350,844Z', '#4d4a42') +
    `<path d="M40,330 Q200,380 350,330" stroke="#c9b27a" stroke-width="5" fill="none"/>` +
    `<line x1="230" y1="355" x2="270" y2="560" stroke="#c9b27a" stroke-width="5"/>` +
    pokey(270, 650, 1, { armsUp: true, rot: -14 }) + dot(150, 340, 0.9) +
    `<g transform="translate(60,250)"><line x1="0" y1="0" x2="0" y2="80" stroke="#6b4a2a" stroke-width="5"/>` +
    [0, 10, 20, 30].map((d) => `<line x1="${-10 + d / 2}" y1="6" x2="${-18 + d}" y2="40" stroke="#cdb86a" stroke-width="5" transform="rotate(18)"/>`).join('') + `</g>` +
    label(50, 400, 'chimes swing: a gust') + `<rect x="300" y="110" width="16" height="30" fill="#2a2a2a"/>` + label(374, 200, 'a horn above:', 'end') + label(374, 222, 'the line will jerk', 'end') +
    arrow(250, 700, 330, 620) + label(16, 760, 'no ground: swing, let go at the top, catch') +
    label(16, 812, 'Thunder is the wind. A horn is somebody.', 'start', 14),
  '4-5': () => sky('#c6dbe0', '#eef5f6') + falls(0, 70) + mistBand(780, 64) +
    Array.from({ length: 13 }, (_, i) => `<line x1="${90 + i * 22}" y1="180" x2="${90 + i * 22}" y2="760" stroke="#8b7b5e" stroke-width="2"/>`).join('') +
    Array.from({ length: 27 }, (_, i) => `<line x1="90" y1="${180 + i * 22}" x2="354" y2="${180 + i * 22}" stroke="#8b7b5e" stroke-width="2"/>`).join('') +
    `<path d="M220,420 q14,-30 0,-60 q-14,30 0,60z" fill="#eef5f6" stroke="#5a4c35" stroke-width="3"/>` +
    pokey(220, 500, 1, { armsUp: true }) + dot(222, 372, 0.9) + arrow(240, 360, 300, 260) +
    `<circle cx="310" cy="245" r="10" fill="#a07850" stroke="#5a4029" stroke-width="3"/>` + label(374, 230, 'the knot', 'end') +
    label(16, 140, 'He holds the slit open;') + label(16, 158, 'Dot slips through to the knot.') +
    label(16, 812, 'Send her when it’s safe. Once, go back for her.', 'start', 14),
  '4-6': () => sky('#a9cfe4', '#eef6f9') + falls(300, 70) + mistBand(740, 104) +
    rock('M0,640 L180,640 L180,844 L0,844Z') + rock('M230,300 L390,300 L390,844 L230,844Z', '#6f6a5c') +
    `<path d="M150,560 C150,480 165,380 200,220" stroke="#ffffff" stroke-width="44" opacity=".55" fill="none"/>` +
    Array.from({ length: 6 }, (_, i) => `<path d="M${150 + i * 7},${560 - i * 60} q6,-10 0,-20" stroke="#e8dcc0" stroke-width="5" fill="none"/>`).join('') +
    pokey(170, 430, 0.9, { leaf: true, armsUp: true }) +
    `<g transform="translate(110,190) rotate(-30)"><path d="M0,0 L-90,-30 L-20,-6 L-60,-70 L20,-10 L80,-20 L30,10 Z" fill="#4a3a28" stroke="#221a10" stroke-width="3"/><circle cx="34" cy="-8" r="8" fill="#f1f1ea"/></g>` +
    label(16, 130, 'She pulls up out of her dive...') + label(16, 270, '...and leaves a column of wind.') +
    arrow(150, 620, 150, 520) + label(16, 700, 'hide under a lip, then ride her wake') +
    label(16, 812, 'What was meant to hit him lifts him up.', 'start', 14),
  '4-7': () => sky('#dfe7ea', '#ffffff') + mistBand(560, 284) +
    rock('M0,320 L120,360 L230,430 L250,430 L250,470 L0,470Z', '#4f6b3c') +
    `<path d="M0,320 L120,360 L230,430" stroke="#86b86a" stroke-width="8" fill="none"/>` +
    `<circle cx="60" cy="250" r="16" fill="#5c574c" stroke="#333" stroke-width="2"/>` + arrow(60, 268, 60, 300) +
    pokey(300, 560, 1, { leaf: true, armsUp: true }) + arrow(250, 440, 290, 470) +
    label(374, 300, 'the last lip', 'end') + label(374, 318, 'into the white,', 'end') + label(374, 336, 'on purpose', 'end') +
    label(16, 700, 'Dot says nothing. He steps off.') + label(16, 720, 'Hold: the leaf holds.') +
    label(16, 812, '4-1’s fall, answered by choice.', 'start', 14),
  '4-8': () => sky('#cfdcdf', '#f0f4f4') +
    rock('M20,140 L370,140 L370,800 L20,800Z', '#7b7566') +
    [0, 1, 2, 3, 4].map((i) => { const y = 760 - i * 130; return `<rect x="30" y="${y}" width="330" height="14" fill="#5a5448"/><text x="${i % 2 ? 340 : 44}" y="${y - 10}" font-family="Georgia,serif" font-size="22" font-weight="bold" fill="#3a352c" text-anchor="${i % 2 ? 'end' : 'start'}">${['I', 'II', 'III', 'IV', 'V'][i]}</text>`; }).join('') +
    pokey(150, 630, 0.75) +
    `<g transform="translate(280,612)"><ellipse cx="0" cy="0" rx="14" ry="18" fill="#3a2a1e"/><circle cx="0" cy="-22" r="11" fill="#e6d2b0"/><rect x="-12" y="-12" width="24" height="5" fill="#b03a2e"/></g>` +
    label(238, 560, 'collared lookout', 'start', 13) +
    `<rect x="210" y="470" width="10" height="40" fill="#3a2a1e"/><line x1="170" y1="470" x2="260" y2="470" stroke="#3a2a1e" stroke-width="6"/>` + label(268, 480, 'winch-gate:', 'start', 13) + label(268, 496, 'up after the horn', 'start', 13) +
    label(16, 120, 'Floor by floor. You always know how far.', 'start', 14) +
    label(16, 830, 'Get past each gatekeeper: a fruit, a gust, the horn.', 'start', 13),
  '4-9': () => sky('#a8cde3', '#f2f8fb') + mistBand(700, 144) +
    `<ellipse cx="195" cy="820" rx="120" ry="30" fill="#6f6a5c"/><rect x="75" y="150" width="240" height="670" fill="#7b7566"/>` +
    `<rect x="75" y="150" width="60" height="670" fill="#5f5a4f"/><rect x="255" y="150" width="60" height="670" fill="#5f5a4f"/>` +
    [0, 1, 2, 3].map((i) => { const y = 740 - i * 150; return `<path d="M60,${y} Q195,${y + 30} 330,${y}" stroke="#3f3b33" stroke-width="14" fill="none"/>`; }).join('') +
    `<path d="M170,470 q25,-40 50,0 z" fill="#1d1b17"/>` + label(232, 456, 'tunnel to the far face', 'start', 13) +
    pokey(195, 600, 0.8) +
    `<path d="M120,660 Q195,700 270,660" stroke="#c0392b" stroke-width="4" fill="none" marker-end="url(#ah)" stroke-dasharray="8 6"/>` +
    label(195, 690, 'walk: the spire turns', 'middle', 14) +
    `<g transform="translate(250,160)"><path d="M0,0 L-50,-16 L-10,-4 L-30,-40 L12,-6 L44,-12 L18,6 Z" fill="#4a3a28" stroke="#221a10" stroke-width="2"/></g>` + label(150, 140, 'her door at the top', 'start', 13) +
    label(16, 812, '“How?” “Slowly.”', 'start', 15),
};
const titles = {
  '4-1': ['4-1 Out of the Gorge', 'Ninja Gaiden (14)', 'the story plays on the ledges between climbs'],
  '4-2': ['4-2 Look at the Up', 'Wonder Boy III (19)', 'the gaps you walked past become a way across'],
  '4-3': ['4-3 Not in a Hurry', 'Braid (76)', 'the ferns grow you a bridge while you stand still'],
  '4-4': ['4-4 Both Hands', 'Bionic Commando (11)', 'no ground, the soldiers’ ropes, a storm'],
  '4-5': ['4-5 Feathers', 'Shadow Dancer (24)', 'you climb the mesh, she picks the knots'],
  '4-6': ['4-6 Mid-Dive', 'Ori and the Blind Forest (84)', 'ride the wind her dive leaves'],
  '4-7': ['4-7 Not Falling', 'Sonic the Hedgehog (28)', 'down fast, then a step off the edge on purpose'],
  '4-8': ['4-8 Her Cliff, Floor by Floor', 'Kung-Fu Master (4)', 'one of the General’s lookouts on every floor'],
  '4-9': ['4-9 Nothing Climbs My Cliffs', 'Tower Toppler (Matt’s favourite)', 'climb around the spire as it turns'],
};
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
for (const [id, fn] of Object.entries(scenes)) {
  const [a, b, c] = titles[id];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${fn()}${header(a, b, c)}</svg>`;
  await page.setContent(`<html><body style="margin:0">${svg}</body></html>`);
  await page.screenshot({ path: `${OUT}/${id}.png` });
  fs.writeFileSync(`${OUT}/${id}.svg`, svg);
}
await browser.close();
console.log('done');
