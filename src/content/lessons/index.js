import circuit from './circuit.jsx';
import pcb from './pcb.jsx';
import debug from './debug.jsx';
import ai from './ai.jsx';

// 所有课程：路径 → 内容。顺序就是"上一篇 / 下一篇"的顺序。
export const LESSONS = { ...circuit, ...pcb, ...debug, ...ai };
