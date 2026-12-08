import React, { useEffect, useState } from 'react';
import { Button, Card, Col, Row, Segmented, Space, Table, Tag, Typography } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
import PageHead from '../components/PageHead.jsx';

/* ---------------- TAP state machine ---------------- */
const T = {
  TLR: ['Test-Logic-Reset', 'TLR', 'RTI'],
  RTI: ['Run-Test/Idle', 'SelDR', 'RTI'],
  SelDR: ['Select-DR-Scan', 'SelIR', 'CapDR'],
  CapDR: ['Capture-DR', 'Exit1DR', 'ShiftDR'],
  ShiftDR: ['Shift-DR', 'Exit1DR', 'ShiftDR'],
  Exit1DR: ['Exit1-DR', 'UpdDR', 'PauseDR'],
  PauseDR: ['Pause-DR', 'Exit2DR', 'PauseDR'],
  Exit2DR: ['Exit2-DR', 'UpdDR', 'ShiftDR'],
  UpdDR: ['Update-DR', 'SelDR', 'RTI'],
  SelIR: ['Select-IR-Scan', 'TLR', 'CapIR'],
  CapIR: ['Capture-IR', 'Exit1IR', 'ShiftIR'],
  ShiftIR: ['Shift-IR', 'Exit1IR', 'ShiftIR'],
  Exit1IR: ['Exit1-IR', 'UpdIR', 'PauseIR'],
  PauseIR: ['Pause-IR', 'Exit2IR', 'PauseIR'],
  Exit2IR: ['Exit2-IR', 'UpdIR', 'ShiftIR'],
  UpdIR: ['Update-IR', 'SelDR', 'RTI'],
};
const next = (s, tms) => (tms ? T[s][1] : T[s][2]);
const DESC = {
  TLR: '复位状态。不管在哪，连续 5 个 TMS=1 一定回到这里。',
  RTI: '空闲状态，调试器不操作时停在这里。',
  SelDR: '选择数据寄存器路径的入口。', SelIR: '选择指令寄存器路径的入口。',
  CapDR: '把当前数据寄存器的值并行装入移位寄存器。', CapIR: '把固定值装入指令移位寄存器。',
  ShiftDR: '每个 TCK：从 TDI 移入 1 位，从 TDO 移出 1 位。读写内存、寄存器都靠它。', ShiftIR: '移入新的指令（比如选择要访问哪个调试寄存器）。',
  Exit1DR: '移位结束，准备更新。', Exit1IR: '移位结束，准备更新。',
  PauseDR: '暂停移位（例如等待调试器准备下一批数据）。', PauseIR: '暂停移位。',
  Exit2DR: '从暂停中退出：回去继续移位，或者结束。', Exit2IR: '从暂停中退出。',
  UpdDR: '把移入的数据锁存生效：这一刻写操作才真正发生。', UpdIR: '新指令生效。',
};
function pathTo(from, to) {
  const prev = { [from]: null }, q = [from];
  while (q.length) {
    const s = q.shift();
    if (s === to) break;
    for (const tms of [0, 1]) { const n = next(s, tms); if (!(n in prev)) { prev[n] = [s, tms]; q.push(n); } }
  }
  const seq = [];
  let c = to;
  while (prev[c]) { seq.unshift(prev[c][1]); c = prev[c][0]; }
  return seq;
}

const BW = 150, BH = 34;
const C0 = 30, C1 = 260, C2 = 500;
const rowY = (r) => 110 + r * 66;
const POS = {
  TLR: [C0, 30], RTI: [C0, rowY(0)],
  SelDR: [C1, rowY(0)], CapDR: [C1, rowY(1)], ShiftDR: [C1, rowY(2)], Exit1DR: [C1, rowY(3)], PauseDR: [C1, rowY(4)], Exit2DR: [C1, rowY(5)], UpdDR: [C1, rowY(6)],
  SelIR: [C2, rowY(0)], CapIR: [C2, rowY(1)], ShiftIR: [C2, rowY(2)], Exit1IR: [C2, rowY(3)], PauseIR: [C2, rowY(4)], Exit2IR: [C2, rowY(5)], UpdIR: [C2, rowY(6)],
};

function edges() {
  const E = [];
  const ctr = (s) => [POS[s][0] + BW / 2, POS[s][1] + BH / 2];
  const add = (from, tms, d, lx, ly) => E.push({ key: `${from}${tms}`, from, tms, d, lx, ly });
  for (const [col, sfx] of [[C1, 'DR'], [C2, 'IR']]) {
    const x = col, cx = col + BW / 2, R = col + BW, y = (n) => POS[n + sfx][1];
    add(`Sel${sfx}`, 0, `M${cx} ${y('Sel') + BH} V${y('Cap')}`, cx + 8, y('Sel') + BH + 18);
    add(`Cap${sfx}`, 0, `M${cx} ${y('Cap') + BH} V${y('Shift')}`, cx + 8, y('Cap') + BH + 18);
    add(`Cap${sfx}`, 1, `M${R} ${y('Cap') + 17} C ${R + 34} ${y('Cap') + 17}, ${R + 34} ${y('Exit1') + 17}, ${R} ${y('Exit1') + 17}`, R + 30, y('Shift') + 20);
    add(`Shift${sfx}`, 1, `M${cx} ${y('Shift') + BH} V${y('Exit1')}`, cx + 8, y('Shift') + BH + 18);
    add(`Shift${sfx}`, 0, `M${x + 20} ${y('Shift') + BH} c -6 14, -30 14, -20 -10`, x - 4, y('Shift') + BH + 16);
    add(`Exit1${sfx}`, 0, `M${cx} ${y('Exit1') + BH} V${y('Pause')}`, cx + 8, y('Exit1') + BH + 18);
    add(`Exit1${sfx}`, 1, `M${R} ${y('Exit1') + 24} C ${R + 52} ${y('Exit1') + 24}, ${R + 52} ${y('Upd') + 10}, ${R} ${y('Upd') + 10}`, R + 44, y('Exit2') + 4);
    add(`Pause${sfx}`, 0, `M${x + 20} ${y('Pause') + BH} c -6 14, -30 14, -20 -10`, x - 4, y('Pause') + BH + 16);
    add(`Pause${sfx}`, 1, `M${cx} ${y('Pause') + BH} V${y('Exit2')}`, cx + 8, y('Pause') + BH + 18);
    add(`Exit2${sfx}`, 0, `M${x} ${y('Exit2') + 12} C ${x - 22} ${y('Exit2') + 12}, ${x - 22} ${y('Shift') + 22}, ${x} ${y('Shift') + 22}`, x - 26, y('Exit1') + 10);
    add(`Exit2${sfx}`, 1, `M${cx} ${y('Exit2') + BH} V${y('Upd')}`, cx + 8, y('Exit2') + BH + 18);
  }
  const [rtiX, rtiY] = POS.RTI, [tlrX, tlrY] = POS.TLR;
  add('TLR', 0, `M${tlrX + BW / 2} ${tlrY + BH} V${rtiY}`, tlrX + BW / 2 + 8, tlrY + BH + 26);
  add('TLR', 1, `M${tlrX + 18} ${tlrY} c -6 -16, -30 -12, -18 8`, tlrX - 6, tlrY - 4);
  add('RTI', 0, `M${rtiX + 18} ${rtiY + BH} c -6 16, -30 12, -18 -8`, rtiX - 6, rtiY + BH + 18);
  add('RTI', 1, `M${rtiX + BW} ${rtiY + 17} H${C1}`, (rtiX + BW + C1) / 2, rtiY + 12);
  add('SelDR', 1, `M${C1 + BW} ${rowY(0) + 17} H${C2}`, (C1 + BW + C2) / 2, rowY(0) + 12);
  add('SelIR', 1, `M${C2 + BW / 2} ${rowY(0)} V${tlrY + 17} H${tlrX + BW}`, C2 + BW / 2 + 8, tlrY + 34);
  // update states
  const uy = rowY(6);
  add('UpdDR', 0, `M${C1 + 40} ${uy + BH} V${uy + 54} H${rtiX + 50} V${rtiY + BH}`, C1 + 48, uy + BH + 16);
  add('UpdDR', 1, `M${C1} ${uy + 24} C ${C1 - 46} ${uy + 24}, ${C1 - 46} ${rowY(0) + 28}, ${C1} ${rowY(0) + 28}`, C1 - 46, rowY(3) + 34);
  add('UpdIR', 0, `M${C2 + 40} ${uy + BH} V${uy + 64} H${rtiX + 30} V${rtiY + BH}`, C2 + 48, uy + BH + 16);
  add('UpdIR', 1, `M${C2} ${uy + 24} C ${C2 - 34} ${uy + 24}, ${C2 - 34} ${rowY(0) + 30}, ${C1 + BW} ${rowY(0) + 30}`, C2 - 28, rowY(5) - 8);
  return E;
}
const EDGES = edges();

function TapSvg({ state, onPick, lastEdge }) {
  const n0 = next(state, 0), n1 = next(state, 1);
  return (
    <svg viewBox="0 0 700 600" className="svg-text">
      <defs>
        {[['g', 'var(--line-2)'], ['b', 'var(--blue)'], ['a', 'var(--amber)'], ['r', 'var(--red)']].map(([k, c]) => (
          <marker key={k} id={`tap${k}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill={c} /></marker>
        ))}
      </defs>
      <text x={C1 + BW / 2} y={96} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--ink-3)">数据寄存器 DR</text>
      <text x={C2 + BW / 2} y={96} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--ink-3)">指令寄存器 IR</text>
      {EDGES.map((e) => {
        const from = e.from === state;
        const isLast = lastEdge === e.key;
        const col = isLast ? 'var(--red)' : from ? (e.tms ? 'var(--amber)' : 'var(--blue)') : 'var(--line-2)';
        const m = isLast ? 'r' : from ? (e.tms ? 'a' : 'b') : 'g';
        return (
          <g key={e.key}>
            <path d={e.d} fill="none" stroke={col} strokeWidth={from || isLast ? 2.2 : 1.2} markerEnd={`url(#tap${m})`} />
            <text x={e.lx} y={e.ly} fontSize="10.5" fontWeight={from ? 700 : 500} fill={from ? col : 'var(--ink-3)'} fontFamily="JetBrains Mono, monospace">{e.tms}</text>
          </g>
        );
      })}
      {Object.entries(POS).map(([k, [x, y]]) => {
        const cur = k === state, is0 = k === n0 && !cur, is1 = k === n1 && !cur;
        return (
          <g key={k} style={{ cursor: 'pointer' }} onClick={() => onPick(k)}>
            <rect x={x} y={y} width={BW} height={BH} rx="6"
              fill={cur ? 'var(--blue)' : 'var(--paper)'} stroke={cur ? 'var(--blue)' : is0 ? 'var(--blue)' : is1 ? 'var(--amber)' : 'var(--line-2)'} strokeWidth={cur || is0 || is1 ? 2 : 1.2}
              strokeDasharray={is0 || is1 ? '5 3' : undefined} />
            <text x={x + BW / 2} y={y + 22} textAnchor="middle" fontSize="12.5" fontWeight="700" fill={cur ? '#fff' : 'var(--ink)'}>{T[k][0]}</text>
          </g>
        );
      })}
    </svg>
  );
}

function Wave({ hist }) {
  const N = 20, h = hist.slice(-N), W = 700, step = (W - 70) / N;
  const tck = Array.from({ length: N }, (_, i) => `M${70 + i * step} 46 V22 H${70 + i * step + step / 2} V46 H${70 + (i + 1) * step}`).join(' ');
  let tms = `M70 ${h[0] ? 72 : 96}`;
  h.forEach((b, i) => { tms += ` V${b ? 72 : 96} H${70 + (i + 1) * step}`; });
  return (
    <svg viewBox={`0 0 ${W} 112`} className="svg-text">
      <text x="8" y="38" fontSize="12" fontWeight="700" fill="var(--ink-2)" fontFamily="JetBrains Mono, monospace">TCK</text>
      <text x="8" y="88" fontSize="12" fontWeight="700" fill="var(--amber)" fontFamily="JetBrains Mono, monospace">TMS</text>
      <path d={tck} fill="none" stroke="var(--ink-2)" strokeWidth="1.6" />
      {h.length > 0 && <path d={tms} fill="none" stroke="var(--amber)" strokeWidth="2" />}
      {h.map((b, i) => <text key={i} x={70 + i * step + step / 2} y={110} textAnchor="middle" fontSize="10" fill="var(--ink-3)" fontFamily="JetBrains Mono, monospace">{b}</text>)}
    </svg>
  );
}

/* ---------------- wiring ---------------- */
function Wiring({ mode }) {
  if (mode === 's3') {
    return (
      <svg viewBox="0 0 700 220" className="svg-text">
        <rect x="20" y="70" width="120" height="70" rx="8" fill="var(--paper)" stroke="var(--line-2)" />
        <text x="80" y="102" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--ink)">电脑</text>
        <text x="80" y="122" textAnchor="middle" fontSize="11" fill="var(--ink-3)">OpenOCD</text>
        <path d="M140 105 H270" stroke="var(--blue)" strokeWidth="3" />
        <text x="205" y="96" textAnchor="middle" fontSize="11.5" fill="var(--blue)" fontFamily="JetBrains Mono, monospace">USB D− / D+</text>
        <text x="205" y="126" textAnchor="middle" fontSize="10.5" fill="var(--ink-3)">GPIO19 / GPIO20</text>
        <rect x="270" y="20" width="410" height="180" rx="12" fill="var(--chip-fill)" stroke="var(--chip-line)" />
        <text x="290" y="44" fontSize="14" fontWeight="700" fill="var(--ink)">ESP32-S3 / C3</text>
        {[['USB-Serial-JTAG', 290, 'var(--blue)'], ['JTAG 调试模块', 440, 'var(--purple)'], ['CPU', 590, 'var(--teal)']].map(([t, x, c], i) => (
          <g key={t}>
            <rect x={x} y="78" width={i === 2 ? 70 : 120} height="54" rx="7" fill="var(--paper)" stroke={c} strokeWidth="1.8" />
            <text x={x + (i === 2 ? 35 : 60)} y="110" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={c}>{t}</text>
          </g>
        ))}
        <path d="M410 105 H440 M560 105 H590" stroke="var(--ink-2)" strokeWidth="2" />
        <text x="475" y="170" textAnchor="middle" fontSize="11.5" fill="var(--ink-3)">一根 USB 线 = 串口 + JTAG，不需要外接调试器</text>
      </svg>
    );
  }
  const lines = [['TCK', 'GPIO13', 'MTCK'], ['TMS', 'GPIO14', 'MTMS'], ['TDI', 'GPIO12', 'MTDI'], ['TDO', 'GPIO15', 'MTDO'], ['GND', 'GND', '']];
  const cols = ['var(--blue)', 'var(--amber)', 'var(--teal)', 'var(--purple)', 'var(--ink-3)'];
  return (
    <svg viewBox="0 0 700 230" className="svg-text">
      <rect x="20" y="20" width="170" height="190" rx="10" fill="var(--ext-fill)" stroke="var(--ext-line)" />
      <text x="105" y="46" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--ink)">ESP-Prog</text>
      <text x="105" y="64" textAnchor="middle" fontSize="11" fill="var(--ink-3)">FT2232H · JTAG 口</text>
      <rect x="490" y="20" width="190" height="190" rx="10" fill="var(--chip-fill)" stroke="var(--chip-line)" />
      <text x="585" y="46" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--ink)">ESP32</text>
      {lines.map(([a, b, alias], i) => {
        const y = 84 + i * 28;
        return (
          <g key={a}>
            <text x="176" y={y + 4} textAnchor="end" fontSize="12" fontWeight="700" fill={cols[i]} fontFamily="JetBrains Mono, monospace">{a}</text>
            <path d={`M190 ${y} H490`} stroke={cols[i]} strokeWidth="2.4" />
            <circle cx="190" cy={y} r="3.5" fill={cols[i]} /><circle cx="490" cy={y} r="3.5" fill={cols[i]} />
            <text x="504" y={y + 4} fontSize="12" fontWeight="700" fill="var(--ink)" fontFamily="JetBrains Mono, monospace">{b}</text>
            {alias && <text x="572" y={y + 4} fontSize="11" fill="var(--ink-3)" fontFamily="JetBrains Mono, monospace">{alias}</text>}
          </g>
        );
      })}
      <text x="340" y="222" textAnchor="middle" fontSize="11" fill="var(--amber)">注意：GPIO12 / GPIO15 同时是 strapping 引脚</text>
    </svg>
  );
}

const CMP = [
  { k: '1', item: '靠谁写 Flash', serial: 'ROM 里的下载程序（软件）', jtag: '调试模块直接接管总线（硬件）' },
  { k: '2', item: '需要切换启动模式', serial: '需要：GPIO0 拉低再复位', jtag: '不需要' },
  { k: '3', item: '连接线', serial: 'TX / RX（+ DTR / RTS）', jtag: 'TCK / TMS / TDI / TDO' },
  { k: '4', item: '能否打断点、单步', serial: '不能', jtag: '能（硬件断点、观察点）' },
  { k: '5', item: '程序跑飞后能否连上', serial: '能：ROM 永远可用', jtag: '通常能，但引脚被改作他用时会失败' },
  { k: '6', item: '速度', serial: '921600 波特 + 压缩', jtag: '取决于 TCK 频率（几 MHz 到 20MHz）' },
];

export default function Jtag() {
  const [state, setState] = useState('TLR');
  const [hist, setHist] = useState([]);
  const [lastEdge, setLastEdge] = useState(null);
  const [queue, setQueue] = useState([]);
  const [wmode, setWmode] = useState('prog');

  const clock = (tms) => {
    setLastEdge(`${state}${tms}`);
    setState(next(state, tms));
    setHist((h) => [...h, tms].slice(-40));
  };
  useEffect(() => {
    if (!queue.length) return undefined;
    const t = setTimeout(() => { clock(queue[0]); setQueue(queue.slice(1)); }, 550);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queue, state]);

  const pick = (target) => { if (target !== state) setQueue(pathTo(state, target)); };

  return (
    <div className="page">
      <PageHead kicker="07 · 调试" title="JTAG 调试" desc="JTAG 的核心是一个 16 状态的 TAP 状态机：每个 TCK 上升沿，根据 TMS 的电平跳到下一个状态。" />
      <Row gutter={[14, 14]}>
        <Col xs={24} xl={15}>
          <Card size="small" title="TAP 状态机 · 点击任意状态自动走过去"
            extra={(
              <Space size={6}>
                <Button onClick={() => clock(0)} disabled={queue.length > 0} style={{ borderColor: 'var(--blue)', color: 'var(--blue)' }}>TMS = 0</Button>
                <Button onClick={() => clock(1)} disabled={queue.length > 0} style={{ borderColor: 'var(--amber)', color: 'var(--amber)' }}>TMS = 1</Button>
                <Button icon={<ReloadOutlined />} onClick={() => setQueue([1, 1, 1, 1, 1])} disabled={queue.length > 0}>5×TMS=1</Button>
              </Space>
            )}>
            <div className="svg-wrap"><TapSvg state={state} onPick={pick} lastEdge={lastEdge} /></div>
            <div className="svg-wrap" style={{ borderTop: '1px solid var(--line)', paddingTop: 6 }}><Wave hist={hist} /></div>
          </Card>
        </Col>
        <Col xs={24} xl={9}>
          <Card size="small" title={<Space>当前状态 <Tag color="blue" style={{ fontFamily: 'JetBrains Mono, monospace' }}>{T[state][0]}</Tag></Space>}>
            <Typography.Paragraph style={{ fontSize: 14.5 }}>{DESC[state]}</Typography.Paragraph>
            <Space direction="vertical" size={4} style={{ fontSize: 13 }}>
              <span><Tag color="blue">TMS=0</Tag>→ {T[next(state, 0)][0]}</span>
              <span><Tag color="orange">TMS=1</Tag>→ {T[next(state, 1)][0]}</span>
            </Space>
            {queue.length > 0 && <Typography.Paragraph type="secondary" style={{ marginTop: 10, marginBottom: 0 }}>正在发送 TMS 序列：<code>{queue.join(' ')}</code></Typography.Paragraph>}
          </Card>
        </Col>
        <Col xs={24} xl={10}>
          <Card size="small" title="接线" extra={<Segmented size="small" value={wmode} onChange={setWmode} options={[{ value: 'prog', label: 'ESP32 + ESP-Prog' }, { value: 's3', label: 'S3/C3 内置' }]} />}>
            <div className="svg-wrap"><Wiring mode={wmode} /></div>
          </Card>
        </Col>
        <Col xs={24} xl={14}>
          <Card size="small" title="串口烧录 vs JTAG">
            <Table size="small" pagination={false} dataSource={CMP} rowKey="k" columns={[
              { title: '', dataIndex: 'item', width: 180, render: (t) => <b>{t}</b> },
              { title: <Tag color="orange">串口下载</Tag>, dataIndex: 'serial' },
              { title: <Tag color="purple">JTAG</Tag>, dataIndex: 'jtag' },
            ]} />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
