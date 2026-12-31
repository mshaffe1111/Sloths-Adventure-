/** ANY GUARDIAN'S TOY as one page (guardian.ts; ENG-W6HERD): his places, both settings, each round alone. GuardianToyApp.tsx and CatToyApp.tsx name theirs. No map, no save */
import React from 'react';
import { GameEngine } from '../game/engine.ts';
import { InputEngine } from '../game/inputEngine.ts';
import { ControlSwitch } from '../components/ControlSwitch.tsx';
import { PageWindows } from '../components/PageWindows.tsx';
import { startLoaded } from '../components/screenFlow.ts';
import { bootDone } from '../game/boot.ts';
import { setDifficulty } from '../game/difficulty.ts';
import { DIRECT_LEVELS } from '../game/direct/registry.ts';
import type { DirectLayout } from '../game/direct/lay.ts';
import { guardCard } from '../game/guardian.ts';
import { heartRow } from '../game/heartRow.ts';
import type { GuardianPiece } from '../game/pieces/guardianPiece.ts';
import type { PageCount, PieceHost } from '../game/stagePiece.types.ts';
import { threadFixtureLevel } from '../game/threadFixtureStage.ts';
import { sound } from '../game/audio.ts';
import { endCardAt, type CardPlace } from './endCard.ts';

type Setting = 'normal' | 'easy';
/** its layouts, in the order of the buttons: what the button says, the stage's id, how it is laid */
export type GuardPlaces = ReadonlyArray<readonly [says: string, id: string, lay: (s: Setting) => DirectLayout]>;
type Inside = { pieces: Array<{ kind: string }>; pieceHost: PieceHost };
export function GuardianPage({ places }: { places: GuardPlaces }) {
  React.useState(() => { for (const [, id, lay] of places) DIRECT_LEVELS[id] = { id, layouts: [{ normal: lay('normal'), easy: lay('easy') }] }; });
  const canvas = React.useRef<HTMLCanvasElement>(null), [input] = React.useState(() => new InputEngine()), engine = React.useRef<GameEngine | null>(null), now = React.useRef<{ s: Setting; w: number; r: number }>({ s: 'normal', w: 0, r: 0 });
  const [at, setAt] = React.useState(now.current), [open, setOpen] = React.useState(false), [hp, setHp] = React.useState(5), [done, setDone] = React.useState(false), [count, setCount] = React.useState<PageCount | null>(null), [away, setAway] = React.useState(false), [line, setLine] = React.useState<string | null>(null), [muted, setMuted] = React.useState(sound.isMuted), [card, setCard] = React.useState<CardPlace | null>(null);
  const start = React.useCallback((to: Partial<{ s: Setting; w: number; r: number }> = {}) => {
    if (!canvas.current) return;
    engine.current?.stop(); now.current = { ...now.current, r: 0, ...to }; const { s, w, r } = now.current; setAt(now.current); setOpen(false); setDone(false); setLine(null); setDifficulty(s); setHp(5); input.clearAll();
    const none = () => {}, piece = () => (engine.current as unknown as Inside).pieces.find((q) => q.kind === 'guardian') as unknown as GuardianPiece;
    // (his last heart: the engine puts him back at the round's flag by itself; out of lives, the page begins this round again)
    const again = () => start({ r: piece().g.i });
    const e = new GameEngine(canvas.current, { ...threadFixtureLevel(places[w][1]), unlocked: true }, input, { onProgressUpdate: (_a: number, _b: number, _c: number, h: number) => setHp(h), onDefeat: again, onGameOver: again, onGuide: none, onFatal: none, onWindows: (w: PageCount | null) => setCount(w && { ...w }), onVictory: () => setDone(true) } as unknown as ConstructorParameters<typeof GameEngine>[3]);
    engine.current = e; startLoaded(e, false); if (r) piece().resume((e as unknown as Inside).pieceHost, [r]);
  }, [input, places]);
  React.useEffect(() => {
    bootDone(); start(); let raf = 0;
    const look = () => { raf = requestAnimationFrame(look); setAway(heartRow.away); const q = (engine.current as unknown as Inside | null)?.pieces?.find((k) => k.kind === 'guardian') as unknown as GuardianPiece | undefined, w = q?.g.word?.word; setLine(w && (w.who ?? 'guardian') !== 'guardian' && w.who !== 'Flicker' ? `${w.who}: ${w.text}` : null); if (q?.g.part === 'over') { setDone(true); const e = engine.current as unknown as { camera: { x: number; y: number; viewportWidth: number } }, k = innerWidth / e.camera.viewportWidth, m = q.mouth, hd = m.head ?? { x0: m.x - 50, x1: m.x + 50, y: m.y + 60 }, at = endCardAt(innerWidth, innerHeight, { x0: (hd.x0 - e.camera.x) * k, x1: (hd.x1 - e.camera.x) * k, y0: (m.y - e.camera.y) * k }); setCard((was) => (was && JSON.stringify(was) === JSON.stringify(at) ? was : at)); } };
    look(); (window as unknown as { __toy?: unknown }).__toy = { engine: () => engine.current, start };
    return () => { cancelAnimationFrame(raf); engine.current?.stop(); };
  }, [start]);
  const toggle = () => { if (open) engine.current?.resume(); else engine.current?.pause(); setOpen(!open); }, row = (engine.current as unknown as Inside | null)?.pieces?.find((k) => k.kind === 'guardian') as unknown as GuardianPiece | undefined;
  return (
    <div className="mt">
      <canvas ref={canvas} className="mt-canvas" />
      {!done && <ControlSwitch inputEngine={input} world={8} />}
      <div className="mt-top">{!away && <div className="mt-hearts" role="img" aria-label={`${hp} hearts`}>{[0, 1, 2, 3, 4].map((i) => <span key={i} className={i < hp ? 'on' : ''}>&#9829;</span>)}</div>}</div>
      {count && !done && <PageWindows count={count} />}
      {line && !done && <div className="mt-line">{line}</div>}
      <button type="button" className="mt-chip" aria-label="Start again, and the setting" aria-expanded={open} onPointerDown={() => engine.current?.pause()} onPointerCancel={() => { if (!open) engine.current?.resume(); }} onPointerUp={toggle} onClick={(ev) => { if (ev.detail === 0) toggle(); }}>Menu</button>
      {open && <div className="mt-card" role="dialog" aria-label="Switches">
        <button type="button" onClick={() => start()}>Start again</button>
        <div className="mt-row">{[0, 1, 2].map((r) => <button type="button" key={r} onClick={() => start({ r })}>{['Round one', 'Round two', 'Round three'][r]}</button>)}</div>
        <div className="mt-row">{(['normal', 'easy'] as const).map((s) => <button type="button" key={s} className={at.s === s ? 'on' : ''} onClick={() => start({ s })}>{s === 'easy' ? 'Easy' : 'Normal'}</button>)}</div>
        {places.length > 1 && <div className="mt-row">{places.map(([says], w) => <button type="button" key={says} className={at.w === w ? 'on' : ''} onClick={() => start({ w })}>{says}</button>)}</div>}
        <button type="button" onClick={() => { sound.toggleMute(); setMuted(sound.isMuted); }}>{muted ? 'Sound is off' : 'Sound is on'}</button>
      </div>}
      {done && row && card && <div className="mt-end" style={{ left: card.left, right: card.right, top: card.top, textAlign: card.align }}>{guardCard(row.row).split(' · ').map((q, i) => <span key={q} className={i ? 'mt-name' : 'mt-word'}>{q}</span>)}</div>}
      {done && <div className="mt-over"><button type="button" className="mt-again" aria-label="Play again" onClick={() => start()}><svg viewBox="0 0 60 60" width="60" height="60" aria-hidden="true"><path d="M46 22 A19 19 0 1 0 49 34" fill="none" stroke="#26262b" strokeWidth="6" strokeLinecap="round" /><path d="M34 22 L48 23 L48 9 Z" fill="#26262b" /></svg></button></div>}
      <style>{CSS}</style>
    </div>
  );
}
const CSS = `
.mt { position: fixed; inset: 0; overflow: hidden; background: #0a0b14; user-select: none; -webkit-user-select: none; font: 600 15px/1.3 'Outfit', sans-serif; color: #26262b; }
.mt-canvas { width: 100%; height: 100%; display: block; touch-action: none; }
.mt button { font: inherit; color: inherit; min-height: 44px; min-width: 44px; border: 2px solid #8e8e97; border-radius: 10px; background: #f1f1f4; padding: 0 12px; }
.mt button.on { background: #26262b; color: #fffbe8; border-color: #26262b; }
.mt button:focus-visible { outline: 3px solid #fffbe8; outline-offset: 2px; }
.mt .mt-chip { position: absolute; z-index: 80; left: max(8px, env(safe-area-inset-left)); top: max(8px, env(safe-area-inset-top)); opacity: .8; }
.mt-top { position: absolute; z-index: 70; right: max(12px, env(safe-area-inset-right)); top: max(14px, env(safe-area-inset-top)); display: grid; justify-items: end; gap: 8px; pointer-events: none; }
.mt-hearts { font-size: 26px; line-height: 1; color: #4b525e; }
.mt-hearts .on { color: #e2574c; }
.mt-card { position: absolute; z-index: 80; left: 8px; top: 60px; display: flex; flex-direction: column; gap: 8px; padding: 10px; background: #fffbe8; border-radius: 12px; }
.mt-row { display: flex; gap: 8px; }
.mt-over { position: absolute; inset: 0; z-index: 70; display: flex; align-items: flex-end; justify-content: center; padding-bottom: calc(env(safe-area-inset-bottom, 0px) + min(14px, 3vh)); pointer-events: none; } /* (at the bottom, clear of the two sleepers) */
.mt .mt-again { pointer-events: auto; width: 88px; height: 88px; border-radius: 48px; display: grid; place-items: center; background: #fffbe8; }
.mt-line { position: absolute; z-index: 75; left: 50%; transform: translateX(-50%); bottom: calc(env(safe-area-inset-bottom, 0px) + 18px); max-width: min(88vw, 420px); padding: 10px 16px; border-radius: 12px; background: #fffbe8; border: 2px solid #26262b; pointer-events: none; text-align: center; font-size: 17px; }
.mt-end span { white-space: nowrap; }
.mt-end { position: absolute; z-index: 75; color: #fffbe8; font-size: clamp(22px, 6vw, 38px); font-weight: 800; text-shadow: 0 2px 0 #26262b; pointer-events: none; }
.mt-end i { font-style: normal; }
@media (orientation: portrait) { .mt-end span { display: block; } .mt-end i { display: none; } }
.mt-end .mt-word { display: block; font-size: 1.25em; }
.mt-end .mt-name { display: block; font-size: 0.5em; letter-spacing: 0.12em; margin-top: 0.3em; opacity: 0.85; } /* (two lines, not one sentence: "Another cup?", and small under it who asks; the lead, 12-29) */
@media (orientation: landscape) { .mt-end { font-size: 28px; } .mt-over { justify-content: flex-end; padding-right: 24px; } }
`;
