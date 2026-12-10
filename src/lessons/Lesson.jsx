import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { message } from 'antd';
import { ArrowLeftOutlined, ArrowRightOutlined, CopyOutlined, CheckCircleFilled, CloseCircleFilled } from '@ant-design/icons';
import Quiz from '../landing/Quiz.jsx';
import { annotate } from './Term.jsx';
import { markSeen, saveQuiz } from '../lib/progress.js';
import { LESSONS } from '../content/lessons/index.js';
import { ChipShelf } from '../content/lessons/chips.jsx';
import { PHOTOS } from '../content/photos.js';
import '../landing/landing.css';
import './lessons.css';

/**
 * 一篇课程的固定套路：
 * 一句大白话 → 一张能点能动的大图 → 要点 → 常见的坑 → 跟 AI 怎么说 → 小测验
 */
export default function Lesson({ path, data, vsName }) {
  const L = data || LESSONS[path];
  const nav = useNavigate();
  useEffect(() => { document.title = `${L.title} · chip-tour`; markSeen(path); }, [L.title, path]);
  const used = new Set();
  const Fig = L.Fig;
  const copy = async () => {
    try { await navigator.clipboard.writeText(L.ai); message.success('已复制'); } catch { message.info('请手动选中复制'); }
  };
  const list = data ? [] : Object.keys(LESSONS).filter((k) => k.split('/')[1] === path.split('/')[1]);
  const i = list.indexOf(path);
  const prev = list[i - 1], next = list[i + 1];

  return (
    <article className="lesson">
      <header className="ls-head">
        <div className="sec-kicker"><b>{L.no}</b>{L.kicker}</div>
        <h1>{L.title}</h1>
        <p className="ls-one">{annotate(L.one, used, path)}</p>
      </header>

      <section className="ls-fig"><Fig key={path} /></section>

      {L.real && <RealDrawing key={path} r={L.real} />}

      {!data && PHOTOS[path] && <Photos list={PHOTOS[path]} />}

      {L.diff && (
        <section className="ls-sec">
          <h2>和 ESP32 有什么不同</h2>
          <div className="cmp-table frost">
            <table>
              <thead><tr><th /><th>ESP32</th><th>{vsName}</th></tr></thead>
              <tbody>{L.diff.map(([k, a, b]) => <tr key={k}><th>{k}</th><td>{a}</td><td><b>{b}</b></td></tr>)}</tbody>
            </table>
          </div>
        </section>
      )}

      {L.chips && (
        <section className="ls-sec">
          <h2>常用芯片：引脚和接法</h2>
          <ChipShelf key={path} ids={L.chips} />
        </section>
      )}

      {L.points && (
        <section className="ls-sec">
          <h2>要点</h2>
          <div className="ls-points">
            {L.points.map((p, k) => (
              <div key={p.t} className="ls-point"><span>{k + 1}</span><b>{p.t}</b><p>{annotate(p.d, used, path)}</p></div>
            ))}
          </div>
        </section>
      )}

      {L.pits && (
        <section className="ls-sec">
          <h2>常见的坑</h2>
          <div className="ls-pits">
            {L.pits.map((p) => (
              <div key={p.bad} className="ls-pit">
                <div className="bad"><CloseCircleFilled /> {p.bad}</div>
                <div className="good"><CheckCircleFilled /> {p.good}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {L.ai && (
        <section className="ls-sec">
          <h2>跟 AI 这么说</h2>
          <div className="prompt-card">
            <div className="prompt-bar"><span>{L.aiNote || '复制下来，把方括号里的换成你的情况'}</span><button type="button" className="pill small light" onClick={copy}><CopyOutlined /> 复制</button></div>
            <pre>{L.ai}</pre>
          </div>
        </section>
      )}

      {L.quiz && (
        <section className="ls-sec">
          <h2>小测验</h2>
          <Quiz key={path} items={L.quiz} onDone={(sc) => saveQuiz(path, sc, L.quiz.length)} />
        </section>
      )}

      <nav className="ls-nav">
        {prev ? <button type="button" className="ls-nb" onClick={() => nav(prev)}><ArrowLeftOutlined /><span>上一篇</span><b>{LESSONS[prev].title}</b></button> : <span />}
        {next ? <button type="button" className="ls-nb next" onClick={() => nav(next)}><span>下一篇</span><b>{LESSONS[next].title}</b><ArrowRightOutlined /></button> : <span />}
      </nav>
    </article>
  );
}

/** 用 tscircuit 生成的真实原理图 / PCB（静态 SVG，见 tools/circuits） */
function RealDrawing({ r }) {
  const [v, setV] = useState('sch');
  return (
    <section className="ls-sec">
      <h2>真实画法：{r.title}</h2>
      <div className="real-box frost">
        <div className="real-tabs">
          {[['sch', '原理图'], ['pcb', 'PCB 布局']].map(([k, t]) => (
            <button key={k} type="button" className={v === k ? 'on' : ''} onClick={() => setV(k)}>{t}</button>
          ))}
        </div>
        <a className={`real-view ${v}`} href={v === 'sch' ? r.sch : r.pcb} target="_blank" rel="noreferrer" title="点开看大图"><img src={v === 'sch' ? r.sch : r.pcb} alt={`${r.title} ${v === 'sch' ? '原理图' : 'PCB'}`} /></a>
        <ul className="real-notes">{(v === 'sch' ? r.schNotes : r.pcbNotes).map((n) => <li key={n}>{n}</li>)}</ul>
        <p className="real-src">点图可以打开大图。用 <a href="https://github.com/tscircuit/tscircuit" target="_blank" rel="noreferrer">tscircuit</a> 以代码描述电路后自动生成，源文件在仓库 tools/circuits/src/。</p>
      </div>
    </section>
  );
}

/** 实物照片（维基共享资源），每张都标作者、协议和来源 */
function Photos({ list }) {
  const base = import.meta.env.BASE_URL;
  return (
    <section className="ls-sec">
      <h2>实物长什么样</h2>
      <div className="ph-grid">
        {list.map((p) => (
          <figure key={p.img} className="ph-item">
            <a href={p.page} target="_blank" rel="noreferrer"><img src={base + p.img} alt={p.cap} loading="lazy" /></a>
            <figcaption>
              <span>{p.cap}</span>
              <small>
                <a href={p.page} target="_blank" rel="noreferrer">{p.author}</a>
                {' · '}
                {p.licenseUrl ? <a href={p.licenseUrl} target="_blank" rel="noreferrer">{p.license}</a> : p.license}
              </small>
            </figcaption>
          </figure>
        ))}
      </div>
      <p className="ph-note">照片来自维基共享资源（Wikimedia Commons），按各自的协议使用，本站缩小了尺寸。点图片或作者名可以看原图和授权详情。</p>
    </section>
  );
}
