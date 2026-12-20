# ENG-CARDLIFE: a page play's cards in order from the queue spy (push, start, landing, end and why, gone unsaid), with his x and the game clock
# usage: python3 way.py <play dir> [filter words]
import json, sys
log = json.load(open(sys.argv[1] + '/log.json')); q = [e for e in (log.get('det') or {}).get('q', []) if e.get('pg')]
f = sys.argv[2:] 
for e in q:
    t = e.get('text', '')
    if f and not any(w in e['key'] or w in t for w in f): continue
    print(f"{e['g']:>7} x{e['x']:<6} {e['ev']:<6} {e.get('why') or ''} {'DANGER ' if e.get('danger') else ''}{e['key'][:28]:<28} {t[:48]}")
