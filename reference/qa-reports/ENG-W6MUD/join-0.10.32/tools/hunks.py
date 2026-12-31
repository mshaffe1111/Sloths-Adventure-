# hunks.py <theirs> <file>...: OURS (HEAD) with each change theirs made laid in by exact lines: a block they took out is looked for whole in ours; an added one goes behind the line it stood behind (or before the one it stood before). What finds no place is named: LOOK
import sys,subprocess,difflib
T=sys.argv[1]; run=lambda *a:subprocess.check_output(['git',*a],text=True); B=run('merge-base','HEAD',T).strip()
def find(o,seq,near):
    c=[i for i in range(len(o)-len(seq)+1) if o[i:i+len(seq)]==seq]; return min(c,key=lambda i:abs(i-near)) if c else None
for f in sys.argv[2:]:
    b,t,o=[run('show',h+':'+f).split('\n') for h in (B,T,'HEAD')]; bad=0; shift=0
    for tag,i1,i2,j1,j2 in difflib.SequenceMatcher(None,b,t,autojunk=False).get_opcodes():
        if tag=='equal': continue
        rem,add=b[i1:i2],t[j1:j2]
        if rem:
            k=find(o,rem,i1+shift)
            if k is not None: o[k:k+len(rem)]=add; shift=k-i1+len(add)-len(rem); continue
            # (part of it may be gone already: every line of it that still stands near by goes)
            left=[l for l in rem if l.strip()]; got=0; p=max(0,i1+shift-400)
            sm=difflib.SequenceMatcher(None,o[p:p+800+len(rem)],rem,autojunk=False); m=[x for x in sm.get_matching_blocks() if x.size>=3 or (x.size and any(len(l)>40 for l in rem[x.b:x.b+x.size]))]
            at=None
            for x in reversed(m): del o[p+x.a:p+x.a+x.size]; got+=x.size; at=p+x.a
            if add and at is not None: o[at:at]=add
            print('LOOK' if got<len(left) else 'ok ',f.split('/')[-1],f'theirs {i1+1}-{i2}: {got} of {len(rem)} lines taken out, {len(add)} in{"" if at is not None or not add else " NOT PLACED: "+add[0][:100]}'); continue
        pre=[l for l in b[max(0,i1-3):i1]]; post=b[i1:i1+3]; done=False
        for n in (3,2,1):
            k=find(o,pre[-n:],i1+shift) if len(pre)>=n and any(l.strip() for l in pre[-n:]) else None
            if k is not None: o[k+n:k+n]=add; done=True; break
            k=find(o,post[:n],i1+shift) if any(l.strip() for l in post[:n]) else None
            if k is not None: o[k:k]=add; done=True; break
        if not done: print('LOOK',f.split('/')[-1],'NOT PLACED:',add[0][:120])
    open(f,'w').write('\n'.join(o)); print('laid',f.split('/')[-1])
