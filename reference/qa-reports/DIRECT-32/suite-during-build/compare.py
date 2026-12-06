import re,glob,sys
def reds(files):
    out=set()
    for f in files:
        for l in open(f,errors='replace'):
            m=re.match(r'^not ok \d+ - (.*)$',l.rstrip())
            if m: out.add(m.group(1).split(' # ')[0][:150])
    return out
base=reds([f for f in glob.glob('reference/qa-reports/READY-32/suite/shard*-2d846198e.txt')])
mine=reds(glob.glob('/tmp/claude-0/s/440638321580/scratchpad/suite/shard*.txt'))
print('base reds',len(base),'mine so far',len(mine))
new=sorted(mine-base)
print('NEW (red on mine, not in the base list):',len(new))
for n in new: print('  +',n)
gone=sorted(base-mine)
print('in the base list, not red on mine (so far):',len(gone))
for n in gone[:40]: print('  -',n[:120])
