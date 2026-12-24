/**
 * THE TWO HEADS AS ONE PAGE (ENG-W7HEAD; Matt's pick for 7-4): the ride with both, or the hard place alone (direct/headHarness.ts), and nothing else: no menu, no HUD, no Dot, no save.
 * In place of App.tsx in the toy's own build only (python3 tools/testlink/build.py --toy heads; vite.testlink.config.ts); never in the game.
 * A small switch, top left, holds the setting and the sound; the plays written down are behind it.
 */
import React from 'react';
import { GameEngine } from '../game/engine.ts';
import { InputEngine } from '../game/inputEngine.ts';
import { ControlSwitch } from '../components/ControlSwitch.tsx';
import { startLoaded } from '../components/screenFlow.ts';
import { bootDone } from '../game/boot.ts';
import { setDifficulty } from '../game/difficulty.ts';
import { DIRECT_LEVELS } from '../game/direct/registry.ts';
import { HEADS_HARD, HEADS_TOY, headsHardLayout, headsToyLayout } from '../game/direct/headHarness.ts';
import { threadFixtureLevel } from '../game/threadFixtureStage.ts';
import { sound } from '../game/audio.ts';
import type { HeadPiece } from '../game/pieces/headPiece.ts';
import type { PlayerState } from '../game/types.ts';

interface Pick { setting: 'normal' | 'easy'; /** the ride with both, or the hard place alone */ part: 'ride' | 'hard' }
interface Kept { when: string; pick: Pick; sound: boolean; lines: string[] }
interface Inside { player: PlayerState; pieces: Array<{ kind: string }>; gameTime: number }
const KEY = 'heads-toy-plays', PARTS = { ride: 'The ride', hard: 'The hard place' } as const;
const load = (): Kept[] => { try { return JSON.parse(localStorage.getItem(KEY) ?? '[]') as Kept[]; } catch { return []; } };
const text = (k: Kept, i: number) => `PLAY ${i + 1}, ${k.when}, ${k.pick.setting === 'easy' ? 'Easy' : 'Normal'}, ${PARTS[k.pick.part]}, sound ${k.sound ? 'on' : 'off'}\n${k.lines.join('\n')}`;

/** a play in words */
function lines(f: HeadPiece): string[] {
  const n = (w: string) => f.log.filter((q) => q.what === w).length, t0 = f.log.find((q) => q.what === 'on')?.t ?? 0, end = f.log[f.log.length - 1], both = f.pair.balls.every((b) => b.ended), who = (q: { n?: 1 }) => (q.n ? 'three-cornered' : 'round');
  const words: Partial<Record<(typeof f.log)[number]['what'], string>> = { bump: 'a closed end', bar: 'a bar had him off', sleeps: 'fell asleep', meet: 'the two bumped', changes: 'hopped over to it', leaves: 'got off', missed: 'fell between them', bed: 'in its bed', yawn: 'THE FACE YAWNED', opens: 'the floor opened' };
  return [`${both ? 'both down' : `to floor ${end.k + 1}`} in ${(end.t - t0).toFixed(1)} s; bumped ${n('meet')}, changed over ${n('changes')}, fell between ${n('missed')}, the face yawned ${n('yawn')}`, `bars hopped ${n('over')}, knocked off by one ${n('bar')}, closed ends ${n('bump')}`,
    ...f.log.filter((q) => words[q.what]).map((q) => `${(q.t - t0).toFixed(1)} floor ${q.k + 1}, ${who(q)}: ${words[q.what]}`)];
}

export default function App() {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const [input] = React.useState(() => new InputEngine());
  const engine = React.useRef<GameEngine | null>(null);
  const piece = React.useRef<HeadPiece | null>(null);
  const written = React.useRef<HeadPiece | null>(null);
  const [pick, setPick] = React.useState<Pick>({ setting: 'normal', part: 'ride' });
  const now = React.useRef(pick);
  const [open, setOpen] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const [log, setLog] = React.useState(false);
  const [told, setTold] = React.useState(true);
  const [plays, setPlays] = React.useState<Kept[]>(load);
  const [muted, setMuted] = React.useState(sound.isMuted);

  /** write this play down (one with no ask in it is no play) */
  const keep = React.useCallback(() => {
    const f = piece.current;
    if (!f?.log.length || f === written.current) return; // (a finished play is written once, not again as the next one starts)
    written.current = f;
    const k: Kept = { when: new Date().toLocaleString(), pick: now.current, sound: !sound.isMuted, lines: lines(f) };
    setPlays((was) => {
      const next = [...was, k].slice(-60);
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage blocked: kept while the page is open */ }
      return next;
    });
  }, []);

  const start = React.useCallback((p: Pick) => {
    if (!canvas.current) return;
    keep();
    engine.current?.stop();
    now.current = p;
    setPick(p); setOpen(false); setDone(false); setLog(false); setTold(true);
    setDifficulty(p.setting);
    const id = p.part === 'ride' ? HEADS_TOY : HEADS_HARD, lay = p.part === 'ride' ? headsToyLayout : headsHardLayout; DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] };
    input.clearAll();
    const none = () => {};
    const e = new GameEngine(canvas.current, { ...threadFixtureLevel(id), unlocked: true }, input, {
      onProgressUpdate: none, onDefeat: () => start(now.current), onGuide: none, onFatal: none,
      onVictory: () => {
        keep();
        setDone(true);
      },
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
      const e = engine.current as unknown as Inside | null, f = e?.pieces.find((q) => q.kind === 'head') as unknown as HeadPiece | undefined;
      if (!e || !f) return;
      piece.current = f;
      if (f.log.some((q) => q.what === 'land' && q.k > 1) || f.log.some((q) => q.what === 'meet')) setTold(false);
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
      <button type="button" className="ft-chip" aria-expanded={open} onClick={() => setOpen(!open)}>{pick.setting === 'easy' ? 'Easy' : 'Normal'} {PARTS[pick.part]}</button>
      {told && !done && !log && <p className="ft-line">{pick.part === 'ride' ? 'Lean for the NEXT floor. Bring them both.' : 'Each in its own bed. Both at the same time.'}</p>}
      {open && (
        <div className="ft-card ft-pick" role="dialog" aria-label="Normal or Easy">
          <div className="ft-row">
            {(['normal', 'easy'] as const).map((s) => <button type="button" key={s} className={pick.setting === s ? 'on wide' : 'wide'} onClick={() => start({ ...pick, setting: s })}>{s === 'easy' ? 'Easy' : 'Normal'}</button>)}
          </div>
          <div className="ft-row">
            {(['ride', 'hard'] as const).map((v) => <button type="button" key={v} className={pick.part === v ? 'on wide' : 'wide'} onClick={() => start({ ...pick, part: v })}>{PARTS[v]}</button>)}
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
.ft-row > span { width: 62px; }
.ft-over { position: absolute; inset: 0; z-index: 70; display: flex; align-items: center; justify-content: center; padding: 64px 12px 16px; background: rgba(217, 217, 222, 0.6); }
.ft .ft-again { margin-top: 38vh; width: 104px; height: 104px; border-radius: 56px; display: grid; place-items: center; background: #fffbe8; }
.ft-log { display: flex; flex-direction: column; gap: 10px; width: 100%; max-width: 640px; max-height: 100%; }
.ft-log pre { margin: 0; overflow: auto; flex: 1; min-height: 60px; white-space: pre-wrap; font: 13px/1.45 ui-monospace, monospace; user-select: text; -webkit-user-select: text; }
`;
