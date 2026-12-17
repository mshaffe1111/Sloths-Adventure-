import './src/game/headlessDom.ts';
import { RealPlay, withFixtureConfig } from './src/game/realPlay.ts';
import { threadFixtureLevel } from './src/game/threadFixtureStage.ts';
import { STORM_TOY, stormToyLayout, LINES_ROW as T, STORM_ROW as SR } from './src/game/direct/linesHarness.ts';
import { DIRECT_LEVELS } from './src/game/direct/registry.ts';
import { setDifficulty } from './src/game/difficulty.ts';
import { engineGuideLine } from './src/game/dotLines.ts';
import { FADE_K, GuideQueue, readMs } from './src/game/dotGuide.ts';
import { DotSay } from './src/game/dotSay.ts';
import { forgetSent } from './src/game/tipMemory.ts';
const help = (process.argv[2] ?? 'reminders') as 'reminders' | 'teach';
const set = (process.argv[3] ?? 'normal') as 'normal' | 'easy';
setDifficulty(set);
(DIRECT_LEVELS as any)[STORM_TOY] = { id: STORM_TOY, layouts: [{ normal: stormToyLayout('normal'), easy: stormToyLayout('easy') }] };
withFixtureConfig(threadFixtureLevel(STORM_TOY), () => {
  try { localStorage.clear(); } catch {}
  forgetSent();
  const sim = new RealPlay(STORM_TOY, 1);
  const e: any = sim.e;
  const chimes = (e.proto?.w4?.chimes ?? []).map((c: any) => ({ x: Math.round(c.x), y: Math.round(c.y ?? 0), zone: c.zone }));
  const zones = (e.currentStage.zones ?? []).map((z: any) => `${z.kind}:${Math.round(z.x0)}-${Math.round(z.x1)}`);
  console.log(`# storm toy ${STORM_TOY} help=${help} ${set} chimes ${JSON.stringify(chimes)} zones ${zones.join(' ')} ropes ${(e.ropes ?? []).filter((r: any) => r.look === 'line').map((r: any) => `${Math.round(r.x0)}-${Math.round(r.x1)}@${Math.round(r.g0 ?? r.y0 ?? 0)}`).join(' ')}`);
  const q = new GuideQueue(true); q.fadeK = FADE_K; q.readDone = true; q.seesScreen = true;
  const say = new DotSay(q, help, new Set(), new Set());
  let clock = 0;
  e.callbacks.onGuide = (text: string, s: number, passed?: boolean, o: any = {}) => {
    if (passed || !text) return;
    const l = engineGuideLine(text, STORM_TOY, { dot: true, ms: s * 1000, ...o });
    const ok = l ? say.say(l, clock) : false;
    console.log(`CALL ${(clock / 1000).toFixed(1)}s x${Math.round(sim.p.x)} ${ok ? 'QUEUED' : 'NOT LET IN'} ${l?.kind}/${l?.mech ?? '-'} ${l?.key}`);
  };
  const lastX = Math.max(...chimes.map((c: any) => c.x)) + 600;
  let x = T.ledge - 30; const y0 = T.floor; console.log(`# walk from ${x} on floor ${y0}; chime ${SR.chime}; line A y ${T.a.y}`);
  for (let i = 0; i < 30 * 40; i++) {
    if (x < lastX) x += 5;
    const under = sim.platforms.filter((p: any) => !p.broken && x > p.x && x < p.x + p.width && Math.abs(p.y - y0) < 400).sort((a: any, b: any) => Math.abs(a.y - y0) - Math.abs(b.y - y0))[0];
    sim.stand(x, under ? under.y : y0);
    sim.frame({});
    clock += 1000 / 30;
    q.tick(clock, { danger: false, moveCount: () => 0 });
    say.keep(clock);
    const c = q.cur;
    if (c && clock - c.startedAt >= readMs(c.line.text)) q.tap(clock);
    for (const ev of q.drain()) if (ev.type === 'start') console.log(`SAID ${(clock / 1000).toFixed(1)}s x${Math.round(x)}: ${ev.show.line.text}`);
  }
});
