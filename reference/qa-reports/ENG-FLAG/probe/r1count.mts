// ENG-FLAG-b: KIT-W3a's probe/r1.mts with EVERY error counted by family (r1.mts prints only errs.slice(0, 4), and 4 'pool short'
// errors hide a flags line), and every flags error printed. FAMILIES=1 prints the family counts per roll.
// KIT-W3a box m: R1 EARLY WARNING. 3-1's WHOLE node string (3-1.md, the CODE below; config as probe/thorns.mts) through the real pipeline:
// buildGen2Stage on each seed (the raw roll: errors by name, every node asked vs laid) AND provenGen2Stage (the seed walk as it ships:
// which seed it played). DEFAULT: the REAL row, libstage buildStage('3-1') (as widths.mts: the R1 roll); PROBE_CFG=1: thorns.mts's
// section list (its own pool-short errors, box j). A refusal prints its first errors. Usage: SEEDS=1,..,8 npx tsx reference/qa-reports/KIT-W3a/probe/r1.mts
import { validateStage } from '../../../../src/game/levelCheck.ts';
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildGen2Stage, provenGen2Stage } from '../../../../src/game/gen2/pipeline.ts';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { LISTED } from '../../../../src/game/gen2/listed.ts';
import { parseCode } from '../../../../src/game/gen2/nodeCode.ts';
import { TYPE_OF_LETTER } from '../../../../src/game/gen2/nodeAsks.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import * as W3 from '../../../../src/game/gen2/worlds/w3.ts';
const { W3_DOWN_TOWER, w3Arrive31, w3Drops, w3Ledge, w3Walk } = W3;
const DRAFT = '3-1', CODE = 'A Tg1 D_ Pf1< Xg1> R Dc1_ Wf1> R Pb1< Cg1> R Sf1_< E', CAP = 20;
const ALL = ['teach', 'practise', 'test', 'combine', 'twist', 'signature', 'descent', 'climb', 'flow'];
if (readied !== DRAFT) readyDraft(DRAFT);
const k = LISTED[DRAFT].kit();
const deal: Record<string, number> = {};
for (const t of parseCode(CODE)) { const ty = t.content ? TYPE_OF_LETTER[t.content] : undefined; if (ty) deal[ty] = (deal[ty] ?? 0) + 1; }
const st31 = (W3 as Record<string, unknown>).w3StillDark31;
if (process.env.ST31 && !st31) throw new Error('ST31=1 but w3.ts exports no w3StillDark31');
const tower = process.env.ST31 ? W3_DOWN_TOWER.map((t) => (t.id === 'w3-still-dark' ? st31 : t)) : W3_DOWN_TOWER;
const sections = [
  w3Arrive31,
  { ...w3Ledge, id: 'w3t-rest', jobs: ['rest'], content: 'structural', phases: ['rest'], maxPerStage: CAP },
  { ...w3Ledge, id: 'w3t-exit', jobs: ['exit'], content: 'structural', phases: ['goal'] },
  { ...w3Drops, id: 'w3t-drops', jobs: ALL, content: 'ground', maxPerStage: CAP },
  { ...w3Walk, id: 'w3t-walk', jobs: ALL, content: 'floating', maxPerStage: CAP },
  ...tower,
];
const config = generateAllLevels().find((c) => c.id === DRAFT && !c.secret)!;
const archetype = ((config as unknown as { objective?: { type?: string } }).objective?.type ?? 'sprint');
const kit = { ...k, manifest: { ...k.manifest, sections, required: {}, graphs: { list: [{ id: 'w3t-3-1', archetype, code: CODE }], briefs: { [DRAFT]: { ends: 'quiet', trend: 'level', branching: 'none', teaches: ['still'], deal, dealExact: true } }, maxPerStage: CAP } } };
const asked = CODE.split(' ');
let refused = 0, rolls = 0, short = 0, flagRolls = 0;
const fam: Record<string, number> = {}, famRolls: Record<string, number> = {};
const family = (e: string) => { const m = /^(levelCheck: )?(pool short|[^:(]{1,48})/.exec(e); return ((m?.[1] ? 'levelCheck ' : '') + (m?.[2] ?? e)).trim(); };
for (const seed of (process.env.SEEDS ?? '1,2,3,4,5,6,7,8').split(',').map(Number)) for (const d of ['normal', 'easy'] as const) {
  rolls++;
  let st: any;
  try { st = process.env.PROBE_CFG ? buildGen2Stage({ config, kit: kit as never, seed, difficulty: d }) : buildStage(DRAFT, seed, d); } catch (e) { refused++; console.log(`R1 ${d} ${seed}: THREW ${(e as Error).message.slice(0, 240)}`); continue; }
  const errs = [...(st.gen2.errors ?? [])];
  for (const e of validateStage(st).errors) if (!errs.includes(e)) errs.push(`levelCheck: ${e}`);
  const laid = String(st.gen2.codeString ?? '').split(' ');
  // a beat is laid as asked when its job letter matches, and its content letter and tempo digit wherever the ask names them (the
  // direction and drop marks < > _ ^ are the lay's own)
  const tok = (t = '') => { const m = /^([A-Z])([a-z]?)([12]?)/.exec(t); return m ? { j: m[1], c: m[2], n: m[3] } : { j: '', c: '', n: '' }; };
  const same = (a: string, b?: string) => { const x = tok(a), y = tok(b); return x.j === y.j && (!x.c || x.c === y.c) && (!x.n || x.n === y.n); };
  const miss = asked.map((t, i) => (same(t, laid[i]) ? '' : `n${i} ${t}->${laid[i] ?? '-'}`)).filter(Boolean);
  if (miss.length) short++;
  let walk = '';
  if (process.env.WALK) try { const pv: any = provenGen2Stage({ config, kit: kit as never, seed, difficulty: d }); walk = pv.gen2.proven ? `walk asked ${pv.gen2.proven.asked} used ${pv.gen2.proven.used}` : 'walk as asked'; } catch (e) { walk = `walk THREW ${(e as Error).message.slice(0, 120)}`; }
  if (errs.length) refused++;
  const fr: Record<string, number> = {};
  for (const e of errs) { const f = family(e); fr[f] = (fr[f] ?? 0) + 1; fam[f] = (fam[f] ?? 0) + 1; }
  for (const f of Object.keys(fr)) famRolls[f] = (famRolls[f] ?? 0) + 1;
  const fl = errs.filter((e) => /flag/i.test(e));
  if (fl.length) flagRolls++;
  console.log(`R1F ${d} ${seed}: errors ${errs.length} flags ${fl.length} families ${JSON.stringify(fr)}${fl.length ? '\n    ' + fl.join('\n    ') : ''}`);
  console.log(`R1 ${d} ${seed}: ${errs.length ? 'REFUSED' : 'clean'} beats ${asked.length - miss.length}/${asked.length}${miss.length ? ' [' + miss.join('; ') + ']' : ''} codeErrors ${(st.gen2.codeErrors ?? []).length} ${walk} laid=${st.gen2.codeString}${errs.length ? '\n    ' + errs.slice(0, 4).join('\n    ') : ''}`);
}
console.log(`R1F FAMILIES (errors / rolls): ${Object.keys(fam).map((f) => `${f} ${fam[f]}/${famRolls[f]}`).join('; ')}`);
console.log(`R1F FLAGS: ${flagRolls} of ${rolls} rolls carry a flag error`);
console.log(`R1 COUNTS: ${rolls} rolls, ${rolls - refused} clean, ${refused} refused, ${rolls - short}/${rolls} with every beat laid as asked`);
