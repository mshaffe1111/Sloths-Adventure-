// ENG-33H: which of a stage's OWN story lines (StageHint.story: the words its data lays at a place) reach the card on a played run.
// The quick player of tools/inspect/dotPace.ts: the inspector's brisk route (route.ts) walked in the REAL engine (realPlay.ts, its own
// lessons and camera, an upright phone), so the engine says its tips, lessons and story lines where he passes them. They go through
// Dot's queue as the phone runs it (GuideQueue readDone, fadeK FADE_K; DotSay on the help setting), each as the engine hands it over
// (teach, lock, warn, who, laid), on a fresh device. A moment the camera shows hushes and steps a story card aside as DotGuide.tsx does.
// At the route's end he stands 25 s more (a line said near the end has the time a card and a breath take).
// Each setting on its DEFAULT help (Normal: Tips; Easy: Help) and on Skip tips. LIMITS, plainly: he never stops, struggles or is hurt,
// and the wayside asides the page itself says (DotGuide.tsx) are not said here, so on Skip tips less is in a line's way than on a phone.
//   npx tsx tools/engine/storyShown.ts 1-2,2-7,3-2 [--cards]     --cards: every card of the run too, with when it came up and went
import '../../src/game/headlessDom.ts';
import { phonePointer } from '../../src/game/phonePointer.ts';

/** the moves a route's step makes (tools/inspect/dotPace.ts): a move tip closes once its move is done */
const MOVE_OF: Record<string, string[]> = { walk: ['run'], hop: ['jump'], jump: ['jump'], timedHop: ['jump'], bounce: ['bounce'], climb: ['grab', 'climb'], swing: ['grab', 'leap'], rope: ['grab'], glide: ['jump', 'glide'] };

interface Row { stage: string; setting: string; help: string; who: string; text: string; saidS: number; shownS: number | null; endS: number; behind: string }

async function shown(id: string, setting: 'normal' | 'easy', help: 'teach' | 'reminders' | 'quiet'): Promise<Row[]> {
  const { RealPlay } = await import('../../src/game/realPlay.ts');
  const { GameEngine } = await import('../../src/game/engine.ts');
  const { GuideQueue, FADE_K } = await import('../../src/game/dotGuide.ts');
  const { engineGuideLine } = await import('../../src/game/dotLines.ts');
  const { lessonDotLine } = await import('../../src/game/lessons.ts');
  const { markMoveDone, movesDone, seenSkills, markSkillSeen } = await import('../../src/game/dotGuideHelp.ts');
  const { DotSay } = await import('../../src/game/dotSay.ts');
  const { emptyGuideView } = await import('../../src/game/dotGuideView.ts');
  const { setDifficulty } = await import('../../src/game/difficulty.ts');
  const { provenSeeds } = await import('../../src/game/gen2/seedList.ts');
  const { stageList } = await import('../inspect/stages.ts');
  const { findRoute } = await import('../inspect/route.ts');
  const { sampleRoute } = await import('../inspect/beats.ts');
  try { localStorage.clear(); } catch { /* none */ }
  const w = globalThis as unknown as { window?: { innerWidth?: number; innerHeight?: number } };
  phonePointer(true);
  if (w.window) Object.assign(w.window, { innerWidth: 390, innerHeight: 844 });
  setDifficulty(setting);
  try {
    const seed = provenSeeds(id)[0] ?? 1;
    const entry = stageList([Number(id.split('-')[0])], seed).stages.find((s) => s.id === id);
    if (!entry) throw new Error(`no stage ${id}`);
    const samples = sampleRoute(findRoute(entry.build(setting === 'easy')));
    const sim = new RealPlay(id, seed);
    const e = sim.e as unknown as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    sim.safe = false;
    e.damagePlayer = () => {};
    const proto = GameEngine.prototype as unknown as Record<string, (...a: unknown[]) => unknown>;
    e.lessonTick = proto.lessonTick.bind(e);
    e.updateCamera = proto.updateCamera.bind(e);
    e.resizeCanvas();
    const said: Array<{ text: string; lesson?: string; o?: Record<string, unknown> }> = [];
    e.callbacks.onLesson = (l: string) => said.push({ text: '', lesson: l });
    e.callbacks.onGuide = (text: string, _s: number, passed?: boolean, o?: Record<string, unknown>) => { if (text && !passed) said.push({ text, o }); };
    const q = new GuideQueue(true);
    q.fadeK = FADE_K;
    q.readDone = true;
    const seen = seenSkills();
    const dot = new DotSay(q, help, seen, movesDone(), true);
    const hush = (l: { kind: string }) => l.kind !== 'danger' && l.kind !== 'must';
    const view = emptyGuideView();
    const rows: Row[] = [];
    const end = samples.length ? samples[samples.length - 1].base : 0;
    let k = 0, wasReveal = false, lastSeg: unknown = null;
    const moves: Record<string, number> = {};
    for (let t = 0; t <= end + 25; t += 1 / 30) {
      while (k + 1 < samples.length && samples[k + 1].base <= t) k++;
      const s = samples[k];
      if (s && s.seg !== lastSeg) { lastSeg = s.seg; for (const m of MOVE_OF[s.seg.kind] ?? []) { if (!moves[m]) markMoveDone(m as never); moves[m] = (moves[m] ?? 0) + 1; } }
      if (s) Object.assign(e.player, { x: s.x, y: s.y, vx: 0, vy: 0, grounded: true, invincibleTimer: 0, hp: e.player.maxHp });
      sim.frame();
      e.watchCaught = false;
      const now = t * 1000;
      for (const x of said.splice(0)) {
        const l = x.lesson ? lessonDotLine(x.lesson as never, 'screen') : engineGuideLine(x.text, id, { dot: true, ...(x.o ?? {}) });
        if (!l) continue;
        if (x.o?.who) rows.push({ stage: id, setting, help, who: String(x.o.who), text: x.text, saidS: +t.toFixed(1), shownS: null, endS: +end.toFixed(1), behind: q.cur ? `${q.cur.line.kind}: ${q.cur.line.text.slice(0, 44)}` : '' });
        dot.say(l, now);
      }
      const reveal = !!(e.guideView(view) as { reveal: boolean }).reveal;
      if (reveal && !wasReveal && q.cur?.line.kind === 'story') { const l = q.cur.line; q.clear((c) => c.key === l.key, now, true); q.push(l, now); }
      wasReveal = reveal;
      q.tick(now, { danger: false, hold: t < 1.5, moveCount: (m: string) => moves[m] ?? 0, ...(reveal ? { hush } : {}) } as never);
      dot.keep(now);
      for (const ev of q.drain()) {
        const l = ev.show.line;
        if (CARDS) console.log(`      ${ev.type === 'start' ? 'UP  ' : `GONE (${ev.why})`.padEnd(4)} ${t.toFixed(1).padStart(6)} s  ${l.kind}${l.move ? `/${l.move}` : ''}${l.laid ? '/laid' : ''}: ${l.text.slice(0, 60)}`);
        if (ev.type === 'start') { const r = rows.find((c) => c.text === l.text && c.shownS === null); if (r) r.shownS = +t.toFixed(1); }
        else {
          if (l.skill && (ev.why === 'done' || (ev.why === 'read' && !l.move))) { markSkillSeen(l.skill); seen.add(l.skill); }
          if (l.next && (ev.why === 'done' || ev.why === 'read')) dot.say(l.next, now);
        }
      }
    }
    return rows;
  } finally {
    setDifficulty('normal');
  }
}

const CARDS = process.argv.includes('--cards');
const HELP = { teach: 'Help', reminders: 'Tips', quiet: 'Skip tips' } as const;
(async () => {
  const ids = (process.argv[2] ?? '').split(',').filter(Boolean);
  if (!ids.length) { console.error('usage: npx tsx tools/engine/storyShown.ts <stage,stage>'); process.exit(2); }
  let never = 0, all = 0;
  for (const id of ids) for (const setting of ['normal', 'easy'] as const) for (const help of [setting === 'easy' ? 'teach' : 'reminders', 'quiet'] as const) {
    const rows = await shown(id, setting, help);
    console.log(`${id} ${setting} ${HELP[help]}${help === 'quiet' ? '' : ' (its default)'}: ${rows.length} story line(s) the stage lays were said; the route ends at ${rows[0]?.endS ?? '?'} s`);
    for (const r of rows) {
      all++;
      if (r.shownS === null) never++;
      console.log(`    ${r.who} at ${r.saidS} s "${r.text.slice(0, 64)}" -> ${r.shownS === null ? 'NEVER ON THE CARD' : `on the card at ${r.shownS} s (${(r.shownS - r.saidS).toFixed(1)} s after${r.shownS > r.endS ? '; AFTER the route\'s end' : ''})`}${r.behind ? ` [up when said: ${r.behind}]` : ''}`);
    }
  }
  console.log(`\n${all} said, ${never} never on the card`);
})();
