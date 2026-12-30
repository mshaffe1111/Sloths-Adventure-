/** A LEVEL THAT SAYS ONLY ITS OWN WORDS (ownWords.ts; World 9's 9-9; ENG-W6MUD): SCOUT-W7's cold play of 12-30, at every gate and at the last door. */
import './headlessDom.ts';
import { registerHooks } from 'node:module';
import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyGuideView } from './dotGuideView.ts';
import { STRUGGLE_LINES } from './dotGuideWatch.ts';
import { dotText } from './dotLines.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { LESSONS, lessonDotLine, lessonSaidBy, type LessonId } from './lessons.ts';
import { stuckLine } from './stuckHelper.ts';
import { GATE_SAYS, gateNames } from './pieces/twoHandsPiece.ts';
import { VISIT_SAYS } from './visit.ts';
import { generateAllLevels } from './worldsData.ts';
import { RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
registerHooks({ load: (url, ctx, next) => {
  if (/\.css(\?|$)/.test(url)) return { format: 'module', source: '', shortCircuit: true };
  const r = next(url, ctx), code = typeof r.source === 'string' ? r.source : r.source ? Buffer.from(r.source as Uint8Array).toString() : '';
  return code.includes('import.meta.glob(') ? { ...r, source: code.replaceAll('import.meta.glob(', '(() => ({}))(') } : r;
} });
const { GuideRun } = await import('../components/dot/DotGuide.tsx');
const level = generateAllLevels().find((l) => l.id === '9-9')!, WORDS = ['holes', 'sock', 'stick', 'lid'];
type Sent = { text: string; o?: Record<string, unknown> };
type Gate = { x: number; floor: number; miss: string[]; name: string };
const inside = (r: RealPlay) => r.e as unknown as { callbacks: { onGuide?: (t: string, ms: number, pass?: unknown, o?: Record<string, unknown>) => void; onLesson?: (id: LessonId) => void }; guideView(o: object): { ownWords?: boolean }; pieces: Array<{ kind: string }> };
/** 9-9 on the engine, and all it sends to her: the lines, and the first lessons */
const open = (set: 'normal' | 'easy') => { setDifficulty(set); const r = new RealPlay('9-9', 1), e = inside(r), sent: Sent[] = [], lessons: LessonId[] = []; e.callbacks.onGuide = (text, _ms, pass, o) => { if (text && !pass) sent.push({ text, o }); }; e.callbacks.onLesson = (id) => { lessons.push(id); }; r.frame({}); return { r, e, sent, lessons }; };
const gatesOf = (r: RealPlay): Gate[] => [...r.stage.hoards!.flatMap(({ row }) => row.doors.filter((d) => !d.behind && d.by.length).map((d) => ({ x: d.x, floor: d.floor, miss: d.by.map((n) => row.shapes[n].kind), name: `the gate at ${Math.round(d.x)}` }))), { x: r.stage.visit!.row.door.x, floor: r.stage.visit!.row.floor, miss: [], name: 'the last door' }];
/** he stands before it and tries what SCOUT-W7's hands tried: run at it, hop, hop twice, kick */
const tries = (r: RealPlay, g: Gate, secs: number, hops = true) => { r.stand(g.x - 40, g.floor); for (let k = 0; k < 30 * secs; k++) { const q = k % 50; r.frame({ right: true, press: hops && (q === 5 || (k % 100 > 50 && q === 17)), jump: hops && q >= 5 && q < 26 }); if (r.p.x < g.x - 130 || r.p.x > g.x + 20 || Math.abs(r.p.y - g.floor) > 320) r.stand(g.x - 40, g.floor); } };

test('NOT ONE OF HER GENERAL LINES gets through in it, whatever part of the code says it, on every help setting: every first lesson, the stuck helpers, the help after a struggle, the goal, every line of the list that is not 9-9\'s own; and elsewhere they do', () => {
  const run = new GuideRun(level, 0), lines = [...DOT_LINES.filter((l) => l[1] !== '9-9' && l[5]).map((l) => l[5] as string), ...Object.values(STRUGGLE_LINES), ...(['screen', 'pad', 'keys'] as const).map((m) => stuckLine(m)), 'Reach the shrine to finish the stage.', dotText('goal.done')];
  assert.ok(lines.length > 300, `${lines.length} lines asked`);
  const heard = (own: boolean) => { let n = 0; for (const help of ['teach', 'reminders', 'quiet'] as const) {
    run.dotSay.setHelp(help); run.help = help; run.view = { ...emptyGuideView(), stageId: '9-9', ownWords: own };
    const count = () => { const k = run.queue.waitingUnsaid(() => true) || run.queue.cur ? 1 : 0; run.queue.reset(); return k; }; run.queue.reset();
    for (const text of lines) { run.engineLine(text, 3000); n += count(); }
    for (const id of Object.keys(LESSONS) as LessonId[]) for (const on of [false, true]) { const l = lessonDotLine(id, undefined, on, 9); if (l) { run.say(lessonSaidBy(l, true)); n += count(); } }
    for (const [k, text] of Object.entries(STRUGGLE_LINES)) { run.sayHelp({ kind: k === 'stuck' || k === 'kicks' ? k : 'death', key: `struggle:${k}`, text } as Parameters<typeof run.sayHelp>[0], undefined); n += count(); }
    run.say({ key: 'goal:done', text: dotText('goal.done') ?? 'x', kind: 'goal', who: 'Dot', topic: 'exit', source: 'engine' }); n += count();
  } return n; };
  assert.equal(heard(true), 0); assert.ok(heard(false) > 200, 'the sweep hears them where nothing holds them back');
  // (and its own do: help, and the talk of the porch)
  run.view = { ...emptyGuideView(), stageId: '9-9', ownWords: true }; run.dotSay.setHelp('reminders'); run.queue.reset();
  run.engineLine(GATE_SAYS, 6000, undefined, undefined, undefined, undefined, undefined, undefined, { key: 'gate:1:holes', now: true }); assert.ok(run.queue.has('gate:1:holes'));
  run.say({ key: 'story:L', text: 'Glow quietly.', kind: 'story', who: 'Dot', source: 'story' }); assert.ok(run.queue.has('story:L'));
});
for (const set of ['normal', 'easy'] as const) test(`${set}: AT EVERY SHUT GATE AND AT THE LAST DOOR, SCOUT-W7's own way, 30 s of running at it, hopping, hopping twice: only the level's own words, and what is missing by its name; and she is told that only they count`, () => {
  try {
    const all = gatesOf(open(set).r); assert.equal(all.length, 8, all.map((g) => g.name).join());
    for (const g of all) for (const hops of [true, false]) {
      const { r, e, sent } = open(set); sent.length = 0; assert.equal(e.guideView({ flags: {} }).ownWords, true); tries(r, g, 30, hops);
      const texts = sent.map((q) => q.text), own = (t: string) => t === GATE_SAYS || (Object.values(VISIT_SAYS) as string[]).includes(t) || /(is|are) missing here\.$|fits here\. Tap!$/.test(t) || r.stage.hoards!.some((h) => h.row.hints?.some((q) => q.text === t));
      assert.deepEqual(texts.filter((t) => !own(t)), [], `${g.name}${hops ? ', hopping' : ''}`); assert.ok(sent.every((q) => q.o?.lost), 'as help: on Normal too');
      if (!g.miss.length) { assert.ok(texts.includes(VISIT_SAYS.gives) || texts.includes(VISIT_SAYS.now), `${g.name}: ${JSON.stringify(texts)}`); continue; }
      assert.equal(texts.filter((t) => t === GATE_SAYS).length, 1, `${g.name}: ${JSON.stringify(texts)}`); assert.ok(texts.includes(gateNames(g.miss as never, [])), `${g.name}: ${JSON.stringify(texts)}`);
    }
  } finally { setDifficulty('normal'); }
});
test('what is missing, by its name, in a child\'s words', () => {
  assert.equal(gateNames(['sock'], []), 'The sock is missing here.'); assert.equal(gateNames(['lid', 'stick'], []), 'The lid and the stick are missing here.'); assert.equal(gateNames(['lid', 'stick', 'sock'], []), 'The lid, the stick and the sock are missing here.');
  assert.equal(gateNames(['lid', 'stick'], ['stick']), 'The stick fits here. Tap!'); for (const w of WORDS.slice(1)) assert.ok(gateNames([w as never], []).split(' ').length <= 8);
});
