// @ts-ignore (a plain .mjs tool: the generator's stamp, gen2/seedList.ts GEN_STAMP)
import { genStamp } from '../engine/genStamp.mjs';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { execSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
// @ts-ignore (a plain .mjs tool, the live build's own plan: vite.config.ts)
import { chunkOf, LAYERS } from '../perf/chunkplan.mjs';
import { stageFiles } from '../perf/stagefilesplugin.ts';
import { frontPage } from '../perf/frontplugin.ts';

// The test-link build: the same game as the GitHub Pages deploy, but with relative paths and no service worker, so it runs as
// Matt's private Claude artifact (https://claude.ai/artifact/EnK5hmtGubQeKhKEdgignb). Run it from the repo root with
// `python3 tools/testlink/build.py`, which also works out which files changed since the last publish.
const t = (() => {
  try {
    return execSync('git log -1 --format=%cI').toString().trim();
  } catch {
    return new Date().toISOString();
  }
})();
// the git short commit of the build (testRound.ts: the testers' runs say which build they came from); GAME_GIT_COMMIT overrides it
function gitCommit(): string {
  if (process.env.GAME_GIT_COMMIT) return process.env.GAME_GIT_COMMIT;
  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    return '';
  }
}

// R-165.252 (LINK-ROOM 11-20): a picture named as `new URL('x.webp', import.meta.url)` is inlined by the bundler straight into the
// script that names it (most of them into index.js, which reached 14.6 MB of the artifact's 16 MB a file). Here, test link only, each
// such literal becomes an import of 'x.webp?url' (the same url, or the same data: url once inlined), so the picture is a module of its
// own and goes in the art packs below with every other one. (Template-literal names already go through import.meta.glob ?url.)
/** pictures under this many KB are inlined (test link only; 100, not 96, since 12-23: ENG-LIGHT's six backdrops left 39 files free where 40 must be, so the
 *  fourteen or so between the two go into the packs; 112 with World 6's nine skies in, which left one file of room at 100;
 *  124 with World 8's pictures, 446 files at 112: DIRECT-62, 12-26) */
export const INLINE_KB = 124;
/** an art pack's most bytes: the artifact takes 16 MB a file, and LINK-ROOM's goal keeps every file under 13 MB (build.py MAX_FILE_MB) */
export const ART_PACK = 11_000_000;
export const NEW_URL_ART = /new URL\(\s*(['"])([^'"`$\n]+?\.(?:webp|png))\1\s*,\s*import\.meta\.url\s*\)/g;
export function artAsImports(code: string, id: string): string | null {
  const imports: string[] = [];
  const out = code.replace(NEW_URL_ART, (whole, _q: string, rel: string) => {
    // (a path in a comment, or one that is not there, is left exactly as it was)
    if (!existsSync(path.resolve(path.dirname(id), rel))) return whole;
    const name = `__tlArt${imports.length}`;
    imports.push(`import ${name} from ${JSON.stringify(`${rel}?url`)};`);
    return `new URL(${name}, import.meta.url)`;
  });
  return imports.length ? `${imports.join('\n')}\n${out}` : null;
}
/** THE GAME'S CODE IN THREE FILES (REL-51, 12-23: with World 6 on, index.js came to 6.58 MB, and build.test.ts holds every code file under 6). The live build's
 *  own layers (tools/perf/chunkplan.mjs: each imports only the ones before it), but in two packs where the live build makes a file of each: this link may
 *  hold 440 files and stood at 437. The packs are whole runs of layers in their order, so no file ever needs one that comes after it: a loop would change
 *  the order the game's code runs in (build.test.ts reads the built files for one). */
export const CODE_CUT = 'oldgen';
type Info = (id: string) => { importedIds?: readonly string[] } | null;
const PICTURE = /\.(webp|png)(\?|$)/, TABLE = /[\\/]src[\\/].*(\.json|Data\.ts)(\?|$)/;
/** a table that needs nothing but pictures and other such tables: it sits under all of the code (a *Data.ts that calls the game's code goes with the code) */
export const plainTable = (id: string, info: Info, open: ReadonlySet<string> = new Set()): boolean =>
  TABLE.test(id) && (info(id)?.importedIds ?? []).every((d) => PICTURE.test(d) || open.has(d) || plainTable(d, info, new Set([...open, id])));
/** a level's list of proven rolls: a small file of its own in the live game, fetched with its level. Here a world's lists are one file, eighteen in three (ENG-W6A 12-26: World 8's levels ate the room; no picture, and nothing the page opens with) */
const SEED_LIST = /[\\/]proven[\\/]seeds-(\d+)-[^\\/]+\.ts(\?|$)/;
/** what speaks to the Android app's shell: seven files of a few KB, one here */
const SHELL = /[\\/]node_modules[\\/]@capacitor[\\/]/;
/** the file a module goes in; null: where the bundler puts it (the main script, or a late file of its own) */
export function packOf(id: string, info: Info): string | null {
  if (PICTURE.test(id)) return 'artpack';
  if (plainTable(id, info)) return 'datapack';
  const list = SEED_LIST.exec(id);
  if (list) return `seedpack-${list[1]}`;
  if (SHELL.test(id)) return 'shellpack';
  const layer = chunkOf(id, info) as string | undefined;
  if (!layer) return null;
  const at = (name: string) => LAYERS.findIndex(([n]: [string]) => n === name);
  // (react and the loader's helper are no layer: they import nothing of the game, so they sit in the first)
  return at(layer) < at(CODE_CUT) ? 'codepack-a' : 'codepack-b';
}
const artImports: Plugin = {
  name: 'testlink-art-imports',
  enforce: 'pre',
  apply: 'build',
  transform(code, id) {
    if (!/\/src\/.*\.tsx?$/.test(id) || id.includes('node_modules')) return null;
    const out = artAsImports(code, id);
    return out == null ? null : { code: out, map: null };
  },
};

// a TOY's own page (build.py --toy faces): the same build with the toy in place of the whole app, into a folder of its own
const TOY = process.env.TOY ?? '';
/** the one of a toy's pictures its page opens on (build.py --first), or '' for its own first */
const TOY_FIRST = process.env.TOY_FIRST ?? '';
/** a toy page's own name, where it goes to Matt under one */
const TOY_TITLE: Record<string, string> = { climb: '7-2, the whole climb' };
const TOY_APP: Record<string, string> = { reaver: 'src/toy/ReaverToyApp.tsx', tea: 'src/toy/TeaToyApp.tsx', leash: 'src/toy/LeashToyApp.tsx', w210p: 'src/toy/FerryPaintToyApp.tsx', w210: 'src/toy/FerryToyApp.tsx', eagle: 'src/toy/EagleToyApp.tsx', w910: 'src/toy/DrakeToyApp.tsx', cat: 'src/toy/CatToyApp.tsx', thorns: 'src/toy/ThornsToyApp.tsx', guardian: 'src/toy/GuardianToyApp.tsx', bent: 'src/toy/BentToyApp.tsx', bentp: 'src/toy/BentPaintToyApp.tsx', w96: 'src/toy/CoatToyApp.tsx', w96p: 'src/toy/CoatPaintToyApp.tsx', w99p: 'src/toy/HoardPaintToyApp.tsx', w95l: 'src/toy/Level95App.tsx', w95p: 'src/toy/LavaPaintToyApp.tsx', w95: 'src/toy/LavaToyApp.tsx', w93p: 'src/toy/Canopy93PaintToyApp.tsx', w9heat: 'src/toy/HeatToyApp.tsx', w91: 'src/toy/PepperToyApp.tsx', w91p: 'src/toy/PepperPaintToyApp.tsx', w98: 'src/toy/BehindToyApp.tsx', w98p: 'src/toy/BehindPaintToyApp.tsx', w99: 'src/toy/HoardToyApp.tsx', w85p: 'src/toy/MothPaintToyApp.tsx', w89: 'src/toy/WoodToyApp.tsx', w89p: 'src/toy/WoodPaintToyApp.tsx', w83: 'src/toy/TroopToyApp.tsx', w83p: 'src/toy/TroopPaintToyApp.tsx', w82: 'src/toy/DreamToyApp.tsx', w810: 'src/toy/MonarchToyApp.tsx', w810p: 'src/toy/MonarchPaintToyApp.tsx', w81: 'src/toy/SunToyApp.tsx', w81p: 'src/toy/SunPaintToyApp.tsx', ways: 'src/toy/WaysToyApp.tsx', faces: 'src/toy/FaceToyApp.tsx', hall3: 'src/toy/HallToyApp.tsx', dig: 'src/toy/DigToyApp.tsx', wall: 'src/toy/WallToyApp.tsx', crowns: 'src/toy/CrownsToyApp.tsx', golem: 'src/toy/GolemToyApp.tsx', golemfight: 'src/toy/GolemFightApp.tsx', cracks: 'src/toy/CrackToyApp.tsx', ceiling: 'src/toy/CeilingToyApp.tsx', coal: 'src/toy/CoalToyApp.tsx', w94: 'src/toy/Door94ToyApp.tsx', w94p: 'src/toy/Door94PaintToyApp.tsx', w93: 'src/toy/Canopy93ToyApp.tsx', w87: 'src/toy/SleepwalkToyApp.tsx', w87p: 'src/toy/SleepPaintToyApp.tsx', climb: 'src/toy/ClimbToyApp.tsx', 'night-tree': 'src/toy/NightTreeToyApp.tsx', w86: 'src/toy/SwoopToyApp.tsx', sentry: 'src/toy/SentryToyApp.tsx', along: 'src/toy/AlongToyApp.tsx', whoawake: 'src/toy/WhoAwakeToyApp.tsx', head: 'src/toy/HeadToyApp.tsx', heads: 'src/toy/HeadsToyApp.tsx', lean: 'src/toy/LeanToyApp.tsx', road: 'src/toy/RoadToyApp.tsx', palm: 'src/toy/PalmToyApp.tsx', way: 'src/toy/WayToyApp.tsx', bodies: 'src/toy/BodiesToyApp.tsx', heavy: 'src/toy/HeavyToyApp.tsx', w85: 'src/toy/MothToyApp.tsx', w84: 'src/toy/HomeFlowersToyApp.tsx', w84dark: 'src/toy/HomeDarkToyApp.tsx', w84level: 'src/toy/HomeLevelToyApp.tsx', w9heat: 'src/toy/HeatToyApp.tsx', w92: 'src/toy/RiseToyApp.tsx', w92p: 'src/toy/RisePaintToyApp.tsx' };
if (TOY && !TOY_APP[TOY]) throw new Error(`no toy '${TOY}' (${Object.keys(TOY_APP).join(', ')})`);
if (TOY_FIRST && !(TOY && readFileSync(TOY_APP[TOY], 'utf8').includes(`['${TOY_FIRST}', '`))) throw new Error(`toy '${TOY}' has no picture '${TOY_FIRST}' to open on`);
const TOY_KEEPS = /\/src\/assets\/(hero|sfx|sfxrec|fonts)\/|\/title\/slab\.webp$|\/pickups\/petal\.webp$|\/creatures\/sentry-anim-|\/w7\/(head(s|round)|ways)\.webp$|\/w7\/hand-(buried|awake)\.webp$|\/pickups\/petal\.webp$/; /* (petals: nine toys laid them and nobody could see one, 12-25) */
/** a toy that is NOT gray: the pictures its own world is painted with, besides those (7-2: the green water shows only on the painted old wall; the list is what the page loads) */
/** 8-4 in its own paint (homeFlowersArt.ts), on World 8's boughs under its own sky; and Dot and Flicker, who speak and fly there (DIRECT-68) */
const HOME84 = /\/src\/assets\/(w8\/home\.|pickups\/petal\.|bosses\/touch-fx\.|backdrops\/(w8deep|w6night)-|kits\/w8\.|ground\/w8\.|characters\/(dot-atlas|flicker-anim)\.)/;
const TOY_PAINTED: Record<string, RegExp> = { reaver: /\/src\/assets\/(characters\/flicker-anim|w6\/|w6-10\/|w6to10\/(gemini\/w6|props-made\/w6)|ground\/w6|kits\/w6|backdrops\/w6|flora\/|pickups\/|props\/(dressnew-w6|stage-art|faces810)|proto\/props-atlas|bosses\/touch-fx)/, tea: /\/src\/assets\/(characters\/dot-atlas|bosses\/touch-fx|w5-510\/(queen|parlour))\.webp$/, leash: /\/src\/assets\/(characters\/dot-atlas|enemies\/knot|backdrops\/w1-(sky|far|mid|near)|flora\/[a-z-]+|ground\/w1|props\/(pits\/w1-[a-z]+|stage-art|w1-[a-z-]+)|proto\/props-atlas|kits\/w1)\.webp$/, w210p: /\/src\/assets\/(w2-ferry\/|backdrops\/w2-|flora\/|bosses\/touch-fx\.|ground\/w2\.|kits\/w2\.|props\/w2-props\.|proto\/props2?-atlas\.)/, w210: /\/src\/assets\/(flora\/petals-river|bosses\/touch-fx)\./, eagle: /\/src\/assets\/w4-410\//, cat: /\/src\/assets\/(w3-310\/|w8\/pokey-jar\.|bosses\/touch-fx\.|props\/gates\/w8\.)/, w910: /\/src\/assets\/(kits\/w9|bosses\/touch-fx|w9\/w9-drake|ground\/w9|w6to10\/lairs\/lair-drake-calm|w6to10\/bosses\/drake-(parts|room)|story\/drake\/drake-cup)\.webp$/, thorns: /\/src\/assets\/(bosses\/(thornhedge|touch-fx|boss-fx)|flora\/(leaves|flowers|plants)-atlas|backdrops\/w7(dusk)?-(far|mid|near|sky)|ground\/w7|kits\/w7|props\/gates\/w7|props\/stage-art|proto\/props-atlas|characters\/dot-atlas|w7\/climb|w6to10\/props-made\/w7c(-b)?)\.webp$/, w96p: /\/src\/assets\/(w9\/(w9-(ground|coat|fossil)|ground-ash)\.|ground\/w9|kits\/w9|props\/gates\/w9|props\/(stage-art|faces810)|proto\/props-atlas|backdrops\/w9(ash|field)-|pickups\/|flora\/(petals|flowers-atlas|plants-atlas)|bosses\/touch-fx)/, /* 9-6 in paint (ART-W6) */ w96: /\/src\/assets\/pickups\/petal\.webp$/, w99p: /\/src\/assets\/(characters\/flicker-anim\.webp|w9\/(w9-(ground|hoard)|ground-hoard)\.|ground\/w9|kits\/w9|props\/gates\/w9|props\/(stage-art|faces810)|proto\/props-atlas|backdrops\/w9hoard-|pickups\/|flora\/(petals|flowers-atlas|plants-atlas)|bosses\/touch-fx)/, /* 9-9 in paint (ART-W6) */ w95l: /\/src\/assets\/(characters\/flicker-anim|w6to10\/creatures\/lavalizard-anim|w9\/(ground-ash|w9-(crust|ground|fossil))|props\/faces810|ground\/w9|kits\/w9|props\/stage-art|proto\/props-atlas|backdrops\/w9crust-|pickups\/|flora\/flowers-atlas|flora\/plants-atlas|flora\/petals|hero\/hero-(story|no))/, w95p: /\/src\/assets\/(w6to10\/creatures\/lavalizard-anim|w9\/(ground-ash|w9-(crust|ground|fossil))|props\/faces810|ground\/w9|kits\/w9|props\/stage-art|proto\/props-atlas|backdrops\/w9crust-|flora\/petals|hero\/hero-(story|no))/, w95: /\/w6to10\/creatures\/lavalizard-anim\.webp$/, w93p: /\/src\/assets\/(w9\/w9-(ember|canopy|ground|fossil)|story\/finds\/snail|flora\/leaves-atlas|ground\/w9|kits\/w9|props\/gates\/w9|props\/(stage-art|faces810)|proto\/props-atlas|backdrops\/w9leaf-|pickups\/|flora\/(petals|flowers-atlas|plants-atlas)|bosses\/touch-fx|hero\/hero-story)/, w94p: /\/src\/assets\/(w9\/w9-(ember|fossil|stones)|flora\/leaves-atlas|ground\/w9|kits\/w9|props\/gates\/w9|props\/(stage-art|faces810)|proto\/props-atlas|backdrops\/w9night-|pickups\/|flora\/(petals|flowers-atlas|plants-atlas)|bosses\/touch-fx|hero\/hero-story)/, w9heat: /\/src\/assets\/pickups\/petal\.webp$/, w91p: /\/src\/assets\/(w9\/w9-(fossil|ground|pepper|sleeper|pool)|flora\/leaves-atlas|ground\/w9|kits\/w9|props\/gates\/w9|props\/(stage-art|faces810)|proto\/props-atlas|backdrops\/w9(dawn|rose)-|pickups\/|flora\/(petals|flowers-atlas|plants-atlas)|bosses\/touch-fx|hero\/hero-lookback)/, w98p: /\/src\/assets\/(w9\/(w9-thread(-stone)?|w9quiet-far)|flora\/(leaves|flowers|plants)-atlas|proto\/props-atlas|props\/(stage-art|w1-traps)|props\/gates\/w7|kits\/w7|w7\/climb|bosses\/touch-fx|characters\/dot-atlas)\.webp$/, w92p: /\/src\/assets\/(w9\/w9-(fossil|rise)|flora\/leaves-atlas|ground\/w9|kits\/w9|props\/gates\/w9|props\/(stage-art|faces810)|proto\/props-atlas|backdrops\/w9(dawn|noon)-|pickups\/|flora\/(petals|flowers-atlas|plants-atlas)|bosses\/touch-fx)/, w85p: /\/src\/assets\/(props\/(stage-art|faces810)\.|proto\/props-atlas\.|w8\/(moth5|greatmoth|nightwood|crowns|wood-back|wood-in|lantern)\.|ground\/w8|kits\/w8|props\/gates\/w8|backdrops\/w8stars-|pickups\/|flora\/(petals|flowers-atlas|plants-atlas)|bosses\/touch-fx)/, w810p: /\/src\/assets\/(characters\/dot-perch-atlas|w8\/(blooms|giant|mountain|monarch)|backdrops\/w8night-(far|mid))\.webp$/, w89: /\/src\/assets\/(w8\/cubs|bosses\/touch-fx|flora\/leaves-atlas)\.webp$/, w89p: /\/src\/assets\/(w8\/(cubs|ground-slate|kit-slate|gate-slate|slate-[a-z-]+|moth-[a-z-]+|bigone(-eye)?|lidfur)|backdrops\/w8gray-[a-z]+|proto\/props-atlas|props\/stage-art|bosses\/(boss|touch)-fx|characters\/dot-atlas)\.webp$/, w84: HOME84, w84dark: HOME84, w84level: HOME84, w83p: /\/src\/assets\/(w8\/(troop(-far|-land|-moon)?|pokey-jar)|props\/stage-art|props\/gates\/w8|story\/finds\/snail|bosses\/boss-fx)\.webp$/, w82: /\/src\/assets\/(pickups\/petal|props\/stage-art|characters\/dot-perch-atlas|w8\/(blooms|giant|mountain)|backdrops\/w8rise-(far|mid))\.webp$/, w81p: /\/src\/assets\/(backdrops\/w8(first|sunset)-|backdrops\/w8night-(mid|near)\.|flora\/(flowers|leaves|plants)-atlas\.|ground\/w8\.|kits\/w8\.|pickups\/petal\.|props\/(gates\/w8|w1-traps)\.|proto\/props-atlas\.|w8\/(bud|crown|greatleaf|hollow|smallbird)\.)/, w87p: /\/src\/assets\/(w8\/sleepers\.|backdrops\/w8night-|ground\/w8\.|kits\/w8\.|props\/(dress|w1-traps|faces810|stage-art|rope-kit|w4-grit)\.|props\/gates\/w8\.|proto\/props-atlas|characters\/dot-(atlas|perch-atlas)\.|hud\/hud-atlas\.|flora\/|pickups\/petal\.)/, 'night-tree': /\/(characters\/dot-atlas|story\/hd\/pokey-3|w8\/tree-(folk|rooms)|backdrops\/w8night-far|props\/gates\/w8)\.webp$/, w86: /\/src\/assets\/(w8\/|backdrops\/w8(night|glide)?-|flora\/leaves-atlas\.|props\/gates\/w8\.|ground\/w8\.|kits\/w8\.|props\/faces810\.|bosses\/boss-fx\.)/, way: /\/src\/assets\/(w7slide\/|w7\/crumble|w7\/head(s|round)\.|w6to10\/props-made\/w7c\.)/, heavy: /\/src\/assets\/(w7\/|ground\/w7|kits\/w7|props\/gates\/w7|props\/(dressnew-w7|stage-art|w4-grit)\.|proto\/props-atlas|w6to10\/props-made\/w7|w6to10\/gemini\/w7a|backdrops\/w7(dusk)?-|pickups\/|flora\/petals|w4\/falls\.)/, crowns: /\/src\/assets\/w7\/(chairs|court|channel|carve|cross)\.webp$/, golemfight: /\/w7\/(hall-side-[ab]|golem|golem-room)\.webp$/, climb: /\/src\/assets\/(w7\/|ground\/w7|kits\/w7|props\/gates\/w7|props\/(dressnew-w7|stage-art|w4-grit)\.|proto\/props-atlas|w6to10\/props-made\/w7|w6to10\/gemini\/w7a|backdrops\/w7court-|pickups\/|flora\/petals|w4\/falls\.)/, w92: /\/src\/assets\/pickups\/petal\.webp$/, bentp: /\/src\/assets\/(characters\/dot-atlas\.|w9\/(w9-(ground|bent)|ground-ash)\.|ground\/w9|kits\/w9|props\/gates\/w9|props\/(stage-art|faces810)|proto\/props-atlas|backdrops\/w9(ash|dusk)-|pickups\/|flora\/(petals|flowers-atlas|plants-atlas)|bosses\/touch-fx)/, bent: /\/src\/assets\/(backdrops\/w9-(far|mid|near|sky)|kits\/w9|characters\/dot-atlas)\./ };
/** ... with the name of the picture it stands for in it, so the built page itself can say what it asked for and did not get (toyblank.mjs: build.py --toy ends red on it) */
const clearPixel = (f: string) => `data:image/png;f=${encodeURIComponent(f.slice(f.indexOf('/src/assets/') + 12))};base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGBgAAAABQABpfZFQAAAAABJRU5ErkJggg==#${f.split('/src/assets/')[1]}`;
/** THE PICTURES A TOY'S OWN FILES ASK FOR: its page's app, the pieces that app names (a type counts: that is how it names them), and what those draw with; not the page they all share, nor the engine under it.
 *  Picture (its path from src/assets) to the file that asks. (8-8's Dot was a clear pixel on the built page and there on the dev one, and nothing said so: W8-PITCH-1, 12-24) */
export function toyAsks(app: string, deep = 2): Map<string, string> {
  const asks = new Map<string, string>(), seen = new Set<string>();
  const read = (f: string, left: number) => {
    if (seen.has(f) || !existsSync(f) || /[\\/](ToyPage\.tsx|engine\.ts|lay\.ts|registry\.ts|audio\.ts)$/.test(f)) return;
    seen.add(f); const code = readFileSync(f, 'utf8'), dir = path.dirname(f);
    for (const m of code.matchAll(/['"]([^'"`$\n]+\.(?:webp|png))(?:\?url)?['"]/g)) { const pic = path.resolve(dir, m[1]); if (existsSync(pic) && !asks.has(pic)) asks.set(pic, path.basename(f)); }
    if (left) for (const m of code.matchAll(/^\s*(?:import|export)\b[^;]*?from\s*['"](\.[^'"]+\.tsx?)['"]/gm)) read(path.resolve(dir, m[1]), left - 1);
  };
  read(path.resolve(app), deep);
  return asks;
}
const swapped = new Set<string>();
const toyApp: Plugin = {
  name: 'testlink-toy',
  enforce: 'pre',
  resolveId(source, importer) {
    return TOY && source === './App.tsx' && importer?.endsWith('/src/main.tsx') ? path.resolve(TOY_APP[TOY]) : null;
  },
  // (a gray toy shows Pokey and nothing painted, and plays effects but no music: every other picture is one clear pixel and every other
  //  sound empty, so the page is a small download on a phone and not the whole game's 187 MB)
  load(id) {
    const f = id.split('?')[0];
    if (!TOY || !f.includes('/src/assets/') || TOY_KEEPS.test(f) || TOY_PAINTED[TOY]?.test(f)) return null;
    if (/\.(webp|png)$/.test(f)) { swapped.add(path.resolve(f)); return `export default ${JSON.stringify(clearPixel(f))};`; }
    return /\.(mp3|webm)$/.test(f) ? 'export default "data:audio/mpeg;base64,";' : null;
  },
  closeBundle() {
    if (!TOY) return;
    const gone = [...toyAsks(TOY_APP[TOY])].filter(([pic]) => swapped.has(pic)).map(([pic, by]) => `${path.basename(pic)} (${by})`);
    console.log(gone.length ? `toy ${TOY}: NOT ON THIS PAGE, a clear pixel in its place, though the toy's own files ask for it: ${gone.join(', ')}. Meant to be seen? TOY_PAINTED in vite.testlink.config.ts` : `toy ${TOY}: every picture its own files ask for is on the page`);
  },
  transformIndexHtml: { order: 'pre', handler: (html) => (TOY ? html
    // (it is nobody's game yet: no game's name in its tab or its shared card; the front page, and its name, is not there: frontPage off)
    .replace(/<title>[^<]*<\/title>/, `<title>${TOY_TITLE[TOY] ?? 'Pokey'}</title>`).replace(/\s*<meta (?:name|property)="(?:description|apple-mobile-web-app-title|og:[a-z]+|twitter:[a-z]+)"[^>]*>/g, '') : html) },
};

export default defineConfig({
  base: './',
  // the new HUD and Dot (beta) is on by default here, off on the real game (src/game/newLook.ts)
  // (a QA build: the control test, #ctest, opens here and not in the shipped game: src/game/playRecorder.ts qaBuild, UI-15)
  define: { __GEN_STAMP__: JSON.stringify(genStamp()), __TOY_FIRST__: JSON.stringify(TOY_FIRST), __GIT_COMMIT__: JSON.stringify(gitCommit()), __BUILD_TIME__: JSON.stringify(t), 'import.meta.env.VITE_QA_BUILD': JSON.stringify('1') },
  plugins: [...(TOY ? [toyApp] : [stageFiles()]), artImports, react(), tailwindcss(), frontPage({ version: JSON.parse(readFileSync('package.json', 'utf8')).version, buildTime: t, off: !!TOY, packs: true })],
  // (small pictures, under 96 KB since 11-20 LINK-ROOM (R-165.252: 479 files at 64 KB, one under build.py's 480 cap, with index.js at
  // 14.6 MB of the artifact's 16 MB a file), are inlined as data: urls, and every picture module goes in the art packs (artpack-*.js,
  // each at most ART_PACK bytes) instead of the script that imports it: 408 files, index.js 4.6 MB, the largest pack about 10 MB.
  // Before: 64 KB since 11-15 link #5 (inlined into index.js, so 64 KB was its ceiling), 48 KB 11-14, 32 KB 10-30 when the recorded music
  // took the build to 527. The test link only; the GitHub Pages build keeps them as files.)
  build: {
    outDir: TOY ? `tools/testlink/dist-toy-${TOY}${TOY_FIRST && `-${TOY_FIRST}`}` : 'tools/testlink/dist',
    emptyOutDir: true,
    // (fonts stay files: index.html preloads them by path, and an inlined one left its preload pointing at nothing)
    assetsInlineLimit: (file: string, content: Buffer) => !/\.woff2?$/.test(file) && content.length < INLINE_KB * 1024,
    // (and the data tables, the .json and the *Data.ts frame lists, in packs of their own: index.js had come to 6.03 MB on code and tables alone, 12-23;
    // and since the same day the code in two packs of its own: packOf)
    // (a picture module is `export default "<url>"`, its id the file with any ?url query; the packs load with index.js, as the inlined
    // pictures did inside it)
    rollupOptions: { output: { codeSplitting: { includeDependenciesRecursively: false, groups: [{ name: (id: string, ctx: { getModuleInfo: Info }) => packOf(id, (m) => ctx.getModuleInfo(m)), maxSize: ART_PACK }] } } },
  },
});
