// R-165.664 (3-1, Matt: "I didn't know that there was things you had to climb down"): how long after Pokey arrives at the first way-down
// trunk's top does the climb-down line come into Dot's bubble, and which line (if any) held it. The REAL engine (realPlay.ts, its own
// lessonTick, camera and stage tips), the REAL lessons and the REAL queue as the phone runs it (GuideQueue readDone on, fadeK FADE_K,
// DotSay on the setting's default help), a fresh device, over EVERY layout in a stage's list, upright and sideways, Normal and Easy.
// Pokey is set at the trunk's top 1 s into the stage (as KIT-W3a-ar's shots31.mjs pins him) and stands still there, no thumbs.
// DONE (the lead's ruling A, 12-02): the climb-down is in the bubble by arrival + the reading time of the card up when it was asked + 1 s.
//   npx tsx tools/engine/climbDownWait.ts [stage=3-1] [--check]
import '../../src/game/headlessDom.ts';

export interface Wait {
  layout: number;
  setting: 'normal' | 'easy';
  orient: 'up' | 'side';
  /** ms from arrival to the climb-down shown (null: never within the walk) */
  shownMs: number | null;
  /** ms from arrival to the engine asking the climb-down lesson */
  askedMs: number | null;
  /** the allowed ms: the card up when it was asked, its reading time, + 1 s (1 s when nothing was up) */
  boundMs: number;
  /** the lines up while the climb-down waited (their words) */
  holders: string[];
}

const WALK_S = 30;

export async function climbDownWait(id: string, layout: number, setting: 'normal' | 'easy', orient: 'up' | 'side'): Promise<Wait | null> {
  const { RealPlay } = await import('../../src/game/realPlay.ts');
  const { GameEngine } = await import('../../src/game/engine.ts');
  const { GuideQueue, FADE_K, readMs } = await import('../../src/game/dotGuide.ts');
  const { engineGuideLine } = await import('../../src/game/dotLines.ts');
  const { lessonDotLine } = await import('../../src/game/lessons.ts');
  const { dotHelp, movesDone, seenSkills } = await import('../../src/game/dotGuideHelp.ts');
  const { DotSay } = await import('../../src/game/dotSay.ts');
  const { setDifficulty } = await import('../../src/game/difficulty.ts');
  const { wayDownTrunk } = await import('../../src/game/vinePair.ts');
  try {
    localStorage.clear();
  } catch {
    /* none */
  }
  setDifficulty(setting);
  const help = dotHelp();
  const win = globalThis as unknown as { window?: { innerWidth: number; innerHeight: number } };
  if (win.window) Object.assign(win.window, orient === 'side' ? { innerWidth: 844, innerHeight: 390 } : { innerWidth: 390, innerHeight: 844 });
  const sim = new RealPlay(id, layout);
  const e = sim.e as unknown as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  sim.safe = false;
  e.damagePlayer = () => {};
  e.player.invincibleTimer = 0;
  const proto = GameEngine.prototype as unknown as Record<string, (...a: unknown[]) => unknown>;
  e.lessonTick = proto.lessonTick.bind(e);
  e.updateCamera = proto.updateCamera.bind(e);
  e.resizeCanvas();
  // (the first way-down trunk with a floor at its top, the floor nearest it; he stands 30 px from the trunk, on the floor's side:
  // climbDownLesson.test's and shots31.mjs's pick)
  const P = sim.platforms.filter((p) => !p.broken);
  const v = (e.vines as Array<{ x: number; topY: number }>).filter((q) => wayDownTrunk(q as never, P, e.mode.travel)).sort((a, b) => a.topY - b.topY)[0];
  if (!v) return null;
  const off = (p: { x: number; width: number }) => Math.max(0, p.x - v.x, v.x - (p.x + p.width));
  const floor = P.filter((p) => Math.abs(p.y - v.topY) <= 14).sort((a, b) => off(a) - off(b))[0];
  if (!floor) return null;
  const cx = Math.min(Math.max(v.x + (v.x - floor.x > floor.x + floor.width - v.x ? -30 : 30), floor.x + 10), floor.x + floor.width - 10);
  const said: Array<{ text?: string; o?: Record<string, unknown>; lesson?: string }> = [];
  e.callbacks.onLesson = (l: string) => said.push({ lesson: l });
  e.callbacks.onGuide = (text: string, _s: number, passed?: boolean, go?: Record<string, unknown>) => {
    if (text && !passed) said.push({ text, o: go });
  };
  const q = new GuideQueue(true);
  q.fadeK = FADE_K;
  q.readDone = true;
  const dot = new DotSay(q, help, seenSkills(), movesDone());
  const ARRIVE = 1;
  let askedMs: number | null = null, shownMs: number | null = null, boundMs = 1000;
  const holders = new Set<string>();
  const isCd = (l: { key: string }) => /^lesson:climbdown:/.test(l.key);
  for (let t = 0; t <= ARRIVE + WALK_S && shownMs === null; t += 1 / 30) {
    if (t >= ARRIVE && t < ARRIVE + 3) Object.assign(e.player, { x: cx - e.player.width / 2, y: floor.y - e.player.height, vx: 0, vy: 0 });
    sim.frame({});
    const now = t * 1000;
    for (const x of said.splice(0)) {
      const l = x.lesson ? lessonDotLine(x.lesson as never, 'screen') : engineGuideLine(x.text!, id, { dot: true, ...(x.o ?? {}) });
      if (!l) continue;
      if (isCd(l) && askedMs === null && t >= ARRIVE) {
        askedMs = now - ARRIVE * 1000;
        const c = q.cur;
        boundMs = askedMs + (c ? Math.max(0, readMs(c.line.text) - (now - c.startedAt)) : 0) + 1000;
      }
      dot.say(l, now);
    }
    q.tick(now, { danger: false, hold: t < 1.5, moveCount: () => 0 } as never);
    dot.keep(now);
    for (const ev of q.drain()) if (ev.type === 'start' && isCd(ev.show.line) && t >= ARRIVE) shownMs = now - ARRIVE * 1000;
    if (askedMs !== null && shownMs === null && q.cur && !isCd(q.cur.line)) holders.add(q.cur.line.text);
  }
  return { layout, setting, orient, shownMs, askedMs, boundMs, holders: [...holders] };
}

async function main(): Promise<void> {
  const { provenSeeds } = await import('../../src/game/gen2/seedList.ts');
  const args = process.argv.slice(2);
  const id = args.find((a) => !a.startsWith('--')) ?? '3-1';
  const n = provenSeeds(id).length;
  const shown: number[] = [];
  let read = 0, late = 0, never = 0, none = 0;
  const held = new Map<string, number>();
  for (let layout = 0; layout < n; layout++) for (const setting of ['normal', 'easy'] as const) for (const orient of ['up', 'side'] as const) {
    const w = await climbDownWait(id, layout, setting, orient);
    if (!w) {
      none++;
      console.log(`${id} layout ${layout} (index ${layout + 1}) ${setting} ${orient} | no way-down trunk with a floor at its top`);
      continue;
    }
    read++;
    for (const h of w.holders) held.set(h, (held.get(h) ?? 0) + 1);
    if (w.shownMs === null) never++;
    else shown.push(w.shownMs);
    const bad = w.shownMs === null || w.shownMs > w.boundMs;
    if (bad && w.shownMs !== null) late++;
    if (bad || w.holders.length) console.log(`${id} layout ${layout} (index ${layout + 1}) ${setting} ${orient} | asked +${w.askedMs ?? '-'} ms, shown +${w.shownMs ?? 'never'} ms, bound ${w.boundMs} ms${bad ? ' LATE' : ''}${w.holders.length ? `; held by: ${w.holders.map((h) => `'${h}'`).join(', ')}` : ''}`);
  }
  shown.sort((a, b) => a - b);
  const p95 = shown.length ? shown[Math.min(shown.length - 1, Math.ceil(shown.length * 0.95) - 1)] : 0;
  console.log(`climbDownWait ${id}: ${read} layout-runs read (${n} layouts x 2 settings x 2 orientations, ${none} with no trunk-down), climb-down shown max ${shown.length ? shown[shown.length - 1] : '-'} ms, p95 ${p95} ms; late ${late}, never ${never}; holder lines: ${held.size ? [...held].map(([h, c]) => `'${h}' x${c}`).join(', ') : 'none'}`);
  if (args.includes('--check') && (late || never)) {
    console.log('climbDownWait --check: FAIL');
    process.exit(1);
  }
}

if (process.argv[1] && /climbDownWait\.ts$/.test(process.argv[1])) await main();
