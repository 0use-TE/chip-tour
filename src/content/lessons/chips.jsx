import React, { useState } from 'react';
import { C, T } from '../../lessons/kit.jsx';
import { Pkg, rc } from './buckds.jsx';

/*
 * 课程里常用芯片的引脚和接法（降压芯片在 buckds.jsx）。
 * 引脚表照数据手册的 Pin Functions / Pin Description 写；
 * 接法里的数值，手册给了的写手册值并注明，没给的只写做法、不编数值。
 */
const TI = (p) => `https://www.ti.com/lit/ds/symlink/${p}.pdf`;

export const ICS = {
  TJA1050: {
    kind: 'CAN 收发器', pkg: 'so8', pkgName: 'SO8', spec: '5V 供电（4.75~5.25V），最高 1Mbit/s',
    pins: [
      [1, 'TXD', 'io', '发送数据输入，接 CAN 控制器（单片机）的 TX'],
      [2, 'GND', 'gnd', '地'],
      [3, 'VCC', 'vin', '电源 4.75~5.25V'],
      [4, 'RXD', 'io', '接收数据输出，接 CAN 控制器的 RX'],
      [5, 'Vref', 'cfg', '参考电压输出'],
      [6, 'CANL', 'bus', 'CAN 总线低电平线'],
      [7, 'CANH', 'bus', 'CAN 总线高电平线'],
      [8, 'S', 'en', '模式选择：接地或悬空 = 高速（正常收发）；接 VCC = 静默（只收不发）'],
    ],
    wire: {
      L: [[1, '← MCU CAN_TX'], [4, '→ MCU CAN_RX'], [8, '接 GND：正常模式'], [3, '5V，就近加去耦电容']],
      R: [[7, '→ 总线 CANH'], [6, '→ 总线 CANL'], [5, '不用可以不接'], [2, 'GND']],
    },
    notes: ['总线两端各接一个 120Ω 终端电阻（手册的应用图就是这样画的）', 'RXD 输出是 5V 电平，3.3V 单片机要确认这个脚能耐 5V，或者改用 3.3V 的收发器'],
    src: 'NXP（原 Philips）TJA1050 产品规格书：PINNING 表、Control line S 说明、应用图',
    url: 'https://www.nxp.com/pip/TJA1050', urlName: 'NXP 产品页',
  },
  SN65HVD230: {
    kind: 'CAN 收发器', pkg: 'so8', pkgName: 'SOIC-8', spec: '单 3.3V 供电，最高 1Mbit/s',
    pins: [
      [1, 'D', 'io', '发送数据输入（TXD），低 = 显性，高 = 隐性'],
      [2, 'GND', 'gnd', '地'],
      [3, 'VCC', 'vin', '3.3V 电源'],
      [4, 'R', 'io', '接收数据输出（RXD）'],
      [5, 'Vref', 'cfg', 'VCC/2 参考电压输出'],
      [6, 'CANL', 'bus', 'CAN 总线低电平线'],
      [7, 'CANH', 'bus', 'CAN 总线高电平线'],
      [8, 'Rs', 'en', '模式：强下拉到地 = 高速；强上拉到 VCC = 低功耗；10k~100kΩ 下拉 = 斜率控制'],
    ],
    wire: {
      L: [[1, '← MCU CAN_TX'], [4, '→ MCU CAN_RX'], [8, '接 GND：高速模式'], [3, '3.3V，就近加去耦电容']],
      R: [[7, '→ 总线 CANH'], [6, '→ 总线 CANL'], [5, '不用可以不接'], [2, 'GND']],
    },
    notes: ['3.3V 单片机（STM32、ESP32）直接配这颗，电平一致', 'Rs 接 10k~100kΩ 到地可以放慢边沿、降低干扰，代价是速率上不去'],
    src: 'TI SN65HVD23x 数据手册：Pin Functions 表',
    url: TI('sn65hvd230'),
  },
  MAX485: {
    kind: 'RS-485 收发器', pkg: 'so8', pkgName: 'DIP-8 / SO-8', spec: '5V 供电（4.75~5.25V），半双工，最高 2.5Mbps',
    pins: [
      [1, 'RO', 'io', '接收输出：A 比 B 高 200mV 以上输出高，低 200mV 以上输出低'],
      [2, 'RE', 'en', '接收使能，低电平有效（低 = RO 输出，高 = RO 高阻）'],
      [3, 'DE', 'en', '发送使能，高电平有效（高 = 驱动 A/B，低 = 高阻）'],
      [4, 'DI', 'io', '发送数据输入'],
      [5, 'GND', 'gnd', '地'],
      [6, 'A', 'bus', '同相端（收发共用）'],
      [7, 'B', 'bus', '反相端（收发共用）'],
      [8, 'VCC', 'vin', '电源 4.75~5.25V'],
    ],
    wire: {
      L: [[1, '→ MCU RX'], [2, 'RE、DE 并在一起'], [3, '← MCU 一个 GPIO：高 = 发，低 = 收'], [4, '← MCU TX']],
      R: [[8, '5V'], [6, '→ 总线 A'], [7, '→ 总线 B'], [5, 'GND']],
    },
    notes: ['RE 和 DE 并在一起接一个 GPIO 是最常见的接法：发之前拉高，发完拉低', '总线两端加终端电阻（常用 120Ω）；A 接 A、B 接 B，别交叉'],
    src: 'Maxim MAX481/483/485/487–491/1487 数据手册：Pin Description',
    url: 'https://www.analog.com/en/MAX485', urlName: 'ADI 产品页',
  },
  SP3485: {
    kind: 'RS-485 收发器', pkg: 'so8', pkgName: 'NSOIC-8', spec: '单 3.3V 供电，半双工，最高 10Mbps，能和 5V 逻辑互通',
    pins: [
      [1, 'RO', 'io', '接收输出'],
      [2, 'RE', 'en', '接收使能，低电平有效'],
      [3, 'DE', 'en', '发送使能，高电平有效'],
      [4, 'DI', 'io', '发送数据输入'],
      [5, 'GND', 'gnd', '地'],
      [6, 'A', 'bus', '同相端'],
      [7, 'B', 'bus', '反相端'],
      [8, 'VCC', 'vin', '3.3V 电源'],
    ],
    wire: {
      L: [[1, '→ MCU RX'], [2, 'RE、DE 并在一起'], [3, '← MCU 一个 GPIO：高 = 发，低 = 收'], [4, '← MCU TX']],
      R: [[8, '3.3V'], [6, '→ 总线 A'], [7, '→ 总线 B'], [5, 'GND']],
    },
    notes: ['引脚和 MAX485 一样，3.3V 系统直接替换', '总线两端加终端电阻（常用 120Ω）'],
    src: 'MaxLinear SP3485 数据手册：Block Diagram 引脚、功能说明',
    url: 'https://www.maxlinear.com/ds/sp3485.pdf',
  },
  AMS1117: {
    kind: 'LDO 稳压', pkg: 'sot223', pkgName: 'SOT-223（另有 TO-252、SO-8）', spec: '最大 1A；压差典型 1.1V（0.8A 时，最大 1.3V）；静态电流典型 5mA',
    pins: [
      [1, 'GND/ADJ', 'gnd', '固定电压版接地；可调版是 ADJ 调节脚'],
      [2, 'VOUT', 'out', '输出'],
      [3, 'VIN', 'vin', '输入（最高 15V）'],
    ],
    wire: {
      L: [[3, '← 5V 输入，加输入电容'], [1, 'GND（固定版）']],
      R: [[2, '→ 3.3V 输出，接 22µF 钽电容到地']],
    },
    notes: ['手册写明输出接 22µF 钽电容可保证各种工况下稳定', '压差约 1.1V：5V 转 3.3V 没问题，3.7V 锂电池转 3.3V 不行', '可调版：ADJ 和 VOUT 之间是 1.25V 基准'],
    src: 'AMS1117 数据手册：PIN CONNECTIONS、电气参数表、Stability 一节',
    url: 'http://www.advanced-monolithic.com/pdf/ds1117.pdf',
  },
  ME6211: {
    kind: 'LDO 稳压', pkg: 'sot5', pkgName: 'SOT23-5（C 版，带 CE）', spec: '最大 500mA；压差 100mV@100mA；输入 1.2~6.0V；静态电流典型 30µA',
    pins: [
      [1, 'VIN', 'vin', '输入'],
      [2, 'VSS', 'gnd', '地'],
      [3, 'CE', 'en', '开关控制，高 = 工作'],
      [4, 'NC', 'nc', '不连接'],
      [5, 'VOUT', 'out', '输出'],
    ],
    wire: {
      L: [[1, '← 锂电池 / 5V，1µF 陶瓷'], [3, '接 VIN（常开）或 MCU 控制'], [2, 'GND']],
      R: [[5, '→ 3.3V 输出，1µF 陶瓷']],
    },
    notes: ['手册的测试条件是 CIN = CL = 1µF，能用陶瓷电容', '输入最高 6V（绝对最大 6.5V），不能直接接 12V', '静态电流只有几十微安，电池项目首选'],
    src: 'Microne ME6211 数据手册 V20：Pin Assignment、电气特性表',
    url: 'https://www.lcsc.com/search?q=ME6211', urlName: '立创商城搜索（含手册）',
  },
  TP4056: {
    kind: '锂电充电', pkg: 'so8', pad: '散热片', pkgName: 'SOP-8（带散热片的版本，散热片接地或悬空）', spec: '单节锂电，恒流 / 恒压，最大 1000mA，充到 4.2V ±1.5%',
    pins: [
      [1, 'TEMP', 'cfg', '接电池的 NTC 测温；不用就接 GND'],
      [2, 'PROG', 'cfg', '接电阻到地设定充电电流'],
      [3, 'GND', 'gnd', '地'],
      [4, 'VCC', 'vin', '输入 4.0~8.0V（一般接 USB 5V）'],
      [5, 'BAT', 'out', '接电池正极'],
      [6, 'STDBY', 'io', '充满指示，开漏，充满时拉低'],
      [7, 'CHRG', 'io', '充电指示，开漏，充电时拉低'],
      [8, 'CE', 'en', '芯片使能，高 = 工作，低 = 停止'],
    ],
    wire: {
      L: [[4, '← USB 5V'], [8, '接 VCC'], [1, '接 GND（不测温）'], [2, '电阻到地：1.2k = 1000mA']],
      R: [[5, '→ 电池正极'], [7, 'LED + 电阻 → VCC（红：充电中）'], [6, 'LED + 电阻 → VCC（绿：充满）'], [3, 'GND']],
    },
    notes: ['手册给的 RPROG 对照：1.2k = 1000mA、2k = 580mA、5k = 250mA、10k = 130mA', '电池容量小就把电流调小，一般不超过 1C', '它只管充电，过放、短路保护要靠 DW01 + 双 MOS'],
    src: 'TP4056 数据手册：引脚说明、电气特性、Rprog 电流设定表',
    url: 'https://www.lcsc.com/search?q=TP4056', urlName: '立创商城搜索（含手册）',
  },
  DW01: {
    kind: '锂电保护', pkg: 'sot6', pkgName: 'SOT-23-6', spec: '单节锂电保护：过充约 4.3V，过放约 2.4V，另有过流保护',
    pins: [
      [1, 'OD', 'io', '放电控制 MOS 的栅极'],
      [2, 'CS', 'cfg', '电流检测、充电器检测'],
      [3, 'OC', 'io', '充电控制 MOS 的栅极'],
      [4, 'TD', 'nc', '测试脚（用来缩短延时）'],
      [5, 'VCC', 'vin', '电源，经电阻 R1 接电池正极'],
      [6, 'GND', 'gnd', '地，接电池负极'],
    ],
    wire: {
      L: [[5, '← R1 100Ω ← 电池正极，C1 0.1µF 到地'], [6, '接电池负极'], [4, '测试脚']],
      R: [[1, '→ 放电 MOS（M1）栅极'], [3, '→ 充电 MOS（M2）栅极'], [2, '← R2 1kΩ ← 输出负端（P-）']],
    },
    notes: ['两颗 N-MOS 串在电池负极回路里（常用 8205A 这类双 MOS）', '手册典型电路：R1 = 100Ω、R2 = 1kΩ、C1 = 0.1µF', '不同厂家的 DW01A 阈值略有差别，按你买的那家的手册'],
    src: 'DW01 数据手册：Pin 描述、阈值表、典型应用电路',
    url: 'https://www.lcsc.com/product-detail/C351410.html', urlName: '立创商城（含手册）',
  },
  MT3608: {
    kind: '升压', pkg: 'sot6', pkgName: 'SOT23-6', spec: '输入 2~24V，输出最高 28V，1.2MHz，开关限流 4A',
    pins: [
      [1, 'SW', 'sw', '内部 MOS 的漏极，接电感和整流二极管'],
      [2, 'GND', 'gnd', '地'],
      [3, 'FB', 'fb', '反馈，0.6V，接输出分压'],
      [4, 'EN', 'en', '高 = 工作；不用时接输入，上电自动启动'],
      [5, 'IN', 'vin', '输入，就近加电容'],
      [6, 'NC', 'nc', '不连接'],
    ],
    wire: {
      L: [[5, '← 电池，22µF 陶瓷'], [4, '接 IN'], [2, 'GND']],
      R: [[1, '← 电感 4.7~22µH ← IN；→ 肖特基 → VOUT'], [3, '← 分压：Vout = 0.6V × (1 + R1/R2)']],
    },
    notes: ['手册推荐：电感 4.7~22µH，输入、输出各 22µF 陶瓷电容，整流用肖特基', '升压芯片关不断：EN 拉低后输入仍会经电感和二极管漏到输出'],
    src: 'Aerosemi MT3608 数据手册：PIN DESCRIPTION、Inductor / Capacitor / Diode Selection',
    url: 'https://www.lcsc.com/product-detail/C84817.html', urlName: '立创商城（含手册）',
  },
};

/* 接线示意：芯片在中间，左右两边写每个脚接到哪 */
function Wiring({ d }) {
  const { L, R } = d.wire;
  const pin = (n) => d.pins.find((p) => p[0] === n);
  const rows = Math.max(L.length, R.length);
  const gap = 40, top = 34;
  const H = top + rows * gap + 16;
  const bx = 300, bw = 160;
  const y = (i) => top + gap * i + gap / 2;
  const side = (list, left) => list.map(([n, txt], i) => {
    const p = pin(n);
    const yy = y(i);
    const x0 = left ? bx : bx + bw;
    const x1 = left ? bx - 40 : bx + bw + 40;
    return (
      <g key={`${left}-${n}`}>
        <path d={`M${x0} ${yy} H${x1}`} stroke={rc(p[2])} strokeWidth="2" />
        <circle cx={x1} cy={yy} r="3" fill={rc(p[2])} />
        <T x={left ? bx + 8 : bx + bw - 8} y={yy + 4} fs={11} a={left ? 'start' : 'end'} c="#f6f1e6" mono>{p[1]}·{p[0]}</T>
        <T x={left ? x1 - 8 : x1 + 8} y={yy + 4} fs={12} a={left ? 'end' : 'start'} c={C.ink}>{txt}</T>
      </g>
    );
  });
  return (
    <svg viewBox={`0 0 760 ${H}`} className="ds-ckt" role="img" aria-label={`${d.name} 接线示意`}>
      <rect x={bx} y={top - 8} width={bw} height={rows * gap + 16} rx="8" fill={C.dark} />
      <T x={bx + bw / 2} y={top - 14} fs={12} c={C.ink2} mono style={{ fontWeight: 600 }}>{d.name}</T>
      {side(L, true)}
      {side(R, false)}
    </svg>
  );
}

export function IcCard({ n }) {
  const d0 = ICS[n];
  if (!d0) return null;
  const d = { ...d0, name: n };
  return (
    <div className="ds-card">
      <div className="ds-head">
        <b>{n}</b><span>{d.kind} · {d.pkgName}</span>
        <a href={d.url} target="_blank" rel="noreferrer">{d.urlName || '官方数据手册'} ↗</a>
      </div>
      <div className="ds-spec">{d.spec}</div>
      <div className="ds-grid">
        <div className="ds-right">
          <div className="ds-sub">怎么接</div>
          <div className="ds-cwrap ds-wide"><Wiring d={d} /></div>
          <ul className="ds-wlist">
            {[...d.wire.L, ...d.wire.R].map(([n, txt]) => {
              const p = d.pins.find((x) => x[0] === n);
              return <li key={n}><b style={{ color: rc(p[2]) }}>{p[1]}·{p[0]}</b>{txt}</li>;
            })}
          </ul>
          <ul className="ds-notes">{d.notes.map((t) => <li key={t}>{t}</li>)}</ul>
        </div>
        <div className="ds-left">
          <Pkg d={d} />
          <table className="ds-pins">
            <tbody>
              {d.pins.map((p) => (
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
      <div className="ds-src">出处：{d.src}。接线图是照手册整理的示意，完整取值以手册为准。</div>
    </div>
  );
}

/** 课程页底部的"常用芯片"：一排按钮切换，下面是卡片 */
export function ChipShelf({ ids }) {
  const [cur, setCur] = useState(ids[0]);
  return (
    <div className="chip-shelf">
      <div className="shelf-tabs">
        {ids.map((k) => (
          <button key={k} type="button" className={cur === k ? 'on' : ''} onClick={() => setCur(k)}>
            {k}<span>{ICS[k]?.kind}</span>
          </button>
        ))}
      </div>
      <IcCard n={cur} />
    </div>
  );
}
