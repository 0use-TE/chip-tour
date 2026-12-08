import React, { useState } from 'react';
import { C, Fig, Seg, Toggle, Range, Box, Mark, T, Gnd, Flow, Meter } from '../../lessons/kit.jsx';
import { ChipCard } from './buckds.jsx';

/*
 * 常见降压芯片。数值是各家数据手册里的典型参数，选型前请再查一遍手册；
 * 价格和货源变化很快，这里只给型号。
 */
export const BUCKS = [
  { n: 'LM2596', vin: [4.5, 40], i: 3, f: '150kHz', sync: false, pkg: 'TO-263 / TO-220', note: '老牌经典，现成模块到处都是；频率低，电感大，占地方' },
  { n: 'XL1509', vin: [4.5, 40], i: 2, f: '150kHz', sync: false, pkg: 'SOP-8', note: '国产常用，24V 转 5V 很常见' },
  { n: 'TPS5430', vin: [5.5, 36], i: 3, f: '500kHz', sync: false, pkg: 'HSOIC-8 散热焊盘', note: 'TI 经典款，参考设计多' },
  { n: 'TPS54360', vin: [4.5, 60], i: 3.5, f: '0.1~2.5MHz', sync: false, pkg: 'HSOIC-8 散热焊盘', note: '耐压 60V，工业 24V 现场余量充足' },
  { n: 'LMR16006', vin: [4, 60], i: 0.6, f: '0.7 / 2.1MHz', sync: false, pkg: 'SOT-23-6', note: '电流小、耐压高，专门给单片机这类小负载供电' },
  { n: 'MP2451', vin: [3.3, 36], i: 0.6, f: '2MHz', sync: false, pkg: 'SOT-23-6', note: '个头小，小电流场合' },
  { n: 'AP63203 / AP63205', vin: [3.8, 32], i: 2, f: '1.1MHz', sync: true, pkg: 'TSOT-26', fixed: [3.3, 5], note: '固定输出 3.3V / 5V，连反馈电阻都省了' },
  { n: 'MP1584', vin: [4.5, 28], i: 3, f: '0.1~1.5MHz', sync: false, pkg: 'SOIC-8E', note: '小模块常用，接 24V 余量偏小；官方已不推荐新设计' },
  { n: 'MP2307', vin: [4.75, 23], i: 3, f: '340kHz', sync: true, pkg: 'SOIC-8E', note: '12V 转 5V 的老熟人；官方已不推荐新设计' },
  { n: 'TPS563200', vin: [4.5, 17], i: 3, f: '650kHz', sync: true, pkg: 'SOT-23-6', note: '12V 系统用，外围元件少' },
  { n: 'SY8089', vin: [2.7, 5.5], i: 2, f: '1MHz', sync: true, pkg: 'SOT-23-5', note: '5V 转 3.3V 的小降压，比 LDO 凉快得多' },
];
// 输入电压 → 芯片耐压至少要多少（留余量，防插拔尖峰）
const NEED = { 24: 30, 12: 15, 5: 5.5 };

/* =========================================================
 * 供电树：24V → 12V → 5V → 3.3V
 * ========================================================= */
const TREE_LOADS = [
  ['motor', '12V 直流电机', 12, 1000], ['servo', '5V 舵机 ×2', 5, 1000], ['relay', '5V 继电器', 5, 80],
  ['mcu', '单片机（开无线）', 3.3, 300], ['sens', '传感器 + 屏幕', 3.3, 60],
];
const pickBuck = (vin, a) => BUCKS.filter((b) => b.vin[1] >= NEED[vin] && b.vin[0] <= vin && b.i >= a * 1.2 && !b.fixed).sort((x, y) => x.i - y.i)[0];

function TreeFig() {
  const [vin, setVin] = useState(24);
  const [mode, setMode] = useState('chain');
  const [ldo, setLdo] = useState(true);
  const [on, setOn] = useState({ motor: true, servo: true, relay: false, mcu: true, sens: true });
  const railI = (v) => TREE_LOADS.reduce((s, [k, , r, mA]) => s + (on[k] && r === v ? mA : 0), 0);
  const rails = [12, 5, 3.3].filter((v) => railI(v) > 0);
  const up = rails.filter((v) => v > vin);
  const down = rails.filter((v) => v < vin);
  const stages = down.map((to, k) => ({ to, from: mode === 'chain' && k > 0 ? down[k - 1] : vin }));
  const res = [];
  for (let k = stages.length - 1; k >= 0; k -= 1) {
    const s = stages[k];
    const child = res.filter((r) => r.from === s.to).reduce((a, r) => a + r.pin, 0);
    const pout = (s.to * railI(s.to)) / 1000 + child;
    const isL = ldo && s.to === 3.3;
    const eff = isL ? s.to / s.from : (s.from / s.to > 5 ? 0.85 : 0.9);
    const pin = pout / eff;
    const iout = pout / s.to;
    const chip = isL ? (iout <= 0.5 && s.from <= 6 ? 'ME6211' : 'AMS1117') : (pickBuck(s.from, iout)?.n || '没有单颗合适的');
    res.unshift({ ...s, pout, pin, heat: pin - pout, iout, ldo: isL, eff, chip, child: child > 0 });
  }
  const heat = res.reduce((a, r) => a + r.heat, 0);
  const pinAll = res.filter((r) => r.from === vin).reduce((a, r) => a + r.pin, 0) + (rails.includes(vin) ? (vin * railI(vin)) / 1000 : 0);
  const hotLdo = res.find((r) => r.ldo && r.heat > 0.8);
  const H = 120 + Math.max(1, res.length) * 86 + (up.length ? 40 : 0) + (rails.includes(vin) ? 34 : 0);

  let cap;
  if (up.length) cap = <span className="bad">输入只有 {vin}V，带不了 {up.join('V、')}V 的东西：要么加升压芯片（比如 MT3608），要么换成高一点的输入电压。</span>;
  else if (hotLdo) cap = <><span className="bad">LDO 从 {hotLdo.from}V 降到 3.3V，要发热 {hotLdo.heat.toFixed(1)}W，烫手。</span>压差大时 3.3V 这一级也用降压芯片，或者先降到 5V 再用 LDO（选"一级接一级"）。</>;
  else if (!res.length) cap = <>所有设备都直接用输入电压，不需要变压。</>;
  else if (mode === 'chain') cap = <>一级接一级：<b>第一级要扛后面所有的电</b>（这里 {(res[0].iout * 1000).toFixed(0)}mA）。好处是每一级压差小，最后 5V → 3.3V 可以用安静、便宜的 LDO。最常见的做法。</>;
  else cap = <>每一路都直接从 {vin}V 降：电机那一路的干扰不容易串到单片机。代价是<b>每颗芯片都得耐 {vin}V</b>，3.3V 那一级压差大，只能用降压芯片。</>;

  return (
    <Fig
      controls={<>
        <Seg label="输入" value={vin} onChange={setVin} options={[[24, '24V 工业电源'], [12, '12V 适配器'], [5, 'USB 5V']]} />
        <Seg label="接法" value={mode} onChange={setMode} options={[['chain', '一级接一级'], ['star', '每路直接降']]} />
        <Seg label="3.3V 用" value={ldo} onChange={setLdo} options={[[true, 'LDO'], [false, '降压芯片']]} />
        {TREE_LOADS.map(([k, n]) => <Toggle key={k} on={!!on[k]} onChange={(v) => setOn({ ...on, [k]: v })}>{n}</Toggle>)}
      </>}
      caption={cap}
    >
      <svg viewBox={`0 0 1000 ${H}`}>
        <T x={20} y={26} a="start" c={C.ink} w={600} fs={14}>每一行是一颗电源芯片：左边进，右边出</T>
        {res.map((r, k) => {
          const y = 60 + k * 86;
          const hot = r.heat > 0.8;
          const loads = TREE_LOADS.filter(([kk, , v]) => on[kk] && v === r.to).map(([, n]) => n);
          return (
            <g key={`${r.from}-${r.to}`}>
              <circle cx="60" cy={y + 30} r="28" fill={r.from === vin ? C.acc : C.paper} stroke={C.ink} strokeWidth="1.5" />
              <T x={60} y={y + 35} c={r.from === vin ? '#fff' : C.ink} w={700} fs={14}>{r.from}V</T>
              <path d={`M88 ${y + 30} H140`} stroke={C.ink} strokeWidth="2" />
              <Flow d={`M88 ${y + 30} H470`} n={3} dur={1.6} r={3.5} />
              <rect x="140" y={y} width="260" height="60" rx="10" fill={hot ? '#e0603a' : (r.ldo ? '#5b5244' : C.dark)} />
              <T x={270} y={y + 25} c="#fff" w={700} fs={14}>{r.ldo ? 'LDO' : '降压'} · {r.chip}</T>
              <T x={270} y={y + 46} c="#e8dfcc" fs={12}>效率 {(r.eff * 100).toFixed(0)}% · 发热 {r.heat.toFixed(2)}W</T>
              <path d={`M400 ${y + 30} H470`} stroke={C.ok} strokeWidth="3" />
              <rect x="470" y={y + 8} width="120" height="44" rx="22" fill={C.paper} stroke={C.ok} strokeWidth="2" />
              <T x={530} y={y + 28} c={C.ink} w={700} fs={14}>{r.to}V</T>
              <T x={530} y={y + 44} mono fs={11}>{(r.iout * 1000).toFixed(0)}mA</T>
              <T x={610} y={y + 27} a="start" c={C.ink2} fs={13}>{loads.join('、') || '（本路没有设备）'}</T>
              {r.child && <T x={610} y={y + 46} a="start" c={C.acc} fs={12}>↳ 还要供给下一级降压</T>}
            </g>
          );
        })}
        {(() => {
          let y = 70 + Math.max(1, res.length) * 86;
          const out = [];
          if (rails.includes(vin)) { out.push(<T key="d" x={20} y={y} a="start" c={C.ink2} fs={13}>{TREE_LOADS.filter(([k, , v]) => on[k] && v === vin).map(([, n]) => n).join('、')}：直接用 {vin}V 输入，不用变压</T>); y += 34; }
          if (up.length) out.push(<T key="u" x={20} y={y} a="start" c={C.bad} fs={13} w={600}>{up.join('V、')}V 比输入还高 → 需要升压芯片</T>);
          return out;
        })()}
        <g transform={`translate(0 ${H - 46})`}>
          <T x={20} y={20} a="start" c={C.ink2} fs={13}>总发热 <tspan fontWeight="700" fill={heat > 1.5 ? C.bad : C.ink}>{heat.toFixed(2)}W</tspan>　·　从 {vin}V 输入取电约 <tspan fontWeight="700" fill={C.ink}>{(pinAll / vin * 1000).toFixed(0)}mA</tspan>（电源适配器要比这个大）</T>
        </g>
      </svg>
    </Fig>
  );
}

/* =========================================================
 * 降压原理：开关 + 电感
 * ========================================================= */
function BuckFig() {
  const [vin, setVin] = useState(24);
  const [vout, setVout] = useState(5);
  const [io, setIo] = useState(1);
  const [L, setL] = useState(22);
  const [f, setF] = useState(500);
  const bad = vout >= vin;
  const D = Math.min(0.95, vout / vin);
  const dI = ((vin - vout) * D) / (f * 1e3 * L * 1e-6);
  const ipk = io + dI / 2;
  const imin = io - dI / 2;
  const r = dI / io;

  const X0 = 90, P = 280, N = 3;
  const swH = 220, swL = 290;
  let sw = `M${X0} ${swL}`;
  for (let p = 0; p < N; p += 1) {
    const x = X0 + p * P;
    sw += ` L${x} ${swH} L${x + D * P} ${swH} L${x + D * P} ${swL} L${x + P} ${swL}`;
  }
  const iMax = Math.max(ipk * 1.25, 0.3);
  const iy = (i) => 430 - (Math.max(0, i) / iMax) * 100;
  let il = '';
  for (let p = 0; p < N; p += 1) {
    const x = X0 + p * P;
    const lo = Math.max(0, imin);
    il += `${p ? ' L' : 'M'}${x} ${iy(lo)} L${x + D * P} ${iy(ipk)}`;
    if (imin >= 0) il += ` L${x + P} ${iy(imin)}`;
    else {
      const tz = (ipk / (ipk - imin)) * (1 - D) * P;
      il += ` L${x + D * P + tz} ${iy(0)} L${x + P} ${iy(0)}`;
    }
  }

  let verdict;
  if (bad) verdict = <span className="bad">输出比输入还高，降压芯片做不到，要用升压。</span>;
  else if (imin < 0) verdict = <><span className="bad">电感电流掉到 0 了（"断续"模式）</span>：纹波太大，输出也会更抖。电感选大一点，或者提高开关频率。</>;
  else if (r > 0.6) verdict = <><span className="bad">纹波 {(r * 100).toFixed(0)}%，偏大</span>：电感选大一点或提高频率。</>;
  else if (r < 0.15) verdict = <>纹波只有 {(r * 100).toFixed(0)}%，很平稳，但电感偏大，体积和价格都上去了。</>;
  else verdict = <>纹波 <b>{(r * 100).toFixed(0)}%</b>，在 20%~40% 附近，刚刚好。</>;

  return (
    <Fig
      controls={<>
        <Range label="输入" value={vin} onChange={setVin} min={6} max={36} fmt={(v) => `${v}V`} />
        <Seg label="输出" value={vout} onChange={setVout} options={[[3.3, '3.3V'], [5, '5V'], [12, '12V']]} />
        <Range label="负载电流" value={io} onChange={setIo} min={0.2} max={3} step={0.1} fmt={(v) => `${v.toFixed(1)}A`} />
        <Seg label="电感" value={L} onChange={setL} options={[[4.7, '4.7µH'], [10, '10µH'], [22, '22µH'], [47, '47µH']]} />
        <Seg label="开关频率" value={f} onChange={setF} options={[[150, '150kHz'], [500, '500kHz'], [1000, '1MHz']]} />
      </>}
      caption={bad ? verdict : <>开关每个周期接通 <b>{(D * 100).toFixed(0)}%</b> 的时间（占空比 = 输出 ÷ 输入）。电感电流在 {Math.max(0, imin).toFixed(2)}A 和 {ipk.toFixed(2)}A 之间来回爬。{verdict} 电感的<b>饱和电流</b>至少选 {(ipk * 1.3).toFixed(1)}A。</>}
    >
      <svg viewBox="0 0 1000 460">
        {/* 原理图 */}
        <T x={60} y={92} c={C.ink} w={700} fs={14}>{vin}V</T>
        <path d="M90 87 H170" stroke={C.ink} strokeWidth="2" />
        <circle cx="170" cy="87" r="4" fill={C.ink} />
        <path d="M170 87 L222 70" stroke={C.acc} strokeWidth="3" strokeLinecap="round">
          <animate attributeName="d" values="M170 87 L222 70;M170 87 L230 87;M170 87 L230 87;M170 87 L222 70" keyTimes={`0;0.01;${Math.max(0.02, D).toFixed(2)};1`} dur="1.2s" repeatCount="indefinite" />
        </path>
        <circle cx="230" cy="87" r="4" fill={C.ink} />
        <T x={200} y={50} c={C.mute} fs={11.5}>开关（在芯片里）</T>
        <path d="M230 87 H330" stroke={C.ink} strokeWidth="2" />
        <circle cx="300" cy="87" r="4" fill={C.ink} />
        <T x={300} y={70} mono fs={11}>SW</T>
        <path d="M300 87 V112" stroke={C.ink} strokeWidth="2" />
        <path d="M288 128 H312 L300 112 Z" fill={C.ink} /><path d="M288 112 H312" stroke={C.ink} strokeWidth="2" />
        <path d="M300 128 V150" stroke={C.ink} strokeWidth="2" /><Gnd x={300} y={150} />
        <T x={250} y={140} c={C.mute} fs={11.5}>二极管</T>
        <path d="M330 87 q12 -22 24 0 q12 -22 24 0 q12 -22 24 0 q12 -22 24 0" fill="none" stroke={C.cu} strokeWidth="3" />
        <T x={378} y={56} c={C.cu} w={600} fs={12}>电感 {L}µH</T>
        <path d="M426 87 H600" stroke={C.ok} strokeWidth="2.5" />
        <path d="M520 87 V115 M505 115 H535 M505 123 H535 M520 123 V150" stroke={C.ink} strokeWidth="2" fill="none" /><Gnd x={520} y={150} />
        <T x={555} y={125} a="start" c={C.mute} fs={11.5}>输出电容</T>
        <T x={640} y={92} a="start" c={bad ? C.bad : C.ok} w={700} fs={15}>{vout}V · {io.toFixed(1)}A</T>
        {!bad && <Flow d="M90 87 H170 L230 87 H330 H600" n={4} dur={1.2} r={3.5} />}
        <T x={980} y={30} a="end" c={C.mute} fs={12}>开关飞快地通、断，电感把一段一段的电"抹平"</T>

        {/* 波形 */}
        <T x={X0 - 10} y={swH + 4} a="end" fs={11}>{vin}V</T>
        <T x={X0 - 10} y={swL + 4} a="end" fs={11}>0V</T>
        <T x={X0} y={swH - 14} a="start" c={C.ink2} fs={12.5} w={600}>SW 脚电压（开关后面那一点）</T>
        {!bad && <path d={sw} fill="none" stroke={C.ctl} strokeWidth="2.4" />}
        {!bad && Array.from({ length: N }, (_, p) => (
          <T key={p} x={X0 + p * P + (D * P) / 2} y={swH + 18} c={C.ctl} fs={11} w={600}>{(D * 100).toFixed(0)}%</T>
        ))}
        <T x={X0} y={iy(iMax) - 6} a="start" c={C.ink2} fs={12.5} w={600}>电感电流</T>
        <line x1={X0} x2={X0 + N * P} y1={iy(io)} y2={iy(io)} stroke={C.mute} strokeDasharray="4 4" />
        <T x={X0 + N * P + 6} y={iy(io) + 4} a="start" fs={11}>平均 {io.toFixed(1)}A</T>
        <line x1={X0} x2={X0 + N * P} y1={iy(0)} y2={iy(0)} stroke={C.rule} />
        {!bad && <path d={il} fill="none" stroke={imin < 0 || r > 0.6 ? C.bad : C.acc} strokeWidth="2.6" />}
        {!bad && <T x={X0 + D * P} y={iy(ipk) - 6} c={C.ink} fs={11}>峰值 {ipk.toFixed(2)}A</T>}
      </svg>
    </Fig>
  );
}

/* =========================================================
 * 降压芯片怎么选
 * ========================================================= */
function IcFig() {
  const [vin, setVin] = useState(24);
  const [vout, setVout] = useState(5);
  const [io, setIo] = useState(1);
  const outs = { 24: [12, 5, 3.3], 12: [5, 3.3], 5: [3.3] }[vin];
  const vo = outs.includes(vout) ? vout : outs[outs.length > 1 ? 1 : 0];
  const rank = { ok: 0, warn: 1, no: 2 };
  const rows = BUCKS.map((b) => {
    let s = 'ok';
    let why = b.note;
    if (b.vin[1] < vin) { s = 'no'; why = `最高只能输入 ${b.vin[1]}V`; }
    else if (b.fixed && !b.fixed.includes(vo)) { s = 'no'; why = `固定输出，没有 ${vo}V 这一档`; }
    else if (b.i < io) { s = 'no'; why = `最大 ${b.i}A，带不动`; }
    else if (vo + 1.5 > vin && !b.sync) { s = 'warn'; why = '输入输出太接近，压差不够'; }
    else if (b.vin[1] < NEED[vin]) { s = 'warn'; why = '能用，但耐压余量小，插拔电源时的尖峰可能打坏它'; }
    else if (b.i < io * 1.2) { s = 'warn'; why = '电流刚好够，没有余量，会比较热'; }
    return { ...b, s, why };
  }).sort((a, b) => rank[a.s] - rank[b.s]);
  const okN = rows.filter((r) => r.s === 'ok').length;
  const [pick, setPick] = useState('TPS5430');

  return (
    <Fig
      controls={<>
        <Seg label="输入" value={vin} onChange={setVin} options={[[24, '24V'], [12, '12V'], [5, '5V']]} />
        <Seg label="输出" value={vo} onChange={setVout} options={outs.map((v) => [v, `${v}V`])} />
        <Seg label="电流" value={io} onChange={setIo} options={[[0.5, '0.5A'], [1, '1A'], [2, '2A'], [3, '3A']]} />
      </>}
      caption={<>
        {vin}V → {vo}V、{io}A：表里有 <b>{okN}</b> 颗能放心用。{vin === 5 ? '5V 转 3.3V、电流几百毫安以内，其实用 LDO（ME6211、AMS1117）更省事。' : `${vin}V 系统的芯片耐压最好留到 ${NEED[vin]}V 以上，因为接通电源、拔插线的一瞬间会有尖峰。`}
        <br /><span style={{ fontSize: 13, color: 'var(--ink-3)' }}>参数取自数据手册的典型值，下单前请再核对一遍手册；"外接二极管"的芯片要另配一颗肖特基二极管。</span>
      </>}
    >
      <div className="bk-wrap">
        <table className="bk-table">
          <thead><tr><th>型号</th><th>输入范围</th><th>最大电流</th><th>频率</th><th>整流</th><th>封装</th><th>结论</th></tr></thead>
          <tbody>
            {rows.map((b) => (
              <tr key={b.n} className={`${b.s} pickable${pick === b.n ? ' sel' : ''}`} onClick={() => setPick(b.n)} title="点一下看引脚和典型电路">
                <td><b>{b.n}</b><span className="bk-more">引脚 ›</span></td>
                <td className="mono">{b.vin[0]}~{b.vin[1]}V</td>
                <td className="mono">{b.i}A</td>
                <td className="mono">{b.f}</td>
                <td>{b.sync ? '同步' : '外接二极管'}</td>
                <td>{b.pkg}</td>
                <td><i />{b.why}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="ds-hint">点表格里任意一行，看这颗芯片的引脚和数据手册上的典型接法 ↓</div>
      <ChipCard n={pick} />
    </Fig>
  );
}

/* =========================================================
 * 外围元件：反馈电阻、电感、电容
 * ========================================================= */
const E24 = [1.0, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2.0, 2.2, 2.4, 2.7, 3.0, 3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1, 10];
const snapE24 = (v) => {
  const e = Math.floor(Math.log10(v));
  const m = v / 10 ** e;
  const best = E24.reduce((a, x) => (Math.abs(x - m) < Math.abs(a - m) ? x : a), E24[0]);
  return best * 10 ** e;
};
export const fmtOhm = (r) => (r >= 1e6 ? `${+(r / 1e6).toFixed(2)}MΩ` : r >= 1000 ? `${+(r / 1000).toFixed(2)}kΩ` : `${+r.toFixed(1)}Ω`);
const PART_TIPS = {
  cin: ['输入电容', '开关一通一断，从输入猛抽电流，靠它就近供应。一般 10~22µF 陶瓷电容，耐压要比输入高一截（24V 输入选 50V 的），而且必须紧贴芯片的 VIN 和 GND。'],
  l: ['电感', '存能量、把电流抹平。电感量按上一课的纹波来选（20%~40%），饱和电流要大于峰值电流，再留 30% 余量。选"一体成型"或带屏蔽的，干扰小。'],
  d: ['续流二极管', '开关断开时，电感的电流从这里继续流。用肖特基二极管（如 SS34），耐压高于输入、电流大于输出。"同步整流"的芯片内部自带，不用接。'],
  bst: ['自举电容', '帮芯片驱动内部的上管，一般 0.1µF，接在 BST 和 SW 之间。照着数据手册放，别省。'],
  cout: ['输出电容', '把剩下的纹波吸掉。常用 22µF 陶瓷电容，两三颗并联更稳。注意：陶瓷电容加上电压后容量会掉一大截，选耐压高一档的。'],
};

function FbFig() {
  const [vref, setVref] = useState(0.8);
  const [vout, setVout] = useState(5);
  const [sel, setSel] = useState('fb');
  const R2 = 10000;
  const ideal = R2 * (vout / vref - 1);
  const R1 = snapE24(ideal);
  const real = vref * (1 + R1 / R2);
  const err = (real / vout - 1) * 100;
  const hot = (k) => ({ className: 'hot', onClick: () => setSel(k), style: { cursor: 'pointer', opacity: sel === k || sel === 'fb' ? 1 : 0.55 } });
  const ring = (k, x, y, w, h) => sel === k && <rect x={x} y={y} width={w} height={h} rx="10" fill="none" stroke={C.acc} strokeWidth="2.5" strokeDasharray="5 4" />;

  const cap = sel === 'fb'
    ? <>输出电压 = 参考电压 × (1 + R1 ÷ R2)。R2 取 10kΩ，算出 R1 = {fmtOhm(ideal)}，取最接近的标准值 <b>{fmtOhm(R1)}</b>，实际输出 <b>{real.toFixed(2)}V</b>（偏差 {err >= 0 ? '+' : ''}{err.toFixed(1)}%）。{Math.abs(err) > 1.5 && '偏差有点大，可以从 1% 精度的 E96 系列里挑更接近的值，或者两个电阻串联凑。'}参考电压每颗芯片不一样，<b>一定看手册</b>。点图里其他元件看看它们是干什么的。</>
    : <><b>{PART_TIPS[sel][0]}</b>：{PART_TIPS[sel][1]} <button type="button" className="text-link" onClick={() => setSel('fb')}>回到反馈电阻</button></>;

  return (
    <Fig
      controls={<>
        <Seg label="芯片参考电压" value={vref} onChange={setVref} options={[[0.6, '0.6V'], [0.8, '0.8V（最常见）'], [1.23, '1.23V（LM2596）']]} />
        <Seg label="想要输出" value={vout} onChange={setVout} options={[[3.3, '3.3V'], [5, '5V'], [12, '12V']]} />
      </>}
      caption={cap}
    >
      <svg viewBox="0 40 1000 310">
        <T x={40} y={125} c={C.ink} w={700} fs={14}>输入</T>
        <path d="M70 120 H260" stroke={C.ink} strokeWidth="2" />
        <g {...hot('cin')}>
          {ring('cin', 110, 130, 80, 90)}
          <path d="M150 120 V160 M132 160 H168 M132 168 H168 M150 168 V196" stroke={C.ink} strokeWidth="2" fill="none" /><Gnd x={150} y={196} />
          <T x={150} y={236} fs={11.5} c={C.ink2}>输入电容</T>
        </g>
        <rect x="260" y="90" width="170" height="150" rx="12" fill={C.dark} />
        <T x={345} y={170} c="#fff" w={700} fs={15}>降压芯片</T>
        {[['VIN', 260, 124, 'start', 8], ['GND', 260, 214, 'start', 8], ['BST', 430, 114, 'end', -8], ['SW', 430, 154, 'end', -8], ['FB', 430, 214, 'end', -8]].map(([n, x, y, a, dx]) => (
          <T key={n} x={x + dx} y={y} a={a} c="#d9cfbb" fs={11} mono>{n}</T>
        ))}
        <path d="M260 210 H230 V240" stroke={C.ink} strokeWidth="2" fill="none" /><Gnd x={230} y={240} />
        <g {...hot('bst')}>
          {ring('bst', 440, 96, 70, 62)}
          <path d="M430 110 H480 V124 M466 124 H494 M466 132 H494 M480 132 V150" stroke={C.ink} strokeWidth="2" fill="none" />
          <T x={520} y={128} a="start" fs={11.5} c={C.ink2}>0.1µF</T>
        </g>
        <path d="M430 150 H560" stroke={C.ink} strokeWidth="2" />
        <circle cx="530" cy="150" r="4" fill={C.ink} />
        <g {...hot('d')}>
          {ring('d', 500, 170, 90, 110)}
          <path d="M530 150 V196" stroke={C.ink} strokeWidth="2" />
          <path d="M516 214 H544 L530 196 Z" fill={C.ink} /><path d="M516 196 H544" stroke={C.ink} strokeWidth="2" />
          <path d="M530 214 V240" stroke={C.ink} strokeWidth="2" /><Gnd x={530} y={240} />
          <T x={560} y={210} a="start" fs={11.5} c={C.ink2}>肖特基</T>
        </g>
        <g {...hot('l')}>
          {ring('l', 556, 116, 108, 46)}
          <path d="M560 150 q12 -22 24 0 q12 -22 24 0 q12 -22 24 0 q12 -22 24 0" fill="none" stroke={C.cu} strokeWidth="3" />
          <T x={608} y={110} c={C.cu} fs={11.5} w={600}>电感</T>
        </g>
        <path d="M656 150 H940" stroke={C.ok} strokeWidth="2.6" />
        <T x={945} y={140} a="end" c={C.ok} w={700} fs={15}>{real.toFixed(2)}V</T>
        <g {...hot('cout')}>
          {ring('cout', 670, 160, 90, 100)}
          <path d="M710 150 V196 M692 196 H728 M692 204 H728 M710 204 V230" stroke={C.ink} strokeWidth="2" fill="none" /><Gnd x={710} y={230} />
          <T x={710} y={272} fs={11.5} c={C.ink2}>输出电容</T>
        </g>
        <g {...hot('fb')}>
          {ring('fb', 790, 160, 150, 180)}
          <circle cx="840" cy="150" r="4" fill={C.ink} />
          <path d="M840 150 V172 M840 220 V268 M840 316 V322" stroke={C.ink} strokeWidth="2" />
          <rect x="832" y="172" width="16" height="48" rx="2" fill={C.paper} stroke={C.acc} strokeWidth="2" />
          <rect x="832" y="268" width="16" height="48" rx="2" fill={C.paper} stroke={C.acc} strokeWidth="2" />
          <Gnd x={840} y={322} />
          <T x={858} y={192} a="start" c={C.acc} w={700} fs={13}>R1</T>
          <T x={858} y={210} a="start" mono fs={12} c={C.ink}>{fmtOhm(R1)}</T>
          <T x={858} y={288} a="start" c={C.acc} w={700} fs={13}>R2</T>
          <T x={858} y={306} a="start" mono fs={12} c={C.ink}>10kΩ</T>
          <circle cx="840" cy="244" r="4" fill={C.acc} />
          <path d="M840 244 H460 V210 H430" stroke={C.acc} strokeWidth="2" fill="none" />
          <T x={640} y={238} c={C.acc} fs={11.5}>FB 一直盯着 {vref}V</T>
        </g>
      </svg>
    </Fig>
  );
}

/* =========================================================
 * 降压电路怎么布局
 * ========================================================= */
const LAYOUTS = {
  good: { cin: [310, 180], d: [520, 280], l: [640, 190], cout: [790, 190], fb: [560, 90], fbPath: 'M533 90 H510 V150' },
  bad: { cin: [110, 300], d: [800, 310], l: [640, 190], cout: [900, 190], fb: [900, 70], fbPath: 'M900 88 V110 H640 V200 H560 V150 H500' },
};
const area = (pts) => Math.abs(pts.reduce((s, [x, y], i) => { const [x2, y2] = pts[(i + 1) % pts.length]; return s + x * y2 - x2 * y; }, 0)) / 2;

function LayoutFig() {
  const [m, setM] = useState('good');
  const P = LAYOUTS[m];
  const ic = [440, 190];
  const loop = [[P.cin[0], P.cin[1] - 22], [ic[0] - 60, ic[1] - 20], [ic[0] + 60, ic[1]], [P.d[0], P.d[1] - 22], [P.d[0], P.d[1] + 22], [P.cin[0], P.cin[1] + 22]];
  const A = area(loop);
  const noise = Math.min(100, Math.round(A / 420 + (m === 'bad' ? 30 : 0)));
  const pad = (x, y, w, h, lbl, sub, col) => (
    <g>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx="4" fill={col || C.paper} stroke={C.ink} strokeWidth="1.4" />
      <T x={x} y={y + 5} c={C.ink} fs={12} w={600}>{lbl}</T>
      {sub && <T x={x} y={y + h / 2 + 15} fs={11}>{sub}</T>}
    </g>
  );
  return (
    <Fig
      controls={<Seg label="布局" value={m} onChange={setM} options={[['good', '紧凑（推荐）'], ['bad', '随手摆']]} />}
      caption={m === 'good'
        ? <>输入电容、芯片、二极管挤在一起，<b>红色这个"大电流环"</b>面积很小，干扰就小。反馈电阻放在芯片 FB 脚旁边，从输出电容那里取电压，反馈线又短又远离电感。</>
        : <><span className="bad">红色的环一大，就成了一根"发射天线"</span>，开关的高频噪声会辐射到旁边的电路，严重时单片机复位、无线变差。反馈线还从电感底下穿过，会把噪声直接喂给芯片，输出电压跟着抖。</>}
    >
      <svg viewBox="0 0 1000 380">
        <rect x="20" y="20" width="960" height="340" rx="16" fill="#2f5e45" opacity=".14" />
        <T x={40} y={46} a="start" c={C.ink2} fs={12.5}>板子俯视图（简化）</T>
        <polygon points={loop.map((p) => p.join(',')).join(' ')} fill={C.bad} opacity=".18" stroke={C.bad} strokeWidth="2" strokeDasharray="6 4" />
        <Flow d={`M${loop.map((p) => p.join(' ')).join(' L')} Z`} color={C.bad} n={5} dur={2.4} r={4} />
        {pad(P.cin[0], P.cin[1], 34, 44, 'Cin', '输入电容')}
        <rect x={ic[0] - 60} y={ic[1] - 40} width="120" height="80" rx="8" fill={C.dark} />
        <T x={ic[0]} y={ic[1] + 5} c="#fff" w={700} fs={13}>降压芯片</T>
        {pad(P.d[0], P.d[1], 34, 44, 'D', '二极管')}
        <rect x={P.l[0] - 50} y={P.l[1] - 40} width="100" height="80" rx="10" fill={C.cu} opacity=".85" />
        <T x={P.l[0]} y={P.l[1] + 5} c="#fff" w={700} fs={13}>电感</T>
        <path d={`M${ic[0] + 60} ${ic[1]} H${P.l[0] - 50}`} stroke={C.cu} strokeWidth="10" opacity=".7" />
        <path d={`M${P.l[0] + 50} ${P.l[1]} H${P.cout[0]}`} stroke={C.cu} strokeWidth="10" opacity=".7" />
        {pad(P.cout[0], P.cout[1], 34, 44, 'Cout', '输出电容')}
        {pad(P.fb[0], P.fb[1], 54, 30, 'R1 R2', '反馈电阻')}
        <path d={P.fbPath} fill="none" stroke={C.acc} strokeWidth="3" />
        <T x={P.l[0]} y={P.l[1] - 52} c={C.cu} fs={11}>SW 节点：噪声源</T>
        <Meter x={40} y={330} w={300} value={Math.round(A / 1000)} max={100} warn={40} label="大电流环面积（越小越好，示意）" unit="" />
        <Meter x={560} y={330} w={300} value={noise} max={100} warn={50} label="开关噪声（示意）" unit="%" />
      </svg>
    </Fig>
  );
}

/* =========================================================
 * 电池供电：升压和充电
 * ========================================================= */
function BattFig() {
  const [vb, setVb] = useState(3.9);
  const [usb, setUsb] = useState(false);
  const rows = [
    ['直接接 3.3V 芯片', vb > 3.6 ? 'bad' : 'warn', vb > 3.6 ? `${vb.toFixed(2)}V 超过多数 3.3V 芯片 3.6V 的上限` : `${vb.toFixed(2)}V，能跑，但电压一直在变`],
    ['AMS1117 → 3.3V', 'bad', `压差要 1V 以上，只能输出 ${Math.max(0, vb - 1.1).toFixed(2)}V`],
    ['ME6211（低压差 LDO）→ 3.3V', vb >= 3.45 ? 'ok' : 'bad', vb >= 3.45 ? '稳稳的 3.3V' : `电池快没电了，输出只有 ${Math.min(3.3, vb - 0.15).toFixed(2)}V`],
    ['MT3608 升压 → 5V', 'ok', '电池再低也能升到 5V，给 5V 的模块用'],
  ];
  const pct = Math.round(Math.max(0, Math.min(1, (vb - 3.0) / 1.2)) * 100);
  return (
    <Fig
      controls={<>
        <Range label="电池电压" value={vb} onChange={setVb} min={3.0} max={4.2} step={0.05} fmt={(v) => `${v.toFixed(2)}V`} />
        <Toggle on={usb} onChange={setUsb}>插上 USB 充电</Toggle>
      </>}
      caption={usb
        ? <>USB 5V → <b>TP4056</b> 充电芯片 → 电池，充到 4.2V 自动停。注意它是线性充电，1A 充电时自己会发热；<b>锂电池还要配保护板</b>（过充、过放、短路），很多电池自带。</>
        : <>锂电池满电 4.2V，用到 3.0V 左右就该停了，<b>电压一直在变</b>。所以要么用低压差 LDO 稳到 3.3V，要么升压到 5V。拖动滑块看看电快用完时谁先撑不住。</>}
    >
      <svg viewBox="0 0 1000 300">
        <g transform="translate(40 60)">
          <rect x="0" y="0" width="140" height="70" rx="10" fill={C.paper} stroke={C.ink} strokeWidth="2" />
          <rect x="140" y="22" width="10" height="26" rx="3" fill={C.ink} />
          <rect x="6" y="6" width={(128 * pct) / 100} height="58" rx="6" fill={pct < 20 ? C.bad : C.ok} opacity=".75" style={{ transition: 'width .3s' }} />
          <T x={70} y={42} c={C.ink} w={700} fs={16}>{vb.toFixed(2)}V</T>
          <T x={70} y={92} fs={12}>锂电池 · 约 {pct}%</T>
          {usb && <g><T x={70} y={130} c={C.acc} w={700} fs={13}>↑ TP4056 正在充电</T><Flow d="M70 175 V80" n={3} dur={1.2} r={3.5} /><T x={70} y={192} fs={12}>USB 5V</T></g>}
        </g>
        <path d="M190 95 H250 M250 62 V248" stroke={C.ink} strokeWidth="2" fill="none" />
        {rows.map(([n, s, d], i) => {
          const y = 40 + i * 62;
          return (
            <g key={n}>
              <path d={`M250 ${y + 22} H290`} stroke={C.ink} strokeWidth="2" />
              <rect x="290" y={y} width="300" height="44" rx="10" fill={C.paper} stroke={C.ink} strokeWidth="1.4" />
              <T x={440} y={y + 27} c={C.ink} fs={13.5} w={600}>{n}</T>
              <Mark x={620} y={y + 22} ok={s === 'ok'} r={10} />
              <T x={640} y={y + 27} a="start" c={s === 'ok' ? C.ok : s === 'warn' ? C.ctl : C.bad} fs={13}>{d}</T>
            </g>
          );
        })}
      </svg>
    </Fig>
  );
}

/* =========================================================
 * 1. 电源电路
 * ========================================================= */
const LOADS = [
  ['esp', 'ESP32 连 Wi-Fi', 250], ['oled', 'OLED 屏', 20], ['sensor', '温湿度传感器', 5],
  ['sd', 'SD 卡写入', 100], ['relay', '3.3V 继电器模块', 80], ['leds', '10 颗 LED', 150],
];
function PowerFig() {
  const [vin, setVin] = useState(5);
  const [kind, setKind] = useState('ldo');
  const [on, setOn] = useState({ esp: true, oled: true, sensor: true });
  const I = LOADS.reduce((s, [k, , mA]) => s + (on[k] ? mA : 0), 0);
  const ldo = kind === 'ldo';
  const vout = ldo ? Math.min(3.3, vin - 1.1) : Math.min(3.3, vin - 0.2);
  const low = vout < 3.2;
  const heat = ldo ? (vin - vout) * I / 1000 : (3.3 * I / 1000) * (1 / 0.88 - 1);
  const eff = ldo ? (vout / vin) * 100 : 88;
  const hot = heat > 1;
  const capOver = I > 800;
  let cap;
  if (low) cap = <span className="bad">输出只有 {vout.toFixed(1)}V，不够 3.3V！{ldo ? '这种常见稳压芯片（AMS1117）要求输入比输出高 1V 以上，锂电池直接接不行，要换"低压差"的型号。' : '降压芯片的输入也要比输出高一点。'}</span>;
  else if (capOver) cap = <span className="bad">总电流 {I}mA，超过稳压芯片能给的 800mA，板子会重启。大电流的东西单独供电。</span>;
  else if (hot) cap = <><span className="bad">稳压芯片要发热 {heat.toFixed(1)}W，烫手甚至过热保护。</span>压差越大、电流越大，LDO 越热：多出来的电压全变成了热。换成 DC-DC 试试。</>;
  else cap = <>一切正常：输出 3.3V，总电流 <b>{I}mA</b>，稳压芯片发热 <b>{heat.toFixed(2)}W</b>，效率 <b>{eff.toFixed(0)}%</b>。{ldo ? '换成 12V 输入看看会怎样。' : 'DC-DC 不管输入多高都很省电，代价是贵一点、有一点电源噪声。'}</>;

  return (
    <Fig
      controls={<>
        <Seg label="输入" value={vin} onChange={setVin} options={[[3.7, '锂电池 3.7V'], [5, 'USB 5V'], [12, '适配器 12V']]} />
        <Seg label="稳压" value={kind} onChange={setKind} options={[['ldo', 'LDO（线性）'], ['dcdc', 'DC-DC（开关）']]} />
      </>}
      caption={cap}
    >
      <svg viewBox="0 0 1000 400">
        <Box x={30} y={120} w={130} h={70} label={`${vin}V`} sub="输入" />
        <path d="M160 155 H260" stroke={C.ink} strokeWidth="2.4" />
        <g>
          <rect x="260" y="105" width="170" height="100" rx="12" fill={hot ? '#e0603a' : C.dark} style={{ transition: 'fill .3s' }} />
          {hot && <rect x="260" y="105" width="170" height="100" rx="12" fill="#ffb347" opacity=".35" className="blink" />}
          <T x={345} y={148} fs={16} w={700} c="#fff">{ldo ? 'LDO' : 'DC-DC'}</T>
          <T x={345} y={170} fs={11.5} c="#e8dfcc">{ldo ? '多余电压 → 发热' : '开关 + 电感，几乎不发热'}</T>
          {!ldo && <path d="M300 190 q10 -14 20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke="#e8dfcc" strokeWidth="1.5" />}
        </g>
        <path d="M430 155 H560" stroke={low ? C.bad : C.ok} strokeWidth="3" />
        <T x={495} y={143} c={low ? C.bad : C.ok} w={700} fs={14}>{vout.toFixed(1)}V</T>
        {I > 0 && <Flow d="M170 155 H560" color={capOver ? C.bad : C.acc} n={4} dur={1.4} />}
        <path d="M560 40 V370" stroke={low ? C.bad : C.ok} strokeWidth="4" strokeLinecap="round" />
        {LOADS.map(([k, name, mA], i) => {
          const y = 40 + i * 55;
          const o = !!on[k];
          return (
            <g key={k} className="hot" onClick={() => setOn({ ...on, [k]: !o })} style={{ opacity: o ? 1 : 0.45 }}>
              <path d={`M560 ${y + 22} H600`} stroke={o ? C.ok : C.rule} strokeWidth="2.2" />
              <rect className="ring" x="596" y={y - 2} width="250" height="48" rx="10" />
              <rect x="600" y={y + 2} width="242" height="40" rx="8" fill={C.paper} stroke={o ? C.ink : C.rule} strokeWidth="1.4" />
              <rect x="612" y={y + 14} width="16" height="16" rx="4" fill={o ? C.acc : 'none'} stroke={o ? C.acc : C.mute} strokeWidth="1.5" />
              {o && <path d={`M615 ${y + 22} l4 4 l7 -8`} stroke="#fff" strokeWidth="2" fill="none" />}
              <T x={640} y={y + 27} a="start" c={C.ink} fs={13.5}>{name}</T>
              <T x={830} y={y + 27} a="end" mono fs={12}>{mA}mA</T>
            </g>
          );
        })}
        <T x={720} y={385} fs={12}>点右边的设备，打开或关掉它</T>
        <Meter x={40} y={260} w={360} value={I} max={1000} warn={800} label="总电流（稳压芯片最多约 800mA）" unit="mA" />
        <Meter x={40} y={320} w={360} value={+heat.toFixed(2)} max={3} warn={1} label="稳压芯片发热（超过 1W 就烫手）" unit="W" />
      </svg>
    </Fig>
  );
}

/* ========================================================= */
export default {
  '/power/ldo-dcdc': {
    chips: ['AMS1117', 'ME6211'],
    no: 'LDO · DC-DC', kicker: '供电', title: 'LDO 还是 DC-DC：电从哪来、够不够用', Fig: PowerFig,
    one: '芯片要 3.3V，USB 给的是 5V，电池是 3.7V，适配器可能是 12V。中间负责"变压"的，就是稳压电路。它选错了，最常见的后果是板子莫名其妙地重启。',
    points: [
      { t: 'LDO：简单、安静、会发热', d: '多出来的电压全部变成热。5V 转 3.3V、电流不大时最省事。常见型号 AMS1117、ME6211。' },
      { t: 'DC-DC：省电、不发热', d: '靠开关和电感"搬运"能量，效率 85~95%。12V 转 3.3V、用电池、电流大时用它。' },
      { t: '注意"压差"', d: 'LDO 的输入要比输出高一截。AMS1117 要高 1V 以上，所以锂电池（3.7V）要选低压差的型号。' },
      { t: '算一算总电流', d: '把所有设备的电流加起来，留一半余量。ESP32 开 Wi-Fi 时瞬间能到 300~500mA。' },
    ],
    pits: [
      { bad: '舵机、电机也从 3.3V 取电', good: '大电流的东西直接从电池或 5V 取电，只把 GND 连在一起' },
      { bad: '12V 用 AMS1117 降到 3.3V', good: '压差 8.7V，稍微有点电流就烫手，用 DC-DC 降压' },
      { bad: '稳压芯片旁边不放电容', good: '输入、输出各放一个 10µF + 0.1µF，按数据手册来' },
    ],
    ai: '我的板子：[ESP32 + OLED + 两个舵机]，供电是[两节 18650 串联 / USB 5V]。\n请帮我：1）估算每个设备的电流和总电流；2）推荐稳压方案（LDO 还是 DC-DC，具体型号）；\n3）哪些设备应该单独供电；4）画出供电连接示意（文字描述即可）。',
    quiz: [
      { q: '用 AMS1117 从 12V 降到 3.3V，输出 300mA，芯片大约发热多少？', a: ['0.1W', '1W', '2.6W', '不发热'], ok: 2, why: '(12 − 3.3) × 0.3 ≈ 2.6W，非常烫。压差大时用 DC-DC。' },
      { q: '锂电池（3.7V）给 ESP32 供电，用哪种稳压最合适？', a: ['AMS1117', '低压差 LDO（如 ME6211）', '不用稳压直接接', '12V 适配器'], ok: 1, why: '锂电池和 3.3V 只差 0.4V 左右，需要压差很小的 LDO。' },
    ],
  },
  '/power/buck': {
    no: '降压原理', kicker: '供电', title: '降压芯片是怎么"降"的', Fig: BuckFig,
    one: '降压芯片里有一个飞快开关的"水龙头"：一秒钟通断几十万次。接通的时间占多少，输出就是输入的多少；外面的电感和电容负责把一段一段的电抹平。',
    points: [
      { t: '占空比 ≈ 输出 ÷ 输入', d: '24V 转 5V，开关大约 21% 的时间接通。所以输入电压越高，接通的时间越短。' },
      { t: '电感决定纹波', d: '电感越大、频率越高，电流的起伏（纹波）越小。一般让纹波在平均电流的 20%~40%。' },
      { t: '频率高 = 体积小', d: '频率越高，电感、电容都可以更小；代价是开关损耗变大、对布局更敏感。' },
      { t: '同步 vs 非同步', d: '非同步芯片要外接一颗肖特基二极管；同步芯片内部用 MOS 管代替，效率更高，外围更少。' },
    ],
    pits: [
      { bad: '电感随便拿一个"差不多"的', good: '电感量按纹波算，饱和电流必须大于峰值电流，否则电感一饱和电流猛冲、芯片过流保护' },
      { bad: '用普通二极管（1N4007）续流', good: '用肖特基二极管（如 SS34），反应快、压降小' },
      { bad: '轻负载时输出有"咔咔"声或纹波变大', good: '很多芯片轻载会进入省电模式（跳脉冲），属于正常，在意噪声就选强制 PWM 的型号' },
    ],
    ai: '我要设计一个降压电路：输入[24V]，输出[5V]，最大电流[2A]，芯片是[TPS5430]。\n请按数据手册帮我计算：1）电感量和饱和电流；2）输入、输出电容的容值和耐压；\n3）续流二极管型号；4）反馈电阻取值。每一步写出公式和手册里对应的章节。',
    quiz: [
      { q: '12V 降到 3.3V，开关大约多少比例的时间接通？', a: ['约 27%', '约 50%', '约 73%', '100%'], ok: 0, why: '占空比 ≈ 3.3 ÷ 12 ≈ 27%。' },
      { q: '想让电感电流的纹波变小，可以？', a: ['把电感换小', '把电感换大或提高频率', '把输入电压调高', '去掉输出电容'], ok: 1, why: '纹波 ∝ 1 / (电感 × 频率)。' },
    ],
  },
  '/power/buck-parts': {
    no: '外围元件', kicker: '供电', title: '降压芯片外面那几个元件怎么选', Fig: FbFig,
    one: '一颗降压芯片外面通常是：输入电容、电感、二极管（非同步才有）、自举电容、输出电容、两个反馈电阻。反馈电阻决定输出多少伏，其他几个决定稳不稳。',
    points: [
      { t: '反馈电阻定电压', d: '输出 = 参考电压 × (1 + R1/R2)。参考电压每颗芯片不同（0.6V、0.8V、1.23V……），看手册。' },
      { t: '电阻选 1% 精度', d: '反馈电阻用 1% 的，R2 一般取 10kΩ 左右，太大容易受干扰，太小浪费电。' },
      { t: '电容看耐压和材质', d: '用 X5R / X7R 陶瓷电容，耐压选输入的 1.5~2 倍。陶瓷电容加电压后容量会掉，别卡着用。' },
      { t: '电感看两个电流', d: '饱和电流 > 峰值电流；温升电流（Irms）> 输出电流。体积允许就选带屏蔽的。' },
    ],
    pits: [
      { bad: '反馈电阻算对了，输出却不对', good: '检查 R1、R2 是否装反，FB 线有没有从电感、SW 旁边绕过' },
      { bad: '输入电容放在板子另一头', good: '输入电容必须紧贴芯片 VIN 和 GND，它是降压电路里最重要的一颗电容' },
      { bad: '输出电容用了 Y5V 材质', good: 'Y5V 随电压、温度掉容量非常厉害，用 X5R / X7R' },
    ],
    ai: '我的降压芯片是[MP1584]，参考电压[0.8V]，想输出[3.3V]。\n请帮我：1）计算反馈电阻（用 E24 标准值），算出实际输出电压；\n2）按手册推荐给出电感、输入/输出电容、二极管的规格；3）提醒布局时这几个元件该怎么放。',
    quiz: [
      { q: '参考电压 0.8V、R2 = 10kΩ，想要 5V 输出，R1 大约是？', a: ['5.2kΩ', '52kΩ', '10kΩ', '62kΩ'], ok: 1, why: 'R1 = 10k × (5 ÷ 0.8 − 1) = 52.5kΩ，取标准值 51kΩ 或 52.3kΩ（1% 系列）。' },
      { q: '降压电路里最需要紧贴芯片放的是？', a: ['输出电容', '输入电容', '反馈电阻', 'LED'], ok: 1, why: '输入电容供应开关瞬间的大电流，离远了噪声和尖峰都很大。' },
    ],
  },
  '/power/buck-ic': {
    no: '芯片选型', kicker: '供电', title: '24V、12V、5V 降压，一般用什么芯片', Fig: IcFig,
    one: '选降压芯片只看四件事：最高输入电压、输出电流、开关频率、封装。先用输入电压和电流把不合适的排除，剩下的再挑好焊、好买、资料多的。',
    points: [
      { t: '24V 系统', d: '耐压要 30V 以上，最好 36V~60V。常见：LM2596、XL1509（便宜、模块多）、TPS5430、TPS54360、LMR16006（小电流）。' },
      { t: '12V 系统', d: '耐压 17V 以上就行，选择更多：MP2307、TPS563200、MP1584，24V 那批芯片也都能用。' },
      { t: '5V → 3.3V', d: '几百毫安以内用 LDO（ME6211、AMS1117）；电流大或用电池时用 SY8089 这类小降压。' },
      { t: '先抄参考设计', d: '数据手册最后几页一般有"典型应用电路"和推荐布局，电感、电容、电阻全给了，照着来最稳。' },
    ],
    pits: [
      { bad: '24V 系统用耐压 28V 的芯片', good: '接通电源、拔插电机时会有尖峰，耐压至少留 25% 余量，或者加 TVS 管' },
      { bad: '看到"3A"就以为能长期输出 3A', good: '那是极限值，还受散热、电感、封装限制，长期按 60%~70% 用' },
      { bad: '只顾便宜，买到停产或难买的型号', good: '优先选有多家替代、现成模块多的型号，调试时还能先用模块验证' },
    ],
    ai: '帮我选一颗降压芯片：输入[24V，可能有尖峰]，输出[5V]，最大电流[1.5A]，\n要求[封装好手焊、外围元件少、国内好买]。\n请列出 3 个候选型号，对比耐压、电流、频率、封装、是否同步整流，并说明首选哪个。\n参数请注明来自数据手册，不确定的写"需核对"。',
    quiz: [
      { q: '24V 输入，下面哪颗芯片耐压最不够？', a: ['LM2596（40V）', 'TPS54360（60V）', 'MP2307（23V）', 'XL1509（40V）'], ok: 2, why: 'MP2307 最高 23V，24V 都接不了。' },
      { q: '"同步整流"的降压芯片和非同步的最大区别是？', a: ['不需要电感', '不用外接续流二极管、效率更高', '可以升压', '不需要输入电容'], ok: 1, why: '同步芯片用内部 MOS 管代替了二极管。' },
    ],
  },
  '/power/buck-layout': {
    no: '电源布局', kicker: '供电', title: '降压电路的 PCB 怎么画', Fig: LayoutFig,
    one: '原理图一模一样，布局不同，结果可以天差地别。降压电路画板只要记住一句话：输入电容、开关、二极管组成的那个大电流环，越小越好。',
    points: [
      { t: '先摆输入电容', d: '紧挨着芯片 VIN 和 GND 脚，在同一面，不打过孔。' },
      { t: 'SW 节点要短', d: '芯片 SW 脚到电感、二极管的那块铜，是整个板子最"吵"的地方，面积够走电流就行，别铺太大。' },
      { t: '反馈线要安静', d: '反馈电阻放在 FB 脚旁边，从输出电容那里取电压，线远离电感和 SW 节点。' },
      { t: '地要完整', d: '电源部分下面铺一整块地，用多个过孔把各层的地连起来；散热焊盘下面打过孔帮助散热。' },
    ],
    pits: [
      { bad: '照着原理图的顺序一字排开', good: '按手册里的"推荐布局"摆，元件紧凑地围着芯片' },
      { bad: '电感下面走了信号线', good: '电感下方别走敏感信号，尤其是反馈线、晶振线、模拟信号' },
      { bad: '电源走线和信号线一样细', good: '按电流算线宽，1A 至少 0.5mm 左右（1oz 铜），或者直接铺铜' },
    ],
    ai: '我附上了降压电路部分的 PCB 截图（顶层 + 底层），芯片是[TPS5430]。\n请按手册推荐布局检查：1）输入电容、二极管和芯片组成的环路是否够小；\n2）SW 节点铜皮是否过大；3）反馈线走向是否靠近噪声源；4）地和散热过孔是否合理。逐条指出问题和改法。',
    quiz: [
      { q: '降压电路布局最重要的原则是？', a: ['元件之间留大空隙', '输入电容—开关—二极管这个环越小越好', '电感放得越远越好', '反馈线越长越好'], ok: 1, why: '这个环里流的是快速变化的大电流，面积越大辐射越强。' },
      { q: '反馈电阻应该放在哪？', a: ['靠近芯片 FB 脚，远离电感', '靠近电感', '放在板子边缘', '随便'], ok: 0, why: 'FB 是高阻抗的敏感节点，线越短越不容易被干扰。' },
    ],
  },
  '/power/tree': {
    no: '供电树', kicker: '供电', title: '供电树：24V 怎么一步步变成 3.3V', Fig: TreeFig,
    one: '前面讲了 LDO、降压原理和芯片选型，这一篇把它们组合起来。一块板子上往往同时要 12V、5V、3.3V：电机吃 12V，舵机吃 5V，单片机吃 3.3V。画一张"供电树"，弄清楚每一路从哪来、要多少电、每一级用什么芯片。',
    points: [
      { t: '先列清单', d: '把每个设备的电压、最大电流写下来，按电压分组。电机、舵机按"堵转电流"算，不是空转电流。' },
      { t: '压差大用降压，压差小用 LDO', d: '24V→5V、12V→5V 这种用降压（DC-DC）；5V→3.3V、电流几百毫安以内，用 LDO 最省事、最安静。' },
      { t: '一级接一级 or 每路直接降', d: '一级接一级最常见，第一级要扛后面所有的电；电机这类"脏"负载最好单独一路，别和单片机挤在同一级后面。' },
      { t: '留余量', d: '芯片电流按需求的 1.5 倍左右选；电源适配器也一样。耐压要比输入高一截，24V 系统选 30V 以上的芯片。' },
    ],
    pits: [
      { bad: '24V 直接用 LDO 降到 3.3V', good: '压差 20V，十几毫安就烫手。先用降压到 5V，再用 LDO' },
      { bad: '电机和单片机共用一个 5V，电机一转单片机就复位', good: '电机单独一路，或者至少在单片机这路加大电容、加 LC 滤波' },
      { bad: '只算了平均电流', good: '无线发射、电机启动时的瞬间电流是平均的好几倍，按峰值选芯片' },
    ],
    ai: '我的系统输入是[24V 开关电源]，要带这些设备：\n[12V 直流电机 1A、5V 舵机 2 个、ESP32、OLED、温湿度传感器]。\n请帮我：1）列出每一路电压和最大电流；2）画出供电树（文字描述，哪一级从哪来）；\n3）每一级推荐 1~2 个芯片型号并说明理由；4）指出哪些设备应该单独一路供电。',
    quiz: [
      { q: '24V 转 3.3V、电流 300mA，最合理的方案是？', a: ['一颗 AMS1117 直接降', '先降压到 5V，再用 LDO 到 3.3V', '用电阻分压', '直接接'], ok: 1, why: '降压芯片负责大压差，LDO 负责最后一小段，效率和噪声都兼顾。' },
      { q: '"一级接一级"时，哪一级的芯片电流要选得最大？', a: ['第一级', '最后一级', '都一样', '无所谓'], ok: 0, why: '后面所有设备的电都要从第一级过。' },
    ],
  },
  '/power/battery': {
    chips: ['TP4056', 'DW01', 'MT3608'],
    no: '电池', kicker: '供电', title: '用锂电池供电：升压、低压差和充电', Fig: BattFig,
    one: '锂电池从满电 4.2V 一路降到 3.0V，电压一直在变。直接接 3.3V 芯片会超压，普通 LDO 又撑不住，得选对稳压方式，再配一颗充电芯片。',
    points: [
      { t: '3.3V 用低压差 LDO', d: 'ME6211、RT9013 这类压差一两百毫伏的 LDO，电池用到 3.4V 左右还能稳住 3.3V。' },
      { t: '要 5V 就升压', d: 'MT3608 这类升压芯片能把 3~4V 升到 5V，给舵机、灯带、5V 模块用。' },
      { t: '充电用专用芯片', d: 'TP4056 是最常见的单节锂电充电芯片（线性，最大 1A）。要边充边用、带升压的，可以看 IP5306 这类"充电宝芯片"。' },
      { t: '一定要有保护', d: '过充、过放、短路保护：用带保护板的电池，或者加 DW01 + 双 MOS 的保护电路。' },
    ],
    pits: [
      { bad: '锂电池直接接 ESP32 的 3.3V 脚', good: '满电 4.2V 超过 3.6V 上限，经过低压差 LDO 再接' },
      { bad: '电池用到 2.5V 还在放电', good: '过放会让电池永久变差甚至鼓包，3.0V 左右就要停' },
      { bad: '充电芯片贴在一小块铜上，充着充着就降电流', good: 'TP4056 线性充电会发热，下面铺铜散热，或者把充电电流调小' },
    ],
    ai: '我的项目用[单节 18650 锂电池]供电，要带[ESP32 + 5V 舵机]，需要[USB 充电，边充边用]。\n请推荐：1）3.3V 和 5V 各用什么芯片；2）充电和保护方案；3）画出整个供电框图（文字）；\n4）估算电池能用多久（ESP32 平均[80mA]，舵机平均[200mA]）。',
    quiz: [
      { q: '锂电池给 3.3V 芯片供电，用 AMS1117 会怎样？', a: ['完美', '压差不够，输出不到 3.3V', '会升压到 5V', '电池会过充'], ok: 1, why: 'AMS1117 要比输出高 1V 以上，锂电池最多 4.2V，不够。' },
      { q: 'TP4056 是干什么的？', a: ['降压', '升压', '给单节锂电池充电', '保护过放'], ok: 2, why: '它是线性锂电池充电芯片，充到 4.2V 停止。' },
    ],
  },
};
