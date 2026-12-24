/**
 * WHAT A PLAYED WALK MUST HAVE SET OFF (roadwalk.mjs, roadof.mts; the lead, 12-23): a level whose sea never came in was not measured. The names are the engine's own moments
 * (PieceHost.moment), and three things no moment tells: `sea:<tide>:<n>` its n-th move has begun, `mud:<n>` the gray is running into the n-th clear water that turns, `lit:<light>` a light
 * has opened the gray. A level's list is what is dear in it, or changes the picture for good; what a bot may leave out (a letter, a gift) is not on it.
 */
const names = (s) => s.trim().split(/\s+/);
export const LIST = {
  '6-1': names('bell rings:seen basket:sat mud:0'),
  '6-2': names('jackfruit:up v:seen v:stops v:eats v:burp v:gives'),
  '6-3': names('on:manatee on:ride on:turtle on:heron on:caiman on:arch herd:runs herd:over rings:seen neighbours:lifted'),
  '6-4': names('open:first open:spoon open:crab open:stern open:sea sea:sea:0'),
  '6-6': names('fireflies:called v:seen lit:w1 lit:w2 lit:w3 lit:near lit:far lit:by lit:shore lit:v0a lit:v0b lit:v1a lit:v1b lit:v2a lit:v2b lit:v3a lit:v3b lit:one lit:two lit:h1 lit:h2 lit:a lit:b lit:c lit:g1 lit:g3 lit:g5 lit:boat'),
  '6-7': names('wheel:first wheel:high wheel:cellar wheel:reed tide:ditch:0 tide:cellar:0 tide:reeds:0 tide:pool:2 fireflies:home'),
  '6-8': names('heron:up tide:gray:0'),
  '6-9': names('roof:open:light1 roof:open:nobody roof:open:light3 roof:open:high roof:open:far roof:open:heavy roof:open:backs roof:open:bright roof:open:tree roof:open:swim roof:open:run roof:open:still roof:open:part roof:open:fly roof:open:last roof:noon jackfruit:down bell'),
};
/** all that is set off on this engine now, by name */
export function setOff(e) {
  const out = [...(e.moments ?? [])], w = e.openW, turns = (w?.rows ?? []).filter((r) => r.mud);
  for (const p of e.pieces ?? []) if (p.kind === 'tide') for (const q of p.tides) for (let k = 0; k < q.done; k++) out.push(`sea:${q.row.id}:${k}`);
  (w?.rows ?? []).forEach((r, i) => { if (r.mud && w.front(i) !== undefined) out.push(`mud:${turns.indexOf(r)}`); (r.lights ?? []).forEach((l, k) => { if (w.lit[i][k].r > l.r * 0.6) out.push(`lit:${l.id ?? `${i}.${k}`}`); }); });
  return out;
}
/** the line a walk prints, and what is missing (null: the level has no list yet) */
export function readList(id, seen, list = LIST[id]) {
  if (!list) return { line: `${id} has no list of what must be set off (walklist.mjs). Set off: ${[...seen].join(' ') || 'nothing'}`, missing: null };
  const missing = list.filter((q) => !seen.has(q));
  return { line: `set off ${list.length - missing.length} of ${list.length}: ${list.filter((q) => seen.has(q)).join(' ') || 'nothing'}${missing.length ? `; MISSING: ${missing.join(' ')}` : ''}`, missing };
}
