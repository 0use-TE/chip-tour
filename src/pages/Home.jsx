import React from 'react';
import { useSearchParams } from 'react-router-dom';
import ArchDiagram from '../components/ArchDiagram.jsx';
import PageHead from '../components/PageHead.jsx';
import { groups, nodes, edges, flows, info, decorSvg } from '../data/arch-data.js';

export default function Home() {
  const [q] = useSearchParams();
  return (
    <div className="page">
      <PageHead kicker="ESP32 · 系统架构" title="从电脑到 Flash，一张图看懂" desc="点击任意模块查看说明，选择上方的流程观看动画演示。" />
      <ArchDiagram
        width={1300} height={680}
        groups={groups} nodes={nodes} edges={edges} flows={flows} info={info}
        decor={<g dangerouslySetInnerHTML={{ __html: decorSvg }} />}
        initialFlow={q.get('flow') || 'boot'}
      />
    </div>
  );
}
