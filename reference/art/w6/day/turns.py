"""Whose turn it is (ART-W6): the painter asks this before every try, so what is written from outside while it paints is obeyed at once.
  stop                     a file of this name: nothing more is painted
  picks.txt                lines "manatee 37": the take the edits start from. THE MANATEE'S LINE IS MATT'S YES: without it nothing made after her is painted
  extra.json               {"items": [...]} in the spec's own form: painted next (she again, with other words); renamed extra-done-<n>.json once read
What waits for her yes goes to the end of the queue; there it waits `patience` s, then it is left out. Every other pick with no line: take 23."""
import json, os, shutil, time
HERD = ('calf', 'manatee')  # the new picture that waits, and the picks whose edits wait
def picks():
    return {k: v for k, v in (l.split()[:2] for l in open('picks.txt') if len(l.split()) > 1)} if os.path.exists('picks.txt') else {}
def source(it):
    s = it.get('src', ''); return s[14:-4] if s.startswith('file:out/pick-') else None
def waits(it):
    return (it['name'] == 'calf' or source(it) in HERD) and 'manatee' not in picks()
def ready(it):
    """the edit's start picture put in its place, once: the same one for every edit made from it"""
    p = source(it)
    if p and not os.path.exists(f'out/pick-{p}.png'):
        s = picks().get(p, '23'); f = f'out/{p}-s{s}.png'
        if not os.path.exists(f): print('NO SUCH TAKE', p, s, flush=True); return False
        shutil.copy(f, f'out/pick-{p}.png'); print('PICK', p, s, flush=True)
    return True
def turns(items, edits, patience=None, nap=5):
    patience = float(os.environ.get('PATIENCE', '300')) if patience is None else patience
    q = [(it, s) for it in items for s in it['seeds']]; t = None
    while True:
        if os.path.exists('stop'): print('STOPPED, left:', len(q), flush=True); return
        if not edits and os.path.exists('extra.json'):
            x = json.load(open('extra.json'))['items']; n = sum(f.startswith('extra-done-') for f in os.listdir('.')); os.rename('extra.json', f'extra-done-{n}.json')
            q = [(it, s) for it in x for s in it['seeds']] + q; print('EXTRA', *[i['name'] for i in x], flush=True)
        if not q: return
        k = next((k for k, (it, _) in enumerate(q) if not waits(it)), None)
        if k is None:
            t = t or time.time()
            if time.time() - t > patience: print('NO YES FOR THE MANATEE, left out:', *sorted({it['name'] for it, _ in q}), flush=True); return
            time.sleep(nap); continue
        t = None; it, s = q.pop(k)
        if not edits or ready(it): yield it, s
