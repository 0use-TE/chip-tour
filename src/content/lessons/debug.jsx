import React, { useState } from 'react';
import { C, Fig, Seg, Toggle, Box, T } from '../../lessons/kit.jsx';

/* =========================================================
 * 1. 串口日志
 * ========================================================= */
const LOGS = {
  brown: {
    name: '不停重启', sum: '电压掉下去了（掉电检测）。',
    lines: [
      ['rst:0x1 (POWERON_RESET),boot:0x13 (SPI_FAST_FLASH_BOOT)', '上电复位，正常启动'],
      ['Hello from ESP32!', '你的程序开始跑了'],
      ['Connecting to WiFi...', '开始连 Wi-Fi，这时候电流突然变大'],
      ['Brownout detector was triggered', '关键：电压掉到阈值以下，芯片自己复位了。换线、换电源、加大电容', true],
      ['ets Jun  8 2016 00:22:57', '又重新开始了……'],
      ['rst:0xc (SW_CPU_RESET),boot:0x13 (SPI_FAST_FLASH_BOOT)', '复位原因变了，说明是被"踢"重启的'],
    ],
  },
  panic: {
    name: '程序崩溃', sum: '代码访问了不该访问的内存。',
    lines: [
      ["Guru Meditation Error: Core  1 panic'ed (LoadProhibited). Exception was unhandled.", '关键：程序崩了。LoadProhibited 通常是用了空指针', true],
      ['Core  1 register dump:', '寄存器内容，一般不用看'],
      ['PC      : 0x400d1a2c  PS      : 0x00060230  A0      : 0x800d1b40', ''],
      ['EXCVADDR: 0x00000000', '想访问的地址是 0 → 空指针', true],
      ['Backtrace: 0x400d1a29:0x3ffb1f80 0x400d1b3d:0x3ffb1fa0', '关键：调用栈。整段复制给 AI，或者用 addr2line 解析成函数名', true],
      ['Rebooting...', '崩溃后自动重启'],
    ],
  },
  wdt: {
    name: '看门狗', sum: '某段代码卡太久了。',
    lines: [
      ['E (5321) task_wdt: Task watchdog got triggered.', '关键：看门狗触发了。有个任务太久没"喂狗"', true],
      ['E (5321) task_wdt:  - IDLE0 (CPU 0)', '空闲任务没机会运行 → 有个死循环一直占着 CPU', true],
      ['E (5321) task_wdt: Tasks currently running:', ''],
      ['E (5321) task_wdt: CPU 0: loopTask', '卡住的是 loop() → 检查 while 循环里有没有 delay'],
    ],
  },
  garbled: {
    name: '一堆乱码', sum: '波特率对不上。',
    lines: [
      ['⸮⸮⸮x⸮⸮8⸮⸮⸮⸮⸮⸮⸮⸮⸮⸮⸮⸮', '关键：全是乱码。串口监视器的波特率和代码里 Serial.begin() 不一致', true],
      ['⸮⸮⸮⸮⸮⸮⸮', '把监视器右下角改成和代码一样，比如 115200'],
    ],
  },
};
function LogFig() {
  const [k, setK] = useState('brown');
  const [sel, setSel] = useState(null);
  const L = LOGS[k];
  const cur = sel != null ? L.lines[sel] : null;
  return (
    <Fig
      controls={<Seg label="看到的现象" value={k} onChange={(v) => { setK(v); setSel(null); }} options={Object.entries(LOGS).map(([id, v]) => [id, v.name])} />}
      caption={cur ? <>{cur[1] || '这一行一般不用管。'}</> : <><b>{L.name}</b>：{L.sum}橙色的是关键行，点任意一行看它是什么意思。</>}
    >
      <div className="term">
        {L.lines.map(([t, , key], i) => <div key={t + i} className={`ln ${key ? 'key' : ''} ${sel === i ? 'on' : ''}`} onClick={() => setSel(i)}>{t}</div>)}
      </div>
    </Fig>
  );
}

/* =========================================================
 * 2. 万用表
 * ========================================================= */
const MODES = {
  v: { name: '量电压', dial: -60, sym: 'V⎓', show: '3.29', unit: 'V', a: [620, 90], b: [620, 230], text: '旋到直流电压档（V⎓），黑表笔接 GND，红表笔接你要量的点。读到 3.29V，说明 3.3V 电源正常。上电后第一件事就是量这个。' },
  beep: { name: '测通断', dial: 0, sym: '•))', show: '0.3', unit: 'Ω 嘀——', a: [480, 160], b: [800, 160], text: '蜂鸣档：两点之间是通的就会"嘀"一声。断电后用它检查焊点有没有虚焊、两根线是不是短路了。' },
  r: { name: '量电阻', dial: 30, sym: 'Ω', show: '9.98', unit: 'kΩ', a: [690, 290], b: [770, 290], text: '电阻档：断电后量。读数 9.98kΩ，就是那个 10kΩ 电阻。在板子上量可能会受旁边电路影响，偏小一点正常。' },
  a: { name: '量电流', dial: 70, sym: 'A', show: '0.085', unit: 'A', a: [380, 160], b: [470, 160], text: '电流档要把表"串"进电路里（断开一根线，表接在中间），红表笔还要换到 A 孔。千万别像量电压那样直接并上去，会烧保险丝。' },
};
function MeterFig() {
  const [k, setK] = useState('v');
  const m = MODES[k];
  return (
    <Fig controls={<Seg label="要做什么" value={k} onChange={setK} options={Object.entries(MODES).map(([id, v]) => [id, v.name])} />} caption={m.text}>
      <svg viewBox="0 0 1000 340">
        <g transform="translate(40 20)">
          <rect width="260" height="300" rx="26" fill="#f2b830" stroke={C.ink} strokeWidth="2" />
          <rect x="30" y="26" width="200" height="80" rx="8" fill="#c9d3b6" stroke={C.ink} strokeWidth="1.5" />
          <T x={200} y={82} a="end" c="#1d1b16" fs={36} w={700} mono>{m.show}</T>
          <T x={210} y={100} a="end" c="#1d1b16" fs={12}>{m.unit}</T>
          <circle cx="130" cy="190" r="56" fill="#2b2823" />
          <g transform={`rotate(${m.dial} 130 190)`} style={{ transition: 'transform .4s' }}><rect x="124" y="140" width="12" height="54" rx="6" fill="#f6f1e6" /></g>
          {[['V⎓', -60], ['•))', 0], ['Ω', 30], ['A', 70]].map(([s, a]) => {
            const r = (a - 90) * Math.PI / 180;
            return <T key={s} x={130 + Math.cos(r) * 80} y={194 + Math.sin(r) * 80} c={s === m.sym ? C.acc : '#1d1b16'} w={700} fs={14}>{s}</T>;
          })}
          {[['COM', 70, '#111'], ['VΩ', 130, '#c0392b'], ['A', 190, '#c0392b']].map(([s, x, c]) => (
            <g key={s}><circle cx={x} cy="270" r="11" fill="#111" stroke={k === 'a' && s === 'A' ? C.acc : k !== 'a' && s === 'VΩ' ? C.acc : s === 'COM' ? C.acc : '#555'} strokeWidth="3" /><T x={x} y={296} c="#1d1b16" fs={10}>{s}</T>{(s === 'COM' || (k === 'a' ? s === 'A' : s === 'VΩ')) && <circle cx={x} cy="270" r="5" fill={c} />}</g>
          ))}
        </g>
        <g>
          <rect x="360" y="60" width="600" height="260" rx="14" fill="#1f6b45" />
          <Box x={590} y={70} w={70} h={36} label="3V3" fs={12} />
          <Box x={590} y={214} w={70} h={36} label="GND" fs={12} />
          <path d="M470 160 H800" stroke="#c8894a" strokeWidth="4" strokeDasharray={k === 'a' ? '0 0' : undefined} />
          {k === 'a' && <rect x="400" y="150" width="70" height="20" fill="#1f6b45" />}
          <rect x="690" y="280" width="80" height="20" rx="3" fill="#2b2823" /><T x={730} y={294} c="#fff" fs={10}>10kΩ</T>
          <T x={640} y={180} c="#e8f6ee" fs={11}>一根走线</T>
        </g>
        <path d={`M210 290 C300 330, ${m.b[0] - 80} ${m.b[1] + 60}, ${m.b[0]} ${m.b[1]}`} stroke="#111" strokeWidth="4" fill="none" />
        <path d={`M${k === 'a' ? 230 : 170} 290 C260 250, ${m.a[0] - 80} ${m.a[1] - 60}, ${m.a[0]} ${m.a[1]}`} stroke="#c0392b" strokeWidth="4" fill="none" />
        <circle cx={m.a[0]} cy={m.a[1]} r="7" fill="#c0392b" /><circle cx={m.b[0]} cy={m.b[1]} r="7" fill="#111" />
      </svg>
    </Fig>
  );
}

/* =========================================================
 * 3. 逻辑分析仪
 * ========================================================= */
function I2cWave() {
  const [nack, setNack] = useState(false);
  const [dec, setDec] = useState(true);
  const addr = nack ? 0x3d : 0x3c;
  const bits = [...addr.toString(2).padStart(7, '0')].map(Number);
  const seq = [...bits, 0, nack ? 1 : 0, ...(nack ? [] : [0, 0, 0, 0, 0, 0, 0, 0, 0])];
  const W = 40, X0 = 80;
  const hi = 70, lo = 110, chi = 170, clo = 210;
  let sda = `M20 ${hi} H${X0 - 20} L${X0 - 10} ${lo}`;
  let scl = `M20 ${chi} H${X0}`;
  seq.forEach((b, i) => {
    const x = X0 + i * W;
    sda += ` H${x + 4} L${x + 8} ${b ? hi : lo}`;
    scl += ` L${x} ${clo} H${x + W / 2} L${x + W / 2} ${chi} H${x + W}`;
  });
  const end = X0 + seq.length * W;
  sda += ` H${end + 4} L${end + 8} ${lo} H${end + 20} L${end + 28} ${hi} H980`;
  scl += ` L${end} ${clo} H${end + 12} L${end + 12} ${chi} H980`;
  const groups = [[0, 7, `地址 0x${addr.toString(16).toUpperCase()}`, C.dig], [7, 8, '写', C.com], [8, 9, nack ? 'NACK' : 'ACK', nack ? C.bad : C.ok]];
  if (!nack) groups.push([9, 17, '数据 0x00', C.acc], [17, 18, 'ACK', C.ok]);
  return (
    <Fig
      controls={<><Toggle on={dec} onChange={setDec}>自动解码</Toggle><Toggle on={nack} onChange={setNack} tone="bad">地址写错（0x3D）</Toggle></>}
      caption={nack ? <span className="bad">设备没有回应 ACK（第 9 位是高电平 = NACK）。说明这个地址上没有设备：地址写错了、线没接好、或者设备没供电。代码里只会看到"失败"，逻辑分析仪一眼就看出卡在哪。</span> : <>这是 ESP32 往 OLED（地址 0x3C）发了一个字节。<b>起始 → 7 位地址 → 读/写位 → 对方应答 ACK → 数据 → ACK → 停止</b>。几十块钱的逻辑分析仪 + 免费软件 PulseView 就能看到这些。</>}
    >
      <svg viewBox="0 0 1000 260">
        <T x={20} y={60} a="start" c={C.ink} w={700} fs={13}>SDA</T>
        <T x={20} y={160} a="start" c={C.ink} w={700} fs={13}>SCL</T>
        <path d={sda} fill="none" stroke={C.acc} strokeWidth="2.4" />
        <path d={scl} fill="none" stroke={C.ctl} strokeWidth="2.4" />
        {dec && <>
          <T x={X0 - 14} y={40} c={C.ink2} fs={11} w={700}>起始</T>
          {groups.map(([a, b, t, c]) => (
            <g key={t + a}>
              <rect x={X0 + a * W + 2} y={120} width={(b - a) * W - 4} height="22" rx="5" fill={c} opacity=".9" />
              <T x={X0 + ((a + b) / 2) * W} y={135} c="#fff" fs={11.5} w={700}>{t}</T>
            </g>
          ))}
          <T x={end + 16} y={40} c={C.ink2} fs={11} w={700}>停止</T>
        </>}
        {seq.map((b, i) => <T key={i} x={X0 + i * W + W / 2} y={250} fs={11} mono>{b}</T>)}
      </svg>
    </Fig>
  );
}

/* ========================================================= */
export default {
  '/debug/serial-log': {
    no: '串口日志', kicker: '调试', title: '串口日志：板子在"说"什么', Fig: LogFig,
    one: '板子出问题时，它其实一直在串口里"说话"：为什么重启、在哪崩溃、卡在哪里。学会看几个关键词，再把日志整段贴给 AI，大部分问题都能很快定位。',
    points: [
      { t: '先打开串口监视器', d: '波特率和代码里一致（常用 115200），然后按一下复位键，从头看。' },
      { t: '看 rst: 那一行', d: '复位原因：POWERON 是上电，SW_CPU_RESET 是软件重启，WDT 是看门狗，BROWNOUT 是掉电。' },
      { t: '找关键词', d: 'Brownout（电不够）、Guru Meditation（崩溃）、watchdog（卡住）、Backtrace（出错位置）。' },
      { t: '整段复制', d: '从 rst: 开始复制到出错之后几行。只贴最后一句，AI 也猜不出来。' },
    ],
    pits: [
      { bad: '只截一张图发给 AI', good: '复制文字，AI 才能读到每一个地址和数字' },
      { bad: '代码里没有任何打印', good: '在关键步骤前后打印一行，比如"开始连 Wi-Fi""连上了"' },
      { bad: '看到乱码就以为芯片坏了', good: '先检查波特率。ESP32 上电时的启动信息是 115200；老的 ESP8266 才是 74880' },
    ],
    ai: '我的[ESP32]出现了[不停重启 / 崩溃]，下面是完整的串口日志（从上电开始）：\n[粘贴日志]\n我的代码是：[粘贴代码或说明在做什么]，接线是：[……]。\n请告诉我：1）这段日志说明了什么；2）最可能的原因；3）按什么顺序排查。',
    quiz: [
      { q: '串口里看到 "Brownout detector was triggered"，最可能是？', a: ['代码写错了', '供电不够，电压掉下去了', 'Wi-Fi 密码错', '晶振坏了'], ok: 1, why: 'Brownout 就是"电压跌落"。常见于开 Wi-Fi、驱动电机时。' },
      { q: '串口监视器全是乱码，最先检查什么？', a: ['重装系统', '波特率', '换芯片', '换显示器'], ok: 1, why: '乱码最常见的原因是两边的波特率不一致。' },
    ],
  },
  '/debug/multimeter': {
    no: '万用表', kicker: '调试', title: '万用表：最该先买的工具', Fig: MeterFig,
    one: 'AI 看不见你的板子，但万用表能"看见"。电压对不对、线通不通、电阻是多少，几十块钱的万用表几秒钟就能告诉你。很多"代码问题"其实是硬件问题，量一下就知道。',
    points: [
      { t: '量电压：上电后第一件事', d: '3.3V 是不是 3.3V？5V 是不是 5V？电压不对，后面什么都别查。' },
      { t: '测通断：断电后查焊点', d: '蜂鸣档，两点通了会响。查虚焊、查短路、查线有没有接对。' },
      { t: '量电阻：断电后量', d: '在板子上量会受旁边电路影响，最好拆下来或者只作参考。' },
      { t: '量电流：要串进去', d: '电流档是串联的，而且红表笔要换孔。量完记得换回来，不然下次量电压会烧保险丝。' },
    ],
    pits: [
      { bad: '用电流档去量电压', good: '量之前先看档位和表笔插孔，养成习惯' },
      { bad: '上电状态下量电阻、测通断', good: '这两项都要断电后量' },
      { bad: '只量了电源输入端', good: '芯片电源脚上也量一下，中间可能有虚焊或者压降' },
    ],
    ai: '我的板子[OLED 不亮]。我用万用表量了：3V3 对 GND 是[3.28V]，OLED 的 VCC 对 GND 是[0V]，\nSDA 对 GND 是[3.3V]。请根据这些读数判断问题在哪，\n并告诉我接下来还应该量哪几个点、各自正常应该是多少。',
    quiz: [
      { q: '板子不工作，拿到万用表后第一步通常是？', a: ['量电流', '上电量电源电压', '量电阻', '拆芯片'], ok: 1, why: '电源不对，其他都不用查了。' },
      { q: '测通断（蜂鸣档）时板子应该？', a: ['通电', '断电', '都行', '接上电脑'], ok: 1, why: '通电时测通断会读错，还可能损坏万用表或电路。' },
    ],
  },
  '/debug/logic-analyzer': {
    no: '逻辑分析仪', kicker: '调试', title: '逻辑分析仪：看清线上到底发了什么', Fig: I2cWave,
    one: '代码说"发出去了"，传感器说"没收到"，到底是谁的问题？逻辑分析仪能把 I2C、SPI、串口线上的每一个 0 和 1 都录下来，还能自动翻译成"地址、数据、应答"。',
    points: [
      { t: '几十块钱就够用', d: '8 通道 24MHz 的小盒子，配合免费的 PulseView 或 Saleae Logic 软件。' },
      { t: '怎么接', d: '它的 GND 接板子 GND，通道 0、1 分别夹在 SCL、SDA（或 TX、RX）上。' },
      { t: '打开解码', d: '在软件里添加 I2C / UART / SPI 解码器，波形下面就会显示地址和数据。' },
      { t: '看 ACK', d: 'I2C 每个字节后面对方都要回一个 ACK。没有 ACK，就是对方没收到或者不存在。' },
    ],
    pits: [
      { bad: '只接了信号线没接 GND', good: 'GND 一定要接，不然读到的全是乱的' },
      { bad: '采样率太低，波形看不清', good: '采样率至少是信号频率的 4~10 倍，I2C 100kHz 用 1~4MHz' },
      { bad: '看不懂就截图问 AI', good: '把解码结果导出成文字（CSV）再给 AI，或者描述每个字节' },
    ],
    ai: '我用逻辑分析仪抓了[ESP32 和 BME280 之间的 I2C]，解码结果如下：\n[粘贴：Start, Address 0x76 W, ACK, Data 0xD0, ACK, Start, Address 0x76 R, NACK ...]\n请解释每一步在干什么、哪一步出了问题，以及可能的原因。',
    quiz: [
      { q: 'I2C 地址字节后面是 NACK，说明什么？', a: ['通信成功', '这个地址上没有设备应答', '速度太快', '数据太长'], ok: 1, why: 'NACK 表示没人应答：地址错、没接好、或者设备没电。' },
      { q: '用逻辑分析仪时，除了信号线还必须接？', a: ['5V', 'GND', '天线', '什么都不用'], ok: 1, why: '没有共同的地，电压就没有参考，读不出正确的 0 和 1。' },
    ],
  },
};
