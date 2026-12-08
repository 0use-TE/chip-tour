import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { message } from 'antd';
import { ArrowRightOutlined, CopyOutlined } from '@ant-design/icons';
import Hero from '../landing/Hero.jsx';
import UploadFlow from '../landing/UploadFlow.jsx';
import BootFlow from '../landing/BootFlow.jsx';
import ButtonsLab from '../landing/ButtonsLab.jsx';
import Quiz from '../landing/Quiz.jsx';
import Analogy from '../landing/Analogy.jsx';
import Peripherals from '../landing/Peripherals.jsx';
import PinMap from '../landing/PinMap.jsx';
import Cautions from '../landing/Cautions.jsx';
import TroubleTree from '../landing/TroubleTree.jsx';
import AiLoop from '../landing/AiLoop.jsx';
import { scrollToSection } from '../App.jsx';
import {
  PARTS, AI_TELL, AI_PASTE, YOU_CHECK, SAMPLE_PROMPT, DEEP, QUIZ,
} from '../data/simple.js';
import '../landing/landing.css';

function Section({ id, no, kicker, title, lede, tone, children }) {
  return (
    <section id={`sec-${id}`} className={`sec ${tone || ''}`}>
      <div className="sec-in">
        <div className="sec-kicker"><b>{no}</b>{kicker}</div>
        <h2>{title}</h2>
        {lede && <p className="sec-lede">{lede}</p>}
        {children}
      </div>
    </section>
  );
}

export default function Landing() {
  const hostRef = useRef(null);
  const sceneRef = useRef(null);
  const [selected, setSelected] = useState(null);
  const loc = useLocation();
  const nav = useNavigate();

  useEffect(() => { document.title = 'ESP32 图解 · 给用 AI 写代码的你'; }, []);
  useEffect(() => {
    const id = loc.state?.scrollTo;
    if (id) { setTimeout(() => scrollToSection(id), 80); nav('.', { replace: true, state: null }); }
  }, [loc.state, nav]);

  const showPart = (id) => {
    setSelected(id);
    sceneRef.current?.stopRotate();
    sceneRef.current?.select(id, true);
    if (['soc', 'flash', 'xtal'].includes(id)) sceneRef.current?.setShield(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const copyPrompt = async () => {
    try { await navigator.clipboard.writeText(SAMPLE_PROMPT); message.success('已复制'); } catch { message.info('请手动选中复制'); }
  };

  return (
    <main className="landing">
      <Hero hostRef={hostRef} sceneRef={sceneRef} selected={selected} setSelected={setSelected} />

      <Section
        id="parts" no="01" kicker="认识板子" title="这块板子上都有什么"
        lede="ESP32 是一颗自带 Wi-Fi 和蓝牙的单片机。你可以把它想成一台缩小了很多倍的电脑：有“大脑”、有“硬盘”、有“网卡”，只是没有屏幕和键盘，靠引脚和外面的世界打交道。"
      >
        <Analogy onPart={showPart} onLink={scrollToSection} />
        <h3 className="sub-h">{PARTS.length} 个零件 · 点一个，3D 模型会转过去给你看</h3>
        <div className="parts-grid">
          {PARTS.map((p, i) => (
            <button key={p.id} type="button" className={`part ${selected === p.id ? 'on' : ''}`} onClick={() => showPart(p.id)}>
              <span className="no">{i + 1}</span>
              <span className="body">
                <span className="nm">{p.name}<em>{p.role}</em></span>
                <span className="tx">{p.text}</span>
              </span>
            </button>
          ))}
        </div>
      </Section>

      <Section
        id="periph" no="02" kicker="能接什么" tone="alt" title="它能接什么，怎么“说话”"
        lede="灯、按钮、屏幕、传感器……接法其实就那几种。知道是哪一种，跟 AI 说的时候就能说得清清楚楚。"
      >
        <Peripherals />
      </Section>

      <Section
        id="pins" no="03" kicker="引脚" title="引脚地图：哪些能用，哪些别碰"
        lede="板子两边一共 38 个引脚，并不是每个都能随便接。把鼠标移到引脚上看看，绿色的放心用。"
      >
        <PinMap />
      </Section>

      <Section
        id="upload" no="04" kicker="上传" tone="alt" title={'点下"上传"之后发生了什么'}
        lede="你只按了一个按钮，背后其实走了四步。了解这四步，上传失败时就知道卡在了哪里。"
      >
        <UploadFlow />
      </Section>

      <Section
        id="boot" no="05" kicker="启动" title="插上电之后，芯片在干什么"
        lede="像接力赛一样跑三棒，最后一棒才轮到你的程序。整个过程不到半秒。"
      >
        <BootFlow />
      </Section>

      <Section
        id="buttons" no="06" kicker="按键" tone="alt" title="EN 和 BOOT：两个按键自己试试"
        lede="板子上这两个小按键，决定了芯片是运行你的程序，还是等着你上传新程序。"
      >
        <ButtonsLab />
      </Section>

      <Section
        id="pitfalls" no="07" kicker="踩坑" title="AI 看不见的那些事"
        lede="代码 AI 能写，但线接没接对、电够不够、引脚选得对不对，它看不到。大部分问题都出在这里。"
      >
        <Cautions onPins={() => scrollToSection('pins')} />
        <h3 className="sub-h">出问题了？跟着流程图走</h3>
        <TroubleTree />
      </Section>

      <Section
        id="ai" no="08" kicker="和 AI 协作" tone="alt" title="让 AI 写好嵌入式代码"
        lede="AI 写的代码好不好，很大程度上取决于你告诉它多少信息。"
      >
        <AiLoop />
        <div className="ai-grid">
          <div className="ai-col">
            <h3>开口先说清楚</h3>
            {AI_TELL.map(([k, v]) => <div key={k} className="ai-item"><b>{k}</b><span>{v}</span></div>)}
          </div>
          <div className="ai-col">
            <h3>出错时贴给 AI</h3>
            {AI_PASTE.map(([k, v]) => <div key={k} className="ai-item"><b>{k}</b><span>{v}</span></div>)}
          </div>
          <div className="ai-col you">
            <h3>这些得你自己看</h3>
            <ul>{YOU_CHECK.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
        </div>
        <div className="prompt-card">
          <div className="prompt-bar"><span>一个好的提问示例</span><button type="button" className="pill small light" onClick={copyPrompt}><CopyOutlined /> 复制</button></div>
          <pre>{SAMPLE_PROMPT}</pre>
        </div>
      </Section>

      <Section id="quiz" no="09" kicker="小测验" title={`${QUIZ.length} 道题，看看心里有没有数`}>
        <Quiz />
      </Section>

      <Section
        id="deep" no="10" kicker="深入" tone="alt" title="想刨根问底？"
        lede="下面是更专业的内容：电路、协议、时序。不看完全不影响你用 ESP32，好奇的时候再来。"
      >
        <div className="deep-grid">
          {DEEP.map(([to, t, d], i) => (
            <button key={to} type="button" className="deep-card" onClick={() => nav(to)}>
              <span className="no">{String(i + 1).padStart(2, '0')}</span>
              <b>{t}</b>
              <span>{d}</span>
              <ArrowRightOutlined className="go" />
            </button>
          ))}
        </div>
      </Section>

      <footer className="site-foot">ESP32 图解 · 给用 AI 写嵌入式代码的你</footer>
    </main>
  );
}
