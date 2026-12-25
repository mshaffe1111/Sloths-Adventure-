import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
import { chairToy } from '/home/user/Sloths-Adventure-/src/game/direct/chairsToy.ts';
const F = 1000;
for (const H of [135, 150]) for (const thin of [30, 60, 100]) {
  const lay = (_: any): any => ({ width: 1300, height: 1300, spawn: { x: 300, floor: F }, exit: { x: 1250, floor: F }, gray: true, beats: [{ name: 't', x0: 0, x1: 1300, floors: [{ x0: 0, x1: 1300, y: F, style: 'moss_stone' }, { x0: 380, x1: 900, y: F - H, thin, style: 'moss_stone' }] }] });
  const s: any = chairToy('7-82', lay, 'normal'); s.stand(600, F); for (let i = 0; i < 20; i++) s.frame({});
  let top = 9e9; s.frame({ press: true, jump: true }); for (let i = 1; i < 60; i++) { s.frame({ press: i === 9, jump: true }); top = Math.min(top, s.p.y); }
  console.log('unbroken floor', H, 'up,', thin, 'thick: two hops under it rise', Math.round(F - top), 'and he ends', Math.round(F - s.p.y), 'up');
}
