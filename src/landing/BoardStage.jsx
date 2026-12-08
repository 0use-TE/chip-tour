import React, { useEffect, useState } from 'react';
import { CloseOutlined } from '@ant-design/icons';
import { createBoardScene } from '../three/boardScene.js';
import { PARTS } from '../data/simple.js';
import { J2, J3 } from '../data/board-data.js';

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

/** 3D 开发板舞台。variant='hero' 铺满首屏；'box' 嵌在页面里的一个框。 */
export default function BoardStage({ variant = 'hero', sceneRef, selected, setSelected, card, partExtra }) {
  const hostRef = React.useRef(null);
  const [failed, setFailed] = useState(false);
  const [hover, setHover] = useState(null);
  const [shield, setShield] = useState(false);
  const [pins, setPins] = useState(false);

  useEffect(() => {
    let s;
    try {
      s = createBoardScene(hostRef.current, {
        viewShift: variant === 'hero' ? 0.17 : 0,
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
  const togglePins = () => { const v = !pins; setPins(v); S()?.setPinFilter(v ? 'both' : 'none'); };
  const sel = selected && NAME[selected];

  let tip = null;
  if (hover) {
    if (hover.id.startsWith('pin:')) {
      const p = pinLabel(hover.id);
      if (p) tip = <>{p.name}{p.note && <em>{p.note}</em>}</>;
    } else if (NAME[hover.id]) tip = <>{NAME[hover.id].name}<em>{NAME[hover.id].role}</em></>;
  }

  return (
    <section className={variant === 'hero' ? 'hero' : 'board-box'}>
      <div className="hero-stage" ref={hostRef}>
        {tip && <div className="hero-tip" style={{ left: hover.x, top: hover.y }}>{tip}</div>}
      </div>

      {card && (
        <div className="hero-card frost">
          {card}
          <p className="hero-foot">
            {failed
              ? '你的浏览器没有开启 WebGL，3D 模型显示不了。下面的内容不受影响。'
              : '拖动旋转，按住 Ctrl 滚轮缩放。点任意零件，看看它是干什么的。'}
          </p>
        </div>
      )}
      {!card && failed && <div className="box-fail">你的浏览器没有开启 WebGL，3D 模型显示不了。下面的零件列表不受影响。</div>}

      {sel && (
        <div className="part-pop frost" key={sel.id}>
          <button type="button" className="x" aria-label="关闭" onClick={() => { setSelected(null); S()?.select(null); }}><CloseOutlined /></button>
          <div className="eyebrow"><span>{String(sel.no).padStart(2, '0')} / {String(PARTS.length).padStart(2, '0')}</span><span>{sel.role}</span></div>
          <h3>{sel.name}</h3>
          <p>{sel.text}</p>
          {partExtra && partExtra(sel.id)}
        </div>
      )}

      {!failed && (
        <div className="hero-toolbar frost" role="toolbar" aria-label="3D 模型操作">
          <button type="button" className={shield ? 'on' : ''} onClick={toggleShield}>打开铁壳</button>
          <button type="button" className={pins ? 'on' : ''} onClick={togglePins}>
            <i className="dot ok" /><i className="dot bad" />标出引脚
          </button>
          <button type="button" onClick={() => { S()?.resetView(); }}>复位</button>
        </div>
      )}
    </section>
  );
}
