/**
 * The draw check in parts (REL-52, 12-30; the lead: World 9's and the other guardians come into it, seven of them two fifths more work): gates.yml runs `node tools/perf/drawcheck.mjs --part i/k` on k machines side by side.
 * Every stage of the list is in exactly one part, whatever it weighs: testshards.test.ts asks that of gates.yml's own matrix.
 */
/** the bosses of another make (bossHands.ts), each played twice to its end, measured 12-31 in the slower way up beside an ordinary stage's 26 s in the same run: 7-10 93 s, 8-10 201, 10-10 about 400. Weighed as guardians, 7-10 and 10-10 came into
 *  one half of two, and it would have run into the job's 45 minutes on GitHub: hence three parts */
const LONG = { '7-10': 4, '8-10': 8, '10-10': 15 };
/** what a stage weighs, measured on a free machine (12-30, both ways up side by side): an ordinary one 42 s; a guardian, played round by round to the end (the tenth of a world, and S-1), 137 s, three of them; 3-1's sky 80 s, two */
export const drawWeight = (id) => LONG[id] ?? (/^(\d+-10|S-\d+)$/.test(id) ? 3 : /^\d+-1-sky$/.test(id) ? 2 : 1);
/** part `which` ("i/k") of the list, in the list's own order: the heaviest first, each to the part lightest so far (of equals the first). Throws on what is no part, and on one with nothing in it */
export function drawPart(list, which) {
  const m = /^(\d+)\/(\d+)$/.exec(which ?? ''), i = Number(m?.[1]), k = Number(m?.[2]); if (!m || i < 1 || i > k) throw new Error(`"${which}" is no part: --part i/k`);
  const load = new Array(k).fill(0), of = new Map();
  for (const id of [...new Set(list)].map((q, at) => ({ q, at })).sort((a, b) => drawWeight(b.q) - drawWeight(a.q) || a.at - b.at)) { const to = load.indexOf(Math.min(...load)); of.set(id.q, to); load[to] += drawWeight(id.q); }
  const mine = list.filter((id) => of.get(id) === i - 1); if (!mine.length) throw new Error(`part ${which} of ${list.length} stages is empty`);
  return mine;
}
