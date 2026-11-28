# Release 0.10.5: The King’s Drum (2-9 The River King’s Court, the end of World 2)

**Candidate:** `release-0.10.5` @ `97412bf96a79f8570d139578e0ba98afbcaae82c`: the exact head every gate below ran on. Nothing else is on
the branch; the integration notes are on `t-int-r6`.

## What changed, in plain words
- **New stage: 2-9, The River King’s Court, World 2’s last stage.** The whole court keeps one beat you can hear: the king’s drum (a
  BOOM on ONE of every bar, a tok on the other beats). The river logs come one a bar, the snap stones bite on four, the lianas let go on
  ONE, and the water wheel up the terrace turns in time with it. In the twist the drum doubles. Pokey chases off the king’s
  snappers on the beat, then the King’s Barge carries him to the shrine steps, where the court bell hangs.
- The goal card says “chase off” for World 2’s snappers (nobody is hurt in World 2), not “beat”.
- The loading screen no longer throws if its title art finishes loading after the loading screen has gone (index.html null check).
- Engine pieces that came in with 2-9’s branch: the stage tempo (every court clock locked to the liana’s bar, kept after a flag
  resume), the drum on the audio clock (cut when a life is lost), and the flood clock built for 2-8 (ENG-28), which **no stage lays
  yet**: the lock below proves every stage but 2-9 builds exactly as on main.
- What’s New (top entry, 0.10.5, “The King’s Drum”): “New stage: The River King’s Court, the end of World 2.” / “The logs, the
  stones and the vines all move to the king’s drum.” / “I hop to the king’s drum and chase off the king’s snappers.” / “Then I ride
  his barge to the shrine.”

## Merged into this branch
- origin/main 49fdc8cb6 (0.10.4)
- t-build-29 @ 49059d8ee (2-9 landed), merged --no-ff at ab4ca0bb9; its code is identical to 725838998, gated earlier today
- 97412bf96: package.json 0.10.5 and the What’s New entry (the lead’s approved words)
- Not merged: t-eng-w3, t-eng-roar, anything World 3.

## The gate, on 97412bf96
GATES-TABLE

## Google Play: PLAY-STORE-RULES §6
SIX-TABLE

## Rough spots, named
ROUGH

## What to check after the merge (release.md "After the merge")
1. Three runs green on the merge commit: “Publish game to the gh-pages branch” (6 test shards + gates, incl. 5 seed-list jobs now:
   17 lists), “pages build and deployment”, “Build Sloths Adventure Android APK”.
2. The live title shows 0.10.5 and the live main JS hash equals the candidate’s dist; `?fresh=1#ctest` opens with script.google.com
   routed and blocked, a run upright and sideways, no page errors.
3. The APK “Sloths Adventure v0.10.5 (…)” is on the Releases page; Matt taps Refresh on his phone (the PWA keeps the old copy).
4. Rebuild Matt’s test link from the merge commit.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01FhBbYKYmvBDnq8tgWL5hSq
