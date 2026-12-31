import re
def rx(f,a,b):
    s=open(f).read(); s2,n=re.subn(a,lambda m:b,s,flags=re.S); print('' if n else 'LOOK ',f.split('/')[-1],n); open(f,'w').write(s2)
rx('src/game/bossFair.test.ts',r"for \(const id of \[[^\]]*\]\) \{\n  for \(const \[view","for (const id of ['1-10']) {\n  for (const [view")
rx('src/game/bossBot.ts',r"(?:\n/\*\*)?\n *export const TACTICS: Record<string, Tactic> = \{[^}]*\};","\nexport const TACTICS: Record<string, Tactic> = { '1-10': venomTactic };")
