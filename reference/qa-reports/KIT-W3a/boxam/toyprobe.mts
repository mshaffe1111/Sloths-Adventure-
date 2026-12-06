import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
const { rollByNumber } = await import('/home/user/Sloths-Adventure-/tools/engine/byNumber.ts'); rollByNumber('3-1');
const { LISTED } = await import('/home/user/Sloths-Adventure-/src/game/gen2/listed.ts');
const { W3_DOWN } = await import('/home/user/Sloths-Adventure-/src/game/gen2/worlds/w3.ts');
const { RealPlay, levelConfig } = await import('/home/user/Sloths-Adventure-/src/game/realPlay.ts');
const real = LISTED['3-1'];
const drops = W3_DOWN.find((s: any) => s.pieces.some((p: any) => p.key === 'c' && p.place.kind === 'jump'))!;
const shelf = { key: 'thorns', shape: 'branch', w: [140, 160], place: { kind: 'over', on: 'c', at: [-0.95, -0.9], dy: [170, 190], hurt: true } };
const toy = { ...drops, id: 'w3-shelf-toy', maxPerStage: 1, pieces: [...drops.pieces, shelf] };
LISTED['3-1'] = { ...real, kit: () => { const k = real.kit(); return { ...k, manifest: { ...k.manifest, sections: [...k.manifest.sections, toy] } }; } } as any;
for (const seed of [1, 2, 3, 4, 7]) {
  const s: any = new RealPlay('3-1', seed, { ...levelConfig('3-1'), unlocked: true });
  const secs = s.stage.gen2.sections.map((q: any) => q.template);
  const hurt = s.platforms.filter((q: any) => q.pit === 'hurt').map((q: any) => `${Math.round(q.x)}+${Math.round(q.width)}@${Math.round(q.y)}`);
  console.log(`TOY normal ${seed}: toy laid ${secs.includes('w3-shelf-toy')} (drops brick ${drops.id} laid ${secs.filter((t: string) => t === drops.id).length}); hurt pieces ${hurt.length}: ${hurt.join(' ')}; heartFalls ${(s.stage.heartFalls ?? []).length}`);
}
process.exit(0);
