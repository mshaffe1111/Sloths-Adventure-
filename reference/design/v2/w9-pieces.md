# World 9: what the engine already has for Matt's nine games (SCOUT-W7, Fri 12-25, for the lead)

**READ in the code, nothing run.** Main 3de665660 (0.10.24, World 7 in it), plus the World 8 branches where I name them. All paths are in `src/game/`. **Sizes are a designer's guess from the file heads: S = part of an evening, M = an evening, L = more.** They are for the GRAY sketch, no paint.

## In one look
| | Matt's game | The heart of it is... | Missing for gray |
|---|---|---|---|
| **9-4** | Super Mario Bros. | **nearly there** | S-M, and S-M for the coal he taps back |
| **9-3** | Ninja Gaiden Shadow | **there: World 6's marked root** | S |
| **9-2** | Ice Climber | **there: 7-6's cracked roof** | S-M |
| **9-5** | Q*bert | half there | M |
| **9-8** | Super Mario Galaxy | half there: 7-10's hand that copies him | S-M |
| **9-6** | Ghosts 'n Goblins | half there | M |
| **9-1** | DuckTales | the bounce is there; bouncing by himself is not | M |
| **9-7** | Angry Birds | the flight and the steam are there; the pull is not | M, **a new control** |
| **9-9** | Montezuma's Revenge | parts of it, in three places | M, L with the check |

**The cheapest are 9-4, 9-3 and 9-2.** 9-7 and 9-1 are the two where the thumb has to learn something. The order for tonight is further down.

## Level by level
### 9-1 The pogo
- **Have:** the bounce: `engine.ts bounceOff` (`PHYS.bounceV` 830, a mushroom's). A piece can throw him itself: `PieceHost.toss(up, vx)`, used by `pieces/sneezePiece.ts`. Landing on an animal already bounces him, higher with the jump held (`engine.ts`, the stomp).
- **Missing:** *bounce again as long as he holds* S-M · *ground that heats him, shade that cools him* S · red in the face: `heroTint.ts` recolors his fur for reward coats, so perhaps S; look first.
- **TRAP: the holding thumb is taken.** Jump held while falling opens the leaf (`engine.ts` 3686). A still second finger is a mega punch (`touchGestures.ts`). **RULED 2:43 PM: with the stick in his hands there is no leaf and no big punch,** and holding the jump is the bounce.
- A piece doesn't know if the jump is held (`stagePiece.types.ts` has only `steer`): one small door in the host, S.

### 9-2 Breaking the roof
- **Have, whole:** `ceilingStone.ts` + `pieces/ceilingPiece.ts`, laid by `Beat.ceilings`. A `c` stone: he knocks with his head, the crack runs, 1.1 s later it falls and lies there as a step, the hole stays. Storeys 135, he is up in two hops, his paws catch the edge.
- **Missing:** *heat out of every hole he opens* S: a column like World 9's own geyser (`zones.ts`), but where the hole is, not where the level laid it · *heat from below, storey by storey* S-M.
- **Nearest to ours:** 7-6 is this very stone (the only level that lays it). "Make few" is all that is new, so it has to be felt in the first minute.

### 9-3 Over and under the branch
- **Have, whole:** `clawRoot.ts` + `pieces/clawRootPiece.ts` + `engine.ts clawMove`, laid by `Beat.clawRoots` (six levels of World 6 use it). He rolls under a marked root and creeps along, comes up again at the same place (0.34 s), goes round its end, catches it out of the air. Stumps on top already force him under.
- **Missing:** *the card's "one tap"* S: today it is a thumb held down for 0.2 s; up again is a jump. Try it as it is first · *embers along the top and along the bottom* S-M (pair A).
- **Watch:** in his head a tap is a punch. If a tap flips him here, then only on these branches.

### 9-4 Fire down the hall
- **Have:** `rolling.ts` + `pieces/rollingPiece.ts`, "one hazard, two heights": a low one to hop, a high bouncing one to run under. It is set off by where HE is, never by a clock, it gives him 1 s, and on Easy it is only a bump. The hand-made levels (`direct/lay.ts`) have no row for it that I found; it is laid the older way (`gen2/rollLay.ts`), so a row is needed, S.
- The Drake's own fire (`bossDefs.ts` 9, `fireBreath`: "duck under it or jump it") belongs to boss fights only.
- **Missing:** *a coal that flies level at a height, from out of sight* S-M (pair A) · ***the one slow coal he taps back,* and it comes again** S-M. I found nothing in the code that can be hit back. A piece can hear a punch (`PieceHost.swings`).
- **9-10 is that coal,** so it is no throwaway.

### 9-5 The step that changes at each landing
- **Have:** a stone that knows his first step on it, and says when all are done: `slabRow.ts`, `pieces/slabPiece.ts` (`slabs:all`). A floor that lets go 1.1 s after his foot: `crackTile.ts`. For the other look, whole squares seen from above with one flick a square: `pictures/cross.ts` in the frame `pictures/pictureRun.ts`; a new game there is "one file of rules, one drawing and one line in `kinds.ts`".
- **Missing:** *red, black, red again* S · *the boulder that hops where he hopped* S-M (pair B) · *what the crust does if he waits too long* S.
- **RULED 2:43 PM: from the SIDE.** 9-10's second round stands on this crust. (So the squares from above are out.)

### 9-6 The coat of mud
- **Have:** every hurt goes through one door, `engine.ts damagePlayer`, and World 5 already stops one there (`w5?.miss('hurt')`). So a coat that takes the hit is one line in the right place. Things that burst out of the ground with a warning: geysers (`zones.ts`, 1.2 s).
- **Missing:** *the coat: on, off, on again at a puddle* S-M · *the puddle* S (`softMud.ts` is mud he digs, not mud he rolls in) · *bubbles that come up where he stands, not where the level says* S-M · how he looks in it: gray, a flat brown; painted later, M.
- **Watch:** a shield must be off the moment it breaks, and he is safe for 1.2 s after any hit, or two bubbles cost coat and heart in one.

### 9-7 The bent tree
- **Have:** `PieceHost.thumbs` (`thumbs.ts`): a piece can take both thumbs and read them as it likes (`pieces/handsPiece.ts` does). `PieceHost.toss` throws him. Steam that lifts an open leaf, steady or BREATHING: `w5Dare.ts` SteamRow (5-5, 5-7, 5-8), and World 9's vents already lift it (`zones.ts ventLift`). Being thrown and flying, with the view going along: 8-3's `troop.ts`, `pieces/troopPiece.ts` (t-eng-w5e, not on main).
- **Missing:** *pull back, aim, let go* M · *steam that bends a flight sideways, without the leaf* S · *the level check doesn't know such a shot,* M, later.
- **TRAP:** "no drawn thumb, ring or arrow anywhere" (Matt). **RULED 2:43 PM: no dots, no sparks, no line in the air.** How far the tree bends shows how far; how the steam leans, and what already flies in it (ash, a leaf, a feather), shows where it carries.
- **On the phone:** pulling back to the left, held upright, there are 440 px. Pull DOWN and back.

### 9-8 The copy, a moment later
- **Have:** `copyHand.ts` (7-10) keeps where he was, step by step, with every hop, and does it one breath later in the same place. Its `log` and `then()` are the whole idea. 7-5's sentries walk "where he WAS, a moment late" but never hop (`sentryMan.ts`). 5-9 keeps his tries and plays them all at once (`w5Rooms.ts` TRY).
- **Missing:** *a spark that uses that log in open country and costs a heart at a touch* S-M (pair B) · *the thread it runs along,* drawn behind him, S · *put-backs:* the log must start anew at the flag, S.
- **Watch:** it hurts whoever stands still, so World 9's "stand still" (his gaze) can't be in this level. He isn't looking here anyway.

### 9-9 Two hands, more doors than hands
- **Have:** things to pick up and put down, doors that listen to them (`puzzleKit.ts`: `item`, `gate`, `plate`, `lever`), and a check that tries every order (`puzzleCheck.ts`). Floors that come and go on a beat: `pieces/padPiece.ts`; ones that fall and come home: `crackTile.ts`. One-screen rooms: `w5Rooms.ts`, but one after another, no way back.
- **Missing:** ***two* things at once, and climbing with them** M: in the kit he holds ONE, and "cannot jump, climb or swing (his hands are full)". For keys that is wrong · *a door for one key* S · *rooms he goes back and forth in* S if it is simply one level with walls · the check for keys that are used up, M. **Without it a child can lock itself out.** For tonight: every key goes home when it's lost, and the wrong door gives it back.

## Which pairs share one new piece
**A. FIRE THAT RUNS ALONG A LINE: 9-3 and 9-4** (and 9-10). A hot thing at a height, from out of sight, set off by where he is, with its shadow and 1 s of warning. On a branch it runs along the top or the underside; in the hall it flies high or low. Later 9-4 adds "can be tapped back". *Built in 9-4, on `rolling.ts`'s rules.* **S-M once, and S more for each level.**

> **WRONG, taken back 12-25 after the hard read (`w9-hard-read.md`, 1):** 9-5's boulder must NOT go his way, or he never has more than two black steps. It hunts him. So B belongs to 9-8 alone, and 9-5 waits for nobody.

**B. THE ONE BEHIND HIM: 9-5 and 9-8.** It keeps his path and goes it after him, hop for hop, so late and no later. In 9-5 a boulder, two steps behind; in 9-8 a spark on the thread. *Taken out of `copyHand.ts` as a rule of its own, built in 9-8.* **S-M once.**

**And a third that belongs to the whole world: HOT GROUND, 9-1, 9-6, 9-9.** Heat on his face, shade or mud that takes it away. 9-1 needs it first. If it isn't its own piece from the start, three levels will each have their own heat. **S-M.**

## The order for nine builders tonight, and who waits for whom
**Ruled 2:43 PM: ENG-W7DIG builds hot ground with shade as its own piece, and makes `direct/world9.ts`.** The pitches decide what each level IS; what stands under "starts with" is right whatever they say. *Mine, for the lead to change.*

**Four things are waited for. Whoever builds one hands it over as soon as it runs in gray, before their own level is good:**
| Piece | Who builds it | Who waits |
|---|---|---|
| **HOT GROUND and shade** | ENG-W7DIG, now | 9-1, 9-6; 9-9 at the end |
| **FIRE ALONG A LINE** (A) | **9-4** | 9-3; later 9-10 |
| **THE ONE BEHIND HIM** (B) | **9-8** (the whole level is this one thing; in 9-5 it comes last) | 9-5 |
| **THE CRUST** (red, black, red again) | **9-5** | 9-9, 9-10; and 9-3 if the writers want it there |

| Place | Level | Starts at once with | Waits for | Is dead, and says so early, if |
|---|---|---|---|---|
| **1** | **9-4** | **piece A,** then the slow coal he taps back | nobody | tapping it back is no fun three times running. Then 9-10 is in trouble too, and that must be known tonight |
| **2** | **9-8** | **piece B** on open ground: walk, hop, and it comes | nobody | he only ever runs away to the right. It has to make him go back past his own path |
| **3** | **9-5** | **the crust,** six steps, from the side | B, for the boulder. It can come last | nobody looks ahead before the first hop |
| **4** | **9-7** | the pull, one tree, one ledge, no steam | nobody | a child can't say after three shots why it went where it went. No line in the air, so this one is the most in doubt |
| **5** | **9-1** | the bounce on cool ground, holding the jump | HOT GROUND, for the reason to bounce | holding is all he does |
| **6** | **9-2** | 7-6's roof, three storeys, one hot hole | nobody. It wants HOT GROUND only for his face | nobody cares how many holes he makes |
| **7** | **9-3** | the marked roots, long ones, over a drop; tap or held thumb | A | he stays underneath the whole way. Both sides have to be wrong sometimes |
| **8** | **9-6** | the coat, on and off, and one puddle | HOT GROUND, for running bare | nobody is sorry to lose the coat |
| **9** | **9-9** | two keys in his hands, on a climb | the CRUST; HOT GROUND last | he carries everything there first and only then looks at the doors |

**Why this order and not the cheapest first:** 1, 2 and 3 make what others wait for, and 4 is the biggest doubt. If there are fewer than nine builders, take them from the top. **With five: 9-4, 9-8, 9-5, 9-7, 9-1.**
**One builder can do two, one after the other:** 9-4 then 9-3 (the same fire) · 9-8 then nothing, for 9-5 needs somebody all evening · 9-1 then 9-6 (the same heat).
**9-9 comes last on purpose.** It is made of the others' pieces, and its writers ought to have seen them.
**9-10 needs nobody tonight.** When 9-4's coal and 9-5's crust are good, two of its three rounds can be tried.

**Two things to hold everybody to**
- A shared piece names no level and no x of its own, as all of `pieces/` does. Who waits says what they need **before** it is built: 9-3 needs the fire along the UNDERSIDE; 9-5 needs the follower to hop from step to step, not along the ground.
- `engine.ts`, `stagePiece.types.ts` and `direct/lay.ts` are touched by nearly every new piece: the jump held, the coat, the new rows. **Nine at once will collide there.** Small, marked blocks, as the lanes do already, and one joiner.

## Before anybody starts
1. **The bases differ.** World 8's pieces are on their own branches, not on main. Only 9-7 wants one of them (`troop.ts`), and could do without.
2. **There is no World 9 file yet.** Worlds 7 and 8 have one each (`direct/world7.ts`; `direct/world8.ts` on t-eng-swim). ENG-W7DIG makes `direct/world9.ts`.
3. The three questions that stood here are ruled; they are in 9-1, 9-5 and 9-7.
4. **Not looked at:** the seventeen lanes' newest work, the bots, whether any of this keeps 30 frames a second, and what the writers will ask for. Their pitches come at 3:40 PM, and this page knows nothing of them.
