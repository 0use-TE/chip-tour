import React, { useState, useEffect, useReducer } from 'react';
import { C, Fig, Seg, Toggle, Range, T } from '../../lessons/kit.jsx';

/*
 * 数电基础（下）：触发器和寄存器、计数器和分频、移位寄存器、多路选择器和译码器、状态机
 * 引用的具体数值：
 *   STM32F103 定时器时钟 72MHz（APB 分频不为 1 时 ×2，见时钟树一课）；
 *   STM32F103 外设基地址和寄存器偏移（RM0008 存储器映射和各外设寄存器表）：
 *     TIM2 0x4000 0000（CNT 0x24、PSC 0x28、ARR 0x2C）；I2C1 0x4000 5400（DR 0x10、SR1 0x14）；
 *     GPIOA 0x4001 0800（CRL 0x00、CRH 0x04、IDR 0x08、ODR 0x0C、BSRR 0x10）；USART1 0x4001 3800（SR 0x00、DR 0x04、BRR 0x08）。
 *   STM32F407 PA9 复用功能：AF1 = TIM1_CH2，AF7 = USART1_TX（数据手册复用功能表）。
 *   UART 帧：起始位 0、数据低位在前、停止位 1；115200 波特率一位约 8.68µs。
 *   消抖用的 5ms 采样、连续 4 次（20ms）是经验值。
 */

const hx = (v, n = 2) => `0x${(v >>> 0).toString(16).toUpperCase().padStart(n, '0')}`;
const fHz = (f) => (f >= 1e6 ? `${+(f / 1e6).toFixed(3)}MHz` : f >= 1e3 ? `${+(f / 1e3).toFixed(3)}kHz` : `${+f.toFixed(3)}Hz`);
const wave = (vals, x0, w, base, amp) => {
  let d = `M${x0} ${base - vals[0] * amp}`;
  vals.forEach((v, j) => { d += ` V${base - v * amp} H${x0 + (j + 1) * w}`; });
  return d;
};

/* ---------------- 1. 触发器和寄存器 ---------------- */
function FlipFlopFig() {
  const [st, setSt] = useState({ d: 0x5a, q: 0x00, h: Array.from({ length: 4 }, () => ({ d: 0, c: 0, q: 0 })) });
  const push = (s, items) => ({ ...s, h: [...s.h, ...items].slice(-16) });
  const flip = (b) => setSt((s) => { const d = s.d ^ (1 << b); return push({ ...s, d }, [{ d: d & 1, c: 0, q: s.q & 1 }]); });
  const clock = () => setSt((s) => push({ ...s, q: s.d }, [{ d: s.d & 1, c: 1, q: s.d & 1 }, { d: s.d & 1, c: 0, q: s.d & 1 }]));
  const X = (i) => 230 + i * 62;
  const cell = (y, val, click) => Array.from({ length: 8 }, (_, i) => {
    const b = 7 - i, on = (val >> b) & 1;
    return (
      <g key={i} onClick={click ? () => flip(b) : undefined} style={click ? { cursor: 'pointer' } : undefined}>
        <rect x={X(i)} y={y} width="52" height="44" rx="8" fill={on ? (click ? C.ctl : C.acc) : C.paper} stroke={b === 0 ? C.ink : C.rule} strokeWidth={b === 0 ? 2.2 : 1.3} />
        <T x={X(i) + 26} y={y + 28} fs={17} w={800} mono c={on ? '#fff' : C.mute}>{on}</T>
      </g>
    );
  });
  const W = 44, x0 = 230;
  return (
    <Fig
      controls={<>
        <span className="seg-lbl">点上面一排改 D，再打一拍时钟</span>
        <button type="button" className="tgl on" onClick={clock}>↑ 打一拍时钟（上升沿）</button>
      </>}
      caption={<>D 怎么变，Q 都不跟着动；<b>只有时钟上升沿那一下，Q 才把 D 的值「拍」下来</b>，然后一直保持到下一个上升沿。这就是 D 触发器。8 个触发器并排、共用一个时钟，就是一个 8 位寄存器。CPU 写寄存器，就是先把数摆到 D 上，再给一个时钟沿。</>}
    >
      <svg viewBox="0 0 1000 360">
        <T x={40} y={36} a="start" fs={13} w={800} c={C.ink}>输入 D</T>
        <T x={40} y={54} a="start" fs={11.5} mono c={C.ink2}>{hx(st.d)}</T>
        {cell(18, st.d, true)}
        {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${X(i) + 26} 64 V92`} stroke={C.ink2} strokeWidth="1.5" strokeDasharray="4 3" />)}
        <T x={770} y={84} a="start" fs={11.5} c={C.ink2}>时钟上升沿时一起复制</T>
        <T x={40} y={118} a="start" fs={13} w={800} c={C.ink}>输出 Q</T>
        <T x={40} y={136} a="start" fs={11.5} mono c={C.ink2}>{hx(st.q)}</T>
        {cell(100, st.q, false)}
        <T x={X(7) + 26} y={162} fs={11} c={C.ink}>第 0 位 ↓ 波形</T>
        {[['D（第 0 位）', 220, st.h.map((e) => e.d), C.ctl], ['CLK', 270, st.h.map((e) => e.c), C.ink], ['Q（第 0 位）', 320, st.h.map((e) => e.q), C.acc]].map(([n, base, vals, col]) => (
          <g key={n}>
            <T x={40} y={base - 8} a="start" fs={12.5} w={700} c={C.ink}>{n}</T>
            <path d={`M${x0} ${base} H${x0 + 16 * W}`} stroke={C.rule} strokeWidth="1" />
            <path d={wave(vals, x0, W, base, 30)} fill="none" stroke={col} strokeWidth="2.6" />
          </g>
        ))}
        {st.h.map((e, j) => (e.c && (j === 0 || !st.h[j - 1].c) ? <path key={j} d={`M${x0 + j * W} 186 V330`} stroke={C.acc} strokeWidth="1.2" strokeDasharray="3 3" /> : null))}
      </svg>
    </Fig>
  );
}

/* ---------------- 2. 计数器和分频 ---------------- */
function useTicker(ms, on = true) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!on) return undefined;
    const id = setInterval(() => setN((x) => x + 1), ms);
    return () => clearInterval(id);
  }, [ms, on]);
  return n;
}
function CounterFig() {
  const [psc, setPsc] = useState(71);
  const [arr, setArr] = useState(999);
  const [pct, setPct] = useState(30);
  const n = useTicker(40);
  const FIN = 72e6;
  const fcnt = FIN / (psc + 1), fout = fcnt / (arr + 1);
  const ccr = Math.round((pct / 100) * (arr + 1));
  const ph = (n % 150) / 50; // 3 个周期慢放
  const cnt = Math.floor((ph % 1) * (arr + 1));
  const out = cnt < ccr ? 1 : 0;
  const x0 = 470, W = 480, per = W / 3;
  let pwm = `M${x0} 250`;
  for (let k = 0; k < 3; k += 1) pwm += ` V${ccr > 0 ? 200 : 250} H${x0 + k * per + (per * ccr) / (arr + 1)} V250 H${x0 + (k + 1) * per}`;
  let saw = '';
  for (let k = 0; k < 3; k += 1) saw += `M${x0 + k * per} 160 L${x0 + (k + 1) * per} 70 `;
  const cy = 160 - (90 * ccr) / (arr + 1);
  return (
    <Fig
      controls={<>
        <Seg label="PSC" value={psc} onChange={setPsc} options={[[0, '0'], [71, '71'], [7199, '7199']]} />
        <Seg label="ARR" value={arr} onChange={setArr} options={[[99, '99'], [999, '999'], [9999, '9999']]} />
        <Range label="CCR（占空比）" value={pct} onChange={setPct} min={0} max={100} fmt={(x) => `${x}%`} />
      </>}
      caption={<>定时器就是两个串起来的计数器：<b>预分频器</b>每数 PSC+1 个输入时钟，主计数器 CNT 加 1；CNT 从 0 数到 ARR 就回到 0，产生一次溢出（更新事件）。所以频率 = 72MHz ÷ (PSC+1) ÷ (ARR+1) = <b>{fHz(fout)}</b>。再拿 CNT 和 CCR 比大小：CNT &lt; CCR 时输出高，就是占空比 {pct}% 的 PWM。串口波特率、I2C 的 SCL 也是这样数出来的。（动画是慢放的）</>}
    >
      <svg viewBox="0 0 1000 290">
        <rect x={30} y={60} width="120" height="64" rx="10" fill={C.paper} stroke={C.ink} strokeWidth="1.4" />
        <T x={90} y={88} fs={12.5} w={700} c={C.ink}>定时器时钟</T>
        <T x={90} y={108} fs={12} mono c={C.ctl} w={700}>72MHz</T>
        <path d="M150 92 H170" stroke={C.ink} strokeWidth="1.6" />
        <rect x={170} y={60} width="110" height="64" rx="10" fill={C.paper} stroke={C.ink} strokeWidth="1.4" />
        <T x={225} y={88} fs={12.5} w={700} c={C.ink}>预分频器</T>
        <T x={225} y={108} fs={12} mono c={C.ink2}>{`÷ ${psc + 1}`}</T>
        <path d="M280 92 H340" stroke={C.ink} strokeWidth="1.6" />
        <T x={310} y={84} fs={11} mono w={700} c={C.ctl}>{fHz(fcnt)}</T>
        <rect x={340} y={50} width="110" height="120" rx="10" fill={C.paper} stroke={C.acc} strokeWidth="2" />
        <T x={395} y={74} fs={12.5} w={700} c={C.ink}>CNT</T>
        <T x={395} y={104} fs={18} mono w={800} c={C.acc}>{cnt}</T>
        <T x={395} y={128} fs={11} mono c={C.ink2}>{`0 → ${arr}`}</T>
        <T x={395} y={150} fs={11} mono c={C.ink2}>{`CCR = ${ccr}`}</T>
        <T x={40} y={200} a="start" fs={12.5} w={700} c={C.ink}>{`频率 = 72MHz ÷ ${psc + 1} ÷ ${arr + 1}`}</T>
        <T x={40} y={226} a="start" fs={20} w={800} mono c={C.ok}>{fHz(fout)}</T>
        <T x={40} y={256} a="start" fs={12} c={C.ink2}>{`周期 ${fout >= 1 ? `${+(1000 / fout).toFixed(3)}ms` : `${+(1 / fout).toFixed(2)}s`}，CCR 让高电平占 ${pct}%`}</T>
        {/* CNT 锯齿 + PWM */}
        <T x={x0} y={56} a="start" fs={12} w={700} c={C.ink}>CNT 的值</T>
        <path d={`M${x0} ${cy} H${x0 + W}`} stroke={C.ctl} strokeWidth="1.4" strokeDasharray="5 4" />
        <T x={x0 + W + 6} y={cy + 4} a="start" fs={11} w={700} c={C.ctl}>CCR</T>
        <T x={x0 + W + 6} y={74} a="start" fs={11} c={C.ink2}>ARR</T>
        <path d={saw} stroke={C.acc} strokeWidth="2.4" fill="none" />
        <T x={x0} y={192} a="start" fs={12} w={700} c={C.ink}>PWM 输出</T>
        <path d={pwm} stroke={C.ink} strokeWidth="2.4" fill="none" />
        {[1, 2].map((k) => <T key={k} x={x0 + k * per} y={278} fs={10.5} c={C.bad}>溢出</T>)}
        <path d={`M${x0 + ph * per} 60 V262`} stroke={C.bad} strokeWidth="1.6" />
        <circle cx={x0 + ph * per} cy={out ? 200 : 250} r="5" fill={C.bad} />
      </svg>
    </Fig>
  );
}

/* ---------------- 3. 移位寄存器（串口发送） ---------------- */
const CHARS = [[0x41, "'A'"], [0x55, "'U'"], [0x37, "'7'"]];
function ShiftFig() {
  const [ch, setCh] = useState(0x41);
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(false);
  const n = useTicker(800, auto);
  useEffect(() => { if (auto) setStep((s) => (s >= 10 ? 0 : s + 1)); }, [n, auto]);
  // 线上要发的 10 位：起始 0、D0..D7、停止 1
  const frame = [0, ...Array.from({ length: 8 }, (_, k) => (ch >> k) & 1), 1];
  const sent = step; // 已经上线的位数（step=1 表示起始位在线上）
  const reg = step <= 1 ? ch : step <= 9 ? ch >> (step - 2) : 0;
  const empty = step <= 1 ? 0 : step <= 9 ? step - 2 : 8;
  const curBit = step >= 2 && step <= 9 ? step - 2 : null;
  const X = (i) => 140 + i * 60;
  const x0 = 120, W = 74;
  const lab = ['起始', 'D0', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', '停止'];
  const shown = [1, ...frame.slice(0, sent)];
  const desc = step === 0 ? <>CPU 把 {CHARS.find((c) => c[0] === ch)?.[1]}（{hx(ch)}）写进数据寄存器，硬件把它装进<b>移位寄存器</b>。线上空闲时保持高电平。</>
    : step === 1 ? <>先发一位<b>起始位 0</b>：线从高变低，接收方看到这个下降沿就开始计时。</>
      : step <= 9 ? <>把移位寄存器<b>最低位</b>放到线上（D{curBit} = {frame[step - 1]}），然后整体右移一格。每一位持续 1 ÷ 115200 ≈ 8.68µs。</>
        : <>8 位发完，再发<b>停止位 1</b>，线回到空闲的高电平。接收方那边是反过来：一位一位移进自己的移位寄存器，凑满 8 位交给 CPU。</>;
  return (
    <Fig
      controls={<>
        <Seg label="发送" value={ch} onChange={(v) => { setCh(v); setStep(0); }} options={CHARS} />
        <button type="button" className="tgl" onClick={() => setStep((s) => (s >= 10 ? 0 : s + 1))}>{step >= 10 ? '重来' : '下一位'}</button>
        <Toggle on={auto} onChange={setAuto}>自动播放</Toggle>
      </>}
      caption={desc}
    >
      <svg viewBox="0 0 1000 300">
        <T x={40} y={44} a="start" fs={13} w={800} c={C.ink}>移位寄存器</T>
        <T x={40} y={62} a="start" fs={11} c={C.ink2}>每发一位右移一格</T>
        {Array.from({ length: 8 }, (_, i) => {
          const b = 7 - i, isEmpty = b >= 8 - empty, on = !isEmpty && ((reg >> b) & 1);
          const out = b === 0 && curBit != null;
          return (
            <g key={i}>
              <rect x={X(i)} y={26} width="52" height="44" rx="8" fill={isEmpty ? C.lo : on ? C.acc : C.paper} stroke={out ? C.bad : C.rule} strokeWidth={out ? 2.6 : 1.3} strokeDasharray={isEmpty ? '4 3' : undefined} />
              <T x={X(i) + 26} y={54} fs={17} w={800} mono c={isEmpty ? C.mute : on ? '#fff' : C.mute}>{isEmpty ? '' : on}</T>
            </g>
          );
        })}
        <path d={`M${X(7) + 52} 48 H${X(7) + 100} V130`} stroke={C.bad} strokeWidth="2" fill="none" markerEnd="url(#sh-a)" />
        <T x={X(7) + 108} y={90} a="start" fs={11.5} w={700} c={C.bad}>最低位先出去</T>
        <defs><marker id="sh-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill={C.bad} /></marker></defs>
        <T x={40} y={186} a="start" fs={13} w={800} c={C.ink}>TX 线</T>
        <path d={`M${x0 - 40} 150 H${x0 + 11 * W}`} stroke={C.rule} strokeWidth="1" />
        <path d={`M${x0 - 40} 210 H${x0 + 11 * W}`} stroke={C.rule} strokeWidth="1" />
        <path d={wave(shown, x0 - W, W, 210, 60)} fill="none" stroke={C.acc} strokeWidth="2.8" />
        {lab.map((l, k) => (
          <g key={k} opacity={k < sent ? 1 : 0.35}>
            <T x={x0 + k * W + W / 2} y={236} fs={11.5} w={700} c={k === 0 || k === 9 ? C.ctl : C.ink}>{l}</T>
            <T x={x0 + k * W + W / 2} y={256} fs={13} mono w={800} c={C.ink2}>{k < sent ? frame[k] : '·'}</T>
          </g>
        ))}
        <T x={x0 - 20} y={276} a="start" fs={11} c={C.mute}>空闲 = 高</T>
      </svg>
    </Fig>
  );
}

/* ---------------- 4. 多路选择器和译码器 ---------------- */
const SRC = [
  { k: 'gpio', n: 'GPIO 输出（ODR 第 9 位）', reg: 'MODER9 = 01（输出）', w: [0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1] },
  { k: 'uart', n: 'USART1_TX', reg: 'MODER9 = 10（复用），AFRH 选 AF7', w: [1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1] },
  { k: 'tim', n: 'TIM1_CH2（PWM）', reg: 'MODER9 = 10（复用），AFRH 选 AF1', w: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0] },
];
function PinMux() {
  const [sel, setSel] = useState('uart');
  const i = SRC.findIndex((s) => s.k === sel);
  const ys = [60, 130, 200];
  return (
    <Fig
      controls={<Seg label="PA9 用作" value={sel} onChange={setSel} options={SRC.map((s) => [s.k, s.n.split('（')[0]])} />}
      caption={<>芯片里好几个外设都想用 PA9 这个引脚，中间放一个<b>多路选择器</b>：选择信号是几位二进制数，决定把哪一路接到引脚上。这几位就来自模式寄存器。以 STM32F407 为例：{SRC[i].reg}。F103 没有 AF 编号，靠 CRH 里设成「复用输出」再打开对应外设来选，原理一样。</>}
    >
      <svg viewBox="0 0 1000 290">
        {SRC.map((s, k) => (
          <g key={s.k} opacity={k === i ? 1 : 0.4}>
            <T x={30} y={ys[k] + 4} a="start" fs={12.5} w={k === i ? 800 : 500} c={C.ink}>{s.n}</T>
            <path d={wave(s.w, 250, 14, ys[k] + 12, 24)} fill="none" stroke={k === i ? C.acc : C.ink2} strokeWidth="2" />
            <path d={`M418 ${ys[k]} H470`} stroke={k === i ? C.acc : C.ink2} strokeWidth={k === i ? 3 : 1.6} />
          </g>
        ))}
        <path d="M470 30 L590 70 V190 L470 230 Z" fill={C.paper} stroke={C.ink} strokeWidth="2.2" />
        <T x={530} y={126} fs={13} w={800} c={C.ink}>MUX</T>
        <path d={`M470 ${ys[i]} L590 130`} stroke={C.acc} strokeWidth="3" />
        <path d="M530 210 V262" stroke={C.ctl} strokeWidth="2" />
        <T x={530} y={280} fs={11.5} w={700} c={C.ctl}>选择信号：模式寄存器的几位</T>
        <path d="M590 130 H700" stroke={C.acc} strokeWidth="3" />
        <rect x={700} y={118} width="22" height="24" rx="3" fill={C.cu} />
        <T x={711} y={108} fs={12} w={800}>PA9</T>
        <path d={wave(SRC[i].w, 740, 18, 142, 24)} fill="none" stroke={C.acc} strokeWidth="2.4" />
      </svg>
    </Fig>
  );
}
const BLOCKS = [
  { n: 'TIM2', base: 0x40000000, regs: [['CNT', 0x24], ['PSC', 0x28], ['ARR', 0x2c]] },
  { n: 'I2C1', base: 0x40005400, regs: [['CR1', 0x00], ['DR', 0x10], ['SR1', 0x14]] },
  { n: 'GPIOA', base: 0x40010800, regs: [['IDR', 0x08], ['ODR', 0x0c], ['BSRR', 0x10]] },
  { n: 'USART1', base: 0x40013800, regs: [['SR', 0x00], ['DR', 0x04], ['BRR', 0x08]] },
];
const ADDRS = [['GPIOA->ODR', 2, 1], ['GPIOA->IDR', 2, 0], ['USART1->DR', 3, 1], ['I2C1->DR', 1, 1], ['TIM2->CNT', 0, 0]];
function AddrDecode() {
  const [a, setA] = useState(0);
  const [, bi, ri] = ADDRS[a];
  const B = BLOCKS[bi], R = B.regs[ri];
  const addr = B.base + R[1];
  return (
    <Fig
      controls={<Seg label="代码里访问" value={a} onChange={setA} options={ADDRS.map((x, k) => [k, x[0]])} />}
      caption={<>CPU 往地址 {hx(addr, 8)} 写数据时，总线上的<b>译码器</b>看地址的高位，决定选中哪一个外设（只有一个输出有效，其余都不理）；外设内部再看低位的<b>偏移</b>，选中具体的寄存器。所以 GPIOA-&gt;ODR 在 C 语言里只是「基地址 {hx(B.base, 8)} + 偏移 {hx(R[1])}」这个数。地址都是 STM32F103 的。</>}
    >
      <svg viewBox="0 0 1000 300">
        <T x={40} y={40} a="start" fs={12.5} w={700} c={C.ink2}>地址</T>
        <T x={40} y={72} a="start" fs={26} w={800} mono c={C.ink}>{hx(addr, 8)}</T>
        <T x={40} y={100} a="start" fs={12} mono c={C.ctl}>{`基地址 ${hx(B.base, 8)}`}</T>
        <T x={40} y={120} a="start" fs={12} mono c={C.acc}>{`+ 偏移 ${hx(R[1])}`}</T>
        <path d="M250 64 H300" stroke={C.ink} strokeWidth="2" />
        <rect x={300} y={30} width="120" height="240" rx="12" fill={C.paper} stroke={C.ink} strokeWidth="2" />
        <T x={360} y={142} fs={13} w={800} c={C.ink}>地址</T>
        <T x={360} y={162} fs={13} w={800} c={C.ink}>译码器</T>
        {BLOCKS.map((b, k) => {
          const y = 36 + k * 64, on = k === bi;
          return (
            <g key={b.n} opacity={on ? 1 : 0.45}>
              <path d={`M420 ${y + 26} H500`} stroke={on ? C.ctl : C.ink2} strokeWidth={on ? 3 : 1.4} />
              <T x={460} y={y + 20} fs={10.5} c={on ? C.ctl : C.mute} w={700}>{on ? '选中' : ''}</T>
              <rect x={500} y={y} width="460" height="52" rx="10" fill={on ? C.paper : C.lo} stroke={on ? C.ctl : C.rule} strokeWidth={on ? 2.2 : 1.2} />
              <T x={520} y={y + 22} a="start" fs={13} w={800} c={C.ink}>{b.n}</T>
              <T x={520} y={y + 40} a="start" fs={10.5} mono c={C.ink2}>{hx(b.base, 8)}</T>
              {b.regs.map(([rn, off], j) => {
                const hot = on && j === ri;
                return (
                  <g key={rn}>
                    <rect x={640 + j * 106} y={y + 10} width="96" height="32" rx="6" fill={hot ? C.acc : 'none'} stroke={hot ? C.acc : C.rule} />
                    <T x={688 + j * 106} y={y + 31} fs={11.5} mono w={hot ? 800 : 500} c={hot ? '#fff' : C.ink2}>{`${rn} +${hx(off)}`}</T>
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
    </Fig>
  );
}
function MuxFig() {
  const [v, setV] = useState('pin');
  return (
    <div>
      <div className="clk-switch"><Seg label="看" value={v} onChange={setV} options={[['pin', '引脚复用（多路选择器）'], ['addr', '寄存器地址（译码器）']]} /></div>
      {v === 'pin' ? <PinMux /> : <AddrDecode />}
    </div>
  );
}

/* ---------------- 5. 状态机（按键消抖） ---------------- */
const N_OK = 4;
const ST = {
  idle: { n: '松开', x: 150, y: 80 },
  pw: { n: '可能按下', x: 420, y: 80 },
  pr: { n: '按下', x: 420, y: 230 },
  rw: { n: '可能松开', x: 150, y: 230 },
};
function fsmStep(s, raw) {
  switch (s.st) {
    case 'idle': return raw ? { ...s, st: 'pw', cnt: 1 } : s;
    case 'pw': if (!raw) return { ...s, st: 'idle', cnt: 0 }; return s.cnt + 1 >= N_OK ? { ...s, st: 'pr', cnt: 0, presses: s.presses + 1 } : { ...s, cnt: s.cnt + 1 };
    case 'pr': return raw ? s : { ...s, st: 'rw', cnt: 1 };
    case 'rw': if (raw) return { ...s, st: 'pr', cnt: 0 }; return s.cnt + 1 >= N_OK ? { ...s, st: 'idle', cnt: 0 } : { ...s, cnt: s.cnt + 1 };
    default: return s;
  }
}
const INIT = { st: 'idle', cnt: 0, presses: 0, held: 0, bounce: true, q: [], hist: Array(32).fill([0, 0]), naive: 0, last: 0 };
function reducer(s, a) {
  if (a.t === 'hold') {
    const q = s.bounce ? [a.v, 1 - a.v, a.v, 1 - a.v, a.v] : [];
    return { ...s, held: a.v, q };
  }
  if (a.t === 'bounce') return { ...s, bounce: a.v };
  if (a.t === 'reset') return { ...INIT, bounce: s.bounce };
  // tick
  const raw = s.q.length ? s.q[0] : s.held;
  const n = fsmStep(s, raw);
  const out = n.st === 'pr' || n.st === 'rw' ? 1 : 0;
  return { ...n, q: s.q.slice(1), hist: [...s.hist.slice(1), [raw, out]], naive: s.naive + (raw && !s.last ? 1 : 0), last: raw };
}
function FsmFig() {
  const [s, dispatch] = useReducer(reducer, INIT);
  useEffect(() => {
    const id = setInterval(() => dispatch({ t: 'tick' }), 220);
    return () => clearInterval(id);
  }, []);
  const arrow = (from, to, label, dx = 0, dy = 0) => {
    const A = ST[from], B = ST[to];
    const ang = Math.atan2(B.y - A.y, B.x - A.x), r = 46;
    const x1 = A.x + Math.cos(ang) * r + dx, y1 = A.y + Math.sin(ang) * r + dy;
    const x2 = B.x - Math.cos(ang) * r + dx, y2 = B.y - Math.sin(ang) * r + dy;
    return (
      <g>
        <path d={`M${x1} ${y1} L${x2} ${y2}`} stroke={C.ink2} strokeWidth="1.6" markerEnd="url(#fsm-a)" />
        <T x={(x1 + x2) / 2 + (dy ? 0 : dx * 1.6)} y={(y1 + y2) / 2 + (dy ? dy * 1.8 : 4)} a={dx > 0 ? 'start' : dx < 0 ? 'end' : 'middle'} fs={11} c={C.ink2}>{label}</T>
      </g>
    );
  };
  const x0 = 590, w = 12;
  const desc = {
    idle: '松开：每 5ms 读一次按键，读到「按下」就进入「可能按下」，先别当真。',
    pw: `可能按下：要连续 ${N_OK} 次（20ms）都读到按下才算数（现在 ${s.cnt} 次）。中途又读到松开，说明是抖动，回到「松开」。`,
    pr: '按下：确认了，这一刻按下次数 +1。之后读到松开先进入「可能松开」。',
    rw: `可能松开：同样要连续 ${N_OK} 次读到松开才算真的松开（现在 ${s.cnt} 次），中途又读到按下就回到「按下」。`,
  }[s.st];
  return (
    <Fig
      controls={<>
        <Toggle on={!!s.held} onChange={(v) => dispatch({ t: 'hold', v: v ? 1 : 0 })}>按住按键</Toggle>
        <Toggle on={s.bounce} onChange={(v) => dispatch({ t: 'bounce', v })}>机械抖动</Toggle>
        <button type="button" className="tgl" onClick={() => dispatch({ t: 'reset' })}>清零</button>
      </>}
      caption={<>{desc} 状态机的好处：每次只看「现在在哪个状态 + 这次读到什么」，决定下一步去哪，代码不卡住、不用 delay。</>}
    >
      <svg viewBox="0 0 1000 320">
        <defs><marker id="fsm-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill={C.ink2} /></marker></defs>
        {arrow('idle', 'pw', '读到按下', 0, -10)}
        {arrow('pw', 'idle', '又松开（抖动）', 0, 12)}
        {arrow('pw', 'pr', `连续 ${N_OK} 次按下`, 10, 0)}
        {arrow('pr', 'rw', '读到松开', 0, 10)}
        {arrow('rw', 'pr', '又按下（抖动）', 0, -12)}
        {arrow('rw', 'idle', `连续 ${N_OK} 次松开`, -10, 0)}
        {Object.entries(ST).map(([k, v]) => {
          const on = k === s.st;
          return (
            <g key={k}>
              <circle cx={v.x} cy={v.y} r="44" fill={on ? C.acc : C.paper} stroke={on ? C.acc : C.ink} strokeWidth={on ? 3 : 1.6} />
              <T x={v.x} y={v.y + 5} fs={14} w={800} c={on ? '#fff' : C.ink}>{v.n}</T>
            </g>
          );
        })}
        <T x={x0} y={46} a="start" fs={12.5} w={700} c={C.ink}>引脚原始读数（每 5ms 一次）</T>
        <path d={wave(s.hist.map((h) => h[0]), x0, w, 110, 40)} fill="none" stroke={C.ctl} strokeWidth="2.2" />
        <T x={x0} y={160} a="start" fs={12.5} w={700} c={C.ink}>状态机输出（消抖后）</T>
        <path d={wave(s.hist.map((h) => h[1]), x0, w, 224, 40)} fill="none" stroke={C.acc} strokeWidth="2.6" />
        <T x={x0} y={270} a="start" fs={13} c={C.ink2}>状态机数到的按下次数</T>
        <T x={x0 + 170} y={272} a="start" fs={20} w={800} mono c={C.ok}>{s.presses}</T>
        <T x={x0} y={300} a="start" fs={13} c={C.ink2}>不消抖、直接数上升沿</T>
        <T x={x0 + 170} y={302} a="start" fs={20} w={800} mono c={s.naive > s.presses ? C.bad : C.ink2}>{s.naive}</T>
      </svg>
    </Fig>
  );
}

const K = '数电基础';
export default {
  '/logic/flipflop': {
    no: '触发器', kicker: K, title: '触发器和寄存器：芯片怎么「记住」一个数', Fig: FlipFlopFig,
    one: '门电路只会根据输入马上算出输出，记不住东西。触发器能记住 1 位：它只在时钟的上升沿那一下看一眼输入，把值存下来，之后输入怎么变都不管。8 个、32 个触发器并排，就是寄存器。',
    points: [
      { t: 'D 触发器', d: '一个输入 D、一个时钟 CLK、一个输出 Q。时钟上升沿到来时，Q 变成 D 当时的值；其余时间 Q 保持不变。' },
      { t: '边沿触发', d: '只在边沿那一瞬间采样，所以 D 只要在边沿前后稳定一小段时间（建立时间、保持时间）就行，其余时间随便变。这就是「时序图」那课讲的东西。' },
      { t: '寄存器 = 一排触发器', d: '32 个 D 触发器共用一个时钟，就是 32 位寄存器。CPU 写寄存器，就是把数据放到 D 上，再给一个时钟沿把它存进去。' },
      { t: '整个芯片都按时钟走', d: 'CPU、外设内部都是「一堆门电路 + 一排排寄存器」：每个时钟沿，寄存器把门电路算好的结果存下来，作为下一拍的输入。这就是为什么说芯片是按节拍工作的，主频就是这个节拍。' },
      { t: '它就是存储器', d: 'CPU 里的寄存器、外设寄存器都是触发器做的，速度最快但占面积。RAM 用更小的结构存数据，Flash 则断电也不丢。' },
    ],
    pits: [
      { bad: '以为写完寄存器，外设立刻就变了', good: '写操作要经过总线，在之后的时钟沿才生效。有的外设（比如改时钟、开外设时钟后马上访问）手册会要求等几个周期或读一次回来确认' },
      { bad: '外部信号直接进芯片内部逻辑，偶尔出错', good: '外部信号和芯片时钟不同步，可能正好在边沿附近变化（亚稳态）。GPIO 输入内部已经做了同步，自己用 FPGA 时要加两级触发器' },
    ],
    ai: '请用 D 触发器解释：STM32 里 CPU 执行一条「写 GPIOA->ODR」的指令时，\n数据从 CPU 经过总线到达 ODR 寄存器，再到引脚上，大概经过了哪些时钟沿。不确定的细节请说明。',
    quiz: [
      { q: 'D 触发器的输出 Q 什么时候改变？', a: ['D 一变就变', '时钟上升沿时变成 D 的值', '时钟为高的整段时间都跟着 D', '从不改变'], ok: 1, why: '边沿触发：只在上升沿那一下采样。' },
      { q: '一个 32 位寄存器可以看成？', a: ['32 个与门', '32 个共用时钟的 D 触发器', '一个大电容', '32 根导线'], ok: 1, why: '每个触发器存 1 位。' },
    ],
  },
  '/logic/counter': {
    no: '计数器', kicker: K, title: '计数器和分频：定时器、波特率、SCL 都是数出来的', Fig: CounterFig,
    one: '计数器就是每来一个时钟就加 1 的寄存器。数到某个值归零，就把高频率「除」成了低频率，这叫分频。定时器、PWM、串口波特率、I2C 的时钟，本质都是计数器。',
    points: [
      { t: '计数器', d: '一个寄存器加一个加法器：每个时钟沿，寄存器存下「自己 + 1」。数到最大值再加 1 就回到 0。' },
      { t: '分频', d: '数到 N−1 就清零，每数 N 个输入时钟产生一次溢出，溢出的频率就是输入频率 ÷ N。时钟树里的各级分频器就是这样做的。' },
      { t: '定时器 = 两级计数器', d: '预分频器 PSC 先把 72MHz 除成好算的值（PSC = 71 时是 1MHz），主计数器 CNT 再从 0 数到 ARR。更新频率 = 72MHz ÷ (PSC+1) ÷ (ARR+1)。' },
      { t: 'PWM = 计数器 + 比较器', d: '拿 CNT 和 CCR 比：CNT < CCR 输出高，否则输出低。CCR 越大高电平越长，占空比 = CCR ÷ (ARR+1)。' },
      { t: '到处都是计数器', d: '串口的波特率发生器数 BRR 个时钟出一位；I2C 外设数 CCR 个时钟翻转一次 SCL；看门狗是一个往下数的计数器，数到 0 就复位芯片，所以程序要定时「喂狗」重新装数。' },
    ],
    pits: [
      { bad: 'PSC 设成 72 想得到 1MHz', good: '分频系数是 PSC + 1，要 1MHz 应该设 71' },
      { bad: '定时器时钟按 APB1 的 36MHz 算', good: 'F103 上 APB1 分频不为 1 时，定时器时钟 ×2，是 72MHz（见时钟树那课）' },
      { bad: 'ARR 设得很小，PWM 只能调几档', good: '占空比只能是 CCR ÷ (ARR+1) 的整数档，ARR = 9 只有 10 档。频率允许的话让 PSC 小一点、ARR 大一点' },
    ],
    ai: '我用[STM32F103 的 TIM3]，定时器时钟[72MHz]，想要[20kHz]的 PWM 驱动电机，占空比要能以 0.1% 调节。\n请帮我算 PSC 和 ARR，说明为什么这样取，并检查能不能满足精度要求。',
    quiz: [
      { q: '72MHz，PSC = 7199，ARR = 9999，更新频率是？', a: ['10kHz', '1Hz', '72Hz', '7.2kHz'], ok: 1, why: '72M ÷ 7200 ÷ 10000 = 1Hz。' },
      { q: 'ARR = 999，CCR = 250，占空比是？', a: ['25%', '75%', '2.5%', '250%'], ok: 0, why: '250 ÷ 1000 = 25%。' },
      { q: '看门狗为什么要定时「喂」？', a: ['给它供电', '它是一个往下数的计数器，数到 0 会复位芯片，喂狗就是重新装数', '清除内存', '调整时钟'], ok: 1, why: '程序卡死不喂狗，计数器数到 0，芯片就会被复位。' },
    ],
  },
  '/logic/shift': {
    no: '移位寄存器', kicker: K, title: '移位寄存器：串口、SPI 怎么把一个字节变成一串位', Fig: ShiftFig,
    one: '芯片内部一次处理 8 位、32 位，但通信线只有一根，只能一位一位传。移位寄存器就是干这个的：把一个字节装进去，每个时钟往外挤一位；接收方反过来一位一位挤进去，凑满再交给 CPU。',
    points: [
      { t: '移位寄存器', d: '一排触发器首尾相连：每个时钟沿，每一格都把值传给隔壁，最边上那一格的值就出去了。8 个时钟就能把一个字节全部送出。' },
      { t: '串口：低位在前', d: 'UART 一帧：起始位 0 → D0 到 D7（最低位先发）→ 停止位 1。空闲时线保持高电平，接收方靠起始位的下降沿开始计时，每隔一位的时间采样一次。' },
      { t: 'SPI 和 I2C：高位在前', d: 'SPI、I2C 一般最高位先发，而且有专门的时钟线：主机每打一拍，两边的移位寄存器同时移一位。SPI 发的同时也在收，其实是两个移位寄存器首尾相连交换数据。' },
      { t: '74HC595：用 3 根线扩展 8 个输出', d: '595 是一个「串进并出」的移位寄存器：单片机用数据线和时钟线把 8 位一位位送进去，再给锁存脚一个上升沿，8 个输出一起更新。几片串起来可以扩展更多。' },
      { t: '速度', d: '115200 波特率每位约 8.68µs，加上起始和停止位，一个字节 10 位，每秒最多约 11520 字节。' },
    ],
    pits: [
      { bad: '串口收到的都是乱码', good: '先查两边波特率是否一致，再查是不是接成了 TX 对 TX（要 TX 接对方 RX）' },
      { bad: '自己用 GPIO 模拟 SPI，读出来的字节顺序是反的', good: '确认设备要求高位在前（MSB first）还是低位在前，SPI 外设里也有这个设置' },
      { bad: '74HC595 输出在移位过程中乱闪', good: '移位时输出不应该变。数据全部移进去之后，再给 RCLK（锁存）一个上升沿统一更新' },
    ],
    ai: '我想用[ESP32]通过[两片串联的 74HC595]控制 16 个 LED。\n请画出接线（只用 3 个 GPIO），写出发送 16 位数据的函数，并解释每一步移位寄存器和锁存寄存器里发生了什么。',
    quiz: [
      { q: 'UART 发送 0x41 时，起始位之后第一个发出去的是？', a: ['最高位 0', '最低位 1', '停止位', '0x41 整个字节'], ok: 1, why: 'UART 低位先发，0x41 = 0100 0001，最低位是 1。' },
      { q: 'UART 空闲时线上是？', a: ['低电平', '高电平', '高阻', '一直在翻转'], ok: 1, why: '空闲为高，起始位把它拉低，接收方靠这个下降沿开始计时。' },
    ],
  },
  '/logic/mux': {
    no: '选择器', kicker: K, title: '多路选择器和译码器：引脚复用和寄存器地址', Fig: MuxFig,
    one: '多路选择器是「多选一」：几个信号进来，由几位选择信号决定接通哪一个。译码器是「一变多」：输入一个编号，只让对应的那一路有效。引脚复用靠前者，CPU 按地址找到寄存器靠后者。',
    points: [
      { t: '多路选择器（MUX）', d: '2 位选择信号能从 4 路里选 1 路，3 位能选 8 路。选择信号来自寄存器，所以改寄存器就能改接法。' },
      { t: '引脚复用', d: '一个引脚往往能当 GPIO、串口、PWM、SPI 等好几种用。芯片在每个引脚前放了一个多路选择器，STM32F4 用 MODER 选「GPIO 还是复用」，再用 AFR 的 4 位选是第几号复用功能（AF0~AF15）。' },
      { t: '译码器', d: '输入 n 位编号，输出 2ⁿ 根线里只有一根有效。最常见的 74HC138：3 位输入选中 8 个输出之一（低电平有效）。' },
      { t: '地址译码', d: 'CPU 访问一个地址时，总线上的译码器看高位决定选中哪个外设，外设内部再看低位偏移选中具体寄存器。所以每个寄存器都有一个固定地址，C 语言里 GPIOA->ODR 就是一个指向那个地址的指针。' },
      { t: 'ESP32 的 GPIO 交换矩阵', d: 'ESP32 的大部分外设信号可以通过一个大的交换矩阵接到几乎任意引脚上，本质也是一大组多路选择器。代价是经过矩阵会增加一点延迟，高速信号（如 SPI 80MHz）建议用固定的 IO_MUX 引脚。' },
    ],
    pits: [
      { bad: 'STM32 配了串口，PA9 却没有波形', good: '引脚模式没设成复用（还是 GPIO 或输入），或者 F4 上 AF 编号选错了。CubeMX 里在引脚上点选功能会自动配好' },
      { bad: '两个外设被重映射到同一个引脚', good: '一个引脚同一时刻只能接一路。规划引脚时用 CubeMX 或芯片的引脚复用表检查冲突' },
    ],
    ai: '我用[STM32F407]，想把[USART2、SPI1、I2C1、TIM3 的两路 PWM]分配到引脚上。\n请根据数据手册的复用功能表给出一个不冲突的引脚方案，写出每个引脚的 MODER 和 AF 编号，\n并说明哪些地方有其他可选引脚。',
    quiz: [
      { q: '3 位选择信号的多路选择器最多能从几路里选一路？', a: ['3', '6', '8', '16'], ok: 2, why: '2³ = 8。' },
      { q: 'GPIOA 基地址 0x40010800，ODR 偏移 0x0C，ODR 的地址是？', a: ['0x4001080C', '0x40010800', '0x4001088C', '0x0C'], ok: 0, why: '基地址 + 偏移。' },
    ],
  },
  '/logic/fsm': {
    no: '状态机', kicker: K, title: '状态机：按键消抖、协议解析都能这样写', Fig: FsmFig,
    one: '状态机就是把一件事拆成几个「状态」，规定在每个状态下遇到什么输入、跳到哪个状态。I2C 从机就是靠状态机判断该听地址还是该忽略。写嵌入式代码时，按键、串口协议、设备流程写成状态机，会比一堆 if 和 delay 清楚得多。',
    points: [
      { t: '三样东西', d: '有哪些状态；每个状态下读什么输入；什么条件跳到哪个状态（可以顺便做个动作，比如计数加 1）。画成圆圈加箭头的图，就是状态图。' },
      { t: '按键消抖', d: '机械按键按下和松开时会抖几毫秒，读到一串 0101。状态机的做法：每 5ms 读一次，连续几次都一样才认为状态真的变了（这里 5ms × 4 次是经验值）。' },
      { t: 'C 语言写法', d: '一个变量记当前状态，一个 switch(state)，每个 case 里根据输入决定下一个状态。这个函数放在定时器中断或主循环里定时调用，每次只做一点事，不用 delay，不会卡住别的任务。' },
      { t: '硬件里的状态机', d: '数字电路里，状态存在几个触发器里，下一个状态由门电路根据「当前状态 + 输入」算出来，每个时钟沿更新一次。I2C、USB、UART 外设内部都有这样的状态机。' },
      { t: '还能用在', d: '串口协议解析（等帧头 → 收长度 → 收数据 → 校验）、Wi-Fi 连接流程（未连接 → 连接中 → 已连接 → 断线重连）、电机控制、菜单界面。' },
    ],
    pits: [
      { bad: '按键检测用 if (按下) { delay(20); if (还按着) ... }', good: 'delay 期间整个程序都卡住。改成状态机，每 5ms 调用一次，不阻塞' },
      { bad: '串口协议用一大堆标志位和嵌套 if 解析，一出错就乱', good: '写成「等帧头 / 收长度 / 收数据 / 校验」几个状态，出错直接回到「等帧头」，自动恢复同步' },
      { bad: '状态机少写了某个状态下的某种输入', good: '每个 case 都要考虑所有输入，并加一个 default 回到初始状态，防止跑飞后卡死' },
    ],
    ai: '请用状态机帮我写一个[STM32 / ESP32]的按键处理模块：每 5ms 在定时器里调用一次，\n能区分单击、双击和长按（长按 1 秒）。先画出状态图（用文字列出状态和跳转条件），再写 C 代码，\n不能用 delay。',
    quiz: [
      { q: '「可能按下」状态下又读到松开，应该？', a: ['算一次按下', '回到「松开」，当作抖动', '进入「按下」', '停止程序'], ok: 1, why: '没连续稳定足够次数，说明是抖动。' },
      { q: '用状态机代替 delay 消抖，最大的好处是？', a: ['省内存', '程序不会卡住，其他任务照常运行', '按键更灵敏', '不需要定时器'], ok: 1, why: '每次调用只做一点事就返回。' },
    ],
  },
};
