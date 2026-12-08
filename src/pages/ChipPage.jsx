import React, { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { message } from 'antd';
import { ArrowRightOutlined, CopyOutlined } from '@ant-design/icons';
import Section from '../landing/Section.jsx';
import BoardStage from '../landing/BoardStage.jsx';
import Board2D from '../landing/Board2D.jsx';
import UploadFlow from '../landing/UploadFlow.jsx';
import BootFlow from '../landing/BootFlow.jsx';
import ButtonsLab from '../landing/ButtonsLab.jsx';
import Quiz from '../landing/Quiz.jsx';
import { markSeen, saveQuiz } from '../lib/progress.js';
import Analogy from '../landing/Analogy.jsx';
import Peripherals from '../landing/Peripherals.jsx';
import PinMap from '../landing/PinMap.jsx';
import Cautions from '../landing/Cautions.jsx';
import { scrollToSection } from '../App.jsx';
import { CHIPS, CHIP_ORDER } from '../content/chips/index.js';
import { AI_PASTE } from '../data/simple.js';
import { TRACKS } from '../content/tracks.js';
import '../landing/landing.css';

const OFF = 118; // 顶栏 + 芯片切换栏
const go = (id) => scrollToSection(id, OFF);
const SECS = [['parts', '板子'], ['periph', '接什么'], ['pins', '引脚'], ['upload', '上传'], ['boot', '启动'], ['buttons', '按键'], ['pitfalls', '踩坑'], ['ai', 'AI'], ['quiz', '测验']];
const INSIDE = ['soc', 'flash', 'xtal'];

function AiLevel({ level }) {
  return <span className="ai-level" aria-label={`熟悉程度 ${level}/3`}>{[1, 2, 3].map((k) => <i key={k} className={k <= level ? 'on' : ''} />)}</span>;
}

function useActive() {
  const [act, setAct] = useState('parts');
  useEffect(() => {
    const on = () => {
      let cur = 'parts';
      for (const [id] of SECS) {
        const el = document.getElementById(`sec-${id}`);
        if (el && el.getBoundingClientRect().top < OFF + 40) cur = id;
      }
      setAct(cur);
    };
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return act;
}

export default function ChipPage() {
  const { chip: id } = useParams();
  const chip = CHIPS[id];
  const nav = useNavigate();
  const sceneRef = useRef(null);
  const boardRef = useRef(null);
  const [selected, setSelected] = useState(null);
  const act = useActive();

  useEffect(() => { if (chip) { document.title = `${chip.name} · chip-tour`; markSeen(`/chip/${chip.id}`); } setSelected(null); }, [chip]);
  if (!chip) return <Navigate to="/chip/esp32" replace />;

  const showPart = (pid) => {
    setSelected(pid);
    if (chip.has3d) {
      sceneRef.current?.stopRotate();
      sceneRef.current?.select(pid, true);
      if (INSIDE.includes(pid)) sceneRef.current?.setShield(true);
    }
    const r = boardRef.current?.getBoundingClientRect();
    if (r && (r.top < OFF || r.bottom > window.innerHeight)) window.scrollTo({ top: window.scrollY + r.top - OFF - 12, behavior: 'smooth' });
  };
  const copyPrompt = async () => {
    try { await navigator.clipboard.writeText(chip.ai.prompt); message.success('已复制'); } catch { message.info('请手动选中复制'); }
  };
  const deep = TRACKS[0].deep.map((d) => ({ ...d, to: `/chip/${id}/${d.slug}` }));

  return (
    <main className="landing chip-page">
      <header className="chip-head">
        <div className="sec-in">
          <div className="sec-kicker"><b>芯片</b>{chip.maker}</div>
          <h1>{chip.name}<span>{chip.tagline}</span></h1>
          <div className="chip-facts">{chip.facts.map((f) => <span key={f}>{f}</span>)}</div>
        </div>
      </header>

      <div className="chip-bar">
        <div className="chip-switch" role="tablist" aria-label="切换芯片">
          {CHIP_ORDER.map((c) => (
            <button key={c} type="button" role="tab" aria-selected={c === id} className={c === id ? 'on' : ''} onClick={() => nav(`/chip/${c}`)}>{CHIPS[c].name}</button>
          ))}
          <button type="button" className="cmp" onClick={() => nav('/chip/compare')}>怎么选？</button>
        </div>
        <nav className="chip-secs" aria-label="本页目录">
          {SECS.map(([k, t]) => <button key={k} type="button" className={act === k ? 'on' : ''} onClick={() => go(k)}>{t}</button>)}
        </nav>
      </div>

      <div key={id}>
        <Section id="parts" no="01" kicker="认识板子" title={`${chip.board}上都有什么`} lede={chip.intro}>
          <Analogy rows={chip.analogy} chip={chip.name} onPart={showPart} onLink={go} />
          <h3 className="sub-h">{chip.parts.length} 个零件 · 点一个，{chip.has3d ? '3D 模型会转过去给你看' : '板子上会标出来'}</h3>
          <div ref={boardRef}>
            {chip.has3d
              ? <BoardStage variant="box" sceneRef={sceneRef} selected={selected} setSelected={setSelected} />
              : <Board2D chip={chip} selected={selected} onSelect={setSelected} />}
          </div>
          <div className="parts-grid">
            {chip.parts.map((p, i) => (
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

        <Section id="periph" no="02" kicker="能接什么" tone="alt" title="它能接什么，怎么“说话”"
          lede="灯、按钮、屏幕、传感器……接法其实就那几种，三颗芯片都一样。不一样的是用哪几个引脚。">
          <Peripherals chip={chip.name} over={chip.periph} />
        </Section>

        <Section id="pins" no="03" kicker="引脚" title="引脚地图：哪些能用，哪些别碰" lede={chip.pins?.lede || 'PY32 的小板样式很多，引脚以你手上那块的丝印为准。记住下面四条规矩就够了。'}>
          {chip.pins ? (
            <>
              <PinMap cfg={chip.pins} />
              {chip.pins.note && <p className="muted small-note">{chip.pins.note}</p>}
            </>
          ) : (
            <div className="rule-grid">
              {chip.pinRules.map((r, i) => (
                <div key={r.t} className="rule-card" style={{ '--c': r.c }}>
                  <span className="no">{i + 1}</span>
                  <h4>{r.t}</h4>
                  <p>{r.d}</p>
                </div>
              ))}
            </div>
          )}
        </Section>

        <Section id="upload" no="04" kicker="上传" tone="alt" title={'点下"下载"之后发生了什么'} lede={chip.upload.lede}>
          <UploadFlow data={chip.upload} />
        </Section>

        <Section id="boot" no="05" kicker="启动" title="插上电之后，芯片在干什么" lede={chip.boot.lede}>
          <BootFlow data={chip.boot} />
        </Section>

        <Section id="buttons" no="06" kicker="按键" tone="alt" title={`${chip.buttons.reset[0]} 和 ${chip.buttons.boot[0]}：自己试试`} lede={chip.buttons.lede}>
          <ButtonsLab data={chip.buttons} chip={chip.name} />
        </Section>

        <Section id="pitfalls" no="07" kicker="踩坑" title="AI 看不见的那些事"
          lede="代码 AI 能写，但线接没接对、电够不够、引脚选得对不对，它看不到。大部分问题都出在这里。">
          <Cautions items={chip.cautions} onPins={() => go('pins')} />
          <button type="button" className="link-card" onClick={() => nav('/debug')}>
            <b>出问题了？</b><span>去"调试"栏目，跟着排查流程图一步步找原因</span><ArrowRightOutlined />
          </button>
        </Section>

        <Section id="ai" no="08" kicker="和 AI 协作" tone="alt" title={`让 AI 写好 ${chip.name} 的代码`} lede="AI 写的代码好不好，很大程度上取决于你告诉它多少信息。">
          <div className="ai-know">
            <AiLevel level={chip.ai.level} />
            <div><b>AI 对它熟不熟？</b><span>{chip.ai.levelText}</span></div>
          </div>
          <div className="ai-grid">
            <div className="ai-col">
              <h3>开口先说清楚</h3>
              {chip.ai.tell.map(([k, v]) => <div key={k} className="ai-item"><b>{k}</b><span>{v}</span></div>)}
            </div>
            <div className="ai-col">
              <h3>出错时贴给 AI</h3>
              {AI_PASTE.map(([k, v]) => <div key={k} className="ai-item"><b>{k}</b><span>{v}</span></div>)}
            </div>
            <div className="ai-col you">
              <h3>这些得你自己看</h3>
              <ul>{chip.ai.check.map((t) => <li key={t}>{t}</li>)}</ul>
            </div>
          </div>
          <div className="prompt-card">
            <div className="prompt-bar"><span>一个好的提问示例</span><button type="button" className="pill small light" onClick={copyPrompt}><CopyOutlined /> 复制</button></div>
            <pre>{chip.ai.prompt}</pre>
          </div>
        </Section>

        <Section id="quiz" no="09" kicker="小测验" title={`${chip.quiz.length} 道题，看看心里有没有数`}>
          <Quiz key={chip.id} items={chip.quiz} onDone={(sc) => saveQuiz(`/chip/${chip.id}`, sc, chip.quiz.length)} />
        </Section>

        <Section id="more" no="10" kicker="接下来" tone="alt" title="想刨根问底？"
          lede={`下面是更专业的内容：芯片内部结构、启动过程、启动引脚。不看完全不影响你用 ${chip.name}，好奇的时候再来。每一页都能切换芯片对比。`}>
          <div className="deep-grid">
            {deep.map((d, i) => (
              <button key={d.to} type="button" className="deep-card" onClick={() => nav(d.to)}>
                <span className="no">{String(i + 1).padStart(2, '0')}</span><b>{d.t}</b><span>{d.d}</span><ArrowRightOutlined className="go" />
              </button>
            ))}
            {CHIP_ORDER.filter((c) => c !== id).map((c) => (
              <button key={c} type="button" className="deep-card" onClick={() => nav(`/chip/${c}`)}>
                <span className="no">芯片</span><b>{CHIPS[c].name}</b><span>{CHIPS[c].tagline}</span><ArrowRightOutlined className="go" />
              </button>
            ))}
            <button type="button" className="deep-card" onClick={() => nav('/chip/compare')}>
              <span className="no">对比</span><b>三颗怎么选</b><span>一张表看懂差别</span><ArrowRightOutlined className="go" />
            </button>
            <button type="button" className="deep-card" onClick={() => nav('/circuit')}>
              <span className="no">下一站</span><b>外围电路</b><span>芯片周围那一圈小电路是干什么的</span><ArrowRightOutlined className="go" />
            </button>
          </div>
        </Section>
      </div>
    </main>
  );
}
