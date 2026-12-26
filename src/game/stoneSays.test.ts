/** WORLD 7'S STONES ARE HEARD (ENG-W5T; the lead, 12-24), on the engine: the face made whole, once and warm. The rollers' words are in roller.test.ts, the laugh in golemFight.test.ts. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { sound } from './audio.ts';
import { BrowRoom } from './pieces/browRoom.ts';

type Log = { heard(what: string, host: object): void; log: object[]; run: { n: number }; look: object };
test('the face: a part that comes back is stone moving; the whole of it is one warm sound', () => {
  const said: string[] = [], was = { m: sound.playStoneMoves, r: sound.playRelicFound };
  sound.playStoneMoves = (k) => { said.push(`moves ${k}`); }; sound.playRelicFound = () => { said.push('warm'); };
  try {
    const room = Object.assign(Object.create(BrowRoom.prototype), { log: [], run: { n: 3 }, look: {} }) as Log;
    for (const e of ['again', 'whole']) room.heard(e, { t: 0 });
    assert.deepEqual(said, ['moves 0.4', 'warm']);
  } finally { sound.playStoneMoves = was.m; sound.playRelicFound = was.r; }
});
