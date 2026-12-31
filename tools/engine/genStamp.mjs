/**
 * The generator's stamp (the lead, 12-30: the rolled stages' start): one short hash of everything a rolled stage is made from, the generator
 * and every kit, as they end up in the game: gen2/stamped.ts bundled with all it reaches, unused code, comments, types and spacing dropped
 * (the names stay the source's own: a minifier's short ones shift with code that is dropped). So a
 * word in a comment moves nothing, and anything a build could turn on does. Not in it: the proven lists themselves (each carries the
 * stamp it was written under), the pictures (a build never looks at one)
 * and gen2/game.ts, the table of Worlds 6-8's rolls (and by it every hand-made level): no listed stage has a row there.
 * The builds put it in the game (vite.config.ts, the test link's config: __GEN_STAMP__); tools/engine/provenKept.ts writes it in the lists.
 * A list whose stamp is the game's own is taken as written at play; any other is built and checked the long way (gen2/seedList.ts).
 */
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSync } from 'esbuild';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const PICTURES = Object.fromEntries(['webp', 'png', 'jpg', 'svg', 'mp3', 'm4a', 'ogg', 'webm', 'woff2', 'glb', 'css'].map((k) => [`.${k}`, 'empty']));

/** the bundle the stamp is the hash of (`root`: the checkout; the tests plant their own `entry`) */
export function genBundle(root = ROOT, entry = 'src/game/gen2/stamped.ts') {
  const r = buildSync({ absWorkingDir: root, entryPoints: [entry], bundle: true, write: false, outdir: 'out', format: 'esm', target: 'es2022', minifyWhitespace: true, minifySyntax: true, treeShaking: true, legalComments: 'none', logLevel: 'silent', loader: PICTURES, external: ['./proven/*', '*/provenIndex.ts', '*/gen2/game.ts', '*?url'] });
  return r.outputFiles.find((f) => f.path.endsWith('.js')).text;
}
export function genStamp(root = ROOT, entry) {
  return createHash('sha256').update(genBundle(root, entry)).digest('hex').slice(0, 12);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) console.log(genStamp());
