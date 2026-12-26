# ENG-ZOOMFLUSH: the three longest main-thread tasks in a Chrome trace (zf.mjs TRACE=) and every event over 2 ms inside each. python3 longtask.py <trace.json>
import json,sys,collections
d=json.load(open(sys.argv[1])); ev=d['traceEvents'] if isinstance(d,dict) else d
names={}
for e in ev:
  if e.get('ph')=='M' and e.get('name')=='thread_name': names[(e['pid'],e['tid'])]=e['args']['name']
# longest X events on renderer main thread
X=[e for e in ev if e.get('ph')=='X' and 'dur' in e]
main=[e for e in X if names.get((e['pid'],e['tid']),'')=='CrRendererMain']
top=sorted([e for e in main if e['name'] in ('RunTask','ThreadControllerImpl::RunTask')],key=lambda e:-e['dur'])[:3]
for t in top:
  print('TASK',t['ts'],t['dur']/1000)
  t0,t1=t['ts'],t['ts']+t['dur']
  inside=[e for e in X if e['ts']>=t0 and e['ts']<=t1 and e['dur']>2000]
  for e in sorted(inside,key=lambda e:e['ts']): print('  %8.1f %7.1f %-20s %s %s'%((e['ts']-t0)/1000,e['dur']/1000,names.get((e['pid'],e['tid']),e['tid'])[:20],e['name'],json.dumps(e.get('args',{}))[:150]))
