# ART-33: 3-3's painted art (the giant ground sloth, its prints and the mud wall, the glowworm thread, the eye blink)

**EXACT NEXT STEP** (stamp from `date`: Sat 12/5 12:09 PM ET): **waiting on Matt's Hugging Face approval; the spec is ready.** IDLE at the lead's
12:09 word (no work, no retries); the clock and the $9 cap restart from the lead's word. The sandbox create needs an approval in this session:
it was dropped unanswered at four worker restarts (8:58, 9:08, 9:18, 9:31 AM) and the lead stopped the retries at 10:00. When the lead says go:
create ONE sandbox (ostris/aitoolkit, rtx-pro-6000, --forward-hf-token, timeout 90m), exec `bash run.sh <head commit> spec-33a` detached
(tools/art/hfnext/run.sh), poll every 8 min, pull each packed group as it lands (hf_sandbox_fs cat <group>.tar.pN, tools/art/hf1113/pull.py),
terminate at the last pull, log the row in HF-SPEND.md. The giant's takes run FIRST: contact sheet (tools/art/hf33/contact.py) to the lead,
STOP before cutting. The look-back, asleep and body-plate takes run LAST so the lead can stop them.

Branch t-art-33 from origin/t-eng-reds eeab43867. Art, tools, catalog rows, inventory only: no engine code.

## Money: $0 spent of the $9 cap (CHECKED: no sandbox was ever created; HF-SPEND.md has the job's header row, no sandbox row)
Estimate for spec-33a (33 takes, one sandbox): ~61 GPU-min at $2.75/h = **~$2.8** (rates from HF-SPEND: ~150 s a 1536x1024 take, ~70-90 s smaller).

## What is ready (CHECKED: each run here, pushed)
- **The giant's start** reference/art/hf33/starts/giant.png (tools/art/hf33/starts.py), redrawn to the lead's 9:09 notes: pillar legs with the
  belly high enough that Pokey (1/5 of its height) walks under it, three big turned-in claws a foot, a long low head (Pokey's own head, eye
  painted shut, a muzzle drawn on), a shaggy fringe under the belly, a thick tail, World 3's moss. Its style ref is Pokey's own walk cells
  (starts/ref-pokey.png). Mock-up beside Pokey at phone size: contact-start.jpg (the START, not a take).
- **The thread start** at ENG-33A's code size (origin/t-eng-33a src/game/thread.ts:70-86, CHECKED): strand 3, a glowworm every 17 world px one
  side then the other (3.4 off), 24 px wide strip, a 12 px knot; painted at 10x so the tile repeats every 340 take px (34 world px).
- **Print and packed mud wall starts** (tools/art/hf33/starts3.py) from World 3's kit (w3#bank, w3#wall) recoloured to mud. The broken wall is
  chained from the chosen whole-wall take in the same sandbox.
- **The eye blink**: open (clean edge: the lead's 9:16 note, the purple smear asked away), half, shut, all from w3-props#catEyes.
- **spec-33a** (tools/art/hf33/make_spec.py): giant lit x3 -> dark relit x2 -> prints x2 -> wall x2 -> broken wall x2 -> thread lit plain/knotted
  x2 each -> dark/gold relit x4 -> eyes x6 -> pale cave frog x2 (the lead 10:25: frog-atlas's six frogLine poses in one picture,
  tools/art/hf33/startsfrog.py, cut back to frogAtlasData.ts's boxes and anchors so the sheet swaps in) -> LAST: look-back, asleep, body plate (from giant s11 and s23).
- **The cut**, tools/art/hf33/cutgiant.py: body, head, four legs, tail by hand-drawn polygons on the chosen take, a pivot each, layers far/back/
  body/front/near (draw order far, back, body, front, [Pokey], near), the body from the PLATE take so a near leg swings with fur behind it, the
  dark set from the dark take if its outline matches (IoU >= 0.93) or else a code relight (blue-green rim on top edges). Dry run on the start
  (reference/art/hf33/parts/dryrun-start.json): rest pose vs the start, mean diff 0.04 of 255, 0 px of holes. The dry run's swing frames
  showed grey slits where near legs leave the body: fixed (near legs never cut the body; the plate fills it).
- **Catalog rows drafted** (tools/art/hf33/catalog.py): every row's text; it writes nothing until a piece is cut (CHECKED: prints SKIP x4).

## Not done (named)
- No take exists: nothing painted, cut, catalogued or put in the inventory. No stills of real takes.
- The giant's first takes have not been seen: the biggest risk (a creature this big in parts, never made here) is still untested.

## Gates
None run that the change can affect yet: no game code, no inventory change.
