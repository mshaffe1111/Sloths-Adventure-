# ART-W5SLEEPY report (Pokey's World 5 sleepy frames). Updated 5:46 PM ET, Mon 12-21

## State and exact next step
STOPPED before any painting. Step 1's sandbox could not start: `hf_sandbox create` returned **"API request failed: 403 Forbidden"**
at 5:46 PM ET (CHECKED: the tool's own reply; no handle came back). Per the brief it was not retried and not worked around.
A worker restart in this session between 2:30 PM and 5:46 PM ET lost about 3 hours, so the brief's hard stop (5:54 PM) has come.
**Next step (the lead, 5:47 PM):** ONE retry of the create, after ART-W5PROPS's sandbox has ended (the lead says, or 6:15 PM ET),
no create after 8:00 PM; budget 1 h 30 from the minute a create returns a handle. Changed to match ART-W5PROPS's create that worked:
NO bucket (the likely cause of the 403), limit 35 min (~$1.60), workdir /sbx/home/w:
- create: `--name paint-w5sleepy-s1 --image ostris/aitoolkit:latest --flavor rtx-pro-6000 --timeout 35m --forward-hf-token`
- in it: `mkdir -p /sbx/home/w && cd /sbx/home/w && curl -fsSO <raw>/<commit>/reference/art/w5-sleepy/fetch.sh && sh fetch.sh <commit>`,
  then `nohup sh run-s1.sh > run.log 2>&1 &`. SHEETS_READY: bring back out/sheet-phone.jpg.b64 and out/sheet-4x.webp.b64 by cat
  (95 KB parts, md5 in run.log). TAKES_READY: bring back takes.tar.b64 (all 21 takes, 512 px webp). NEVER terminate and never status (the lead, 5:48 PM: a
  terminate waits on Matt's tap and an untapped prompt freezes the session); the 35-min limit is the stop, logged at its full cost.

## Found
- **403 on create with a bucket mount** (CHECKED 5:46 PM: the tool's reply "API request failed: 403 Forbidden", no handle). Compared with
  ART-W5PROPS's creates that worked (same image, flavor, --forward-hf-token): mine alone mounted mshaffe111/w5-xfer rw, had a 60-min
  limit, and was made while PROPS' sandbox ran. The retry drops the bucket. If it works, the lesson for every paint lane is: "a rw
  bucket mount on create gets 403 on this account; bring files back by cat". (Result of the retry: below, when it has run.)

## What is built (all CHECKED by me unless marked)
- `reference/art/w5-sleepy/spec-s1.json`: the 7 key poses x 3 takes (21): droop_3 and nod at LoRA 0.5/0.5/0.3 (small edits of idle and
  blink), sit_1, sitsilk_1, wiggle_l_0, wiggle_r_0, pop_0 at 0.7/0.7/0.5 (edits of idle). Seated poses sit on a plain bright blue box that
  the cut keys out, because the spec has the engine draw the seat; silk crossing the box stays painted.
- `gens.py`: the gen789 edit path (Qwen-Image-Edit-2511 + mshaffe111/pokey-qwen-lora), a seed and LoRA weight per take. NOT run yet.
- `sheets.py`: the phone-size sheet (each take at the game's scale, standing Pokey 89 px, beside his real idle frame, on a World 5
  backdrop crop, seated takes on a 74 x 62 px placeholder seat) and the 4x sheet (from the full takes, on a flat backdrop tone).
  CHECKED locally on stand-in takes (his idle on the grey canvas): the stand-in drew at exactly his real idle's size; files ~147 KB + ~96 KB.
- `w5-backdrop.jpg`: World 5's sky, far, mid and near layers composited (src/assets/backdrops/w5-*.webp).

## Money (cap $9 job, $3.50 step 1)
Spent $0 (nothing ran). HF-SPEND.md has the job's header row and the refused row. Balance ~$52.66 (ESTIMATED, unchanged).

## Not done
Steps 1-3 (no pictures exist yet). No take has been seen, so nothing about the look is claimed.
