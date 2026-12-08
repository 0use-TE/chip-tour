import React from 'react';
import { ArrowRightOutlined } from '@ant-design/icons';
import Icon from './icons.jsx';

/** "ESP32 ≈ 一台缩小的电脑"对照图 */
export default function Analogy({ rows: ANALOGY, chip = 'ESP32', onPart, onLink }) {
  return (
    <div className="analogy frost">
      <div className="an-head">
        <span className="pc"><svg viewBox="0 0 40 30" width="34"><rect x="3" y="2" width="34" height="21" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M14 28h12M20 23v5" stroke="currentColor" strokeWidth="1.8" /></svg>你的电脑</span>
        <span className="mid">≈</span>
        <span className="esp"><svg viewBox="0 0 40 30" width="34"><rect x="2" y="7" width="36" height="16" rx="2" fill="#2b2823" /><rect x="5" y="9.5" width="14" height="11" rx="1" fill="#c9cdd0" />{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <circle key={i} cx={6 + i * 4.2} cy="5" r="1.2" fill="#d6ad5a" />)}</svg>{chip} 开发板</span>
      </div>
      {ANALOGY.map((r) => {
        const go = () => (r.part ? onPart(r.part) : r.link ? onLink(r.link) : null);
        return (
          <div key={r.esp} className="an-row">
            <div className="an-pc">
              <Icon name={r.icon} size={26} />
              <div><b>{r.pc}</b><span>{r.pcSpec}</span></div>
            </div>
            <div className="an-link" aria-hidden><i /><ArrowRightOutlined /></div>
            <button type="button" className={`an-esp ${r.na ? 'na' : ''}`} onClick={go} disabled={!r.part && !r.link} title={r.part ? '在板子上看' : r.link ? '看引脚地图' : undefined}>
              <Icon name={r.icon} size={26} />
              <div><b>{r.esp}</b><span>{r.espSpec}</span></div>
              <em>{r.note}</em>
            </button>
          </div>
        );
      })}
      <div className="an-foot">点右边任意一项，会带你到板子或引脚地图里看实物</div>
    </div>
  );
}
