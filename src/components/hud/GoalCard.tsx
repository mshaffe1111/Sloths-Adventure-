/**
 * The stage-start goal card (new HUD, beta): a short parchment card at the top centre ("This stage: collect 33 petals"), hung on two
 * threads. After its reading time (about 3-4 s), or on the player's first touch or key, it shrinks into the goal counter, so the
 * player sees where the goal lives. It never waits for a tap (a tap is a punch). On a retry of the same stage only a one-second
 * version plays: the icon and "0/16" sliding into the counter.
 *
 * While it is up, <html> carries `data-hud-card="1"`, so Dot's lines can wait for it (the two share the top-centre lane).
 */
import React from 'react';
import { standsAlone, type GoalInfo } from './goalInfo.ts';
import { GoalPic } from './hudArt.tsx';
import { readMs, type HudMode, type Insets, type LaneRect } from './hudLayout.ts';
import { fillStyle, useHudArt } from './painted.tsx';
import { ModeChip } from '../ModeChip.tsx';
import { easeInLine } from '../../game/difficulty.ts';
import { startGoalCard, type CardPhase } from './goalCardClock.ts';
import { introHero, setIntroCardUp, veilShut, whenVeilOpens } from '../../game/introCard.ts';
import { GOAL_PLACE, comesUnder, goalPlace } from './goalPlace.ts';

/** stages whose full card has been shown this session (a retry gets the short one) */
const SEEN = new Set<string>();
/** for the tests and the screenshot tool: forget which cards were seen, all but these */
export function forgetGoalCards(but: readonly string[] = []) {
  SEEN.clear(); for (const id of but) SEEN.add(id);
}
/** true while a goal card is on screen (Dot's lines may wait for it) */
export function goalCardUp(): boolean {
  return typeof document !== 'undefined' && document.documentElement.dataset.hudCard === '1';
}

const NONE: Insets = { top: 0, right: 0, bottom: 0, left: 0 };
interface Props {
  stageId: string;
  /** "1-5 · More Petals" */
  label: string;
  info: GoalInfo;
  target: number;
  lane: LaneRect;
  mode: HudMode;
  insets?: Insets;
  /** the counter it shrinks into */
  counter: React.RefObject<HTMLElement | null>;
}

export const GoalCard: React.FC<Props> = ({ stageId, label, info, target, lane, mode, insets = NONE, counter }) => {
  const quick = React.useMemo(() => SEEN.has(stageId), [stageId]);
  const [phase, setPhase] = React.useState<CardPhase>('in');
  const [to, setTo] = React.useState<{ x: number; y: number } | null>(null);
  const ref = React.useRef<HTMLDivElement>(null);
  /** where it stands when he is at its usual place (goalPlace.ts); null: there */
  const [off, setOff] = React.useState<{ x: number; y: number; small?: true } | null>(null);
  const art = useHudArt();
  const reduced = React.useMemo(() => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches, []);
  // (its words are read when it starts; a later change of the words, a count arriving from the engine, only redraws it: UI-22)
  const line = React.useRef(info.line);
  line.current = info.line;

  const begins = React.useRef<(() => void) | null>(null);
  /** the player has touched the page (or a key) since the card came */
  const begun = React.useRef(false);
  // the clock runs once per stage run (keyed on the stage, never on the words: UI-22, goalCardClock.ts)
  React.useEffect(() => {
    SEEN.add(stageId);
    const root = document.documentElement;
    root.dataset.hudCard = '1';
    // (an in-stage story panel waits while it is up: introCard.ts)
    setIntroCardUp(true);
    // (the reading time of its main line, 1.5 s + 0.5 s a word: about 4 s, never past 4.5 s)
    // (and a moment more for the easing's line, LV-7)
    const ease = easeInLine(stageId);
    const holdMs = quick ? 900 : Math.min(ease ? 6000 : 4500, readMs(ease ? `${line.current} ${ease}` : line.current, 3000));
    const clock = startGoalCard({
      quick,
      holdMs,
      reducedMotion: reduced,
      // (its time starts as it is seen: the stage's title open, never behind it, and its place found, below)
      when: (start) => { begins.current = start; return () => { begins.current = null; }; },
      timers: { set: (fn, ms) => window.setTimeout(fn, ms), clear: (id) => window.clearTimeout(id) },
      // (where the counter is, so it shrinks into it)
      onShrink: () => {
        const me = ref.current?.getBoundingClientRect();
        const c = counter.current?.getBoundingClientRect();
        if (me && c) setTo({ x: c.left + c.width / 2 - (me.left + me.width / 2), y: c.top + c.height / 2 - (me.top + me.height / 2) });
      },
      onPhase: (p) => {
        setPhase(p);
        if (p === 'done') {
          delete root.dataset.hudCard;
          setIntroCardUp(false);
        }
      },
    });
    // the first move (a touch anywhere, or a key) sends it to the counter, once it has been seen for a moment
    const onMove = () => { begun.current = true; clock.poke(); };
    const opts = { capture: true, passive: true } as const;
    window.addEventListener('pointerdown', onMove, opts);
    window.addEventListener('touchstart', onMove, opts);
    window.addEventListener('keydown', onMove, opts);
    return () => {
      clock.stop();
      window.removeEventListener('pointerdown', onMove, opts);
      window.removeEventListener('touchstart', onMove, opts);
      window.removeEventListener('keydown', onMove, opts);
      delete root.dataset.hudCard;
      setIntroCardUp(false);
    };
  }, [stageId, quick, reduced, counter]);

  // NEVER OVER HIM (the lead, 1-1). Unseen, its place is found anew with every picture, till the view has stood for a moment and the stage's title is open: then it is there. While the title opens it goes
  // elsewhere only if he is near it; from then on it keeps its place, and where he moves or the view does it steps aside, softly
  const own = React.useRef({ x: 0, y: 0, w: 0, h: 0, small: undefined as { w: number; h: number } | undefined, top: 0, insets: NONE });
  const now = React.useRef<{ x: number; y: number; small?: true } | null>(null);
  const placed = React.useRef(false);
  const [waits, setWaits] = React.useState(true);
  const [glides, setGlides] = React.useState(false);
  const up = phase === 'in' || phase === 'hold';
  React.useLayoutEffect(() => {
    if (!up) return;
    let at0: 'unseen' | 'opens' | 'seen' = 'unseen', known = NaN, open = NaN, lastX = NaN, lastY = NaN, lastT = NaN, ran = NaN, moved = NaN;
    const v = { x: 0, y: 0 };
    const where = () => { const h = introHero(stageId); return h && (at0 !== 'unseen' || h.t < GOAL_PLACE.start) ? h : null; };
    const put = () => {
      const el = ref.current, him = where(), o = own.current;
      if (!el || !him) return;
      const at = { x: o.x, y: o.y, w: o.w, h: o.h || el.offsetHeight }, p = now.current ?? at, size = now.current?.small && o.small ? o.small : at;
      if (at0 !== 'unseen' && placed.current && !comesUnder({ x0: p.x, y0: p.y, x1: p.x + size.w, y1: p.y + size.h }, him, v)) return;
      const to = goalPlace({ at, small: o.small, him, w: window.innerWidth, h: window.innerHeight, top: o.top, insets: o.insets, off: [{ x0: 0, y0: 0, x1: 110 + o.insets.left, y1: 90 + o.insets.top }], settles: at0 !== 'seen' });
      placed.current = true;
      if (to.x === p.x && to.y === p.y && !!to.small === !!now.current?.small) return;
      now.current = to;
      setOff(to);
      if (at0 === 'seen') setGlides(true);
    };
    const tick = () => {
      const h = where(), G = GOAL_PLACE;
      if (h && h.t > lastT) { v.x = (h.x0 - lastX) / (h.t - lastT); v.y = (h.y1 - lastY) / (h.t - lastT); }
      put();
      if (h) { if (h.busy || !(Math.abs(h.x0 - lastX) <= G.still && Math.abs(h.y1 - lastY) <= G.still)) known = h.t; lastX = h.x0; lastY = h.y1; lastT = h.t; }
      const t = performance.now();
      if (at0 === 'opens' && t - open > GOAL_PLACE.opens) at0 = 'seen';
      if (at0 !== 'unseen') return;
      if (veilShut()) return;
      if (Number.isNaN(open)) open = t;
      if (h && (h.busy || !(h.t <= ran))) { ran = h.t; moved = t; }
      if (h ? !(h.t - known >= G.stands || h.t >= G.longest || begun.current || (!h.busy && t - Math.max(moved, open) >= G.held)) : t - open < G.nobody) return;
      at0 = 'opens'; open = t;
      setWaits(false);
      begins.current?.();
    };
    tick();
    const callOff = whenVeilOpens(tick), id = window.setInterval(tick, 50);
    return () => { callOff(); window.clearInterval(id); };
  }, [up, stageId]);
  // (the phone is turned: its usual place first)
  React.useEffect(() => { now.current = null; placed.current = false; setOff(null); }, [lane.x, lane.w, lane.y]);

  if (phase === 'done' || info.kind === 'none' || (info.kind === 'boss' && !info.line)) return null;

  const port = mode === 'port';
  const short = mode === 'short';
  const tiny = short && typeof window !== 'undefined' && window.innerHeight <= 350;
  // painted (painted.tsx): the wood-and-parchment card at its own shape, its words on the parchment (about x 13-86%, y 19-85%); the
  // one-second retry version on the goal plate. The drawn stand-in until the sheet has loaded.
  // (the retry's plate was made for a number; a goal in words, every guardian's, ran off it and off the screen: 7-10, 12-31. Words have a wider one, two lines, and not the little door beside them)
  const count = info.kind === 'count', says = quick && !count;
  const pw = art ? Math.min(lane.w, says ? (tiny ? 210 : short ? 224 : 250) : quick ? (tiny ? 124 : 150) : port ? 300 : short ? (tiny ? (window.innerHeight <= 300 ? 210 : 240) : 280) : 330) : 0;
  const ph = art ? Math.round((pw * (quick ? 210 : 667)) / (quick ? 540 : 900)) : 0;
  const w = art ? pw : Math.min(lane.w, port ? 340 : short ? 300 : 360);
  const x = lane.x + (lane.w - w) / 2;
  const top = lane.y + (short ? 0 : 4);
  // (the small one, where the full one has no room beside him: the size and the words of the lowest phones, sideways)
  const sw = GOAL_PLACE.small, small = !!off?.small;
  own.current = { x, y: top, w, h: ph, small: art && !quick && w > sw ? { w: sw, h: Math.round((sw * 667) / 900) } : undefined, top: lane.y, insets };
  // the threads go up to the top of the screen sideways (the card hangs from the canopy); upright they are short, clear of the HUD row
  const style: React.CSSProperties = { left: off?.x ?? x, top: off?.y ?? top, width: small ? sw : w, ['--th' as string]: `${port || (off && off.y > top) ? 10 : (off?.y ?? top) + 4}px` };
  if (art) {
    const cw = small ? sw : w, ch = small ? own.current.small?.h ?? ph : ph;
    Object.assign(style, fillStyle(quick ? 'goalPlate' : 'goalCard'), { height: ch, ['--pw' as string]: `${cw}px` });
    if (!quick) Object.assign(style, { paddingTop: Math.round(ch * 0.19), paddingBottom: Math.round(ch * 0.15), paddingLeft: Math.round(cw * 0.13), paddingRight: Math.round(cw * 0.14) });
  }
  const thread = art ? fillStyle('tendril') : undefined;
  if (phase === 'shrink') {
    style.transform = reduced || !to ? undefined : `translate(${to.x}px, ${to.y}px) scale(.14)`;
    style.opacity = 0;
  }
  const icon = short || small ? 34 : 42;
  const words = info.line.replace(/^This stage:\s*/, '');
  // (a long goal on the small board has its room for itself, no picture beside it: 7-7, 9-6)
  const bare = small && words.length > 17;
  // (the first stage after a switch from Easy to Normal says the help fades out, in place of the goal's small line: LV-7)
  const ease = easeInLine(stageId);

  return (
    <div ref={ref} className={`vh-card ${quick ? 'quick' : ''}${says ? ' says' : ''} ${phase}${art ? ' painted' : ''}${small ? ' small' : ''}${bare ? ' bare' : ''}${glides ? ' glides' : ''}${waits ? ' waits' : ''}`} style={style} role="status" aria-live="polite" aria-label={info.line} data-hud-keepout="">
      <span className="vh-card-thread l" aria-hidden="true" style={thread} />
      <span className="vh-card-thread r" aria-hidden="true" style={thread} />
      {quick ? (
        <div className="vh-card-row">
          {count && <GoalPic icon={info.icon} size={icon - 6} />}
          <span className="vh-card-big">{count ? `0/${target}` : standsAlone(words)}</span>
        </div>
      ) : (
        <>
          <div className="vh-card-label">
            {!small && label} <ModeChip />
          </div>
          <div className="vh-card-row">
            {/* (a guardian's level that asks for something else than a fight shows no clubs: 7-10) */}
            {info.kind !== 'boss' && !bare && <GoalPic icon={info.icon} size={icon} />}
            <div className="vh-card-text" style={info.kind === 'boss' || bare ? { flex: '0 1 auto' } : undefined}>
              <span className="vh-card-pre">This stage:</span>
              <span className="vh-card-big">{words}</span>
              {ease ? <span className="vh-card-sub ease">{ease}</span> : info.sub && !short && !small && <span className="vh-card-sub">{info.sub}</span>}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
