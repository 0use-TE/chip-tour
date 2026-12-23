import React, { useState } from 'react';
import { C, Fig, Seg, Range, T } from '../../lessons/kit.jsx';

/*
 * 常用元件选型：额定值和余量、电容、电感、二极管
 * 数值来源：
 *   SS1x / SS3x 的耐压、压降、漏电、热阻：onsemi SS19/D、SS39/D 手册（压降取额定电流下的最大值）；
 *   1N4007：1000V / 1A，压降 1.1V，反向恢复约 2µs；ES1D：200V / 1A，压降 0.92V，反向恢复 15ns；
 *   钽电容降额：KEMET / Vishay 的应用指南（MnO2 型 50%，聚合物型 10%~20%）；
 *   TVS 钳位电压：SMBJ 系列（5.0A 9.2V、12A 19.9V、24A 38.9V，满额脉冲电流下的最大值）；
 *   陶瓷电容偏压后的容量是公开资料里的大致范围，电感那四颗是示意数值，都不对应具体型号。
 */

const upTo = (ladder, v) => ladder.find((x) => x >= v - 1e-9);

/* =========================================================
 * 额定值：工作电压 → 每种元件该选多高的耐压
 * ========================================================= */
const TVS_VC = { 5: 9.2, 12: 19.9, 24: 38.9 };
const RATE = [
  { n: '陶瓷电容 MLCC', k: 2, pk: 1, l: [6.3, 10, 16, 25, 50, 100], why: '留一倍，主要是为了少掉容量，不只是怕击穿' },
  { n: '铝电解电容', k: 1.25, pk: 1, l: [6.3, 10, 16, 25, 35, 50, 63, 100], why: '留 20% 以上就行，更要看温度、寿命和纹波电流' },
  { n: '钽电容（MnO₂ 型）', k: 2, pk: 1, l: [6.3, 10, 16, 20, 25, 35, 50], why: '厂家建议只用到标称的一半；失效时会短路甚至起火' },
  { n: '肖特基二极管', k: 1.5, pk: 1.1, l: [20, 30, 40, 60, 100], why: '看反向耐压 VRRM；选太高压降会变大' },
  { n: 'MOS 管（VDS）', k: 1.5, pk: 1.1, l: [20, 30, 40, 60, 100], why: '带电机、继电器还要加续流二极管；栅极耐压 VGS 另外看' },
  { n: '稳压芯片的输入', k: 1.25, pk: 1, l: null, why: '看手册的最大输入电压，超过就可能直接损坏' },
];
function RatingFig() {
  const [v, setV] = useState(24);
  const [sp, setSp] = useState('plug');
  const peak = sp === 'none' ? v : sp === 'plug' ? v * 2 : TVS_VC[v];
  let wave = `M60 ${170} H200`;
  if (sp === 'none') wave += ' L230 90 H940';
  else {
    const A = peak - v;
    for (let i = 0; i <= 120; i += 1) {
      const t = i / 120;
      const y = v + (i < 4 ? -v * (1 - i / 4) + A * (i / 4) : A * Math.exp(-(t - 0.033) * 6) * Math.cos((t - 0.033) * 45));
      wave += ` L${200 + t * 740} ${170 - (y / v) * 80}`;
    }
  }
  return (
    <Fig
      controls={<>
        <Seg label="电源电压" value={v} onChange={setV} options={[[5, '5V'], [12, '12V'], [24, '24V']]} />
        <Seg label="上电情况" value={sp} onChange={setSp} options={[['none', '板内电源，平稳上升'], ['plug', '带电插拔、长线'], ['tvs', '带电插拔 + TVS']]} />
      </>}
      caption={sp === 'none'
        ? <>电压平稳时，按工作电压乘一个系数留余量。</>
        : sp === 'plug'
          ? <><span className="bad">带电插上的瞬间，线的电感和板上的陶瓷电容会振荡，最坏接近 2 倍：{v}V 能冲到约 {peak}V。</span>选耐压要按这个尖峰算，不是按 {v}V 算。</>
          : <>入口加一颗 SMBJ{v === 5 ? '5.0' : v}A，尖峰最多被压在约 <b>{peak}V</b>。注意它<b>不是压到 {v}V</b>，后面的元件耐压仍要高过这个数。{v === 5 && '5V 系统里它和 2 倍尖峰差不多，敏感的芯片要另选钳位更低的保护管。'}</>}
    >
      <svg viewBox="0 0 1000 200">
        <path d="M60 170 H940" stroke={C.rule} />
        <path d="M60 90 H940" stroke={C.mute} strokeDasharray="4 4" />
        <T x={52} y={94} a="end" fs={12.5}>{v}V</T>
        <T x={52} y={174} a="end" fs={12.5}>0V</T>
        <path d={wave} fill="none" stroke={sp === 'plug' ? C.bad : C.acc} strokeWidth="2.6" strokeLinejoin="round" />
        <T x={250} y={Math.max(18, 170 - (peak / v) * 80 + 4)} a="start" fs={15} w={700} c={sp === 'plug' ? C.bad : C.ink}>{`最高约 ${peak}V`}</T>
        <T x={940} y={192} a="end" fs={12}>插上电源后的输入电压（示意）</T>
      </svg>
      <div className="bk-wrap">
        <table className="bk-table">
          <thead><tr><th>元件</th><th>算出来至少</th><th>选这一档</th><th>为什么</th></tr></thead>
          <tbody>
            {RATE.map((r) => {
              const need = Math.max(v * r.k, sp === 'none' ? 0 : peak * r.pk);
              const pick = r.l ? upTo(r.l, need) : null;
              return (
                <tr key={r.n}>
                  <td><b>{r.n}</b></td>
                  <td className="mono">{+need.toFixed(1)}V</td>
                  <td className="mono"><b>{pick ? `${pick}V` : `≥ ${Math.ceil(need)}V`}</b></td>
                  <td>{r.why}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Fig>
  );
}

/* =========================================================
 * 电容：用在哪 → 选什么；封装和偏压
 * ========================================================= */
const CAP_USE = {
  dec: { n: '芯片去耦', pick: '100nF · X7R · 16V 或 25V · 0402 / 0603', type: '陶瓷', d: '每个电源脚一颗，紧贴引脚。容量小、耐压余量大，不用担心偏压。' },
  bulk: { n: '3.3V / 5V 储能', pick: '10~22µF · X5R / X7R · 10V 以上 · 0805', type: '陶瓷', d: '给稳压芯片输出、Wi-Fi 模组供瞬间电流。这里最容易被偏压坑，看下面的图。' },
  in24: { n: '24V 输入', pick: '4.7~10µF 50V X7R 1210 + 47~100µF 50V 电解', type: '陶瓷 + 电解', d: '陶瓷供高频电流，紧贴降压芯片；电解的 ESR 能给插拔振荡"刹车"。' },
  xtal: { n: '晶振负载', pick: '几~几十 pF · C0G（NP0）· 50V', type: '陶瓷', d: '容量要准、不随温度和电压变，只能用 C0G。具体值按晶振的负载电容算。' },
  mains: { n: '220V 两根线之间', pick: 'X2 安规电容，标 275VAC 或更高', type: '薄膜', d: '必须用有安规认证的 X 电容；接到大地的用 Y 电容。普通高压电容不能代替。' },
};
// 10µF X5R 在几伏直流下的大致剩余容量范围（µF）
const BIAS = [['0402', 1, 2], ['0603', 2, 4], ['0805', 4, 7], ['1206', 7, 9]];
function CapFig() {
  const [use, setUse] = useState('bulk');
  const [pkg, setPkg] = useState('0603');
  const u = CAP_USE[use];
  const b = BIAS.find((x) => x[0] === pkg);
  const need = 10;
  const n = [Math.ceil(need / b[2]), Math.ceil(need / b[1])];
  return (
    <Fig
      controls={<>
        <Seg label="用在哪" value={use} onChange={setUse} options={Object.entries(CAP_USE).map(([k, x]) => [k, x.n])} />
        <Seg label="10µF 用什么封装" value={pkg} onChange={setPkg} options={BIAS.map(([p]) => [p, p])} />
      </>}
      caption={<>标着 10µF 的 {pkg} 陶瓷电容，加上几伏直流后大约只剩 <b>{b[1]}~{b[2]}µF</b>。手册要求"有效容量 10µF"时，得并 {n[0] === n[1] ? n[0] : `${n[0]}~${n[1]}`} 颗。封装越小、耐压越低，掉得越多。范围是公开资料的大致值，具体型号要查厂家的直流偏压曲线。</>}
    >
      <svg viewBox="0 0 1000 340">
        <rect x="30" y="14" width="940" height="92" rx="12" fill={C.paper} stroke={C.rule} />
        <T x={52} y={42} a="start" fs={13} c={C.ink2}>{`${u.n} → ${u.type}电容`}</T>
        <T x={52} y={68} a="start" fs={18} w={700} c={C.acc}>{u.pick}</T>
        <T x={52} y={92} a="start" fs={13} c={C.ink2}>{u.d}</T>
        <T x={52} y={142} a="start" fs={13} w={600} c={C.ink}>同样标 10µF（X5R），加上几伏直流后还剩多少</T>
        {BIAS.map(([p, lo, hi], i) => {
          const y = 160 + i * 38, on = p === pkg, x = (c) => 130 + c * 74;
          return (
            <g key={p} opacity={on ? 1 : 0.5}>
              <T x={112} y={y + 17} a="end" fs={14} mono w={on ? 700 : 400} c={on ? C.acc : C.ink2}>{p}</T>
              <rect x={130} y={y} width={740} height={24} rx={4} fill={C.lo} />
              <rect x={130} y={y} width={lo * 74} height={24} rx={4} fill={C.acc} />
              <rect x={x(lo)} y={y} width={(hi - lo) * 74} height={24} fill={C.acc} opacity="0.4" />
              <T x={x(hi) + 8} y={y + 17} a="start" fs={13} w={700} c={C.ink}>{`${lo}~${hi}µF`}</T>
            </g>
          );
        })}
        <T x={870} y={330} fs={12}>标称 10µF</T>
        <T x={130} y={330} fs={12}>0</T>
      </svg>
    </Fig>
  );
}

/* =========================================================
 * 电感：饱和电流、温升电流、DCR
 * ========================================================= */
// 10µH 时的示意数值：尺寸越大，能过的电流越大、电阻越小
const INDS = [
  { n: '2.5×2.0mm', sat: 1.0, rms: 0.9, dcr: 250 },
  { n: '4×4mm', sat: 2.0, rms: 1.7, dcr: 100 },
  { n: '5×5mm', sat: 3.2, rms: 2.7, dcr: 55 },
  { n: '7×7mm', sat: 5.0, rms: 4.0, dcr: 30 },
];
function IndFig() {
  const [vin, setVin] = useState(12);
  const [io, setIo] = useState(1.5);
  const [L, setL] = useState(10);
  const [id, setId] = useState(1);
  const vout = 5, f = 500e3;
  const dI = ((vin - vout) * (vout / vin)) / (f * L * 1e-6);
  const ipk = io + dI / 2;
  const rows = INDS.map((p) => {
    const q = Math.sqrt(10 / L);
    const sat = p.sat * q, rms = p.rms * q, dcr = p.dcr * (L / 10);
    const s = sat < ipk || rms < io ? 'no' : sat < ipk * 1.3 || rms < io * 1.2 ? 'warn' : 'ok';
    const why = sat < ipk ? '峰值电流超过饱和电流' : rms < io ? '会过热' : sat < ipk * 1.3 ? '饱和余量不到 30%' : rms < io * 1.2 ? '温升余量小' : '两个电流都够';
    return { ...p, sat, rms, dcr, s, why, loss: io * io * dcr * 1e-3 };
  });
  const P = rows[id];
  const iMax = Math.max(6, ipk * 1.2);
  const keep = (i) => Math.max(0.12, 1 - 0.3 * (i / P.sat) ** 3);
  const X = (i) => 80 + (i / iMax) * 860, Y = (k) => 210 - k * 160;
  const curve = Array.from({ length: 101 }, (_, i) => `${i ? 'L' : 'M'}${X((i / 100) * iMax).toFixed(1)} ${Y(keep((i / 100) * iMax)).toFixed(1)}`).join(' ');
  const col = P.s === 'no' ? C.bad : P.s === 'warn' ? C.ctl : C.ok;
  const best = rows.find((r) => r.s === 'ok');
  return (
    <Fig
      controls={<>
        <Seg label="输入" value={vin} onChange={setVin} options={[[12, '12V'], [24, '24V']]} />
        <Range label="输出 5V，电流" value={io} onChange={setIo} min={0.3} max={3} step={0.1} fmt={(x) => `${x.toFixed(1)}A`} />
        <Seg label="电感量" value={L} onChange={setL} options={[[4.7, '4.7µH'], [10, '10µH'], [22, '22µH']]} />
        <Seg label="尺寸" value={id} onChange={setId} options={INDS.map((p, i) => [i, p.n])} />
      </>}
      caption={<>500kHz 下电流起伏 {dI.toFixed(2)}A（输出电流的 {((dI / io) * 100).toFixed(0)}%），峰值 <b>{ipk.toFixed(2)}A</b>。{P.sat < ipk
        ? <span className="bad">这颗在峰值时电感量只剩 {(keep(ipk) * 100).toFixed(0)}%，电流会越冲越高，芯片过流保护或损坏。</span>
        : <>这颗：{P.why}，线圈电阻发热约 {(P.loss * 1000).toFixed(0)}mW。</>}{' '}{best ? <>够用的最小尺寸是 <b>{best.n}</b>。</> : <>这四种都不够，要更大的电感。</>}</>}
    >
      <svg viewBox="0 0 1000 255">
        <T x={80} y={24} a="start" fs={13} w={600} c={C.ink}>电流越大，电感量掉得越多（示意曲线）</T>
        <path d="M80 210 H940 M80 40 V210" stroke={C.rule} fill="none" />
        <T x={72} y={Y(1) + 4} a="end" fs={12}>100%</T>
        <T x={72} y={Y(0.7) + 4} a="end" fs={12}>70%</T>
        <path d={`M80 ${Y(0.7)} H${X(Math.min(P.sat, iMax))} V210`} stroke={C.mute} strokeDasharray="4 4" fill="none" />
        <path d={curve} fill="none" stroke={C.acc} strokeWidth="2.8" />
        <path d={`M${X(ipk)} 40 V210`} stroke={col} strokeWidth="2" />
        <circle cx={X(ipk)} cy={Y(keep(ipk))} r="6" fill={col} />
        <T x={X(ipk) + 8} y={50} a="start" fs={13} w={700} c={col}>{`峰值 ${ipk.toFixed(2)}A`}</T>
        <T x={Math.min(X(P.sat), 890)} y={228} fs={12.5} w={600} c={C.ink}>{`饱和电流 ${P.sat.toFixed(1)}A`}</T>
        <T x={940} y={248} a="end" fs={12}>电感电流 →</T>
      </svg>
      <div className="bk-wrap">
        <table className="bk-table">
          <thead><tr><th>{L}µH 电感（示意）</th><th>饱和电流 Isat</th><th>温升电流 Irms</th><th>线圈电阻 DCR</th><th>发热</th><th>结论</th></tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.n} className={`${r.s} pickable${i === id ? ' sel' : ''}`} onClick={() => setId(i)}>
                <td><b>{r.n}</b></td><td className="mono">{r.sat.toFixed(1)}A</td><td className="mono">{r.rms.toFixed(1)}A</td>
                <td className="mono">{r.dcr.toFixed(0)}mΩ</td><td className="mono">{(r.loss * 1000).toFixed(0)}mW</td><td><i />{r.why}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Fig>
  );
}

/* =========================================================
 * 二极管：耐压、电流、压降、速度
 * ========================================================= */
const DIODES = [
  { n: 'SS14', k: '肖特基', vr: 40, i: 1, vf: 0.5, pkg: 'SMA', th: 88 },
  { n: 'SS16', k: '肖特基', vr: 60, i: 1, vf: 0.7, pkg: 'SMA', th: 88 },
  { n: 'SS34', k: '肖特基', vr: 40, i: 3, vf: 0.5, pkg: 'SMC', th: 55 },
  { n: 'SS36', k: '肖特基', vr: 60, i: 3, vf: 0.75, pkg: 'SMC', th: 55 },
  { n: 'SS310', k: '肖特基', vr: 100, i: 3, vf: 0.85, pkg: 'SMC', th: 55 },
  { n: 'ES1D', k: '超快恢复', vr: 200, i: 1, vf: 0.92, pkg: 'SMA' },
  { n: '1N4007', k: '普通整流', vr: 1000, i: 1, vf: 1.1, pkg: 'DO-41', slow: true },
];
function DiodeFig() {
  const [use, setUse] = useState('buck');
  const [vin, setVin] = useState(24);
  const [io, setIo] = useState(1.5);
  const buck = use === 'buck';
  const iavg = buck ? io * (1 - 5 / vin) : io;
  const rows = DIODES.map((d) => {
    let s = 'ok', why = '合适';
    if (buck && d.slow) { s = 'no'; why = '太慢：关断要约 2µs，几百 kHz 的开关跟不上'; }
    else if (d.vr < vin) { s = 'no'; why = `耐压不够，会被 ${vin}V 反向击穿`; }
    else if (d.i < io) { s = 'no'; why = '电流不够'; }
    else if (d.vr < vin * 1.5) { s = 'warn'; why = '耐压余量小，怕尖峰'; }
    else if (d.i < io * 1.3) { s = 'warn'; why = '电流余量小，注意散热'; }
    return { ...d, s, why, p: d.vf * iavg };
  });
  const good = rows.filter((r) => r.s === 'ok').sort((a, b) => a.p - b.p || a.i - b.i);
  return (
    <Fig
      controls={<>
        <Seg label="用在哪" value={use} onChange={setUse} options={[['buck', '降压续流（输出 5V）'], ['rev', '串在电源上防反接']]} />
        <Seg label="输入电压" value={vin} onChange={setVin} options={[[12, '12V'], [24, '24V'], [36, '36V'], [48, '48V']]} />
        <Range label="输出电流" value={io} onChange={setIo} min={0.2} max={3} step={0.1} fmt={(x) => `${x.toFixed(1)}A`} />
      </>}
      caption={<>要求：反向耐压 ≥ {vin} × 1.5 = <b>{vin * 1.5}V</b>，额定电流 ≥ {io.toFixed(1)} × 1.3 = <b>{(io * 1.3).toFixed(1)}A</b>。{buck ? `二极管只在开关断开时导通，平均电流约 ${iavg.toFixed(2)}A。` : '电流一直流过它，压降和发热都躲不掉。'}
        {' '}{good.length ? <>发热最小的合适选择：<b>{good[0].n}</b>（约 {good[0].p.toFixed(2)}W）。</> : <span className="bad">表里没有余量足够的，要换更大电流的肖特基{buck ? '或同步整流芯片' : '，或改用 P-MOS 防反接'}。</span>}</>}
    >
      <div className="bk-wrap">
        <table className="bk-table">
          <thead><tr><th>型号</th><th>类型</th><th>反向耐压</th><th>电流</th><th>最大压降</th><th>发热（估算）</th><th>大约升温</th><th>结论</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.n} className={r.s}>
                <td><b>{r.n}</b></td><td>{r.k}</td><td className="mono">{r.vr}V</td><td className="mono">{r.i}A</td><td className="mono">{r.vf}V</td>
                <td className="mono">{r.p.toFixed(2)}W</td><td className="mono">{r.th ? `+${(r.p * r.th).toFixed(0)}℃` : '—'}</td><td><i />{r.why}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="ds-hint">发热按额定电流下的最大压降估，偏保守。升温按手册里小铜皮测试板的热阻算，铜皮大会低一些。不同厂家的同名型号，压降和封装会有差别。</div>
    </Fig>
  );
}

export const SELECT = [
  {
    after: '/parts/passive', path: '/parts/rating',
    no: '耐压和余量', kicker: '器件', title: '耐压、电流、功率：余量留多少', Fig: RatingFig,
    one: '元件上写的额定值是"最多能承受多少"，不是"建议用到多少"。选型就三步：算出最坏情况，乘上余量，再往上取一个标准档。',
    points: [
      { t: '先找最坏情况', d: '不是看平时的电压，而是看最高的那一下：适配器偏高、带电插拔的尖峰、电机断电的反冲、电池充满时的电压（单节锂电是 4.2V，不是 3.7V）。' },
      { t: '不同元件余量不一样', d: '陶瓷电容和 MnO₂ 钽电容留一倍；二极管、MOS 管留 50% 左右；铝电解留 20% 以上。这些是常用经验，手册有具体要求就按手册。' },
      { t: '电阻主要看功率', d: '功率 = I²R 或 U²/R，实际用到额定的一半以内。比如 24V 直接加在 1kΩ 上是 0.58W，0603（0.1W）会烧。' },
      { t: '电阻也有耐压', d: '常见厚膜贴片电阻：0402 约 50V，0603 约 50~75V，0805 约 150V，1206 约 200V。测高压时把几颗串起来分担。' },
      { t: 'MOS 管有两个耐压', d: 'VDS 是漏源之间能扛的电压；VGS 是栅极能加的电压，AO3400 只有 ±12V。用 24V 直接拉 P-MOS 的栅极会打穿，要分压或加稳压管。' },
      { t: '接插件、保险丝、走线也有额定值', d: '杜邦线、排针、USB 口都有电流上限，常常比芯片先发热。自恢复保险丝在高温下能通过的电流会明显变小。' },
      { t: '余量不是越大越好', d: '高耐压的肖特基压降更大，高耐压的 MOS 导通电阻更大，电容更大更贵。够用、留好余量就停。' },
    ],
    pits: [
      { bad: '24V 输入用了 25V 的电容', good: '用 50V 的。24V 电源可能偏高，插拔还有尖峰' },
      { bad: '加了 SMBJ24A，就以为后面最高只有 24V', good: '它在大电流下会到 38.9V 左右，后面芯片的耐压要高过这个数' },
      { bad: '看到 MOS 管写 5.7A 就按 5.7A 用', good: '那是散热很好时的值。按 I² × 导通电阻算发热，小封装控制在零点几瓦以内' },
      { bad: '直接驱动继电器，MOS 管用几次就坏', good: '线圈断电会产生很高的反冲电压，线圈两端并一个续流二极管' },
    ],
    ai: '这是我的 BOM 和供电情况：输入[24V 适配器，会带电插拔]，元件清单：[贴上型号、位号、用在哪]。\n请逐个检查电压、电流、功率余量，列成表：最坏情况、额定值、余量百分比、是否合格。\n最坏情况要考虑插拔尖峰和感性负载反冲；额定值请注明出自手册哪一项，不确定的标"需核对"。',
    quiz: [
      { q: '24V 电源会带电插拔，没加 TVS，输入陶瓷电容选多少伏？', a: ['16V', '25V', '35V', '50V'], ok: 3, why: '尖峰最坏接近 48V，而且留一倍余量也是 48V，取 50V 这一档。' },
      { q: '12V 加在 1kΩ 电阻上，用 0603（0.1W）行吗？', a: ['行，刚好', '不行，功率约 0.14W', '行，电阻不看功率', '要看颜色'], ok: 1, why: '12² ÷ 1000 = 0.144W，已经超过 0.1W；留一半余量要选 1206 或更大。' },
      { q: 'SMBJ24A 的作用是？', a: ['把电压稳定在 24V', '平时不导通，尖峰来时把电压压在约 39V 以内', '把 24V 变成 5V', '防止电流过大'], ok: 1, why: '24V 是它平时不导通的电压，钳位电压要高得多。' },
    ],
  },
  {
    after: '/parts/passive', path: '/parts/cap-pick',
    no: '电容选型', kicker: '器件', title: '电容怎么选：材质、耐压、封装一起看', Fig: CapFig,
    one: '选电容不能只写"10µF"。同样标 10µF，小封装的陶瓷电容加上电压后可能只剩两三成。要把容量、耐压、材质、封装四项一起定下来。',
    points: [
      { t: '陶瓷电容：默认首选', d: '没有正负极、ESR 低、寿命长。100nF 到 22µF 基本都用它。缺点是偏压掉容量，大尺寸的板子一弯容易裂。' },
      { t: '材质看三个字符', d: 'C0G（NP0）最稳，用在晶振、滤波、定时；X7R 用到 125℃、X5R 用到 85℃，温度引起的变化在 ±15% 以内；Y5V 最多会掉 82%，别用。' },
      { t: '±15% 不包括偏压', d: 'X7R 的"±15%"只说温度。直流偏压造成的损失另算，而且通常大得多，要到厂家网站查这个型号的曲线。' },
      { t: '铝电解：便宜、容量大', d: '几十到几千 µF。看耐压、纹波电流和寿命：105℃ 2000 小时的，工作温度每低 10℃，寿命大约翻一倍。离发热元件远一点。' },
      { t: '钽电容：小而稳，但怕过压', d: '没有明显的偏压问题。MnO₂ 型按一半耐压用，不适合直接放在会插拔的电源入口；聚合物型 ESR 低，余量留 10%~20% 即可。' },
      { t: '高频靠小电容，低频靠大电容', d: '芯片脚边放 100nF，附近再放 10µF，电源入口放大容量电解，各管一段。' },
      { t: 'ESR 不一定越小越好', d: '有的老 LDO 需要一点 ESR 才稳定；带电插拔时，一颗电解的 ESR 正好能抑制振荡。以稳压芯片手册为准。' },
    ],
    pits: [
      { bad: '为了省地方把 0805 的 10µF 换成 0402', good: '有效容量可能只剩一两成。换封装等于换了一颗电容，要重新查偏压曲线' },
      { bad: 'BOM 只写"10µF 0603"', good: '写全：10µF ±10% 25V X5R 0603，最好再写上厂家型号，免得被替换成低耐压的' },
      { bad: '晶振旁边用了 X7R 的 20pF', good: '用 C0G，容量才准、才不随温度跑' },
      { bad: '大陶瓷电容放在板边或螺丝孔旁', good: '板子受力容易裂，而且裂了常常是短路。离边缘远一点，长边与板边平行' },
    ],
    ai: '我的电路里有这些电容：[位号、容量、耐压、材质、封装、所在电压、用途]。\n请检查：1）加上直流偏压后有效容量大约剩多少，够不够芯片手册的要求；2）耐压余量；3）材质是否合适；\n4）给出每颗的完整 BOM 写法和一个可替换型号。偏压数据请说明来源，查不到就告诉我去哪里查。',
    quiz: [
      { q: '手册要求输出有效容量 10µF，放一颗 0603 的 10µF 够吗？', a: ['够', '多半不够，偏压后可能只剩 2~4µF', '太多了', '跟封装无关'], ok: 1, why: '小封装的偏压损失很大，要并几颗，或换大封装。' },
      { q: '晶振的负载电容用哪种材质？', a: ['Y5V', 'X5R', 'C0G / NP0', '铝电解'], ok: 2, why: 'C0G 的容量几乎不随温度和电压变化。' },
      { q: '5V 电源上用 MnO₂ 钽电容，耐压至少选？', a: ['5V', '6.3V', '10V', '4V'], ok: 2, why: '厂家建议只用到标称耐压的一半，所以选 10V 或更高。' },
    ],
  },
  {
    after: '/parts/passive', path: '/parts/inductor',
    no: '电感选型', kicker: '器件', title: '电感怎么选：不只看多少 µH', Fig: IndFig,
    one: '两颗都标 10µH 的电感，一颗能过 1A，一颗能过 5A，差别在尺寸和磁芯。电感量决定纹波，饱和电流决定会不会出事，温升电流和线圈电阻决定烫不烫。',
    points: [
      { t: '第一步：定电感量', d: 'L = (Vin − Vout) × Vout ÷ (Vin × f × ΔI)，ΔI 取输出电流的 20%~40%。先看芯片手册有没有直接推荐，有就照用。' },
      { t: '第二步：饱和电流 Isat', d: '必须大于峰值电流（输出电流 + ΔI ÷ 2），再留 30%。最好也大于芯片的开关限流值，这样短路时电感也不饱和。' },
      { t: '第三步：温升电流 Irms', d: '必须大于输出电流，再留 20%。它说的是线圈发热，通常以温升 40℃ 为准。Isat 和 Irms 以小的那个为准。' },
      { t: '第四步：线圈电阻 DCR', d: '损耗约等于 I² × DCR。2A 过 100mΩ 就是 0.4W。同样的电感量，尺寸越大 DCR 越小。' },
      { t: '注意各家定义不同', d: 'Isat 有的按电感量下降 30% 标，有的按 20% 或 10% 标。比较两颗电感前，先看表格下面的小字。' },
      { t: '选带屏蔽的', d: '一体成型、磁封胶的漏磁小，对天线、ADC 影响小。老式"工字"电感便宜但漏磁大。一体成型的饱和比较缓，铁氧体的会突然掉。' },
      { t: '别和磁珠搞混', d: '磁珠长得像电感，单位是 Ω（100MHz 下的阻抗，比如 600Ω@100MHz），用来吸收高频噪声，不能拿来做降压电路的储能电感。' },
    ],
    pits: [
      { bad: '搜"10µH 0805"就下单，用在 2A 的降压上', good: '那种多半是信号用的小电感，只能过几十到几百 mA。要搜"功率电感"，并筛饱和电流' },
      { bad: '轻载正常，电流一大芯片就发烫、重启', good: '典型的电感饱和。换 Isat 更大的，或用示波器配电流探头看波形有没有突然翘起来' },
      { bad: '只看商品标题里的一个电流值', good: '标题里可能写的是较大的那个。打开手册，把 Isat 和 Irms 都查到' },
      { bad: '磁珠串在大电流电源上，压降很大', good: '磁珠也有额定电流和直流电阻，而且接近额定电流时滤波效果会明显变差' },
    ],
    ai: '我的降压电路：芯片[型号]，输入[12V]，输出[5V]，最大电流[2A]，开关频率[500kHz]。\n请计算：1）电感量（纹波取 30%）；2）峰值电流；3）Isat 和 Irms 至少要多少；4）DCR 造成的损耗。\n然后推荐 3 颗带屏蔽的贴片功率电感，列出 Isat（注明按下降百分之几定义）、Irms、DCR、尺寸。',
    quiz: [
      { q: '输出 2A，电感电流起伏 0.8A，峰值电流是？', a: ['2A', '2.4A', '2.8A', '1.6A'], ok: 1, why: '2 + 0.8 ÷ 2 = 2.4A，饱和电流再留 30%，选 3.1A 以上。' },
      { q: '电感饱和时会怎样？', a: ['电感量骤降，电流猛冲', '电压更稳', '电感量变大', '没影响'], ok: 0, why: '失去电感量后就像一根导线，电流上升很快。' },
      { q: '"600Ω@100MHz"说的是？', a: ['功率电感', '磁珠', '电阻', '晶振'], ok: 1, why: '用 100MHz 下的阻抗来标的是磁珠。' },
    ],
  },
  {
    after: '/parts/semis', path: '/parts/diode-pick',
    no: '二极管选型', kicker: '器件', title: '二极管怎么选：肖特基、快恢复、稳压、TVS', Fig: DiodeFig,
    one: '先看用在哪，决定用哪一类；再看反向耐压和电流，决定用哪一颗。低压电源里多半是肖特基，但它耐压低、漏电大，不是到处都能用。',
    points: [
      { t: '肖特基：压降小、速度快', d: '用在 5~48V 的降压续流、防反接、两路电源切换。常见耐压 20~100V，再高就不划算了。' },
      { t: '型号能读出参数', d: 'SS34：第一个数字是电流 3A，后面是耐压 4 → 40V。SS14 是 1A 40V，SS36 是 3A 60V，SS310 是 3A 100V（onsemi 的型号写作 S310）。' },
      { t: '耐压越高，压降越大', d: '同样 3A：SS34 最大 0.5V，SS36 是 0.75V，SS310 是 0.85V。所以 12V 系统没必要用 100V 的管子。' },
      { t: '漏电会随温度猛涨', d: 'SS34 反向漏电 25℃ 时最大 0.5mA，100℃ 时最大 20mA。电池供电、待机要求几微安的产品，要选低漏电的型号，或改用 MOS 管方案。' },
      { t: '普通整流管：只用于 50Hz', d: '1N4007 耐压 1000V、很便宜，适合市电整流。但关断要约 2µs，放进几百 kHz 的开关电源里会严重发热。高压又要快，用 ES1D、US1M 这类快恢复管。' },
      { t: '稳压管：小电流钳位', d: '反向击穿后电压基本固定，适合保护 MOS 栅极、做简单基准。一定要串电阻限流，不能当大电流稳压器用。' },
      { t: 'TVS：看三个电压', d: '工作电压（平时不导通，要 ≥ 电源最高电压）、击穿电压、钳位电压（要低于后级能承受的最高电压）。USB、485 这类信号线还要选结电容小的 ESD 管。' },
    ],
    pits: [
      { bad: '24V 降压用了耐压 20V 的 SS32', good: '续流管要扛住整个输入电压，至少用 40V 的 SS34，现场环境差就用 60V 的' },
      { bad: '3.3V 供电串一个二极管防反接，芯片欠压重启', good: '掉 0.3~0.5V 对 3.3V 太多了。放在稳压芯片的输入端，或用 P-MOS' },
      { bad: '肖特基烫手，以为是坏的', good: '1.5A × 0.5V 就有 0.75W，小封装本来就热。加大铜皮，或换压降更低、封装更大的' },
      { bad: 'SMA、SMB、SMC 封装画错', good: '同叫 SS34，不同厂家可能是 SMA、SMB 或 SMC，大小差很多。先定具体厂家型号再画封装' },
    ],
    ai: '我需要给[24V 转 5V、2A 的非同步降压电路]选续流二极管。\n请计算反向耐压、平均电流、发热功率，给出 3 颗肖特基型号，列表对比：VRRM、额定电流、额定电流下的 VF、100℃ 时的漏电、封装和热阻，\n估算结温并说明首选哪颗。参数请注明来自哪家的手册。',
    quiz: [
      { q: 'SS36 的电流和耐压是？', a: ['3A / 60V', '6A / 30V', '36A / 10V', '3A / 6V'], ok: 0, why: '第一位是电流 3A，第二位 ×10 是耐压 60V。' },
      { q: '为什么 500kHz 降压电路不能用 1N4007 续流？', a: ['耐压太低', '反向恢复太慢，发热严重', '价格太贵', '没有贴片的'], ok: 1, why: '500kHz 一个周期才 2µs，和它关断的时间差不多。' },
      { q: '电池供电、待机要几微安，肖特基要特别注意？', a: ['颜色', '反向漏电', '重量', '丝印方向'], ok: 1, why: '肖特基漏电比普通二极管大得多，温度越高越大。' },
    ],
  },
];
