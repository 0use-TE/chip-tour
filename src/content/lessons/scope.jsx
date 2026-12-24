import React, { useEffect, useState } from 'react';
import { C, Fig, Seg, T } from '../../lessons/kit.jsx';

/*
 * 示波器：时基、垂直档位、耦合、触发、探头接地。波形是按公式算出来的示意，不是实测。
 * 20MHz 带宽限制、弹簧接地、在输出电容两端量：电源厂家（ADI、Würth、Siglent）的纹波测量指南都这么建议。
 */
const V = [[0.02, '20mV'], [0.2, '200mV'], [1, '1V'], [5, '5V']];
const TB = [[1e-6, '1µs'], [2e-4, '200µs'], [5e-3, '5ms']];
const lab = (l, v) => l.find(([x]) => x === v)[1];
const SIG = {
  pwm: { n: 'PWM 信号', per: 1e-3, best: { v: 1, t: 2e-4, c: 'dc', g: 'edge' }, d: '3.3V、1kHz、占空比 30%。' },
  ripple: { n: '电源纹波', per: 2e-6, best: { v: 0.02, t: 1e-6, c: 'ac', g: 'edge' }, d: '3.3V 降压电源，500kHz，真实纹波约 40mV。' },
  boot: { n: '上电瞬间', per: null, best: { v: 1, t: 5e-3, c: 'dc', g: 'single' }, d: '3.3V 上电，Wi-Fi 启动时跌了一下，只发生一次。' },
};
const frac = (x) => x - Math.floor(x);
export function sample(k, t, long) {
  if (k === 'pwm') return frac(t / 1e-3) < 0.3 ? 3.3 : 0;
  if (k === 'ripple') {
    const p = frac(t / 2e-6), D = 0.4;
    let v = 3.3 + 0.02 * (p < D ? (2 * p) / D - 1 : 1 - (2 * (p - D)) / (1 - D));
    if (long) [0, D].forEach((e, i) => { const q = frac(p - e) * 2e-6; v += (i ? -1 : 1) * 0.06 * Math.exp(-q / 6e-8) * Math.cos(2 * Math.PI * q * 2.5e7); });
    return v;
  }
  if (t < 0) return 0;
  const up = 3.3 * Math.min(1, t / 3e-3);
  return up - (t > 1.5e-2 && t < 2.1e-2 ? 0.9 * Math.exp(-(t - 1.5e-2) / 4e-3) : 0);
}
const COLS = 400, SUB = 24;
function ScopeFig() {
  const [k, setK] = useState('pwm');
  const [v, setV] = useState(1);
  const [tb, setTb] = useState(5e-3);
  const [ac, setAc] = useState('dc');
  const [trg, setTrg] = useState('auto');
  const [gnd, setGnd] = useState('long');
  const [ph, setPh] = useState(0.13);
  const s = SIG[k];
  // 没设触发时，每次刷新的起点都不一样，画面就会乱跑
  const free = trg === 'auto' && k !== 'boot';
  useEffect(() => {
    if (!free) return undefined;
    const id = setInterval(() => setPh(Math.random()), 260);
    return () => clearInterval(id);
  }, [free]);
  const long = k === 'ripple' && gnd === 'long';
  const missed = k === 'boot' && trg !== 'single';
  const span = tb * 10;
  const t0 = k === 'boot' ? -span * 0.1 : free ? ph * s.per : -span * 0.1;
  const f = (t) => (missed ? 3.3 : sample(k, t, long)) - (ac === 'ac' ? (k === 'pwm' ? 0.99 : 3.3) : 0);
  const W = 640, H = 320, L = 40, TOP = 20;
  const zero = ac === 'ac' ? TOP + H / 2 : TOP + H * 0.875;
  const y = (val) => zero - (val / v) * (H / 8);
  let lo = Infinity, hi = -Infinity, d = '', off = 0;
  for (let i = 0; i < COLS; i += 1) {
    let a = Infinity, b = -Infinity;
    for (let j = 0; j < SUB; j += 1) { const val = f(t0 + ((i + j / SUB) / COLS) * span); if (val < a) a = val; if (val > b) b = val; }
    lo = Math.min(lo, a); hi = Math.max(hi, b);
    const ya = Math.max(TOP - 4, Math.min(TOP + H + 4, y(a))), yb = Math.max(TOP - 4, Math.min(TOP + H + 4, y(b)));
    if (y(a) < TOP || y(b) > TOP + H) off += 1;
    d += `${i ? 'L' : 'M'}${(L + (i / COLS) * W).toFixed(1)} ${ya.toFixed(1)}L${(L + (i / COLS) * W).toFixed(1)} ${yb.toFixed(1)}`;
  }
  const pp = hi - lo, divs = pp / v, cyc = s.per ? span / s.per : null;
  const tips = [];
  if (off > COLS / 2) tips.push(k === 'ripple' && ac === 'dc' ? '波形在屏幕外面：3.3V 的直流把它顶出去了。改成交流耦合，只看起伏' : '波形跑出屏幕了，垂直档位调大');
  else if (!missed && divs < 1) tips.push('波形太扁，垂直档位调小，让它占 3~6 格');
  if (cyc && cyc > 30) tips.push('密密麻麻糊成一片，时基调快（每格时间变短）');
  if (cyc && cyc < 1) tips.push('只看到一小段，时基调慢');
  if (missed) tips.push('只看到一条平线：跌落只发生一次，一闪就过去了。触发改成"单次"，再重新上电');
  else if (k === 'boot' && tb !== 5e-3) tips.push('时基太快，后面的跌落在屏幕外面，调慢到 5ms');
  else if (k === 'boot' && ac === 'ac') tips.push('看上电过程要用直流耦合，才知道真实电压');
  if (free) tips.push('波形一直在跳：没设触发。改成上升沿触发，每次从同一个位置开始画');
  if (k !== 'boot' && trg === 'single' && !tips.length) tips.push('能看清，不过单次只抓一张。重复的信号用上升沿触发更方便');
  const near = !tips.length;
  const good = long && near ? <span className="bad">设置对了，但尖刺是假的：长地线夹像一根小天线。读出 {(pp * 1000).toFixed(0)}mV，真实只有约 40mV。换成弹簧地针再量。</span>
    : k === 'boot' ? <>抓到了：先升到 3.3V，约 15ms 时跌到 <b>2.4V</b>。ESP32 不停重启，常常就是这一下。</>
      : k === 'ripple' ? <>纹波峰峰值约 <b>{(pp * 1000).toFixed(0)}mV</b>，三角波，周期 2µs，正好是 500kHz。</>
        : <>清楚了：高电平 {ac === 'dc' ? '3.3V' : '（交流耦合下看不出真实电压）'}，周期 5 格 × 200µs = <b>1ms</b>，也就是 1kHz。</>;
  return (
    <Fig
      controls={<>
        <Seg label="量什么" value={k} onChange={setK} options={Object.entries(SIG).map(([id, x]) => [id, x.n])} />
        <Seg label="垂直（每格）" value={v} onChange={setV} options={V} />
        <Seg label="时基（每格）" value={tb} onChange={setTb} options={TB} />
        <Seg label="耦合" value={ac} onChange={setAc} options={[['dc', '直流'], ['ac', '交流']]} />
        <Seg label="触发" value={trg} onChange={setTrg} options={[['auto', '没设'], ['edge', '上升沿'], ['single', '单次']]} />
        {k === 'ripple' && <Seg label="探头接地" value={gnd} onChange={setGnd} options={[['long', '长地线夹'], ['spring', '弹簧地针']]} />}
        <button type="button" className="pill small dark" onClick={() => { setV(s.best.v); setTb(s.best.t); setAc(s.best.c); setTrg(s.best.g); }}>帮我调好</button>
      </>}
      caption={<><b>{s.n}</b>：{s.d}{' '}{near ? good : <>{tips.map((x) => <React.Fragment key={x}><br />· {x}。</React.Fragment>)}</>}</>}
    >
      <svg viewBox="0 0 1000 370">
        <defs><clipPath id="scp"><rect x={L} y={TOP} width={W} height={H} /></clipPath></defs>
        <rect x={L - 14} y={TOP - 14} width={W + 28} height={H + 28} rx={12} fill="#2b2823" />
        <rect x={L} y={TOP} width={W} height={H} fill="#10201c" />
        {Array.from({ length: 11 }, (_, i) => <path key={`v${i}`} d={`M${L + i * 64} ${TOP} V${TOP + H}`} stroke="#3d5a52" strokeWidth={i === 5 ? 1.4 : 0.7} />)}
        {Array.from({ length: 9 }, (_, i) => <path key={`h${i}`} d={`M${L} ${TOP + i * 40} H${L + W}`} stroke="#3d5a52" strokeWidth={i === 4 ? 1.4 : 0.7} />)}
        <g clipPath="url(#scp)">
          <path d={`M${L} ${zero} H${L + W}`} stroke="#d6ad5a" strokeWidth="1" strokeDasharray="3 5" opacity="0.7" />
          <path d={d} fill="none" stroke="#7fe3b0" strokeWidth="2" strokeLinejoin="round" />
        </g>
        <T x={730} y={48} a="start" fs={13} c={C.ink2}>每格电压</T><T x={960} y={48} a="end" fs={16} w={700} mono c={C.ink}>{lab(V, v)}</T>
        <T x={730} y={84} a="start" fs={13} c={C.ink2}>每格时间</T><T x={960} y={84} a="end" fs={16} w={700} mono c={C.ink}>{lab(TB, tb)}</T>
        <T x={730} y={120} a="start" fs={13} c={C.ink2}>峰峰值读数</T><T x={960} y={120} a="end" fs={16} w={700} mono c={C.ink}>{off > COLS / 2 ? '超出屏幕' : pp >= 1 ? `${pp.toFixed(2)}V` : `${(pp * 1000).toFixed(0)}mV`}</T>
        <T x={730} y={156} a="start" fs={13} c={C.ink2}>波形高度</T><T x={960} y={156} a="end" fs={16} w={700} mono c={C.ink}>{`${divs > 99 ? '99+' : divs.toFixed(1)} 格`}</T>
        <T x={730} y={192} a="start" fs={13} c={C.ink2}>屏幕里几个周期</T><T x={960} y={192} a="end" fs={16} w={700} mono c={C.ink}>{cyc ? (cyc < 0.1 ? '不到 0.1' : cyc > 999 ? '999+' : +cyc.toFixed(1)) : '只有一次'}</T>
        <rect x={730} y={224} width={230} height={52} rx={10} fill={near && !long ? C.ok : C.bad} opacity="0.14" />
        <T x={845} y={256} fs={15} w={700} c={near && !long ? C.ok : C.bad}>{near ? (long ? '读数不可信' : '看清楚了') : '还没调好'}</T>
        <T x={730} y={308} a="start" fs={12.5}>{`黄色虚线 = ${ac === 'ac' ? '平均值（直流已去掉）' : '0V'}`}</T>
      </svg>
    </Fig>
  );
}

export const SCOPE = [{
  after: '/debug/logic-analyzer', path: '/debug/scope',
  no: '示波器', kicker: '调试', title: '示波器：看见电压随时间怎么变', Fig: ScopeFig,
  one: '万用表只告诉你平均是多少伏，逻辑分析仪只告诉你是 0 还是 1。电源有没有跌落、纹波多大、边沿陡不陡、有没有振铃，只有示波器看得见。会调四个东西就够用：垂直、时基、触发、耦合。',
  points: [
    { t: '垂直：每格多少伏', d: '让波形占 3~6 格。太小读不准，太大跑出屏幕。' },
    { t: '时基：每格多少时间', d: '让屏幕里有 2~5 个周期。1kHz 的信号周期 1ms，用 200~500µs 一格。' },
    { t: '触发：从哪里开始画', d: '波形左右乱跑，就是触发没设好。重复的信号用上升沿，触发电平放在波形中间；只发生一次的（上电、跌落）用单次。' },
    { t: '耦合：要不要直流', d: '看电平高低用直流耦合。看几十毫伏的纹波用交流耦合，把 3.3V 去掉，才能放大看起伏。' },
    { t: '量纹波的标准做法', d: '打开 20MHz 带宽限制，交流耦合，拔掉长地线夹、换弹簧地针，直接点在输出电容两端。长地线会量出根本不存在的尖刺。' },
    { t: '探头用 ×10 档', d: '示波器通道也设成 ×10，否则读数差 10 倍。×1 档带宽只有几到十几 MHz，对电路的影响也更大，只适合量很小的低频信号。' },
    { t: '第一次用先校准探头', d: '接到示波器自带的方波输出，用小螺丝刀拧探头上的电容，把方波的角调方。换通道、换探头都要重新看一次。' },
    { t: '带宽怎么选', d: '至少是信号频率的 5 倍。看单片机、串口、I2C、开关电源，100MHz 双通道、1GSa/s 够用很多年。能看到的最快边沿约为 0.35 ÷ 带宽，100MHz 对应 3.5ns。' },
  ],
  pits: [
    { bad: '拿地线夹去夹高边或市电', good: '台式示波器的地线夹通常和大地相连，夹到有电的地方就是短路，会烧设备、会触电。市电和高边要用差分探头，不会用就别碰' },
    { bad: '两个通道的地线夹在不同的地方', good: '所有通道的地是连在一起的，夹在电位不同的点上等于把它们短接' },
    { bad: '按一下 AUTO，纹波显示 300mV，吓一跳', good: '先换弹簧地针、开 20MHz 限制再量，多半只有几十毫伏' },
    { bad: '探头一碰晶振，芯片就停了', good: '探头自己有十几 pF 电容，会让晶振停振。改成量芯片的时钟输出脚（MCO）' },
  ],
  ai: '我用示波器量了[3.3V 电源]，设置是：[200mV/格，5ms/格，直流耦合，×10 探头，长地线夹]。\n看到的波形是：[平时 3.3V，每次连 Wi-Fi 时跌到 2.6V，持续约 2ms，然后恢复]。\n请判断：1）这个波形正常吗；2）可能的原因，按可能性排序；3）我的测量方法有没有问题；4）下一步量哪里、怎么设置，看到什么说明是哪种原因。',
  quiz: [
    { q: '波形一直左右乱跑，停不下来，先调什么？', a: ['垂直档位', '触发', '亮度', '换探头'], ok: 1, why: '触发决定每次从波形的哪个位置开始画，设好了画面就稳住。' },
    { q: '要看 3.3V 电源上 40mV 的纹波，用哪种耦合？', a: ['直流', '交流', '接地', '都一样'], ok: 1, why: '交流耦合去掉 3.3V 直流，才能用 20mV 一格放大看。' },
    { q: '板子偶尔重启，怀疑上电时电压跌落，怎么抓？', a: ['万用表看平均值', '示波器设单次触发，再重新上电', '逻辑分析仪', '按 AUTO'], ok: 1, why: '只发生一次的事要用单次触发，抓住以后停在屏幕上慢慢看。' },
  ],
}];
