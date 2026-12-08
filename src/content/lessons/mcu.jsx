import React, { useState } from 'react';
import { C, Fig, Seg, Toggle, Range, Box, Mark, T, Gnd, Flow, Meter } from '../../lessons/kit.jsx';

/* =========================================================
 * GPIO 的几种模式
 * ========================================================= */
const GMODES = [
  ['pp', '推挽输出'], ['od', '开漏输出'], ['pu', '输入 · 上拉'], ['pd', '输入 · 下拉'], ['fl', '输入 · 浮空'],
];
function GpioFig() {
  const [mode, setMode] = useState('pp');
  const [out, setOut] = useState(true);
  const [ext, setExt] = useState(false);
  const [btn, setBtn] = useState(false);
  const isOut = mode === 'pp' || mode === 'od';
  let level; // 1 / 0 / null(不确定)
  if (mode === 'pp') level = out ? 1 : 0;
  else if (mode === 'od') level = out ? (ext ? 1 : null) : 0;
  else if (mode === 'pu') level = btn ? 0 : 1;
  else if (mode === 'pd') level = btn ? 1 : 0;
  else level = btn ? 0 : null;
  const pOn = mode === 'pp' && out;
  const nOn = isOut && !out;
  const btnTo3v = mode === 'pd';
  const lvTxt = level === null ? '不确定（乱跳）' : level ? '高 · 3.3V' : '低 · 0V';
  const caps = {
    pp: <>推挽：芯片里上下两个开关，<b>写 1 上面的接通（输出 3.3V），写 0 下面的接通（输出 0V）</b>，高低都能"使劲"。点 LED、发信号用它，最常用。</>,
    od: <>开漏：只有下面那个开关。写 0 拉到地；写 1 时只是"松手"，引脚悬空，{ext ? <b>靠外部上拉电阻才变成高电平。</b> : <span className="bad">没有上拉就是不确定的电平。</span>}I2C 就是开漏，几个设备可以安全地接在同一根线上；还能上拉到 5V，做简单的电平转换。</>,
    pu: <>输入 + 上拉：芯片内部有一个几十 kΩ 的电阻接到 3.3V，<b>没按时读到 1，按键接地、按下读到 0</b>。按键最常用这种，外面不用加电阻。</>,
    pd: <>输入 + 下拉：内部电阻接到地，没按时读到 0。按键要接到 <b>3.3V</b>，按下读到 1。</>,
    fl: <>浮空输入：内部什么都不接。外面没有东西"拉住"时，引脚像天线一样乱跳，<span className="bad">手一靠近读数都会变</span>。只有外部电路已经确定电平（比如模块输出）时才用。</>,
  };
  const g = (on) => (on ? C.acc : C.rule);
  return (
    <Fig
      controls={<>
        <Seg label="模式" value={mode} onChange={setMode} options={GMODES} />
        {isOut && <Toggle on={out} onChange={setOut}>代码里写 {out ? '1' : '0'}</Toggle>}
        {mode === 'od' && <Toggle on={ext} onChange={setExt}>外部上拉电阻</Toggle>}
        {!isOut && <Toggle on={btn} onChange={setBtn}>按下按键</Toggle>}
      </>}
      caption={caps[mode]}
    >
      <svg viewBox="0 0 1000 300">
        <rect x="30" y="20" width="500" height="260" rx="16" fill={C.lo} stroke={C.rule} />
        <T x={50} y={44} a="start" c={C.ink2} fs={12.5} w={600}>芯片内部（一个引脚）</T>
        <path d="M300 50 H470" stroke={C.ink} strokeWidth="1.6" /><T x={300} y={44} a="start" fs={11}>3.3V</T>
        <path d="M300 260 H470" stroke={C.ink} strokeWidth="1.6" /><Gnd x={470} y={260} />
        {/* P 管 */}
        <g opacity={mode === 'pp' ? 1 : 0.25}>
          <path d="M380 50 V75 M380 105 V150" stroke={C.ink} strokeWidth="2" />
          <rect x="356" y="75" width="48" height="30" rx="6" fill={pOn ? C.acc : C.paper} stroke={g(pOn)} strokeWidth="2" />
          <T x={380} y={95} fs={11} w={700} c={pOn ? '#fff' : C.mute}>{pOn ? '通' : '断'}</T>
          <T x={348} y={95} a="end" fs={11}>上管</T>
        </g>
        {/* N 管 */}
        <g opacity={isOut ? 1 : 0.25}>
          <path d="M380 150 V195 M380 225 V260" stroke={C.ink} strokeWidth="2" />
          <rect x="356" y="195" width="48" height="30" rx="6" fill={nOn ? C.acc : C.paper} stroke={g(nOn)} strokeWidth="2" />
          <T x={380} y={215} fs={11} w={700} c={nOn ? '#fff' : C.mute}>{nOn ? '通' : '断'}</T>
          <T x={348} y={215} a="end" fs={11}>下管</T>
        </g>
        {/* 内部上下拉 */}
        <g opacity={mode === 'pu' ? 1 : 0.2}>
          <path d="M460 50 V70 M460 110 V150" stroke={C.ink} strokeWidth="1.6" />
          <rect x="453" y="70" width="14" height="40" rx="2" fill={C.paper} stroke={C.ctl} strokeWidth="1.8" />
          <T x={474} y={94} a="start" fs={10.5} c={C.ctl}>上拉</T>
        </g>
        <g opacity={mode === 'pd' ? 1 : 0.2}>
          <path d="M460 150 V190 M460 230 V260" stroke={C.ink} strokeWidth="1.6" />
          <rect x="453" y="190" width="14" height="40" rx="2" fill={C.paper} stroke={C.ctl} strokeWidth="1.8" />
          <T x={474} y={214} a="start" fs={10.5} c={C.ctl}>下拉</T>
        </g>
        {/* 输入缓冲 */}
        <path d="M380 150 H530" stroke={level === null ? C.bad : C.ink} strokeWidth="2.4" strokeDasharray={level === null ? '6 4' : undefined} />
        <path d="M380 150 H250" stroke={C.ink} strokeWidth="1.6" />
        <path d="M250 135 L210 150 L250 165 Z" fill={C.paper} stroke={C.ink} strokeWidth="1.6" />
        <path d="M210 150 H120" stroke={C.ink} strokeWidth="1.6" />
        <rect x="60" y="128" width="64" height="44" rx="8" fill={C.dark} />
        <T x={92} y={156} c="#fff" w={700} fs={15} mono>{level === null ? '?' : level}</T>
        <T x={92} y={192} fs={11.5} c={C.ink2}>代码读到</T>
        {/* 引脚 */}
        <rect x="522" y="138" width="20" height="24" rx="3" fill={C.gold} />
        <path d="M542 150 H720" stroke={level === null ? C.bad : level ? C.ok : C.ink} strokeWidth="3" strokeDasharray={level === null ? '6 4' : undefined} />
        {mode === 'od' && ext && (
          <g>
            <path d="M640 150 V120 M640 80 V60 M610 60 H670" stroke={C.ink} strokeWidth="1.6" />
            <rect x="633" y="80" width="14" height="40" rx="2" fill={C.paper} stroke={C.acc} strokeWidth="1.8" />
            <T x={655} y={104} a="start" fs={11} mono c={C.acc}>4.7kΩ</T>
            <T x={640} y={52} fs={11}>3.3V（或 5V）</T>
          </g>
        )}
        {!isOut && (
          <g>
            <path d="M720 150 H760" stroke={C.ink} strokeWidth="2" />
            <circle cx="760" cy="150" r="4" fill={C.ink} />
            <path d={btn ? 'M760 150 L820 150' : 'M760 150 L812 126'} stroke={C.acc} strokeWidth="3" strokeLinecap="round" />
            <circle cx="820" cy="150" r="4" fill={C.ink} />
            <path d="M820 150 H860" stroke={C.ink} strokeWidth="2" />
            {btnTo3v ? <T x={880} y={155} a="start" fs={12}>3.3V</T> : <Gnd x={860} y={150} />}
            <T x={790} y={110} fs={11.5} c={C.ink2}>按键</T>
          </g>
        )}
        {isOut && mode === 'pp' && <T x={800} y={145} fs={12} c={C.ink2}>→ 接 LED、别的芯片输入</T>}
        <T x={630} y={250} c={level === null ? C.bad : C.ink} w={700} fs={16}>引脚：{lvTxt}</T>
      </svg>
    </Fig>
  );
}

/* =========================================================
 * 中断 vs 轮询
 * ========================================================= */
const PRESSES = [[130, 60], [560, 260], [940, 40], [1360, 120], [1720, 30]];
function IrqFig() {
  const [mode, setMode] = useState('poll');
  const [dly, setDly] = useState(200);
  const Tm = 2000, X0 = 90, Wd = 860;
  const px = (t) => X0 + (t / Tm) * Wd;
  const period = dly + 5;
  const checks = [];
  for (let t = 0; t <= Tm; t += period) checks.push(t);
  const res = PRESSES.map(([s, d]) => {
    if (mode === 'irq') return { s, d, hit: true, lat: 0 };
    const c = checks.find((t) => t >= s && t <= s + d);
    return { s, d, hit: c !== undefined, lat: c !== undefined ? c - s : null };
  });
  const miss = res.filter((r) => !r.hit).length;
  const lats = res.filter((r) => r.hit).map((r) => r.lat);
  const avg = lats.length ? lats.reduce((a, b) => a + b, 0) / lats.length : 0;
  return (
    <Fig
      controls={<>
        <Seg label="方式" value={mode} onChange={setMode} options={[['poll', '轮询（loop 里反复查）'], ['irq', '中断']]} />
        {mode === 'poll' && <Range label="loop 里的 delay" value={dly} onChange={setDly} min={10} max={500} step={10} fmt={(v) => `${v}ms`} />}
      </>}
      caption={mode === 'irq'
        ? <>中断：按键一按下，硬件立刻打断主程序，跑一小段<b>中断函数</b>（只记一下"按过了"），再回去接着干活。{PRESSES.length} 次全部抓到，几乎没有延迟。中断函数要<b>短</b>，别在里面 delay、打印一大串。</>
        : miss
          ? <><span className="bad">漏了 {miss} 次</span>：主程序在 delay 的时候什么都不看，短按正好落在这段时间里就丢了。抓到的平均晚了 {avg.toFixed(0)}ms。把 delay 调小，或者改用中断。</>
          : <>轮询：主程序每圈查一次按键。现在都抓到了，平均晚 {avg.toFixed(0)}ms。把 delay 调大试试。</>}
    >
      <svg viewBox="0 0 1000 250">
        <T x={20} y={60} a="start" c={C.ink} w={600} fs={13}>主程序</T>
        {mode === 'poll'
          ? checks.map((t) => (
            <g key={t}>
              <rect x={px(t)} y={42} width={Math.max(2, px(t + 5) - px(t))} height={28} fill={C.acc} />
              <rect x={px(t + 5)} y={42} width={Math.max(0, px(Math.min(Tm, t + period)) - px(t + 5))} height={28} fill={C.lo} stroke={C.rule} />
            </g>
          ))
          : <rect x={px(0)} y={42} width={Wd} height={28} fill={C.lo} stroke={C.rule} />}
        <T x={X0 + Wd} y={36} a="end" fs={11.5} c={C.mute}>{mode === 'poll' ? '蓝 = 查一次按键　灰 = delay（什么都不看）' : '主程序照常干活'}</T>
        <T x={20} y={140} a="start" c={C.ink} w={600} fs={13}>按键</T>
        <path d={`M${X0} 150 H${X0 + Wd}`} stroke={C.rule} />
        {res.map((r) => (
          <g key={r.s}>
            <rect x={px(r.s)} y={122} width={Math.max(4, px(r.s + r.d) - px(r.s))} height={28} rx="4" fill={r.hit ? C.ok : C.bad} opacity=".85" />
            <T x={px(r.s) + 2} y={170} a="start" fs={11} c={r.hit ? C.ok : C.bad}>{r.hit ? `抓到 +${r.lat}ms` : '漏了'}</T>
            {mode === 'irq' && <g><path d={`M${px(r.s)} 120 V76`} stroke={C.ctl} strokeWidth="2" /><rect x={px(r.s) - 3} y={42} width="8" height="28" fill={C.ctl} /></g>}
          </g>
        ))}
        {mode === 'irq' && <T x={X0} y={100} a="start" fs={11.5} c={C.ctl}>橙色 = 中断函数（很短）</T>}
        <path d={`M${X0} 210 H${X0 + Wd}`} stroke={C.mute} />
        {[0, 500, 1000, 1500, 2000].map((t) => <T key={t} x={px(t)} y={228} fs={11} mono>{t}ms</T>)}
      </svg>
    </Fig>
  );
}

/* =========================================================
 * 定时器和 PWM
 * ========================================================= */
function PwmFig() {
  const [clk, setClk] = useState(72);
  const [psc, setPsc] = useState(71);
  const [arr, setArr] = useState(999);
  const [ccr, setCcr] = useState(300);
  const c = Math.min(ccr, arr + 1);
  const f = (clk * 1e6) / ((psc + 1) * (arr + 1));
  const duty = c / (arr + 1);
  const fTxt = f >= 1e6 ? `${(f / 1e6).toFixed(2)}MHz` : f >= 1000 ? `${(f / 1000).toFixed(2)}kHz` : `${f.toFixed(1)}Hz`;
  const X0 = 80, P = 280, N = 3, Y0 = 170, Hh = 110;
  let saw = '', pwm = `M${X0} 240`;
  for (let k = 0; k < N; k += 1) {
    const x = X0 + k * P;
    saw += `${k ? ' ' : ''}M${x} ${Y0} L${x + P} ${Y0 - Hh} V${Y0}`;
    pwm += ` V215 H${x + duty * P} V240 H${x + P}`;
  }
  const yC = Y0 - (c / (arr + 1)) * Hh;
  let warn = '';
  if (f < 60) warn = '频率太低，LED 会肉眼可见地闪。';
  else if (f > 1000 && f < 20000) warn = '控制电机时这个频率可能听到"吱吱"叫，电机一般用 20kHz 以上。';
  return (
    <Fig
      controls={<>
        <Seg label="定时器时钟" value={clk} onChange={setClk} options={[[72, '72MHz（STM32F103）'], [24, '24MHz（PY32）']]} />
        <Seg label="预分频 PSC" value={psc} onChange={setPsc} options={[[0, '0'], [71, '71'], [719, '719'], [7199, '7199']]} />
        <Range label="自动重装 ARR" value={arr} onChange={(v) => { setArr(v); if (ccr > v + 1) setCcr(v + 1); }} min={9} max={999} />
        <Range label="比较值 CCR" value={c} onChange={setCcr} min={0} max={arr + 1} />
      </>}
      caption={<>计数器从 0 数到 ARR 再归零，一圈就是一个周期：频率 = {clk}MHz ÷ ({psc}+1) ÷ ({arr}+1) = <b>{fTxt}</b>。计数值小于 CCR 时输出高电平，占空比 = CCR ÷ (ARR+1) = <b>{(duty * 100).toFixed(1)}%</b>，可以调 {arr + 1} 档。{warn && <span className="bad">{warn}</span>}</>}
    >
      <svg viewBox="0 0 1000 280">
        <T x={20} y={70} a="start" fs={12} c={C.ink2} w={600}>计数器</T>
        <path d={saw} fill="none" stroke={C.ink} strokeWidth="2" />
        <line x1={X0} x2={X0 + N * P} y1={yC} y2={yC} stroke={C.ctl} strokeWidth="2" strokeDasharray="6 4" />
        <T x={X0 + N * P + 6} y={yC + 4} a="start" fs={11.5} c={C.ctl} w={700}>CCR={c}</T>
        <T x={X0 + N * P + 6} y={Y0 - Hh + 4} a="start" fs={11.5} c={C.ink2}>ARR={arr}</T>
        <T x={20} y={232} a="start" fs={12} c={C.ink2} w={600}>PWM 输出</T>
        <path d={pwm} fill="none" stroke={C.acc} strokeWidth="2.8" />
        <circle cx="960" cy="230" r="22" fill="#ffd24a" opacity={0.08 + duty * 0.92} stroke={C.ink} strokeWidth="1.4" />
        <T x={960} y={272} fs={11}>LED</T>
      </svg>
    </Fig>
  );
}

/* =========================================================
 * ADC
 * ========================================================= */
function AdcFig() {
  const [bits, setBits] = useState(12);
  const [div, setDiv] = useState(false);
  const [v, setV] = useState(1.65);
  const max = div ? 15 : 3.6;
  const vin = Math.min(v, max);
  const vpin = div ? vin * 0.25 : vin;
  const full = 2 ** bits - 1;
  const code = Math.round((Math.min(vpin, 3.3) / 3.3) * full);
  const lsb = (3.3 / 2 ** bits) * 1000;
  const back = (code / full) * 3.3 / (div ? 0.25 : 1);
  const over = vpin > 3.3;
  return (
    <Fig
      controls={<>
        <Seg label="分辨率" value={bits} onChange={setBits} options={[[8, '8 位'], [10, '10 位'], [12, '12 位']]} />
        <Seg label="接法" value={div} onChange={(d) => { setDiv(d); setV(d ? 12 : 1.65); }} options={[[false, '直接接'], [true, '测 12V 电池（分压）']]} />
        <Range label="被测电压" value={vin} onChange={setV} min={0} max={max} step={div ? 0.1 : 0.05} fmt={(x) => `${x.toFixed(2)}V`} />
      </>}
      caption={over
        ? <span className="bad">引脚上 {vpin.toFixed(2)}V，超过了参考电压 3.3V：读数顶在 {full} 不动，再高就可能损坏引脚。测高电压一定要先分压。</span>
        : <>ADC 把 0~3.3V 切成 {2 ** bits} 份，每份约 <b>{lsb.toFixed(lsb < 1 ? 2 : 1)}mV</b>。引脚上 {vpin.toFixed(3)}V → 读数 <b>{code}</b>，代码里换算回来 = {code} ÷ {full} × 3.3{div ? ' ÷ 0.25' : ''} ≈ <b>{back.toFixed(2)}V</b>。{div ? '30k + 10k 分压把 12V 缩小到四分之一，换算时要乘回来。' : ''}</>}
    >
      <svg viewBox="0 0 1000 240">
        {div && (
          <g>
            <T x={60} y={64} c={C.ink} w={700} fs={14}>{vin.toFixed(1)}V</T>
            <path d="M90 60 H160 V80 M160 140 V160 M160 160 H300 M160 220 V200" stroke={C.ink} strokeWidth="1.8" fill="none" />
            <rect x="152" y="80" width="16" height="60" rx="2" fill={C.paper} stroke={C.acc} strokeWidth="1.8" />
            <T x={176} y={115} a="start" fs={11.5} mono c={C.acc}>30kΩ</T>
            <rect x="152" y="160" width="16" height="40" rx="2" fill={C.paper} stroke={C.acc} strokeWidth="1.8" transform="translate(0 0)" />
            <T x={176} y={186} a="start" fs={11.5} mono c={C.acc}>10kΩ</T>
            <Gnd x={160} y={220} />
          </g>
        )}
        {!div && <><T x={150} y={165} c={C.ink} w={700} fs={14}>{vin.toFixed(2)}V</T><path d="M190 160 H300" stroke={C.ink} strokeWidth="1.8" /></>}
        <T x={240} y={150} fs={11.5} c={over ? C.bad : C.ok} w={700}>{vpin.toFixed(2)}V</T>
        <rect x="300" y="110" width="200" height="100" rx="12" fill={C.dark} />
        <T x={400} y={150} c="#fff" w={700} fs={14}>ADC · {bits} 位</T>
        <T x={400} y={174} c="#d9cfbb" fs={11.5}>参考电压 3.3V</T>
        <path d="M500 160 H560" stroke={C.ink} strokeWidth="1.8" />
        <rect x="560" y="120" width="160" height="80" rx="12" fill={C.paper} stroke={over ? C.bad : C.acc} strokeWidth="2" />
        <T x={640} y={170} c={over ? C.bad : C.acc} fs={28} w={700} mono>{code}</T>
        <T x={640} y={222} fs={11.5}>读数（0 ~ {full}）</T>
        <Meter x={760} y={150} w={180} value={code} max={full} label="满量程比例" unit="" />
      </svg>
    </Fig>
  );
}

/* =========================================================
 * DMA
 * ========================================================= */
const DMA_CASES = {
  uart: { n: '串口收数据（115200）', rate: 11520, cost: 3, unit: '字节/秒' },
  adc: { n: 'ADC 连续采样（10 万次/秒）', rate: 100000, cost: 2, unit: '次/秒' },
  lcd: { n: '刷彩屏 240×240，30 帧', rate: 3456000, cost: 0.15, unit: '字节/秒' },
};
function DmaFig() {
  const [mode, setMode] = useState('cpu');
  const [cs, setCs] = useState('adc');
  const k = DMA_CASES[cs];
  const cpu = mode === 'cpu' ? Math.min(100, (k.rate * k.cost) / 1e4) : 1;
  return (
    <Fig
      controls={<>
        <Seg label="场景" value={cs} onChange={setCs} options={Object.entries(DMA_CASES).map(([id, x]) => [id, x.n])} />
        <Seg label="谁来搬数据" value={mode} onChange={setMode} options={[['cpu', 'CPU 一个个搬'], ['dma', 'DMA']]} />
      </>}
      caption={mode === 'cpu'
        ? <>每来一个数据就打断 CPU 一次，让它亲手搬到内存里。{k.n}，CPU 大约 <b className={cpu > 50 ? 'bad' : ''}>{cpu.toFixed(0)}%</b> 的时间耗在搬运上{cpu >= 100 ? '，根本忙不过来，数据会丢' : ''}。（数值为示意）</>
        : <>DMA 是芯片里的"搬运工"：外设和内存之间直接搬，<b>搬完一整块才通知 CPU 一次</b>。CPU 几乎不占，可以去算别的。配置好源地址、目标地址、长度就行。</>}
    >
      <svg viewBox="0 0 1000 250">
        <Box x={40} y={90} w={170} h={70} label="外设" sub={cs === 'lcd' ? '（这里是 SPI 屏）' : cs === 'uart' ? '串口' : 'ADC'} />
        <Box x={790} y={90} w={170} h={70} label="内存 RAM" />
        <g>
          <rect x="410" y="20" width="180" height="70" rx="12" fill={mode === 'cpu' ? '#e0603a' : C.dark} />
          <T x={500} y={52} c="#fff" w={700} fs={15}>CPU</T>
          <T x={500} y={74} c="#f3e7cf" fs={11.5}>{mode === 'cpu' ? '忙着搬数据' : '在干正事'}</T>
        </g>
        <g opacity={mode === 'dma' ? 1 : 0.3}>
          <rect x="410" y="160" width="180" height="60" rx="12" fill={C.paper} stroke={C.acc} strokeWidth="2" />
          <T x={500} y={196} c={C.acc} w={700} fs={14}>DMA</T>
        </g>
        {mode === 'cpu'
          ? <><path d="M210 125 Q300 55 410 55 M590 55 Q700 55 790 125" fill="none" stroke={C.bad} strokeWidth="2" /><Flow d="M210 125 Q300 55 410 55 H590 Q700 55 790 125" color={C.bad} n={6} dur={1.6} /></>
          : <><path d="M210 125 Q300 190 410 190 M590 190 Q700 190 790 125" fill="none" stroke={C.acc} strokeWidth="2" /><Flow d="M210 125 Q300 190 410 190 H590 Q700 190 790 125" n={6} dur={1.6} /></>}
        <Meter x={40} y={230} w={300} value={+cpu.toFixed(0)} max={100} warn={50} label="CPU 占用（示意）" unit="%" h={12} />
      </svg>
    </Fig>
  );
}

/* =========================================================
 * 低功耗
 * ========================================================= */
function SleepFig() {
  const [mode, setMode] = useState('deep');
  const [job, setJob] = useState('wifi');
  const [period, setPeriod] = useState(60);
  const [ldo, setLdo] = useState('me');
  const J = job === 'wifi' ? { i: 120, t: 3, n: '连 Wi-Fi 上报' } : { i: 20, t: 0.1, n: '读一次传感器' };
  const Is = { run: 20, light: 0.8, deep: 0.01 }[mode];
  const Iq = ldo === 'ams' ? 5 : 0.03;
  const avg = (J.i * J.t + Is * Math.max(0, period - J.t)) / period + Iq;
  const hours = 2000 / avg;
  const life = hours > 48 ? `${(hours / 24).toFixed(hours / 24 > 30 ? 0 : 1)} 天` : `${hours.toFixed(1)} 小时`;
  return (
    <Fig
      controls={<>
        <Seg label="平时" value={mode} onChange={setMode} options={[['run', '一直运行'], ['light', '浅睡眠'], ['deep', '深度睡眠']]} />
        <Seg label="醒来干什么" value={job} onChange={setJob} options={[['wifi', '连 Wi-Fi 上报'], ['read', '只读传感器']]} />
        <Range label="多久醒一次" value={period} onChange={setPeriod} min={5} max={600} step={5} fmt={(v) => (v >= 60 ? `${(v / 60).toFixed(v % 60 ? 1 : 0)} 分钟` : `${v} 秒`)} />
        <Seg label="稳压芯片" value={ldo} onChange={setLdo} options={[['me', 'ME6211（静态约 30µA）'], ['ams', 'AMS1117（静态约 5mA）']]} />
      </>}
      caption={<>平均电流约 <b>{avg < 1 ? `${(avg * 1000).toFixed(0)}µA` : `${avg.toFixed(2)}mA`}</b>，一节 2000mAh 电池大约能用 <b>{life}</b>。
        {ldo === 'ams' && mode === 'deep' ? <span className="bad">芯片睡得再深，AMS1117 自己就要吃 5mA，电池时间全被它浪费了。</span> : mode === 'run' ? '一直开着是最费电的，大部分时间其实在空等。' : '电池项目的秘诀：大部分时间睡觉，醒来快速干完活再睡。'}
        <span style={{ fontSize: 13, color: 'var(--ink-3)' }}>（电流为 ESP32 一类芯片的量级示意，实际以手册和实测为准）</span></>}
    >
      <svg viewBox="0 0 1000 220">
        <T x={20} y={30} a="start" c={C.ink2} fs={12.5} w={600}>电流随时间（一个周期，示意）</T>
        <path d={`M60 180 H940`} stroke={C.rule} />
        {(() => {
          const X = (t) => 60 + (t / period) * 880;
          const y = (i) => 180 - Math.min(140, Math.log10(1 + i * 100) * 34);
          const w = Math.max(6, X(J.t) - X(0));
          return (
            <g>
              <path d={`M60 ${y(Is + Iq)} H${X(0) + 0.1} V${y(J.i)} H${X(0) + w} V${y(Is + Iq)} H940`} fill="none" stroke={C.acc} strokeWidth="2.6" />
              <T x={X(0) + w + 6} y={y(J.i) + 4} a="start" fs={11.5} c={C.acc}>{J.n} {J.i}mA · {J.t}s</T>
              <T x={600} y={y(Is + Iq) - 8} fs={11.5} c={C.ink2}>{({ run: '一直运行', light: '浅睡眠', deep: '深度睡眠' })[mode]} {(Is + Iq) < 1 ? `${((Is + Iq) * 1000).toFixed(0)}µA` : `${(Is + Iq).toFixed(1)}mA`}</T>
            </g>
          );
        })()}
        <T x={940} y={200} a="end" fs={11} mono>{period}s</T>
        <T x={60} y={200} a="start" fs={11} mono>0</T>
      </svg>
    </Fig>
  );
}

/* ========================================================= */
export default {
  '/mcu/gpio': {
    no: 'GPIO', kicker: '片上外设', title: 'GPIO：推挽、开漏、上拉、下拉', Fig: GpioFig,
    one: '每个引脚都能配置成输出或输入，还有几种"子模式"。AI 写初始化代码时会帮你选，但选得对不对，得你看得懂。',
    points: [
      { t: '推挽输出', d: '高低电平都能主动输出，点 LED、控制模块、发信号用它。' },
      { t: '开漏输出', d: '只能拉低，高电平靠外部上拉。I2C、多个设备共用一根线、和 5V 设备对接时用。' },
      { t: '输入要有确定电平', d: '按键用内部上拉（按键接地）最省事；浮空输入只在外部已经有驱动时用。' },
      { t: '还有复用和模拟', d: '串口、SPI、PWM 等外设用"复用功能"模式；ADC 用"模拟"模式，数字部分会断开。' },
    ],
    pits: [
      { bad: '按键配成浮空输入，没按也会乱触发', good: '配成上拉输入，按键另一端接 GND' },
      { bad: 'I2C 引脚配成推挽', good: 'I2C 要开漏（大多数库会自动配置），并且要有上拉电阻' },
      { bad: '用 GPIO 直接带继电器、电机', good: '引脚只能给几毫安到二十毫安，大电流用三极管或 MOS 管' },
    ],
    ai: '我用[STM32F103 HAL]：PA0 接按键（另一端接 GND），PB5 接 LED（串 330Ω 到 GND），\nPB6/PB7 接 I2C 的 OLED。请写 GPIO 初始化代码，并对每个引脚解释：为什么选这个模式、要不要上下拉、速度怎么选。',
    quiz: [
      { q: '按键一端接 GND，引脚应该配成？', a: ['推挽输出', '输入 + 上拉', '输入 + 下拉', '浮空输入'], ok: 1, why: '没按时上拉给出 1，按下接地变成 0。' },
      { q: '开漏输出写 1 时，引脚是？', a: ['3.3V', '0V', '悬空，靠外部上拉才是高电平', '5V'], ok: 2, why: '开漏只能拉低，写 1 只是"松手"。' },
    ],
  },
  '/mcu/interrupt': {
    no: '中断', kicker: '片上外设', title: '中断：不用一直盯着，有事再叫我', Fig: IrqFig,
    one: '主程序在忙的时候，外面发生的事情（按键、收到数据、定时到了）怎么及时处理？一种是反复去查（轮询），一种是让硬件主动打断你（中断）。',
    points: [
      { t: '轮询简单但会漏', d: '代码简单，但主程序卡在 delay 或别的事情上时，短暂的事件会错过。' },
      { t: '中断及时', d: '事件一发生，硬件马上跳到中断函数，处理完再回到原来的地方。' },
      { t: '中断函数要短', d: '只做最必要的事：记个标志、存个数据。耗时的处理放回主循环。' },
      { t: '共享变量加 volatile', d: '中断里改、主程序里读的变量要加 volatile，否则编译器可能"优化"掉。' },
    ],
    pits: [
      { bad: '在中断函数里 delay、printf', good: '只设标志位，主循环里看到标志再处理' },
      { bad: '按键中断一次按下触发好几次', good: '机械按键会抖动，中断里记录时间，间隔太短的忽略' },
      { bad: '中断优先级随便设，高频中断把别的都堵住', good: '时间要求高的（如电机控制）优先级高，其余放低' },
    ],
    ai: '我用[ESP32 Arduino]，GPIO 4 接按键（按下接地）。请用外部中断实现：按一下计数加 1，\n主循环每秒打印一次计数。要求：中断函数尽量短、变量用 volatile、带 50ms 消抖，并解释为什么这样写。',
    quiz: [
      { q: '中断函数里最适合做什么？', a: ['延时 1 秒', '打印大量日志', '设置一个标志位', '连接 Wi-Fi'], ok: 2, why: '中断函数要短，耗时的工作交给主循环。' },
      { q: '主循环里有 delay(500)，用轮询读按键会怎样？', a: ['更省电', '短按可能被漏掉', '按键更灵敏', '没有影响'], ok: 1, why: 'delay 期间主程序不去查按键。' },
    ],
  },
  '/mcu/timer-pwm': {
    no: 'PWM', kicker: '片上外设', title: '定时器和 PWM：调亮度、调速度', Fig: PwmFig,
    one: '定时器就是一个按固定节拍自动数数的计数器。拿它和一个"比较值"比大小，就能输出占空比可调的方波（PWM），用来调 LED 亮度、电机速度、舵机角度。',
    points: [
      { t: '频率由 PSC 和 ARR 决定', d: '频率 = 时钟 ÷ (PSC+1) ÷ (ARR+1)。先用 PSC 把时钟分到好算的值，再用 ARR 定周期。' },
      { t: '占空比由 CCR 决定', d: '占空比 = CCR ÷ (ARR+1)。ARR 越大，能调的档位越细。' },
      { t: '不同用途不同频率', d: 'LED 几百 Hz~几 kHz；电机 20kHz 左右（听不到）；舵机固定 50Hz。' },
      { t: '定时器还能干别的', d: '定时中断（每 1ms 干一次活）、测脉冲宽度（输入捕获）、读编码器。' },
    ],
    pits: [
      { bad: 'PWM 输出没反应', good: '检查引脚有没有配成"复用功能"、定时器通道对不对、有没有调用启动函数' },
      { bad: '电机用 1kHz PWM，一直吱吱叫', good: '提高到 20kHz 以上；注意驱动芯片的最高 PWM 频率' },
      { bad: '舵机用了 1kHz PWM', good: '舵机要 50Hz（周期 20ms），靠脉宽 0.5~2.5ms 控制角度' },
    ],
    ai: '我用[STM32F103，TIM3 通道 1 = PA6]输出 PWM 控制 LED 亮度，系统时钟 72MHz。\n请帮我算 PSC 和 ARR，使频率为 1kHz、占空比可以 0~100% 以 1% 调节，写出 HAL 初始化和调亮度的函数，并解释计算过程。',
    quiz: [
      { q: '72MHz，PSC=71，ARR=999，PWM 频率是？', a: ['72kHz', '1kHz', '100Hz', '72MHz'], ok: 1, why: '72M ÷ 72 ÷ 1000 = 1000Hz。' },
      { q: 'ARR=999，想要 25% 占空比，CCR 设多少？', a: ['25', '250', '750', '999'], ok: 1, why: '250 ÷ 1000 = 25%。' },
    ],
  },
  '/mcu/adc': {
    no: 'ADC', kicker: '片上外设', title: 'ADC：把电压变成数字', Fig: AdcFig,
    one: 'ADC 把引脚上的电压"量"成一个数字。12 位 ADC 把 0~3.3V 分成 4096 份，读到 2048 大约就是 1.65V。测电池、电位器、NTC 都靠它。',
    points: [
      { t: '读数和电压的换算', d: '电压 = 读数 ÷ (2^位数 − 1) × 参考电压。' },
      { t: '超过参考电压要分压', d: '测 12V、5V 先用两个电阻分压到 3.3V 以内，换算时乘回来。' },
      { t: '分压电阻别太大', d: '太大（几百 kΩ 以上）ADC 采样时会读不准，可以在 ADC 脚加一个 0.1µF 电容。' },
      { t: '多读几次取平均', d: '单次读数有噪声，读 8~16 次平均会稳很多。' },
    ],
    pits: [
      { bad: '直接用 ADC 脚测 5V', good: '超过参考电压读数顶满，超过芯片耐压会损坏，先分压' },
      { bad: 'ESP32 读数和万用表差很多', good: 'ESP32 的 ADC 线性度一般，用官方校准函数，或换外部 ADC 芯片' },
      { bad: '开了 Wi-Fi 后 ESP32 某些 ADC 脚不能用', good: 'ESP32 的 ADC2 和 Wi-Fi 冲突，测量用 ADC1 的引脚' },
    ],
    ai: '我要用[ESP32]测量[一节 12V 铅酸电池]的电压，用[100k + 33k]分压接到 GPIO 34。\n请帮我：1）检查分压后最高电压是否在安全范围；2）写读取代码（多次平均、用校准 API）；\n3）换算成电池电压并估算剩余电量。',
    quiz: [
      { q: '12 位 ADC、参考 3.3V，读数 2048 约等于？', a: ['0.8V', '1.65V', '3.3V', '2.048V'], ok: 1, why: '2048 ÷ 4095 × 3.3 ≈ 1.65V。' },
      { q: '想测 12V，最合适的做法是？', a: ['直接接', '先电阻分压到 3.3V 以内', '接 5V 脚', '串一个 LED'], ok: 1, why: 'ADC 引脚不能超过参考电压和芯片耐压。' },
    ],
  },
  '/mcu/dma': {
    no: 'DMA', kicker: '片上外设', title: 'DMA：让数据自己搬家', Fig: DmaFig,
    one: '数据多、来得快的时候（ADC 连续采样、串口大量收发、刷屏），让 CPU 一个字节一个字节地搬太浪费。DMA 是专门搬数据的硬件，搬完一整块再通知 CPU。',
    points: [
      { t: '配置三件事', d: '从哪搬（外设地址）、搬到哪（内存数组）、搬多少。还可以设置循环模式一直搬。' },
      { t: '半满 / 全满中断', d: '循环模式下，前半块满了处理前半块、后半块满了处理后半块，数据不会被覆盖（双缓冲）。' },
      { t: '最适合', d: 'ADC 连续采样、串口不定长接收、SPI 刷屏、I2S 音频。' },
      { t: '不是所有外设都能用', d: '每个 DMA 通道能连哪些外设是固定的，看芯片手册里的 DMA 请求映射表。' },
    ],
    pits: [
      { bad: 'DMA 正在写的数组，CPU 同时在读，数据对不上', good: '用半满/全满中断分两半处理，或者处理时先拷贝出来' },
      { bad: '用 DMA 发送后立刻修改发送缓冲区', good: '等发送完成回调之后再改' },
      { bad: '在 ESP32 上用 DMA 的缓冲区放在 PSRAM 里', good: '很多外设的 DMA 要求内部 RAM，按框架的要求分配内存' },
    ],
    ai: '我用[STM32F103 HAL]，ADC1 要以[10kHz]连续采样[PA0、PA1 两路]，用 DMA 循环模式放到数组里。\n请写配置代码（ADC 扫描模式、定时器触发、DMA 半满/全满回调），并说明每一步的作用和数组大小怎么选。',
    quiz: [
      { q: 'DMA 的主要好处是？', a: ['让 CPU 更快', '数据搬运不占用 CPU', '省掉外设', '提高 ADC 精度'], ok: 1, why: 'DMA 在外设和内存之间直接搬数据。' },
      { q: '循环 DMA 为什么常用"半满中断"？', a: ['省电', '一边搬后半块，一边处理前半块，不丢数据', '提高频率', '必须这么写'], ok: 1, why: '这就是双缓冲的做法。' },
    ],
  },
  '/mcu/lowpower': {
    no: '低功耗', kicker: '片上外设', title: '低功耗：让电池撑几个月', Fig: SleepFig,
    one: '电池项目要想用得久，秘诀是"大部分时间睡觉"。芯片深度睡眠时只要几微安，醒来干完活马上再睡。但板子上别的东西（稳压芯片、LED、传感器）也在偷偷耗电。',
    points: [
      { t: '几种睡眠', d: '浅睡眠保留内存、唤醒快；深度睡眠几乎全关，电流最小，醒来相当于重启。' },
      { t: '怎么醒', d: '定时器唤醒、引脚唤醒（按键、传感器中断）、串口唤醒等，按芯片支持来选。' },
      { t: '算平均电流', d: '平均电流 = (工作电流 × 工作时间 + 睡眠电流 × 睡眠时间) ÷ 周期。电池容量 ÷ 平均电流 = 续航。' },
      { t: '整板一起看', d: '稳压芯片静态电流、电源指示灯、分压电阻、传感器待机电流，都要算进去。' },
    ],
    pits: [
      { bad: '芯片睡了，电池还是两天没电', good: '查 LDO 静态电流、电源 LED、USB 转串口芯片，开发板通常不适合做低功耗' },
      { bad: '睡前没关传感器和外设', good: '把传感器断电（用 MOS 管控制电源）或让它进入待机' },
      { bad: '睡眠时引脚悬空，电流反而变大', good: '没用的引脚设成确定电平，按手册建议处理' },
    ],
    ai: '我的[ESP32-C3]传感器节点用[一节 18650（2600mAh）]，每[10 分钟]醒来读[SHT30]并通过 Wi-Fi 上报。\n请帮我：1）估算平均电流和续航；2）列出整板的耗电来源；3）写深度睡眠 + 定时唤醒的代码；\n4）给出把续航翻倍的建议（硬件和软件）。',
    quiz: [
      { q: '深度睡眠省电的关键是？', a: ['睡得越少越好', '大部分时间睡、醒来快速干完', '一直开 Wi-Fi', '用 AMS1117'], ok: 1, why: '平均电流主要由睡眠电流和工作时长占比决定。' },
      { q: '芯片深度睡眠只要 10µA，整板却要 5mA，最可能是？', a: ['芯片坏了', '稳压芯片的静态电流太大', '电池太大', '代码太长'], ok: 1, why: '像 AMS1117 这类 LDO 自己就要几 mA。' },
    ],
  },
};
