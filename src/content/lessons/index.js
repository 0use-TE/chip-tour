import logic1 from './logic1.jsx';
import logic2 from './logic2.jsx';
import mcu from './mcu.jsx';
import circuit from './circuit.jsx';
import power from './power.jsx';
import bus from './bus.jsx';
import parts from './parts.jsx';
import pcb from './pcb.jsx';
import debug from './debug.jsx';
import ai from './ai.jsx';
import project from './project.jsx';
import { EXTRA as EXTRA0 } from './extra.jsx';
import { CLOCK } from './clock.jsx';
import { PIN } from './pin.jsx';
import { PULL } from './pull.jsx';
import { SELECT } from './select.jsx';
import { STOCK } from './stock.jsx';
import { MOSPICK } from './mospick.jsx';
import { RUN } from './run.jsx';
import { SCOPE } from './scope.jsx';

const EXTRA = [PIN, ...EXTRA0, CLOCK, PULL, ...SELECT, ...MOSPICK, ...STOCK, ...RUN, ...SCOPE];

// 所有课程：路径 → 内容。顺序就是"上一篇 / 下一篇"的顺序。
const BASE = { ...logic1, ...logic2, ...mcu, ...circuit, ...power, ...bus, ...parts, ...pcb, ...debug, ...ai, ...project };
// 补充课程按 after 插到指定课程后面
export const LESSONS = {};
for (const [k, v] of Object.entries(BASE)) {
  LESSONS[k] = v;
  EXTRA.filter((e) => e.after === k).forEach(({ after, path, ...rest }) => { LESSONS[path] = rest; });
}
