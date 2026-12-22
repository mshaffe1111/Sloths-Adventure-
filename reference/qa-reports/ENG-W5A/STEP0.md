# ENG-W5A step 0 (read only): what exists today for World 5's rule, 5-1's pieces and the old rules' readers

Base read: main c5c433d56. Every row CHECKED by me in the code (grep/read at the file:line given) unless marked REPORTED (a read-only
search helper's finding that I spot-checked where marked "spot-checked"). Pokey is drawn 89.1 px tall (`hush.ts:13` POKEY_H; 66 x 1.35).

## (a) 5-1's pieces (w5-plan.md "5-1 Arrival")

| 5-1 names | Exists today? | Name, file:line | Art | Drawn size vs Pokey (89 px) |
|---|---|---|---|---|
| Wind-lane arrival onto bare bark | KIND yes (World 4's gust lane); glide-IN onto bark: none | `Beat.gusts` direct/lay.ts:395-414, `GUST` lay.ts:1419, toy gustHarness.ts (4-87); glide.ts:8. Bare bark: `Platform.bare` types.ts:346 (draw only) | gust: chimes w4-props.webp | lane 560 px high |
| Carving tree (POKEY. DON'T SIT. M.) | BOTH | `Carving` w5Kit.ts:700; 5-1 lays it w5Stages.ts:797; letters drawn crisp in code (w5Art.ts:224, the game's rule); `carvingsForPokey()` meecaCarved.ts:96 | trunkTall/trunkShort, w5-props.webp | trunk 128x470 (5.3x); letters 32 px |
| Orchids that close AS HE PASSES | KIND exists but on a TIMER, not on him | `Orchid`/`orchidAt` w5Kit.ts:588,621 (beat `orchidTiming` :614); no orchid reads the hero | orchidOpen/Half/Closed, w5-props.webp | bloom 124 wide (1.4x) |
| Small hops: fallen orchid pots, rolled rug, cup on its side | NONE (only a tipped teapot) | `teapotTipped` meecaNightData.ts:41; `wrappedCup` (w5-props); `w5Teacups` dressing | meeca-night.webp, dressnew-w5.webp | tipped pot ~66x56 (0.63x); teacups 0.51x |
| Soft cushion beside the path | Kind: the soft ARMCHAIR only (it tugs and speeds the old silk); no soft GROUND kind. No `soft` field on Platform (types.ts:333-346: `quiet` is moss for sound only) | `Chair`/`CHAIR`/`chairPull`/`seatedIn` w5Kit.ts:119-149; puzzle `chair` puzzleKit.ts:131, CHAIR :272 (wiggles 4, sink 0.55 s, giveUp 10 s, pop 230/-360) | armchairRose/Lilac w5-props.webp; unused moss cushions w1-1109/M-08-b.png, w1-1111/N-10-a.png (REPORTED) | chair 84x94 (1.06x); moss cushions 1.35x (REPORTED) |
| Bounce bloom over a pond | ART yes, no World 5 stage uses it | bouncy platform (mixer/catalog.ts:64-66); World 5 cap `cap-w5` bounceAtlasData.ts:7; W5 pit water stageArtData.ts:14 | bounce.webp#cap-w5, pitwater/w5.webp | cap drawn at platform width x1.12 |
| Polite tea trolley | NONE (no cart anywhere; nearest a rolling nut, rolling.ts:28) | - | none | - |
| Stump he ends on / stand-to-find stump | ART + solid block yes; no "stand here" stump kind | stumps are moss_stone blocks w5Stages.ts:235,467 | kits/w5.webp#stump; fernStump (w5-props, ships, never drawn); w5var.webp#stump-b | 130-190 wide, 50-88 tall (0.56-0.99x) |
| Set table + card that says a line | BOTH | `TeaTable` w5Kit.ts:726, `TABLE_CARD` :732; `drawTeaTable` w5Look.ts:215, `drawCard` :305 (shown within 320 px, w5Play.ts:671); gen2 section `w5-tea-table` w5Sections.ts:96 | teaTable, teaTableNapkin, teapot, teacup, cakePlate (w5-props.webp); card in code | table 136x123 (1.38x); pot 0.5x |
| Firefly (Flicker) | BOTH | puzzle `glow` puzzleKit.ts:145; `fireflyZone` gen2/dark.ts:117; `renderFireflies` life.ts:571; story storyWorlds.ts:264-275 | characters/flicker-anim.webp | FLICKER_DRAW_H 40 (0.45x) |
| Sparkle that marks a secret | Code glint only: a find's glint on a search fern (fernPiece.ts:6); W5's own `sparkle` (w5Look.ts:398) is on the TRAP cakes | - | icons/sparkle.webp (HUD only) | glint 7 px |
| Hidden petal that pops out | Petal pickup yes; "pops out" no | petals.ts; find `w5_keepsake` (fern you crouch by) finds.ts:158 | pickups/petal.webp | petal 27 px (0.30x) |
| Stand-still spot (the base for stand-to-find) | KIND yes, World 4 only | `PatienceSpot` patience.ts:27 (kinds frond/mist/bud, `fill` s, `find`), run ONLY by W4Play (w4Play.ts); bot skill `STILL_SKILL` firsttimer.ts:371; toy 4-32 stillHarness.ts | - | - |

## (b) Pokey's art for the droop (spot-checked: hush.ts:13, heroStoryData.ts:19-22, meecaNightData.ts:9-12, heroClips.ts:33-34, w5Look.ts:1593)

| State | Pokey frame that could carry it | Verdict |
|---|---|---|
| Half-closed eyes | `idle-yawn` clip (hero/clips/idle-yawn.webp, 81 frames 214x210, ~f48-66 eyes close then droop; heroClipsData.ts:5) FRONT-facing; story `tired` (hero-story.webp 139x198, heroStoryData.ts:21), `sad_a` (:19); face-only `face_tired`, `face_calm_closed` (hero-standard.webp, heroStandardData.ts:98,88) | Partial: no SIDE-ON in-game droop frame; the yawn faces front. Needs painting |
| A nod | none (the doze clip left the rotation 11-21, heroClips.ts:33-34: "no sit-down bridge held his model"; its file is not in the repo) | NONE |
| Sitting, held in silk | none for Pokey (`slump` heroStoryData.ts:22 sits on the ground; back-view slide `launch` pokey-slide-back.webp). Meeca HAS it: mp5 calm in chair, mp6 silk starting, mp7 wrapped straining (meecaNightData.ts:9-11) | NONE for Pokey |
| The wiggle | none (today a code jiggle: W5Play.wobble w5Play.ts:141, WOBBLE w5Kit.ts:59). Meeca: mp7 by direction, mp10 shaking silk off | NONE for Pokey |
| The pop off | none (jump frames could stand in, not a seat exit). Meeca: mp8 joyful leap (meecaNightData.ts:12) | NONE for Pokey |
Today W5 draws NO pose for him: the painted web splat + cocoon over his standing frame (drawSilkOnPokey w5Look.ts:970), a CODE-drawn lilac glow + moon ring for sleepy (drawSleepyOnPokey w5Look.ts:1593), and a SCREEN-WIDE violet vignette (drawDrowsyVeil zoneArt.ts:270, fed by W5Play.veil w5Play.ts:527) - the veil is a screen tell, not his face (ruling 1). Paint list for the lead: side-on droop (2-3 eyelid steps), a nod, sat-in-seat, sat+silk, wiggle L/R, pop off (Meeca's mp5-mp8 are the model, meeca-poses.jpg).

## (c) Every reader of w5Kit's four old rules

**SIT-anywhere** (`SIT`, `stepSit`, `sitDrowsy`, `silkSpeed`, `WOBBLE`; run in W5Play.step w5Play.ts:315-384; mounted for any stage with `proto.w5`, engine.ts:1437). Live-stage probe (generateStage, normal, this base):

| Stage | Built by | proto.w5 | What it loses when SIT-anywhere retires |
|---|---|---|---|
| 5-M | meecaStage.ts (own chair, puzzleKit) | no | nothing (its chair is puzzleKit's, room-scoped) |
| 5-1 | w5Stages.ts buildW5Stage | yes, gentle | the stand-still "fright" (WAKE UP!, no heart) everywhere; 10 live chairs' faster silk. Dot lines no longer true: W5_TEACH.still/sit/wrapGentle (w5Kit.ts:795-798), s51start "Don't stop." (w5Lines.ts:26). Carving DON'T SIT stays true |
| 5-2 | buildW5Stage | yes | stopping anywhere costs a HEART today (wrap: h.hurt -> damagePlayer(1), engine.ts:11330); that threat goes. 2 live chairs. Lines: still/sit/wrapped, s52all "Keep going. Don't stop anywhere soft." (w5Lines.ts:64, stays true), s52chair (stays) |
| 5-3 | buildW5Stage | yes | heart-on-stopping; 1 live chair |
| 5-4 | w5Stage54.ts | yes | heart-on-stopping; 3 SILK SHEETS + 1 Seamstress ride on stepSit (`admiring` -> SIT.linger, `laced`): with SIT gone, sheets and lace have no cost unless re-homed. s54end line |
| 5-5 | buildW5Stage | yes | heart-on-stopping; 4 live chairs; 4 sheets |
| 5-6 | stageGenerator | no | nothing |
| 5-7 | gen2 w5Kit(7) | yes | heart-on-stopping; 14 live chairs; 2 sheets + 1 Seamstress |
| 5-8 | stageGenerator | no | nothing |
| 5-9 | gen2 w5ArenaKit | yes | heart-on-stopping; 11 live chairs |
| 5-10 | boss arena | no | nothing |
Other SIT readers: engine.ts:6060 `w5.holdStill(STUCK_HOLD)` (stillness waits while Dot's help shows), firsttimer.ts:2779 (bot blames 'silk' for any W5 hit), beats.ts:274-278,371 (beat list: chairs "keep moving", sheets "do not stop"), **badge "Silk Shaker" 5/40/150 sheds** (badges.ts:380-384, counter silkShed w5Play.ts:339) - far harder to earn under the new rule, the lead's call. Guide rows w5.still/sit/wrapped/wrapGentle/chair/sheet/seamstress/laced (w5Lines.ts:113-133). Tests: w5Kit.test.ts:28-79, w5Play.test.ts:25-50, w5Fair.test.ts:249-275, w5Teach.test.ts:24-55, w5Stage54.test.ts:246, w5Stage55.test.ts:201-216, medalStats.test.ts:45-53.

**Silk swing vine** (`silkLine` w5Kit.ts:693, `Vine.silk`): w5Stage54.ts:178,281,334 (5-4: 43 silk vines), w5Stages.ts:1231,1344 (5-5: 1), engine.ts:8277 (lesson vines skip silk), terrain.ts:1127 (draw), w5Lines.ts:129 (w5.silk), w5Kit.test.ts:269.
**Cakes eaten** (`CAKE`, `touchesCake`, `CAKE_KEY`, `recordCake`, `anyCakeEaten`, `queenCakeLine`): w5Play.ts:394-400 (5-2: 19, 5-3: 2, 5-7: 8, 5-9: 7), engine.ts:172,11346, saveFill.ts:23,107, badges.ts:166,425 (`cakeFree` badge on 5-10), w5Kit.test.ts:97-108, w5Order.test.ts. `queenCakeLine` has NO live reader outside its test.
**Punched tray** (`Butler`, `BUTLER`, `stepButler`, `trayAt`): w5Play.ts:406-412 (5-2: 2, 5-7: 1, 5-9: 1), meecaArt.ts:900 (name card only), w5Play.test.ts, medalStats.test.ts, beats.ts:284.
**predators/world2,3,5,6,7,8 and core/lure**: CHECKED, none reads these four rules (only a comment naming SPIDER5, world*.ts:3). Bots: castBots/firsttimer have no W5 wiggle skill today.

## (d) Base plan
No release-0.10.17 union head from the lead yet, so: branch **t-eng-w5base** on **main c5c433d56** (one merge later, mine).
1. **Soft ground, general:** a `soft` field on Platform (types.ts, beside `quiet`) plus soft chair seats; a pure rule in w5Kit (`SOFT`: droop while on soft; stopped on soft `settle` s -> sat; held until puzzleKit's CHAIR wiggle count; pop off the way he came; Easy stands after 2 s; never `hurt`). W5Play runs it in place of stepSit; SIT/stepSit/sitDrowsy/silkSpeed deleted, every reader in (c) moved or proved. The open question for the lead: the sheets/Seamstress (5-4, 5-5, 5-7) lose their cost with SIT; my default is they keep only Dot's look-away line (no silk), since rebuilding those stages is not mine.
2. **Stand-to-find:** a new PatienceKind `stump` in patience.ts (fill ~1 s, a petal pops out, `never on soft`), and the patience runner lifted out of W4Play so any world's stage runs it (World 4's spots unchanged: lock-proven). Laid by data: lay.ts PatienceRow.
3. **Toys:** 5-81 (soft ground: walk over, stop and sit, wiggle free, Easy stands up) and 5-82 (stand-to-find), DEV only in threadFixtureStage.ts, from World 5's config. Bot skills: walk soft without stopping; wiggle when sat; the existing STILL_SKILL extended to stumps.
4. Tests first (RED on c5c433d56, GREEN on head), each new check proven by planting the fault.
5. Art: the droop/sit/wiggle/pop frames are missing (b); on the toys only, named stand-ins (Meeca's mp5-mp8 are NOT usable for Pokey; I would use his idle-yawn eyelid frames and plain pose + the painted silkBall) until the lead's paint lands.
