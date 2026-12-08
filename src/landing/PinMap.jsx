import React, { useState } from 'react';
import { PIN_CATS, PIN_ROWS, pinCat, pinNote } from '../data/visual.js';

const X0 = 100, X1 = 900, N = 19, PITCH = (X1 - X0) / (N - 1);
const ROWS = [
  { key: 'top', y: 104, labelY: 74, pins: PIN_ROWS.top },
  { key: 'bottom', y: 256, labelY: 296, pins: PIN_ROWS.bottom },
];

export default function PinMap() {
  const [sel, setSel] = useState({ row: 'top', i: 13 }); // 默认选 GPIO 0
  const [hl, setHl] = useState(null);
  const cur = (sel.row === 'top' ? PIN_ROWS.top : PIN_ROWS.bottom)[sel.i];
  const cat = PIN_CATS[pinCat(cur)];
  const counts = {};
  for (const r of ROWS) for (const p of r.pins) counts[pinCat(p)] = (counts[pinCat(p)] || 0) + 1;

  return (
    <div className="pinmap frost">
      <div className="pm-legend">
        {Object.entries(PIN_CATS).map(([k, c]) => (
          <button key={k} type="button" className={hl === k ? 'on' : ''} onClick={() => setHl(hl === k ? null : k)} style={{ '--c': c.color }}>
            <i />{c.label}<span>{counts[k] || 0}</span>
          </button>
        ))}
      </div>
      <svg viewBox="0 0 1000 330" className="pm-svg" role="img" aria-label="ESP32 开发板引脚地图">
        <rect x="50" y="88" width="910" height="184" rx="10" fill="#2b2823" />
        {/* 模组 + 天线 */}
        <rect x="58" y="126" width="300" height="108" rx="6" fill="#c9cdd0" />
        <path d="M66 140 h28 v14 h-20 v14 h20 v14 h-20 v14 h20 v14 h-28" fill="none" stroke="#d6ad5a" strokeWidth="3" />
        <text x="230" y="176" textAnchor="middle" fontSize="15" fontWeight="700" fill="#4a4f55">ESP32 模组</text>
        <text x="230" y="196" textAnchor="middle" fontSize="11" fill="#6a6f75">天线在左边这头</text>
        <rect x="560" y="160" width="90" height="40" rx="3" fill="#3a372f" />
        <text x="605" y="185" textAnchor="middle" fontSize="11" fill="#b9b1a0">CH340</text>
        <rect x="935" y="158" width="40" height="44" rx="4" fill="#c9cdd0" />
        <text x="955" y="222" textAnchor="middle" fontSize="11" fill="#b9b1a0">USB</text>
        {ROWS.map((r) => r.pins.map((p, i) => {
          const x = X0 + i * PITCH;
          const k = pinCat(p);
          const c = PIN_CATS[k];
          const on = sel.row === r.key && sel.i === i;
          const dim = hl && hl !== k;
          return (
            <g
              key={`${r.key}${i}`} className="pm-pin" style={{ opacity: dim ? 0.18 : 1 }}
              onClick={() => setSel({ row: r.key, i })} onMouseEnter={() => setSel({ row: r.key, i })}
              tabIndex={0} role="button" aria-label={p.name} onKeyDown={(e) => e.key === 'Enter' && setSel({ row: r.key, i })}
            >
              {on && <circle cx={x} cy={r.y} r="20" fill="none" stroke={c.color} strokeWidth="3" />}
              <circle cx={x} cy={r.y} r="13" fill={c.color} />
              <circle cx={x} cy={r.y} r="5" fill="#2b2823" opacity=".55" />
              <text x={x} y={r.labelY} textAnchor="middle" fontSize="13" fontWeight={on ? 700 : 500} fill={on ? c.color : 'var(--ink)'} className="svg-mono">{p.name}</text>
            </g>
          );
        }))}
      </svg>
      <div className="pm-detail" style={{ '--c': cat.color }}>
        <div className="pm-name">
          <b>{cur.gpio != null ? `GPIO ${cur.gpio}` : cur.name}</b>
          {cur.gpio != null && cur.name !== String(cur.gpio) && <span className="silk">板上写着 {cur.name}</span>}
          <span className="chip">{cat.label}</span>
        </div>
        <p>{pinNote(cur) || cat.text}</p>
        {pinNote(cur) && <p className="cat-text">{cat.text}</p>}
      </div>
    </div>
  );
}
