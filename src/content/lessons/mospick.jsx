import React, { useState } from 'react';
import { C, Fig, Seg, Range, T } from '../../lessons/kit.jsx';

/*
 * MOS 管选型。rds：[栅压, 该栅压下导通电阻最大值 mΩ]，都是 25℃、手册里有保证的点；th：稳态热阻最大值 ℃/W。
 * 来源：AO3400A Rev3.1、AO3422 Rev2.1、AOD4184A Rev1.0（AOS）；2N7002 DS11303（Diodes）；
 * IRF540（Vishay 91021）：77mΩ@10V、28A、62℃/W。
 * 发热按 I² × R × 1.5 估算（管子热了以后电阻会变大，AO3400A 在 125℃ 时约为 25℃ 的 1.55 倍），不含开关损耗。
 */
const FETS = [
  { n: '2N7002', pkg: 'SOT-23', vds: 60, vgs: 20, id: 0.17, rds: [[5, 7500]], th: 348 },
  { n: 'AO3400A', pkg: 'SOT-23', vds: 30, vgs: 12, id: 5.7, rds: [[2.5, 48], [4.5, 32], [10, 26.5]], th: 125 },
  { n: 'AO3422', pkg: 'SOT-23', vds: 55, vgs: 12, id: 2.1, rds: [[2.5, 200], [4.5, 160]], th: 150 },
  { n: 'AOD4184A', pkg: 'TO-252', vds: 40, vgs: 20, id: 13, rds: [[4.5, 9.5], [10, 7]], th: 55 },
  { n: 'IRF540', pkg: 'TO-220', vds: 100, vgs: 20, id: 28, rds: [[10, 77]], th: 62 },
];
const rFmt = (m) => (m >= 1000 ? `${m / 1000}Ω` : `${m}mΩ`);
const pFmt = (p) => (p < 0.1 ? `${(p * 1000).toFixed(p < 0.01 ? 1 : 0)}mW` : `${p.toFixed(2)}W`);
export function judge(f, vg, bus, i) {
  const spec = f.rds.filter(([v]) => v <= vg).pop();
  if (!spec) return { s: 'no', why: `手册最低只保证 ${f.rds[0][0]}V 栅压，${vg}V 可能只是半开` };
  const p = i * i * spec[1] * 1e-3 * 1.5;
  const dt = p * f.th;
  const o = { r: spec[1], at: spec[0], p, dt };
  if (f.vds < bus) return { ...o, s: 'no', why: `耐压 ${f.vds}V，不够 ${bus}V` };
  if (i > f.id) return { ...o, s: 'no', why: `超过额定电流 ${f.id}A` };
  if (dt > 80) return { ...o, s: 'no', why: '太烫，要换电阻更小或封装更大的' };
  if (f.vds < bus * 1.5) return { ...o, s: 'warn', why: '耐压余量不到 50%，怕尖峰' };
  if (dt > 40) return { ...o, s: 'warn', why: '偏热，加大铜皮' };
  return { ...o, s: 'ok', why: '合适' };
}
function MosPickFig() {
  const [vg, setVg] = useState(3.3);
  const [bus, setBus] = useState(12);
  const [i, setI] = useState(2);
  const [sel, setSel] = useState('AO3400A');
  const rows = FETS.map((f) => ({ ...f, ...judge(f, vg, bus, i) }));
  const F = rows.find((f) => f.n === sel);
  const X = (v) => 90 + v * 68, top = F.rds[0][1] * 1.25, Y = (m) => 200 - (m / top) * 140;
  const v0 = F.rds[0][0];
  const steps = F.rds.map(([v, m], k) => `${k ? `V${Y(m)}` : `M${X(v)} ${Y(m)}`} H${X(F.rds[k + 1]?.[0] ?? 12)}`).join(' ');
  const good = rows.filter((f) => f.s === 'ok');
  return (
    <Fig
      controls={<>
        <Seg label="栅极给多少伏" value={vg} onChange={setVg} options={[[3.3, '3.3V 单片机'], [5, '5V 单片机'], [10, '10V 驱动芯片']]} />
        <Seg label="负载电源" value={bus} onChange={setBus} options={[[5, '5V'], [12, '12V'], [24, '24V']]} />
        <Range label="负载电流" value={i} onChange={setI} min={0.1} max={10} step={0.1} fmt={(x) => `${x.toFixed(1)}A`} />
      </>}
      caption={<><b>{F.n}</b>：{F.r ? <>{vg}V 栅压按手册 {F.at}V 那一档算，导通电阻最大 {rFmt(F.r)}，{i.toFixed(1)}A 时发热约 <b>{pFmt(F.p)}</b>，升温约 {F.dt.toFixed(0)}℃。</> : null}{F.s === 'no' ? <span className="bad">{F.why}。</span> : `${F.why}。`}{' '}
        {good.length ? <>这个条件下能放心用：<b>{good.map((f) => f.n).join('、')}</b>。</> : <>表里没有合适的{vg < 4.5 ? '，可以加一级驱动把栅压提到 10V，再用大管子' : '，要找耐压、电阻都更好的型号，或多颗并联'}。</>}</>}
    >
      <svg viewBox="0 0 1000 250">
        <T x={90} y={28} a="start" fs={13} w={600} c={C.ink}>{`${F.n}：手册保证的导通电阻（最大值）随栅压的变化`}</T>
        <rect x={X(0)} y={48} width={X(v0) - X(0)} height={152} fill={C.bad} opacity="0.1" />
        <T x={(X(0) + X(v0)) / 2} y={118} fs={12.5} w={600} c={C.bad}>手册没有保证</T>
        <T x={(X(0) + X(v0)) / 2} y={136} fs={12} c={C.bad}>可能半开、发烫</T>
        <path d={`M90 48 V200 H${X(12)}`} stroke={C.rule} fill="none" />
        {[0, 2.5, 4.5, 10, 12].map((v) => <T key={v} x={X(v)} y={218} fs={12}>{v}V</T>)}
        <path d={steps} fill="none" stroke={C.acc} strokeWidth="3" />
        {F.rds.map(([v, m]) => <g key={v}><circle cx={X(v)} cy={Y(m)} r="5" fill={C.acc} /><T x={X(v) + 8} y={Y(m) - 9} a="start" fs={12.5} w={700} c={C.ink}>{rFmt(m)}</T></g>)}
        <path d={`M${X(vg)} 48 V200`} stroke={vg < v0 ? C.bad : C.ok} strokeWidth="2.2" strokeDasharray="5 4" />
        <T x={X(vg)} y={238} fs={12.5} w={700} c={vg < v0 ? C.bad : C.ok}>{`你给 ${vg}V`}</T>
      </svg>
      <div className="bk-wrap">
        <table className="bk-table">
          <thead><tr><th>型号</th><th>封装</th><th>耐压 VDS</th><th>栅极最高</th><th>{vg}V 时电阻</th><th>发热</th><th>升温</th><th>结论</th></tr></thead>
          <tbody>
            {rows.map((f) => (
              <tr key={f.n} className={`${f.s} pickable${sel === f.n ? ' sel' : ''}`} onClick={() => setSel(f.n)}>
                <td><b>{f.n}</b></td><td className="mono">{f.pkg}</td><td className="mono">{f.vds}V</td><td className="mono">±{f.vgs}V</td>
                <td className="mono">{f.r ? rFmt(f.r) : '没保证'}</td><td className="mono">{f.r ? pFmt(f.p) : '—'}</td><td className="mono">{f.r ? `+${f.dt > 300 ? '300 以上' : f.dt.toFixed(0)}℃` : '—'}</td><td><i />{f.why}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="ds-hint">点一行看它的曲线。升温按手册的稳态热阻算，只算一直导通的损耗；PWM 频率高时还要加上开关损耗。</div>
    </Fig>
  );
}

export const MOSPICK = [{
  after: '/parts/semis', path: '/parts/mos-pick',
  no: 'MOS 选型', kicker: '器件', title: 'MOS 管怎么选：先看栅压，再看发热', Fig: MosPickFig,
  one: '商品标题上的"30V 5.7A"只是极限值。真正决定能不能用的是：你的单片机给的栅压，能不能让它完全导通；导通以后，那点电阻会发多少热。',
  points: [
    { t: '第一步：栅压够不够', d: '在手册里找"导通电阻"那几行，看测试条件里最低的 VGS。3.3V 单片机要选写了 2.5V 那一行的；只写 10V 的管子别直接用。' },
    { t: 'VGS(th) 不是"能用的电压"', d: '门限电压只表示刚刚开始导通，AO3400A 的测试电流才 250µA。看它来判断能不能带 2A，是最常见的误会。' },
    { t: '第二步：耐压', d: 'VDS 至少是电源电压的 1.5 倍。12V 用 30V 的，24V 用 55~60V 的。带线圈的负载还要加续流二极管。' },
    { t: '第三步：算发热', d: 'P = I² × 导通电阻，热了以后电阻还会涨五成左右。再乘热阻就是升温：SOT-23 约 125℃/W，也就是每 0.1W 升温约 12℃。' },
    { t: '额定电流别当真', d: '5.7A 是在一平方英寸铜皮、10 秒以内的条件下测的。普通小板上的 SOT-23，长期 2~3A 就差不多了。' },
    { t: '第四步：栅极最高电压', d: 'AO3400A 是 ±12V。P-MOS 做 24V 高边开关时，栅极直接拉到地就是 −24V，会打穿，要用电阻分压或稳压管限住。' },
    { t: '要做 PWM，还要看栅极电荷 Qg', d: '栅极像个小电容，AO3400A 约 7nC，GPIO 直接推几 kHz 没问题。大管子几十 nC，GPIO 推得慢，开关过程发热大，要用驱动芯片。' },
    { t: 'N 管还是 P 管', d: 'N 管放在负载下面（低边），便宜、电阻小，首选。要切断电源正极才用 P 管（高边）；电流大时用 N 管加专门的高边驱动。' },
  ],
  pits: [
    { bad: '用 IRF540 接 3.3V 单片机，灯带发暗、管子烫手', good: '它只保证 10V 栅压。换 AO3400A 这类 2.5V 就有保证的' },
    { bad: '24V 电磁阀用了 30V 的 AO3400', good: '余量太小，关断尖峰会打坏。用 55V 以上的，线圈并续流二极管' },
    { bad: 'MOS 关了，负载还在转', good: '检查源极和漏极有没有接反。接反了，体二极管会一直导通' },
    { bad: '用 2N7002 带电机', good: '它的导通电阻是几欧姆，只适合几十毫安的信号' },
  ],
  ai: '我要用[ESP32 的 3.3V GPIO]控制[24V、1.5A 的电磁阀]，[只开关，不做 PWM]。\n请推荐 3 颗 N 沟道 MOS 管，列表给出：VDS、VGS 最大值、手册里 VGS=2.5V 和 4.5V 时的导通电阻最大值、封装、热阻。\n按 I²R × 1.5 估算发热和升温，说明首选哪颗，并给出栅极电阻、下拉电阻、续流二极管的取值。手册没写的参数请直接说没有。',
  quiz: [
    { q: '3.3V 单片机直接驱动，选管子时看哪一项？', a: ['VGS(th) 小于 3.3V 就行', '手册有没有给出 2.5V 栅压下的导通电阻', '额定电流越大越好', '封装越大越好'], ok: 1, why: '门限电压只代表刚开始导通；有 2.5V 那一行，才保证 3.3V 时真正导通。' },
    { q: '导通电阻 48mΩ，流过 2A，按热态 1.5 倍算发热约多少？', a: ['0.1W', '0.29W', '1W', '3W'], ok: 1, why: '2² × 0.048 × 1.5 ≈ 0.29W。SOT-23 升温约 36℃。' },
    { q: '24V 高边 P-MOS，栅极直接拉到 GND 有什么问题？', a: ['没问题', '栅源电压 −24V，超过 ±12V 或 ±20V 会损坏', '导通太慢', '会漏电 3mA'], ok: 1, why: '源极接 24V，栅极 0V，VGS 就是 −24V。要分压或加稳压管。' },
  ],
}];
