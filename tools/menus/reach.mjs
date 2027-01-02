/**
 * NOTHING GOES AWAY (Matt, 1-1-2027: "Just as long as it doesn't remove things"): every button a player could reach on main a2c8b5552 (reference/qa-reports/MENUS/reach-before.json) is
 * still on the same menu, or MOVED says where it is now and it is there.
 *   node tools/menus/tour.mjs <dist> <out>      (all three saves, both ways up)
 *   node tools/menus/reach.mjs <out>            (exit 1 with the list of what is missing)
 * Planted, every run: a button that never was must be missed, or this check sees nothing.
 */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), out = process.argv[2];
const before = JSON.parse(fs.readFileSync(path.join(root, 'reference/qa-reports/MENUS/reach-before.json'), 'utf8'));
/** [menu, button as it was, menu it is on now, button as it is now]: a line here is a promise, each is looked for */
const MOVED = [
  [/^satchel Trophies/, /^PLATINUM/, /^satchel$/, /^platinum · # points rainforest legend earned/, 'the same board, which says "Earned" now before its three lines'],
  [/^(settings|pause) Game/, /^Touch sensitivity$/, /^(settings|pause)$/, /^sensitivity$/, 'the same slider, in wood, under "Touch controls"'],
  [/^(settings|pause) Trophies/, /^Jungle Cards/, /^(settings|pause)$/, /^creatures/, 'the tile has the name the satchel gives the same page'],
  [/^settings About/, /^Inspired by/, /^settings$/, /^games we love/, 'the list of games, rewritten: every game with its stages'],
  [/^about/, /^(Sound|Game|Saves|Trophies|About)$/, /^about$/, /^back to about$/, 'a page inside About has the whole card: Back stands where the five tabs are, one tap away'],
  [/^map settings/, /^Done$/, /^map$/, /^close$/, 'sideways the foot has room for one: Start Screen; the X closes, as everywhere'],
];
// (counts change with the save, and a picture's word with its state: the name is what is held)
const plain = (b) => b.replace(/\d[\d,]*/g, '#').replace(/\s*# NEW!?$/, '').replace(/^NEW!\s*/, '').replace(/[‹›]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
const menu = (n) => n.replace(/ (here|world \d+)$/, '').split(' ')[0];
const now = new Map(), walks = [];
for (const f of fs.readdirSync(out).filter((f) => /^(new|w5|done)-(up|side)\.json$/.test(f))) {
  const d = JSON.parse(fs.readFileSync(path.join(out, f), 'utf8')), id = `${d.save}-${d.way}`; walks.push(id);
  for (const x of d.list) { if (x.missed) { console.log(`the tour missed a screen: ${id} ${x.name}`); process.exitCode = 1; } for (const b of x.buttons) { const k = `${id}|${menu(x.name)}`; if (!now.has(k)) now.set(k, new Set()); now.get(k).add(plain(b.replace(' (off)', ''))); } }
}
if (!walks.length) { console.log('no tour there'); process.exit(2); }
// (a tile may say more or less beside its name than it did: one that begins with the other is the same tile, if the shorter one is a name and not a letter or two)
const has = (w, m, b) => { const all = now.get(`${w}|${m}`), q = plain(b); return !!all && (all.has(q) || (q.length > 5 && [...all].some((x) => x.length > 5 && (x.startsWith(q) || q.startsWith(x))))); };
/** what the list of "before" holds and no player ever could press, or what opened since and is no longer a lock */
const NOT_ONE = [
  [/^the end$/, /^(Next stage|Play the one before|Play again|World map)/, 'the card of the stage before, still fading when The End was photographed'],
  [/^howto/, /^(\? \? \? ›|‹ \? \? \?)$/, 'the next page, when it was a lock: it has its name now'],
  [/^howto/, /^A page still to come/, 'a lock: these pages open now (7d59be67e)'],
];
const missing = new Map(); let held = 0, asked = 0;
const ask = (name, b, w) => {
  if (NOT_ONE.some(([m, was]) => m.test(name) && was.test(b))) return true;
  asked++; if (has(w, menu(name), b)) { held++; return true; }
  const to = MOVED.find(([m, was]) => m.test(name) && was.test(b)); if (to && [...now].some(([k, v]) => k.startsWith(`${w}|`) && to[2].test(k.split('|')[1]) && [...v].some((q) => to[3].test(q) || new RegExp(to[3].source, 'i').test(q)))) { held++; return true; }
  return false;
};
for (const [name, bs] of Object.entries(before)) for (const [b, ws] of Object.entries(bs)) for (const w of ws) if (walks.includes(w) && !ask(name, b, w)) { const k = `${menu(name)}: "${b}"`; if (!missing.has(k)) missing.set(k, { on: name, ws: new Set() }); missing.get(k).ws.add(w); }
if (ask('settings Sound', 'A button that never was', walks[0])) { console.log('the planted button was NOT missed: this check sees nothing'); process.exit(2); } asked--;
for (const [k, v] of missing) console.log(`GONE  ${k} (was on ${v.on}; ${[...v.ws].join(', ')})`);
console.log(`${walks.length} walks, ${asked} asked, ${held} held, ${missing.size} gone; planted: missed as it must`); if (missing.size) process.exitCode = 1;
