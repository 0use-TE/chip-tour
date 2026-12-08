import React, { useEffect, useRef, useState } from 'react';
import { RobotOutlined } from '@ant-design/icons';
import { buttonsResult } from '../data/simple.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function Key({ label, sub, down, onDown, onUp, onClick, hint }) {
  return (
    <div className="key-wrap">
      <button
        type="button"
        className={`hw-key ${down ? 'down' : ''}`}
        onPointerDown={onDown}
        onPointerUp={onUp}
        onPointerLeave={onUp}
        onClick={onClick}
        aria-pressed={down}
      >
        <span className="cap" />
      </button>
      <div className="key-label">{label}</div>
      <div className="key-sub">{sub}</div>
      {hint && <div className="key-hint">{hint}</div>}
    </div>
  );
}

export default function ButtonsLab() {
  const [boot, setBoot] = useState(false);     // BOOT 是否按着
  const [bootLatch, setBootLatch] = useState(false); // 点击切换"一直按住"
  const [en, setEn] = useState(false);
  const [state, setState] = useState(buttonsResult(false));
  const [flash, setFlash] = useState(0);
  const [auto, setAuto] = useState(false);
  const bootRef = useRef(false);
  const held = boot || bootLatch;
  bootRef.current = held;

  useEffect(() => () => { bootRef.current = false; }, []);

  const reset = () => {
    setFlash((f) => f + 1);
    setState({ mode: 'reset', title: '重启中…', text: '', log: '' });
    setTimeout(() => setState(buttonsResult(bootRef.current)), 600);
  };
  const pressEn = async () => { setEn(true); await sleep(180); setEn(false); reset(); };

  const autoPress = async () => {
    if (auto) return;
    setAuto(true);
    setBootLatch(false);
    await sleep(300);
    setBoot(true); bootRef.current = true; await sleep(500);
    setEn(true); await sleep(400); setEn(false); reset(); await sleep(900);
    setBoot(false); bootRef.current = false;
    setAuto(false);
  };

  return (
    <div className="buttons-lab">
      <div className="lab-board frost">
        <div className="mini-pcb">
          <div className="mini-chip">
            <div className={`mini-screen ${state.mode}`} key={flash}>
              <b>{state.title}</b>
              {state.log && <code>{state.log}</code>}
            </div>
            <span>ESP32</span>
          </div>
          <div className="mini-usb" />
          <div className="keys">
            <Key label="EN" sub="复位 / 重启" down={en} onClick={() => !auto && pressEn()} hint="点一下" />
            <Key
              label="BOOT"
              sub="选择启动方式"
              down={held}
              onClick={() => !auto && setBootLatch((v) => !v)}
              hint={bootLatch ? '已按住（再点松开）' : '点一下 = 一直按住'}
            />
          </div>
        </div>
        <div className="lab-actions">
          <button type="button" className="pill dark" onClick={autoPress} disabled={auto}>
            <RobotOutlined /> 让上传工具替我按
          </button>
          <span className="muted">先按住 BOOT，再按 EN，然后松开 BOOT</span>
        </div>
      </div>

      <div className="lab-side">
        <div className={`result-card ${state.mode}`}>
          <div className="eyebrow"><span>结果</span></div>
          <h3>{state.title}</h3>
          <p>{state.text || '　'}</p>
        </div>
        <table className="combo">
          <thead><tr><th>按一下 EN 的时候，BOOT…</th><th>结果</th></tr></thead>
          <tbody>
            <tr className={!held ? 'cur' : ''}><td>没按</td><td><b className="ok">运行程序</b>（平时都是这样）</td></tr>
            <tr className={held ? 'cur' : ''}><td>按住</td><td><b className="warn">等待下载</b>（上传前要这样）</td></tr>
          </tbody>
        </table>
        <p className="muted">
          记住一句话就够了：<b>BOOT 决定"去哪"，EN 负责"出发"</b>。芯片只在重启那一瞬间看 BOOT，启动后再按 BOOT 就没用了。
        </p>
      </div>
    </div>
  );
}
