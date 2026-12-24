import React, { useState } from 'react';
import { C, Fig, Seg, Range, Toggle, T } from '../../lessons/kit.jsx';

/*
 * 看门狗和 FreeRTOS。
 * 数值来源：ESP-IDF v5.3 源码的 Kconfig（中断看门狗 300ms、任务看门狗 5s、任务看门狗默认只打印不复位、
 * 系统节拍 100Hz）和 FreeRTOSConfig.h（25 个优先级）；ESP-IDF 文档（栈大小按字节、空闲任务被看门狗监视）。
 * STM32F103 独立看门狗：时间 = 分频 × (重装值 + 1) ÷ LSI，LSI 典型 40kHz、范围 30~60kHz（来自公开资料引用的手册值）。
 */

/* =========================================================
 * 看门狗：计数、喂狗、复位
 * ========================================================= */
const END = 12, HANG = 4, BOOT = 0.6;
const WD = {
  ok: { n: '一切正常', d: '主循环每 1 秒喂一次。' },
  hang: { n: '主循环卡死', d: '第 4 秒，程序陷在等待传感器的 while 里出不来。' },
  isr: { n: '在定时中断里喂狗', d: '第 4 秒主循环卡死，但定时中断还在跑，照样喂狗。' },
  task: { n: '通信任务卡死', d: '第 4 秒通信任务卡住，主循环还活着，继续喂狗。' },
};
/** 返回喂狗时刻、复位时刻。fix = 每个任务都报到，到齐了才喂 */
export function wdSim(mode, to, fix) {
  // 用整数步（每步 0.05 秒）算，避免小数误差
  const feeds = [], resets = [], lim = Math.round(to * 20), boot = Math.round(BOOT * 20);
  let start = 0, last = 0, hung = false, broken = mode !== 'ok';
  for (let k = 1; k <= END * 20; k += 1) {
    if (k < start) continue;
    if (broken && k >= HANG * 20) hung = true;
    const alive = !hung || ((mode === 'isr' || mode === 'task') && !fix);
    if (alive && k > start && (k - start) % 20 === 0 && k - last <= lim) { feeds.push(k / 20); last = k; } else if (k - last >= lim) {
      resets.push(k / 20); start = k + boot; last = start;
      if (hung) { hung = false; broken = false; } // 复位后重新跑起来，当作毛病暂时没再出现
    }
  }
  return { feeds, resets };
}
function WdtFig() {
  const [mode, setMode] = useState('hang');
  const [to, setTo] = useState(2);
  const [fix, setFix] = useState(false);
  const { feeds, resets } = wdSim(mode, to, fix);
  const X = (t) => 90 + (t / END) * 860, Y = (v) => 190 - (v / to) * 120;
  const marks = [...feeds.map((t) => [t, 'f']), ...resets.map((t) => [t, 'r'])].sort((a, b) => a[0] - b[0]);
  let d = `M${X(0)} ${Y(to)}`, prev = 0;
  marks.forEach(([t, k]) => {
    d += ` L${X(t)} ${Y(k === 'r' ? 0 : to - (t - prev))}`;
    if (k === 'f') { d += ` V${Y(to)}`; prev = t; } else { prev = t + BOOT; d += ` H${X(Math.min(END, prev))} V${Y(to)}`; }
  });
  if (prev < END) d += ` L${X(END)} ${Y(Math.max(0, to - (END - prev)))}`;
  const tight = to < 1;
  const blind = !tight && mode !== 'ok' && !resets.length;
  const canFix = mode === 'isr' || mode === 'task';
  // STM32F103 独立看门狗的寄存器取值
  const pre = [4, 8, 16, 32, 64, 128, 256].find((p) => (to * 40000) / p <= 4096);
  const rl = Math.round((to * 40000) / pre) - 1;
  return (
    <Fig
      controls={<>
        <Seg label="情况" value={mode} onChange={setMode} options={Object.entries(WD).map(([k, w]) => [k, w.n])} />
        <Range label="超时时间" value={to} onChange={setTo} min={0.5} max={5} step={0.5} fmt={(v) => `${v.toFixed(1)}s`} />
        {canFix && <Toggle on={fix} onChange={setFix}>每个任务都报到，到齐才喂</Toggle>}
      </>}
      caption={<>{WD[mode].d}{' '}{tight
        ? <span className="bad">超时设得比喂狗间隔还短，程序明明正常，却被反复复位。</span>
        : blind
          ? <span className="bad">看门狗一直被喂，发现不了问题，设备就这样"半死不活"地挂着。</span>
          : mode === 'ok' ? <>计数每次都在归零之前被重新装满，看门狗不动作。</> : <>没人喂狗，计数减到 0，芯片在 <b>{resets[0].toFixed(1)} 秒</b>被复位，重新开始工作。</>}
        <br /><span style={{ fontSize: 13, color: 'var(--ink-3)' }}>STM32F103 上设 {to.toFixed(1)} 秒：分频 {pre}，重装值 {rl}。它用的内部时钟不准（30~60kHz），实际可能是 {(to * 40 / 60).toFixed(2)}~{(to * 40 / 30).toFixed(2)} 秒。</span></>}
    >
      <svg viewBox="0 0 1000 270">
        <T x={90} y={30} a="start" fs={13} w={600} c={C.ink}>看门狗的倒计时（喂一次就装满，减到 0 就复位）</T>
        {mode !== 'ok' && !tight && <><rect x={X(HANG)} y={44} width={X(resets.find((r) => r >= HANG) ?? END) - X(HANG)} height={146} fill={C.bad} opacity="0.09" /><T x={X(HANG) + 6} y={60} a="start" fs={12} w={600} c={C.bad}>卡住了</T></>}
        <path d={`M90 ${Y(to)} V190 H950`} stroke={C.rule} fill="none" />
        <T x={82} y={Y(to) + 4} a="end" fs={12}>{to.toFixed(1)}s</T>
        <T x={82} y={194} a="end" fs={12}>0</T>
        <path d={d} fill="none" stroke={C.acc} strokeWidth="2.6" strokeLinejoin="round" />
        {feeds.map((t) => <path key={t} d={`M${X(t)} 212 l-5 9 h10 Z`} fill={C.ok} />)}
        {resets.map((t) => <g key={t}><circle cx={X(t)} cy={190} r="6" fill={C.bad} />{resets.length < 4 && <T x={X(t) + 9} y={180} a="start" fs={12.5} w={700} c={C.bad}>复位</T>}</g>)}
        <T x={82} y={222} a="end" fs={12} c={C.ok}>喂狗</T>
        {[0, 2, 4, 6, 8, 10, 12].map((t) => <T key={t} x={X(t)} y={246} fs={12}>{t}s</T>)}
      </svg>
    </Fig>
  );
}

/* =========================================================
 * FreeRTOS：任务调度时间轴
 * ========================================================= */
const TASKS = [
  { id: 0, n: '读按键', per: 10, run: 1, col: 'var(--accent)' },
  { id: 1, n: '读传感器', per: 25, run: 4, col: 'var(--k-ctl)' },
  { id: 2, n: '刷屏幕', per: 50, run: 22, col: 'var(--k-dig)' },
];
const LEN = 100;
/** 每毫秒一格。mode: loop = 裸机大循环，rtos = 抢占调度；hi = 刷屏优先级最高；spin = 刷屏里忙等不让出 */
export function rtosSim(mode, hi, spin) {
  const st = TASKS.map((t) => ({ left: 0, rel: 0 }));
  const slots = [], lat = [0, 0, 0], done = [0, 0, 0], lost = [0, 0, 0];
  const order = hi ? [2, 0, 1] : [0, 1, 2];
  let cur = -1, scan = 0;
  for (let ms = 0; ms < LEN; ms += 1) {
    TASKS.forEach((t) => {
      if (ms % t.per === 0) {
        if (st[t.id].left > 0) lost[t.id] += 1;
        else { st[t.id].left = t.id === 2 && spin ? Infinity : t.run; st[t.id].rel = ms; }
      }
    });
    let pick = -1;
    if (mode === 'loop') {
      if (cur >= 0 && st[cur].left > 0) pick = cur;
      else for (let k = 0; k < 3; k += 1) { const c = (scan + k) % 3; if (st[c].left > 0) { pick = c; scan = (c + 1) % 3; break; } }
    } else pick = order.find((k) => st[k].left > 0) ?? -1;
    cur = pick;
    slots.push(pick);
    if (pick >= 0) {
      st[pick].left -= 1;
      if (st[pick].left <= 0) { lat[pick] = Math.max(lat[pick], ms + 1 - st[pick].rel); done[pick] += 1; }
    }
  }
  TASKS.forEach((t) => { if (st[t.id].left > 0) lat[t.id] = Math.max(lat[t.id], LEN - st[t.id].rel); });
  return { slots, lat, done, lost, idle: slots.filter((s) => s < 0).length };
}
function RtosFig() {
  const [mode, setMode] = useState('loop');
  const [hi, setHi] = useState(false);
  const [spin, setSpin] = useState(false);
  const h = mode === 'rtos' && hi;
  const R = rtosSim(mode, h, spin);
  const X = (ms) => 150 + ms * 8, row = (i) => 60 + i * 46;
  const bars = [];
  for (let i = 0; i < LEN;) { let j = i; while (j < LEN && R.slots[j] === R.slots[i]) j += 1; bars.push([R.slots[i], i, j]); i = j; }
  const dead = R.done[0] === 0 || R.lost[0] >= 5;
  let note;
  if (spin && mode === 'loop') note = <span className="bad">刷屏里写了死等，大循环停在那里，按键和传感器再也轮不到。</span>;
  else if (spin && h) note = <span className="bad">优先级最高的任务死等不让出，其他任务全部饿死，空闲任务也跑不了，任务看门狗会报警。</span>;
  else if (spin) note = <><b>按键和传感器还正常</b>，因为它们优先级更高、能抢占。<span className="bad">但空闲任务一直跑不了，约 5 秒后任务看门狗报警。</span>等待要用 vTaskDelay 或等队列，把 CPU 让出来。</>;
  else if (mode === 'loop') note = <>大循环一件一件做。刷屏一次要 22ms，这期间按键只能等，最久 <b>{R.lat[0]}ms</b> 才处理完，还漏掉了 {R.lost[0]} 次。</>;
  else if (h) note = <><span className="bad">把刷屏设成最高优先级，</span>按键又要等它，最久 {R.lat[0]}ms。用了 RTOS，优先级排错了也没用。</>;
  else note = <>按键优先级最高，来了就打断刷屏，最久 <b>{R.lat[0]}ms</b> 就处理完；刷屏被切成几段，但也按时完成。CPU 还有 {R.idle}% 空闲。</>;
  return (
    <Fig
      controls={<>
        <Seg label="写法" value={mode} onChange={setMode} options={[['loop', '一个大循环'], ['rtos', 'FreeRTOS 多任务']]} />
        {mode === 'rtos' && <Seg label="刷屏的优先级" value={hi} onChange={setHi} options={[[false, '最低'], [true, '最高']]} />}
        <Toggle on={spin} onChange={setSpin} tone="bad">刷屏里死等，不让出 CPU</Toggle>
      </>}
      caption={note}
    >
      <svg viewBox="0 0 1000 290">
        <T x={150} y={28} a="start" fs={13} w={600} c={C.ink}>100 毫秒里，CPU 在干什么（单核）</T>
        {TASKS.map((t) => (
          <g key={t.id}>
            <T x={138} y={row(t.id) + 14} a="end" fs={13} w={600} c={C.ink}>{t.n}</T>
            <T x={138} y={row(t.id) + 30} a="end" fs={11.5}>{`每 ${t.per}ms，要 ${t.run}ms`}</T>
            <rect x={150} y={row(t.id)} width={800} height={30} rx={4} fill={C.lo} />
            {Array.from({ length: Math.ceil(LEN / t.per) }, (_, k) => <path key={k} d={`M${X(k * t.per)} ${row(t.id) - 5} V${row(t.id) + 30}`} stroke={C.mute} strokeWidth="1" strokeDasharray="2 2" />)}
          </g>
        ))}
        <T x={138} y={row(3) + 20} a="end" fs={13} w={600} c={C.mute}>空闲任务</T>
        <rect x={150} y={row(3)} width={800} height={30} rx={4} fill={C.lo} />
        {bars.map(([id, a, b]) => <rect key={a} x={X(a)} y={row(id < 0 ? 3 : id)} width={(b - a) * 8 - 0.6} height={30} rx={2} fill={id < 0 ? C.mute : TASKS[id].col} opacity={id < 0 ? 0.4 : 1} />)}
        {[0, 20, 40, 60, 80, 100].map((t) => <T key={t} x={X(t)} y={254} fs={12}>{t}ms</T>)}
        <T x={150} y={280} a="start" fs={13} w={700} c={dead || R.lat[0] > 10 ? C.bad : C.ok}>{dead ? '按键没反应了' : `按键最久 ${R.lat[0]}ms 处理完${R.lost[0] ? `，漏掉 ${R.lost[0]} 次` : ''}`}</T>
        <T x={950} y={280} a="end" fs={12}>竖虚线 = 这件事该做的时刻</T>
      </svg>
    </Fig>
  );
}

export const RUN = [
  {
    after: '/mcu/lowpower', path: '/mcu/watchdog',
    no: '看门狗', kicker: '外设', title: '看门狗：程序卡死了，自己爬起来', Fig: WdtFig,
    one: '看门狗是一个往下数的计数器。程序正常时定期把它装满，这叫"喂狗"；程序卡死、没人喂，它数到 0 就把芯片复位。装在现场、没人能按复位键的设备，都该开它。',
    points: [
      { t: '喂狗的位置最重要', d: '放在主循环里、所有关键步骤都做完之后，只喂一次。到处都喂，等于没有看门狗。' },
      { t: '别在定时中断里喂', d: '主循环卡死时，中断往往还在跑。在中断里喂狗，它永远发现不了问题。' },
      { t: '多任务：到齐了才喂', d: '每个任务干完活就举手（置一个标志），由一个监督任务检查，全部举手才喂狗、再清掉标志。' },
      { t: '超时设多长', d: '取最慢一次循环时间的 2~3 倍以上。擦写 Flash、连 Wi-Fi 可能要几秒，要算进去。' },
      { t: 'STM32：独立看门狗 IWDG', d: '用自己的内部低速时钟，主时钟停了也能工作，开启后软件关不掉。这个时钟不准，时间要留足余量。另有窗口看门狗 WWDG，喂得太早也会复位。' },
      { t: 'ESP32：默认就开着两种', d: '中断看门狗：中断被挡住约 300ms 就触发崩溃重启。任务看门狗：空闲任务 5 秒没机会运行就报警。ESP-IDF 默认只打印警告、不复位，产品里要打开"超时后 panic"。' },
      { t: '复位之后要留下线索', d: '开机先读复位原因：STM32 看 RCC_CSR 的标志，ESP32 用 esp_reset_reason()。把次数和原因存进 Flash，才知道现场发生过什么。' },
    ],
    pits: [
      { bad: '一调试就复位', good: '停在断点时看门狗还在数。STM32 在 DBGMCU 里设置"调试暂停时看门狗也停"' },
      { bad: 'while (!传感器就绪); 一直等', good: '所有等待都要有超时，超时就报错或重试。看门狗是最后一道防线，不是用来代替超时的' },
      { bad: '看门狗反复复位，以为修好了', good: '它只是让设备重新跑起来，毛病还在。一定要记录原因，再去找根源' },
      { bad: 'OTA 升级到一半被看门狗复位', good: '擦写大块 Flash 时分段做，每段之间喂狗；同时保证升级中断后还能从旧版本启动' },
    ],
    ai: '我的[STM32F103 / ESP32]程序会偶尔卡死，运行[几小时到几天]出现一次。主循环做这些事：[列出]，有这些中断或任务：[列出]。\n请：1）找出代码里所有可能一直等下去的地方，逐个加上超时；2）设计喂狗方案，保证任何一个任务卡住都能发现；\n3）算出看门狗的分频和重装值，超时约[2]秒；4）写出开机读取并保存复位原因的代码。\n代码如下：[粘贴]',
    quiz: [
      { q: '为什么不该在定时器中断里喂狗？', a: ['中断太快', '主循环卡死时中断还在跑，看门狗发现不了', '会耗电', '中断里不能写寄存器'], ok: 1, why: '看门狗要证明的是"主要工作还在正常做"，中断证明不了。' },
      { q: 'STM32F103 的独立看门狗设成 2 秒，实际可能是？', a: ['正好 2 秒', '约 1.3~2.7 秒', '约 1.99~2.01 秒', '20 秒'], ok: 1, why: '它的内部低速时钟在 30~60kHz 之间，误差很大，所以要留余量。' },
      { q: 'ESP-IDF 日志出现 "Task watchdog got triggered"，最可能是？', a: ['电压不够', '有任务一直占着 CPU 不让出', 'Flash 坏了', '波特率不对'], ok: 1, why: '空闲任务长时间没机会运行，说明有任务在死循环里没有 delay。' },
    ],
  },
  {
    after: '/mcu/lowpower', path: '/mcu/rtos',
    no: 'FreeRTOS', kicker: '外设', title: 'FreeRTOS：几件事怎么同时做', Fig: RtosFig,
    one: '单核芯片一次只能做一件事。FreeRTOS 把工作拆成几个"任务"，按优先级飞快地切换，急的先做，看起来就像同时进行。ESP32 的程序本来就跑在它上面，哪怕你只写了 loop()。',
    points: [
      { t: '任务 = 一个死循环加一份栈', d: '每个任务是一个不返回的函数，有自己的栈和优先级。里面必须有会"等待"的语句，比如 vTaskDelay、等队列。' },
      { t: '优先级高的先跑', d: '高优先级的一就绪，立刻打断低优先级的。数字越大越优先，ESP-IDF 是 0~24。同优先级的轮流跑。' },
      { t: '优先级怎么排', d: '又急又短的排高（按键、电机控制、收数据），又慢又长的排低（刷屏、写日志、存 SD 卡）。' },
      { t: '队列：任务之间传数据', d: '一个往里放，一个往外取，没有数据时取的那个自动睡着，不占 CPU。比用全局变量加标志位可靠得多。' },
      { t: '互斥锁：同一样东西排队用', d: '两个任务都要用 I2C 或串口时，先拿锁、用完还锁。拿着锁的时间要短，别拿着锁去 delay。' },
      { t: '中断里只做通知', d: '中断里用名字带 FromISR 的函数发个信号，真正的处理放到任务里做。' },
      { t: '栈要给够', d: '不够会踩坏别人的内存，表现为莫名其妙的崩溃。先给大一点（用 printf 的至少 3~4KB），再用 uxTaskGetStackHighWaterMark 看最少剩多少，留两三成。' },
      { t: '什么时候不需要它', d: '只有两三件简单的事、内存只有几 KB 的芯片（比如 PY32F002），用"大循环 + 状态机 + 中断"更简单。' },
    ],
    pits: [
      { bad: 'vTaskDelay(1000)，以为是 1 秒', good: '参数是节拍数。ESP-IDF 默认一拍 10ms，1000 就是 10 秒。写 vTaskDelay(pdMS_TO_TICKS(1000))' },
      { bad: '在 ESP-IDF 里写 pdMS_TO_TICKS(5)，结果没有延时', good: '默认一拍 10ms，5ms 会被算成 0 拍。至少延时一拍，或把节拍改成 1000Hz' },
      { bad: '栈大小照抄别的平台的例子', good: 'ESP-IDF 按字节算，原版 FreeRTOS（STM32 上常用）按字算，1 个字是 4 字节，差 4 倍' },
      { bad: '任务函数执行完直接 return', good: '会崩溃。要么一直循环，要么最后调用 vTaskDelete(NULL)' },
      { bad: '低优先级拿着锁，高优先级一直等', good: '这叫优先级反转。用互斥锁（带优先级继承），不要用二值信号量代替' },
    ],
    ai: '我要在[ESP32，ESP-IDF]上同时做这些事：[每 10ms 读按键；每秒读一次温湿度；刷新 OLED；Wi-Fi 上报]。\n请帮我：1）拆成任务，用表格列出每个任务的优先级、周期、栈大小（注明单位）和理由；2）说明任务之间用队列、信号量还是互斥锁；\n3）指出哪些外设是共用的、怎么加锁；4）写出框架代码，所有等待都要有超时，延时用 pdMS_TO_TICKS。',
    quiz: [
      { q: '任务里写 while(1) { 读传感器; }，没有任何 delay，会怎样？', a: ['更快更好', '一直占着 CPU，同级和低优先级任务受影响，看门狗报警', '自动省电', '没有影响'], ok: 1, why: '任务不主动等待，比它优先级低的就永远没机会，包括空闲任务。' },
      { q: 'ESP-IDF 默认设置下，vTaskDelay(100) 是多久？', a: ['100 微秒', '100 毫秒', '1 秒', '100 秒'], ok: 2, why: '默认 100Hz，一拍 10ms，100 拍就是 1 秒。' },
      { q: '两个任务都要用同一条 I2C 总线，应该？', a: ['各用各的', '用互斥锁，轮流使用', '提高优先级', '关掉一个'], ok: 1, why: '同时操作会把时序打乱。拿到锁的先用，用完再给别人。' },
    ],
  },
];
