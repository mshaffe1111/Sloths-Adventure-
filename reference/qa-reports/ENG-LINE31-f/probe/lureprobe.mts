// ENG-LINE31-f: lureBots.test.ts's toys (lureHarness built() / baitBuilt()) on the tree under test, both settings: a hash of the lay
// (platforms, enemies, vines, cast) so two trees can be compared. usage: npx tsx probe/lureprobe.mts <tree root>
import path from 'node:path';
import crypto from 'node:crypto';
const root = path.resolve(process.argv[2]);
const I = (p: string) => import(path.join(root, p));
await I('src/game/headlessDom.ts');
const H = await I('src/game/gen2/lureHarness.ts');
const { buildGen2Stage } = await I('src/game/gen2/pipeline.ts');
const h = (o: unknown) => crypto.createHash('sha1').update(JSON.stringify(o)).digest('hex').slice(0, 10);
for (const [name, b, cfg] of [['call', H.built, H.cfg], ['bait', H.baitBuilt, H.cfg]] as const) {
  const { st, kit, seed } = b();
  for (const d of ['normal', 'easy'] as const) {
    const s = d === 'normal' ? st : buildGen2Stage({ config: cfg, kit, seed, difficulty: d });
    const P = s.platforms.map((p: any) => [Math.round(p.x), Math.round(p.y), Math.round(p.width), p.type]);
    const E = s.enemies.map((e: any) => [e.type, Math.round(e.x), Math.round(e.y), Math.round(e.patrolMinX ?? 0), Math.round(e.patrolMaxX ?? 0)]);
    const V = s.vines.map((v: any) => [Math.round(v.x), Math.round(v.topY), Math.round(v.bottomY)]);
    console.log(name, d, 'seed', seed, 'P', P.length, h(P), 'E', E.length, h(E), 'V', V.length, h(V), 'cast', h(s.proto?.cast ?? null), 'errors', JSON.stringify(s.gen2.errors ?? []).slice(0, 200));
  }
}
