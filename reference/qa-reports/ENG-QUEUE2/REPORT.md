# ENG-QUEUE2: Dot's queue on 4-6, lessons ON. Causes, and a trial with the queue in

Engine lane (ENG-CHIME's session). Brief: reference/handoffs/briefs-1215/eng-queue2.txt (cfbe55937). Started 4:40 PM ET 12-17.
Report written 4:56 PM ET 12-17 (from `TZ=America/New_York date`).

**Outcome, by the lead's ruling (4:43 / 4:46 / 4:47 PM):** no port onto 4-6's line, and no fixes here. ENG-MUST, ENG-CHIME and
ENG-QUEUE ship to main in 0.10.14 (REL-44). 4-6 meets them in REL-45's union with main. `t-eng-queue2` at **6ba88b0a5** is a TRIAL
only, never to be merged: the queue port onto 5dfb549d3, run once with the lessons-ON spy trace. Anything still showing belongs to
REL-45, on the union.

Time correction: my causes message to the lead said "4:57 PM". I typed that time by hand; `date` read 4:42 PM.

## Base facts

- The base, origin/t-direct-46 **5dfb549d3**, has none of ENG-MUST 5e2e23ba5, ENG-CHIME 2d383f4c4, ENG-QUEUE 2e3d0d565 or the chime
  card 596171612.
- main (release-0.10.13, 8939dee94) has none of them either.
- A full merge of 2e3d0d565 onto 5dfb549d3 conflicts in 20 files. The trial is the queue patch only.

## The four causes (file:line on 5dfb549d3)

1. **The kit's chime line is dropped.**
   - The W4 kit tip (w4Play.ts:393, `h.tip('w4:chime', ...)`) goes through engine.ts:10801. It calls `this.guide(text, seconds)`
     without naming its thing, so it becomes a plain info line with a 9 s wait (dotGuide.ts:152, `info: 9000`).
   - On Tips it waits out the 30 s gap and the busy limit (dotGuide.ts:836 and :839). The gust card holds the screen 18 s with it
     waiting. Its wait runs out (dotGuide.ts:681, `return now <= w.until`) and it is dropped unseen.
   - Fixed upstream by ENG-CHIME and the chime card: the kit tip names its thing (a teach: `soon`, 60 s wait, skips the busy limit).
2. **way.4-6 is held from x10261 to x15568.**
   - The wayside aside is a story line with a 60 s wait (dotGuide.ts:152, `story: 60000`).
   - It takes the 8 s story gap (dotGuide.ts:818) and Tips' gap and busy limit (:836/:839). It has no window for its moment, so it is
     said a screen and a half later, behind the gust card.
   - Fixed upstream by ENG-QUEUE ruling 2 (LATE 8 s / 600 px: said at its moment or dropped, with no calm gaps) and by ruling 3.
3. **The flag lesson waits from x4730 to x8403, and "Reach the shrine" is never shown.**
   - Harmless lessons are info lines. On Tips they wait out the 30 s gap and the busy limit (dotGuide.ts:836/:839) behind cards that
     are never tapped.
   - Nothing makes a waiting line "asked" when a card has been read (`asked`, dotGuide.ts:824, is set only by a tap).
   - The shrine lesson is picked only 340 px from the shrine (lessons.ts:504, `col(['exit_totem'])` with NEAR.thing 340).
   - The flag part is fixed upstream by ENG-QUEUE ruling 3 (a read card makes waiting lines asked). The shrine part is NOT; see the
     trial.
4. **A card holds ~18 s with "+1"/"+2" waiting.**
   - An untapped card stays FADE_K = 3 times its reading time (dotGuide.ts:395-397, `holdFor`). It gives way only at that time
     (dotGuide.ts:766), whatever waits behind it.
   - In DIRECT-46's spy log, the card up from 80.0 s to 97.8 s with "Dot+1"/"Dot+2" is the **gust** card
     ("Gusts blow on a beat. Watch the leaves.", run-lon log.json). At 75.8 s the bubble is empty. So the ~18 s hold the brief gives to
     Pokey's halfway bubble is, by this log, the gust card's.
   - Fixed upstream by ENG-MUST (B) and ENG-QUEUE ruling 3 (`handOff`: a card read in full gives way to any line waiting).

## The trial: the queue in, the same trace

- Head **6ba88b0a5** (t-eng-queue2, trial only). The queue port is the files of `git diff 5008aae64 2e3d0d565` (dotGuide, dotSay,
  dotGuideHelp, dotLines, dotTips, lessons, DotGuide.tsx, App.tsx, protoStage, direct/lay, realPlay, firsttimer), plus the chime card
  and the W4 kit tip naming 'chimes'.
- ENG-MUST's great-bud parts are not ported (4-3 only).
- tsc 0. 17 queue test files: **229 tests / 229 pass / 0 fail** (logs/queue-tests-6ba88b0a5.txt). generalitycheck PASS (26 known).
- Trace: DIRECT-46's own bot (trace/pagebot-queue.mjs, copied from 5ca62541b), 4-6, adult Normal sideways, fresh save, lessons ON,
  vite dev (`--force`, one server).
  - Result: shrine at 2:28, 0 rescues, 0 hits, 0 page errors.
  - Log: trace/run-head/4-6-adult-normal-sideways-lon.txt; spy pushes in its queue.json.

| DIRECT-46 finding (base 5dfb549d3) | Trial 6ba88b0a5 | Still shows? |
|---|---|---|
| Kit chime line "Chimes! Wind's coming." dropped | pushed x11518, **shown x11518** (84.6 s), once | **no** |
| way.4-6 queued x10261, shown x15568 | pushed x10233, **shown x10353** (76.1 s), once | **no** |
| Flag lesson waits x4730 to x8403 | pushed x936, **shown x1083** (4.1 s), once | **no** |
| "Reach the shrine to finish the stage." never shown | pushed x19798 (147.3 s); story card "She's gone. Okay..." up from x19043 (144.2 s, 5 s read); stage clear 148.3 s at x20065; **never shown** | **YES** |
| Gust line "Gusts blow on a beat. Watch the leaves." (shown x11419 on base) | pushed x11299; waits behind Pokey's aside (76.1 to 84.6 s = its 8.5 s reading time) and then the chime card; **dropped at 89.2 s, never shown** | **YES (new: the queue in turns the chime's loss into the gust's)** |
| Card held ~18 s with +1/+2 | no card held past its reading time with a line waiting (Pokey's aside 8.5 s = read time; chime ~4.6 s) | **no** |

### Left for REL-45, on the union (not fixed here, by the lead's ruling)

1. **Gust zone line dropped.**
   - engine.ts:2394 sends a zone's first line as plain info (`this.guide(zl.text, 3.6)`). Its 9 s wait runs out
     (dotGuide.ts:781 on the trial head, `return now <= w.until`) behind Pokey's laid aside (its full reading time, 8.5 s) and the
     chime card, with the wind zone still ahead.
   - Before I read the lead's stop, I tried one fix in the working tree. It was **never committed and has been reverted**; it is kept
     only as a note: notes/gust-trial-not-applied.patch. The zone line carries its zone's far end (`pastX: z.x1`). In dotGuide, a
     first-time line about a thing (`mech`) with a known place is not dropped by time while that thing is ahead (up to 60 s more), and
     still goes once the thing is behind him (ENG-DQ's `behind`).
   - With it: chime shown at x11518, gust shown at x12242 (90.0 s), each once (notes/run-gust-trial-uncommitted/).
   - No tests or plants were written for it. It is a lead, not a finished fix.
2. **"Reach the shrine" never shown.**
   - lessons.ts:512 (on the trial head) picks the shrine lesson only 340 px from the shrine. On 4-6 the level's own story card is up
     over those last ~1,000 px, and a harmless lesson does not cut a laid line before its reading time.
   - It needs a ruling: show it earlier (for example, when the shrine first comes on screen), or retire it (count it as learned by
     touching the shrine, like DONE_LESSONS, and drop a waiting card once he is at the shrine).
   - I asked the lead which one, between the `date` reads of 4:51 and 4:56 PM. No fix here.

## Not done (by the ruling)

The red/green tests and plants for the four, the 4-2 and 4-4 lessons-ON page checks, the touched log and the lockall record/check were
all part of the fix bar. The lead ended the job at the trial, so none of them were run. Nothing here is to be merged.

## Lessons applied

- Take every time from `date` (my "4:57" was typed: corrected above).
- One vite server at a time, `--force` after code changes.
- Port only what the job needs (ENG-MUST's great-bud left out).
- Say plainly what is a trial and what is a fix.
