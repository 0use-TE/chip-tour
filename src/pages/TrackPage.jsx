import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRightOutlined } from '@ant-design/icons';
import Section from '../landing/Section.jsx';
import TroubleTree from '../landing/TroubleTree.jsx';
import AiLoop from '../landing/AiLoop.jsx';
import { TRACKS } from '../content/tracks.js';
import { AI_PASTE } from '../data/simple.js';
import { useProgress } from '../lib/progress.js';
import { CheckCircleFilled } from '@ant-design/icons';
import '../landing/landing.css';

const PCB_FLOW = ['原理图', '选封装', '布局', '走线', '铺地', '检查', '出 Gerber', '打样', '焊接'];
const AI_GENERAL = {
  tell: [['芯片和板子', '完整型号，开发板名字'], ['开发方式', 'Arduino / CubeIDE / Keil / ESP-IDF'], ['接线', '每个模块接哪个引脚、怎么供电'], ['想要的效果', '越具体越好']],
  check: ['接线有没有插对、插紧，GND 有没有接', '供电够不够、电压对不对', 'AI 给的引脚号和你实际接的是不是同一个', 'AI 用的函数在你的库里真的存在'],
};

function Topics({ items, nav, prog }) {
  return (
    <div className="topic-grid">
      {items.map((it) => (it.soon ? (
        <div key={it.t} className="topic soon"><b>{it.t}</b><span>{it.d}</span><i>筹备中</i></div>
      ) : (
        <button key={it.t} type="button" className="topic" onClick={() => (it.anchor ? window.scrollTo({ top: 0, behavior: 'smooth' }) : nav(it.to))}>
          <b>{it.t}</b><span>{it.d}</span>
          {prog.seen[it.to] && <em className="seen-tag"><CheckCircleFilled /> 已看{prog.quiz[it.to] ? ` · 测验 ${prog.quiz[it.to][0]}/${prog.quiz[it.to][1]}` : ''}</em>}
          <ArrowRightOutlined className="go" />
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
  const prog = useProgress();
  const seenN = topics.filter((it) => prog.seen[it.to]).length;

  return (
    <main className="landing track-page">
      <Section id="head" kicker={t.label} title={t.title} lede={t.lede}>
        {id === 'pcb' && (
          <div className="pcb-flow frost">
            {PCB_FLOW.map((s, i) => <div key={s} className="pf-step"><span>{i + 1}</span>{s}</div>)}
            <p className="muted">一块板子说到底就两件事：<button type="button" className="text-link" onClick={() => nav('/power')}>供电</button>和<button type="button" className="text-link" onClick={() => nav('/bus')}>信号（通信）</button>，各有专门一栏。第一次画板子？先看 <button type="button" className="text-link" onClick={() => nav('/pcb/flow')}>从原理图到实物</button>，一张图走完全程。</p>
          </div>
        )}
        {id === 'circuit' && (
          <div className="placeholder-note frost">
            芯片自己什么都干不了。<b>复位、时钟、下载、驱动、保护</b>这一圈小电路，决定了板子稳不稳。每一篇都有一张能拨、能点的电路图，建议从<button type="button" className="text-link" onClick={() => nav('/circuit/reset-xtal')}>复位和晶振</button>开始；供电单独成了一栏，见<button type="button" className="text-link" onClick={() => nav('/power')}>供电</button>。
          </div>
        )}
        {id === 'mcu' && (
          <div className="placeholder-note frost">
            芯片外面的电路看完了，再看看芯片<b>里面</b>能干什么。AI 写初始化代码时，引脚模式、定时器分频、ADC 通道、DMA 这些都是它替你选的，这一栏帮你看懂它选得对不对。建议从<button type="button" className="text-link" onClick={() => nav('/mcu/gpio')}>GPIO 模式</button>开始。
          </div>
        )}
        {id === 'project' && (
          <div className="placeholder-note frost">
            每个项目都是一张框图加七个步骤，点到哪一步，框图里相关的部分就会亮起来，下面列出要做的事和对应的课程。先看过<button type="button" className="text-link" onClick={() => nav('/power')}>供电</button>和<button type="button" className="text-link" onClick={() => nav('/bus')}>通信</button>会更顺。
          </div>
        )}
        {id === 'power' && (
          <div className="placeholder-note frost">
            推荐顺序：先看<button type="button" className="text-link" onClick={() => nav('/power/ldo-dcdc')}>LDO 还是 DC-DC</button>和<button type="button" className="text-link" onClick={() => nav('/power/buck')}>降压原理</button>，弄懂电是怎么"降"下来的；再看外围元件、<button type="button" className="text-link" onClick={() => nav('/power/buck-ic')}>芯片选型</button>和布局；最后用<button type="button" className="text-link" onClick={() => nav('/power/tree')}>供电树</button>把它们组合成整板方案。高速、射频这类板子暂时不讲。
          </div>
        )}
        {id === 'bus' && (
          <div className="placeholder-note frost">
            先看<button type="button" className="text-link" onClick={() => nav('/bus/overview')}>该用哪种</button>，再按需要挑着看。每一篇的图都是"真的"：串口的位、I2C 的地址、Modbus 的 CRC、CAN 的仲裁，都是按协议规则实时算出来的。
          </div>
        )}
        {id === 'parts' && (
          <div className="placeholder-note frost">
            每一篇讲一类器件：怎么认、怎么选、怎么接，最后附一段可以直接发给 AI 的提问。具体型号的参数以数据手册为准。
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
      <Section id="topics" tone="alt" kicker={t.label} title="这一栏的内容" lede={seenN ? `你已经看过 ${seenN} / ${topics.length} 篇（进度只保存在这台设备的浏览器里）` : undefined}>
        <Topics items={topics} nav={nav} prog={prog} />
      </Section>
    </main>
  );
}
