/**
 * THE LEAN TOY AS ONE PAGE (ENG-W6HERD): gray rooms (direct/brinkHarness.ts, leanHarness.ts) and nothing else: no menu, no HUD, no Dot, no save, no word about the rule. In
 * place of App.tsx in the toy's own build only (python3 tools/testlink/build.py --toy lean; vite.testlink.config.ts); never in the game. A small switch, top
 * left, holds the ways to play it (7-7's rooms; the lean alone; shove and catch) and the two settings; the play log (leanWatch.ts) is behind it.
 */
import React from 'react';
import { GameEngine } from '../game/engine.ts';
import { InputEngine } from '../game/inputEngine.ts';
import { ControlSwitch } from '../components/ControlSwitch.tsx';
import { startLoaded } from '../components/screenFlow.ts';
import { bootDone } from '../game/boot.ts';
import { setDifficulty } from '../game/difficulty.ts';
import { DIRECT_LEVELS } from '../game/direct/registry.ts';
import { CATCH_ROOMS, CATCH_TOY, catchToyLayout, LEAN_TOY, leanToyLayout } from '../game/direct/leanHarness.ts';
import { BRINK_ROOMS, BRINK_TOY, brinkToyLayout } from '../game/direct/brinkHarness.ts';
import { threadFixtureLevel } from '../game/threadFixtureStage.ts';
import { leanBreath } from '../game/roller.ts';
import { sayLean } from '../game/leanWatch.ts';
import { sound } from '../game/audio.ts';
import type { RollerPiece } from '../game/pieces/rollerPiece.ts';
import { CSS } from './FaceToyApp.tsx';

/** three ways and seven rooms in a row: never off the side of an upright phone */
const FIT = '.ft-pick { right: calc(env(safe-area-inset-right, 0px) + 10px); max-width: 400px; } .ft-pick .ft-row { gap: 6px; } .ft-pick .ft-row button { flex: 1 1 0; min-width: 44px; padding-left: 4px; padding-right: 4px; }';
type Setting = 'normal' | 'easy';
interface Inside { pieces: Array<{ kind: string }>; gameTime: number }
const KEY = 'lean-toy-plays';
const load = (): string[] => { try { return JSON.parse(localStorage.getItem(KEY) ?? '[]') as string[]; } catch { return []; } };

DIRECT_LEVELS[LEAN_TOY] = { id: LEAN_TOY, layouts: [{ normal: leanToyLayout('normal'), easy: leanToyLayout('easy') }] };
const layCatch = (from: number) => { DIRECT_LEVELS[CATCH_TOY] = { id: CATCH_TOY, layouts: [{ normal: catchToyLayout('normal', from), easy: catchToyLayout('easy', from) }] }; };
layCatch(0);
const layBrink = (from: number) => { DIRECT_LEVELS[BRINK_TOY] = { id: BRINK_TOY, layouts: [{ normal: brinkToyLayout('normal', from), easy: brinkToyLayout('easy', from) }] }; };
layBrink(0);
/** the ways to play it: 7-7's rooms (he leans, and a stone off an edge never comes up again); before them the lean by itself, and shove and catch */
type Way = 'rooms' | 'lean' | 'catch';
const NAME: Record<Way, string> = { rooms: 'Rooms', lean: 'Lean', catch: 'Catch' }, TOY: Record<Way, string> = { rooms: BRINK_TOY, lean: LEAN_TOY, catch: CATCH_TOY };
interface Pick { way: Way; setting: Setting; /** rooms, catch: the one he starts at */ room: number }

export default function App() {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const [input] = React.useState(() => new InputEngine());
  const engine = React.useRef<GameEngine | null>(null);
  const [pick, setPick] = React.useState<Pick>({ way: 'rooms', setting: 'normal', room: 0 });
  const now = React.useRef(pick);
  const [open, setOpen] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const [log, setLog] = React.useState(false);
  const [plays, setPlays] = React.useState<string[]>(load);
  const [muted, setMuted] = React.useState(sound.isMuted);
  const piece = () => (engine.current as unknown as Inside | null)?.pieces.find((q) => q.kind === 'roller') as unknown as RollerPiece | undefined;

  /** write this play down (one with no lean in it is no play) */
  const kept = React.useRef(true);
  const keep = React.useCallback((ended: number | null) => {
    const w = piece();
    if (kept.current || !w?.log.length) return;
    kept.current = true;
    const p = now.current, head = `${new Date().toLocaleString()}, ${p.way === 'lean' ? 'LEAN' : `${NAME[p.way].toUpperCase()} from room ${(p.way === 'rooms' ? BRINK_ROOMS : CATCH_ROOMS)[p.room].n}`}, ${p.setting === 'easy' ? 'Easy' : 'Normal'}, a breath of ${leanBreath(p.setting === 'easy', 0)} s${p.way !== 'catch' ? `, then ${leanBreath(p.setting === 'easy', 1)}` : ' every time'}, sound ${sound.isMuted ? 'off' : 'on'}`;
    setPlays((was) => {
      const next = [...was, `${head}\n${sayLean(w, ended).lines.join('\n')}`].slice(-60);
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage blocked: kept while the page is open */ }
      return next;
    });
  }, []);

  const start = React.useCallback((p: Pick) => {
    if (!canvas.current) return;
    keep(null);
    engine.current?.stop();
    now.current = p;
    setPick(p); setOpen(false); setDone(false); setLog(false);
    setDifficulty(p.setting);
    if (p.way === 'catch') layCatch(p.room);
    if (p.way === 'rooms') layBrink(p.room);
    input.clearAll();
    const none = () => {};
    const e = new GameEngine(canvas.current, { ...threadFixtureLevel(TOY[p.way]), unlocked: true }, input, {
      onProgressUpdate: none, onDefeat: () => start(now.current), onGuide: none, onFatal: none,
      onVictory: () => { keep((e as unknown as Inside).gameTime); setDone(true); },
    } as unknown as ConstructorParameters<typeof GameEngine>[3]);
    engine.current = e;
    kept.current = false;
    startLoaded(e, false);
  }, [input, keep]);

  React.useEffect(() => {
    bootDone();
    start(now.current);
    (window as unknown as { __toy?: unknown }).__toy = { engine: () => engine.current };
    return () => engine.current?.stop();
  }, [start]);

  const all = plays.map((t, i) => `PLAY ${i + 1}, ${t}`).join('\n\n');
  return (
    <div className="ft">
      <canvas ref={canvas} className="ft-canvas" />
      {!done && <ControlSwitch inputEngine={input} world={7} />}
      <button type="button" className="ft-chip" aria-expanded={open} onClick={() => setOpen(!open)}>{NAME[pick.way]}</button>
      {open && (
        <div className="ft-card ft-pick" role="dialog" aria-label="The setting">
          <div className="ft-row">
            {(['rooms', 'lean', 'catch'] as const).map((w) => <button type="button" key={w} className={`wide${pick.way === w ? ' on' : ''}`} onClick={() => start({ ...pick, way: w, room: 0 })}>{NAME[w]}</button>)}
          </div>
          {pick.way !== 'lean' && (
            <div className="ft-row">
              {(pick.way === 'rooms' ? BRINK_ROOMS : CATCH_ROOMS).map((q, i) => <button type="button" key={q.n} aria-label={`${NAME[pick.way]}, ${q.n}`} className={pick.room === i ? 'on' : ''} onClick={() => start({ ...pick, room: i })}>{q.n}</button>)}
            </div>
          )}
          <div className="ft-row">
            {(['normal', 'easy'] as const).map((s) => <button type="button" key={s} className={`wide${pick.setting === s ? ' on' : ''}`} onClick={() => start({ ...pick, setting: s })}>{s === 'easy' ? 'Easy' : 'Normal'}</button>)}
          </div>
          <div className="ft-row">
            <button type="button" className="wide" onClick={() => { sound.toggleMute(); setMuted(sound.isMuted); }}>{muted ? 'Sound is off' : 'Sound is on'}</button>
            <button type="button" className="wide" onClick={() => { setLog(true); setOpen(false); }}>Plays: {plays.length}</button>
          </div>
        </div>
      )}
      {done && !log && (
        <div className="ft-over">
          <button type="button" className="ft-again" aria-label="Play again" onClick={() => start(now.current)}>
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
      <style>{CSS + FIT}</style>
    </div>
  );
}
