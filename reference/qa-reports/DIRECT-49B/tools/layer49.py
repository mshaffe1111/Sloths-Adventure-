# DIRECT-49B: switch one 4-9 drawing layer off in a THROWAWAY worktree (never committed): python3 layer49.py <worktree> <a|b|c|d|e|f>[+<x>]
import sys
W, which = sys.argv[1], sys.argv[2].split('+')
def edit(rel, old, new, count=1):
    p = f'{W}/{rel}'; s = open(p).read()
    assert s.count(old) == count, (rel, old[:60], s.count(old))
    open(p, 'w').write(s.replace(old, new))
for w in which:
    if w == 'a':   # the wall's round stamps: a flat fill in their place
        edit('src/game/spire/spireArt.ts', "      stampRound(ctx, s, v, b.rock, (yA - v.camY) * k, (yB - yA) * k, v0, (yB - yA) * TS, false, Math.PI / 2, ROCK_BAND.tiles * WALL_H * TS);\n",
             "      ctx.fillStyle = ROCK_WAIT; ctx.fillRect(L, S0, Rr - L, S1 - S0); void v0; // LAYER OFF (a)\n")
    elif w == 'b':  # the ledges, near and far
        edit('src/game/spire/spireArt.ts', "  if (b?.ledges) drawLedges(ctx, s, v, b.ledges, ledges, true);\n", "  // LAYER OFF (b): far ledges\n")
        edit('src/game/spire/spireArt.ts', "  if (b?.ledges) drawLedges(ctx, s, v, b.ledges, ledges, false);\n", "  // LAYER OFF (b): near ledges\n")
    elif w == 'c':  # the falls behind the spire (the far face's bodies)
        edit('src/game/engine.ts', "    if (far > 0.02) drawFallBodies(ctx, { x: vw / 2 - s.r - FAR_LIGHT.fallsOut,", "    if ((false as boolean) && far > 0.02) drawFallBodies(ctx, { x: vw / 2 - s.r - FAR_LIGHT.fallsOut,")
    elif w == 'd':  # the backdrop behind the tower
        edit('src/game/engine.ts', "    renderScenery(ctx, worldId, this.camera.x, this.camera.y, vw, vh, this.gameTime, this.quality > 0, stripVh);\n    // (the far face: the falls pour past",
             "    void stripVh; // LAYER OFF (d): renderScenery\n    // (the far face: the falls pour past")
    elif w == 'e':  # everything drawn through the spire's own canvas wrapper (spireCtx: a setTransform per draw)
        edit('src/game/engine.ts', "    const face = this.spireCtx.begin(ctx, s, cv);\n", "    if (false as boolean) { // LAYER OFF (e)\n    const face = this.spireCtx.begin(ctx, s, cv);\n")
        edit('src/game/engine.ts', "    this.spireCtx.end();\n    profMark(ctx, 'decor');\n", "    this.spireCtx.end();\n    } // LAYER OFF (e)\n    profMark(ctx, 'decor');\n")
        edit('src/game/engine.ts', "    const wf = this.spireCtx.begin(ctx, s, { centre: this.camera.x + vw / 2, camX: this.camera.x, camY: this.camera.y, axis: vw / 2, k, out: s.depth });\n",
             "    if (false as boolean) { // LAYER OFF (e)\n    const wf = this.spireCtx.begin(ctx, s, { centre: this.camera.x + vw / 2, camX: this.camera.x, camY: this.camera.y, axis: vw / 2, k, out: s.depth });\n")
        edit('src/game/engine.ts', "    drawZoneEffects(wf, this.currentStage.zones, { x: this.camera.x, y: this.camera.y, w: vw, h: vh }, t);\n    this.spireCtx.end();\n",
             "    drawZoneEffects(wf, this.currentStage.zones, { x: this.camera.x, y: this.camera.y, w: vw, h: vh }, t);\n    this.spireCtx.end();\n    } // LAYER OFF (e)\n")
    elif w == 'f':  # the wall's shade strip and the crown
        edit('src/game/spire/spireArt.ts', "      ctx.drawImage(b.shade, 0, 0, b.shade.width, 1, L, S0, Rr - L, S1 - S0);\n", "      // LAYER OFF (f): shade strip\n")
        edit('src/game/spire/spireArt.ts', "  if (b?.crown) {\n    const ch = b.crown[0].height / TS", "  if ((false as boolean) && b?.crown) { // LAYER OFF (f): crown\n    const ch = b.crown[0].height / TS")
print('applied', which)
