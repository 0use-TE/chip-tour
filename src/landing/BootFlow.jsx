import React, { useEffect, useState } from 'react';
import { ReloadOutlined, ArrowRightOutlined } from '@ant-design/icons';
import { useInView } from './useInView.js';

export default function BootFlow({ data }) {
  const { stages: BOOT_STAGES, log: BOOT_LOG, monitor, resetBtn, tip } = data;
  const COLOR = Object.fromEntries(BOOT_STAGES.map((s) => [s.k, s.color]));
  const [n, setN] = useState(0);         // 已经打印了几行
  const [focus, setFocus] = useState(null);
  const [ref, inView] = useInView();
  const [run, setRun] = useState(0);

  useEffect(() => { if (inView && n === 0) setRun((r) => r + 1); /* 第一次进入视口时开始 */ }, [inView]); // eslint-disable-line
  useEffect(() => {
    if (!run) return undefined;
    setN(0);
    let i = 0;
    const id = setInterval(() => { i += 1; setN(i); if (i >= BOOT_LOG.length) clearInterval(id); }, 650);
    return () => clearInterval(id);
  }, [run, BOOT_LOG]);

  const cur = n > 0 ? BOOT_LOG[Math.min(n, BOOT_LOG.length) - 1].s : null;
  const active = focus || cur;

  return (
    <div ref={ref}>
      <div className="stage-row">
        {BOOT_STAGES.map((s, i) => (
          <React.Fragment key={s.k}>
            <button
              type="button"
              className={`stage-card ${active === s.k ? 'on' : ''}`}
              style={{ '--c': s.color }}
              onMouseEnter={() => setFocus(s.k)}
              onMouseLeave={() => setFocus(null)}
              onFocus={() => setFocus(s.k)}
              onBlur={() => setFocus(null)}
            >
              <div className="stage-no">第 {i + 1} 棒</div>
              <h3>{s.title}</h3>
              <div className="stage-tag">{s.tag}</div>
              <p>{s.text}</p>
            </button>
            {i < BOOT_STAGES.length - 1 && <div className="stage-arrow" aria-hidden><ArrowRightOutlined /></div>}
          </React.Fragment>
        ))}
      </div>

      <div className="monitor">
        <div className="monitor-bar">
          <span className="dots"><i /><i /><i /></span>
          <span>{monitor}</span>
          <button type="button" className="pill small" onClick={() => setRun((r) => r + 1)}><ReloadOutlined /> {resetBtn}</button>
        </div>
        <div className="monitor-body">
          {BOOT_LOG.slice(0, n).map((l, i) => (
            <div key={`${run}-${i}`} className={`mline ${focus && focus !== l.s ? 'dim' : ''}`} style={{ '--c': COLOR[l.s] }}>
              <code>{l.t}</code>
              {l.note && <span className="mnote">{l.note}</span>}
            </div>
          ))}
          {n < BOOT_LOG.length && <div className="mline"><code className="caret">▌</code></div>}
        </div>
      </div>
      <p className="muted small-note">{tip}</p>
    </div>
  );
}
