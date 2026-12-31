import test from 'node:test';
import assert from 'node:assert/strict';
import { trackAtlas, enterWorld, releaseWorldArt, heldSheets, pendingSheets, putOff, sheetReady, stopLoad, unwarmedSheets, whenSheetsReady } from './atlasLoader.ts';

/** just enough of an <img> for trackAtlas: it sets the handlers and the src */
const fakeImage = () => ({ onload: null as null | (() => void), onerror: null as null | (() => void), src: '' }) as unknown as HTMLImageElement;

test('a world sheet is let go when a stage starts in another world, and kept within the same world', () => {
  releaseWorldArt();
  enterWorld(1);
  let forgot = 0;
  trackAtlas(fakeImage(), 'kit.webp', () => {}, () => {}, () => { forgot++; });
  trackAtlas(fakeImage(), 'hero.webp', () => {}, () => {}); // no forget: the hero's sheet is kept for good
  assert.equal(heldSheets(), 1);
  enterWorld(1);
  assert.equal(forgot, 0, 'another stage in the same world kept its sheet');
  enterWorld(2);
  assert.equal(forgot, 1);
  assert.equal(heldSheets(), 0);
});

test('a sheet let go while it was still loading does not mark its module ready', () => {
  releaseWorldArt();
  const img = fakeImage();
  let readyCalls = 0;
  trackAtlas(img, 'boss.webp', () => { readyCalls++; }, () => {}, () => {});
  const onload = img.onload!;
  releaseWorldArt();
  onload.call(img, {} as Event); // the picture arrives after it was let go (no decode() on the fake, so ready would run at once)
  assert.equal(readyCalls, 0);
});

test('a picture nobody wants any more stops coming, is waited for no longer, and does not mark its module ready; one that is in stays', async () => {
  releaseWorldArt();
  const img = fakeImage(), calls: string[] = [];
  trackAtlas(img, 'story-1.webp', () => { calls.push('ready'); }, () => { calls.push('fail'); });
  assert.ok(pendingSheets().includes('story-1.webp'));
  const waited = whenSheetsReady(['story-1.webp'], 5000);
  stopLoad(img);
  assert.equal(await waited, 0, 'whoever waited goes on');
  assert.ok(!pendingSheets().includes('story-1.webp'));
  assert.equal((img as unknown as { src: string }).src, '');
  assert.equal(img.onload, null); assert.equal(img.onerror, null); assert.deepEqual(calls, []);
  const isIn = Object.assign(fakeImage(), { complete: true, src: 'x.webp' });
  stopLoad(isIn); stopLoad(null);
  assert.equal((isIn as unknown as { src: string }).src, 'x.webp');
});

test('a story that closes: its cast stays as files, for the next story, and no later level draws it to warm it; one asked for again is a new sheet (ENG-W6LEAF)', async () => {
  releaseWorldArt();
  const cast = Object.assign(fakeImage(), { complete: true, src: '' }), calls: string[] = [];
  trackAtlas(cast, 'cast.webp', () => { calls.push('ready'); }, () => { calls.push('fail'); }); cast.onload!.call(cast, {} as Event);
  assert.deepEqual(calls, ['ready']); assert.ok(unwarmedSheets().includes('cast.webp'));
  stopLoad(cast); assert.ok(!unwarmedSheets().includes('cast.webp'), 'the next level would draw it once: unpacked for nothing'); assert.ok(sheetReady('cast.webp'), 'the file stays: on a poor line Pokey was missing from the next scene for 6 s without it');
  // still being unpacked when the story closes: whoever waited goes on, and its module is not told afterwards that it is there
  let unpacked = () => {}; const slow = Object.assign(fakeImage(), { complete: true, decode: () => new Promise<void>((r) => { unpacked = r; }) }), late: string[] = [];
  trackAtlas(slow, 'cast.webp', () => { late.push('ready'); }, () => { late.push('fail'); }); slow.onload!.call(slow, {} as Event); stopLoad(slow); const waited = whenSheetsReady(['cast.webp'], 5000); unpacked(); assert.equal(await waited, 1);
  assert.equal(late.length, 0); assert.ok(!unwarmedSheets().includes('cast.webp'));
  // asked for again (a level that draws it itself, or the next story): new, told, and warmed as any other
  const next = Object.assign(fakeImage(), { complete: true }); trackAtlas(next, 'cast.webp', () => { late.push('the next one'); }, () => {}); next.onload!.call(next, {} as Event); assert.deepEqual(late, ['the next one']); assert.ok(unwarmedSheets().includes('cast.webp')); stopLoad(next);
});

test('PUT OFF: a sheet still on its way that a level can do without stops, nobody waits for it, and its module asks again at its next draw; one that is in, or is wanted, stays', () => {
  releaseWorldArt();
  const mk = () => Object.assign(fakeImage(), { complete: false }), a = mk(), b = mk(), c = Object.assign(fakeImage(), { complete: true }); let again = 0;
  trackAtlas(a, 'assets/petals-1.webp', () => assert.fail('it was put off'), () => { again++; }, () => {}); trackAtlas(b, 'assets/ground-2.webp', () => {}, () => assert.fail('wanted'), () => {}); trackAtlas(c, 'assets/petals-3.webp', () => {}, () => assert.fail('it is in'), () => {});
  const held = heldSheets(); assert.equal(putOff((u) => /petals/.test(u)), 1); assert.equal(again, 1); assert.equal((a as unknown as { src: string }).src, ''); assert.equal(heldSheets(), held - 1);
  assert.ok(!pendingSheets().includes('assets/petals-1.webp') && pendingSheets().includes('assets/ground-2.webp')); assert.equal((b as unknown as { src: string }).src, 'assets/ground-2.webp');
  releaseWorldArt();
});
