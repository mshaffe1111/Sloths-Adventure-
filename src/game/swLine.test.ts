/** THE OFFLINE STORE STEPS ASIDE, AND ALWAYS GOES ON (sw-line.js, DIRECT-63 12-24): run here as the worker runs it, on a clock of its own */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function worker() {
  const on: Record<string, (e?: unknown) => void> = {}, asked: Array<[string, number]> = []; let clock = 0, waits: Array<[number, () => void]> = [];
  const self = { fetch: async (u: string) => { asked.push([u, clock]); return u; }, addEventListener: (k: string, f: (e?: unknown) => void) => { on[k] = f; } } as { fetch: (u: string) => Promise<string>; addEventListener: unknown };
  vm.runInNewContext(fs.readFileSync(new URL('../sw-line.js', import.meta.url), 'utf8'), { self, Date: { now: () => clock }, setTimeout: (f: () => void, ms: number) => { waits.push([clock + ms, f]); }, Promise });
  const run = async (ms: number, each: () => void = () => {}) => { for (const end = clock + ms; clock < end;) { clock += 100; each(); const due = waits.filter(([t]) => t <= clock); waits = waits.filter(([t]) => t > clock); for (const [, f] of due) f(); for (let i = 0; i < 6; i++) await Promise.resolve(); } };
  return { self, asked, run, say: (k: string, data?: string) => on[k]?.({ data }) };
}

test('while it is being installed: hold stops the next file, go lets it on at once', async () => {
  const w = worker(); w.say('install'); await w.self.fetch('a'); assert.deepEqual(w.asked, [['a', 0]]);
  w.say('message', 'line:hold'); void w.self.fetch('b'); await w.run(3000); assert.equal(w.asked.length, 1); w.say('message', 'line:go'); await w.run(300); assert.equal(w.asked[1][0], 'b');
});
test('IT ALWAYS GOES ON: the page is closed, put away or loses its line and never says go: 15 s after its last word', async () => {
  const w = worker(); w.say('install'); w.say('message', 'line:hold'); void w.self.fetch('a'); await w.run(14000); assert.equal(w.asked.length, 0); await w.run(1500); assert.equal(w.asked.length, 1);
});
test('and a page that never stops saying hold keeps no file longer than a minute', async () => {
  const w = worker(); w.say('install'); const hold = () => w.say('message', 'line:hold'); hold(); void w.self.fetch('a'); await w.run(59000, hold); assert.equal(w.asked.length, 0); await w.run(1500, hold); assert.equal(w.asked.length, 1);
  void w.self.fetch('b'); await w.run(60500, hold); assert.equal(w.asked.length, 2);
});
test('once it is the game\'s own store it holds nothing back, whatever a page says', async () => {
  const w = worker(); w.say('install'); w.say('message', 'line:hold'); void w.self.fetch('late'); w.say('activate'); await w.run(300); await w.self.fetch('b'); w.say('message', 'line:hold'); await w.self.fetch('c'); assert.deepEqual(w.asked.map((q) => q[0]), ['late', 'b', 'c']);
});
test('other words are not for it', async () => { const w = worker(); w.say('install'); w.say('message', 'SKIP_WAITING'); await w.self.fetch('a'); assert.equal(w.asked.length, 1); });
