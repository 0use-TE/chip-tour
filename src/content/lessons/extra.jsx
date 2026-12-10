import React, { useMemo, useState } from 'react';
import amsSch from '../circuits/ams1117.sch.svg?url';
import amsPcb from '../circuits/ams1117.pcb.svg?url';
import { C, Fig, Seg, Toggle, Range, Box, T, Mark, Res, Gnd, Flow } from '../../lessons/kit.jsx';

/*
 * 补充的六篇："为什么要这样画"一类的问题。
 * 每篇用 after 指定插在哪一篇后面（index.js 按这个排顺序）。
 * 插图里的计算都写明了假设；示意波形会在图上标"示意"。
 */

/** 把采样点画成折线 */
const wave = (pts, x0, y0, w, h, tMax, vMax) => pts.map(([t, v], i) => `${i ? 'L' : 'M'}${(x0 + (t / tMax) * w).toFixed(1)} ${(y0 + h - (Math.max(0, Math.min(vMax, v)) / vMax) * h).toFixed(1)}`).join(' ');

/* =========================================================
 * 1. 按键消抖：RC 和施密特触发
 * ========================================================= */
// 触点闭合的时间段（ms）：按下时弹几下，松开时也弹几下
const CLOSED = [[2, 2.25], [2.6, 3.0], [3.3, 3.5], [3.8, 18], [18.3, 18.5], [18.9, 19.1]];
const isClosed = (t) => CLOSED.some(([a, b]) => t >= a && t < b);
function DebounceFig() {
  const [rc, setRc] = useState(true);
  const [cn, setCn] = useState(100); // nF
  const [schmitt, setSchmitt] = useState(true);
  const VCC = 3.3, R1 = 10, R2 = 10; // kΩ
  const TMAX = 30;
  const sim = useMemo(() => {
    const dt = 0.005;
    let v = VCC;
    let out = 1, edges = 0;
    const raw = [], ana = [], dig = [];
    for (let t = 0; t <= TMAX; t += dt) {
      const c = isClosed(t);
      if (!rc) v = c ? 0 : VCC;
      else {
        const tau = (c ? R2 : R1 + R2) * cn * 1e-3; // kΩ × nF = µs → ms 要再 /1000
        const target = c ? 0 : VCC;
        v += ((target - v) * dt) / tau;
      }
      const vin = v + (rc ? 0.08 * Math.sin(t * 90) : 0); // 线上的一点干扰
      let o = out;
      if (schmitt) { if (out && vin < 1.2) o = 0; else if (!out && vin > 2.0) o = 1; } else o = vin > 1.65 ? 1 : 0;
      if (o !== out) { edges += 1; out = o; }
      if (Math.round(t / dt) % 4 === 0) { raw.push([t, c ? 0 : VCC]); ana.push([t, vin]); dig.push([t, out ? VCC : 0]); }
    }
    return { raw, ana, dig, edges };
  }, [rc, cn, schmitt]);
  const tau2 = R2 * cn / 1000; // ms
  const ok = sim.edges === 2;
  const X0 = 200, W = 780;
  return (
    <Fig
      controls={<>
        <Toggle on={rc} onChange={setRc}>RC 滤波</Toggle>
        {rc && <Range label="电容" min={10} max={1000} step={10} value={cn} onChange={setCn} fmt={(v) => (v >= 1000 ? '1µF' : `${v}nF`)} />}
        <Toggle on={schmitt} onChange={setSchmitt}>施密特触发输入</Toggle>
      </>}
      caption={!rc
        ? <span className="bad">没有滤波：触点一弹，单片机就看到一次变化。按一下、松一下，读到了 {sim.edges} 次跳变（应该只有 2 次）。</span>
        : ok
          ? <>按下时电容经 R2 放电，时间常数 R2×C ≈ <b>{tau2.toFixed(2)}ms</b>；弹跳的几毫秒内电压来不及变到另一边，毛刺被"抹平"了。读到 <b>2 次跳变</b>，正好是一按一松。</>
          : <span className="bad">读到 {sim.edges} 次跳变。{tau2 < 0.5 ? '电容太小，时间常数比弹跳时间短，毛刺没被抹平。' : '电压变化太慢，在单一阈值附近被一点干扰来回推，输出跟着抖。打开施密特触发就好了。'}</span>}
    >
      <svg viewBox="0 0 1000 420">
        {/* 电路 */}
        <g fill="none" stroke={C.ink} strokeWidth="1.6">
          <path d="M40 66 V82 M40 118 V150" />
          <path d="M40 150 V176 M40 206 V226" />
          <path d="M28 176 L52 200" strokeWidth="2.2" />
          <path d="M30 206 H50" strokeWidth="2.2" />
          {rc ? <path d="M40 150 H70 M110 150 H140 M140 150 V186 M140 196 V214" /> : <path d="M40 150 H160" />}
          {rc && <path d="M126 186 H154 M126 196 H154" strokeWidth="2" />}
        </g>
        <T x={40} y={58} fs={11} mono>3.3V</T>
        <rect x="34" y="82" width="12" height="36" rx="2" fill={C.paper} stroke={C.ink} strokeWidth="1.5" />
        <T x={52} y={104} a="start" fs={11}>R1 10k</T>
        <circle cx="40" cy="150" r="3" fill={C.ink} />
        <Gnd x={40} y={226} />
        <T x={10} y={196} a="start" fs={11}>按键</T>
        {rc && <>
          <rect x="70" y="144" width="40" height="12" rx="2" fill={C.paper} stroke={C.ink} strokeWidth="1.5" />
          <T x={90} y={138} fs={11}>R2 10k</T>
          <circle cx="140" cy="150" r="3" fill={C.ink} />
          <Gnd x={140} y={214} />
          <T x={160} y={196} a="start" fs={11}>C</T>
        </>}
        <T x={150} y={132} a="middle" fs={11} c={C.acc} w={600}>→ MCU</T>
        <T x={10} y={30} a="start" fs={12} c={C.ink2} w={600}>电路</T>
        {/* 三条波形 */}
        {[['触点（按键本身）', sim.raw, C.ink2], ['MCU 引脚上的电压', sim.ana, C.acc], ['单片机读到的值', sim.dig, ok ? C.ok : C.bad]].map(([t, pts, col], i) => {
          const y0 = 20 + i * 130;
          return (
            <g key={t}>
              <T x={X0} y={y0 + 10} a="start" fs={12} c={C.ink2} w={600}>{t}</T>
              <rect x={X0} y={y0 + 18} width={W} height={90} fill={C.lo} opacity={0.35} rx="6" />
              {i === 1 && (schmitt
                ? <><path d={`M${X0} ${y0 + 108 - (2.0 / 3.6) * 90} H${X0 + W}`} stroke={C.ctl} strokeDasharray="5 4" /><path d={`M${X0} ${y0 + 108 - (1.2 / 3.6) * 90} H${X0 + W}`} stroke={C.ctl} strokeDasharray="5 4" /><T x={X0 + W - 4} y={y0 + 108 - (2.0 / 3.6) * 90 - 4} a="end" fs={10} c={C.ctl}>上升阈值 2.0V</T><T x={X0 + W - 4} y={y0 + 108 - (1.2 / 3.6) * 90 + 12} a="end" fs={10} c={C.ctl}>下降阈值 1.2V</T></>
                : <><path d={`M${X0} ${y0 + 108 - (1.65 / 3.6) * 90} H${X0 + W}`} stroke={C.ctl} strokeDasharray="5 4" /><T x={X0 + W - 4} y={y0 + 108 - (1.65 / 3.6) * 90 - 4} a="end" fs={10} c={C.ctl}>阈值 1.65V</T></>)}
              <path d={wave(pts, X0, y0 + 18, W, 90, TMAX, 3.6)} fill="none" stroke={col} strokeWidth="2" />
            </g>
          );
        })}
        <T x={X0} y={412} a="start" fs={10.5}>0</T>
        <T x={X0 + W} y={412} a="end" fs={10.5}>30ms（阈值是示意值，具体看芯片手册的 VIH / VIL）</T>
      </svg>
    </Fig>
  );
}

/* =========================================================
 * 2. 稳压器的输入、输出电容
 * ========================================================= */
function CapsFig() {
  const [mode, setMode] = useState('ldo');
  const [cin, setCin] = useState(true);
  const [cout, setCout] = useState(22);
  const ldo = mode === 'ldo';
  // 输出：LDO 看负载突变的跌落；降压看纹波
  const dI = 0.4, tResp = 5; // A，µs
  const dip = cout ? Math.min(1.2, (dI * tResp) / cout) : 0; // V = A·µs/µF
  const f = 500, dIL = 0.3, esr = 0.005; // kHz, A, Ω
  const ripple = cout ? dIL / (8 * f * 1e3 * cout * 1e-6) + dIL * esr : 0; // V
  const N = 400, TM = 40;
  const outPts = [], inPts = [];
  for (let i = 0; i <= N; i += 1) {
    const t = (i / N) * TM;
    const tri = 2 * Math.abs(((t * 0.5) % 1) - 0.5); // 三角波 0~1，一个开关周期 = 2 个时间单位
    let vo = 3.3;
    if (ldo) {
      if (t > 8) {
        const s2 = t - 8;
        vo = cout ? 3.3 - dip * (s2 < tResp ? s2 / tResp : Math.exp(-(s2 - tResp) / tResp))
          : 3.1 + 0.45 * Math.sin(s2 * 1.3);
      }
    } else vo = cout ? 3.3 + ripple * (tri - 0.5) : 3.3 + 0.6 * (tri - 0.5) * 2;
    outPts.push([t, vo]);
    let vi = 5;
    if (ldo) {
      if (t > 8) { const s2 = t - 8; vi = cin ? 5 - 0.05 * Math.exp(-s2 / 6) : 5 - 0.6 * Math.exp(-s2 / 10) * Math.cos(s2 * 0.9); }
    } else {
      const ph = (t * 0.5) % 1;
      vi = cin ? 5 - (ph < 0.4 ? 0.04 : 0) : 5 - (ph < 0.4 ? 0.8 : 0) + (ph >= 0.4 && ph < 0.6 ? 0.6 * Math.sin((ph - 0.4) * 60) : 0);
    }
    inPts.push([t, vi]);
  }
  // 降压 + 有输出电容时纹波只有几 mV，放大到 ±50mV 显示
  const zoom = !ldo && cout > 0;
  const span = Math.max(0.2, dip * 1.4);
  const [lo, hi] = ldo ? (cout ? [3.3 - span, 3.3 + span * 0.4] : [2.5, 3.8]) : zoom ? [3.25, 3.35] : [2.4, 4.2];
  const scaleTxt = zoom ? '3.3V ± 50mV（放大显示）' : `纵轴 ${lo.toFixed(2)}～${hi.toFixed(2)}V`;
  return (
    <Fig
      controls={<>
        <Seg label="稳压器" value={mode} onChange={setMode} options={[['ldo', 'LDO：负载突然变大'], ['buck', '降压 DC-DC：开关纹波']]} />
        <Toggle on={cin} onChange={setCin}>输入电容</Toggle>
        <Range label="输出电容" min={0} max={100} value={cout} onChange={setCout} fmt={(v) => (v ? `${v}µF` : '不接')} />
      </>}
      caption={<>
        {ldo
          ? (cout ? <>输出：电流突然从 0 跳到 {dI}A（比如 ESP32 开 Wi-Fi），稳压器的环路假设要 {tResp}µs 才反应过来，这段时间全靠输出电容放电顶着：跌落 ≈ ΔI × t ÷ C = <b>{(dip * 1000).toFixed(0)}mV</b>。</> : <span className="bad">没有输出电容：LDO 的反馈环路少了它就可能不稳定，输出自己振荡（示意）。手册里要求的输出电容是"必须"，不是"建议"。</span>)
          : (cout ? <>输出纹波 ≈ ΔI<sub>L</sub> ÷ (8 × f × C) + ΔI<sub>L</sub> × ESR = <b>{(ripple * 1000).toFixed(1)}mV</b>（假设 {f}kHz、电感电流起伏 {dIL}A、陶瓷电容 ESR {esr * 1000}mΩ）。电容越大、ESR 越低，纹波越小。</> : <span className="bad">没有输出电容：电感的三角波电流直接灌给负载，输出跟着大幅波动（示意），根本不能用。</span>)}
        {' '}{cin ? '输入：电容就近供应芯片突然要的电流，芯片脚上的电压很稳。' : <span className="bad">输入：电源线有电感，跟不上电流的快速变化，芯片脚上的电压跌落、振铃（示意）。线越长越严重。</span>}
      </>}
    >
      <svg viewBox="0 0 1000 330">
        {/* 电路 */}
        <T x={20} y={30} a="start" fs={12} c={C.ink2} w={600}>电源线</T>
        <path d="M20 90 H70" stroke={C.ink} strokeWidth="2" />
        <path d="M70 90 a6 6 0 0 1 12 0 a6 6 0 0 1 12 0 a6 6 0 0 1 12 0 a6 6 0 0 1 12 0" stroke={C.ink} strokeWidth="1.8" fill="none" />
        <T x={94} y={72} fs={10.5}>线的电感</T>
        <path d="M118 90 H230" stroke={C.ink} strokeWidth="2" />
        {cin && <g><path d="M170 90 V112 M158 112 H182 M158 120 H182 M170 120 V132" stroke={C.ink} strokeWidth="1.6" /><Gnd x={170} y={132} /><T x={190} y={122} a="start" fs={11} c={C.acc} w={600}>C<tspan fontSize="8">IN</tspan></T></g>}
        <Box x={230} y={66} w={120} h={50} label={ldo ? 'LDO' : '降压芯片'} dark />
        <path d="M350 90 H440" stroke={C.ink} strokeWidth="2" />
        {cout > 0 && <g><path d="M390 90 V112 M378 112 H402 M378 120 H402 M390 120 V132" stroke={C.ink} strokeWidth="1.6" /><Gnd x={390} y={132} /><T x={406} y={122} a="start" fs={11} c={C.acc} w={600}>{cout}µF</T></g>}
        <T x={440} y={84} a="end" fs={11}>→ 负载</T>
        <Flow d="M20 90 H440" n={4} dur={2} />
        {/* 波形 */}
        <g transform="translate(0 20)">
          <T x={470} y={-2} a="start" fs={12} c={C.ink2} w={600}>芯片输入脚的电压</T>
          <rect x="470" y="6" width="500" height="110" fill={C.lo} opacity={0.35} rx="6" />
          <path d={wave(inPts.map(([t, v]) => [t, v - 3.8]), 470, 6, 500, 110, TM, 1.6)} fill="none" stroke={cin ? C.ok : C.bad} strokeWidth="2" />
          <T x={966} y={24} a="end" fs={10}>5V 附近</T>
        </g>
        <g transform="translate(0 175)">
          <T x={470} y={-2} a="start" fs={12} c={C.ink2} w={600}>输出电压</T>
          <rect x="470" y="6" width="500" height="120" fill={C.lo} opacity={0.35} rx="6" />
          <path d={wave(outPts.map(([t, v]) => [t, v - lo]), 470, 6, 500, 120, TM, hi - lo)} fill="none" stroke={cout ? C.acc : C.bad} strokeWidth="2" />
          <T x={966} y={24} a="end" fs={10}>{scaleTxt}</T>
          {ldo && <T x={470 + (8 / TM) * 500} y={140} fs={10} c={C.ctl}>↑ 负载电流突然变大</T>}
        </g>
        <T x={20} y={320} a="start" fs={10.5}>波形是按图中假设算出来 / 画出来的示意，实际数值看芯片手册和实测。</T>
      </svg>
    </Fig>
  );
}

/* =========================================================
 * 3. 晶振：负载电容怎么算，要不要画
 * ========================================================= */
const E12 = [6.8, 8.2, 10, 12, 15, 18, 22, 27, 33];
function CrystalFig() {
  const [kind, setKind] = useState('xtal');
  const [cl, setCl] = useState(12);
  const [cs, setCs] = useState(3);
  const c = 2 * (cl - cs);
  const pick = E12.reduce((a, b) => (Math.abs(b - c) < Math.abs(a - c) ? b : a), E12[0]);
  const bad = c <= 2;
  return (
    <Fig
      controls={<>
        <Seg label="时钟从哪来" value={kind} onChange={setKind} options={[['xtal', '无源晶振'], ['osc', '有源晶振'], ['rc', '内部 RC']]} />
        {kind === 'xtal' && <>
          <Range label="晶振手册的 CL" min={4} max={20} step={0.5} value={cl} onChange={setCl} fmt={(v) => `${v}pF`} />
          <Range label="杂散电容" min={1} max={8} step={0.5} value={cs} onChange={setCs} fmt={(v) => `${v}pF`} />
        </>}
      </>}
      caption={kind === 'xtal'
        ? (bad ? <span className="bad">杂散电容已经接近或超过 CL，算出来的电容几乎为 0。这颗晶振的 CL 太小，不适合这块板子，换 CL 大一点的。</span>
          : <>C1 = C2 = 2 × (CL − C<sub>杂散</sub>) = 2 × ({cl} − {cs}) = <b>{c.toFixed(1)}pF</b>，取最接近的标准值 <b>{pick}pF</b>。电容偏大，频率会略微偏低；偏小，频率略微偏高。杂散电容是芯片引脚加走线，估 2～5pF，走线越短越小。</>)
        : kind === 'osc'
          ? <>有源晶振里面自己振，直接输出方波：<b>不需要那两个电容</b>，输出接芯片的 OSC_IN（或手册说的外部时钟输入脚）。STM32 要在时钟配置里选"外部时钟旁路（Bypass）"模式。比无源晶振贵、耗电多一点。</>
          : <>不画晶振，用芯片内部的 RC 振荡器：省元件、启动快，但精度一般只有 1% 左右，还会随温度漂。闪灯、读按键、普通定时够用；<b>USB、CAN、高波特率串口、无线</b>一般都要外部晶振。</>}
    >
      <svg viewBox="0 0 1000 320">
        <rect x="60" y="30" width="300" height="250" rx="12" fill={C.dark} />
        <T x={210} y={56} c="#d8d2c4" fs={12}>MCU</T>
        {kind !== 'rc' && <>
          <T x={352} y={112} a="end" c="#f6f1e6" fs={12} mono>OSC_IN</T>
          <T x={352} y={212} a="end" c="#f6f1e6" fs={12} mono>OSC_OUT</T>
          <path d="M360 108 H400 M360 208 H400" stroke={C.ink} strokeWidth="2" />
        </>}
        {kind === 'xtal' && <g>
          {/* 芯片里面的反相放大器 */}
          <path d="M250 140 L290 158 L250 176 Z" fill="none" stroke="#d8d2c4" strokeWidth="1.5" />
          <circle cx="294" cy="158" r="4" fill="none" stroke="#d8d2c4" strokeWidth="1.5" />
          <path d="M360 108 H320 V140 L250 140 M298 158 H330 V208 H360" stroke="#8f887a" strokeWidth="1.2" fill="none" />
          <T x={200} y={230} c="#b9b1a0" fs={11}>芯片内部：反相放大器</T>
          {/* 晶振 */}
          <path d="M400 108 H520 V136 M520 180 V208 H400" stroke={C.ink} strokeWidth="2" fill="none" />
          <rect x="504" y="142" width="32" height="32" rx="3" fill={C.paper} stroke={C.ink} strokeWidth="1.8" />
          <path d="M498 140 H542 M498 176 H542" stroke={C.ink} strokeWidth="2.4" />
          <T x={552} y={162} a="start" fs={12} w={600}>晶振 CL={cl}pF</T>
          {/* 两个电容 */}
          {[108, 208].map((y, i) => (
            <g key={y}>
              <path d={`M460 ${y} V${y + 22} M446 ${y + 22} H474 M446 ${y + 30} H474 M460 ${y + 30} V${y + 42}`} stroke={bad ? C.bad : C.acc} strokeWidth="1.8" />
              <Gnd x={460} y={y + 42} />
              <T x={444} y={y + 30} a="end" fs={12} c={bad ? C.bad : C.acc} w={700}>C{i + 1} {bad ? '?' : `${pick}pF`}</T>
            </g>
          ))}
          <T x={710} y={70} a="start" fs={13} c={C.ink2} w={600}>为什么要这两个电容</T>
          {['芯片里的反相放大器转 180°，', '晶振加两个电容再转 180°，', '一圈正好 360°，就振起来了。', '两个电容还决定晶振实际振在哪个频率：', '要凑出晶振手册要求的负载电容 CL。'].map((t, i) => <T key={t} x={710} y={98 + i * 22} a="start" fs={12} c={C.ink}>{t}</T>)}
        </g>}
        {kind === 'osc' && <g>
          <path d="M400 108 H520" stroke={C.ink} strokeWidth="2" />
          <Box x={520} y={70} w={150} h={90} label="有源晶振" sub="VCC GND OUT EN" />
          <T x={545} y={190} a="start" fs={12}>OSC_OUT 悬空（或按手册）</T>
          <path d="M595 70 V44 H700" stroke={C.ink} strokeWidth="1.5" fill="none" /><T x={705} y={48} a="start" fs={11}>3.3V，加 100nF 去耦</T>
          <path d="M595 160 V176" stroke={C.ink} strokeWidth="1.5" />
          <Flow d="M520 108 H400" n={3} dur={1} />
          <Mark x={760} y={115} ok /><T x={780} y={120} a="start" fs={13} c={C.ok} w={600}>不需要负载电容</T>
        </g>}
        {kind === 'rc' && <g>
          <rect x="140" y="110" width="140" height="60" rx="8" fill="#3a372f" stroke="#7fe3ea" />
          <T x={210} y={138} c="#f6f1e6" fs={13} w={700}>内部 RC</T>
          <T x={210} y={156} c="#d8d2c4" fs={11}>精度约 1%</T>
          <T x={500} y={130} a="start" fs={13} w={600}>外面什么都不用画</T>
          <T x={500} y={156} a="start" fs={12}>STM32 叫 HSI（8MHz），PY32 是内部 24MHz</T>
          <T x={500} y={180} a="start" fs={12}>模组（比如 ESP32-WROOM）里已经带了晶振，也不用画</T>
        </g>}
      </svg>
    </Fig>
  );
}

/* =========================================================
 * 4. 高速信号：走线什么时候变成"传输线"
 * ========================================================= */
function HighSpeedFig() {
  const [len, setLen] = useState(15); // cm
  const [tr, setTr] = useState(1); // ns
  const [term, setTerm] = useState(false);
  const tpd = 0.067; // ns/cm，FR4 表层走线约 6.7ps/mm
  const delay = len * tpd;
  const crit = tr / 6 / tpd; // cm
  const long = len > crit;
  const ring = long && !term ? Math.min(0.55, 0.15 + 0.1 * (len / crit - 1)) : 0;
  const TM = Math.max(6 * tr, 14 * delay, 2);
  const pts = [];
  for (let i = 0; i <= 500; i += 1) {
    const t = (i / 500) * TM;
    const t0 = delay;
    let v = 0;
    if (t > t0) {
      const s = t - t0;
      v = Math.min(1, s / tr);
      if (ring) { const per = 4 * delay; v += ring * Math.exp(-s / (6 * delay)) * Math.sin((2 * Math.PI * Math.max(0, s - tr / 2)) / per) * (s > tr / 2 ? 1 : 0); }
    }
    pts.push([t, v + 0.3]);
  }
  return (
    <Fig
      controls={<>
        <Range label="走线长度" min={1} max={40} value={len} onChange={setLen} fmt={(v) => `${v}cm`} />
        <Seg label="信号边沿（上升时间）" value={tr} onChange={setTr} options={[[10, '10ns（慢）'], [1, '1ns'], [0.3, '0.3ns（快）']]} />
        <Toggle on={term} onChange={setTerm}>端接匹配</Toggle>
      </>}
      caption={long
        ? (term ? <>走线延时 {delay.toFixed(2)}ns，已经超过上升时间的 1/6（临界长度约 <b>{crit.toFixed(1)}cm</b>），这根线要按<b>传输线</b>对待。加了端接匹配，能量在末端被吸收，没有反射，波形干净。</>
          : <span className="bad">走线 {len}cm，临界长度只有约 {crit.toFixed(1)}cm：信号到末端被反射回来，来回叠加，出现过冲和振铃（示意）。轻则误码，重则超过芯片耐压。办法：缩短走线、控制阻抗、加端接电阻。</span>)
        : <>走线延时 {delay.toFixed(2)}ns，小于上升时间的 1/6（临界长度约 <b>{crit.toFixed(1)}cm</b>），反射还没来得及显现，可以当普通导线。注意决定这个的是<b>边沿快慢</b>，不是时钟频率：1MHz 的 SPI，边沿只有 1ns 时，长线照样会振铃。</>}
    >
      <svg viewBox="0 0 1000 300">
        <Box x={20} y={60} w={110} h={60} label="发送端" dark />
        <path d="M130 90 H760" stroke={long && !term ? C.bad : C.acc} strokeWidth="4" />
        <T x={445} y={78} fs={12}>走线 {len}cm · 延时 {delay.toFixed(2)}ns（按 FR4 约 6.7ps/mm）</T>
        <path d="M130 118 H760" stroke={C.mute} strokeWidth="6" opacity={0.35} />
        <T x={445} y={140} fs={11}>下面是完整的地平面：信号的回流就贴着它走</T>
        <Box x={760} y={60} w={110} h={60} label="接收端" dark />
        {term && <g><path d="M740 90 V110" stroke={C.ink} strokeWidth="1.5" /><Res x={740} y={128} vert v="" /><T x={752} y={132} a="start" fs={11}>端接 ≈ 线的特征阻抗</T></g>}
        {long && !term && <Flow d="M760 90 H130" color={C.bad} n={2} dur={1.4} r={5} />}
        <Flow d="M130 90 H760" n={3} dur={1.4} r={5} />
        <T x={20} y={180} a="start" fs={12} c={C.ink2} w={600}>接收端看到的波形</T>
        <rect x="20" y="190" width="960" height="100" fill={C.lo} opacity={0.35} rx="6" />
        <path d={wave(pts, 20, 190, 960, 100, TM, 1.9)} fill="none" stroke={ring ? C.bad : C.ok} strokeWidth="2.2" />
        <T x={976} y={206} a="end" fs={10}>时间窗 {TM.toFixed(1)}ns</T>
      </svg>
    </Fig>
  );
}

/* =========================================================
 * 5. 以太网和 PHY
 * ========================================================= */
const ETH = {
  mac: { t: 'MAC（在单片机里）', d: '负责"逻辑"：把数据打包成以太网帧、加校验、识别地址、配合 DMA 收发。ESP32（原版）、STM32F107、STM32F4 等芯片内部有 MAC；STM32F103、ESP32-S3、ESP32-C3 没有。' },
  rmii: { t: 'RMII 接口', d: 'MAC 和 PHY 之间的数字接口：发送 TXD0、TXD1、TX_EN，接收 RXD0、RXD1、CRS_DV，外加一根 50MHz 的参考时钟 REF_CLK。全是数字信号，但 50MHz 时钟要走短、走好。' },
  mdio: { t: 'MDIO / MDC 管理线', d: '两根线，单片机通过它读写 PHY 内部的寄存器：比如查网线插没插好、协商到了 10M 还是 100M。' },
  phy: { t: 'PHY 芯片（比如 LAN8720）', d: '物理层：把 MAC 给的数字信号编码，变成能在网线上跑的模拟差分信号；接收时反过来，还要做均衡、时钟恢复。常见的 LAN8720 用 RMII 接口，需要 25MHz 晶振或 50MHz 外部时钟。' },
  mdi: { t: '差分对（MDI）', d: '百兆以太网用两对差分线，一对发、一对收。画板时按 100Ω 差分阻抗控制，两根等长、并行走。' },
  mag: { t: '网络变压器', d: '隔离：板子和网线另一头的设备不共地，变压器只让交流信号通过，挡住直流和共模干扰。很多网口座（RJ45）里已经集成了变压器，叫"带变压器的网口"。' },
  rj45: { t: 'RJ45 网口', d: '插网线的地方。选带变压器、带指示灯的型号最省事，具体接法照 PHY 手册的参考设计。' },
  w5500: { t: 'W5500（SPI 网络芯片）', d: '芯片里自带 MAC、PHY，甚至 TCP/IP 协议栈。没有 MAC 的单片机（比如 STM32F103）用 SPI 接它就能上网，代价是速度受 SPI 限制。' },
};
function EthFig() {
  const [chip, setChip] = useState('mac');
  const [sel, setSel] = useState('phy');
  const b = ETH[sel];
  const blocks = chip === 'mac'
    ? [['mac', 20, 'MCU', 'MAC 在里面'], ['phy', 330, 'PHY', 'LAN8720 等'], ['mag', 590, '变压器', '隔离'], ['rj45', 800, 'RJ45', '网口']]
    : [['mac', 20, 'MCU', '没有 MAC'], ['w5500', 330, 'W5500', 'MAC + PHY + 协议栈'], ['mag', 590, '变压器', '隔离'], ['rj45', 800, 'RJ45', '网口']];
  return (
    <Fig
      controls={<>
        <Seg label="单片机" value={chip} onChange={(v) => { setChip(v); setSel(v === 'mac' ? 'phy' : 'w5500'); }} options={[['mac', '有 MAC（ESP32、STM32F407）'], ['nomac', '没有 MAC（STM32F103）']]} />
        <span className="muted">点任意一块或一段线</span>
      </>}
      caption={<><b>{b.t}</b>：{b.d}</>}
    >
      <svg viewBox="0 0 1000 300">
        {blocks.map(([id, x, t, s]) => (
          <g key={id} className={`hot ${sel === id ? 'on' : ''}`} onClick={() => setSel(id)}>
            <rect className="ring" x={x - 6} y={64} width={172} height={92} rx="12" />
            <Box x={x} y={70} w={160} h={80} label={t} sub={s} dark={id === 'mac' || id === 'phy' || id === 'w5500'} />
          </g>
        ))}
        {[[chip === 'mac' ? 'rmii' : 'w5500', 180, 330, chip === 'mac' ? 'RMII（约 7 根 + 50MHz 时钟）' : 'SPI（4 根）'], ['mdi', 490, 590, '两对差分'], ['mdi', 750, 800, '']].map(([id, x1, x2, lab], i) => (
          <g key={i} className="hot" onClick={() => setSel(id)}>
            <rect x={x1} y={90} width={x2 - x1} height={40} fill="transparent" />
            <path d={`M${x1} 104 H${x2} M${x1} 116 H${x2}`} stroke={sel === id ? C.acc : C.ink} strokeWidth="2.4" />
            {lab && <T x={(x1 + x2) / 2} y={52} fs={11} c={sel === id ? C.acc : C.ink2}>{lab}</T>}
          </g>
        ))}
        {chip === 'mac' && <g className="hot" onClick={() => setSel('mdio')}>
          <path d="M100 150 V200 H410 V150" stroke={sel === 'mdio' ? C.acc : C.mute} strokeWidth="2" strokeDasharray="6 4" fill="none" />
          <T x={255} y={218} fs={11} c={sel === 'mdio' ? C.acc : C.ink2}>MDIO / MDC：读写 PHY 的寄存器</T>
        </g>}
        <Flow d="M180 110 H960" n={5} dur={2.4} r={4} />
        <path d="M960 110 H990" stroke={C.ink} strokeWidth="5" />
        <T x={500} y={270} fs={12} c={C.ink2}>数据：单片机 → 打包（MAC）→ 变成线上的模拟信号（PHY）→ 隔离（变压器）→ 网线</T>
      </svg>
    </Fig>
  );
}

/* =========================================================
 * 6. 外设的底层：STM32 和 ESP32 怎么把串口接到引脚上
 * ========================================================= */
const PINS = {
  stm32: [
    ['PA9', true, 'USART1_TX 的默认引脚。GPIO 配成"复用推挽输出"，串口外设就接管了这个脚。'],
    ['PB6', true, '重映射后的 USART1_TX。要先打开 AFIO 时钟，再设置重映射位。'],
    ['PA2', false, '这是 USART2 的 TX，不是 USART1 的。想用这个脚，就得换成 USART2。'],
    ['PC13', false, 'USART1 根本连不到这个脚。STM32 每个外设只能出现在手册"复用功能表"里列出的那几个脚上。'],
  ],
  esp32: [
    ['GPIO17', true, '可以。通过 GPIO 矩阵，UART1 的 TX 信号能接到几乎任意 GPIO 上。'],
    ['GPIO4', true, '可以。换个脚只是改一行 uart_set_pin()。'],
    ['GPIO35', false, '不行：GPIO34~39 只能做输入，没有输出能力，当不了 TX。'],
    ['GPIO6', false, '别用：GPIO6~11 接着模组内部的 SPI Flash，占用了程序就跑不起来。'],
  ],
};
const STEPS = {
  stm32: [
    ['打开时钟', '__HAL_RCC_GPIOA_CLK_ENABLE(); __HAL_RCC_USART1_CLK_ENABLE();', '每个外设默认关着时钟省电。不开时钟，写它的寄存器没有任何反应，这是最常见的"怎么没反应"。'],
    ['配置引脚', 'GPIO_InitStruct.Pin = GPIO_PIN_9; GPIO_InitStruct.Mode = GPIO_MODE_AF_PP;', '把 PA9 交给外设（复用功能）。F1 系列靠"复用 + 重映射"，F4 等系列要再选 AF 编号（USART1 是 AF7）。'],
    ['配置外设寄存器', 'huart1.Init.BaudRate = 115200; HAL_UART_Init(&huart1);', 'HAL 最终是往 USART1 的寄存器（BRR 波特率、CR1 使能……）写数。这些寄存器就在一个固定地址上。'],
    ['开中断（可选）', 'HAL_NVIC_EnableIRQ(USART1_IRQn);', '在 NVIC 里打开这个外设的中断，中断函数名在启动文件里是固定的。'],
  ],
  esp32: [
    ['安装驱动', 'uart_driver_install(UART_NUM_1, 1024, 0, 0, NULL, 0);', '驱动会替你打开外设时钟、复位外设、注册中断，还建好收发缓冲区。'],
    ['配置参数', 'uart_param_config(UART_NUM_1, &cfg); // 115200 8N1', '底层同样是写寄存器，只是你一般不用直接碰。'],
    ['选引脚', 'uart_set_pin(UART_NUM_1, 17, 16, -1, -1);', 'GPIO 矩阵把 UART1 的 TX/RX 信号"接线"到 GPIO17/16。换脚只改数字。'],
    ['读写', 'uart_write_bytes(UART_NUM_1, "hi", 2);', '数据进出都经过驱动的缓冲区；ESP-IDF 跑在 FreeRTOS 上，读的时候可以阻塞等待。'],
  ],
};
function PeriphFig() {
  const [chip, setChip] = useState('stm32');
  const [pin, setPin] = useState(0);
  const P = PINS[chip][pin];
  const stm = chip === 'stm32';
  return (
    <Fig
      controls={<>
        <Seg label="芯片" value={chip} onChange={(v) => { setChip(v); setPin(0); }} options={[['stm32', 'STM32F103'], ['esp32', 'ESP32']]} />
        <span className="muted">点右边的引脚，试试能不能把串口 TX 放过去</span>
      </>}
      caption={<><b>{P[0]}</b>：{P[2]}</>}
    >
      <svg viewBox="0 0 1000 300">
        <Box x={30} y={100} w={170} h={90} label={stm ? 'USART1' : 'UART1'} sub="TX 信号" dark />
        <T x={115} y={220} fs={11.5}>外设（一组寄存器）</T>
        {stm ? (
          <g>
            <rect x="290" y="60" width="300" height="180" rx="12" fill="none" stroke={C.rule} strokeDasharray="6 4" />
            <T x={440} y={52} fs={12} c={C.ink2} w={600}>复用功能：只有固定的几条路</T>
            <path d="M200 145 C 280 145, 300 100, 590 100" stroke={C.ok} strokeWidth="2.4" fill="none" />
            <path d="M200 145 C 280 145, 300 150, 590 150" stroke={C.ok} strokeWidth="2.4" fill="none" strokeDasharray="7 4" />
            <T x={440} y={92} fs={10.5} c={C.ok}>默认</T>
            <T x={440} y={142} fs={10.5} c={C.ok}>重映射</T>
          </g>
        ) : (
          <g>
            <rect x="290" y="60" width="300" height="180" rx="12" fill="none" stroke={C.rule} strokeDasharray="6 4" />
            <T x={440} y={52} fs={12} c={C.ink2} w={600}>GPIO 矩阵：几乎任意连接</T>
            {[0, 1, 2, 3, 4, 5].map((i) => <path key={`h${i}`} d={`M300 ${80 + i * 30} H580`} stroke={C.rule} />)}
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => <path key={`v${i}`} d={`M${310 + i * 30} 70 V230`} stroke={C.rule} />)}
            <path d="M200 145 H300" stroke={C.acc} strokeWidth="2.4" />
          </g>
        )}
        {PINS[chip].map(([n, ok], i) => {
          const y = 80 + i * 45;
          const on = pin === i;
          const routeOk = ok && on;
          return (
            <g key={n} className={`hot ${on ? 'on' : ''}`} onClick={() => setPin(i)}>
              <rect className="ring" x={694} y={y - 18} width={190} height={36} rx="10" />
              <rect x={700} y={y - 13} width="80" height="26" rx="6" fill={on ? C.acc : C.paper} stroke={C.ink} strokeWidth="1.5" />
              <T x={740} y={y + 5} fs={12.5} c={on ? '#fff' : C.ink} w={700} mono>{n}</T>
              <Mark x={810} y={y} ok={ok} r={9} />
              {routeOk && <path d={stm ? `M590 ${i === 0 ? 100 : 150} C 640 ${i === 0 ? 100 : 150}, 650 ${y}, 700 ${y}` : `M300 145 H${330 + i * 60} V${y} H700`} stroke={C.ok} strokeWidth="3" fill="none" className="dash-run" strokeDasharray="8 6" />}
            </g>
          );
        })}
        <T x={790} y={286} fs={11}>引脚</T>
      </svg>
      <div className="px-steps">
        <div className="px-h">{stm ? 'STM32（HAL 库）用一个串口的四步' : 'ESP32（ESP-IDF）用一个串口的四步'}</div>
        {STEPS[chip].map(([t, code, d], i) => (
          <div key={t} className="px-step"><span>{i + 1}</span><div><b>{t}</b><code>{code}</code><p>{d}</p></div></div>
        ))}
      </div>
    </Fig>
  );
}

/* ================= 课程数据 ================= */
export const EXTRA = [
  {
    after: '/mcu/gpio', path: '/mcu/periph-inside',
    no: '外设底层', kicker: '外设', title: '外设是怎么用起来的：STM32 和 ESP32 的区别', Fig: PeriphFig,
    one: '两家的外设本质一样：都是固定地址上的一组寄存器，往里写数，硬件就动作。区别在"准备工作"：STM32 要你自己开时钟、按复用表选引脚；ESP32 的驱动替你开时钟，GPIO 矩阵让外设几乎能接到任意引脚。',
    points: [
      { t: '外设 = 一组寄存器', d: '串口、定时器、ADC，在芯片里都是一组固定地址的寄存器。HAL 库、ESP-IDF 都只是帮你按正确顺序写这些寄存器。' },
      { t: 'STM32：先开时钟', d: '每个外设和每组 GPIO 都有独立的时钟开关，默认关着。不开时钟，配置写进去也没用。CubeMX 生成的代码会自动开。' },
      { t: 'STM32：引脚是固定的几个', d: '一个外设只能出现在手册"复用功能表"里列出的引脚上。画原理图前先查表，别让 AI 随便指定一个脚。' },
      { t: 'ESP32：GPIO 矩阵', d: '大部分外设信号可以接到几乎任意 GPIO。少数高速信号走 IO MUX 的固定引脚，速度更好。注意只能输入的脚、接 Flash 的脚不能用。' },
      { t: 'ESP32：驱动 + 操作系统', d: 'ESP-IDF 跑在 FreeRTOS 上，驱动带缓冲区和锁，多任务同时用也安全；代价是时序不如裸机那样精确可控。' },
      { t: '中断', d: 'STM32 在 NVIC 里开中断、写固定名字的中断函数；ESP32 的中断由驱动通过中断分配器注册，一般不用自己管。' },
    ],
    pits: [
      { bad: 'STM32 外设配置完全没反应', good: '先查有没有开这个外设和对应 GPIO 组的时钟（RCC）。' },
      { bad: 'STM32 原理图随手把串口画到一个方便走线的脚上', good: '先查数据手册的引脚定义 / 复用功能表，确认这个外设能出现在这个脚上。' },
      { bad: 'ESP32 把 TX 设到 GPIO34~39', good: '这几个脚只能输入。TX、PWM、LED 这些输出要选别的脚。' },
      { bad: 'ESP32 用了 GPIO6~11', good: '大多数模组的这几个脚接着内部 Flash，占用后程序直接崩。查模组手册的引脚说明。' },
    ],
    ai: '我用 [STM32F103C8T6 / ESP32-WROOM-32]，想用 [UART / SPI / I2C] 接 [器件]。\n请先告诉我：这个外设在这颗芯片上能用哪些引脚（STM32 请按复用功能表列出默认和重映射引脚，ESP32 请排除只能输入和接 Flash 的引脚），\n再给出初始化代码，并在注释里写明：开了哪些时钟、引脚配成什么模式、对应的寄存器或驱动函数。',
    quiz: [
      { q: 'STM32 配置串口后完全没反应，最先查什么？', a: ['波特率', '外设和 GPIO 的时钟有没有打开', '换一块板子', '重装 Keil'], ok: 1, why: 'STM32 每个外设默认关着时钟，不开时钟写寄存器没反应。' },
      { q: '为什么 ESP32 的串口能放到几乎任意引脚？', a: ['ESP32 引脚多', 'GPIO 矩阵可以把外设信号路由到任意 GPIO', '它用软件模拟串口', '它没有固定引脚的外设'], ok: 1, why: 'GPIO 矩阵相当于一个可编程的"接线板"。' },
      { q: 'ESP32 的 GPIO35 能当串口 TX 吗？', a: ['能', '不能，GPIO34~39 只能输入', '要先开时钟', '只能当 RX 的反相'], ok: 1, why: 'GPIO34~39 没有输出驱动。' },
    ],
  },
  {
    after: '/circuit/reset-xtal', path: '/circuit/crystal',
    no: '晶振', kicker: '外围电路', title: '晶振：两个电容怎么算，什么时候不用画', Fig: CrystalFig,
    one: '晶振旁边那两个十几 pF 的电容不是随便放的：它们和芯片里的放大器一起让晶振振起来，还决定晶振振在哪个频率。容值要按晶振手册的"负载电容 CL"算。',
    points: [
      { t: '为什么要电容', d: '芯片里的反相放大器、晶振和两个电容组成一个振荡电路（Pierce 振荡器）。两个电容帮着凑出起振需要的相位，同时给晶振提供它要求的负载电容。' },
      { t: '公式', d: 'CL = C1×C2 ÷ (C1+C2) + C杂散。两个电容相等时，C1 = C2 = 2 × (CL − C杂散)。C杂散是芯片引脚加走线，一般估 2～5pF。' },
      { t: '例子', d: '晶振手册写 CL = 12pF，杂散按 3pF 算：2 × (12 − 3) = 18pF。所以"12pF"不是固定答案，要看你买的那颗晶振。' },
      { t: '电容不对会怎样', d: '偏差不大时只是频率偏几十 ppm：RTC 走时变慢或变快、串口偶尔出错；偏得太多可能不起振，或者上电时好时坏。' },
      { t: '有源晶振不用电容', d: '四个脚：电源、地、输出、使能（或空脚）。自己振，直接输出方波接 OSC_IN。STM32 要选外部时钟旁路模式。' },
      { t: '不画晶振的情况', d: '用芯片内部 RC（精度约 1%）；或者用的是模组，晶振已经在模组里（ESP32-WROOM 内部就有 40MHz 晶振）。' },
    ],
    pits: [
      { bad: '照抄别人的 22pF', good: '先查你买的晶振手册里的 CL，再按公式算。不同厂家、不同型号的 CL 可能是 8pF、12pF、20pF。' },
      { bad: '晶振放得离芯片很远，走线绕一大圈', good: '晶振和两个电容紧贴芯片的 OSC 脚，走线短，下面铺完整的地，别在晶振下面走别的信号。' },
      { bad: '32.768kHz 晶振和主晶振一样对待', good: '低速晶振驱动能力很弱，对负载电容和布局更敏感。按芯片手册推荐的 CL（常见 6～12.5pF）选晶振。' },
      { bad: '用内部时钟做 USB', good: 'USB、CAN、无线对频率精度要求高，一般要外部晶振；少数芯片有专门的无晶振 USB 方案，以手册为准。' },
    ],
    ai: '我在给 [STM32F103 / 其他芯片] 画晶振电路。\n晶振型号是 [型号]，手册写的负载电容 CL = [x]pF，频率 [8MHz]。\n请按 C1 = C2 = 2 × (CL − C杂散) 帮我算电容值（杂散电容按 3pF 估），取最接近的标准值，\n并告诉我芯片手册对这个晶振有没有额外要求（比如驱动能力、ESR 上限），以及布局要注意什么。',
    quiz: [
      { q: '晶振手册写 CL = 12pF，杂散电容按 3pF 算，两个电容各取多少？', a: ['12pF', '18pF', '6pF', '24pF'], ok: 1, why: '2 × (12 − 3) = 18pF。' },
      { q: '用有源晶振时，还需要那两个负载电容吗？', a: ['需要', '不需要', '只要一个', '要更大的'], ok: 1, why: '有源晶振自己振荡，直接输出方波。' },
      { q: '负载电容偏大，频率会？', a: ['略微偏高', '略微偏低', '不变', '翻倍'], ok: 1, why: '负载电容越大，晶振被"拉"到越低的频率。' },
    ],
  },
  {
    after: '/circuit/led-button', path: '/circuit/debounce',
    no: '消抖', kicker: '外围电路', title: '按键消抖：电容、电阻和施密特触发', Fig: DebounceFig,
    one: '按键是两片金属碰在一起，按下和松开的瞬间会弹跳几毫秒，单片机会以为你按了好几下。可以用软件等一等再读，也可以在硬件上用电阻电容把毛刺"抹平"。',
    points: [
      { t: '弹跳有多久', d: '常见是几毫秒，差的按键可能十几毫秒。所以软件消抖一般等 10～20ms。' },
      { t: 'RC 怎么消抖', d: '电容两端的电压不能突变，只能按时间常数 R×C 慢慢变。弹跳的毛刺比时间常数短，电压还没变过去就又弹回来了。' },
      { t: '为什么要 R2', d: '电容直接并在按键上的话，按下时电容被按键瞬间短路放电，下降沿根本没被滤波，还会有很大的放电电流打在触点上。串一个 R2，放电也变慢了。' },
      { t: '时间常数怎么定', d: '让 R×C 和弹跳时间差不多，比如 10kΩ × 100nF = 1ms。太大会让按键反应变慢。' },
      { t: '为什么要施密特触发', d: 'RC 让电压慢慢变化，在阈值附近一点干扰就会让读数来回跳。施密特触发有两个阈值（上升和下降不一样），中间留了"死区"，慢信号也能干净地翻转。' },
      { t: '不一定要硬件消抖', d: '软件消抖不花钱。硬件消抖适合：按键触发中断、唤醒，或者 CPU 很忙不方便延时的情况。' },
    ],
    pits: [
      { bad: '电容直接并在按键两端', good: '在按键和电容之间串一个电阻（比如 1k～10k），否则按下的下降沿不被滤波，还会有放电电流冲击触点。' },
      { bad: '电容取得很大，觉得越稳越好', good: '时间常数太大，按键反应变慢，快速连按会丢。和弹跳时间同一个量级就够了。' },
      { bad: '接到不带施密特触发的输入上', good: '查手册确认这个脚的输入是不是施密特触发（STM32、ESP32 的 GPIO 输入一般都有）。外接逻辑芯片时选 74HC14 这类施密特反相器。' },
      { bad: '硬件消抖了，软件还直接用边沿中断数次数', good: '再加一点软件判断更保险，比如中断里记时间，两次触发间隔小于 20ms 就忽略。' },
    ],
    ai: '我的按键接在 [ESP32 GPIO4 / STM32 PA0]，按键一端接地，用 [内部 / 外部 10k] 上拉。\n现在按一下有时会触发两三次。请帮我：\n1. 写一个软件消抖（不用 delay 阻塞，可以在中断里记时间戳）；\n2. 如果要加硬件 RC 消抖，给出电阻电容取值和接法（电容不要直接并在按键上），并说明时间常数怎么算。',
    quiz: [
      { q: '10kΩ 和 100nF 组成的 RC，时间常数是？', a: ['0.1ms', '1ms', '10ms', '100ms'], ok: 1, why: '10×10³ × 100×10⁻⁹ = 1×10⁻³ 秒。' },
      { q: '为什么电容和按键之间要串一个电阻？', a: ['省电', '否则按下时电容瞬间放电，下降沿没被滤波', '让 LED 更亮', '防反接'], ok: 1, why: '按键直接短路电容，放电不受控。' },
      { q: '施密特触发输入的好处是？', a: ['速度更快', '有两个阈值，慢变化的信号也不会来回抖', '电流更大', '不需要上拉'], ok: 1, why: '迟滞区间挡住了阈值附近的小干扰。' },
    ],
  },
  {
    after: '/power/ldo-dcdc', path: '/power/caps',
    no: '输入输出电容', kicker: '供电', title: '稳压器的输入、输出电容：为什么要，取多大', Fig: CapsFig,
    real: {
      title: 'AMS1117-3.3 加输入、输出电容',
      sch: amsSch, pcb: amsPcb,
      schNotes: ['C1 10µF 接在 VIN 和 GND 之间：手册没给输入电容数值，这是常见做法（经验值）', 'C2 22µF 钽电容接在 VOUT 和 GND 之间：手册 Stability 一节的要求', 'SOT-223 的散热片（第 4 脚）和 VOUT 是连在一起的'],
      pcbNotes: ['C1 紧贴 VIN 脚（3）、C2 紧贴 VOUT 脚（2）和散热片，电容的地端尽量靠近芯片的 GND 脚（1）', '红色是顶层走线，蓝色是底层走线，两层之间靠过孔连接（自动布线的结果）', '这里只画了必要的连线。实际画板时：散热片下面铺一大块连着 VOUT 的铜帮助散热（发热 ≈ 压差 × 电流），空白处整片铺地'],
    },
    one: '几乎每个稳压芯片的手册都要求输入、输出各接电容。输出电容让稳压器的反馈环路稳定、在负载突变时顶住电压；输入电容就近供应芯片要的电流，挡住电源线带来的跌落和尖峰。',
    points: [
      { t: '输出电容①：环路稳定', d: 'LDO、DC-DC 内部都有一个不停调整的反馈环路，输出电容是这个环路的一部分。没有它或选错，输出可能自己振荡。' },
      { t: '输出电容②：顶住负载突变', d: '负载电流突然变大时，环路要几微秒才反应过来，这段时间靠电容放电。跌落 ≈ 电流变化 × 反应时间 ÷ 容值。' },
      { t: '输出电容③：滤纹波（DC-DC）', d: '电感和输出电容组成 LC 滤波，把开关的三角波电流平滑成直流。纹波 ≈ ΔI ÷ (8 × f × C) + ΔI × ESR。' },
      { t: '输入电容：就近供电', d: '电源线有电阻和电感，跟不上快速变化的电流。DC-DC 每个开关周期都"抽"一次大电流，输入电容放在芯片旁边供应它。' },
      { t: '取值从哪来', d: '先看芯片手册的典型应用电路和"电容选择"一节，那是厂家验证过的。手册没写时，LDO 输入常用 1～10µF，DC-DC 输入常用 10～22µF 陶瓷。' },
      { t: '材质和 ESR', d: '陶瓷电容（X5R/X7R）ESR 很低，适合 DC-DC；有些老 LDO（比如手册要求钽电容的 AMS1117）对 ESR 有要求，换陶瓷可能反而振荡，以手册为准。' },
    ],
    pits: [
      { bad: '输出电容按"差不多"随便放一个', good: '先看手册对输出电容的容值、ESR 范围、材质要求，尤其是 LDO。' },
      { bad: '陶瓷电容按标称值算', good: '陶瓷电容加上直流电压后实际容量会明显下降（直流偏压效应），耐压选高一档、容量留余量。' },
      { bad: '输入电容放在板子另一头', good: '输入电容紧贴芯片的 VIN 和 GND 脚，回路越小越好，这比容值更重要。' },
      { bad: '电源线很长，只放一个小陶瓷电容', good: '长线供电时再加一个电解电容，吸收插拔尖峰、给线的电感"阻尼"。' },
    ],
    ai: '我用 [AMS1117-3.3 / MP1584 / 其他] 从 [5V / 12V] 降到 [3.3V]，负载是 [ESP32，峰值约 500mA]。\n请根据这颗芯片的数据手册告诉我：输入、输出电容各要多大、什么材质、耐压多少、手册对 ESR 有没有要求，\n并标明哪些是手册原文的要求、哪些是你的经验建议。',
    quiz: [
      { q: '负载电流突然增加 0.4A，稳压器 5µs 后才反应，输出电容 22µF，电压大约跌多少？', a: ['约 9mV', '约 90mV', '约 0.9V', '不会跌'], ok: 1, why: '0.4A × 5µs ÷ 22µF ≈ 0.09V。' },
      { q: '为什么 DC-DC 的输入电容要紧贴芯片？', a: ['好看', '它要就近供应每个开关周期的脉冲电流，回路越小越好', '为了散热', '手册随便写的'], ok: 1, why: '远了，走线电感又会让芯片脚上的电压抖动。' },
      { q: '陶瓷电容加上额定电压附近的直流电压后，容量会？', a: ['变大', '明显变小', '不变', '变成负的'], ok: 1, why: '直流偏压效应，X5R/X7R 尤其明显。' },
    ],
  },
  {
    after: '/pcb/decoupling', path: '/pcb/high-speed',
    no: '高速信号', kicker: 'PCB', title: '高速 PCB：走线什么时候变成"传输线"', Fig: HighSpeedFig,
    one: '"高速"说的不是时钟频率高，而是信号边沿快。当走线长到信号跑一趟的时间和边沿时间可以相比时，这根线就不再是简单的导线，会出现反射、振铃、串扰，要按传输线来画。',
    points: [
      { t: '判断标准', d: '走线延时超过信号上升时间的 1/6 左右，就要按传输线对待。FR4 板上信号大约每纳秒跑 15cm：1ns 的边沿，临界长度约 2.5cm。' },
      { t: '阻抗控制', d: '传输线有"特征阻抗"，由线宽、到参考层的距离、板材决定。常见要求：单端 50Ω，USB 差分 90Ω，以太网差分 100Ω。下单时选阻抗板，线宽按板厂给的叠层算。' },
      { t: '参考平面完整', d: '高速信号的回流电流贴着信号线正下方的地平面走。地平面被割开，回流就得绕路，环路变大，辐射和串扰都上来。' },
      { t: '差分对', d: 'USB、以太网、HDMI 用差分：两根线信号相反，等长、等距、并行走，外界干扰同时加在两根上会被抵消。' },
      { t: '端接', d: '在发送端串一个小电阻（源端串联端接，常见 22～33Ω），或在接收端接匹配电阻，吸收反射。很多芯片的 USB、以太网已经内置了。' },
      { t: '入门会碰到的高速信号', d: 'USB、以太网、SDIO、高速 SPI（几十 MHz）、摄像头接口、DDR。单片机普通 IO、I2C、低速串口一般不用担心。' },
    ],
    pits: [
      { bad: '只看时钟频率，觉得 10MHz 不算高速', good: '看信号边沿：现在的芯片 IO 边沿常常只有 1ns 左右，长线照样振铃。可以把 IO 驱动强度调低，或串小电阻。' },
      { bad: '高速线跨过地平面的分割缝', good: '高速线下面保持完整的地。必须换层时，在过孔旁边加一个地过孔，给回流一条近路。' },
      { bad: 'USB 两根线一根绕远路、一根走直线', good: '差分对等长、并行，长度差控制在手册要求内（USB 2.0 全速要求很宽松，高速 480M 要严格得多）。' },
      { bad: '没告诉板厂要控阻抗', good: '下单时选"阻抗控制"，用板厂的叠层和阻抗计算器算线宽，常见两层板很难做出 50Ω，需要四层板。' },
    ],
    ai: '我在画一块 [四层] 板，上面有 [USB 2.0 / 以太网 / 50MHz SPI]。板厂是 [嘉立创]，叠层用 [JLC04161H-7628]。\n请帮我：\n1. 列出哪些信号需要按高速处理、各自的阻抗要求；\n2. 按这个叠层算出 50Ω 单端和 90Ω/100Ω 差分的线宽线距（说明用的是哪种计算模型）；\n3. 给出布线检查清单：参考平面、换层过孔、等长、端接。',
    quiz: [
      { q: '判断走线要不要按"传输线"对待，主要看？', a: ['时钟频率', '走线延时和信号上升时间的比例', '线的颜色', '电源电压'], ok: 1, why: '边沿越快，越短的线就要当传输线。' },
      { q: 'USB 2.0 的差分阻抗一般要求？', a: ['50Ω', '90Ω', '120Ω', '不需要控制'], ok: 1, why: 'USB 差分 90Ω，以太网 100Ω。' },
      { q: '高速信号的回流电流主要走在？', a: ['离得最远的地线', '信号线正下方的参考平面', '电源线', '空气里'], ok: 1, why: '回流沿阻抗最小的路径，也就是紧贴信号线的那一层。' },
    ],
  },
  {
    after: '/bus/usb', path: '/bus/ethernet',
    no: '以太网', kicker: '通信', title: '以太网和 PHY：网线是怎么接到单片机上的', Fig: EthFig,
    one: '单片机上网线要经过好几层：芯片里的 MAC 负责打包数据，外面的 PHY 芯片把数字信号变成网线上的模拟信号，再经过变压器隔离，最后才到网口。',
    points: [
      { t: 'MAC 和 PHY 分工', d: 'MAC 管"逻辑"（帧、地址、校验），PHY 管"物理"（编码、驱动线缆、接收均衡）。名字来自网络分层：PHY 就是物理层（Physical layer）。' },
      { t: 'RMII 接口', d: 'MAC 和 PHY 之间常用 RMII：收发各两根数据线、几根控制线，加一个 50MHz 参考时钟。MDIO/MDC 两根线用来读写 PHY 的寄存器。' },
      { t: '哪些芯片有 MAC', d: 'ESP32（原版）、STM32F107、STM32F4/F7/H7 等带以太网 MAC；STM32F103、ESP32-S3、ESP32-C3 没有。具体以芯片手册为准。' },
      { t: '没有 MAC 怎么办', d: '用 W5500 这类 SPI 网络芯片：里面集成了 MAC、PHY 和 TCP/IP 协议栈，单片机只需要 SPI 读写。' },
      { t: '变压器', d: '隔离和抗干扰。很多 RJ45 网口座里已经集成了，叫"带变压器的网口"，画板最省事。' },
      { t: '画板要点', d: 'RMII 走线短，50MHz 时钟单独处理；PHY 到网口的两对差分线按 100Ω 控阻抗、等长并行；照 PHY 手册的参考设计画。' },
    ],
    pits: [
      { bad: '以为 STM32F103 能直接接 PHY', good: 'F103 没有以太网 MAC，接 PHY 没用。用 W5500 这类 SPI 网络芯片，或者换带 MAC 的型号。' },
      { bad: 'RMII 的 50MHz 时钟随便走线、随便选脚', good: '时钟线短而直，下面完整铺地。ESP32 的 RMII 时钟只能用手册规定的几个引脚，先查手册再画。' },
      { bad: '网口用了不带变压器的 RJ45，外面也没加变压器', good: '确认网口座带不带变压器，不带就要单独加网络变压器。' },
      { bad: 'PHY 的地址脚、模式脚悬空', good: 'PHY 上电时会读几个配置脚的电平来确定地址和模式，按手册接上下拉电阻，代码里的 PHY 地址要对上。' },
    ],
    ai: '我想让 [ESP32-WROOM-32 / STM32F407 / STM32F103] 接有线以太网。\n请先判断这颗芯片有没有以太网 MAC：\n- 有的话，推荐一颗 RMII 接口的 PHY（比如 LAN8720），给出引脚连接表、时钟方案（50MHz 从哪来、接哪个脚）和 PHY 配置脚的上下拉；\n- 没有的话，用 W5500 方案，给出 SPI 接线和初始化代码。\n每个引脚选择请注明来自哪份手册的哪一节。',
    quiz: [
      { q: 'PHY 芯片的主要作用是？', a: ['跑 TCP/IP 协议栈', '把 MAC 的数字信号变成网线上的模拟信号', '给芯片供电', '存储 MAC 地址'], ok: 1, why: 'PHY 是物理层，负责编码和驱动线缆。' },
      { q: 'STM32F103 想上有线网，最常见的做法是？', a: ['直接接 LAN8720', '用 SPI 接 W5500', '用 I2C 接网口', '做不到'], ok: 1, why: 'F103 没有 MAC，W5500 自带 MAC + PHY + 协议栈。' },
      { q: '百兆以太网的差分线一般按多少欧姆控阻抗？', a: ['50Ω', '90Ω', '100Ω', '120Ω'], ok: 2, why: '以太网差分 100Ω。' },
    ],
  },
];
