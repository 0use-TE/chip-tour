import React from 'react';
import { Popover } from 'antd';
import { useNavigate } from 'react-router-dom';
import { TERMS } from '../content/glossary.js';

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const RE = new RegExp(`(${[...TERMS].sort((a, b) => b.t.length - a.t.length).map((x) => esc(x.t)).join('|')})`);
const MAP = Object.fromEntries(TERMS.map((x) => [x.t, x]));

function Term({ t, children, self }) {
  const nav = useNavigate();
  const x = MAP[t];
  return (
    <Popover
      trigger={['hover', 'click']}
      content={(
        <div className="term-pop">
          <b>{x.t}</b>
          <p>{x.d}</p>
          {x.to && x.to !== self && <button type="button" className="text-link" onClick={() => nav(x.to)}>去看相关课程 →</button>}
          <button type="button" className="text-link" onClick={() => nav(`/glossary?q=${encodeURIComponent(x.t)}`)}>术语表</button>
        </div>
      )}
    >
      <span className="gl-term" tabIndex={0}>{children}</span>
    </Popover>
  );
}

/**
 * 给一段纯文本里的术语加上悬停解释。同一篇课程里每个词只标第一次（used 由调用方在一次渲染里共享）。
 */
export function annotate(text, used, self) {
  if (typeof text !== 'string') return text;
  const parts = text.split(RE);
  return parts.map((p, i) => {
    if (i % 2 === 1 && MAP[p] && !used.has(p)) {
      used.add(p);
      return <Term key={i} t={p} self={self}>{p}</Term>;
    }
    return p;
  });
}
