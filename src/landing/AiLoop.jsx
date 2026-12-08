import React from 'react';
import { AI_LOOP } from '../data/visual.js';

const CX = 500, CY = 160, RX = 390, RY = 112;
const ELL = `M${CX} ${CY - RY} A${RX} ${RY} 0 1 1 ${CX - 0.01} ${CY - RY}`;
const WHO = ['你', 'AI', '工具', '你', '你'];

export default function AiLoop() {
  return (
    <div className="ai-loop frost">
      <svg viewBox="0 0 1000 320" role="img" aria-label="和 AI 一起改代码的循环">
        <path d={ELL} fill="none" stroke="var(--rule)" strokeWidth="2" strokeDasharray="6 7" />
        <circle r="7" fill="var(--accent)">
          <animateMotion dur="10s" repeatCount="indefinite" path={ELL} />
        </circle>
        <text x={CX} y={CY - 6} textAnchor="middle" fontSize="26" fill="var(--ink)" style={{ fontFamily: 'var(--serif)' }}>一轮一轮地改</text>
        <text x={CX} y={CY + 22} textAnchor="middle" fontSize="13" fill="var(--ink-3)">很少一次就成功，这很正常</text>
        {AI_LOOP.map((n, i) => {
          const a = (-90 + i * 72) * (Math.PI / 180);
          const x = CX + Math.cos(a) * RX, y = CY + Math.sin(a) * RY;
          const ai = WHO[i] === 'AI';
          return (
            <g key={n.t} transform={`translate(${x} ${y})`}>
              <rect x="-112" y="-34" width="224" height="68" rx="14" fill={ai ? 'var(--accent)' : 'var(--paper-hi)'} stroke={ai ? 'none' : 'var(--rule)'} />
              <circle cx="-88" cy="0" r="15" fill={ai ? 'rgba(255,255,255,.2)' : 'var(--ink)'} />
              <text x="-88" y="5" textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff">{i + 1}</text>
              <text x="-64" y="-4" fontSize="15.5" fontWeight="700" fill={ai ? '#fff' : 'var(--ink)'}>{n.t}</text>
              <text x="-64" y="17" fontSize="12" fill={ai ? 'rgba(255,255,255,.85)' : 'var(--ink-3)'}>{n.s}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
