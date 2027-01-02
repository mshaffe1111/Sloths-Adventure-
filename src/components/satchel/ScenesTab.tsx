import React, { useState } from 'react';
import { Jump } from '../nav/Jump.tsx';
import { GAMES_TITLE } from '../about/gamesWeLove.ts';
import { PaintedIcon } from '../icons/PaintedIcon.tsx';
import { KIND_LABEL, sceneList, sceneUnlocked, type SceneEntry, type SceneProgress } from '../../game/sceneList.ts';
import { WORLD_NAMES } from '../../game/badges.ts';

/**
 * Every cutscene in story order, from the prologue on (Matt, 2026-10-31). Each one plays on a tap; "Play all in order" plays every
 * open scene one after another, from the prologue. Scenes open by progress (sceneList.ts), so a player who passed them before gets
 * them at once.
 */
export const ScenesTab: React.FC<{ progress: SceneProgress; onPlay: (queue: SceneEntry[]) => void; /** the world he is in: its scenes stand there first */ world: number; /** to "Games we love" */ onGames: () => void }> = ({ progress, onPlay, world, onGames }) => {
  // (0: the prologue stands with World 1; 11: the end, and after)
  const [at, setAt] = useState(world);
  const list = sceneList();
  const open = list.filter((e) => sceneUnlocked(e, progress));
  const groups: { world: number; items: SceneEntry[] }[] = [];
  for (const e of list) {
    const g = groups[groups.length - 1];
    if (g && g.world === e.world) g.items.push(e);
    else groups.push({ world: e.world, items: [e] });
  }
  const head = (w: number) => (w === 0 ? 'Before the journey' : w === 11 ? 'The end, and after' : `World ${w} · ${WORLD_NAMES[w - 1]}`);
  return (
    <>
      <div className="ss-top">
        <div className="tr-sub tr-jsub">
          {open.length} of {list.length} scenes open · in story order
        </div>
        <button type="button" className="ss-all" onClick={() => onPlay(open)} disabled={!open.length}>
          <PaintedIcon name="play" size={20} /> Play all in order
        </button>
      </div>
      <Jump
        label="The worlds"
        at={at}
        onPick={setAt}
        to={groups.filter((g) => g.world > 0).map((g) => ({ id: g.world, show: g.world === 11 ? <PaintedIcon name="heart" size={28} /> : g.world, label: head(g.world), pale: !g.items.some((e) => sceneUnlocked(e, progress)) }))}
      />
      {groups.filter((g) => g.world === at || (g.world === 0 && at === 1)).map((g) => {
        // a world not reached yet shows as one locked line, not a wall of locks
        const any = g.items.some((e) => sceneUnlocked(e, progress));
        return (
          <React.Fragment key={g.world}>
            <div className="tr-sec">{head(g.world)}</div>
            {any ? (
              <div className="ss-list">
                {g.items.map((e) => {
                  const ok = sceneUnlocked(e, progress);
                  return (
                    <button key={e.id} type="button" className={`ss-row ss-${e.kind} ${ok ? '' : 'lock'}`} disabled={!ok} onClick={() => onPlay([e])}>
                      <span className="ss-ic">{ok ? <PaintedIcon name="play" size={18} /> : <PaintedIcon name="lock" size={16} />}</span>
                      <span className="ss-t">
                        <b>{ok ? e.title : '???'}</b>
                        <small>{ok ? KIND_LABEL[e.kind] : e.hint}</small>
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="ss-row lock ss-world">
                <span className="ss-ic"><PaintedIcon name="lock" size={16} /></span>
                <span className="ss-t">
                  <b>{g.items.length} scenes</b>
                  <small>{g.items[0].hint}</small>
                </span>
              </div>
            )}
          </React.Fragment>
        );
      })}
      <button type="button" className="st-btn sh-link" onClick={onGames}>{GAMES_TITLE}</button>
    </>
  );
};
