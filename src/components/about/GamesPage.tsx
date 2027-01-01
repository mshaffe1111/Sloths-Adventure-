import React from 'react';
import { WORLD_NAMES } from '../../game/badges.ts';
import { generateAllLevels } from '../../game/worldsData.ts';
import { stageTitle } from '../../game/extraStages.ts';
import { Jump } from '../nav/Jump.tsx';
import { NOT_AFFILIATED, REAL_RAINFOREST } from './aboutWords.ts';
import { GAMES, GAMES_INTRO, NO_ROOM, type LovedGame } from './gamesWeLove.ts';
import './about.css';

/** the world a row stands under: its first stage's; 11: off the road */
const worldOf = (g: LovedGame): number => (/^\d/.test(g.stages[0]) ? Number(g.stages[0].split('-')[0]) : 11);
const stageOf = (g: LovedGame): number => Number(g.stages[0].split('-')[1]) || 0;

/**
 * "Games we love" (Matt, 1-1-2027): one row for each old game that is in this one, under its world, and where it can be met. It opens at the world he is in, the others are one tap away. A stage he has not
 * cleared is only its number. In Settings > About, and in the satchel.
 */
export const GamesPage: React.FC<{ /** the world that stands there first (left out: the one he is in) */ world?: number }> = ({ world }) => {
  const levels = React.useMemo(() => generateAllLevels(), []);
  const done = React.useMemo(() => new Map(levels.filter((l) => l.completed).map((l) => [l.id, l.name])), [levels]);
  const worlds = [...new Set(GAMES.map(worldOf))].sort((a, b) => a - b);
  const [at, setAt] = React.useState(() => { const here = world ?? levels.find((l) => l.unlocked && !l.completed)?.worldIndex ?? 1; return worlds.includes(here) ? here : worlds[0]; });
  const where = (g: LovedGame): string => g.where ?? (g.stages.length === 1 && done.has(g.stages[0]) ? `${stageTitle(g.stages[0])}, ${done.get(g.stages[0])}` : `Stage${g.stages.length > 1 ? 's' : ''} ${g.stages.join(', ')}`);
  return (
    <div className="ab-page gm">
      <p>{GAMES_INTRO}</p>
      <Jump label="The worlds" at={at} onPick={setAt} to={worlds.map((w) => ({ id: w, show: w === 11 ? '+' : w, label: w === 11 ? 'Off the road' : `World ${w}, ${WORLD_NAMES[w - 1]}` }))} />
      <h3 className="ab-h">{at === 11 ? 'Off the road' : `World ${at} · ${WORLD_NAMES[at - 1]}`}</h3>
      <ul className="gm-list">
        {GAMES.filter((g) => worldOf(g) === at).sort((a, b) => stageOf(a) - stageOf(b)).map((g) => (
          <li key={g.games.join()}>
            <b>{g.games.join(' and ')}</b>
            <span>{g.gave}</span>
            <small>{where(g)}</small>
          </li>
        ))}
      </ul>
      <p>{NO_ROOM}</p>
      <p>
        <b>{REAL_RAINFOREST.title}</b>: {REAL_RAINFOREST.gave}
      </p>
      <p className="ab-small">{NOT_AFFILIATED}</p>
    </div>
  );
};
