/** S-1 IN ITS PLACE (W8-PITCH-2): the secret stage is the room where Thornbark is bitten free; no fight, on the map, in the story, in the save. What happens in it: thornHedge.test.ts. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BOSS_TIPS } from './bossDefs.ts';
import { BOSS_CARD_TEXT } from './bossCardLines.ts';
import { DIRECT_LEVELS, SECRET_LEVELS } from './direct/registry.ts';
import { THORNBARK_ROW } from './direct/levelS1.ts';
import { setDifficulty } from './difficulty.ts';
import { everyLevel, SECRETS } from './everyLevel.ts';
import { PIECE_LAYERS } from './stagePiece.types.ts';
import { drawPieces } from './pieces/index.ts';
import { RealPlay } from './realPlay.ts';
import { THORNBARK_LEVEL } from './secret.ts';
import { generateStage } from './stageGenerator.ts';
import { engineGuideLine } from './dotLines.ts';
import { dotPresent } from './wayside.ts';
import { stageBackdropStem } from './stageBackdrops.ts';
import { thornbarkPanels } from './storyBosses.ts';
import type { GuardianPiece } from './pieces/guardianPiece.ts';
import { GUARDIANS } from './guardian.ts';
import { saysRun } from './thornbarkArt.ts';
import type { ThornbarkRoom } from './thornbarkRoom.ts';
import type { PieceHost } from './stagePiece.types.ts';

const play = (variant = 1) => { const r = new RealPlay('S-1', variant, THORNBARK_LEVEL); return { r, q: (r.e as unknown as { pieces: GuardianPiece[] }).pieces.find((k) => k.kind === 'guardian')!, e: r.e as unknown as { runScore: number; fightWon: boolean; boss: unknown } }; };
/** RealPlay's own hand cannot be hurt: this one can (12-31: "nothing costs a heart" was asked twice of the one that cannot) */
const playHurt = (variant = 1) => { const k = play(variant); k.r.safe = false; k.r.p.invincibleTimer = 0; return k; };

test('it is a secret level alone, never one of the ten worlds\', and stands in its own evening', () => {
  assert.ok(SECRET_LEVELS['S-1']); assert.equal(DIRECT_LEVELS['S-1'], undefined); assert.equal(stageBackdropStem('S-1'), 'w7dusk'); assert.equal(generateStage(THORNBARK_LEVEL).guardian?.name, 'Thornbark');
});
test('it starts on the first try and on every one after it, on both settings: no boss, nothing costs a heart while he stands at the roots', () => {
  for (const d of ['normal', 'easy'] as const) for (const v of [1, 2]) { setDifficulty(d); const { r, q, e } = playHurt(v); assert.equal(e.boss, null); for (let i = 0; i < 300; i++) r.frame({}); assert.equal(q.g.part, 'plays'); assert.equal(q.g.i, 0); assert.equal(r.p.hp, r.p.maxHp); }
  setDifficulty('normal');
});
test('THE OPENING (handMade.test.ts asks it of the hundred by their animals and zones; here it is his arm): whatever he does in the first five seconds, nothing hurts him; and the same hand is hurt later, if he stays at the hedge', () => {
  for (const d of ['normal', 'easy'] as const) for (const way of [{ right: true }, { left: true }, { right: true, punch: true }, { right: true, jump: true }]) {
    setDifficulty(d); const { r } = playHurt(), full = r.p.hp; for (let i = 0; i < 150; i++) { r.frame({ ...way, ...('punch' in way ? { punch: i % 12 === 0 } : {}), ...('jump' in way ? { jump: i % 40 < 6 } : {}) }); assert.equal(r.p.hp, full, `${d} ${JSON.stringify(way)}: hurt at ${(i / 30).toFixed(1)} s`); }
    if (d === 'normal' && 'punch' in way) { let hurt = false; for (let i = 0; i < 30 * 40 && !hurt; i++) { r.frame({ right: true, punch: i % 12 === 0 }); hurt = r.p.hp < full; } assert.ok(hurt, `${d}: this hand is never hurt, so it looked at nothing`); }
  }
  setDifficulty('normal');
});
test('he is free: the level ends by itself, once, with points for it and for every heart left', () => {
  const { r, q, e } = play(); for (let i = 0; i < 200; i++) r.frame({}); (q.g as unknown as { goes(i: number, how: string): void }).goes(2, 'set'); for (let i = 0; i < 200; i++) r.frame({});
  q.g.round.given!(); (q.g as unknown as { have: number }).have = q.g.need; let score = -1; for (let i = 0; i < 30 * 40 && score < 0; i++) { r.frame({}); if (e.fightWon) score = e.runScore; } assert.ok(score > 0, `${q.g.part} ${q.g.i}`); for (let i = 0; i < 90; i++) r.frame({}); assert.equal(e.runScore, score);
});
test('his line is said once: on the card over the last picture; the talk after it has his name alone', () => { assert.equal(THORNBARK_ROW.won, 'FREE AT LAST'); assert.equal(thornbarkPanels('defeat')[0].chapter, 'THORNBARK'); });
test('SENT IS NOT HEARD (the lead, 12-30): Dot is away through World 7 and the game says no line of hers then; every line of help in here is Pokey\'s own, and the real game does say it', () => {
  const dot = dotPresent(THORNBARK_LEVEL.worldIndex, THORNBARK_LEVEL.miniIndex); assert.equal(dot, false); let n = 0;
  for (const w of THORNBARK_ROW.words) if (w.who) { n++; assert.equal(w.who, 'Pokey', w.text); assert.equal(engineGuideLine(w.text, 'S-1', { who: w.who as 'Pokey', laid: true, dot })?.text, w.text); } assert.equal(n, 10);
});
test('WHO NEVER LEFT THE ROOTS (12-30): nobody touches, and the help says where to go as well, not only to go back; and again', () => {
  const { r, q } = playHurt(), heard: string[] = []; let was: unknown = null; for (let i = 0; i < 30 * 95; i++) { r.frame({}); const w = q.g.word; if (w && w !== was && w.word.when === 'help') heard.push(w.word.text); was = w; }
  assert.deepEqual(heard.slice(0, 4), ['Red eyes? Back to the roots!', 'No red eyes? To the hedge!', 'Red eyes? Back to the roots!', 'No red eyes? To the hedge!']); assert.equal(r.p.hp, r.p.maxHp);
});
test('"Run." is never drawn over another line of his (ENG-W5H, 12-30); and it is drawn each time his eyes go red', () => {
  for (const d of ['normal', 'easy'] as const) {
    setDifficulty(d); const { r, q } = play(), g = q.g as unknown as { goes(i: number, how: string): void }, cast = (q as unknown as { cast: { draw(c: unknown, l: string, h: unknown, g: unknown): void } }).cast, host = (r.e as unknown as { pieceHost: PieceHost }).pieceHost;
    const c = new Proxy({}, { get: () => () => ({ width: 10, addColorStop() {} }), set: () => true }), H = (q.g.rounds[0] as unknown as { H: ThornbarkRoom }).H;
    for (let i = 0; i < 200; i++) r.frame({}); g.goes(1, 'set'); let runs = 0, both = 0, up = 0; for (let i = 0; i < 30 * 14; i++) { r.frame({}); cast.draw(c, 'world', host, q.g); const has = saysRun(H); const his = !!q.g.word && (q.g.word.word.who ?? 'guardian') === 'guardian'; if (has) runs++; if (his) up++; if (has && his) both++; }
    assert.ok(up > 30, `${d}: his line was up ${up} frames`); assert.ok(runs > 15, `${d}: "Run." ${runs} frames`); assert.equal(both, 0, d);
  }
  setDifficulty('normal');
});
test('nobody tells of a fight any more: the goal, the card, the tip, the journal; and his last words before it still lead into it', () => {
  assert.equal(THORNBARK_LEVEL.goalWords, 'Nibble a way through to him');
  const tip = 'Nibble through the thorns. When his eyes go red, back to the old roots.', intro = thornbarkPanels('intro'); assert.equal(BOSS_TIPS[11], tip); assert.equal(intro.at(-1)!.text, 'I cannot hold them much longer. Run. Please.'); assert.ok(!JSON.stringify(intro).includes('Nibble'), 'the card right after says it, not the talk (12-30: it was told four times)');
  assert.equal(BOSS_CARD_TEXT[11], 'His eyes go red? Back to the old roots.'); assert.match(readFileSync(new URL('./pokeyJournal.ts', import.meta.url), 'utf8'), /'S-1': 'Ate my way through a hedge of thorns\./);
});
test('NOBODY IS HURT IN A WIND-UP (ENG-W6HERD\'s guardianAll.test.ts asks it of the hundred levels, not of a secret one): a heart goes only while his arm or the thorn is out, and only at a miss', () => {
  let hearts = 0; for (const [i, bites] of [[0, true], [1, false], [2, false]] as const) {
    const { r, q } = play(), g = q.g, cast = GUARDIANS.thornbark; r.safe = false; r.p.invincibleTimer = 0; assert.equal(typeof cast.winds, 'function'); for (let k = 0; k < 900 && g.part !== 'plays'; k++) r.frame({}); if (i) q.resume((r.e as unknown as { pieceHost: PieceHost }).pieceHost, [i]);
    let hp = r.p.hp, late = 0, wound = false, seen = q.log.length;
    for (let k = 0; k < 30 * 60 && g.i === i; k++) { const w = cast.winds!(g); (r.e as unknown as { input: { touchesDown: number } }).input.touchesDown = 1; r.frame({ ...(i === 2 ? { left: true } : { right: true }), ...(bites && k % 12 === 0 ? { punch: true } : {}) }); if (q.log.slice(seen).some((l) => l.e.what === 'miss')) { late = 4; wound = w; } seen = q.log.length; if (r.p.hp < hp) { hearts++; assert.ok(late > 0, `round ${i + 1}: a heart without a miss`); assert.ok(!wound, `round ${i + 1}: struck in a wind-up`); } late--; if (r.p.hp < 3) r.p.hp = 5; hp = r.p.hp; }
  }
  assert.ok(hearts > 3, `${hearts} hearts: it looked at nothing`);
});
test('the list every level is asked from (everyLevel.ts) holds each secret level of the registry, once, after the hundred', () => {
  assert.deepEqual(SECRETS.map((l) => l.id), Object.keys(SECRET_LEVELS)); assert.ok(SECRETS.every((l) => l.secret)); const ids = everyLevel().map((l) => l.id); assert.ok(ids.length >= 100 + SECRETS.length); assert.deepEqual(ids.slice(-SECRETS.length), SECRETS.map((l) => l.id)); assert.equal(new Set(ids).size, ids.length);
});
test('ITS PICTURES: the hedge and he are asked for as the level starts, nothing more is while it is drawn from the first round to the end, and no other guardian\'s level asks for them', () => {
  // (heard at the picture itself, not at the play recorder: with a whole play on, that one would want to send its log)
  const G = globalThis as unknown as { Image?: unknown }, was = G.Image; let now: string[] = [], drew = 0; const made: { onload: null | (() => void) }[] = [];
  G.Image = class { onload: null | (() => void) = null; onerror = null; complete = true; naturalWidth = 2048; naturalHeight = 2048; width = 2048; height = 2048; constructor() { made.push(this); } set src(u: string) { now.push(u.split('/').pop()!); } addEventListener() {} };
  try {
    const { r, q } = play(); assert.ok(now.includes('thornhedge.webp'), now.join(' ')); now = []; for (const im of made) im.onload?.(); // (they are in: he is really drawn)
    const c = new Proxy({}, { get: (_o, k) => { if (k === 'drawImage') drew++; return () => ({ width: 10, a: 1, b: 0, c: 0, d: 1, e: 0, f: 0, addColorStop() {} }); }, set: () => true }) as unknown as CanvasRenderingContext2D, host = (r.e as unknown as { pieceHost: PieceHost }).pieceHost, pieces = (r.e as unknown as { pieces: never }).pieces;
    const on = (n: number) => { for (let i = 0; i < n; i++) { r.frame({}); for (const l of PIECE_LAYERS) drawPieces(pieces, c, l, host); } }, parts = new Set<string>(); const g = q.g as unknown as { goes(i: number, how: string): void; have: number; need: number; part: string; round: { given?(): void } };
    on(200); for (const i of [1, 2]) { g.goes(i, 'set'); on(200); parts.add(g.part); } g.round.given!(); g.have = g.need; for (let i = 0; i < 30; i++) { on(30); parts.add(g.part); }
    assert.ok(parts.size > 1, [...parts].join(' ')); assert.ok(drew > 1000, `${drew} pictures drawn`); assert.deepEqual(now, []);
    for (const l of everyLevel().filter((k) => k.objectiveType === 'boss_lair' && !k.secret)) { now = []; new RealPlay(l.id, 1, l); assert.ok(!now.some((n) => /thorn/.test(n)), `${l.id}: ${now.join(' ')}`); }
  } finally { G.Image = was; }
});
