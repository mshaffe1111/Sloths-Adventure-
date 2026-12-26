/** the hedge toy's own page (S-1; W8-PITCH-2), built with no other file changed: the test link's own build of a toy with this app in its place: npx vite build -c tools/testlink/vite.thornhedge.config.ts */
import path from 'node:path';
import type { Plugin, UserConfig } from 'vite';
process.env.TOY = 'golem'; // (any gray toy: its rules for what is left out are this one's)
const base = (await import('./vite.testlink.config.ts')).default as UserConfig;
const app: Plugin = { name: 'thornhedge-app', enforce: 'pre', resolveId: (source, importer) => (source === './App.tsx' && importer?.endsWith('/src/main.tsx') ? path.resolve('src/toy/ThornHedgeToyApp.tsx') : null) };
export default { ...base, plugins: [app, ...(base.plugins ?? [])], build: { ...base.build, outDir: 'tools/testlink/dist-toy-thornhedge' } } satisfies UserConfig;
