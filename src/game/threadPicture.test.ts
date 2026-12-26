/** HIS WHOLE WAY, SEWN (threadPicture.ts; World 9's 9-8; ENG-W5D): a bird, whatever way he came, and his own way in it. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { BIRDS, sew, WIGGLE, type Dot2 } from './threadPicture.ts';

const way = (f: (u: number) => Dot2, n = 900): Dot2[] => Array.from({ length: n }, (_, k) => f(k));
const plain = sew([]), off = (q: ReturnType<typeof sew>) => q.map((s, k) => Math.hypot(s.x - plain[k].x, s.y - plain[k].y));

test('the bird: inside her box, whole, in five threads, and a small sloth beside her last of all; her beak on the back of her head, three feathers in her tail', () => {
  const starts = plain.map((s, k) => (s.under ? k : -1)).filter((k) => k >= 0), his = plain.slice(starts[BIRDS]);
  assert.equal(BIRDS, 5);
  assert.ok(starts.length > 6 && Math.max(...his.map((s) => s.x)) < 31 && Math.min(...his.map((s) => s.y)) > 66, 'small, in her corner');
  assert.ok(plain.every((s) => s.x > 0 && s.x < 100 && s.y > 0 && s.y < 100));
  // (she looks to the left: her eye there, and the longest thing at her head to the right)
  const eye = plain[starts[BIRDS] - 1], beak = plain.filter((s) => s.y < 30).reduce((a, s) => (s.x > a.x ? s : a));
  assert.ok(eye.x < 45 && beak.x > 90);
  const tail = plain.slice(0, Math.floor(plain.length * 0.4)).filter((s, k, q) => k > 0 && k + 1 < q.length && s.x + s.y > q[k - 1].x + q[k - 1].y && s.x + s.y >= q[k + 1].x + q[k + 1].y && s.x + s.y > 160);
  assert.equal(tail.length, 3, 'three feathers');
});

test('a straight way leaves her plain; every hop is a wiggle, a lap is a bigger one, where on the line it was on his way; and she is still a bird', () => {
  const flat = off(sew(way((k) => ({ x: k * 12, y: 0 })))), hops = off(sew(way((k) => ({ x: k * 12, y: k % 30 < 10 ? -90 * Math.sin((k % 30) * 0.314) : 0 }))));
  assert.ok(Math.max(...flat.slice(60, 500)) < 0.6, `${Math.max(...flat.slice(60, 500))}`);
  assert.ok(Math.max(...hops) > 1.5 && Math.max(...hops) <= WIGGLE.most + 0.01);
  const once = off(sew(way((k) => ({ x: k * 12, y: k > 300 && k < 320 ? -150 : 0 })))), at = once.indexOf(Math.max(...once)) / once.length;
  assert.ok(Math.abs(at - 0.345) < 0.05, `his one hop a third of the way is at ${at.toFixed(2)} of the line`);
});

test('two who came by other ways have other birds', () => {
  const a = sew(way((k) => ({ x: 200 * Math.sin(k * 0.05), y: -k * 5 }))), b = sew(way((k) => ({ x: 200 * Math.sin(k * 0.08), y: -k * 5 })));
  assert.ok(a.filter((s, k) => Math.hypot(s.x - b[k].x, s.y - b[k].y) > 1).length > a.length * 0.3);
});

test('whatever way he came, her beak stays a beak, on wrong, and her three feathers stay three: his wiggles are down her front, her back and round her wing', () => {
  const wild = sew(way((k) => ({ x: k * 6, y: k % 24 < 12 ? 0 : -190 }))), moved = off(wild), first = plain.findIndex((s, k) => k > 0 && s.under);
  const tips = plain.map((s, k) => ({ ...s, k })).slice(0, first).filter((s) => s.x > 60 && (s.y < 26 || s.y > 74)), body = plain.map((s, k) => ({ ...s, k })).slice(0, first).filter((s) => s.x < 45 && s.y > 40);
  assert.ok(tips.length > 60 && Math.max(...tips.map((s) => moved[s.k])) < WIGGLE.most * 0.45, `tips ${Math.max(...tips.map((s) => moved[s.k]))}`);
  assert.ok(Math.max(...body.map((s) => moved[s.k])) > WIGGLE.most * 0.6, `front ${Math.max(...body.map((s) => moved[s.k]))}`);
  // (and he beside her, small, is as he is: nothing of it touches him)
  const his = plain.map((s, k) => (s.under ? k : -1)).filter((k) => k >= 0)[BIRDS];
  assert.ok(Math.max(...moved.slice(his)) === 0);
});
