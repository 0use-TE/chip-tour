import React from 'react';

// 所有课程插图共用的小零件。颜色全部走 CSS 变量，跟主题一致。
export const C = {
  ink: 'var(--ink)', ink2: 'var(--ink-2)', mute: 'var(--ink-3)', rule: 'var(--rule)',
  acc: 'var(--accent)', ok: 'var(--ok)', bad: 'var(--bad)', ctl: 'var(--k-ctl)', dig: 'var(--k-dig)', com: 'var(--k-com)',
  paper: 'var(--paper-hi)', lo: 'var(--paper-lo)', dark: '#2b2823', gold: '#d6ad5a', cu: '#c8894a',
};

/** 插图外框：上面一排控制按钮，中间是图，下面一行说明 */
export function Fig({ controls, children, caption, tone }) {
  return (
    <div className={`lfig frost ${tone || ''}`}>
      {controls && <div className="lfig-ctl">{controls}</div>}
      <div className="lfig-body">{children}</div>
      {caption && <div className="lfig-cap">{caption}</div>}
    </div>
  );
}

/** 一组互斥按钮 */
export function Seg({ value, onChange, options, label }) {
  return (
    <div className="seg" role="radiogroup" aria-label={label}>
      {label && <span className="seg-lbl">{label}</span>}
      {options.map(([v, t]) => (
        <button key={String(v)} type="button" role="radio" aria-checked={value === v} className={value === v ? 'on' : ''} onClick={() => onChange(v)}>{t}</button>
      ))}
    </div>
  );
}

/** 开关按钮 */
export function Toggle({ on, onChange, children, tone }) {
  return <button type="button" className={`tgl ${on ? 'on' : ''} ${tone || ''}`} aria-pressed={on} onClick={() => onChange(!on)}><i />{children}</button>;
}

/** 滑块 */
export function Range({ label, value, onChange, min, max, step = 1, fmt = (v) => v }) {
  return (
    <label className="rng">
      <span>{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} />
      <b>{fmt(value)}</b>
    </label>
  );
}

export function Box({ x, y, w, h, label, sub, dark, stroke, fill, fs = 13, r = 8 }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={r} fill={fill || (dark ? C.dark : C.paper)} stroke={stroke || (dark ? 'none' : C.ink)} strokeWidth="1.5" />
      {label && <text x={x + w / 2} y={y + h / 2 + (sub ? -3 : 5)} textAnchor="middle" fontSize={fs} fontWeight="600" fill={dark ? '#f6f1e6' : C.ink}>{label}</text>}
      {sub && <text x={x + w / 2} y={y + h / 2 + 14} textAnchor="middle" fontSize="11" fill={dark ? '#b9b1a0' : C.mute} className="svg-mono">{sub}</text>}
    </g>
  );
}

export const Mark = ({ x, y, ok, r = 11 }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={ok ? C.ok : C.bad} />
    <path d={ok ? 'M-5 0l3.5 3.5L5-4' : 'M-4.5-4.5l9 9M4.5-4.5l-9 9'} stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" />
  </g>
);

export const T = ({ x, y, children, fs = 12, c = C.mute, a = 'middle', w = 400, mono, ...rest }) => (
  <text x={x} y={y} fontSize={fs} fill={c} textAnchor={a} fontWeight={w} className={mono ? 'svg-mono' : undefined} {...rest}>{children}</text>
);

/** 电阻（横放），中心在 x,y */
export const Res = ({ x, y, v, vert }) => (
  <g transform={`translate(${x} ${y}) ${vert ? 'rotate(90)' : ''}`}>
    <rect x="-18" y="-6" width="36" height="12" rx="2" fill={C.paper} stroke={C.ink} strokeWidth="1.5" />
    {v && <text x="0" y={vert ? 22 : -11} transform={vert ? 'rotate(-90) translate(22 -18)' : undefined} textAnchor="middle" fontSize="11" fill={C.mute} className="svg-mono">{v}</text>}
  </g>
);

/** 接地符号 */
export const Gnd = ({ x, y }) => <path d={`M${x} ${y} v8 M${x - 10} ${y + 8} h20 M${x - 6} ${y + 12} h12 M${x - 2} ${y + 16} h4`} stroke={C.ink} strokeWidth="1.5" fill="none" />;

/** 一个点沿路径跑（表示电流/数据） */
export const Flow = ({ d, color = C.acc, dur = 1.6, n = 3, r = 4 }) => (
  <>{Array.from({ length: n }, (_, i) => (
    <circle key={i} r={r} fill={color}><animateMotion dur={`${dur}s`} repeatCount="indefinite" begin={`${(i * dur) / n}s`} path={d} /></circle>
  ))}</>
);

/** 横向柱状条：值 / 上限 */
export function Meter({ x, y, w, value, max, label, unit, warn, h = 16 }) {
  const k = Math.min(1, value / max);
  const over = warn != null && value > warn;
  return (
    <g>
      <T x={x} y={y - 6} a="start" c={C.ink2} fs={12}>{label}</T>
      <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={C.lo} />
      <rect x={x} y={y} width={Math.max(h, w * k)} height={h} rx={h / 2} fill={over ? C.bad : C.ok} style={{ transition: 'width .3s' }} />
      {warn != null && <line x1={x + (w * warn) / max} x2={x + (w * warn) / max} y1={y - 4} y2={y + h + 4} stroke={C.ink} strokeDasharray="3 2" />}
      <T x={x + w + 8} y={y + h - 3} a="start" c={over ? C.bad : C.ink} w={700} fs={13}>{value}{unit}</T>
    </g>
  );
}
