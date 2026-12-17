#!/bin/bash
# REL-44: the page plays of 4-3 and 4-4 on pagebot44.mjs (= REL-42's pagebot42.mjs: every Dot card tapped after its read time; the page's own
# matchMedia; kid Easy upright with PB_NOTAP_STORY=1, its story card left untapped), vite dev in /home/user/wt43 at the frozen head, fresh
# saves (only sloth_difficulty and World 3's story flag stored; ?autostart=1&level=<id>&layout=1). REL-42's plays42.sh with its paths; each
# log names the level's own lines on the card (4-3: the fern and mist teach lines; 4-4: the ropes, the chimes and the horn). Resumable;
# each finished play committed [skip ci] (its own paths) and pushed.
H=$1; h=${H:0:9}; R=/home/user/Sloths-Adventure-; Q=$R/reference/qa-reports/REL-44; F=$Q/final; T=/tmp/claude-0/s/474728116739/scratchpad/plays44; W=/home/user/wt43; P=5407
mkdir -p $T $F $Q/stills; cd $W && git checkout -q --detach $H && [ "$(git rev-parse HEAD)" = "$H" ] && git diff --quiet || { echo "worktree not clean at $H"; exit 2; }
keep() { local msg=$1; shift; cd $R; for i in 1 2 3 4 5; do git add -- "$@" && git commit -q -m "REL-44: $msg [skip ci]

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01FhBbYLm9adbjQaVGD2qffj" -- "$@" && break; sleep 3; done
  for i in 1 2 3 4; do git push -q origin release-0.10.14 2>/dev/null && break; sleep $((2**i)); done; cd $W; }
npx vite --port=$P --strictPort --host=127.0.0.1 > $T/vite-$h.txt 2>&1 &
VP=$!
for i in $(seq 1 120); do sed 's/\x1b\[[0-9;]*m//g' $T/vite-$h.txt | grep -q "Local:\|ready in" && break; sleep 1; done
for st in 4-3 4-4; do for shape in "adult normal upright 0" "adult normal sideways 0" "kid easy upright 1" "middle easy sideways 0"; do
  set -- $st $shape; n=pagebot44-$1-$2-$3-$4; grep -q '^EXIT' $F/$n-$h.txt 2>/dev/null && continue; D=$T/$n-$h-$(date +%s); mkdir -p $D
  { echo "# $n on $H (the freeze; vite dev in wt43; REL-44/tools/pagebot44.mjs = REL-42's pagebot42.mjs: every card tapped after its read time, the page's own matchMedia$([ $5 = 1 ] && echo ', PB_NOTAP_STORY=1: the story card left untapped'); a fresh save)"; TZ=America/New_York date
    PB_NOTAP_STORY=$5 node $Q/tools/pagebot44.mjs $1 $2 $3 $4 $D $P; echo "EXIT $?"; TZ=America/New_York date; } > $T/$n-$h.txt 2>&1
  python3 - "$D" "$Q/stills" "$n" "$h" "$1" >> $T/$n-$h.txt 2>&1 <<'PY'
import json, sys, os, re, shutil
D, ST, n, h, st = sys.argv[1:6]
d = json.load(open(f'{D}/log.json'))
said = d.get('said', [])
print('# said (the lines on the card, as read off the page):'); [print('  ', s) for s in said]
print('# page errors', len(d.get('errs', [])), d.get('errs', [])[:3]); print('# console errors', len(d.get('cerrs', [])), d.get('cerrs', [])[:3])
print('# lives', d['det'].get('lives'), 'hits', len(d['det'].get('hits') or []), 'respawns', d['det'].get('respawns'), 'rescueWhy', d['det'].get('rescueWhy'))
cards = sorted(f for f in os.listdir(D) if f.startswith('card-'))
LINES = {'4-3': (('FERN', 'Ferns open for a sloth who waits'), ('MIST', 'Maybe it settles for sloths who wait')),
         '4-4': (('ROPES', "Soldiers' ropes! Grab on"), ('CHIMES', 'When the chimes ring, a gust is coming'), ('HORN', 'Hear a horn? Hang still'))}[st]
for key, pat in LINES:
    hits = [s for s in said if pat in s]
    if not hits: print(f'# {key} LINE ON THE CARD: NO'); continue
    m = re.match(r'\s*([0-9.]+)s x(-?\d+)', hits[0]); x = m.group(2) if m else '?'
    fr = [c for c in cards if c.endswith(f'-x{x}-shown.png')]
    shown = [s for s in said if s.startswith('CARD SHOWN') and pat[:20] in s]
    if fr: shutil.copy(f'{D}/{fr[0]}', f'{ST}/{n}-{key.lower()}-card-x{x}-{h}.png')
    print(f'# {key} LINE ON THE CARD: YES x{len(hits)}, first at {hits[0].strip()[:90]} (x {x}); 1.5 s on: {shown[0][:150] if shown else "no SHOWN record"}; frame {fr[0] if fr else "none saved"}')
PY
  cp $D/log.json $F/$n-log-$h.json 2>/dev/null
  python3 $R/reference/qa-reports/REL-1210/tools/sheet.py $D $Q/stills/$n-sheet-$h.jpg > /dev/null 2>&1
  python3 -c "from PIL import Image; Image.open('$D/end.png').convert('RGB').save('$Q/stills/$n-end-$h.jpg', quality=85)" 2>/dev/null
  cp $T/$n-$h.txt $F/; keep "$n on the freeze $h: $(grep -oE '"end":"?[a-z]*' $F/$n-$h.txt | head -1)" $F/$n-$h.txt $F/$n-log-$h.json $(ls $Q/stills/$n-*-$h.* 2>/dev/null)
done; done
kill $VP 2>/dev/null; echo "PLAYS DONE $(TZ=America/New_York date)"
