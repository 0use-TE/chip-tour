import mcu from './mcu.jsx';
import circuit from './circuit.jsx';
import power from './power.jsx';
import bus from './bus.jsx';
import parts from './parts.jsx';
import pcb from './pcb.jsx';
import debug from './debug.jsx';
import ai from './ai.jsx';
import project from './project.jsx';

// 所有课程：路径 → 内容。顺序就是"上一篇 / 下一篇"的顺序。
export const LESSONS = { ...mcu, ...circuit, ...power, ...bus, ...parts, ...pcb, ...debug, ...ai, ...project };
