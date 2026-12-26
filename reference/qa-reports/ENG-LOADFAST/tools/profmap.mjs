// self time by function start (column) in one file of the profiles, mapped back to the .ts line via esbuild's map (the same transform as tsx)
import { readFileSync, readdirSync } from 'node:fs';
import { SourceMap } from 'node:module';
import * as esbuild from 'esbuild';
const [dirA, dirB, file, src, srcA] = process.argv.slice(2);
const mapOf = async (src) => new SourceMap(JSON.parse((await esbuild.transform(readFileSync(src, 'utf8'), { loader: 'ts', sourcemap: 'external', format: 'esm', minifyWhitespace: true, keepNames: true, target: 'node22', sourcefile: src })).map));
const smB = await mapOf(src), smA = await mapOf(srcA ?? src);
// (a function is named by its own source text's first 60 chars, so base and new line up though the lines moved)
const textOf = (s) => { const L = readFileSync(s, 'utf8').split('\n'); return (line) => (L[line] ?? '?').trim().slice(0, 70); };
const tA = textOf(srcA ?? src), tB = textOf(src);
const agg = (dir, sm, txt) => {
  const m = new Map(); const files = readdirSync(dir).filter((f) => f.endsWith('.cpuprofile'));
  for (const f of files) {
    const p = JSON.parse(readFileSync(dir + '/' + f, 'utf8'));
    const self = new Map();
    for (let i = 0; i < p.samples.length; i++) self.set(p.samples[i], (self.get(p.samples[i]) ?? 0) + p.timeDeltas[i]);
    for (const n of p.nodes) {
      if (!n.callFrame.url.endsWith(file)) continue;
      const e = sm.findEntry(n.callFrame.lineNumber, n.callFrame.columnNumber);
      const k = `${n.callFrame.functionName || '(anon)'} | ${txt(e.originalLine)}`;
      m.set(k, (m.get(k) ?? 0) + (self.get(n.id) ?? 0) / 1000 / files.length);
    }
  }
  return m;
};
const a = agg(dirA, smA, tA), b = agg(dirB, smB, tB);
const keys = [...new Set([...a.keys(), ...b.keys()])].sort((x, y) => ((b.get(y) ?? 0) - (a.get(y) ?? 0)) - ((b.get(x) ?? 0) - (a.get(x) ?? 0)));
for (const k of keys.slice(0, 30)) console.log(`${(a.get(k) ?? 0).toFixed(2).padStart(7)} ${(b.get(k) ?? 0).toFixed(2).padStart(7)} ${((b.get(k) ?? 0) - (a.get(k) ?? 0)).toFixed(2).padStart(7)}  ${k}`);
