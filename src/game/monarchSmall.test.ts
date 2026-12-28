/** THE MONARCH IN THE STORY (monarchSmall.ts, DIRECT-62): only a shadow till 8-10, herself after it; and her pictures lie inside their sheet */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { MONARCH_SMALL as M, MONARCH_SMALL_URL } from './monarchSmall.ts';
import { bossPanels } from './story.ts';
import { scenePanels, sceneList } from './sceneList.ts';
import { CRESTS } from '../components/icons/crests.ts';

type Cast = { character?: string; kind?: string; type?: string; world?: number; silhouette?: boolean };
const hers = (panel: { scene: unknown }): Cast[] => { const out: Cast[] = []; const walk = (o: unknown) => { if (!o || typeof o !== 'object') return; const a = o as Cast & Record<string, unknown>; if ([a.character, a.kind, a.type].includes('boss') && a.world === 8) out.push(a); else Object.values(a).forEach(walk); }; walk(panel.scene); return out; };

test('her talk before 8-10 shows her shadow and nothing else; after it she stands there as she is, and nobody was beaten', () => {
  for (const [kind, shadow] of [['intro', true], ['defeat', undefined]] as const) {
    const P = bossPanels(8, kind, 'Night-Wing Monarch'); assert.ok(P.length > 1);
    for (const p of P) { const h = hers(p) as Array<Cast & { beaten?: boolean }>; assert.equal(h.length, 1, `${kind}: ${p.text}`); assert.equal(h[0].silhouette, shadow, `${kind}: ${p.text}`); assert.ok(!h[0].beaten); }
  }
});
test('no scene of the story shows her face before 8-10', () => {
  const cx = { bossName: () => 'x', finds: [], thornHeart: false } as unknown as Parameters<typeof scenePanels>[1]; let met = false, seen = 0;
  for (const s of sceneList()) { if (s.id === 'beaten8') { met = true; break; } for (const p of scenePanels(s, cx)) for (const h of hers(p)) { seen++; assert.equal(h.silhouette, true, `${s.id}: ${p.text}`); } }
  assert.ok(met); assert.ok(seen >= 5, `${seen}`);
});
test('she, her eyes and her sign lie inside the picture; her crest is the sign, and the red-eyed bat is on no card', () => {
  assert.ok(existsSync(fileURLToPath(MONARCH_SMALL_URL))); assert.ok(M.sign.x + M.sign.w <= M.w && M.sign.h <= M.h && M.her.w <= M.sign.x);
  for (const [x, y] of M.eyes) assert.ok(x - M.eyeR > 0 && x + M.eyeR < M.her.w && y - M.eyeR > 0);
  assert.equal(CRESTS['8'].url, MONARCH_SMALL_URL); assert.equal(CRESTS['8'].frameName, 'sign');
  assert.match(readFileSync(new URL('./bossArt.ts', import.meta.url), 'utf8'), /if \(world === 8\) return drawMonarchSmall\(ctx\);/);
});
