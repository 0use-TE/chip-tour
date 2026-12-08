import React from 'react';

const INK = 'var(--ink)';
const MUTE = 'var(--ink-3)';
const OK = 'var(--ok)';
const BAD = 'var(--bad)';

function Box({ x, y, w, h, label, dark, sub }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="6" fill={dark ? '#2b2823' : 'var(--paper-hi)'} stroke={dark ? 'none' : INK} strokeWidth="1.4" />
      <text x={x + w / 2} y={y + h / 2 + (sub ? -2 : 4)} textAnchor="middle" fontSize="12" fontWeight="600" fill={dark ? '#f6f1e6' : INK}>{label}</text>
      {sub && <text x={x + w / 2} y={y + h / 2 + 13} textAnchor="middle" fontSize="10" fill={dark ? '#b9b1a0' : MUTE}>{sub}</text>}
    </g>
  );
}
const Mark = ({ x, y, ok }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r="11" fill={ok ? OK : BAD} />
    <path d={ok ? 'M-5 0l3.5 3.5L5-4' : 'M-4.5-4.5l9 9M4.5-4.5l-9 9'} stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" />
  </g>
);

function Level() {
  return (
    <svg viewBox="0 0 300 150">
      <Box x={10} y={14} w={70} h={40} label="5V 模块" />
      <path d="M80 34 H210" stroke={BAD} strokeWidth="2.4" /><text x="145" y="27" textAnchor="middle" fontSize="11" fill={BAD}>5V 信号</text>
      <Box x={210} y={14} w={80} h={40} label="ESP32" dark />
      <Mark x={145} y={46} />
      <Box x={10} y={92} w={70} h={40} label="5V 模块" />
      <path d="M80 112 H112 M178 112 H210" stroke={OK} strokeWidth="2.4" />
      <Box x={112} y={96} w={66} h={32} label="电平转换" />
      <Box x={210} y={92} w={80} h={40} label="ESP32" dark />
      <Mark x={145} y={142} ok />
    </svg>
  );
}

function Power() {
  return (
    <svg viewBox="0 0 300 150">
      <Box x={10} y={14} w={80} h={44} label="ESP32" dark sub="USB 供电" />
      <Box x={200} y={14} w={90} h={44} label="舵机 / 电机" />
      <Box x={200} y={96} w={90} h={40} label="电池 5~6V" />
      <path d="M90 30 H200" stroke={INK} strokeWidth="1.8" /><text x="145" y="24" textAnchor="middle" fontSize="11" fill={MUTE}>信号</text>
      <path d="M245 96 V58" stroke={BAD} strokeWidth="2.2" /><text x="252" y="82" fontSize="11" fill={BAD}>电</text>
      <path d="M50 58 V126 H200" fill="none" stroke={OK} strokeWidth="2.4" strokeDasharray="6 4" />
      <text x="120" y="120" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={OK}>GND 连在一起（共地）</text>
    </svg>
  );
}

function Pins({ onPins }) {
  const C = ['#2c7a4b', '#2c7a4b', '#d9822b', '#2c7a4b', '#b24a2c', '#b24a2c', '#7a4fb3', '#2c7a4b', '#d9822b', '#2c7a4b'];
  return (
    <svg viewBox="0 0 300 150" onClick={onPins} style={{ cursor: 'pointer' }}>
      <rect x="10" y="40" width="280" height="56" rx="8" fill="#2b2823" />
      {C.map((c, i) => <circle key={i} cx={30 + i * 27} cy="68" r="9" fill={c} />)}
      {[['放心用', '#2c7a4b', 20], ['启动相关', '#d9822b', 90], ['不能用', '#b24a2c', 172], ['只能输入', '#7a4fb3', 232]].map(([t, c, x]) => (
        <g key={t}><circle cx={x} cy="122" r="5" fill={c} /><text x={x + 9} y="126" fontSize="11" fill={INK}>{t}</text></g>
      ))}
      <text x="150" y="26" textAnchor="middle" fontSize="11.5" fill="var(--accent)" fontWeight="600">点这里看完整的引脚地图 →</text>
    </svg>
  );
}

function Wifi() {
  const router = (x, label, ok) => (
    <g transform={`translate(${x} 0)`}>
      {[0, 1, 2].map((i) => <path key={i} d={`M${40 - 12 - i * 9} ${44 - i * 7} a${14 + i * 9} ${14 + i * 9} 0 0 1 ${2 * (12 + i * 9)} 0`} fill="none" stroke={ok ? OK : 'var(--rule)'} strokeWidth="2" />)}
      <rect x="10" y="52" width="60" height="26" rx="4" fill="var(--paper-hi)" stroke={INK} strokeWidth="1.4" />
      <text x="40" y="70" textAnchor="middle" fontSize="12" fontWeight="700" fill={INK}>{label}</text>
      <Mark x={40} y={104} ok={ok} />
    </g>
  );
  return (
    <svg viewBox="0 0 300 150">
      {router(40, '2.4 GHz', true)}
      {router(180, '5 GHz', false)}
      <text x="150" y="144" textAnchor="middle" fontSize="11" fill={MUTE}>路由器名字带 5G 的那个，ESP32 连不上</text>
    </svg>
  );
}

export default function Cautions({ onPins }) {
  const cards = [
    { t: '引脚只认 3.3V', d: '5V 的信号直接接上去可能烧坏引脚。中间加一个电平转换模块。', fig: <Level /> },
    { t: '电机、舵机单独供电', d: '它们启动时电流很大，会把板子拖到重启。用电池单独供电，GND 接在一起。', fig: <Power /> },
    { t: '有些引脚别乱用', d: '有的接着 Flash，有的影响启动，有的只能输入。接线前查一下。', fig: <Pins onPins={onPins} /> },
    { t: '只支持 2.4GHz Wi-Fi', d: '连不上网时，先看看是不是连成了 5G 的那个 Wi-Fi。', fig: <Wifi /> },
  ];
  return (
    <div className="caution-grid">
      {cards.map((c) => (
        <div key={c.t} className="caution">
          <div className="c-fig">{c.fig}</div>
          <h4>{c.t}</h4>
          <p>{c.d}</p>
        </div>
      ))}
    </div>
  );
}
