/**
 * ENG-36K's strip judge (page36k.mjs writes strip-<way>.json: every browser frame from the find). Usage: node judge36k.mjs <strip.json>...
 * (2) her card: each frame-to-frame move against her rest ease's step, 1 - exp(-dt/160) of what it has left to go, +1 px, dt on her
 *     guide's clock (the game's time, engine.ts guideView v.t). The page draws at 60 a second and the game steps at 30, and the sampler's
 *     frame may run before or after her guide's in the same frame, so a move may carry the game step of the frame next to it: dt is the
 *     largest of the three (a move with no game step on either side is a jump).
 * (3) any HUD piece showing (opacity > 0.05) over her card (its tag included) or over her.
 */
import fs from 'node:fs';
import path from 'node:path';
export function judge(rows) {
  const out = { lines: [], fails: 0 };
  const cards = rows.filter((r) => r.card);
  const end = cards.at(-1)?.card;
  let worst = { over: -Infinity }, jumps = 0, maxMove = 0;
  for (let i = 1; i < cards.length; i++) {
    const a = cards[i - 1], b = cards[i], p = cards[i - 2], n = cards[i + 1];
    const dt = Math.max(b.g - a.g, p ? a.g - p.g : 0, n ? n.g - b.g : 0);
    const moved = Math.hypot(b.card.x0 - a.card.x0, b.card.y0 - a.card.y0);
    const left = Math.hypot(end.x0 - a.card.x0, end.y0 - a.card.y0);
    const step = (dt > 0 ? left * (1 - Math.exp(-dt / 160)) : 0) + 1;
    maxMove = Math.max(maxMove, moved);
    if (moved > step) { jumps++; if (moved - step > worst.over) worst = { over: +(moved - step).toFixed(1), moved: +moved.toFixed(1), step: +step.toFixed(1), gameDt: +dt.toFixed(1), t: Math.round(b.t), from: [Math.round(a.card.x0), Math.round(a.card.y0)], to: [Math.round(b.card.x0), Math.round(b.card.y0)] }; }
  }
  const at = (ms) => cards.reduce((q, r) => (Math.abs(r.t - ms) < Math.abs(q.t - ms) ? r : q), cards[0]);
  const strip = [0, 100, 200, 300, 400, 500].map((ms) => { const r = at(ms); return `${ms}ms:(${Math.round(r.card.x0)},${Math.round(r.card.y0)})`; });
  out.lines.push(`(2) card: ${cards.length} frames with her card; largest frame move ${maxMove.toFixed(1)} px; frames over her rest ease's step: ${jumps}${jumps ? ` worst ${JSON.stringify(worst)}` : ''}; at 0.1 s: ${strip.join(' ')} ${jumps || !cards.length ? 'FAIL' : 'PASS'}`);
  if (jumps || !cards.length) out.fails++;
  const meet = (a, b) => a && b && a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
  const over = [];
  for (const r of rows) for (const h of r.hud) { if (meet(h, r.card)) over.push(`${Math.round(r.t)}ms ${h.k} "${h.text}" over her card`); if (meet(h, r.dot)) over.push(`${Math.round(r.t)}ms ${h.k} over Dot`); }
  out.lines.push(`(3) HUD over her card or her: ${over.length} frame-pieces${over.length ? `: ${over.slice(0, 6).join('; ')}${over.length > 6 ? ' ...' : ''}` : ''} ${over.length ? 'FAIL' : 'PASS'}`);
  if (over.length) out.fails++;
  return out;
}
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  let fails = 0;
  for (const f of process.argv.slice(2)) { const r = judge(JSON.parse(fs.readFileSync(f, 'utf8'))); for (const l of r.lines) console.log(`${f}: ${l}`); fails += r.fails; }
  console.log(`fails ${fails}`);
  console.log(`EXIT ${fails ? 1 : 0}`);
  process.exit(fails ? 1 : 0);
}
