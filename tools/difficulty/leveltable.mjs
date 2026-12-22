// THE NINE LEVELS SIDE BY SIDE (the lead, 12-22): what each World 5 lane's newest head costs, beside HARDER.txt's targets.
//   node tools/difficulty/leveltable.mjs --dir <a scratch folder> [--levels 5-1,5-4] [--seeds 1-12] [--patch a.patch,b.patch] [--at 5-4=<commit>] [--out table.md]
// Each level is checked out (src and tools) from origin/t-direct-NN into a work tree of its own under --dir (kept, so the next table is quick), this
// tree's levelcost.ts is put in it, and any --patch (a fix to the bots not joined yet) laid on if it still applies. A lane whose level is not
// in registry.ts yet is named and not measured: there the old rolled stage would run. Read-only for every branch: nothing is pushed.
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const dir = arg('--dir'), seeds = arg('--seeds', '1-12'), levels = arg('--levels', '5-1,5-2,5-3,5-4,5-5,5-6,5-7,5-8,5-9').split(',');
if (!dir) throw new Error('--dir <a scratch folder>');
const list = (v) => v.split(',').filter(Boolean).map((p) => path.resolve(p));
// (`--patch-new c.patch,d.patch`: a newer join's own cut of the same fixes, tried first on every head)
const bots = arg('--bots-are', '');
const at = Object.fromEntries(arg('--at', '').split(',').filter(Boolean).map((p) => p.split('=')));
const root = process.cwd(), git = (cwd, ...a) => execFileSync('git', a, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const rows = [], notes = [];
fs.mkdirSync(dir, { recursive: true });
for (const lv of levels) {
  const n = lv.replace('-', ''), wt = path.resolve(dir, `lane${n}`);
  git(root, 'fetch', '-q', 'origin', `t-direct-${n}`);
  const head = at[lv] ?? git(root, 'rev-parse', 'FETCH_HEAD');
  // (the game and the tools only: a whole tree is 5 GB of old stills)
  if (!fs.existsSync(wt)) { git(root, 'worktree', 'add', '-q', '--no-checkout', '--detach', wt, head); git(wt, 'sparse-checkout', 'set', 'src', 'tools'); }
  git(wt, 'reset', '-q', '--hard'); git(wt, 'checkout', '-q', '-f', '--detach', head);
  // (what the last table's patches added)
  git(wt, 'clean', '-fdq', 'src', 'tools');
  if (!fs.existsSync(path.join(wt, 'node_modules'))) fs.symlinkSync(path.join(root, 'node_modules'), path.join(wt, 'node_modules'));
  const reg = fs.readFileSync(path.join(wt, 'src/game/direct/registry.ts'), 'utf8');
  // (a level that marks its own way is measured before it is registered: levelcost.ts ownWay)
  const lf = path.join(wt, `src/game/direct/level${n}.ts`), own = fs.existsSync(lf) && /way:/.test(fs.readFileSync(lf, 'utf8')) && /export function build\d+/.test(fs.readFileSync(lf, 'utf8'));
  if (!reg.includes(`level${n}.ts`) && !own) { rows.push({ stage: lv, head, none: true }); continue; }
  // (each patch by a three-way merge, in the order given; `name.5-6.patch` beside `name.patch` is that patch merged by hand for that lane, an
  //  empty one means it is inside the one before. One that does not go on is left out whole, and the table says so)
  const lay = (p) => fs.statSync(p).size === 0 || (spawnSync('git', ['apply', '--3way', p], { cwd: wt }).status === 0 && !spawnSync('git', ['diff', '--name-only', '--diff-filter=U'], { cwd: wt, encoding: 'utf8' }).stdout.trim());
  const clear = () => { git(wt, 'reset', '-q', '--hard', head); git(wt, 'clean', '-fdq', 'src', 'tools'); };
  /** lays a set on; the names of those that would not go */
  const layAll = (set) => {
    const on = [], off = [];
    clear();
    for (const base of set) {
      if (/moon/.test(base) && !fs.existsSync(path.join(wt, 'src/game/w5Moon.ts'))) continue;
      const hand = base.replace(/\.patch$/, `.${lv}.patch`), p = fs.existsSync(hand) ? hand : base;
      // (inside this head already: nothing to lay)
      if (fs.statSync(p).size && spawnSync('git', ['apply', '-R', '--check', p], { cwd: wt }).status === 0) continue;
      if (lay(p)) { on.push(p); git(wt, 'add', '-A', 'src', 'tools'); } else { off.push(path.basename(p)); clear(); for (const q of on) { lay(q); git(wt, 'add', '-A', 'src', 'tools'); } }
    }
    return off;
  };
  // (the newer cut first; the older one only where the newer does not go on whole and the older does better)
  // (a head with J5 in it has the eye and the rest inside: only what came after, `--patch-j5`)
  const j5 = fs.existsSync(path.join(wt, 'tools/inspect/timingEye.ts'));
  // (and one with laidWays.ts in it, J6 on, has those too: only `--patch-j6`)
  const j6 = fs.existsSync(path.join(wt, 'tools/inspect/laidWays.ts'));
  const sets = (j6 ? [list(arg('--patch-j6', ''))] : j5 ? [list(arg('--patch-j5', ''))] : [list(arg('--patch-new', '')), list(arg('--patch', ''))]).filter((q) => q.length);
  const offs = sets.map((q) => (layAll(q))), best = offs.findIndex((q) => q.length === Math.min(...offs.map((o) => o.length)));
  if (sets.length) for (const n of layAll(sets[best])) notes.push(`- ${lv}: ${n} does not go on this head: measured without it`);
  // (said out loud: without this the bots open the leaf over the webs, and every number is theirs, not the level's. 5-4 at bee193ca9 read kid 4, adult 6; cured, 2 and 0.5)
  if (!fs.existsSync(path.join(wt, 'tools/inspect/laidWays.ts'))) notes.push(`- ${lv}: !! THE LEAF CURE IS NOT IN THIS TREE (the head has no J5): do not trust this row`);
  fs.copyFileSync(path.join(root, 'tools/difficulty/levelcost.ts'), path.join(wt, 'tools/difficulty/levelcost.ts'));
  const f = path.join(wt, 'row.tmp.jsonl'), t0 = Date.now();
  /** one run of levelcost there; its rows, or what broke */
  const cost = (input, more, name) => {
    fs.rmSync(f, { force: true });
    const run = spawnSync(process.execPath, ['--import', 'tsx', 'tools/difficulty/levelcost.ts', lv, '--seeds', seeds, '--input', input, '--row', f, ...more], { cwd: wt, encoding: 'utf8', maxBuffer: 1 << 26 });
    fs.writeFileSync(path.resolve(dir, name), `${head}\n${run.stdout}${run.stderr}\nEXIT ${run.status}\n`);
    if (run.status) return { broke: run.stderr.trim().split('\n').slice(-1)[0] };
    const got = fs.readFileSync(f, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
    fs.rmSync(f, { force: true });
    return { got };
  };
  const leaf = arg('--no-leaf-on', '').split(',').includes(lv) ? ['--no-leaf'] : [];
  // (touch is the table; exact keys beside it, on Normal)
  const touch = cost('touch', leaf, `${lv}.txt`), keys = touch.got ? cost('keys', ['--setting', 'normal', ...leaf], `${lv}-keys.txt`) : {};
  if (!touch.got) { rows.push({ stage: lv, head, broke: touch.broke }); continue; }
  if (leaf.length) notes.push(`- ${lv} is played WITHOUT the leaf: with it the bots sail over the leaves they should land on, a bot fault (ENG-BOTS2 has it), not the level's`);
  if (keys.broke) notes.push(`- ${lv}: on keys it BROKE: ${keys.broke}`);
  for (const q of touch.got) rows.push({ ...q, head, keys: keys.got?.find((k) => k.setting === q.setting)?.tries });
  console.error(`${lv} ${head.slice(0, 9)} ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
// (OVER HALF: a spot with more than half the tries. The crux itself may, when its flag is within 10 s and nobody is put past: the lead, 12-22)
const tt = (t) => (t[0] === t[1] ? `${t[0]}` : `${t[0]}-${t[1]}`);
const cell = (q, k) => { if (!q) return '-'; const T = q.target; return `${q.m}${T ? ` [${tt(T)}]${q.short ? '' : q.m < T[0] - 0.5 ? ' LOW' : q.m > T[1] + 0.5 ? ' HIGH' : ''}` : ''}${q.up ? `, ${q.up} of ${q.all} climbs` : ''}${q.short ? ` (${q.short} of ${q.of} DID NOT GET THERE)` : ''}${q.past ? ` (${q.past} put past)` : ''}${k ? ` / keys ${k.m}` : ''}`; };
const bar = (v) => (v === undefined ? '-' : v ? 'PASS' : '**RED**');
const out = [`Heads: ${[...new Map(rows.map((q) => [q.stage, q.head.slice(0, 9)]))].map(([a, b]) => `${a} ${b}`).join(', ')}.${bots ? ` Bots: ${bots}.` : ''}`, ''];
for (const s of ['normal', 'easy']) {
  out.push(`${s.toUpperCase()}, seeds ${seeds}: played on the phone's touch layer; tries lost a play are medians, the target in [ ]; "climbs" = of all the tries lost, those that were a storey to climb again; "put past" = plays where the bot had to be lifted past a spot`, '',
    `| level | head | straight | longest | kid | adult | child | middle |${s === 'normal' ? ' expert |' : ''} crux at | from its flag | share |${s === 'normal' ? ' slow child at most 8, put past in 1 of 12 | crux at 60% or later |' : ' at most 35% straight, no run over 6 s |'}`, `|---|---|---|---|---|---|---|---|${s === 'normal' ? '---|' : ''}---|---|---|${s === 'normal' ? '---|---|' : '---|'}`);
  for (const lv of levels) {
    const r = rows.find((q) => q.stage === lv && (q.none || q.broke || q.setting === s));
    if (!r) continue;
    const h = r.head.slice(0, 9);
    if (r.none || r.broke) { out.push(`| ${lv} | ${h} | ${r.none ? 'not registered yet: nothing to measure' : `BROKE: ${r.broke}`} |${' |'.repeat(s === 'normal' ? 11 : 9)}`); continue; }
    const c = r.crux;
    out.push(`| ${lv} | ${h} | ${r.straight}% (${r.runs}) | ${r.longest ? `${r.longest.s} s, x ${r.longest.x0}-${r.longest.x1}` : 'none'} | ${['kid', 'adult', 'child', 'middle', ...(s === 'normal' ? ['expert'] : [])].map((b) => cell(r.tries[b], r.keys?.[b])).join(' | ')} | ${c ? `${c.at}%, ${c.room ? `room ${c.room}` : `x ${c.x0}`}` : 'none'} | ${c ? `${c.since} s` : '-'} | ${c ? `${c.share}%${c.share > 50 && c.n > 3 && (c.since > 10 || Object.values(r.tries).some((q) => q.past)) ? ' OVER HALF' : ''}` : '-'} | ${s === 'normal' ? `${bar(r.bars.child)} | ${bar(r.bars.crux)}` : bar(r.bars.straight)} |`);
  }
  out.push('');
}
// (the longest time at one place without getting on: levelcost.ts STUCK)
out.push('LONGEST AT ONE PLACE without getting on, touch, seconds (goes at it): the kid over 25 s or the grown-up over 15 s in any play is RED; a wait by a flower, or for one whole tune before the first web, is named, not counted', '',
  '| level | setting | kid: median worst | kid: the worst | grown-up: median worst | grown-up: the worst | any other bot: the worst | kid | grown-up |', '|---|---|---|---|---|---|---|---|---|');
const w1 = (w) => (w ? `${w.s} s at x ${w.x}, y ${w.y} (${w.goes})` : 'none');
for (const s of ['normal', 'easy']) for (const lv of levels) {
  const r = rows.find((q) => q.stage === lv && q.setting === s); if (!r?.stuck) continue;
  const k = r.stuck.kid, a = r.stuck.adult, o = ['child', 'middle', 'expert'].map((b) => ({ b, w: r.stuck[b]?.worst })).filter((q) => q.w).sort((p, q) => q.w.s - p.w.s)[0];
  const wait = Object.values(r.stuck).map((q) => q.wait).filter(Boolean).sort((p, q) => q.s - p.s)[0], more = (q) => (q?.over ? `; ${q.over} of ${q.of} over` : '');
  out.push(`| ${lv} | ${s} | ${k?.med ?? '-'} s | ${w1(k?.worst)}${more(k)} | ${a?.med ?? '-'} s | ${w1(a?.worst)}${more(a)} | ${o ? `${o.b} ${w1(o.w)}` : '-'} | ${bar(r.bars.kidStuck)} | ${bar(r.bars.adultStuck)}${wait ? ` (a wait by design: ${wait.s} s ${wait.why}, x ${wait.x})` : ''} |`);
}
out.push('');
if (notes.length) out.push(...notes);
console.log(out.join('\n'));
if (arg('--out')) fs.writeFileSync(arg('--out'), out.join('\n') + '\n');
