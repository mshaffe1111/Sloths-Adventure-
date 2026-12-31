import re
f='src/game/bossDefs.ts'; s=open(f).read(); s,n=re.subn(r"\n\};\n\n\};\n\n// ─+ 5\. Tar",lambda m:"\n};\n\n"+m.group(0)[m.group(0).index('// ─'):],s); print('bossDefs',n); open(f,'w').write(s)
f='src/game/lairArt.ts'; s=open(f).read(); s=s.replace("export type LairKind =  | 'queen'","export type LairKind = 'queen'").replace("  return || kind === 'queen'","  return kind === 'queen'"); s,n=re.subn(r"\{\n(?:  \n)+  else if \(kind","{\n  if (kind",s); print('lairArt',n); open(f,'w').write(s)
f='src/game/bossDefs.ts'; s=open(f).read(); s,n=re.subn(r'BOSS_DEFS\[world\] \?\? \w+;','BOSS_DEFS[world] ?? GENERAL; // (World 10\'s is the one fight that stays)',s); assert n==1; open(f,'w').write(s)
f='src/game/giantBoss.test.ts'; s=open(f).read(); i=s.index("test('a lair that owns its scene is never drawn on top of the world backdrop'"); j=s.index("\n});\n",s.index("test('every giant lair owns its scene'"))+5
m=re.search(r'const giants = (\[[^\]]*\])',s).group(1)
s=s[:i]+"test('every lair owns its scene: it is never drawn on top of the world backdrop', () => {\n  for (const w of "+m+") { const lair = bossDefFor(w).lair; assert.ok(lair && lairOwnsScene(lair), `${w}: ${lair}`); }\n});\n"+s[j:]; open(f,'w').write(s)
