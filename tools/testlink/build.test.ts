// R-165.252 (TOOLS-2 11-14): the test link's build script (tools/testlink/build.py) refuses a build over its file limit BEFORE anything
// can be published, printing the count, and maps what changed against the copy that was last PUBLISHED (dist-published, kept only by
// `build.py --published` after a publish), never against the last local build. Link #3 (11-14): 523 files, refused only at publish;
// and its map came from a pre-build that was never published, so it missed what was live (D72).
// The script's whole flow runs here (main, with a folder of the test's own and a stand-in for the vite build), in python3 as CI has it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
/** a build: file name -> contents, written into dist by the stand-in for vite ('@size:N' writes N bytes) */
type Build = Record<string, string>;
/** run build.py's main in `dir` with `argv`; the stand-in build writes `files` into dir/dist */
/** `guard`: the python expression build.main judges main's last release with; by default none (these tests are not about the line) */
function run(dir: string, argv: string[], files: Build = {}, guard = 'lambda: []'): { code: number; out: string } {
  const src = `
import json, sys
from pathlib import Path
sys.path.insert(0, ${JSON.stringify(HERE)})
import build
here = Path(${JSON.stringify(dir)})
files = json.loads(${JSON.stringify(JSON.stringify(files))})
def fake():
    for k, v in files.items():
        p = here / 'dist' / k
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_bytes(b'x' * int(v[6:])) if v.startswith('@size:') else p.write_text(v)
sys.exit(build.main(['build.py'] + json.loads(${JSON.stringify(JSON.stringify(argv))}), here, fake, ${guard}))
`;
  const r = spawnSync('python3', ['-c', src], { encoding: 'utf8' });
  return { code: r.status ?? -1, out: `${r.stdout}${r.stderr}` };
}
const made: string[] = [], tmp = () => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'testlink-')); made.push(d); return d; };
process.on('exit', () => made.forEach((d) => fs.rmSync(d, { recursive: true, force: true }))); // (they stayed, 200 MB each: 143 of them filled a disk, 12-25)
const map = (dir: string) => JSON.parse(fs.readFileSync(path.join(dir, 'filesmap.json'), 'utf8')) as Record<string, string | null>;
/** a build of n files: the page and n-1 assets */
const many = (n: number, tag = 'a'): Build => Object.fromEntries([['index.html', '<html><head></head></html>'], ...Array.from({ length: n - 1 }, (_, i) => [`assets/f${i}-${tag}.js`, `${tag}${i}`])]);

test('R-165.252: a build over 480 files fails before publish, prints its count and leaves no map or page to publish', () => {
  const dir = tmp();
  // (an earlier build's map and page lie there, as after any round)
  fs.writeFileSync(path.join(dir, 'filesmap.json'), '{"assets/old.js": "dist/assets/old.js"}');
  const r = run(dir, ['link #3'], many(523));
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /FAIL: 523 files, over the 480 limit/);
  assert.equal(fs.existsSync(path.join(dir, 'filesmap.json')), false, 'no map is left to publish');
  assert.equal(fs.existsSync(path.join(dir, 'work-index.html')), false, 'no page is refreshed for it');
});

test('R-165.252 (LINK-ROOM): a build of 440 files, 40 free under the cap, passes and prints its count and room', () => {
  const dir = tmp();
  const r = run(dir, ['room kept'], many(440));
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /test link: 440 files \(limit 480, 40 free; largest file 0\.0 MB, limit 13\)/);
  assert.equal(Object.keys(map(dir)).length, 439, 'every asset is new on a fresh machine (no dist-published); the page is not in the map');
});

test('R-165.252 (LINK-ROOM): a build that leaves under 40 files free fails before publish, though the artifact would still take it', () => {
  const dir = tmp();
  // (release 2's head: 479 of 480, one picker still to add six stills)
  const r = run(dir, ['479'], many(479));
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /FAIL: 479 files leave 1 of room under the 480 limit; at least 40 must stay free/);
  assert.equal(fs.existsSync(path.join(dir, 'filesmap.json')), false, 'no map is left to publish');
  assert.equal(run(tmp(), ['441'], many(441)).code, 1);
});

test('R-165.252 (LINK-ROOM): a file over 13 MB fails before publish (the artifact takes 16 MB a file; index.js stood at 14.6 MB)', () => {
  const dir = tmp();
  const r = run(dir, ['big'], { ...many(10), 'assets/index-x.js': '@size:13100000', 'assets/audio-pack-1.webm': '@size:14900000' });
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /FAIL: assets\/index-x\.js is 13\.1 MB, over 13 MB/);
  // (an audio pack is held to its own 15 MB, the most pack_audio puts in one; the stand-in's .webm goes through pack_audio as a real one does)
  assert.doesNotMatch(r.out, /audio-pack/);
  assert.match(run(tmp(), ['audio'], { ...many(10), 'assets/audio-pack-1.webm': '@size:15100000' }).out, /audio-pack-[0-9a-f]+\.webm is 15\.1 MB, over 15 MB/);
  assert.equal(fs.existsSync(path.join(dir, 'filesmap.json')), false, 'no map is left to publish');
});

// The real test-link build (vite.testlink.config.ts, the art packs, the audio packs), into a folder of the test's own (the lead's
// tools/testlink/dist, maybe waiting to publish, is not touched): it keeps its room and its file sizes. A round's new art that eats the
// room fails here, in CI, before the lead's build refuses at publish time. (about 15 s)
test('R-165.252 (LINK-ROOM): the real test-link build keeps 40 files free under the cap and every file under 13 MB (audio packs 15)', () => {
  const out = path.join(tmp(), 'dist');
  const repo = path.resolve(HERE, '../..');
  const b = spawnSync('npx', ['vite', 'build', '-c', 'tools/testlink/vite.testlink.config.ts', '--outDir', out, '--emptyOutDir', '--logLevel', 'error'], { cwd: repo, encoding: 'utf8' });
  assert.equal(b.status, 0, `${b.stdout}${b.stderr}`);
  const src = `
import json, sys
from pathlib import Path
sys.path.insert(0, ${JSON.stringify(HERE)})
import build
d = Path(${JSON.stringify(out)})
build.pack_audio(d)
print(json.dumps({'n': build.count_files(d), 'mb': build.largest_mb(d), 'bad': build.room_problems(d)}))
`;
  const r = spawnSync('python3', ['-c', src], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const got = JSON.parse(r.stdout) as { n: number; mb: number; bad: string[] };
  assert.deepEqual(got.bad, [], `${got.n} files, largest ${got.mb.toFixed(1)} MB`);
  // (the pictures went to the packs: index.js carries none of them, so it stays small)
  const idx = fs.readdirSync(path.join(out, 'assets')).filter((f) => /^index-.*\.js$/.test(f));
  assert.equal(idx.length, 1);
  assert.ok(fs.statSync(path.join(out, 'assets', idx[0])).size < 6e6, 'index.js is code, not pictures');
  assert.ok(fs.readdirSync(path.join(out, 'assets')).some((f) => f.startsWith('artpack-')), 'the art packs are built');
  // (the code has packs of its own, REL-51, 12-23: each held to the same 6 MB as index.js, and no two files need each other: a loop changes the order the game's code runs in)
  const js = fs.readdirSync(path.join(out, 'assets')).filter((f) => f.endsWith('.js')), code = js.filter((f) => f.startsWith('codepack-'));
  assert.deepEqual(code.map((f) => f.slice(0, 10)).sort(), ['codepack-a', 'codepack-b']);
  for (const f of code) assert.ok(fs.statSync(path.join(out, 'assets', f)).size < 6e6, `${f} is under 6 MB`);
  assert.deepEqual(loops(new Map(js.map((f) => [f, importsOf(fs.readFileSync(path.join(out, 'assets', f), 'utf8'))]))), []);
});

/** the files a built script needs before it runs (a late import("...") is not one) */
const importsOf = (text: string): string[] => [...new Set([...text.matchAll(/(?:^|[;}\s])(?:import|export)\s*(?:[^"'()]*?\bfrom\s*)?["']\.\/([^"']+\.js)["']/g)].map((m) => m[1]))];
/** every loop among files that need each other */
function loops(graph: Map<string, string[]>): string[] {
  const state = new Map<string, 1 | 2>(), out: string[] = [];
  const visit = (f: string, trail: string[]): void => {
    if (state.get(f) === 2) return;
    if (state.get(f) === 1) { out.push([...trail.slice(trail.indexOf(f)), f].join(' > ')); return; }
    state.set(f, 1);
    for (const d of graph.get(f) ?? []) visit(d, [...trail, f]);
    state.set(f, 2);
  };
  for (const f of graph.keys()) visit(f, []);
  return out;
}

test('the loop reader sees two files that need each other, and lets a late import() be (REL-51, 12-23: the first split had the tables and the code in a ring)', () => {
  assert.deepEqual(importsOf('import{a as b}from"./x-1.js";import"./y-2.js";var q=()=>import("./late-3.js");export*from"./z-4.js";'), ['x-1.js', 'y-2.js', 'z-4.js']);
  assert.deepEqual(loops(new Map([['a.js', ['b.js']], ['b.js', ['c.js']], ['c.js', []]])), []);
  assert.deepEqual(loops(new Map([['a.js', ['b.js']], ['b.js', ['c.js', 'a.js']], ['c.js', []]])), ['a.js > b.js > a.js']);
});

test('which file a module goes in: pictures, plain tables, then the code by its layer; a table that calls the game\'s code goes with the code', async () => {
  const { packOf, plainTable } = await import('./vite.testlink.config.ts');
  const src = (f: string) => path.resolve(HERE, '../../src', f), g: Record<string, string[]> = {
    [src('game/aData.ts')]: [src('assets/a.webp') + '?url', src('game/b.json')], [src('game/b.json')]: [], [src('game/cData.ts')]: [src('game/terrain.ts')],
    [src('game/dData.ts')]: [src('game/cData.ts')], [src('game/eData.ts')]: [src('game/fData.ts')], [src('game/fData.ts')]: [src('game/eData.ts')],
  };
  const info = (id: string) => ({ importedIds: g[id] ?? [], importers: [] });
  assert.equal(packOf(src('assets/a.webp') + '?url', info), 'artpack');
  assert.equal(packOf(src('game/aData.ts'), info), 'datapack');
  assert.equal(packOf(src('game/b.json'), info), 'datapack');
  assert.equal(plainTable(src('game/cData.ts'), info), false, 'it calls the game\'s code');
  assert.equal(plainTable(src('game/dData.ts'), info), false, 'so does a table it stands on');
  assert.equal(plainTable(src('game/eData.ts'), info), true, 'two tables that name each other stay together');
  assert.equal(packOf(src('game/terrain.ts'), info), 'codepack-a');
  assert.equal(packOf(src('game/stageGenerator.ts'), info), 'codepack-b');
  assert.equal(packOf(src('game/engine.ts'), info), null, 'the top of the game stays in the main script');
});

test('R-165.252: the map is against the last PUBLISHED build, not a pre-build that was never published (D72)', () => {
  const dir = tmp();
  const A: Build = { 'index.html': '<html><head></head></html>', 'assets/game-1.js': 'one', 'assets/art.webp': 'art', 'assets/gone.webp': 'old' };
  const C: Build = { 'index.html': '<html><head></head></html>', 'assets/game-2.js': 'two', 'assets/art.webp': 'art', 'assets/new.webp': 'new' };
  assert.equal(run(dir, ['A, published'], A).code, 0);
  assert.equal(run(dir, ['--published']).code, 0);
  // (the pre-build of link #3: built, never published)
  assert.equal(run(dir, ['pre-build'], C).code, 0);
  // (the final build, identical to the pre-build: against the last LOCAL build its map would be empty and the live page half old)
  const r = run(dir, ['final'], C);
  assert.equal(r.code, 0, r.out);
  assert.deepEqual(map(dir), { 'assets/game-2.js': 'dist/assets/game-2.js', 'assets/new.webp': 'dist/assets/new.webp', 'assets/game-1.js': null, 'assets/gone.webp': null });
  // (once it is published and marked, the next identical build has nothing to send)
  assert.equal(run(dir, ['--published']).code, 0);
  assert.equal(run(dir, ['again'], C).code, 0);
  assert.deepEqual(map(dir), {});
});

test('R-165.252: --published refuses when there is no build to mark', () => {
  const r = run(tmp(), ['--published']);
  assert.equal(r.code, 1);
  assert.match(r.out, /no build in dist/);
});

test('R-165.252 (LINK-ROOM): the test link names each new URL(picture) as a ?url import, so it can go in an art pack; nothing else changes', async () => {
  const { artAsImports } = await import('./vite.testlink.config.ts');
  const id = path.resolve(HERE, '../../src/components/hud/painted.tsx');
  const code = "export const A = new URL('../../assets/hud/hud-atlas.webp', import.meta.url).href;\nconst B = new URL(\"../../assets/characters/dot-perch-atlas.webp\", import.meta.url);\n";
  const out = artAsImports(code, id);
  assert.ok(out);
  assert.match(out, /^import __tlArt0 from "\.\.\/\.\.\/assets\/hud\/hud-atlas\.webp\?url";\nimport __tlArt1 from "\.\.\/\.\.\/assets\/characters\/dot-perch-atlas\.webp\?url";\n/);
  assert.match(out, /export const A = new URL\(__tlArt0, import\.meta\.url\)\.href;/);
  assert.match(out, /const B = new URL\(__tlArt1, import\.meta\.url\);/);
  // (a path that is not there, as in a comment, a template-literal name (the bundler's glob takes those), and a sound are left alone)
  assert.equal(artAsImports("// new URL('../../assets/none.webp', import.meta.url)\nnew URL(`../../assets/hud/${n}.webp`, import.meta.url);\nnew URL('../../assets/x.mp3', import.meta.url);", id), null);
});

// D174 (CI #121, R-165.660): a test link is built only from a tree that holds main's last release. The World 3 line (t-eng-w3) was cut
// from release 0.10.2 and ran three releases behind main; a 3-1 preview nearly went over Matt's release-6 link without 2-6..2-9.
// A git repo of the test's own: main's release B after the line forked at A; the line's tip C lacks B until main is merged into it.
function lineRepo(): { repo: string; a: string; b: string } {
  const repo = tmp();
  const git = (...a: string[]) => {
    const r = spawnSync('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', ...a], { encoding: 'utf8' });
    assert.equal(r.status, 0, `git ${a.join(' ')}: ${r.stderr}`);
    return r.stdout.trim();
  };
  git('init', '-q', '-b', 'main');
  fs.writeFileSync(path.join(repo, 'f.txt'), 'a');
  git('add', '.'); git('commit', '-q', '-m', 'A: release 1');
  const a = git('rev-parse', 'HEAD');
  git('checkout', '-q', '-b', 'line');
  fs.writeFileSync(path.join(repo, 'w3.txt'), 'c');
  git('add', '.'); git('commit', '-q', '-m', 'C: the line');
  git('checkout', '-q', 'main');
  fs.writeFileSync(path.join(repo, 'f.txt'), 'b');
  git('add', '.'); git('commit', '-q', '-m', 'B: release 2');
  const b = git('rev-parse', 'HEAD');
  git('checkout', '-q', 'line');
  return { repo, a, b };
}
const guardOf = (repo: string) => `lambda: build.main_guard(Path(${JSON.stringify(repo)}), 'main', 'HEAD', False)`;

test("D174: a tree that lacks main's last release is refused before anything is built, and its merge-base is printed", () => {
  const { repo, a, b } = lineRepo();
  const dir = tmp();
  const r = run(dir, ['build.py', 'w3 preview'], many(10), guardOf(repo));
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, new RegExp(`main's last release ${b.slice(0, 9)} \\(B: release 2\\); merge-base ${a.slice(0, 9)}`), r.out);
  assert.match(r.out, new RegExp(`FAIL: HEAD lacks main's last release ${b.slice(0, 9)}: 1 commits of main are not in it`), r.out);
  assert.ok(!fs.existsSync(path.join(dir, 'dist')), 'nothing was built');
  assert.ok(!fs.existsSync(path.join(dir, 'filesmap.json')) && !fs.existsSync(path.join(dir, 'work-index.html')), 'no map or page to publish');
});

test("D174: once main is merged into the line it builds, printing main's release as the merge-base", () => {
  const { repo, b } = lineRepo();
  const m = spawnSync('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@t', 'merge', '-q', '--no-edit', b], { encoding: 'utf8' });
  assert.equal(m.status, 0, m.stderr);
  const dir = tmp();
  const r = run(dir, ['build.py', 'w3 preview'], many(10), guardOf(repo));
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, new RegExp(`main's last release ${b.slice(0, 9)} \\(B: release 2\\); merge-base ${b.slice(0, 9)}`), r.out);
  assert.ok(fs.existsSync(path.join(dir, 'filesmap.json')), 'the map is written');
});

test('D174: with no main to judge against it refuses (a tree whose main was never fetched is not a pass)', () => {
  const { repo } = lineRepo();
  const r = run(tmp(), ['build.py'], many(10), `lambda: build.main_guard(Path(${JSON.stringify(repo)}), 'origin/main', 'HEAD', False)`);
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /FAIL: no origin\/main in .* to judge against: git fetch origin main/, r.out);
});

test('D174: the real build judges the real line by default (main_guard is the default guard, against origin/main, fetched)', () => {
  const r = spawnSync('python3', ['-c', `
import inspect, sys
sys.path.insert(0, ${JSON.stringify(HERE)})
import build
d = inspect.signature(build.main).parameters['guard'].default
g = inspect.signature(build.main_guard).parameters
print(d is build.main_guard, g['main_ref'].default, g['fetch'].default)
`], { encoding: 'utf8' });
  assert.equal(r.stdout.trim(), 'True origin/main True', r.stderr);
});

// 12-25 (ENG-W6BASKET): 8-9's three little ones went out invisible. The toy build swaps every picture not on the toy's list for a clear pixel, and nothing said so (DIRECT-58 found it on the page)
test('a toy page that asks for a swapped picture fails with its name, and one that is gray on purpose does not', async () => {
  const { askedFor, unlisted } = (await import(new URL('./toyblank.mjs', import.meta.url).href)) as { askedFor(d: string): Promise<{ asked: Array<{ f: string; drawn: boolean }>; faults: string[]; walked: number }>; unlisted(a: Array<{ f: string }>, l: unknown, t: string): Array<{ f: string }> };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'toyblank-')), px = (f: string) => `data:image/png;f=${encodeURIComponent(f)};base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGBgAAAABQABpfZFQAAAAABJRU5ErkJggg==`;
  fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html><canvas id=c width=50 height=50></canvas><img src="${px('ui/leaf.webp')}"><script>const c = document.getElementById('c').getContext('2d'), a = new Image(), b = new Image(); a.src = '${px('w8/cubs.webp')}'; b.src = '${px('kits/w7.webp')}';
    const p = { x: 0, y: 0 }; let late = null; setInterval(() => { c.drawImage(a, 0, 0); if (p.x > 700 && !late) { late = document.createElement('img'); late.setAttribute('src', '${px('w8/door.webp')}'); } }, 30); window.__toy = { engine: () => ({ player: p, currentStage: { width: 1000, platforms: [{ x: 0, y: 9, width: 1000 }] } }) };</script>`);
  const got = await askedFor(dir); assert.deepEqual(got.asked, [{ f: 'kits/w7.webp', drawn: false }, { f: 'ui/leaf.webp', drawn: false }, { f: 'w8/cubs.webp', drawn: true }, { f: 'w8/door.webp', drawn: false }]); assert.deepEqual(got.faults, []); assert.ok(got.walked >= 6, 'walked through it, both ways up');
  assert.deepEqual(unlisted(got.asked, { every: {}, toys: { t: { 'gray there': ['kits/w7.webp', 'ui/leaf.webp', 'w8/door.webp'] }, other: { x: ['w8/cubs.webp'] } } }, 't').map((q) => q.f), ['w8/cubs.webp']);
});
test('no picture is on both lists: what a toy shows (TOY_PAINTED) is never called gray on purpose; and every name there is a picture we have', () => {
  const cfg = fs.readFileSync(new URL('./vite.testlink.config.ts', import.meta.url), 'utf8'), list = JSON.parse(fs.readFileSync(new URL('./toyblank.json', import.meta.url), 'utf8')) as { toys: Record<string, Record<string, string[]>> }, line = cfg.split('\n').find((l) => l.startsWith('const TOY_PAINTED'))!;
  const keeps = new Function(`${cfg.split('\n').find((l) => l.startsWith('const TOY_KEEPS'))!} return TOY_KEEPS;`)() as RegExp; assert.ok(keeps.test('/x/src/assets/pickups/petal.webp'));
  const own = cfg.split('\n').filter((l) => /^const [A-Z0-9]+ = \/\\\/src/.test(l)).join('\n'); // (a picture list with a name of its own, that a toy's line uses: 8-4's)
  const painted = new Function(`${own}\n${line.replace(': Record<string, RegExp>', '')} return TOY_PAINTED;`)() as Record<string, RegExp>; assert.ok(painted.w89.test('/x/src/assets/w8/cubs.webp'));
  for (const [t, why] of Object.entries(list.toys)) for (const [reason, names] of Object.entries(why)) { assert.ok(reason.length > 20, `${t}: say why`); for (const n of names) { assert.ok(fs.existsSync(new URL(`../../src/assets/${n}`, import.meta.url)), `${t}: no picture ${n}`); assert.ok(!painted[t]?.test(`/src/assets/${n}`) && !keeps.test(`/src/assets/${n}`), `${t}: ${n} is on both lists`); } }
});
test("a toy's build names the pictures its own files ask for: Dot of 8-8, by way of the piece its page names as a type; not the whole game's (12-24: she was a clear pixel on the built page, and nothing said so)", async () => {
  const { toyAsks } = await import('./vite.testlink.config.ts');
  const root = path.join(HERE, '..', '..'), asks = toyAsks(path.join(root, 'src/toy/NightTreeToyApp.tsx'));
  assert.equal(asks.get(path.join(root, 'src/assets/characters/dot-atlas.webp')), 'dotSprite.ts');
  assert.ok(asks.size < 30, `${asks.size}: the whole game's pictures would say nothing`);
});

test('the levels\' lists come with this build too, by the live build\'s own plugin, and name only files that are there: a sound in a pack or a picture inlined is never asked for (12-25: smoke had 6 times 404)', () => {
  for (const f of ['vite.config.ts', 'tools/testlink/vite.testlink.config.ts']) assert.match(fs.readFileSync(path.join(path.join(HERE, '../..'), f), 'utf8'), /stageFiles\(\)/, f);
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'tl-lists-'));
  fs.mkdirSync(path.join(d, 'assets'));
  for (const f of ['a-1.webp', 'song-1.webm']) fs.writeFileSync(path.join(d, 'assets', f), f);
  fs.writeFileSync(path.join(d, 'index.html'), '<html><head></head></html>');
  fs.writeFileSync(path.join(d, 'stage-files.json'), JSON.stringify({ files: ['a-1.webp', '', 'song-1.webm', 'gone-1.webp'], kb: [1, 0, 1, 1], levels: { '1-1': [[0, 1, 2, 3], [0], []] } }));
  const r = spawnSync('python3', ['-c', `import sys; from pathlib import Path; sys.path.insert(0, ${JSON.stringify(path.join(path.join(HERE, '../..'), 'tools/testlink'))}); import build; d = Path(${JSON.stringify(d)}); build.pack_audio(d); print(build.own_files_only(d))`], { encoding: 'utf8' });
  assert.equal(r.stdout.trim(), '1', r.stderr);
  const L = JSON.parse(fs.readFileSync(path.join(d, 'stage-files.json'), 'utf8'));
  assert.deepEqual(L.files, ['a-1.webp', '', '', ''], 'the places stay: the levels point at them by number');
  assert.deepEqual(L.levels['1-1'][0], [0, 1, 2, 3]);
  fs.rmSync(d, { recursive: true, force: true });
});
