import React, { useState } from 'react';
import { ReloadOutlined } from '@ant-design/icons';
import { TREE, TREE_EDGES } from '../data/visual.js';

const BW = 236, QH = 78, AH = 86;

/** 可以一步步点着走的"上传失败排查"流程图 */
export default function TroubleTree() {
  const [path, setPath] = useState(['q1']);
  const cur = path[path.length - 1];
  const onPath = (id) => path.includes(id);
  const edgeOn = (a, b) => { const i = path.indexOf(a); return i >= 0 && path[i + 1] === b; };
  const answer = (from, to) => { if (from === cur) setPath([...path, to]); };
  const done = TREE[cur].kind === 'a';

  return (
    <div className="tree frost">
      <div className="tree-bar">
        <span>上传或运行出问题了？从最上面开始，点答案往下走</span>
        <button type="button" className="pill small" onClick={() => setPath(['q1'])}><ReloadOutlined /> 重新开始</button>
      </div>
      <svg viewBox="0 0 1320 540" className="tree-svg" role="img" aria-label="上传失败排查流程图">
        {TREE_EDGES.map(([a, b, label]) => {
          const A = TREE[a], B = TREE[b];
          const y1 = A.y + QH / 2, y2 = B.y - (B.kind === 'q' ? QH : AH) / 2;
          const my = (y1 + y2) / 2;
          const d = `M${A.x} ${y1} V${my} H${B.x} V${y2}`;
          const on = edgeOn(a, b);
          const avail = a === cur;
          const lx = B.x, ly = my;
          return (
            <g key={a + b}>
              <path d={d} fill="none" stroke={on ? 'var(--accent)' : avail ? 'var(--ink-2)' : 'var(--rule)'} strokeWidth={on ? 3 : 1.6} markerEnd="url(#tree-arrow)" />
              <g
                className={`tree-ans ${avail ? 'avail' : ''} ${on ? 'on' : ''}`} transform={`translate(${lx} ${ly})`}
                onClick={() => answer(a, b)} role={avail ? 'button' : undefined} tabIndex={avail ? 0 : -1}
                onKeyDown={(e) => e.key === 'Enter' && answer(a, b)}
              >
                <rect x={-34} y={-14} width="68" height="28" rx="14" />
                <text y="5" textAnchor="middle" fontSize="13" fontWeight="600">{label}</text>
              </g>
            </g>
          );
        })}
        <defs>
          <marker id="tree-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill="var(--ink-3)" />
          </marker>
        </defs>
        {Object.entries(TREE).map(([id, n]) => {
          const h = n.kind === 'q' ? QH : AH;
          const cls = `tree-node ${n.kind} ${onPath(id) ? 'path' : ''} ${cur === id ? 'cur' : ''}`;
          return (
            <foreignObject key={id} x={n.x - BW / 2} y={n.y - h / 2} width={BW} height={h}>
              <div className={cls} xmlns="http://www.w3.org/1999/xhtml">
                <b>{n.kind === 'q' ? '？ ' : '→ '}{n.title}</b>
                <span>{n.sub}</span>
              </div>
            </foreignObject>
          );
        })}
      </svg>
      {done && (
        <div className="tree-result">
          <b>{TREE[cur].title}</b>：{TREE[cur].sub}
          <span className="muted">　还是不行？把串口日志和你的接线一起发给 AI。</span>
        </div>
      )}
    </div>
  );
}
