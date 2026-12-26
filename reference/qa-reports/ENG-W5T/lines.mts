// node: tree stage bot setting seed -> each World 5 lesson: when, where, his height
const [tree, stage, bot, setting, seed] = process.argv.slice(2);
await import(tree + '/src/game/headlessDom.ts');
const FT = await import(tree + '/tools/inspect/firsttimer.ts');
const { CAST_BOTS, castRun } = await import(tree + '/tools/inspect/castBots.ts');
const RP = await import(tree + '/src/game/realPlay.ts');
const { W5_TEACH } = await import(tree + '/src/game/w5Kit.ts');
const { RUDE_LINES } = await import(tree + '/src/game/w5Rude.ts');
const { DARE_TEACH } = await import(tree + '/src/game/w5Dare.ts');
const { FEAST_TEACH } = await import(tree + '/src/game/w5Feast.ts');
const names = new Map<string, string>();
for (const [n, o] of Object.entries({ kit: W5_TEACH, rude: RUDE_LINES, dare: DARE_TEACH, feast: FEAST_TEACH })) for (const [k, v] of Object.entries(o as Record<string, string>)) if (typeof v === 'string') names.set(v, `${n}.${k}`);
let last: any = null; const F = RP.RealPlay.prototype.frame;
RP.RealPlay.prototype.frame = function (...a: any[]) { last = this; return F.apply(this, a as any); };
const run = () => castRun(bot, setting as any, stage, Number(seed));
const { threadFixtureLevel, TOYS } = await import(tree + '/src/game/threadFixtureStage.ts') as any;
let r: any;
const n = Number(stage.split('-')[1]);
if (n >= 40) {
  const { DIRECT_LEVELS } = await import(tree + '/src/game/direct/registry.ts');
  const T: any = Object.values(TOYS).find((t: any) => t.id === stage); if (!T) { console.log('no toy ' + stage); process.exit(0); }
  const easy = T.layout('easy'), normal = T.layout('normal');
  if (!DIRECT_LEVELS[stage]) DIRECT_LEVELS[stage] = { id: stage, layouts: [{ normal, easy }] };
  r = RP.withFixtureConfig(threadFixtureLevel(stage), run);
} else r = run();
console.log(`${stage} ${bot} ${setting} ${seed}: ${r.end} ${r.time.toFixed(0)} s rescues ${r.rescues}`);
const seen = new Set();
for (const l of last.said) { const k = names.get(l.text); if (!k || seen.has(k)) continue; seen.add(k); console.log(`   ${k.padEnd(16)} t ${l.t.toFixed(1).padStart(6)}  x ${Math.round(l.x)}  y ${Math.round(l.y)}`); }
