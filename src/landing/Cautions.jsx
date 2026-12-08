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

function Swd() {
  return (
    <svg viewBox="0 0 300 150">
      <Box x={10} y={50} w={74} h={48} label="ST-Link" sub="下载器" />
      <Box x={200} y={44} w={90} h={60} label="芯片" dark sub="SWDIO · SWCLK" />
      <path d="M84 64 H200 M84 84 H200" stroke={BAD} strokeWidth="2.2" strokeDasharray="5 4" />
      <Mark x={142} y={74} />
      <text x="142" y="34" textAnchor="middle" fontSize="11" fill={BAD}>代码把这两个脚改成了普通 IO</text>
      <text x="150" y="130" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={OK}>解决：按住 RESET 再点下载，看到开始写入就松手</text>
    </svg>
  );
}

function Usb() {
  return (
    <svg viewBox="0 0 300 150">
      <Box x={10} y={14} w={70} h={40} label="电脑 USB" />
      <path d="M80 34 H200" stroke={BAD} strokeWidth="2.4" /><Mark x={140} y={34} />
      <text x="140" y="60" textAnchor="middle" fontSize="11" fill={MUTE}>只能供电，传不了程序</text>
      <Box x={200} y={14} w={90} h={40} label="蓝色小板" dark />
      <Box x={10} y={92} w={70} h={40} label="ST-Link" />
      <path d="M80 112 H200" stroke={OK} strokeWidth="2.4" /><Mark x={140} y={112} ok />
      <text x="140" y="140" textAnchor="middle" fontSize="11" fill={MUTE}>接板子一头的 4 针 SWD 口</text>
      <Box x={200} y={92} w={90} h={40} label="蓝色小板" dark />
    </svg>
  );
}

function Fake() {
  return (
    <svg viewBox="0 0 300 150">
      {[[30, 'STM32F103', OK], [170, 'CKS32F103', 'var(--k-ctl)']].map(([x, l, c]) => (
        <g key={l}>
          <rect x={x} y="24" width="100" height="72" rx="6" fill="#2b2823" />
          {[0, 1, 2, 3, 4, 5].map((k) => <rect key={k} x={x + 8 + k * 15} y="16" width="6" height="8" fill="#b9b1a0" />)}
          {[0, 1, 2, 3, 4, 5].map((k) => <rect key={k} x={x + 8 + k * 15} y="96" width="6" height="8" fill="#b9b1a0" />)}
          <text x={x + 50} y="64" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#f6f1e6">{l}</text>
          <text x={x + 50} y="128" textAnchor="middle" fontSize="11" fill={c}>{x < 100 ? '原装' : '兼容 / 打磨'}</text>
        </g>
      ))}
      <text x="150" y="64" textAnchor="middle" fontSize="22" fill={MUTE}>≠</text>
    </svg>
  );
}

function Ft() {
  return (
    <svg viewBox="0 0 300 150">
      <Box x={10} y={14} w={70} h={40} label="5V 模块" />
      <path d="M80 34 H200" stroke={OK} strokeWidth="2.4" /><Mark x={140} y={34} ok />
      <Box x={200} y={14} w={90} h={40} label="FT 引脚" dark sub="PB6~PB15 等" />
      <Box x={10} y={92} w={70} h={40} label="5V 模块" />
      <path d="M80 112 H200" stroke={BAD} strokeWidth="2.4" /><Mark x={140} y={112} />
      <Box x={200} y={92} w={90} h={40} label="模拟输入脚" dark sub="PA0~PA7" />
    </svg>
  );
}

function Vcc() {
  return (
    <svg viewBox="0 0 300 150">
      <Box x={10} y={50} w={64} h={46} label="5V 供电" />
      <path d="M74 73 H110" stroke={INK} strokeWidth="1.8" />
      <Box x={110} y={44} w={80} h={58} label="PY32" dark sub="引脚也是 5V" />
      <path d="M190 73 H226" stroke={BAD} strokeWidth="2.4" /><Mark x={208} y={96} />
      <Box x={226} y={50} w={64} h={46} label="3.3V 模块" />
      <text x="150" y="30" textAnchor="middle" fontSize="11.5" fill={MUTE}>引脚输出的电压 = 你给芯片供的电压</text>
      <text x="150" y="134" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={OK}>接 3.3V 模块时，芯片也用 3.3V 供电</text>
    </svg>
  );
}

function Small() {
  const bar = (y, label, w, txt, c) => (
    <g>
      <text x="10" y={y + 14} fontSize="12" fontWeight="600" fill={INK}>{label}</text>
      <rect x="80" y={y} width="210" height="20" rx="4" fill="var(--paper-lo)" />
      <rect x="80" y={y} width={w} height="20" rx="4" fill={c} />
      <text x={86 + w} y={y + 14} fontSize="11" fill={MUTE}>{txt}</text>
    </g>
  );
  return (
    <svg viewBox="0 0 300 150">
      <text x="10" y="20" fontSize="11.5" fill={MUTE}>能放多少程序（Flash）</text>
      {bar(32, 'ESP32', 210, '', 'var(--k-dig)')}
      <text x="250" y="46" fontSize="11" fill="#fff" fontWeight="700">4 MB</text>
      {bar(62, 'STM32', 14, '64 KB', 'var(--k-dig)')}
      {bar(92, 'PY32', 4, '20 KB', BAD)}
      <text x="150" y="140" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={BAD}>printf 浮点、大字库，一用就装不下</text>
    </svg>
  );
}

function Docs() {
  return (
    <svg viewBox="0 0 300 150">
      <g transform="translate(20 22)">
        <rect width="80" height="100" rx="4" fill="var(--paper-hi)" stroke={INK} strokeWidth="1.4" />
        {[0, 1, 2, 3, 4, 5].map((k) => <path key={k} d={`M12 ${18 + k * 13} H${k % 2 ? 56 : 68}`} stroke={MUTE} strokeWidth="2" />)}
        <text x="40" y="118" textAnchor="middle" fontSize="11" fill={MUTE}>官方例程 / 手册</text>
      </g>
      <path d="M112 72 H170" stroke={OK} strokeWidth="2.4" markerEnd="url(#cau-arr)" />
      <text x="141" y="62" textAnchor="middle" fontSize="11" fill={OK}>一起发给</text>
      <defs><marker id="cau-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill={OK} /></marker></defs>
      <g transform="translate(180 40)">
        <rect width="100" height="64" rx="14" fill="var(--accent)" />
        <text x="50" y="38" textAnchor="middle" fontSize="16" fontWeight="700" fill="#fff">AI</text>
        <path d="M24 64 l-8 14 l22 -14" fill="var(--accent)" />
      </g>
    </svg>
  );
}

const FIGS = { level: Level, power: Power, pins: Pins, wifi: Wifi, swd: Swd, usb: Usb, fake: Fake, ft: Ft, vcc: Vcc, small: Small, docs: Docs };

export default function Cautions({ items, onPins }) {
  return (
    <div className="caution-grid">
      {items.map((c) => {
        const Fig = FIGS[c.fig];
        return (
          <div key={c.t} className="caution">
            <div className="c-fig">{Fig && <Fig onPins={onPins} />}</div>
            <h4>{c.t}</h4>
            <p>{c.d}</p>
          </div>
        );
      })}
    </div>
  );
}
