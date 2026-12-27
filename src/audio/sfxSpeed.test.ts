/** A recorded take played slower or faster (sfxRec.ts RecCall.speed; World 7, SCOUT-W7's w7-sound-list.md; ENG-W6LIGHTS): the speed, with the rule's own wobble on top; unset, as it always was */
import test from 'node:test';
import assert from 'node:assert/strict';
import { playRec, recBank, REC_SPEED, type RecCall } from './sfxRec.ts';
import type { AudioCore } from './core.ts';

const played: number[] = [];
let now = 0;
const node = () => ({ gain: { value: 1 }, connect() {} });
const core = { get ctx() { return { currentTime: now, createGain: node, createBufferSource: () => { const s = { buffer: null, playbackRate: { value: 1 }, connect() {}, start() { played.push(s.playbackRate.value); } }; return s; } }; }, sfx: {} } as unknown as AudioCore;
/** the fastest and the slowest of many plays of one call */
const span = (call: RecCall): [number, number] => { recBank.set(call.fx, [{}, {}, {}] as AudioBuffer[]); played.length = 0; for (let i = 0; i < 400; i++) { now += 5; assert.ok(playRec(core, call)); } return [Math.min(...played), Math.max(...played)]; };

test('a take is played at the speed asked, wobble and all; unset it is as recorded; and it is kept to what a take can bear', () => {
  const [a, b] = span({ fx: 'rock' }), w = (b - a) / 2;
  assert.ok(Math.abs((a + b) / 2 - 1) < 0.01 && w > 0.005 && w < 0.2, `as recorded, with its wobble: ${a} to ${b}`);
  for (const speed of [0.6, 0.7, 1.5]) { const [c, d] = span({ fx: 'rock', speed }); assert.ok(Math.abs((c + d) / 2 - speed) < 0.02 && Math.abs((d - c) / 2 / speed - w) < w * 0.1, `${speed}: ${c} to ${d}`); }
  for (const [speed, kept] of [[0.1, REC_SPEED[0]], [9, REC_SPEED[1]]]) { const [c, d] = span({ fx: 'rock', speed }); assert.ok(Math.abs((c + d) / 2 - kept) < 0.03, `${speed}: ${c} to ${d}`); }
});
