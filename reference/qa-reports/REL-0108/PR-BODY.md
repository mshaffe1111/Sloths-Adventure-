# Release 0.10.8: 3-3 for a quick player (no giant stretch can be skipped; one who keeps still is never stepped on)

**Candidate:** `release-0.10.8` @ `1dd2e361cdc66ea4e3939df3c08ff04f6932093f` (the frozen head). Commits after it on the branch are report-only
(`reference/qa-reports/REL-0108`, `[skip ci]`). Its full candidate run, **48218200099, is TBD**, with head_sha = that commit.

0.10.7 (PR #83) shipped 3-3, Footprints in a Circle, with one rough spot named in its PR: a quick player could run under the giant and on
ahead of it, out of its sight where it hears nothing, and was through two of its stretches (the rhythm stretch and the under stretch)
before the next body of the creature was even up. He reached the shrine in 88 s; every stage must take at least 2 minutes. 0.10.8 fixes
that (ENG-33V) and nothing else.

## What changed, in plain words
- **He stays behind it.** On 3-3, when the huge thing in the dark walks the way Pokey is going, he can no longer walk through it or run on
  ahead: he stops a pace behind its back foot that is on the ground, against its leg, and goes on as its feet go on. When it walks, he
  walks after it; when it stops, he is stopped behind it. Over its back (a ledge higher than it is tall), after a put-back or a respawn,
  and once it is at the end of its path, the way is open. A closing and a body walking in out of the dark never hold him.
  (`gait.ts` `behindOf`, `pieces/gaitPiece.ts` `keepBehind`.)
- **One who keeps still is never stepped on.** When a body walks TOWARD him and he kept still through its last stop (it heard nothing),
  the foot it is about to put down where he is holds up high (95% of its lift) while he walks on under it, and comes down once he is
  clear. If he stops dead under it, it waits a step's time at most, then comes down (no wait without end). If he froze under its last
  foot just as it stopped to listen, it stops with that foot held up, and the foot finishes its step when it walks again. Moving in a
  stop is punished exactly as before (stamp, put back). (`gait.ts` the walk case, `towardHim`, `obeyed`, `HOLD_U`; drawn held high in
  `gaitDraw.ts`.)
- **The new-player bot plays the stage as before.** Its walk off a footprint between goes is honest now: it steps off only while it can
  still be at rest before the listen (`tools/inspect/firsttimer.ts`; a tool, not the game).
- **What's New, 0.10.8, "Right behind it"** (dated 2026-12-08; the lead's words, word for word): "In Footprints in a Circle, I stay right
  behind the huge thing in the dark." / "When it walks, I walk behind it. When it stops, I wait by its back foot." / "If it walks my way and
  I kept still, it holds its foot up high so I can walk under." Each line checked against the code by file:line (REPORT).
- **Nothing else in the game changes.** The lock compares every stage, 16 layouts on both settings, against main: 3264 of 3264 builds,
  **102 of 102 stages identical** (the two lock files are byte-identical). ENG-33V changes how the giant moves while you play, not any layout.

## Merged into this branch (--no-ff, by hash, never rebased)
- origin/main `bdd0b7720` (0.10.7, PR #83): the base
- **`t-eng-33v` `e188e6801` (merge `b9acccd60`): ENG-33V**, last code commit `be48b34d0`; after it the report only. No conflicts; outside
  nothing the merged tree is `e188e6801`'s exactly (`git diff --name-only` empty).
- Version 0.10.8 and What's New (`1dd2e361c`, the frozen head).

## The gate, on 1dd2e361c
TBD

## Google Play: PLAY-STORE-RULES §6
TBD

## Rough spots, named
TBD

## After the merge
1. Three runs on the merge commit must pass: "Publish game to the gh-pages branch" (deploy.yml: 6 test shards plus gates.yml, then
   publish), "pages build and deployment", and "Build Sloths Adventure Android APK".
2. The APK doesn't wait for the tests: check that the site deployed AND that "Sloths Adventure v0.10.8 (<the merge day>)" is on
   the Releases page.
3. The live title shows 0.10.8, the testers' `?fresh=1#ctest` link opens the new build, and 3-3 plays on the live site. Matt taps
   Refresh on his phone (the PWA keeps the old copy until a reload).
4. Rebuild Matt's test link from the merge commit, so it and the live site are the same build.
5. Every live line takes main the same day (release.md 8): each `t-eng-*` / `t-kit-*` line active in the last 7 days must hold the new main.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01FhBbYM9yXW1Rb9Xrv4ttZR
