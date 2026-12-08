import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Input } from 'antd';
import { SearchOutlined, ArrowRightOutlined } from '@ant-design/icons';
import Section from '../landing/Section.jsx';
import { GLOSSARY } from '../content/glossary.js';
import '../landing/landing.css';

export default function Glossary() {
  const nav = useNavigate();
  const loc = useLocation();
  const [q, setQ] = useState(() => new URLSearchParams(loc.search).get('q') || '');
  useEffect(() => { document.title = '术语表 · chip-tour'; }, []);
  useEffect(() => { const v = new URLSearchParams(loc.search).get('q'); if (v !== null) setQ(v); }, [loc.search]);
  const k = q.trim().toLowerCase();
  const groups = Object.entries(GLOSSARY).map(([cat, list]) => [cat, list.filter(([t, d]) => !k || t.toLowerCase().includes(k) || d.toLowerCase().includes(k))]).filter(([, l]) => l.length);
  return (
    <main className="landing track-page">
      <Section id="glossary" kicker="术语表" title="看不懂的词，来这里查" lede="课程里第一次出现的术语带虚线下划线，鼠标放上去（手机上点一下）就能看到解释。">
        <Input size="large" allowClear prefix={<SearchOutlined />} placeholder="输入关键词，比如：开漏、纹波、CRC" value={q} onChange={(e) => setQ(e.target.value)} className="gl-search" />
        {groups.length === 0 && <p className="muted">没有找到"{q}"。试试搜索框（右上角），它会连课程正文一起搜。</p>}
        {groups.map(([cat, list]) => (
          <div key={cat} className="gl-group">
            <h3>{cat}</h3>
            <div className="gl-grid">
              {list.map(([t, d, to]) => (
                <div key={t} className="gl-item frost">
                  <b>{t}</b>
                  <p>{d}</p>
                  {to && <button type="button" className="text-link" onClick={() => nav(to)}>相关课程 <ArrowRightOutlined /></button>}
                </div>
              ))}
            </div>
          </div>
        ))}
      </Section>
    </main>
  );
}
