import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRightOutlined } from '@ant-design/icons';
import Section from '../landing/Section.jsx';
import { CHIPS, CHIP_ORDER, COMPARE, PICK } from '../content/chips/index.js';
import '../landing/landing.css';

const Score = ({ n }) => <span className="cmp-score">{[1, 2, 3].map((k) => <i key={k} className={k <= n ? 'on' : ''} />)}</span>;

export default function ChipCompare() {
  const nav = useNavigate();
  useEffect(() => { document.title = '三颗芯片怎么选 · chip-tour'; }, []);
  return (
    <main className="landing">
      <Section id="cmp" kicker="芯片 · 对比" title="ESP32、STM32、PY32 怎么选"
        lede="没有最好的芯片，只有最合适的。先看你要做什么，再看下面这张表。">
        <div className="pick-grid">
          {PICK.map((p) => (
            <button key={p.q} type="button" className="pick" onClick={() => nav(`/chip/${p.chip}`)}>
              <span className="q">{p.q}</span>
              <b>{CHIPS[p.chip].name}</b>
              <span className="why">{p.why}</span>
              <ArrowRightOutlined className="go" />
            </button>
          ))}
        </div>
        <div className="cmp-table frost">
          <table>
            <thead>
              <tr><th />{CHIP_ORDER.map((c) => <th key={c}><button type="button" onClick={() => nav(`/chip/${c}`)}>{CHIPS[c].name}</button><span>{CHIPS[c].tagline}</span></th>)}</tr>
            </thead>
            <tbody>
              {COMPARE.map((r) => (
                <tr key={r.k}>
                  <th>{r.k}</th>
                  {CHIP_ORDER.map((c) => <td key={c}>{r.score && <Score n={r.score[c]} />}{r.v[c]}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="muted small-note">数字都是常见型号（ESP32-WROOM-32、STM32F103C8T6、PY32F002A）的大概值，同一系列里还有更强或更弱的型号。</p>
      </Section>
    </main>
  );
}
