/**
 * THE DUG CARVING AS ONE PAGE (ENG-W7DIG): the gray hall and its carved wall (direct/digHarness.ts) and nothing else: no menu, no HUD, no Dot, no
 * save. In place of App.tsx in the toy's own build only (python3 tools/testlink/build.py --toy dig). A small switch, top left, holds the three
 * endings, the sound and the plays written down; whoever plays is told one line.
 */
import React from 'react';
import { GameEngine } from '../game/engine.ts';
import { InputEngine } from '../game/inputEngine.ts';
import { ControlSwitch } from '../components/ControlSwitch.tsx';
import { startLoaded } from '../components/screenFlow.ts';
import { bootDone } from '../game/boot.ts';
import { DIRECT_LEVELS } from '../game/direct/registry.ts';
import { DIG_TOY, digHallLayout, digToyLayout, isDig } from '../game/direct/digHarness.ts';
import { threadFixtureLevel } from '../game/threadFixtureStage.ts';
import { sound } from '../game/audio.ts';
import type { PicturePiece } from '../game/pieces/picturePiece.ts';
import type { PictureRun } from '../game/pictures/pictureRun.ts';
import type { MaterialId } from '../game/pictures/materials.ts';
import type { DigGame } from '../game/pictures/dig.ts';
import { CrossGame } from '../game/pictures/cross.ts';

const ALL = [['dig', 'Dig 1: two sleepers'], ['dig-second', 'Dig 2: two in one room'], ['dig-deep', 'Dig 3: the lock'], ['cross', 'Crossing: five chairs'], ['cross-easy', 'Crossing, Easy'], ['cross-water', 'Crossing 2: over the water'], ['cross-water-easy', 'Crossing 2, Easy'], ['dig-short', 'Dig 1, four rows deep'], ['dig-three', 'All three digs, one road']] as const;
/** the picture the page opens on (build.py --first), its own kind at the top of the list and the others below it; its kind's pictures then come one after
 *  the other, and `play again` is from the first of them */
declare const __TOY_FIRST__: string;
const FIRST = typeof __TOY_FIRST__ === 'string' && __TOY_FIRST__ ? __TOY_FIRST__ : '';
const kin = (k: string) => k.split('-')[0] === FIRST.split('-')[0];
const PICS = FIRST ? [...ALL.filter(([k]) => kin(k)), ...ALL.filter(([k]) => !kin(k))] : [...ALL];
/** what he is told in the hall, eight words at most */
const LINE = (k: string) => (k.startsWith('cross') ? 'Stand at the carving. Flick to hop across.' : 'Stand still at the big carving.');
const NEXT: Readonly<Record<string, string>> = FIRST ? { cross: 'cross-water', 'cross-easy': 'cross-water-easy', dig: 'dig-second', 'dig-second': 'dig-deep' } : {};
const BEGIN = (k: string) => { let b = k; for (let a = Object.keys(NEXT).find((q) => NEXT[q] === b); a; a = Object.keys(NEXT).find((q) => NEXT[q] === b)) b = a; return b; };
const LOOKS = [['stone', 'Stone'], ['fireflies', 'Fireflies']] as const;
interface Kept { when: string; end: string; sound: boolean; lines: string[] }
interface Inside { pieces: Array<{ kind: string }>; gameTime: number }
const KEY = 'dig-toy-plays';
const load = (): Kept[] => { try { return JSON.parse(localStorage.getItem(KEY) ?? '[]') as Kept[]; } catch { return []; } };
const text = (k: Kept, i: number) => `PLAY ${i + 1}, ${k.when}, ${k.end}, sound ${k.sound ? 'on' : 'off'}\n${k.lines.join('\n')}`;

/** what he has done in it so far, in words, and how often he was caught */
const tally = (r: PictureRun): { hurt: number; say: string } => {
  const g = (r.game as unknown as { game: DigGame | CrossGame }).game;
  if (g instanceof CrossGame) return { hurt: g.hurt, say: `chairs filled ${g.squares.map((q) => q.x / 2 + 1).join(' ') || 'none'}, ${g.hops} hops` };
  return { hurt: g.rubs, say: `${g.sent} sent off by a stone, ${g.seeds.length ? `${g.seeds.filter((q) => q.got).length} of ${g.seeds.length} seeds, ` : ''}dug ${g.squares.length} squares` };
};
/** one time in the picture, written down as it goes: what happened and when */
class Watch {
  lines: string[] = [];
  private run: PictureRun | null = null;
  private seen = 0;
  private rubs = 0;
  look(run: PictureRun | null) {
    if (run && run !== this.run) { this.run = run; this.seen = 0; this.lines.push('went in'); this.rubs = tally(run).hurt; }
    const r = this.run;
    if (!r) return;
    const at = `${r.played.toFixed(1).padStart(6)} s  `;
    for (; this.seen < r.log.length; this.seen++) {
      const { t, what } = r.log[this.seen];
      const say = { seed: 'a seed', fall: 'a stone falls', one: 'A BEAST SENT OFF', two: 'TWO BEASTS AT ONCE', rub: 'rubbed out', away: 'a beast stays away (kindness)', wake: 'a sleeper wakes', splash: 'in the water', polite: 'they stop for him', sink: 'a turtle goes under', chip: 'a chip', 'put-out': 'PUT OUT BY THE THIRD', seat: 'A CHAIR FILLED', carve: 'a new stone', done: 'DONE' }[what];
      if (say) this.lines.push(`${t.toFixed(1).padStart(6)} s  ${say}`);
    }
    if (!run) {
      const k = tally(r);
      this.lines.push(`${at}came out ${r.game.done ? 'with it done' : 'BEFORE IT WAS DONE'}: ${k.say}, caught ${k.hurt - this.rubs}x`);
      this.run = null;
    }
  }
}

export default function App() {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const [input] = React.useState(() => new InputEngine());
  const engine = React.useRef<GameEngine | null>(null);
  const watch = React.useRef(new Watch());
  const [end, setEnd] = React.useState<string>(PICS[0][0]);
  const now = React.useRef(end);
  const seed = React.useRef(1);
  const [look, setLook] = React.useState<MaterialId>('stone');
  const lookNow = React.useRef<MaterialId>('stone');
  const [open, setOpen] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const [told, setTold] = React.useState(true);
  const [log, setLog] = React.useState(false);
  const [plays, setPlays] = React.useState<Kept[]>(load);
  const [muted, setMuted] = React.useState(sound.isMuted);

  const keep = React.useCallback(() => {
    const w = watch.current;
    if (!w.lines.length) return;
    const k: Kept = { when: new Date().toLocaleString(), end: PICS.find((e) => e[0] === now.current)![1], sound: !sound.isMuted, lines: w.lines };
    watch.current = new Watch();
    setPlays((was) => {
      const next = [...was, k].slice(-60);
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage blocked: kept while the page is open */ }
      return next;
    });
  }, []);

  const start = React.useCallback((kind: string) => {
    if (!canvas.current) return;
    keep();
    engine.current?.stop();
    now.current = kind;
    setEnd(kind); setOpen(false); setDone(false); setLog(false); setTold(true);
    // (another roll of the beasts' ways each time)
    const n = seed.current++;
    // (a dig: the hall behind it falls where he dug; a crossing: the real stone comes down)
    const lay = isDig(kind) ? digHallLayout : digToyLayout;
    DIRECT_LEVELS[DIG_TOY] = { id: DIG_TOY, layouts: [{ normal: lay('normal', kind, n, lookNow.current), easy: lay('easy', kind, n, lookNow.current) }] };
    watch.current = new Watch();
    input.clearAll();
    const none = () => {};
    const e = new GameEngine(canvas.current, { ...threadFixtureLevel(DIG_TOY), unlocked: true }, input, {
      onProgressUpdate: none, onDefeat: () => start(now.current), onGuide: none, onFatal: none,
      onVictory: () => { const on = NEXT[now.current]; if (on) start(on); else { keep(); setDone(true); } },
    } as unknown as ConstructorParameters<typeof GameEngine>[3]);
    engine.current = e;
    startLoaded(e, false);
  }, [input, keep]);

  React.useEffect(() => {
    bootDone();
    start(now.current);
    let raf = 0;
    const look = () => {
      raf = requestAnimationFrame(look);
      const e = engine.current as unknown as Inside | null, f = e?.pieces.find((q) => q.kind === 'picture') as unknown as PicturePiece | undefined;
      if (!f) return;
      if (f.run) setTold(false);
      watch.current.look(f.run);
    };
    raf = requestAnimationFrame(look);
    (window as unknown as { __toy?: unknown }).__toy = { engine: () => engine.current };
    return () => { cancelAnimationFrame(raf); engine.current?.stop(); };
  }, [start]);

  const all = plays.map(text).join('\n\n');
  return (
    <div className="ft">
      <canvas ref={canvas} className="ft-canvas" />
      {!done && <ControlSwitch inputEngine={input} world={7} />}
      <button type="button" className="ft-chip" aria-label="Switch" aria-expanded={open} onClick={() => setOpen(!open)}>•••</button>
      {told && !done && !log && !open && <p className="ft-line">{LINE(end)}</p>}
      {open && (
        <div className="ft-card ft-pick" role="dialog" aria-label="The picture">
          {PICS.map(([k, name]) => <button type="button" key={k} className={end === k ? 'on' : ''} onClick={() => start(k)}>{name}</button>)}
          <div className="ft-row">
            {LOOKS.map(([k, name]) => <button type="button" key={k} className={`wide ${look === k ? 'on' : ''}`} onClick={() => { lookNow.current = k; setLook(k); start(now.current); }}>{name}</button>)}
          </div>
          <div className="ft-row">
            <button type="button" className="wide" onClick={() => { sound.toggleMute(); setMuted(sound.isMuted); }}>{muted ? 'Sound is off' : 'Sound is on'}</button>
            <button type="button" className="wide" onClick={() => { setLog(true); setOpen(false); }}>Plays: {plays.length}</button>
          </div>
        </div>
      )}
      {done && !log && (
        <div className="ft-over">
          <button type="button" className="ft-again" aria-label="Play again" onClick={() => start(BEGIN(now.current))}>
            <svg viewBox="0 0 60 60" width="60" height="60" aria-hidden="true"><path d="M46 22 A19 19 0 1 0 49 34" fill="none" stroke="#26262b" strokeWidth="6" strokeLinecap="round" /><path d="M34 22 H48 V8 Z" fill="#26262b" /></svg>
          </button>
        </div>
      )}
      {log && (
        <div className="ft-over">
          <div className="ft-card ft-log" role="dialog" aria-label="The plays written down">
            <pre>{all || 'No play yet.'}</pre>
            <div className="ft-row">
              <button type="button" className="wide" onClick={(ev) => { const b = ev.currentTarget; void navigator.clipboard?.writeText(all).then(() => { b.textContent = 'Copied'; }, () => { b.textContent = 'Hold the text to copy'; }); }}>Copy</button>
              <button type="button" className="wide" onClick={() => setLog(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
      <style>{CSS}</style>
    </div>
  );
}

const CSS = `
.ft { position: fixed; inset: 0; overflow: hidden; background: #d9d9de; user-select: none; -webkit-user-select: none; font: 600 15px/1.3 'Outfit', sans-serif; color: #26262b; }
.ft-canvas { width: 100%; height: 100%; display: block; touch-action: none; }
.ft button { font: inherit; color: inherit; min-height: 44px; min-width: 44px; border: 2px solid #8e8e97; border-radius: 10px; background: #f1f1f4; padding: 0 10px; }
.ft button.on { background: #26262b; color: #fffbe8; border-color: #26262b; }
.ft button:focus-visible { outline: 3px solid #26262b; outline-offset: 2px; }
.ft button.wide { flex: 1; }
.ft .ft-chip { position: absolute; z-index: 80; left: calc(env(safe-area-inset-left, 0px) + 10px); top: calc(env(safe-area-inset-top, 0px) + 10px); opacity: 0.75; }
.ft-line { position: absolute; z-index: 60; left: 50%; transform: translateX(-50%); bottom: calc(env(safe-area-inset-bottom, 0px) + 12%); width: max-content; max-width: calc(100% - 32px); margin: 0; text-align: center; text-wrap: balance; pointer-events: none; font-size: 19px; padding: 6px 14px; border-radius: 12px; background: rgba(255, 255, 255, 0.88); }
.ft-card { background: #fff; border-radius: 14px; padding: 12px; box-shadow: 0 4px 18px rgba(0, 0, 0, 0.25); }
.ft-pick { position: absolute; z-index: 80; left: calc(env(safe-area-inset-left, 0px) + 10px); top: calc(env(safe-area-inset-top, 0px) + 62px); display: grid; gap: 8px; min-width: 236px; max-height: calc(100% - 72px); overflow: auto; }
@media (orientation: landscape) { .ft-pick { grid-template-columns: 1fr 1fr; } }
.ft-row { display: flex; gap: 8px; align-items: center; }
.ft-row > span { width: 62px; }
.ft-over { position: absolute; inset: 0; z-index: 70; display: flex; align-items: center; justify-content: center; padding: 64px 12px 16px; background: rgba(217, 217, 222, 0.6); }
.ft .ft-again { margin-top: 38vh; width: 104px; height: 104px; border-radius: 56px; display: grid; place-items: center; background: #fffbe8; }
.ft-log { display: flex; flex-direction: column; gap: 10px; width: 100%; max-width: 640px; max-height: 100%; }
.ft-log pre { margin: 0; overflow: auto; flex: 1; min-height: 60px; white-space: pre-wrap; font: 13px/1.45 ui-monospace, monospace; user-select: text; -webkit-user-select: text; }
`;
