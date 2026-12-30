# one.py <tree dir> <test file> <hook name>...: is that file red with each of these hooks dead?
import sys,subprocess; sys.path.insert(0,'/tmp/claude-0/s/814435744300/scratchpad/mut'); from list2 import M
W,f,names=sys.argv[1],sys.argv[2],sys.argv[3:]
for m in M:
    if m[0] in names:
        p=f'{W}/{m[2]}'; s=open(p).read(); assert m[3] in s,m[0]
        try: open(p,'w').write(s.replace(m[3],m[4])); r=subprocess.run(['npx','tsx','--test',f],cwd=W,capture_output=True,text=True)
        finally: open(p,'w').write(s)
        n=[l[7:90] for l in r.stdout.split('\n') if l.startswith('not ok')]; print(m[1],m[0],'->','RED: '+'; '.join(n) if r.returncode else 'STILL GREEN')
