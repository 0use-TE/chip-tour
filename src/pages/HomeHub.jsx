import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRightOutlined, PlayCircleFilled } from '@ant-design/icons';
import BoardStage from '../landing/BoardStage.jsx';
import Section from '../landing/Section.jsx';
import Icon from '../landing/icons.jsx';
import { scrollToSection } from '../App.jsx';
import { TRACKS, PART_LINKS } from '../content/tracks.js';
import { useProgress } from '../lib/progress.js';
import '../landing/landing.css';

const AI_DOES = ['写代码，解释每一行在干什么', '看报错和日志，告诉你哪里错了', '读几百页的数据手册，挑出你要的那几段', '帮你检查原理图里明显的错误'];
const YOU_DO = ['选对芯片和模块，知道它们能干什么', '接线：哪根线接哪，电压对不对', '供电：电够不够，会不会把板子拖垮', '看现象、量电压，把真实情况告诉 AI', '画板子、焊接，把东西做出来'];

function RouteMap({ nav }) {
  return (
    <div className="route frost">
      <div className="route-line" aria-hidden />
      {TRACKS.map((t, i) => {
        const ready = t.items.filter((x) => !x.soon).length;
        return (
          <div key={t.id} className={`route-stop ${ready ? '' : 'soon'}`}>
            <button type="button" className="route-head" onClick={() => nav(t.path)}>
              <span className="route-dot"><Icon name={t.icon} size={22} /></span>
              <span className="route-no">第 {i + 1} 站</span>
              <b>{t.label}</b>
              <span className="route-sub">{ready ? `${ready} 篇可看` : '筹备中'}</span>
            </button>
            <ul>
              {t.items.slice(0, 5).map((it) => (
                <li key={it.t} className={it.soon ? 'soon' : ''}>
                  {it.soon ? <span>{it.t}</span> : <button type="button" onClick={() => nav(it.to)}>{it.t}</button>}
                </li>
              ))}
              {t.items.length > 5 && <li className="more"><button type="button" onClick={() => nav(t.path)}>还有 {t.items.length - 5} 篇 →</button></li>}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

export default function HomeHub() {
  const nav = useNavigate();
  const sceneRef = useRef(null);
  const [selected, setSelected] = useState(null);
  const prog = useProgress();
  useEffect(() => { document.title = 'chip-tour · AI 时代的嵌入式入门'; }, []);

  const partExtra = (id) => {
    const l = PART_LINKS[id];
    if (!l) return null;
    return l.to
      ? <button type="button" className="pill small dark pop-go" onClick={() => { nav(l.to); if (l.sec) setTimeout(() => scrollToSection(l.sec, 118), 400); }}>去看：{l.t} <ArrowRightOutlined /></button>
      : <div className="pop-soon">相关章节：{l.t}（筹备中）</div>;
  };

  return (
    <main className="landing">
      <BoardStage
        variant="hero" sceneRef={sceneRef} selected={selected} setSelected={setSelected} partExtra={partExtra}
        card={(
          <>
            <div className="eyebrow"><span>chip-tour</span><span>AI 时代的嵌入式</span></div>
            <h1>拆一块开发板</h1>
            <p className="lede">代码交给 AI 写，<br />芯片、电路、板子，你得看得懂。</p>
            <div className="hero-actions">
              <button type="button" className="pill dark" onClick={() => nav('/chip/esp32')}><PlayCircleFilled /> 从 ESP32 开始</button>
              <button type="button" className="pill" onClick={() => scrollToSection('route')}>学习路线</button>
              <button type="button" className="pill" onClick={() => nav('/project')}>看完整项目</button>
            </div>
          </>
        )}
      />

      <Section id="route" no="01" kicker="学习路线" title={`${'一二三四五六七八九十'[TRACKS.length - 1]}站，从芯片走到自己画板子`}
        lede="按顺序看最顺，也可以直接跳到你关心的那一站。">
        <RouteMap nav={nav} />
      </Section>

      <Section id="split" no="02" kicker="分工" tone="alt" title="AI 能做什么，你要会什么"
        lede="AI 看不见你的板子，摸不到你的线。软件交给它，硬件这一半得你来。">
        <div className="split">
          <div className="split-col ai">
            <h3><span>AI</span>交给它</h3>
            <ul>{AI_DOES.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
          <div className="split-mid" aria-hidden>⇄</div>
          <div className="split-col you">
            <h3><span>你</span>你得会</h3>
            <ul>{YOU_DO.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
        </div>
      </Section>

      <Section id="tracks" no="03" kicker="栏目" title="所有内容">
        <div className="track-grid">
          {TRACKS.map((t) => (
            <button key={t.id} type="button" className="track-card" onClick={() => nav(t.path)}>
              <span className="tc-ico"><Icon name={t.icon} size={26} /></span>
              <b>{t.label}</b>
              <span className="tc-t">{t.title}</span>
              <span className="tc-d">{t.lede}</span>
              <span className="tc-n">{(() => { const its = t.items.filter((x) => !x.anchor); const n = its.filter((x) => prog.seen[x.to]).length; return n ? <><i className="tc-bar"><i style={{ width: `${(n / its.length) * 100}%` }} /></i>已看 {n} / {its.length}</> : `${its.length} 篇`; })()}</span>
              <ArrowRightOutlined className="go" />
            </button>
          ))}
        </div>
      </Section>
    </main>
  );
}
