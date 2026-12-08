import React from 'react';
import { C, T, Gnd } from '../../lessons/kit.jsx';

/*
 * 降压芯片的引脚和典型应用电路。
 * 全部照官方数据手册（或厂商应用笔记）的引脚表、典型应用电路和设计示例重画，
 * 每颗都注明出处；图是我们自己画的，不是手册截图。
 * 手册没写的值不填，用文字说明（比如"RC 补偿"）。
 */

const TI = (p) => `https://www.ti.com/lit/ds/symlink/${p}.pdf`;
const MPS = (p) => `https://www.monolithicpower.com/en/${p}.html`;

// role: vin 输入 / sw 开关节点 / gnd 地 / fb 反馈 / en 使能 / bst 自举 / cfg 补偿、软启动、频率等 / nc 空脚
export const DS = {
  LM2596: {
    pkg: 'to263', pkgName: 'TO-263-5（另有 TO-220-5）',
    pins: [
      [1, 'VIN', 'vin', '电源输入，旁边要放输入电容'],
      [2, 'OUTPUT', 'sw', '内部开关的输出，接电感和续流二极管；这段铜皮尽量小'],
      [3, 'GND', 'gnd', '地'],
      [4, 'FEEDBACK', 'fb', '反馈：固定电压版直接接输出，可调版接分压电阻'],
      [5, 'ON/OFF', 'en', '高于约 1.3V 关断；接地或悬空 = 工作（注意是低电平开启）'],
    ],
    ckt: {
      title: 'LM2596-5.0 固定 5V 版：12V → 5V / 3A',
      vin: '12V', vout: '5V',
      cin: ['470µF', '470µF / 50V 铝电解'], cout: ['220µF', '220µF / 25V 低 ESR 铝电解'],
      l: ['33µH', '33µH，饱和电流 > 3A'], d: ['1N5825', '1N5825，5A / 40V 肖特基'],
      fb: 'direct', en: 'ON/OFF 接 GND',
    },
    vref: '可调版 Vout = 1.23V × (1 + R2 / R1)，R1 取 240Ω~1.5kΩ（接在 FB 和 GND 之间）',
    src: '手册 9.2.1 固定输出典型应用（电感取 9.2.1.2.2 选型示例的 33µH）；引脚见表 6-1',
    url: TI('lm2596'),
  },
  XL1509: {
    pkg: 'so8', pkgName: 'SOP-8',
    pins: [
      [1, 'VIN', 'vin', '电源输入 4.5V~40V'],
      [2, 'OUTPUT', 'sw', '开关输出（SW），接电感和续流二极管'],
      [3, 'FEEDBACK', 'fb', '反馈，阈值 1.23V；固定版接输出'],
      [4, 'ON/OFF', 'en', '拉低工作、拉高关断；悬空默认是低（工作）'],
      [5, 'GND', 'gnd', '地（5~8 脚都是地，也是散热通道）'],
      [6, 'GND', 'gnd', ''], [7, 'GND', 'gnd', ''], [8, 'GND', 'gnd', ''],
    ],
    ckt: {
      title: 'XL1509-5.0 固定 5V 版：12V → 5V',
      vin: '12V', vout: '5V',
      cin: ['180µF', '180µF / 35V 电解 + 1µF 陶瓷（就近放在 1 脚和 5~8 脚）'], cout: ['470µF', '470µF / 35V 电解'],
      l: ['68µH', '68µH / 3A'], d: ['1N5820', '1N5820 肖特基'],
      fb: 'direct', en: 'ON/OFF 接 GND',
    },
    vref: 'ADJ 版 VFB = 1.23V，R1 取 1kΩ 左右；输出高于约 10V 时要加前馈电容 CFF',
    src: '手册 Figure 4 典型应用电路（12V→5V）、表 1 引脚说明',
    url: 'https://www.lcsc.com/product-detail/DC-DC-Converters_XLSEMI-XL1509-5-0E1_C61063.html',
    urlName: '立创商城（含手册）',
  },
  TPS5430: {
    pkg: 'so8', pad: 'DAP', pkgName: 'HSOIC-8（DDA，带散热焊盘）',
    pins: [
      [1, 'BOOT', 'bst', '自举：接 0.01µF 低 ESR 电容到 PH'],
      [2, 'NC', 'nc', '内部不连接'],
      [3, 'NC', 'nc', '内部不连接'],
      [4, 'VSENSE', 'fb', '反馈，接输出分压'],
      [5, 'ENA', 'en', '低于 0.5V 停止，高于 1.3V 工作；可悬空（内部上拉），不要接电阻到地'],
      [6, 'GND', 'gnd', '地，必须连到底部散热焊盘'],
      [7, 'VIN', 'vin', '输入，陶瓷电容要贴着 VIN 和 GND 放（1mm 以内）'],
      [8, 'PH', 'sw', '开关节点，接电感和续流二极管'],
    ],
    ckt: {
      title: '10.8~19.8V → 5V / 3A，500kHz 固定频率',
      vin: '12V', vout: '5V',
      cin: ['10µF', '10µF X5R/X7R 陶瓷'], cout: ['220µF', '220µF'],
      l: ['15µH', '15µH'], d: ['B340A', 'B340A 肖特基'], bst: ['0.01µF', '0.01µF'],
      fb: { top: ['R1', '10k'], bot: ['R2', '3.24k'] }, en: 'ENA 悬空 = 工作',
    },
    vref: 'Vout = 1.221V × (1 + R1 / R2)',
    src: '手册 7.2.1「12V Input to 5.0V Output」图 7-1；引脚见表 4-1',
    url: TI('tps5430'),
  },
  TPS54360: {
    pkg: 'so8', pad: 'PowerPAD', pkgName: 'HSOIC-8（DDA，PowerPAD）',
    pins: [
      [1, 'BOOT', 'bst', '自举：BOOT 和 SW 之间接 0.1µF'],
      [2, 'VIN', 'vin', '输入 4.5V~60V'],
      [3, 'EN', 'en', '低于 1.2V 关断，悬空工作；可接两个电阻设定欠压锁定'],
      [4, 'RT/CLK', 'cfg', '接电阻到地设开关频率，也可以接外部时钟同步'],
      [5, 'FB', 'fb', '误差放大器反相输入，接输出分压'],
      [6, 'COMP', 'cfg', '误差放大器输出，接频率补偿网络'],
      [7, 'GND', 'gnd', '地'],
      [8, 'SW', 'sw', '开关节点'],
    ],
    ckt: {
      title: '8.5~60V（典型 12V）→ 5V / 3.5A，600kHz',
      vin: '12V', vout: '5V',
      cin: ['2×2.2µF', '2 × 2.2µF / 100V 陶瓷'], cout: ['2×47µF', '2 × 47µF / 10V 陶瓷'],
      l: ['8.2µH', '8.2µH'], d: ['B560C', 'B560C-13-F 肖特基'], bst: ['0.1µF', '0.1µF'],
      fb: { top: ['R5', '53.6k'], bot: ['R6', '10.2k'] }, en: 'EN：523k / 84.5k 分压（8V 启动）',
      extra: [['RT', '162k'], ['COMP', '13k+6.8nF']],
      more: ['RT/CLK → 162kΩ 到地，设 600kHz', 'COMP → 13kΩ 串 6800pF 到地，再并 39pF'],
    },
    vref: 'Vout = 0.8V × (1 + R5 / R6)',
    src: '手册 8.2「5 V Output TPS54360 Design Example」各小节选值；引脚见 Pin Functions 表',
    url: TI('tps54360'),
  },
  LMR16006: {
    pkg: 'sot6', pkgName: 'SOT-23-6（DDC）',
    pins: [
      [1, 'CB', 'bst', '自举：CB 和 SW 之间接 Cboot'],
      [2, 'GND', 'gnd', '地'],
      [3, 'FB', 'fb', '反馈，Vout = VFB × (1 + R1/R2)'],
      [4, 'SHDN', 'en', '拉低（< 1.25V）关断，悬空工作；可用两个电阻设欠压'],
      [5, 'VIN', 'vin', '输入 4V~60V'],
      [6, 'SW', 'sw', '开关节点，接电感、二极管和 Cboot'],
    ],
    ckt: {
      title: '9~16V（典型 12V）→ 5V / 0.6A，X 版 0.7MHz',
      vin: '12V', vout: '5V',
      cin: ['2.2µF', '2.2µF / 50V 陶瓷'], cout: ['10µF', '10µF 陶瓷'],
      l: ['22µH', '22µH，额定约 1.6A'], d: ['肖特基', '0.5A~1A 肖特基，耐压比最高输入高 25%'], bst: ['0.1µF', '0.1µF，≥10V X7R/X5R'],
      fb: { top: ['R1', '54.9k'], bot: ['R2', '10k'] }, en: 'SHDN 悬空 = 工作',
    },
    vref: 'Vout = 0.765V × (1 + R1 / R2)',
    src: '手册 9.2 设计示例（表 1）和表 2 推荐分压值；引脚见 Pin Functions',
    url: TI('lmr16006'),
  },
  MP2451: {
    pkg: 'sot6', pkgName: 'SOT23-6 / TSOT23-6',
    pins: [
      [1, 'BST', 'bst', '自举：BST 和 SW 之间接电容'],
      [2, 'GND', 'gnd', '地，尽量靠近输出电容'],
      [3, 'FB', 'fb', '反馈，和内部 0.8V 基准比较'],
      [4, 'EN', 'en', '高于阈值工作；悬空 = 关断！一定要拉高'],
      [5, 'VIN', 'vin', '输入 3.3V~36V，就近放去耦电容'],
      [6, 'SW', 'sw', '开关节点，要就近接低压降肖特基到地'],
    ],
    ckt: {
      title: '12V → 5V / 0.6A，2MHz',
      vin: '12V', vout: '5V',
      cin: ['4.7µF', '4.7µF'], cout: ['10µF', '10µF'],
      l: ['3.3µH', '3.3µH'], d: ['肖特基', '低压降肖特基'], bst: ['100nF', '100nF'],
      fb: { top: ['R1', '124k'], bot: ['R2', '23.7k'], ff: '33pF' }, en: 'EN 接 VIN（悬空不工作）',
    },
    vref: 'Vout = 0.8V × (1 + R1 / R2)，R1 推荐 124kΩ；R1 上并 33pF',
    src: '手册首页典型应用、表 1 分压值；L / C 取典型特性的测试条件（VIN=12V）',
    url: MPS('mp2451'),
  },
  'AP63203 / AP63205': {
    pkg: 'sot6', pkgName: 'TSOT26',
    pins: [
      [1, 'FB', 'fb', '反馈；固定输出版直接接输出'],
      [2, 'EN', 'en', '拉高工作、拉低关断；接 VIN 或悬空 = 自动启动（阈值 1.18V）'],
      [3, 'VIN', 'vin', '输入 3.8V~32V'],
      [4, 'GND', 'gnd', '功率地'],
      [5, 'SW', 'sw', '开关节点，接电感'],
      [6, 'BST', 'bst', '自举：SW 和 BST 之间接 100nF'],
    ],
    ckt: {
      title: 'AP63205 固定 5V 版（AP63203 是 3.3V 版，接法相同）',
      vin: '3.8~32V', vout: '5V',
      cin: ['10µF', '10µF'], cout: ['2×22µF', '2 × 22µF'],
      l: ['4.7µH', '4.7µH'], bst: ['100nF', '100nF'],
      fb: 'direct', en: 'EN 接 VIN',
    },
    vref: '固定输出：AP63203 = 3.3V，AP63205 = 5V；同系列 AP63200/01 是可调版（0.8V 基准）',
    src: '手册 Figure 1 / Figure 21 典型应用、Pin Descriptions',
    url: 'https://www.diodes.com/assets/Datasheets/AP63200-AP63201-AP63203-AP63205.pdf',
  },
  MP1584: {
    pkg: 'so8', pad: '散热焊盘', pkgName: 'SOIC-8E（带散热焊盘）',
    nrnd: 'MPS 已标注「不推荐用于新设计」，官方建议改看 MP2338',
    pins: [
      [1, 'SW', 'sw', '开关节点，要就近接低压降肖特基到地'],
      [2, 'EN', 'en', '高于阈值或悬空 = 工作，拉低关断'],
      [3, 'COMP', 'cfg', '误差放大器输出，接补偿网络'],
      [4, 'FB', 'fb', '反馈，和内部 0.8V 基准比较'],
      [5, 'GND', 'gnd', '地；散热焊盘也接地'],
      [6, 'FREQ', 'cfg', '接电阻到地设开关频率（100kHz~1.5MHz）'],
      [7, 'VIN', 'vin', '输入 4.5V~28V，就近放去耦电容'],
      [8, 'BST', 'bst', '自举：BST 和 SW 之间接电容'],
    ],
    ckt: {
      title: '12V → 3.3V',
      vin: '12V', vout: '3.3V',
      cin: ['10µF', '10µF'], cout: ['22µF', '22µF'],
      l: ['10µH', '10µH'], d: ['肖特基', '低压降肖特基'], bst: ['100nF', '100nF'],
      fb: { top: ['R1', '127k'], bot: ['R2', '40.2k'] }, en: 'EN 悬空 = 工作',
      extra: [['FREQ', 'Rfreq'], ['COMP', 'RC 补偿']],
      more: ['FREQ → Rfreq 到地，阻值按手册公式由频率算', 'COMP → RC 补偿网络（手册典型电路里含 220pF）'],
    },
    vref: 'Vout = 0.8V × (1 + R1 / R2)，R2 取 40.2kΩ',
    src: '手册首页典型应用、「Setting the Output Voltage」3.3V 示例；L / C 取典型特性测试条件',
    url: MPS('mp1584'),
  },
  MP2307: {
    pkg: 'so8', pad: '散热焊盘', pkgName: 'SOIC-8（带散热焊盘）',
    nrnd: 'MPS 已标注「不推荐用于新设计」，新项目建议另选',
    pins: [
      [1, 'BS', 'bst', '自举：SW 和 BS 之间接 ≥ 0.01µF'],
      [2, 'IN', 'vin', '输入 4.75V~23V'],
      [3, 'SW', 'sw', '开关节点，接输出 LC'],
      [4, 'GND', 'gnd', '地；散热焊盘接到 4 脚'],
      [5, 'FB', 'fb', '反馈，阈值 0.925V'],
      [6, 'COMP', 'cfg', '串联 RC 到地做补偿'],
      [7, 'EN', 'en', '拉高工作；用 100kΩ 上拉可上电自动启动'],
      [8, 'SS', 'cfg', '软启动：电容到地，0.1µF ≈ 15ms；悬空则不软启动'],
    ],
    ckt: {
      title: '12V → 3.3V / 3A，340kHz 同步整流',
      vin: '12V', vout: '3.3V',
      cin: ['2×10µF', '2 × 10µF'], cout: ['2×22µF', '2 × 22µF'],
      l: ['10µH', '10µH'], d: ['B130', 'B130（可选，同步芯片可不装）'], dOpt: true, bst: ['10nF', '10nF'],
      fb: { top: ['R1', '26.1k'], bot: ['R2', '10k'] }, en: 'EN 经 100k 上拉到 VIN',
      extra: [['SS', '0.1µF'], ['COMP', 'R3+3.9nF']],
      more: ['SS → 0.1µF 到地', 'COMP → R3 串 3.9nF 到地（R3 按手册补偿公式计算）'],
    },
    vref: 'Vout = 0.925V × (1 + R1 / R2)',
    src: '手册首页典型应用、表 1 分压值、典型特性测试条件（CIN / COUT / L / CSS）',
    url: MPS('mp2307'),
  },
  TPS563200: {
    pkg: 'sot6', pkgName: 'SOT-23-6（DDC）',
    pins: [
      [1, 'GND', 'gnd', '地；FB 分压的地单点接到这里'],
      [2, 'SW', 'sw', '开关节点（内部上下两个 MOS 管之间）'],
      [3, 'VIN', 'vin', '输入 4.5V~17V'],
      [4, 'VFB', 'fb', '反馈，接输出分压'],
      [5, 'EN', 'en', '高电平使能，必须上拉才工作'],
      [6, 'VBST', 'bst', '自举：VBST 和 SW 之间接 0.1µF'],
    ],
    ckt: {
      title: '12V → 5V / 3A，650kHz 同步整流',
      vin: '12V', vout: '5V',
      cin: ['2×10µF', '2 × 10µF + 0.1µF'], cout: ['3×22µF', '3 × 22µF（总量 20~68µF）'],
      l: ['3.3µH', '3.3µH（推荐 2.2~4.7µH）'], bst: ['0.1µF', '0.1µF'],
      fb: { top: ['R2', '54.9k'], bot: ['R3', '10k'] }, en: 'EN 上拉到 VIN',
    },
    vref: 'Vout = 0.765V × (1 + R2 / R3)',
    src: '手册表 8-4（TPS563200 推荐元件值）的 5V 一行、图 8-16 参考设计；引脚见表 5-1',
    url: TI('tps563200'),
  },
  SY8089: {
    pkg: 'sot5', pkgName: 'SOT23-5',
    pins: [
      [1, 'EN', 'en', '拉高工作；不能悬空'],
      [2, 'GND', 'gnd', '地'],
      [3, 'LX', 'sw', '开关节点，接电感'],
      [4, 'IN', 'vin', '输入 2.7V~5.5V，至少 10µF 陶瓷去耦'],
      [5, 'FB', 'fb', '反馈，接输出分压中点'],
    ],
    ckt: {
      title: '2.7~5.5V → 1.8V / 2A，1MHz 同步整流',
      vin: '5V', vout: '1.8V',
      cin: ['22µF', '22µF'], cout: ['2×22µF', '2 × 22µF'],
      l: ['2.2µH', '2.2µH'],
      fb: { top: ['R1', '200k'], bot: ['R2', '100k'], ff: '22pF' }, en: 'EN 接 IN',
    },
    vref: 'Vout = 0.6V × (1 + R1 / R2)；电阻在 10k~1M 之间都行',
    src: 'Silergy 应用笔记 AN_SY8089 图 1 典型应用、引脚说明',
    url: 'https://www.lcsc.com/product-detail/C78988.html',
    urlName: '立创商城（含手册）',
  },
};

export const ROLE = {
  vin: ['输入', '#b24a2c'], sw: ['开关', '#0d7d8a'], gnd: ['地', '#6b655c'], fb: ['反馈', '#2c7a4b'],
  en: ['使能', '#b8862b'], bst: ['自举', '#7a4fa0'], cfg: ['配置', '#3f6fb0'], nc: ['空脚', '#a8a196'],
  io: ['信号', '#2f6f9f'], bus: ['总线', '#9a3412'], out: ['输出', '#2c7a4b'],
};
export const rc = (r) => ROLE[r][1];

/* ---------- 封装俯视图 ---------- */
export function Pkg({ d }) {
  const P = d.pins;
  const lead = (x, y, w, h, p) => (
    <g key={`${p[0]}-${p[1]}`}>
      <rect x={x} y={y} width={w} height={h} rx="2" fill="#cfc6b6" stroke={C.ink2} strokeWidth="1" />
    </g>
  );
  const items = [];
  let body;
  if (d.pkg === 'sot223') {
    body = (
      <>
        <rect x="104" y="40" width="92" height="30" rx="3" fill="#cfc6b6" stroke={C.ink2} />
        <T x={150} y={60} fs={11}>散热片</T>
        <rect x="88" y="66" width="124" height="96" rx="6" fill={C.dark} />
        <T x={150} y={118} fs={13} c="#f6f1e6" mono>{d.name}</T>
      </>
    );
    P.forEach((p, i) => {
      const x = 110 + i * 40;
      items.push(lead(x - 6, 162, 12, 30, p));
      items.push(<T key={`n${i}`} x={x} y={156} fs={10} c="#f6f1e6" mono>{p[0]}</T>);
      items.push(<T key={`l${i}`} x={x} y={210} fs={11} c={rc(p[2])} mono style={{ fontWeight: 600 }}>{p[1]}</T>);
    });
  } else if (d.pkg === 'to263') {
    body = (
      <>
        <rect x="88" y="34" width="124" height="44" rx="4" fill="#cfc6b6" stroke={C.ink2} />
        <T x={150} y={60} fs={11}>金属散热片</T>
        <rect x="78" y="74" width="144" height="100" rx="6" fill={C.dark} />
        <T x={150} y={128} fs={13} c="#f6f1e6" mono>{d.name}</T>
      </>
    );
    P.forEach((p, i) => {
      const x = 96 + i * 27;
      items.push(lead(x - 5, 174, 10, 34, p));
      items.push(<T key={`n${i}`} x={x} y={168} fs={10} c="#f6f1e6" mono>{p[0]}</T>);
      items.push(<text key={`l${i}`} x={x} y={216} fontSize="10.5" fill={rc(p[2])} fontWeight="600" transform={`rotate(50 ${x} 216)`} fontFamily="var(--mono)">{p[1]}</text>);
    });
  } else {
    const n = P.length;
    const left = d.pkg === 'sot5' ? 3 : n / 2;
    const bw = d.pkg === 'so8' ? 96 : 70, bh = d.pkg === 'so8' ? 170 : 140;
    const bx = 150 - bw / 2, by = 128 - bh / 2;
    body = (
      <>
        <rect x={bx} y={by} width={bw} height={bh} rx="6" fill={C.dark} />
        <circle cx={bx + 12} cy={by + 12} r="4" fill="#f6f1e6" />
        {d.pad && <><rect x={bx + 18} y={by + 40} width={bw - 36} height={bh - 80} rx="3" fill="none" stroke="#cfc6b6" strokeDasharray="4 3" /><T x={150} y={128} fs={10} c="#cfc6b6">{d.pad}</T><T x={150} y={142} fs={9} c="#cfc6b6">（底部）</T></>}
        <T x={150} y={by + bh - 10} fs={10.5} c="#f6f1e6" mono>{d.name.split(' ')[0]}</T>
      </>
    );
    const slot = (k, cnt) => by + (k + 0.5) * (bh / (d.pkg === 'sot5' ? 3 : cnt));
    P.forEach((p, i) => {
      let x, y, side;
      if (i < left) { side = 'L'; y = slot(i, left); x = bx - 22; }
      else {
        side = 'R';
        const k = n - 1 - i; // 右边从上往下：最后一个脚在最上面
        y = d.pkg === 'sot5' ? slot(k === 0 ? 0 : 2, 3) : slot(k, n - left);
        x = bx + bw;
      }
      items.push(lead(x, y - 7, 22, 14, p));
      items.push(<T key={`n${i}`} x={side === 'L' ? bx + 9 : bx + bw - 9} y={y + 4} fs={10} c="#f6f1e6" mono>{p[0]}</T>);
      items.push(<T key={`l${i}`} x={side === 'L' ? bx - 28 : bx + bw + 28} y={y + 4} fs={11.5} c={rc(p[2])} a={side === 'L' ? 'end' : 'start'} mono style={{ fontWeight: 600 }}>{p[1]}</T>);
    });
  }
  return (
    <svg viewBox={`0 0 300 ${d.pkg === 'to263' ? 282 : 250}`} className="ds-pkg" role="img" aria-label={`${d.name} 引脚图`}>
      {body}
      {items}
      <T x={150} y={d.pkg === 'to263' ? 276 : 246} fs={10.5}>{d.pkg === 'to263' ? '俯视图 · 引脚从左到右 1~5' : d.pkg === 'sot223' ? '俯视图 · 引脚从左到右 1~3' : '俯视图 · 圆点是 1 脚'}</T>
    </svg>
  );
}

/* ---------- 通用降压电路（按每颗芯片的数据填） ---------- */
const capV = (x, y) => <path d={`M${x} ${y - 14} V${y - 4} M${x - 12} ${y - 4} H${x + 12} M${x - 12} ${y + 4} H${x + 12} M${x} ${y + 4} V${y + 14}`} stroke={C.ink} strokeWidth="1.6" fill="none" />;
const resV = (x, y1, y2) => <rect x={x - 6} y={y1} width="12" height={y2 - y1} rx="2" fill={C.paper} stroke={C.ink} strokeWidth="1.5" />;

function Ckt({ d }) {
  const k = d.ckt;
  const pin = (role) => d.pins.find((p) => p[2] === role) || [];
  const pn = (role) => pin(role)[0];
  const nm = (role) => pin(role)[1];
  const L = (x, y, t, v, a = 'start') => (
    <g><T x={x} y={y} fs={11} a={a} c={C.ink2} mono>{t}</T><T x={x} y={y + 14} fs={11.5} a={a} c={C.ink} mono style={{ fontWeight: 600 }}>{v}</T></g>
  );
  const fixed = k.fb === 'direct';
  const sync = !k.d;
  const BUS = 236;
  const wire = { stroke: C.ink, strokeWidth: 1.6, fill: 'none' };
  const icX = 280, icW = 130, icY = 70, icH = 120;
  const extras = k.extra || [];
  return (
    <svg viewBox="0 -16 820 286" className="ds-ckt" role="img" aria-label={`${d.name} 典型应用电路`}>
      {/* 地线 */}
      <path d={`M80 ${BUS} H720`} {...wire} />
      <Gnd x={400} y={BUS} />
      {/* 输入 */}
      <T x={14} y={44} fs={12} a="start" c={rc('vin')} mono style={{ fontWeight: 700 }}>VIN {k.vin}</T>
      <path d={`M14 50 H250 V95 H${icX}`} {...wire} />
      <circle cx="80" cy="50" r="3" fill={C.ink} />
      <path d={`M80 50 V112 M80 148 V${BUS}`} {...wire} />
      {capV(80, 130)}
      {L(68, 126, 'CIN', k.cin[0], 'end')}
      {/* 芯片 */}
      <rect x={icX} y={icY} width={icW} height={icH} rx="8" fill={C.dark} />
      <T x={icX + icW / 2} y={icY + icH / 2 + 2} fs={13} c="#f6f1e6" mono>{d.short || d.name.split(' ')[0]}</T>
      <T x={icX + 8} y={99} fs={10} a="start" c="#cfc6b6" mono>{nm('vin')}·{pn('vin')}</T>
      <T x={icX + 8} y={159} fs={10} a="start" c="#cfc6b6" mono>{nm('en')}·{pn('en')}</T>
      <T x={icX + icW - 8} y={99} fs={10} a="end" c="#cfc6b6" mono>{nm('sw')}·{pn('sw')}</T>
      <T x={326} y={icY + 14} fs={10} c="#cfc6b6" mono>{nm('fb')}·{pn('fb')}</T>
      {k.bst && <T x={388} y={icY + 14} fs={10} c="#cfc6b6" mono>{nm('bst')}·{pn('bst')}</T>}
      <T x={300} y={icY + icH - 6} fs={10} c="#cfc6b6" mono>{nm('gnd')}</T>
      {/* EN */}
      <path d={`M${icX} 155 H246`} stroke={rc('en')} strokeWidth="1.6" fill="none" />
      <T x={240} y={152} fs={11} a="end" c={rc('en')} style={{ fontWeight: 600 }}>{k.en}</T>
      {/* 地脚 */}
      <path d={`M300 ${icY + icH} V${BUS}`} {...wire} />
      {/* 额外的配置脚 */}
      {extras.map(([p, v], i) => {
        const x = 336 + i * 44;
        return (
          <g key={p}>
            <path d={`M${x} ${icY + icH} V200 M${x} 222 V${BUS}`} stroke={rc('cfg')} strokeWidth="1.5" fill="none" />
            <rect x={x - 19} y={200} width="38" height="22" rx="4" fill={C.paper} stroke={rc('cfg')} />
            <T x={x} y={215} fs={9.5} c={rc('cfg')} mono>{p}</T>
          </g>
        );
      })}
      {/* SW → 电感 → 输出 */}
      <path d={`M${icX + icW} 95 H490`} stroke={rc('sw')} strokeWidth="2" fill="none" />
      <circle cx="470" cy="95" r="3" fill={C.ink} />
      <path d={`M490 95 ${[0, 1, 2, 3].map((i) => `a10 10 0 0 1 20 0`).join(' ')} H800`} {...wire} />
      {L(530, 66, 'L', k.l[0], 'middle')}
      {/* 自举电容 */}
      {k.bst && (
        <g>
          <path d={`M390 ${icY} V34 H425 M437 34 H470 V95`} stroke={rc('bst')} strokeWidth="1.5" fill="none" />
          <path d="M425 22 V46 M437 22 V46" stroke={rc('bst')} strokeWidth="2" />
          <T x={431} y={16} fs={11} c={rc('bst')} mono style={{ fontWeight: 600 }}>{k.bst[0]}</T>
        </g>
      )}
      {/* 续流二极管 */}
      {!sync && (
        <g opacity={k.dOpt ? 0.6 : 1}>
          <path d={`M470 95 V150 M470 172 V${BUS}`} stroke={C.ink} strokeWidth="1.6" fill="none" strokeDasharray={k.dOpt ? '4 3' : undefined} />
          <path d="M461 172 L479 172 L470 156 Z M459 155 H481" stroke={C.ink} strokeWidth="1.6" fill={C.paper} />
          {L(484, 160, k.dOpt ? 'D（可选）' : 'D', k.d[0])}
        </g>
      )}
      {sync && <T x={470} y={200} fs={10.5} c={C.mute}>同步整流：不用二极管</T>}
      {/* 输出电容 */}
      <circle cx="610" cy="95" r="3" fill={C.ink} />
      <path d={`M610 95 V136 M610 164 V${BUS}`} {...wire} />
      {capV(610, 150)}
      {L(624, 146, 'COUT', k.cout[0])}
      <T x={790} y={84} fs={12} a="end" c={C.ok} mono style={{ fontWeight: 700 }}>VOUT {k.vout}</T>
      {/* 反馈 */}
      {fixed ? (
        <g>
          <path d={`M326 ${icY} V-4 H800 V95`} stroke={rc('fb')} strokeWidth="1.6" fill="none" />
          <circle cx="800" cy="95" r="3" fill={C.ink} />
          <T x={640} y={10} fs={11} c={rc('fb')}>固定电压版：FB 直接接输出，不用分压电阻</T>
        </g>
      ) : (
        <g>
          <circle cx="720" cy="95" r="3" fill={C.ink} />
          <path d={`M720 95 V112 M720 146 V170 M720 170 V186 M720 220 V${BUS}`} {...wire} />
          {resV(720, 112, 146)}
          {resV(720, 186, 220)}
          <circle cx="720" cy="170" r="3" fill={rc('fb')} />
          <path d={`M326 ${icY} V-4 H806 V170 H720`} stroke={rc('fb')} strokeWidth="1.6" fill="none" />
          {L(734, 122, k.fb.top[0], k.fb.top[1])}
          {L(734, 196, k.fb.bot[0], k.fb.bot[1])}
          {k.fb.ff && <T x={700} y={134} fs={10.5} a="end" c={C.ink2} mono>∥{k.fb.ff}</T>}
          <T x={640} y={10} fs={11} c={rc('fb')}>反馈：分压中点接 FB</T>
        </g>
      )}
    </svg>
  );
}

export function ChipCard({ n }) {
  const d0 = DS[n];
  if (!d0) return null;
  const d = { ...d0, name: n, short: n.startsWith('AP6320') ? 'AP63205' : n };
  const k = d.ckt;
  const parts = [
    ['CIN', k.cin[1]],
    ['L', k.l[1]],
    k.d && ['D', k.d[1]],
    k.bst && ['自举电容', k.bst[1]],
    ['COUT', k.cout[1]],
    k.fb !== 'direct' && ['反馈电阻', `${k.fb.top[0]} = ${k.fb.top[1]}（上）、${k.fb.bot[0]} = ${k.fb.bot[1]}（下）${k.fb.ff ? `，${k.fb.top[0]} 并 ${k.fb.ff}` : ''}`],
    ...(k.more || []).map((m) => ['配置脚', m]),
  ].filter(Boolean);
  return (
    <div className="ds-card">
      <div className="ds-head">
        <b>{n}</b><span>{d.pkgName}</span>
        <a href={d.url} target="_blank" rel="noreferrer">{d.urlName || '官方数据手册'} ↗</a>
      </div>
      {d.nrnd && <div className="ds-nrnd">{d.nrnd}</div>}
      <div className="ds-grid">
        <div className="ds-right">
          <div className="ds-sub">典型应用：{k.title}</div>
          <div className="ds-cwrap"><Ckt d={d} /></div>
          <ul className="ds-parts">
            {parts.map(([a, b], i) => <li key={i}><span>{a}</span>{b}</li>)}
          </ul>
          <div className="ds-note"><b>输出电压</b>　{d.vref}</div>
        </div>
        <div className="ds-left">
          <Pkg d={d} />
          <table className="ds-pins">
            <tbody>
              {d.pins.filter((p) => p[3]).map((p) => (
                <tr key={p[0]}>
                  <td className="mono">{p[0]}</td>
                  <td className="mono" style={{ color: rc(p[2]) }}><b>{p[1]}</b></td>
                  <td>{p[3]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="ds-src">出处：{d.src}。图是照手册重画的示意，布局和完整取值以手册为准。</div>
    </div>
  );
}
