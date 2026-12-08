import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRightOutlined } from '@ant-design/icons';
import Section from '../landing/Section.jsx';
import TroubleTree from '../landing/TroubleTree.jsx';
import AiLoop from '../landing/AiLoop.jsx';
import { TRACKS } from '../content/tracks.js';
import { AI_PASTE } from '../data/simple.js';
import '../landing/landing.css';

const PCB_FLOW = ['原理图', '选封装', '布局', '走线', '铺地', '检查', '出 Gerber', '打样', '焊接'];
const AI_GENERAL = {
  tell: [['芯片和板子', '完整型号，开发板名字'], ['开发方式', 'Arduino / CubeIDE / Keil / ESP-IDF'], ['接线', '每个模块接哪个引脚、怎么供电'], ['想要的效果', '越具体越好']],
  check: ['接线有没有插对、插紧，GND 有没有接', '供电够不够、电压对不对', 'AI 给的引脚号和你实际接的是不是同一个', 'AI 用的函数在你的库里真的存在'],
};

function Topics({ items, nav }) {
  return (
    <div className="topic-grid">
      {items.map((it) => (it.soon ? (
        <div key={it.t} className="topic soon"><b>{it.t}</b><span>{it.d}</span><i>筹备中</i></div>
      ) : (
        <button key={it.t} type="button" className="topic" onClick={() => (it.anchor ? window.scrollTo({ top: 0, behavior: 'smooth' }) : nav(it.to))}>
          <b>{it.t}</b><span>{it.d}</span><ArrowRightOutlined className="go" />
        </button>
      )))}
    </div>
  );
}

export default function TrackPage({ id }) {
  const t = TRACKS.find((x) => x.id === id);
  const nav = useNavigate();
  useEffect(() => { document.title = `${t.label} · chip-tour`; }, [t]);
  const topics = t.items.filter((it) => !it.anchor);

  return (
    <main className="landing track-page">
      <Section id="head" kicker={t.label} title={t.title} lede={t.lede}>
        {id === 'pcb' && (
          <div className="pcb-flow frost">
            {PCB_FLOW.map((s, i) => <div key={s} className="pf-step"><span>{i + 1}</span>{s}</div>)}
            <p className="muted">第一次画板子？先看 <button type="button" className="text-link" onClick={() => nav('/pcb/flow')}>从原理图到实物</button>，一张图走完全程。</p>
          </div>
        )}
        {id === 'circuit' && (
          <div className="placeholder-note frost">
            芯片自己什么都干不了。<b>供电、复位、时钟、驱动、保护</b>这一圈小电路，决定了板子稳不稳。每一篇都有一张能拨、能点的电路图，建议从<button type="button" className="text-link" onClick={() => nav('/circuit/power')}>电源电路</button>开始。
          </div>
        )}
        {id === 'debug' && (
          <>
            <h3 className="sub-h">上传或运行出问题了？跟着流程图走（以 ESP32 为例）</h3>
            <TroubleTree />
          </>
        )}
        {id === 'ai' && (
          <>
            <AiLoop />
            <div className="ai-grid">
              <div className="ai-col"><h3>开口先说清楚</h3>{AI_GENERAL.tell.map(([k, v]) => <div key={k} className="ai-item"><b>{k}</b><span>{v}</span></div>)}</div>
              <div className="ai-col"><h3>出错时贴给 AI</h3>{AI_PASTE.map(([k, v]) => <div key={k} className="ai-item"><b>{k}</b><span>{v}</span></div>)}</div>
              <div className="ai-col you"><h3>这些得你自己看</h3><ul>{AI_GENERAL.check.map((x) => <li key={x}>{x}</li>)}</ul></div>
            </div>
            <p className="muted small-note">每颗芯片的提问示例在各自的页面里：<button type="button" className="text-link" onClick={() => nav('/chip/esp32')}>ESP32</button> · <button type="button" className="text-link" onClick={() => nav('/chip/stm32')}>STM32</button> · <button type="button" className="text-link" onClick={() => nav('/chip/py32')}>PY32</button>（都在"和 AI 协作"那一节）</p>
          </>
        )}
      </Section>
      <Section id="topics" tone="alt" kicker={t.label} title="这一栏的内容">
        <Topics items={topics} nav={nav} />
      </Section>
    </main>
  );
}
