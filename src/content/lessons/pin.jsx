import React, { useState } from 'react';
import { C, Fig, Seg, Toggle, T, Gnd, Flow, Res } from '../../lessons/kit.jsx';

/*
 * 引脚里面：从寄存器到 MOS 管（原版示意）
 * 数值说明：
 *   STM32F103 内部稳压器给数字核心供 1.8V，IO 用 VDD（这里取 3.3V）——见 STM32F103x8/xB 数据手册"电源方案"；
 *   GPIOA 基地址 0x4001 0800，ODR 偏移 0x0C → 0x4001 080C（RM0008 存储器映射、GPIO 寄存器）；
 *   MOS 管阈值电压 Vth 取 0.7V、输入门限取 0.7×VDD / 0.3×VDD，都是示意用的经验值，具体看数据手册 VIH/VIL。
 */

const VDD = 3.3;
const VTH = 0.7; // 示意
const R_PU = 4.7; // kΩ

const MODES = [['pp', '推挽'], ['od', '开漏'], ['in', '输入']];

/** 根据模式和 ODR 算两个栅极电压；vh = 栅极"高"能到多少伏 */
function gates(mode, bit, vh) {
  if (mode === 'pp') return bit ? [0, 0] : [vh, vh];
  if (mode === 'od') return [vh, bit ? 0 : vh]; // PMOS 一直给"高"，想关掉它
  return [vh, 0]; // 输入：两个都想关
}
const pOn = (gp) => gp - VDD < -VTH;
const nOn = (gn) => gn > VTH;
const readBit = (v) => (v == null ? null : v >= 0.7 * VDD ? 1 : v <= 0.3 * VDD ? 0 : null);
const fv = (v) => `${+v.toFixed(2)}V`;

/** 一个 MOS 管（示意方块），中心 x，上沿 y */
function Mos({ x, y, kind, on, half, gate, vgs, side = 'left', dim }) {
  const col = half ? C.bad : on ? C.acc : C.rule;
  const w = 64, h = 40;
  const gx = side === 'left' ? x - w / 2 : x + w / 2;
  return (
    <g opacity={dim ? 0.3 : 1}>
      <rect x={x - w / 2} y={y} width={w} height={h} rx="7" fill={on || half ? col : C.paper} stroke={col} strokeWidth="2.2" />
      <T x={x} y={y + 17} fs={11.5} w={700} c={on || half ? '#fff' : C.ink}>{kind}</T>
      <T x={x} y={y + 32} fs={11} w={700} c={on || half ? '#fff' : C.mute}>{half ? '半通' : on ? '导通' : '断开'}</T>
      <T x={x + 8} y={kind === 'PMOS' ? y - 4 : y + h + 13} a="start" fs={10} mono>S</T>
      <T x={x + 8} y={kind === 'PMOS' ? y + h + 13 : y - 4} a="start" fs={10} mono>D</T>
      <T x={gx + (side === 'left' ? -6 : 6)} y={y + 14} a={side === 'left' ? 'end' : 'start'} fs={10} mono>G</T>
      {gate != null && <T x={gx + (side === 'left' ? -6 : 6)} y={y + 30} a={side === 'left' ? 'end' : 'start'} fs={11} mono w={700} c={C.ctl}>{`Vg=${fv(gate)}`}</T>}
      {vgs != null && <T x={x + (side === 'left' ? w / 2 + 8 : -w / 2 - 8)} y={y + 25} a={side === 'left' ? 'start' : 'end'} fs={11} mono c={half ? C.bad : C.ink2}>{`Vgs=${fv(vgs)}`}</T>}
    </g>
  );
}

const Blk = ({ x, y, w, h, t, s, on, bad }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx="9" fill={C.paper} stroke={bad ? C.bad : on ? C.acc : C.ink} strokeWidth={on || bad ? 2.2 : 1.4} />
    <T x={x + w / 2} y={y + (s ? h / 2 - 3 : h / 2 + 4)} fs={12.5} w={700} c={C.ink}>{t}</T>
    {s && <T x={x + w / 2} y={y + h / 2 + 14} fs={11} c={bad ? C.bad : C.ink2}>{s}</T>}
  </g>
);
const Arrow = ({ d, c = C.ink }) => (
  <g>
    <path d={d} fill="none" stroke={c} strokeWidth="1.6" markerEnd="url(#pin-arr)" />
  </g>
);

/* ---------------- 视图 1：一个引脚里面 ---------------- */
function OnePin() {
  const [mode, setMode] = useState('pp');
  const [bit, setBit] = useState(1);
  const [pu, setPu] = useState(false);
  const [noShift, setNoShift] = useState(false);

  const vh = noShift ? 1.8 : VDD;
  const [gp, gn] = gates(mode, bit, vh);
  const P = pOn(gp), N = nOn(gn);
  // 没完全关死：Vgs 处在 -VDD+VTH 和 -VTH 之间时算"半通"（只在跳过电平转换时出现）
  const pHalf = P && gp > 0.5;
  let v, note, flow = null, flowBad = false;
  if (P && N) {
    v = VDD / 2; flowBad = true;
    note = <><span className="bad">两个管子同时导通，VCC 经过它们直接流到 GND。</span>引脚卡在中间电压，读不出确定的 0 或 1，还一直耗电发热。原因是栅极"高"只有 1.8V，PMOS 的 Vgs = 1.8 − 3.3 = −1.5V，没关死。所以输出级前面必须有电平转换，把栅极打满到 3.3V。</>;
    flow = 'M600 52 V348';
  } else if (pHalf) {
    v = VDD;
    note = <><span className="bad">PMOS 没关死：</span>控制逻辑想把它关掉，可栅极"高"只有 1.8V，Vgs = 1.8 − 3.3 = −1.5V，仍然超过阈值。结果{mode === 'od' ? '开漏' : '输入'}模式下引脚还是被 PMOS 推到了 3.3V，{mode === 'od' ? '和别的设备共线时一样会打架' : '外面想把它拉低就会打架'}。</>;
  } else if (P) {
    v = VDD;
    note = <>栅极 0V，PMOS 的源极在 3.3V，Vgs = −3.3V，<b>PMOS 导通</b>；NMOS 的源极在 0V，Vgs = 0，断开。引脚接到 VCC，输出 3.3V。注意栅极低、引脚高——内部逻辑已经把 ODR 取过反了。</>;
  } else if (N) {
    v = 0;
    note = <>栅极 3.3V，NMOS 的 Vgs = 3.3V，<b>NMOS 导通</b>；PMOS 的 Vgs = 0，断开。引脚接到 GND，输出 0V。{pu && <>外部上拉电阻上有 3.3V ÷ 4.7kΩ ≈ 0.7mA 流过 NMOS 到地。</>}</>;
    if (pu) flow = 'M880 52 V200 H600 V348';
  } else if (pu) {
    v = VDD;
    note = mode === 'od'
      ? <>开漏写 1：<b>两个管子都断开</b>，芯片只是"松手"。引脚的 3.3V 是外部上拉电阻给的，电阻另一头接 5V 就是 5V（引脚要支持 5V）。</>
      : <>输入模式：两个管子都断开，引脚电平完全由外面决定，这里被上拉电阻拉到 3.3V。</>;
  } else {
    v = null;
    note = <>两个管子都断开，外面也没有上拉，<span className="bad">引脚悬空，电压不确定</span>，手靠近都可能改变读数。{mode === 'od' ? '开漏输出必须配上拉电阻。' : '打开"外部上拉电阻"试试。'}</>;
  }
  const rd = readBit(v);
  const pinTxt = v == null ? '悬空 · ?' : P && N ? `约 ${fv(v)} · 打架` : `${fv(v)} · ${v > 1.6 ? '高' : '低'}`;
  const pinCol = v == null || (P && N) ? C.bad : C.ink;
  const ext = pu;

  return (
    <Fig
      controls={<>
        <Seg label="模式" value={mode} onChange={setMode} options={MODES} />
        {mode !== 'in' && <Seg label="ODR 写" value={bit} onChange={setBit} options={[[1, '1'], [0, '0']]} />}
        <Toggle on={pu} onChange={setPu}>外部上拉电阻</Toggle>
        <Toggle on={noShift} onChange={setNoShift}>去掉电平转换</Toggle>
      </>}
      caption={note}
    >
      <svg viewBox="0 0 1000 420">
        <defs>
          <marker id="pin-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill={C.ink} />
          </marker>
        </defs>
        {/* 芯片 + 两个电压域 */}
        <rect x="16" y="14" width="744" height="392" rx="16" fill="none" stroke={C.rule} strokeWidth="1.6" />
        <rect x="26" y="24" width="292" height="372" rx="12" fill={C.lo} />
        <rect x="326" y="24" width="424" height="372" rx="12" fill={C.lo} opacity="0.55" />
        <T x={38} y={44} a="start" fs={12} w={700} c={C.ink2}>核心电压域 · 1.8V</T>
        <T x={338} y={44} a="start" fs={12} w={700} c={C.ink2}>IO 电压域 · 3.3V</T>

        {/* 寄存器和逻辑 */}
        <Blk x={40} y={70} w={120} h={52} t="模式寄存器" s={MODES.find((m) => m[0] === mode)[1]} />
        <Blk x={40} y={170} w={120} h={60} t="ODR 寄存器" s={mode === 'in' ? '（不用）' : `这一位 = ${bit}`} on={mode !== 'in'} />
        <T x={100} y={252} fs={10.5} mono>F103: 0x4001080C</T>
        <Blk x={186} y={110} w={116} h={130} t="控制逻辑" s="算两个栅极" />
        <Arrow d="M160 96 H172 V140 H184" />
        <Arrow d="M160 200 H184" />

        <Blk x={350} y={110} w={120} h={130} t={noShift ? '（被去掉）' : '电平转换'} s={noShift ? '栅极高 = 1.8V' : '1.8V → 3.3V'} bad={noShift} />
        <T x={410} y={262} fs={10.5} c={C.mute}>+ 预驱动（逐级放大）</T>
        <Arrow d="M302 140 H348" />
        <Arrow d="M302 210 H348" />

        {/* 输出级 */}
        <path d="M540 52 H660" stroke={C.ink} strokeWidth="1.8" />
        <T x={668} y={56} a="start" fs={11.5} w={700}>VCC 3.3V</T>
        <path d="M600 52 V84 M600 124 V276 M600 316 V348" stroke={C.ink} strokeWidth="2" />
        <Gnd x={600} y={348} />
        {flow && <Flow d={flow} color={flowBad ? C.bad : C.acc} dur={flowBad ? 0.9 : 1.8} n={flowBad ? 5 : 3} />}
        <path d={`M470 140 H${600 - 32}`} stroke={C.ctl} strokeWidth="1.8" fill="none" />
        <path d={`M470 210 H520 V296 H${600 - 32}`} stroke={C.ctl} strokeWidth="1.8" fill="none" />
        <Mos x={600} y={84} kind="PMOS" on={P && !pHalf} half={pHalf} gate={gp} vgs={gp - VDD} dim={mode !== 'pp' && !P} />
        <Mos x={600} y={276} kind="NMOS" on={N} gate={gn} vgs={gn} />
        <circle cx="600" cy="200" r="4.5" fill={C.ink} />

        {/* 引脚和外部 */}
        <path d="M600 200 H760" stroke={C.ink} strokeWidth="2.2" />
        <rect x="752" y="190" width="18" height="20" rx="3" fill={C.cu} />
        <T x={761} y={182} fs={11} w={700}>引脚</T>
        <path d="M770 200 H940" stroke={C.ink} strokeWidth="2.2" />
        <g opacity={ext ? 1 : 0.18}>
          <path d="M840 52 H920" stroke={C.ink} strokeWidth="1.8" />
          <T x={880} y={44} fs={11.5} w={700}>3.3V</T>
          <path d="M880 52 V108 M880 144 V200" stroke={C.ink} strokeWidth="1.8" />
          <Res x={880} y={126} vert v={`${R_PU}k`} />
          <T x={900} y={92} a="start" fs={11}>上拉</T>
        </g>
        <circle cx="880" cy="200" r="4" fill={ext ? C.ink : 'none'} />
        <T x={870} y={250} fs={15} w={800} c={pinCol} mono>{pinTxt}</T>
        <T x={870} y={272} fs={11} c={C.ink2}>线上电压</T>

        {/* 输入回读 */}
        <path d="M700 200 V386 H302" stroke={C.ink} strokeWidth="1.4" strokeDasharray="5 4" fill="none" markerEnd="url(#pin-arr)" />
        <T x={500} y={378} fs={11} c={C.ink2}>施密特触发器：一直在读引脚上的真实电压</T>
        <Blk x={186} y={300} w={116} h={60} t="IDR 寄存器" s={rd == null ? '读到 ?' : `读到 ${rd}`} bad={rd == null} on={rd != null} />

      </svg>
    </Fig>
  );
}

/* ---------------- 视图 2：两个芯片接同一根线 ---------------- */
function Stage({ x, w1, mode, label, rd, side }) {
  const P = mode === 'pp' && w1, N = !w1;
  const rx = side === 'left' ? 28 : 700;
  return (
    <g>
      <rect x={rx} y="24" width="272" height="320" rx="14" fill={C.lo} stroke={C.rule} />
      <T x={rx + 136} y={46} fs={12.5} w={700} c={C.ink2}>{label}</T>
      <path d={`M${x - 50} 70 H${x + 50}`} stroke={C.ink} strokeWidth="1.8" />
      <T x={x} y={64} fs={10.5}>VCC</T>
      <path d={`M${x} 70 V92 M${x} 132 V246 M${x} 286 V310`} stroke={C.ink} strokeWidth="2" />
      <Gnd x={x} y={310} />
      <Mos x={x} y={92} kind="PMOS" on={P} dim={mode === 'od'} side={side === 'left' ? 'left' : 'right'} />
      <Mos x={x} y={246} kind="NMOS" on={N} side={side === 'left' ? 'left' : 'right'} />
      <circle cx={x} cy="190" r="4.5" fill={C.ink} />
      <T x={side === 'left' ? rx + 20 : rx + 252} y={182} a={side === 'left' ? 'start' : 'end'} fs={12} w={700}>{`写 ${w1 ? 1 : 0}`}</T>
      <T x={side === 'left' ? rx + 20 : rx + 252} y={204} a={side === 'left' ? 'start' : 'end'} fs={12} w={700} c={rd == null ? C.bad : C.ctl}>{rd == null ? '读到 ?' : `读到 ${rd}`}</T>
    </g>
  );
}

function TwoChips() {
  const [mode, setMode] = useState('od');
  const [a, setA] = useState(1);
  const [b, setB] = useState(1);
  const ax = 210, bx = 790;
  let v, flow = null, bad = false, note;
  if (mode === 'pp') {
    if (a === b) {
      v = a ? VDD : 0;
      note = <>推挽，两边写的一样，线上就是 {a ? '3.3V' : '0V'}，看起来没问题。把其中一边改成另一个值试试。</>;
    } else {
      v = VDD / 2; bad = true;
      flow = a ? `M${ax} 70 V190 H${bx} V310` : `M${bx} 70 V190 H${ax} V310`;
      note = <><span className="bad">短路：</span>{a ? 'A' : 'B'} 的 PMOS 把线接到 VCC，{a ? 'B' : 'A'} 的 NMOS 把线接到 GND，电流只受两个管子的导通电阻限制（几十 mA 量级，示意）。线上电压卡在中间，两边都读不准，时间长了会损坏引脚。<b>所以多个设备共用一根线时不能用推挽。</b></>;
    }
  } else {
    v = a && b ? VDD : 0;
    if (!a || !b) {
      const who = !a ? ax : bx;
      flow = `M500 52 V190 H${who} V310`;
    }
    note = a && b
      ? <>开漏，两边都写 1，也就是都松手，线被上拉电阻拉到 3.3V，两边都读到 1。</>
      : <>开漏，{!a && !b ? '两边都在拉低' : `${!a ? 'A' : 'B'} 在拉低`}，线就是 0V。电流只是经过上拉电阻的约 0.7mA，没人会坏。{a !== b && <><b>写 1 的那一边读回来是 0</b>，它就知道有别人在拉低。I2C 的应答、时钟拉伸、多主机仲裁都靠这一点。</>}</>;
  }
  const rd = bad ? null : readBit(v);
  const busCol = bad ? C.bad : C.ink;
  return (
    <Fig
      controls={<>
        <Seg label="两边都用" value={mode} onChange={setMode} options={[['pp', '推挽'], ['od', '开漏 + 上拉']]} />
        <Seg label="A 写" value={a} onChange={setA} options={[[1, '1'], [0, '0']]} />
        <Seg label="B 写" value={b} onChange={setB} options={[[1, '1'], [0, '0']]} />
      </>}
      caption={note}
    >
      <svg viewBox="0 0 1000 360">
        {flow && <Flow d={flow} color={bad ? C.bad : C.acc} dur={bad ? 0.9 : 1.8} n={bad ? 6 : 3} />}
        <Stage x={ax} w1={a} mode={mode} label="芯片 A（比如 MCU）" rd={rd} side="left" />
        <Stage x={bx} w1={b} mode={mode} label="芯片 B（比如传感器）" rd={rd} side="right" />
        <path d={`M${ax} 190 H${bx}`} stroke={busCol} strokeWidth="3" />
        <T x={500} y={218} fs={12} c={C.ink2}>同一根线（比如 I2C 的 SDA）</T>
        <g opacity={mode === 'od' ? 1 : 0.15}>
          <path d="M460 52 H540" stroke={C.ink} strokeWidth="1.8" />
          <T x={500} y={44} fs={11.5} w={700}>3.3V</T>
          <path d="M500 52 V100 M500 136 V190" stroke={C.ink} strokeWidth="1.8" />
          <Res x={500} y={118} vert v={`${R_PU}k`} />
          <circle cx="500" cy="190" r="4" fill={C.ink} />
        </g>
        <T x={500} y={262} fs={16} w={800} mono c={busCol}>{bad ? '约 1.65V · 打架' : `${fv(v)} · ${v ? '高' : '低'}`}</T>
        <T x={500} y={284} fs={11} c={C.ink2}>线上电压</T>
      </svg>
    </Fig>
  );
}

function PinFig() {
  const [view, setView] = useState('one');
  return (
    <div>
      <div className="clk-switch">
        <Seg label="看" value={view} onChange={setView} options={[['one', '一个引脚里面'], ['two', '两个芯片接一根线']]} />
      </div>
      {view === 'one' ? <OnePin /> : <TwoChips />}
    </div>
  );
}

export const PIN = {
  after: '/mcu/gpio', path: '/mcu/pin-inside',
  no: '引脚内部', kicker: '片上外设', title: '引脚里面：寄存器怎么变成高低电平', Fig: PinFig,
  one: '代码里写一个 1，引脚就变成 3.3V。中间发生了什么？寄存器其实是一排存 0/1 的小电路，它的输出线经过控制逻辑、电平转换，最后去开关一对 MOS 管。推挽和开漏，就是这对管子用一个还是用两个。',
  points: [
    { t: '高低电平就是电压', d: '3.3V 的芯片，线上接近 3.3V 叫高（1），接近 0V 叫低（0）。读的时候看电压落在哪个区间：大约高于 0.7×VDD 算 1，低于 0.3×VDD 算 0，中间不保证。具体门限看数据手册里的 VIH、VIL。' },
    { t: '寄存器是一排开关', d: '每一位是一个触发器，存 1 时它的输出线是高电平。外设寄存器的特别之处，是这根输出线接到了硬件上。STM32F103 上写地址 0x4001080C（GPIOA 的 ODR）的第 5 位，最后就是去开关 PA5 的那对 MOS 管。' },
    { t: '输出级是一对 MOS 管', d: '上面是 PMOS，源极接 VCC；下面是 NMOS，源极接 GND；两个漏极连在一起就是引脚。NMOS 栅极比源极（0V）高过阈值就导通；PMOS 栅极比源极（3.3V）低过阈值才导通。所以栅极给 0V 时 PMOS 通、引脚高，给 3.3V 时 NMOS 通、引脚低。' },
    { t: '为什么不把寄存器直接接到引脚', d: '一是力气：内部的管子极小，带不动 LED 和外面几十 pF 的走线，要一级级放大。二是电压：F103 核心只有 1.8V，引脚要 3.3V。三是功能：引脚还要能当输入（两个管子都关）、交给串口等外设控制、做模拟输入。四是保护：外面有静电、短路和干扰，要有保护二极管和缓冲隔开。' },
    { t: '推挽和开漏是同一套硬件', d: '两个栅极由控制逻辑分开驱动。推挽：两个管子轮流导通，高低都能主动输出。开漏：PMOS 永远关着，写 0 时 NMOS 拉低，写 1 时两个都关、引脚悬空，高电平靠外部上拉电阻。改模式寄存器的一位就能切换。' },
    { t: '开漏的用处和代价', d: '多个设备共用一根线不会短路（I2C）；写 1 后回读，能发现别人在拉低；上拉接 5V 就能输出 5V（引脚要标 FT）；几个芯片的报警输出可以并在一根线上。代价是高电平靠电阻慢慢充上去，上升沿慢，跑不快。' },
    { t: '切换瞬间会短暂直通', d: '栅极从低变高的过程中会经过中间电压，两个管子同时半通几纳秒，产生一个电流尖峰。芯片里成千上万个门一起翻转，这就是电源脚要放 100nF 去耦电容的原因之一。大功率的 H 桥、DC-DC 上下管同时导通会烧管子，所以驱动里要加死区时间。' },
  ],
  pits: [
    { bad: '两个芯片的推挽输出接在同一根线上', good: '一个输出高、一个输出低就是短路。共用的线要用开漏加上拉，或者保证同一时刻只有一个在输出' },
    { bad: '配成开漏输出，写 1 读回来一直乱跳', good: '开漏写 1 只是松手，必须有上拉电阻（外部电阻，或芯片支持时打开内部上拉）' },
    { bad: '开漏上拉到 5V，但引脚不支持 5V', good: '高出 VDD 的电压会通过保护二极管灌进芯片电源。先查数据手册引脚表里有没有 FT 标记' },
    { bad: 'GPIO 速度一律选最高', good: '速度档其实是选多大的驱动管。边沿越陡干扰和振铃越大，点 LED、按键用低速就够' },
    { bad: '用开漏跑高速信号，波形变成三角波', good: '开漏上升沿靠电阻充电，快不起来。高速信号用推挽；必须开漏时减小上拉电阻、缩短走线' },
  ],
  ai: '我用 [STM32F103C8T6]。请对照 RM0008 里 GPIO "端口位基本结构" 那张图，按信号流向逐级讲解：\n从写 ODR 寄存器开始，经过哪些电路到达 P-MOS 和 N-MOS 的栅极，输入路径又是怎么回到 IDR 的。\n再分别说明推挽输出、开漏输出、上拉输入、复用推挽四种模式下，两个 MOS 管和上下拉电阻的状态。\n不确定的地方请直接说不确定，不要编造。',
  quiz: [
    { q: 'PMOS 的源极接 3.3V，栅极给 0V，它会？', a: ['断开，因为栅极等于 0', '导通，因为栅极比源极低 3.3V', '烧坏', '输出 0V'], ok: 1, why: 'PMOS 看的是栅极比源极低多少。Vgs = 0 − 3.3 = −3.3V，远超阈值，导通。' },
    { q: '开漏输出写 1 时，两个 MOS 管是什么状态？', a: ['PMOS 通，NMOS 断', 'PMOS 断，NMOS 通', '两个都断开', '两个都导通'], ok: 2, why: '开漏不用 PMOS，写 1 时 NMOS 也关掉，引脚悬空，靠上拉变高。' },
    { q: '两个芯片的推挽输出接在一起，A 写 1、B 写 0，会怎样？', a: ['线上是 1', '线上是 0', '从 A 的 PMOS 到 B 的 NMOS 短路，电压卡在中间', '没有影响'], ok: 2, why: 'VCC 穿过 A 的 PMOS 和 B 的 NMOS 直通到 GND。' },
    { q: '为什么输出级的栅极要先电平转换到 3.3V？', a: ['让引脚更快', '1.8V 关不死 PMOS，两个管子会同时导通', '省电', '为了兼容 5V'], ok: 1, why: 'PMOS 源极在 3.3V，栅极只有 1.8V 时 Vgs = −1.5V，还在导通。' },
  ],
};
