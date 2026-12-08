import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { message } from 'antd';
import { ArrowLeftOutlined, ArrowRightOutlined, CopyOutlined, CheckCircleFilled, CloseCircleFilled } from '@ant-design/icons';
import Quiz from '../landing/Quiz.jsx';
import { annotate } from './Term.jsx';
import { markSeen, saveQuiz } from '../lib/progress.js';
import { LESSONS } from '../content/lessons/index.js';
import { ChipShelf } from '../content/lessons/chips.jsx';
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
