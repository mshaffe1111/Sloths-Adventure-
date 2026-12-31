# take.py ours|theirs|union file...: the unmerged file again from its stages, each hunk whole from one side (union: ours then theirs)
import subprocess,sys,tempfile,re
w=sys.argv[1]
for f in sys.argv[2:]:
    if ' 2\t' not in subprocess.check_output(['git','ls-files','-u','--',f],text=True): print('no clash',f); continue
    p=[]
    for n in (2,1,3):
        t=tempfile.NamedTemporaryFile('w',delete=False); t.write(subprocess.check_output(['git','show',f':{n}:{f}'],text=True)); t.close(); p.append(t.name)
    s=subprocess.run(['git','merge-file','-p','--'+w,*p],capture_output=True,text=True).stdout; __import__('os').makedirs(__import__('os').path.dirname(f),exist_ok=True); open(f,'w').write(s); print(w,f)
