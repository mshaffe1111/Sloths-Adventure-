import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { cardTrail } from '../game/dotCardHit.ts';
import { InputEngine } from '../game/inputEngine.ts';
import { PAD, PadFingers, PadInput, clampKnob, pickButton, BUTTON_REACH, type PadButtonSpot } from '../game/padControl.ts';
import type { PadSide } from '../game/controlPrefs.ts';
import { TextGlyph } from './icons/TextGlyph.tsx';

/**
 * The drawn controller. A floating thumb pad fills one half of the screen (it appears wherever the thumb lands), and
 * Jump, Punch and Kick buttons sit in the other half, arranged around where that thumb rests. `side` is where the pad
 * is; the buttons take the other side, so left-handers just flip it in the menu.
 *
 *   pad:   slide sideways to run, down to duck, up to jump (hold up to climb a trunk or grab a rope)
 *   Jump:  press to jump, hold for height, press again in the air for a double jump
 *   Punch: press to punch, hold on to upgrade it to a mega punch
 *   Kick:  tap to kick the way he faces
 *
 * In a carved picture (thumbs.ts `four`) the pad goes four ways and shows it, there is no Punch and no Kick, and a tap anywhere else on the
 * buttons' side is the picture's tap (READ-2, 12-23: it showed left and right only, though he digs down too).
 * Where the whole glass is one question (thumbs.ts `touched`; 8-6: hold to fly) there is no pad and no button: any finger anywhere is the answer (ENG-SWIM).
 */
interface Props {
  inputEngine: InputEngine;
  side: PadSide;
}

type Btn = 'jump' | 'punch' | 'kick';

/** held sideways a carved picture fills the middle of the screen: the ghost pad stands beside it at the edge, not over its rooms */
const BESIDE: Record<PadSide, string> = {
  left: 'landscape:left-[max(8px,env(safe-area-inset-left))] landscape:translate-x-0',
  right: 'landscape:left-auto landscape:right-[max(8px,env(safe-area-inset-right))] landscape:translate-x-0',
};

export const PadController: React.FC<Props> = ({ inputEngine, side }) => {
  // the pad under the thumb: shown or not is React state, but where it and its knob are moves through refs and a CSS transform, so a
  // touchmove re-renders nothing (it re-rendered the whole controller on every move: polish report CT-25)
  const [shown, setShown] = useState(false);
  const geo = useRef({ ax: 0, ay: 0, kx: 0, ky: 0 });
  const ringRef = useRef<HTMLDivElement | null>(null);
  const knobRef = useRef<HTMLDivElement | null>(null);
  const place = () => {
    const g = geo.current;
    if (ringRef.current) ringRef.current.style.transform = `translate3d(${g.ax - PAD.radius - 14}px, ${g.ay - PAD.radius - 14}px, 0)`;
    if (knobRef.current) knobRef.current.style.transform = `translate3d(${g.ax + g.kx - 26}px, ${g.ay + g.ky - 26}px, 0)`;
  };
  useLayoutEffect(() => {
    if (shown) place();
  }, [shown]);
  const [down, setDown] = useState<Set<Btn>>(new Set());
  const [four, setFour] = useState(!!inputEngine.thumbs?.four);
  /** the whole glass is one question (thumbs.ts `touched`): nothing of the pad is to be seen, and every finger goes to whoever asks */
  const [whole, setWhole] = useState(!!inputEngine.thumbs?.touched);

  // what the pad and the Jump button mean (padControl.ts PadInput)
  const drive = useRef<PadInput | null>(null);
  if (!drive.current) drive.current = new PadInput(inputEngine);
  const P = drive.current;

  // whose finger the pad is and the buttons' (padControl.ts PadFingers): it says what to draw and which button is pressed
  const act = useRef({ press: (_b: Btn) => {}, letGo: (_b: Btn) => {} });
  const fingers = useRef<PadFingers<Btn> | null>(null);
  if (!fingers.current) {
    fingers.current = new PadFingers<Btn>(P, {
      shown: setShown,
      place: (ax, ay, dx, dy) => {
        const k = clampKnob(dx, dy);
        geo.current = { ax, ay, kx: k.x, ky: k.y };
        place();
      },
      press: (b) => act.current.press(b),
      letGo: (b) => act.current.letGo(b),
    });
  }
  const F = fingers.current;

  const releaseAll = () => {
    F.clear();
    P.punchButton(false);
    P.jumpButton(false);
    setDown(new Set());
  };

  // nothing may stay held when the pad goes away (pause, stage over) or the page loses focus
  useEffect(() => {
    inputEngine.onFocusLost = releaseAll;
    // (a new stage dropped every held input: the pad says its push again on its next report, padControl.ts restate)
    inputEngine.onCleared = () => P.restate();
    // (off a climb's top to its one ledge: the thumb's lean from the climb is no push, padControl.ts bareTop)
    inputEngine.onBareTop = (bare) => P.bareTop(bare);
    inputEngine.onThumbs = (r) => {
      setFour(!!r?.four);
      setWhole(!!r?.touched);
      asked.current.clear();
      if (!r?.touched) return;
      releaseAll();
      if (r.wantsOld) for (const id of glass.current) { asked.current.add(id); r.down(id, 0, 0, performance.now(), true); }
    };
    setFour(!!inputEngine.thumbs?.four);
    setWhole(!!inputEngine.thumbs?.touched);
    return () => {
      inputEngine.onFocusLost = null;
      inputEngine.onCleared = null;
      inputEngine.onBareTop = null;
      inputEngine.onThumbs = null;
      releaseAll();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputEngine]);

  useEffect(() => {
    const onEnd = (e: TouchEvent) => {
      if (e.touches.length === 0) releaseAll();
    };
    window.addEventListener('touchend', onEnd);
    window.addEventListener('touchcancel', onEnd);
    return () => {
      window.removeEventListener('touchend', onEnd);
      window.removeEventListener('touchcancel', onEnd);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputEngine]);

  const mark = (b: Btn, on: boolean) =>
    setDown((prev) => {
      const n = new Set(prev);
      if (on) n.add(b);
      else n.delete(b);
      return n;
    });

  // ---- the whole glass (thumbs.ts `touched`): every finger, before the pad or a button hears of it ----
  /** the fingers down now, and those the reader has been told of */
  const glass = useRef(new Set<number>()), asked = useRef(new Set<number>());
  const told = (what: 'down' | 'move' | 'up', id: number, x: number, y: number, t: number): boolean => {
    if (what === 'down') glass.current.add(id); else if (what === 'up') glass.current.delete(id);
    const r = inputEngine.thumbs;
    if (!r?.touched) return false;
    if (what === 'up') { asked.current.delete(id); r.up(id, t); return true; }
    const old = what === 'move' && !asked.current.has(id);
    if (what === 'down' || old) { asked.current.add(id); r.down(id, x, y, t, old ? true : undefined); }
    if (what === 'move') r.move(id, x, y, t);
    return true;
  };
  const first = (what: 'down' | 'move' | 'up') => (e: React.TouchEvent) => { let own = false; each(e, (id, x, y) => { own = told(what, id, x, y, e.timeStamp) || own; }); if (own) e.stopPropagation(); };

  // ---- the pad ----
  const each = (e: React.TouchEvent, f: (id: number, x: number, y: number) => void) => {
    for (let i = 0; i < e.changedTouches.length; i++) f(e.changedTouches[i].identifier, e.changedTouches[i].clientX, e.changedTouches[i].clientY);
  };
  const padStart = (e: React.TouchEvent) => each(e, (id, x, y) => F.padDown(id, x, y));
  const padMove = (e: React.TouchEvent) => each(e, (id, x, y) => F.padMove(id, x, y));
  const padEnd = (e: React.TouchEvent) => each(e, (id) => F.up(id));

  // ---- the buttons ----
  // one touch area covers the buttons' half of the screen, and each finger presses the button nearest it (pickButton): a touch that
  // missed a button by a few px did nothing (polish report CT-18). The buttons themselves are only drawn.
  const btnEls = useRef<Partial<Record<Btn, HTMLDivElement | null>>>({});
  act.current.press = (b: Btn) => {
    mark(b, true);
    if (b === 'jump') P.jumpButton(true);
    else if (b === 'kick') {
      inputEngine.triggerTouchKick(0);
      inputEngine.triggerHaptic(25);
    } else P.punchButton(true);
  };
  act.current.letGo = (b: Btn) => {
    mark(b, false);
    if (b === 'jump') P.jumpButton(false);
    else if (b === 'punch') P.punchButton(false);
  };
  const btnFinger = (id: number, x: number, y: number, t = performance.now()) => {
    const spots: PadButtonSpot<Btn>[] = [];
    for (const [b, el] of Object.entries(btnEls.current) as Array<[Btn, HTMLDivElement | null]>) {
      if (!el || (four && b !== 'jump')) continue;
      const r = el.getBoundingClientRect();
      spots.push({ b, cx: r.left + r.width / 2, cy: r.top + r.height / 2, r: r.width / 2 });
    }
    const b = pickButton(x, y, spots, four ? 0 : undefined);
    if (!b) {
      if (four) inputEngine.thumbs?.down(id, x, y, t);
      return;
    }
    F.btnDown(id, b, performance.now());
  };
  const btnsStart = (e: React.TouchEvent) => {
    e.stopPropagation();
    each(e, (id, x, y) => btnFinger(id, x, y, e.timeStamp));
  };
  /** a finger lifted off the buttons' side, or a card's wherever it was: one that pressed no button was the carved picture's */
  const btnOff = (id: number, t = performance.now()) => {
    if (four && !F.has(id)) inputEngine.thumbs?.up(id, t);
    F.up(id);
  };
  const btnsEnd = (e: React.TouchEvent) => {
    e.stopPropagation();
    each(e, (id) => btnOff(id, e.timeStamp));
  };

  // ---- a thumb that went down on one of Dot's cards and is no tap (dotCardHit.ts setGame): the pad's, or the button's it went down by, as on the glass beside the card ----
  const areas = useRef<{ pad: HTMLDivElement | null; btns: HTMLDivElement | null }>({ pad: null, btns: null });
  useEffect(() => {
    const inside = (el: HTMLDivElement | null, x: number, y: number) => {
      const r = el?.getBoundingClientRect();
      return !!r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    };
    cardTrail.setGame({
      down: (id, x, y) => {
        inputEngine.source = 'pad';
        if (told('down', id, x, y, performance.now())) return;
        if (inside(areas.current.pad, x, y)) F.padDown(id, x, y);
        else if (inside(areas.current.btns, x, y)) btnFinger(id, x, y);
      },
      move: (id, x, y) => void (told('move', id, x, y, performance.now()) || F.padMove(id, x, y)),
      up: (id) => void (told('up', id, 0, 0, performance.now()) || btnOff(id)),
      cancel: (id) => void (told('up', id, 0, 0, performance.now()) || btnOff(id)),
    });
    return () => cardTrail.setGame(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputEngine, side, four]);

  const hit = { onTouchStart: btnsStart, onTouchEnd: btnsEnd, onTouchCancel: btnsEnd };

  // the pad is on `side`; the buttons are on the other one, mirrored so the cluster always opens toward the thumb
  const btnSide: PadSide = side === 'right' ? 'left' : 'right';
  const edge = (v: string) => ({ [btnSide]: v }) as React.CSSProperties;
  const pos = (rx: string, by: string): React.CSSProperties => ({ ...edge(`calc(${rx} + max(10px, env(safe-area-inset-${btnSide})))`), bottom: `calc(${by} + max(10px, env(safe-area-inset-bottom)))` });

  return (
    <div
      className="fixed inset-0 z-30 pointer-events-none select-none touch-none"
      style={{ ['--b' as string]: 'clamp(54px, 15vh, 80px)' }}
      onTouchStartCapture={(e) => {
        inputEngine.source = 'pad';
        // (a finger whose lift was never reported is let go: it must not hold the pad, as in TouchController.tsx, CT-16)
        F.keepOnly(Array.from(e.touches, (t) => t.identifier));
        first('down')(e);
      }}
      onTouchMoveCapture={first('move')}
      onTouchEndCapture={first('up')}
      onTouchCancelCapture={first('up')}
    >
      {/* the pad's half of the screen */}
      <div
        ref={(d) => { areas.current.pad = d; }}
        className="absolute top-[16%] bottom-0 w-1/2 pointer-events-auto"
        style={{ [side]: 0, touchAction: 'none', WebkitTouchCallout: 'none' }}
        onTouchStart={padStart}
        onTouchMove={padMove}
        onTouchEnd={padEnd}
        onTouchCancel={padEnd}
      >
        {/* the ghost pad that shows where to put a thumb. It stays mounted (and never takes a touch) because a touch that began on an element which then unmounts stops reporting its moves */}
        <div
          className={`absolute left-1/2 bottom-[18%] -translate-x-1/2 ${four ? BESIDE[side] : ''} grid place-items-center rounded-full border-2 border-white/30 bg-white/10 text-white/50 font-black pointer-events-none transition-opacity`}
          style={{ width: PAD.radius * 2 + 28, height: PAD.radius * 2 + 28, opacity: shown || whole ? 0 : 1 }}
        >
          {four ? (
            <span className="absolute inset-0" aria-hidden="true">
              {([['left', 180], ['right', 0], ['top', -90], ['bottom', 90]] as const).map(([at, turn]) => (
                <span key={at} className={`absolute grid place-items-center ${at === 'left' || at === 'right' ? 'inset-y-0' : 'inset-x-0'}`} style={{ [at]: 12 }}>
                  <TextGlyph name="arrow" size={20} rotate={turn} />
                </span>
              ))}
            </span>
          ) : (
            <span className="inline-flex items-center gap-3" aria-hidden="true">
              <TextGlyph name="arrow" size={18} rotate={180} />
              <TextGlyph name="arrow" size={18} />
            </span>
          )}
        </div>
      </div>
      {shown && (
        <>
          <div ref={ringRef} className="fixed left-0 top-0 rounded-full border-[3px] border-white/55 bg-white/15 pointer-events-none" style={{ width: PAD.radius * 2 + 28, height: PAD.radius * 2 + 28, willChange: 'transform' }} />
          <div ref={knobRef} className="fixed left-0 top-0 rounded-full bg-white/80 shadow-lg pointer-events-none" style={{ width: 52, height: 52, willChange: 'transform' }} />
        </>
      )}

      {/* the buttons' half of the screen: any touch there presses the nearest button */}
      <div
        ref={(d) => { areas.current.btns = d; }}
        className="absolute top-[16%] bottom-0 w-1/2 pointer-events-auto"
        style={{ [btnSide]: 0, touchAction: 'none', WebkitTouchCallout: 'none' }}
        onTouchStart={btnsStart}
        onTouchEnd={btnsEnd}
        onTouchCancel={btnsEnd}
      />
      {/* Jump sits nearest the thumb's rest; Punch beside it, Kick above */}
      <Button label="Kick" away={four || whole} className="from-rose-400 to-rose-600 border-rose-200/80" down={down.has('kick')} size="1" style={pos('calc(var(--b) * 0.45)', 'calc(var(--b) * 1.45)')} el={(d) => (btnEls.current.kick = d)} {...hit} />
      <Button label="Punch" away={four || whole} className="from-amber-300 to-amber-500 border-amber-100/80" down={down.has('punch')} size="1" style={pos('calc(var(--b) * 1.55)', 'calc(var(--b) * 0.7)')} el={(d) => (btnEls.current.punch = d)} {...hit} />
      <Button label="Jump" away={whole} className="from-emerald-400 to-emerald-600 border-emerald-100/80" down={down.has('jump')} size="1.2" style={pos('calc(var(--b) * 0.1)', '0px')} el={(d) => (btnEls.current.jump = d)} {...hit} />
    </div>
  );
};

const Button: React.FC<{
  label: string;
  /** not to be seen or pressed now; it stays mounted, so a finger that is on it is still heard as it lifts */
  away?: boolean;
  className: string;
  down: boolean;
  size: string;
  style: React.CSSProperties;
  el: (d: HTMLDivElement | null) => void;
  onTouchStart: (e: React.TouchEvent) => void;
  onTouchEnd: (e: React.TouchEvent) => void;
  onTouchCancel: (e: React.TouchEvent) => void;
}> = ({ label, away, className, down, size, style, el, ...h }) => (
  <div
    ref={el}
    className={`absolute pointer-events-none grid place-items-center rounded-full border-[3px] bg-gradient-to-b font-black uppercase tracking-wide text-white shadow-[0_5px_0_rgba(0,0,0,.35)] transition-transform duration-75 [text-shadow:0_1px_2px_rgba(0,0,0,.6)] ${className} ${down ? 'scale-90 brightness-125 shadow-none' : 'opacity-80'}`}
    style={{ width: `calc(var(--b) * ${size})`, height: `calc(var(--b) * ${size})`, fontSize: 'calc(var(--b) * 0.2)', touchAction: 'none', ...style, ...(away ? { opacity: 0 } : null) }}
    role="button"
    aria-hidden={away || undefined}
    aria-label={label}
  >
    {label}
    {/* its reach: an invisible ring BUTTON_REACH times its size, which answers touches even past the middle of the screen (CT-18) */}
    <div className={`absolute rounded-full ${away ? 'pointer-events-none' : 'pointer-events-auto'}`} style={{ inset: `${(-(BUTTON_REACH - 1) / 2) * 100}%`, touchAction: 'none' }} {...h} />
  </div>
);
