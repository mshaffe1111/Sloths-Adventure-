// tries every small wall of some shapes and lists what each is like (how SCOUT-W7 chose the three)
import { read, solve, hand } from './wall.mjs';
const shapes={p6:['..o..','.o.o.','o.o.o'],w5:['.o.o.','o.o.o'],w7:['.o.o.','o.o.o','.o.o.'],w8:['o.o.o','.o.o.','o.o.o'],w9:['..o..','.o.o.','o.o.o','.o.o.','..o..'],w10:['...o...','..o.o..','.o.o.o.','o.o.o.o'],t9:['.o.o.o','o.o.o.','.o.o.o']};
for(const [n,rows] of Object.entries(shapes)){const cells=[];rows.forEach((l,r)=>[...l].forEach((c,i)=>c==='o'&&cells.push([r,i])));
 for(const s of cells)for(const b of cells){if(s===b)continue;const g=rows.map(l=>[...l]);g[s[0]][s[1]]='S';g[b[0]][b[1]]='B';const t=g.map(l=>l.join('')).join('\n');const w=read(t),a=solve(w),no=solve(w,{enters:2,every:2,cold:3,jumpOn:false,wait:true,flips:true});const h=hand(w,{looks:1},undefined,600),j=hand(w,{looks:1,jumps:1},undefined,600),r=hand(w,{},undefined,600);
 console.log([n,t.replace(/\n/g,'/'),a.best,a.ways,'stuck',a.stuck,'cornered',a.cornered,'nojump',no.best,'hands',[r,h,j].map(q=>Math.round(q.won*100)+'/'+Math.round(q.caught*100)).join(' ')].join(' | '))}}
