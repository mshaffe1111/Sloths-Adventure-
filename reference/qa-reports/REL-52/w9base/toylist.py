# toylist.py: the fossil sheet (and the leaves he wears) on the toy pages of 9-1 and 9-2: they stand in World 9's rock there too since the join (REL-52, 12-29)
p='tools/testlink/vite.testlink.config.ts'; s=open(p).read()
for a,b in ((r"w91p: /\/src\/assets\/(w9\/w9-(ground|pepper|",r"w91p: /\/src\/assets\/(w9\/w9-(fossil|ground|pepper|"),(r"w92p: /\/src\/assets\/(w9\/w9-rise|",r"w92p: /\/src\/assets\/(w9\/w9-(fossil|rise)|flora\/leaves-atlas|")):
    assert s.count(a)==1,(a,s.count(a)); s=s.replace(a,b)
a=r"w9\/w9-(fossil|ground|pepper|sleeper|pool)|"; assert s.count(a)==1; s=s.replace(a,a+r"flora\/leaves-atlas|"); open(p,'w').write(s)
