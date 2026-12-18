#!/bin/bash
# REL-44: the page plays of 4-3 and 4-4 on pagebot44.mjs (= REL-42's pagebot42.mjs: every Dot card tapped after its read time; the page's own
# matchMedia; kid Easy upright with PB_NOTAP_STORY=1, its story card left untapped), vite dev in /home/user/wt43 at the frozen head, fresh
# saves (only sloth_difficulty and World 3's story flag stored; ?autostart=1&level=<id>&layout=1). REL-42's plays42.sh with its paths; each
# log names the level's own lines on the card (4-3: the fern and mist teach lines; 4-4: the ropes, the chimes and the horn). Resumable;
# each finished play committed [skip ci] (its own paths) and pushed.
H=$1; STAGES=${2:-"4-3 4-4"}; h=${H:0:9}; R=/home/user/Sloths-Adventure-; Q=$R/reference/qa-reports/REL-44; F=$Q/final; T=/tmp/claude-0/s/474728116739/scratchpad/plays44; W=/home/user/wt43; P=5407
mkdir -p $T $F $Q/stills; cd $W && git checkout -q --detach $H && [ "$(git rev-parse HEAD)" = "$H" ] && git diff --quiet || { echo "worktree not clean at $H"; exit 2; }
keep() { local msg=$1; shift; cd $R; for i in 1 2 3 4 5; do git add -- "$@" && git commit -q -m "REL-44: $msg [skip ci]

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01FhBbYLm9adbjQaVGD2qffj" -- "$@" && break; sleep 3; done
  for i in 1 2 3 4; do git push -q origin release-0.10.14 2>/dev/null && break; sleep $((2**i)); done; cd $W; }
npx vite --port=$P --strictPort --host=127.0.0.1 > $T/vite-$h.txt 2>&1 &
VP=$!
for i in $(seq 1 120); do sed 's/\x1b\[[0-9;]*m//g' $T/vite-$h.txt | grep -q "Local:\|ready in" && break; sleep 1; done
for st in $STAGES; do SHAPES=${SHAPES:-"adult normal upright 0|adult normal sideways 0|kid easy upright 1|middle easy sideways 0"}; IFS="|" read -ra SH <<< "$SHAPES"; for shape in "${SH[@]}"; do
  set -- $st $shape; n=pagebot44-$1-$2-$3-$4${PB_PLACE:+-PLACED}${PB_DPR:+-dpr$PB_DPR}${PB_COUNT:+-count}; grep -q '^EXIT' $F/$n-$h.txt 2>/dev/null && continue; D=$T/$n-$h-$(date +%s); mkdir -p $D
  { echo "# $n on $H (the freeze; vite dev in wt43; REL-44/tools/pagebot44.mjs = REL-42's pagebot42.mjs: every card tapped after its read time, the page's own matchMedia$([ $5 = 1 ] && echo ', PB_NOTAP_STORY=1: the story card left untapped'); a fresh save)"; TZ=America/New_York date
    PB_NOTAP_STORY=$5 node $Q/tools/pagebot44.mjs $1 $2 $3 $4 $D $P; echo "EXIT $?"; TZ=America/New_York date; } > $T/$n-$h.txt 2>&1
  python3 - "$D" "$Q/stills" "$n" "$h" "$1" "$Q/tools/laid-$1.json" "$3" "$Q/tools/chimes-$1.json" >> $T/$n-$h.txt 2>&1 <<'PY'
import json, sys, os, re, shutil
D, ST, n, h, st, laidf, setting, chf = sys.argv[1:9]
d = json.load(open(f'{D}/log.json'))
said = d.get('said', [])
print('# said (the lines on the card, as read off the page):'); [print('  ', s) for s in said]
print('# page errors', len(d.get('errs', [])), d.get('errs', [])[:3]); print('# console errors', len(d.get('cerrs', [])), d.get('cerrs', [])[:3])
print('# lives', d['det'].get('lives'), 'hits', len(d['det'].get('hits') or []), 'respawns', d['det'].get('respawns'), 'rescueWhy', d['det'].get('rescueWhy'))
cards = sorted(f for f in os.listdir(D) if f.startswith('card-'))
# every LAID line of this level (its says rows, laid-<id>.json from laidlines.ts, this setting): on the card or not, and where
laid = json.load(open(laidf))[setting] if os.path.exists(laidf) else []  # (4-6 and 4-9, freeze 4: no laid list; their lines are read off `said`)
for L in laid:
    pat = (L['text'] or '')[:28]
    hits = [s for s in said if pat and pat in s]
    if not hits: print(f'# LAID x{L["x"]} {"teach " if L.get("teach") else ""}"{L["text"]}": ON THE CARD: NO'); continue
    m = re.match(r'\s*([0-9.]+)s x(-?\d+)', hits[0]); x = int(m.group(2)) if m else None; t = m.group(1) if m else '?'
    fr = [c for c in cards if x is not None and c.endswith(f'-x{x}-shown.png')]
    if fr: shutil.copy(f'{D}/{fr[0]}', f'{ST}/{n}-card-x{x}-{h}.png')
    late = '' if x is None or x - L['x'] <= 1000 else f' LATE ({x - L["x"]} px past its spot)'
    print(f'# LAID x{L["x"]} "{L["text"][:60]}": ON THE CARD: YES x{len(hits)}, first at {t} s x{x} ({(x - L["x"]) if x is not None else "?"} px from its spot){late}; frame {fr[0] if fr else "none saved"}')
# every wind lane's chime: HEARD (a chime ring the page played, det.chimes) with that chime IN VIEW (camera.x <= its x <= camera.x +
# viewportWidth, world px) while he was still short of the lane (his x < the lane's x0): the lead 4:53 PM
ch = json.load(open(chf)) if os.path.exists(chf) else {'chimes': [], 'zones': {}}; rings = d['det'].get('chimes') or []
print('# chime rings recorded:', len(rings), 'hook error:', d['det'].get('chimeHookErr'))
for c in ch['chimes']:
    z = ch['zones'][c['zone']]
    ok = [r for r in rings if r['px'] < z['x0'] and r['cx'] <= c['x'] <= r['cx'] + r['vw']]
    near = [r for r in rings if r['cx'] <= c['x'] <= r['cx'] + r['vw']]
    print(f"# CHIME x{c['x']} for the lane x{z['x0']}-{z['x1']} (dir {z['dir']}): heard and in view before the lane: {'YES, first at t ' + str(ok[0]['t']) + ' s, he at x' + str(ok[0]['px']) + ', view x' + str(ok[0]['cx']) + '-' + str(ok[0]['cx'] + ok[0]['vw']) if ok else 'NO'} ({len(ok)} rings so; {len(near)} rings with it in view in all)")
kit = [s for s in said if 'chime' in s.lower() and not any((L['text'] or '')[:28] in s for L in laid)]
print('# other chime lines on the card (the kit / zone):', len(kit), [k[:90] for k in kit[:3]])
PY
  cp $D/log.json $F/$n-log-$h.json 2>/dev/null
  python3 $R/reference/qa-reports/REL-1210/tools/sheet.py $D $Q/stills/$n-sheet-$h.jpg > /dev/null 2>&1
  python3 -c "from PIL import Image; Image.open('$D/end.png').convert('RGB').save('$Q/stills/$n-end-$h.jpg', quality=85)" 2>/dev/null
  cp $T/$n-$h.txt $F/; keep "$n on the freeze $h: $(grep -oE '"end":"?[a-z]*' $F/$n-$h.txt | head -1)" $F/$n-$h.txt $F/$n-log-$h.json $(ls $Q/stills/$n-*-$h.* 2>/dev/null)
done; done
kill $VP 2>/dev/null; pkill -f "vite --port=$P --strictPort" 2>/dev/null; echo "PLAYS DONE $(TZ=America/New_York date)"
