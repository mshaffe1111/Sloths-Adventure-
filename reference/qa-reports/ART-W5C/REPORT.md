# ART-W5C report: World 5's painting day (12-22)
**State:** create 1's list is ready and pushed; no Hugging Face call made. Waiting for the lead's word that Matt is there to tap.
**Next step:** on that word, ONE create, then in it: `mkdir -p /sbx/home/w && cd /sbx/home/w && curl -fsSO <raw>/<commit>/reference/art/w5-day/c1/fetch.sh
&& sh fetch.sh <commit> && (nohup sh run.sh > run.log 2>&1 &)`.
Create line: `--name paint-w5c-1 --image ostris/aitoolkit:latest --flavor rtx-pro-6000 --timeout 90m --forward-hf-token` (no bucket).

## Create 1 (reference/art/w5-day/c1)
- (a) sleepy step 1B, unchanged from ART-W5SLEEPY's REPORT (21 takes, ~22 min REPORTED). Bar: line luminance 70 or more, dark band 0-1 px.
- (b) spec-feast.json: 15 gens (46 takes), then 5 edits (15 takes) of the picks. mkspec.py writes it.
- Made at the cut from the picked pixels, $0, so the frames line up exactly: the chair's second colour (lilac), the jelly squashed and
  stretched, the beetle's second breath.
- Added: `cloth`, the tablecloth edge 5-3 walks along (ENG-W5D item 9).

## Money (cap $9, two creates)
| When (ET) | Job | Decided by | Cost | What it bought |
|---|---|---|---|---|
