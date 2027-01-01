import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'path';
import { defineConfig } from 'vite';
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
// @ts-ignore (a plain .mjs tool, shared with tools/perf/chunkcheck.mjs and its test)
import { chunkOf } from './tools/perf/chunkplan.mjs';
import { stageFiles, swLine } from './tools/perf/stagefilesplugin.ts';
import { frontPage } from './tools/perf/frontplugin.ts';
// @ts-ignore (a plain .mjs tool: the generator's stamp, gen2/seedList.ts GEN_STAMP)
import { genStamp } from './tools/engine/genStamp.mjs';
// @ts-ignore (a plain .mjs tool, shared with chunkcheck.mjs and buildcheck.mjs)
import { compileAhead } from './tools/perf/compileahead.mjs';

// the time of the latest commit, shown on the start screen so you can tell which version a device has. The deploy checks out the commit,
// so git has it; GAME_BUILD_TIME overrides it (the preview build has no git folder); the build time is the last resort.
function lastUpdate(): string {
  if (process.env.GAME_BUILD_TIME) return process.env.GAME_BUILD_TIME;
  try {
    const t = execSync('git log -1 --format=%cI', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
    if (t) return t;
  } catch {
    /* no git: fall through */
  }
  return new Date().toISOString();
}

// GitHub Pages serves the game from /<repo-name>/, so the deploy build sets BASE_PATH. Locally it stays '/'.
const base = process.env.BASE_PATH || '/';
// the Play Store build (npm run build:store): no service worker, no web manifest, no tester collector (reference/PLAY-STORE.md)
const store = process.env.VITE_STORE_BUILD === '1';

// the git short commit of the build (testRound.ts: the testers' runs say which build they came from); GAME_GIT_COMMIT overrides it
function gitCommit(): string {
  if (process.env.GAME_GIT_COMMIT) return process.env.GAME_GIT_COMMIT;
  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    return '';
  }
}

export default defineConfig(() => {
  const buildTime = lastUpdate(), version = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')).version as string;
  return {
    base,
    define: { __GEN_STAMP__: JSON.stringify(genStamp()), __GIT_COMMIT__: JSON.stringify(gitCommit()), __BUILD_TIME__: JSON.stringify(buildTime), __APP_VERSION__: JSON.stringify(version) },
    plugins: [
      react(),
      // the published stamp an open copy of the game compares itself with (src/game/updates.ts)
      {
        name: 'sloth-version-file',
        apply: 'build' as const,
        generateBundle(this: { emitFile: (f: { type: 'asset'; fileName: string; source: string }) => void }) {
          this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ build: buildTime }) });
        },
      },
      !store && stageFiles(), !store && swLine(), // (the Android app has every file with it: nothing to fetch ahead)
      tailwindcss(),
      compileAhead(), // (the generator's files are compiled as they load: a rolled stage's first build)
      !store && VitePWA({
        registerType: 'autoUpdate',
        // (the worker is asked for by the game once it stands, main.tsx: it brings the whole game, and would share the line with the front page)
        injectRegister: null,
        // the painted sprite sheets are cached with the app, so they load instantly and work offline
        // the animated boss sheets and the game's own script are each a little over Workbox's 2 MiB default, and a file over the limit
        // fails the whole build, so the limit is raised to 4 MiB
        workbox: { globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,webmanifest,mp3,webm,woff2}'], maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
          // (it steps aside while a level's own files are on their way: src/sw-line.js)
          importScripts: ['sw-line.js'] },
        includeAssets: ['favicon-48.png', 'apple-touch-icon.png'],
        manifest: {
          id: base,
          name: 'Sloths Rainforest Adventures',
          short_name: 'SlothAdv',
          description: 'Help Pokey the sloth climb, swing and sneak through 10 rainforest worlds and 100 stages to rescue Meeca, the sloth he loves.',
          theme_color: '#0e3b28',
          background_color: '#0b1a13',
          // an installed copy opens full screen (Matt prefers it), and falls back to an app window where full screen is not offered
          display: 'fullscreen',
          display_override: ['fullscreen', 'standalone'],
          orientation: 'any',
          start_url: base,
          scope: base,
          icons: [
            {
              src: 'pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: 'pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: 'pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        // (no service worker on the dev server: it rewrote dev-dist/ on every run, polish report PF-3)
        devOptions: {
          enabled: false,
        },
      }),
      frontPage({ version, buildTime, store }), // (the front page's script, style and pictures, in index.html itself)
    ],
    build: {
      rollupOptions: {
        output: {
          // The game ships as a set of static files, none near the 4 MiB cache limit above (R-165.103, EN-S; tools/perf/chunkcheck.mjs holds
          // every one 200 KB under it). tools/perf/chunkplan.mjs says which file each module goes in: React is 'vendor', and the game is
          // split in layers (data, sound, the stage kit, each world's parts, the generators, the runs, the guardians, the story), each
          // importing only the layers under it. It is a static split: index.html preloads every file and the service worker precaches
          // them, so nothing loads late and the game still plays offline.
          // (includeDependenciesRecursively off: the plan already names every module's file, and the bundler's own "take the imports
          // along" would move modules between layers and tie the files in a loop)
          codeSplitting: { includeDependenciesRecursively: false, groups: [{ name: (id: string, ctx: { getModuleInfo: (id: string) => unknown }) => chunkOf(id, (m: string) => ctx.getModuleInfo(m)) ?? null }] },
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
