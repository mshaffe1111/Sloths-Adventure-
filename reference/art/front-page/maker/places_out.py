"""places_out.py (ART-W6): group/places.json out of compose.py, the program that puts the picture together"""
import json,os,shutil
import compose as C
J=C.J; g='/home/user/Sloths-Adventure-/reference/art/front-page/group/'; out={'note':'back to front; x = middle, y = foot, h = height, in the group units of layout.ts (up: foot line 606, middle 206; side: 390 and 245). ground true: goes with the ground (its size gs, its middle), not with the group.','up':[],'side':[]}
for way in('up','side'):
    for n in C.UP:
        m='hill-'+way if n=='hill-up' else n+'-side' if(n in('drake','croc') and way=='side') else n
        j=J['g-'+m]; x,y,h=C.side(n) if way=='side' and n!='hill-up' else (j['x'],j['y'],j['h'])
        if n=='general': x,y=x+C.GEN[way][0],y+C.GEN[way][1]
        r={'pic':'g-'+m,'x':round(x,1),'y':round(y,1),'h':round(h,1)}
        if n in C.WHO: r['from']=f'{C.WHO[n]}-10'
        if n=='sentry': r['from']='7-5'
        if n in C.END: r['from']='10-10'
        if n in('bud','general'): r['till']='10-10'
        if n in('golem','drake'): r['before']='g-'+m+'-far'
        if n=='pair': r['other']=['g-pair-blink','g-pair-blink2']
        if n in('hill-up','general'): r['ground']=True
        out[way].append(r)
json.dump(out,open(g+'places.json','w'),indent=1); [shutil.copy('group/'+f,g) for f in os.listdir('group') if f.endswith('.webp')]
need={f for w in('up','side') for r in out[w] for f in [r['pic'],r.get('before')]+r.get('other',[]) if f}; print('missing',[f for f in need if not os.path.exists(g+f+'.webp')])
