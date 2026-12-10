import React from 'react';

/*
 * 原理图组件库：按 EDA 软件的画法（国标 / IEC 符号）画，原创 SVG。
 * 约定：
 *   - 每个两脚元件以中心 (x, y) 定位；rot=0 横放（引脚在左右），rot=90 竖放（引脚在上下）。
 *   - pin(x, y, rot, L) 给出两个引脚端点，方便连线。
 *   - hl：高亮颜色（电流路径、选中的网络），不传就是普通配色。
 *   - 位号 / 值的文字不跟着旋转，自动放在元件旁边。
 */

export const S = {
  bg: '#fcfbf5', grid: '#e4dfcf', border: '#b9b19c',
  wire: '#1f6b3a', sym: '#8c1d1d', fill: '#fffbe3', ref: '#1d3f7a', val: '#4a4a4a', net: '#8a4b00', pin: '#5a5a5a',
};

/** 两脚元件的引脚端点 */
export const pins = (x, y, rot, L) => (rot ? [[x, y - L], [x, y + L]] : [[x - L, y], [x + L, y]]);

/** 图纸：网格底 + 外框 + 右下角标题栏 */
export function Sheet({ w, h, title, children, id = 'sch' }) {
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="sch">
      <defs>
        <pattern id={`${id}-g`} width="10" height="10" patternUnits="userSpaceOnUse">
          <circle cx="0.5" cy="0.5" r="0.8" fill={S.grid} />
        </pattern>
      </defs>
      <rect x="0" y="0" width={w} height={h} rx="6" fill={S.bg} />
      <rect x="0" y="0" width={w} height={h} rx="6" fill={`url(#${id}-g)`} />
      <rect x="4" y="4" width={w - 8} height={h - 8} rx="4" fill="none" stroke={S.border} strokeWidth="1" />
      {title && (
        <g>
          <rect x={w - 214} y={h - 34} width="210" height="30" fill={S.bg} stroke={S.border} strokeWidth="1" />
          <path d={`M${w - 150} ${h - 34} V${h - 4}`} stroke={S.border} strokeWidth="1" />
          <text x={w - 182} y={h - 15} fontSize="10" fill={S.val} textAnchor="middle" className="svg-mono">chip-tour</text>
          <text x={w - 77} y={h - 15} fontSize="11.5" fill={S.ref} textAnchor="middle" fontWeight="700">{title}</text>
        </g>
      )}
      {children}
    </svg>
  );
}

/** 导线 */
export const W = ({ d, hl, w = 1.8, dash }) => <path d={d} fill="none" stroke={hl || S.wire} strokeWidth={hl ? w + 1.2 : w} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={dash} />;
/** 连接点 */
export const J = ({ x, y, hl }) => <circle cx={x} cy={y} r="3.2" fill={hl || S.wire} />;
/** 悬空脚 × */
export const NC = ({ x, y }) => <path d={`M${x - 5} ${y - 5} l10 10 M${x + 5} ${y - 5} l-10 10`} stroke={S.ref} strokeWidth="1.6" />;

/** 位号和值：放在元件旁边，文字不旋转。横放时 side=1 在上、-1 在下；竖放时 side=1 在右、-1 在左 */
function Lbl({ x, y, rot, refd, val, side = 1, off = 16, extra }) {
  if (!refd && !val) return null;
  let rows;
  if (rot) {
    const tx = x + off * side, a = side > 0 ? 'start' : 'end';
    rows = [[tx, y - 3, a], [tx, y + 11, a], [tx, y + 24, a]];
  } else {
    const base = side > 0 ? y - off - 14 : y + off + 6;
    rows = [[x, base, 'middle'], [x, base + 13, 'middle'], [x, base + 26, 'middle']];
  }
  return (
    <g>
      {refd && <text x={rows[0][0]} y={rows[0][1]} fontSize="11.5" fontWeight="700" fill={S.ref} textAnchor={rows[0][2]}>{refd}</text>}
      {val && <text x={rows[1][0]} y={rows[1][1]} fontSize="11" fill={S.val} textAnchor={rows[1][2]} className="svg-mono">{val}</text>}
      {extra && <text x={rows[2][0]} y={rows[2][1]} fontSize="10.5" fill={S.net} textAnchor={rows[2][2]}>{extra}</text>}
    </g>
  );
}
const G = ({ x, y, rot, children }) => <g transform={`translate(${x} ${y})${rot ? ` rotate(${rot})` : ''}`}>{children}</g>;

/** 电阻（国标矩形），L = 引脚半长 */
export function R({ x, y, rot = 0, refd, val, hl, side, L = 30, extra }) {
  const c = hl || S.sym;
  return (
    <g>
      <G x={x} y={y} rot={rot}>
        <path d={`M${-L} 0 H-18 M18 0 H${L}`} stroke={hl || S.wire} strokeWidth={hl ? 3 : 1.8} />
        <rect x="-18" y="-7" width="36" height="14" fill={S.fill} stroke={c} strokeWidth="1.8" />
      </G>
      <Lbl x={x} y={y} rot={rot} refd={refd} val={val} side={side} extra={extra} />
    </g>
  );
}
/** 自恢复保险丝 PPTC：电阻框 + 斜线 */
export function F({ x, y, rot = 0, refd, val, hl, side, L = 30 }) {
  const c = hl || S.sym;
  return (
    <g>
      <G x={x} y={y} rot={rot}>
        <path d={`M${-L} 0 H-18 M18 0 H${L}`} stroke={hl || S.wire} strokeWidth={hl ? 3 : 1.8} />
        <rect x="-18" y="-7" width="36" height="14" fill={S.fill} stroke={c} strokeWidth="1.8" />
        <path d="M-14 12 L14 -12 H20" fill="none" stroke={c} strokeWidth="1.4" />
      </G>
      <Lbl x={x} y={y} rot={rot} refd={refd} val={val} side={side} off={20} />
    </g>
  );
}
/** 电容；pol = 电解（+ 在引脚 1 一侧） */
export function Cap({ x, y, rot = 0, refd, val, hl, side, pol, L = 20 }) {
  const c = hl || S.sym;
  return (
    <g>
      <G x={x} y={y} rot={rot}>
        <path d={`M${-L} 0 H-4 M4 0 H${L}`} stroke={hl || S.wire} strokeWidth={hl ? 3 : 1.8} />
        {pol
          ? <><rect x="-7" y="-13" width="4" height="26" fill={S.fill} stroke={c} strokeWidth="1.6" /><path d="M4 -13 V13" stroke={c} strokeWidth="3" /><path d="M-14 -16 h6 M-11 -19 v6" stroke={c} strokeWidth="1.3" /></>
          : <path d="M-4 -13 V13 M4 -13 V13" stroke={c} strokeWidth="2.4" />}
      </G>
      <Lbl x={x} y={y} rot={rot} refd={refd} val={val} side={side} off={18} />
    </g>
  );
}
/** 电感 */
export function Ind({ x, y, rot = 0, refd, val, hl, side, L = 30 }) {
  const c = hl || S.sym;
  return (
    <g>
      <G x={x} y={y} rot={rot}>
        <path d={`M${-L} 0 H-20 M20 0 H${L}`} stroke={hl || S.wire} strokeWidth={hl ? 3 : 1.8} />
        <path d="M-20 0 a5 5 0 0 1 10 0 a5 5 0 0 1 10 0 a5 5 0 0 1 10 0 a5 5 0 0 1 10 0" fill="none" stroke={c} strokeWidth="1.8" />
      </G>
      <Lbl x={x} y={y} rot={rot} refd={refd} val={val} side={side} off={14} />
    </g>
  );
}
/**
 * 二极管类：阳极在引脚 1（左 / 上），阴极在引脚 2。
 * kind: 'd' 普通、'led'、'z' 稳压、'sk' 肖特基、'tvs' 双向 TVS
 */
export function D({ x, y, rot = 0, refd, val, hl, side, kind = 'd', L = 26, glow }) {
  const c = hl || S.sym;
  const bar = {
    d: 'M8 -10 V10', led: 'M8 -10 V10', z: 'M4 -12 L8 -10 V10 L12 12', sk: 'M4 -7 V-10 H8 V10 H12 V7', tvs: 'M0 -10 V10',
  }[kind];
  return (
    <g>
      <G x={x} y={y} rot={rot}>
        <path d={`M${-L} 0 H-8 M8 0 H${L}`} stroke={hl || S.wire} strokeWidth={hl ? 3 : 1.8} />
        {kind === 'tvs'
          ? <><path d="M-16 -10 L0 0 L-16 10 Z M16 -10 L0 0 L16 10 Z" fill={S.fill} stroke={c} strokeWidth="1.8" /><path d="M-4 -12 L0 -10 V10 L4 12" fill="none" stroke={c} strokeWidth="2.2" /><path d={`M-16 0 H-${L} M16 0 H${L}`} stroke={hl || S.wire} strokeWidth={hl ? 3 : 1.8} /></>
          : <><path d="M-8 -10 L8 0 L-8 10 Z" fill={glow || S.fill} stroke={c} strokeWidth="1.8" /><path d={bar} fill="none" stroke={c} strokeWidth="2.2" /></>}
        {kind === 'led' && (
          <g stroke={glow || c} strokeWidth="1.4" fill={glow || c}>
            <path d="M0 -14 l7 -9 M6 -12 l7 -9" fill="none" />
            <path d="M7 -23 l-4 1 l3 2 z M13 -21 l-4 1 l3 2 z" />
          </g>
        )}
      </G>
      <Lbl x={x} y={y} rot={rot} refd={refd} val={val} side={side} off={kind === 'led' ? 22 : 18} />
    </g>
  );
}
/** 晶振：两极板中间一个矩形 */
export function Xtal({ x, y, rot = 0, refd, val, hl, side, L = 24 }) {
  const c = hl || S.sym;
  return (
    <g>
      <G x={x} y={y} rot={rot}>
        <path d={`M${-L} 0 H-10 M10 0 H${L}`} stroke={hl || S.wire} strokeWidth={hl ? 3 : 1.8} />
        <path d="M-10 -12 V12 M10 -12 V12" stroke={c} strokeWidth="2.2" />
        <rect x="-5" y="-9" width="10" height="18" fill={S.fill} stroke={c} strokeWidth="1.6" />
      </G>
      <Lbl x={x} y={y} rot={rot} refd={refd} val={val} side={side} off={20} />
    </g>
  );
}
/** 按键（常开），pressed = 按下；引脚在左右（rot=90 上下） */
export function Btn({ x, y, rot = 0, refd, val, hl, side, pressed, L = 30, onClick }) {
  const c = hl || S.sym;
  return (
    <g onClick={onClick} style={onClick ? { cursor: 'pointer' } : undefined}>
      <G x={x} y={y} rot={rot}>
        {onClick && <rect x={-L} y="-30" width={2 * L} height="44" fill="transparent" />}
        <path d={`M${-L} 0 H-16 M16 0 H${L}`} stroke={hl || S.wire} strokeWidth={hl ? 3 : 1.8} />
        <circle cx="-16" cy="0" r="2.4" fill={S.bg} stroke={c} strokeWidth="1.5" />
        <circle cx="16" cy="0" r="2.4" fill={S.bg} stroke={c} strokeWidth="1.5" />
        <g style={{ transition: 'transform .12s' }} transform={pressed ? 'translate(0 6)' : undefined}>
          <path d="M-18 -9 H18" stroke={c} strokeWidth="2.2" />
          <path d="M0 -9 V-20 M-6 -20 H6" stroke={c} strokeWidth="1.8" />
        </g>
      </G>
      <Lbl x={x} y={y} rot={rot} refd={refd} val={val} side={side} off={rot ? 32 : 28} />
    </g>
  );
}
/**
 * N / P 沟道增强型 MOS 管（带体二极管）。
 * 引脚：g 在左 (x-30, y)，d 在上 (x, y-30)，s 在下 (x, y+30)；P 管 flip 后 s 在上、d 在下。
 */
export function Mos({ x, y, ch = 'n', refd, val, hl, on, side = 1, flipX, rot = 0, lx, ly }) {
  const c = hl || S.sym;
  const p = ch === 'p';
  const sx = flipX ? -1 : 1;
  return (
    <g>
      <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sx} 1)`}>
        <path d="M-30 0 H-10 M-10 -14 V14" stroke={c} strokeWidth="2" />
        <path d="M-5 -16 V-8 M-5 -4 V4 M-5 8 V16" stroke={c} strokeWidth="2.6" />
        <path d="M-5 -12 H8 V-30 M-5 12 H8 V30 M-5 0 H8 V12" fill="none" stroke={c} strokeWidth="1.8" />
        {p ? <path d="M2 0 L-4 -4 V4 Z" transform="translate(4 0) scale(-1 1)" fill={c} /> : <path d="M-4 0 L3 -4 V4 Z" fill={c} />}
        {/* 体二极管 */}
        <path d="M8 -20 H18 V20 H8" fill="none" stroke={c} strokeWidth="1.2" />
        {p ? <path d="M13 -4 L23 -4 L18 4 Z M13 4 H23" fill={S.fill} stroke={c} strokeWidth="1.2" />
          : <path d="M13 4 L23 4 L18 -4 Z M13 -4 H23" fill={S.fill} stroke={c} strokeWidth="1.2" />}
        {on != null && <circle cx="0" cy="0" r="23" fill="none" stroke={on ? '#1a8a5a' : 'transparent'} strokeWidth="2" strokeDasharray="4 3" />}
      </g>
      {(refd || val) && (
        <g>
          <text x={lx ?? x + 30 * side} y={(ly ?? y) - 4} fontSize="11.5" fontWeight="700" fill={S.ref} textAnchor={side > 0 ? 'start' : 'end'}>{refd}</text>
          <text x={lx ?? x + 30 * side} y={(ly ?? y) + 10} fontSize="11" fill={S.val} textAnchor={side > 0 ? 'start' : 'end'} className="svg-mono">{val}</text>
        </g>
      )}
    </g>
  );
}
/** NPN 三极管：b 在左 (x-30, y)，c 在上 (x+10, y-30)，e 在下 (x+10, y+30) */
export function Npn({ x, y, refd, val, hl }) {
  const c = hl || S.sym;
  return (
    <g>
      <G x={x} y={y}>
        <path d="M-30 0 H-6 M-6 -14 V14" stroke={c} strokeWidth="2.2" />
        <path d="M-6 -6 L10 -18 V-30 M-6 6 L10 18 V30" fill="none" stroke={c} strokeWidth="1.8" />
        <path d="M10 18 L1 16 L5 10 Z" fill={c} />
      </G>
      {refd && <text x={x + 18} y={y - 2} fontSize="11.5" fontWeight="700" fill={S.ref}>{refd}</text>}
      {val && <text x={x + 18} y={y + 12} fontSize="11" fill={S.val} className="svg-mono">{val}</text>}
    </g>
  );
}
/** 电机：圆圈 M，引脚上下 ±L */
export function Motor({ x, y, refd, val, L = 34, spin }) {
  return (
    <g>
      <path d={`M${x} ${y - L} V${y - 18} M${x} ${y + 18} V${y + L}`} stroke={S.wire} strokeWidth="1.8" />
      <circle cx={x} cy={y} r="18" fill={S.fill} stroke={S.sym} strokeWidth="1.8" />
      <text x={x} y={y + 6} fontSize="16" fontWeight="800" fill={S.sym} textAnchor="middle">M</text>
      {spin && <circle cx={x} cy={y} r="24" fill="none" stroke="#1a8a5a" strokeWidth="2" strokeDasharray="6 5" className="sch-spin" style={{ transformOrigin: `${x}px ${y}px` }} />}
      {refd && <text x={x - 28} y={y - 2} fontSize="11.5" fontWeight="700" fill={S.ref} textAnchor="end">{refd}</text>}
      {val && <text x={x - 28} y={y + 12} fontSize="11" fill={S.val} textAnchor="end" className="svg-mono">{val}</text>}
    </g>
  );
}
/** 电池 / 直流电源：长板为正（上） */
export function Batt({ x, y, refd, val, L = 30, rev }) {
  const t = rev ? -1 : 1;
  return (
    <g>
      <path d={`M${x} ${y - L} V${y - 6} M${x} ${y + 6} V${y + L}`} stroke={S.wire} strokeWidth="1.8" />
      <path d={`M${x - 14} ${y - 6 * t} H${x + 14}`} stroke={S.sym} strokeWidth="2" />
      <path d={`M${x - 8} ${y + 6 * t} H${x + 8}`} stroke={S.sym} strokeWidth="4" />
      <text x={x + 18} y={y - 6 * t + 4} fontSize="12" fontWeight="800" fill={S.sym}>+</text>
      {refd && <text x={x - 22} y={y - 2} fontSize="11.5" fontWeight="700" fill={S.ref} textAnchor="end">{refd}</text>}
      {val && <text x={x - 22} y={y + 12} fontSize="11" fill={S.val} textAnchor="end" className="svg-mono">{val}</text>}
    </g>
  );
}
/** 电源端口：T 形短横 + 网络名（朝上） */
export function Vcc({ x, y, n = '3V3', hl, down }) {
  const s = down ? -1 : 1;
  return (
    <g>
      <path d={`M${x} ${y} V${y - 12 * s} M${x - 10} ${y - 12 * s} H${x + 10}`} stroke={hl || S.sym} strokeWidth="1.8" />
      <text x={x} y={y - 18 * s + (down ? 10 : 0)} fontSize="11" fontWeight="700" fill={S.net} textAnchor="middle">{n}</text>
    </g>
  );
}
/** 地：国标三横 */
export const Gd = ({ x, y, hl }) => <path d={`M${x} ${y} v8 M${x - 10} ${y + 8} h20 M${x - 6} ${y + 12} h12 M${x - 2.5} ${y + 16} h5`} stroke={hl || S.sym} strokeWidth="1.8" fill="none" />;
/** 网络标签：一小段文字贴在导线上 */
export const Net = ({ x, y, n, a = 'start', hl }) => <text x={x} y={y - 4} fontSize="11.5" fontWeight="700" fill={hl || S.net} textAnchor={a} className="svg-mono">{n}</text>;
/** 普通说明文字（灰） */
export const Note = ({ x, y, children, a = 'start', c = S.val, fs = 11.5, w = 400 }) => <text x={x} y={y} fontSize={fs} fill={c} textAnchor={a} fontWeight={w}>{children}</text>;

/**
 * 芯片：矩形 + 引脚。pins: [{ n: 名称, no: 引脚号, side: 'l'|'r'|'t'|'b', at: 偏移(从上/左算) }]
 * 返回的引脚端点可以用 icPin(...) 算。
 */
export function Ic({ x, y, w, h, refd, val, pins: ps = [], pinLen = 24 }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={S.fill} stroke={S.sym} strokeWidth="2" />
      {refd && <text x={x} y={y - 18} fontSize="11.5" fontWeight="700" fill={S.ref}>{refd}</text>}
      {val && <text x={x} y={y - 5} fontSize="11" fill={S.val} className="svg-mono">{val}</text>}
      {ps.map((p) => {
        const [px, py, ex, ey, ta, tx, ty, nx, ny, na] = p.side === 'l'
          ? [x, y + p.at, x - pinLen, y + p.at, 'end', x - 4, y + p.at - 4, x + 6, y + p.at + 4, 'start']
          : p.side === 'r'
            ? [x + w, y + p.at, x + w + pinLen, y + p.at, 'start', x + w + 4, y + p.at - 4, x + w - 6, y + p.at + 4, 'end']
            : p.side === 't'
              ? [x + p.at, y, x + p.at, y - pinLen, 'start', x + p.at + 3, y - 6, x + p.at, y + 14, 'middle']
              : [x + p.at, y + h, x + p.at, y + h + pinLen, 'start', x + p.at + 3, y + h + 12, x + p.at, y + h - 6, 'middle'];
        return (
          <g key={`${p.n}-${p.no}`}>
            <path d={`M${px} ${py} L${ex} ${ey}`} stroke={p.hl || S.sym} strokeWidth={p.hl ? 3 : 1.6} />
            {p.no != null && <text x={tx} y={ty} fontSize="9.5" fill={S.pin} textAnchor={ta} className="svg-mono">{p.no}</text>}
            <text x={nx} y={ny} fontSize="10.5" fill={S.ref} textAnchor={na} className="svg-mono">{p.n}</text>
          </g>
        );
      })}
    </g>
  );
}
export const icPin = (x, y, w, h, p, pinLen = 24) => (p.side === 'l' ? [x - pinLen, y + p.at] : p.side === 'r' ? [x + w + pinLen, y + p.at] : p.side === 't' ? [x + p.at, y - pinLen] : [x + p.at, y + h + pinLen]);

/** 探针：在节点上显示电压 */
export const Probe = ({ x, y, v, c = '#0e6f75', a = 'start', dx = 8, dy = -8 }) => (
  <g>
    <circle cx={x} cy={y} r="4.5" fill="#fff" stroke={c} strokeWidth="2" />
    <rect x={a === 'start' ? x + dx : x - dx - 58} y={y + dy - 14} width="58" height="18" rx="4" fill={c} />
    <text x={a === 'start' ? x + dx + 29 : x - dx - 29} y={y + dy - 1} fontSize="11" fontWeight="800" fill="#fff" textAnchor="middle" className="svg-mono">{v}</text>
  </g>
);
