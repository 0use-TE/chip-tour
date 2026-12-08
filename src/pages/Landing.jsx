import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { message } from 'antd';
import { ArrowRightOutlined, CopyOutlined, UserOutlined, RobotOutlined, ToolOutlined, ThunderboltOutlined } from '@ant-design/icons';
import Hero from '../landing/Hero.jsx';
import UploadFlow from '../landing/UploadFlow.jsx';
import BootFlow from '../landing/BootFlow.jsx';
import ButtonsLab from '../landing/ButtonsLab.jsx';
import Quiz from '../landing/Quiz.jsx';
import { scrollToSection } from '../App.jsx';
import {
  SPECS, PARTS, STRENGTHS, WATCH_OUT, TROUBLES, AI_TELL, AI_PASTE, YOU_CHECK, SAMPLE_PROMPT, DEEP,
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
        lede="ESP32 是一颗自带 Wi-Fi 和蓝牙的单片机。开发板就是把它和 USB、按键、稳压这些配套零件焊在一起，插上电脑就能用。"
      >
        <div className="spec-grid">
          {SPECS.map(([k, v, s]) => (
            <div key={k} className="spec"><div className="k">{k}</div><div className="v">{v}</div><div className="s">{s}</div></div>
          ))}
        </div>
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
        id="upload" no="02" kicker="上传" tone="alt" title={'点下"上传"之后发生了什么'}
        lede="你只按了一个按钮，背后其实走了四步。了解这四步，上传失败时就知道卡在了哪里。"
      >
        <UploadFlow />
      </Section>

      <Section
        id="boot" no="03" kicker="启动" title="插上电之后，芯片在干什么"
        lede="像接力赛一样跑三棒，最后一棒才轮到你的程序。整个过程不到半秒。"
      >
        <BootFlow />
      </Section>

      <Section
        id="buttons" no="04" kicker="按键" tone="alt" title="EN 和 BOOT：两个按键自己试试"
        lede="板子上这两个小按键，决定了芯片是运行你的程序，还是等着你上传新程序。"
      >
        <ButtonsLab />
      </Section>

      <Section
        id="pitfalls" no="05" kicker="踩坑" title="AI 看不见的那些事"
        lede="代码 AI 能写，但线接没接对、电够不够、引脚选得对不对，它看不到。大部分问题都出在这里。"
      >
        <div className="sw-grid">
          <div className="sw ok">
            <div className="eyebrow"><span>优点</span></div>
            <ul>{STRENGTHS.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
          <div className="sw bad">
            <div className="eyebrow"><span>小心</span></div>
            <ul>{WATCH_OUT.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
        </div>
        <h3 className="sub-h">遇到问题先查这里</h3>
        <div className="trouble-grid">
          {TROUBLES.map((t) => (
            <div key={t.sym} className="trouble">
              <div className="sym">{t.sym}</div>
              <div className="why"><span>原因</span>{t.why}</div>
              <div className="fix"><span>怎么办</span>{t.fix}</div>
            </div>
          ))}
        </div>
      </Section>

      <Section
        id="ai" no="06" kicker="和 AI 协作" tone="alt" title="让 AI 写好嵌入式代码"
        lede="AI 写的代码好不好，很大程度上取决于你告诉它多少信息。"
      >
        <div className="relay">
          <div className="r-node"><UserOutlined /><b>你</b><span>想法 · 接线 · 检查</span></div>
          <ArrowRightOutlined className="r-arrow" />
          <div className="r-node acc"><RobotOutlined /><b>AI</b><span>写代码 · 查错误</span></div>
          <ArrowRightOutlined className="r-arrow" />
          <div className="r-node"><ToolOutlined /><b>工具</b><span>编译 · 上传</span></div>
          <ArrowRightOutlined className="r-arrow" />
          <div className="r-node dark"><ThunderboltOutlined /><b>板子</b><span>运行 · 打印日志</span></div>
        </div>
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

      <Section id="quiz" no="07" kicker="小测验" title="六道题，看看心里有没有数">
        <Quiz />
      </Section>

      <Section
        id="deep" no="08" kicker="深入" tone="alt" title="想刨根问底？"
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
