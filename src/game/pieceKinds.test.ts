/** NO PIECE IS THERE TWICE (ENG-W5G, 12-30): two lanes joined, each brought the line `PIECE_KINDS.push(GUARDIAN_PIECE)`, git saw nothing wrong, and a second eagle nobody could see flew along: he landed on it, in the empty air */
import './headlessDom.ts';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PIECE_KINDS } from './pieces/index.ts';

// (the piece itself, not its name: two kinds of moth share theirs, and no stage has both)
test('every kind of piece is on the list once', () => { assert.deepEqual(PIECE_KINDS.filter((k, i) => PIECE_KINDS.indexOf(k) !== i).map((k) => k.id), []); });
