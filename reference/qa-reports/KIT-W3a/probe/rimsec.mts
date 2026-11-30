// KIT-W3a box ag: which laid brick holds a dark rim the moon landing's darkGaps refuses (R-165.537 runs it on every roll): per roll in
// ROLLS (seed:setting), every dark verdict line, then the platforms whose top is within 4 px of the rim's y and x span, with every
// field that names its section, and the sleeping lights near the named light. Usage: ROLLS=2:easy npx tsx <this>
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { darkGaps, darkRims } from '../../../../src/game/gen2/dark.ts';
import { STAGE_31 } from '../../../../src/game/gen2/worlds/w3.ts';
if (readied !== STAGE_31) readyDraft(STAGE_31);
for (const r of (process.env.ROLLS ?? '2:easy').split(',')) {
  const [s, d] = r.split(':'); const st: any = buildStage(STAGE_31, Number(s), d as any);
  const secs = (st.gen2?.sections ?? []) as any[];
  console.log(`== ${r}: sections ${secs.map((x, i) => `${i}:${x.template}@${x.node}[${Math.round(x.x0)}-${Math.round(x.x1)}]`).join(' ')}`);
  for (const line of darkGaps(st, d as any)) {
    console.log(line);
    const m = line.match(/rim at x (\d+), y (\d+) \(\w+ end of (\d+)-(\d+)\), the light at x (\d+), y (\d+)/); if (!m) continue;
    const [ , , ry, px0, px1, lx, ly] = m.map(Number);
    for (const p of st.platforms) if (Math.abs(p.y - ry) <= 4 && Math.abs(p.x - px0) <= 2 && Math.abs(p.x + p.width - px1) <= 2) {
      const tags = Object.fromEntries(Object.entries(p).filter(([k]) => /sec|piece|key|tmpl|template|node|src|from|tag|kind|style|id/i.test(k)));
      console.log(`   rim piece: x ${Math.round(p.x)} y ${Math.round(p.y)} w ${Math.round(p.width)} ${JSON.stringify(tags)}`);
    }
    for (const k of darkRims(st)) if (Math.abs(k.y - ry) <= 1 && Math.abs(k.piece.x - px0) <= 2) console.log(`   darkRims: dir ${k.dir} land x ${Math.round(k.land.x)} y ${Math.round(k.land.y)} drop ${Math.round((k as any).drop ?? -1)} onto ${k.onto ? `${Math.round(k.onto.x)}-${Math.round(k.onto.x + k.onto.width)}@${Math.round(k.onto.y)}` : 'none'}`);
    const below = st.platforms.filter((p: any) => p.y > ry && p.y < ly + 40 && p.x < Math.max(px1, lx) + 300 && p.x + p.width > Math.min(px0, lx) - 300).sort((a: any, b: any) => a.y - b.y);
    console.log(`   platforms between rim and light (${below.length}): ${below.slice(0, 12).map((p: any) => `${Math.round(p.x)}-${Math.round(p.x + p.width)}@${Math.round(p.y)}${p.sec !== undefined ? ' s' + p.sec : ''}`).join(' ')}`);
    for (const z of st.zones ?? []) if (z.kind === 'dark') for (const l of z.lights ?? []) if (Math.abs(l.x - lx) < 3 && Math.abs(l.y - ly) < 3) console.log(`   light: ${JSON.stringify(l)}`);
  }
}
