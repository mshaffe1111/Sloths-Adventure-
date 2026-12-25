import test from 'node:test';
import assert from 'node:assert/strict';
import { dropWhenHeld, holdLine, lineAhead, lineFree, lineHeld, lineIdle } from './line.ts';

const sleep = (ms: number) => new Promise<void>((r) => { setTimeout(r, ms); });

test('a level opens: the music waits till its pictures are in, and goes on by itself if they never are', async () => {
  let free = false; const go = holdLine(); void lineFree().then(() => { free = true; });
  await sleep(5); assert.ok(lineHeld() && !free); go(); go(); await sleep(1); assert.ok(free && !lineHeld());
  const never = holdLine(), t = Date.now(); await lineFree(20); assert.ok(Date.now() - t >= 18 && lineHeld()); never();
  const a = holdLine(), b = holdLine(); a(); assert.ok(lineHeld(), 'a second level that opens keeps it'); b(); assert.ok(!lineHeld());
});
test('what nobody misses stops when a level opens, unless it is in; and only once', () => {
  const out: string[] = []; dropWhenHeld(() => out.push('map')); dropWhenHeld(() => out.push('in'))(); const a = holdLine(); assert.deepEqual(out, ['map']); holdLine()(); a(); assert.deepEqual(out, ['map']);
});
test('what is heard minutes from now waits for a line nobody needs: no level opening, none fetched ahead', async () => {
  let idle = 0; const go = holdLine(); lineAhead(true); void lineIdle(1000, 5).then(() => { idle++; });
  await sleep(20); go(); await sleep(20); assert.equal(idle, 0, 'one is still being fetched ahead'); lineAhead(false); await sleep(20); assert.equal(idle, 1);
  lineAhead(true); await lineIdle(20, 5); lineAhead(false);
});
test('a level dropped halfway, whose pictures nobody waits for any more, lets the line go by itself', async () => { holdLine(20); assert.ok(lineHeld()); await sleep(40); assert.ok(!lineHeld()); });
