# addlines.py <file>: an open spot where the other side only ADDED whole lines: ours, then those lines. Anything else stays open.
import sys,re,difflib
for p in sys.argv[1:]:
    s=open(p).read(); n=0
    def f(m):
        global n
        o,b,t=(m.group(i).splitlines(True) for i in (1,2,3)); sm=difflib.SequenceMatcher(None,b,t,False)
        if any(k in('replace','delete') for k,*_ in sm.get_opcodes()): return m.group(0)
        add=[l for k,_,_,j,j2 in sm.get_opcodes() if k=='insert' for l in t[j:j2]]; n+=1
        print(p,'added:',''.join(add)[:300].rstrip()); return ''.join(o)+''.join(l for l in add if l not in o)
    s=re.sub(r"<<<<<<< [^\n]*\n(.*?)\|\|\|\|\|\|\| [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n",f,s,flags=re.S); open(p,'w').write(s)
