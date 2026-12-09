// 冒烟测试：不用浏览器，借 Vite 把源码加载进 Node，然后
// 1）把每篇课程的插图、每张芯片卡片都渲染一遍，抓"某个组件没定义"这类会让整站白屏的错误；
// 2）检查课程数据格式（标题、测验答案下标等）；
// 3）检查站内所有链接都指向真实存在的页面。
// 用法：npm test
import { createServer } from 'vite';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const load = (p) => vite.ssrLoadModule(p);
const errors = [];
const fail = (msg) => errors.push(msg);

try {
  // 第三方库直接用 Node 加载（源码里的 import 也会被 Vite 交给 Node，所以是同一份 React）
  const React = (await import('react')).default;
  const { renderToString } = await import('react-dom/server');
  const { MemoryRouter } = await import('react-router-dom');
  React.useLayoutEffect = React.useEffect; // 服务端渲染下 useLayoutEffect 只会刷警告，换成 useEffect 让输出干净
  const { LESSONS } = await load('/src/content/lessons/index.js');
  const { TRACKS, ALL_DEEP, REDIRECTS, PART_LINKS } = await load('/src/content/tracks.js');
  const { TERMS } = await load('/src/content/glossary.js');
  const { CHIPS } = await load('/src/content/chips/index.js');
  const { BUCKS } = await load('/src/content/lessons/power.jsx');
  const { DS, ChipCard } = await load('/src/content/lessons/buckds.jsx');
  const { ICS, IcCard } = await load('/src/content/lessons/chips.jsx');

  const render = (name, el) => {
    try { renderToString(React.createElement(MemoryRouter, null, el)); } catch (e) { fail(`${name} 渲染出错：${e.message}`); }
  };

  // 1. 课程
  for (const [path, L] of Object.entries(LESSONS)) {
    for (const k of ['no', 'kicker', 'title', 'one', 'Fig']) if (!L[k]) fail(`${path} 缺少 ${k}`);
    (L.quiz || []).forEach((q, i) => {
      if (!(q.ok >= 0 && q.ok < q.a.length)) fail(`${path} 第 ${i + 1} 题的正确答案下标 ${q.ok} 超出范围`);
    });
    (L.chips || []).forEach((c) => { if (!ICS[c]) fail(`${path} 引用了不存在的芯片卡片 ${c}`); });
    if (L.Fig) render(path, React.createElement(L.Fig));
  }

  // 1b. 芯片进阶页"分区和 OTA"：三颗芯片各渲染一遍；模拟器的每种方案随机点 300 下，不能出错、不能卡在没按钮的状态
  const { otaLesson, SCHEMES } = await load('/src/content/ota.jsx');
  for (const c of ['esp32', 'stm32', 'py32']) {
    const L = otaLesson(c);
    L.quiz.forEach((q, i) => { if (!(q.ok >= 0 && q.ok < q.a.length)) fail(`OTA 页第 ${i + 1} 题的正确答案下标超出范围`); });
    render(`/chip/${c}/ota`, React.createElement(L.Fig));
  }
  for (const [k, S] of Object.entries(SCHEMES)) {
    let s = S.init();
    for (let i = 0; i < 300; i++) {
      const acts = S.actions(s);
      if (!acts) { fail(`OTA 模拟器 ${k} 进入了未知状态 ${s.phase}`); break; }
      if (!acts.length) { s = S.init(); continue; }
      try { s = S.act(s, acts[Math.floor(Math.random() * acts.length)][0], []); } catch (e) { fail(`OTA 模拟器 ${k} 出错：${e.message}`); break; }
    }
  }

  // 2. 芯片卡片
  for (const b of BUCKS) {
    if (!DS[b.n]) fail(`降压芯片 ${b.n} 没有引脚卡片`);
    else render(`降压卡片 ${b.n}`, React.createElement(ChipCard, { n: b.n }));
  }
  for (const n of Object.keys(ICS)) {
    const d = ICS[n];
    const nums = new Set(d.pins.map((p) => p[0]));
    [...d.wire.L, ...d.wire.R].forEach(([p]) => { if (!nums.has(p)) fail(`${n} 接线图引用了不存在的 ${p} 脚`); });
    render(`芯片卡片 ${n}`, React.createElement(IcCard, { n }));
  }

  // 3. 链接
  const routes = new Set(['/', '/glossary', '/chip/compare', ...Object.keys(CHIPS).map((c) => `/chip/${c}`), ...ALL_DEEP.map((d) => d.to), ...Object.keys(REDIRECTS), ...TRACKS.filter((t) => t.id !== 'chip').map((t) => `/${t.id}`), ...Object.keys(LESSONS)]);
  const check = (where, to) => { if (to && !routes.has(to.split('#')[0])) fail(`${where} 链接到不存在的页面 ${to}`); };
  TRACKS.forEach((t) => [...t.items, ...(t.deep || [])].forEach((i) => check(`栏目 ${t.id}`, i.to)));
  TERMS.forEach((t) => check(`术语 ${t.t}`, t.to));
  Object.entries(PART_LINKS).forEach(([k, v]) => check(`3D 零件 ${k}`, v.to));
  // 源码里写死的站内路径（nav('/x/y')、to: '/x/y'、[['/x/y', …]]）
  const prefixes = TRACKS.map((t) => t.id).join('|');
  const re = new RegExp(`['"\`](/(?:${prefixes})/[a-z0-9-]+(?:/[a-z0-9-]+)?)['"\`]`, 'g');
  const walk = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : /\.(jsx?|mjs)$/.test(f) ? [p] : []; });
  for (const file of walk('src')) {
    for (const m of readFileSync(file, 'utf8').matchAll(re)) check(file, m[1]);
  }

  console.log(`课程 ${Object.keys(LESSONS).length} 篇、降压卡片 ${BUCKS.length} 张、芯片卡片 ${Object.keys(ICS).length} 张、页面 ${routes.size} 个，都检查过了。`);
} catch (e) {
  fail(`加载出错：${e.stack || e.message}`);
} finally {
  await vite.close();
}

if (errors.length) {
  console.error(`\n发现 ${errors.length} 个问题：`);
  errors.forEach((e) => console.error(` - ${e}`));
  process.exit(1);
}
console.log('冒烟测试通过。');
