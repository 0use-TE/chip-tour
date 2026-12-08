import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Drawer, Segmented, Space, Tag, Tooltip, Typography } from 'antd';
import { CaretRightOutlined, LeftOutlined, PauseOutlined, RightOutlined, ArrowRightOutlined } from '@ant-design/icons';

const TAG_COLOR = { amber: 'orange', red: 'red', blue: 'blue', accent: 'cyan', purple: 'purple', green: 'green' };

/**
 * Interactive SVG block diagram.
 * nodes: { id, x, y, w, h, label, sub, kind, dashed }
 * groups: { id, x, y, w, h, label, sub, kind }
 * edges: { id, pts, label, labelAt, noArrow }
 * flows: { id, name, color, steps: [{ nodes, edges, cap }] }
 * info: { [id]: { kicker, title, tags: [[text, color]], points: [html], figure: html, link, linkText } }
 */
export default function ArchDiagram({ width, height, nodes, groups = [], edges, flows = [], info = {}, decor = null, initialFlow = null, autoPlay = true }) {
  const navigate = useNavigate();
  const stageRef = useRef(null);
  const [flowId, setFlowId] = useState(initialFlow);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(autoPlay && !!initialFlow);
  const [selected, setSelected] = useState(null);

  const flow = flows.find((f) => f.id === flowId) || null;
  const cur = flow ? flow.steps[step] : null;

  useEffect(() => {
    if (!playing || !flow) return undefined;
    const t = setInterval(() => {
      setStep((s) => {
        if (s >= flow.steps.length - 1) { setPlaying(false); return s; }
        return s + 1;
      });
    }, 2600);
    return () => clearInterval(t);
  }, [playing, flow]);

  const trail = useMemo(() => (flow ? new Set(flow.steps.slice(0, step).flatMap((s) => s.edges)) : new Set()), [flow, step]);
  const onNodes = new Set(cur?.nodes || []);
  const onEdges = new Set(cur?.edges || []);
  const focus = !!cur;

  function chooseFlow(id) {
    setSelected(null);
    if (id === 'none') { setFlowId(null); setPlaying(false); return; }
    setFlowId(id); setStep(0); setPlaying(true);
  }

  const d = selected ? info[selected] : null;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 12 }}>
        <Segmented
          value={flowId || 'none'}
          onChange={chooseFlow}
          options={[
            { value: 'none', label: '静态结构' },
            ...flows.map((f) => ({
              value: f.id,
              label: <span><span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 4, background: f.color, marginRight: 6, verticalAlign: 1 }} />{f.name}</span>,
            })),
          ]}
        />
        {flow && (
          <Space size={6}>
            <Button size="small" icon={<LeftOutlined />} disabled={step === 0} onClick={() => { setPlaying(false); setStep(step - 1); }} />
            <Typography.Text type="secondary" style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, minWidth: 60, display: 'inline-block', textAlign: 'center' }}>
              {step + 1} / {flow.steps.length}
            </Typography.Text>
            <Button size="small" icon={<RightOutlined />} disabled={step === flow.steps.length - 1} onClick={() => { setPlaying(false); setStep(step + 1); }} />
            <Tooltip title={playing ? '暂停' : '播放'}>
              <Button size="small" type={playing ? 'default' : 'primary'} icon={playing ? <PauseOutlined /> : <CaretRightOutlined />}
                onClick={() => { if (!playing && step >= flow.steps.length - 1) setStep(0); setPlaying(!playing); }} />
            </Tooltip>
          </Space>
        )}
      </div>

      <div className="sheet" ref={stageRef} style={{ '--fc': flow?.color || 'var(--blue)' }} onClick={() => setSelected(null)}>
        <svg viewBox={`0 0 ${width} ${height}`} className={`dg-svg ${focus ? 'focus' : ''}`}>
          <defs>
            <marker id="dgArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" fill="context-stroke" />
            </marker>
          </defs>
          {groups.map((g) => (
            <g key={g.id} className={`dg-group ${g.kind || ''}`}>
              <rect x={g.x} y={g.y} width={g.w} height={g.h} rx="10" />
              <text x={g.x + 16} y={g.y + 26} className="gl">{g.label}</text>
              {g.sub && <text x={g.x + 16} y={g.y + 43} className="gs">{g.sub}</text>}
            </g>
          ))}
          {decor}
          {edges.map((e) => {
            const dd = e.pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
            const [lx, ly] = e.labelAt || midOf(e.pts);
            const cls = `dg-edge ${onEdges.has(e.id) ? 'on' : ''} ${trail.has(e.id) && !onEdges.has(e.id) ? 'trail' : ''}`;
            return (
              <g key={e.id} className={cls}>
                <path className="base" d={dd} />
                <path className="flow" d={dd} markerEnd={e.noArrow ? undefined : 'url(#dgArr)'} />
                {e.label && <text x={lx} y={ly - 6} className="el" textAnchor="middle">{e.label}</text>}
              </g>
            );
          })}
          {nodes.map((n) => {
            const cy = n.y + n.h / 2;
            return (
              <g key={n.id} className={`dg-node ${n.kind || ''} ${onNodes.has(n.id) ? 'on' : ''} ${selected === n.id ? 'sel' : ''}`}
                tabIndex={0} role="button" aria-label={n.label || n.id}
                onClick={(ev) => { ev.stopPropagation(); setSelected(selected === n.id ? null : n.id); }}
                onKeyDown={(ev) => { if (ev.key === 'Enter') setSelected(n.id); }}>
                <rect className="bg" x={n.x} y={n.y} width={n.w} height={n.h} rx="6" />
                {n.label && <text x={n.x + n.w / 2} y={n.sub ? cy - 2 : cy + 5} className="nl" textAnchor="middle">{n.label}</text>}
                {n.sub && <text x={n.x + n.w / 2} y={cy + 15} className="ns" textAnchor="middle">{n.sub}</text>}
              </g>
            );
          })}
        </svg>

        {cur && (
          <div className="dg-cap" key={`${flowId}-${step}`} style={{ '--fc': flow.color }}>
            <span className="n">{step + 1}/{flow.steps.length}</span>{cur.cap}
          </div>
        )}

        <Drawer
          open={!!d}
          onClose={() => setSelected(null)}
          getContainer={false}
          mask={false}
          width={340}
          rootStyle={{ position: 'absolute' }}
          title={d && <div><Typography.Text type="secondary" style={{ fontSize: 12, fontWeight: 500 }}>{d.kicker}</Typography.Text><div>{d.title}</div></div>}
          onClick={(e) => e.stopPropagation()}
        >
          {d && (
            <>
              {d.tags && <div style={{ marginBottom: 12 }}>{d.tags.map(([t, c]) => <Tag key={t} color={TAG_COLOR[c]} style={{ marginBottom: 4 }}>{t}</Tag>)}</div>}
              {d.figure && <div dangerouslySetInnerHTML={{ __html: d.figure }} />}
              <ul style={{ paddingLeft: 18, margin: '0 0 16px' }}>
                {(d.points || []).map((p, i) => <li key={i} style={{ margin: '6px 0' }} dangerouslySetInnerHTML={{ __html: p }} />)}
              </ul>
              {d.link && <Button type="primary" onClick={() => navigate(d.link)} icon={<ArrowRightOutlined />} iconPosition="end">{d.linkText || '深入了解'}</Button>}
            </>
          )}
        </Drawer>
      </div>
    </div>
  );
}

function midOf(pts) {
  let best = 0, at = pts[0];
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
    const L = Math.hypot(bx - ax, by - ay);
    if (L > best) { best = L; at = [(ax + bx) / 2, (ay + by) / 2]; }
  }
  return at;
}
