# ENG-CARDLIFE job 4: the cards a play started (its key's words), base vs head, and the gust/chime cards with his x
# usage: python3 cards.py <base play dir> <head play dir>
import json, sys
def cards(d):
    q = [e for e in (json.load(open(d + '/log.json')).get('det') or {}).get('q', []) if e.get('pg') and e['ev'] == 'start']
    return [(e['key'], e['text'], e['x']) for e in q]
b, h = cards(sys.argv[1]), cards(sys.argv[2])
kb, kh = [k for k, _, _ in b], [k for k, _, _ in h]
only_b = [k for k in dict.fromkeys(kb) if kb.count(k) > kh.count(k)]
only_h = [k for k in dict.fromkeys(kh) if kh.count(k) > kb.count(k)]
gust = lambda cs: ' | '.join(f"x{x} {t[:34]}" for k, t, x in cs if 'Gust' in t or 'chime' in t.lower() or 'Chime' in t)
print(f"  base gust/chime: {gust(b) or '-'}")
print(f"  head gust/chime: {gust(h) or '-'}")
if only_b or only_h: print(f"  CHANGED: base only {only_b} ; head only {only_h}")
else: print("  same cards")
