import React, { useEffect, useState } from 'react';
import { C, Fig, Seg, Toggle, Range, Box, Mark, T, Res, Gnd, Flow, Meter } from '../../lessons/kit.jsx';

/* =========================================================
 * 1. 电源电路
 * ========================================================= */
const LOADS = [
  ['esp', 'ESP32 连 Wi-Fi', 250], ['oled', 'OLED 屏', 20], ['sensor', '温湿度传感器', 5],
  ['sd', 'SD 卡写入', 100], ['relay', '3.3V 继电器模块', 80], ['leds', '10 颗 LED', 150],
];
function PowerFig() {
  const [vin, setVin] = useState(5);
  const [kind, setKind] = useState('ldo');
  const [on, setOn] = useState({ esp: true, oled: true, sensor: true });
  const I = LOADS.reduce((s, [k, , mA]) => s + (on[k] ? mA : 0), 0);
  const ldo = kind === 'ldo';
  const vout = ldo ? Math.min(3.3, vin - 1.1) : Math.min(3.3, vin - 0.2);
  const low = vout < 3.2;
  const heat = ldo ? (vin - vout) * I / 1000 : (3.3 * I / 1000) * (1 / 0.88 - 1);
  const eff = ldo ? (vout / vin) * 100 : 88;
  const hot = heat > 1;
  const capOver = I > 800;
  let cap;
  if (low) cap = <span className="bad">输出只有 {vout.toFixed(1)}V，不够 3.3V！{ldo ? '这种常见稳压芯片（AMS1117）要求输入比输出高 1V 以上，锂电池直接接不行，要换"低压差"的型号。' : '降压芯片的输入也要比输出高一点。'}</span>;
  else if (capOver) cap = <span className="bad">总电流 {I}mA，超过稳压芯片能给的 800mA，板子会重启。大电流的东西单独供电。</span>;
  else if (hot) cap = <><span className="bad">稳压芯片要发热 {heat.toFixed(1)}W，烫手甚至过热保护。</span>压差越大、电流越大，LDO 越热：多出来的电压全变成了热。换成 DC-DC 试试。</>;
  else cap = <>一切正常：输出 3.3V，总电流 <b>{I}mA</b>，稳压芯片发热 <b>{heat.toFixed(2)}W</b>，效率 <b>{eff.toFixed(0)}%</b>。{ldo ? '换成 12V 输入看看会怎样。' : 'DC-DC 不管输入多高都很省电，代价是贵一点、有一点电源噪声。'}</>;

  return (
    <Fig
      controls={<>
        <Seg label="输入" value={vin} onChange={setVin} options={[[3.7, '锂电池 3.7V'], [5, 'USB 5V'], [12, '适配器 12V']]} />
        <Seg label="稳压" value={kind} onChange={setKind} options={[['ldo', 'LDO（线性）'], ['dcdc', 'DC-DC（开关）']]} />
      </>}
      caption={cap}
    >
      <svg viewBox="0 0 1000 400">
        <Box x={30} y={120} w={130} h={70} label={`${vin}V`} sub="输入" />
        <path d="M160 155 H260" stroke={C.ink} strokeWidth="2.4" />
        <g>
          <rect x="260" y="105" width="170" height="100" rx="12" fill={hot ? '#e0603a' : C.dark} style={{ transition: 'fill .3s' }} />
          {hot && <rect x="260" y="105" width="170" height="100" rx="12" fill="#ffb347" opacity=".35" className="blink" />}
          <T x={345} y={148} fs={16} w={700} c="#fff">{ldo ? 'LDO' : 'DC-DC'}</T>
          <T x={345} y={170} fs={11.5} c="#e8dfcc">{ldo ? '多余电压 → 发热' : '开关 + 电感，几乎不发热'}</T>
          {!ldo && <path d="M300 190 q10 -14 20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke="#e8dfcc" strokeWidth="1.5" />}
        </g>
        <path d="M430 155 H560" stroke={low ? C.bad : C.ok} strokeWidth="3" />
        <T x={495} y={143} c={low ? C.bad : C.ok} w={700} fs={14}>{vout.toFixed(1)}V</T>
        {I > 0 && <Flow d="M170 155 H560" color={capOver ? C.bad : C.acc} n={4} dur={1.4} />}
        <path d="M560 40 V370" stroke={low ? C.bad : C.ok} strokeWidth="4" strokeLinecap="round" />
        {LOADS.map(([k, name, mA], i) => {
          const y = 40 + i * 55;
          const o = !!on[k];
          return (
            <g key={k} className="hot" onClick={() => setOn({ ...on, [k]: !o })} style={{ opacity: o ? 1 : 0.45 }}>
              <path d={`M560 ${y + 22} H600`} stroke={o ? C.ok : C.rule} strokeWidth="2.2" />
              <rect className="ring" x="596" y={y - 2} width="250" height="48" rx="10" />
              <rect x="600" y={y + 2} width="242" height="40" rx="8" fill={C.paper} stroke={o ? C.ink : C.rule} strokeWidth="1.4" />
              <rect x="612" y={y + 14} width="16" height="16" rx="4" fill={o ? C.acc : 'none'} stroke={o ? C.acc : C.mute} strokeWidth="1.5" />
              {o && <path d={`M615 ${y + 22} l4 4 l7 -8`} stroke="#fff" strokeWidth="2" fill="none" />}
              <T x={640} y={y + 27} a="start" c={C.ink} fs={13.5}>{name}</T>
              <T x={830} y={y + 27} a="end" mono fs={12}>{mA}mA</T>
            </g>
          );
        })}
        <T x={720} y={385} fs={12}>点右边的设备，打开或关掉它</T>
        <Meter x={40} y={260} w={360} value={I} max={1000} warn={800} label="总电流（稳压芯片最多约 800mA）" unit="mA" />
        <Meter x={40} y={320} w={360} value={+heat.toFixed(2)} max={3} warn={1} label="稳压芯片发热（超过 1W 就烫手）" unit="W" />
      </svg>
    </Fig>
  );
}

/* =========================================================
 * 2. 复位和晶振
 * ========================================================= */
function ResetFig() {
  const [cap, setCap] = useState(1);
  const [press, setPress] = useState(false);
  const tau = 10 * cap; // R = 10kΩ → τ = 10ms × C(µF)
  const X0 = 50, X1 = 470, Y0 = 210, Y1 = 60, Tmax = 60;
  const px = (t) => X0 + (t / Tmax) * (X1 - X0);
  const py = (v) => Y0 - (v / 3.3) * (Y0 - Y1);
  let d = `M${px(0)} ${py(0)}`;
  for (let t = 0; t <= Tmax; t += 0.5) d += ` L${px(t)} ${py(press ? 0 : 3.3 * (1 - Math.exp(-t / tau)))}`;
  const tTh = -tau * Math.log(1 - 0.75);
  return (
    <Fig
      controls={<>
        <Seg label="复位电容" value={cap} onChange={setCap} options={[[0.1, '0.1µF'], [1, '1µF'], [4.7, '4.7µF']]} />
        <Toggle on={press} onChange={setPress}>按住复位键</Toggle>
      </>}
      caption={press ? <>按住复位键 → EN 被直接拉到 0V，芯片一直停着。<b>松开才会重新启动</b>，这就是"重启"。</> : <>上电后 EN 慢慢升高，越过阈值（约 75%）芯片才开始运行，这次用了 <b>{tTh.toFixed(1)}ms</b>。电容越大，等得越久；电容太小，电源还没稳定芯片就开跑了，可能启动失败。</>}
    >
      <svg viewBox="0 0 520 260">
        <T x={20} y={30} a="start" c={C.ink} w={600} fs={14}>EN 引脚电压（上电后）</T>
        <line x1={X0} x2={X1} y1={Y0} y2={Y0} stroke={C.rule} />
        <line x1={X0} x2={X0} y1={Y1 - 10} y2={Y0} stroke={C.rule} />
        <line x1={X0} x2={X1} y1={py(3.3 * 0.75)} y2={py(3.3 * 0.75)} stroke={C.ctl} strokeDasharray="5 4" />
        <T x={X1} y={py(3.3 * 0.75) - 6} a="end" c={C.ctl} fs={11}>阈值：过了这条线芯片才启动</T>
        <path d={d} fill="none" stroke={press ? C.bad : C.acc} strokeWidth="3" />
        {!press && tTh < Tmax && <><circle cx={px(tTh)} cy={py(3.3 * 0.75)} r="6" fill={C.acc} /><T x={px(tTh)} y={Y0 + 18} c={C.acc} w={700}>{tTh.toFixed(1)}ms</T></>}
        <T x={X0 - 8} y={Y1 + 4} a="end" fs={11}>3.3V</T>
        <T x={X0 - 8} y={Y0 + 4} a="end" fs={11}>0V</T>
        <T x={X1} y={Y0 + 34} a="end" fs={11}>时间 →（{Tmax}ms）</T>
        <T x={270} y={250} fs={11.5}>10kΩ 电阻 + 电容 = 一个"慢慢松开"的复位</T>
      </svg>
    </Fig>
  );
}
function XtalFig() {
  const [src, setSrc] = useState('xtal');
  const xt = src === 'xtal';
  const wave = (y, jitter) => {
    let d = `M20 ${y}`;
    for (let i = 0; i < 16; i += 1) {
      const w = 28 + (jitter ? Math.sin(i * 1.7) * 4 : 0);
      const x = 20 + i * 29 + (jitter ? Math.sin(i) * 3 : 0);
      d += ` L${x} ${y - 24} L${x + w / 2} ${y - 24} L${x + w / 2} ${y} L${x + w} ${y}`;
    }
    return d;
  };
  const rows = [['串口打印', xt || '大多正常，偶尔乱码'], ['USB 通信', xt || '不行（要求很准）'], ['Wi-Fi / 蓝牙', xt || '不行'], ['控制灯、读按键', true]];
  return (
    <Fig
      controls={<Seg label="时钟来源" value={src} onChange={setSrc} options={[['xtal', '外部晶振'], ['rc', '芯片内部时钟']]} />}
      caption={xt ? <>晶振每秒振动的次数误差只有百万分之几十。旁边那两个<b>小电容（十几 pF）</b>是它的"搭档"，要紧挨着放。</> : <>芯片内部的时钟不需要额外元件，但误差有 1~2%。闪灯、读按键完全够用；<b>串口、USB、无线这些"对时间要求严格"的就不行了</b>。</>}
    >
      <svg viewBox="0 0 520 260">
        <T x={20} y={30} a="start" c={C.ink} w={600} fs={14}>{xt ? '晶振：整齐的节拍' : '内部 RC：节拍有点飘'}</T>
        <path d={wave(90, !xt)} fill="none" stroke={xt ? C.acc : C.ctl} strokeWidth="2.2" />
        {rows.map(([k, v], i) => (
          <g key={k} transform={`translate(20 ${130 + i * 30})`}>
            <T x={0} y={14} a="start" c={C.ink2} fs={13}>{k}</T>
            <Mark x={190} y={9} ok={v === true} r={9} />
            <T x={208} y={14} a="start" c={v === true ? C.ok : C.bad} fs={13}>{v === true ? '没问题' : v}</T>
          </g>
        ))}
      </svg>
    </Fig>
  );
}
const ResetXtal = () => <div className="lfig-grid"><ResetFig /><XtalFig /></div>;

/* =========================================================
 * 3. LED 和按键
 * ========================================================= */
function LedFig() {
  const [r, setR] = useState(220);
  const [vf, setVf] = useState(2.0);
  const mA = Math.max(0, ((3.3 - vf) / r) * 1000);
  const over = mA > 20;
  const glow = Math.min(1, mA / 15);
  const color = vf < 2.5 ? '#ff4a3d' : '#3d7bff';
  return (
    <Fig
      controls={<>
        <Seg label="颜色" value={vf} onChange={setVf} options={[[2.0, '红'], [3.0, '蓝 / 白']]} />
        <Range label="电阻" min={0} max={2000} step={10} value={r} onChange={(v) => setR(Math.max(10, v))} fmt={(v) => `${v}Ω`} />
      </>}
      caption={over ? <span className="bad">电流 {mA.toFixed(0)}mA，太大了！LED 和引脚都可能烧坏。电阻不能省。</span> : <>电流 = (3.3V − LED 压降 {vf}V) ÷ {r}Ω ≈ <b>{mA.toFixed(1)}mA</b>。{mA < 2 ? '电流太小，灯会很暗。' : '5~10mA 就够亮了，220Ω~1kΩ 都常用。'}{vf >= 2.9 && ' 蓝灯白灯压降大，3.3V 下本来就不太亮。'}</>}
    >
      <svg viewBox="0 0 520 240">
        <Box x={20} y={70} w={100} h={70} label="GPIO" sub="输出 3.3V" dark />
        <path d="M120 105 H190 M250 105 H310" stroke={C.ink} strokeWidth="2" />
        <Res x={220} y={105} v={`${r}Ω`} />
        <g transform="translate(330 105)">
          <circle r="34" fill={color} opacity={glow * 0.35} />
          <path d="M-14 -16 L14 0 L-14 16 Z" fill={over ? C.bad : color} opacity={0.35 + glow * 0.65} />
          <line x1="14" x2="14" y1="-16" y2="16" stroke={C.ink} strokeWidth="2.4" />
          {glow > 0.2 && <path d="M2 -26 l8 -12 M12 -22 l10 -10" stroke={color} strokeWidth="2" />}
        </g>
        <path d="M344 105 H420 V150" stroke={C.ink} strokeWidth="2" fill="none" />
        <Gnd x={420} y={150} />
        <Flow d="M120 105 H420 V150" color={over ? C.bad : C.acc} n={Math.max(1, Math.round(mA / 4))} dur={Math.max(0.6, 3 - mA / 10)} r={3.5} />
        <Meter x={40} y={200} w={330} value={+mA.toFixed(1)} max={40} warn={20} label="电流（超过 20mA 就危险）" unit="mA" />
      </svg>
    </Fig>
  );
}
function ButtonFig() {
  const [pull, setPull] = useState('up');
  const [down, setDown] = useState(false);
  const [debounce, setDebounce] = useState(false);
  const [noise, setNoise] = useState(0);
  useEffect(() => { if (pull !== 'none') return undefined; const id = setInterval(() => setNoise(Math.random()), 300); return () => clearInterval(id); }, [pull]);
  const level = pull === 'none' ? (down ? 0 : noise > 0.5 ? 1 : 0) : down ? 0 : 1;
  const bounce = 'M20 60 H120 V110 H126 V60 H132 V110 H140 V70 H146 V110 H500';
  const clean = 'M20 60 H170 V110 H500';
  return (
    <Fig
      controls={<>
        <Seg label="上拉电阻" value={pull} onChange={setPull} options={[['none', '没有'], ['up', '有（内部上拉）']]} />
        <button type="button" className="act" onPointerDown={() => setDown(true)} onPointerUp={() => setDown(false)} onPointerLeave={() => setDown(false)}>按住按钮</button>
        <Toggle on={debounce} onChange={setDebounce}>软件消抖</Toggle>
      </>}
      caption={pull === 'none' ? <span className="bad">没有上拉，松开时引脚"悬空"，读到的值乱跳（看右上角）。手靠近都可能变。</span> : <>松开时上拉电阻把引脚拉到 1，按下时按钮把它接地变成 0。<b>按下 = 0</b> 和直觉相反，写代码时注意。{debounce ? ' 消抖后，抖动被忽略，只算一次按下。' : ' 下面那段是按下瞬间的"抖动"：机械触点会弹几下，程序可能以为你按了好几次。'}</>}
    >
      <svg viewBox="0 0 520 260">
        <Box x={20} y={30} w={100} h={60} label="GPIO" sub="输入" dark />
        <path d="M120 60 H230" stroke={C.ink} strokeWidth="2" />
        {pull === 'up' && <><path d="M180 60 V40" stroke={C.ink} strokeWidth="2" /><Res x={180} y={24} v="" /><T x={210} y={20} a="start" fs={11}>上拉 → 3.3V</T></>}
        <g transform="translate(230 60)">
          <circle r="4" fill={C.ink} /><circle cx="50" r="4" fill={C.ink} />
          <path d={down ? 'M0 0 L50 0' : 'M0 0 L44 -22'} stroke={C.ink} strokeWidth="3" style={{ transition: 'd .1s' }} />
          <path d="M50 0 H100 V20" stroke={C.ink} strokeWidth="2" fill="none" />
        </g>
        <Gnd x={330} y={80} />
        <g transform="translate(400 30)">
          <rect width="96" height="56" rx="10" fill={pull === 'none' ? C.ctl : level ? C.ok : C.acc} />
          <T x={48} y={24} c="#fff" fs={11}>程序读到</T>
          <T x={48} y={46} c="#fff" fs={20} w={700}>{level}</T>
        </g>
        <g transform="translate(0 130)">
          <T x={20} y={14} a="start" c={C.ink2} fs={12.5}>按下那一瞬间，引脚上的真实信号：</T>
          <path d={debounce ? clean : bounce} fill="none" stroke={debounce ? C.ok : C.ctl} strokeWidth="2.5" />
          {!debounce && <T x={136} y={128} c={C.ctl} fs={11}>↑ 抖了好几下（几毫秒）</T>}
        </g>
      </svg>
    </Fig>
  );
}
const LedButton = () => <div className="lfig-grid"><LedFig /><ButtonFig /></div>;

/* =========================================================
 * 4. 电平转换
 * ========================================================= */
function LevelFig() {
  const [mode, setMode] = useState('mos');
  const [who, setWho] = useState('none');
  const mos = mode === 'mos';
  const lowL = who === 'esp' || (mos && who === 'mod');
  const lowR = who === 'mod' || (mos && who === 'esp');
  const vL = mos ? (lowL ? 0 : 3.3) : (who === 'esp' ? 0 : who === 'mod' ? 0 : 5);
  const vR = mos ? (lowR ? 0 : 5) : (who === 'esp' ? 0 : who === 'mod' ? 0 : 5);
  const danger = !mos && vL > 3.6;
  return (
    <Fig
      controls={<>
        <Seg label="接法" value={mode} onChange={setMode} options={[['direct', '直接连'], ['mos', 'MOS 管电平转换']]} />
        <Seg label="谁在拉低" value={who} onChange={setWho} options={[['none', '都不拉'], ['esp', 'ESP32 拉低'], ['mod', '5V 模块拉低']]} />
      </>}
      caption={danger ? <span className="bad">直接连：5V 模块的高电平直接灌进 ESP32 的 3.3V 引脚，时间长了会烧。反过来 ESP32 的 3.3V 高电平，5V 模块也可能认不出来。</span> : mos ? <>两边各有一个上拉电阻，中间一个 MOS 管当"翻译"。<b>任何一边拉低，另一边也跟着变低；都不拉时，各自回到自己的电压</b>（左边 3.3V，右边 5V）。适合 I2C 这种两个方向都要传的线。</> : <>现在两边都是 0V，倒是没问题。但只要线变成高电平，就是 5V 进 3.3V 的引脚。</>}
    >
      <svg viewBox="0 0 1000 300">
        <Box x={30} y={110} w={150} h={80} label="ESP32" sub="3.3V 的引脚" dark />
        <Box x={820} y={110} w={150} h={80} label="5V 模块" sub="5V 的引脚" />
        <path d="M180 150 H380" stroke={danger ? C.bad : vL > 0 ? C.ok : C.dig} strokeWidth="3" />
        <path d={mos ? 'M620 150 H820' : 'M380 150 H620 M620 150 H820'} stroke={vR > 0 ? (danger ? C.bad : C.ok) : C.dig} strokeWidth="3" />
        {mos ? (
          <g>
            <rect x="380" y="100" width="240" height="110" rx="12" fill={C.paper} stroke={C.ink} strokeWidth="1.5" />
            <T x={500} y={128} c={C.ink} w={700} fs={14}>BSS138（N 沟道 MOS 管）</T>
            <path d="M440 170 H470 M530 170 H560 M470 155 V185 M480 155 V185 M480 160 H520 M480 180 H520 M520 160 V180 M500 140 V155" stroke={C.ink} strokeWidth="2" fill="none" />
            <T x={500} y={200} fs={11}>栅极接 3.3V</T>
            <path d="M380 150 H440 V170 M620 150 H560 V170" stroke={C.ink} strokeWidth="2" fill="none" />
            <Res x={300} y={80} v="10k → 3.3V" vert /><path d="M300 98 V150" stroke={C.ink} strokeWidth="1.5" />
            <Res x={700} y={80} v="10k → 5V" vert /><path d="M700 98 V150" stroke={C.ink} strokeWidth="1.5" />
          </g>
        ) : <T x={500} y={140} c={C.mute}>一根线直接连过去</T>}
        <g transform="translate(200 230)"><rect width="140" height="46" rx="10" fill={danger ? C.bad : vL > 0 ? C.ok : C.dig} /><T x={70} y={30} c="#fff" fs={18} w={700}>{vL}V</T></g>
        <g transform="translate(660 230)"><rect width="140" height="46" rx="10" fill={vR > 0 ? C.ok : C.dig} /><T x={70} y={30} c="#fff" fs={18} w={700}>{vR}V</T></g>
        {danger && <Mark x={190} y={110} />}
      </svg>
    </Fig>
  );
}

/* =========================================================
 * 5. 驱动大电流
 * ========================================================= */
function MosFig() {
  const [how, setHow] = useState('mos');
  const [on, setOn] = useState(false);
  const [diode, setDiode] = useState(true);
  const [spike, setSpike] = useState(false);
  const toggle = (v) => { setOn(v); if (!v && !diode && how === 'mos') { setSpike(true); setTimeout(() => setSpike(false), 900); } };
  const direct = how === 'direct';
  return (
    <Fig
      controls={<>
        <Seg label="怎么接电机" value={how} onChange={(v) => { setHow(v); setOn(false); }} options={[['direct', '直接接 GPIO'], ['mos', '用 MOS 管']]} />
        <Toggle on={on} onChange={toggle}>GPIO 输出高电平</Toggle>
        {!direct && <Toggle on={diode} onChange={setDiode}>续流二极管</Toggle>}
      </>}
      caption={direct ? <span className="bad">GPIO 最多只能给二三十毫安，电机启动要几百毫安。直接接要么转不动，要么把引脚烧了。</span> : spike ? <span className="bad">关断瞬间，电机线圈"甩"出一个几十伏的尖峰，没有二极管就会打坏 MOS 管，甚至串回芯片。</span> : <>GPIO 只负责"开关"MOS 管，大电流从<b>电池 → 电机 → MOS 管 → 地</b>走，不经过芯片。{diode ? '电机两端反着并一个二极管，关断时让电流在圈里转掉，这叫续流二极管。' : '试试关掉二极管再关电机。'}</>}
    >
      <svg viewBox="0 0 1000 340">
        <Box x={30} y={200} w={130} h={70} label="ESP32" sub="GPIO" dark />
        <Box x={560} y={20} w={130} h={50} label="电池 6V" />
        <path d="M625 70 V100" stroke={C.ink} strokeWidth="2.2" />
        <g transform="translate(580 100)">
          <circle cx="45" cy="45" r="42" fill={C.paper} stroke={C.ink} strokeWidth="2" />
          <T x={45} y={52} c={C.ink} w={700} fs={18}>M</T>
          {on && !direct && <g style={{ transformOrigin: '45px 45px', animation: 'spin 0.6s linear infinite' }}><path d="M45 10 V22" stroke={C.acc} strokeWidth="3" /></g>}
        </g>
        {!direct && diode && (
          <g>
            <path d="M625 100 H730 V122 M730 168 V190 H625" stroke={C.ink} strokeWidth="1.6" fill="none" />
            <path d="M718 162 L742 162 L730 140 Z M716 140 H744" fill={C.ink} stroke={C.ink} strokeWidth="1.6" />
            <T x={752} y={150} a="start" fs={11.5}>续流二极管</T>
          </g>
        )}
        <path d="M625 190 V230" stroke={spike ? C.bad : C.ink} strokeWidth={spike ? 4 : 2.2} />
        {spike && <g className="blink"><path d="M640 205 l18 -22 l-6 16 l18 -10 l-14 26" fill={C.bad} /><T x={690} y={215} a="start" c={C.bad} w={700} fs={14}>几十伏尖峰！</T></g>}
        {direct ? (
          <>
            <path d="M160 235 H400 V145 H580" stroke={on ? C.bad : C.ink} strokeWidth="2.2" fill="none" />
            {on && <Mark x={300} y={235} />}
          </>
        ) : (
          <>
            <path d="M160 235 H360" stroke={C.ink} strokeWidth="2" /><Res x={390} y={235} v="100Ω" />
            <path d="M420 235 H540" stroke={on ? C.acc : C.ink} strokeWidth="2.2" />
            <g transform="translate(540 205)">
              <rect width="120" height="80" rx="10" fill={on ? C.acc : C.dark} style={{ transition: 'fill .2s' }} />
              <T x={60} y={34} c="#fff" w={700} fs={14}>MOS 管</T>
              <T x={60} y={56} c="#e8dfcc" fs={11}>AO3400 · {on ? '导通' : '断开'}</T>
            </g>
            <path d="M600 285 V305" stroke={C.ink} strokeWidth="2" /><Gnd x={600} y={305} />
            <path d="M480 235 V270" stroke={C.ink} strokeWidth="1.4" /><Res x={480} y={290} v="10k 下拉" vert />
            {on && <Flow d="M625 70 V100 M625 100 V190 V285" color={C.ok} n={5} dur={1.2} />}
          </>
        )}
        <style>{'@keyframes spin { to { transform: rotate(360deg); } }'}</style>
      </svg>
    </Fig>
  );
}

/* =========================================================
 * 6. I2C 上拉
 * ========================================================= */
function I2cFig() {
  const [pulls, setPulls] = useState({ esp: false, oled: false, sht: false });
  const [hasR, setHasR] = useState(true);
  const [r, setR] = useState(4.7);
  const [speed, setSpeed] = useState(100);
  const any = Object.values(pulls).some(Boolean);
  const lvl = any ? '0' : hasR ? '1' : '?';
  const tr = 0.85 * r * 1000 * 100e-12 * 1e9; // ns，线上电容按 100pF
  const limit = speed === 100 ? 1000 : 300;
  const slow = tr > limit;
  const period = 1e6 / (speed * 1000) * 1000; // ns
  const half = 200;
  const k = Math.min(1, tr / (period / 2));
  let d = 'M20 150';
  for (let i = 0; i < 4; i += 1) {
    const x = 20 + i * 2 * half / 2;
    d += ` L${x} 210 L${x + half / 2} 210 C${x + half / 2 + k * 40} 150, ${x + half / 2 + k * 80} ${150 + (slow ? 30 : 0)}, ${x + half} ${150 + (slow ? 25 : 0)}`;
  }
  const devs = [['esp', 'ESP32'], ['oled', 'OLED'], ['sht', '传感器']];
  return (
    <Fig
      controls={<>
        <Toggle on={hasR} onChange={setHasR}>上拉电阻</Toggle>
        <Range label="阻值" min={1} max={47} step={0.1} value={r} onChange={setR} fmt={(v) => `${v.toFixed(1)}kΩ`} />
        <Seg label="速度" value={speed} onChange={setSpeed} options={[[100, '100kHz'], [400, '400kHz']]} />
      </>}
      caption={!hasR ? <span className="bad">没有上拉电阻：I2C 的设备只会"往下拉"，不会"往上推"，线一直是不确定的 ?，屏幕点不亮。</span> : slow ? <span className="bad">电阻太大，线"爬"回高电平太慢（约 {Math.round(tr)}ns，{speed}kHz 下最多 {limit}ns），波形变成圆的，通信会出错。换小一点的电阻或降低速度。</span> : <>I2C 上每个设备都只会把线<b>拉到 0</b>，松手后靠上拉电阻把线拉回 1。所以<b>谁都能说话，也不会两个人"打架"短路</b>。点下面的设备试试拉低。常用 4.7kΩ；很多模块板上已经自带了。</>}
    >
      <svg viewBox="0 0 1000 360">
        <T x={20} y={34} a="start" c={C.ink} w={600} fs={14}>SDA 数据线</T>
        <path d="M100 70 H900" stroke={lvl === '1' ? C.ok : lvl === '0' ? C.dig : C.ctl} strokeWidth="4" />
        {hasR && <><path d="M140 70 V50" stroke={C.ink} strokeWidth="1.6" /><Res x={140} y={34} v="" /><T x={170} y={30} a="start" fs={11.5}>{r.toFixed(1)}kΩ → 3.3V</T></>}
        {devs.map(([k2, name], i) => {
          const x = 300 + i * 220;
          const p = pulls[k2];
          return (
            <g key={k2} className={`hot ${p ? 'on' : ''}`} onClick={() => setPulls({ ...pulls, [k2]: !p })}>
              <rect className="ring" x={x - 74} y={64} width="148" height="150" rx="12" />
              <path d={`M${x} 70 V100`} stroke={C.ink} strokeWidth="1.6" />
              <path d={p ? `M${x} 100 L${x} 130` : `M${x} 100 L${x + 16} 124`} stroke={C.ink} strokeWidth="2.4" />
              <path d={`M${x} 130 V140`} stroke={C.ink} strokeWidth="1.6" /><Gnd x={x} y={140} />
              <Box x={x - 60} y={168} w={120} h={40} label={name} sub={p ? '正在拉低' : '松手'} dark={p} />
            </g>
          );
        })}
        <g transform="translate(910 50)"><rect width="70" height="44" rx="10" fill={lvl === '1' ? C.ok : lvl === '0' ? C.dig : C.ctl} /><T x={35} y={30} c="#fff" w={700} fs={20}>{lvl}</T></g>
        <g transform="translate(240 160) scale(0.85)" opacity={hasR ? 1 : 0}>
          <path d={d} fill="none" stroke={slow ? C.bad : C.acc} strokeWidth="3.5" />
        </g>
        <T x={20} y={300} a="start" fs={11.5} c={C.ink2}>线上的波形 →</T>
        <T x={20} y={320} a="start" fs={11}>电阻越大，上升沿越"圆"</T>
      </svg>
    </Fig>
  );
}

/* =========================================================
 * 7. 保护电路
 * ========================================================= */
const PROT = {
  rev: { name: '电源插反', part: '防反接', partSub: '二极管 / P-MOS', bad: '正负极接反，电流倒着灌进芯片，几秒就冒烟。', good: '防反接元件把反向电流挡住，什么都不会发生，接对了就正常工作。' },
  short: { name: '短路', part: '自恢复保险丝', partSub: 'PPTC', bad: '某处短路，电流几安培，细的走线直接烧断，电池发烫。', good: '保险丝发热后电阻变大，把电流限住；排除故障、冷却后自己恢复。' },
  esd: { name: '静电', part: 'TVS 管', partSub: '接在 USB / 按键旁', bad: '手指一碰接口，几千伏的静电打进芯片引脚，芯片悄悄坏掉。', good: 'TVS 平时不导通，遇到高压瞬间导通，把静电引到地上。' },
};
function ProtFig() {
  const [sc, setSc] = useState('rev');
  const [prot, setProt] = useState(false);
  const p = PROT[sc];
  const boom = !prot;
  return (
    <Fig
      controls={<>
        <Seg label="意外" value={sc} onChange={setSc} options={Object.entries(PROT).map(([k, v]) => [k, v.name])} />
        <Toggle on={prot} onChange={setProt}>加上{p.part}</Toggle>
      </>}
      caption={boom ? <span className="bad">{p.bad}</span> : <>{p.good}</>}
    >
      <svg viewBox="0 0 1000 260">
        {sc === 'esd' ? (
          <g transform="translate(40 70)">
            <path d="M0 60 q20 -60 60 -40 q30 10 40 40 z" fill="#e8c9a8" stroke={C.ink} strokeWidth="1.5" />
            <path d="M110 50 l20 -10 l-6 14 l22 -6" stroke={C.ctl} strokeWidth="3" fill="none" className="blink" />
            <T x={70} y={110} fs={12}>手指 · 几千伏</T>
          </g>
        ) : <Box x={40} y={90} w={150} h={80} label={sc === 'rev' ? '电池（接反了）' : '电源'} sub={sc === 'rev' ? '− ↔ +' : '5V'} />}
        <path d="M190 130 H380" stroke={boom ? C.bad : C.ink} strokeWidth="3" />
        {boom && <Flow d="M190 130 H780" color={C.bad} n={6} dur={0.7} r={5} />}
        <g opacity={prot ? 1 : 0.25}>
          <rect x="380" y="90" width="190" height="80" rx="12" fill={prot ? C.acc : 'none'} stroke={prot ? 'none' : C.mute} strokeDasharray={prot ? undefined : '6 5'} />
          <T x={475} y={126} c={prot ? '#fff' : C.mute} w={700} fs={15}>{p.part}</T>
          <T x={475} y={148} c={prot ? '#e8f6f6' : C.mute} fs={11.5}>{p.partSub}</T>
          {prot && sc === 'esd' && <><path d="M475 170 V210" stroke={C.ctl} strokeWidth="3" /><Gnd x={475} y={210} /><T x={505} y={204} a="start" c={C.ctl} fs={11.5}>静电从这里泄到地</T></>}
        </g>
        <path d="M570 130 H780" stroke={boom ? C.bad : C.ok} strokeWidth="3" />
        <g transform="translate(780 70)">
          <rect width="180" height="120" rx="14" fill={boom ? '#5a2a1e' : C.dark} />
          <T x={90} y={56} c="#fff" w={700} fs={16}>你的板子</T>
          <T x={90} y={82} c={boom ? '#ffb3a0' : '#b9e6c9'} fs={12.5}>{boom ? '坏了' : '安然无恙'}</T>
          {boom && <g className="blink"><circle cx="150" cy="22" r="12" fill="#888" opacity=".6" /><circle cx="162" cy="8" r="9" fill="#999" opacity=".5" /></g>}
        </g>
        <Mark x={870} y={215} ok={!boom} />
      </svg>
    </Fig>
  );
}

/* ========================================================= */
export default {
  '/circuit/power': {
    no: '电源', kicker: '外围电路', title: '电源电路：电从哪来、够不够用', Fig: PowerFig,
    one: '芯片要 3.3V，USB 给的是 5V，电池是 3.7V，适配器可能是 12V。中间负责"变压"的，就是稳压电路。它选错了，最常见的后果是板子莫名其妙地重启。',
    points: [
      { t: 'LDO：简单、安静、会发热', d: '多出来的电压全部变成热。5V 转 3.3V、电流不大时最省事。常见型号 AMS1117、ME6211。' },
      { t: 'DC-DC：省电、不发热', d: '靠开关和电感"搬运"能量，效率 85~95%。12V 转 3.3V、用电池、电流大时用它。' },
      { t: '注意"压差"', d: 'LDO 的输入要比输出高一截。AMS1117 要高 1V 以上，所以锂电池（3.7V）要选低压差的型号。' },
      { t: '算一算总电流', d: '把所有设备的电流加起来，留一半余量。ESP32 开 Wi-Fi 时瞬间能到 300~500mA。' },
    ],
    pits: [
      { bad: '舵机、电机也从 3.3V 取电', good: '大电流的东西直接从电池或 5V 取电，只把 GND 连在一起' },
      { bad: '12V 用 AMS1117 降到 3.3V', good: '压差 8.7V，稍微有点电流就烫手，用 DC-DC 降压模块' },
      { bad: '稳压芯片旁边不放电容', good: '输入、输出各放一个 10µF + 0.1µF，按数据手册来' },
    ],
    ai: '我的板子：[ESP32 + OLED + 两个舵机]，供电是[两节 18650 串联 / USB 5V]。\n请帮我：1）估算每个设备的电流和总电流；2）推荐稳压方案（LDO 还是 DC-DC，具体型号）；\n3）哪些设备应该单独供电；4）画出供电连接示意（文字描述即可）。',
    quiz: [
      { q: '用 AMS1117 从 12V 降到 3.3V，输出 300mA，芯片大约发热多少？', a: ['0.1W', '1W', '2.6W', '不发热'], ok: 2, why: '(12 − 3.3) × 0.3 ≈ 2.6W，非常烫。压差大时用 DC-DC。' },
      { q: '锂电池（3.7V）给 ESP32 供电，用哪种稳压最合适？', a: ['AMS1117', '低压差 LDO（如 ME6211）', '不用稳压直接接', '12V 适配器'], ok: 1, why: '锂电池和 3.3V 只差 0.4V 左右，需要压差很小的 LDO。' },
    ],
  },
  '/circuit/reset-xtal': {
    no: '复位 · 晶振', kicker: '外围电路', title: '复位和晶振：芯片的"开关"和"节拍器"', Fig: ResetXtal,
    one: '复位电路决定芯片什么时候开始跑，晶振决定芯片跑得准不准。它们都很小，但少了或者放错了，芯片要么起不来，要么串口全是乱码。',
    points: [
      { t: '复位 = 电阻 + 电容 + 按键', d: '上电时电容让复位脚慢慢升高，等电源稳定了芯片才启动。按键直接把它拉到 0，就是"重启"。' },
      { t: '晶振是精确的节拍', d: '每秒振动固定次数（8MHz、40MHz……），芯片所有的计时都靠它。' },
      { t: '两个小电容不能少', d: '晶振两脚各接一个十几 pF 的电容到地，容值按晶振手册来，要紧挨着放。' },
      { t: '能不能省掉晶振？', d: '很多芯片有内部时钟，闪灯、读按键够用。USB、无线、精确串口还是要外部晶振。' },
    ],
    pits: [
      { bad: '晶振离芯片很远，线绕来绕去', good: '晶振和它的电容紧贴芯片放，下面铺地，旁边别走别的信号' },
      { bad: '复位脚悬空不管', good: '加 10kΩ 上拉到 3.3V，再加一个电容到地（ESP32 一般 1µF）' },
      { bad: '串口乱码就怀疑代码', good: '先确认波特率一致，再看是不是用了内部时钟、晶振有没有起振' },
    ],
    ai: '我在画[ESP32-C3 / STM32F103]的最小系统。\n请按数据手册给出：复位电路（电阻、电容取值）、晶振频率和负载电容取值，\n以及布局时要注意什么。请注明每个取值来自手册哪一节。',
    quiz: [
      { q: '复位电路里的电容变大，会怎样？', a: ['芯片启动更快', '上电后要等更久才启动', '芯片烧坏', '没有影响'], ok: 1, why: '电容越大，复位脚升高得越慢，芯片等得越久。' },
      { q: '下面哪个功能必须要外部晶振？', a: ['闪烁 LED', '读按键', 'USB 通信', 'PWM 调光'], ok: 2, why: 'USB 对时钟精度要求非常高，内部 RC 时钟的误差太大。' },
    ],
  },
  '/circuit/led-button': {
    no: 'LED · 按键', kicker: '外围电路', title: 'LED 和按键：最简单，也最容易做错', Fig: LedButton,
    one: '点亮一个灯、读一个按键，几乎是每个项目的第一步。LED 要串电阻限流，按键要有上拉，还要处理"抖动"。',
    points: [
      { t: 'LED 一定要串电阻', d: '电阻 = (3.3V − LED 压降) ÷ 想要的电流。红灯压降约 2V，5mA 就选 220~330Ω。' },
      { t: '按键要有上拉', d: '没上拉时引脚"悬空"，读到的值乱跳。用芯片内部上拉最省事，代码里打开就行。' },
      { t: '按下 = 0', d: '常见接法是按键一头接 GND，所以按下时读到 0，松开读到 1。' },
      { t: '消抖', d: '按键按下时会弹跳几毫秒。软件里检测到变化后等 10~20ms 再读一次就行。' },
    ],
    pits: [
      { bad: 'LED 直接接 GPIO 和 GND', good: '串一个 220Ω~1kΩ 的电阻' },
      { bad: '按键一端接 3.3V、另一端接 GPIO，没有下拉', good: '按键接 GND + 打开内部上拉，最不容易出错' },
      { bad: '按一下，程序以为按了三下', good: '加软件消抖，或者用中断时设置一个最短间隔' },
    ],
    ai: '我有一个按键接在[GPIO 13]和 GND 之间，一个 LED 接在[GPIO 4]（串了 330Ω 电阻）。\n请用[Arduino]写：按一下切换 LED 亮灭，长按 2 秒让 LED 闪烁。\n要求：用内部上拉，带软件消抖，不要用 delay() 卡住主循环。',
    quiz: [
      { q: '红色 LED（压降 2V）接 3.3V，想要 5mA 左右，电阻大约选？', a: ['10Ω', '260Ω', '10kΩ', '不用电阻'], ok: 1, why: '(3.3 − 2) ÷ 0.005 = 260Ω，选标准值 220Ω 或 270Ω。' },
      { q: '按键接 GND、打开内部上拉，按下时读到？', a: ['1', '0', '随机', '3.3'], ok: 1, why: '按下时按键把引脚接到 GND，所以是 0。' },
    ],
  },
  '/circuit/level-shift': {
    no: '电平转换', kicker: '外围电路', title: '电平转换：3.3V 和 5V 怎么连在一起', Fig: LevelFig,
    one: 'ESP32、STM32 的引脚是 3.3V，很多老模块（Arduino 生态里尤其多）是 5V。直接连，轻则认不出信号，重则烧引脚。',
    points: [
      { t: '5V → 3.3V（单向）', d: '最简单的是两个电阻分压，比如 1kΩ + 2kΩ。只适合从 5V 模块读信号。' },
      { t: '双向：MOS 管方案', d: '一个 BSS138 加两个上拉电阻，I2C 这种双向的线最常用。淘宝上的"电平转换模块"就是这个。' },
      { t: '能扛 5V 的引脚', d: 'STM32 标着 FT 的引脚能直接接 5V 输入，ESP32 没有这种引脚。' },
      { t: '先查模块的电压', d: '很多模块标着"3.3V~5V 兼容"，用 3.3V 供电时信号也是 3.3V，就不用转换了。' },
    ],
    pits: [
      { bad: '5V 的 HC-SR04 超声波 Echo 直接接 ESP32', good: '用电阻分压，或者换 3.3V 版本的模块' },
      { bad: '高速信号（SPI 几十 MHz）用 BSS138 转换', good: 'MOS 管方案慢，高速信号用 TXS0108、74LVC245 这类专用芯片' },
      { bad: '以为 3.3V 输出能驱动所有 5V 设备', good: '5V 设备认"高电平"一般要 3.5V 以上，3.3V 可能不够，查它的手册' },
    ],
    ai: '我要用[ESP32]连接一个 5V 的[模块名]，接口是[I2C / UART / 单根信号线]。\n请判断需不需要电平转换；如果需要，给出最简单的方案（电阻分压 / BSS138 / 专用芯片），\n画出接线并给出元件取值。',
    quiz: [
      { q: 'I2C 线需要在 3.3V 和 5V 之间转换，最常用哪种方案？', a: ['两个电阻分压', 'BSS138 MOS 管 + 上拉', '直接连', '加一个 LED'], ok: 1, why: 'I2C 是双向的，电阻分压只能单向。MOS 管方案两个方向都能用。' },
      { q: 'ESP32 的引脚能直接接 5V 信号吗？', a: ['能', '不能，可能烧坏', '只有 GPIO 0 能', '晚上可以'], ok: 1, why: 'ESP32 引脚最高只能承受 3.6V 左右。' },
    ],
  },
  '/circuit/mos-driver': {
    no: '驱动', kicker: '外围电路', title: '驱动大电流：用 MOS 管控制电机和继电器', Fig: MosFig,
    one: '单片机的引脚只能给二三十毫安，点个 LED 还行，带电机、继电器、灯带就不够了。这时候要用 MOS 管当"开关"：引脚只管开关，大电流走另一条路。',
    points: [
      { t: '低边开关', d: 'N 沟道 MOS 管接在负载和地之间，GPIO 给高电平它就导通。最常用、最简单。' },
      { t: '选"逻辑电平"MOS 管', d: '要选 3.3V 就能完全打开的型号，比如 AO3400、SI2302。IRF540 这种要 10V 才打得开。' },
      { t: '栅极一个电阻、一个下拉', d: '串 100Ω 限流，再加 10kΩ 下拉到地，保证上电时 MOS 管是关着的。' },
      { t: '感性负载加续流二极管', d: '电机、继电器、电磁阀都有线圈，关断时会产生高压尖峰，反并一个二极管吸收掉。' },
    ],
    pits: [
      { bad: '电机直接接在 GPIO 上', good: '用 MOS 管或者电机驱动模块（如 DRV8833、TB6612）' },
      { bad: '继电器线圈两端没有二极管', good: '反并一个 1N4148 或 1N5819；买现成的继电器模块一般已经带了' },
      { bad: '电机和单片机共用一个电源', good: '电机单独供电，GND 接在一起，单片机这边加大电容' },
    ],
    ai: '我要用[ESP32 的 GPIO 18]控制一个[12V 风扇 / 5V 继电器 / 6V 电机]，电流大约[300mA]。\n请推荐 MOS 管型号（3.3V 能完全导通）、栅极电阻和下拉电阻取值、是否需要续流二极管，\n并画出接线。如果要调速，给出 PWM 频率建议。',
    quiz: [
      { q: '为什么不能把电机直接接在 GPIO 上？', a: ['颜色不配', 'GPIO 给不了那么大电流', '电机不认 3.3V 代码', '会连不上 Wi-Fi'], ok: 1, why: 'GPIO 只有几十毫安，电机要几百毫安甚至几安。' },
      { q: '续流二极管是为了防止什么？', a: ['电机转反', '关断时线圈产生的高压尖峰', 'Wi-Fi 干扰', '电池没电'], ok: 1, why: '线圈里的电流不能突变，关断时会产生很高的反向电压。' },
    ],
  },
  '/circuit/i2c-pullup': {
    no: 'I2C 上拉', kicker: '外围电路', title: 'I2C 上拉：为什么两根线要各接一个电阻', Fig: I2cFig,
    one: 'I2C 上的每个设备都只会把线"拉低"，不会"推高"。线回到高电平全靠上拉电阻。没有它，屏幕点不亮；太大或太小，通信都会出问题。',
    points: [
      { t: '"开漏"：只拉不推', d: '这样多个设备挂在同一根线上，谁说话都不会和别人"打架"短路。' },
      { t: '常用 4.7kΩ', d: '100kHz 用 4.7k~10k，400kHz 用 2.2k~4.7k。线越长、设备越多，电阻要越小。' },
      { t: '模块可能自带上拉', d: '很多 OLED、传感器模块板上已经有了。挂太多个，并联后电阻变得很小，也会出问题。' },
      { t: '先扫一下地址', d: '接好后跑一个 I2C 扫描程序，能扫到地址说明接线和上拉都没问题。' },
    ],
    pits: [
      { bad: '以为单片机内部上拉就够了', good: '内部上拉有几十 kΩ，太弱了。外接 4.7kΩ 最稳' },
      { bad: '五六个模块挂一起，每个都带上拉', good: '算一下并联后的阻值，太小（< 1kΩ）就去掉几个模块上的上拉' },
      { bad: 'SDA 和 SCL 接反', good: '扫描不到任何地址时，先换一下这两根线试试' },
    ],
    ai: '我在[ESP32]的 I2C 上挂了[SSD1306 OLED、SHT30、BH1750]，线长大约[20cm]。\n请帮我：1）写一个 I2C 扫描程序；2）判断上拉电阻是否合适（模块可能自带上拉）；\n3）如果扫描不到设备，按什么顺序排查。',
    quiz: [
      { q: 'I2C 线上没有上拉电阻会怎样？', a: ['速度更快', '线回不到高电平，通信失败', '更省电', '没影响'], ok: 1, why: '设备只会拉低，不会推高，没有上拉线就一直不确定。' },
      { q: '速度从 100kHz 提到 400kHz，上拉电阻应该？', a: ['换大一点', '换小一点', '去掉', '不变'], ok: 1, why: '电阻越小，线回到高电平越快，才能跟得上更高的速度。' },
    ],
  },
  '/circuit/protection': {
    no: '保护', kicker: '外围电路', title: '保护电路：防反接、防短路、防静电', Fig: ProtFig,
    one: '实验室里一切顺利，一到用户手上就坏？大多是电源插反、线碰在一起、冬天手一摸静电。几毛钱的保护元件，能救下整块板子。',
    points: [
      { t: '防反接', d: '最简单是串一个肖特基二极管（如 SS34），代价是掉 0.3V。要省这点压降就用 P-MOS 方案。' },
      { t: '防短路 / 过流', d: '自恢复保险丝（PPTC）：过流时自己变热、电阻变大，冷却后恢复。' },
      { t: '防静电', d: 'USB 口、按键、外露的接口旁边放 TVS 管或 ESD 保护芯片，比如 USBLC6。' },
      { t: '放在入口', d: '保护元件都要放在"电或信号进来"的第一站，越靠近接口越好。' },
    ],
    pits: [
      { bad: '用电池的产品没有防反接', good: '电池座最容易装反，一个二极管或 P-MOS 就能防住' },
      { bad: 'TVS 放在芯片旁边，离接口很远', good: 'TVS 紧贴接口放，让静电还没走到板子里面就被泄掉' },
      { bad: '保险丝选得和正常电流一样大', good: '保持电流要比正常工作电流大一些，比如正常 300mA 选 500mA' },
    ],
    ai: '我的产品用[USB-C 5V / 两节 AA 电池]供电，对外有[USB 口、两个按键]。\n请帮我设计保护电路：防反接、过流、静电，给出具体元件型号、放置位置，\n以及每个元件带来的代价（压降、成本、面积）。',
    quiz: [
      { q: '电源入口串一个二极管，主要是为了？', a: ['稳压', '防止电源接反', '滤波', '让灯更亮'], ok: 1, why: '二极管只让电流单向通过，接反时电流过不去。' },
      { q: 'TVS 管应该放在哪里？', a: ['芯片正下方', '离接口越远越好', '紧贴外露的接口', '随便放'], ok: 2, why: '让静电在刚进入板子的地方就被泄放到地。' },
    ],
  },
};
