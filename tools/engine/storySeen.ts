// ENG-33H: is a story line a stage's data lays SEEN? The REAL engine on a toy row (realPlay.ts; the says are fired by engine.ts as in
// the game) and the REAL queue as the phone runs it (GuideQueue readDone on, fadeK FADE_K, DotSay on the help setting asked for), a
// fresh device. Pokey is walked as a player walks the end of such a level: he stands at the closing until its stamp has broken the
// wall, walks on past the wall at a run, and stands short of the exit. What the engine says goes through dotLines.ts engineGuideLine
// with the options the engine handed over (teach, who, laid), exactly as DotGuide.tsx passes them. `aside`: one of the game's own
// story asides (a wayside line: kind story, 60 s wait, as DotGuide.tsx makes them) is said as he sets off from the broken wall (2 s in
// for a follower), so a card of that kind is up when the level's lines are said.
// A moment the camera shows (PieceHost.show; read off the engine's own guideView().reveal, as the page reads it) hushes all but the
// urgent lines, and a story card up as one begins steps out of the way and comes back after: both exactly as DotGuide.tsx does.
import '../../src/game/headlessDom.ts';
import type { DirectLevel } from '../../src/game/direct/lay.ts';

export interface SeenLine { text: string; kind: string; laid: boolean; askedMs: number; shownMs: number | null; endedMs: number | null; why: string | null }
export interface Seen {
  /** every line the engine or the aside said, in the order said */
  lines: SeenLine[];
  /** the words on the card, in the order the cards came up */
  cards: string[];
  /** ms the camera was showing something (the giant's look-back, tell, stamp), and the cards that came up inside one */
  revealMs: number;
  duringReveal: string[];
  /** the longest single such moment, ms; and the ms a story card was UP inside one */
  longestRevealMs: number;
  storyUpInRevealMs: number;
}

export async function storySeen(level: DirectLevel, setting: 'normal' | 'easy', help: 'teach' | 'reminders' | 'quiet', opt: { aside?: string; standAt?: number; walkFrom?: 'closing'; follow?: boolean; secs?: number } = {}): Promise<Seen> {
  const { RealPlay } = await import('../../src/game/realPlay.ts');
  const { GuideQueue, FADE_K, isUrgent } = await import('../../src/game/dotGuide.ts');
  const { engineGuideLine } = await import('../../src/game/dotLines.ts');
  const { movesDone, seenSkills } = await import('../../src/game/dotGuideHelp.ts');
  const { DotSay } = await import('../../src/game/dotSay.ts');
  const { emptyGuideView } = await import('../../src/game/dotGuideView.ts');
  const { setDifficulty } = await import('../../src/game/difficulty.ts');
  const { GAIT_TOY, TOY, gaitCfg } = await import('../../src/game/direct/gaitHarness.ts');
  const { withGaitToy } = await import('../../src/game/direct/gaitPlayHarness.ts');
  const { has, rearmost } = await import('../../src/game/pieces/gaitPiece.ts');
  try { localStorage.clear(); } catch { /* none */ }
  setDifficulty(setting);
  try {
    return withGaitToy(() => {
      const sim = new RealPlay(GAIT_TOY, 1, gaitCfg);
      const e = sim.e as unknown as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
      const piece = (e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'gait') as unknown as import('../../src/game/pieces/gaitPiece.ts').GaitPiece;
      const close = piece.runs[piece.runs.length - 1];
      const said: Array<{ text: string; o?: Record<string, unknown> }> = [];
      e.callbacks.onGuide = (text: string, _s: number, passed?: boolean, go?: Record<string, unknown>) => { if (text && !passed) said.push({ text, o: go }); };
      const q = new GuideQueue(true);
      q.fadeK = FADE_K;
      q.readDone = true;
      const dot = new DotSay(q, help, seenSkills(), movesDone(), true);
      const lines: SeenLine[] = [], cards: string[] = [], duringReveal: string[] = [];
      const hush = (l: { kind: string }) => !isUrgent(l as never);
      const exitX = (e.currentStage.exitTotemX as number) - 60;
      let x = opt.follow ? 760 : (close.def.from as number) + 100, revealMs = 0, asideSaid = false, wasReveal = false, runMs = 0, longestRevealMs = 0, storyUpInRevealMs = 0;
      const view = emptyGuideView();
      const secs = opt.secs ?? 75;
      for (let t = 0; t <= secs; t += 1 / 30) {
        if (opt.follow) {
          // (an honest follower of whichever stretch has the body: he walks while it walks and he is behind it)
          const r = piece.runs.find((g) => has(g)) ?? piece.runs[0];
          if ((r.s.phase === 'walk' || r.s.phase === 'home') && r.beat.walking && x < rearmost(r) - 60) x += 200 / 30;
        } else if (close.s.broke) x = Math.min(opt.standAt ?? exitX, x + 200 / 30);
        sim.stand(x, TOY.floor);
        sim.frame({});
        const now = t * 1000;
        if (opt.aside && !asideSaid && (opt.follow ? t >= 2 : close.s.broke)) {
          asideSaid = true;
          const l = { key: 'story:aside', text: opt.aside, kind: 'story' as const, who: 'Dot' as const, source: 'story' as const, waitMs: 60000 };
          lines.push({ text: l.text, kind: l.kind, laid: false, askedMs: now, shownMs: null, endedMs: null, why: null });
          dot.say(l as never, now);
        }
        for (const s of said.splice(0)) {
          const l = engineGuideLine(s.text, GAIT_TOY, { dot: true, ...(s.o ?? {}) });
          if (!l) continue;
          lines.push({ text: l.text, kind: l.kind, laid: !!l.laid, askedMs: now, shownMs: null, endedMs: null, why: null });
          dot.say(l, now);
        }
        const reveal = !!(e.guideView(view) as { reveal: boolean }).reveal;
        runMs = reveal ? runMs + 1000 / 30 : 0;
        longestRevealMs = Math.max(longestRevealMs, runMs);
        if (reveal) revealMs += 1000 / 30;
        // (DotGuide.tsx: a reveal begins with a story aside up: it steps out of the way, and comes back after)
        if (reveal && !wasReveal && q.cur?.line.kind === 'story') { const l = q.cur.line; q.clear((c) => c.key === l.key, now, true); q.push(l, now); }
        wasReveal = reveal;
        q.tick(now, { danger: false, hold: t < 1.5, moveCount: () => 0, ...(reveal ? { hush } : {}) } as never);
        dot.keep(now);
        if (reveal && q.cur?.line.kind === 'story') storyUpInRevealMs += 1000 / 30;
        for (const ev of q.drain()) {
          const rec = lines.find((l) => l.text === ev.show.line.text && (ev.type === 'start' ? l.shownMs === null : l.endedMs === null));
          if (ev.type === 'start') { cards.push(ev.show.line.text); if (rec) rec.shownMs = now; if (reveal) duringReveal.push(ev.show.line.text); }
          else if (rec) { rec.endedMs = now; rec.why = ev.why; }
        }
      }
      return { lines, cards, revealMs, duringReveal, longestRevealMs, storyUpInRevealMs };
    }, level);
  } finally {
    setDifficulty('normal');
  }
}
