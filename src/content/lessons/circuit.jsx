import React, { useEffect, useState } from 'react';
import { C, Fig, Seg, Toggle, Range, Box, Mark, T, Res, Gnd, Flow, Meter } from '../../lessons/kit.jsx';
import { S, Sheet, W, J, R, Cap, D, Btn, Mos, Vcc, Gd, Net, Note, Ic, F, Motor, Batt, Probe } from '../../lessons/sch.jsx';

/* =========================================================
 * 2. 复位和晶振
 * ========================================================= */
function ResetFig() {
  const [cap, setCap] = useState(1);
  const [press, setPress] = useState(false);
  const tau = 10 * cap; // R = 10kΩ → τ = 10ms × C(µF)
  const X0 = 290, X1 = 500, Y0 = 200, Y1 = 70, Tmax = 60;
  const px = (t) => X0 + (t / Tmax) * (X1 - X0);
  const py = (v) => Y0 - (v / 3.3) * (Y0 - Y1);
  let d = `M${px(0)} ${py(0)}`;
  for (let t = 0; t <= Tmax; t += 0.5) d += ` L${px(t)} ${py(press ? 0 : 3.3 * (1 - Math.exp(-t / tau)))}`;
  const tTh = -tau * Math.log(1 - 0.75);
  const en = press ? C.bad : undefined;
  return (
    <Fig
      controls={<>
        <Seg label="复位电容" value={cap} onChange={setCap} options={[[0.1, '0.1µF'], [1, '1µF'], [4.7, '4.7µF']]} />
        <Toggle on={press} onChange={setPress}>按住复位键</Toggle>
      </>}
      caption={press ? <>按住 SW1 → EN 被直接接到 GND，芯片一直停着。<b>松开才会重新启动</b>，这就是"重启"。</> : <>上电后 C1 经 R1 慢慢充电，EN 慢慢升高，越过阈值（约 75%）芯片才开始运行，这次用了 <b>{tTh.toFixed(1)}ms</b>。电容越大，等得越久；电容太小，电源还没稳定芯片就开跑了，可能启动失败。</>}
    >
      <Sheet w={520} h={280} title="复位电路" id="rst">
        <Vcc x={60} y={46} n="3V3" />
        <R x={60} y={80} rot={90} refd="R1" val="10k" side={-1} L={34} />
        <W d="M60 114 V130" hl={en} />
        <Cap x={60} y={170} rot={90} refd="C1" val={`${cap}µF`} side={-1} hl={en} />
        <W d="M60 130 V150" hl={en} />
        <Gd x={60} y={190} />
        <W d="M60 130 H150" hl={en} />
        <J x={60} y={130} hl={en} /><J x={120} y={130} hl={en} />
        <W d="M120 130 V140" hl={en} />
        <Btn x={120} y={170} rot={90} refd="SW1" val="复位" side={1} pressed={press} hl={en} />
        <Gd x={120} y={200} />
        <Net x={78} y={130} n="EN" hl={en} />
        <Ic x={174} y={100} w={70} h={64} refd="U1" val="ESP32" pins={[{ n: 'EN', no: 3, side: 'l', at: 30 }]} />
        <Note x={290} y={40} c={S.ref} w={700} fs={12.5}>示波器：EN 引脚电压（上电后）</Note>
        <line x1={X0} x2={X1} y1={Y0} y2={Y0} stroke={S.border} />
        <line x1={X0} x2={X0} y1={Y1 - 10} y2={Y0} stroke={S.border} />
        <line x1={X0} x2={X1} y1={py(3.3 * 0.75)} y2={py(3.3 * 0.75)} stroke={C.ctl} strokeDasharray="5 4" />
        <T x={X1} y={py(3.3 * 0.75) - 6} a="end" c={C.ctl} fs={10.5}>阈值：过了才启动</T>
        <path d={d} fill="none" stroke={press ? C.bad : '#0e6f75'} strokeWidth="2.6" />
        {!press && tTh < Tmax && <><circle cx={px(tTh)} cy={py(3.3 * 0.75)} r="5" fill="#0e6f75" /><T x={px(tTh)} y={Y0 + 16} c="#0e6f75" w={700} fs={11}>{tTh.toFixed(1)}ms</T></>}
        <T x={X0 - 6} y={Y1 + 4} a="end" fs={10.5}>3.3V</T>
        <T x={X0 - 6} y={Y0 + 4} a="end" fs={10.5}>0V</T>
        <T x={X1} y={Y0 + 34} a="end" fs={10.5}>时间 →（{Tmax}ms）</T>
      </Sheet>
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
  const hl = over ? C.bad : '#0e6f75';
  return (
    <Fig
      controls={<>
        <Seg label="颜色" value={vf} onChange={setVf} options={[[2.0, '红'], [3.0, '蓝 / 白']]} />
        <Range label="电阻 R1" min={0} max={2000} step={10} value={r} onChange={(v) => setR(Math.max(10, v))} fmt={(v) => `${v}Ω`} />
      </>}
      caption={over ? <span className="bad">电流 {mA.toFixed(0)}mA，太大了！LED 和引脚都可能烧坏。R1 不能省。</span> : <>电流 = (3.3V − LED 压降 {vf}V) ÷ {r}Ω ≈ <b>{mA.toFixed(1)}mA</b>。{mA < 2 ? '电流太小，灯会很暗。' : '5~10mA 就够亮了，220Ω~1kΩ 都常用。'}{vf >= 2.9 && ' 蓝灯白灯压降大，3.3V 下本来就不太亮。'}</>}
    >
      <Sheet w={520} h={250} title="LED 限流" id="led">
        <Ic x={30} y={50} w={80} h={70} refd="U1" val="MCU" pins={[{ n: 'PB5', no: 41, side: 'r', at: 35 }]} />
        <W d="M134 85 H170" hl={hl} />
        <R x={200} y={85} refd="R1" val={`${r}Ω`} hl={hl} />
        <W d="M230 85 H262" hl={hl} />
        <circle cx="288" cy="85" r="28" fill={color} opacity={glow * 0.28} />
        <D x={288} y={85} kind="led" refd="D1" val={vf < 2.5 ? '红色 LED' : '蓝 / 白 LED'} glow={glow > 0.15 ? color : undefined} hl={hl} />
        <W d="M314 85 H370 V110" hl={hl} />
        <Gd x={370} y={110} />
        <Flow d="M134 85 H370 V110" color={over ? C.bad : C.acc} n={Math.max(1, Math.round(mA / 4))} dur={Math.max(0.6, 3 - mA / 10)} r={3.5} />
        <Meter x={30} y={186} w={250} value={+mA.toFixed(1)} max={40} warn={20} label="电流（超过 20mA 就危险）" unit="mA" />
      </Sheet>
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
  const net = pull === 'none' && !down ? C.ctl : undefined;
  return (
    <Fig
      controls={<>
        <Seg label="上拉电阻" value={pull} onChange={setPull} options={[['none', '没有'], ['up', '有（内部上拉）']]} />
        <button type="button" className="act" onPointerDown={() => setDown(true)} onPointerUp={() => setDown(false)} onPointerLeave={() => setDown(false)}>按住按钮</button>
        <Toggle on={debounce} onChange={setDebounce}>软件消抖</Toggle>
      </>}
      caption={pull === 'none' ? <span className="bad">没有上拉，松开时 PA0 "悬空"，读到的值乱跳（看右上角）。手靠近都可能变。</span> : <>松开时芯片内部的上拉电阻（约 40k）把 PA0 拉到 1，按下时 SW1 把它接到 GND 变成 0。<b>按下 = 0</b> 和直觉相反，写代码时注意。{debounce ? ' 消抖后，抖动被忽略，只算一次按下。' : ' 下面那段是按下瞬间的"抖动"：机械触点会弹几下，程序可能以为你按了好几次。'}</>}
    >
      <Sheet w={520} h={320} title="按键输入" id="btn">
        <Ic x={30} y={40} w={130} h={100} refd="U1" val="STM32F103" pins={[{ n: '', no: 10, side: 'r', at: 70 }]} />
        <Note x={156} y={104} a="end" fs={10.5} c={S.ref}>PA0</Note>
        {pull === 'up' && (
          <g>
            <rect x="92" y="46" width="44" height="72" rx="4" fill="none" stroke={S.pin} strokeDasharray="3 3" />
            <Vcc x={114} y={64} n="VDD" />
            <R x={114} y={86} rot={90} L={22} />
            <W d="M114 108 V110 H160" />
            <Note x={38} y={128} fs={10} c={S.pin}>内部上拉约 40k</Note>
          </g>
        )}
        {pull === 'none' && <W d="M110 110 H160" dash="3 3" />}
        <W d="M184 110 H250 V120" hl={net} />
        <Btn x={250} y={150} rot={90} refd="SW1" val="按键" side={1} pressed={down} />
        <Gd x={250} y={180} />
        <Net x={196} y={110} n="KEY" hl={net} />
        <g transform="translate(390 40)">
          <rect width="96" height="56" rx="10" fill={pull === 'none' ? C.ctl : level ? C.ok : C.acc} />
          <T x={48} y={24} c="#fff" fs={11}>程序读到</T>
          <T x={48} y={46} c="#fff" fs={20} w={700}>{level}</T>
        </g>
        <g transform="translate(0 175)">
          <T x={20} y={20} a="start" c={C.ink2} fs={12}>按下那一瞬间，PA0 上的真实信号：</T>
          <path d={debounce ? clean : bounce} fill="none" stroke={debounce ? C.ok : C.ctl} strokeWidth="2.5" />
          {!debounce && <T x={150} y={128} a="start" c={C.ctl} fs={11}>↑ 抖了好几下（几毫秒）</T>}
        </g>
      </Sheet>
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
      <Sheet w={1000} h={300} title="双向电平转换" id="lvl">
        <Ic x={40} y={100} w={110} h={110} refd="U1" val="ESP32（3.3V）" pins={[{ n: 'SDA', side: 'r', at: 58 }]} />
        <Ic x={850} y={100} w={110} h={110} refd="U2" val="5V 模块" pins={[{ n: 'SDA', side: 'l', at: 58 }]} />
        {mos ? (
          <g>
            <W d="M174 158 H470" hl={danger ? C.bad : lowL ? C.dig : undefined} />
            <W d="M530 158 H826" hl={lowR ? C.dig : undefined} />
            <Vcc x={300} y={66} n="3V3" />
            <R x={300} y={96} rot={90} refd="R1" val="10k" side={-1} />
            <W d="M300 126 V158" hl={lowL ? C.dig : undefined} /><J x={300} y={158} hl={lowL ? C.dig : undefined} />
            <Vcc x={700} y={66} n="5V" />
            <R x={700} y={96} rot={90} refd="R2" val="10k" side={1} />
            <W d="M700 126 V158" hl={lowR ? C.dig : undefined} /><J x={700} y={158} hl={lowR ? C.dig : undefined} />
            <Mos x={500} y={150} rot={90} refd="Q1" val="BSS138" lx={540} ly={96} on={lowL || lowR} />
            <W d="M500 120 V100" /><Vcc x={500} y={100} n="3V3" />
            <Note x={470} y={182} a="middle" fs={10} c={S.pin}>S</Note>
            <Note x={530} y={182} a="middle" fs={10} c={S.pin}>D</Note>
            <Note x={512} y={116} fs={10} c={S.pin}>G</Note>
            <Net x={200} y={158} n="SDA_3V3" />
            <Net x={740} y={158} n="SDA_5V" />
          </g>
        ) : (
          <g>
            <W d="M174 158 H826" hl={danger ? C.bad : undefined} />
            <Net x={440} y={158} n="SDA" />
            <Note x={500} y={190} a="middle" fs={11.5} c={S.pin}>一根线直接连过去</Note>
          </g>
        )}
        <Probe x={230} y={158} v={`${vL}V`} c={danger ? C.bad : vL > 0 ? C.ok : C.dig} dx={-30} dy={52} />
        <Probe x={780} y={158} v={`${vR}V`} c={vR > 0 ? (danger ? C.bad : C.ok) : C.dig} dx={-30} dy={52} />
        {danger && <Mark x={190} y={110} />}
      </Sheet>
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
      <Sheet w={1000} h={390} title="低边开关驱动电机" id="mot">
        <Ic x={40} y={180} w={110} h={90} refd="U1" val="ESP32" pins={[{ n: 'GPIO', side: 'r', at: 45 }]} />
        <Motor x={600} y={150} refd="M1" val="直流电机" spin={on && !direct} />
        {direct ? (
          <>
            <W d="M174 225 H420 V60 H600 V116" hl={on ? C.bad : undefined} />
            <W d="M600 184 V300" /><Gd x={600} y={300} />
            {on && <Mark x={300} y={225} />}
          </>
        ) : (
          <>
            <Batt x={820} y={150} refd="B1" val="6V" />
            <W d="M820 120 V60 H600 V116" />
            <W d="M820 180 V200" /><Gd x={820} y={200} />
            <W d="M600 184 V234" hl={spike ? C.bad : undefined} />
            <Mos x={592} y={264} refd="Q1" val={`AO3400 · ${on ? '导通' : '断开'}`} lx={630} ly={268} on={on} />
            <W d="M600 294 V300" /><Gd x={600} y={300} />
            {diode && <>
              <W d="M600 96 H680 V124" /><J x={600} y={96} />
              <D x={680} y={150} rot={-90} kind="sk" refd="D1" val="续流二极管" side={1} />
              <W d="M680 176 V210 H600" /><J x={600} y={210} />
            </>}
            <W d="M174 225 H200 V264 H230" />
            <R x={260} y={264} refd="R1" val="100Ω" />
            <W d="M290 264 H562" hl={on ? C.acc : undefined} />
            <J x={480} y={264} />
            <W d="M480 264 V274" />
            <R x={480} y={300} rot={90} L={26} refd="R2" val="10k 下拉" side={-1} />
            <Gd x={480} y={326} />
            <Net x={330} y={264} n="GATE" />
            {on && <Flow d="M820 120 V60 H600 V294" color={C.ok} n={5} dur={1.2} />}
            {spike && <g className="blink"><path d="M620 205 l18 -22 l-6 16 l18 -10 l-14 26" fill={C.bad} /><T x={712} y={240} a="start" c={C.bad} w={700} fs={14}>几十伏尖峰！</T></g>}
          </>
        )}
      </Sheet>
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
  const [cb, setCb] = useState(100); // 线上电容 pF
  const any = Object.values(pulls).some(Boolean);
  const lvl = any ? '0' : hasR ? '1' : '?';
  const tr = 0.8473 * r * 1000 * cb * 1e-12 * 1e9; // ns：0.3VDD 升到 0.7VDD 的时间
  const rMin = (3.3 - 0.4) / 3; // kΩ：设备输出 0.4V 时至少能吸 3mA
  const rMax = (limit0) => limit0 / (0.8473 * cb * 1e-12 * 1e9) / 1000; // kΩ
  const tooSmall = r < rMin;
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
        <Range label="阻值" min={0.5} max={47} step={0.1} value={r} onChange={setR} fmt={(v) => `${v.toFixed(1)}kΩ`} />
        <Range label="线上电容" min={20} max={400} step={10} value={cb} onChange={setCb} fmt={(v) => `${v}pF`} />
        <Seg label="速度" value={speed} onChange={setSpeed} options={[[100, '100kHz'], [400, '400kHz']]} />
      </>}
      caption={hasR && tooSmall ? <span className="bad">电阻太小（{r.toFixed(1)}kΩ）：设备拉低时要吸收 (3.3 − 0.4)V ÷ R ≈ {(2.9 / r).toFixed(1)}mA，超过 I2C 规定的 3mA，可能拉不到 0.4V 以下，读成 1。下限约 {rMin.toFixed(1)}kΩ。</span> : !hasR ? <span className="bad">没有上拉电阻：I2C 的设备只会"往下拉"，不会"往上推"，线一直是不确定的 ?，屏幕点不亮。</span> : slow ? <span className="bad">电阻太大，线"爬"回高电平太慢：上升时间 ≈ 0.85 × R × C = {Math.round(tr)}ns，{speed}kHz 下最多 {limit}ns。按现在 {cb}pF 的线上电容，电阻最大约 {rMax(limit).toFixed(1)}kΩ。</span> : <>允许范围约 <b>{rMin.toFixed(1)}k～{rMax(limit).toFixed(1)}kΩ</b>（下限：设备最多吸 3mA；上限：上升时间 ≤ {limit}ns，按 {cb}pF 线上电容）。现在上升时间 {Math.round(tr)}ns。I2C 上每个设备都只会把线<b>拉到 0</b>，松手后靠上拉电阻把线拉回 1。所以<b>谁都能说话，也不会两个人"打架"短路</b>。点下面的设备试试拉低。常用 4.7kΩ；很多模块板上已经自带了。</>}
    >
      <Sheet w={1000} h={420} title="I2C 总线上拉" id="i2c">
        <W d="M100 110 H900" hl={lvl === '1' ? C.ok : lvl === '0' ? C.dig : C.ctl} />
        <Net x={104} y={110} n="SDA" />
        {hasR && <>
          <Vcc x={160} y={36} n="3V3" />
          <R x={160} y={66} rot={90} refd="R1" val={`${r.toFixed(1)}k`} side={1} />
          <W d="M160 96 V110" /><J x={160} y={110} />
        </>}
        {devs.map(([k2, name], i) => {
          const x = 330 + i * 220;
          const p = pulls[k2];
          return (
            <g key={k2} className={`hot ${p ? 'on' : ''}`} onClick={() => setPulls({ ...pulls, [k2]: !p })}>
              <rect className="ring" x={x - 86} y={124} width="172" height="170" rx="10" />
              <J x={x} y={110} />
              <W d={`M${x} 110 V146`} />
              <Ic x={x - 70} y={170} w={140} h={110} refd={`U${i + 1}`} val={name} pins={[{ n: '', side: 't', at: 70 }]} />
              <Note x={x + 6} y={184} fs={10} c={S.ref}>SDA</Note>
              <Mos x={x - 8} y={210} on={p} hl={p ? C.dig : undefined} />
              <path d={`M${x - 38} 210 H${x - 56}`} stroke={S.sym} strokeWidth="1.4" />
              <Note x={x - 58} y={204} a="end" fs={9.5} c={S.pin}>{p ? '1' : '0'}</Note>
              <Gd x={x} y={240} />
              <Note x={x + 64} y={274} a="end" fs={10.5} c={p ? C.dig : S.pin} w={700}>{p ? '正在拉低' : '松手'}</Note>
            </g>
          );
        })}
        <g transform="translate(910 88)"><rect width="70" height="44" rx="10" fill={lvl === '1' ? C.ok : lvl === '0' ? C.dig : C.ctl} /><T x={35} y={30} c="#fff" w={700} fs={20}>{lvl}</T></g>
        <g transform="translate(140 175) scale(0.85)" opacity={hasR ? 1 : 0}>
          <path d={d} fill="none" stroke={slow ? C.bad : C.acc} strokeWidth="3.5" />
        </g>
        <T x={20} y={330} a="start" fs={11.5} c={C.ink2}>线上的波形 →</T>
        <T x={20} y={350} a="start" fs={11}>电阻越大，上升沿越"圆"</T>
        <Note x={20} y={300} fs={10.5} c={S.pin}>每个设备的 SDA 脚里面是一个开漏 N 管：只能拉低</Note>
      </Sheet>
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
      <Sheet w={1000} h={290} title="保护电路" id="prt">
        {sc === 'esd' ? (
          <g>
            <Ic x={60} y={60} w={100} h={130} refd="J1" val="USB 接口" pins={[{ n: 'D+', side: 'r', at: 20 }, { n: 'GND', side: 'r', at: 110 }]} />
            <path d="M30 40 l14 14 l-8 2 l14 14" stroke={C.ctl} strokeWidth="3" fill="none" className="blink" />
            <Note x={20} y={30} fs={11.5} c={C.ctl} w={700}>手指 · 几千伏</Note>
          </g>
        ) : (
          <Batt x={120} y={140} rev={sc === 'rev'} refd="B1" val={sc === 'rev' ? '接反了' : '5V'} />
        )}
        {sc === 'esd' ? <W d="M184 170 H756" /> : <W d="M120 170 H756" />}
        {sc === 'rev' || sc === 'short' ? (
          prot ? <>
            <W d="M120 110 V80 H370" hl={boom ? C.bad : undefined} />
            {sc === 'rev' ? <D x={400} y={80} kind="sk" refd="D1" val="防反接二极管" L={30} />
              : <F x={400} y={80} refd="F1" val="自恢复保险丝" />}
            <W d="M430 80 H756" hl={C.ok} />
          </> : <W d="M120 110 V80 H756" hl={C.bad} />
        ) : (
          <>
            <W d="M184 80 H756" hl={boom ? C.bad : C.ok} />
            {prot && <>
              <J x={480} y={80} />
              <W d="M480 80 V99" />
              <D x={480} y={125} rot={90} kind="tvs" refd="D1" val="TVS 管" side={1} />
              <W d="M480 151 V170" /><J x={480} y={170} />
              <Flow d="M184 80 H480 V170" color={C.ctl} n={3} dur={0.9} r={4} />
            </>}
          </>
        )}
        {!prot && (
          <g opacity="0.55">
            <rect x="360" y="52" width={sc === 'esd' ? 160 : 80} height="56" rx="6" fill="none" stroke={S.pin} strokeDasharray="5 4" />
            <Note x={sc === 'esd' ? 440 : 400} y={128} a="middle" fs={11} c={S.pin}>{p.part}？（{p.partSub}）</Note>
          </g>
        )}
        {sc === 'short' && <><W d="M640 80 V170" hl={C.bad} dash="5 4" /><J x={640} y={80} /><J x={640} y={170} /><Note x={650} y={130} fs={12} c={C.bad} w={700}>短路</Note></>}
        {boom && <Flow d="M190 80 H756" color={C.bad} n={6} dur={0.7} r={5} />}
        <Ic x={780} y={50} w={170} h={140} refd="U1" val="" pins={[{ n: 'VIN', side: 'l', at: 30 }, { n: 'GND', side: 'l', at: 120 }]} />
        <Note x={865} y={112} a="middle" fs={15} w={700} c={S.ref}>你的板子</Note>
        <Note x={865} y={136} a="middle" fs={12.5} w={700} c={boom ? C.bad : C.ok}>{boom ? '坏了' : '安然无恙'}</Note>
        {boom && <g className="blink"><circle cx="930" cy="40" r="12" fill="#888" opacity=".6" /><circle cx="942" cy="26" r="9" fill="#999" opacity=".5" /></g>}
        <Mark x={865} y={228} ok={!boom} />
      </Sheet>
    </Fig>
  );
}

/* ========================================================= */
export default {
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
      { t: '为什么是 4.7kΩ', d: '有上下限：太小，设备拉低时要吸的电流超过 3mA，拉不到 0.4V 以下，下限约 1kΩ；太大，给线上电容充电太慢，上升时间超标（100kHz 最多 1000ns，400kHz 最多 300ns）。4.7k 在 100kHz 下很宽裕。' },
      { t: '上限怎么算', d: '上升时间 ≈ 0.85 × R × C线。线上电容 100pF 时，100kHz 的 R 最大约 12k，400kHz 最大约 3.5k。所以 400kHz 稳妥起见用 2.2k～3.3k，线长、设备多时电容更大，电阻要更小。' },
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
      { t: '防反接', d: '最简单是串一个肖特基二极管（如 SS34），代价是掉 0.3~0.5V。要省这点压降就用 P-MOS 方案。' },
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
