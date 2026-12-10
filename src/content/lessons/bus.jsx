import React, { useState } from 'react';
import { C, Fig, Seg, Toggle, Range, Mark, T, Flow, Box, Gnd } from '../../lessons/kit.jsx';
import { I2cTxnFig } from './i2c.jsx';

const hex = (v, n = 2) => v.toString(16).toUpperCase().padStart(n, '0');

/* =========================================================
 * 总览：该用哪种通信
 * ========================================================= */
const BUSES = [
  { n: 'UART 串口', to: '/bus/uart', wires: 'TX、RX、GND', dist: ['board', 'm'], nodes: ['one'], speed: ['lo'], sp: '常用 9600~115200bps', far: '板内～1、2 米', noise: '一般', use: '调试打印、GPS、蓝牙和 4G 模块' },
  { n: 'I2C', to: '/bus/i2c', wires: 'SDA、SCL', dist: ['board'], nodes: ['one', 'few'], speed: ['lo'], sp: '100k / 400kbps', far: '板内，几十厘米', noise: '差', use: '传感器、OLED、EEPROM' },
  { n: 'SPI', to: '/bus/spi', wires: 'SCK、MOSI、MISO + 每个从机一根 CS', dist: ['board'], nodes: ['one', 'few'], speed: ['lo', 'hi'], sp: '几 MHz～几十 MHz', far: '板内', noise: '一般', use: '屏幕、Flash、SD 卡' },
  { n: 'RS485', to: '/bus/rs485', wires: 'A、B（最好再带 GND）', dist: ['m', 'far'], nodes: ['one', 'few', 'many'], speed: ['lo'], sp: '9600bps～几 Mbps（越远越慢）', far: '最远约 1200 米', noise: '好', use: '工业仪表、PLC、Modbus' },
  { n: 'CAN', to: '/bus/can', wires: 'CANH、CANL', dist: ['m', 'far'], nodes: ['few', 'many'], speed: ['lo'], sp: '最高 1Mbps', far: '1Mbps 约 40 米，降速可到 1 公里', noise: '很好', use: '汽车、电机驱动器、机器人' },
];
function OverviewFig() {
  const [dist, setDist] = useState('board');
  const [nodes, setNodes] = useState('few');
  const [speed, setSpeed] = useState('lo');
  const fit = (b) => b.dist.includes(dist) && b.nodes.includes(nodes) && b.speed.includes(speed);
  const hits = BUSES.filter(fit).map((b) => b.n);
  return (
    <Fig
      controls={<>
        <Seg label="距离" value={dist} onChange={setDist} options={[['board', '同一块板子'], ['m', '几米内'], ['far', '几十米以上']]} />
        <Seg label="设备" value={nodes} onChange={setNodes} options={[['one', '一对一'], ['few', '几个'], ['many', '十几个以上']]} />
        <Seg label="速度" value={speed} onChange={setSpeed} options={[['lo', '慢（读数、发命令）'], ['hi', '快（刷屏、存文件）']]} />
      </>}
      caption={hits.length
        ? <>符合条件的：<b>{hits.join('、')}</b>。板子里面用 I2C、SPI、UART；出了板子、要拉长线，就换成差分的 RS485 或 CAN。</>
        : <span className="bad">没有一种完全合适：又远又快通常要用以太网、光纤这类，超出入门范围了。可以考虑把数据先在本地处理好，只传结果。</span>}
    >
      <div className="bk-wrap">
        <table className="bk-table">
          <thead><tr><th>总线</th><th>几根线</th><th>速度</th><th>距离</th><th>抗干扰</th><th>常见用途</th></tr></thead>
          <tbody>
            {BUSES.map((b) => (
              <tr key={b.n} className={fit(b) ? 'ok' : 'dim'}>
                <td><b>{b.n}</b></td><td>{b.wires}</td><td>{b.sp}</td><td>{b.far}</td><td>{b.noise}</td><td>{fit(b) && <i />}{b.use}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Fig>
  );
}

/* =========================================================
 * UART
 * ========================================================= */
function UartFig() {
  const [ch, setCh] = useState(0x41);
  const [baud, setBaud] = useState(115200);
  const [err, setErr] = useState(0);
  const [par, setPar] = useState(false);
  const bits = Array.from({ length: 8 }, (_, i) => (ch >> i) & 1);
  const pbit = bits.reduce((a, b) => a ^ b, 0);
  const frame = [0, ...bits, ...(par ? [pbit] : []), 1];
  const names = ['起始', ...bits.map((_, i) => `D${i}`), ...(par ? ['校验'] : []), '停止'];
  const n = frame.length;
  const W = 70, X0 = 110, HI = 80, LO = 140;
  const tx = (t) => (t >= 0 && t < n ? frame[Math.floor(t)] : 1);
  const Trx = 1 / (1 + err);
  const samples = frame.map((_, i) => (i + 0.5) * Trx);
  const got = samples.map((t) => tx(t));
  const val = got.slice(1, 9).reduce((a, b, i) => a | (b << i), 0);
  const frameErr = got[n - 1] !== 1;
  const good = val === ch && !frameErr;
  let d = `M30 ${HI} H${X0}`;
  frame.forEach((b, i) => { d += ` V${b ? HI : LO} H${X0 + (i + 1) * W}`; });
  d += ` V${HI} H${X0 + n * W + 50}`;
  const bt = 1e6 / baud;
  const show = (v) => (v >= 32 && v < 127 ? `'${String.fromCharCode(v)}'` : '');

  return (
    <Fig
      controls={<>
        <Seg label="发送" value={ch} onChange={setCh} options={[[0x41, 'A'], [0x55, 'U'], [0x37, '7'], [0x0a, '换行']]} />
        <Seg label="波特率" value={baud} onChange={setBaud} options={[[9600, '9600'], [115200, '115200']]} />
        <Seg label="接收方的时钟" value={err} onChange={setErr} options={[[0, '一样准'], [0.03, '快 3%'], [0.1, '快 10%']]} />
        <Toggle on={par} onChange={setPar}>加校验位</Toggle>
      </>}
      caption={good
        ? <>发送 0x{hex(ch)} {show(ch)}：线平时是高电平，<b>先拉低一位（起始位）</b>告诉对方"要开始了"，然后<b>低位在前</b>发 8 位数据，最后一位高电平（停止位）。波特率 {baud} 时每一位 {bt.toFixed(bt < 10 ? 2 : 0)}µs，一个字节 {n} 位共 {(bt * n).toFixed(0)}µs。{err ? '时钟差一点没关系，误差在一位以内都能读对。' : ''}</>
        : <><span className="bad">接收方读成了 0x{hex(val)} {show(val)}{frameErr ? '，停止位也不对（帧错误）' : ''}</span>。双方没有共用时钟，全靠各自按约定的波特率"数时间"，差得多了后面的位就采错了。<b>串口乱码，先查波特率和晶振。</b></>}
    >
      <svg viewBox="0 0 1000 250">
        <T x={20} y={HI + 4} a="start" fs={11}>高</T>
        <T x={20} y={LO + 4} a="start" fs={11}>低</T>
        {frame.map((_, i) => (
          <g key={i}>
            <rect x={X0 + i * W} y={HI - 26} width={W} height={LO - HI + 34} fill={i === 0 || i === n - 1 ? C.lo : (par && i === n - 2 ? '#f3e7cf' : 'none')} opacity=".7" />
            <line x1={X0 + i * W} x2={X0 + i * W} y1={HI - 26} y2={LO + 8} stroke={C.rule} strokeDasharray="2 3" />
            <T x={X0 + i * W + W / 2} y={HI - 10} fs={11.5} c={C.ink2}>{names[i]}</T>
            <T x={X0 + i * W + W / 2} y={LO + 30} mono fs={13} c={C.ink} w={700}>{frame[i]}</T>
          </g>
        ))}
        <path d={d} fill="none" stroke={C.acc} strokeWidth="3" />
        {samples.map((t, i) => {
          const ok = got[i] === frame[i];
          const x = X0 + t * W;
          return (
            <g key={i}>
              <line x1={x} x2={x} y1={HI - 4} y2={LO + 4} stroke={ok ? C.ok : C.bad} strokeWidth="1.5" />
              <circle cx={x} cy={got[i] ? HI : LO} r="5.5" fill={ok ? C.ok : C.bad} />
            </g>
          );
        })}
        <T x={X0} y={205} a="start" c={C.ink2} fs={12.5}>竖线和圆点 = 接收方在每一位的"中间"读一次</T>
        <T x={X0} y={232} a="start" c={good ? C.ok : C.bad} w={700} fs={14}>接收到：0x{hex(val)} {show(val)}{good ? ' ✓' : ''}</T>
      </svg>
    </Fig>
  );
}

/* =========================================================
 * I2C
 * ========================================================= */
function I2cFig() {
  const [view, setView] = useState('txn');
  return (
    <div>
      <div className="clk-switch">
        <Seg label="看" value={view} onChange={setView} options={[['txn', '一次完整读写'], ['byte', '地址字节的波形']]} />
      </div>
      {view === 'txn' ? <I2cTxnFig /> : <I2cByteFig />}
    </div>
  );
}

function I2cByteFig() {
  const [addr, setAddr] = useState(0x3c);
  const [rd, setRd] = useState(false);
  const [here, setHere] = useState(true);
  const bits = [...Array.from({ length: 7 }, (_, i) => (addr >> (6 - i)) & 1), rd ? 1 : 0, here ? 0 : 1];
  const lbl = ['A6', 'A5', 'A4', 'A3', 'A2', 'A1', 'A0', rd ? '读' : '写', here ? 'ACK' : 'NACK'];
  const X0 = 130, W = 72, S1 = 70, S0 = 110, D1 = 170, D0 = 210;
  const end = X0 + 9 * W;
  let scl = `M40 ${S1} H110 V${S0}`;
  for (let k = 0; k < 9; k += 1) {
    const x = X0 + k * W;
    scl += ` H${x + W * 0.35} V${S1} H${x + W * 0.8} V${S0}`;
  }
  scl += ` H${end + 30} V${S1} H980`;
  let sda = `M40 ${D1} H85 V${D0} H${X0}`;
  bits.forEach((b, k) => { sda += ` H${X0 + k * W + W * 0.1} V${b ? D1 : D0}`; });
  sda += ` H${end + 8} V${D0} H${end + 60} V${D1} H980`;
  const byte = (addr << 1) | (rd ? 1 : 0);
  return (
    <Fig
      controls={<>
        <Seg label="找谁" value={addr} onChange={setAddr} options={[[0x3c, 'OLED 0x3C'], [0x38, 'AHT20 0x38'], [0x68, 'MPU6050 0x68']]} />
        <Seg label="方向" value={rd} onChange={setRd} options={[[false, '写'], [true, '读']]} />
        <Toggle on={!here} onChange={(v) => setHere(!v)} tone="bad">设备没接上 / 地址写错</Toggle>
      </>}
      caption={here
        ? <>① SCL 为高时 SDA 拉低 = <b>开始</b>；② 发 7 位地址 + 1 位读写，合起来是 0x{hex(byte)}；③ 第 9 个时钟<b>从机把 SDA 拉低（ACK）</b>，意思是"我在，继续"。之后才开始传真正的数据。</>
        : <><span className="bad">第 9 位没人拉低（NACK）</span>：总线上没有 0x{hex(addr)} 这个地址。常见原因：地址写错（有的库要写 0x{hex(addr << 1)} 这种"左移过的"），线接反，没接上拉电阻，或者设备没供电。<b>先跑一遍 I2C 扫描程序</b>，看看总线上到底有谁。</>}
    >
      <svg viewBox="0 0 1000 270">
        <rect x={X0 + 8 * W} y="30" width={W} height="200" fill={here ? '#dff1e6' : '#f8dcd4'} />
        <rect x="60" y="30" width="60" height="200" fill={C.lo} />
        <rect x={end + 10} y="30" width="70" height="200" fill={C.lo} />
        <T x={90} y={250} fs={11.5} c={C.ink2}>开始</T>
        <T x={end + 45} y={250} fs={11.5} c={C.ink2}>结束</T>
        <T x={30} y={S1 + 25} a="start" c={C.ink} w={700} fs={13}>SCL</T>
        <T x={30} y={D1 + 25} a="start" c={C.ink} w={700} fs={13}>SDA</T>
        {bits.map((b, k) => (
          <g key={k}>
            <T x={X0 + k * W + W / 2} y={48} fs={11.5} c={k === 8 ? (here ? C.ok : C.bad) : k === 7 ? C.ctl : C.ink2} w={k >= 7 ? 700 : 400}>{lbl[k]}</T>
            <T x={X0 + k * W + W / 2} y={250} mono fs={13} c={C.ink} w={700}>{b}</T>
          </g>
        ))}
        <path d={scl} fill="none" stroke={C.ink} strokeWidth="2.4" />
        <path d={sda} fill="none" stroke={C.acc} strokeWidth="2.8" />
        <T x={X0 + 8 * W + W / 2} y={D0 + 22} fs={10.5} c={here ? C.ok : C.bad}>{here ? '从机拉低' : '没人回应'}</T>
      </svg>
    </Fig>
  );
}

/* =========================================================
 * SPI
 * ========================================================= */
function SpiFig() {
  const [mode, setMode] = useState(0);
  const [rise, setRise] = useState(true);
  const B = 0xa5;
  const bits = Array.from({ length: 8 }, (_, i) => (B >> (7 - i)) & 1);
  const cpol = mode >> 1, cpha = mode & 1;
  const X0 = 150, W = 92;
  const lv = (y0, v) => y0 + (v ? 0 : 36);
  const CS = 30, CK = 100, MO = 175;
  const masterRise = mode === 0 || mode === 3;
  const match = masterRise === rise;
  let ck = `M40 ${lv(CK, cpol)} H${X0}`;
  const edges = [];
  for (let k = 0; k < 8; k += 1) {
    const x = X0 + k * W;
    const e1 = cpha ? x : x + W / 2;
    const e2 = cpha ? x + W / 2 : x + W;
    ck += ` H${e1} V${lv(CK, 1 - cpol)} H${e2} V${lv(CK, cpol)}`;
    const r1 = cpol === 0;
    edges.push({ x: r1 ? e1 : e2, rise: true }, { x: r1 ? e2 : e1, rise: false });
  }
  ck += ' H980';
  let mo = `M40 ${lv(MO, 1)} H${X0 - 20}`;
  bits.forEach((b, k) => { mo += ` V${lv(MO, b)} H${X0 + (k + 1) * W}`; });
  mo += ` V${lv(MO, 1)} H980`;
  const slaveEdges = edges.filter((e) => e.rise === rise).map((e) => e.x).sort((a, b) => a - b);
  const got = match ? B : (cpha ? ((B >> 1) | 0x80) : (((B << 1) & 0xff) | 1));
  return (
    <Fig
      controls={<>
        <Seg label="主机模式" value={mode} onChange={setMode} options={[[0, 'Mode 0'], [1, 'Mode 1'], [2, 'Mode 2'], [3, 'Mode 3']]} />
        <Seg label="从机在哪个沿读" value={rise} onChange={setRise} options={[[true, '上升沿（Mode 0/3）'], [false, '下降沿（Mode 1/2）']]} />
      </>}
      caption={match
        ? <>CPOL={cpol}：时钟平时是{cpol ? '高' : '低'}电平；CPHA={cpha}：在第{cpha ? '二' : '一'}个边沿读数据。主机发 0xA5，从机读到 <b>0x{hex(got)}</b>。CS 拉低才算"点名"，一根 CS 对应一个从机。</>
        : <><span className="bad">从机读成了 0x{hex(got)}</span>：它在数据正在变化的那个边沿去读，结果整体错位一位。屏幕花屏、Flash 读出乱码时，<b>先对一下 SPI 模式</b>（数据手册的时序图里看时钟空闲电平和采样沿）。</>}
    >
      <svg viewBox="0 0 1000 260">
        <T x={30} y={CS + 24} a="start" c={C.ink} w={700} fs={13}>CS</T>
        <T x={30} y={CK + 24} a="start" c={C.ink} w={700} fs={13}>SCK</T>
        <T x={30} y={MO + 24} a="start" c={C.ink} w={700} fs={13}>MOSI</T>
        <path d={`M70 ${CS} H${X0 - 30} V${CS + 36} H${X0 + 8 * W + 20} V${CS} H980`} fill="none" stroke={C.ctl} strokeWidth="2.4" />
        <path d={ck} fill="none" stroke={C.ink} strokeWidth="2.4" />
        <path d={mo} fill="none" stroke={C.acc} strokeWidth="2.8" />
        {bits.map((b, k) => <T key={k} x={X0 + k * W + W / 2} y={MO + 58} mono fs={13} c={C.ink} w={700}>{b}</T>)}
        {slaveEdges.map((x) => (
          <g key={x}>
            <line x1={x} x2={x} y1={CK - 6} y2={MO + 42} stroke={match ? C.ok : C.bad} strokeDasharray="3 3" />
            <circle cx={x} cy={MO + 18} r="5" fill={match ? C.ok : C.bad} />
          </g>
        ))}
        <T x={X0} y={252} a="start" c={C.ink2} fs={12}>虚线 = 从机读数据的时刻（应该落在每一位的中间）</T>
      </svg>
    </Fig>
  );
}

/* =========================================================
 * RS485
 * ========================================================= */
const RB = [1, 0, 1, 1, 0, 0, 1, 0, 1, 0];
function Rs485Fig() {
  const [noise, setNoise] = useState(true);
  const [term, setTerm] = useState(true);
  const X0 = 60, W = 88, U = 20;
  const bitAt = (x) => RB[Math.min(RB.length - 1, Math.max(0, Math.floor((x - X0) / W)))];
  const nz = (x) => (noise ? 0.5 * Math.sin(x / 15) + 0.3 * Math.sin(x / 5.3 + 1) : 0);
  const ring = (x) => {
    if (term) return 0;
    const k = Math.floor((x - X0) / W);
    if (k <= 0 || RB[k] === RB[k - 1]) return 0;
    const t = x - (X0 + k * W);
    return (RB[k] ? -1 : 1) * 1.25 * Math.exp(-t / 16) * Math.sin(t / 3);
  };
  const xs = [];
  for (let x = X0; x <= X0 + RB.length * W; x += 2) xs.push(x);
  const path = (f, y0) => xs.map((x, i) => `${i ? 'L' : 'M'}${x} ${(y0 - f(x) * U).toFixed(1)}`).join(' ');
  const ttl = (x) => (bitAt(x) ? 1 : -1) + nz(x) * 1.6;
  const A = (x) => (bitAt(x) ? 1 : -1) + ring(x) + nz(x);
  const Bv = (x) => -(bitAt(x) ? 1 : -1) - ring(x) + nz(x);
  const dif = (x) => A(x) - Bv(x);
  const errs = (f, th) => xs.filter((x) => (bitAt(x) ? f(x) < th : f(x) > -th));
  const eT = errs(ttl, 0), eD = errs(dif, 0.4);
  return (
    <Fig
      controls={<>
        <Toggle on={noise} onChange={setNoise}>旁边有电机、继电器（干扰）</Toggle>
        <Toggle on={term} onChange={setTerm}>两端加 120Ω 终端电阻</Toggle>
      </>}
      caption={!term
        ? <><span className="bad">没有终端电阻，信号到了线的尽头会反射回来</span>，每次跳变后都"嗡嗡"振荡，线越长越严重，差分也救不了。总线<b>最远的两端</b>各接一个 120Ω（中间的设备不要接）。</>
        : noise
          ? <>干扰同时加在 A 和 B 两根线上（它们绞在一起，受到的干扰几乎一样），<b>接收端只看 A − B</b>，干扰被减掉了。普通串口只有一根线对地，干扰直接叠在信号上，{eT.length ? '已经出现误码了。' : '幅度再大一点就会误码。'}</>
          : <>没有干扰时三种方式都正常。打开"干扰"看看差分的威力。</>}
    >
      <svg viewBox="0 0 1000 410">
        <T x={20} y={30} a="start" c={C.ink} w={600} fs={13}>普通串口（TTL，一根线对地）</T>
        <path d={path(ttl, 95)} fill="none" stroke={C.ctl} strokeWidth="2" />
        {eT.filter((_, i) => i % 3 === 0).map((x) => <circle key={x} cx={x} cy={150} r="3" fill={C.bad} />)}
        {eT.length > 0 && <T x={980} y={154} a="end" c={C.bad} fs={11.5}>红点 = 读错的地方</T>}
        <T x={20} y={180} a="start" c={C.ink} w={600} fs={13}>RS485 的 A 线、B 线</T>
        <path d={path(A, 235)} fill="none" stroke={C.acc} strokeWidth="2" />
        <path d={path(Bv, 235)} fill="none" stroke={C.cu} strokeWidth="2" />
        <T x={980} y={205} a="end" c={C.acc} fs={12}>A</T>
        <T x={980} y={270} a="end" c={C.cu} fs={12}>B</T>
        <T x={20} y={300} a="start" c={C.ink} w={600} fs={13}>接收端看到的 A − B</T>
        <path d={path((x) => dif(x) / 2, 345)} fill="none" stroke={C.ok} strokeWidth="2.6" />
        {eD.filter((_, i) => i % 3 === 0).map((x) => <circle key={x} cx={x} cy={385} r="3" fill={C.bad} />)}
        {RB.map((b, k) => <T key={k} x={X0 + k * W + W / 2} y={404} mono fs={11} c={C.mute}>{b}</T>)}
      </svg>
    </Fig>
  );
}

/* =========================================================
 * Modbus RTU
 * ========================================================= */
export const crc16 = (bytes) => {
  let c = 0xffff;
  for (const b of bytes) {
    c ^= b;
    for (let i = 0; i < 8; i += 1) c = c & 1 ? (c >> 1) ^ 0xa001 : c >> 1;
  }
  return [c & 0xff, c >> 8];
};
function Frame({ title, parts, bad }) {
  return (
    <div className={`mb-frame ${bad ? 'bad' : ''}`}>
      <div className="mb-title">{title}</div>
      <div className="mb-row">
        {parts.map(([lbl, bytes, cls], i) => (
          <div key={i} className={`mb-f ${cls}`}>
            <div className="mb-bytes">{bytes.map((b, j) => <span key={j}>{hex(b)}</span>)}</div>
            <div className="mb-lbl">{lbl}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
function ModbusFig() {
  const [id, setId] = useState(1);
  const [fn, setFn] = useState(3);
  const [reg, setReg] = useState(0);
  const [qty, setQty] = useState(2);
  const [val, setVal] = useState(250);
  const [hit, setHit] = useState(false);
  const body = fn === 3 ? [id, 3, reg >> 8, reg & 255, 0, qty] : [id, 6, reg >> 8, reg & 255, val >> 8, val & 255];
  const full = [...body, ...crc16(body)];
  const recv = hit ? full.map((b, i) => (i === 3 ? b ^ 0x04 : b)) : full;
  const chk = crc16(recv.slice(0, -2));
  const ok = chk[0] === recv[recv.length - 2] && chk[1] === recv[recv.length - 1];
  const vals = Array.from({ length: qty }, (_, i) => 230 + reg * 7 + i * 41);
  const rbody = fn === 3 ? [id, 3, qty * 2, ...vals.flatMap((v) => [v >> 8, v & 255])] : body;
  const resp = [...rbody, ...crc16(rbody)];
  const reqParts = [
    ['从机地址', [recv[0]], 'a'], ['功能码', [recv[1]], 'f'], ['寄存器地址', recv.slice(2, 4), hit ? 'x' : 'r'],
    [fn === 3 ? '读几个' : '写入的值', recv.slice(4, 6), 'v'], ['CRC 校验', recv.slice(6), 'c'],
  ];
  const respParts = fn === 3
    ? [['从机地址', [id], 'a'], ['功能码', [3], 'f'], ['字节数', [qty * 2], 'r'], ['数据', resp.slice(3, 3 + qty * 2), 'v'], ['CRC 校验', resp.slice(-2), 'c']]
    : [['从机地址', [id], 'a'], ['功能码', [6], 'f'], ['寄存器地址', resp.slice(2, 4), 'r'], ['写入的值', resp.slice(4, 6), 'v'], ['CRC 校验', resp.slice(-2), 'c']];
  return (
    <Fig
      controls={<>
        <Seg label="从机" value={id} onChange={setId} options={[[1, '1 号'], [2, '2 号'], [17, '17 号']]} />
        <Seg label="功能" value={fn} onChange={setFn} options={[[3, '03 读寄存器'], [6, '06 写一个寄存器']]} />
        <Range label="寄存器" value={reg} onChange={setReg} min={0} max={20} />
        {fn === 3 ? <Range label="读几个" value={qty} onChange={setQty} min={1} max={4} /> : <Range label="写入" value={val} onChange={setVal} min={0} max={1000} step={10} />}
        <Toggle on={hit} onChange={setHit} tone="bad">传输中被干扰</Toggle>
      </>}
      caption={ok
        ? <>主机问、从机答，每一帧最后两个字节是 <b>CRC 校验</b>（上面这些字节都是真算出来的，可以拿去和串口助手对比）。{fn === 3 ? <>从机回了 {qty} 个寄存器的值：{vals.join('、')}（演示数据）。</> : '写成功后，从机把请求原样回一遍。'}帧和帧之间要空出至少 3.5 个字符的时间，从机靠这个判断"一帧结束了"。</>
        : <><span className="bad">有一位被干扰翻转了，从机算出的 CRC 是 {hex(chk[0])} {hex(chk[1])}，和帧里的对不上</span>，于是它<b>直接不回应</b>。主机等不到回复就超时、重发。所以 Modbus 一定要写超时重试。</>}
    >
      <div className="mb-wrap">
        <Frame title="主机 → 从机（请求）" parts={reqParts} bad={!ok} />
        <div className="mb-arrow">{ok ? '⇣ 从机回复' : '✕ 从机不回应'}</div>
        {ok ? <Frame title="从机 → 主机（回复）" parts={respParts} /> : <div className="mb-frame ghost">…… 主机等待超时，重发</div>}
      </div>
    </Fig>
  );
}

/* =========================================================
 * CAN 仲裁
 * ========================================================= */
function CanFig() {
  const [eng, setEng] = useState(0x123);
  const [on, setOn] = useState({ brake: true, engine: true, ac: true });
  const nodes = [['brake', '刹车', 0x0a0], ['engine', '发动机', eng], ['ac', '空调', 0x2f0]];
  const bitOf = (idv, b) => (idv >> (10 - b)) & 1;
  let alive = nodes.filter(([k]) => on[k]);
  const lost = {};
  const bus = [];
  for (let b = 0; b < 11; b += 1) {
    const v = alive.length ? (alive.some(([, , idv]) => bitOf(idv, b) === 0) ? 0 : 1) : 1;
    bus.push(v);
    alive.forEach(([k, , idv]) => { if (bitOf(idv, b) === 1 && v === 0) lost[k] = b; });
    alive = alive.filter(([k]) => lost[k] === undefined);
  }
  const win = alive[0];
  const X0 = 200, W = 64, Y0 = 60, H = 46;
  return (
    <Fig
      controls={<>
        {nodes.map(([k, n, idv]) => <Toggle key={k} on={!!on[k]} onChange={(v) => setOn({ ...on, [k]: v })}>{n} 0x{hex(idv, 3)}</Toggle>)}
        <Seg label="发动机的 ID" value={eng} onChange={setEng} options={[[0x123, '0x123'], [0x0a1, '0x0A1'], [0x090, '0x090']]} />
      </>}
      caption={win
        ? <>几个节点同时开口，一位一位地比 ID：<b>0 是"显性"，会盖过 1</b>。谁发 1 却听到总线是 0，就知道自己输了，立刻闭嘴改成听。最后 <b>{win[1]}（0x{hex(win[2], 3)}）</b>赢得总线，它的数据一点没被破坏。<b>ID 越小，优先级越高。</b></>
        : <>没有节点在发送，总线保持隐性（1）。</>}
    >
      <svg viewBox="0 0 1000 290">
        {Array.from({ length: 11 }, (_, b) => <T key={b} x={X0 + b * W + W / 2} y={40} mono fs={11}>位 {10 - b}</T>)}
        {nodes.map(([k, n, idv], r) => {
          const y = Y0 + r * H;
          const L = lost[k];
          return (
            <g key={k} opacity={on[k] ? 1 : 0.35}>
              <T x={20} y={y + 28} a="start" c={C.ink} w={600} fs={13.5}>{n}</T>
              <T x={110} y={y + 28} a="start" mono fs={12}>0x{hex(idv, 3)}</T>
              {Array.from({ length: 11 }, (_, b) => {
                const quiet = !on[k] || (L !== undefined && b > L);
                const v = bitOf(idv, b);
                return (
                  <g key={b}>
                    <rect x={X0 + b * W + 3} y={y + 6} width={W - 6} height={H - 12} rx="6" fill={quiet ? 'none' : v ? C.paper : C.dark} stroke={L === b ? C.bad : C.rule} strokeWidth={L === b ? 2.5 : 1} />
                    <T x={X0 + b * W + W / 2} y={y + 29} mono fs={13} w={700} c={quiet ? C.rule : v ? C.ink : '#fff'}>{quiet ? '·' : v}</T>
                  </g>
                );
              })}
              {L !== undefined && <T x={X0 + L * W + W / 2} y={y + 4} c={C.bad} fs={10.5} w={700}>输了</T>}
              {win && win[0] === k && <T x={X0 + 11 * W + 8} y={y + 28} a="start" c={C.ok} fs={13} w={700}>赢</T>}
            </g>
          );
        })}
        <T x={20} y={Y0 + 3 * H + 36} a="start" c={C.acc} w={700} fs={13.5}>总线上</T>
        {bus.map((v, b) => (
          <g key={b}>
            <rect x={X0 + b * W + 3} y={Y0 + 3 * H + 14} width={W - 6} height={H - 12} rx="6" fill={v ? 'none' : C.acc} stroke={C.acc} strokeWidth="1.5" />
            <T x={X0 + b * W + W / 2} y={Y0 + 3 * H + 37} mono fs={13} w={700} c={v ? C.acc : '#fff'}>{v}</T>
          </g>
        ))}
        <T x={X0} y={282} a="start" c={C.mute} fs={12}>黑格 = 发 0（显性，把 CANH、CANL 拉开）；白格 = 发 1（隐性，不使劲）</T>
      </svg>
    </Fig>
  );
}

/* =========================================================
 * 无线：怎么选
 * ========================================================= */
const WL = [
  { n: 'Wi-Fi', dist: ['room'], pw: ['plug'], data: ['small', 'big'], range: '室内几十米', power: '高（发射时一两百 mA）', need: '路由器', mod: 'ESP32、ESP8266 系列', use: '接家里网络、上云、网页控制' },
  { n: '蓝牙 BLE', dist: ['room'], pw: ['plug', 'batt'], data: ['small'], range: '十米左右', power: '很低', need: '手机或蓝牙网关', mod: 'ESP32-C3/S3、nRF52 系列', use: '手机 App 控制、穿戴设备' },
  { n: 'LoRa', dist: ['room', 'km'], pw: ['plug', 'batt'], data: ['small'], range: '空旷处几公里', power: '低', need: '点对点，或 LoRa 网关', mod: 'SX1278 / SX1262 模块', use: '农田、楼宇、远距离抄表' },
  { n: '4G Cat.1', dist: ['room', 'km', 'country'], pw: ['plug'], data: ['small', 'big'], range: '有手机信号就行', power: '高', need: '物联网 SIM 卡', mod: '各家 Cat.1 模组', use: '户外设备、车载、远程监控' },
  { n: 'NB-IoT', dist: ['room', 'km', 'country'], pw: ['batt', 'plug'], data: ['small'], range: '有运营商覆盖就行', power: '很低', need: 'SIM 卡和云平台', mod: '各家 NB-IoT 模组', use: '水表气表、一天报几次的电池设备' },
];
function WirelessFig() {
  const [dist, setDist] = useState('room');
  const [pw, setPw] = useState('plug');
  const [data, setData] = useState('small');
  const fit = (w) => w.dist.includes(dist) && w.pw.includes(pw) && w.data.includes(data);
  const hits = WL.filter(fit).map((w) => w.n);
  return (
    <Fig
      controls={<>
        <Seg label="距离" value={dist} onChange={setDist} options={[['room', '一个房间 / 一栋楼'], ['km', '几公里'], ['country', '哪里都要能连']]} />
        <Seg label="供电" value={pw} onChange={setPw} options={[['plug', '插电'], ['batt', '电池，要用很久']]} />
        <Seg label="传什么" value={data} onChange={setData} options={[['small', '数值、开关'], ['big', '图片、音频']]} />
      </>}
      caption={hits.length
        ? <>符合条件的：<b>{hits.join('、')}</b>。入门最省事的是直接用带 Wi-Fi / 蓝牙的 ESP32；其他几种一般用现成模组，通过串口发 AT 指令控制。</>
        : <span className="bad">没有完全合适的：传大数据又要电池用很久，基本做不到，要么换成插电，要么只传处理后的结果。</span>}
    >
      <div className="bk-wrap">
        <table className="bk-table">
          <thead><tr><th>方式</th><th>距离</th><th>功耗</th><th>还需要</th><th>常见模块</th><th>适合</th></tr></thead>
          <tbody>
            {WL.map((w) => (
              <tr key={w.n} className={fit(w) ? 'ok' : 'dim'}>
                <td><b>{w.n}</b></td><td>{w.range}</td><td>{w.power}</td><td>{w.need}</td><td>{w.mod}</td><td>{fit(w) && <i />}{w.use}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Fig>
  );
}

/* =========================================================
 * USB：Type-C 的 CC 电阻
 * ========================================================= */
function UsbFig() {
  const [cc, setCc] = useState(false);
  const [src, setSrc] = useState('c2c');
  const [data, setData] = useState('bridge');
  const vbus = src === 'a2c' || cc;
  return (
    <Fig
      controls={<>
        <Seg label="插的是" value={src} onChange={setSrc} options={[['c2c', 'C 对 C（手机充电器、电脑 C 口）'], ['a2c', 'A 转 C 线（老充电器）']]} />
        <Toggle on={cc} onChange={setCc}>CC1、CC2 各接 5.1kΩ 到地</Toggle>
        <Seg label="数据接到" value={data} onChange={setData} options={[['bridge', 'USB 转串口芯片'], ['native', '芯片自带 USB']]} />
      </>}
      caption={vbus
        ? <>{src === 'a2c' && !cc ? <>A 转 C 线里自带一个电阻，所以<b>老充电器能供电</b>；但换成 C 对 C 的充电器就不行了，打开上面的选项看看。</> : <>CC 脚上的 5.1kΩ 告诉充电器"我是要用电的设备"，充电器才会给 <b>VBUS 送 5V</b>。</>}{' '}{data === 'bridge' ? 'D+、D− 接到 CH340、CP2102 这类芯片，电脑上就多出一个串口。' : 'D+、D− 直接接芯片自带的 USB（如 ESP32-S3、STM32），可以做虚拟串口、U 盘、键盘。STM32F103 这类需要 D+ 接 1.5kΩ 上拉到 3.3V。'}</>
        : <><span className="bad">C 对 C 充电器不给电</span>：Type-C 充电器默认不输出，要看到设备端 CC 脚上的 5.1kΩ 下拉才送电。<b>自己画 Type-C 口一定要接两个 5.1kΩ</b>（CC1、CC2 各一个，不能共用一个）。</>}
    >
      <svg viewBox="0 0 1000 280">
        <rect x="40" y="60" width="150" height="160" rx="18" fill={C.dark} />
        <T x={115} y={92} c="#fff" w={700} fs={14}>{src === 'a2c' ? 'A 转 C 线' : 'C 口充电器'}</T>
        {[['VBUS', 120], ['CC1', 160], ['CC2', 190], ['D+ / D−', 230]].map(([n, y]) => (
          <g key={n}>
            <T x={180} y={y + 4} a="end" c="#d9cfbb" fs={11.5} mono>{n}</T>
            <path d={`M190 ${y} H${n.startsWith('CC') ? 420 : 640}`} stroke={n === 'VBUS' ? (vbus ? C.bad : C.rule) : n.startsWith('D') ? C.acc : C.ink} strokeWidth={n === 'VBUS' ? 3 : 1.8} strokeDasharray={n === 'VBUS' && !vbus ? '6 4' : undefined} />
          </g>
        ))}
        <T x={300} y={112} c={vbus ? C.bad : C.mute} w={700} fs={13}>{vbus ? '5V 有电' : '0V（没给电）'}</T>
        {vbus && <Flow d="M190 120 H640" color={C.bad} n={4} dur={1.4} />}
        {['CC1', 'CC2'].map((n, i) => {
          const y = 160 + i * 30;
          const x = 360 + i * 50;
          return cc ? (
            <g key={n}>
              <path d={`M${x} ${y} V${y + 4}`} stroke={C.ink} strokeWidth="1.6" />
              <rect x={x - 6} y={y + 4} width="12" height="30" rx="2" fill={C.paper} stroke={C.acc} strokeWidth="1.8" />
              <T x={x + 10} y={y + 24} a="start" fs={10.5} mono c={C.acc}>5.1k</T>
              <path d={`M${x} ${y + 34} V${250 - i * 0}`} stroke={C.ink} strokeWidth="1.6" /><Gnd x={x} y={250} />
            </g>
          ) : <T key={n} x={x + 10} y={y - 6} a="start" fs={10.5} c={C.bad}>悬空</T>;
        })}
        <Box x={640} y={90} w={300} h={160} label={data === 'bridge' ? 'CH340 / CP2102 → 单片机串口' : '单片机自带 USB'} sub={vbus ? '工作中' : '没电'} />
      </svg>
    </Fig>
  );
}

/* ========================================================= */
export default {
  '/bus/overview': {
    no: '总览', kicker: '通信', title: '这么多种通信，该用哪一种', Fig: OverviewFig,
    one: '"信号"这件事，说到底就是芯片之间怎么传数据。板子里面用 I2C、SPI、串口；出了板子要拉长线，就换成抗干扰的 RS485 或 CAN。',
    points: [
      { t: '先看距离', d: '同一块板子：I2C / SPI / UART。拉线到几米外：RS485 或 CAN，它们用两根线的"差"来传，不怕干扰。' },
      { t: '再看设备数量', d: '一对一用串口最简单；挂一串传感器用 I2C（靠地址区分）；挂几十个设备用 RS485 或 CAN。' },
      { t: '最后看速度', d: '屏幕、Flash、SD 卡要快，用 SPI；读个温度、发个命令，I2C 和串口足够。' },
      { t: '协议 ≠ 电气', d: 'Modbus 是"说话的规矩"，RS485 是"嗓门和电线"。常说的"485 Modbus"就是在 RS485 线上按 Modbus 的格式说话。' },
    ],
    pits: [
      { bad: 'I2C 线拉了两米长，时好时坏', good: 'I2C 是为板内设计的，远了用 RS485 / CAN，或者换专门的 I2C 延长芯片' },
      { bad: '以为 RS232 和 TTL 串口能直接连', good: 'RS232 是 ±12V 左右的电平，会烧掉 3.3V 引脚，中间要 MAX3232 这类转换芯片' },
    ],
    ai: '我的项目需要：[主控 ESP32] 连接 [3 个温湿度传感器在同一块板上]、[一块 SPI 屏]、\n[20 米外的 4 个电机驱动器]。\n请帮我为每一组设备选择通信方式，说明理由，并列出需要的接口芯片和接线注意事项。',
    quiz: [
      { q: '要连 30 米外的 10 个仪表，最合适的是？', a: ['I2C', 'SPI', 'RS485', 'TTL 串口'], ok: 2, why: 'RS485 差分传输，距离远、可以挂很多设备。' },
      { q: 'Modbus 和 RS485 的关系是？', a: ['一回事', 'Modbus 是数据格式，RS485 是电气接口', 'RS485 是软件', 'Modbus 只能用于 CAN'], ok: 1, why: 'Modbus 规定"说什么"，RS485 规定"怎么在线上传"。' },
    ],
  },
  '/bus/uart': {
    no: 'UART', kicker: '通信', title: '串口：最简单的两根线', Fig: UartFig,
    one: '串口没有时钟线，双方事先约好速度（波特率），各自按时间数位。TX 接对方的 RX，RX 接对方的 TX，再共一根地，就能通信。',
    points: [
      { t: '交叉接', d: '我的 TX（发）接你的 RX（收），我的 RX 接你的 TX。GND 一定要连。' },
      { t: '格式要一致', d: '最常见的是 115200、8 位数据、无校验、1 位停止位（简称 8N1）。两边任何一项不一样都会乱码。' },
      { t: '电平要匹配', d: '单片机是 3.3V 或 5V 的 TTL 电平；电脑老式串口是 RS232（±12V 左右），不能直接连。' },
      { t: '它是很多东西的基础', d: '下载程序、打印日志、GPS、蓝牙模块、RS485 都是在串口上加东西。' },
    ],
    pits: [
      { bad: 'TX 接 TX、RX 接 RX', good: '交叉接；实在不确定，两根对调试一下，接反不会烧' },
      { bad: '用内部 RC 时钟跑高波特率，偶尔乱码', good: '波特率高时用外部晶振，或者降低波特率' },
      { bad: '5V 模块的 TX 直接接 3.3V 芯片的 RX', good: '看芯片是否"5V 容忍"，不是的话串电阻分压或用电平转换' },
    ],
    ai: '我用[STM32F103]的[USART2（PA2/PA3）]接[一个 GPS 模块，9600 波特率]。\n请写[HAL 库]代码：用中断或 DMA 接收，按行（\\n）解析出 $GNRMC 语句里的经纬度，\n并说明接线（TX/RX 怎么交叉、电平是否匹配）。',
    quiz: [
      { q: '串口发送一个字节，最先发出的是？', a: ['最高位', '最低位', '校验位', '停止位'], ok: 1, why: '先发起始位，然后从最低位（D0）开始。' },
      { q: '串口收到乱码，最先该查什么？', a: ['重写代码', '两边波特率是否一致', '换芯片', '加大电源'], ok: 1, why: '波特率不一致是乱码最常见的原因。' },
    ],
  },
  '/bus/i2c': {
    no: 'I2C', kicker: '通信', title: 'I2C：两根线挂一串设备', Fig: I2cFig,
    one: '一根时钟线 SCL、一根数据线 SDA，所有设备并在上面。两根线都是开漏：谁都只能拉低或松手，高电平靠上拉电阻。主机先喊地址，所有设备都听得到，但只有地址对上的那个回应。整套协议就是建立在「只能拉低」这一点上的一组约定。',
    points: [
      { t: '谁管哪根线', d: 'SCL 由主机打拍子（只有时钟拉伸时从机会按住它）。SDA 谁发数据谁控制：主机发地址和数据时主机控制，从机回 ACK、回数据时从机控制，没轮到的一方必须松手。开漏的原理见「引脚内部」那课。' },
      { t: '最核心的规则', d: 'SCL 低的时候 SDA 才允许变，SCL 高的时候 SDA 必须稳住，接收方这时读。所以 SCL 高时 SDA 一变就是特殊信号：往下掉是起始（START），往上跳是停止（STOP）。START 不是哪一根线单独发的，是两根线的配合。' },
      { t: 'SCL 是拍子，不是主频', d: 'SCL 是 I2C 外设用自己的输入时钟分频做出来的方波。STM32F103 的 I2C1 挂在 APB1（常见 36MHz），标准模式下高低电平各 CCR 个时钟，100kHz 时 CCR = 180。从机不需要知道频率，看 SCL 跳变去读就行，所以 SCL 可以不均匀、可以暂停。串口没有时钟线，两边要事先约好波特率，这是两者最大的区别。' },
      { t: '地址：所有人都听，只有一个人答', d: 'START 后第一个字节是 7 位地址加 1 位读写（0 写、1 读）。每个从机都收到这 8 位并和自己比较：对上的在第 9 拍拉低 SDA 回 ACK，接下来的数据归它；对不上的不碰 SDA，后面的字节一律忽略，直到 STOP 或新的 START。' },
      { t: 'ACK 和 NACK', d: '每个字节后面的第 9 拍留给接收方：拉低是 ACK（收到）。没人拉低，SDA 被上拉电阻拉高，就是 NACK。所以地址写错时会得到 NACK：根本没有设备在那个地址上。' },
      { t: '7 位地址和 8 位写法', d: 'MPU6050 是 0x68，左移一位加读写位后，线上是 0xD0（写）和 0xD1（读）。手册有的写 0x68 有的写 0xD0，是同一个东西。HAL 要传 0xD0 这种左移过的值，Arduino 的 Wire 要传 0x68。' },
      { t: '写一个寄存器', d: 'START → 地址+写 → ACK → 寄存器号 → ACK → 数据 → ACK →（还可以继续发）→ STOP。' },
      { t: '读一个寄存器：从机写 SDA，主机读', d: 'START → 地址+写 → 寄存器号 → 重复 START → 地址+读 → 从机发数据 → 主机最后回 NACK → STOP。读的时候 SDA 由从机控制，但 SCL 还是主机打拍子。用重复 START 而不先发 STOP，是为了让两段连成一次操作。最后回 NACK，从机才会松开 SDA，主机才发得出 STOP。' },
      { t: '时钟拉伸和多主机仲裁', d: '从机来不及时可以在 SCL 低时把它按住，主机松手后回读发现还是低，就原地等。两个主机同时发数据时，每一位都回读 SDA：想发 1 却读到 0 的那个知道自己输了，立刻退出，赢的一方数据不受影响。两者都靠开漏回读实现。' },
      { t: '速度和上拉', d: '标准 100kHz、快速 400kHz。拉低靠 MOS 管很快，变高靠上拉电阻给线上电容充电，比较慢，规范要求上升时间标准模式 ≤1000ns、快速模式 ≤300ns。模块上一般已经焊了上拉，自己画板常用 4.7kΩ（400kHz 时 2.2k~4.7k）。' },
      { t: '先扫描', d: '接好线先跑一个「I2C 扫描」程序：对每个地址发 START + 地址，看谁回 ACK。比直接调驱动好排查得多。' },
    ],
    pits: [
      { bad: '地址明明写对了还是 NACK', good: '有的库要传 7 位地址（0x3C），有的要传左移后的 8 位（0x78），看库的说明' },
      { bad: '两个同型号传感器地址冲突，读出来的数乱了', good: '两个会同时回 ACK、同时发数据，主机读到的是两者按位与。用地址选择脚（ADDR / AD0）改一个，或分到两条总线，或用 I2C 多路开关（如 TCA9548A）。画板前列一张地址表' },
      { bad: '读最后一个字节时主机回了 ACK，之后总线不动了', good: '回 ACK 等于叫从机继续发，它会一直占着 SDA。最后一个字节要回 NACK 再发 STOP（用 HAL / Wire 时库会处理）' },
      { bad: 'SDA 一直是低，什么都发不出去（总线卡死）', good: '多半是 MCU 在通信中途复位，从机还拉着 SDA 等时钟。初始化时把 SCL 当 GPIO 手动打 9 个脉冲，再发一个 STOP' },
      { bad: 'F103 自己写寄存器，按 72MHz 算 CCR，结果 SCL 只有一半', good: 'I2C1/I2C2 挂在 APB1 上，常见配置是 36MHz，按它来算' },
      { bad: '挂了很多模块，每个都带上拉，读写失败', good: '上拉并联后电阻太小，低电平拉不下去。去掉几个模块的上拉，总的保持在 2~10kΩ' },
    ],
    ai: '我的[ESP32]用 I2C（SDA=GPIO21，SCL=GPIO22）接了[AHT20 和 SSD1306 OLED]，\n扫描结果是[只找到 0x3C]。请帮我分析 AHT20 找不到的可能原因（按先硬件后软件排序），\n并给出逐项检查的方法。如果需要看波形，告诉我逻辑分析仪上应该看到什么。',
    quiz: [
      { q: 'I2C 的起始信号（START）是什么？', a: ['SCL 跳变一次', 'SCL 为高时，SDA 从高变低', 'SDA 为高时，SCL 从高变低', '主机发出地址 0x00'], ok: 1, why: '正常数据只在 SCL 低时变，所以 SCL 高时 SDA 往下掉就是起始。' },
      { q: 'I2C 每传完 8 位，第 9 位是干什么的？', a: ['停止', '校验和', '接收方回 ACK/NACK', '时钟同步'], ok: 2, why: '接收方拉低 SDA 表示收到（ACK）。' },
      { q: '主机喊了 0x3C，总线上 0x68 的设备会怎样？', a: ['也回 ACK', '收到了这 8 位，但地址不对，不回应，后面的数据也不理', '收不到', '报错'], ok: 1, why: '所有设备都看得到线上的每一位，只有地址对上的那个回应。' },
      { q: '主机从传感器读数据时，SDA 和 SCL 分别由谁控制？', a: ['都由主机', '都由从机', 'SDA 从机，SCL 主机', 'SDA 主机，SCL 从机'], ok: 2, why: '从机往 SDA 上发数据，节拍还是主机在 SCL 上打。' },
      { q: 'I2C 总线为什么要上拉电阻？', a: ['限流保护', '设备只能拉低，高电平要靠上拉', '为了省电', '不需要'], ok: 1, why: 'I2C 是开漏输出，不接上拉线就永远升不上去。' },
    ],
  },
  '/bus/spi': {
    no: 'SPI', kicker: '通信', title: 'SPI：又快又简单，就是线多', Fig: SpiFig,
    one: 'SPI 有专门的时钟线，主机打一下拍子传一位，速度能到几十 MHz。代价是线多：时钟、两根数据线，再加每个从机一根片选（CS）。',
    points: [
      { t: '四根线', d: 'SCK 时钟、MOSI 主发从收、MISO 从发主收、CS 片选（拉低选中）。只写不读的屏幕可以不接 MISO。' },
      { t: '四种模式', d: 'CPOL 决定时钟平时是高还是低，CPHA 决定在第一个还是第二个边沿读数据。主从必须一致，最常见 Mode 0。' },
      { t: '一个从机一根 CS', d: '多个设备共用 SCK、MOSI、MISO，各自用独立的 CS。不用的设备 CS 保持高电平。' },
      { t: '适合大数据', d: '屏幕刷图、读写 Flash 和 SD 卡，用 SPI（配合 DMA）比 I2C 快几十倍。' },
    ],
    pits: [
      { bad: '屏幕花屏或者读 Flash 全是 0xFF', good: '先核对 SPI 模式和 CS 有没有被拉低，再把时钟降下来试试' },
      { bad: 'SPI 线拉得很长，时钟跑满速', good: '线长了波形变差，降低时钟频率，或者在时钟线上串 22~33Ω 电阻' },
      { bad: '多个设备共用总线，其中一个没初始化，干扰别人', good: '上电后先把所有 CS 设成高电平，再逐个初始化' },
    ],
    ai: '我用[ESP32]的 SPI 接了[ST7789 屏幕（240×240）和 W25Q64 Flash]，\n引脚：[SCK=18，MOSI=23，MISO=19，屏 CS=5，Flash CS=15，DC=2，RST=4]。\n请写[Arduino]代码初始化两个设备，说明各自需要的 SPI 模式和最高时钟，并在屏幕上显示 Flash 的 ID。',
    quiz: [
      { q: 'SPI 总线上要接 3 个从机，至少要几根 CS 线？', a: ['1', '2', '3', '不需要'], ok: 2, why: '每个从机一根独立的片选。' },
      { q: 'SPI Mode 0 的意思是？', a: ['时钟平时为低、第一个边沿采样', '时钟平时为高、第二个边沿采样', '不用时钟', '只能发不能收'], ok: 0, why: 'Mode 0：CPOL=0，CPHA=0。' },
    ],
  },
  '/bus/rs485': {
    chips: ['MAX485', 'SP3485'],
    no: 'RS485', kicker: '通信', title: 'RS485：把串口拉到一公里外', Fig: Rs485Fig,
    one: 'RS485 还是串口那一套，只是把"一根线对地"换成了"两根线比大小"（差分）。干扰同时打在两根线上，一相减就没了，所以能拉得很远、挂很多设备。',
    points: [
      { t: '收发芯片', d: '单片机的串口接一颗 485 收发器：5V 系统用 MAX485，3.3V 用 MAX3485 / SP3485。也有自动切换方向的模块。' },
      { t: '半双工，要切方向', d: '两根线一会儿发一会儿收。发之前把 DE/RE 拉高，发完（最后一个字节真正发出去后）再拉低。' },
      { t: '两端接 120Ω', d: '总线最远的两端各一个 120Ω 终端电阻，中间的设备不要接。线要用双绞线，A 接 A、B 接 B。' },
      { t: '常和 Modbus 搭配', d: '工业仪表、变频器、PLC 大多是"RS485 + Modbus RTU"。' },
    ],
    pits: [
      { bad: '发完立刻把 DE 拉低，最后一个字节丢了', good: '等"发送完成"标志（TC）再切回接收，或者用自动方向的收发器' },
      { bad: 'A、B 接反，完全不通', good: '不同厂家标法不一样（有的写 D+/D-、485+/485-），不通先对调 A、B 试试' },
      { bad: '只接 A、B，不接地，远距离时通信不稳或损坏芯片', good: '两边地电位可能差很多，带上地线；环境恶劣时用隔离型收发器' },
    ],
    ai: '我用[STM32F103 USART3]接[MAX3485]，DE/RE 接在[PB1]，要和[3 台 Modbus 温控表]通信，线长[50 米]。\n请给出：1）完整接线（包括终端电阻、偏置电阻要不要加）；\n2）发送时 DE 切换的正确时序和[HAL]代码；3）常见故障的排查顺序。',
    quiz: [
      { q: 'RS485 为什么抗干扰？', a: ['电压很高', '用两根线的电压差传信号，共同的干扰被抵消', '用光纤', '速度慢'], ok: 1, why: '差分接收只看 A − B，同时出现在两根线上的干扰会被减掉。' },
      { q: '终端电阻应该加在哪？', a: ['每个设备都加', '总线最远的两端', '只在主机', '不需要'], ok: 1, why: '只在两端各加一个 120Ω，用来吸收反射。' },
    ],
  },
  '/bus/modbus': {
    no: 'Modbus', kicker: '通信', title: 'Modbus：工业设备的"普通话"', Fig: ModbusFig,
    one: 'Modbus 是一种"一问一答"的规矩：主机报出从机地址、要干什么、从哪个寄存器开始，从机照着回答。每一帧末尾带两个字节 CRC，错一位都能发现。',
    points: [
      { t: '一主多从', d: '只有主机能开口，从机只回答问它的话。地址 1~247，0 是广播（从机不回复）。' },
      { t: '常用功能码', d: '03 读保持寄存器、04 读输入寄存器、06 写单个寄存器、10（十六进制）写多个寄存器、01/05 读写线圈（开关量）。' },
      { t: '寄存器是 16 位', d: '每个寄存器 2 个字节、高字节在前。温度 23.5℃ 常存成 235，小数点位置看设备手册。' },
      { t: 'RTU 靠"停顿"分帧', d: '帧和帧之间至少空出 3.5 个字符的时间。还有一种 ASCII 格式和走网线的 Modbus TCP，原理相同。' },
    ],
    pits: [
      { bad: '手册写寄存器 40001，帧里也填 40001', good: '40001 是"第 1 个保持寄存器"的叫法，帧里的地址是 0。差一位的问题非常常见' },
      { bad: 'CRC 两个字节顺序写反', good: 'Modbus RTU 的 CRC 是低字节在前，和寄存器数据（高字节在前）正好相反' },
      { bad: '从机不回复就一直死等', good: '设置超时（几十到几百毫秒）和重试次数，记录错误再继续' },
    ],
    ai: '我要用[ESP32 + MAX3485]做 Modbus RTU 主机，读取[2 号从机]的[保持寄存器 0~3]，\n波特率[9600 8N1]，设备手册说寄存器 0 是温度（×10），1 是湿度（×10）。\n请写[Arduino]代码：自己实现 CRC16，带超时和重试，解析出温湿度并打印。\n最后给出一帧请求的完整十六进制示例让我用串口助手验证。',
    quiz: [
      { q: 'Modbus RTU 帧最后两个字节是？', a: ['从机地址', '功能码', 'CRC 校验', '结束符 \\r\\n'], ok: 2, why: 'CRC16 校验，低字节在前。' },
      { q: '从机发现 CRC 不对，会怎样？', a: ['回一个错误码', '什么都不回', '重启', '回复正确的数据'], ok: 1, why: 'CRC 错的帧会被直接丢弃，主机只能靠超时发现。' },
    ],
  },
  '/bus/can': {
    chips: ['TJA1050', 'SN65HVD230'],
    no: 'CAN', kicker: '通信', title: 'CAN：汽车里几十个控制器怎么不打架', Fig: CanFig,
    one: 'CAN 总线上没有主机，谁都可以发。几个节点同时开口时，按 ID 一位一位地"比嗓门"：发 0 的盖过发 1 的，输的自动让路，赢的数据完好无损。',
    points: [
      { t: '两根线：CANH、CANL', d: '平时都在 2.5V 左右（隐性 = 1）；发 0 时 CANH 拉高、CANL 拉低（显性）。同样是差分，抗干扰好。' },
      { t: '需要控制器 + 收发器', d: '单片机里要有 CAN 控制器（STM32F103 有 bxCAN，ESP32 叫 TWAI），外面再接收发器：5V 的 TJA1050，3.3V 的 SN65HVD230。' },
      { t: '两端各 120Ω', d: '断电时用万用表量 CANH 和 CANL 之间，应该约 60Ω（两个 120Ω 并联）。' },
      { t: 'ID 就是优先级', d: '数值越小越优先。一帧最多 8 字节数据（CAN FD 可以更多），自带 CRC 和应答，出错会自动重发。' },
    ],
    pits: [
      { bad: '总线上只有一个节点，发出去一直报错', good: 'CAN 要有别的节点回应答（ACK），调试时至少两个节点，或者开回环模式' },
      { bad: '两边波特率不一样', good: 'CAN 所有节点必须同一波特率（常见 250k、500k、1M），采样点也最好一致' },
      { bad: 'STM32F103 同时用 USB 和 CAN', good: 'F103 的 USB 和 CAN 共用一块缓存，不能同时用，选型时注意' },
    ],
    ai: '我要用[两块 STM32F103 + TJA1050]做 CAN 通信，波特率[500kbps]，APB1 时钟[36MHz]。\n请给出：1）接线和终端电阻；2）位时序参数（预分频、BS1、BS2）和计算过程；\n3）[HAL]初始化、过滤器配置、发送和中断接收代码；4）不通时的排查步骤。',
    quiz: [
      { q: 'ID 为 0x100 和 0x200 的两帧同时发，谁先发出去？', a: ['0x100', '0x200', '都失败', '随机'], ok: 0, why: 'ID 越小，越早出现显性位 0，仲裁获胜。' },
      { q: '断电后量 CANH 和 CANL 之间的电阻，正常应该约？', a: ['0Ω', '60Ω', '120Ω', '无穷大'], ok: 1, why: '两端各 120Ω，并联后是 60Ω。' },
    ],
  },
  '/bus/wireless': {
    no: '无线', kicker: '通信', title: '无线：Wi-Fi、蓝牙、LoRa、4G 怎么选', Fig: WirelessFig,
    one: '不想拉线就用无线。选哪一种，主要看三件事：要传多远、用不用电池、传的数据大不大。',
    points: [
      { t: 'Wi-Fi', d: '速度快、能直接上网，但耗电大。插电的家用设备首选，ESP32 自带。' },
      { t: '蓝牙 BLE', d: '功耗低，和手机连最方便。距离短，要上网得靠手机或网关转发。' },
      { t: 'LoRa', d: '传得远、功耗低，但速度很慢，只适合传几个数值。可以点对点，不依赖运营商。' },
      { t: '4G Cat.1 / NB-IoT', d: '有信号就能连，要插物联网卡、按流量付费。Cat.1 速度快、耗电大；NB-IoT 省电，适合一天报几次的设备。' },
    ],
    pits: [
      { bad: '天线下面铺了铜，信号差得离谱', good: '模组天线部分伸出板边或下面净空，见 PCB 栏目的"天线净空"' },
      { bad: '4G 模组一发射单片机就复位', good: '4G 发射瞬间电流可达 2A，电源要能扛住，旁边放大电容' },
      { bad: '电池设备用 Wi-Fi 一直在线', good: '用深度睡眠 + 定时上报，或者换 BLE / LoRa / NB-IoT' },
    ],
    ai: '我要做[菜园土壤湿度监测]：[3 个传感器节点]，离家[约 300 米]，[电池供电，希望用半年]，\n数据要能在手机上看。请比较 Wi-Fi、BLE、LoRa、NB-IoT 几种方案的距离、功耗、成本和复杂度，\n推荐一种并给出系统框图（节点、网关、云端）。',
    quiz: [
      { q: '电池供电、几公里外、每小时传一个数值，最合适的是？', a: ['Wi-Fi', '蓝牙', 'LoRa', 'USB'], ok: 2, why: 'LoRa 距离远、功耗低，正适合小数据量。' },
      { q: '用手机 App 直接控制身边的灯，最方便的是？', a: ['LoRa', '蓝牙 BLE', 'NB-IoT', 'RS485'], ok: 1, why: '手机都有蓝牙，不需要额外网关。' },
    ],
  },
  '/bus/usb': {
    no: 'USB', kicker: '通信', title: 'USB 和 Type-C：插上没反应怎么办', Fig: UsbFig,
    one: 'USB 口既供电又传数据。自己画 Type-C 口最常见的坑是：用 C 对 C 的充电器插上去完全没电，原因是少了两个 5.1kΩ 电阻。',
    points: [
      { t: 'CC 电阻', d: '设备端 CC1、CC2 各接一个 5.1kΩ 到地，充电器看到它才输出 5V。两个脚要各接一个。' },
      { t: 'USB 转串口', d: 'CH340、CP2102 把 USB 变成串口，用来下载程序和打印日志，最简单可靠。' },
      { t: '芯片自带 USB', d: 'ESP32-S3、ESP32-C3、STM32 等自带 USB，可以省掉转换芯片，还能做 U 盘、键盘。' },
      { t: 'D+ D− 是差分线', d: '两根线等长、并排走，中间别打太多过孔；口子附近加 ESD 保护。' },
    ],
    pits: [
      { bad: 'CC1 和 CC2 共用一个 5.1kΩ', good: '每个 CC 脚各接一个，否则有的充电器不认' },
      { bad: '只焊了 USB-C 的电源脚，用 C 对 C 线下载不了程序', good: '数据线也要接；正反插要把两组 D+ / D− 各自并在一起' },
      { bad: 'STM32F103 插电脑识别不了', good: 'D+ 要 1.5kΩ 上拉到 3.3V，部分便宜开发板焊错了电阻值' },
    ],
    ai: '我在画一个[ESP32-S3]板子的 Type-C 接口，要求：[5V 供电 + 用原生 USB 下载和打印日志]。\n请列出 Type-C 每个引脚怎么接（VBUS、CC1、CC2、D+、D−、SBU、GND），需要哪些电阻、ESD 保护和保险丝，\n并检查我下面的原理图描述是否有问题：[贴上你的连接]。',
    quiz: [
      { q: '用 C 对 C 充电器给自制板供电，完全没电，最可能缺了？', a: ['电解电容', 'CC 脚的 5.1kΩ 下拉', 'LED', '晶振'], ok: 1, why: 'Type-C 充电器要检测到 CC 下拉才输出 5V。' },
      { q: 'CH340 的作用是？', a: ['稳压', 'USB 转串口', '无线通信', '存储'], ok: 1, why: '它让电脑通过 USB 和单片机的串口通信。' },
    ],
  },
};
