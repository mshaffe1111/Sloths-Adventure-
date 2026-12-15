// ENG-ROUTE job 2 probe (a designer sim): a move the base route drew onto wood UNDER the ledge he stands on, flown on the real stage it
// was drawn on (a dumped 3-1 roll, its platforms in RealPlay.bare), InputEngine at 30 fps. From every take-off x along the ledge, running
// left or right, Jump held (220 ms), tapped (80 ms) or none (a walk-off): the first piece he lands on and where.
//   npx tsx reference/specs/sims/probeUnder.ts <stage.json> <ledgeId> <targetId> <normal|easy>
import '../../../src/game/headlessDom.ts';
import fs from 'node:fs';
import { RealPlay, DT } from '../../../src/game/realPlay.ts';
import { InputEngine } from '../../../src/game/inputEngine.ts';
import { setDifficulty } from '../../../src/game/difficulty.ts';
import { PHYS } from '../../../src/game/physics.ts';
const [file, ledgeS, targetS, setting = 'normal'] = process.argv.slice(2);
setDifficulty(setting as never);
const st = JSON.parse(fs.readFileSync(file, 'utf8'));
const ledge = st.platforms.find((p: any) => p.id === Number(ledgeS)), target = st.platforms.find((p: any) => p.id === Number(targetS));
const r = new RealPlay(st.config?.id ?? '3-1', 1);
const inp = new InputEngine(); inp.source = 'pad'; r.e.input = inp;
const under: string[] = [], tally = new Map<string, number>();
let n = 0;
for (const dir of [1, -1]) for (const press of ['hold', 'tap', 'none'] as const) for (let x0 = ledge.x + 8; x0 <= ledge.x + ledge.width - 8; x0 += 12) {
  r.bare(st.platforms.filter((p: any) => !p.broken).map((p: any) => ({ ...p })));
  r.stand(x0, ledge.y); inp.clearAll(); Object.assign(r.p, { vx: dir * PHYS.maxRun, facing: dir }); inp.triggerTouchMove(dir > 0 ? 'right' : 'left');
  let land = '', lx = 0;
  if (press !== 'none') { inp.triggerTouchUp(0, press === 'tap' ? 80 : 220); }
  for (let f = 0; f < 120; f++) {
    if (press === 'tap' && f === 2) inp.releaseTouchUp();
    r.p.invincibleTimer = 1e9; r.e.update(DT);
    if (f > 1 && r.p.grounded && r.standingOn >= 0 && r.standingOn !== ledge.id && Math.abs(r.p.y - ledge.y) > 4) { land = String(r.standingOn); lx = Math.round(r.p.x); break; }
  }
  n++;
  const k = `${dir > 0 ? 'right' : 'left'} ${press}: ${land === String(target.id) ? 'TARGET' : land ? 'piece ' + land : 'stays up'}`;
  tally.set(k, (tally.get(k) ?? 0) + 1);
  // (under the ledge = strictly inside its span: a step off an end lands just past it, his footing, and is no drop through it)
  if (land === String(target.id) && lx > Math.max(ledge.x, target.x) && lx < Math.min(ledge.x + ledge.width, target.x + target.width)) under.push(`${k} from x ${x0} at x ${lx}`);
}
console.log(`${setting}: ledge ${ledge.id} (${ledge.x}-${ledge.x + ledge.width} @${ledge.y}), target ${target.id} (${target.x}-${target.x + target.width} @${target.y}); ${n} flights`);
for (const [k, c] of tally) console.log(`  ${k}: ${c}`);
console.log(`  landed on the target UNDER the ledge (strictly inside x ${Math.max(ledge.x, target.x)}-${Math.min(ledge.x + ledge.width, target.x + target.width)}): ${under.length}${under.length ? ' ' + under.slice(0, 5).join('; ') : ''}`);
