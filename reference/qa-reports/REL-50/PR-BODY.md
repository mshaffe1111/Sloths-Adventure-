# Release 0.10.18: World 4's last level, Nothing Climbs My Cliffs (4-9). World 4 is complete

DRAFT: every OPEN below is filled from the final head's own logs before this is used.
**Candidate:** `release-0.10.18`, frozen at **OPEN**. Its full candidate run: **OPEN**. Built on main `db5991b36` (0.10.17, PR #94).

## What's new for a player, in plain words
- **4-9, Nothing Climbs My Cliffs** (World 4, Mist Cascades). The Sky Sovereign's tower turns as Pokey climbs round it: the foot in the
  white cloud, six rings, then her ledge and her door. Each ring asks one thing: ferns that grow while he stands still, ledges that
  crumble, a vine strung over a gap, gusts the chimes warn of, a ledge that comes round under a glide, and doors that take him through the
  tower to the far side, where the falls pour past. A miss lands on the ring below, never a life. (`src/game/direct/level49.ts`; the
  tower in `src/game/spire/`; painted art in `src/assets/w4-49/`.) Meeca's clue: "Talon Gouges".
- **The look down.** Near the top a story panel plays ("I'm looking down again." / "Look at the up! The up is nice!"), then the view runs
  down the tower to the cloud and comes back. With the phone's less-motion setting it cuts there and back.
- **Off the top of a vine he goes to its ledge** (ENG-VAULT, every world): where only one side has a ledge, a thumb still held the other
  way no longer throws him off. A push or flick made at the top is still meant.
- **A jump beside a vine** (ENG-BOTS2): OPEN, waits on its merge.
- **What's New, 0.10.18, "Round and round her tower"** (the lead's words): "New stage: Nothing Climbs My Cliffs. Her tower turns as I
  climb, all the way to her door." / "On her tower, the view looks down to show me how high I've climbed." / "At the top of a vine, I step
  onto the ledge I was heading for." / "A jump right beside a vine always jumps now."
- **What else moves:** OPEN (the lock against live main, 102 stages, 16 layouts, both settings).

## Merged into this branch (each line ONE commit whose only parent is the head before it)
- **M1a** `e9faaaec6`: 4-9 and the tower engine, t-eng-spirefoot `77bac77b2`, base `69ad4d9d2`, 0 conflicts.
- **M1b** `7763ff0fe`: t-eng-bots2 `289d05816` (the test bots; ENG-VAULT), base `9b8f32205`, 0 conflicts.
- `0734ca2ca`, `cf684025b`: VERSION 0.10.18 and What's New.
- **M2a** `176c13690`: ENG-49REDS `09946ccd0`, base `d15469057`, 0 conflicts, patch-id equal: twelve petals leading round to the doors, the
  tower path's missing far layer, three tests.
- **M2b** the eaten jump: OPEN. **M2c** ENG-AIRREACH: OPEN.
- Report pictures and files over 1 MiB are left out, each named in its folder's `STILLS-OFF-MAIN.md`; the tree is proven against a true
  merge (`reference/qa-reports/REL-50/logs/m1/tree-proof.txt`).

## The checks
OPEN.

## Play Store §6
OPEN.

## Known, accepted (named)
- Dot's door line on 4-9 keeps its read time, so it is still up for a moment after he goes through.
- Carried from 0.10.17: way.4-7 can show twice; soilseam.cjs reads 1-1's lip band at 0.51 over its 0.5 line.

## After the merge
The three runs on the merge commit (Publish, pages build and deployment, Build APK); the live title shows 0.10.18; the APK on Releases.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01FhBbYP7uJg1vyVtaQQLg1w
