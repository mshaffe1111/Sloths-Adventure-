# ART-W5SLEEPY report (Pokey's World 5 sleepy frames). Updated 5:46 PM ET, Mon 12-21

## State and exact next step
STOPPED before any painting. Step 1's sandbox could not start: `hf_sandbox create` returned **"API request failed: 403 Forbidden"**
at 5:46 PM ET (CHECKED: the tool's own reply; no handle came back). Per the brief it was not retried and not worked around.
A worker restart in this session between 2:30 PM and 5:46 PM ET lost about 3 hours, so the brief's hard stop (5:54 PM) has come.
**Next step:** once the lead (or Matt) has cleared the 403 (likely the Hugging Face sandbox permission or account; not diagnosed here),
start ONE sandbox exactly as below and run step 1. Everything it needs is on this branch and pushed:
- create: `--name paint-w5sleepy-s1 --image ostris/aitoolkit:latest --flavor rtx-pro-6000 --timeout 60m --scheduling-timeout 10m
  --forward-hf-token --bucket mshaffe111/w5-xfer --bucket-mode rw --bucket-mount-path /bucket` (upper bound $2.75, under step 1's $3.50)
- in it: `mkdir -p /w && cd /w`, curl `gens.py sheets.py spec-s1.json run-s1.sh w5-backdrop.jpg` from
  raw.githubusercontent.com/mshaffe1111/Sloths-Adventure-/<this branch's commit>/reference/art/w5-sleepy/, then
  `nohup sh run-s1.sh > run.log 2>&1 &`. It prints SHEETS_READY when both sheets exist: bring back out/sheet-phone.jpg.b64 and
  out/sheet-4x.webp.b64 by cat (md5 printed in run.log), then terminate. The takes also go to the bucket at w5sleepy/s1 for step 2.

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
