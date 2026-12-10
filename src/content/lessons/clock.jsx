import React, { useState } from 'react';
import { C, Fig, Seg, Range, T } from '../../lessons/kit.jsx';

/*
 * 时钟树：STM32F103 和 ESP32（原版）
 * STM32F103 数值出自 RM0008（时钟树、RCC 寄存器）和 STM32F103x8/xB 数据手册：
 *   HSI 8MHz；HSE 4~16MHz（板上常见 8MHz）；PLL 输入 HSE、HSE/2 或 HSI/2，倍频 ×2~×16，输出最高 72MHz；
 *   SYSCLK / HCLK / PCLK2 最高 72MHz，PCLK1 最高 36MHz；APB 分频不为 1 时定时器时钟 ×2；
 *   ADC 时钟 = PCLK2 ÷ 2/4/6/8，最高 14MHz；USB 要 48MHz（PLL ÷1 或 ÷1.5）；
 *   Flash 等待周期：≤24MHz 0 个，≤48MHz 1 个，≤72MHz 2 个。
 * ESP32 数值出自 ESP32 技术参考手册"复位和时钟"一章、ESP-IDF 时钟树文档：
 *   XTAL 40MHz；PLL 320MHz（CPU 80/160）或 480MHz（CPU 240）；
 *   CPU 用 PLL 时 APB 固定 80MHz，用 XTAL 时 APB = CPU；REF_TICK 1MHz；
 *   UART 时钟可选 APB 或 REF_TICK；Wi-Fi / 蓝牙要求 PLL 在跑。
 */

const BAUD = 115200;
/** 按 1/16 精度的分频器算实际波特率误差（%） */
const baudErr = (fMHz) => {
  const div = (fMHz * 1e6) / (16 * BAUD);
  const q = Math.round(div * 16) / 16;
  if (q < 1) return null;
  return ((fMHz * 1e6) / (16 * q) / BAUD - 1) * 100;
};
const mhz = (f) => (f >= 1 ? `${+f.toFixed(2)}MHz` : `${+(f * 1000).toFixed(1)}kHz`);

/** 一段连线：在选中外设的路径上就高亮 */
function Wire({ d, on, live = true }) {
  return <path d={d} fill="none" stroke={on ? C.acc : C.ink} strokeWidth={on ? 3.4 : 1.6} opacity={live ? (on ? 1 : 0.6) : 0.18} strokeLinejoin="round" />;
}
/** 一个方框 */
function Blk({ x, y, w, h, t, s, on, dark, bad }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="9" fill={dark ? C.dark : C.paper} stroke={bad ? C.bad : on ? C.acc : C.ink} strokeWidth={on || bad ? 2.4 : 1.4} />
      <T x={x + w / 2} y={y + (s ? h / 2 - 3 : h / 2 + 4)} fs={12.5} w={700} c={dark ? '#f6f1e6' : C.ink}>{t}</T>
      {s && <T x={x + w / 2} y={y + h / 2 + 13} fs={10.5} c={dark ? '#d8d2c4' : C.ink2}>{s}</T>}
    </g>
  );
}
/** 线上的频率标签，超标标红 */
const Fq = ({ x, y, f, max, a = 'middle' }) => <T x={x} y={y} a={a} fs={11.5} w={700} mono c={max && f > max + 1e-9 ? C.bad : C.ctl}>{mhz(f)}</T>;

/* ---------------- STM32F103 ---------------- */
function Stm32Tree() {
  const [pllSrc, setPllSrc] = useState('hse');
  const [mul, setMul] = useState(9);
  const [sysSrc, setSysSrc] = useState('pll');
  const [ahb, setAhb] = useState(1);
  const [apb1, setApb1] = useState(2);
  const [apb2, setApb2] = useState(1);
  const [adcDiv, setAdcDiv] = useState(6);
  const [pick, setPick] = useState('usart1');

  const pllIn = pllSrc === 'hse' ? 8 : 4;
  const pll = pllIn * mul;
  const sys = sysSrc === 'pll' ? pll : 8;
  const hclk = sys / ahb;
  const p1 = hclk / apb1, p2 = hclk / apb2;
  const t1 = apb1 === 1 ? p1 : p1 * 2, t2 = apb2 === 1 ? p2 : p2 * 2;
  const adc = p2 / adcDiv;
  const usb = Math.abs(pll / 1.5 - 48) < 1e-9 ? 48 : Math.abs(pll - 48) < 1e-9 ? 48 : null;
  const ws = sys <= 24 ? 0 : sys <= 48 ? 1 : 2;

  const errs = [];
  if (pll > 72) errs.push(`PLL 输出 ${pll}MHz，超过 72MHz 上限`);
  if (p1 > 36) errs.push(`APB1 ${mhz(p1)}，超过 36MHz 上限：把 APB1 分频调大`);
  if (adc > 14) errs.push(`ADC 时钟 ${mhz(adc)}，超过 14MHz 上限：把 ADC 分频调大`);

  // 哪些连线在"当前时钟"上、哪些在选中外设的路径上
  const src = sysSrc === 'pll' ? [pllSrc === 'hse' ? 'hse2pll' : 'hsi2pll', 'pll2sys'] : [sysSrc === 'hse' ? 'hse2sys' : 'hsi2sys'];
  const PATH = {
    cpu: [...src, 'sys', 'cpu'],
    usart1: [...src, 'sys', 'apb2', 'usart1'],
    tim1: [...src, 'sys', 'apb2', 'tim1'],
    adc: [...src, 'sys', 'apb2', 'adc'],
    usart2: [...src, 'sys', 'apb1', 'usart2'],
    tim2: [...src, 'sys', 'apb1', 'tim2'],
    usb: [pllSrc === 'hse' ? 'hse2pll' : 'hsi2pll', 'usb'],
  };
  const on = (id) => PATH[pick].includes(id);
  const pllLive = sysSrc === 'pll' || pick === 'usb';

  const INFO = {
    cpu: ['CPU、DMA、内存', hclk, 72, 'CPU 直接用 HCLK。频率越高，Flash 读取越跟不上，所以要加等待周期。'],
    usart1: ['USART1', p2, 72, `USART1 挂在 APB2 上，输入时钟 ${mhz(p2)}。`],
    usart2: ['USART2', p1, 36, `USART2 挂在 APB1 上，输入时钟只有 ${mhz(p1)}。同样设 115200，分频系数和 USART1 不一样。`],
    tim1: ['TIM1', t2, 72, apb2 === 1 ? `APB2 不分频，定时器时钟就是 ${mhz(t2)}。` : `APB2 分频不为 1，定时器时钟自动 ×2，是 ${mhz(t2)}。`],
    tim2: ['TIM2~4', t1, 72, apb1 === 1 ? `APB1 不分频，定时器时钟就是 ${mhz(t1)}。` : `APB1 分频不为 1，定时器时钟自动 ×2：APB1 只有 ${mhz(p1)}，TIM2 却是 ${mhz(t1)}。这是最容易算错的地方。`],
    adc: ['ADC', adc, 14, `ADC 时钟 = APB2 ÷ ${adcDiv} = ${mhz(adc)}，上限 14MHz。72MHz 时只能 ÷6 得到 12MHz。`],
    usb: ['USB', usb || 0, 48, usb ? 'USB 必须正好 48MHz：PLL 72MHz ÷ 1.5，或 PLL 48MHz ÷ 1。' : `PLL 现在是 ${pll}MHz，÷1 或 ÷1.5 都凑不出 48MHz，USB 用不了。`],
  };
  const [pn, pf, pmax, pd] = INFO[pick];
  const be = pick === 'usart1' ? baudErr(p2) : pick === 'usart2' ? baudErr(p1) : null;

  return (
    <Fig
      controls={<>
        <Seg label="PLL 输入" value={pllSrc} onChange={setPllSrc} options={[['hse', 'HSE 8MHz 晶振'], ['hsi', 'HSI ÷2 = 4MHz']]} />
        <Range label="PLL 倍频" min={2} max={16} value={mul} onChange={setMul} fmt={(v) => `×${v}`} />
        <Seg label="系统时钟用" value={sysSrc} onChange={setSysSrc} options={[['pll', 'PLL'], ['hse', 'HSE'], ['hsi', 'HSI']]} />
        <Seg label="AHB" value={ahb} onChange={setAhb} options={[[1, '÷1'], [2, '÷2'], [4, '÷4']]} />
        <Seg label="APB1" value={apb1} onChange={setApb1} options={[[1, '÷1'], [2, '÷2'], [4, '÷4']]} />
        <Seg label="APB2" value={apb2} onChange={setApb2} options={[[1, '÷1'], [2, '÷2']]} />
        <Seg label="ADC" value={adcDiv} onChange={setAdcDiv} options={[[2, '÷2'], [4, '÷4'], [6, '÷6'], [8, '÷8']]} />
        <Seg label="看哪个外设" value={pick} onChange={setPick} options={[['cpu', 'CPU'], ['usart1', 'USART1'], ['usart2', 'USART2'], ['tim2', 'TIM2'], ['tim1', 'TIM1'], ['adc', 'ADC'], ['usb', 'USB']]} />
      </>}
      caption={<>
        {errs.length > 0 && <span className="bad">{errs.join('；')}。超出手册上限，芯片不保证能稳定工作。<br /></span>}
        <b>{pn}</b> 的输入时钟：<b className={pf > pmax + 1e-9 ? 'bad' : ''}>{pf ? mhz(pf) : '无'}</b>。{pd}
        {be != null && <> 按 115200 波特率算，分频器精度 1/16，实际误差 <b className={Math.abs(be) > 2 ? 'bad' : ''}>{be.toFixed(2)}%</b>（一般要小于 2%）。</>}
        {' '}系统时钟 {mhz(sys)}，Flash 要设 <b>{ws}</b> 个等待周期。
      </>}
    >
      <svg viewBox="0 0 1000 440">
        {/* 时钟源 */}
        <Blk x={10} y={40} w={130} h={50} t="HSE 外部晶振" s="8MHz（4~16MHz）" on={on('hse2pll') || on('hse2sys')} />
        <Blk x={10} y={150} w={130} h={50} t="HSI 内部 RC" s="8MHz，精度约 1%" on={on('hsi2pll') || on('hsi2sys')} />
        {/* HSE → SYSCLK 选择器、→ PLL */}
        <Wire d="M140 65 H400" on={on('hse2sys')} live={sysSrc === 'hse'} />
        <Wire d="M180 65 V95 H210" on={on('hse2pll')} live={pllLive && pllSrc === 'hse'} />
        {/* HSI → SYSCLK 选择器、÷2 → PLL */}
        <Wire d="M140 175 H380 V190 H400" on={on('hsi2sys')} live={sysSrc === 'hsi'} />
        <Wire d="M170 175 V130 H210" on={on('hsi2pll')} live={pllLive && pllSrc === 'hsi'} />
        <T x={176} y={150} a="start" fs={10.5} c={C.ink2}>÷2</T>
        {/* PLL */}
        <Blk x={210} y={78} w={130} h={66} t={`PLL ×${mul}`} s={`输入 ${pllIn}MHz`} on={on('pll2sys') || on('usb')} bad={pll > 72} dark />
        <Wire d="M340 110 H400" on={on('pll2sys')} live={sysSrc === 'pll'} />
        <Fq x={370} y={104} f={pll} max={72} />
        {/* USB */}
        <Wire d="M275 144 V262" on={on('usb')} live={pllLive} />
        <Blk x={220} y={262} w={110} h={44} t={usb ? (Math.abs(pll - 48) < 1e-9 ? 'USB ÷1' : 'USB ÷1.5') : 'USB ÷?'} on={on('usb')} bad={!usb && pick === 'usb'} />
        <T x={340} y={290} a="start" fs={12} c={usb ? C.ink : C.bad} w={600}>{usb ? 'USB 48MHz' : '凑不出 48MHz'}</T>
        {/* SYSCLK 选择器 */}
        <rect x={400} y={40} width={64} height={170} rx="10" fill={C.paper} stroke={C.ink} strokeWidth="1.4" />
        <T x={432} y={118} fs={11.5} w={700}>选择</T>
        <T x={432} y={134} fs={10.5} c={C.ink2}>SYSCLK</T>
        <circle cx={400} cy={sysSrc === 'hse' ? 65 : sysSrc === 'pll' ? 110 : 190} r="5" fill={C.acc} />
        <Wire d="M464 125 H520" on={on('sys')} />
        <Fq x={492} y={118} f={sys} max={72} />
        {/* AHB */}
        <Blk x={520} y={103} w={74} h={44} t={`AHB ÷${ahb}`} on={on('sys')} />
        <Wire d="M594 125 H630" on={on('sys')} />
        <Wire d="M630 125 V60" on={on('apb1')} />
        <Wire d="M630 125 V160" on={on('apb2') || on('cpu')} />
        <Wire d="M630 160 V250" on={on('apb2')} />
        <Fq x={612} y={100} f={hclk} max={72} a="middle" />
        {/* CPU */}
        <Wire d="M630 160 H800" on={on('cpu')} />
        <T x={806} y={164} a="start" fs={12} w={on('cpu') ? 700 : 400}>CPU、DMA、内存</T>
        <Fq x={720} y={154} f={hclk} max={72} />
        {/* APB1 */}
        <Wire d="M630 60 H660" on={on('apb1')} />
        <Blk x={660} y={38} w={74} h={44} t={`APB1 ÷${apb1}`} on={on('apb1')} bad={p1 > 36} />
        <Wire d="M734 60 H770 V35 H800 M770 60 V85 H800" on={on('apb1')} />
        <Fq x={752} y={28} f={p1} max={36} />
        <T x={806} y={39} a="start" fs={12} w={on('usart2') ? 700 : 400}>USART2/3、I2C、SPI2、CAN</T>
        <T x={806} y={89} a="start" fs={12} w={on('tim2') ? 700 : 400}>TIM2~4：{mhz(t1)}{apb1 > 1 ? '（×2）' : ''}</T>
        {/* APB2 */}
        <Wire d="M630 250 H660" on={on('apb2')} />
        <Blk x={660} y={228} w={74} h={44} t={`APB2 ÷${apb2}`} on={on('apb2')} />
        <Wire d="M734 250 H770 V225 H800 M770 250 V275 H800 M770 250 V340 H790" on={on('apb2')} />
        <Fq x={752} y={218} f={p2} max={72} />
        <T x={806} y={229} a="start" fs={12} w={on('usart1') ? 700 : 400}>USART1、SPI1、GPIO</T>
        <T x={806} y={279} a="start" fs={12} w={on('tim1') ? 700 : 400}>TIM1：{mhz(t2)}{apb2 > 1 ? '（×2）' : ''}</T>
        <Blk x={790} y={322} w={70} h={36} t={`ADC ÷${adcDiv}`} on={on('adc')} bad={adc > 14} />
        <Fq x={870} y={345} f={adc} max={14} a="start" />
        {/* 低速时钟 */}
        <Blk x={10} y={330} w={130} h={40} t="LSE 32.768kHz" on={false} />
        <Blk x={10} y={385} w={130} h={40} t="LSI 约 40kHz" on={false} />
        <Wire d="M140 350 H200 M140 405 H200" on={false} />
        <T x={206} y={354} a="start" fs={11.5} c={C.ink2}>RTC 实时时钟</T>
        <T x={206} y={409} a="start" fs={11.5} c={C.ink2}>独立看门狗、RTC（备选）</T>
        {/* 高亮的外设标记 */}
        <T x={994} y={430} a="end" fs={10.5} c={C.ink2}>上限：PLL / AHB / APB2 72MHz，APB1 36MHz，ADC 14MHz（RM0008）</T>
      </svg>
    </Fig>
  );
}

/* ---------------- ESP32 ---------------- */
function Esp32Tree() {
  const [cpuSrc, setCpuSrc] = useState('pll');
  const [cpuF, setCpuF] = useState(240);
  const [xdiv, setXdiv] = useState(1);
  const [uartSrc, setUartSrc] = useState('apb');
  const [pick, setPick] = useState('uart');

  const pllOn = cpuSrc === 'pll';
  const pllF = cpuF === 240 ? 480 : 320;
  const cpu = pllOn ? cpuF : 40 / xdiv;
  const apb = pllOn ? 80 : cpu;
  const uart = uartSrc === 'apb' ? apb : 1;
  const wifi = pllOn;

  const PATH = {
    cpu: [pllOn ? 'pll' : 'xtal2cpu', pllOn ? 'pll2cpu' : '', 'cpu'],
    uart: [pllOn ? 'pll' : 'xtal2cpu', pllOn ? 'pll2cpu' : '', 'apb', uartSrc === 'ref' ? 'ref' : '', 'uart'],
    i2c: [pllOn ? 'pll' : 'xtal2cpu', pllOn ? 'pll2cpu' : '', 'apb', 'i2c'],
    wifi: ['pll', 'wifi'],
  };
  const on = (id) => PATH[pick].includes(id);
  const be = pick === 'uart' ? baudErr(uart) : null;
  const INFO = {
    cpu: ['CPU', cpu, pllOn ? `CPU 用 PLL：${pllF}MHz 分频得到 ${cpu}MHz。在 menuconfig 里设置，ESP-IDF 启动时自动配好。` : `CPU 直接用 40MHz 晶振${xdiv > 1 ? ` ÷${xdiv}` : ''}，PLL 关掉，更省电，但 Wi-Fi 用不了。`],
    uart: ['UART', uart, uartSrc === 'apb' ? `UART 默认用 APB_CLK（${mhz(apb)}）。` : 'UART 用 REF_TICK（1MHz）：CPU 频率怎么变，它都不变，波特率就不受影响；代价是能分出来的波特率有限。'],
    i2c: ['I2C', apb, `I2C、SPI、定时器等大部分外设都用 APB_CLK，现在是 ${mhz(apb)}。`],
    wifi: ['Wi-Fi / 蓝牙', wifi ? 80 : 0, wifi ? '射频要求 PLL 在跑。开着 Wi-Fi 时，电源管理不会把 CPU 降到晶振时钟。' : 'CPU 改用晶振后 PLL 关闭，Wi-Fi、蓝牙都用不了。'],
  };
  const [pn, pf, pd] = INFO[pick];

  return (
    <Fig
      controls={<>
        <Seg label="CPU 时钟来自" value={cpuSrc} onChange={setCpuSrc} options={[['pll', 'PLL'], ['xtal', '40MHz 晶振']]} />
        {pllOn
          ? <Seg label="CPU 频率" value={cpuF} onChange={setCpuF} options={[[80, '80MHz'], [160, '160MHz'], [240, '240MHz']]} />
          : <Seg label="晶振分频" value={xdiv} onChange={setXdiv} options={[[1, '÷1'], [2, '÷2'], [4, '÷4']]} />}
        <Seg label="UART 时钟" value={uartSrc} onChange={setUartSrc} options={[['apb', 'APB_CLK'], ['ref', 'REF_TICK']]} />
        <Seg label="看哪个外设" value={pick} onChange={setPick} options={[['cpu', 'CPU'], ['uart', 'UART'], ['i2c', 'I2C / SPI'], ['wifi', 'Wi-Fi']]} />
      </>}
      caption={<>
        <b>{pn}</b> 的输入时钟：<b className={pf ? '' : 'bad'}>{pf ? mhz(pf) : '无'}</b>。{pd}
        {be != null && <> 按 115200 波特率算，实际误差 <b className={Math.abs(be) > 2 ? 'bad' : ''}>{be.toFixed(2)}%</b>。</>}
        {' '}关键规律：<b>CPU 用 PLL 时，APB 固定 80MHz</b>，CPU 从 80 调到 240，外设时钟不跟着变。
      </>}
    >
      <svg viewBox="0 0 1000 400">
        <Blk x={10} y={60} w={130} h={50} t="XTAL 晶振" s="40MHz（模组里自带）" on={on('pll') || on('xtal2cpu')} />
        <Blk x={10} y={180} w={130} h={44} t="RC_FAST" s="约 8MHz" on={false} />
        <Blk x={10} y={300} w={130} h={44} t="RTC 慢时钟" s="RC 约 150kHz / 32k 晶振" on={false} />
        <T x={150} y={327} a="start" fs={11.5} c={C.ink2}>→ RTC、深度睡眠唤醒定时</T>
        {/* XTAL → PLL、XTAL → CPU 选择 */}
        <Wire d="M140 85 H210" on={on('pll')} live={pllOn} />
        <Wire d="M170 85 V170 H420" on={on('xtal2cpu')} live={!pllOn} />
        <T x={300} y={164} fs={10.5} c={C.ink2}>晶振直接给 CPU{xdiv > 1 && !pllOn ? ` ÷${xdiv}` : ''}</T>
        <Wire d="M140 202 H190 V200 H420" on={false} live={false} />
        <Blk x={210} y={55} w={140} h={60} t="PLL" s={pllOn ? `${pllF}MHz` : '关闭'} on={on('pll')} dark />
        {/* Wi-Fi */}
        <Wire d="M280 55 V22 H760" on={on('wifi')} live={pllOn} />
        <T x={766} y={26} a="start" fs={12} w={on('wifi') ? 700 : 400} c={wifi ? C.ink : C.bad}>Wi-Fi / 蓝牙{wifi ? '' : '（PLL 关了，不能用）'}</T>
        <Wire d="M350 95 H420" on={on('pll2cpu')} live={pllOn} />
        <T x={385} y={88} fs={10.5} c={C.ink2}>÷{pllOn ? pllF / cpuF : ''}</T>
        {/* CPU 选择器 */}
        <rect x={420} y={70} width={64} height={150} rx="10" fill={C.paper} stroke={C.ink} strokeWidth="1.4" />
        <T x={452} y={140} fs={11.5} w={700}>选择</T>
        <T x={452} y={156} fs={10.5} c={C.ink2}>CPU_CLK</T>
        <circle cx={420} cy={pllOn ? 95 : 170} r="5" fill={C.acc} />
        <Wire d="M484 120 H530" on={on('cpu') || on('apb')} />
        <Wire d="M530 120 V75 H800" on={on('cpu')} />
        <Fq x={650} y={68} f={cpu} />
        <T x={806} y={79} a="start" fs={12} w={on('cpu') ? 700 : 400}>CPU（双核）</T>
        {/* APB */}
        <Wire d="M530 120 V170 H560" on={on('apb')} />
        <Blk x={560} y={148} w={110} h={44} t="APB_CLK" s={pllOn ? 'PLL 时固定 80MHz' : '= CPU 时钟'} on={on('apb')} />
        <Wire d="M670 170 H720 V130 H800 M720 170 V210 H800" on={on('apb') && !on('ref')} />
        <Fq x={695} y={162} f={apb} />
        <T x={806} y={134} a="start" fs={12} w={on('uart') && uartSrc === 'apb' ? 700 : 400}>UART{uartSrc === 'apb' ? '（选 APB）' : ''}</T>
        <T x={806} y={214} a="start" fs={12} w={on('i2c') ? 700 : 400}>I2C、SPI、定时器、LEDC</T>
        {/* REF_TICK */}
        <Wire d="M615 192 V270 H640" on={on('ref')} />
        <Blk x={640} y={250} w={110} h={40} t="REF_TICK" s="1MHz" on={on('ref')} />
        <Wire d="M750 270 H780 V290 H800" on={on('ref')} live={uartSrc === 'ref'} />
        <T x={806} y={294} a="start" fs={12} w={on('uart') && uartSrc === 'ref' ? 700 : 400}>UART{uartSrc === 'ref' ? '（选 REF_TICK）' : '（可选）'}</T>
        <T x={994} y={390} a="end" fs={10.5} c={C.ink2}>原版 ESP32。S3、C3 等型号时钟树不同，以对应的技术参考手册为准</T>
      </svg>
    </Fig>
  );
}

function ClockFig() {
  const [chip, setChip] = useState('stm32');
  return (
    <div>
      <div className="clk-switch">
        <Seg label="芯片" value={chip} onChange={setChip} options={[['stm32', 'STM32F103'], ['esp32', 'ESP32']]} />
      </div>
      {chip === 'stm32' ? <Stm32Tree /> : <Esp32Tree />}
    </div>
  );
}

export const CLOCK = {
  after: '/mcu/gpio', path: '/mcu/clock-tree',
  no: '时钟树', kicker: '外设', title: '时钟树：外设的时钟从哪来、为什么不能随便调高', Fig: ClockFig,
  one: '芯片里只有一两个时钟源（晶振、内部 RC），经过 PLL 倍频、再经过一级级分频器，分给 CPU 和各个外设。同一颗芯片上，不同外设拿到的时钟可能不一样，算波特率、定时器之前要先知道它挂在哪条支路上。',
  points: [
    { t: '源头：晶振或内部 RC', d: '外部晶振准，内部 RC 省元件但精度一般 1% 左右。STM32F103 常用 8MHz 晶振，ESP32 模组里是 40MHz 晶振。' },
    { t: 'PLL：把频率倍上去', d: 'PLL 把输入频率乘上一个系数。STM32F103：8MHz × 9 = 72MHz；ESP32：40MHz 倍到 320 或 480MHz，再分频给 CPU。' },
    { t: '分频：分给不同的总线', d: 'STM32 的 CPU 用 HCLK，外设挂在 APB1、APB2 两条总线上，各有自己的分频器和上限（F103 的 APB1 最高 36MHz）。所以 USART1 拿到 72MHz，USART2 只有 36MHz。' },
    { t: '为什么不能随便调高', d: '三个限制：PLL 本身有工作范围；电路每一拍要时间稳定（72MHz 每拍约 13.9ns，144MHz 只剩 6.9ns，来不及就会算错）；Flash、总线、外设也各有速度上限，所以 Flash 要加等待周期、APB1 要分频。' },
    { t: 'STM32：自己配时钟树', d: '在 CubeMX 的 Clock Configuration 里配，生成 SystemClock_Config()。HSE_VALUE 要和板上晶振一致，否则所有波特率都会偏。' },
    { t: 'ESP32：大部分不用管', d: 'menuconfig 里选 CPU 频率，ESP-IDF 启动时配好。CPU 用 PLL 时 APB 固定 80MHz，外设驱动按它来算；UART 还可以选 REF_TICK，CPU 降频时波特率不变。' },
  ],
  pits: [
    { bad: 'USART2 按 72MHz 算波特率', good: 'F103 的 USART2/3 挂在 APB1 上，常见配置只有 36MHz。用 HAL 时它会自动读对，自己写寄存器时要注意。' },
    { bad: '定时器时钟按 APB1 的 36MHz 算', good: 'APB 分频不为 1 时，定时器时钟自动 ×2：APB1 是 36MHz，TIM2 却是 72MHz。' },
    { bad: '板子用的 12MHz 晶振，代码里 HSE_VALUE 还是 8MHz', good: '改成实际晶振频率，并重新算 PLL 倍频，否则系统时钟和所有波特率都不对。' },
    { bad: 'ADC 时钟跟着 72MHz 走', good: 'F103 的 ADC 最高 14MHz，72MHz 时要 ÷6。' },
    { bad: '把 ESP32 的 CPU 降到晶振时钟省电，结果 Wi-Fi 断了', good: 'Wi-Fi、蓝牙需要 PLL。用 ESP-IDF 的电源管理（自动调频），它会在 Wi-Fi 工作时自动保持 PLL。' },
  ],
  ai: '我用 [STM32F103C8T6]，板上晶振 [8MHz]，想让系统跑 [72MHz]。\n请给出完整的时钟树配置：PLL 输入和倍频、AHB / APB1 / APB2 分频、Flash 等待周期、ADC 分频、USB 时钟，\n并列出 [USART1、USART2、TIM2、ADC] 实际拿到的输入时钟，算出 115200 波特率时的误差。\n每个上限请注明出自 RM0008 的哪一节。',
  quiz: [
    { q: 'STM32F103 跑 72MHz，APB1 ÷2，USART2 的输入时钟是？', a: ['72MHz', '36MHz', '8MHz', '144MHz'], ok: 1, why: 'USART2 挂在 APB1 上，72 ÷ 2 = 36MHz。' },
    { q: '同样的配置，TIM2 的时钟是？', a: ['36MHz', '72MHz', '18MHz', '8MHz'], ok: 1, why: 'APB1 分频不为 1，定时器时钟 ×2。' },
    { q: 'ESP32 的 CPU 从 160MHz 改到 240MHz，APB 时钟会？', a: ['变成 120MHz', '保持 80MHz', '变成 240MHz', '变成 40MHz'], ok: 1, why: 'CPU 用 PLL 时，APB 固定 80MHz。' },
    { q: '为什么芯片频率不能无限调高？', a: ['PLL 倍频系数不够大', '电路每一拍需要时间稳定，Flash、总线也有上限', '程序太复杂', '晶振不够大'], ok: 1, why: '一拍的时间太短，信号来不及稳定，就会出错。' },
  ],
};
