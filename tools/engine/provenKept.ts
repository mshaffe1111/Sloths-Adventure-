// The proven lists' stamp and records (src/game/gen2/seedList.ts GEN_STAMP, kept.ts): a rolled stage whose list is written under the very
// generator the game is built from starts without its check. Any change to the generator or a kit (Dot's tips are laid with a stage, so her
// words too) makes the lists stale: the stages then start the slow way and CI is red until this is run. Once a release, by whoever makes
// the join, at the end, like the picture lists. The layouts, their order and their plans are never touched.
//   npx tsx tools/engine/provenKept.ts               are the lists' stamps the generator's own? seconds; exit 1 if not
//   npx tsx tools/engine/provenKept.ts --write [ids] write every list's records and stamp anew, each seed proved on both settings (the
//                                                    long way's stage and the short way's alike in every part), on every core
//   npx tsx tools/engine/provenKept.ts --check [ids] the same proof of the lists as they are; nothing written
import '../../src/game/headlessDom.ts';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PROVEN_INDEX } from '../../src/game/gen2/provenIndex.ts';
import { loadSeedList, provenList, provenSeeds, type PackedList } from '../../src/game/gen2/seedList.ts';
import { genStamp } from './genStamp.mjs';
import { keptSeed, stampBreach } from './keptCheck.ts';
import { writeSeedList } from './seedlistFile.ts';

const args = process.argv.slice(2), write = args.includes('--write'), deep = write || args.includes('--check');
type Kepts = NonNullable<PackedList['kept']>;

// (one worker's share: `--share id from step file`)
const at = args.indexOf('--share');
if (at >= 0) {
  const [id, from, step, file] = args.slice(at + 1);
  await loadSeedList(id);
  const L = provenList(id)!, out: Array<{ i: number; kept: Kepts[number]; bad: string[] }> = [];
  for (let i = Number(from); i < L.seeds.length; i += Number(step)) out.push({ i, ...keptSeed(id, L.seeds[i], write ? undefined : L.kept?.[i] ?? undefined) });
  fs.writeFileSync(file, JSON.stringify(out));
  process.exit(0);
}

const named = args.filter((a) => !a.startsWith('--'));
for (const id of named) if (!PROVEN_INDEX[id]) { console.error(`provenKept: ${id} has no list`); process.exit(2); }
const ids = named.length ? named : Object.keys(PROVEN_INDEX), stamp = genStamp(), bad: string[] = [];
for (const id of ids) await loadSeedList(id);
if (!write) for (const id of ids) { const b = stampBreach(id, stamp); if (b) bad.push(b); }
if (deep) {
  const cores = Math.max(1, os.availableParallelism()), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kept-'));
  // (each list dealt over the cores: neighbours in a list cost alike, and the slow lists are few)
  const jobs = ids.flatMap((id) => Array.from({ length: cores }, (_, k) => ({ id, k, file: path.join(dir, `${id}.${k}.json`) }))), todo = [...jobs], took = new Map<string, number>();
  await Promise.all(Array.from({ length: cores }, async () => {
    for (let j = todo.shift(); j; j = todo.shift()) {
      const t = Date.now(), job = j;
      const code = await new Promise((done) => spawn('npx', ['tsx', fileURLToPath(import.meta.url), ...(write ? ['--write'] : ['--check']), '--share', job.id, String(job.k), String(cores), job.file], { stdio: ['ignore', 'inherit', 'inherit'] }).on('exit', done));
      if (code !== 0) bad.push(`${job.id}: a share of its seeds could not be built (exit ${code})`);
      took.set(job.id, (took.get(job.id) ?? 0) + Date.now() - t);
    }
  }));
  for (const id of ids) {
    const got = jobs.filter((j) => j.id === id && fs.existsSync(j.file)).flatMap((j) => JSON.parse(fs.readFileSync(j.file, 'utf8')) as Array<{ i: number; kept: Kepts[number]; bad: string[] }>).sort((a, b) => a.i - b.i);
    const n = provenSeeds(id).length, wrong = got.flatMap((g) => g.bad), kept = got.map((g) => g.kept);
    if (got.length !== n) wrong.push(`${id}: ${got.length} of its ${n} seeds answered`);
    bad.push(...wrong);
    let bytes = '';
    // (a list with anything wrong is not written: it stays stale, slow and safe)
    if (write && !wrong.length) { const { stamp: _, kept: __, ...rest } = provenList(id)!; bytes = `, ${writeSeedList(id, { ...rest, stamp, kept })} bytes`; }
    console.log(`${id}: ${n} seeds, both settings, ${wrong.length ? `${wrong.length} WRONG` : 'the short way and the long way alike in every part'}; ${kept.filter((k) => !k).length} cannot be kept and go the long way${bytes} (${((took.get(id) ?? 0) / 1000).toFixed(0)} s of work)`);
  }
  fs.rmSync(dir, { recursive: true, force: true });
}
console.log(bad.length ? `provenKept: FAIL (generator ${stamp})\n  ${bad.slice(0, 30).join('\n  ')}` : `provenKept: PASS (${ids.length} lists under generator ${stamp})`);
process.exit(bad.length ? 1 : 0);
