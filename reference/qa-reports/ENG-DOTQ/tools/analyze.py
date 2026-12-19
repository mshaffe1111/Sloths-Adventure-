# ENG-DOTQ: read a page play's queue spy (log.json det.q: every card's start, its landing on screen, its end and why, with the game clock and
# his x) and print: the end, every LAID line of the level (laidlines.ts JSON, the play's setting) with where it first LANDED on the card and
# how far from its spot (the bar: within 600 px), and the FLICKER count: cards on screen under 0.5 s before being cut (the lead, 11:50 AM).
# usage: python3 analyze.py <play .txt> <laid json> <normal|easy>
import json, re, sys, os
txt, laidf, setting = sys.argv[1], sys.argv[2], sys.argv[3]
d = os.path.splitext(txt)[0]
lines = open(txt).read().splitlines()
summ = next((json.loads(l) for l in lines if l.startswith('{"stage"')), None)
try: log = json.load(open(os.path.join(d, 'log.json')))
except Exception as e: print(f'NO LOG ({e})'); sys.exit(0)
q = (log.get('det') or {}).get('q') or []
laid = json.load(open(laidf))[setting]
# (the spy tags each GuideQueue (q) and whether it is the page's (pg: it sees the screen); the bot's own reader queue is left out. Cards are
#  keyed (queue, n): the page makes a new queue per run of the stage, each numbering its cards from 1)
starts, screens, ends = {}, {}, {}
qs = {e['q'] for e in q if e.get('pg')}
q = [e for e in q if e.get('pg')]
seg = len(qs) - 1
for e in q:
    k = (e['q'], e['n'])
    if e['ev'] == 'start': starts.setdefault(k, e)
    elif e['ev'] == 'screen': screens.setdefault(k, e)
    elif e['ev'] == 'end': ends.setdefault(k, e)
print(f"# {len(q)} queue events, {seg + 1} queue(s), {len(starts)} cards started, {len(screens)} landed")
if summ: print(f"# end {summ.get('end')} g {summ.get('g')} x {summ.get('x')}/{summ.get('exitX')} rescues {summ.get('rescues')} hits {summ.get('hits')} lost {len(summ.get('lost') or [])} taps {summ.get('cardTaps')} pageErrors {summ.get('pageErrors')} consoleErrors {summ.get('consoleErrors')}")
bad = 0
for L in laid:
    pat = (L.get('text') or '')[:24]
    ns = [n for n in sorted(starts) if pat and starts[n]['text'].startswith(pat)]
    seen = [n for n in ns if n in screens]
    if not seen:
        print(f"MISSING  laid x{L['x']:<6} {pat}" + (f"  (started {len(ns)}x, never landed)" if ns else '')); bad += 1; continue
    s = screens[seen[0]]; lag = s['x'] - L['x']; ok = abs(lag) <= 600 or lag < 0
    bad += 0 if ok else 1
    e = ends.get(seen[0]); up = f"{(e['g'] - s['g']):.1f}s {e['why']}" if e else 'up at end'
    print(f"{'ok  ' if ok else 'LATE'}     laid x{L['x']:<6} -> landed x{s['x']:<6} {lag:+6d} px @{s['g']:>6}s, up {up}  {pat}")
fl = []
for n, s in screens.items():
    e = ends.get(n)
    if e and e['why'] == 'cut' and e['g'] - s['g'] < 0.5: fl.append(f"x{s['x']} {e['g'] - s['g']:.2f}s {starts.get(n, {}).get('text', '?')[:40]}")
unseen = sum(1 for n, e in ends.items() if e['why'] == 'cut' and n not in screens)
print(f"# FLICKER {len(fl)} (on screen < 0.5 s, then cut){': ' + ' | '.join(fl) if fl else ''}; cut before landing (never seen): {unseen}")
print('# LAID', 'PASS' if bad == 0 else f'FAIL ({bad})')
