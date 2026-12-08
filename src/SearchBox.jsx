import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Modal, Input } from 'antd';
import { useNavigate } from 'react-router-dom';
import { SearchOutlined, EnterOutlined } from '@ant-design/icons';
import { TRACKS, ALL_DEEP } from './content/tracks.js';
import { TERMS } from './content/glossary.js';

// 搜索索引：栏目、课程（标题、一句话、要点）、术语。课程内容在第一次打开搜索时才加载。
function baseIndex() {
  const out = [];
  TRACKS.forEach((t) => {
    out.push({ to: t.path, title: t.title, where: t.label, body: t.lede });
    t.items.forEach((i) => out.push({ to: i.to, title: i.t, where: t.label, body: i.d }));
  });
  ALL_DEEP.filter((d) => d.chip).forEach((d) => out.push({ to: d.to, title: `${d.chip.toUpperCase()} ${d.t}`, where: '芯片 · 进阶', body: d.d }));
  TERMS.forEach((x) => out.push({ to: `/glossary?q=${encodeURIComponent(x.t)}`, title: x.t, where: '术语', body: x.d }));
  return out;
}

export default function SearchBox({ open, onClose }) {
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [lessons, setLessons] = useState(null);
  const [cur, setCur] = useState(0);
  const inputRef = useRef(null);
  useEffect(() => {
    if (!open) return;
    setQ(''); setCur(0);
    if (!lessons) {
      import('./content/lessons/index.js').then(({ LESSONS }) => {
        setLessons(Object.entries(LESSONS).map(([to, L]) => ({
          to, title: L.title, where: L.kicker, body: [L.one, ...(L.points || []).map((p) => `${p.t} ${p.d}`), ...(L.pits || []).map((p) => `${p.bad} ${p.good}`)].join(' '),
        })));
      });
    }
    setTimeout(() => inputRef.current?.focus(), 60);
  }, [open, lessons]);
  const index = useMemo(() => {
    const b = baseIndex();
    if (!lessons) return b;
    const has = new Set(lessons.map((l) => l.to));
    return [...lessons, ...b.filter((x) => !has.has(x.to))];
  }, [lessons]);
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const results = useMemo(() => {
    if (!words.length) return [];
    return index.map((x) => {
      const ti = x.title.toLowerCase(), bo = (x.body || '').toLowerCase();
      if (!words.every((w) => ti.includes(w) || bo.includes(w))) return null;
      const score = words.reduce((s, w) => s + (ti.includes(w) ? 10 : 0) + (ti.startsWith(w) ? 5 : 0) + (bo.includes(w) ? 1 : 0), 0) + (x.where === '术语' ? 2 : 0);
      let snip = x.body || '';
      const at = snip.toLowerCase().indexOf(words[0]);
      if (at > 30) snip = `…${snip.slice(at - 20)}`;
      return { ...x, score, snip: snip.slice(0, 90) };
    }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 30);
  }, [index, q]); // eslint-disable-line react-hooks/exhaustive-deps
  const go = (r) => { if (!r) return; onClose(); nav(r.to); };
  const onKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setCur((c) => Math.min(results.length - 1, c + 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setCur((c) => Math.max(0, c - 1)); }
    if (e.key === 'Enter') go(results[cur]);
  };
  return (
    <Modal open={open} onCancel={onClose} footer={null} closable={false} width={640} className="search-modal" destroyOnClose>
      <Input ref={inputRef} size="large" prefix={<SearchOutlined />} placeholder="搜索课程、术语……比如：降压、CRC、开漏" value={q} onChange={(e) => { setQ(e.target.value); setCur(0); }} onKeyDown={onKey} allowClear />
      <div className="sr-list">
        {!words.length && <div className="sr-empty">输入关键词开始搜索。快捷键：<kbd>Ctrl</kbd> + <kbd>K</kbd> 或 <kbd>/</kbd></div>}
        {words.length > 0 && !results.length && <div className="sr-empty">{lessons ? '没有找到，换个说法试试。' : '正在加载课程内容……'}</div>}
        {results.map((r, i) => (
          <button key={`${r.to}-${r.title}`} type="button" className={`sr-item ${i === cur ? 'on' : ''}`} onMouseEnter={() => setCur(i)} onClick={() => go(r)}>
            <span className="sr-where">{r.where}</span>
            <b>{r.title}</b>
            <span className="sr-snip">{r.snip}</span>
            {i === cur && <EnterOutlined className="sr-enter" />}
          </button>
        ))}
      </div>
    </Modal>
  );
}
