import React from 'react';
import type { StageStats } from '../game/badges.ts';
import { isGold } from '../game/humReplay.ts';

/**
 * The clear card's PER-PHRASE TALLY (3-4, ENG-34D; humReplay.ts humTally): each phrase of the stage's hum, in order, as its true/total,
 * a phrase played all true GOLD and the rest PALE. Numbers and marks only: no words (a label word is Matt's). Nothing on a stage with no
 * hum, so every other stage's card is as it was.
 */
export const HumTally: React.FC<{ hum: StageStats['hum'] }> = ({ hum }) => {
  if (!hum?.length) return null;
  return (
    <div className="clr-hum" role="img" aria-label={hum.map((p) => `${p.true}/${p.total}`).join(', ')}>
      {hum.map((p) => (
        <span key={p.phrase} className={`clr-hum-p ${isGold(p) ? 'gold' : 'pale'}`} aria-hidden="true">{`${p.true}/${p.total}`}</span>
      ))}
    </div>
  );
};
