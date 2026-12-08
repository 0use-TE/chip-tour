import React, { useState } from 'react';
import { MessageOutlined } from '@ant-design/icons';
import { PERIPHS } from '../data/visual.js';

const INK = 'var(--ink)';
const MUTE = 'var(--ink-3)';
const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' };

/* ---------- 外设小图标（24×24） ---------- */
function PIcon({ id }) {
  switch (id) {
    case 'led': return <g><path d="M8 13a4 4 0 1 1 8 0v4H8z" {...S} /><path d="M10 17v4M14 17v4M12 3v2M5 6l1.4 1.4M19 6l-1.4 1.4" {...S} /></g>;
    case 'btn': return <g><rect x="3" y="12" width="18" height="7" rx="1.5" {...S} /><rect x="8" y="7" width="8" height="5" rx="1.5" {...S} /></g>;
    case 'servo': return <g><rect x="3" y="9" width="14" height="10" rx="1.5" {...S} /><circle cx="13" cy="9" r="2.4" {...S} /><path d="M13 9l8-4" {...S} /></g>;
    case 'pot': return <g><circle cx="12" cy="13" r="7" {...S} /><path d="M12 13l4-4" {...S} /><path d="M7 21h10" {...S} /></g>;
    case 'oled': return <g><rect x="3" y="5" width="18" height="13" rx="1.5" {...S} /><path d="M6 9h8M6 12h5" {...S} /><path d="M8 21h8" {...S} /></g>;
    case 'sd': return <g><path d="M6 3h9l4 4v14H6z" {...S} /><path d="M9 3v4M12 3v4M15 3v4" {...S} /></g>;
    case 'gps': return <g><path d="M12 21s-6-6-6-11a6 6 0 0 1 12 0c0 5-6 11-6 11z" {...S} /><circle cx="12" cy="10" r="2.2" {...S} /></g>;
    case 'phone': return <g><rect x="7" y="3" width="10" height="18" rx="2" {...S} /><path d="M11 18h2" {...S} /></g>;
    default: return null;
  }
}

/* ---------- 每种接口的示意图（360×150） ---------- */
function Chip({ x, y, w = 70, h = 46, label = 'ESP32' }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="6" fill="#2b2823" />
      <text x={x + w / 2} y={y + h / 2 + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill="#f6f1e6">{label}</text>
    </g>
  );
}
function Dev({ x, y, w = 74, h = 40, label, sub }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="6" fill="var(--paper-hi)" stroke={INK} strokeWidth="1.4" />
      <text x={x + w / 2} y={y + (sub ? 17 : h / 2 + 4)} textAnchor="middle" fontSize="12" fontWeight="600" fill={INK}>{label}</text>
      {sub && <text x={x + w / 2} y={y + 31} textAnchor="middle" fontSize="10.5" fill={MUTE} className="svg-mono">{sub}</text>}
    </g>
  );
}
function Dot({ path, dur = 2, color, begin = 0, r = 4 }) {
  return (
    <circle r={r} fill={color}>
      <animateMotion dur={`${dur}s`} repeatCount="indefinite" begin={`${begin}s`} path={path} />
    </circle>
  );
}

function MiniFig({ kind, color, chip }) {
  const c = color;
  let body = null;
  if (kind === 'out') {
    const wave = 'M60 40 H110 V100 H160 V40 H210 V100 H260 V40 H310 V100 H340';
    body = (
      <>
        <text x="28" y="44" fontSize="11" fill={MUTE}>3.3V</text>
        <text x="34" y="104" fontSize="11" fill={MUTE}>0V</text>
        <path d={wave} fill="none" stroke={c} strokeWidth="2.5" />
        <line y1="28" y2="112" stroke={INK} strokeWidth="1" strokeDasharray="3 3">
          <animate attributeName="x1" values="60;340" dur="5.6s" repeatCount="indefinite" />
          <animate attributeName="x2" values="60;340" dur="5.6s" repeatCount="indefinite" />
        </line>
        <text x="85" y="132" textAnchor="middle" fontSize="11" fill={c}>灯亮</text>
        <text x="135" y="132" textAnchor="middle" fontSize="11" fill={MUTE}>灯灭</text>
      </>
    );
  } else if (kind === 'in') {
    body = (
      <>
        <text x="28" y="44" fontSize="11" fill={MUTE}>高</text>
        <text x="28" y="104" fontSize="11" fill={MUTE}>低</text>
        <path d="M60 40 H150 V100 H230 V40 H340" fill="none" stroke={c} strokeWidth="2.5" />
        <text x="105" y="30" textAnchor="middle" fontSize="11" fill={MUTE}>没按 → 读到 1</text>
        <text x="190" y="124" textAnchor="middle" fontSize="11" fill={c} fontWeight="600">按下 → 读到 0</text>
        <text x="285" y="30" textAnchor="middle" fontSize="11" fill={MUTE}>松开 → 1</text>
      </>
    );
  } else if (kind === 'pwm') {
    const row = (y, duty) => {
      let d = `M50 ${y + 22}`;
      for (let i = 0; i < 5; i += 1) { const x = 50 + i * 50; d += ` V${y} H${x + 50 * duty} V${y + 22} H${x + 50}`; }
      return d;
    };
    body = [0.2, 0.5, 0.85].map((duty, i) => (
      <g key={duty}>
        <path d={row(14 + i * 44, duty)} fill="none" stroke={c} strokeWidth="2" />
        <text x="20" y={30 + i * 44} fontSize="11" fill={MUTE}>{Math.round(duty * 100)}%</text>
        <circle cx="330" cy={25 + i * 44} r="12" fill={c} opacity={0.12 + duty * 0.88} />
        <circle cx="330" cy={25 + i * 44} r="12" fill="none" stroke={INK} strokeWidth="1.2" />
      </g>
    ));
  } else if (kind === 'adc') {
    body = (
      <>
        <g transform="translate(40 75)">
          <circle r="22" fill="var(--paper-hi)" stroke={INK} strokeWidth="1.6" />
          <line x1="0" y1="0" x2="0" y2="-16" stroke={c} strokeWidth="3" strokeLinecap="round">
            <animateTransform attributeName="transform" type="rotate" values="-130;130;-130" dur="4s" repeatCount="indefinite" />
          </line>
          <text y="40" textAnchor="middle" fontSize="11" fill={MUTE}>旋钮</text>
        </g>
        <path d="M90 120 C150 120 170 30 230 30 S300 120 340 120" fill="none" stroke={c} strokeWidth="2.5" />
        {[[90, 120, '0'], [160, 75, '2048'], [230, 30, '4095'], [300, 92, '1500']].map(([x, y, t]) => (
          <g key={t}><circle cx={x} cy={y} r="4" fill={c} /><text x={x} y={y - 9} textAnchor="middle" fontSize="11" fill={INK} className="svg-mono">{t}</text></g>
        ))}
        <text x="215" y="145" textAnchor="middle" fontSize="11" fill={MUTE}>电压慢慢变 → 读到的数字跟着变</text>
      </>
    );
  } else if (kind === 'i2c') {
    body = (
      <>
        <Chip label={chip} x={10} y={40} />
        <path d="M80 54 H345" stroke={c} strokeWidth="2.2" /><text x="88" y="48" fontSize="10.5" fill={c} className="svg-mono">SDA</text>
        <path d="M80 74 H345" stroke={INK} strokeWidth="1.6" /><text x="88" y="90" fontSize="10.5" fill={MUTE} className="svg-mono">SCL</text>
        {[[150, 'OLED 屏', '0x3C'], [262, '温湿度', '0x76']].map(([x, l, a]) => (
          <g key={a}>
            <path d={`M${x + 25} 54 V100 M${x + 45} 74 V100`} stroke={INK} strokeWidth="1.2" />
            <circle cx={x + 25} cy="54" r="3" fill={c} /><circle cx={x + 45} cy="74" r="3" fill={INK} />
            <Dev x={x} y={100} w={72} label={l} sub={a} />
          </g>
        ))}
        <Dot path="M80 54 H345" color={c} dur={2.2} />
        <text x="250" y="24" textAnchor="middle" fontSize="11" fill={MUTE}>两根线，挂多个设备，靠"门牌号"区分</text>
      </>
    );
  } else if (kind === 'spi') {
    const L = [['SCK', 36], ['MOSI', 60], ['MISO', 84], ['CS', 108]];
    body = (
      <>
        <Chip label={chip} x={10} y={36} h={84} />
        <Dev x={262} y={36} w={88} h={84} label="SD 卡" />
        {L.map(([n, y]) => (
          <g key={n}>
            <path d={`M80 ${y} H262`} stroke={n === 'CS' ? c : INK} strokeWidth={n === 'CS' ? 2.4 : 1.5} />
            <text x="171" y={y - 4} textAnchor="middle" fontSize="10.5" fill={n === 'CS' ? c : MUTE} className="svg-mono">{n}</text>
          </g>
        ))}
        <Dot path="M80 60 H262" color={c} dur={1.1} />
        <Dot path="M262 84 H80" color={c} dur={1.1} begin={0.5} />
        <text x="180" y="140" textAnchor="middle" fontSize="11" fill={MUTE}>一根发、一根收、一根打拍子、一根点名</text>
      </>
    );
  } else if (kind === 'uart') {
    body = (
      <>
        <Chip label={chip} x={20} y={44} w={80} h={60} />
        <Dev x={260} y={44} w={80} h={60} label="GPS" />
        <text x="108" y="62" fontSize="10.5" fill={c} className="svg-mono">TX</text>
        <text x="108" y="96" fontSize="10.5" fill={MUTE} className="svg-mono">RX</text>
        <text x="252" y="62" textAnchor="end" fontSize="10.5" fill={MUTE} className="svg-mono">TX</text>
        <text x="252" y="96" textAnchor="end" fontSize="10.5" fill={c} className="svg-mono">RX</text>
        <path d="M100 58 C180 58 180 92 260 92" fill="none" stroke={c} strokeWidth="2.2" />
        <path d="M260 58 C180 58 180 92 100 92" fill="none" stroke={INK} strokeWidth="1.6" />
        <Dot path="M100 58 C180 58 180 92 260 92" color={c} dur={1.8} />
        <Dot path="M260 58 C180 58 180 92 100 92" color={INK} dur={1.8} begin={0.9} r={3.5} />
        <text x="180" y="134" textAnchor="middle" fontSize="11" fill={MUTE}>交叉接：我的 TX → 你的 RX</text>
      </>
    );
  } else if (kind === 'wifi') {
    body = (
      <>
        <Chip label={chip} x={20} y={50} />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${100 + i * 16} ${50 - i * 6} q14 25 0 50`} fill="none" stroke={c} strokeWidth="2" opacity={1 - i * 0.25}>
            <animate attributeName="opacity" values="0.15;1;0.15" dur="1.6s" begin={`${i * 0.25}s`} repeatCount="indefinite" />
          </path>
        ))}
        <g transform="translate(220 22)"><rect width="40" height="70" rx="7" fill="var(--paper-hi)" stroke={INK} strokeWidth="1.5" /><path d="M16 62h8" stroke={INK} strokeWidth="1.5" /><text x="20" y="90" textAnchor="middle" fontSize="11" fill={MUTE}>手机</text></g>
        <g transform="translate(284 48)"><rect width="60" height="24" rx="4" fill="var(--paper-hi)" stroke={INK} strokeWidth="1.5" /><path d="M14 0v-14M46 0v-14" stroke={INK} strokeWidth="1.5" /><text x="30" y="44" textAnchor="middle" fontSize="11" fill={MUTE}>路由器</text></g>
      </>
    );
  }
  return <svg viewBox="0 0 360 150" className="mini-svg" role="img">{body}</svg>;
}

/* ---------- 星形连接图 ---------- */
const W = 640, H = 470, CX = 320, CY = 235;
const POS = PERIPHS.map((_, i) => {
  const a = (-90 + i * 45) * (Math.PI / 180);
  return [CX + Math.cos(a) * 240, CY + Math.sin(a) * 180];
});

export default function Peripherals({ chip = 'ESP32', over = {} }) {
  const [sel, setSel] = useState('oled');
  const p = { ...PERIPHS.find((x) => x.id === sel), ...(over[sel] || {}) };

  return (
    <div className="periph">
      <div className="periph-hub frost">
        <svg viewBox={`0 0 ${W} ${H}`} className="hub-svg" role="img" aria-label={`${chip} 能连接的外设`}>
          {PERIPHS.map((x, i) => {
            const [px, py] = POS[i];
            const on = x.id === sel;
            const na = over[x.id]?.na;
            const mx = (CX + px) / 2, my = (CY + py) / 2;
            return (
              <g key={x.id} style={{ color: x.color }}>
                <line x1={CX} y1={CY} x2={px} y2={py} stroke={on ? x.color : 'var(--rule)'} strokeWidth={on ? 3 : 1.6} strokeDasharray={x.id === 'phone' || na ? '4 6' : undefined} className={on && !na ? 'dash-run' : ''} />
                <g transform={`translate(${mx} ${my})`}>
                  <rect x="-44" y="-11" width="88" height="22" rx="11" fill={on ? x.color : 'var(--paper-hi)'} stroke={on ? x.color : 'var(--rule)'} />
                  <text y="4" textAnchor="middle" fontSize="11.5" fontWeight="600" fill={on ? '#fff' : x.color}>{na ? '不支持' : x.iface}</text>
                </g>
              </g>
            );
          })}
          <g>
            <rect x={CX - 70} y={CY - 44} width="140" height="88" rx="12" fill="#2b2823" />
            <rect x={CX - 58} y={CY - 32} width="116" height="64" rx="6" fill="none" stroke="rgba(255,255,255,.2)" />
            <text x={CX} y={CY + 7} textAnchor="middle" fontSize="20" fontWeight="700" fill="#f6f1e6">{chip}</text>
          </g>
          {PERIPHS.map((x, i) => {
            const [px, py] = POS[i];
            const on = x.id === sel;
            const na = over[x.id]?.na;
            return (
              <g key={x.id} className="hub-node" opacity={na && !on ? 0.5 : 1} transform={`translate(${px} ${py})`} onClick={() => setSel(x.id)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSel(x.id)} tabIndex={0} role="button" aria-pressed={on} aria-label={x.name}>
                <rect x="-76" y="-30" width="152" height="60" rx="12" fill={on ? 'var(--paper-hi)' : 'var(--paper)'} stroke={on ? x.color : 'var(--rule)'} strokeWidth={on ? 2.6 : 1.2} />
                <g transform="translate(-64 -12)" style={{ color: on ? x.color : 'var(--ink-2)' }}><PIcon id={x.id} /></g>
                <text x="-36" y="5" fontSize="12.5" fontWeight="600" fill={INK}>{x.name}</text>
              </g>
            );
          })}
        </svg>
        <div className="hub-hint">点任意一个外设，看看它是怎么"说话"的</div>
      </div>

      <div className="periph-detail frost" key={p.id} style={{ '--pc': p.color }}>
        <div className="pd-tag">{p.iface}</div>
        <h3>{p.name}</h3>
        {p.na ? (
          <p className="pd-how pd-na">{p.na}</p>
        ) : (
          <>
            <p className="pd-how">{p.how}</p>
            <div className="pd-fig"><MiniFig kind={p.fig} color={p.color} chip={chip} /></div>
            <dl className="pd-list">
              <dt>怎么接</dt><dd>{p.wires}</dd>
              <dt>推荐引脚</dt><dd>{p.pins}</dd>
            </dl>
            <div className="pd-ai"><MessageOutlined /><span>跟 AI 这么说：<q>{p.ai}</q></span></div>
          </>
        )}
      </div>
    </div>
  );
}
