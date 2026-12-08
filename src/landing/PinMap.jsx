import React, { useState } from 'react';

const X0 = 100, X1 = 900;

function ArtEsp32() {
  return (
    <>
      <rect x="58" y="126" width="300" height="108" rx="6" fill="#c9cdd0" />
      <path d="M66 140 h28 v14 h-20 v14 h20 v14 h-20 v14 h20 v14 h-28" fill="none" stroke="#d6ad5a" strokeWidth="3" />
      <text x="230" y="176" textAnchor="middle" fontSize="15" fontWeight="700" fill="#4a4f55">ESP32 模组</text>
      <text x="230" y="196" textAnchor="middle" fontSize="11" fill="#6a6f75">天线在左边这头</text>
      <rect x="560" y="160" width="90" height="40" rx="3" fill="#3a372f" />
      <text x="605" y="185" textAnchor="middle" fontSize="11" fill="#b9b1a0">CH340</text>
      <rect x="935" y="158" width="40" height="44" rx="4" fill="#c9cdd0" />
      <text x="955" y="222" textAnchor="middle" fontSize="11" fill="#b9b1a0">USB</text>
    </>
  );
}
function ArtStm32() {
  return (
    <>
      <rect x="30" y="156" width="40" height="48" rx="4" fill="#c9cdd0" />
      <text x="96" y="232" textAnchor="middle" fontSize="11" fill="#b9d0f0">USB（只供电）</text>
      <g transform="translate(450 180) rotate(45)">
        <rect x="-50" y="-50" width="100" height="100" rx="4" fill="#24221e" />
      </g>
      <text x="450" y="176" textAnchor="middle" fontSize="13" fontWeight="700" fill="#f6f1e6">STM32</text>
      <text x="450" y="194" textAnchor="middle" fontSize="11" fill="#b9b1a0">F103C8T6</text>
      <rect x="640" y="150" width="56" height="20" rx="3" fill="#24221e" />
      <text x="668" y="190" textAnchor="middle" fontSize="11" fill="#b9d0f0">BOOT 跳线</text>
      {[0, 1, 2, 3].map((k) => <rect key={k} x="922" y={140 + k * 22} width="14" height="14" fill="#d6ad5a" />)}
      <text x="900" y="232" textAnchor="end" fontSize="11" fill="#b9d0f0">SWD 下载口</text>
    </>
  );
}
const ARTS = { esp32: [ArtEsp32, '#2b2823'], stm32: [ArtStm32, '#1f4e9c'] };

export default function PinMap({ cfg }) {
  const { rows, cats, catOf, noteOf, label, def, art } = cfg;
  const ROWS = [
    { key: 'top', y: 104, labelY: 74, pins: rows.top },
    { key: 'bottom', y: 256, labelY: 296, pins: rows.bottom },
  ];
  const [sel, setSel] = useState(def);
  const [hl, setHl] = useState(null);
  const cur = (sel.row === 'top' ? rows.top : rows.bottom)[sel.i];
  const cat = cats[catOf(cur)];
  const counts = {};
  for (const r of ROWS) for (const p of r.pins) counts[catOf(p)] = (counts[catOf(p)] || 0) + 1;
  const [Art, boardColor] = ARTS[art];
  const name = label(cur);

  return (
    <div className="pinmap frost">
      <div className="pm-legend">
        {Object.entries(cats).map(([k, c]) => (
          <button key={k} type="button" className={hl === k ? 'on' : ''} onClick={() => setHl(hl === k ? null : k)} style={{ '--c': c.color }}>
            <i />{c.label}<span>{counts[k] || 0}</span>
          </button>
        ))}
      </div>
      <svg viewBox="0 0 1000 330" className="pm-svg" role="img" aria-label="开发板引脚地图">
        <rect x="50" y="88" width="910" height="184" rx="10" fill={boardColor} />
        <Art />
        {ROWS.map((r) => {
          const pitch = (X1 - X0) / (r.pins.length - 1);
          return r.pins.map((p, i) => {
            const x = X0 + i * pitch;
            const k = catOf(p);
            const c = cats[k];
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
          });
        })}
      </svg>
      <div className="pm-detail" style={{ '--c': cat.color }}>
        <div className="pm-name">
          <b>{name}</b>
          {(cfg.silk ? cfg.silk(cur) : name !== cur.name) && <span className="silk">板上写着 {cur.name}</span>}
          <span className="chip">{cat.label}</span>
        </div>
        <p>{noteOf(cur) || cat.text}</p>
        {noteOf(cur) && <p className="cat-text">{cat.text}</p>}
      </div>
    </div>
  );
}
