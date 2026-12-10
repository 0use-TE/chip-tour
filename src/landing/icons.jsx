import React from 'react';

// 统一风格的线条小图标（32×32），用 currentColor 着色
const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' };

const PATHS = {
  logic: (
    <>
      <path d="M9 8h7a8 8 0 0 1 0 16H9z" {...P} />
      <path d="M4 12h5M4 20h5M24 16h4" {...P} />
    </>
  ),
  cpu: (
    <>
      <rect x="8" y="8" width="16" height="16" rx="2" {...P} />
      <rect x="12" y="12" width="8" height="8" rx="1" fill="currentColor" opacity=".25" />
      {[11, 16, 21].map((v) => <React.Fragment key={v}><path d={`M${v} 4v4M${v} 24v4M4 ${v}h4M24 ${v}h4`} {...P} /></React.Fragment>)}
    </>
  ),
  disk: (
    <>
      <rect x="5" y="7" width="22" height="18" rx="3" {...P} />
      <circle cx="16" cy="16" r="5" {...P} /><circle cx="16" cy="16" r="1.2" fill="currentColor" />
      <path d="M23 22l-4-4" {...P} />
    </>
  ),
  ram: (
    <>
      <rect x="3" y="10" width="26" height="11" rx="1.5" {...P} />
      {[7, 12, 17, 22].map((x) => <rect key={x} x={x} y="13" width="3.5" height="5" fill="currentColor" opacity=".3" />)}
      <path d="M6 21v3M10 21v3M14 21v3M18 21v3M22 21v3M26 21v3" {...P} />
    </>
  ),
  rom: (
    <>
      <rect x="7" y="10" width="18" height="15" rx="2" {...P} />
      <path d="M11 10V7.5a5 5 0 0 1 10 0V10" {...P} />
      <circle cx="16" cy="17" r="2" fill="currentColor" /><path d="M16 19v3" {...P} />
    </>
  ),
  wifi: (
    <>
      <path d="M4 12a17 17 0 0 1 24 0M8 16.5a11 11 0 0 1 16 0M12 21a5 5 0 0 1 8 0" {...P} />
      <circle cx="16" cy="25" r="1.6" fill="currentColor" />
    </>
  ),
  power: (
    <>
      <path d="M18 3L8 18h7l-2 11 11-16h-7z" {...P} />
    </>
  ),
  circuit: (
    <>
      <path d="M4 16h5l2-5 3 10 3-10 3 10 2-5h6" {...P} />
      <circle cx="4" cy="16" r="1.6" fill="currentColor" /><circle cx="28" cy="16" r="1.6" fill="currentColor" />
    </>
  ),
  bus: (
    <>
      <path d="M4 11h3v-4h4v4h4v-4h4v4h4v-4h4" {...P} />
      <path d="M4 22h24" {...P} /><path d="M24 18l4 4-4 4M8 18l-4 4 4 4" {...P} />
    </>
  ),
  parts: (
    <>
      <rect x="4" y="12" width="12" height="8" rx="2" {...P} />
      <path d="M1 16h3M16 16h3" {...P} />
      <path d="M23 9v14M27 9v14M19 16h4M27 16h4" {...P} />
    </>
  ),
  flag: (
    <>
      <path d="M7 28V4" {...P} />
      <path d="M7 5h16l-4 5 4 5H7" {...P} />
    </>
  ),
  io: (
    <>
      <rect x="5" y="12" width="22" height="8" rx="1.5" {...P} />
      {[9, 13, 17, 21, 25].map((x) => <circle key={x} cx={x - 1} cy="16" r="1.3" fill="currentColor" />)}
      <path d="M8 12V6M16 12V8M24 12V5" {...P} />
    </>
  ),
};

export default function Icon({ name, size = 28, style, className }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} style={style} className={className} aria-hidden>
      {PATHS[name]}
    </svg>
  );
}
