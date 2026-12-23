/**
 * THE SENTRY TOY AS ONE PAGE (ENG-W7SENTRY): one lane, one stone sentry, one face in the floor (direct/sentryHarness.ts) and nothing else: no menu, no HUD, no Dot, no save.
 * In place of App.tsx in the toy's own build only (python3 tools/testlink/build.py --toy sentry; vite.testlink.config.ts); never in the game.
 * A small switch, top left, holds the setting and WHEN HE COMES (always, or only while Pokey stands: the toy's question); the play log (sentryWatch.ts) is behind it.
 */
import React from 'react';
import { GameEngine } from '../game/engine.ts';
import { InputEngine } from '../game/inputEngine.ts';
import { ControlSwitch } from '../components/ControlSwitch.tsx';
import { startLoaded } from '../components/screenFlow.ts';
import { bootDone } from '../game/boot.ts';
import { setDifficulty } from '../game/difficulty.ts';
import { DIRECT_LEVELS } from '../game/direct/registry.ts';
import { SENTRY_TOY, sentryToyLayout } from '../game/direct/sentryHarness.ts';
import { threadFixtureLevel } from '../game/threadFixtureStage.ts';
import { SentryWatch } from '../game/sentryWatch.ts';
import type { Comes } from '../game/sentryWalk.ts';
import { sound } from '../game/audio.ts';
import { SENTRIES_COME, type SentryPiece } from '../game/pieces/sentryPiece.ts';
import type { PlayerState } from '../game/types.ts';

interface Pick { setting: 'normal' | 'easy'; comes: Comes }
const COMES: Record<Comes, string> = { always: 'He comes', still: 'When I stand' };
interface Kept { when: string; pick: Pick; sound: boolean; lines: string[] }
interface Inside { player: PlayerState; pieces: Array<{ kind: string }>; gameTime: number }
const KEY = 'sentry-toy-plays';
const load = (): Kept[] => { try { return JSON.parse(localStorage.getItem(KEY) ?? '[]') as Kept[]; } catch { return []; } };
const text = (k: Kept, i: number) => `PLAY ${i + 1}, ${k.when}, ${k.pick.setting === 'easy' ? 'Easy' : 'Normal'}, ${k.pick.comes === 'always' ? 'he always comes' : 'he comes while Pokey stands'}, sound ${k.sound ? 'on' : 'off'}\n${k.lines.join('\n')}`;

export default function App() {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const [input] = React.useState(() => new InputEngine());
  const engine = React.useRef<GameEngine | null>(null);
  const piece = React.useRef<SentryPiece | null>(null);
  const written = React.useRef<SentryPiece | null>(null);
  const watch = React.useRef(new SentryWatch());
  const [pick, setPick] = React.useState<Pick>({ setting: 'normal', comes: 'always' });
  const now = React.useRef(pick);
  const [open, setOpen] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const [log, setLog] = React.useState(false);
  const [told, setTold] = React.useState(true);
  const [plays, setPlays] = React.useState<Kept[]>(load);
  const [muted, setMuted] = React.useState(sound.isMuted);

  /** write this play down (one with no ask in it is no play) */
  const keep = React.useCallback(() => {
    const w = watch.current, f = piece.current;
    if (!f?.log.length || f === written.current) return; // (a finished play is written once, not again as the next one starts)
    written.current = f;
    const k: Kept = { when: new Date().toLocaleString(), pick: now.current, sound: !sound.isMuted, lines: w.say(f) };
    watch.current = new SentryWatch();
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
    SENTRIES_COME.now = p.comes;
    DIRECT_LEVELS[SENTRY_TOY] = { id: SENTRY_TOY, layouts: [{ normal: sentryToyLayout('normal'), easy: sentryToyLayout('easy') }] };
    watch.current = new SentryWatch();
    input.clearAll();
    const none = () => {};
    const e = new GameEngine(canvas.current, { ...threadFixtureLevel(SENTRY_TOY), unlocked: true }, input, {
      onProgressUpdate: none, onDefeat: () => start(now.current), onGuide: none, onFatal: none,
      onVictory: () => {
        watch.current.ended = (e as unknown as Inside).gameTime;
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
    let raf = 0, seen = -1;
    const look = () => {
      raf = requestAnimationFrame(look);
      const e = engine.current as unknown as Inside | null, f = e?.pieces.find((q) => q.kind === 'sentry') as unknown as SentryPiece | undefined;
      if (!e || !f || e.gameTime === seen) return;
      const dt = seen < 0 || e.gameTime < seen ? 0 : Math.min(0.1, e.gameTime - seen);
      seen = e.gameTime;
      piece.current = f;
      watch.current.step(f, e.player, e.gameTime, dt);
      if (f.log.some((q) => q.what === 'knock')) setTold(false);
    };
    raf = requestAnimationFrame(look);
    (window as unknown as { __toy?: unknown }).__toy = { engine: () => engine.current, watch: () => watch.current };
    return () => { cancelAnimationFrame(raf); engine.current?.stop(); };
  }, [start]);

  const all = plays.map(text).join('\n\n');
  return (
    <div className="ft">
      <canvas ref={canvas} className="ft-canvas" />
      {!done && <ControlSwitch inputEngine={input} world={7} />}
      <button type="button" className="ft-chip" aria-expanded={open} onClick={() => setOpen(!open)}>{pick.comes === 'always' ? '1' : '2'}</button>
      {told && !done && !log && <p className="ft-line">Tap beside a face in the floor to knock.</p>}
      {open && (
        <div className="ft-card ft-pick" role="dialog" aria-label="When he comes">
          {(['normal', 'easy'] as const).map((s) => (
            <div key={s} className="ft-row">
              <span>{s === 'easy' ? 'Easy' : 'Normal'}</span>
              {(['always', 'still'] as const).map((b, i) => (
                <button type="button" key={b} className={pick.setting === s && pick.comes === b ? 'on' : ''} onClick={() => start({ setting: s, comes: b })}>{i + 1}: {COMES[b]}</button>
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
