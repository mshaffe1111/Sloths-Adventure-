/** A picture the server says is not there (notThere.ts): under a title card the page renews itself once and comes back to its level; else the picture is given up. Never in play, offline or in the app */
import test from 'node:test';
import assert from 'node:assert/strict';
import { backTo, cardDown, cardUp, didNotCome, isGone, setOutside, type Outside } from './notThere.ts';

const box = () => { const m = new Map<string, string>(); return { m, getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }, removeItem: (k: string) => { m.delete(k); } }; };
/** a page: what the server says, whether a newer version is out; what it did */
const page = (o: Partial<Outside> & { says?: number | null; out?: boolean } = {}, store = box()) => {
  const did = { asked: 0, looked: 0, renewed: 0, held: 0 };
  setOutside({ status: async () => { did.asked++; return o.says === undefined ? 404 : o.says; }, newer: async () => { did.looked++; return o.out ?? true; }, renew: () => { did.renewed++; }, store: () => store, online: () => true, app: () => false, version: 'old', ...o });
  return { did, store, up: (live = () => false) => cardUp('7-1', live, () => { did.held++; }) };
};

test('a newer version is out: the page renews itself once, holds the level back and comes back to it, told once', async () => {
  const { did, up, store } = page(); up();
  await Promise.all(['a', 'b', 'c'].map((u) => didNotCome(u)));
  assert.deepEqual([did.renewed, did.held, did.looked], [1, 1, 1], 'three pictures missing at once: one renewal');
  assert.equal(backTo(), '7-1'); assert.equal(backTo(), null);
  assert.ok(!isGone('a')); assert.equal(store.m.get('sloth_card_from'), 'old');
});
test('after that the same version does not renew again: the picture is given up at once', async () => {
  const s = box(); { const { up } = page({}, s); up(); await didNotCome('a'); } backTo();
  const { did, up } = page({}, s); up(); await didNotCome('a');
  assert.equal(did.renewed, 0); assert.ok(isGone('a')); assert.equal(backTo(), null);
  // (a release later it is another version, and may once more)
  const next = page({ version: 'new' }, s); next.up(); await didNotCome('a'); assert.equal(next.did.renewed, 1);
});
test('no newer version (a file is missing by mistake): given up, no renewal, and the next card looks again', async () => {
  const { did, up } = page({ out: false }); up(); await didNotCome('a'); await didNotCome('b');
  assert.equal(did.renewed, 0); assert.equal(did.looked, 1, 'one look a card'); assert.ok(isGone('a') && isGone('b'));
  up(); assert.ok(!isGone('a')); await didNotCome('a'); assert.equal(did.looked, 2);
});
test('a poor line is no 404: no answer, or a server in trouble, is waited for as ever', async () => {
  for (const says of [null, 503, 200]) { const { did, up } = page({ says }); up(); await didNotCome('a'); assert.deepEqual([did.renewed, did.looked, isGone('a')], [0, 0, false], `${says}`); }
});
test('never in play, never with no card, never offline, never in the app; nor does it ask the server there', async () => {
  { const { did, up } = page(); up(() => true); await didNotCome('a'); assert.deepEqual([did.asked, did.renewed], [0, 0], 'he stands in it'); }
  { const { did, up } = page(); up(); cardDown(); await didNotCome('a'); assert.equal(did.asked, 0, 'the card is gone'); }
  // (and it ends where every way out of a start ends: the watch of its pictures)
  { const { watchPictures } = await import('./pictureHold.ts'), { did, up } = page(), first = watchPictures(); up(); const second = watchPictures(); first(); await didNotCome('a', 503); up(); second(); await didNotCome('b'); assert.equal(did.asked, 0, 'he left before it opened'); }
  { const { did, up } = page({ online: () => false }); up(); await didNotCome('a'); assert.equal(did.asked, 0, 'offline'); }
  { const { did, up } = page({ app: () => true }); up(); await didNotCome('a'); assert.equal(did.asked, 0, 'the app'); }
});
test('he stands in the level by the time the answer is here: it stays as it is', async () => {
  let live = false; const { did, up } = page({ newer: async () => { live = true; return true; } }); up(() => live); await didNotCome('a');
  assert.equal(did.renewed, 0); assert.equal(did.held, 0); assert.equal(backTo(), null);
});
test('a phone that keeps nothing between two pages cannot be told "once": no renewal there', async () => {
  { const { did, up } = page({ store: () => null }); up(); await didNotCome('a'); assert.equal(did.renewed, 0); assert.ok(isGone('a')); }
  { const deaf = { getItem: () => null, setItem: () => {}, removeItem: () => {} }, { did, up } = page({ store: () => deaf }); up(); await didNotCome('a'); assert.equal(did.renewed, 0); }
});
test('the status is known already (nextFiles.ts reads it off its own fetch): the server is not asked twice', async () => {
  const { did, up } = page(); up(); await didNotCome('a', 404); assert.deepEqual([did.asked, did.renewed], [0, 1]);
});
