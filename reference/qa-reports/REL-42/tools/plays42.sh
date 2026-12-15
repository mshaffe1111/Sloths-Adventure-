#!/bin/bash
# REL-42 freeze 3: the 4 page plays on pagebot42.mjs (every Dot card tapped after its read time; the page's own matchMedia; kid Easy
# upright with PB_NOTAP_STORY=1, its story card left untapped), vite dev in /home/user/wt-main at the freeze, fresh saves. Each log names
# the gust line and the warm line on the card (x, frame). Resumable; each finished play committed [skip ci] (its own paths) and pushed.
H=$1; h=${H:0:9}; R=/home/user/Sloths-Adventure-; Q=$R/reference/qa-reports/REL-42; F=$Q/final; T=/tmp/claude-0/s/062640158831/scratchpad/plays42; W=/home/user/wt-main; P=5407
mkdir -p $T $F $Q/stills; cd $W && git checkout -q --detach $H && [ "$(git rev-parse HEAD)" = "$H" ] && git diff --quiet || { echo "worktree not clean at $H"; exit 2; }
keep() { local msg=$1; shift; cd $R; for i in 1 2 3 4 5; do git add -- "$@" && git commit -q -m "REL-42: $msg [skip ci]

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01FhBbYPDPhuzMVtqirXprpP" -- "$@" && break; sleep 3; done
  for i in 1 2 3 4; do git push -q origin release-0.10.13 2>/dev/null && break; sleep $((2**i)); done; cd $W; }
npx vite --port=$P --strictPort --host=127.0.0.1 > $T/vite-$h.txt 2>&1 &
for i in $(seq 1 120); do sed 's/\x1b\[[0-9;]*m//g' $T/vite-$h.txt | grep -q "Local:\|ready in" && break; sleep 1; done
R2=${R2:-}; for shape in "4-2 adult normal upright 0" "4-2 adult normal sideways 0" "4-2 kid easy upright 1" "4-2 middle easy sideways 0"; do
  set -- $shape; n=pagebot42-$1-$2-$3-$4$R2; grep -q '^EXIT' $F/$n-$h.txt 2>/dev/null && continue; D=$T/$n-$h-$(date +%s); mkdir -p $D
  { echo "# $n on $H (FREEZE 3; vite dev in wt-main; REL-42/tools/pagebot42.mjs: every card tapped after its read time, the page's own matchMedia$([ $5 = 1 ] && echo ', PB_NOTAP_STORY=1: the story card left untapped'); a fresh save: only sloth_difficulty and sloth_story_w3 stored; ?autostart=1&level=$1&layout=1; out $D)"; TZ=America/New_York date
    PB_NOTAP_STORY=$5 node $Q/tools/pagebot42.mjs $1 $2 $3 $4 $D $P; echo "EXIT $?"; TZ=America/New_York date; } > $T/$n-$h.txt 2>&1
  python3 - "$D" "$Q/stills" "$n" "$h" >> $T/$n-$h.txt 2>&1 <<'PY'
import json, sys, os, re, shutil
D, ST, n, h = sys.argv[1:5]
d = json.load(open(f'{D}/log.json'))
said = d.get('said', [])
print('# said (the lines on the card, as read off the page):'); [print('  ', s) for s in said]
print('# page errors', len(d.get('errs', [])), d.get('errs', [])[:3]); print('# console errors', len(d.get('cerrs', [])), d.get('cerrs', [])[:3])
print('# lives', d['det'].get('lives'), 'hits', len(d['det'].get('hits') or []), 'respawns', d['det'].get('respawns'), 'rescueWhy', d['det'].get('rescueWhy'))
cards = sorted(f for f in os.listdir(D) if f.startswith('card-'))
for key, pat in (('GUST', 'A gust is coming'), ('WARM', 'Warm air off the spray')):
    hits = [s for s in said if pat in s]
    if not hits: print(f'# {key} LINE ON THE CARD: NO'); continue
    m = re.match(r'\s*([0-9.]+)s x(-?\d+)', hits[0]); x = m.group(2) if m else '?'
    fr = [c for c in cards if c.endswith(f'-x{x}-shown.png')]
    shown = [s for s in said if s.startswith('CARD SHOWN') and pat[:20] in s]
    if fr: shutil.copy(f'{D}/{fr[0]}', f'{ST}/{n}-{key.lower()}-card-x{x}-{h}.png')
    print(f'# {key} LINE ON THE CARD: YES, first at {hits[0].strip()[:90]} (x {x}); 1.5 s on: {shown[0][:150] if shown else "no SHOWN record"}; frame {fr[0] if fr else "none saved"} -> stills/{n}-{key.lower()}-card-x{x}-{h}.png')
PY
  cp $D/log.json $F/$n-log-$h.json 2>/dev/null
  python3 $R/reference/qa-reports/REL-1210/tools/sheet.py $D $Q/stills/$n-sheet-$h.jpg > /dev/null 2>&1
  python3 -c "from PIL import Image; Image.open('$D/end.png').convert('RGB').save('$Q/stills/$n-end-$h.jpg', quality=85)" 2>/dev/null
  cp $T/$n-$h.txt $F/; keep "$n on freeze 3 $h: $(grep -E '^# (GUST|WARM)' $F/$n-$h.txt | cut -c1-40 | tr '\n' ' ')" $F/$n-$h.txt $F/$n-log-$h.json $(ls $Q/stills/$n-*-$h.* 2>/dev/null)
done
for p in $(ps -eo pid,args | grep -v grep | grep "vite --port=$P " | awk '{print $1}'); do kill $p; done
echo "PLAYS DONE on $H $(TZ=America/New_York date)"
