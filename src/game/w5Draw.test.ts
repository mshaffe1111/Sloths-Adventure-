/**
 * WORLD 5'S DRAW ORDER for ENG-W5B's pieces (the lead 12-21: a shy orchid draws BEHIND Pokey, always). A check of the code's order, since
 * the engine's frame needs a browser: in engine.ts render(), World 5's back layer (w5.drawBack) comes before Pokey (his drawing reads
 * w5.wobble) and its front layer (w5.drawFront) after him; in w5Play.ts the shy orchids, the trolleys and the hop props are drawn from
 * drawBack and never from drawFront.
 * Planted: the shy orchids' draw moved into drawFront: the check fails (RED).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (f: string) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
/** a method's body: from its head to the next method head at the same indent */
function body(src: string, head: RegExp): string {
  const m = head.exec(src);
  if (!m) return '';
  const rest = src.slice(m.index + m[0].length);
  const end = rest.search(/\n {2}(?:private |public |get |async )?[a-zA-Z]+\(.*\)(?:: [^{]+)? \{\n/);
  return end < 0 ? rest : rest.slice(0, end);
}

/** the faults in the order (none: it holds) */
export function drawOrderFaults(engine: string, w5: string): string[] {
  const out: string[] = [];
  const r = body(engine, /\n {2}public render\(\) \{/);
  const back = r.indexOf('this.w5?.drawBack('), hero = r.indexOf('this.w5?.wobble('), front = r.indexOf('this.w5?.drawFront(');
  if (!(back >= 0 && hero > back && front > hero)) out.push(`render(): back ${back}, Pokey ${hero}, front ${front} (back < Pokey < front)`);
  const b = body(w5, /\n {2}drawBack\(ctx[^)]*\) \{/), f = body(w5, /\n {2}drawFront\(ctx[^)]*\) \{/);
  for (const [name, call] of [['the shy orchids', 'this.drawShy('], ['the trolleys', 'this.drawTrolley('], ['the hop props', 'PROP_STAND_IN[']] as const) {
    if (!b.includes(call)) out.push(`${name} are not drawn from drawBack`);
    if (f.includes(call)) out.push(`${name} are drawn from drawFront (over Pokey)`);
  }
  return out;
}

test('World 5: the back layer before Pokey, the front after; the shy orchids, trolleys and props from the back layer only', () => {
  assert.deepEqual(drawOrderFaults(read('./engine.ts'), read('./w5Play.ts')), []);
});

test('planted: the shy orchids drawn from drawFront: RED', () => {
  const w5 = read('./w5Play.ts');
  const planted = w5.replace(/(\n {2}drawFront\(ctx[^)]*\) \{\n)/, '$1    this.drawShy(ctx, () => true);\n');
  assert.notEqual(planted, w5);
  assert.match(drawOrderFaults(read('./engine.ts'), planted).join(), /shy orchids are drawn from drawFront/);
});
