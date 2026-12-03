/**
 * The drop table (ENG-DROP-a, 12-03): a single flick DOWN a drop, FLOWN on the real engine (dropFlights.ts), written as data for reach.ts
 * dropArc, which both the builder (pipeline.ts layLocal, a gapPx down a drop) and the judge (verdicts.ts askVerdicts, a single gap down a
 * drop) read, so the two never disagree and the verdict path holds no closed form (ADR-001 s3, verdicts.test.ts).
 *   npx tsx tools/engine/droptable.ts --write     fly both settings and write src/game/gen2/dropArcs.data.ts (about 20-30 minutes a setting)
 *   npx tsx tools/engine/droptable.ts --check     fly again and compare with the data file (exit 1 on any row that differs)
 *   ... --settings easy                           one setting only (--check compares that setting's rows)
 *   ... --settings easy --json e.json             fly one setting into a JSON file (one core each, side by side)
 *   npx tsx tools/engine/droptable.ts --render e.json,n.json    write the data file from those JSON files
 * THE FIGURE: the widest gap a flick lands EVERY TIME (dropFlights.ts: every press from the band's take-off spot to the lip, every phase of
 * the run-up, at 30 AND 25 fps; Normal at help 0) down a drop. It is a step in the drop (the frame grid: the fall crosses a frame), so a row
 * (from, to] holds the least figure over EVERY whole drop from `from` to `to`, both ends (a drop between two whole px flies as one of its
 * neighbours), and `at`, the drop it was least at. `level`: the same over 0..20 px, the level row the band sits under.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Difficulty } from '../../src/game/difficulty.ts';
import { helpZeroStage, widestEvery } from './dropFlights.ts';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const DATA_FILE = 'src/game/gen2/dropArcs.data.ts';
/** the level row's top (a landing within 20 px of the take-off is a level gap: verdicts.ts classify's own 20) and each drop row's height */
export const LEVEL_TOP = 20;
export const ROW = 20;
/** the deepest row: a down tower's sight (tower.ts TOWER.see, 300 px) */
export const DEEPEST = 300;

export interface Row { from: number; to: number; at: number; flick: number }
export interface Table { level: Row; rows: Row[] }

/** the least widest-every-time figure over every whole drop in [from, to] */
export function flyRow(setting: Difficulty, from: number, to: number, log?: (s: string) => void): Row {
  let best: Row | undefined;
  for (let d = from; d <= to; d++) {
    const w = widestEvery(setting, d);
    log?.(`${setting} drop ${d}: ${w}`);
    if (!best || w < best.flick) best = { from, to, at: d, flick: w };
  }
  return best!;
}

export function flyTable(setting: Difficulty, log?: (s: string) => void): Table {
  const level = flyRow(setting, 0, LEVEL_TOP, log);
  const rows: Row[] = [];
  for (let a = LEVEL_TOP; a < DEEPEST; a += ROW) rows.push(flyRow(setting, a, a + ROW, log));
  return { level, rows };
}

const fmt = (r: Row) => `{ from: ${r.from}, to: ${r.to}, at: ${r.at}, flick: ${r.flick} }`;
function render(t: Record<Difficulty, Table>): string {
  const side = (s: Difficulty) => `  ${s}: {\n    level: ${fmt(t[s].level)},\n    rows: [\n${t[s].rows.map((r) => `      ${fmt(r)},`).join('\n')}\n    ],\n  },`;
  return `/**
 * dropArcs.data: a single flick DOWN a drop, FLOWN on the real engine (ENG-DROP-a). Written by \`npx tsx tools/engine/droptable.ts --write\`,
 * never by hand; dropArcs.test.ts flies each row's least drop again. Normal flown on ${helpZeroStage()} (the first stage with no early-stage
 * help); Easy keeps the first stage's help on every stage. A row (from, to]: \`flick\`, the widest gap (px, lip to lip) a flick lands EVERY
 * TIME (every press from the band's take-off spot to the lip, at 30 and 25 fps) at its least over every whole drop from \`from\` to \`to\`
 * px, and \`at\`, the drop it was least at. \`level\`: the same over 0..20 px.
 */
import type { Difficulty } from '../difficulty.ts';

export interface DropRow { from: number; to: number; at: number; flick: number }

export const DROP_FLOWN: Readonly<Record<Difficulty, { level: DropRow; rows: readonly DropRow[] }>> = {
${side('easy')}
${side('normal')}
};
`;
}

const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isMain) {
  const settings = (arg('--settings')?.split(',') ?? ['easy', 'normal']) as Difficulty[];
  const log = (s: string) => process.stderr.write(s + '\n');
  if (arg('--json')) {
    // (one setting's run on its own core: its table as JSON, merged by --render)
    const t: Partial<Record<Difficulty, Table>> = {};
    for (const s of settings) t[s] = flyTable(s, log);
    fs.writeFileSync(arg('--json')!, JSON.stringify(t) + '\n');
    console.log(`droptable: flew ${settings.join(', ')} into ${arg('--json')}`);
  } else if (arg('--render')) {
    const t = Object.assign({}, ...arg('--render')!.split(',').map((f) => JSON.parse(fs.readFileSync(f, 'utf8')))) as Record<Difficulty, Table>;
    if (!t.easy || !t.normal) throw new Error('droptable --render: need both settings');
    fs.writeFileSync(path.join(ROOT, DATA_FILE), render(t));
    console.log(`droptable: wrote ${DATA_FILE} from ${arg('--render')}`);
  } else if (process.argv.includes('--write')) {
    const t = {} as Record<Difficulty, Table>;
    for (const s of ['easy', 'normal'] as const) t[s] = settings.includes(s) ? flyTable(s, log) : (await import(path.join(ROOT, DATA_FILE))).DROP_FLOWN[s];
    fs.writeFileSync(path.join(ROOT, DATA_FILE), render(t));
    console.log(`droptable: wrote ${DATA_FILE} (${settings.join(', ')} flown)`);
  } else if (process.argv.includes('--check')) {
    const was = (await import(path.join(ROOT, DATA_FILE))).DROP_FLOWN as Record<Difficulty, Table>;
    let bad = 0;
    for (const s of settings) {
      const now = flyTable(s, log);
      for (const [i, r] of [now.level, ...now.rows].entries()) {
        const w = [was[s].level, ...was[s].rows][i];
        const same = w && fmt(w) === fmt(r);
        if (!same) bad++;
        console.log(`${same ? 'same' : 'DIFF'} ${s} ${fmt(r)}${same ? '' : ` (file: ${w ? fmt(w) : 'none'})`}`);
      }
    }
    console.log(`droptable --check: ${bad ? 'FAIL' : 'PASS'}, ${bad} row(s) differ`);
    process.exit(bad ? 1 : 0);
  } else console.log('usage: droptable.ts --write | --check [--settings easy,normal]');
}
