import React, { useState } from 'react';
import { C, Fig, Seg, Toggle, T, Mark } from '../lessons/kit.jsx';

// STM32 / PY32 的进阶页。结构和 ESP32 的三个进阶主题对应：系统架构、启动流程、启动引脚。
// 每页开头都有一张"和 ESP32 有什么不同"的对比表。

/* ================= 系统架构 ================= */
function ArchFig({ blocks, clock, note }) {
  const [sel, setSel] = useState(blocks[0].id);
  const [clk, setClk] = useState(false);
  const b = blocks.find((x) => x.id === sel);
  return (
    <Fig
      controls={<><span className="muted">点任意一块看它是干什么的</span><Toggle on={clk} onChange={setClk}>显示时钟</Toggle></>}
      caption={clk ? <><b>时钟</b>：{clock.text}</> : <><b>{b.t}</b>：{b.d}</>}
    >
      <svg viewBox="0 0 1000 420">
        <rect x="20" y="20" width="960" height="380" rx="16" fill="#2b2823" />
        <T x={40} y={46} a="start" c="#b9b1a0" fs={12} mono>{note}</T>
        <path d="M60 200 H940" stroke="#6a655b" strokeWidth="10" strokeLinecap="round" />
        <T x={940} y={190} a="end" c="#b9b1a0" fs={11}>总线：芯片里的"马路"</T>
        {blocks.map((x) => {
          const on = sel === x.id;
          return (
            <g key={x.id} className={`hot ${on ? 'on' : ''}`} onClick={() => setSel(x.id)}>
              <path d={`M${x.x + x.w / 2} ${x.y > 200 ? x.y : x.y + x.h} V200`} stroke="#6a655b" strokeWidth="4" />
              <rect className="ring" x={x.x - 6} y={x.y - 6} width={x.w + 12} height={x.h + 12} rx="12" />
              <rect x={x.x} y={x.y} width={x.w} height={x.h} rx="8" fill={on ? 'var(--accent)' : x.c || '#3a372f'} stroke={on ? '#7fe3ea' : 'rgba(255,255,255,.15)'} />
              <T x={x.x + x.w / 2} y={x.y + x.h / 2 + (x.s ? -2 : 5)} c="#f6f1e6" fs={13.5} w={700}>{x.t}</T>
              {x.s && <T x={x.x + x.w / 2} y={x.y + x.h / 2 + 16} c="#d8d2c4" fs={11} mono>{x.s}</T>}
            </g>
          );
        })}
        {clk && (
          <g>
            {clock.path.map(([x1, y1, x2, y2], i) => <path key={i} d={`M${x1} ${y1} L${x2} ${y2}`} stroke="var(--k-ctl)" strokeWidth="3" strokeDasharray="7 5" className="dash-run" />)}
            {clock.labels.map(([x, y, t]) => <g key={t}><rect x={x - 60} y={y - 14} width="120" height="22" rx="11" fill="var(--k-ctl)" /><T x={x} y={y + 2} c="#fff" fs={11.5} w={700}>{t}</T></g>)}
          </g>
        )}
      </svg>
    </Fig>
  );
}

/* ================= 启动流程 ================= */
function BootSeqFig({ modes, steps }) {
  const [m, setM] = useState(modes[0].id);
  const [i, setI] = useState(0);
  const mode = modes.find((x) => x.id === m);
  const run = mode.id === modes[0].id;
  const list = run ? steps : mode.steps;
  const s = list[Math.min(i, list.length - 1)];
  return (
    <Fig
      controls={<>
        <Seg label="复位时" value={m} onChange={(v) => { setM(v); setI(0); }} options={modes.map((x) => [x.id, x.t])} />
        <button type="button" className="act ghost" onClick={() => setI(Math.max(0, i - 1))}>← 上一步</button>
        <button type="button" className="act" onClick={() => setI((i + 1) % list.length)}>下一步 →</button>
      </>}
      caption={<><b>{mode.t}</b> → 地址 0 被映射到 <b>{mode.map}</b>。第 {Math.min(i, list.length - 1) + 1} 步：{s.d}</>}
    >
      <svg viewBox="0 0 1000 330">
        <T x={40} y={34} a="start" c={C.ink} w={600} fs={14}>存储器</T>
        {modes.map((x, k) => {
          const on = x.id === m;
          return (
            <g key={x.id} transform={`translate(40 ${52 + k * 66})`}>
              <rect width="250" height="54" rx="10" fill={on ? 'var(--accent)' : C.paper} stroke={on ? 'none' : C.rule} />
              <T x={16} y={24} a="start" c={on ? '#fff' : C.ink} fs={13.5} w={700}>{x.map}</T>
              <T x={16} y={42} a="start" c={on ? '#e2f4f5' : C.mute} fs={11} mono>{x.addr}</T>
            </g>
          );
        })}
        <path d={`M290 ${79 + modes.findIndex((x) => x.id === m) * 66} C330 ${79 + modes.findIndex((x) => x.id === m) * 66}, 330 70, 370 70`} stroke="var(--accent)" strokeWidth="3" fill="none" />
        <g transform="translate(370 50)"><rect width="140" height="40" rx="10" fill={C.dark} /><T x={70} y={25} c="#fff" fs={12.5} w={700} mono>地址 0x0000</T></g>
        <T x={440} y={112} fs={11}>CPU 复位后从这里开始</T>
        {list.map((st, k) => (
          <g key={st.t} transform={`translate(${560} ${40 + k * (260 / list.length)})`} className={`hot ${k === i ? 'on' : ''}`} onClick={() => setI(k)}>
            <rect className="ring" x="-6" y="-4" width="412" height={260 / list.length - 6} rx="10" />
            <circle cx="14" cy={(260 / list.length - 14) / 2} r="12" fill={k <= i ? 'var(--accent)' : C.paper} stroke={k <= i ? 'none' : C.rule} />
            <T x={14} y={(260 / list.length - 14) / 2 + 4} c={k <= i ? '#fff' : C.mute} fs={11} w={700}>{k + 1}</T>
            <T x={36} y={(260 / list.length - 14) / 2 + 5} a="start" c={k === i ? 'var(--accent)' : C.ink} fs={13.5} w={k === i ? 700 : 400}>{st.t}</T>
          </g>
        ))}
      </svg>
    </Fig>
  );
}

/* ================= 启动引脚 ================= */
function BootPinFig({ pins, decide, extra }) {
  const [v, setV] = useState(Object.fromEntries(pins.map((p) => [p.id, 0])));
  const r = decide(v);
  return (
    <Fig
      controls={<>{pins.map((p) => <Seg key={p.id} label={p.t} value={v[p.id]} onChange={(x) => setV({ ...v, [p.id]: x })} options={[[0, '0'], [1, '1']]} />)}</>}
      caption={<><b>{r.t}</b>：{r.d}{extra && <><br />{extra}</>}</>}
    >
      <svg viewBox="0 0 1000 250">
        {pins.map((p, k) => (
          <g key={p.id} transform={`translate(${60 + k * 220} 40)`}>
            <T x={80} y={0} c={C.ink} w={700} fs={14}>{p.t}</T>
            <T x={80} y={18} fs={11}>{p.s}</T>
            {[0, 1, 2].map((c) => <circle key={c} cx={30 + c * 50} cy="70" r="9" fill={C.gold} />)}
            <T x={30} y={104} fs={11}>0</T><T x={130} y={104} fs={11}>1</T>
            <rect x={v[p.id] ? 60 : 10} y="54" width="90" height="32" rx="5" fill="#111" style={{ transition: 'x .25s' }} />
            <T x={v[p.id] ? 105 : 55} y={75} c="#ddd" fs={11}>跳线帽</T>
          </g>
        ))}
        <g transform="translate(560 40)">
          <rect width="400" height="170" rx="16" fill={r.c} style={{ transition: 'fill .3s' }} />
          <T x={200} y={70} c="#fff" fs={24} w={700}>{r.t}</T>
          <T x={200} y={104} c="#f1ece2" fs={13}>{r.s}</T>
          <Mark x={200} y={140} ok={r.ok} />
        </g>
      </svg>
    </Fig>
  );
}

/* ================= 数据 ================= */
const STM_BLOCKS = [
  { id: 'core', t: 'Cortex-M3 内核', s: '72MHz', x: 60, y: 70, w: 200, h: 90, c: '#7a4fb3', d: 'ARM 设计的 32 位处理器核，ST 买来授权再加上自己的外设。所有 Cortex-M 芯片的写法都很像，学会一个就能举一反三。' },
  { id: 'flash', t: 'Flash', s: '64KB · 0x0800_0000', x: 300, y: 70, w: 200, h: 90, c: '#2f6fb5', d: '程序就放在芯片内部的 Flash 里，CPU 直接从这里取指令执行。不用像 ESP32 那样外挂一颗 Flash 再用 Cache 映射。' },
  { id: 'sram', t: 'SRAM', s: '20KB · 0x2000_0000', x: 540, y: 70, w: 180, h: 90, c: '#2f6fb5', d: '运行时的变量、栈都在这里。20KB 不多，别在函数里开大数组。' },
  { id: 'dma', t: 'DMA', s: '7 通道', x: 760, y: 70, w: 160, h: 90, d: '"搬运工"：不用 CPU 插手，自动把 ADC、串口的数据搬到内存里。CPU 可以同时干别的。' },
  { id: 'gpio', t: 'GPIO', s: 'PA / PB / PC', x: 60, y: 250, w: 130, h: 80, c: '#2c7a4b', d: '引脚按组编号：PA0~PA15、PB0~PB15、PC13~PC15。每个都要先打开所在组的时钟才能用。' },
  { id: 'com', t: '通信', s: 'USART×3 I2C×2 SPI×2', x: 210, y: 250, w: 220, h: 80, d: '三个串口、两个 I2C、两个 SPI，还有 USB 和 CAN。外设多是 STM32 的强项。' },
  { id: 'tim', t: '定时器', s: 'TIM1~TIM4', x: 450, y: 250, w: 150, h: 80, c: '#d9822b', d: '定时器能产生 PWM、测脉宽、编码器计数。TIM1 是"高级定时器"，专门用来控制电机。' },
  { id: 'adc', t: 'ADC', s: '12 位 ×2', x: 620, y: 250, w: 130, h: 80, d: '把电压变成 0~4095 的数字，最多 10 个通道，配合 DMA 可以连续采样。' },
  { id: 'dbg', t: 'SWD 调试', s: 'PA13 / PA14', x: 770, y: 250, w: 150, h: 80, c: '#b24a2c', d: '调试模块独立于 CPU，ST-Link 通过它下载程序、暂停 CPU、看变量。' },
];
const PY_BLOCKS = [
  { id: 'core', t: 'Cortex-M0+ 内核', s: '24MHz', x: 60, y: 70, w: 220, h: 90, c: '#7a4fb3', d: 'ARM 最小、最省电的内核之一。指令比 M3 少一些，但写 C 语言时几乎感觉不到区别。' },
  { id: 'flash', t: 'Flash', s: '20KB', x: 320, y: 70, w: 180, h: 90, c: '#2f6fb5', d: '程序放在芯片内部，直接执行。20KB 大约能放一两千行精简的 C 代码。' },
  { id: 'sram', t: 'SRAM', s: '3KB', x: 540, y: 70, w: 160, h: 90, c: '#2f6fb5', d: '只有 3KB，全局变量、栈、缓冲区加起来不能超过它。' },
  { id: 'clk', t: '内部时钟', s: 'HSI 24MHz', x: 740, y: 70, w: 180, h: 90, c: '#d9822b', d: '芯片里自带振荡器，不用接晶振就能跑，省一个元件也省钱，代价是没那么准。' },
  { id: 'gpio', t: 'GPIO', s: '最多十几个', x: 60, y: 250, w: 150, h: 80, c: '#2c7a4b', d: '数量取决于封装。电压跟着供电走，1.7~5.5V 都行。' },
  { id: 'com', t: '通信', s: 'USART · I2C · SPI', x: 230, y: 250, w: 220, h: 80, d: '各一个。功能可以"挪"到不同引脚上（引脚复用），具体看手册的 AF 表。' },
  { id: 'tim', t: '定时器', s: 'TIM1 · TIM14 · LPTIM', x: 470, y: 250, w: 190, h: 80, c: '#d9822b', d: '能做 PWM、定时中断。LPTIM 是低功耗定时器，睡眠时也能计时唤醒芯片。' },
  { id: 'adc', t: 'ADC', s: '12 位', x: 680, y: 250, w: 110, h: 80, d: '读电位器、电池电压。还有比较器（COMP），可以不经过 CPU 直接比较两个电压。' },
  { id: 'dbg', t: 'SWD', s: '调试口', x: 810, y: 250, w: 110, h: 80, c: '#b24a2c', d: '和 STM32 一样用 SWD 下载调试，DAP-Link、J-Link 都能用。' },
];

const STM_BOOT_STEPS = [
  { t: '读向量表：栈顶地址', d: 'CPU 从地址 0 读出第一个数，作为栈的起始位置。' },
  { t: '读向量表：复位入口', d: '从地址 4 读出第二个数，这是 Reset_Handler 的地址，跳过去执行。' },
  { t: 'SystemInit：配时钟', d: '启动 8MHz 晶振，经过 PLL 倍频到 72MHz，设置 Flash 等待周期。' },
  { t: '准备 C 语言环境', d: '把有初始值的全局变量从 Flash 复制到 RAM，把其余的清零。' },
  { t: '进入 main()', d: '从这里开始是你的代码：HAL_Init、配置外设，然后 while(1) 循环。' },
];
const PY_BOOT_STEPS = [
  { t: '读向量表', d: 'CPU 从地址 0、4 读出栈顶和复位入口，和 STM32 完全一样。' },
  { t: 'SystemInit：配时钟', d: '默认用内部 24MHz 时钟，不需要等晶振起振，启动更快。' },
  { t: '准备 C 语言环境', d: '复制有初始值的变量、清零其余的。RAM 只有 3KB，变量多了这里就会溢出。' },
  { t: '进入 main()', d: '开始跑你的代码。' },
];

const STM32 = {
  arch: {
    title: 'STM32 系统架构图', one: 'STM32F103 是一颗"一体机"：内核、Flash、内存、外设全在芯片里面，用总线连在一起。和 ESP32 最大的不同是：程序就在芯片内部，没有外挂 Flash。',
    Fig: () => <ArchFig blocks={STM_BLOCKS} note="STM32F103C8T6 · 示意图"
      clock={{ text: '8MHz 外部晶振（HSE）→ PLL 倍频 ×9 → 72MHz 系统时钟 → 分给各条总线：APB2 72MHz、APB1 最高 36MHz。每个外设用之前都要先打开它的时钟，这是新手最常忘的一步。', path: [[160, 160, 160, 200], [400, 200, 400, 250]], labels: [[160, 182, 'HSE 8MHz ×9'], [520, 225, 'APB1 36MHz · APB2 72MHz']] }} />,
    diff: [['CPU', 'Xtensa LX6 双核 240MHz', 'ARM Cortex-M3 单核 72MHz'], ['程序放在哪', '外挂 4MB Flash，靠 Cache 映射', '芯片内部 64KB Flash，直接执行'], ['内存', '520KB', '20KB'], ['时钟', '40MHz 晶振 → PLL', '8MHz 晶振 → PLL ×9'], ['无线', 'Wi-Fi + 蓝牙', '没有'], ['调试接口', 'JTAG（4 根线）', 'SWD（2 根线）']],
    points: [
      { t: '先开时钟再用外设', d: '每个 GPIO 组、每个外设都有自己的时钟开关，默认关着省电。CubeMX 生成代码会帮你打开。' },
      { t: '地址是固定的', d: 'Flash 从 0x0800_0000 开始，RAM 从 0x2000_0000 开始，外设寄存器在 0x4000_0000 之后。' },
      { t: 'HAL 库帮你屏蔽细节', d: '直接写寄存器太累，HAL 库把常用操作包装成函数，AI 也最熟这套写法。' },
    ],
  },
  boot: {
    title: 'STM32 启动流程', one: 'STM32 复位后没有 ESP32 那样的"出厂程序 → 引导程序"两级接力。硬件看一眼 BOOT 引脚，决定把哪块存储器"放到"地址 0，然后 CPU 直接从那里开跑。',
    Fig: () => <BootSeqFig steps={STM_BOOT_STEPS} modes={[
      { id: 'flash', t: 'BOOT0 = 0', map: '主 Flash（你的程序）', addr: '0x0800_0000' },
      { id: 'sys', t: 'BOOT0 = 1, BOOT1 = 0', map: '系统存储器（出厂下载程序）', addr: '0x1FFF_F000', steps: [{ t: '运行出厂下载程序', d: 'ST 出厂写好的程序，在 USART1（PA9/PA10）上等电脑发新程序。' }, { t: '等待串口命令', d: '用 FlyMcu、STM32CubeProgrammer 通过串口下载。' }, { t: '下载完成', d: '把 BOOT0 插回 0，按复位，才会运行新程序。' }] },
      { id: 'sram', t: 'BOOT0 = 1, BOOT1 = 1', map: 'SRAM', addr: '0x2000_0000', steps: [{ t: '从 RAM 启动', d: '很少用：调试时把程序下载到 RAM 里跑，断电就没了。' }] },
    ]} />,
    diff: [['启动分几步', 'ROM → 二级引导程序 → 你的程序', '直接跑你的程序'], ['怎么选启动方式', 'GPIO0 等启动引脚', 'BOOT0 / BOOT1 两个引脚'], ['出厂下载程序', 'ROM 里，通过 USB 转串口', '系统存储器里，通过 USART1'], ['分区表', '有，可以放多个程序（OTA）', '没有，Flash 从头到尾就是你的程序'], ['启动日志', '会打印一大段', '什么都不打印']],
    points: [
      { t: '向量表是起点', d: '地址 0 处是栈顶，地址 4 处是复位入口。启动文件 startup_stm32f103xb.s 里定义了它。' },
      { t: 'main 之前还有事', d: '配时钟、准备全局变量，这些都在 main() 之前自动完成。' },
      { t: '想做 OTA 要自己写', d: '没有现成的分区表，要自己写一个小的 bootloader 放在 Flash 开头。' },
    ],
  },
  strapping: {
    title: 'STM32 启动引脚：BOOT0 和 BOOT1', one: 'STM32 用两个专门的引脚决定复位后从哪里启动。蓝色小板上它们是两个跳线帽，平时都插在 0。',
    Fig: () => <BootPinFig
      pins={[{ id: 'b0', t: 'BOOT0', s: '专用引脚' }, { id: 'b1', t: 'BOOT1', s: '就是 PB2' }]}
      decide={(v) => (!v.b0 ? { t: '运行你的程序', s: '从主 Flash 启动', d: 'BOOT0 = 0 时，BOOT1 是什么都无所谓，直接跑 Flash 里的程序。平时就是这样。', c: 'var(--ok)', ok: true }
        : !v.b1 ? { t: '串口下载模式', s: '运行系统存储器里的出厂程序', d: '可以用串口（PA9/PA10）下载程序。下载完记得把 BOOT0 插回 0。', c: 'var(--k-ctl)', ok: true }
          : { t: '从 SRAM 启动', s: '几乎用不到', d: '调试时才会用，断电后程序就没了。', c: 'var(--k-com)', ok: true })}
      extra="用 ST-Link 走 SWD 下载时，完全不用管这两个跳线。" />,
    diff: [['有几个启动引脚', '5 个（GPIO0、2、5、12、15）', '2 个（BOOT0、BOOT1）'], ['是不是普通 IO', '是，启动后可以当普通引脚用', 'BOOT0 是专用的；BOOT1 是 PB2，启动后能用'], ['平时怎么接', '板子上已经处理好了，悬空就行', 'BOOT0 必须接 0，不能悬空'], ['最容易踩的坑', 'GPIO12 上电时被拉高，板子起不来', '下载完忘了把跳线插回 0']],
    points: [
      { t: 'BOOT0 不能悬空', d: '自己画板子时，BOOT0 一定要接一个 10kΩ 下拉电阻到 GND。' },
      { t: '只在复位瞬间看一眼', d: '和 ESP32 一样，启动以后再改跳线没有用，要按一下 RESET。' },
      { t: '有 ST-Link 就不用管', d: 'SWD 下载不依赖 BOOT 引脚，这也是为什么大家都用 ST-Link。' },
    ],
  },
};

const PY32 = {
  arch: {
    title: 'PY32 系统架构图', one: 'PY32F002A 的结构和 STM32 很像，只是一切都缩小了：内核更简单、内存更小、外设各只有一个。它最大的特点是"有电就能跑"，连晶振都不需要。',
    Fig: () => <ArchFig blocks={PY_BLOCKS} note="PY32F002A · 示意图"
      clock={{ text: '默认用芯片内部的 24MHz 振荡器（HSI），不需要外部晶振。好处是省元件、启动快；代价是精度只有 1% 左右，串口偶尔会出错，做不了 USB。', path: [[830, 160, 830, 200]], labels: [[830, 182, 'HSI 24MHz（内部）']] }} />,
    diff: [['CPU', 'Xtensa LX6 双核 240MHz', 'ARM Cortex-M0+ 单核 24MHz'], ['程序放在哪', '外挂 4MB Flash', '内部 20KB Flash'], ['内存', '520KB', '3KB'], ['时钟', '必须外接 40MHz 晶振', '内部时钟就能跑'], ['供电', '3.3V', '1.7~5.5V'], ['调试接口', 'JTAG', 'SWD']],
    points: [
      { t: '和 STM32 是"亲戚"', d: '都是 ARM Cortex-M，寄存器风格、HAL 库写法都很像。但函数名和寄存器细节不完全一样，别直接抄 STM32 的代码。' },
      { t: '一切都要省着用', d: '3KB RAM、20KB Flash，选库、写代码时都要考虑大小。' },
      { t: '引脚可以挪', d: '串口、I2C 这些功能能放在不同的引脚上，画板子前查好 AF 表。' },
    ],
  },
  boot: {
    title: 'PY32 启动流程', one: '和 STM32 几乎一样：复位后看 BOOT0，选一块存储器放到地址 0，CPU 直接开跑。不同的是默认用内部时钟，启动更快、更简单。',
    Fig: () => <BootSeqFig steps={PY_BOOT_STEPS} modes={[
      { id: 'flash', t: 'BOOT0 = 0', map: '主 Flash（你的程序）', addr: '0x0800_0000' },
      { id: 'sys', t: 'BOOT0 = 1', map: '系统存储器（出厂 ISP）', addr: '系统存储区', steps: [{ t: '运行出厂 ISP 程序', d: '普冉出厂写好的下载程序，通过串口接收新程序。' }, { t: '用 ISP 工具下载', d: '用普冉官方的 ISP 工具，或者量产烧录器。' }, { t: '下载完成', d: 'BOOT0 回到 0，复位后运行新程序。' }] },
    ]} />,
    diff: [['启动分几步', 'ROM → 二级引导程序 → 你的程序', '直接跑你的程序'], ['时钟准备', '要等 40MHz 晶振起振', '内部时钟，马上就能用'], ['出厂下载程序', 'ROM 里', '系统存储器里（ISP）'], ['启动日志', '打印一大段', '什么都不打印']],
    points: [
      { t: '启动文件来自官方 Pack', d: '在 Keil 里装好普冉的 Pack，新建工程时会自动带上启动文件。' },
      { t: 'RAM 溢出会直接跑飞', d: '全局变量太多、栈不够，现象往往是"一启动就死"。看编译后的 map 文件，确认没超过 3KB。' },
      { t: '选项字节', d: 'PY32 有一块"选项字节"，可以设置读保护、复位引脚功能等。改错了可能导致下载不进去，不确定就别动。' },
    ],
  },
  strapping: {
    title: 'PY32 启动引脚：BOOT0', one: 'PY32 只看一个 BOOT0。而且很多小封装里，BOOT0 和普通引脚共用，甚至没有单独引出来，要配合"选项字节"来设置。',
    Fig: () => <BootPinFig
      pins={[{ id: 'b0', t: 'BOOT0', s: '看你那个封装的引脚图' }]}
      decide={(v) => (!v.b0 ? { t: '运行你的程序', s: '从主 Flash 启动', d: '平时就是这样。自己画板子时 BOOT0 加一个下拉电阻，保证上电是 0。', c: 'var(--ok)', ok: true }
        : { t: 'ISP 下载模式', s: '运行出厂下载程序', d: '可以用串口下载。量产时工厂常用这种方式批量烧录。', c: 'var(--k-ctl)', ok: true })}
      extra="SWD 被代码占用、下载不进去时：按住 RESET（或让下载器“复位下连接”）再下载；实在不行就用 BOOT0 = 1 进 ISP 模式救回来。" />,
    diff: [['有几个启动引脚', '5 个', '1 个（BOOT0）'], ['在哪个脚', '固定的 GPIO', '看封装，有的和普通 IO 共用'], ['救砖方法', '按住 BOOT 再复位，一定能进下载模式', '复位下连接 SWD，或 BOOT0 = 1 进 ISP']],
    points: [
      { t: '先查封装引脚图', d: '同一个型号不同封装，BOOT0 位置可能不同。画板子前务必确认。' },
      { t: '留好"后门"', d: '自己画板子时，把 SWD、RESET、BOOT0 都引出来，出了问题才救得回来。' },
      { t: '别乱改选项字节', d: '设错读保护或者把复位脚改成普通 IO，可能就再也连不上了。' },
    ],
  },
};

export const ADV = { stm32: STM32, py32: PY32 };
