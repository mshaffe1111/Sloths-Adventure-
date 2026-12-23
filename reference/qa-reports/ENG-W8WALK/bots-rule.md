# The bots' rule for the road (for ENG-BOTS2, after the nine levels; DIRECT-59, 12-23)
Read `piece.walks[row]` and `piece.rows[row].road` (`src/game/sleepWalk.ts`). `tools/difficulty/walkHand.ts` plays it already: copy its habits.
1. **Let go at the bloom** as at any bloom (`sleepBot.ts` stop, off). The first one of a level may sleep him before he has touched anything: that is right.
2. **Asleep, thumbs off and no pad at all** until `phase` is `walk`. He goes by himself. Left, right and up do nothing; any new touch is a hop.
3. **The next hole** is the first with `s < hole.b - 10`. Nothing to do while `air >= 0`.
4. **One touch hops him 150 px.** It is good from `hole.a - (160 - width)` to `hole.a + 10`: for a hole of 60 that is 110 px, 0.9 s. Aim 30 to 55 px before `hole.a`.
5. **Two holes closer than 150 + 30 px** need a touch each, the second as he lands (a touch up to 0.18 s before he lands is kept).
6. **`marks` is true:** he stands at the edge and waits for the touch. On Normal at the first hole or two, on Easy at every one. Touch within a second.
7. **A miss** ends in `awake` on the soft floor. Climb out toward the bloom (`sleepBot.ts` back), touch once, let go again. Never jump at the far wall.
8. **The end:** when `ends()` is true he is done. Do not touch for 10 s: a touch later than 3.6 s cuts the closing short, and a bot that taps on measures a shorter level.
9. **Tiers are a late thumb,** 0 to 0.35 s, and a hole slept through now and then (child 1 in 12). They are guesses: no tester stands behind them.
10. **Red when planted:** no touch at a hole (never to the top), a touch too early (150 px short), and no way back after a miss (stuck).
