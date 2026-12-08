import React from 'react';
// STM32F103C8T6 "蓝色小板"（Blue Pill）。和 ESP32 不同的地方才写在这里。

const BOOT_STAGES = [
  {
    k: 'rom', color: 'var(--k-ctl)', title: '看 BOOT0', tag: '硬件 · 复位那一瞬间',
    text: 'STM32 没有 ESP32 那样的多级引导。复位那一刻，芯片只看 BOOT0 引脚：是 0 就直接跑 Flash 里的程序；是 1 就进入芯片自带的串口下载程序。',
  },
  {
    k: 'app', color: 'var(--ok)', title: '你的程序', tag: 'main() · 从 Flash 开头 0x08000000',
    text: '先跑一小段启动代码（设置好栈和时钟），然后进入 main()，最后一直在 while(1) 里循环。整个过程是微秒级的。',
  },
];
const BOOT_LOG = [
  { s: 'rom', t: '（这里什么都不会打印）', note: 'STM32 复位时不会自己输出任何信息' },
  { s: 'app', t: 'Hello from STM32!', note: '第一行就是你自己 printf 的' },
  { s: 'app', t: 'tick 1', note: '' },
  { s: 'app', t: 'tick 2', note: '' },
];

const PIN_CATS = {
  safe: { label: '放心用', color: '#2c7a4b', text: '普通引脚，输入输出都行。很多还能扛 5V（数据手册里标 FT 的）。' },
  adc: { label: '能读模拟量', color: '#2f6fb5', text: '可以当普通引脚，也能读模拟电压（ADC）。这些脚不耐 5V，别直接接 5V 信号。' },
  uart: { label: '串口 1', color: '#0d7d8a', text: 'USART1。接一个 USB 转串口模块，电脑上就能看到打印信息；串口下载也走这两根线。' },
  jtag: { label: '默认被占用', color: '#d9822b', text: '上电默认是 JTAG 调试引脚。要当普通引脚用，得先关掉 JTAG（只保留 SWD）。在 CubeMX 里把 Debug 选成 Serial Wire 就行。' },
  usb: { label: '别碰', color: '#b24a2c', text: '接着 USB 口或者晶振，当普通引脚用会出各种怪问题。' },
  weak: { label: '小电流', color: '#7a4fb3', text: '这几个脚只能输出很小的电流（几毫安），只适合点个小灯或者做输入。' },
  power: { label: '电源', color: '#7a7466', text: '电源和复位，不是普通信号引脚。' },
};
const CAT = {
  A0: 'adc', A1: 'adc', A2: 'adc', A3: 'adc', A4: 'adc', A5: 'adc', A6: 'adc', A7: 'adc', B0: 'adc', B1: 'adc',
  A9: 'uart', A10: 'uart', A15: 'jtag', B3: 'jtag', B4: 'jtag', A11: 'usb', A12: 'usb', C14: 'usb', C15: 'usb', C13: 'weak',
  '5V': 'power', G: 'power', '3.3': 'power', R: 'power', VB: 'power',
};
const NOTE = {
  C13: '板载 LED 接在这里，输出低电平时灯亮。',
  C14: '接着 32.768kHz 晶振（给实时时钟用）。',
  C15: '接着 32.768kHz 晶振（给实时时钟用）。',
  A11: 'USB 的 D- 数据线。',
  A12: 'USB 的 D+ 数据线，板子上还接了一个上拉电阻。',
  A9: 'USART1 的 TX，接 USB 转串口模块的 RX。',
  A10: 'USART1 的 RX，接 USB 转串口模块的 TX。',
  A2: 'USART2 的 TX，接 GPS 之类的串口模块常用。',
  A3: 'USART2 的 RX。',
  A5: 'SPI1 的 SCK（时钟）。',
  A6: 'SPI1 的 MISO。',
  A7: 'SPI1 的 MOSI。',
  B6: 'I2C1 的 SCL，接 OLED、传感器常用。',
  B7: 'I2C1 的 SDA。',
  B10: 'I2C2 的 SCL，也是 USART3 的 TX。',
  B11: 'I2C2 的 SDA，也是 USART3 的 RX。',
  A0: '定时器 2 通道 1，可以输出 PWM；也能读模拟量。',
  '5V': 'USB 的 5V。也可以从这里给板子供电。',
  '3.3': '稳压后的 3.3V，可以给小模块供电。',
  G: '地。所有设备的 GND 都要接在一起。',
  R: '复位脚，拉低就重启。',
  VB: '备用电池，给实时时钟供电。一般不用管。',
};
const row = (s) => s.split(' ').map((name) => ({ name }));

export default {
  id: 'stm32',
  name: 'STM32',
  board: 'STM32F103C8T6 蓝色小板',
  maker: '意法半导体 ST · 欧洲',
  tagline: '工业界最常见，资料最多',
  facts: ['72 MHz 单核', '64 KB Flash', '没有无线', '要用 ST-Link 下载', 'AI 很熟'],
  intro: 'STM32 是用得最多的单片机系列之一，工厂设备、电机、仪器里到处都是。这块"蓝色小板"十几块钱，芯片是 STM32F103C8T6。和 ESP32 比，它没有 Wi-Fi，程序和内存都在芯片里面，下载要用一个叫 ST-Link 的小工具。',
  has3d: false,
  board2d: {
    color: '#1f4e9c', pins: [20, 20],
    parts: {
      mcu: { x: 400, y: 90, w: 120, h: 120, kind: 'chip', label: 'STM32', sub: 'F103C8T6' },
      xtal8: { x: 236, y: 80, w: 72, h: 30, kind: 'xtal', label: '8M' },
      xtal32: { x: 576, y: 186, w: 48, h: 22, kind: 'xtal', label: '32k' },
      swd: { x: 884, y: 96, w: 34, h: 108, kind: 'hdr' },
      jumpers: { x: 650, y: 88, w: 84, h: 58, kind: 'jumper' },
      btn_reset: { x: 214, y: 156, w: 58, h: 58, kind: 'btn' },
      usb: { x: 18, y: 120, w: 60, h: 60, kind: 'usb' },
      ldo: { x: 108, y: 78, w: 58, h: 36, kind: 'ic', label: '662K' },
      led_pc13: { x: 150, y: 192, w: 20, h: 12, kind: 'led', color: '#3ecf6e' },
      led_pwr: { x: 110, y: 192, w: 20, h: 12, kind: 'led', color: '#ff5a4f' },
    },
  },
  analogy: [
    { icon: 'cpu', pc: 'CPU', pcSpec: '约 3 GHz · 8 核', esp: 'STM32 芯片', espSpec: '72 MHz · 1 核', part: 'mcu', note: '慢，但控制电机、读传感器足够了' },
    { icon: 'disk', pc: '硬盘', pcSpec: '512 GB', esp: 'Flash', espSpec: '64 KB · 在芯片里', part: 'mcu', note: '只有 ESP32 的六十分之一，C 语言程序够用' },
    { icon: 'ram', pc: '内存', pcSpec: '16 GB', esp: 'RAM', espSpec: '20 KB', part: 'mcu', note: '运行时的草稿纸，很小，别开大数组' },
    { icon: 'rom', pc: 'BIOS 开机自检', pcSpec: '主板自带', esp: '系统存储器', espSpec: '芯片自带', part: 'jumpers', note: '里面是出厂的串口下载程序，BOOT0=1 时才运行' },
    { icon: 'wifi', pc: '网卡', pcSpec: 'Wi-Fi / 网线', esp: '没有', espSpec: '—', part: null, na: true, note: '要联网得另外接 ESP-01 这类模块' },
    { icon: 'power', pc: '电源适配器', pcSpec: '220V → 19V', esp: '稳压芯片', espSpec: '5V → 3.3V', part: 'ldo', note: '电流只有一两百毫安，带不动电机' },
    { icon: 'io', pc: 'USB 口 · 键盘 · 屏幕', pcSpec: '连接外面的世界', esp: '引脚 GPIO', espSpec: '32 个', part: null, note: '名字是 PA0、PB12 这种：字母是组，数字是编号', link: 'pins' },
  ],
  parts: [
    { id: 'mcu', name: 'STM32F103C8T6 芯片', role: '大脑', text: '72MHz 的 ARM Cortex-M3。程序（Flash 64KB）和内存（RAM 20KB）都在这颗芯片里，不像 ESP32 要外挂一颗 Flash。' },
    { id: 'xtal8', name: '8MHz 晶振', role: '节拍器', text: '芯片内部把 8MHz 倍频到 72MHz。用 USB、要求时间准的时候必须靠它，芯片内部的时钟不够准。' },
    { id: 'xtal32', name: '32.768kHz 晶振', role: '手表', text: '给实时时钟（RTC）用，一秒正好振 32768 次。它占用了 PC14、PC15 两个脚。' },
    { id: 'swd', name: 'SWD 下载口', role: '下载 + 调试', text: '板子一头的四根针：3.3V、SWDIO、SWCLK、GND。接上 ST-Link 就能下载程序、打断点。这是 STM32 最常用的下载方式。' },
    { id: 'jumpers', name: 'BOOT0 / BOOT1 跳线', role: '选择启动方式', text: '两个跳线帽，平时都插在 0。把 BOOT0 插到 1 再按复位，芯片会运行出厂的串口下载程序。用 ST-Link 下载时不用动它。' },
    { id: 'btn_reset', name: 'RESET 键', role: '重启', text: '按一下，程序从头开始跑。相当于 ESP32 的 EN 键。' },
    { id: 'usb', name: 'Micro USB 口', role: '只供电', text: '这块板子的 USB 口默认只能供电，传不了程序：芯片出厂没有 USB 下载功能，板上也没有 ESP32 那样的 USB 转串口芯片。' },
    { id: 'ldo', name: '稳压芯片', role: '5V → 3.3V', text: '把 USB 的 5V 降到 3.3V。电流有限，带不动电机和舵机。' },
    { id: 'led_pc13', name: 'PC13 板载灯', role: '测试用', text: '接在 PC13 上，输出低电平时亮（和直觉相反）。第一个程序一般就是让它闪。' },
    { id: 'led_pwr', name: '电源灯', role: '指示', text: '插上电就亮。不亮先换线、换 USB 口。' },
  ],

  periph: {
    led: { pins: '板载灯在 PC13；外接可以用 PB12~PB15 这类普通引脚', ai: '让 PC13 的板载 LED 每秒闪一次（低电平亮）' },
    btn: { pins: 'PB12~PB15、PA8 这类普通引脚', ai: '按钮接在 PB12 和 GND 之间，开内部上拉，按一下翻转 PC13 的灯' },
    servo: { pins: '要用定时器通道，比如 PA0~PA3（定时器 2）、PA6/PA7（定时器 3）', ai: '用定时器 2 通道 1（PA0）输出 50Hz PWM，控制 SG90 舵机来回转' },
    pot: { how: '把 0~3.3V 之间连续变化的电压，变成 0~4095 之间的一个数字（12 位 ADC）。', pins: 'PA0~PA7、PB0、PB1', ai: '电位器接 PA1，用 ADC1 每 100ms 读一次，换算成百分比用串口打印' },
    oled: { pins: 'I2C1：SCL = PB6，SDA = PB7', ai: '用 I2C1（PB6 SCL、PB7 SDA）驱动 SSD1306 OLED，显示一行字' },
    sd: { pins: 'SPI1：SCK PA5 · MISO PA6 · MOSI PA7 · CS 比如 PA4', ai: '用 SPI1 接 microSD 卡模块（CS 接 PA4），用 FatFs 写一个文本文件' },
    gps: { pins: 'USART2：TX = PA2，RX = PA3（USART1 留给打印）', ai: '用 USART2（PA2/PA3，9600 波特率）接收 GPS 模块的数据并解析经纬度' },
    phone: { na: '这颗芯片没有 Wi-Fi 和蓝牙。要联网，可以外接一块 ESP-01 模块（通过串口发 AT 指令控制），或者直接换 ESP32。' },
  },
  pins: {
    lede: '板子两边各 20 个引脚。名字是 PA0、PB12 这种：字母是"组"，数字是编号，板子上省略了前面的 P。',
    rows: { top: row('G G 3.3 R B11 B10 B1 B0 A7 A6 A5 A4 A3 A2 A1 A0 C15 C14 C13 VB'), bottom: row('B12 B13 B14 B15 A8 A9 A10 A11 A12 A15 B3 B4 B5 B6 B7 B8 B9 5V G 3.3') },
    cats: PIN_CATS,
    catOf: (p) => CAT[p.name] || 'safe',
    noteOf: (p) => NOTE[p.name] || '',
    label: (p) => (/^[ABC]\d/.test(p.name) ? `P${p.name}` : p.name),
    def: { row: 'top', i: 18 }, art: 'stm32',
    note: '示意图：不同厂家的蓝色小板引脚顺序可能略有不同，以板子上的丝印为准。',
  },

  upload: {
    lede: 'STM32 最常用的下载方式是 ST-Link：一个 U 盘大小的下载器，两根信号线接到板子的 SWD 口上。',
    steps: [
      { k: 'compile', title: '编译', who: '电脑', text: '在 STM32CubeIDE 或 Keil 里点"编译"，代码被翻译成 .hex / .bin 文件。', see: 'Build Finished. 0 errors, 0 warnings.' },
      { k: 'reset', title: '叫停芯片', who: 'ST-Link → 板子', text: 'ST-Link 通过 SWD 两根线（SWDIO、SWCLK）直接接管芯片，让它停下来。不用按任何键，也不用管 BOOT0。', see: 'ST-LINK: connected to target via SWD' },
      { k: 'write', title: '写入 Flash', who: '板子', text: '先擦掉旧程序，再把新程序写进芯片内部的 Flash（从地址 0x08000000 开始），写完还会读回来核对一遍。', see: 'Erase Done. Programming Done. Verify OK.' },
      { k: 'run', title: '复位运行', who: '板子', text: 'ST-Link 让芯片复位，从 Flash 开头跑你的程序。', see: 'Application running' },
    ],
    fig: { link1: 'USB 线', mid: ['下载器', 'ST-Link'], link2: 'SWD', chip: 'STM32', flash: '内部 Flash', keys: null, ctl: 'SWD 直接叫停芯片' },
    tail: '没有 ST-Link 也能下载：BOOT0 插到 1、接 USB 转串口到 PA9/PA10，用 FlyMcu 之类的串口工具。但麻烦得多，ST-Link 只要二十块钱。',
  },
  boot: {
    lede: '比 ESP32 简单得多：没有第二棒，复位后看一眼 BOOT0 就直接跑你的程序。',
    stages: BOOT_STAGES, log: BOOT_LOG, monitor: '串口监视器 · 115200（USB 转串口接 PA9 / PA10）', resetBtn: '按一下 RESET',
    tip: '注意：STM32 的板子没有 USB 转串口芯片，想看打印信息要另外买一个 USB 转串口模块（CH340 小板），TX 接 PA10、RX 接 PA9、GND 接 GND。',
  },
  buttons: {
    lede: '这块板子上只有一个 RESET 键。BOOT0 不是按键，而是一个跳线帽：插在 0 还是 1，决定复位后干什么。',
    reset: ['RESET', '复位 / 重启'], boot: ['BOOT0', '跳线帽 0 / 1'],
    latchHint: ['插在 1（再点插回 0）', '点一下 = 插到 1'],
    result: (b) => (b
      ? { mode: 'download', title: '串口下载模式', text: '复位时 BOOT0 = 1 → 芯片运行自带的下载程序，在 PA9/PA10 上等电脑发程序。', log: 'waiting on USART1' }
      : { mode: 'run', title: '运行你的程序', text: '复位时 BOOT0 = 0 → 直接从 Flash 跑你的程序。', log: 'Hello from STM32!' }),
    auto: null, autoNote: '用 ST-Link 下载时完全不用管这两个：下载器会直接接管芯片。',
    rows: [['插在 0', '运行程序', '（平时都是这样）'], ['插在 1', '串口下载', '（没有 ST-Link 时才用）']],
    motto: <>和 ESP32 是一个道理：<b>BOOT0 决定"去哪"，RESET 负责"出发"</b>。下载完记得把跳线帽插回 0，不然下次上电还是进下载模式。</>,
  },
  cautions: [
    { fig: 'usb', t: 'USB 口传不了程序', d: '新手最常踩的坑：插上 USB 线，电脑上什么也没有。这块板子要用 ST-Link 接 SWD 口下载。' },
    { fig: 'swd', t: '下载口被代码占了', d: '如果程序把 PA13/PA14 改成了普通引脚，ST-Link 就连不上了。按住 RESET 再点下载，就能救回来。' },
    { fig: 'ft', t: '不是每个脚都能接 5V', d: '标着 FT 的引脚能扛 5V 信号，模拟输入那几个脚不行。拿不准就当成只能接 3.3V。' },
    { fig: 'fake', t: '芯片可能不是原装', d: '便宜的板子上常是兼容芯片或打磨货，下载时可能报"ID 不对"。大多能用，但遇到怪问题要想到这一点。' },
  ],
  ai: {
    level: 3, levelText: 'AI 对 STM32 + HAL 库非常熟。记得说清楚用 CubeMX 生成的工程，代码要写在 USER CODE 注释之间，否则重新生成时会被覆盖。',
    tell: [
      ['芯片型号', 'STM32F103C8T6，不同型号外设和引脚不一样'],
      ['开发方式', 'STM32CubeIDE / Keil，用 HAL 库还是标准库'],
      ['接线', '每个模块接在哪个引脚，用的是 I2C1 还是 I2C2'],
      ['想要的效果', '越具体越好：多久读一次、显示在哪、出错时怎么办'],
    ],
    check: [
      'CubeMX 里引脚和外设有没有配好，时钟是不是 72MHz',
      'Debug 有没有设成 Serial Wire，不然下次可能下载不进去',
      '代码有没有写在 USER CODE BEGIN / END 之间',
      '下载完 BOOT0 跳线帽是不是插回 0 了',
    ],
    prompt: `我用的是 STM32F103C8T6 蓝色小板，STM32CubeIDE + HAL 库，ST-Link 下载。
接线：OLED（SSD1306, I2C1）SCL → PB6，SDA → PB7；
      板载 LED 在 PC13（低电平亮）。
需求：OLED 上每秒刷新一次运行时间，同时 LED 闪烁。
请告诉我 CubeMX 里要怎么配置，以及 main.c 里
每段代码应该放在哪个 USER CODE 区域。`,
  },
  quiz: [
    { q: '蓝色小板插上 USB 线，电脑没反应，也下载不了程序。最可能是？', a: ['板子坏了', '这块板子的 USB 口本来就只能供电', '没装 Python', '要先连 Wi-Fi'], ok: 1, why: '这块板子没有 USB 转串口芯片，芯片出厂也没有 USB 下载功能。要用 ST-Link 接 SWD 口下载。' },
    { q: 'ST-Link 用哪两根信号线下载程序？', a: ['TX 和 RX', 'SDA 和 SCL', 'SWDIO 和 SWCLK', 'D+ 和 D-'], ok: 2, why: 'SWD 只要两根信号线（再加电源和地），既能下载也能单步调试。' },
    { q: '复位时 BOOT0 插在 1，会发生什么？', a: ['运行你的程序', '进入芯片自带的串口下载程序', '芯片关机', '清空 Flash'], ok: 1, why: 'BOOT0 = 1 时芯片从"系统存储器"启动，里面是出厂的串口下载程序。平时要插在 0。' },
    { q: '板载 LED 接在 PC13，想让它亮，应该输出？', a: ['高电平', '低电平', 'PWM', '都不亮'], ok: 1, why: '这颗灯一头接 3.3V，另一头接 PC13。PC13 输出低电平，电流才能流过去。' },
    { q: '程序把 PA13、PA14 改成了普通引脚，之后 ST-Link 连不上了，怎么办？', a: ['换一块板子', '按住 RESET 再点下载', '重装驱动', '换根 USB 线'], ok: 1, why: '复位期间程序还没开始跑，SWD 功能还在。按住 RESET 点下载，看到开始写入就松手。' },
  ],
};
