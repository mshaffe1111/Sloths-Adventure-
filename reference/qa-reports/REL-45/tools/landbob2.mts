// ENG-46F: 4-2's first updraft (and a World 9 geyser), headless, the REAL camera: ride up holding Jump, let go, land; the camera's y
// every frame. Usage: npx tsx landbob.mts <worktree root> <stage>
const root = process.argv[2], stage = process.argv[3] || '4-2';
await import(root + '/src/game/headlessDom.ts');
const { RealPlay } = await import(root + '/src/game/realPlay.ts');
const { GameEngine } = await import(root + '/src/game/engine.ts');
const { HUD_BAND } = await import(root + '/src/game/cameraFollow.ts');
for (const [shape, w, h] of [['upright', 390, 844], ['sideways', 844, 390]] as const) {
  const r = new RealPlay(stage, 1);
  r.useRealInput?.();
  const e: any = r.e;
  e.updateCamera = (GameEngine.prototype as any).updateCamera.bind(e);
  e.viewCssW = w; e.viewCssH = h; e.introT = 99; e.applyZoom();
  const ups = [...(e.w4?.w4?.updrafts ?? []), ...(e.currentStage.zones ?? []).filter((z: any) => z.kind === 'geyser')].sort((a: any, b: any) => a.x0 - b.x0);
  const u = ups[0];
  const x = (u.x0 + u.x1) / 2;
  r.stand(x, u.bottom);
  for (let k = 0; k < 60; k++) r.frame();
  let under = 0, hoverUnder = 0, top = Infinity, k = 0, minClear = Infinity;
  const band = () => (h > w ? HUD_BAND.port : HUD_BAND.land) / e.zoom;
  for (; k < 12 * 30; k++) {
    r.frame(k === 0 ? { press: true, jump: true } : { jump: true });
    if (r.p.y - 104 < e.camera.y + band() - 1) { under++; if (k > 60) hoverUnder++; }
    minClear = Math.min(minClear, r.p.y - 104 - (e.camera.y + band()));
    top = Math.min(top, r.p.y);
    // (REL-45: no early stop: he hovers at the top with Jump held for the whole 12 s, where ENG-46F saw his head under the HUD on base and head)
  }
  const log: number[] = [];
  let landed = -1;
  for (let j = 0; j < 8 * 30; j++) {
    r.frame({});
    if (r.p.y - 104 < e.camera.y + band() - 1) under++;
    log.push(e.camera.y);
    if (landed < 0 && r.p.grounded) landed = j;
    if (landed >= 0 && j - landed > 60) break;
  }
  let turns = 0, dir = 0, maxStep = 0;
  for (let i = Math.max(1, landed + 1); i < log.length; i++) { const d = log[i] - log[i - 1]; maxStep = Math.max(maxStep, Math.abs(d)); const s = Math.abs(d) < 0.05 ? 0 : Math.sign(d); if (s && dir && s !== dir) turns++; if (s) dir = s; }
  console.log(JSON.stringify({ stage, shape, ride: { frames: k, top: Math.round(top) }, headUnderHudFrames: under, hoverUnder, rideFrames: k, minHeadClearPx: Math.round(minClear), camYAtTop: Math.round(e.camera.y), landedAfterRelease: landed < 0 ? null : +(landed / 30).toFixed(2), landedY: Math.round(r.p.y), camAfterLanding: { turns, maxStep: +maxStep.toFixed(1), first: Math.round(log[Math.max(0, landed)]), last: Math.round(log[log.length - 1]) } }));
}
