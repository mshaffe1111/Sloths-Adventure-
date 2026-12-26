/** The live build's (vite.config.ts) and the test link's (tools/testlink/vite.testlink.config.ts) one way to give the game its lists of files. */
import path from 'node:path';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Plugin } from 'vite';
import { rankOf } from '../../src/game/fileRank.ts';

const src = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../src');

/**
 * What each level asks for, by the names its files have in this build (stage-files.json, read by game/nextFiles.ts on the map and behind the cleared card): the list is recorded from the running game
 * (src/game/stageFiles.json, tools/perf/recordfiles.mjs), by source name, so a changed picture needs no new recording; one that is no file of its own in this build (inlined, or in a pack) has an empty name and is not asked for. RECORD=1: also every file's source name, for that tool
 */
export function stageFiles(): Plugin {
  return {
    name: 'stage-files', apply: 'build',
    generateBundle(_o, bundle) {
      const at = new Map<string, string>(); for (const f of Object.values(bundle)) if (f.type === 'asset') for (const n of f.originalFileNames ?? []) at.set(n.replace(/^.*?src\/assets\//, '').replace(/\?.*$/, ''), f.fileName);
      const L = JSON.parse(readFileSync(path.join(src, 'game/stageFiles.json'), 'utf8')) as { files: string[]; levels: Record<string, number[][]> };
      const kb = (n: string) => { const f = bundle[at.get(n) ?? '']; return f?.type === 'asset' ? Math.round((typeof f.source === 'string' ? Buffer.byteLength(f.source) : f.source.length) / 1024) : 0; };
      this.emitFile({ type: 'asset', fileName: 'stage-files.json', source: JSON.stringify({ files: L.files.map((n) => at.get(n)?.replace(/^assets\//, '') ?? ''), kb: L.files.map(kb), rank: L.files.map(rankOf), levels: L.levels }) });
      if (process.env.RECORD === '1') this.emitFile({ type: 'asset', fileName: 'asset-names.json', source: JSON.stringify(Object.fromEntries([...at].map(([n, f]) => [f, n]))) });
    },
  };
}

/** what the offline store's worker reads to step aside for a level that opens (src/sw-line.js): only a build with a worker has it */
export const swLine = (): Plugin => ({ name: 'sw-line', apply: 'build', generateBundle() { this.emitFile({ type: 'asset', fileName: 'sw-line.js', source: readFileSync(path.join(src, 'sw-line.js'), 'utf8') }); } });
