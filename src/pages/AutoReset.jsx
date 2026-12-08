import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Button, Card, Col, Row, Slider, Space, Switch, Tag, Typography } from 'antd';
import { PlayCircleOutlined, ApiOutlined } from '@ant-design/icons';
import PageHead from '../components/PageHead.jsx';

const VDD = 3.3;
const VTH = 0.75 * VDD; // EN 高电平阈值（简化：0.75·VDD）
const R = 10e3;
const CAPS = [0, 0.1, 0.47, 1, 2.2, 4.7, 10]; // µF

/* =========================================================
   Live simulation (real time, 0.1 ms sub-steps)
   ========================================================= */
function useLiveSim(capUF) {
  const sim = useRef({
    t: 0, dtr: 1, rts: 1, enBtn: false, bootBtn: false, vEn: VDD, mode: 'run', lastSample: null, gpio0: 1, q1: false, q2: false,
    hist: [], schedule: [], prevAbove: true, pendingHold: null,
  });
  const [, force] = useState(0);
  const capRef = useRef(capUF);
  capRef.current = capUF;

  useEffect(() => {
    let raf, last = performance.now();
    let uiTick = 0;
    const step = () => {
      raf = requestAnimationFrame(step);
      const now = performance.now();
      let dt = Math.min(now - last, 50); // ms
      last = now;
      const s = sim.current;
      const tau = R * capRef.current * 1e-6 * 1000; // ms
      const sub = 0.1;
      while (dt > 0) {
        const h = Math.min(sub, dt); dt -= h; s.t += h;
        while (s.schedule.length && s.schedule[0].t <= s.t) { const ev = s.schedule.shift(); Object.assign(s, ev.set); }
        const q1 = s.dtr === 1 && s.rts === 0;
        const q2 = s.rts === 1 && s.dtr === 0;
        const enLow = q1 || s.enBtn;
        if (enLow) s.vEn += (0.05 - s.vEn) * Math.min(1, h / 0.05);
        else if (tau <= 0) s.vEn = VDD;
        else s.vEn += (VDD - s.vEn) * (1 - Math.exp(-h / tau));
        s.gpio0 = q2 || s.bootBtn ? 0 : 1;
        const above = s.vEn >= VTH;
        if (!above) { s.mode = 'reset'; s.pendingHold = null; }
        if (above && !s.prevAbove) {
          s.pendingHold = { t: s.t, g: s.gpio0, ok: true };
          s.lastSample = { t: s.t, g: s.gpio0 };
        }
        if (s.pendingHold) {
          if (s.gpio0 !== s.pendingHold.g) s.pendingHold.ok = false;
          if (s.t - s.pendingHold.t >= 1) {
            s.mode = s.pendingHold.g === 0 && s.pendingHold.ok ? 'download' : 'run';
            s.pendingHold = null;
          }
        }
        s.prevAbove = above;
        s.q1 = q1; s.q2 = q2;
      }
      s.hist.push({ t: s.t, dtr: s.dtr, rts: s.rts, en: s.vEn, g0: s.gpio0 });
      while (s.hist.length && s.t - s.hist[0].t > 2500) s.hist.shift();
      if (++uiTick % 3 === 0) force((x) => x + 1);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  const api = useMemo(() => ({
    set(patch) { Object.assign(sim.current, patch); force((x) => x + 1); },
    runEsptool(delta) {
      const s = sim.current, t0 = s.t + 20;
      s.schedule = [
        { t: t0, set: { dtr: 1, rts: 0 } },
        { t: t0 + 100, set: { dtr: 0 } },
        { t: t0 + 100 + delta, set: { rts: 1 } },
        { t: t0 + 150 + delta, set: { dtr: 1 } },
      ];
    },
    openTerminal() {
      const s = sim.current, t0 = s.t + 20;
      s.schedule = [{ t: t0, set: { dtr: 0, rts: 0 } }, { t: t0 + 600, set: { dtr: 1, rts: 1 } }];
    },
  }), []);
  return [sim.current, api];
}

/* =========================================================
   Schematic
   ========================================================= */
const lv = (v) => (v ? 'var(--hi)' : 'var(--lo)');

function Npn({ x, y, on, label, flip = false }) {
  // base on the left at (x-18, y); collector up-right; emitter down-right (or flipped)
  const c = on ? 'var(--blue)' : 'var(--ink-3)';
  return (
    <g>
      <circle cx={x} cy={y} r="22" fill={on ? 'color-mix(in srgb, var(--blue) 14%, var(--paper))' : 'var(--paper)'} stroke={c} strokeWidth={on ? 2.2 : 1.4} />
      <line x1={x - 8} y1={y - 13} x2={x - 8} y2={y + 13} stroke={c} strokeWidth="3" />
      <line x1={x - 8} y1={y - 5} x2={x + 12} y2={y - 18} stroke={c} strokeWidth="1.8" />
      <line x1={x - 8} y1={y + 5} x2={x + 12} y2={y + 18} stroke={c} strokeWidth="1.8" />
      <path d={`M${x + 12} ${y + 18} l-8 -1 l4 -6 z`} fill={c} />
      <text x={x - 30} y={y - 26} fontSize="13" fontWeight="700" fill={on ? 'var(--blue)' : 'var(--ink)'}>{label}</text>
      <text x={x + 28} y={y + 4} fontSize="11" fontWeight="700" fill={on ? 'var(--blue)' : 'var(--ink-3)'}>{on ? '导通' : '截止'}</text>
      {flip && null}
    </g>
  );
}
function Res({ x, y, vertical = false, label }) {
  return vertical
    ? <g><rect x={x - 6} y={y} width="12" height="34" rx="2" fill="var(--paper)" stroke="var(--ink-2)" strokeWidth="1.4" /><text x={x + 12} y={y + 21} fontSize="10.5" fill="var(--ink-3)">{label}</text></g>
    : <g><rect x={x} y={y - 6} width="34" height="12" rx="2" fill="var(--paper)" stroke="var(--ink-2)" strokeWidth="1.4" /><text x={x + 17} y={y - 11} fontSize="10.5" textAnchor="middle" fill="var(--ink-3)">{label}</text></g>;
}
function Gnd({ x, y }) {
  return <g stroke="var(--ink-2)" strokeWidth="1.6"><line x1={x - 9} y1={y} x2={x + 9} y2={y} /><line x1={x - 6} y1={y + 4} x2={x + 6} y2={y + 4} /><line x1={x - 3} y1={y + 8} x2={x + 3} y2={y + 8} /></g>;
}
function PushBtn({ x, y, pressed, label, onDown, onUp }) {
  return (
    <g style={{ cursor: 'pointer' }} onPointerDown={onDown} onPointerUp={onUp} onPointerLeave={onUp}>
      <rect x={x - 26} y={y - 4} width="52" height="56" fill="transparent" />
      <line x1={x} y1={y} x2={x} y2={y + 10} stroke="var(--ink-2)" strokeWidth="1.6" />
      <line x1={x} y1={y + 36} x2={x} y2={y + 46} stroke="var(--ink-2)" strokeWidth="1.6" />
      <circle cx={x} cy={y + 12} r="2.5" fill="var(--ink-2)" /><circle cx={x} cy={y + 34} r="2.5" fill="var(--ink-2)" />
      <line x1={pressed ? x - 2 : x - 10} y1={pressed ? y + 13 : y + 10} x2={pressed ? x - 2 : x - 10} y2={pressed ? y + 33 : y + 36}
        stroke={pressed ? 'var(--red)' : 'var(--ink-2)'} strokeWidth="2.4" />
      <line x1={pressed ? x - 2 : x - 10} y1={y + 23} x2={x - 20} y2={y + 23} stroke={pressed ? 'var(--red)' : 'var(--ink-2)'} strokeWidth="1.6" />
      <text x={x + 8} y={y + 27} fontSize="12" fontWeight="700" fill={pressed ? 'var(--red)' : 'var(--ink)'}>{label}</text>
    </g>
  );
}

function Schematic({ s, api }) {
  const en = s.vEn >= VTH ? 1 : 0;
  const wire = (d, v, w = 2) => <path d={d} fill="none" stroke={lv(v)} strokeWidth={w} strokeLinejoin="round" />;
  const dot = (x, y, v) => <circle cx={x} cy={y} r="3.5" fill={lv(v)} />;
  const enPct = Math.max(0, Math.min(1, s.vEn / VDD));
  const modeTxt = { reset: '复位中', run: '运行 Flash 程序', download: '下载模式' }[s.mode];
  const modeCol = { reset: 'var(--red)', run: 'var(--green)', download: 'var(--amber)' }[s.mode];
  return (
    <svg viewBox="0 0 800 400" className="svg-text">
      {/* CH340 */}
      <rect x="20" y="50" width="120" height="290" rx="8" fill="var(--paper)" stroke="var(--line-2)" strokeWidth="1.5" />
      <text x="80" y="76" textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--ink)">CH340C</text>
      <text x="80" y="94" textAnchor="middle" fontSize="11" fill="var(--ink-3)">USB 转串口</text>
      <text x="132" y="114" textAnchor="end" fontSize="12" fontWeight="700" fill={lv(s.dtr)} fontFamily="JetBrains Mono, monospace">DTR#</text>
      <text x="132" y="274" textAnchor="end" fontSize="12" fontWeight="700" fill={lv(s.rts)} fontFamily="JetBrains Mono, monospace">RTS#</text>
      <text x="132" y="320" textAnchor="end" fontSize="11" fill="var(--ink-3)" fontFamily="JetBrains Mono, monospace">TXD/RXD</text>

      {/* DTR net: CH340 → R1 → Q1 base ; → Q2 emitter */}
      {wire('M140 110 H246', s.dtr)}{wire('M280 110 H332', s.dtr)}
      {wire('M200 110 V352 H362 V288', s.dtr)}
      {dot(200, 110, s.dtr)}
      <Res x={246} y={110} label="10kΩ" />
      {/* RTS net: CH340 → R2 → Q2 base ; → Q1 emitter */}
      {wire('M140 270 H246', s.rts)}{wire('M280 270 H332', s.rts)}
      {wire('M230 270 V180 H362 V128', s.rts)}
      {dot(230, 270, s.rts)}
      <Res x={246} y={270} label="10kΩ" />

      <Npn x={350} y={110} on={s.q1} label="Q1" />
      <Npn x={350} y={270} on={s.q2} label="Q2" />

      {/* EN net */}
      {wire('M362 92 V70 H640', en, 2.4)}
      <line x1="470" y1="22" x2="470" y2="36" stroke="var(--ink-2)" strokeWidth="1.6" />
      <text x="470" y="18" textAnchor="middle" fontSize="11" fill="var(--ink-3)">3V3</text>
      <Res x={470} y={36} vertical label="10kΩ" />
      {wire('M470 70 V70', en)}
      {dot(470, 70, en)}
      {/* capacitor */}
      {dot(525, 70, en)}
      <line x1="525" y1="70" x2="525" y2="98" stroke={lv(en)} strokeWidth="2" />
      <line x1="510" y1="98" x2="540" y2="98" stroke="var(--ink-2)" strokeWidth="2.4" />
      <line x1="510" y1="106" x2="540" y2="106" stroke="var(--ink-2)" strokeWidth="2.4" />
      <line x1="525" y1="106" x2="525" y2="124" stroke="var(--ink-2)" strokeWidth="1.6" />
      <Gnd x={525} y={124} />
      <text x="546" y="106" fontSize="10.5" fill="var(--ink-3)">C_EN</text>
      {/* EN button */}
      {dot(590, 70, en)}
      <PushBtn x={590} y={70} pressed={s.enBtn} label="EN" onDown={() => api.set({ enBtn: true })} onUp={() => s.enBtn && api.set({ enBtn: false })} />
      <Gnd x={590} y={116} />
      <text x="420" y="64" fontSize="12" fontWeight="700" fill={lv(en)} fontFamily="JetBrains Mono, monospace">EN {s.vEn.toFixed(2)}V</text>

      {/* GPIO0 net */}
      {wire('M362 252 V236 H430 V300 H640', s.gpio0, 2.4)}
      {dot(590, 300, s.gpio0)}
      <PushBtn x={590} y={300} pressed={s.bootBtn} label="BOOT" onDown={() => api.set({ bootBtn: true })} onUp={() => s.bootBtn && api.set({ bootBtn: false })} />
      <Gnd x={590} y={346} />
      <text x="440" y="294" fontSize="12" fontWeight="700" fill={lv(s.gpio0)} fontFamily="JetBrains Mono, monospace">GPIO0 = {s.gpio0}</text>

      {/* ESP32 */}
      <rect x="640" y="30" width="140" height="340" rx="10" fill="var(--chip-fill)" stroke="var(--chip-line)" strokeWidth="1.6" />
      <text x="710" y="58" textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--ink)">ESP32</text>
      <text x="650" y="74" fontSize="11" fill="var(--ink-2)" fontFamily="JetBrains Mono, monospace">EN</text>
      <text x="650" y="304" fontSize="11" fill="var(--ink-2)" fontFamily="JetBrains Mono, monospace">GPIO0</text>
      {/* EN voltage bar */}
      <rect x="700" y="100" width="22" height="140" rx="4" fill="var(--paper)" stroke="var(--line-2)" />
      <rect x="700" y={100 + 140 * (1 - enPct)} width="22" height={140 * enPct} rx="4" fill={en ? 'var(--hi)' : 'var(--lo)'} opacity=".75" />
      <line x1="694" x2="728" y1={100 + 140 * (1 - VTH / VDD)} y2={100 + 140 * (1 - VTH / VDD)} stroke="var(--ink)" strokeDasharray="3 2" />
      <text x="732" y={104 + 140 * (1 - VTH / VDD)} fontSize="10" fill="var(--ink-3)">阈值</text>
      <text x="711" y="256" textAnchor="middle" fontSize="10.5" fill="var(--ink-3)">V(EN)</text>
      <rect x="652" y="320" width="116" height="34" rx="6" fill={`color-mix(in srgb, ${modeCol} 14%, var(--paper))`} stroke={modeCol} strokeWidth="1.6" />
      <text x="710" y="342" textAnchor="middle" fontSize="13" fontWeight="700" fill={modeCol}>{modeTxt}</text>
    </svg>
  );
}

/* =========================================================
   Live scope (canvas)
   ========================================================= */
function Scope({ s }) {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = cv.clientWidth, h = cv.clientHeight;
    if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const css = getComputedStyle(document.documentElement);
    const C = (n) => css.getPropertyValue(n).trim();
    g.fillStyle = C('--term-bg'); g.fillRect(0, 0, w, h);
    const rows = [['DTR#', 'dtr', C('--amber')], ['RTS#', 'rts', C('--purple')], ['EN', 'en', C('--red')], ['GPIO0', 'g0', C('--blue')]];
    const left = 58, rh = (h - 20) / rows.length, span = 2500, tNow = s.t;
    g.font = '600 11px JetBrains Mono, monospace';
    // grid
    g.strokeStyle = C('--grid'); g.lineWidth = 1;
    for (let k = 0; k <= 10; k++) { const x = left + (w - left - 8) * k / 10; g.beginPath(); g.moveTo(x, 6); g.lineTo(x, h - 14); g.stroke(); }
    rows.forEach(([name, key, col], i) => {
      const y0 = 10 + i * rh, top = y0 + 8, bot = y0 + rh - 8;
      g.fillStyle = col; g.fillText(name, 8, (top + bot) / 2 + 4);
      if (key === 'en') {
        const yth = bot - (bot - top) * (VTH / VDD);
        g.setLineDash([4, 3]); g.strokeStyle = C('--ink-3'); g.beginPath(); g.moveTo(left, yth); g.lineTo(w - 8, yth); g.stroke(); g.setLineDash([]);
      }
      g.strokeStyle = col; g.lineWidth = 2; g.beginPath();
      s.hist.forEach((p, j) => {
        const x = left + (w - left - 8) * (1 - (tNow - p.t) / span);
        const v = key === 'en' ? p.en / VDD : p[key];
        const y = bot - (bot - top) * v;
        if (j === 0) g.moveTo(x, y); else g.lineTo(x, y);
      });
      g.stroke();
    });
    g.fillStyle = C('--ink-3'); g.font = '10px JetBrains Mono, monospace';
    g.fillText('-2.5s', left, h - 3); g.fillText('now', w - 30, h - 3);
  });
  return <canvas ref={ref} style={{ width: '100%', height: 220, display: 'block', borderRadius: 6 }} />;
}

/* =========================================================
   esptool timing analysis (analytic SVG)
   ========================================================= */
function analyze(capUF, delta) {
  const tau = R * capUF * 1e-6 * 1000; // ms
  const tRel = 100;
  const tc = tau > 0 ? tRel + tau * Math.log(1 / (1 - VTH / VDD)) : tRel;
  const g0Low = [tRel + delta, 150 + delta];
  const ok = tc >= g0Low[0] && tc + 1 <= g0Low[1];
  const reason = tc < g0Low[0]
    ? `EN 在 ${tc.toFixed(1)}ms 就越过阈值，此时 GPIO0 还没被拉低（${g0Low[0].toFixed(1)}ms 才拉低）→ 正常启动，下载失败`
    : tc + 1 > g0Low[1]
      ? `EN 上升太慢，${tc.toFixed(1)}ms 才越过阈值，GPIO0 已在 ${g0Low[1].toFixed(1)}ms 被释放 → 正常启动，下载失败`
      : `EN 在 ${tc.toFixed(1)}ms 越过阈值，此时 GPIO0 为低，并保持到 ${g0Low[1].toFixed(1)}ms → 成功进入下载模式`;
  return { tau, tc, g0Low, ok, reason };
}

function TimingChart({ capUF, delta }) {
  const a = analyze(capUF, delta);
  const T0 = -10, T1 = 280, W = 900, left = 70, right = 16;
  const X = (t) => left + (W - left - right) * (Math.min(Math.max(t, T0), T1) - T0) / (T1 - T0);
  const rows = [
    { name: 'DTR#', col: 'var(--amber)', seg: [[T0, 1], [0, 1], [100, 0], [150 + delta, 1]] },
    { name: 'RTS#', col: 'var(--purple)', seg: [[T0, 1], [0, 0], [100 + delta, 1]] },
    { name: 'GPIO0', col: 'var(--blue)', seg: [[T0, 1], [100 + delta, 0], [150 + delta, 1]] },
  ];
  const rowH = 46, top = 28;
  const digital = (seg, y0) => {
    let d = '';
    seg.forEach(([t, v], i) => {
      const x = X(t), y = y0 + (v ? 6 : rowH - 14);
      if (i === 0) d += `M${x} ${y}`; else { const py = y0 + (seg[i - 1][1] ? 6 : rowH - 14); d += ` L${x} ${py} L${x} ${y}`; }
    });
    return d + ` L${X(T1)} ${y0 + (seg[seg.length - 1][1] ? 6 : rowH - 14)}`;
  };
  // EN analog
  const enY0 = top + rows.length * rowH + 6, enH = 90;
  const VY = (v) => enY0 + enH - 6 - (enH - 16) * v / VDD;
  let enD = `M${X(T0)} ${VY(VDD)} L${X(0)} ${VY(VDD)} L${X(0)} ${VY(0.05)} L${X(100)} ${VY(0.05)}`;
  for (let t = 100; t <= T1; t += 0.5) {
    const v = a.tau > 0 ? VDD * (1 - Math.exp(-(t - 100) / a.tau)) : VDD;
    enD += ` L${X(t)} ${VY(v)}`;
  }
  const H = enY0 + enH + 34;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="svg-text">
      {/* time grid */}
      {Array.from({ length: 15 }, (_, i) => i * 20).map((t) => (
        <g key={t}><line x1={X(t)} x2={X(t)} y1={top - 6} y2={H - 26} stroke="var(--grid)" /><text x={X(t)} y={H - 10} fontSize="10" textAnchor="middle" fill="var(--ink-3)" fontFamily="JetBrains Mono, monospace">{t}ms</text></g>
      ))}
      {/* GPIO0 low window */}
      <rect x={X(a.g0Low[0])} y={top - 8} width={X(a.g0Low[1]) - X(a.g0Low[0])} height={H - top - 18} fill="color-mix(in srgb, var(--blue) 8%, transparent)" />
      {rows.map((r, i) => (
        <g key={r.name}>
          <text x={8} y={top + i * rowH + rowH / 2} fontSize="12" fontWeight="700" fill={r.col} fontFamily="JetBrains Mono, monospace">{r.name}</text>
          <path d={digital(r.seg, top + i * rowH)} fill="none" stroke={r.col} strokeWidth="2" />
        </g>
      ))}
      <text x={8} y={enY0 + enH / 2} fontSize="12" fontWeight="700" fill="var(--red)" fontFamily="JetBrains Mono, monospace">V(EN)</text>
      <line x1={left} x2={W - right} y1={VY(VTH)} y2={VY(VTH)} stroke="var(--ink-3)" strokeDasharray="4 3" />
      <text x={W - right - 4} y={VY(VTH) - 4} fontSize="10" textAnchor="end" fill="var(--ink-3)">阈值 ≈ 0.75·VDD</text>
      <path d={enD} fill="none" stroke="var(--red)" strokeWidth="2.2" />
      {/* sample marker */}
      {a.tc <= T1 && (
        <g>
          <line x1={X(a.tc)} x2={X(a.tc)} y1={top - 8} y2={H - 26} stroke={a.ok ? 'var(--green)' : 'var(--red)'} strokeWidth="1.6" strokeDasharray="5 3" />
          <circle cx={X(a.tc)} cy={VY(VTH)} r="5" fill={a.ok ? 'var(--green)' : 'var(--red)'} />
          <text x={X(a.tc) + 6} y={top - 12} fontSize="11.5" fontWeight="700" fill={a.ok ? 'var(--green)' : 'var(--red)'}>采样 GPIO0 @ {a.tc.toFixed(1)}ms</text>
        </g>
      )}
      {/* annotations */}
      <text x={X(0) + 4} y={top - 12} fontSize="10.5" fill="var(--ink-3)">setRTS(True) 复位</text>
      <text x={X(100) + 4} y={enY0 - 4} fontSize="10.5" fill="var(--ink-3)">setDTR(True)：EN 被释放</text>
    </svg>
  );
}

/* =========================================================
   page
   ========================================================= */
export default function AutoReset() {
  const [capIdx, setCapIdx] = useState(3);
  const [delta, setDelta] = useState(2);
  const capUF = CAPS[capIdx];
  const [s, api] = useLiveSim(capUF);
  const a = analyze(capUF, delta);

  const pinSwitch = (key, name) => (
    <Space direction="vertical" size={2}>
      <Space>
        <Typography.Text strong style={{ fontFamily: 'JetBrains Mono, monospace' }}>{name}</Typography.Text>
        <Switch checked={s[key] === 1} onChange={(v) => api.set({ [key]: v ? 1 : 0 })} checkedChildren="高" unCheckedChildren="低"
          style={{ background: s[key] ? 'var(--hi)' : 'var(--lo)' }} />
      </Space>
      <Typography.Text type="secondary" style={{ fontSize: 12, fontFamily: 'JetBrains Mono, monospace' }}>
        {`set${name.replace('#', '')}(${s[key] ? 'False' : 'True'})`}
      </Typography.Text>
    </Space>
  );

  return (
    <div className="page">
      <PageHead kicker="03 · 电路仿真" title="自动下载电路" desc="拨动 DTR/RTS，或者在原理图上按住 EN / BOOT 键，观察三极管、EN 电压和芯片状态的变化。" />

      <Row gutter={[14, 14]}>
        <Col xs={24} xl={15}>
          <Card size="small" title="原理图（实时）"
            extra={<Space wrap>{pinSwitch('dtr', 'DTR#')}{pinSwitch('rts', 'RTS#')}</Space>}>
            <div className="svg-wrap"><Schematic s={s} api={api} /></div>
          </Card>
        </Col>
        <Col xs={24} xl={9}>
          <Card size="small" title="示波器 · 最近 2.5 秒" style={{ marginBottom: 14 }}>
            <Scope s={s} />
            <Space wrap style={{ marginTop: 10 }}>
              <Button type="primary" icon={<PlayCircleOutlined />} onClick={() => api.runEsptool(delta)}>运行 esptool 复位时序</Button>
              <Button icon={<ApiOutlined />} onClick={() => api.openTerminal()}>模拟串口软件打开端口</Button>
            </Space>
            {s.lastSample && (
              <Alert style={{ marginTop: 10 }} showIcon type={s.mode === 'download' ? 'warning' : s.mode === 'run' ? 'success' : 'error'}
                message={<>最近一次复位释放：采样到 GPIO0 = <b>{s.lastSample.g}</b> → {s.mode === 'download' ? '下载模式' : s.mode === 'run' ? '正常运行' : '仍在复位'}</>} />
            )}
          </Card>
          <Card size="small" title="真值表">
            <table className="tt">
              <thead><tr><th>DTR#</th><th>RTS#</th><th>Q1</th><th>Q2</th><th>EN</th><th>GPIO0</th></tr></thead>
              <tbody>
                {[[1, 1], [0, 0], [1, 0], [0, 1]].map(([d, r]) => {
                  const q1 = d === 1 && r === 0, q2 = r === 1 && d === 0;
                  const cur = s.dtr === d && s.rts === r;
                  return (
                    <tr key={`${d}${r}`} className={cur ? 'cur' : ''}>
                      <td><span className={`lvl ${d ? 'h' : 'l'}`}>{d}</span></td><td><span className={`lvl ${r ? 'h' : 'l'}`}>{r}</span></td>
                      <td>{q1 ? <Tag color="blue">导通</Tag> : '—'}</td><td>{q2 ? <Tag color="blue">导通</Tag> : '—'}</td>
                      <td>{q1 ? <span className="lvl l">0 复位</span> : <span className="lvl h">1</span>}</td>
                      <td>{q2 ? <span className="lvl l">0</span> : <span className="lvl h">1</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>
        </Col>

        <Col span={24}>
          <Card size="small" title="esptool 时序分析：为什么 EN 上需要电容？"
            extra={<Tag color={a.ok ? 'success' : 'error'}>{a.ok ? '进入下载模式' : '下载失败'}</Tag>}>
            <Row gutter={24} style={{ marginBottom: 8 }}>
              <Col xs={24} md={12} style={{ paddingInline: 24 }}>
                <Typography.Text type="secondary">EN 电容 C（R = 10kΩ，τ = {a.tau.toFixed(1)}ms）</Typography.Text>
                <Slider min={0} max={CAPS.length - 1} value={capIdx} onChange={setCapIdx} tooltip={{ formatter: (i) => `${CAPS[i]} µF` }}
                  marks={Object.fromEntries(CAPS.map((c, i) => [i, `${c}µF`]))} />
              </Col>
              <Col xs={24} md={12} style={{ paddingInline: 24 }}>
                <Typography.Text type="secondary">setDTR → setRTS 之间的 USB 延迟 δ</Typography.Text>
                <Slider min={0.5} max={20} step={0.5} value={delta} onChange={setDelta} tooltip={{ formatter: (v) => `${v} ms` }}
                  marks={{ 1: '1ms', 5: '5ms', 10: '10ms', 20: '20ms' }} />
              </Col>
            </Row>
            <div className="svg-wrap"><TimingChart capUF={capUF} delta={delta} /></div>
            <Alert style={{ marginTop: 10 }} type={a.ok ? 'success' : 'error'} showIcon message={a.reason}
              description={capUF === 0 ? '没有电容时，setDTR(True) 那一刻 EN 立刻被释放，而 GPIO0 要等下一条 USB 请求才被拉低。这个"漏洞"只有靠电容来盖住。' : capUF >= 4.7 ? '电容太大也不行：EN 上升太慢，GPIO0 已经被释放了。esptool 连接失败时会换用更长的等待时间重试。' : undefined} />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
