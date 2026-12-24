/**
 * 7-1's TWO HARDEST BEATS AS ONE PAGE (ENG-STEPFOOT; direct/crackHarness.ts): a gate nobody reaches, then the hard room; no menu, no HUD, no Dot, no save. In place of
 * App.tsx in the toy's own build only (python3 tools/testlink/build.py --toy cracks); never in the game. The small switch, top left, holds the setting, the place to start
 * from and the play log; whoever plays is told one line.
 */
import React from 'react';
import { GameEngine } from '../game/engine.ts';
import { InputEngine } from '../game/inputEngine.ts';
import { ControlSwitch } from '../components/ControlSwitch.tsx';
import { startLoaded } from '../components/screenFlow.ts';
import { bootDone } from '../game/boot.ts';
import { setDifficulty } from '../game/difficulty.ts';
import { DIRECT_LEVELS } from '../game/direct/registry.ts';
import { CRACK_TOY, crackRoomLayout, crackToyLayout } from '../game/direct/crackHarness.ts';
import { threadFixtureLevel } from '../game/threadFixtureStage.ts';
import { sound } from '../game/audio.ts';
import type { FacePiece } from '../game/pieces/facePiece.ts';
import type { CrackPiece } from '../game/pieces/crackPiece.ts';

type Setting = 'normal' | 'easy';
interface Pick { setting: Setting; room: boolean }
interface Kept { when: string; pick: Pick; lines: string[] }
interface Inside { pieces: Array<{ kind: string }>; gameTime: number }
const GATES = ['the first gate', 'gate A', 'gate B'], TILES = ['the first tile', 'T1', 'T2', 'T3', 'T4'];
const FACE_SAYS: Record<string, string> = { heard: 'its face is trodden on', move: 'opens', back: 'sags', shut: 'is shut', peek: 'shut, he stands before it' };
const TILE_SAYS: Record<string, string> = { trod: 'trodden on', lands: 'lies below', home: 'whole again' };
const KEY = 'crack-toy-plays';
const load = (): Kept[] => { try { return JSON.parse(localStorage.getItem(KEY) ?? '[]') as Kept[]; } catch { return []; } };
const text = (k: Kept, i: number) => `PLAY ${i + 1}, ${k.when}, ${k.pick.setting === 'easy' ? 'Easy' : 'Normal'}${k.pick.room ? ', from the hard room' : ''}\n${k.lines.join('\n')}`;
/** a play in lines: what each tile and gate did, and when */
function linesOf(e: Inside, done: boolean): string[] {
  const of = (k: string) => e.pieces.find((q) => q.kind === k) as unknown, face = of('face') as FacePiece | undefined, crack = of('crack') as CrackPiece | undefined;
  const all = [
    ...(face?.log ?? []).filter((l) => FACE_SAYS[l.what]).map((l) => ({ t: l.t, s: `${GATES[l.row]}: ${FACE_SAYS[l.what]}` })),
    ...(crack?.log ?? []).filter((l) => TILE_SAYS[l.what]).map((l) => ({ t: l.t, s: `${TILES[l.row]}: ${TILE_SAYS[l.what]}` })),
  ].sort((a, b) => a.t - b.t).map((l) => `${l.t.toFixed(1)} s  ${l.s}`);
  return all.length ? [...all, `${e.gameTime.toFixed(1)} s  ${done ? 'OUT' : 'left it'}`] : [];
}

export default function App() {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const [input] = React.useState(() => new InputEngine());
  const engine = React.useRef<GameEngine | null>(null);
  const [pick, setPick] = React.useState<Pick>({ setting: 'normal', room: false });
  const now = React.useRef(pick);
  const [open, setOpen] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const [told, setTold] = React.useState(true);
  const [log, setLog] = React.useState(false);
  const [plays, setPlays] = React.useState<Kept[]>(load);
  const [muted, setMuted] = React.useState(sound.isMuted);

  /** write this play down (one with nothing trodden on is no play) */
  const keep = React.useCallback((out: boolean) => {
    const lines = engine.current ? linesOf(engine.current as unknown as Inside, out) : [];
    if (!lines.length) return;
    setPlays((was) => {
      const next = [...was, { when: new Date().toLocaleString(), pick: now.current, lines }].slice(-40);
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage blocked: kept while the page is open */ }
      return next;
    });
  }, []);

  const start = React.useCallback((p: Pick, was?: 'out') => {
    if (!canvas.current) return;
    if (!was) keep(false);
    engine.current?.stop();
    now.current = p;
    setPick(p); setOpen(false); setDone(false); setLog(false); setTold(!p.room);
    setDifficulty(p.setting);
    const lay = p.room ? crackRoomLayout : crackToyLayout;
    DIRECT_LEVELS[CRACK_TOY] = { id: CRACK_TOY, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
    input.clearAll();
    const none = () => {};
    const e = new GameEngine(canvas.current, { ...threadFixtureLevel(CRACK_TOY), unlocked: true }, input, {
      onProgressUpdate: none, onDefeat: () => start(now.current), onGuide: none, onFatal: none,
      onVictory: () => { keep(true); setDone(true); },
    } as unknown as ConstructorParameters<typeof GameEngine>[3]);
    engine.current = e;
    startLoaded(e, false);
  }, [input, keep]);

  React.useEffect(() => {
    bootDone();
    start(now.current);
    const look = window.setInterval(() => {
      const f = (engine.current as unknown as Inside | null)?.pieces.find((q) => q.kind === 'face') as unknown as FacePiece | undefined;
      if (f?.log.length) setTold(false);
    }, 200);
    (window as unknown as { __toy?: unknown }).__toy = { engine: () => engine.current };
    return () => { window.clearInterval(look); engine.current?.stop(); };
  }, [start]);

  const all = plays.map(text).join('\n\n');
  return (
    <div className="ft">
      <canvas ref={canvas} className="ft-canvas" />
      {!done && <ControlSwitch inputEngine={input} world={7} />}
      <button type="button" className="ft-chip" aria-expanded={open} onClick={() => setOpen(!open)}>{pick.setting === 'easy' ? 'Easy' : 'Normal'}</button>
      {told && !done && !log && <p className="ft-line">Step on the face. Its gate is up there.</p>}
      {open && (
        <div className="ft-card ft-pick" role="dialog" aria-label="The toy">
          {([[false, 'Both'], [true, 'The hard room']] as const).map(([room, name]) => (
            <div key={name} className="ft-row">
              <span className="ft-wide">{name}</span>
              {(['normal', 'easy'] as const).map((s) => (
                <button type="button" key={s} className={pick.setting === s && pick.room === room ? 'on' : ''} onClick={() => start({ setting: s, room })}>{s === 'easy' ? 'Easy' : 'Normal'}</button>
              ))}
            </div>
          ))}
          <div className="ft-row">
            <button type="button" className="wide" onClick={() => { sound.toggleMute(); setMuted(sound.isMuted); }}>{muted ? 'Sound is off' : 'Sound is on'}</button>
            <button type="button" className="wide" onClick={() => { setLog(true); setOpen(false); }}>Plays: {plays.length}</button>
          </div>
        </div>
      )}
      {done && !log && (
        <div className="ft-over">
          <button type="button" className="ft-again" aria-label="Play again" onClick={() => start(now.current, 'out')}>
            <svg viewBox="0 0 60 60" width="60" height="60" aria-hidden="true"><path d="M46 22 A19 19 0 1 0 49 34" fill="none" stroke="#26262b" strokeWidth="6" strokeLinecap="round" /><path d="M34 22 H48 V8 Z" fill="#26262b" /></svg>
          </button>
        </div>
      )}
      {log && (
        <div className="ft-over">
          <div className="ft-card ft-log" role="dialog" aria-label="The plays written down">
            <pre>{all || 'No play yet.'}</pre>
            <div className="ft-row">
              <button type="button" className="wide" onClick={(ev) => { const b = ev.currentTarget; void navigator.clipboard?.writeText(all).then(() => { b.textContent = 'Copied'; }, () => { b.textContent = 'Not copied'; }); }}>Copy</button>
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
.ft-line { position: absolute; z-index: 60; left: 50%; transform: translateX(-50%); top: calc(env(safe-area-inset-top, 0px) + 72px); width: max-content; max-width: calc(100% - 32px); margin: 0; text-align: center; pointer-events: none; font-size: 19px; padding: 6px 14px; border-radius: 12px; background: rgba(255, 255, 255, 0.88); }
.ft-card { background: #fff; border-radius: 14px; padding: 12px; box-shadow: 0 4px 18px rgba(0, 0, 0, 0.25); }
.ft-pick { position: absolute; z-index: 80; left: calc(env(safe-area-inset-left, 0px) + 10px); top: calc(env(safe-area-inset-top, 0px) + 62px); display: grid; gap: 8px; }
.ft-row { display: flex; gap: 8px; align-items: center; }
.ft-row > span { width: 104px; }
.ft-over { position: absolute; inset: 0; z-index: 70; display: flex; align-items: center; justify-content: center; padding: 64px 12px 16px; background: rgba(217, 217, 222, 0.6); }
.ft .ft-again { margin-top: 38vh; width: 104px; height: 104px; border-radius: 56px; display: grid; place-items: center; background: #fffbe8; }
.ft-log { display: flex; flex-direction: column; gap: 10px; width: 100%; max-width: 640px; max-height: 100%; }
.ft-log pre { margin: 0; overflow: auto; flex: 1; min-height: 60px; white-space: pre-wrap; font: 13px/1.45 ui-monospace, monospace; user-select: text; -webkit-user-select: text; }
`;
