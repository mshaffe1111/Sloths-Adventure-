/**
 * ENG-WATCH3: every place the source adds half (or all) of an ANIMAL's width to its x, found by TYPE (the TypeScript checker), not by the
 * variable's name: `a.x + <anything with a.width>` where a is an Enemy, a GuideEnemy or a lesson's / the watch's view of one.
 *   npx tsx reference/qa-reports/ENG-WATCH3/tools/foeMidScan.mts
 */
// (the repo's own typescript 7 has no compiler API: TS_LIB names an older one, here the container's)
import { createRequire } from 'node:module';
import path from 'node:path';
const ts = createRequire(import.meta.url)(process.env.TS_LIB ?? '/opt/node-tools/node_modules/typescript/lib/typescript.js');
const root = process.cwd();
const cfg = ts.parseJsonConfigFileContent(ts.readConfigFile(path.join(root, 'tsconfig.json'), ts.sys.readFile).config, ts.sys, root);
const prog = ts.createProgram(cfg.fileNames, { ...cfg.options, noEmit: true });
const ck = prog.getTypeChecker();
const isFoe = (n) => {
  const t = ck.getNonNullableType(ck.getTypeAtLocation(n));
  const names = [t, ...(t.isUnion() ? t.types : [])].map((q) => q.aliasSymbol?.name ?? q.symbol?.name ?? '');
  // (an animal by its name, or by its shape: it can be defeated and has a kind)
  return names.some((q) => /Enemy|Foe|BossState/.test(q)) || (!!t.getProperty('defeated') && !!t.getProperty('x'));
};
let n = 0, files = 0, reads = 0;
for (const sf of prog.getSourceFiles()) {
  if (sf.isDeclarationFile || sf.fileName.includes('node_modules')) continue;
  files++;
  const visit = (q) => {
    if (ts.isPropertyAccessExpression(q) && q.name.text === 'x' && isFoe(q.expression)) reads++;
    if (ts.isBinaryExpression(q) && (q.operatorToken.kind === ts.SyntaxKind.PlusToken || q.operatorToken.kind === ts.SyntaxKind.MinusToken) && ts.isPropertyAccessExpression(q.left) && q.left.name.text === 'x') {
      const who = q.left.expression.getText();
      if (q.right.getText().includes(`${who}.width`) && isFoe(q.left.expression)) {
        const p = sf.getLineAndCharacterOfPosition(q.getStart());
        console.log(`${path.relative(root, sf.fileName)}:${p.line + 1}  ${q.getText()}   (${ck.typeToString(ck.getTypeAtLocation(q.left.expression)).slice(0, 40)})`);
        n++;
      }
    }
    ts.forEachChild(q, visit);
  };
  visit(sf);
}
console.log(`foeMidScan: ${files} files, ${reads} reads of an animal's x, ${n} of them add or take its width`);
