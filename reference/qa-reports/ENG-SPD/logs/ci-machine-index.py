import re,sys,statistics
def parse(f):
    d={};name=None
    for line in open(f,encoding='utf-8',errors='replace'):
        m=re.search(r'(?:not )?ok \d+ - (.*)$',line)
        if m: name=m.group(1).strip(); continue
        m=re.search(r'duration_ms: ([\d.]+)',line)
        if m and name: d.setdefault(name,float(m.group(1))); name=None
    return d
runs={'48453927816/a1 (296)':'148836867369','48448210839/a1 (456)':'148817482787','48462639832/a1 (507 FAIL)':'148866595045','48462639832/a2 (319)':'148883132752'}
D={k:parse(v+'.log') for k,v in runs.items()}
base=D['48453927816/a1 (296)']
for k,d in D.items():
    common=[n for n in d if n in base and base[n]>200 and 'quick' not in n]
    r=[d[n]/base[n] for n in common]
    tot=sum(d[n] for n in common); tb=sum(base[n] for n in common)
    print(f"{k}: {len(common)} tests >200ms, median ratio {statistics.median(r):.2f}, total {tot/1000:.0f}s vs {tb/1000:.0f}s = {tot/tb:.2f}")
