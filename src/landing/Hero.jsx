import React, { useEffect, useState } from 'react';
import { CloseOutlined, PlayCircleFilled } from '@ant-design/icons';
import { createBoardScene } from '../three/boardScene.js';
import { PARTS } from '../data/simple.js';
import { J2, J3 } from '../data/board-data.js';
import { scrollToSection } from '../App.jsx';

const NAME = Object.fromEntries(PARTS.map((p, i) => [p.id, { ...p, no: i + 1 }]));
const INSIDE = ['soc', 'flash', 'xtal'];

function pinLabel(id) {
  const [, row, i] = id.split(':');
  const p = (row === 'J2' ? J2 : J3)[+i];
  if (!p) return null;
  const tags = p.tags || [];
  const note = tags.includes('avoid') ? '别乱用' : tags.includes('safe') ? '放心用' : tags.includes('power') ? '电源' : tags.includes('input') ? '只能输入' : '';
  return { name: p.gpio != null ? `GPIO ${p.gpio}` : p.name, note };
}

export default function Hero({ hostRef, sceneRef, selected, setSelected }) {
  const [failed, setFailed] = useState(false);
  const [hover, setHover] = useState(null);
  const [shield, setShield] = useState(false);
  const [signals, setSignals] = useState(false);
  const [pins, setPins] = useState('none');

  useEffect(() => {
    let s;
    try {
      s = createBoardScene(hostRef.current, {
        viewShift: 0.17,
        autoRotate: true,
        onSelect: (id) => {
          if (id && id.startsWith('pin:')) return;
          setSelected(id && NAME[id] ? id : null);
          if (INSIDE.includes(id)) setShield(true);
        },
        onHover: (id, x, y) => setHover(id ? { id, x, y } : null),
      });
    } catch (e) {
      console.warn(e);
      setFailed(true);
      return undefined;
    }
    sceneRef.current = s;
    return () => { s.dispose(); sceneRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const S = () => sceneRef.current;
  const toggleShield = () => { const v = !shield; setShield(v); S()?.setShield(v); S()?.stopRotate(); };
  const toggleSignals = () => { const v = !signals; setSignals(v); S()?.setSignals(v); S()?.stopRotate(); };
  const pickPins = (f) => { const v = pins === f ? 'none' : f; setPins(v); S()?.setPinFilter(v); };
  const sel = selected && NAME[selected];

  let tip = null;
  if (hover) {
    if (hover.id.startsWith('pin:')) {
      const p = pinLabel(hover.id);
      if (p) tip = <>{p.name}{p.note && <em>{p.note}</em>}</>;
    } else if (NAME[hover.id]) tip = <>{NAME[hover.id].name}<em>{NAME[hover.id].role}</em></>;
  }

  return (
    <section id="sec-top" className="hero">
      <div className="hero-stage" ref={hostRef}>
        {tip && <div className="hero-tip" style={{ left: hover.x, top: hover.y }}>{tip}</div>}
      </div>

      <div className="hero-card frost">
        <div className="eyebrow"><span>乐鑫 ESPRESSIF · 2016</span><span>ESP32 DevKitC</span></div>
        <h1>ESP32 开发板</h1>
        <p className="lede">代码可以交给 AI 写，<br />但这块板子在干什么，你得心里有数。</p>
        <div className="hero-actions">
          <button type="button" className="pill dark" onClick={() => scrollToSection('upload')}>
            <PlayCircleFilled /> 点下"上传"之后发生了什么
          </button>
          <span className="pill ghost static"><i className="bars" />入门</span>
        </div>
        <p className="hero-foot">
          {failed
            ? '你的浏览器没有开启 WebGL，3D 模型显示不了。下面的内容不受影响。'
            : '拖动旋转、滚轮缩放。点任意零件，看看它是干什么的。'}
        </p>
      </div>

      {sel && (
        <div className="part-pop frost" key={sel.id}>
          <button type="button" className="x" aria-label="关闭" onClick={() => { setSelected(null); S()?.select(null); }}><CloseOutlined /></button>
          <div className="eyebrow"><span>{String(sel.no).padStart(2, '0')} / {String(PARTS.length).padStart(2, '0')}</span><span>{sel.role}</span></div>
          <h3>{sel.name}</h3>
          <p>{sel.text}</p>
        </div>
      )}

      {!failed && (
        <div className="hero-toolbar frost" role="toolbar" aria-label="3D 模型操作">
          <button type="button" className={shield ? 'on' : ''} onClick={toggleShield}>打开铁壳</button>
          <button type="button" className={signals ? 'on' : ''} onClick={toggleSignals}>上传信号线</button>
          <span className="sep" />
          <span className="lbl">引脚</span>
          <button type="button" className={pins === 'avoid' ? 'on bad' : ''} onClick={() => pickPins('avoid')}><i className="dot bad" />别乱用</button>
          <button type="button" className={pins === 'safe' ? 'on ok' : ''} onClick={() => pickPins('safe')}><i className="dot ok" />放心用</button>
          <span className="sep" />
          <button type="button" onClick={() => S()?.flip()}>翻面</button>
          <button type="button" onClick={() => { S()?.resetView(); }}>复位视角</button>
        </div>
      )}
    </section>
  );
}
