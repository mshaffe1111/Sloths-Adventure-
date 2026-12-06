// probe: roll 22 Normal on the dark toy draft, the pieces and vines near the walled catch (x 400-1100, y 8250-8700)
const R = '/home/user/Sloths-Adventure-/';
const { onDarkToy } = await import(R + 'src/game/gen2/darkHarness.ts');
const { readyDraft } = await import(R + 'src/game/gen2/darkHarness.ts').catch(() => ({} as any));
await onDarkToy(async () => {
  const { generateAllLevels } = await import(R + 'src/game/worldsData.ts');
  const { generateStage, setLayoutVariant } = await import(R + 'src/game/stageGenerator.ts');
  setLayoutVariant(22);
  const st: any = generateStage({ ...generateAllLevels().find((c: any) => c.id === '3-1' && !c.secret)!, unlocked: true } as any, 'normal');
  setLayoutVariant(null);
  for (const q of st.platforms) if (q.y > 8250 && q.y < 8700 && q.x + q.width > 400 && q.x < 1100) console.log('P', q.id, q.type, q.x, q.x + q.width, q.y, q.height ?? '');
  for (const v of st.vines) if (v.bottomY > 8250 && v.topY < 8700 && v.x > 400 && v.x < 1100) console.log('V', v.id, v.vineType, v.x, v.topY, v.bottomY);
});
