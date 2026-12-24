import subprocess,re
S='SCRATCH'; W=S+'/hp/tree'; R='/home/user/Sloths-Adventure-'
subprocess.run(['cp','-r',f'{R}/src',W])
P=[('nothing let go','src/game/stagePreload.ts',"return releaseSheets([...idleAnimUrls(keep), ...idleSpriteUrls(keep)]);","return 0;"),
('the poses stay','src/game/stagePreload.ts',", ...idleSpriteUrls(keep)]","]"),
('the built keys not looked at','src/game/stagePreload.ts',"new Set([...plan, ...keys]","new Set([...plan]"),
('the plan not looked at','src/game/stagePreload.ts',"new Set([...plan, ...keys]","new Set([...keys]"),
('asked for since it was made not looked at','src/game/creatureAnim.ts'," && askedIn.get(u)?.n !== made",""),
('asking not marked','src/game/creatureAnim.ts',"      asked.n = made;\n      load();","      load();"),
('a retry lets go too','src/game/stagePreload.ts',"  if (cfg.id === animalsOf) return 0;\n",""),
('the engine does not count','src/game/engine.ts',"    stageMade(); //","    //"),
('called before the first frame','src/game/stageReady.ts',"  frame();\n  letAnimalsGo(cfg, keys);\n","  letAnimalsGo(cfg, keys);\n  frame();\n")]
red=0
for n,f,a,b in P:
    s=open(f'{R}/{f}').read(); assert s.count(a)==1,(n,s.count(a)); open(f'{W}/{f}','w').write(s.replace(a,b))
    o=subprocess.run(['npx','tsx','--test','src/game/animalsGo.test.ts'],cwd=W,capture_output=True,text=True,timeout=200).stdout
    bad=re.findall(r'^not ok \d+ - (.{0,14})',o,re.M); red+=bool(bad); print('RED  ' if bad else 'GREEN',n,bad,flush=True); open(f'{W}/{f}','w').write(s)
print(f'{red} of {len(P)} red')
