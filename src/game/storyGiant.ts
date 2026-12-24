/**
 * storyGiant — THE GOLEM IN THE SCENES AFTER 7-10 (DIRECT-65; the lead, 12-23): nobody broke him, so he is no heap of stones. He sits there, big and whole, behind Pokey, as he sat in the fight
 * (pieces/copyHandPiece.ts drawHall), his eyes on whoever speaks, the hollow in his chest open and what he has kept in it. A STAND-IN in the fight's gray, code-drawn, until ART-W6's great face is
 * painted; it goes then. Pure of the story's own code: it draws round (x, floor).
 */
/** `listens`: his eyes on Pokey, smiling; `talks`: the same, his mouth goes, slowly; `happy`: his eyes shut; `shows`: he looks down at what is in the hollow */
import { golemBody, golemChest, golemHead, golemPacket, golemShoulder, loadGolem } from './golemStone.ts';
export type GiantMood = 'listens' | 'talks' | 'happy' | 'shows';
export const GIANT_MOODS: readonly GiantMood[] = ['listens', 'talks', 'happy', 'shows'];
const C = { far: '#525966', body: '#5d6470', brow: '#6d7582', ink: '#3a3f49', dark: '#23262d', eye: '#ffd98a', glint: '#fff6dc', moss: '#6f8069', shoulder: '#626a77' } as const;
/** how big he stands in the scenes at scale 1 (scene units to his own px): upright, 640 high, near two and a half Pokeys; sideways as big as leaves his whole face and Pokey's over the words on the
 *  smallest phone (storyFaces.test.ts); and his face from his foot (his px: left, right, top, bottom; storyFaces.ts holds it whole) */
export const GIANT = { upright: 1.3, sideways: 1.05, face: [-164, 164, -484, -146] } as const;
/** his size in a scene `w` units wide (an upright screen shows 720 of them, a sideways one 850 and more: StoryPlayer.tsx sceneSpace) */
export const giantK = (w: number): number => (w < 800 ? GIANT.upright : GIANT.sideways);

/** a scene with him opens: his picture is asked for at once */
export const warmGiant = (): void => { loadGolem('face'); };
/** `toward`: where Pokey is from him, -1 (left) to 1 */
export function drawGiant(ctx: CanvasRenderingContext2D, x: number, floor: number, k: number, mood: GiantMood, toward: number, t: number): void {
  const round = (a: number, b: number, w: number, h: number, r: number, f: string, o?: string) => { ctx.fillStyle = f; ctx.beginPath(); ctx.roundRect(a, b, w, h, r); ctx.fill(); if (o) { ctx.strokeStyle = o; ctx.lineWidth = 2; ctx.stroke(); } };
  const breath = Math.sin(t * 0.9) * 2, talk = mood === 'talks' ? Math.max(0, Math.sin(t * 4.2)) * Math.max(0, Math.sin(t * 1.1 + 0.6)) : 0, blink = t % 5.2 < 0.16, shut = mood === 'happy' || blink;
  ctx.save();
  ctx.translate(x, floor); ctx.scale(k, k);
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(8,10,12,0.4)'; ctx.beginPath(); ctx.ellipse(0, 8, 262, 17, 0, 0, 7); ctx.fill();
  if (loadGolem('face')) {
    // (carved, as in the fight: golemStone.ts)
    golemBody(ctx, 0, 4 + breath, 1);
    golemChest(ctx, 'hollow', 0, -84 + breath);
    ctx.fillStyle = C.eye; ctx.globalAlpha = (mood === 'shows' ? 0.42 : 0.16) + 0.06 * Math.sin(t * 3); ctx.beginPath(); ctx.arc(0, -78 + breath, 25, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    golemPacket(ctx, 0, -84 + breath);
    for (const s of [-1, 1] as const) golemShoulder(ctx, s, s * 190, -124 + breath, 1);
    golemHead(ctx, toward * 5, breath * 1.6 + (mood === 'shows' ? 8 : 0), 1, { eyes: mood === 'happy' ? 'glad' : 'open', x: mood === 'shows' ? 0 : toward, y: mood === 'shows' ? 1 : 0.3, wide: mood === 'shows' ? 0.1 : 0.4, blink: blink ? 1 : 0, mouth: talk > 0.05 ? 'talks' : 'smile', open: talk, smile: 0.6 });
    ctx.restore();
    return;
  }
  round(-200, -190 + breath, 400, 200, 50, C.far, C.ink);
  // his shoulders
  for (const s of [-1, 1]) {
    ctx.fillStyle = C.shoulder; ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(s * 236, 10); ctx.lineTo(s * 150, 10); ctx.quadraticCurveTo(s * 128, -150 + breath, s * 164, -192 + breath); ctx.quadraticCurveTo(s * 206, -214 + breath, s * 244, -168 + breath); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.moss; ctx.beginPath(); ctx.ellipse(s * 196, -198 + breath, 30, 7, s * 0.15, 0, 7); ctx.fill();
  }
  // (moss along his foot, where he has sat a thousand years)
  ctx.fillStyle = C.moss;
  for (let i = 0; i < 13; i++) { ctx.beginPath(); ctx.ellipse(-228 + i * 38, 9, 25 + (i * 7) % 9, 7 + (i * 5) % 6, 0, 0, 7); ctx.fill(); }
  // the hollow behind the rune, and what he has kept in it
  ctx.fillStyle = '#15171c'; ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, -98 + breath, 35, 0, 7); ctx.fill(); ctx.stroke();
  ctx.save(); ctx.translate(0, -98 + breath);
  ctx.fillStyle = C.eye; ctx.globalAlpha = (mood === 'shows' ? 0.42 : 0.16) + 0.06 * Math.sin(t * 3); ctx.beginPath(); ctx.arc(0, 6, 27, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  ctx.fillStyle = '#d9c9a3'; ctx.strokeStyle = '#4a4030'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-19, 24); ctx.quadraticCurveTo(-23, 2, -8, -2); ctx.lineTo(-13, -13); ctx.lineTo(0, -7); ctx.lineTo(13, -13); ctx.lineTo(8, -2); ctx.quadraticCurveTo(23, 2, 19, 24); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#9c4a3c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-9, -2); ctx.lineTo(9, -2); ctx.stroke();
  ctx.restore();
  // his head: a little toward whoever he looks at
  ctx.translate(toward * 5, breath * 1.6 + (mood === 'shows' ? 8 : 0));
  round(-158, -480, 316, 330, 46, C.body, C.ink);
  round(-136, -412, 272, 40, 16, C.brow);
  const lookX = mood === 'shows' ? 0 : toward * 17, lookY = mood === 'shows' ? 9 : 6;
  for (const s of [-1, 1]) {
    if (shut) { ctx.strokeStyle = C.dark; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(s * 70 - 36, -334); ctx.quadraticCurveTo(s * 70, mood === 'happy' ? -308 : -324, s * 70 + 36, -334); ctx.stroke(); continue; }
    ctx.fillStyle = C.dark; ctx.beginPath(); ctx.ellipse(s * 70, -330, 40, 25, 0, 0, 7); ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = C.eye; ctx.beginPath(); ctx.arc(s * 70 + lookX, -330 + lookY, 15, 0, 7); ctx.fill();
    ctx.fillStyle = C.glint; ctx.beginPath(); ctx.arc(s * 70 + lookX - 4, -334 + lookY, 4.5, 0, 7); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = C.brow; ctx.beginPath(); ctx.moveTo(-17, -318); ctx.lineTo(17, -318); ctx.lineTo(30, -252); ctx.lineTo(-30, -252); ctx.fill();
  // (his smile, as wide as the fight has made it; it opens as he speaks, as slowly as he does)
  if (talk > 0.05) { ctx.fillStyle = C.dark; ctx.beginPath(); ctx.moveTo(-66, -231); ctx.quadraticCurveTo(0, -214, 66, -231); ctx.quadraticCurveTo(0, -196 + 30 * talk, -66, -231); ctx.fill(); }
  ctx.strokeStyle = C.dark; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-72, -233); ctx.quadraticCurveTo(0, -190, 72, -233); if (talk <= 0.05) ctx.stroke();
  ctx.fillStyle = C.moss; ctx.beginPath(); ctx.ellipse(-90, -414, 40, 8, 0, 0, 7); ctx.ellipse(70, -478, 60, 9, 0, 0, 7); ctx.fill();
  ctx.restore();
}
