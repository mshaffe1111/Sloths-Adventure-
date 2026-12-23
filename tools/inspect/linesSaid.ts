/**
 * WHICH OF A LEVEL'S OWN LINES ARE EVER SAID (ENG-W5E, the lead 12-22): a bot plays the level in the real engine, and everything the engine
 * says goes, with every option it hands over (who, laid, moment, place, thing ...), through Dot's queue as the page runs it (DotGuide.tsx:
 * calm, readDone, fadeK FADE_K, seesScreen, DotSay on the setting's own help, and the same surroundings each tick, the screen's edge
 * among them). firsttimer.ts's own shadow of Dot leaves those options out, so a line the page's queue drops was there still counted said:
 * 5-6 lost two of its best lines so and no test went red (DIRECT-56).
 * NOT the page: nothing is drawn, no perch, story panel, puzzle room or goal count, and he never taps a card away.
 *   npx tsx tools/inspect/linesSaid.ts <level>    the table over the eight PLAYS (about 2 min)
 *   npx tsx tools/inspect/linesSaid.ts <level> <bot> <normal|easy> <upright|sideways> <new|played> <seed>    one play, as JSON
 */
import '../../src/game/headlessDom.ts';
import { GameEngine, type GuideOpts } from '../../src/game/engine.ts';
import { FADE_K, GuideQueue, isUrgent, readMs, repeatHoldPx, wholeHoldPx, type GuideLine, type TickEnv } from '../../src/game/dotGuide.ts';
import { engineGuideLine, passedKeys } from '../../src/game/dotLines.ts';
import { goalNear, goalTooNear, lessonDotLine, lessonOfLine, lessonSaidBy, lessonStale, lessonsSeen, type LessonId } from '../../src/game/lessons.ts';
import { DotSay } from '../../src/game/dotSay.ts';
import { dotHelp, movesDone, seenSkills, tapLearned } from '../../src/game/dotGuideHelp.ts';
import { emptyGuideView, offScreen, viewNow } from '../../src/game/dotGuideView.ts';
import { inDanger, MoveWatch, needsEyes } from '../../src/game/dotGuideWatch.ts';
import { findTarget } from '../../src/game/dotGuidePerch.ts';
import { laidAhead, laidSoon } from '../../src/game/dotTips.ts';
import { thingBehind } from '../../src/game/dotBehind.ts';
import { SPEAKER_KIND, speakerOn } from '../../src/game/speaker.ts';
import { dotPresent, dueLine, hidesFern, wayBox, wayCard, WayPlace, type WayFlag } from '../../src/game/wayside.ts';
import { CAST_BOTS } from './castBots.ts';
import { firstTimer } from './firsttimer.ts';

/** (DotGuide.tsx's own set) */
const GONE_TOPICS = new Set(['trunk', 'vine', 'rope', 'log', 'foe']);

/** from a line's start to its card painted: Dot's flight (GUIDE.flyMs) and the fade (ms; 5-1 on the built page: 0.7 s, once 1.3) */
const FLIGHT_MS = 700;

export interface SaidRow { text: string; at: string; /** s the engine said it (null: never), it came up, it went */ sent: number | null; up: number | null; off: number | null; /** why it was never up */ why: string; x?: number;
  /** how long the player had it to read (s): Dot landed and the card painted, every showing together; and how long its words take (dotGuide.ts readMs) */ seen: number; takes: number }
/** a card as it was up: when (s), how long to read (s; its words take `takes`), why it went, whether it carried the tap's words, and how long it stood read
 *  over a climb, a leap or the door (`over`, s) */
export interface SaidCard { key: string; kind: string; text: string; up: number; seen: number; takes: number; why: string; tap: boolean; over: number }
export interface SaidRun { id: string; bot: string; setting: string; shape: string; save: string; seed: number; end: string; rows: SaidRow[]; ways: SaidRow[]; /** every card that was up, tips too, in order */ cards: SaidCard[] }

/** the lessons a save that has been through Worlds 1 to 4 has had (tools of DIRECT-56, pagebot56.mjs SAVE=played) */
const PLAYED = ['foe', 'nostomp', 'eagle', 'tough', 'gap', 'climb', 'climbdown', 'swing', 'rope', 'bounce', 'crumble', 'moving', 'water', 'fruit', 'heart', 'cage', 'idol', 'power', 'checkpoint', 'shrine'];

// (the engine's own fields, private to it: read here as the harness reads them, realPlay.ts)
type Eng = any; // eslint-disable-line @typescript-eslint/no-explicit-any

export function linesSaid(id: string, bot: keyof typeof CAST_BOTS, setting: 'normal' | 'easy', o: { upright?: boolean; played?: boolean; seed?: number; cap?: number } = {}): SaidRun {
  const [world, mini] = id.split('-').map(Number), seed = o.seed ?? 1;
  let cards: Array<SaidCard & { n: number }> = [];
  const rows = new Map<string, SaidRow>(), ways = new Map<string, SaidRow>(), byKey = new Map<string, SaidRow>();
  let q!: GuideQueue, dot!: DotSay, eng: Eng = null, clock = 0, ratio = 0, t = 0;
  const v = emptyGuideView(), moves = new MoveWatch(), shownWay = new Set<WayFlag>();
  const box = wayBox(world, mini);
  let place = box ? new WayPlace(box) : null, placeAt = 0;
  let wasReveal = false, airMs = 0, nextWay = 0;
  const watch = new Map<GuideLine['key'], { line: GuideLine; at: number; row: SaidRow }>();
  const say = (l: GuideLine, row?: SaidRow) => {
    if (row) { byKey.set(l.key, row); if (!dot.allows(l)) { row.why = `${dotHelp()} does not let it through`; dot.say(l, clock); return; } }
    dot.say(l, clock);
    if (row) watch.set(l.key, { line: l, at: clock, row });
  };
  // (before the engine's first step: a line at the spawn is said in it)
  const G = GameEngine.prototype as unknown as { update(dt: number): void }, U = G.update;
  const hook = (e: Eng) => {
    // (an engine the bot only looks at comes before the one it plays: the last one counts)
    eng = e; cards = []; place = box ? new WayPlace(box) : null; placeAt = 0; rows.clear(); ways.clear(); byKey.clear(); watch.clear(); shownWay.clear(); clock = 0; t = 0; ratio = 0;
    q = new GuideQueue(true);
    q.fadeK = FADE_K; q.readDone = true; q.seesScreen = true; q.tapHint = !tapLearned();
    dot = new DotSay(q, dotHelp(), seenSkills(), movesDone(), true);
    for (const h of e.proto.hints as Array<Record<string, any>>) if (!rows.has(h.text)) rows.set(h.text, { text: h.text, at: `x ${Math.round(h.x)}${h.on ? ` on ${h.on}` : ''}${h.thing ? ` thing ${h.thing}` : ''}`, sent: null, up: null, off: null, seen: 0, takes: 0, why: 'the engine never said it' }); // eslint-disable-line @typescript-eslint/no-explicit-any
  };
  // (the bot puts its own callbacks on after the engine's first step: they are wrapped again)
  let mine: unknown = null;
  const listen = (e: Eng) => {
    const g = e.callbacks.onGuide, l = e.callbacks.onLesson, pr = e.callbacks.onProgressUpdate;
    e.callbacks.onGuide = (text: string, s: number, passed?: boolean, go?: GuideOpts) => {
      g?.(text, s, passed, go as never);
      const a = (go ?? {}) as GuideOpts & Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
      if (passed || !text) { /* (by the page's own keys, DotGuide.tsx passedLine: a story card with its spot passed never left here, and the line after it read as lost, DIRECT-64) */ const c = text ? passedKeys(text, id, dotPresent(world, mini)) : null; q.clear((k) => (c ? c.has(k.key) : k.source === 'engine' && k.kind === 'danger'), clock); return; }
      const row = rows.get(text);
      if (row && row.sent === null) { row.sent = t; row.x = Math.round(e.player.x); row.why = 'waiting at the end'; }
      const l0 = engineGuideLine(text, id, { boss: v.boss, flight: v.flight, dot: dotPresent(world, mini), ms: s * 1000, teach: a.teach, lock: a.lock, who: a.who, warn: a.warn, laid: a.laid, pastX: a.pastX, lost: a.lost, thing: a.thing, gustLane: a.gustLane });
      if (!l0) { if (row) row.why = 'cut: no words for it (dotLines.ts)'; return; }
      if (a.closes) { q.closeAbout(a.closes, dot.allows(l0) ? { ...l0, about: [a.closes] } : null, clock, v.px); return; }
      say({ ...l0, ...(a.about?.length ? { about: a.about } : {}), ...(a.moment ? { moment: a.moment } : {}), ...(a.place ? { place: a.place } : {}) }, row);
    };
    e.callbacks.onLesson = (lid: LessonId, x?: number) => {
      l?.(lid, x);
      const l0 = lessonDotLine(lid, undefined, v.swinging || v.climbing || v.hanging, world);
      const k = l0 && x !== undefined && l0.pastX === undefined ? { ...l0, pastX: x } : l0;
      if (k) say(lessonSaidBy(k, dotPresent(world, mini)));
    };
    e.callbacks.onProgressUpdate = (...a: number[]) => { pr?.(...a); if (a[4] !== undefined) ratio = Math.round(a[4] * 400) / 400; };
    mine = e.callbacks.onGuide;
    e.linesHold = () => q.ownPending(clock);
  };
  G.update = function (this: Eng, dt: number) { if (this !== eng && this.proto?.hints) hook(this); if (this === eng && this.callbacks.onGuide !== mine) listen(this); return U.call(this, dt); };
  const env: TickEnv = {
    danger: false, hold: false, moveCount: (m: Parameters<MoveWatch['count']>[0]) => moves.count(m),
    gone: (l: GuideLine) => !!l.topic && GONE_TOPICS.has(l.topic) && !findTarget(l.topic, v),
    stale: (l: GuideLine) => { const k = lessonOfLine(l); return !!k && lessonStale(k, v); },
    late: (l: GuideLine) => lessonOfLine(l) === 'shrine' && goalTooNear(v),
    nearGoal: () => goalNear(v),
    behind: (l: GuideLine) => l.pastX !== undefined && thingBehind(l.pastX, v),
    voiceless: (l: GuideLine) => !!SPEAKER_KIND[l.who] && !speakerOn(l.who, v.w5, v.px, viewNow(v)),
    offView: (at: { x: number; y: number }) => offScreen(v, at),
  } as unknown as TickEnv;
  const dirOf = () => (v.travel === 'right' ? 1 : v.travel === 'left' ? -1 : 0);
  let end = '', last: { frame(pad: object): void } | null = null;
  try {
    try { localStorage.clear(); if (o.played) { localStorage.setItem('sloth_lessons', JSON.stringify(PLAYED)); } localStorage.setItem('sloth_difficulty', setting); } catch { /* none */ }
    const r = firstTimer(id, seed, (CAST_BOTS as any)[bot][setting], { cap: o.cap ?? 1500, dotSetting: true, fresh: false, portrait: !!o.upright, onFrame: (sim) => { last = sim; frame(sim); } }); // eslint-disable-line @typescript-eslint/no-explicit-any
    end = r.end;
    // (the door: he stands there, the clear card waiting for the level's own lines, engine.ts linesHold, EXIT_LINES_MAX_S. The bot's run ends as he
    //  touches it)
    if (end === 'shrine' && eng) for (let f = 0; f < 30 * 11 && q.ownPending(clock); f++) { last!.frame({}); frame(last!); }
  } finally {
    G.update = U;
  }
  return { id, bot, setting, shape: o.upright ? 'upright' : 'sideways', save: o.played ? 'played' : 'new', seed, end, rows: [...rows.values()], ways: [...ways.values()], cards: cards.map(({ n: _, ...c }) => c) };

  /** one frame of the page's guide, after the engine's */
  function frame(sim: object) {
      t += 1 / 30;
      if (!eng || (sim as { e: unknown }).e !== eng) return;
      eng.guideView(v);
      if (!v.hurt) clock += 1000 / 30;
      moves.step(v);
      airMs = v.grounded || v.climbing || v.swinging || v.hanging || v.gliding ? 0 : airMs + 1000 / 30;
      if (clock >= nextWay) {
        // (an aside that belongs to a place, and the fern's there: DotGuide.tsx does the same)
        if (place?.step(v.py, clock - placeAt)) for (const f of ['L', 'F'] as const) if (q.leave(`story:${f}`, clock)) shownWay.delete(f);
        placeAt = clock;
        nextWay = clock + 200;
        const has = (f: WayFlag) => shownWay.has(f);
        const due = dueLine({ world, mini, ratio, playedMs: clock, things: v.things, shownL: has('L'), shownH: has('H'), shownI: has('I'), shownJ: has('J'), shownK: has('K'), shownM: has('M'), shownN: has('N'), shownP: has('P'), fernOpen: !!place && hidesFern(world, mini), shownF: has('F'), px: v.px, py: v.py, offFeet: !v.onFeet, lineUnread: q.unread('story:L', clock), moments: v.moments } as never);
        if (due && !q.has(`story:${due.flag}`)) {
          shownWay.add(due.flag);
          const row: SaidRow = { text: due.line.text, at: `aside ${due.flag}`, sent: t, up: null, off: null, seen: 0, takes: 0, why: 'waiting at the end', x: Math.round(v.px) };
          ways.set(due.line.text, row);
          say({ key: `story:${due.flag}`, text: due.line.text, kind: due.flag === 'F' ? 'info' : 'story', who: due.line.who, source: 'story', ...wayCard(due.flag) } as GuideLine, row);
        }
      }
      if (v.reveal && !wasReveal && q.cur?.line.kind === 'story') { const { line: l, away } = q.cur; q.clear((k) => k.key === l.key, clock, true); if (!away) q.push(l, clock); }
      wasReveal = v.reveal;
      q.tick(clock, { ...env, danger: !v.flight && (inDanger(v) || v.boss || v.chase || airMs > 300), hold: t < 1.5, swinging: v.swinging, px: v.px, py: v.py, eyes: needsEyes(v), hush: v.reveal ? (l: GuideLine) => !isUrgent(l) : undefined,
        laidAhead: (l: GuideLine) => !!l.mech && laidAhead(l.mech, v.hints, v.px, dirOf()), laidSoon: () => laidSoon(v.hints, v.px, dirOf(), repeatHoldPx(v.vx)), laidWhole: () => laidSoon(v.hints, v.px, dirOf(), wholeHoldPx(v.vx)) } as TickEnv);
      // (she lands beside the thing about a second after her line starts, and the card is up from then: DotGuide.tsx, GuideQueue.onScreen)
      if (q.cur && !q.cur.onScreen && clock - q.cur.startedAt >= FLIGHT_MS) q.onScreen(clock);
      const upNow = q.cur?.onScreen && !q.cur.away ? byKey.get(q.cur.line.key) : undefined;
      if (upNow) { upNow.seen += 1 / 30; upNow.takes = readMs(q.cur!.line.text) / 1000; }
      if (q.cur?.onScreen && !q.cur.away) {
        const s = q.cur, takes = readMs(s.line.text) / 1000;
        let c = cards[cards.length - 1];
        if (c?.n !== s.n) cards.push((c = { n: s.n, key: s.line.key, kind: s.line.kind, text: s.line.text, up: t, seen: 0, takes, why: 'up at the end', tap: !!s.hint, over: 0 }));
        c.seen += 1 / 30;
        if (c.seen > takes + 0.1 && (needsEyes(v) || goalNear(v))) c.over += 1 / 30;
      }
      dot.keep(clock);
      for (const l of q.takeDropped()) { if (l.place?.key) eng.tipUntaught(l.place.key); const k = lessonOfLine(l); if (k && !lessonsSeen().has(k)) eng.lessonUntaught(k); }
      for (const ev of q.drain()) {
        const row = byKey.get(ev.show.line.key), gone = ev.type === 'end' ? cards.find((k) => k.n === ev.show.n) : undefined;
        if (gone && ev.type === 'end') gone.why = ev.why;
        if (ev.type === 'start') { if (row && row.up === null) { row.up = t; row.why = ''; } }
        else { if (row && row.off === null) row.off = t; const l = ev.show.line; if (l.next && (ev.why === 'done' || ev.why === 'read' || ev.why === 'tapped')) say(l.next); }
      }
      for (const [key, w] of watch) {
        if (w.row.up !== null) { watch.delete(key); continue; }
        if (q.has(key)) continue;
        const m = w.line.moment, age = ((clock - w.at) / 1000).toFixed(1);
        w.row.why = `dropped after ${age} s at x ${Math.round(v.px)}${m ? (offScreen(v, m) ? `, its moment's place (${Math.round(m.x)}, ${Math.round(m.y)}) off the screen` : ', its moment over (LATE.momentMs)') : ''}, up then: ${q.cur?.line.text ?? 'nothing'}`;
        watch.delete(key);
      }
  }
}

/** the eight plays a level is counted by: a grown-up and a kid, both settings, both ways up, a brand-new save and one that knows the moves (seed 1,
 *  the bots' own keys) */
export const PLAYS = [
  ['adult', 'normal', 'sideways', 'played'], ['kid', 'easy', 'upright', 'new'], ['kid', 'normal', 'upright', 'played'], ['adult', 'easy', 'sideways', 'new'],
  ['kid', 'normal', 'sideways', 'new'], ['adult', 'normal', 'upright', 'new'], ['kid', 'easy', 'sideways', 'played'], ['adult', 'easy', 'upright', 'played'],
] as const;

if (process.argv[1]?.endsWith('linesSaid.ts')) {
  const [id, bot, setting, shape, save, seed] = process.argv.slice(2);
  if (bot) console.log(JSON.stringify(linesSaid(id, bot as never, setting as 'normal' | 'easy', { upright: shape === 'upright', played: save === 'played', seed: Number(seed ?? 1) })));
  else {
    // (the table: how many of the plays had the line up, how many had it to read its whole reading time, and why where it was never up)
    const T = new Map<string, { up: number; whole: number; of: number; seen: number[]; why: string[] }>();
    for (const [b, s, h, v] of PLAYS) {
      const r = linesSaid(id, b, s, { upright: h === 'upright', played: v === 'played' });
      for (const q of [...r.rows, ...r.ways]) {
        const k = `${q.at} | ${q.text}`, t = T.get(k) ?? { up: 0, whole: 0, of: 0, seen: [], why: [] };
        T.set(k, t);
        t.of++; t.seen.push(+q.seen.toFixed(1));
        if (q.up !== null) t.up++; else t.why.push(`${b} ${s} ${h} ${v}: ${q.why}`);
        if (q.takes && q.seen >= q.takes - 0.05) t.whole++;
      }
    }
    for (const [k, t] of T) { console.log(`up ${t.up}/${t.of}  read whole ${t.whole}/${t.of}  (${Math.min(...t.seen)} to ${Math.max(...t.seen)} s)  ${k}`); for (const w of t.why) console.log(`      ${w}`); }
  }
}
