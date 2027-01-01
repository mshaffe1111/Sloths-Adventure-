import { TextGlyph } from '../icons/TextGlyph.tsx';
import React, { useState } from 'react';
import { WORLD_NAMES, type BadgeStore, type LevelRecord } from '../../game/badges.ts';
import { GUARDIAN_ENTRIES, PREDATOR_ENTRIES, PREDATOR_ORDER, ROAD_ENTRIES, THORNBARK_ENTRY, predatorMet, roadMet } from '../../game/journal.ts';
import { GONE } from '../../game/journalMet.ts';
import { guardianTip } from '../../game/bossCardLines.ts';
import { loreFor } from '../../game/creatureLore.ts';
import { CreaturePic } from '../CreaturePic.tsx';
import { PaintedIcon } from '../icons/PaintedIcon.tsx';
import { SatchelPopup } from './SatchelPopup.tsx';

/** each card's window shows the far painting of the world the creature lives in (2026-10-28), behind its picture or its shadow */
let FAR: Record<string, string> = {};
try {
  FAR = import.meta.glob('../../assets/backdrops/w*-far.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
} catch {
  FAR = {};
}
export const cardWorld = (w: number): React.CSSProperties | undefined => {
  const u = FAR[`../../assets/backdrops/w${w}-far.webp`];
  return u ? ({ ['--cw' as string]: `url("${u}")` } as React.CSSProperties) : undefined;
};

/**
 * A met predator's corner: how many Pokey has settled with (the book's one word for it, beaten or helped: W8-PITCH-1, 12-30), once there is at least one. Before that (and for the ones you dodge more than
 * fight, like the Harpy Eagle) a "Settled ×0" reads like a failure, so it shows the same "met" tick as the others (lead, 2026-11-01).
 */
export const predatorFoot = (kills: number): React.ReactNode => (kills > 0 ? `Settled ×${kills}` : <TextGlyph name="check" size={16} label="Met" />);

interface Card {
  id: string;
  art: string;
  name: string;
  tip: string;
  world: number;
  guardian?: boolean;
  met: boolean;
  foot: React.ReactNode;
}

/**
 * The creature cards, world by world (12-30: with the hand-made worlds in it the book holds over fifty, and by kind nobody finds anybody): in each world the predators, then whoever is met on the road in the order of the
 * stages, then its guardian. A world where nobody has been met yet is one locked line. One world stands on the page at a time (all ten in one
 * roll were eleven screens of it upright), and the numbers at the top turn to another. Tap a met creature and its short backstory pops up (Matt, 2026-10-31), with its
 * picture big and Dot's tip for it.
 */
export const CreaturesTab: React.FC<{ store: BadgeStore; levels: LevelRecord[]; /** Thornbark is free (secret.ts) */ thornHeart: boolean; /** the world he is in: its page opens first */ world?: number }> = ({ store, levels, thornHeart, world = 1 }) => {
  const [at, setAt] = useState(world);
  const [open, setOpen] = useState<Card | null>(null);
  const bossDone = (w: number) => levels.some((l) => l.worldIndex === w && l.miniIndex === 10 && l.completed);
  const metTick = <TextGlyph name="check" size={16} label="Met" />;
  const notYet = <PaintedIcon name="lock" size={16} label="Not met yet" />;
  const others: Card[] = [
    ...PREDATOR_ORDER.filter((id) => !GONE.includes(id) || predatorMet(id, store.seen, levels)).map((id) => {
      const e = PREDATOR_ENTRIES[id], met = predatorMet(id, store.seen, levels);
      return { id, art: id, name: e.name, tip: e.tip, world: e.first, met, foot: met ? predatorFoot(store.kills[id] ?? 0) : notYet };
    }),
    ...ROAD_ENTRIES.map((r) => {
      const met = roadMet(r, levels, store.seen);
      return { id: r.id, art: r.id, name: r.name, tip: r.tip, world: r.first, met, foot: met ? metTick : notYet };
    }),
  ];
  const guards: Card[] = GUARDIAN_ENTRIES.map((g) => {
    const met = bossDone(g.world);
    return { id: g.art, art: g.art, name: g.name, tip: guardianTip(g.world), world: g.world, guardian: true, met, foot: met ? <TextGlyph name="check" size={16} label="Settled" /> : <PaintedIcon name="lock" size={16} label="Locked" /> };
  });
  const T = THORNBARK_ENTRY, hollow: Card[] = thornHeart ? [{ id: T.art, art: T.art, name: T.name, tip: T.tip, world: T.world, met: true, foot: metTick }] : []; // (after World 7's own guardian)
  const worlds = WORLD_NAMES.map((name, i) => {
    const w = i + 1, list = [...others.filter((c) => c.world === w), guards[i], ...hollow.filter((c) => c.world === w)];
    return { w, name, list, met: list.filter((c) => c.met).length };
  });
  const locked = (c: Card) => (c.guardian ? `Guardian of World ${c.world}. Finish the 10th stage to meet it.` : 'Not met yet. Keep exploring.');
  return (
    <>
      <div className="tr-sub tr-jsub">
        {others.filter((c) => c.met).length} of {others.length} creatures met · {guards.filter((c) => c.met).length} of {guards.length} guardians · tap one for its story
      </div>
      <nav className="cr-jump" aria-label="The worlds">
        {worlds.map(({ w, name, met }) => (
          <button key={w} type="button" className={`${met ? '' : 'none'}${w === at ? ' on' : ''}`} aria-current={w === at ? 'page' : undefined} aria-label={`World ${w}, ${name}`} onClick={() => setAt(w)}>
            {w}
          </button>
        ))}
      </nav>
      {worlds.filter(({ w }) => w === at).map(({ w, name, list, met }) => (
        <React.Fragment key={w}>
          <div className="tr-sec cr-world">
            <span>World {w} · {name}</span>
            <small>{met} of {list.length}</small>
          </div>
          {met ? (
            <div className="tr-grid tr-grid-j">
              {list.map((c) => (
                <div
                  key={c.id}
                  className={`tr-card ${c.met ? 'sc-tap' : 'lock'}`}
                  role={c.met ? 'button' : undefined}
                  tabIndex={c.met ? 0 : undefined}
                  onClick={c.met ? () => setOpen(c) : undefined}
                  onKeyDown={c.met ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen(c); } } : undefined}
                >
                  <div className="tr-cpic" style={cardWorld(c.world)}>
                    <CreaturePic id={c.art} w={120} h={74} locked={!c.met} />
                  </div>
                  <div className="tr-cn">{c.met ? c.name : '???'}</div>
                  <div className="tr-ct">{c.met ? c.tip : locked(c)}</div>
                  <div className="tr-cf">
                    <span>{c.guardian ? 'Guardian' : ''}</span>
                    <b>{c.foot}</b>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="ss-row lock ss-world">
              <span className="ss-ic"><PaintedIcon name="lock" size={16} /></span>
              <span className="ss-t">
                <b>{list.length} to meet</b>
                <small>Nobody met here yet. Keep exploring.</small>
              </span>
            </div>
          )}
        </React.Fragment>
      ))}
      {open && (
        <SatchelPopup title="Creature" label={open.name} onClose={() => setOpen(null)} className="cr-pop">
          <div className="cr-pic" style={cardWorld(open.world)}>
            <CreaturePic id={open.art} w={300} h={156} />
          </div>
          <h2 className="st-name">{open.name}</h2>
          <div className="cr-from">World {open.world}</div>
          <p className="cr-lore">{loreFor(open.id)}</p>
          <p className="cr-tip">
            {open.id !== T.art && <b>Dot&apos;s tip</b>} {open.tip}
          </p>
        </SatchelPopup>
      )}
    </>
  );
};
