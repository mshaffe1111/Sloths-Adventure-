/**
 * touchReplay — the testers' recorded fingers (the Sloths control tests sheet, playRecorder.ts) played back through the touch rules
 * (src/game/touchGestures.ts), to count how often a clear gesture is misread, per player and per way the phone was held.
 *
 *   npx tsx tools/qa/touchReplay.ts <decoded.json> [since=2026-10-23]   (the day the recordings arrived)
 *
 * <decoded.json> is the sheet's Sessions rows decoded (gz64 → the log lines): [{ who, session, part, device, build, lines }].
 * Fetch the sheet with the Sheets connector and decode it with tools/qa/touchReplayDecode.py; the decoded file stays out of git.
 *
 * Only the recogniser is replayed: what the game told it (in the air, on a vine, a swing, a rope) comes from Pokey's recorded state at
 * that moment ('p' lines), so a gesture is judged in the situation the tester was really in. The refined rules are on, jump
 * help is off (the defaults; HELP=on); nothing is near enough to kick (the recordings do not say, and most flicks have nothing near).
 *
 * What it counts (each finger, from down to up, is one touch; its best flick is its quickest rise from a low point within 150 ms):
 *   - ground flicks: Pokey on the ground, a touch whose flick rose 18 px or more at 0.4 px/ms or faster, at least 1.2x as far up as
 *     across, and that lifted within 150 ms of the rise ending. "Clear" ones rose 34 px or more (the old jump distance), "short" 18 to 34.
 *     A clear one may stay on the glass afterwards (a steering thumb's flick); a short one must lift. A second finger's flick must start
 *     within 250 ms of it going down. A miss is no jump from that touch;
 *     a punch is the worst miss.
 *   - false jumps: Pokey on the ground, a touch that never rose 12 px within 150 ms (a tap, a steer, a wobble), and it jumped.
 *   - vine strokes: Pokey on a trunk or a liana, a touch that rose 34 px or more. One with a quick flick anywhere in it (21 to 60 degrees
 *     over at 0.44 px/ms or faster along its path: the players' own let-goes, swingSlide.test.ts) should let go; one without, whose best
 *     rise is within 15 degrees of vertical (straight) or more slanted but slower or shallower than that (slanted), should only climb. A
 *     quick stroke that a slow climb led straight into (rising 8 px or more in the 100 ms before, slower than 0.44 px/ms) is a climb that
 *     bends over, which should climb too (the report's CT-3). A second finger's straight stroke is counted apart (CT-5 waits for Matt's call).
 *   - second jumps: a touch that fired two jumps; how many of the second came off a rise slower than 0.3 px/ms (a thumb drifting, CT-24).
 *   - rests: a second finger held still half a second or more (a resting thumb): how many threw a mega, and how many of the flicks up
 *     that the same finger then made did not jump.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { DEFAULT_JUMP_HELP } from '../../src/game/jumpHelp.ts';
import { TouchGestures, TUNING, type GestureSink, applyTouchSensitivity } from '../../src/game/touchGestures.ts';

type Line = (string | number)[];
interface Row { arrived: string; who: string; session: string; part: number; device: string; build: string; lines: Line[] }

const file = process.argv[2];
const since = process.argv[3] ?? '2026-10-23';
/** the day each recording arrived is what counts (testers kept playing older builds) */
if (!file) throw new Error('usage: touchReplay.ts <decoded.json> [since]');
const rows: Row[] = JSON.parse(readFileSync(file, 'utf8'));
/** TUNE='{"vineLeapDeg":26}' tries other numbers in the touch rules (for tuning by replay) */
if (process.env.TUNE) Object.assign(TUNING, JSON.parse(process.env.TUNE));
/** SENS=1.35 replays at another touch sensitivity (the menu's slider, CT-28) */
if (process.env.SENS) applyTouchSensitivity(Number(process.env.SENS));

const PLAYERS = ['Mike', 'yana', 'Cheddarbob', 'Jane', 'Steph', 'Matt', 'Sasa', 'Sally', 'Jen'];
const nameOf = (w: string) => {
  const s = w.trim();
  const hit = PLAYERS.find((p) => s.toLowerCase().startsWith(p.toLowerCase()));
  return hit ?? 'others';
};

interface Sample { t: number; x: number; y: number }
interface Touch {
  id: number;
  pts: Sample[];
  up?: number;
  cancelled?: boolean;
  /** decisions the replayed rules made for this finger */
  did: string[];
  /** when each of its jumps fired */
  jt: number[];
  /** when each of its pulls down counted */
  pulls?: number[];
  /** how long after it landed it first steered (ms) */
  mt?: number;
  /** every way it sent him, with the time (PUSH=1) */
  ways?: { t: number; d: string; holds: boolean }[];
  /** it landed on the steering hand's half */
  near?: boolean;
  /** when each of its punches fired (a jab cancelled as the finger moved off is taken back: CT-17) */
  pt: number[];
  /** Pokey's state when it went down, and at its best flick */
  st0: string;
  held: 'portrait' | 'landscape';
  who: string;
  /** it went down while another finger was down */
  second: boolean;
}

/** its best flick: the biggest rise from a low point within 150 ms, with how fast, how far across and when it ended */
function bestFlick(pts: Sample[]): { rise: number; across: number; ms: number; tEnd: number; tStart: number; lowI: number; endI: number } {
  let best = { rise: 0, across: 0, ms: 1, tEnd: 0, tStart: 0, lowI: 0, endI: 0 };
  for (let j = 1; j < pts.length; j++) {
    for (let i = j - 1; i >= 0 && pts[j].t - pts[i].t <= 150; i--) {
      const rise = pts[i].y - pts[j].y;
      if (rise > best.rise) best = { rise, across: pts[j].x - pts[i].x, ms: Math.max(1, pts[j].t - pts[i].t), tEnd: pts[j].t, tStart: pts[i].t, lowI: i, endI: j };
    }
  }
  return best;
}

const sessions = new Map<string, Row[]>();
for (const r of rows) {
  if ((r.arrived ?? '') < since) continue;
  const k = `${r.who}|${r.session}`;
  if (!sessions.has(k)) sessions.set(k, []);
  sessions.get(k)!.push(r);
}

const touches: Touch[] = [];
for (const parts of sessions.values()) {
  parts.sort((a, b) => a.part - b.part);
  const who = nameOf(parts[0].who);
  const lines = parts.flatMap((p) => p.lines.map((l) => ({ l, dev: p.device }))).sort((a, b) => (a.l[1] as number) - (b.l[1] as number));
  const devOf = (dev: string) => {
    const m = /(\d+)x(\d+)\s+(portrait|landscape)/.exec(dev);
    return m ? { w: Number(m[1]), h: Number(m[2]), held: m[3] as 'portrait' | 'landscape' } : { w: 400, h: 800, held: 'portrait' as const };
  };
  let dev = devOf(parts[0].device);
  let state = 'g';
  let jumpsSinceGround = 0;
  let current: Touch | null = null;
  const live = new Map<number, Touch>();
  const sink: GestureSink = {
    move: (d) => {
      current?.did.push(`move:${d}`);
      if (current) (current.ways ??= []).push({ t: clockT, d, holds: onVineNow() || state === 'h' });
      // (when a lone first finger first steered, from when it landed: CT-8)
      if (current && d !== 'none' && current.mt === undefined) current.mt = clockT - current.pts[0].t;
    },
    duck: (on) => current?.did.push(on ? 'duck' : 'duckOff'),
    pull: () => { current?.did.push('pull'); if (current) (current.pulls ??= []).push(clockT); },
    jumpPress: (_lean, slant) => {
      // (a standing flick leaning 35 degrees or more now carries him: CT-27)
      if (slant && state === 'g' && jumpsSinceGround === 0) current?.did.push(`slant:${slant}`);
      jumpsSinceGround++;
      if (onVineNow()) current?.did.push('jumpV');
      else current?.did.push('jump');
      current?.jt.push(clockT);
      vineHold = '';
    },
    jumpRelease: () => {},
    punch: () => {
      current?.did.push('punch');
      current?.pt.push(clockT);
    },
    punchCancel: () => {
      const i = current ? current.did.lastIndexOf('punch') : -1;
      if (i >= 0) {
        current!.did.splice(i, 1, 'jabX');
        current!.pt.pop();
      }
    },
    kick: () => current?.did.push('kick'),
    mega: () => current?.did.push('mega'),
    climb: (d) => current?.did.push(`climb:${d}`),
    feedback: () => {},
  };
  // the state is the recording's, and the old live rules sometimes let go of a vine where the replayed ones would not: while a finger that
  // went down on the vine is still down and the replayed rules have not let go, he is still on it ('c' or 's'; '' when not held)
  let vineHold = '';
  let clockT = 0;
  const onVineNow = () => state === 'c' || state === 's' || vineHold !== '';
  /** jump help as the game has it by default (jumpHelp.ts: off since 2026-10-31); HELP=on replays with it on, as the numbers in the older reports were made */
  const assist = process.env.HELP ? process.env.HELP !== 'off' : DEFAULT_JUMP_HELP !== 'off';
  /** HAND=right replays with Steer with: Right (CT-28) */
  const hand = process.env.HAND === 'right' ? 'right' : 'left';
  const g = new TouchGestures(sink, () => dev.w, {
    steerHand: () => hand,
    assist: () => assist,
    air: () => state === 'a' && jumpsSinceGround < 2,
    megaReady: () => true,
    refined: () => true,
    kickNear: () => false,
    onVine: onVineNow,
    onSwing: () => (vineHold || state) === 's',
    onRope: () => state === 'h',
    /** a pull down counts everywhere but on what he climbs (engine.ts). Whether he stood before a vine (atVine), on a branch or on a lamp road the recording does not say */
    downs: () => !onVineNow(),
    inCover: () => false,
  });
  let nextTick = 0;
  // (a finger whose lift was never reported: the game lets it go as the next one lands, TouchController.tsx keepOnly, CT-16. Each finger's last word:)
  const lastOf = new Map<number, Line>(), ghosts = new Set<Line>();
  for (const { l } of lines) if (l[0] === 'd' || l[0] === 'm' || l[0] === 'u' || l[0] === 'c') { const id = l[2] as number, was = lastOf.get(id); if (l[0] === 'd' && was && was[0] !== 'u' && was[0] !== 'c') ghosts.add(was); lastOf.set(id, l); }
  for (const l of lastOf.values()) if (l[0] !== 'u' && l[0] !== 'c') ghosts.add(l);
  const gone = new Set<number>();
  for (const { l, dev: d } of lines) {
    const t = l[1] as number;
    clockT = t;
    // the 30 ms clock that drives holds and undecided fingers (TouchController.tsx)
    while (g.active && nextTick <= t) {
      // (a tick's decision belongs to the undecided or second finger: the steering one only acts on its own moves)
      const others = [...live.values()].filter((q) => q.second || live.size === 1);
      current = others[others.length - 1] ?? null;
      g.tick(nextTick);
      nextTick += 30;
    }
    if (!g.active) nextTick = t + 30;
    if (l[0] === 'p') {
      const s = String(l[6]).charAt(0);
      if (s === 'g' || s === 'c' || s === 's' || s === 'h' || s === 'k') jumpsSinceGround = 0;
      state = s === 'k' ? 'g' : s;
      continue;
    }
    if (l[0] !== 'd' && l[0] !== 'm' && l[0] !== 'u' && l[0] !== 'c') continue;
    const id = l[2] as number;
    if (ghosts.has(l)) gone.add(id); else gone.delete(id);
    if (l[0] === 'd') {
      for (const q of gone) if (q !== id || !ghosts.has(l)) { g.cancelFinger(q, t); const tq = live.get(q); if (tq) tq.cancelled = true; live.delete(q); }
      gone.clear();
      if (ghosts.has(l)) gone.add(id);
      dev = devOf(d);
      // (the device line is noted once a part: a phone turned during it shows touches past its width, and it is sideways now)
      if ((l[3] as number) > dev.w) dev = { w: dev.h, h: dev.w, held: dev.held === 'portrait' ? 'landscape' : 'portrait' };
      if (state === 'c' || state === 's') vineHold = state;
      const tch: Touch = { id, pts: [{ t, x: l[3] as number, y: l[4] as number }], did: [], jt: [], pt: [], st0: vineHold || state, held: dev.held, who, second: live.size > 0, near: hand === 'right' ? (l[3] as number) > dev.w / 2 : (l[3] as number) < dev.w / 2 };
      live.set(id, tch);
      touches.push(tch);
      current = tch;
      g.down(id, l[3] as number, l[4] as number, t);
      continue;
    }
    const tch = live.get(id);
    current = tch ?? null;
    if (l[0] === 'm') {
      tch?.pts.push({ t, x: l[3] as number, y: l[4] as number });
      g.move(id, l[3] as number, l[4] as number, t);
    } else if (l[0] === 'u') {
      if (tch) {
        tch.pts.push({ t, x: l[3] as number, y: l[4] as number });
        tch.up = t;
      }
      g.up(id, l[3] as number, l[4] as number, t);
      live.delete(id);
      if (live.size === 0) vineHold = '';
    } else {
      if (tch) tch.cancelled = true;
      g.cancelFinger(id, t);
      live.delete(id);
      if (live.size === 0) vineHold = '';
    }
  }
}

/** LIST=<file> writes every touch's decisions, one line each, to compare two versions of the rules */
if (process.env.LIST) {
  const out = touches.map((tc, i) => `${i} ${tc.who} ${tc.second ? 2 : 1} ${tc.did.join(',')} | ${tc.pts.slice(0, 14).map((p) => `${Math.round(p.t - tc.pts[0].t)}:${Math.round(p.x - tc.pts[0].x)},${Math.round(p.y - tc.pts[0].y)}`).join(' ')}`);
  writeFileSync(process.env.LIST, out.join('\n'));
}

// CURL=1: after a flick's jump on the ground, how thumbs really end. Totals only, no player's name. A: a lone finger on the other half that goes over (past 16 px from where it landed): how long it stays after that, and
// how far over it ends. B: a thumb that was running him as it jumped, 120 ms later: how far back from where it jumped, and whether it stays
if (process.env.CURL) {
  const held = [40, 80, 120, 180, 260, 400, 1e9], far = [16, 26, 36, 50, 80, 1e9], back = [-1e9, 5, 10, 16, 20, 26, 32, 40, 60, 1e9];
  const lab = (b: number[], i: number) => (b[i] >= 1e9 ? `>${b[i - 1]}` : `<=${b[i]}`), idx = (b: number[], v: number) => b.findIndex((q) => v <= q);
  const at = (tc: Touch, t: number) => { let q = tc.pts[0]; for (const r of tc.pts) if (r.t <= t) q = r; return q; };
  const A = held.map(() => far.map(() => 0)), rises = held.map(() => 0), B = back.map(() => [0, 0, 0]); let lone = 0, over = 0;
  for (const tc of touches) {
    const j = tc.jt[0]; if (tc.cancelled || tc.up === undefined || j === undefined || tc.st0 !== 'g' || !tc.did.includes('jump')) continue;
    const before = tc.did.slice(0, tc.did.indexOf('jump')).filter((d) => d.startsWith('move:')).pop();
    const end = tc.pts[tc.pts.length - 1], x0 = tc.pts[0].x;
    if (!tc.second && !tc.near && (!before || before === 'move:none')) {
      lone++; const c = tc.pts.find((q) => q.t >= j && Math.abs(q.x - x0) > 16); if (!c) continue; over++;
      const h = idx(held, tc.up - c.t); A[h][idx(far, Math.abs(end.x - x0))]++;
      const last = at(tc, tc.up - 1), prev = at(tc, tc.up - 50); if (Math.hypot(last.x - prev.x, last.y - prev.y) < 6) rises[h]++;
    } else if (before && before !== 'move:none' && tc.up > j + 120) {
      const s = before === 'move:right' ? 1 : -1, b = idx(back, (at(tc, j).x - at(tc, j + 120).x) * s), stays = tc.up - j - 120; B[b][stays < 60 ? 0 : stays < 200 ? 1 : 2]++;
    }
  }
  console.log(`A: ${lone} lone flicks from the other half, ${over} go over 16 px. Rows: ms it stays after that; columns: px over at the end`);
  console.log(['', ...far.map((_, i) => lab(far, i)), 'at rest as it lifts'].join('\t')); held.forEach((_, h) => console.log([lab(held, h), ...A[h], rises[h]].join('\t')));
  console.log('B: a running thumb, 120 ms after its jump. Rows: px back from where it jumped; columns: lifts within 60 ms, within 200, stays'); back.forEach((_, i) => { if (i) console.log([lab(back, i), ...B[i]].join('\t')); });
  process.exit(0);
}

// PUSH=1: the other half's lone flicks from the ground, told apart by their path alone, and what the rules did with each kind. Totals only, no player's name. The line (12-24): a push goes on 150 ms after the flick's
// end, 30 px and mostly sideways, or lies still for 300 ms, 30 px over; a curl lifts within 150 ms of that end; the rest is between
if (process.env.PUSH) {
  const kinds: Record<string, { n: number; steers: number; short: number; wait: number[] }> = {}, deaf: Record<string, number> = {}, slid: Record<string, number[]> = {}, bent: Record<string, number[]> = {}, late = { n: 0 }, spun = { n: 0, held: [0, 0, 0, 0, 0], back: [0, 0, 0, 0] };
  const at = (tc: Touch, t: number) => { let q = tc.pts[0]; for (const r of tc.pts) if (r.t <= t) q = r; return q; };
  for (const tc of touches) {
    const j = tc.jt[0]; if (tc.cancelled || tc.up === undefined || j === undefined || tc.st0 !== 'g' || !tc.did.includes('jump')) continue;
    const k0 = tc.did.indexOf('jump'), before = tc.did.slice(0, k0).filter((d) => d.startsWith('move:')).pop() ?? 'move:none', after = tc.did.slice(k0).filter((d) => d.startsWith('move:'));
    // (a running thumb that slid home after its flick's rise and stays: is he stopped or turned while it is still down (its lift does not count), within half a second of the rise's end? By how far it slid in 0.3 s, nothing taken hold of)
    if (before !== 'move:none') {
      const s = before === 'move:right' ? 1 : -1, f = bestFlick(tc.pts.filter((q) => q.t <= j + 200)), e = Math.max(f.tEnd, j), on = (at(tc, e).x - at(tc, e + 300).x) * s, w = (tc.ways ?? []).find((q) => q.t > j && q.t <= e + 500 && q.t < tc.up! && `move:${q.d}` !== before);
      if (tc.up > e + 500 && on >= 20 && !w?.holds) { const key = on < 30 ? '20 to 30 px' : on < 45 ? '30 to 45' : on < 70 ? '45 to 70' : 'over 70', q = (slid[key] ??= [0, 0, 0]); q[0]++; if (w) q[w.d === 'none' ? 1 : 2]++; else if (process.env.SLID && on >= 45) console.log(`${touches.indexOf(tc)} slid ${Math.round(on)}, runs on | ${tc.pts.filter((z) => z.t >= e - 150 && z.t <= e + 500).map((z) => `${Math.round(z.t - e)}:${Math.round((z.x - at(tc, e).x) * s)},${Math.round(z.y - at(tc, e).y)}`).join(' ')}`); }
    }
    // (a running thumb whose jump is followed within 0.4 s by the other way: how long that lasts, and how far it had slid back by then)
    // (a running thumb whose flick had bent home more than 36 px as its rise ended, and that stays down 0.3 s after: by whether it had gone further across than up, and how far it slid on home in those 0.3 s:
    // is he stopped or turned, and when? BENT=1 lists their paths from the low point, no names)
    if (before !== 'move:none') {
      const s = before === 'move:right' ? 1 : -1, f = bestFlick(tc.pts.filter((q) => q.t <= j + 200)), e = f.tEnd, low = tc.pts[f.lowI], home = (low.x - at(tc, e).x) * s;
      if (e >= j - 1 && home > 36 && tc.up > e + 300) {
        const on = (at(tc, e).x - at(tc, e + 300).x) * s, key = `${home <= f.rise ? 'no further across than up' : 'further across than up'}, ${on < 0 ? 'comes back out' : on < 30 ? 'slides under 30 px more' : on < 60 ? '30 to 60 px more' : 'over 60 px more'}`, b = (bent[key] ??= [0, 0, 0, 0, 0, 0]); b[0]++;
        const w = (tc.ways ?? []).find((q) => q.t > low.t && q.t <= e + 300 && `move:${q.d}` !== before); if (w) b[w.holds ? 5 : w.t < j ? 1 : w.t <= e ? 2 : w.d === 'none' ? 3 : 4]++;
        if (process.env.BENT) console.log(`${touches.indexOf(tc)} | ${key} | ${w ? `${w.d} ${Math.round(w.t - e)}${w.holds ? ' HOLDS' : ''}` : 'runs on'} | jump ${Math.round(j - e)} | ${tc.pts.filter((q) => q.t >= low.t && q.t <= e + 300).map((q) => `${Math.round(q.t - e)}:${Math.round((q.x - low.x) * s)},${Math.round(q.y - low.y)}`).join(' ')}`);
      }
    }
    if (before !== 'move:none') {
      const w = (tc.ways ?? []).find((q) => q.t > j && q.t <= j + 400 && q.d !== 'none' && `move:${q.d}` !== before);
      if (!w && (tc.ways ?? []).some((q) => q.t > j + 400 && q.t <= j + 1500 && q.d !== 'none' && `move:${q.d}` !== before)) late.n++;
      if (w) { const next = (tc.ways ?? []).find((q) => q.t > w.t), ms = (next?.t ?? tc.up) - w.t, px = Math.abs(at(tc, j).x - at(tc, w.t).x); spun.n++; spun.held[ms < 50 ? 0 : ms < 100 ? 1 : ms < 200 ? 2 : ms < 400 ? 3 : 4]++; spun.back[px < 30 ? 0 : px < 45 ? 1 : px < 70 ? 2 : 3]++; }
    }
    if (tc.second || tc.near || before !== 'move:none') continue;
    const e = bestFlick(tc.pts).tEnd, pe = at(tc, e), x0 = tc.pts[0].x; let kind = tc.up - e <= 150 ? 'curl, lifts within 150 ms' : 'between';
    if (kind === 'between') for (const q of [...tc.pts, { t: tc.up, x: at(tc, tc.up).x, y: at(tc, tc.up).y }]) {
      if (q.t >= e + 150 && Math.abs(q.x - pe.x) >= 30 && Math.abs(q.x - pe.x) >= 1.2 * Math.abs(q.y - pe.y)) { kind = 'push, goes on'; break; }
      const r = at(tc, q.t - 300); if (q.t - 300 >= e && Math.abs(q.x - x0) >= 30 && tc.pts.every((z) => z.t < q.t - 300 || z.t > q.t || Math.hypot(z.x - r.x, z.y - r.y) < 6)) { kind = 'push, lies there'; break; }
    }
    if (kind === 'between' && Math.max(...tc.pts.map((q) => Math.abs(q.x - x0))) < 30) kind = 'never 30 px over';
    const c = (kinds[kind] ??= { n: 0, steers: 0, short: 0, wait: [] }); c.n++;
    if (!after.some((d) => d !== 'move:none') && kind.startsWith('push')) { const over = Math.max(...tc.pts.filter((q) => q.t >= e + 150).map((q) => Math.abs(q.x - x0)), 0), l = tc.up - e, w = `${over < 30 ? 'under 30 px from where it landed' : tc.did.some((d) => d.startsWith('climb')) ? 'on a vine' : l < 200 ? 'lifts within 200 ms' : l < 260 ? 'within 260' : l < 400 ? 'within 400' : 'stays longer'}`; deaf[w] = (deaf[w] ?? 0) + 1; }
    if (after.some((d) => d !== 'move:none')) { c.steers++; const w = tc.pts[0].t + (tc.mt ?? 0) - e; c.wait.push(w); if (tc.up - e - w < 100) c.short++; }
  }
  const jumps = touches.reduce((a, tc) => a + tc.jt.length, 0), punches = touches.reduce((a, tc) => a + tc.pt.length, 0);
  console.log(`${process.env.TUNE ?? 'as it is'}: ${jumps} jumps, ${punches} punches`);
  console.log(`  a running thumb slid home after its flick's rise and stays down half a second: ${Object.entries(slid).sort().map(([k, q]) => `${k}: ${q[0]}, stopped ${q[1]}, turned ${q[2]}, runs on ${q[0] - q[1] - q[2]}`).join('; ')}`);
  console.log(`  a running thumb turned him within 0.4 s of its jump: ${spun.n}; for under 50 ms, 100, 200, 400, longer: ${spun.held.join(', ')}; it had slid back under 30 px, 45, 70, more: ${spun.back.join(', ')}`);
  console.log('  a running thumb whose flick bent home more than 36 px and that stays 0.3 s: how many; stopped or turned before its jump, while it still rose, stopped after the rise, turned after it; stopped or turned as he took hold of a vine, a tree or a rope (as he should be)');
  for (const [k, b] of Object.entries(bent).sort()) console.log(`    ${k}: ${b[0]}; ${b.slice(1).join(', ')}`);
  console.log(`  a running thumb turned him 0.4 to 1.5 s after its jump, not before: ${late.n}`);
  for (const [k, c] of Object.entries(kinds).sort()) { c.wait.sort((a, b) => a - b); console.log(`  ${k}: ${c.n}, he steers in ${c.steers} (for under 100 ms in ${c.short}), ms after the flick's end, middle and 90%: ${Math.round(c.wait[c.wait.length >> 1] ?? NaN)}, ${Math.round(c.wait[Math.floor(c.wait.length * 0.9)] ?? NaN)}`); }
  if (Object.keys(deaf).length) console.log(`  pushes he did not hear: ${Object.entries(deaf).map(([k, n]) => `${k} ${n}`).join(', ')}`);
  process.exit(0);
}

// ───────────────────────────── counting ─────────────────────────────

interface Tally { n: number; miss: number; punch: number }
const tally = () => ({ n: 0, miss: 0, punch: 0 });
const groups = new Map<string, Record<string, Tally>>();
/** DUMP=<category> (clear, short, vStraight, vSlant, vFlick, rest, restFlick) prints that category's misses, to look at */
const dump = process.env.DUMP;
let dumped = 0;
const bump = (key: string, cat: string, miss: boolean, punch: boolean, tc?: Touch) => {
  if (tc && key === 'all' && cat === dump && (process.env.DUMP_OK ? !miss : miss) && dumped++ < Number(process.env.DUMP_N ?? 12)) {
    const p0 = tc.pts[0];
    const path = tc.pts.map((p) => `${Math.round(p.t - p0.t)}:${Math.round(p.x - p0.x)},${Math.round(p.y - p0.y)}`).join(' ');
    console.log(`[${cat}] ${tc.who} ${tc.held} st=${tc.st0} second=${tc.second} did=${tc.did.join(',')} | ${path}`);
  }
  if (!groups.has(key)) groups.set(key, {});
  const g = groups.get(key)!;
  g[cat] ??= tally();
  g[cat].n++;
  if (miss) g[cat].miss++;
  if (punch) g[cat].punch++;
  // every clear gesture together: one number per player and grip (the watch columns, false jumps and CT-5, stay out)
  if (ANY.has(cat)) {
    g.any ??= tally();
    g.any.n++;
    if (miss) g.any.miss++;
  }
};
const ANY = new Set(['clear', 'short', 'vStraight', 'vSlant', 'vBent', 'vFlick', 'rest']);

for (const tc of touches) {
  if (tc.cancelled || tc.up === undefined) continue;
  const f = bestFlick(tc.pts);
  const speed = f.rise / f.ms;
  const keys = ['all', tc.who, tc.held, `${tc.who} ${tc.held}`];
  const jumped = tc.did.includes('jump') || tc.did.includes('jumpV');
  const letGo = tc.did.includes('jumpV');
  const punched = tc.did.includes('punch');
  const ground = tc.st0 === 'g';
  const vine = tc.st0 === 'c' || tc.st0 === 's';
  // ground flicks
  // (a clear one may stay on the glass, as a steering thumb's flick does; a short one must lift, or it is a wobble while steering)
  const lifted = tc.up - f.tEnd <= 150;
  // (a second finger's flick counts only near its start: one that dragged 150 px sideways first and rose a second later is no clear flick)
  const early = !tc.second || f.tStart - tc.pts[0].t <= 250;
  if (ground && early && f.rise >= 18 && speed >= 0.4 && f.rise >= Math.abs(f.across) * 1.2 && (f.rise >= 34 || lifted)) {
    const cat = f.rise >= 34 ? 'clear' : 'short';
    for (const k of keys) bump(k, cat, !jumped, punched, tc);
  }
  // a jump nobody flicked for: Pokey on the ground, a touch that never rose 12 px within 150 ms (a tap, a steer, a wobble) that jumped
  if (ground && early && f.rise < 12) {
    for (const k of keys) bump(k, 'falseJump', jumped, false, tc);
  }
  // vine strokes: a touch with a quick flick up and over anywhere in it should let go; one whose strokes are all straighter or slower
  // should only climb. A second finger's straight flick is counted on its own (CT-5, Matt's call)
  if (vine && f.rise >= 34) {
    const t21 = Math.tan((21 * Math.PI) / 180), t60 = Math.tan((60 * Math.PI) / 180), t15 = Math.tan((15 * Math.PI) / 180);
    const pts = tc.pts;
    // (fresh, as the report's CT-3 has it: not a climb that was going on slowly in the 100 ms before the quick stroke began, or it is a
    // climb that bends over, which should still climb)
    const sp = (a: Sample, b: Sample) => Math.hypot(b.x - a.x, b.y - a.y) / Math.max(1, b.t - a.t);
    const bentFrom = (i: number) => {
      let s0 = i;
      while (s0 > 0 && sp(pts[s0 - 1], pts[s0]) >= 0.44) s0--;
      const t0 = pts[s0].t;
      const before = pts.filter((q) => q.t >= t0 - 100 && q.t <= t0);
      if (before.length < 2) return false;
      const a = before[0], b = before[before.length - 1];
      return a.y - b.y >= 8 && sp(a, b) < 0.44;
    };
    let flick = false;
    let bent = false;
    for (let j = 1; j < pts.length && !flick; j++) {
      for (let i = j - 1; i >= 0 && pts[j].t - pts[i].t <= 150; i--) {
        const rise = pts[i].y - pts[j].y, ax = Math.abs(pts[j].x - pts[i].x);
        const v = Math.hypot(ax, rise) / Math.max(1, pts[j].t - pts[i].t);
        if (rise >= 34 && ax < rise * t60 && v >= 0.44 && ax >= rise * t21) {
          if (bentFrom(i)) bent = true;
          else {
            flick = true;
            break;
          }
        }
      }
    }
    const slant = Math.abs(f.across) / f.rise; // the best rise's tan of the angle off vertical
    const cat = flick ? 'vFlick' : bent ? 'vBent' : slant < t15 ? (tc.second ? 'vStraight2' : 'vStraight') : slant < t60 ? 'vSlant' : '';
    if (cat) {
      // a straight, slanted or bending climbing stroke "misses" when it let go; a quick flick when it did not
      const miss = cat === 'vFlick' ? !letGo : letGo;
      for (const k of keys) bump(k, cat, miss, false, tc);
    }
  }
  // a second jump from the same touch: was the rise that fired it quick (a wiggle or a flick on purpose) or slow (a thumb drifting)?
  if (tc.jt.length >= 2) {
    const t2 = tc.jt[1];
    const pts = tc.pts.filter((q) => q.t <= t2 && q.t >= t2 - 150);
    let lo = pts[0];
    for (const q of pts) if (q.y >= (lo?.y ?? -Infinity)) lo = q;
    const end = tc.pts.filter((q) => q.t <= t2).pop();
    const v = lo && end ? (lo.y - end.y) / Math.max(1, end.t - lo.t) : 0;
    for (const k of keys) bump(k, 'dbl', v < 0.3, false, tc);
  }
  // a resting second finger (still for 460 ms or more before it moved)
  if (tc.second) {
    const p0 = tc.pts[0];
    let still = 0;
    for (const p of tc.pts) {
      if (Math.hypot(p.x - p0.x, p.y - p0.y) > 20) break;
      still = p.t - p0.t;
    }
    if (tc.up - p0.t >= 460 && still >= 460) {
      const flickAfter = f.tStart - p0.t >= 400 && f.rise >= 30 && speed >= 0.3 && f.rise >= Math.abs(f.across) * 1.2;
      for (const k of keys) {
        bump(k, 'rest', tc.did.includes('mega'), false, tc);
        if (flickAfter) bump(k, 'restFlick', !jumped, false, tc);
      }
    }
  }
}

const pct = (t?: Tally) => (t && t.n ? `${((100 * t.miss) / t.n).toFixed(1)}% (${t.miss}/${t.n})` : '-');
const order = ['all', ...PLAYERS, 'others', 'portrait', 'landscape'];
console.log(`Replay of the control tests sheet, recordings from ${since}: ${sessions.size} sessions, ${touches.length} touches\n`);
{
  const n = (w: string) => touches.reduce((a, tc) => a + tc.did.filter((d) => d === w || d.startsWith(w + ':')).length, 0);
  console.log(`Decisions in all: ${n('jump') + n('jumpV')} jumps, ${n('punch')} punches, ${n('kick')} kicks, ${n('mega')} megas\n`);
}
console.log('| who | ground flicks, clear (missed) | ground flicks, short (missed) | punched instead | never rose 12 px, but jumped | vine straight climb (let go) | vine slanted climb (let go) | vine climb that bends over (let go) | vine quick flick (did not let go) | vine, second thumb straight (let go; CT-5) | rests that threw a mega | flick after a rest (no jump) | second jumps from one touch (on a slow rise) |');
console.log('|---|---|---|---|---|---|---|---|---|---|---|---|---|');
for (const k of order) {
  const g = groups.get(k);
  if (!g) continue;
  const punch = (g.clear?.punch ?? 0) + (g.short?.punch ?? 0);
  const fl = (g.clear?.n ?? 0) + (g.short?.n ?? 0);
  console.log(`| ${k} | ${pct(g.clear)} | ${pct(g.short)} | ${fl ? `${punch}/${fl}` : '-'} | ${pct(g.falseJump)} | ${pct(g.vStraight)} | ${pct(g.vSlant)} | ${pct(g.vBent)} | ${pct(g.vFlick)} | ${pct(g.vStraight2)} | ${pct(g.rest)} | ${pct(g.restFlick)} | ${pct(g.dbl)} |`);
}
console.log('\nBy player and how the phone was held: every clear gesture misread (ground flicks clear and short, the three vine kinds, rests)\n');
console.log('| who | portrait | landscape | both |');
console.log('|---|---|---|---|');
for (const k of ['all', ...PLAYERS, 'others']) {
  const cell = (key: string) => pct(groups.get(key)?.any);
  console.log(`| ${k} | ${cell(k === 'all' ? 'portrait' : `${k} portrait`)} | ${cell(k === 'all' ? 'landscape' : `${k} landscape`)} | ${cell(k)} |`);
}

// CT-17: how long a punch waits. A tap (a touch that punched and did nothing else) punched this long after the finger went down; and how
// many touches that jumped, kicked or threw a mega also threw a punch they did not mean (a jab on press the finger then outran)
{
  const q = (a: number[], f: number) => (a.length ? Math.round(a[Math.min(a.length - 1, Math.floor(a.length * f))]) : NaN);
  console.log('\nCT-17: taps, how long after the finger went down the punch came (ms), and punches thrown by touches that meant something else\n');
  console.log('| who | taps | median wait | 90% within | touches that jumped, kicked or megaed | ... and punched too | jabs taken back |');
  console.log('|---|---|---|---|---|---|---|');
  for (const k of order) {
    const mine = touches.filter((tc) => k === 'all' || tc.who === k || tc.held === k);
    const taps = mine.filter((tc) => tc.pt.length && !tc.did.some((d) => d.startsWith('jump') || d === 'kick' || d === 'mega'));
    const waits = taps.map((tc) => tc.pt[0] - tc.pts[0].t).sort((a, b) => a - b);
    const other = mine.filter((tc) => tc.did.some((d) => d.startsWith('jump') || d === 'kick' || d === 'mega'));
    const both = other.filter((tc) => tc.pt.length);
    const back = mine.reduce((a, tc) => a + tc.did.filter((d) => d === 'jabX').length, 0);
    if (!mine.length) continue;
    console.log(`| ${k} | ${taps.length} | ${q(waits, 0.5)} | ${q(waits, 0.9)} | ${other.length} | ${both.length} (${other.length ? ((100 * both.length) / other.length).toFixed(1) : 0}%) | ${back} |`);
  }
}

// CT-27: standing first jumps from a lone or second finger, and how many leaned 35 degrees or more (now carried that way at 0.75 of a run)
{
  console.log('\nCT-27: standing jumps that leaned 35 degrees or more (carried)\n');
  console.log('| who | standing jumps, nothing steering | slanted, carried |');
  console.log('|---|---|---|');
  for (const k of order) {
    // (only a lone finger that was not steering: with a thumb steering the run carries him anyway, and the engine adds nothing)
    const mine = touches.filter((tc) => (k === 'all' || tc.who === k || tc.held === k) && tc.st0 === 'g' && !tc.second && tc.did.some((d) => d === 'jump') && !tc.did.slice(0, tc.did.indexOf('jump')).some((d) => d.startsWith('move:') && d !== 'move:none'));
    if (!mine.length) continue;
    const sl = mine.filter((tc) => tc.did.some((d) => d.startsWith('slant:'))).length;
    console.log(`| ${k} | ${mine.length} | ${sl} (${((100 * sl) / mine.length).toFixed(1)}%) |`);
  }
}

// CT-8: a lone first finger on the ground that steered: how long after it landed, on the steering hand's half and on the other
{
  const q = (a: number[], f: number) => (a.length ? Math.round(a[Math.min(a.length - 1, Math.floor(a.length * f))]) : NaN);
  console.log(`\nCT-8: lone first fingers that steered, how long after landing (ms), steering hand ${process.env.HAND === 'right' ? 'right' : 'left'}\n`);
  console.log('| who | near half: steered | median | 90% within | far half: steered | median | 90% within |');
  console.log('|---|---|---|---|---|---|---|');
  for (const k of order) {
    const mine = touches.filter((tc) => (k === 'all' || tc.who === k || tc.held === k) && !tc.second && tc.st0 === 'g' && tc.mt !== undefined);
    if (!mine.length) continue;
    const cell = (near: boolean) => {
      const w = mine.filter((tc) => !!tc.near === near).map((tc) => tc.mt!).sort((a, b) => a - b);
      return `${w.length} | ${q(w, 0.5)} | ${q(w, 0.9)}`;
    };
    console.log(`| ${k} | ${cell(true)} | ${cell(false)} |`);
  }
}
