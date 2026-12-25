// wr4.mts <part> <parts>: where waitRise alone holds a bot, over the game's pads
import fs from 'node:fs'; const [part, parts] = process.argv.slice(2); const S='/tmp/claude-0/s/827842345022/scratchpad/', W = `${S}pa/`;
await import(W+'src/game/headlessDom.ts'); const { CAST_BOTS } = await import(W+'tools/inspect/castBots.ts'); const F: any = await import(W+'tools/inspect/firsttimer.ts');
fs.mkdirSync(S+'wr4',{recursive:true}); const f = `${S}wr4/${part}.jsonl`; const have = new Set(fs.existsSync(f) ? fs.readFileSync(f,'utf8').split('\n').filter(Boolean).map((l) => { const q = JSON.parse(l); return [q.stage,q.bot,q.set,q.seed].join(' '); }) : []);
const J: string[] = []; for (const [st, n] of [['2-2', 20], ['2-3', 5], ['2-9', 10], ['3-4', 10]] as const) for (const bot of Object.keys(CAST_BOTS)) for (const set of ['normal', 'easy']) if (CAST_BOTS[bot][set]) for (let s = 1; s <= n; s++) J.push([st, bot, set, s].join(' '));
if (part === '0') console.log(J.length, Object.keys(CAST_BOTS).join());
for (const j of J.filter((_, i) => i % +parts! === +part!)) { if (have.has(j)) continue; const [stage, bot, set, s] = j.split(' '); const c: any = {}; let last = '';
  (globalThis as any).WR = (q: any) => { const kind = `${q.hereBy}>${q.by}`; const k = `${kind} hops`; const id = `${q.here}>${q.next}`; if (id !== last) { c[k] = (c[k] ?? 0) + 1; last = id; } if (q.rise) { const z = `${kind} ${q.br ? 'with breath' : 'ALONE'}${q.same ? ' same clock' : ''}${q.down ? ' down' : ' shiver'}`; c[z] = (c[z] ?? 0) + 1; } };
  let end = ''; try { end = F.firstTimer(stage, +s!, CAST_BOTS[bot!][set!], { cap: 1200, dotSetting: true }).end; } catch (e) { end = 'ERR ' + String(e).slice(0, 80); }
  fs.appendFileSync(f, JSON.stringify({ stage, bot, set, seed: +s!, end, c }) + '\n'); }
