// (copied from t-kit-w3a reference/qa-reports/KIT-W3a/probe/r1n.mts; only the stage id line changed) KIT-W3a box n: R1 on the REAL row ONLY (level.md rule 23): libstage buildStage('3-1') under GEN2_DRAFT=3-1, the draft row's own kit
// ('w3-31', w3.ts kitLib31), its asked string read from that kit (ARC_31), never a probe list. Per roll: gen2.errors and levelCheck's
// validateStage errors (not only throws: box m's proposed rule), each beat asked vs laid, and the reds counted by kind: FLAGS
// (towerFlagBreaches' 'flag' words, the engine lane ENG-FLAG) apart from every other refusal. Usage: SEEDS=1,..,8 npx tsx <this>
import { validateStage } from '../../../../src/game/levelCheck.ts';
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { LISTED } from '../../../../src/game/gen2/listed.ts';
import { draftRow } from '../../../../src/game/gen2/worlds/stageTable.ts';
/** ENG-MAIN31-a: KIT-W3a's r1n.mts (t-kit-w3a) on the ENGINE line, where 3-1's draft row is DRAFT_TABLE '3-1' (kit 'w3', no STAGE_31) */
const STAGE_31 = '3-1';
const DRAFT = STAGE_31;
if (readied !== DRAFT) readyDraft(DRAFT);
const row = draftRow(DRAFT)!, kit = LISTED[DRAFT].kit();
const g = kit.manifest.graphs?.list ?? [];
const CODE = g[0]?.code ?? '';
console.log(`R1n: the REAL row, DRAFT_TABLE '${DRAFT}' kit '${row.kit}' travel '${row.travel}'; its graphs: ${g.map((x) => x.id + '=' + x.code).join(' | ') || 'NONE'}`);
const asked = CODE.split(' ').filter(Boolean);
const tok = (t = '') => { const m = /^([A-Z])([a-z]?)([12]?)/.exec(t); return m ? { j: m[1], c: m[2], n: m[3] } : { j: '', c: '', n: '' }; };
// (box x, the n9 trace: the move digit on a BOUNCE is written only for the double. pipeline.ts:1114 realisedCode writes no digit on a
// bounce with no double (its doc :1098-1100, NODES.md §8.1 examples 'Tb', 'F[..|Pb]'), so an asked 'b1' is laid as 'b' and the ask
// is served (askServes' move filter admits only no-double sections; boxx/n9.txt: 15/15 rolls laid a no-double bounce there). A laid
// '2' is still a miss, and an absent digit on any other content still misses an asked '1' (the PLANTS below, checked at start).)
const moveOf = (t: { c: string; n: string }) => t.n || (t.c === 'b' ? '1' : '');
const same = (a: string, b?: string) => { const x = tok(a), y = tok(b); return x.j === y.j && (!x.c || x.c === y.c) && (!x.n || x.n === moveOf(y)); };
for (const [a, b, want] of [['Pb1<', 'Pb<', true], ['Pb1<', 'Pb_<', true], ['Pb1<', 'Pb2<', false], ['Pg1<', 'Pg<', false], ['Pf1<', 'Pf<', false], ['Pb2<', 'Pb<', false], ['Pb<', 'Pb2<', true]] as const)
  if (same(a, b) !== want) throw new Error(`R1n comparator PLANT: same('${a}', '${b}') should be ${want}`);
let rolls = 0, clean = 0, flagOnly = 0, other = 0, thrown = 0, allBeats = 0;
const kinds = new Map<string, number>();
/** each refusal's FAMILY (one count a roll, the lead's table): the error with its numbers and node ids blanked */
const fam = (e: string) => (/flag/i.test(e) ? 'FLAGS' : e.replace(/^levelCheck: /, 'levelCheck: ').replace(/slot \d+/, 'slot #').replace(/\bn\d+\b/g, 'n#').replace(/"[^"]*"/g, '"T"').replace(/\d+/g, '#')).slice(0, 110);
const perRoll = new Map<string, number>();
for (const seed of (process.env.SEEDS ?? '1,2,3,4,5,6,7,8').split(',').map(Number)) for (const d of ['normal', 'easy'] as const) {
  rolls++;
  let st: any;
  try { st = buildStage(DRAFT, seed, d); } catch (e) { thrown++; console.log(`R1n ${d} ${seed}: THREW ${(e as Error).message.slice(0, 300)}`); continue; }
  const errs: string[] = [...(st.gen2.errors ?? [])];
  for (const e of validateStage(st).errors) if (!errs.includes(e)) errs.push(`levelCheck: ${e}`);
  const laid = String(st.gen2.codeString ?? '').split(' ').filter(Boolean);
  const miss = asked.map((t, i) => (same(t, laid[i]) ? '' : `n${i} ${t}->${laid[i] ?? '-'}`)).filter(Boolean);
  if (!miss.length && laid.length === asked.length) allBeats++;
  const flags = errs.filter((e) => /flag/i.test(e)), rest = errs.filter((e) => !/flag/i.test(e));
  for (const e of rest) { const key = e.replace(/[0-9]+(\.[0-9]+)?/g, '#').slice(0, 90); kinds.set(key, (kinds.get(key) ?? 0) + 1); }
  for (const f of new Set(errs.map(fam))) perRoll.set(f, (perRoll.get(f) ?? 0) + 1);
  if (!errs.length) clean++; else if (!rest.length) flagOnly++; else other++;
  console.log(`R1n ${d} ${seed}: ${errs.length ? (rest.length ? 'REFUSED(other)' : 'REFUSED(flags only)') : 'clean'} beats ${asked.length - miss.length}/${asked.length}${miss.length ? ' [' + miss.join('; ') + ']' : ''} codeErrors ${(st.gen2.codeErrors ?? []).length} flags ${flags.length} other ${rest.length}\n    laid=${st.gen2.codeString}${errs.length ? '\n    ' + errs.slice(0, 5).map((e) => e.slice(0, 260)).join('\n    ') : ''}`);
}
console.log(`R1n COUNTS: ${rolls} rolls on the real row: ${clean} clean, ${flagOnly} refused on FLAGS ONLY, ${other} refused on something else, ${thrown} threw; ${allBeats}/${rolls} lay every asked beat`);
console.log(`R1n FAMILIES (rolls of ${rolls} carrying each):`);
for (const [k, n] of [...perRoll].sort((a, b) => b[1] - a[1])) console.log(`  ${n}/${rolls} ${k}`);
for (const [k, n] of [...kinds].sort((a, b) => b[1] - a[1])) console.log(`  other-kind x${n}: ${k}`);
