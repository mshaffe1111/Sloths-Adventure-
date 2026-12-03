// ENG-LINE31-i: lureBots.test.ts's callRun / baitRun, one tier, on the tree under test, every frame written (t, his x y vx vy grounded,
// the pad, every enemy's x y), so two trees' runs can be diffed for the first frame that differs.
// usage: npx tsx probe/luretrace.mts <tree root> <call|bait> <tier> <normal|easy> <out.txt>
import path from 'node:path';
import fs from 'node:fs';
const [rootArg, toy, tier, setting, out] = process.argv.slice(2);
const root = path.resolve(rootArg);
const I = (p: string) => import(path.join(root, p));
await I('src/game/headlessDom.ts');
const H = await I('src/game/gen2/lureHarness.ts');
const { buildGen2Stage, keptFoes } = await I('src/game/gen2/pipeline.ts');
const { LISTED } = await I('src/game/gen2/listed.ts');
const { packPlan, plantSeedList } = await I('src/game/gen2/seedList.ts');
const F = await I('tools/inspect/firsttimer.ts');
const easy = setting === 'easy';
const base = { child: easy ? F.FT_CHILD_EASY : F.FT_CHILD, kid: F.FT_KID, adult: F.FT_ADULT, middle: easy ? F.FT_MIDDLE_EASY : F.FT_MIDDLE, expert: F.FT_EXPERT }[tier as 'kid'];
const who = { ...base, setting };
const { st, kit, seed } = toy === 'bait' ? H.baitBuilt() : H.built();
const dict: string[] = [];
const packed = packPlan({ seed: st.gen2.seed, rerolls: st.gen2.rerolls, plan: st.gen2.plan, foes: [...keptFoes(st)] }, dict);
const row = LISTED[H.DRAFT];
const realKit = row.kit;
row.kit = () => kit;
const undo = plantSeedList(H.DRAFT, { dict, seeds: [seed], plans: [packed] });
const lines: string[] = [];
let lastJ: any = null;
const f = (n: number) => (typeof n === 'number' ? n.toFixed(2) : String(n));
try {
  const r = F.firstTimer(H.DRAFT, seed, who, { cap: 240, onFrame(sim: any, bot: any) {
    const p = sim.p;
    if (!lastJ && !lines.length) { const e: any = sim.e; { const cs: any = e.currentStage ?? {}; const seen = new WeakSet(); const js = (o: any) => { try { return JSON.stringify(o, (k, v) => { if (v && typeof v === 'object') { if (seen.has(v)) return '[c]'; seen.add(v); } return typeof v === 'function' ? 'fn' : v; }); } catch { return 'ERR'; } }; for (const k of Object.keys(cs).sort()) lines.push('KEY ' + k + ' ' + (js(cs[k]) ?? 'u').length + ' ' + (js(cs[k]) ?? '').slice(0, 3000)); }
    lines.push('PLATS ' + JSON.stringify((e.platforms ?? []).map((q: any) => [Math.round(q.x), Math.round(q.y), Math.round(q.width), Math.round(q.height ?? 0), q.type]))); lines.push('VINES ' + JSON.stringify((e.vines ?? []).map((q: any) => [Math.round(q.x), Math.round(q.topY), Math.round(q.bottomY)]))); lines.push('ZONES ' + JSON.stringify((e.zones ?? e.stage?.zones ?? []).map((q: any) => [q.kind, Math.round(q.x0 ?? q.x ?? 0), Math.round(q.x1 ?? 0)]))); }
    const en = ((sim.e as any).enemies ?? []).map((e: any) => `${e.type}:${f(e.x)},${f(e.y)}${e.dead ? 'D' : ''}`).join(' ');
    const c = (sim.e as any).cast;
    const cm = c ? c.members.map((m: any) => `${m.cleared ? 'C' : '-'}${m.s?.beatenBy ?? ''}`).join('') : '';
    const pad = JSON.stringify(sim.input ?? sim.pad ?? '').slice(0, 80);
    const j = bot?.jump; const js = j && j.t0 === sim.t - 0 ? '' : '';
    if (j && j !== lastJ) { lastJ = j; lines.push(`JUMP t0 ${f(j.t0)} kind ${j.kind} x ${f(j.x)} hold ${f(j.hold)} dir ${j.dir} upOnly ${j.upOnly} toX ${j.toX} needs ${JSON.stringify(j.needs ?? null)} cur ${j.cur} stop ${JSON.stringify(j.stop ?? null)}`); }
    if (process.env.BOTF && sim.t > +process.env.BOTF - 0.5 && sim.t < +process.env.BOTF + 0.2) { for (const k of Object.keys(bot)) { const v = (bot as any)[k]; if (v === null || typeof v !== 'object' || Array.isArray(v) && v.length < 8 && v.every((x: any) => typeof x !== 'object')) lines.push(`BOTF ${f(sim.t)} ${k} ${JSON.stringify(v)?.slice(0, 160)}`); else if (typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length < 25 && !(v instanceof Map)) { let j = ''; try { j = JSON.stringify(v).slice(0, 300); } catch { j = 'circ'; } lines.push(`BOTF ${f(sim.t)} ${k} ${j}`); } } }
    lines.push(`${f(sim.t)} p ${f(p.x)},${f(p.y)} v ${f(p.vx)},${f(p.vy)} g${p.grounded ? 1 : 0} | ${en} | ${cm} | ${pad} | RG ${bot.ringGoal ? f(bot.ringGoal.x) + ',' + f(bot.ringGoal.y) : '-'} cw ${bot.callWait ? f(bot.callWait.until) : '-'} ov ${bot.ringOvershot ? 1 : 0} ru ${bot.ringRunUp ? 1 : 0} ci ${f(bot.cloudInAt)} hums ${c ? c.sounds.map((_: any, i: number) => c.hums(i) ? 1 : 0).join('') : ''}`);
  } });
  lines.push(`HARMS ${JSON.stringify(r.harms.map((h: any) => [h.kind, f(h.t), f(h.x), f(h.y), h.cause]))}`);
} finally { undo(); row.kit = realKit; }
fs.writeFileSync(out, lines.join('\n') + '\n');
console.log('frames', lines.length - 1, 'seed', seed, 'stage', H.DRAFT);
