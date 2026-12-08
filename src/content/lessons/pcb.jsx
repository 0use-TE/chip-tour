import React, { useState } from 'react';
import { C, Fig, Seg, Toggle, Range, Box, Mark, T, Res, Gnd, Flow } from '../../lessons/kit.jsx';

const GREEN = '#1f6b45', CU = '#c8894a', SILK = '#f6f1e6', PAD = '#d9b26a';

/* =========================================================
 * 1. 从原理图到实物
 * ========================================================= */
const STEPS = [
  { t: '原理图', d: '用符号把电路"写"出来：哪个脚接哪个脚。这一步决定电路对不对。', ai: '帮你检查接线、查漏掉的电阻电容、核对引脚定义' },
  { t: '选封装', d: '给每个符号指定一个实物尺寸：0603 电阻、SOP-8 芯片……', ai: '告诉你某个型号是什么封装、手焊选哪种好焊' },
  { t: '布局', d: '把元件摆到板子上。接口放边上、电容贴着芯片、天线在板边。', ai: '看截图指出明显的问题（电容离太远、天线下有铜）' },
  { t: '走线', d: '用铜线把该连的脚连起来。电源线粗、信号线细。', ai: '根据电流算线宽，提醒哪些线要短' },
  { t: '铺地', d: '把空白处铺满铜接到 GND，让每个信号都有一条近的"回家路"。', ai: '解释为什么要铺、哪里要挖空' },
  { t: '检查', d: 'DRC（设计规则检查）：线是不是太近、有没有没连上的。', ai: '帮你读懂 DRC 报错是什么意思' },
  { t: '出 Gerber', d: '导出给工厂的生产文件：每一层一张"底片"，加上钻孔文件。', ai: '告诉你要导出哪些层、下单参数怎么填' },
  { t: '打样', d: '上传给 PCB 厂，几十块钱、几天就能收到实物。', ai: '帮你选板厚、铜厚、表面处理' },
  { t: '焊接', d: '把元件焊上去，先焊电源部分，上电测电压没问题再焊芯片。', ai: '给你焊接顺序和上电检查清单' },
];
function StepArt({ i }) {
  const g = { stroke: C.ink, strokeWidth: 1.6, fill: 'none' };
  switch (i) {
    case 0: return <g><Res x={60} y={50} /><path d="M20 50 H42 M78 50 H100 V80" {...g} /><Gnd x={100} y={80} /><circle cx="20" cy="50" r="3" fill={C.ink} /></g>;
    case 1: return <g><rect x="25" y="30" width="20" height="40" fill={PAD} /><rect x="75" y="30" width="20" height="40" fill={PAD} /><rect x="38" y="40" width="44" height="20" rx="2" fill="#2b2823" /></g>;
    case 2: return <g><rect x="10" y="15" width="100" height="70" rx="6" fill={GREEN} /><rect x="45" y="35" width="30" height="30" fill="#2b2823" /><rect x="80" y="40" width="8" height="5" fill={PAD} /><rect x="12" y="40" width="14" height="20" fill="#c9cdd0" /></g>;
    case 3: return <g><rect x="10" y="15" width="100" height="70" rx="6" fill={GREEN} /><path d="M25 70 H55 L70 40 H100" stroke={CU} strokeWidth="4" fill="none" /><path d="M25 30 H60" stroke={CU} strokeWidth="2" /></g>;
    case 4: return <g><rect x="10" y="15" width="100" height="70" rx="6" fill={CU} opacity=".8" /><path d="M25 50 H95" stroke={GREEN} strokeWidth="6" /><path d="M25 50 H95" stroke={CU} strokeWidth="2.5" /></g>;
    case 5: return <g><rect x="10" y="15" width="100" height="70" rx="6" fill={GREEN} /><path d="M30 40 H90 M30 52 H90" stroke={CU} strokeWidth="3" /><circle cx="60" cy="46" r="12" fill="none" stroke={C.bad} strokeWidth="2.5" /></g>;
    case 6: return <g>{[0, 1, 2, 3].map((k) => <rect key={k} x={20 + k * 8} y={20 + k * 8} width="70" height="50" rx="4" fill={['#c8894a', '#1f6b45', '#f6f1e6', '#999'][k]} stroke={C.ink} strokeWidth=".8" opacity=".9" />)}</g>;
    case 7: return <g><path d="M20 40 h60 l20 15 v25 h-80 z" fill={C.paper} stroke={C.ink} strokeWidth="1.5" /><rect x="30" y="20" width="40" height="30" rx="3" fill={GREEN} /></g>;
    default: return <g><rect x="10" y="40" width="100" height="40" rx="5" fill={GREEN} /><path d="M70 10 L50 45" stroke="#888" strokeWidth="5" strokeLinecap="round" /><circle cx="50" cy="48" r="4" fill="#ddd" /></g>;
  }
}
function FlowFig() {
  const [i, setI] = useState(0);
  const s = STEPS[i];
  return (
    <Fig
      controls={<><button type="button" className="act ghost" onClick={() => setI(Math.max(0, i - 1))}>← 上一步</button><button type="button" className="act" onClick={() => setI((i + 1) % STEPS.length)}>下一步 →</button><span className="muted">点上面的任意一步也可以</span></>}
      caption={<><b>第 {i + 1} 步 · {s.t}</b>：{s.d}<br />AI 能帮的：{s.ai}</>}
    >
      <svg viewBox="0 0 1000 250">
        <path d="M60 60 H940" stroke={C.rule} strokeWidth="4" />
        <path d={`M60 60 H${60 + i * 110}`} stroke={C.acc} strokeWidth="4" style={{ transition: 'd .3s' }} />
        {STEPS.map((st, k) => (
          <g key={st.t} className={`hot ${k === i ? 'on' : ''}`} onClick={() => setI(k)} transform={`translate(${60 + k * 110} 60)`}>
            <circle className="ring" r="30" />
            <circle r="18" fill={k <= i ? C.acc : C.paper} stroke={k <= i ? C.acc : C.rule} strokeWidth="2" />
            <T x={0} y={5} c={k <= i ? '#fff' : C.mute} w={700} fs={13}>{k + 1}</T>
            <T x={0} y={46} c={k === i ? C.acc : C.ink2} w={k === i ? 700 : 400} fs={13}>{st.t}</T>
          </g>
        ))}
        <g transform="translate(440 140)"><StepArt i={i} /></g>
      </svg>
    </Fig>
  );
}

/* =========================================================
 * 2. 原理图
 * ========================================================= */
const SYM = {
  vcc: ['电源', '这个箭头 / 横线表示接到 3.3V。所有写着 3V3 的地方，其实都连在一起。'],
  gnd: ['地', '三条横线是 GND。原理图上所有的地符号都是连通的，不用真的画线连过去。'],
  r: ['电阻', '方框（或折线）是电阻，旁边写着阻值。R1 是它的编号。'],
  led: ['LED', '三角形加一条竖线是二极管，带两个小箭头就是发光二极管。三角形指向的方向是电流方向。'],
  cap: ['电容', '两条平行线是电容，C1 = 100nF。这个一般是电源旁边的"去耦电容"。'],
  chip: ['芯片', '芯片画成一个方框，四周是引脚，标着名字和编号。'],
  net: ['网络标号', '两个地方写着同一个名字（比如 LED_CTRL），就表示它们连在一起，不用拉一根长线。'],
};
function SchFig() {
  const [k, setK] = useState('net');
  const hi = (id) => (k === id ? C.acc : C.ink);
  const hot = (id, x, y, w, h) => <rect className="ring" x={x} y={y} width={w} height={h} rx="8" onClick={() => setK(id)} />;
  return (
    <Fig controls={<Seg value={k} onChange={setK} options={Object.entries(SYM).map(([id, [t]]) => [id, t])} />} caption={<><b>{SYM[k][0]}</b>：{SYM[k][1]}</>}>
      <svg viewBox="0 0 1000 330">
        <g className={`hot ${k === 'chip' ? 'on' : ''}`}>{hot('chip', 60, 60, 240, 220)}
          <rect x="90" y="80" width="180" height="180" fill={C.paper} stroke={hi('chip')} strokeWidth="2" />
          <T x={180} y={170} c={hi('chip')} w={700} fs={16}>ESP32</T>
          <T x={180} y={190} fs={11}>U1</T>
          <path d="M270 120 H330 M270 220 H330 M90 120 H60" stroke={C.ink} strokeWidth="1.6" />
          <T x={262} y={124} a="end" fs={11} mono>GPIO4</T><T x={262} y={224} a="end" fs={11} mono>3V3</T><T x={98} y={124} a="start" fs={11} mono>GND</T>
        </g>
        <g className={`hot ${k === 'net' ? 'on' : ''}`}>{hot('net', 330, 100, 150, 40)}{hot('net', 520, 40, 150, 40)}
          <path d="M330 120 H350 l8 -10 h100 v20 h-100 z" fill="none" stroke={hi('net')} strokeWidth="1.8" /><T x={410} y={124} c={hi('net')} fs={12} mono>LED_CTRL</T>
          <path d="M540 60 l8 -10 h100 v20 h-100 z" fill="none" stroke={hi('net')} strokeWidth="1.8" /><T x={600} y={64} c={hi('net')} fs={12} mono>LED_CTRL</T>
          {k === 'net' && <path d="M480 120 C520 120, 520 60, 540 60" stroke={C.acc} strokeWidth="2" strokeDasharray="5 5" fill="none" />}
        </g>
        <path d="M650 60 H700" stroke={C.ink} strokeWidth="1.6" />
        <g className={`hot ${k === 'r' ? 'on' : ''}`}>{hot('r', 695, 40, 90, 40)}<rect x="705" y="52" width="60" height="16" fill="none" stroke={hi('r')} strokeWidth="2" /><T x={735} y={40} fs={11} c={hi('r')}>R1 330Ω</T></g>
        <path d="M765 60 H840 V100" stroke={C.ink} strokeWidth="1.6" fill="none" />
        <g className={`hot ${k === 'led' ? 'on' : ''}`}>{hot('led', 805, 100, 70, 60)}<path d="M825 110 H855 L840 135 Z M825 135 H855" fill="none" stroke={hi('led')} strokeWidth="2" /><path d="M860 118 l12 -8 M862 128 l12 -8" stroke={hi('led')} strokeWidth="1.5" /><T x={890} y={128} a="start" fs={11}>D1</T></g>
        <path d="M840 135 V190" stroke={C.ink} strokeWidth="1.6" />
        <g className={`hot ${k === 'gnd' ? 'on' : ''}`}>{hot('gnd', 815, 185, 50, 40)}<path d="M825 192 h30 M831 198 h18 M837 204 h6" stroke={hi('gnd')} strokeWidth="2" /></g>
        <path d="M330 220 H400 V180 M400 220 V250" stroke={C.ink} strokeWidth="1.6" fill="none" />
        <g className={`hot ${k === 'vcc' ? 'on' : ''}`}>{hot('vcc', 370, 150, 60, 40)}<path d="M385 175 h30 M400 175 l-8 -12 M400 175 l8 -12" stroke={hi('vcc')} strokeWidth="2" /><T x={400} y={158} fs={11} c={hi('vcc')}>3V3</T></g>
        <g className={`hot ${k === 'cap' ? 'on' : ''}`}>{hot('cap', 375, 240, 80, 50)}<path d="M385 252 h30 M385 262 h30" stroke={hi('cap')} strokeWidth="2.4" /><T x={430} y={262} a="start" fs={11} c={hi('cap')}>C1 100nF</T></g>
        <path d="M400 262 V285" stroke={C.ink} strokeWidth="1.6" /><Gnd x={400} y={285} />
        <path d="M60 120 V150" stroke={C.ink} strokeWidth="1.6" /><Gnd x={60} y={150} />
      </svg>
    </Fig>
  );
}

/* =========================================================
 * 3. 封装
 * ========================================================= */
const SIZES = { '0402': [1.0, 0.5], '0603': [1.6, 0.8], '0805': [2.0, 1.25], '1206': [3.2, 1.6] };
const PKGS = {
  dip: ['DIP-8 直插', '引脚穿过板子，最好焊，面包板也能插。体积大。'],
  sop: ['SOP-8 贴片', '引脚在两边，间距 1.27mm，电烙铁能焊。'],
  qfn: ['QFN 贴片', '引脚藏在芯片底下，体积小，手工几乎没法焊，要热风枪或钢网。'],
};
function PkgFig() {
  const [sz, setSz] = useState('0603');
  const [pkg, setPkg] = useState('sop');
  const [w, h] = SIZES[sz];
  const S = 60; // 1mm = 60px
  return (
    <Fig
      controls={<><Seg label="电阻尺寸" value={sz} onChange={setSz} options={Object.keys(SIZES).map((k) => [k, k])} /><Seg label="芯片封装" value={pkg} onChange={setPkg} options={Object.entries(PKGS).map(([k, [t]]) => [k, t.split(' ')[0]])} /></>}
      caption={<><b>{sz}</b> 的意思是 {w}mm × {h}mm（英制写法，0603 = 0.06 × 0.03 英寸）。{sz === '0402' ? '比芝麻还小，手焊很难。' : sz === '0603' ? '最常用，手焊有点挑战但可以。' : '手焊很轻松，新手推荐。'}　<b>{PKGS[pkg][0]}</b>：{PKGS[pkg][1]}</>}
    >
      <svg viewBox="0 0 1000 280">
        <T x={20} y={30} a="start" c={C.ink} w={600} fs={14}>实际大小对比（放大 {S / 4} 倍）</T>
        <g transform="translate(60 70)">
          <ellipse cx="60" cy="60" rx={3.5 * S / 4} ry={1.8 * S / 4} fill="#efe3c8" stroke={C.mute} transform="rotate(-20 60 60)" />
          <T x={60} y={140} fs={12}>一粒米</T>
        </g>
        <g transform="translate(260 120)">
          <rect x={-(w * S / 2) - 14} y={-(h * S / 2) - 6} width={w * S + 28} height={h * S + 12} fill={GREEN} rx="4" />
          <rect x={-(w * S / 2)} y={-(h * S / 2)} width={w * S} height={h * S} fill="#2b2823" rx="2" style={{ transition: 'all .3s' }} />
          <rect x={-(w * S / 2)} y={-(h * S / 2)} width={w * S * 0.2} height={h * S} fill="#c9cdd0" />
          <rect x={w * S * 0.3} y={-(h * S / 2)} width={w * S * 0.2} height={h * S} fill="#c9cdd0" />
          <T x={0} y={h * S / 2 + 40} fs={12}>{sz} 电阻</T>
        </g>
        <g transform="translate(620 50)">
          <rect width="300" height="190" rx="12" fill={GREEN} />
          {pkg === 'dip' && <>{[0, 1, 2, 3].map((k) => <g key={k}><circle cx={90 + k * 40} cy="50" r="12" fill={PAD} /><circle cx={90 + k * 40} cy="50" r="5" fill="#111" /><circle cx={90 + k * 40} cy="140" r="12" fill={PAD} /><circle cx={90 + k * 40} cy="140" r="5" fill="#111" /></g>)}<rect x="75" y="68" width="150" height="54" fill="none" stroke={SILK} strokeWidth="2" /></>}
          {pkg === 'sop' && <>{[0, 1, 2, 3].map((k) => <g key={k}><rect x={95 + k * 34} y="40" width="16" height="34" rx="2" fill={PAD} /><rect x={95 + k * 34} y="116" width="16" height="34" rx="2" fill={PAD} /></g>)}<rect x="85" y="80" width="140" height="30" fill="none" stroke={SILK} strokeWidth="2" /><circle cx="95" cy="95" r="4" fill={SILK} /></>}
          {pkg === 'qfn' && <><rect x="110" y="55" width="80" height="80" fill={PAD} opacity=".6" />{[0, 1, 2, 3, 4].map((k) => <g key={k} fill={PAD}><rect x={112 + k * 16} y="40" width="8" height="12" /><rect x={112 + k * 16} y="138" width="8" height="12" /><rect x="95" y={57 + k * 16} width="12" height="8" /><rect x="193" y={57 + k * 16} width="12" height="8" /></g>)}</>}
          <T x={150} y={182} c={SILK} fs={12}>板子上的"脚印"（封装）</T>
        </g>
      </svg>
    </Fig>
  );
}

/* =========================================================
 * 4. 布局
 * ========================================================= */
const LAYOUT = {
  good: { mcu: [440, 110], cap: [530, 120], xtal: [380, 200], usb: [40, 140], ant: [760, 60], btn: [200, 220], ldo: [140, 80] },
  bad: { mcu: [440, 110], cap: [180, 230], xtal: [660, 230], usb: [330, 40], ant: [430, 230], btn: [770, 210], ldo: [620, 90] },
};
const NOTES = {
  cap: ['去耦电容', '要紧挨芯片的电源脚', '离芯片太远，起不了作用'],
  xtal: ['晶振', '紧挨芯片，线越短越好', '离芯片太远，线长容易受干扰'],
  usb: ['USB 接口', '放在板边，线才插得进去', '放在板子中间，插头插不进去'],
  ant: ['天线', '伸出板边，下面没有铜', '在板子中间，被铜和元件挡住'],
  ldo: ['稳压芯片', '靠近电源入口，留散热铜皮', '离电源入口很远，大电流要绕一大圈'],
  btn: ['按键', '放在手能按到的边上', '被别的元件围住，不好按'],
};
function LayoutFig() {
  const [v, setV] = useState('bad');
  const [sel, setSel] = useState('cap');
  const L = LAYOUT[v];
  const good = v === 'good';
  const draw = (id, [x, y]) => {
    const on = sel === id;
    const body = {
      mcu: <><rect width="90" height="90" fill="#2b2823" /><T x={45} y={50} c="#fff" fs={12} w={700}>MCU</T></>,
      cap: <rect width="26" height="14" fill="#c9a77a" />,
      xtal: <rect width="44" height="20" rx="10" fill="#c9cdd0" />,
      usb: <rect width="50" height="44" rx="4" fill="#c9cdd0" />,
      ant: <><rect width="130" height="40" fill="#c9cdd0" /><path d="M8 32 h20 v-24 h12 v24 h12 v-24 h12 v24 h12" stroke={PAD} strokeWidth="3" fill="none" /></>,
      btn: <><rect width="40" height="40" fill="#d8d4cb" /><circle cx="20" cy="20" r="11" fill="#2b2823" /></>,
      ldo: <rect width="50" height="30" fill="#2b2823" />,
    }[id];
    return (
      <g key={id} className={`hot ${on ? 'on' : ''}`} transform={`translate(${x} ${y})`} style={{ transition: 'transform .5s' }} onClick={() => NOTES[id] && setSel(id)}>
        <rect className="ring" x="-8" y="-8" width={id === 'ant' ? 146 : id === 'mcu' ? 106 : 66} height={id === 'mcu' ? 106 : 56} rx="8" />
        {body}
        {NOTES[id] && <g transform="translate(-6 -6)"><circle r="9" fill={good ? C.ok : C.bad} /><T x={0} y={4} c="#fff" fs={10} w={700}>{good ? '✓' : '!'}</T></g>}
      </g>
    );
  };
  return (
    <Fig
      controls={<><Seg value={v} onChange={setV} options={[['bad', '新手常见布局'], ['good', '好的布局']]} /><span className="muted">点元件看为什么</span></>}
      caption={<><b>{NOTES[sel][0]}</b>：{good ? NOTES[sel][1] : <span className="bad">{NOTES[sel][2]}</span>}</>}
    >
      <svg viewBox="0 0 1000 300">
        <rect x="30" y="20" width={good ? 730 : 900} height="270" rx="12" fill={GREEN} style={{ transition: 'width .5s' }} />
        {good && <rect x="740" y="20" width="160" height="110" fill="none" stroke={SILK} strokeDasharray="6 5" />}
        {good && <T x={820} y={150} c={C.mute} fs={11}>天线伸出板外</T>}
        {Object.entries(L).map(([id, p]) => draw(id, p))}
      </svg>
    </Fig>
  );
}

/* =========================================================
 * 5. 走线和铺地
 * ========================================================= */
function RouteFig() {
  const [amp, setAmp] = useState(1);
  const [pour, setPour] = useState(false);
  const mm = Math.max(0.2, 0.3 * amp + 0.1 * amp * amp * 0.3); // 1oz 外层，温升约 10°C 的粗略经验
  const px = mm * 14;
  return (
    <Fig
      controls={<><Range label="这根线要过的电流" min={0.1} max={3} step={0.1} value={amp} onChange={setAmp} fmt={(v) => `${v.toFixed(1)}A`} /><Toggle on={pour} onChange={setPour}>铺地</Toggle></>}
      caption={<>过 <b>{amp.toFixed(1)}A</b> 电流，线宽至少约 <b>{mm.toFixed(2)}mm</b>（1oz 铜、外层的粗略经验，留余量再加宽）。普通信号线 0.2~0.25mm 就行。{pour ? ' 铺地以后，电流回家的路（绿色）就在信号线正下方，环路很小，干扰小。' : ' 没有铺地时，电流要绕一大圈回到 GND（红色），这个大环路就像一根天线，干扰别人也被干扰。'}</>}
    >
      <svg viewBox="0 0 1000 300">
        <rect x="20" y="20" width="960" height="260" rx="12" fill={pour ? '#b9773d' : GREEN} style={{ transition: 'fill .3s' }} />
        {pour && <rect x="20" y="20" width="960" height="260" rx="12" fill={GREEN} opacity=".55" />}
        <Box x={60} y={110} w={110} h={70} label="MCU" dark />
        <Box x={830} y={110} w={110} h={70} label="传感器" dark />
        <path d="M170 145 H830" stroke={CU} strokeWidth={Math.min(40, px)} strokeLinecap="round" style={{ transition: 'stroke-width .2s' }} />
        <Flow d="M170 145 H830" color="#fff" n={4} dur={2} />
        {pour ? <path d="M830 160 H170" stroke={C.ok} strokeWidth="3" strokeDasharray="8 6" /> : <path d="M885 180 V250 H500 V40 H115 V110" stroke={C.bad} strokeWidth="3" strokeDasharray="8 6" fill="none" />}
        <T x={500} y={pour ? 200 : 270} c={pour ? '#d6f5e0' : '#ffd2c4'} fs={12.5} w={600}>{pour ? '回流路径：就在正下方' : '回流路径：绕了一大圈'}</T>
        <T x={500} y={120} c={SILK} fs={12}>{mm.toFixed(2)}mm</T>
      </svg>
    </Fig>
  );
}

/* =========================================================
 * 6. 去耦电容
 * ========================================================= */
function DecapFig() {
  const [pos, setPos] = useState('none');
  const amp = { none: 34, far: 18, near: 4 }[pos];
  let d = 'M40 90';
  for (let i = 0; i < 9; i += 1) {
    const x = 40 + i * 50;
    d += ` L${x + 30} 90 L${x + 33} ${90 + amp} L${x + 38} ${90 - amp * 0.6} L${x + 44} ${90 + amp * 0.2} L${x + 50} 90`;
  }
  return (
    <Fig
      controls={<Seg label="100nF 电容" value={pos} onChange={setPos} options={[['none', '不放'], ['far', '放得很远'], ['near', '紧贴电源脚']]} />}
      caption={pos === 'near' ? <>电容就像芯片脚边的"小水桶"：芯片每次突然要电，先从它这里取，<b>电源电压几乎不抖</b>。每个电源脚旁边一个 100nF，越近越好。</> : pos === 'far' ? <span className="bad">放远了：中间那段走线有"电感"，电流过不来那么快，效果打了折扣。</span> : <span className="bad">芯片的电流是一阵一阵的（每个时钟周期都在变），没有电容时电源线上全是毛刺，严重时芯片会莫名其妙复位。</span>}
    >
      <svg viewBox="0 0 1000 260">
        <rect x="20" y="20" width="540" height="220" rx="12" fill="#1d1b16" />
        <T x={40} y={46} a="start" c="#b9b1a0" fs={12}>芯片电源脚上的电压（示波器）</T>
        <path d={d} transform="translate(20 50)" fill="none" stroke={amp > 15 ? '#ff8a6a' : '#7fe3ea'} strokeWidth="2.2" />
        <T x={540} y={225} a="end" c="#b9b1a0" fs={11}>抖动 ±{(amp * 4).toFixed(0)}mV</T>
        <g transform="translate(600 40)">
          <rect width="360" height="200" rx="12" fill={GREEN} />
          <rect x="140" y="60" width="90" height="90" fill="#2b2823" />
          <T x={185} y={110} c="#fff" fs={12} w={700}>MCU</T>
          <rect x="226" y="70" width="14" height="10" fill={PAD} />
          <T x={248} y={66} a="start" c={SILK} fs={10.5}>VDD 脚</T>
          <path d="M20 30 H330" stroke={CU} strokeWidth="5" />
          <T x={30} y={22} a="start" c={SILK} fs={10.5}>3.3V 电源线</T>
          {pos === 'near' && <><path d="M240 75 H262" stroke={CU} strokeWidth="3" /><rect x="262" y="68" width="24" height="14" fill="#c9a77a" stroke="#fff" strokeWidth="1.5" className="pulse" /></>}
          {pos === 'far' && <><path d="M240 75 H300 V176 H40" stroke={CU} strokeWidth="2" fill="none" /><rect x="16" y="169" width="24" height="14" fill="#c9a77a" stroke="#fff" strokeWidth="1.5" className="pulse" /><T x={110} y={166} c={SILK} fs={10.5}>电容在这儿，离芯片很远</T></>}
        </g>
      </svg>
    </Fig>
  );
}

/* =========================================================
 * 7. 天线净空
 * ========================================================= */
const ANT = {
  out: ['伸出板外', 4, '最好：天线伸出板子边缘，周围什么都没有。'],
  edge: ['板边 + 净空区', 3, '可以：天线在板边，下面所有层都不铺铜、不走线、不放元件。'],
  copper: ['下面有铜', 1, '天线下面铺了铜，信号被"吸"掉一大半，距离短、经常掉线。'],
  metal: ['装进金属壳', 0, '金属外壳把信号整个挡住了。要么换塑料壳，要么外接天线。'],
};
function AntFig() {
  const [k, setK] = useState('copper');
  const [name, bars, text] = ANT[k];
  return (
    <Fig controls={<Seg label="模组位置" value={k} onChange={setK} options={Object.entries(ANT).map(([id, [t]]) => [id, t])} />} caption={bars >= 3 ? <>{text}</> : <span className="bad">{text}</span>}>
      <svg viewBox="0 0 1000 280">
        {k === 'metal' && <rect x="40" y="20" width="700" height="240" rx="18" fill="#9aa1a8" />}
        <rect x="60" y="40" width="660" height="200" rx="12" fill={k === 'copper' ? '#b9773d' : GREEN} />
        {k === 'edge' && <rect x="560" y="40" width="160" height="80" fill="#2a7a52" stroke={SILK} strokeDasharray="6 5" />}
        <g transform={`translate(${k === 'out' ? 640 : 560} 60)`}>
          <rect width="160" height="120" rx="4" fill="#c9cdd0" />
          <rect x="0" y="0" width="160" height="40" fill="#e2e5e8" />
          <path d="M10 32 h24 v-22 h14 v22 h14 v-22 h14 v22 h14 v-22 h14 v22" stroke={PAD} strokeWidth="3.5" fill="none" />
          <T x={80} y={84} c="#4a4f55" fs={13} w={700}>ESP32 模组</T>
        </g>
        {bars > 0 && [0, 1, 2].map((i) => <path key={i} d={`M${(k === 'out' ? 720 : 640) - 20 - i * 16} ${30 - i * 8} a${24 + i * 16} ${24 + i * 16} 0 0 1 ${40 + i * 32} 0`} fill="none" stroke={i < bars ? C.acc : 'rgba(255,255,255,.3)'} strokeWidth="3" opacity={i < bars ? 1 : 0.4} transform="translate(0 30)" />)}
        <g transform="translate(800 80)">
          <T x={70} y={-10} c={C.ink2} fs={13}>信号强度</T>
          {[0, 1, 2, 3].map((i) => <rect key={i} x={20 + i * 26} y={100 - (i + 1) * 22} width="18" height={(i + 1) * 22} rx="3" fill={i < bars ? (bars >= 3 ? C.ok : C.ctl) : C.lo} />)}
          <T x={70} y={130} c={bars >= 3 ? C.ok : C.bad} fs={14} w={700}>{name}</T>
        </g>
      </svg>
    </Fig>
  );
}

/* =========================================================
 * 8. 打样和焊接
 * ========================================================= */
const LAYERS = [['silk', '丝印层', '白色的字和框', SILK], ['mask', '阻焊层', '绿色的油，盖住不需要焊的铜', '#1f6b45'], ['top', '顶层铜', '走线和焊盘', CU], ['core', '板材 FR-4', '中间的玻璃纤维板，常用 1.6mm 厚', '#d9c58f'], ['bot', '底层铜', '背面的走线和铺地', '#a8703a'], ['drill', '钻孔', '过孔和插件孔', '#555']];
const SOLDER = ['先焊稳压芯片和它的电容', '上电，用万用表量 3.3V 对不对', '再焊主芯片（先固定一个对角）', '焊晶振、电容、电阻', '最后焊接插件：排针、USB、按键', '每焊完一部分就上电测一次'];
function FabFig() {
  const [sep, setSep] = useState(true);
  const [sel, setSel] = useState('mask');
  const [done, setDone] = useState([]);
  const cur = LAYERS.find((l) => l[0] === sel);
  return (
    <div className="lfig-grid">
      <Fig controls={<Toggle on={sep} onChange={setSep}>分层展开</Toggle>} caption={<><b>{cur[1]}</b>：{cur[2]}。出 Gerber 就是把每一层导出成一个文件，打包发给工厂。</>}>
        <svg viewBox="0 0 520 300">
          {LAYERS.map(([id, name, , color], i) => {
            const y = sep ? 30 + i * 42 : 120 + i * 4;
            return (
              <g key={id} className={`hot ${sel === id ? 'on' : ''}`} onClick={() => setSel(id)} style={{ transform: `translateY(${y}px)`, transition: 'transform .45s' }}>
                <path d="M120 0 L400 0 L460 30 L180 30 Z" fill={color} stroke={sel === id ? C.acc : 'rgba(0,0,0,.25)'} strokeWidth={sel === id ? 3 : 1} opacity={id === 'mask' ? 0.85 : 1} />
                {id === 'silk' && <T x={290} y={20} c="#555" fs={11} mono>R1 C1 U1</T>}
                {sep && <T x={20} y={20} a="start" c={sel === id ? C.acc : C.ink2} fs={12.5} w={sel === id ? 700 : 400}>{name}</T>}
              </g>
            );
          })}
        </svg>
      </Fig>
      <Fig caption={done.length === SOLDER.length ? <b>全部完成！第一次焊就按这个顺序，出了问题也知道是哪一步引起的。</b> : <>点一下勾掉一步。<b>先电源、后芯片、每步都测</b>，出问题时范围最小。</>}>
        <ul className="chk">
          {SOLDER.map((s, i) => (
            <li key={s} className={done.includes(i) ? 'done' : ''} onClick={() => setDone(done.includes(i) ? done.filter((x) => x !== i) : [...done, i])}><i />{i + 1}. {s}</li>
          ))}
        </ul>
      </Fig>
    </div>
  );
}

/* ========================================================= */
export default {
  '/pcb/flow': {
    no: '总览', kicker: 'PCB', title: '从原理图到实物：一张图走完全程', Fig: FlowFig,
    one: '画一块板子大致分九步。前两步在"纸上"决定电路对不对，中间四步在"板上"决定好不好用，最后三步交给工厂和你的电烙铁。',
    points: [
      { t: '工具', d: '新手推荐立创 EDA（免费、网页版、元件库全、能直接下单）或 KiCad（开源）。' },
      { t: '原理图最重要', d: '原理图错了，后面画得再漂亮也没用。原理图阶段多花时间检查。' },
      { t: '打样很便宜', d: '10cm 以内的两层板，几十块钱就能做 5 片，几天到手。错了就改，不用怕。' },
      { t: 'AI 在每一步都能帮忙', d: '它看不见实物，但能帮你查手册、检查清单、解释报错。' },
    ],
    pits: [
      { bad: '原理图画完直接开始布线', good: '先打印原理图逐个网络检查一遍，或让 AI 帮你核对' },
      { bad: '一次把所有功能都放上去', good: '第一版只做核心功能，留测试点，验证了再加' },
      { bad: '收到板子一口气全焊完再上电', good: '先焊电源部分测电压，再一步步焊' },
    ],
    ai: '我想做一块[带 ESP32-C3、温湿度传感器、OLED、USB-C 供电]的小板子，第一次画 PCB。\n请帮我列出：1）需要的全部元件清单（带封装）；2）原理图分哪几个模块；\n3）布局建议（板子大小、接口放哪）；4）用立创 EDA 下单时的参数。',
    quiz: [
      { q: '画 PCB 的哪一步最决定电路"对不对"？', a: ['原理图', '铺地', '丝印', '选颜色'], ok: 0, why: '原理图决定了谁和谁连在一起。这一步错了，后面都白做。' },
      { q: '收到板子以后，焊接顺序最好是？', a: ['先焊最贵的芯片', '先焊电源部分，上电测试后再焊其他', '全部焊完再上电', '随便'], ok: 1, why: '电源有问题时，最贵的芯片还没焊上，不会被烧。' },
    ],
  },
  '/pcb/schematic': {
    no: '原理图', kicker: 'PCB', title: '原理图：把电路"写"出来', Fig: SchFig,
    one: '原理图不是画给机器看的图，是画给人看的"电路说明书"：用符号表示元件，用线和名字表示谁和谁连在一起。看懂这几个符号，大部分原理图就能读了。',
    points: [
      { t: '每个元件有编号', d: 'R 是电阻、C 是电容、U 是芯片、D 是二极管、Q 是三极管/MOS 管、J 是接口。' },
      { t: '网络标号省掉连线', d: '同名的标号就是连在一起的。画得清楚的原理图，长线很少。' },
      { t: '按功能分块', d: '电源一块、MCU 一块、传感器一块，用框圈起来，一眼就能看懂。' },
      { t: '照着手册的"典型应用"画', d: '芯片数据手册里一般都有一张推荐电路，照着画最不容易错。' },
    ],
    pits: [
      { bad: '网络标号拼错一个字母（LED_CTL / LED_CTRL）', good: '两个名字不一样就不会连上。画完让软件检查"只出现一次的网络"' },
      { bad: '芯片的每个电源脚只接了一个', good: '每个 VDD / GND 脚都要接，而且每个电源脚旁边一个去耦电容' },
      { bad: '线交叉的地方不知道连没连', good: '连接的地方有个实心圆点；没有圆点就是只是交叉而已' },
    ],
    ai: '这是我原理图的网表（或者文字描述）：\n[粘贴网表 / 描述每个元件和它的连接]\n请逐项检查：1）每个芯片的电源和地是否都接了；2）有没有缺少的上拉/下拉/去耦电容；\n3）引脚功能是否用对（比如启动引脚、只能输入的引脚）；4）列出你不确定的地方。',
    quiz: [
      { q: '原理图上两个地方都写着 "SDA"，没有画线连起来，它们连在一起吗？', a: ['连在一起', '没有连', '看颜色', '看大小'], ok: 0, why: '同名的网络标号就表示连在一起。' },
      { q: '元件编号 "U3" 一般表示什么？', a: ['电阻', '电容', '芯片', '接口'], ok: 2, why: 'U 一般用来标芯片（集成电路）。' },
    ],
  },
  '/pcb/footprint': {
    no: '封装', kicker: 'PCB', title: '封装：每个元件在板子上占多大地方', Fig: PkgFig,
    one: '原理图上的电阻只是个符号，到了板子上要变成两个焊盘，大小和间距必须和你买的实物一模一样。这个"脚印"就叫封装。',
    points: [
      { t: '同一个元件有很多封装', d: '同样是 10kΩ 电阻，有 0402、0603、0805、直插……买的时候和画的时候要一致。' },
      { t: '手焊选大一点', d: '电阻电容用 0805 或 0603，芯片选 SOP、TSSOP 这种引脚露在外面的。' },
      { t: '用元件库自带的', d: '立创 EDA 搜立创商城的编号，封装直接对应实物，最不容易错。' },
      { t: '第 1 脚有标记', d: '芯片封装上有一个点或缺角表示 1 脚，焊反了芯片会烧。' },
    ],
    pits: [
      { bad: '原理图用 0603，买回来的是 0805', good: '下单前对一遍 BOM（元件清单）和封装' },
      { bad: '自己画封装，焊盘间距量错', good: '优先用库里现成的；自己画就照数据手册里的"推荐焊盘"尺寸' },
      { bad: '选了 QFN、BGA 芯片准备手焊', good: '新手优先选引脚露在外面的封装，或者让工厂贴片' },
    ],
    ai: '我要手工焊接一块板子，用到这些元件：[列出型号]。\n请告诉我每个元件推荐用什么封装（手焊友好），\n有没有引脚藏在底下、手工很难焊的，以及可以替换成什么好焊的型号。',
    quiz: [
      { q: '"0805" 电阻的尺寸大约是？', a: ['8mm × 5mm', '0.8mm × 0.5mm', '2.0mm × 1.25mm', '8cm × 5cm'], ok: 2, why: '0805 是英制写法（0.08 × 0.05 英寸），约 2.0mm × 1.25mm。' },
      { q: '新手手焊，下面哪种封装最难？', a: ['DIP 直插', 'SOP-8', '0805 电阻', 'QFN'], ok: 3, why: 'QFN 的焊盘在芯片底下，电烙铁碰不到。' },
    ],
  },
  '/pcb/layout': {
    no: '布局', kicker: 'PCB', title: '布局：元件摆在哪，决定了一半的成败', Fig: LayoutFig,
    one: '布线之前，先把元件摆好。摆对了，线自然就短、就好走；摆错了，怎么连都别扭，还可能不稳定。',
    points: [
      { t: '先定"不能动"的', d: '接口、按键、指示灯、天线、安装孔，这些跟外壳和使用方式有关，先放好。' },
      { t: '再放主芯片', d: '放在中间，然后把它的"小跟班"（去耦电容、晶振）紧贴着放。' },
      { t: '按信号流向摆', d: '电源从入口进来 → 稳压 → 芯片；传感器信号 → 芯片。顺着走线最短。' },
      { t: '吵的和安静的分开', d: '电机驱动、DC-DC 这些"吵"的东西，离模拟信号、天线远一点。' },
    ],
    pits: [
      { bad: '去耦电容放在板子角落', good: '每个电源脚旁边一个，越近越好' },
      { bad: '接口放在板子中间', good: '所有要插线的接口都朝外放在板边' },
      { bad: '先布线后发现元件放不下', good: '布局阶段就把所有元件放上去，尺寸确认好再布线' },
    ],
    ai: '这是我 PCB 布局的截图（顶层）[附图]，板子用途是[……]。\n请从这几个方面检查：去耦电容位置、晶振位置、接口是否在板边、天线净空、\n大电流路径、发热元件的位置。指出问题时请说明具体是哪个元件。',
    quiz: [
      { q: '布局时最先应该放哪些元件？', a: ['电阻电容', '和外壳、使用方式有关的接口、按键、天线', '丝印', '铺地'], ok: 1, why: '这些位置被外壳和使用方式限制住了，不能随便挪。' },
      { q: '晶振应该放在哪？', a: ['离芯片越远越好', '紧挨芯片的时钟引脚', '板子边上', '背面随便放'], ok: 1, why: '晶振的线越短越不容易受干扰。' },
    ],
  },
  '/pcb/routing': {
    no: '走线', kicker: 'PCB', title: '走线和铺地：线多宽、地怎么铺', Fig: RouteFig,
    one: '走线就是在板子上"画铜线"。线太细会发热，电流回家的路太绕会产生干扰。记住两件事：电源线要粗，地要铺好。',
    points: [
      { t: '信号线 0.2~0.25mm', d: '普通的 GPIO、I2C、串口，用默认线宽就够。' },
      { t: '电源线按电流加粗', d: '粗略经验：1A 至少 0.3mm，留余量用 0.5mm 以上。大电流可以直接铺一块铜皮。' },
      { t: '铺地', d: '把空白处铺满铜接到 GND。每个信号都有一条最近的回流路径，干扰小、散热也好。' },
      { t: '过孔', d: '从顶层换到底层要打过孔。电源和地多打几个，别让一个小孔扛大电流。' },
    ],
    pits: [
      { bad: '电源线和信号线一样细', good: '在设计规则里给电源网络设置更宽的线宽' },
      { bad: '铺地被走线切成很多孤岛', good: '底层尽量保持一整块地，孤岛用过孔连到主地或者删掉' },
      { bad: '晶振、天线下面也走线', good: '这些敏感区域下面只铺地，或者完全挖空' },
    ],
    ai: '我的板子上有这几路电源：[5V 输入 1A、3.3V 500mA、电机 6V 2A]，用 1oz 铜的两层板。\n请给出每路电源的推荐线宽和过孔数量，\n以及铺地的建议（哪一层整层铺地、哪些区域要挖空）。',
    quiz: [
      { q: '为什么要铺地？', a: ['好看', '给信号一条最近的回流路径，减少干扰', '省铜', '让板子更重'], ok: 1, why: '电流一定要回到 GND，铺地让它走最短的路，环路小，干扰小。' },
      { q: '一根线要过 2A 电流，下面哪个线宽最合适？', a: ['0.15mm', '0.25mm', '1mm 以上', '线宽无所谓'], ok: 2, why: '2A 电流需要比较宽的线，留余量用 1mm 以上或者铺铜。' },
    ],
  },
  '/pcb/decoupling': {
    no: '去耦', kicker: 'PCB', title: '去耦电容：为什么每个芯片旁边都有小电容', Fig: DecapFig,
    one: '芯片干活时，电流忽大忽小、变化极快。远处的电源反应不过来，电源脚上的电压就会抖。芯片脚边放一个小电容，就像放了一个"小水桶"，随时补上。',
    points: [
      { t: '每个电源脚一个 100nF', d: '这是最基本的规则。数据手册通常还会建议再加一个 10µF 的大电容。' },
      { t: '越近越好', d: '电容到电源脚、电容到地，这两段路都要尽量短。' },
      { t: '先过电容再进芯片', d: '电源线先经过电容的焊盘，再到芯片的电源脚，效果最好。' },
      { t: '地要接得好', d: '电容的接地端直接打过孔到地平面，别拉一根细长的线。' },
    ],
    pits: [
      { bad: '为了省事，所有电容集中放在一个角落', good: '一个电源脚配一个电容，分别贴着放' },
      { bad: '电容和芯片之间隔着好几厘米的细线', good: '电容放在芯片同一面、紧贴电源脚' },
      { bad: '觉得"少一两个电容没关系"', good: '偶发的复位、Wi-Fi 不稳，很多都是去耦没做好' },
    ],
    ai: '我在用[STM32F103C8T6 / ESP32-S3]画板子。请按数据手册列出：\n每个电源引脚（VDD、VDDA、VBAT……）需要的去耦电容数量和容值，\n以及布局要求。请注明出自手册哪一节。',
    quiz: [
      { q: '去耦电容最常用的容值是？', a: ['100nF', '1000µF', '1pF', '1F'], ok: 0, why: '100nF（0.1µF）是最常见的去耦电容。' },
      { q: '去耦电容应该放在？', a: ['离芯片越远越好', '板子边缘', '紧贴芯片的电源引脚', '背面任意位置'], ok: 2, why: '离得越近，中间走线的"电感"越小，补电越快。' },
    ],
  },
  '/pcb/antenna': {
    no: '天线', kicker: 'PCB', title: '天线净空：Wi-Fi 模组下面为什么不能铺铜', Fig: AntFig,
    one: 'ESP32 模组顶端那段弯弯曲曲的铜线就是天线。它下面和周围如果有铜、有元件、有金属，信号会被吸走一大半，表现就是"距离很短、经常掉线"。',
    points: [
      { t: '天线伸出板边最好', d: '把模组放在板子边上，让天线那一截伸出去或者正好在边缘。' },
      { t: '净空区', d: '天线下面所有层都不铺铜、不走线、不放元件。模组手册里会画出净空区的尺寸。' },
      { t: '远离金属', d: '电池、金属外壳、大块铜皮都会挡信号。实在要用金属壳，选带外接天线座的模组。' },
      { t: '别用手握着', d: '人体也会吸收信号。遥控器类的产品，天线放在手握不到的那一头。' },
    ],
    pits: [
      { bad: '模组放在板子正中间', good: '放在板边，天线朝外' },
      { bad: '为了"屏蔽干扰"在天线下面铺满地', good: '天线下面恰恰要挖空，按模组手册的净空区来' },
      { bad: '装进铝合金外壳', good: '换塑料外壳，或者用 IPEX 外接天线版本的模组' },
    ],
    ai: '我用[ESP32-WROOM-32E]模组，板子尺寸[50×30mm]，外壳是[塑料 / 金属]。\n请根据乐鑫的模组设计指南，告诉我模组应该放在哪里、净空区多大、\n哪些层要挖空，以及我还需要注意什么。',
    quiz: [
      { q: 'ESP32 模组的天线下面应该？', a: ['铺满地', '放电池', '所有层都不铺铜、不走线', '放元件'], ok: 2, why: '铜和元件会吸收天线的信号。' },
      { q: '产品必须用金属外壳，Wi-Fi 怎么办？', a: ['没办法', '用外接天线版本的模组', '加大功率', '把天线涂成金色'], ok: 1, why: '金属壳会挡住信号，把天线引到外壳外面。' },
    ],
  },
  '/pcb/fab-solder': {
    no: '打样 · 焊接', kicker: 'PCB', title: '打样和焊接：从文件到实物', Fig: FabFig,
    one: '画完板子，导出 Gerber 文件发给工厂，几天后收到光板，再把元件焊上去。这一步最怕"一口气焊完、一上电冒烟"。',
    points: [
      { t: 'Gerber 是什么', d: '每一层（铜、阻焊、丝印）一个文件，再加一个钻孔文件，打包成 zip 上传给工厂。' },
      { t: '下单参数用默认的', d: '两层板、1.6mm 板厚、1oz 铜、有铅喷锡，新手全用默认值就对了。' },
      { t: '可以让工厂贴片', d: '贴片元件多、或者有 QFN 芯片时，让工厂直接焊好，比自己焊省心得多。' },
      { t: '工具', d: '恒温烙铁、焊锡丝、助焊剂、镊子、吸锡带，再加一个万用表。' },
    ],
    pits: [
      { bad: '导出 Gerber 漏了钻孔文件', good: '用工厂提供的检查工具先在线预览一遍' },
      { bad: '一口气焊完所有元件再上电', good: '先焊电源，测电压对了再继续' },
      { bad: '焊芯片时每个脚分别加锡，结果连在一起', good: '涂助焊剂拖焊，连锡了用吸锡带吸掉' },
    ],
    ai: '我第一次在[嘉立创]下单 PCB，板子是两层、[50×30mm]，有[ESP32-C3、AMS1117、几个 0805 阻容]。\n请告诉我：下单页面每个参数怎么选；要不要让工厂贴片（以及要准备哪些文件）；\n收到板子后的焊接顺序和每一步的检查方法。',
    quiz: [
      { q: 'Gerber 文件是做什么用的？', a: ['写程序', '给 PCB 工厂生产用的每一层图形', '给 AI 看', '仿真电路'], ok: 1, why: '工厂根据 Gerber 文件制作每一层铜、阻焊、丝印，并按钻孔文件打孔。' },
      { q: '新手第一次焊板子，最重要的习惯是？', a: ['越快越好', '先焊电源部分，上电测量后再继续', '温度开到最高', '不用万用表'], ok: 1, why: '一步一测，出问题时能马上知道是哪一步引起的，也不会烧坏贵的芯片。' },
    ],
  },
};
