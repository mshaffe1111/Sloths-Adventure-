// KIT-W3b box 4 (copied from KIT-W3a's probe/r1n.mts, its STAGE_31 -> STAGE_32): R1 on the REAL row ONLY (level.md rule 23): libstage buildStage('3-1') under GEN2_DRAFT=3-1, the draft row's own kit
// ('w3-32', w3.ts kitLib32), its asked string read from that kit (ARC_32), never a probe list. Per roll: gen2.errors and levelCheck's
// validateStage errors (not only throws: box m's proposed rule), each beat asked vs laid, and the reds counted by kind: FLAGS
// (towerFlagBreaches' 'flag' words, the engine lane ENG-FLAG) apart from every other refusal. Usage: SEEDS=1,..,8 npx tsx <this>
import { validateStage } from '../../../../src/game/levelCheck.ts';
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { LISTED } from '../../../../src/game/gen2/listed.ts';
import { draftRow } from '../../../../src/game/gen2/worlds/stageTable.ts';
import { STAGE_32 } from '../../../../src/game/gen2/worlds/w3.ts';
import { FILL_LETTER } from '../../../../src/game/gen2/nodeAsks.ts';
const DRAFT = STAGE_32;
if (readied !== DRAFT) readyDraft(DRAFT);
const row = draftRow(DRAFT)!, kit = LISTED[DRAFT].kit();
const g = kit.manifest.graphs?.list ?? [];
const CODE = g[0]?.code ?? '';
console.log(`R1n: the REAL row, DRAFT_TABLE '${DRAFT}' kit '${row.kit}' travel '${row.travel}'; its graphs: ${g.map((x) => x.id + '=' + x.code).join(' | ') || 'NONE'}`);
const asked = CODE.split(' ').filter(Boolean);
const tok = (t = '') => { const m = /^([A-Z])([a-z]?)([12]?)/.exec(t); return m ? { j: m[1], c: m[2], n: m[3] } : { j: '', c: '', n: '' }; };
// (box 8: a FILL letter (nodeAsks.ts FILL_LETTER: m a hide, l a lure) is laid by the node's fills, never by its section's type, so the
// realised code carries the section's type there (W 'm' laid on a climb reads 'Wc'); the pipeline's own ask judges it (nodeAsks.ts:176-178:
// 'no hide laid' in gen2.errors, a refusal counted below), so the beat match reads its job and count only)
const same = (a: string, b?: string) => { const x = tok(a), y = tok(b); return x.j === y.j && (!x.c || x.c === y.c || !!FILL_LETTER[x.c]) && (!x.n || x.n === y.n); };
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
