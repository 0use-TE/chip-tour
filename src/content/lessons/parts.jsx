import React, { useState } from 'react';
import { C, Fig, Seg, Toggle, Range, Box, Mark, T, Gnd, Flow, Meter } from '../../lessons/kit.jsx';

/* =========================================================
 * 电阻电容：看懂丝印和封装
 * ========================================================= */
const fmtVal = (v, unit) => {
  const pre = unit === 'Ω' ? [[1e6, 'M'], [1e3, 'k'], [1, '']] : [[1e6, 'µ'], [1e3, 'n'], [1, 'p']];
  for (const [k, p] of pre) if (v >= k) return `${+(v / k).toFixed(2)}${p}${unit}`;
  return `${v}${unit}`;
};
const decode = (code) => {
  if (code.includes('R')) return parseFloat(code.replace('R', '.'));
  const d = code.length === 4 ? 3 : 2;
  return parseInt(code.slice(0, d), 10) * 10 ** parseInt(code.slice(d), 10);
};
const PKGS = [['0402', 1.0, 0.5, '1/16W', '手焊很难，需要镊子和放大镜'], ['0603', 1.6, 0.8, '1/10W', '最常用，手焊练练就行'], ['0805', 2.0, 1.25, '1/8W', '新手最友好'], ['1206', 3.2, 1.6, '1/4W', '大，好焊，功率大一些']];

function PassiveFig() {
  const [kind, setKind] = useState('r');
  const [code, setCode] = useState('103');
  const [pkg, setPkg] = useState('0603');
  const codes = kind === 'r' ? ['4R7', '100', '221', '102', '472', '103', '1002', '104'] : ['220', '101', '102', '103', '104', '105', '106'];
  const c = codes.includes(code) ? code : codes[kind === 'r' ? 5 : 4];
  const v = decode(c);
  const P = PKGS.find((p) => p[0] === pkg);
  const explain = c.includes('R')
    ? `R 当小数点：${c} = ${c.replace('R', '.')}Ω`
    : c.length === 4
      ? `前三位 ${c.slice(0, 3)}，后面跟 ${c[3]} 个 0 → ${v}Ω`
      : `前两位 ${c.slice(0, 2)}，后面跟 ${c[2]} 个 0 → ${v}${kind === 'r' ? 'Ω' : 'pF'}`;
  return (
    <Fig
      controls={<>
        <Seg label="元件" value={kind} onChange={setKind} options={[['r', '电阻'], ['c', '电容']]} />
        <Seg label="丝印 / 型号里的数字" value={c} onChange={setCode} options={codes.map((x) => [x, x])} />
        <Seg label="封装" value={pkg} onChange={setPkg} options={PKGS.map(([p]) => [p, p])} />
      </>}
      caption={<>{explain} = <b>{fmtVal(v, kind === 'r' ? 'Ω' : 'F')}</b>。{kind === 'c' ? '电容的单位是 pF，104 = 100nF = 0.1µF，就是到处都有的那颗去耦电容。贴片电容身上一般没有字，靠料盘标签认。' : '贴片电阻身上一般印着这个数字。'}
        {' '}{pkg} 封装：{P[1]}×{P[2]}mm，{kind === 'r' ? `功率约 ${P[3]}，` : ''}{P[4]}。</>}
    >
      <svg viewBox="0 0 1000 300">
        <g transform="translate(50 40)">
          <rect x="0" y="0" width="360" height="220" rx="14" fill={C.paper} stroke={C.rule} />
          <T x={180} y={30} c={C.ink2} fs={12.5}>放大看</T>
          <rect x="70" y="80" width="220" height="90" rx="6" fill={kind === 'r' ? '#1f1d1a' : '#c9a77a'} />
          <rect x="70" y="80" width="40" height="90" rx="4" fill="#d6d6d6" />
          <rect x="250" y="80" width="40" height="90" rx="4" fill="#d6d6d6" />
          {kind === 'r' && <T x={180} y={136} c="#f2efe6" fs={30} mono w={700}>{c}</T>}
          {kind === 'c' && <T x={180} y={134} c="#6d5434" fs={13}>（身上没有字）</T>}
          <T x={180} y={205} c={C.acc} fs={18} w={700}>{fmtVal(v, kind === 'r' ? 'Ω' : 'F')}</T>
        </g>
        <g transform="translate(450 40)">
          <rect x="0" y="0" width="500" height="220" rx="14" fill={C.paper} stroke={C.rule} />
          <T x={250} y={30} c={C.ink2} fs={12.5}>真实大小对比（虚线格 = 1mm）</T>
          {Array.from({ length: 10 }, (_, i) => <line key={`v${i}`} x1={25 + i * 50} x2={25 + i * 50} y1={50} y2={175} stroke={C.rule} strokeDasharray="2 3" />)}
          {Array.from({ length: 3 }, (_, i) => <line key={`h${i}`} x1={25} x2={475} y1={62 + i * 50} y2={62 + i * 50} stroke={C.rule} strokeDasharray="2 3" />)}
          {(() => {
            let x = 35;
            return PKGS.map(([p, w, h]) => {
              const x0 = x; x += w * 50 + 22;
              return (
                <g key={p} opacity={p === pkg ? 1 : 0.4}>
                  <rect x={x0} y={112 - (h * 50) / 2} width={w * 50} height={h * 50} rx="3" fill={kind === 'r' ? '#1f1d1a' : '#c9a77a'} stroke={p === pkg ? C.acc : 'none'} strokeWidth="3" />
                  <T x={x0 + (w * 50) / 2} y={200} fs={12} c={p === pkg ? C.acc : C.mute} w={700}>{p}</T>
                </g>
              );
            });
          })()}
        </g>
      </svg>
    </Fig>
  );
}

/* =========================================================
 * 二极管、三极管、MOS 管
 * ========================================================= */
const SEMIS = [
  { id: '1n4148', n: '1N4148', k: 'diode', t: '小信号二极管', d: '反应快、电流小（几百 mA 以内）。用在信号钳位、按键矩阵防串扰。', on: '正向', off: '反向' },
  { id: 'ss34', n: 'SS34', k: 'diode', t: '肖特基二极管', d: '压降小（3A 时最大 0.5V）、电流 3A、耐压 40V。用在降压电路续流、电源防反接、两路电源"或"在一起。', on: '正向', off: '反向' },
  { id: 'tvs', n: 'SMBJ / ESD 管', k: 'tvs', t: 'TVS 保护管', d: '平时不导通；电压超过阈值（静电、浪涌）瞬间导通，把能量泄放到地。放在接口入口处。', on: '来了浪涌', off: '正常' },
  { id: 's8050', n: 'S8050 / MMBT3904', k: 'npn', t: 'NPN 三极管', d: '基极给一点电流，集电极就能流过大得多的电流。用来驱动 LED、蜂鸣器、小继电器，基极记得串电阻。', on: '基极高', off: '基极低' },
  { id: 'ao3400', n: 'AO3400', k: 'nmos', t: 'N 沟道 MOS 管', d: '栅极电压够高就导通，几乎不要电流。3.3V 能直接驱动的"逻辑电平"MOS，常用来开关电机、灯带的负极（低边开关）。', on: '栅极高', off: '栅极低' },
  { id: 'ao3401', n: 'AO3401', k: 'pmos', t: 'P 沟道 MOS 管', d: '栅极比源极低就导通。常放在电源正极做"高边开关"，或者做防反接。', on: '栅极拉低', off: '栅极 = 电源' },
];
function SemiSym({ k, on }) {
  const col = on ? C.acc : C.ink;
  const s = { stroke: col, strokeWidth: 2.4, fill: 'none' };
  if (k === 'diode' || k === 'tvs') {
    return (
      <g>
        <path d="M0 0 H70" {...s} />
        <path d="M70 -22 L110 0 L70 22 Z" fill={col} />
        {k === 'tvs' && <path d="M150 -22 L110 0 L150 22 Z" fill={col} />}
        <path d={k === 'tvs' ? 'M110 -24 V24 M110 -24 h-8 M110 24 h8' : 'M110 -24 V24'} {...s} />
        <path d={`M${k === 'tvs' ? 150 : 110} 0 H200`} {...s} />
      </g>
    );
  }
  if (k === 'npn') {
    return (
      <g>
        <path d="M-10 0 H60 M60 -30 V30 M60 -12 L110 -45 V-70 M60 12 L110 45 V70" {...s} />
        <path d="M96 30 L110 45 L90 44 Z" fill={col} />
        <circle cx="80" cy="0" r="58" {...s} strokeWidth="1.5" />
      </g>
    );
  }
  return (
    <g>
      <path d="M-10 0 H50 M50 -30 V30" {...s} />
      <path d="M64 -34 V-14 M64 -10 V10 M64 14 V34" {...s} strokeWidth="3.2" />
      <path d="M64 -24 H110 V-70 M64 24 H110 V70 M64 0 H110 V24" {...s} />
      {k === 'nmos' ? <path d="M70 0 L86 -8 V8 Z" fill={col} /> : <path d="M104 0 L88 -8 V8 Z" fill={col} />}
      <circle cx="80" cy="0" r="58" {...s} strokeWidth="1.5" />
    </g>
  );
}
function SemiFig() {
  const [id, setId] = useState('ao3400');
  const [on, setOn] = useState(true);
  const p = SEMIS.find((x) => x.id === id);
  const two = p.k === 'diode' || p.k === 'tvs';
  return (
    <Fig
      controls={<>
        <Seg label="元件" value={id} onChange={setId} options={SEMIS.map((x) => [x.id, x.t])} />
        <Seg label="状态" value={on} onChange={setOn} options={[[true, p.on], [false, p.off]]} />
      </>}
      caption={<><b>{p.n}</b>（{p.t}）：{p.d}</>}
    >
      <svg viewBox="0 0 1000 260">
        <g transform={two ? 'translate(330 130)' : 'translate(400 130)'}>
          <SemiSym k={p.k} on={on} />
          {two && on && <Flow d={p.k === 'tvs' ? 'M0 0 H200' : 'M0 0 H200'} n={4} dur={1.2} />}
          {two && !on && <T x={100} y={60} c={C.mute} fs={13}>{p.k === 'tvs' ? '不导通，不影响电路' : '截止，电流过不去'}</T>}
          {!two && on && <Flow d="M110 -70 V-24 H70 V24 H110 V70" n={4} dur={1.4} />}
          {!two && <>
            <T x={-20} y={-10} a="end" c={on ? C.acc : C.mute} fs={13} w={600}>{p.k === 'npn' ? '基极 B' : '栅极 G'}</T>
            <T x={120} y={-62} a="start" fs={12} c={C.ink2}>{p.k === 'npn' ? '集电极 C' : p.k === 'nmos' ? '漏极 D（接负载）' : '源极 S（接电源）'}</T>
            <T x={120} y={68} a="start" fs={12} c={C.ink2}>{p.k === 'npn' ? '发射极 E（接地）' : p.k === 'nmos' ? '源极 S（接地）' : '漏极 D（接负载）'}</T>
            <T x={250} y={4} a="start" c={on ? C.ok : C.mute} fs={15} w={700}>{on ? '导通：负载工作' : '关断：负载不工作'}</T>
          </>}
        </g>
        <T x={500} y={248} c={C.mute} fs={12}>图中蓝色的点 = 电流</T>
      </svg>
    </Fig>
  );
}

/* =========================================================
 * 传感器：怎么接
 * ========================================================= */
const SENSORS = [
  { id: 'aht20', n: 'AHT20', what: '温湿度', bus: 'i2c', addr: '0x38', v: '2.0~5.5V', d: '便宜、精度够用，替代 DHT11 的首选。SHT30/SHT40 更准，接法一样。' },
  { id: 'dht11', n: 'DHT11', what: '温湿度', bus: 'one', v: '3.3~5V', d: '老牌入门款，精度差（±2℃ 左右）、两次读取要隔 2 秒以上，自己的单线时序，对时间要求严。' },
  { id: 'ds18b20', n: 'DS18B20', what: '温度（防水探头）', bus: 'one', v: '3.0~5.5V', d: '1-Wire 总线，一根线可以挂多个（各有唯一 ID）。数据线要 4.7kΩ 上拉。' },
  { id: 'mpu6050', n: 'MPU6050', what: '加速度 + 陀螺仪', bus: 'i2c', addr: '0x68', v: '模块 3.3~5V', d: '做平衡车、姿态检测。原始数据有噪声和漂移，要滤波（互补滤波 / 卡尔曼）。' },
  { id: 'bh1750', n: 'BH1750', what: '光照强度', bus: 'i2c', addr: '0x23', v: '模块 3.3~5V', d: '直接输出 lux，不用自己换算。' },
  { id: 'vl53l0x', n: 'VL53L0X', what: '激光测距（约 2 米内）', bus: 'i2c', addr: '0x29', v: '模块 3.3~5V', d: 'ToF 测距，比超声波小、快，不怕软的表面；强光下会变差。' },
  { id: 'hcsr04', n: 'HC-SR04', what: '超声波测距', bus: 'sr04', v: '5V', d: 'Trig 给 10µs 脉冲，量 Echo 高电平的时间。Echo 是 5V，接 3.3V 芯片要分压。' },
  { id: 'ntc', n: 'NTC 10K', what: '温度（热敏电阻）', bus: 'adc', v: '—', d: '最便宜。和一个 10kΩ 电阻分压接 ADC，再用 B 值公式或查表换算温度。' },
];
function SensorFig() {
  const [id, setId] = useState('aht20');
  const s = SENSORS.find((x) => x.id === id);
  const wire = (y, lbl, col = C.ink) => (
    <g>
      <path d={`M300 ${y} H640`} stroke={col} strokeWidth="2.4" />
      <T x={470} y={y - 7} c={col} fs={12} w={600}>{lbl}</T>
    </g>
  );
  const pull = (x, y, v = '4.7kΩ') => (
    <g>
      <path d={`M${x} ${y} V${y - 26}`} stroke={C.ink} strokeWidth="1.6" />
      <rect x={x - 6} y={y - 62} width="12" height="36" rx="2" fill={C.paper} stroke={C.acc} strokeWidth="1.8" />
      <path d={`M${x} ${y - 62} V${y - 78}`} stroke={C.ink} strokeWidth="1.6" />
      <T x={x + 12} y={y - 40} a="start" fs={11} mono c={C.acc}>{v}</T>
    </g>
  );
  let body;
  if (s.bus === 'i2c') {
    body = <>{wire(150, 'SDA', C.acc)}{wire(200, 'SCL', C.ctl)}<path d="M380 72 H500" stroke={C.ink} strokeWidth="1.6" /><T x={360} y={76} a="end" fs={11}>3.3V</T>{pull(400, 150)}
      <path d="M480 200 V158 a8 8 0 0 0 0 -16 V128 M480 92 V72" stroke={C.ink} strokeWidth="1.6" fill="none" />
      <rect x="474" y="92" width="12" height="36" rx="2" fill={C.paper} stroke={C.acc} strokeWidth="1.8" />
      <T x={492} y={114} a="start" fs={11} mono c={C.acc}>4.7kΩ</T></>;
  } else if (s.bus === 'one') {
    body = <>{wire(170, id === 'dht11' ? 'DATA（单线）' : 'DQ（1-Wire）', C.acc)}<path d="M380 92 H440" stroke={C.ink} strokeWidth="1.6" /><T x={410} y={84} fs={11}>3.3V</T>{pull(410, 170, id === 'dht11' ? '4.7~10kΩ' : '4.7kΩ')}</>;
  } else if (s.bus === 'sr04') {
    body = (
      <>
        {wire(140, 'Trig（3.3V 能驱动）', C.ctl)}
        <path d="M640 200 H520" stroke={C.bad} strokeWidth="2.4" />
        <rect x="490" y="194" width="30" height="12" rx="2" fill={C.paper} stroke={C.acc} strokeWidth="1.8" />
        <T x={505} y={186} fs={11} mono c={C.acc}>1kΩ</T>
        <path d="M490 200 H300" stroke={C.acc} strokeWidth="2.4" />
        <path d="M420 200 V214" stroke={C.ink} strokeWidth="1.6" />
        <rect x="414" y="214" width="12" height="30" rx="2" fill={C.paper} stroke={C.acc} strokeWidth="1.8" />
        <T x={432} y={234} a="start" fs={11} mono c={C.acc}>2kΩ</T>
        <path d="M420 244 V252" stroke={C.ink} strokeWidth="1.6" /><Gnd x={420} y={252} />
        <T x={560} y={190} c={C.bad} fs={11.5} w={600}>Echo 5V</T>
        <T x={340} y={190} c={C.acc} fs={11.5} w={600}>≈3.3V</T>
      </>
    );
  } else {
    body = (
      <>
        <path d="M680 110 H720 V130" stroke={C.ink} strokeWidth="1.6" fill="none" />
        <T x={700} y={102} fs={11}>3.3V</T>
        <rect x="714" y="130" width="12" height="36" rx="2" fill={C.paper} stroke={C.ink} strokeWidth="1.8" />
        <T x={734} y={152} a="start" fs={11} mono>10kΩ</T>
        <circle cx="720" cy="180" r="4" fill={C.acc} />
        <path d="M720 166 V194" stroke={C.ink} strokeWidth="1.6" />
        <path d="M720 180 H300" stroke={C.acc} strokeWidth="2.4" />
        <T x={470} y={172} c={C.acc} fs={12} w={600}>分压点 → ADC 引脚</T>
        <T x={760} y={228} a="start" fs={11.5} c={C.ink2}>↑ NTC 在这里（温度变，电阻变）</T>
      </>
    );
  }
  return (
    <Fig
      controls={<Seg label="传感器" value={id} onChange={setId} options={SENSORS.map((x) => [x.id, x.n])} />}
      caption={<><b>{s.n}</b> · 测{s.what} · 供电 {s.v}{s.addr ? ` · I2C 地址 ${s.addr}` : ''}。{s.d}</>}
    >
      <svg viewBox="0 0 1000 280">
        <Box x={100} y={60} w={200} h={180} label="单片机" sub="3.3V" dark />
        {s.bus !== 'adc'
          ? <Box x={640} y={60} w={240} h={180} label={s.n} sub={s.what} />
          : <g><rect x="700" y="194" width="40" height="50" rx="8" fill={C.paper} stroke={C.ink} strokeWidth="1.5" /><T x={720} y={224} fs={11} w={700} c={C.ink}>NTC</T><path d="M720 244 V256" stroke={C.ink} strokeWidth="1.6" /><Gnd x={720} y={256} /></g>}
        {body}
        <T x={500} y={30} c={C.mute} fs={12}>{s.bus === 'i2c' ? 'I2C：两根线 + 供电和地；模块上多半已经有上拉电阻' : s.bus === 'one' ? '单线：一根数据线 + 上拉电阻' : s.bus === 'sr04' ? '两根普通 IO：一根发脉冲，一根量时间' : '模拟量：电阻分压，读 ADC'}</T>
        <T x={500} y={272} c={C.mute} fs={11.5}>图里省略了 VCC 和 GND 两根线，别忘了接</T>
      </svg>
    </Fig>
  );
}

/* =========================================================
 * 电机
 * ========================================================= */
function MotorFig() {
  const [m, setM] = useState('dc');
  const [in1, setIn1] = useState(true);
  const [in2, setIn2] = useState(false);
  const [duty, setDuty] = useState(70);
  const [pw, setPw] = useState(1.5);
  const [step, setStep] = useState(0);
  const dir = in1 && !in2 ? 1 : !in1 && in2 ? -1 : 0;
  const ang = ((pw - 0.5) / 2) * 180 - 90;

  let controls; let cap; let art;
  if (m === 'dc') {
    controls = <><Toggle on={in1} onChange={setIn1}>IN1</Toggle><Toggle on={in2} onChange={setIn2}>IN2</Toggle><Range label="PWM 占空比" value={duty} onChange={setDuty} min={0} max={100} step={5} fmt={(v) => `${v}%`} /></>;
    cap = dir
      ? <>IN1={+in1}、IN2={+in2}：H 桥的<b>一对对角开关</b>导通，电流从左往右{dir > 0 ? '' : '（反过来）'}流过电机，{dir > 0 ? '正转' : '反转'}。用 PWM 控制速度，现在 {duty}%。</>
      : in1 ? <>IN1、IN2 都是 1：电机两端被短接，<b>刹车</b>，很快停住。</> : <>都是 0：开关全断开，电机<b>滑行</b>慢慢停。</>;
    const k = (a) => (a ? C.acc : C.rule);
    const sw = [[!!(in1 && !in2), 300, 70], [!!(!in1 && in2), 600, 70], [!!(!in1 && in2), 300, 200], [!!(in1 && !in2), 600, 200]];
    art = (
      <g>
        <path d="M300 40 H600 M300 230 H600" stroke={C.ink} strokeWidth="2" />
        <T x={450} y={30} fs={12}>电机电源（如 12V）</T>
        <T x={450} y={252} fs={12}>GND</T>
        {sw.map(([a, x, y], i) => (
          <g key={i}>
            <path d={`M${x} ${y - 30} V${y - 12} M${x} ${y + 12} V${y + 30}`} stroke={C.ink} strokeWidth="2" />
            <rect x={x - 22} y={y - 12} width="44" height="24" rx="6" fill={a ? C.acc : C.paper} stroke={k(a)} strokeWidth="2" />
            <T x={x} y={y + 5} fs={11} c={a ? '#fff' : C.mute} w={600}>{a ? '通' : '断'}</T>
          </g>
        ))}
        <path d="M300 100 V170 M600 100 V170 M300 135 H402 M498 135 H600" stroke={C.ink} strokeWidth="2" />
        <circle cx="450" cy="135" r="48" fill={C.paper} stroke={C.ink} strokeWidth="2" />
        <g>
          <path d="M450 135 L450 95" stroke={C.cu} strokeWidth="5" strokeLinecap="round" />
          <circle cx="450" cy="135" r="7" fill={C.cu} />
          {dir !== 0 && duty > 0 && <animateTransform attributeName="transform" type="rotate" from={`0 450 135`} to={`${dir * 360} 450 135`} dur={`${(100 / duty) * 0.6}s`} repeatCount="indefinite" />}
        </g>
        <T x={450} y={200} fs={12} c={C.ink2}>电机</T>
        {dir > 0 && <Flow d="M300 40 V135 H600 V230" n={4} dur={1.4} />}
        {dir < 0 && <Flow d="M600 40 V135 H300 V230" n={4} dur={1.4} />}
      </g>
    );
  } else if (m === 'servo') {
    controls = <Range label="脉冲宽度" value={pw} onChange={setPw} min={0.5} max={2.5} step={0.1} fmt={(v) => `${v.toFixed(1)}ms`} />;
    cap = <>舵机每 20ms 收一个脉冲，<b>脉冲有多宽，就转到多少度</b>：常见 0.5ms ≈ 0°、1.5ms ≈ 90°、2.5ms ≈ 180°（不同舵机略有差别）。现在 {pw.toFixed(1)}ms ≈ {Math.round(ang + 90)}°。</>;
    const x0 = 120, k = 18; // 1ms = 18px
    art = (
      <g>
        <path d={`M${x0} 180 H${x0 + 20} V120 H${x0 + 20 + pw * k} V180 H${x0 + 20 + 20 * k} V120 H${x0 + 20 + 20 * k + pw * k} V180 H${x0 + 20 + 20 * k + 60}`} fill="none" stroke={C.acc} strokeWidth="2.6" />
        <T x={x0 + 20 + (pw * k) / 2} y={108} c={C.acc} fs={12} w={700}>{pw.toFixed(1)}ms</T>
        <path d={`M${x0 + 20} 200 H${x0 + 20 + 20 * k}`} stroke={C.mute} strokeWidth="1.2" markerEnd="" />
        <T x={x0 + 20 + 10 * k} y={218} fs={12}>周期 20ms（50Hz）</T>
        <g transform="translate(790 150)">
          <rect x="-70" y="-50" width="140" height="100" rx="12" fill={C.dark} />
          <g transform={`rotate(${ang})`} style={{ transition: 'transform .3s' }}>
            <path d="M0 0 L0 -90" stroke={C.paper} strokeWidth="16" strokeLinecap="round" />
            <path d="M0 0 L0 -90" stroke={C.ink} strokeWidth="2" strokeLinecap="round" />
          </g>
          <circle r="12" fill={C.paper} stroke={C.ink} strokeWidth="2" />
          <T x={0} y={74} fs={12} c={C.ink2}>{Math.round(ang + 90)}°</T>
        </g>
      </g>
    );
  } else {
    controls = <><button type="button" className="pill small" onClick={() => setStep(step + 1)}>走一步 ▶</button><button type="button" className="pill small" onClick={() => setStep(step - 1)}>◀ 退一步</button></>;
    const ph = ((step % 4) + 4) % 4;
    const coils = [['A+', 0], ['B+', 90], ['A−', 180], ['B−', 270]];
    cap = <>步进电机按顺序给线圈通电，转子就被一格一格"吸"着走。常见的 1.8°/步，200 步一圈；已经走了 {step} 步 = {(step * 1.8).toFixed(1)}°（图里为了看清，一步画成 90°）。实际用 A4988、TMC2209 这类驱动芯片，单片机只给 STEP（脉冲）和 DIR（方向）两根线。</>;
    art = (
      <g transform="translate(450 135)">
        {coils.map(([n, a], i) => {
          const live = i === ph;
          const r = (a - 90) * Math.PI / 180;
          return (
            <g key={n}>
              <rect x={Math.cos(r) * 90 - 22} y={Math.sin(r) * 90 - 22} width="44" height="44" rx="8" fill={live ? C.acc : C.paper} stroke={C.ink} strokeWidth="1.6" />
              <T x={Math.cos(r) * 90} y={Math.sin(r) * 90 + 5} fs={12} w={700} c={live ? '#fff' : C.ink}>{n}</T>
            </g>
          );
        })}
        <g transform={`rotate(${ph * 90})`} style={{ transition: 'transform .3s' }}>
          <path d="M0 0 L0 -55" stroke={C.cu} strokeWidth="10" strokeLinecap="round" />
        </g>
        <circle r="10" fill={C.cu} />
      </g>
    );
  }
  return (
    <Fig
      controls={<><Seg label="电机" value={m} onChange={setM} options={[['dc', '直流电机 + H 桥'], ['servo', '舵机'], ['step', '步进电机']]} />{controls}</>}
      caption={cap}
    >
      <svg viewBox="0 0 1000 270">{art}</svg>
    </Fig>
  );
}

/* =========================================================
 * 屏幕
 * ========================================================= */
const SCREENS = [
  ['oled', '0.96" OLED', 128, 64, 1, 'I2C / SPI', 'SSD1306', '黑底白字，省电，看得清；I2C 刷整屏偏慢'],
  ['st7789', '1.54" 彩屏', 240, 240, 16, 'SPI', 'ST7789', '彩色、便宜，适合显示图标和简单界面'],
  ['ili9341', '2.8" 彩屏', 320, 240, 16, 'SPI / 并口', 'ILI9341', '常带触摸，做小界面很合适，要求 SPI 跑得快'],
  ['seg', '4 位数码管', 0, 0, 0, '两根线', 'TM1637', '只显示数字，几乎不占内存，最省事'],
];
const MCUS = [['py32', 'PY32F002', 3], ['stm32', 'STM32F103C8', 20], ['esp32', 'ESP32', 300]];
function DisplayFig() {
  const [sid, setSid] = useState('st7789');
  const [mid, setMid] = useState('stm32');
  const s = SCREENS.find((x) => x[0] === sid);
  const mc = MCUS.find((x) => x[0] === mid);
  const fb = s[0] === 'seg' ? 0.004 : (s[2] * s[3] * s[4]) / 8 / 1024;
  const fit = fb <= mc[2] * 0.6;
  return (
    <Fig
      controls={<>
        <Seg label="屏幕" value={sid} onChange={setSid} options={SCREENS.map((x) => [x[0], x[1]])} />
        <Seg label="芯片" value={mid} onChange={setMid} options={MCUS.map((x) => [x[0], x[1]])} />
      </>}
      caption={<><b>{s[1]}</b>（驱动芯片 {s[6]}，接口 {s[5]}）：{s[7]}。
        {s[0] === 'seg' ? '' : <>整屏缓冲要 {s[2]}×{s[3]}×{s[4]}位 ÷ 8 ≈ <b>{fb.toFixed(1)}KB</b>，</>}
        {fit ? `${mc[1]} 的 ${mc[2]}KB 内存放得下。` : <span className="bad">{mc[1]} 只有 {mc[2]}KB 内存，放不下整屏</span>}
        {!fit && '：只能一块一块地画（LVGL 等图形库支持"部分缓冲"），或者换内存大的芯片。'}</>}
    >
      <svg viewBox="0 0 1000 260">
        <g transform="translate(60 30)">
          {s[0] === 'seg'
            ? <g><rect x="0" y="40" width="320" height="120" rx="10" fill="#1a1a1a" />{[0, 1, 2, 3].map((i) => <T key={i} x={50 + i * 74} y={124} c="#ff4d3a" fs={72} mono w={700}>{'12:34'.replace(':', '')[i]}</T>)}</g>
            : <g>
              <rect x="0" y="0" width={Math.min(360, s[2] * 1.1)} height={Math.min(200, s[3] * 0.82)} rx="8" fill={s[0] === 'oled' ? '#0d0d0d' : '#1d3b5c'} stroke={C.ink} strokeWidth="2" />
              <T x={Math.min(360, s[2] * 1.1) / 2} y={Math.min(200, s[3] * 0.82) / 2 + 6} c={s[0] === 'oled' ? '#8fd3ff' : '#ffd27a'} fs={16} w={700}>{s[2]} × {s[3]}</T>
            </g>}
        </g>
        <Meter x={500} y={90} w={360} value={+fb.toFixed(1)} max={Math.max(mc[2], fb) * 1.1} warn={mc[2] * 0.6} label={`整屏缓冲 vs ${mc[1]} 内存（虚线 = 60%）`} unit="KB" />
        <T x={500} y={160} a="start" c={C.ink2} fs={13}>{mc[1]} 内存：约 {mc[2]}KB{mc[0] === 'esp32' ? '（可用部分）' : ''}</T>
        <T x={500} y={190} a="start" c={C.ink2} fs={13}>接口：{s[5]}</T>
      </svg>
    </Fig>
  );
}

/* =========================================================
 * 存储
 * ========================================================= */
function StoreFig() {
  const [kind, setKind] = useState('flash');
  const init = () => ['3C', 'FF', 'FF', 'A1', 'FF', 'FF', '07', 'FF'];
  const [cells, setCells] = useState(init);
  const [msg, setMsg] = useState('');
  const [erases, setErases] = useState(0);
  const flash = kind === 'flash';
  const write = (i, v) => {
    if (flash && cells[i] !== 'FF') { setMsg(`第 ${i} 格已经有数据（${cells[i]}），Flash 不能直接改写：要先把整个扇区擦成 FF。`); return; }
    const c = [...cells]; c[i] = v; setCells(c);
    setMsg(flash ? `写入成功：第 ${i} 格原来是 FF，可以直接写。` : `EEPROM 可以按字节直接改写：第 ${i} 格 → ${v}。`);
  };
  const erase = () => { setCells(Array(8).fill('FF')); setErases(erases + 1); setMsg('整个扇区被擦成 FF，原来其他格子的数据也没了！所以要先把要保留的数据读出来，擦完再写回去。'); };
  return (
    <Fig
      controls={<>
        <Seg label="存储" value={kind} onChange={(k) => { setKind(k); setCells(init()); setMsg(''); setErases(0); }} options={[['flash', 'Flash（W25Q / 芯片内部）'], ['eeprom', 'EEPROM（24C02）']]} />
        <button type="button" className="pill small" onClick={() => write(4, '5A')}>第 4 格写 5A</button>
        <button type="button" className="pill small" onClick={() => write(0, '7E')}>把第 0 格改成 7E</button>
        {flash && <button type="button" className="pill small" onClick={erase}>擦除整个扇区</button>}
        <button type="button" className="pill small" onClick={() => { setCells(init()); setMsg(''); setErases(0); }}>重来</button>
      </>}
      caption={msg || (flash
        ? <>Flash 只能把 1 变成 0；要写新数据，得先<b>按扇区（常见 4KB）整块擦除</b>成 FF。擦写次数也有限（常见约 10 万次）。适合存大量数据：字库、图片、日志。</>
        : <>EEPROM 可以按字节随便改，擦写次数更多（常见 100 万次以上，ST 的 M24C02 标的是 400 万次），但容量小（24C02 只有 256 字节），适合存配置参数。</>)}
    >
      <svg viewBox="0 0 1000 200">
        <T x={40} y={36} a="start" c={C.ink} w={600} fs={13}>{flash ? '一个扇区（示意 8 格，实际 4096 字节）' : 'EEPROM（示意 8 个字节）'}</T>
        {flash && <rect x="34" y="52" width={8 * 108 + 10} height="96" rx="12" fill="none" stroke={C.ctl} strokeWidth="2" strokeDasharray="6 4" />}
        {cells.map((v, i) => (
          <g key={i}>
            <rect x={40 + i * 108} y="58" width="98" height="84" rx="10" fill={v === 'FF' ? C.paper : C.acc} stroke={C.ink} strokeWidth="1.4" style={{ transition: 'fill .3s' }} />
            <T x={89 + i * 108} y={108} mono fs={22} w={700} c={v === 'FF' ? C.mute : '#fff'}>{v}</T>
            <T x={89 + i * 108} y={164} fs={11}>第 {i} 格</T>
          </g>
        ))}
        {flash && <T x={960} y={190} a="end" fs={12} c={C.ink2}>已擦除 {erases} 次</T>}
      </svg>
    </Fig>
  );
}

/* ========================================================= */
export default {
  '/parts/passive': {
    no: '电阻电容', kicker: '器件', title: '电阻、电容、电感：看懂数字和封装', Fig: PassiveFig,
    one: '板子上数量最多的就是电阻电容。会读它们身上的三位数，知道 0603、0805 有多大，画板和买料时就不会选错。',
    points: [
      { t: '三位数读法', d: '前两位是数字，第三位是后面跟几个 0。电阻单位 Ω（103 = 10kΩ），电容单位 pF（104 = 100nF）。' },
      { t: '电阻看精度和功率', d: '普通用 5%，反馈、分压采样用 1%。功率跟封装有关，0603 约 1/10W，大电流采样用大封装或专用电阻。' },
      { t: '电容看耐压和材质', d: '陶瓷电容选 X5R / X7R，耐压比实际电压高一倍左右；大容量储能用电解或钽电容，注意正负极。' },
      { t: '电感看两个电流', d: '饱和电流（超过它电感量骤降）和温升电流（超过它发热）。电源电路里两个都要够。' },
    ],
    pits: [
      { bad: '画板选了 0402，到手焊不上', good: '自己焊优先 0805 / 0603；交给工厂贴片再用小封装' },
      { bad: '10µF 的陶瓷电容加了 5V，实际只剩 4µF', good: '陶瓷电容的直流偏压效应很明显，看厂家的曲线，或选更大封装、更高耐压' },
      { bad: '电解电容装反了', good: '电解和钽电容有极性，装反会鼓包甚至炸，丝印上标清楚正负' },
    ],
    ai: '我在整理一块板子的 BOM：[贴上元件清单]。\n请帮我检查：1）每个电阻的功率是否够（按实际电流估算）；2）电容耐压和材质是否合适；\n3）哪些可以合并成同一个料号减少种类；4）适合手工焊接的封装建议。',
    quiz: [
      { q: '电阻上印着 472，阻值是？', a: ['472Ω', '4.7kΩ', '47kΩ', '4.72Ω'], ok: 1, why: '47 后面跟 2 个 0 = 4700Ω = 4.7kΩ。' },
      { q: '电容 104 是多少？', a: ['104pF', '10nF', '100nF（0.1µF）', '1µF'], ok: 2, why: '10 后面跟 4 个 0 = 100000pF = 100nF。' },
    ],
  },
  '/parts/semis': {
    no: '管子', kicker: '器件', title: '二极管、三极管、MOS 管：认识常用的几颗', Fig: SemiFig,
    one: '这几种"管子"负责单向导电、开关和保护。入门只要认识最常用的几颗：1N4148、SS34、TVS、S8050、AO3400、AO3401，就能看懂大部分开发板。',
    points: [
      { t: '二极管：单向阀', d: '正向导通（有零点几伏压降），反向截止。肖特基压降小、速度快，电源电路常用。' },
      { t: 'TVS：保险丝的"快版"', d: '平时不导通，电压过高时瞬间导通把能量泄放掉，保护后面的芯片。接口处（USB、485、电源入口）常见。' },
      { t: '三极管：电流控制', d: '基极一点电流控制集电极大电流。驱动 LED、蜂鸣器够用，基极要串 1k~10k 电阻。' },
      { t: 'MOS 管：电压控制', d: '栅极电压够就导通，导通电阻小、发热少。3.3V 单片机要选"逻辑电平"的型号（看 Vgs(th) 和 Rds(on) 在 2.5V 下的值）。' },
    ],
    pits: [
      { bad: 'MOS 管栅极悬空', good: '栅极加 10k~100k 下拉电阻，单片机还没启动时也能保证关断' },
      { bad: '用 IRF540 这类 MOS 直接接 3.3V 引脚', good: '它要 10V 左右才完全导通，3.3V 下会发热。换 AO3400 这类逻辑电平的' },
      { bad: '三极管基极直接接 GPIO，不串电阻', good: '基极–发射极就像一个二极管，不限流会拉坏 GPIO' },
    ],
    ai: '我要用[ESP32 的 GPIO]控制一个[12V、2A 的电磁阀]。\n请推荐一颗 MOS 管型号，检查在 3.3V 栅极电压下的导通电阻和发热，\n画出完整电路（栅极电阻、下拉电阻、续流二极管），并说明每个元件的作用。',
    quiz: [
      { q: '3.3V 单片机直接驱动 MOS 管，最该看哪个参数？', a: ['封装颜色', '低栅压下的导通电阻（如 Vgs=2.5V 时的 Rds(on)）', '价格', '引脚数'], ok: 1, why: '栅压不够时 MOS 管只是"半开"，电阻大、发热大。' },
      { q: 'TVS 管在电路正常工作时？', a: ['一直导通', '基本不导通', '发光', '短路'], ok: 1, why: '只有电压超过阈值时它才导通泄放。' },
    ],
  },
  '/parts/sensors': {
    no: '传感器', kicker: '器件', title: '常用传感器：测什么、怎么接', Fig: SensorFig,
    one: '传感器大多是现成模块：先看它用什么接口（I2C、单线、模拟量还是普通 IO），再看供电电压和信号电平，接对了，代码交给 AI 写。',
    points: [
      { t: '优先选 I2C 数字传感器', d: '直接给出温度、湿度、光照等数值，多个可以挂在同一条总线上，代码简单。' },
      { t: '看清电压', d: '模块常写"3.3~5V"，是因为板上有 LDO 和电平转换；裸芯片往往只能 3.3V。5V 输出的信号不能直接进 3.3V 引脚。' },
      { t: '模拟量要校准', d: 'NTC、光敏电阻、电位器读 ADC，要换算或者校准；ESP32 的 ADC 线性度一般，精确测量用外部 ADC。' },
      { t: '放的位置也重要', d: '温湿度传感器离芯片、稳压芯片远一点，不然测的是板子自己的温度。' },
    ],
    pits: [
      { bad: 'DHT11 读数一会儿有一会儿没有', good: '它的时序很严，别在中断很多的时候读；读太快也会失败，至少间隔 2 秒' },
      { bad: 'HC-SR04 的 Echo 直接接 ESP32', good: '它输出 5V，用 1k + 2k 电阻分压，或者换 3.3V 版本' },
      { bad: 'MPU6050 算出来的角度一直慢慢漂', good: '陀螺仪积分会漂，要和加速度计融合（互补滤波 / 卡尔曼），或者用带 DMP 的库' },
    ],
    ai: '我想做一个[室内环境监测]，需要测[温湿度、光照、PM2.5]，主控[ESP32]，供电[USB 5V]。\n请推荐具体的传感器型号（说明接口、电压、精度），画出接线（列出每根线接哪个引脚），\n并检查 I2C 地址有没有冲突，最后给出[Arduino]读取代码。',
    quiz: [
      { q: '3.3V 单片机接 HC-SR04 超声波模块，哪根线要特别处理？', a: ['VCC', 'Trig', 'Echo', 'GND'], ok: 2, why: 'Echo 输出 5V 电平，要分压后再接 3.3V 引脚。' },
      { q: '同一条 I2C 总线上接了 AHT20（0x38）和 BH1750（0x23），会冲突吗？', a: ['会', '不会，地址不同', '一定会烧', '要两条总线'], ok: 1, why: '地址不同就能共用一条总线。' },
    ],
  },
  '/parts/motors': {
    no: '电机', kicker: '器件', title: '电机：直流、舵机、步进怎么驱动', Fig: MotorFig,
    one: '单片机引脚只能给几毫安，电机要几百毫安到几安，中间必须有"驱动"。直流电机用 H 桥，舵机直接给 PWM 信号，步进电机用专门的驱动芯片。',
    points: [
      { t: '直流电机 + H 桥', d: '四个开关组成 H 形，控制方向；PWM 控制速度。常用驱动：DRV8833、TB6612FNG（小电机），大电流用 MOS 管搭或 BTS7960 这类模块。L298N 老旧、压降大、发热大。' },
      { t: '舵机', d: '自带驱动，三根线：电源、地、信号。信号是 50Hz 的 PWM，脉宽 0.5~2.5ms 对应角度。电源要单独给，别从单片机取。' },
      { t: '步进电机', d: '定位准、不需要编码器。用 A4988、DRV8825、TMC2209 驱动，单片机给 STEP 和 DIR；TMC2209 很安静，3D 打印机常用。' },
      { t: '电源是关键', d: '电机启动、堵转时电流是平时的好几倍，电源和驱动都按堵转电流留余量，电源旁边放大电容。' },
    ],
    pits: [
      { bad: '舵机接在开发板的 5V 上，一动单片机就重启', good: '舵机单独供电（5V 2A 以上），只把 GND 和单片机连在一起' },
      { bad: '电机直接接在 GPIO 上', good: '必须经过驱动芯片或 MOS 管；电机两端最好再并一个 0.1µF 电容减少干扰' },
      { bad: '步进电机驱动没调电流，电机烫手或丢步', good: '按电机额定电流调驱动板上的电位器（看驱动的 Vref 公式）' },
    ],
    ai: '我要做一个[两轮小车]：[两个 N20 减速电机（6V，堵转 0.8A）+ 一个 SG90 舵机]，主控[ESP32]，电池[2 节 18650]。\n请推荐电机驱动芯片和供电方案，画出接线（每个引脚接哪），\n并写[Arduino]代码：前进、后退、转向、调速，舵机转到指定角度。',
    quiz: [
      { q: '舵机的角度由什么决定？', a: ['电压高低', '脉冲宽度', '电流大小', '频率'], ok: 1, why: '每 20ms 一个脉冲，脉宽 0.5~2.5ms 对应不同角度。' },
      { q: 'H 桥两个输入都为 1 时，电机通常会？', a: ['正转', '反转', '刹车', '烧掉'], ok: 2, why: '多数驱动芯片的真值表里，两个都为 1 是刹车（以手册为准）。' },
    ],
  },
  '/parts/display': {
    no: '屏幕', kicker: '器件', title: '屏幕：OLED、彩屏、数码管怎么选', Fig: DisplayFig,
    one: '选屏幕要看三件事：显示什么（数字、文字还是图片）、用什么接口、芯片内存够不够。彩屏一帧的数据量很大，小内存芯片可能连一屏都放不下。',
    points: [
      { t: '只显示数字', d: '数码管 + TM1637，两根线，代码最简单，亮、远处也看得清。' },
      { t: '文字和简单图形', d: '0.96" OLED（SSD1306），128×64，I2C 或 SPI，1KB 缓冲，几乎所有芯片都能带。' },
      { t: '彩色界面', d: 'ST7789、ILI9341 彩屏走 SPI。整屏缓冲上百 KB，用 ESP32 这类大内存芯片，配合 DMA 和 LVGL。' },
      { t: '注意背光和电平', d: '彩屏背光要几十 mA，可以用 PWM 调亮度；屏的逻辑电平一般是 3.3V。' },
    ],
    pits: [
      { bad: 'OLED 用 I2C 做动画，帧率很低', good: 'I2C 400kHz 刷整屏要二十多毫秒，要流畅换 SPI 接口的版本' },
      { bad: '小内存芯片上开了整屏缓冲，一编译就 RAM 溢出', good: '用部分缓冲（只缓冲几十行），或直接往屏幕里写，不在 RAM 里存整帧' },
      { bad: '同一块屏换个库就花屏、颜色反了', good: '不同批次的屏偏移、颜色顺序（RGB/BGR）可能不同，在库里调初始化参数' },
    ],
    ai: '我用[ESP32-S3]接[ST7789 240×240 SPI 屏]，想用[LVGL]做一个[显示温湿度和一个开关按钮]的界面。\n请给出：1）接线；2）LVGL 的显示驱动配置（缓冲区大小、DMA）；3）界面代码；\n4）如果帧率低，按什么顺序优化。',
    quiz: [
      { q: '240×240、16 位色的彩屏，整屏缓冲大约要多少内存？', a: ['1KB', '15KB', '约 113KB', '1MB'], ok: 2, why: '240 × 240 × 2 字节 = 115200 字节 ≈ 113KB。' },
      { q: '只需要显示 4 位数字，最省事的是？', a: ['2.8" 彩屏', 'OLED', '数码管 + TM1637', '电子墨水屏'], ok: 2, why: '两根线、几乎不占内存。' },
    ],
  },
  '/parts/storage': {
    no: '存储', kicker: '器件', title: '存数据：EEPROM、Flash 和 SD 卡', Fig: StoreFig,
    one: '断电后还要保留的数据，得存在 EEPROM、Flash 或 SD 卡里。它们最大的区别是：能不能按字节改写、能写多少次、能存多少。',
    points: [
      { t: 'EEPROM（如 24C02）', d: 'I2C 接口，按字节改写，寿命约百万次，容量小（256 字节~几十 KB）。存配置、校准值。' },
      { t: 'SPI Flash（如 W25Q64）', d: '8MB 级别，便宜。要先按扇区擦除再写，寿命约 10 万次。存字库、图片、日志。' },
      { t: '芯片内部 Flash', d: '不用额外元件。STM32 可以用最后几页模拟 EEPROM；ESP32 有现成的 NVS / Preferences，直接存键值对。' },
      { t: 'SD 卡', d: '容量大，可以用电脑直接读，适合长时间记录数据。走 SPI 或 SDIO，注意供电要稳。' },
    ],
    pits: [
      { bad: '每秒往 Flash 同一个地方写一次', good: '一天 8 万多次，几天就写坏了。数据先攒在 RAM 里，或者轮流写不同位置（磨损均衡）' },
      { bad: '写 Flash 时断电，数据全乱', good: '写之前先写到新位置，写完再标记有效（双备份）；关键数据加 CRC' },
      { bad: 'SD 卡写到一半拔掉', good: '定期调用 flush / sync，拔卡前先关闭文件' },
    ],
    ai: '我的[ESP32]项目要保存：[Wi-Fi 账号密码、5 个校准参数、每分钟一条温度记录（保存一个月）]。\n请帮我选择存储方式（NVS、SPIFFS/LittleFS、外部 Flash、SD 卡），估算容量和擦写寿命，\n并写出保存和读取的代码，考虑写入时断电的情况。',
    quiz: [
      { q: 'Flash 里某个位置已经有数据，想改成别的值，要？', a: ['直接写', '先擦除它所在的整个扇区', '断电重启', '不能改'], ok: 1, why: 'Flash 只能把 1 写成 0，改写前要整块擦回 FF。' },
      { q: '存几个配置参数，最合适的是？', a: ['SD 卡', 'EEPROM 或 ESP32 的 NVS', '外接硬盘', 'RAM'], ok: 1, why: '数据量小、偶尔改，EEPROM / NVS 最合适。' },
    ],
  },
};
