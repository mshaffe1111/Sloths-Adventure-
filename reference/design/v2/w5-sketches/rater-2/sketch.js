const { chromium } = require('playwright');
const path = require('path');
const OUT = process.argv[2];
const W = 390, H = 844;
const SKY = { gold: ['#f9d98a', '#f3b36b', '#e9c9a0'], dusk: ['#e98a6b', '#b8608a', '#5d4a7a'], twi: ['#6f5a9e', '#3f3a78', '#26254f'] };
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
function label(x, y, lines, opt = {}) {
  const fs = opt.fs || 13, lh = fs + 4, w = opt.w || Math.max(...lines.map((l) => l.length)) * fs * 0.52 + 14, h = lines.length * lh + 8;
  const x0 = Math.max(4, Math.min(W - w - 4, x - (opt.left ? 0 : w / 2)));
  let s = `<rect x="${x0}" y="${y}" width="${w}" height="${h}" rx="7" fill="#fffdf6" fill-opacity="0.93" stroke="#5a4a3a" stroke-width="1"/>`;
  lines.forEach((l, i) => { s += `<text x="${x0 + 7}" y="${y + 4 + (i + 1) * lh - 4}" font-size="${fs}" font-family="sans-serif" fill="#2b2118" ${i === 0 && opt.bold ? 'font-weight="bold"' : ''}>${esc(l)}</text>`; });
  return s;
}
const arrow = (x1, y1, x2, y2, c = '#2b2118') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="2" marker-end="url(#ah)"/>`;
// Pokey ~ 70 px tall (the scale everything is drawn against)
function pokey(x, y, o = {}) { // x,y = feet centre
  const s = o.s || 1, flip = o.flip ? -1 : 1, rot = o.rot || 0;
  const eyes = o.sleepy ? `<path d="M-9,-52 q4,3 8,0 M3,-52 q4,3 8,0" stroke="#2b1a10" stroke-width="2" fill="none"/>` : `<circle cx="-5" cy="-52" r="2.6" fill="#2b1a10"/><circle cx="7" cy="-52" r="2.6" fill="#2b1a10"/>`;
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${flip * s},${s})">
  <ellipse cx="0" cy="-28" rx="22" ry="27" fill="#8a6a4a" stroke="#4a3626" stroke-width="2"/>
  <ellipse cx="1" cy="-52" rx="17" ry="14" fill="#c9a77e" stroke="#4a3626" stroke-width="2"/>
  <path d="M-12,-55 q6,-4 10,1 M2,-54 q6,-5 11,0" stroke="#3a2618" stroke-width="5" fill="none" stroke-linecap="round"/>
  ${eyes}<ellipse cx="1" cy="-45" rx="3" ry="2" fill="#2b1a10"/>
  <path d="M-20,-22 q-10,10 -6,22 M20,-22 q10,10 6,22" stroke="#4a3626" stroke-width="5" fill="none" stroke-linecap="round"/>
  ${o.extra || ''}</g>`;
}
function dot(x, y, o = {}) {
  const f = o.flip ? -1 : 1;
  return `<g transform="translate(${x},${y}) scale(${f},1)"><ellipse cx="0" cy="0" rx="9" ry="7" fill="#3f8fd6" stroke="#1d4f80" stroke-width="1.5"/><circle cx="7" cy="-5" r="5" fill="#3f8fd6" stroke="#1d4f80" stroke-width="1.5"/><path d="M11,-5 l5,1.5 l-5,1.5z" fill="#f0a030"/><circle cx="8" cy="-6" r="1.2" fill="#111"/><path d="M-3,-2 q-8,-10 -12,-2" fill="#5aa8e8" stroke="#1d4f80"/><rect x="-6" y="3" width="7" height="6" rx="2" fill="#8a5a2a"/></g>`;
}
const ring = (x, y, w = 60) => `<ellipse cx="${x}" cy="${y}" rx="${w / 2}" ry="7" fill="none" stroke="#fff6c8" stroke-width="3" stroke-dasharray="6 4"/>`;
const bark = (x, y, w, h = 40) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#7a5638" stroke="#4a3220" stroke-width="2"/><path d="M${x + 8},${y + 10} h${w - 16} M${x + 12},${y + 22} h${w - 30}" stroke="#5d3f28" stroke-width="2"/>`;
const moss = (x, y, w, h = 40) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="#6f9a4a" stroke="#4d7030" stroke-width="2"/>`;
const haze = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="30" fill="#ffd36a" fill-opacity="0.35"/>` + Array.from({ length: Math.floor(w / 18) }, (_, i) => `<circle cx="${x + 9 + i * 18}" cy="${y + 15 + ((i * 37) % (h - 30))}" r="2.2" fill="#fff3b0"/>`).join('');
const trunk = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#6a4a30" stroke="#3f2a18" stroke-width="2"/>`;
const carving = (x, y, lines) => lines.map((l, i) => `<text x="${x}" y="${y + i * 15}" font-size="11" font-family="monospace" font-weight="bold" fill="#f3e2c0" text-anchor="middle">${esc(l)}</text>`).join('');
const vine = (x, y1, y2, sway = 6) => `<path d="M${x},${y1} q${sway},${(y2 - y1) / 3} 0,${(y2 - y1) / 2} q${-sway},${(y2 - y1) / 4} 0,${(y2 - y1) / 2}" stroke="#3f7a2a" stroke-width="5" fill="none"/>` + `<circle cx="${x + 3}" cy="${(y1 + y2) / 2}" r="5" fill="#4f9a34"/>`;
const silk = (x, y1, y2) => `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="#ffffff" stroke-width="2.5"/><line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="#d8e8ff" stroke-width="6" stroke-opacity="0.35"/>`;
const chair = (x, y, c = '#e88ab0') => `<g transform="translate(${x},${y})"><rect x="-26" y="-52" width="52" height="34" rx="12" fill="${c}" stroke="#8a3a5a" stroke-width="2"/><rect x="-30" y="-24" width="60" height="18" rx="9" fill="#f4b0cc" stroke="#8a3a5a" stroke-width="2"/><line x1="-24" y1="-6" x2="-24" y2="0" stroke="#5a3020" stroke-width="4"/><line x1="24" y1="-6" x2="24" y2="0" stroke="#5a3020" stroke-width="4"/></g>`;
const orchid = (x, y, open = true, c = '#d77ad0') => open ? `<g transform="translate(${x},${y})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-10" rx="7" ry="12" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="5" fill="#ffe08a"/></g>` : `<g transform="translate(${x},${y})"><ellipse cx="0" cy="0" rx="8" ry="13" fill="${c}" stroke="#7a3a7a"/></g>`;
const drop = (x, y) => `<path d="M${x},${y - 9} q7,10 0,14 q-7,-4 0,-14z" fill="#bfe8ff" stroke="#4a90c0" stroke-width="1.5"/>`;
const cake = (x, y) => `<g transform="translate(${x},${y})"><rect x="-10" y="-14" width="20" height="14" rx="3" fill="#f7d0e0" stroke="#a05070"/><rect x="-10" y="-18" width="20" height="5" rx="2" fill="#fff"/><circle cy="-21" r="3" fill="#d02040"/></g>`;
function page(title, sub, mood, body, caption) {
  const sk = SKY[mood];
  return `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:#fff}</style></head><body>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sk[0]}"/><stop offset="0.6" stop-color="${sk[1]}"/><stop offset="1" stop-color="${sk[2]}"/></linearGradient>
<marker id="ah" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8z" fill="#2b2118"/></marker></defs>
<rect width="${W}" height="${H}" fill="url(#sky)"/>
${body}
${label(W / 2, 10, [title, sub], { fs: 14, bold: true, w: 370 })}
${label(W / 2, H - 14 - (caption.length * 17 + 8), caption, { fs: 13, w: 370 })}
</svg></body></html>`;
}
const S = {};
S['5-1'] = () => page("5-1 Don't Sit · Wonder Boy (8)", 'Key moment: the next cold drip pulls him on', 'gold',
  haze(20, 500, 170, 110) + moss(20, 580, 170, 60) + bark(200, 570, 80, 70) + bark(300, 570, 90, 70) +
  trunk(0, 180, 58, 400) + carving(29, 240, ['POKEY.', "DON'T", 'SIT.', 'M.']) +
  orchid(240, 430, false) + `<path d="M240,443 v10" stroke="#3f7a2a" stroke-width="3"/>` + drop(240, 480) + `<ellipse cx="240" cy="574" rx="18" ry="4" fill="#4a3a6a" fill-opacity="0.5"/>` + ring(240, 574, 64) +
  orchid(345, 420, false) + drop(345, 450) +
  pokey(110, 580, { sleepy: true }) + dot(250, 520) + chair(330, 568) +
  arrow(140, 545, 205, 545) +
  label(105, 440, ['Sweet air: eyelids droop,', 'edges go soft'], {}) +
  label(250, 360, ['Cold drop swells, then falls', 'on the wet spot (ring)'], {}) +
  label(300, 700, ['Chair: spring off at once,', 'or sink into it'], {}) +
  label(100, 650, ['Dot sits where it is', 'safe to stand'], {}),
  ['He walks out of the haze to the drip: a shiver,', 'a sneeze, awake. Bark and drips are always safe;', 'only the soft and the sweet air lull him.']);
S['5-2'] = () => page("5-2 Don't Eat · Kirby Super Star Ultra (68)", 'Key moment: the coati naps across the gap', 'gold',
  bark(0, 560, 140, 90) + bark(250, 560, 140, 90) + `<rect x="140" y="600" width="110" height="250" fill="#3a2a40" fill-opacity="0.35"/>` +
  `<rect x="60" y="548" width="250" height="10" fill="#a07a50" stroke="#5a3a20"/>` +
  `<g transform="translate(238,548)"><ellipse rx="22" ry="5" fill="#fff" stroke="#999"/>${cake(0, -3)}</g>` +
  `<g transform="translate(195,536)"><ellipse cx="0" cy="0" rx="34" ry="13" fill="#b5703a" stroke="#5a3010" stroke-width="2"/><circle cx="28" cy="-6" r="9" fill="#b5703a" stroke="#5a3010" stroke-width="2"/><path d="M36,-6 l10,2" stroke="#5a3010" stroke-width="3"/><path d="M-34,0 q-20,-10 -26,-30" stroke="#7a4a20" stroke-width="7" fill="none"/><path d="M-60,-30 q-2,-4 4,-4" stroke="#3a2010" stroke-width="7" fill="none"/></g>` +
  `<text x="188" y="505" font-size="18" font-family="sans-serif" fill="#2b2118">z z z</text>` +
  pokey(70, 560) + ring(70, 563, 70) + dot(30, 470) +
  trunk(330, 300, 44, 260) + carving(352, 350, ["DON'T", 'EAT.', 'M.']) +
  label(195, 420, ['The coati ate the cake he followed,', 'and fell asleep across the gap'], {}) +
  label(90, 660, ['Pokey pushed the plate;', 'he waits on the stump (ring)'], {}) +
  label(300, 670, ['Walk over him: the bridge'], {}),
  ['A greedy coati races Pokey, eats every cake and', 'naps where he ate. The slow sloth, who never', 'eats and never runs, wins.']);
S['5-3'] = () => page('5-3 Hands Off the Silk · Super Meat Boy (77)', 'Key moment: room 1, vine or silk?', 'gold',
  `<rect x="20" y="230" width="350" height="420" rx="10" fill="#fff" fill-opacity="0.12" stroke="#5a4a3a" stroke-dasharray="8 6"/>` +
  bark(20, 600, 120, 50) + bark(250, 600, 120, 50) + `<rect x="140" y="630" width="110" height="20" fill="#6f9a4a"/>` +
  `<rect x="20" y="300" width="350" height="16" fill="#6a4a30"/>` +
  vine(170, 316, 560, 10) + silk(220, 316, 560) +
  trunk(22, 330, 60, 270) + carving(52, 380, ['HANDS', 'OFF THE', 'SILK.', 'M.']) +
  pokey(105, 600) + dot(320, 590) + ring(320, 602, 60) +
  label(150, 250, ['Vine: green, rough, sways'], {}) + label(255, 470, ['Silk: shines,', 'never sways'], {}) +
  label(105, 670, ['Grab silk: held a moment,', 'dropped at this door (1 s)'], {}) +
  label(310, 680, ['Room exit'], {}),
  ['One-screen rooms. His hands never touch silk;', 'a wrong reach costs a second, never a heart.', 'Nine rooms, each one asks "which line?"']);
S['5-4'] = () => page('5-4 Barely Afternoon · Jungle Hunt (2)', 'Key moment: the dusk halts at the rest', 'dusk',
  `<rect x="0" y="300" width="95" height="360" fill="#2a1f40" fill-opacity="0.5"/>` + [330, 400, 470, 540, 610].map((y) => orchid(80, y, false, '#a05aa0')).join('') +
  moss(0, 620, 390, 40) + bark(150, 590, 90, 70) +
  [120, 270].map((x) => orchid(x, 585, true)).join('') + orchid(195, 560, true) +
  `<ellipse cx="195" cy="592" rx="70" ry="12" fill="none" stroke="#fff6c8" stroke-width="3" stroke-dasharray="6 4"/>` +
  pokey(185, 592) + dot(225, 575) + vine(330, 300, 600, 8) + vine(360, 300, 560, 6) +
  arrow(95, 480, 135, 480) +
  label(60, 250, ['Closing blooms: a wave', 'a little under his walk'], { left: true }) +
  label(240, 680, ['The rest: a ring of open orchids', 'round a stump. The wave stops here.'], {}) +
  label(330, 420, ['Next stretch:', 'vines (real)'], {}),
  ['The orchids close behind him at a sloth\'s walk.', 'Never stop, never run; every stretch changes', 'how he moves (vine, leaf, warm air, net, creep).']);
S['5-5'] = () => page('5-5 Where She Ran · Hollow Knight (88)', "Key moment: Meeca's mark at the fork", 'dusk',
  trunk(165, 200, 60, 420) + `<circle cx="195" cy="300" r="18" fill="none" stroke="#f3e2c0" stroke-width="3"/><text x="195" y="306" font-size="14" text-anchor="middle" fill="#f3e2c0" font-weight="bold">M.</text>` + `<path d="M180,340 l-30,0 m0,0 l8,-6 m-8,6 l8,6" stroke="#f3e2c0" stroke-width="3" fill="none"/>` +
  bark(0, 610, 390, 50) + `<rect x="230" y="470" width="160" height="14" fill="#6a4a30"/>` + vine(250, 484, 610, 6) +
  chair(320, 470) + `<path d="M300,430 l12,8 l-6,10" stroke="#fff" stroke-width="2" fill="none"/>` +
  pokey(120, 610) + dot(150, 520) +
  label(80, 240, ['Her circle and arrow:', 'the way she ran'], {}) +
  label(300, 370, ['The other way, up: a soft chair,', 'a petal; higher still, the album'], {}) +
  label(90, 680, ['Low road: her way'], {}),
  ['Her marks at each fork, shakier as she hurried.', 'A torn chair, a bitten cake: her story with no words.', 'Ends on the orchid branch: the pouch scene.']);
S['5-6'] = () => page('5-6 No Tea. Be Rude. · Earthworm Jim (41)', 'Key moment: walk on while the butler bows', 'dusk',
  bark(0, 610, 390, 50) + `<path d="M230,610 v-180 q60,-60 120,0 v180" fill="none" stroke="#6a4a30" stroke-width="14"/>` +
  `<g transform="translate(270,606)"><ellipse cx="0" cy="-30" rx="22" ry="18" fill="#3a2a2a" stroke="#111"/><rect x="-14" y="-46" width="28" height="22" fill="#2a2a5a"/><circle cx="10" cy="-58" r="10" fill="#3a2a2a"/><path d="M-20,-28 l-14,14 M-16,-20 l-14,16 M20,-28 l14,14 M16,-20 l14,16" stroke="#111" stroke-width="3"/><rect x="-44" y="-52" width="50" height="6" fill="#c0c0c8" stroke="#666" transform="rotate(25)"/><text x="16" y="-72" font-size="16" fill="#2b2118">!!</text></g>` +
  `<rect x="140" y="600" width="70" height="10" rx="3" fill="#c05050"/>` + ring(175, 606, 76) +
  pokey(175, 606) + dot(120, 540) + `<g transform="translate(70,606)"><path d="M-20,0 q0,-40 20,-40 q20,0 20,40z" fill="#e0e0f0" stroke="#666"/><path d="M20,-25 q16,-4 18,-16" stroke="#666" stroke-width="4" fill="none"/></g>` +
  `<path d="M70,560 q-8,-20 4,-40 q-8,-20 4,-40" stroke="#fff" stroke-width="3" fill="none" opacity="0.7"/>` +
  trunk(328, 360, 58, 250) + carving(357, 400, ['NO TEA.', 'BE', 'RUDE.', 'M.']) +
  label(270, 470, ['Mid-bow, he is scandalised', 'and drops the tray'], {}) +
  label(150, 680, ['The doormat: wait for the bow here'], {}) +
  label(70, 400, ['Warm pot: steam to ride', 'with the leaf (World 4)'], {}),
  ['Politeness is the wall, rudeness the key.', 'Wait for a cup and he gets sleepy; walk on', 'mid-bow and the arch is open.']);
S['5-7'] = () => page('5-7 The Guests Who Sat · Symphony of the Night (51)', 'Key moment: back under the same garden', 'twi',
  `<rect x="0" y="420" width="390" height="40" fill="#e8e0f8" stroke="#a090c0"/>` + `<text x="195" y="445" font-size="12" text-anchor="middle" fill="#5a4a7a">silk carpet</text>` +
  [80, 200, 320].map((x) => `<g transform="translate(${x},420)">${chair(0, 0, '#c8b8e0')}<ellipse cx="0" cy="-38" rx="16" ry="20" fill="#f0f0ff" stroke="#9090b0"/><text x="10" y="-62" font-size="11" fill="#fff">zz</text></g>`).join('') +
  `<rect x="0" y="460" width="390" height="22" fill="#5a3f2a"/>` + [60, 140, 220, 300].map((x) => `<path d="M${x},482 q6,30 -4,60" stroke="#5a3f2a" stroke-width="6" fill="none"/>`).join('') +
  `<g transform="translate(250,486) scale(1,-1)">${pokey(0, 0, { flip: true })}</g>` +
  [200, 80].map((x) => `<g>${[0, 1, 2, 3].map((i) => `<circle cx="${x + (i % 2) * 8}" cy="${490 + i * 18}" r="2" fill="#ffd36a"/>`).join('')}</g>`).join('') +
  `<circle cx="140" cy="486" r="7" fill="#7a5638"/>` + `<ellipse cx="140" cy="486" rx="16" ry="6" fill="none" stroke="#fff6c8" stroke-width="3" stroke-dasharray="5 3"/>` +
  dot(330, 330) + arrow(200, 600, 110, 600, '#fff') +
  label(195, 240, ['Above: the guests who sat, still sitting.', 'The floor ahead is silk: no way on.'], {}) +
  label(200, 630, ['Below: he hangs and creeps BACK', 'under the same garden, upside down'], {}) +
  label(140, 540, ['Hang still only on a knot (ring);', 'pollen sifts under each chair'], {}),
  ['The place he just walked, turned over: chair', 'roots, crumbs, dangling feet. Then up and over', 'the top a third time to the exit.']);
S['5-8'] = () => page("5-8 Don't Stop to Look · Wonder (100)", 'Super Mario Bros. Wonder · key: the moonflower blooms', 'twi',
  `<circle cx="195" cy="420" r="150" fill="#fff6d0" fill-opacity="0.18"/>` +
  `<g transform="translate(195,420)">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<ellipse cx="0" cy="-30" rx="14" ry="32" fill="#f4f0ff" stroke="#b0a0e0" transform="rotate(${a})"/>`).join('')}<circle r="12" fill="#ffe8a0"/></g>` +
  [70, 120, 270, 320].map((x, i) => orchid(x, 560 - (i % 2) * 40, true, '#e0c0ff')).join('') +
  bark(0, 620, 390, 40) + [60, 150, 240, 330].map((x) => `<circle cx="${x}" cy="${300 + (x % 70)}" r="3" fill="#fffbb0"/>`).join('') +
  pokey(150, 620) + `<path d="M100,600 q-20,-30 0,-50" stroke="#e0c0ff" stroke-width="5" fill="none"/>` + arrow(180, 600, 240, 600, '#fff') +
  dot(250, 520) +
  label(195, 230, ['The whole garden blooms at once:', 'the most beautiful moment in World 5'], {}) +
  label(105, 680, ['Stand to look and the', 'petals fold him in'], {}) +
  label(290, 680, ['Keep walking: the bloom', 'lights the way'], {}),
  ['Where Meeca stopped and was caught. Pokey walks', 'on through the wonder; at the top, the one stop', "allowed: DON'T STOP TO LOOK. LOVE, M."]);
S['5-9'] = () => page('5-9 All That Silk · Ghosts \'n Goblins (6)', 'Key moment: the doily, then the table', 'twi',
  `<rect x="20" y="470" width="350" height="16" fill="#f4ece0" stroke="#a09070"/>` + `<rect x="40" y="486" width="10" height="170" fill="#6a4a30"/><rect x="340" y="486" width="10" height="170" fill="#6a4a30"/>` +
  [90, 170, 250].map((x) => `<g transform="translate(${x},470)"><ellipse cx="0" cy="0" rx="22" ry="5" fill="#fff" stroke="#999"/><rect x="-12" y="-22" width="24" height="20" rx="4" fill="#fff" stroke="#888"/><path d="M12,-16 q10,0 8,10" stroke="#888" stroke-width="3" fill="none"/></g>`).join('') +
  `<g transform="translate(330,470)"><rect x="-22" y="-80" width="44" height="60" rx="10" fill="#7a2a4a" stroke="#40101a"/><rect x="-26" y="-24" width="52" height="16" rx="7" fill="#a04a6a"/></g>` +
  label(320, 352, ['The head chair:', 'never sat in'], {}) +
  pokey(170, 448, { extra: `<ellipse cx="1" cy="-66" rx="20" ry="7" fill="#fff" stroke="#bbb" stroke-dasharray="2 2"/>` }) +
  [60, 140, 220, 300].map((x) => `<g transform="translate(${x},250)"><rect x="-8" y="-14" width="16" height="22" rx="4" fill="#ffd36a" stroke="#806020"/><line x1="0" y1="-30" x2="0" y2="-14" stroke="#806020"/></g>`).join('') +
  dot(110, 400) + bark(0, 656, 390, 30) +
  label(195, 290, ['Her lanterns light ahead of him:', 'she has been watching him come'], {}) +
  label(150, 520, ['A silk touch: a doily on his head.', 'The next costs a heart; a cold drip', 'washes it off.'], {}) +
  label(290, 590, ['The table set "A week ago":', 'cups as steps, cakes not eaten'], {}),
  ['The hardest, fairest stage of World 5: every rule,', 'terrace by terrace, then the table. He never', 'sits. "Welcome, darling. Do stay awhile."']);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  for (const k of Object.keys(S)) {
    await p.setContent(S[k]());
    await p.screenshot({ path: path.join(OUT, `${k}.png`) });
  }
  await b.close();
})();
