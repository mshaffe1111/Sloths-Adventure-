/**
 * The flags of World 2's own builder (2-8), asked of the stage the game PLAYS: headlessDom comes first, for without a page the level list hands out the old
 * generator's 2-8, which nobody plays; that is how its long stretches went unseen.
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { generateAllLevels } from './worldsData.ts';
import { W2_STAGES, buildW2Stage, dryBanks } from './w2Stages.ts';
import { generateStage, setLayoutVariant } from './stageGenerator.ts';

const longest = (xs: number[]) => Math.max(...xs.slice(1).map((x, i) => x - xs[i]));

test('a stage of World 2\'s builder as the game plays it, all sixteen layouts, both settings: no 2,300 px without a flag, each on dry bank, never on an island that floods', () => {
  const ids = Object.keys(W2_STAGES);
  assert.ok(ids.length > 0);
  let raw = 0;
  for (const c of generateAllLevels().filter((l) => ids.includes(l.id))) for (const setting of ['normal', 'easy'] as const) for (let lay = 1; lay <= 16; lay++) {
    setLayoutVariant(lay);
    const st = generateStage({ ...c, unlocked: true }, setting), at = `${c.id} ${setting} layout ${lay}`;
    setLayoutVariant(null);
    const own = buildW2Stage({ ...c, unlocked: true }, lay, W2_STAGES[c.id]);
    raw = Math.max(raw, longest([0, ...own.checkpoints!.map((f) => f.x)]));
    const xs = [0, ...st.checkpoints!.map((f) => f.x)].sort((a, b) => a - b);
    for (let i = 1; i < xs.length; i++) assert.ok(xs[i] - xs[i - 1] < 2300, `${at}: no flag from ${Math.round(xs[i - 1])} to ${Math.round(xs[i])}`);
    assert.ok(st.exitTotemX - xs[xs.length - 1] < 2000, `${at}: the last flag too far from the shrine`);
    for (const f of own.checkpoints!) assert.ok(st.checkpoints!.some((q) => q.x === f.x && q.y === f.y), `${at}: the builder's own flag at ${Math.round(f.x)} has moved`);
    const dry = new Set(dryBanks(st));
    for (const f of st.checkpoints!) assert.ok(st.platforms.some((p) => dry.has(p.id) && f.x >= p.x + 20 && f.x <= p.x + p.width - 20 && Math.abs(p.y - f.y) < 1), `${at}: the flag at ${Math.round(f.x)} is not on dry bank`);
  }
  assert.ok(raw > 2300, 'the builder alone still leaves long stretches, so this means something');
});
