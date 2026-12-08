import React, { useEffect, useRef, useState } from 'react';
import { PauseOutlined, CaretRightOutlined } from '@ant-design/icons';
import { useInView } from './useInView.js';

const C = { ink: 'var(--ink)', mute: 'var(--ink-3)', line: 'var(--rule)', acc: 'var(--accent)', ctl: 'var(--k-ctl)', dig: 'var(--k-dig)', ok: 'var(--ok)' };

function Laptop({ on, bin }) {
  return (
    <g transform="translate(40 66)">
      <rect x="10" y="0" width="140" height="92" rx="8" fill="var(--paper-hi)" stroke={on ? C.acc : C.ink} strokeWidth={on ? 2.5 : 1.6} />
      <rect x="20" y="10" width="120" height="70" rx="3" fill={on ? 'var(--accent-soft)' : 'var(--paper-lo)'} />
      <path d="M0 100 h160 l-10 12 h-140 z" fill="var(--paper-hi)" stroke={C.ink} strokeWidth="1.6" strokeLinejoin="round" />
      <text x="80" y="38" textAnchor="middle" className="svg-mono" fontSize="11" fill={C.mute}>sketch.ino</text>
      {bin && (
        <g className="pop-in">
          <rect x="52" y="46" width="56" height="24" rx="4" fill={C.acc} />
          <text x="80" y="62" textAnchor="middle" className="svg-mono" fontSize="12" fill="#fff" fontWeight="700">.bin</text>
        </g>
      )}
      <text x="80" y="140" textAnchor="middle" fontSize="15" fontWeight="600" fill={C.ink}>电脑</text>
    </g>
  );
}

function Btn({ x, y, label, down, color }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-24" y="-16" width="48" height="32" rx="6" fill="var(--paper-hi)" stroke={down ? color : C.ink} strokeWidth={down ? 2.5 : 1.4} />
      <circle r="9" cy={down ? 2 : 0} fill={down ? color : '#3a372f'} style={{ transition: 'all .2s' }} />
      <text y="34" textAnchor="middle" fontSize="12" fontWeight="600" fill={down ? color : C.mute}>{label}</text>
    </g>
  );
}

export default function UploadFlow({ data }) {
  const { steps: UPLOAD_STEPS, fig, tail } = data;
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [ref, inView] = useInView();
  const timer = useRef();

  useEffect(() => {
    if (!playing || !inView) return undefined;
    timer.current = setTimeout(() => setStep((s) => (s + 1) % UPLOAD_STEPS.length), 3600);
    return () => clearTimeout(timer.current);
  }, [step, playing, inView]);

  const k = UPLOAD_STEPS[Math.min(step, UPLOAD_STEPS.length - 1)].k;
  const wire = (on, color = C.acc) => ({ stroke: on ? color : C.line, strokeWidth: on ? 3 : 2, className: on ? 'dash-run' : '' });
  const chipStatus = { compile: '睡着…', reset: '等待下载', write: '正在写入', run: '运行中' }[k];
  const statusColor = { compile: C.mute, reset: C.ctl, write: C.dig, run: C.ok }[k];

  return (
    <div ref={ref}>
      <div className="flow-card frost">
        <svg viewBox="0 0 1000 300" className="flow-svg" role="img" aria-label="上传程序示意图">
          {/* 线路 */}
          <path d="M200 150 H330" fill="none" {...wire(k === 'reset' || k === 'write')} />
          <text x="265" y="138" textAnchor="middle" fontSize="12" fill={C.mute}>{fig.link1}</text>
          <path d="M470 150 H560" fill="none" {...wire(k === 'write')} />
          <text x="515" y="138" textAnchor="middle" fontSize="12" fill={C.mute}>{fig.link2}</text>
          <path d="M760 150 H820" fill="none" {...wire(k === 'write' || k === 'run', k === 'run' ? C.ok : C.acc)} />
          {/* 替你按键 */}
          {fig.keys ? (
            <>
              <path d="M400 190 V250 H610" fill="none" {...wire(k === 'reset' || k === 'run', C.ctl)} />
              <path d="M400 250 H690" fill="none" {...wire(k === 'reset', C.ctl)} />
            </>
          ) : (
            <path d="M400 190 V250 H660 V210" fill="none" {...wire(k === 'reset' || k === 'run', C.ctl)} />
          )}

          {k === 'write' && [0, 1, 2].map((i) => (
            <rect key={i} x="-8" y="-5" width="16" height="10" rx="2" fill={C.acc}>
              <animateMotion dur="1.5s" repeatCount="indefinite" begin={`${i * 0.5}s`} path="M200 150 H830" />
            </rect>
          ))}

          <Laptop on={k === 'compile'} bin />

          {/* 转串口芯片 */}
          <g transform="translate(330 110)">
            <rect width="140" height="80" rx="10" fill="var(--paper-hi)" stroke={k === 'reset' || k === 'write' ? C.acc : C.ink} strokeWidth={k === 'reset' || k === 'write' ? 2.5 : 1.6} />
            <text x="70" y="36" textAnchor="middle" fontSize="15" fontWeight="600" fill={C.ink}>{fig.mid[0]}</text>
            <text x="70" y="58" textAnchor="middle" className="svg-mono" fontSize="11" fill={C.mute}>{fig.mid[1]}</text>
          </g>

          {/* ESP32 */}
          <g transform="translate(560 90)">
            <rect width="200" height="120" rx="12" fill="#2b2823" />
            <rect x="14" y="14" width="172" height="92" rx="6" fill="none" stroke="rgba(255,255,255,.18)" />
            <text x="100" y="48" textAnchor="middle" fontSize="18" fontWeight="700" fill="#f6f1e6">{fig.chip}</text>
            <rect x="40" y="64" width="120" height="26" rx="13" fill={statusColor} className="status-pill" />
            <text x="100" y="82" textAnchor="middle" fontSize="13" fontWeight="600" fill="#fff">{chipStatus}</text>
          </g>

          {/* Flash */}
          <g transform="translate(820 100)">
            <rect width="140" height="100" rx="10" fill="var(--paper-hi)" stroke={k === 'write' ? C.acc : k === 'run' ? C.ok : C.ink} strokeWidth={k === 'write' || k === 'run' ? 2.5 : 1.6} />
            <text x="70" y="32" textAnchor="middle" fontSize="15" fontWeight="600" fill={C.ink}>{fig.flash}</text>
            <rect x="20" y="50" width="100" height="14" rx="7" fill="var(--paper-lo)" />
            <rect x="20" y="50" height="14" rx="7" fill={k === 'run' ? C.ok : C.acc} className={k === 'write' ? 'fill-grow' : ''} width={k === 'run' ? 100 : k === 'write' ? 100 : 0} />
            <text x="70" y="86" textAnchor="middle" fontSize="12" fill={C.mute}>{k === 'run' ? '程序已就位' : k === 'write' ? '写入中…' : '你的程序放这'}</text>
          </g>

          {fig.keys && <Btn x={610} y={250} label={fig.keys[0]} down={k === 'reset' || k === 'run'} color={C.ctl} />}
          {fig.keys && <Btn x={690} y={250} label={fig.keys[1]} down={k === 'reset'} color={C.ctl} />}
          <text x={fig.keys ? 400 : 530} y={fig.keys ? 280 : 272} textAnchor="middle" fontSize="12" fill={k === 'reset' || k === 'run' ? C.ctl : C.mute}>{fig.ctl}</text>
        </svg>
        <div className="flow-term"><span className="prompt">›</span> <span key={step} className="typed">{UPLOAD_STEPS[step].see}</span></div>
      </div>

      <div className="step-row">
        {UPLOAD_STEPS.map((s, i) => (
          <button key={s.k} type="button" className={`step-card ${i === step ? 'on' : ''}`} onClick={() => { setStep(i); setPlaying(false); }}>
            <div className="step-no">{String(i + 1).padStart(2, '0')}<span>{s.who}</span></div>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
            {i === step && playing && <i className="step-bar" />}
          </button>
        ))}
      </div>
      <div className="flow-ctl">
        <button type="button" className="pill" onClick={() => setPlaying((p) => !p)}>
          {playing ? <><PauseOutlined /> 暂停</> : <><CaretRightOutlined /> 自动播放</>}
        </button>
        <span className="muted">{tail}</span>
      </div>
    </div>
  );
}
