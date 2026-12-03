/**
 * The merge guard (R-165.687, the lead 12-03, ENG-PERCH-e step 2): `python3 tools/art/catalog_master.py --merge` rebuilds
 * reference/art/CATALOG-MASTER.csv from its parts (A: catalog-cut.csv, B1-B4: catalog-game-B<n>.csv). The lead's picks live only in
 * the master: each perch row's `meets` (how its frame meets its climb) and the pokey_scale of a row whose scale_basis starts "lead's
 * pick" (W9's 4.27 among them). A re-merge must CARRY both, never drop the column nor recompute a picked scale, or the next merge undoes
 * the pick and --emit ships the old sizes. Read by BEHAVIOUR: a scratch root holds the tool, the hero sprite it reads Pokey's height from,
 * and parts made of the real master's perch rows (each row in the part its `part` cell names); the master there is those rows as they
 * stand. After --merge, every such row's meets and every picked row's pokey_scale, scale_ok and scale_basis are the same, byte for byte.
 * RED on 5bf012428's tool (meets dropped, W9 back to its painter's 1.80), GREEN on the fix.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..', '..', '..');

/** RFC 4180 rows (quoted cells may hold commas, quotes and line breaks) */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
const cellOut = (s: string) => (/[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
const toCsv = (rows: string[][]) => rows.map((r) => r.map(cellOut).join(',')).join('\r\n') + '\r\n';
const byId = (rows: string[][]) => {
  const [head, ...body] = rows;
  return { head, rows: new Map(body.filter((r) => r.length > 1).map((r) => [r[0], Object.fromEntries(head.map((h, i) => [h, r[i] ?? '']))])) };
};

test("--merge carries the lead's picks: every perch row's meets and a picked pokey_scale survive a re-merge byte for byte", () => {
  const master = byId(parseCsv(readFileSync(join(ROOT, 'reference/art/CATALOG-MASTER.csv'), 'utf8')));
  assert.ok(master.head.includes('meets'), 'the master has no meets column to guard');
  const kept = [...master.rows.values()].filter((r) => (r.meets ?? '').trim());
  const picked = [...master.rows.values()].filter((r) => (r.scale_basis ?? '').startsWith("lead's pick"));
  assert.ok(kept.length >= 9, `the master's meets rows: ${kept.length} (the perch rows, 9 on 81b743465)`);
  assert.ok(picked.some((r) => r.id === 'game/kits/w9#perch' && r.pokey_scale === '4.27'), "W9's picked 4.27 is not in the master to guard");
  const fixture = [...new Map([...kept, ...picked].map((r) => [r.id, r])).values()];
  const dir = mkdtempSync(join(tmpdir(), 'catmerge-'));
  try {
    mkdirSync(join(dir, 'tools/art'), { recursive: true });
    mkdirSync(join(dir, 'reference/art'), { recursive: true });
    mkdirSync(join(dir, 'src/game'), { recursive: true });
    mkdirSync(join(dir, 'src/assets'), { recursive: true });
    copyFileSync(join(ROOT, 'tools/art/catalog_master.py'), join(dir, 'tools/art/catalog_master.py'));
    copyFileSync(join(ROOT, 'src/game/heroSprite.ts'), join(dir, 'src/game/heroSprite.ts'));
    // the parts: each fixture row in the part its master row came from, with the parts' own columns (the master's first ones, up to `part`)
    const partCols = master.head.slice(0, master.head.indexOf('part'));
    const parts: Record<string, string> = { A: 'catalog-cut.csv', B1: 'catalog-game-B1.csv', B2: 'catalog-game-B2.csv', B3: 'catalog-game-B3.csv', B4: 'catalog-game-B4.csv' };
    for (const [p, file] of Object.entries(parts)) {
      writeFileSync(join(dir, 'reference/art', file), toCsv([partCols, ...fixture.filter((r) => r.part === p).map((r) => partCols.map((c) => r[c] ?? ''))]));
    }
    assert.ok(fixture.every((r) => r.part in parts), `a fixture row from an unknown part: ${fixture.map((r) => r.part).join(' ')}`);
    // the master there: the fixture rows as they stand now
    writeFileSync(join(dir, 'reference/art/CATALOG-MASTER.csv'), toCsv([master.head, ...fixture.map((r) => master.head.map((c) => r[c] ?? ''))]));
    const run = spawnSync('python3', [join(dir, 'tools/art/catalog_master.py'), '--merge'], { cwd: dir, encoding: 'utf8' });
    assert.ok(/master rows \d+/.test(run.stdout ?? ''), `the merge did not finish (exit ${run.status}):\n${run.stdout}\n${run.stderr}`);
    const after = byId(parseCsv(readFileSync(join(dir, 'reference/art/CATALOG-MASTER.csv'), 'utf8')));
    assert.equal(after.rows.size, fixture.length, 'the merge wrote a different set of rows than its parts hold');
    const lost: string[] = [];
    if (!after.head.includes('meets')) lost.push('the merged master has no meets column');
    const cell = (id: string, k: string) => (!after.rows.has(id) ? '(no row)' : after.head.includes(k) ? after.rows.get(id)![k] : '(no cell)');
    for (const r of kept) if (cell(r.id, 'meets') !== r.meets) lost.push(`${r.id}: meets "${r.meets}" -> "${cell(r.id, 'meets')}"`);
    for (const r of picked) {
      for (const k of ['pokey_scale', 'scale_ok', 'scale_basis']) {
        const now = cell(r.id, k);
        if (now !== r[k]) lost.push(`${r.id}: ${k} "${r[k]}" -> "${now}" (a picked scale recomputed)`);
      }
    }
    assert.deepEqual(lost, [], `${lost.length} of the lead's picks lost by a re-merge:\n${lost.join('\n')}`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
