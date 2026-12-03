import json,collections,os
# R-165.665 by count: every Easy widening on 3-1 at base 708789804 (seeds 1-200), and those that narrow a gap from >=66 px (SLOT.clear,
# his body + margin: a gap he drops through) to under it
f='/tmp/claude-0/-home-user-Sloths-Adventure-/5a2ecb55-8d16-5d37-9d59-c6f5092a432b/scratchpad/dump/w.jsonl'
L=[json.loads(l) for l in open(f)] if os.path.exists(f) else []
hold=[d for d in L if d.get('kind')!='pad']; pad=[d for d in L if d.get('kind')=='pad']
seal=[d for d in hold if d['gap']>=66 and d['left']<66]
print(f'easyHoldSoften wider landings: {len(hold)}; narrowing a >=66 px gap under 66: {len(seal)}')
print(f'easyPadsWider growths narrowing a >=66 px gap under 66: {len(pad)}')
for d in (seal+pad)[:20]: print('  ', d)
