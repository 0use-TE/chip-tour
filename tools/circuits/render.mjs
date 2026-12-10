/*
 * 把 src/*.jsx 里用 tscircuit 写的电路渲染成静态 SVG，输出到 src/content/circuits/。
 * 网站只加载生成好的 SVG，不打包 tscircuit 本身。
 * 用法：cd tools/circuits && npm i && npm run render
 */
// esbuild 直接用网站自己装的那份
import { build } from '../../node_modules/esbuild/lib/main.js';
import { readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, '../../src/content/circuits');
mkdirSync(outDir, { recursive: true });
// 依赖装在哪：默认就是本目录（npm i），也可以用 TSC_HOME 指到别处
const home = process.env.TSC_HOME || here;
const buildDir = join(home, '.build');
mkdirSync(buildDir, { recursive: true });
// 放一个转发文件在 home 里，让 Node 从 home/node_modules 找包
writeFileSync(join(buildDir, 'deps.mjs'), "export { Circuit } from '@tscircuit/core';\nexport { convertCircuitJsonToSchematicSvg, convertCircuitJsonToPcbSvg } from 'circuit-to-svg';\n");
const { Circuit, convertCircuitJsonToSchematicSvg, convertCircuitJsonToPcbSvg } = await import(pathToFileURL(join(buildDir, 'deps.mjs')).href);

for (const f of readdirSync(join(here, 'src')).filter((n) => n.endsWith('.jsx'))) {
  const name = basename(f, '.jsx');
  const tmp = join(buildDir, `${name}.mjs`);
  await build({ entryPoints: [join(here, 'src', f)], outfile: tmp, bundle: true, format: 'esm', platform: 'node', jsx: 'automatic', packages: 'external', logLevel: 'error' });
  const mod = await import(pathToFileURL(tmp).href + `?t=${Date.now()}`);
  const circuit = new Circuit();
  circuit.add(mod.default());
  await circuit.renderUntilSettled();
  const json = circuit.getCircuitJson();
  const errs = json.filter((e) => /error/.test(e.type));
  errs.forEach((e) => console.warn(`[${name}] ${e.type}: ${e.message}`));
  // 电路文件可以导出 size = { sch: [宽, 高], pcb: [宽, 高] }，让图按内容比例填满
  const size = { sch: [1200, 600], pcb: [800, 600], ...(mod.size || {}) };
  writeFileSync(join(outDir, `${name}.sch.svg`), convertCircuitJsonToSchematicSvg(json, { width: size.sch[0], height: size.sch[1] }));
  writeFileSync(join(outDir, `${name}.pcb.svg`), convertCircuitJsonToPcbSvg(json, { width: size.pcb[0], height: size.pcb[1] }));
  writeFileSync(join(buildDir, `${name}.json`), JSON.stringify(json, null, 1));
  console.log(`${name}: ${json.length} 个元素，${errs.length} 个错误`);
}
