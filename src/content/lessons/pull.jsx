import React, { useState } from 'react';
import { C, Fig, Seg, Range, T, Gnd, Flow, Res } from '../../lessons/kit.jsx';

/*
 * 上拉下拉：强和弱（原版示意）
 * 数值说明：
 *   推挽输出管导通电阻按 40Ω 估算（经验值，实际随芯片、电流变化）；按键接通按 0.1Ω；
 *   输入漏电流 1µA：STM32F103 数据手册 I/O 输入漏电流 ±1µA；
 *   STM32F103 内部上下拉约 30k~50k（典型 40k）；
 *   输入门限取 0.3 / 0.7 × VDD（示意）；上升时间 tr(10%→90%) ≈ 2.2RC；
 *   I2C 上升时间上限：标准模式 1000ns，快速模式 300ns（I2C 规范）。
 */

const VDD = 3.3;
const RS = [100, 470, 1000, 2200, 4700, 10000, 47000, 100000, 1000000];
const rTxt = (r) => (r >= 1e6 ? `${r / 1e6}M` : r >= 1000 ? `${r / 1000}k` : `${r}`);
const DRV = {
  none: { n: '没人驱动', s: '按键松开 / 开漏松手 / 上电复位中' },
  btn: { n: '按键按下', s: '直接接地，约 0Ω', v: 0, r: 0.1 },
  pph: { n: '推挽输出高', s: '内部 PMOS 导通，约 40Ω', v: VDD, r: 40 },
  low: { n: '推挽 / 开漏拉低', s: '内部 NMOS 导通，约 40Ω', v: 0, r: 40 },
};
const PRE = {
  key: { n: '按键 10k 上拉', pull: 'up', ri: 5, drv: 'btn', cp: 20 },
  gate: { n: 'MOS 栅极 10k 下拉', pull: 'down', ri: 5, drv: 'none', cp: 1000 },
  i2c: { n: 'I2C 4.7k 上拉', pull: 'up', ri: 4, drv: 'none', cp: 200 },
};
const tFmt = (s) => (s >= 1e-3 ? `${+(s * 1e3).toFixed(2)}ms` : s >= 1e-6 ? `${+(s * 1e6).toFixed(2)}µs` : `${+(s * 1e9).toFixed(0)}ns`);
const iFmt = (a) => (a >= 1e-3 ? `${+(a * 1e3).toFixed(2)}mA` : `${+(a * 1e6).toFixed(1)}µA`);

function PullFig() {
  const [pull, setPull] = useState('up');
  const [ri, setRi] = useState(5);
  const [drv, setDrv] = useState('btn');
  const [cp, setCp] = useState(20);
  const R = RS[ri], D = DRV[drv];
  const vs = pull === 'up' ? VDD : pull === 'down' ? 0 : null;
  const preKey = Object.keys(PRE).find((k) => PRE[k].pull === pull && PRE[k].ri === ri && PRE[k].drv === drv && PRE[k].cp === cp);
  const pick = (k) => { const p = PRE[k]; setPull(p.pull); setRi(p.ri); setDrv(p.drv); setCp(p.cp); };

  let v = null, I = 0;
  if (vs != null && D.v != null) { v = (vs * D.r + D.v * R) / (R + D.r); I = Math.abs(vs - v) / R; }
  else if (vs != null) v = pull === 'up' ? VDD - 1e-6 * R : 1e-6 * R; // 最坏情况的 1µA 漏电
  else if (D.v != null) v = D.v;
  const rd = v == null ? null : v >= 0.7 * VDD ? 1 : v <= 0.3 * VDD ? 0 : null;
  const tr = vs != null && D.v == null ? 2.2 * R * cp * 1e-12 : null;
  const fight = vs != null && D.v != null && D.v !== vs;

  let note, bad = false;
  if (vs == null && D.v == null) { bad = true; note = <><span className="bad">悬空：</span>既没有人驱动，也没有上下拉，CMOS 输入几乎不吃电流，电压由干扰和漏电决定，手一靠近读数都会变。<b>所以没人驱动的时候必须有一个上拉或下拉给它默认值。</b></>; }
  else if (fight && I > 8e-3) { bad = true; note = <><span className="bad">上下拉太强：</span>和驱动源顶在一起，电流 {iFmt(I)}，一直白白发热，还可能超过 IO 的电流上限（STM32 单脚约 25mA）。{drv === 'low' && rd !== 0 && '低电平也拉不下去，读不成 0。'}上下拉要比驱动源弱得多。</>; }
  else if (fight && rd == null) { bad = true; note = <><span className="bad">驱动源拉不动：</span>上下拉只有 {rTxt(R)}Ω，和驱动源分压后线上是 {v.toFixed(2)}V，落在不确定区。把电阻加大。</>; }
  else if (fight) note = <><b>驱动源赢了：</b>它只有约 {D.r < 1 ? '0' : D.r}Ω，上下拉有 {rTxt(R)}Ω，分压后线上 {v.toFixed(2)}V。代价是电阻上一直流着 {iFmt(I)}（功耗 {(I * VDD * 1e3).toFixed(2)}mW），所以阻值也不能太小。</>;
  else if (vs != null && D.v == null && rd == null) { bad = true; note = <><span className="bad">上下拉太弱：</span>{rTxt(R)}Ω 上流过 1µA 的漏电就会掉 {(R * 1e-6).toFixed(2)}V，电平被拉偏到不确定区；上升也很慢（{tFmt(tr)}），一点干扰就能把它带跑。</>; }
  else if (vs != null && D.v == null) note = <>没人驱动，<b>上下拉给了默认值</b>：线被拉到 {v.toFixed(2)}V，读成 {rd}。不过电平是靠电阻给线上 {cp}pF 的电容慢慢充放电得到的，从另一个电平变过来大约要 {tFmt(tr)}（≈ 2.2RC）{cp === 200 && pull === 'up' ? (() => { const t37 = 0.8473 * R * cp * 1e-12; return `。I2C 规范按 30%→70% 算上升时间（≈ 0.85RC）= ${tFmt(t37)}：标准模式 100kHz 要求 ≤ 1000ns，${t37 <= 1e-6 ? '满足' : '不满足'}；快速模式 400kHz 要求 ≤ 300ns，${t37 <= 300e-9 ? '满足' : '不满足，要减小上拉'}`; })() : ''}{cp === 1000 ? '。这正是上电复位期间 GPIO 还是输入的时候，下拉保证 MOS 管关着' : ''}。</>;
  else note = <>没有上下拉，驱动源直接决定电平：{v.toFixed(2)}V。驱动源一松手，线就悬空了。</>;

  // 示意图坐标
  const nodeY = 170, xR = 240, xD = 420;
  const rStroke = pull === 'none' ? 0.15 : 1;
  const flow = fight ? (pull === 'up' ? `M${xR} 40 V${nodeY} H${xD} V300` : `M${xD} 40 V${nodeY} H${xR} V300`) : null;
  // 右边：电平变化曲线
  const gx = 640, gw = 320, gy0 = 290, gh = 110;
  let curve = '';
  if (tr != null) {
    const T5 = (tr / 2.2) * 5;
    const v0 = pull === 'up' ? 0 : VDD;
    for (let i = 0; i <= 60; i += 1) {
      const t = (i / 60) * T5;
      const vv = v + (v0 - v) * Math.exp(-t / ((tr / 2.2) || 1e-12));
      curve += `${i ? 'L' : 'M'}${gx + 30 + (i / 60) * (gw - 30)} ${gy0 - (vv / VDD) * gh}`;
    }
    curve = `M${gx} ${gy0 - (v0 / VDD) * gh} H${gx + 30} ` + curve.slice(1).replace(/^/, 'L');
  }
  return (
    <Fig
      controls={<>
        <Seg label="典型场景" value={preKey} onChange={pick} options={Object.entries(PRE).map(([k, p]) => [k, p.n])} />
        <Seg label="电阻" value={pull} onChange={setPull} options={[['up', '上拉'], ['down', '下拉'], ['none', '不接']]} />
        <Range label="阻值" value={ri} onChange={setRi} min={0} max={RS.length - 1} fmt={(i) => `${rTxt(RS[i])}Ω`} />
        <Seg label="驱动源" value={drv} onChange={setDrv} options={Object.entries(DRV).map(([k, d]) => [k, d.n])} />
        <Seg label="线上电容" value={cp} onChange={setCp} options={[[20, '20pF 短线'], [200, '200pF 总线'], [1000, '1nF MOS 栅极']]} />
      </>}
      caption={note}
    >
      <svg viewBox="0 0 1000 330">
        <path d="M150 40 H500" stroke={C.ink} strokeWidth="1.8" />
        <T x={140} y={44} a="end" fs={12} w={700}>3.3V</T>
        <path d="M150 300 H500" stroke={C.ink} strokeWidth="1.8" />
        <Gnd x={150} y={300} />
        {/* 上下拉电阻 */}
        <g opacity={rStroke}>
          {pull !== 'down'
            ? <path d={`M${xR} 40 V90 M${xR} 126 V${nodeY}`} stroke={C.ink} strokeWidth="2" />
            : <path d={`M${xR} ${nodeY} V214 M${xR} 250 V300`} stroke={C.ink} strokeWidth="2" />}
          <Res x={xR} y={pull !== 'down' ? 108 : 232} vert v={`${rTxt(R)}Ω`} />
          <T x={xR - 30} y={pull !== 'down' ? 112 : 236} a="end" fs={12} w={700} c={C.ctl}>{pull === 'down' ? '下拉' : '上拉'}</T>
        </g>
        {/* 驱动源 */}
        {D.v != null && (D.v > 0
          ? <path d={`M${xD} 40 V96 M${xD} 136 V${nodeY}`} stroke={C.ink} strokeWidth="2" />
          : <path d={`M${xD} ${nodeY} V204 M${xD} 244 V300`} stroke={C.ink} strokeWidth="2" />)}
        {D.v != null && (
          <g>
            <rect x={xD - 34} y={D.v > 0 ? 96 : 204} width="68" height="40" rx="7" fill={C.acc} />
            <T x={xD} y={D.v > 0 ? 121 : 229} fs={11.5} w={800} c="#fff">{drv === 'btn' ? '按键' : '≈40Ω'}</T>
          </g>
        )}
        {D.v == null && (
          <g opacity="0.5">
            <path d={`M${xD} ${nodeY} V204 M${xD} 244 V300`} stroke={C.ink} strokeWidth="2" strokeDasharray="4 3" />
            <rect x={xD - 34} y={204} width="68" height="40" rx="7" fill={C.paper} stroke={C.rule} strokeWidth="1.6" />
            <T x={xD} y={229} fs={11.5} w={700} c={C.mute}>断开</T>
          </g>
        )}
        <T x={xD + 44} y={D.v != null && D.v > 0 ? 112 : 220} a="start" fs={12} w={700} c={C.ink}>{D.n}</T>
        <T x={xD + 44} y={D.v != null && D.v > 0 ? 130 : 238} a="start" fs={10.5} c={C.ink2}>{D.s}</T>
        {/* 节点和 MCU 输入 */}
        <path d={`M${xR} ${nodeY} H530`} stroke={bad ? C.bad : C.ink} strokeWidth="2.6" />
        <circle cx={xR} cy={nodeY} r="4" fill={C.ink} />
        <circle cx={xD} cy={nodeY} r="4" fill={C.ink} />
        <rect x={530} y={nodeY - 22} width="70" height="44" rx="8" fill={C.paper} stroke={C.ink} strokeWidth="1.6" />
        <T x={565} y={nodeY - 3} fs={11.5} w={800} c={C.ink}>MCU</T>
        <T x={565} y={nodeY + 13} fs={10.5} c={C.ink2}>输入</T>
        {flow && <Flow d={flow} color={bad ? C.bad : C.acc} dur={I > 8e-3 ? 0.8 : 2} n={I > 8e-3 ? 6 : 3} />}
        {/* 读数 */}
        <T x={640} y={44} a="start" fs={12.5} c={C.ink2}>线上电压</T>
        <T x={640} y={80} a="start" fs={28} w={800} mono c={bad ? C.bad : C.ink}>{v == null ? '悬空 ?' : `${v.toFixed(2)}V`}</T>
        <T x={830} y={44} a="start" fs={12.5} c={C.ink2}>MCU 读到</T>
        <T x={830} y={80} a="start" fs={28} w={800} mono c={rd == null ? C.bad : C.ok}>{rd == null ? '?' : rd}</T>
        <T x={640} y={112} a="start" fs={12.5} c={C.ink2}>{fight ? `电阻上的电流 ${iFmt(I)}` : vs != null && D.v != null ? '电阻两端同电位，几乎没有电流' : vs != null ? `漏电 1µA 在电阻上掉 ${(R * 1e-6).toFixed(3)}V` : ''}</T>
        {tr != null && (
          <g>
            <T x={gx} y={gy0 - gh - 16} a="start" fs={12} w={700} c={C.ink}>{`没人驱动时，电平靠电阻变过来：约 ${tFmt(tr)}`}</T>
            <path d={`M${gx} ${gy0} H${gx + gw} M${gx} ${gy0 - gh} H${gx + gw}`} stroke={C.rule} strokeWidth="1" />
            <path d={`M${gx} ${gy0 - 0.7 * gh} H${gx + gw} M${gx} ${gy0 - 0.3 * gh} H${gx + gw}`} stroke={C.bad} strokeWidth="1" strokeDasharray="3 4" opacity="0.6" />
            <T x={gx + gw + 4} y={gy0 - 0.7 * gh + 4} a="start" fs={10} c={C.bad}>1</T>
            <T x={gx + gw + 4} y={gy0 - 0.3 * gh + 4} a="start" fs={10} c={C.bad}>0</T>
            <path d={curve} fill="none" stroke={C.acc} strokeWidth="2.4" />
            <T x={gx} y={gy0 + 18} a="start" fs={10.5} c={C.mute}>{`时间轴：0 ~ ${tFmt((tr / 2.2) * 5)}`}</T>
          </g>
        )}
      </svg>
    </Fig>
  );
}

export const PULL = {
  after: '/logic/levels', path: '/logic/pull',
  no: '上拉下拉', kicker: '数电基础', title: '上拉下拉：为什么都是「弱」的', Fig: PullFig,
  one: '按键、I2C、MOS 管栅极、复位脚……到处都有一个上拉或下拉电阻。它的任务是在「没人驱动」的时候给线一个确定的默认电平；一旦有人真正驱动，它就得让路。所以上下拉必须比驱动源弱得多。强和弱，比的其实就是电阻。',
  points: [
    { t: '悬空为什么不行', d: 'CMOS 输入几乎不吃电流，没人驱动时电压由干扰和漏电决定，像天线一样乱跳。按键松开、开漏松手、单片机上电复位期间（所有 GPIO 都还是输入），线上都没人驱动，都需要上下拉。' },
    { t: '强和弱就是电阻大小', d: '推挽输出导通时相当于几十欧，按键按下约 0Ω，这是「强」；上下拉是几 k 到几十 k，是「弱」。两者同时作用在一根线上时按分压算，电阻小的一方说了算。' },
    { t: '算一下', d: '按键 + 10k 上拉，按下时引脚约 0V，电阻上流 3.3V ÷ 10k = 0.33mA。MCU 推挽输出高（约 40Ω）+ 10k 栅极下拉：栅极 ≈ 3.3 × 10k ÷ (10k + 40) ≈ 3.29V，下拉几乎没影响。' },
    { t: '太强不行', d: '电阻太小，驱动源和它顶着，电流大、白白耗电，甚至拉不到需要的电平。I2C 要求低电平 ≤ 0.4V 时最多吸 3mA，所以 3.3V 下上拉不能小于约 1k。' },
    { t: '太弱也不行', d: '电阻太大有三个问题：输入漏电流（STM32 约 1µA）在电阻上压降变大，1MΩ 就掉 1V；电平靠电阻给线上电容充电，上升时间 ≈ 2.2RC，太慢；干扰稍大就能把它带跑。' },
    { t: '典型值', d: '按键 10k；MOS 栅极下拉 10k~100k；I2C 2.2k~4.7k（越快越小）；复位、使能脚 10k 加一个电容做上电延时。MCU 内部上下拉约 30k~50k（STM32F103 典型 40k），按键够用，I2C 400kHz 一般不够。' },
    { t: '上电那一刻最重要', d: 'MCU 复位期间和程序初始化 GPIO 之前，引脚都是高阻输入。MOS 管栅极要有下拉，保证这段时间电机、继电器、加热片是关的；ESP32 的启动引脚（GPIO0、2、12 等）的上下拉还决定了它从哪里启动。' },
  ],
  pits: [
    { bad: '电机驱动 MOS 栅极没接下拉，上电瞬间电机抖一下', good: '栅极到源极加 10k~100k 下拉，程序还没跑时 MOS 保持关断' },
    { bad: 'I2C 只靠 MCU 内部上拉，100kHz 能用，400kHz 读写失败', good: '内部 30k~50k 太弱，上升沿太慢。外接 2.2k~4.7k' },
    { bad: '挂了好几个 I2C 模块，每个都带 4.7k 上拉', good: '并联后电阻变小，可能拉不到 0.4V 以下。去掉多余的，总的保持在 2k~10k' },
    { bad: '为了省电用 1MΩ 上拉按键，偶尔误触发', good: '漏电和干扰都会把电平拉偏。按键 10k 足够，按下时也才 0.33mA' },
    { bad: 'ESP32 的 GPIO12 外接了上拉，模组反复重启', good: 'GPIO12（MTDI）上电时为高会让 Flash 电压选成 1.8V，3.3V Flash 的模组就启动不了。启动引脚上的上下拉要对照手册的 strapping 表' },
  ],
  ai: '这是我的原理图里所有带上拉或下拉电阻的地方：[逐个列出：网络名、电阻值、接到哪颗芯片的哪个引脚]。\n请逐个检查：1）没人驱动时默认电平对不对；2）阻值会不会太强（驱动源拉不动、电流大）或太弱（上升慢、漏电压降）；\n3）上电复位期间会不会误动作（尤其是 MOS 栅极、使能脚和 ESP32 / STM32 的启动引脚）。',
  quiz: [
    { q: '按键一端接 GND，另一端接引脚和 10k 上拉，按下时电阻上的电流约是？', a: ['33mA', '3.3mA', '0.33mA', '0'], ok: 2, why: '3.3V ÷ 10kΩ = 0.33mA。' },
    { q: 'MOS 管栅极为什么常加一个下拉电阻？', a: ['加快开关速度', 'MCU 上电复位期间引脚是高阻，下拉保证 MOS 关着', '限制电流', '提高驱动电压'], ok: 1, why: '程序还没跑时没人驱动栅极，下拉给它默认的低电平。' },
    { q: '1MΩ 上拉、输入漏电 1µA，引脚上大约是？', a: ['3.3V', '3.2V', '2.3V，已经接近不确定区', '0V'], ok: 2, why: '1µA × 1MΩ = 1V 压降，3.3 − 1 = 2.3V。' },
    { q: '为什么 I2C 的上拉比按键的上拉小？', a: ['I2C 电压更高', 'I2C 要跑得快，上升沿要够陡', '按键电流更大', '没有原因'], ok: 1, why: '上升时间 ≈ 2.2RC，电阻越小上升越快。' },
  ],
};
