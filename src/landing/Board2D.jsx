import React from 'react';

/** 平面开发板示意图：零件带编号，可点击。用于没有 3D 模型的芯片。 */
function Part({ p, n, on, onClick }) {
  const { x, y, w, h, kind, label, sub, color } = p;
  let body;
  switch (kind) {
    case 'chip':
      body = (
        <>
          {Array.from({ length: 8 }, (_, k) => {
            const t = 10 + (k * (w - 20)) / 7;
            return (
              <g key={k} fill="#c9cdd0">
                <rect x={x + t - 2} y={y - 7} width="4" height="7" /><rect x={x + t - 2} y={y + h} width="4" height="7" />
                <rect x={x - 7} y={y + t - 2} width="7" height="4" /><rect x={x + w} y={y + t - 2} width="7" height="4" />
              </g>
            );
          })}
          <rect x={x} y={y} width={w} height={h} rx="4" fill="#24221e" />
          <circle cx={x + 12} cy={y + 12} r="4" fill="#3a372f" />
        </>
      );
      break;
    case 'ic':
      body = (
        <>
          {Array.from({ length: Math.max(3, Math.round(w / 16)) }, (_, k, a = Math.max(3, Math.round(w / 16))) => {
            const t = 8 + (k * (w - 16)) / (a - 1);
            return <g key={k} fill="#c9cdd0"><rect x={x + t - 2} y={y - 6} width="4" height="6" /><rect x={x + t - 2} y={y + h} width="4" height="6" /></g>;
          })}
          <rect x={x} y={y} width={w} height={h} rx="3" fill="#24221e" />
        </>
      );
      break;
    case 'xtal':
      body = <rect x={x} y={y} width={w} height={h} rx={h / 2} fill="#c9cdd0" stroke="#8d9297" />;
      break;
    case 'usb':
      body = <><rect x={x} y={y} width={w} height={h} rx="5" fill="#c9cdd0" stroke="#8d9297" /><rect x={x + 8} y={y + h / 2 - 6} width={w - 22} height="12" rx="3" fill="#6a6f75" /></>;
      break;
    case 'btn':
      body = <><rect x={x} y={y} width={w} height={h} rx="5" fill="#d8d4cb" /><circle cx={x + w / 2} cy={y + h / 2} r={w * 0.28} fill="#2b2823" /></>;
      break;
    case 'led':
      body = <rect x={x} y={y} width={w} height={h} rx="2" fill={color} />;
      break;
    case 'smd':
      body = <rect x={x} y={y} width={w} height={h} rx="2" fill="#c9a77a" />;
      break;
    case 'hdr':
      body = <>{[0, 1, 2, 3].map((k) => <rect key={k} x={x + 6} y={y + 6 + k * (h - 12) / 4} width={w - 12} height={(h - 12) / 4 - 4} fill="#d6ad5a" />)}</>;
      break;
    case 'jumper':
      body = (
        <>
          {[0, 1].map((r) => [0, 1, 2].map((c) => <circle key={`${r}${c}`} cx={x + 14 + c * 28} cy={y + 15 + r * 28} r="5" fill="#d6ad5a" />))}
          {[0, 1].map((r) => <rect key={r} x={x + 4} y={y + 6 + r * 28} width="48" height="18" rx="3" fill="#111" />)}
        </>
      );
      break;
    default:
      body = null;
  }
  const tx = x + w / 2, ty = y + h / 2;
  return (
    <g className={`b2-part ${on ? 'on' : ''}`} onClick={onClick} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && onClick()}>
      <rect x={x - 8} y={y - 8} width={w + 16} height={h + 16} rx="8" className="b2-hit" />
      {body}
      {label && (kind === 'chip' || kind === 'ic') && (
        <>
          <text x={tx} y={ty + (sub ? -2 : 4)} textAnchor="middle" fontSize={kind === 'chip' ? 14 : 11} fontWeight="700" fill="#f6f1e6">{label}</text>
          {sub && <text x={tx} y={ty + 15} textAnchor="middle" fontSize="10.5" fill="#b9b1a0">{sub}</text>}
        </>
      )}
      {label && kind !== 'chip' && kind !== 'ic' && <text x={tx} y={y + h + 16} textAnchor="middle" fontSize="11" fill="rgba(255,255,255,.75)">{label}</text>}
      <g transform={`translate(${x - 4} ${y - 4})`}>
        <circle r="11" className="b2-no" />
        <text y="4" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">{n}</text>
      </g>
    </g>
  );
}

export default function Board2D({ chip, selected, onSelect }) {
  const b = chip.board2d;
  const order = chip.parts.map((p) => p.id);
  const pinRow = (n, y) => Array.from({ length: n }, (_, i) => {
    const x = 110 + (i * 780) / Math.max(1, n - 1);
    return <rect key={i} x={x - 6} y={y - 6} width="12" height="12" rx="2" fill="#d6ad5a" />;
  });
  const sel = chip.parts.find((p) => p.id === selected);
  return (
    <div className="board2d frost">
      <svg viewBox="0 0 960 300" role="img" aria-label={`${chip.board} 示意图`}>
        <rect x="40" y="40" width="890" height="220" rx="12" fill={b.color} />
        <rect x="40" y="40" width="890" height="220" rx="12" fill="url(#b2-sheen)" />
        <defs>
          <linearGradient id="b2-sheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".1" /><stop offset="1" stopColor="#000" stopOpacity=".12" /></linearGradient>
        </defs>
        {pinRow(b.pins[0], 58)}
        {pinRow(b.pins[1], 242)}
        {order.map((id, i) => b.parts[id] && (
          <Part key={id} p={b.parts[id]} n={i + 1} on={selected === id} onClick={() => onSelect(selected === id ? null : id)} />
        ))}
      </svg>
      <div className="b2-cap">
        {sel ? <><b>{order.indexOf(sel.id) + 1}. {sel.name}</b>　{sel.text}</> : <span className="muted">示意图 · 点板子上带编号的零件，或者下面的列表</span>}
      </div>
    </div>
  );
}
