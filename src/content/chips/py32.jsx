import React from 'react';
// PY32F002A（普冉 Puya）。几毛钱一颗，资料少，是 AI 最容易写错的一颗。

export default {
  id: 'py32',
  name: 'PY32',
  board: 'PY32F002A 最小系统板',
  maker: '普冉 Puya · 中国',
  tagline: '几毛钱一颗，适合量产小玩意',
  facts: ['24 MHz 单核', '20 KB Flash', '3 KB RAM', '1.7~5.5V 直接供电', 'AI 不太熟'],
  intro: 'PY32 是国产的低价单片机，一颗只要几毛钱，常用在小夜灯、电子烟、遥控器、玩具这些要大量生产、对成本很敏感的东西里。它很小也很弱，但外围几乎不需要别的元件，有电就能跑。',
  has3d: false,
  board2d: {
    color: '#245c3c', pins: [10, 10],
    parts: {
      mcu: { x: 380, y: 100, w: 150, h: 100, kind: 'ic', label: 'PY32F002A', sub: 'TSSOP20' },
      swd: { x: 884, y: 96, w: 34, h: 108, kind: 'hdr' },
      btn_reset: { x: 640, y: 120, w: 58, h: 58, kind: 'btn' },
      caps: { x: 300, y: 116, w: 44, h: 22, kind: 'smd', label: '100nF' },
      led: { x: 170, y: 190, w: 20, h: 12, kind: 'led', color: '#ff5a4f' },
      pwr: { x: 18, y: 120, w: 60, h: 60, kind: 'usb' },
    },
  },
  analogy: [
    { icon: 'cpu', pc: 'CPU', pcSpec: '约 3 GHz · 8 核', esp: 'PY32 芯片', espSpec: '24 MHz · 1 核', part: 'mcu', note: '最慢的一颗，但开关灯、读按键绰绰有余' },
    { icon: 'disk', pc: '硬盘', pcSpec: '512 GB', esp: 'Flash', espSpec: '20 KB · 在芯片里', part: 'mcu', note: '大概只能放几百行 C 代码，要省着用' },
    { icon: 'ram', pc: '内存', pcSpec: '16 GB', esp: 'RAM', espSpec: '3 KB', part: 'mcu', note: '非常小，一个大数组就能用光' },
    { icon: 'rom', pc: '主板时钟', pcSpec: '晶振', esp: '内部时钟', espSpec: '不用晶振', part: 'mcu', note: '芯片里自带，省掉一个元件，但没那么准' },
    { icon: 'wifi', pc: '网卡', pcSpec: 'Wi-Fi / 网线', esp: '没有', espSpec: '—', part: null, na: true, note: '它的定位就是不联网的小东西' },
    { icon: 'power', pc: '电源适配器', pcSpec: '220V → 19V', esp: '不需要稳压', espSpec: '1.7~5.5V', part: 'pwr', note: '两节电池、USB 5V 都能直接供电' },
    { icon: 'io', pc: 'USB 口 · 键盘 · 屏幕', pcSpec: '连接外面的世界', esp: '引脚 GPIO', espSpec: '最多十几个', part: null, note: '看封装：最小的 8 个脚只能用 6 个', link: 'pins' },
  ],
  parts: [
    { id: 'mcu', name: 'PY32F002A 芯片', role: '大脑', text: '24MHz 的 ARM Cortex-M0+，Flash 20KB、RAM 3KB。和 STM32 是"同一个家族"的架构，写法也很像，但更小更便宜。' },
    { id: 'swd', name: 'SWD 下载口', role: '下载 + 调试', text: '和 STM32 一样用 SWD 下载：SWDIO、SWCLK 两根信号线，加上电源和地。下载器用 DAP-Link 或 J-Link。' },
    { id: 'btn_reset', name: 'RESET 键', role: '重启', text: '按一下程序从头跑。有些小板为了省钱，连这个键都没有。' },
    { id: 'caps', name: '去耦电容', role: '滤波', text: '芯片电源脚旁边的小电容，滤掉电源上的毛刺。这几乎是 PY32 唯一必须的外围元件。' },
    { id: 'led', name: '板载灯', role: '测试用', text: '不同的板子接在不同引脚上，以板子说明或丝印为准。' },
    { id: 'pwr', name: '电源输入', role: '1.7~5.5V', text: 'PY32 很宽容：3.3V 或 5V 都能直接供电，很多板子连稳压芯片都省了。但要记住：用 5V 供电时，引脚输出的也是 5V。' },
  ],

  periph: {
    led: { pins: '任意普通引脚都行。PY32 每个脚能输出的电流比 ESP32 还大一些', ai: '用 PY32F002A 的 PA1 控制 LED 每秒闪一次，用官方 HAL 库' },
    btn: { pins: '任意普通引脚', ai: '按钮接 PA2 和 GND，开内部上拉，按一下翻转 LED（用官方 HAL 库）' },
    servo: { pins: '要用定时器通道。具体哪个脚能用，查数据手册的"引脚复用"表', ai: '用 PY32F002A 的定时器输出 50Hz PWM 控制舵机，请先告诉我能用哪些引脚' },
    pot: { how: '把 0~供电电压之间的电压，变成 0~4095 之间的一个数字（12 位 ADC）。', pins: '带 ADC 功能的脚，查引脚复用表', ai: '用 PY32F002A 的 ADC 读电位器，换算成百分比' },
    oled: { pins: '只有一组硬件 I2C，引脚看复用表；也可以用两个普通脚"模拟" I2C', ai: '用 PY32F002A 驱动 SSD1306 OLED，Flash 只有 20KB，请用最小的字库' },
    sd: { pins: '能接，但 RAM 只有 3KB，跑文件系统非常吃力', ai: '不推荐。这种需求建议换 STM32 或 ESP32' },
    gps: { pins: '只有一个串口：打印日志和接 GPS 只能二选一', ai: '用 PY32F002A 唯一的串口接收 GPS 数据，只解析经纬度' },
    phone: { na: '没有 Wi-Fi 和蓝牙。PY32 的定位就是不联网、量大、便宜的小东西。要联网直接用 ESP32。' },
  },
  pins: null,
  pinRules: [
    { c: '#b24a2c', t: 'SWD 两个脚别乱占', d: '下载用的 SWDIO、SWCLK（一般是 PA13、PA14）。代码要是把它们改成普通引脚，下次就下载不进去了，得按住 RESET 再下载。' },
    { c: '#d9822b', t: '引脚电压 = 供电电压', d: '5V 供电时引脚输出 5V，3.3V 供电时输出 3.3V。接模块之前先想好芯片用多少伏供电。' },
    { c: '#2f6fb5', t: '一个功能能放在好几个脚上', d: '串口、I2C、PWM 这些功能可以"挪"到不同引脚（叫引脚复用）。查数据手册里的 AF 表，或者把表发给 AI 让它帮你选。' },
    { c: '#7a4fb3', t: '封装不同，引脚数量差很多', d: '同样叫 PY32F002A，有 8 脚、16 脚、20 脚好几种封装。跟 AI 说型号时要带上后缀，比如 PY32F002AF15P6。' },
  ],

  upload: {
    lede: '和 STM32 几乎一样：用一个下载器接 SWD 口。区别是要先在 Keil 里装上普冉的芯片支持包（Pack）。',
    steps: [
      { k: 'compile', title: '编译', who: '电脑', text: '在 Keil 里用普冉官方的 HAL 库编译，生成 .hex 文件。第一次要先装 PY32 的 Pack，Keil 才认识这颗芯片。', see: 'Program Size: Code=3120 RO-data=212 RW-data=20 ZI-data=1052' },
      { k: 'reset', title: '叫停芯片', who: '下载器 → 板子', text: 'DAP-Link 通过 SWD 两根线接管芯片，让它停下来。', see: 'SW Device: ARM CoreSight SW-DP' },
      { k: 'write', title: '写入 Flash', who: '板子', text: '擦除、写入、校验。20KB 的 Flash 一两秒就写完了。', see: 'Erase Done. Programming Done. Verify OK.' },
      { k: 'run', title: '复位运行', who: '板子', text: '下载器让芯片复位，开始跑你的程序。', see: 'Application running...' },
    ],
    fig: { link1: 'USB 线', mid: ['下载器', 'DAP-Link'], link2: 'SWD', chip: 'PY32', flash: '内部 Flash', keys: null, ctl: 'SWD 直接叫停芯片' },
    tail: '也能用串口下载（芯片自带出厂下载程序），配合普冉官方的 ISP 工具。量产时工厂一般用专门的烧录器。',
  },
  boot: {
    lede: '和 STM32 一样只有一棒：复位后看 BOOT0，然后直接跑你的程序。',
    stages: [
      { k: 'rom', color: 'var(--k-ctl)', title: '看 BOOT0', tag: '硬件 · 复位那一瞬间', text: '是 0 就跑 Flash 里的程序；是 1 就进入芯片自带的下载程序。有些封装的 BOOT0 和普通引脚共用一个脚。' },
      { k: 'app', color: 'var(--ok)', title: '你的程序', tag: 'main()', text: '启动代码设置好时钟后进入 main()。默认用芯片内部的时钟，不需要晶振。' },
    ],
    log: [
      { s: 'rom', t: '（这里什么都不会打印）', note: '和 STM32 一样，复位时不会自己输出信息' },
      { s: 'app', t: 'PY32 start', note: '第一行就是你自己 printf 的' },
      { s: 'app', t: 'adc = 2048', note: '' },
    ],
    monitor: '串口监视器 · 115200（另接 USB 转串口）', resetBtn: '按一下 RESET',
    tip: '提示：PY32 的 Flash 很小，printf 打印浮点数会占掉好几 KB。调试时尽量只打印整数。',
  },
  buttons: {
    lede: '和 STM32 一样：RESET 负责重启，BOOT0 决定重启后干什么。大多数时候用下载器，根本用不到 BOOT0。',
    reset: ['RESET', '复位 / 重启'], boot: ['BOOT0', '选择启动方式'],
    result: (b) => (b
      ? { mode: 'download', title: '下载模式', text: '复位时 BOOT0 = 1 → 运行出厂的下载程序，等电脑通过串口发程序。', log: 'ISP waiting' }
      : { mode: 'run', title: '运行你的程序', text: '复位时 BOOT0 = 0 → 直接从 Flash 跑你的程序。', log: 'PY32 start' }),
    auto: null, autoNote: '用 DAP-Link 下载时不用管 BOOT0。',
    rows: [['低电平 0', '运行程序', '（平时都是这样）'], ['高电平 1', '串口下载', '（没有下载器时才用）']],
    motto: <>道理和另外两颗一样：<b>BOOT0 决定"去哪"，RESET 负责"出发"</b>。</>,
  },
  cautions: [
    { fig: 'docs', t: '资料少，AI 容易写错', d: 'AI 见过的 PY32 代码很少，常常会拿 STM32 的写法来"凑"。把官方例程和数据手册一起发给它，效果好得多。' },
    { fig: 'small', t: '空间非常小', d: 'Flash 20KB、RAM 3KB。别用 printf 打印浮点数，别放大字库，代码写完看一眼编译后的大小。' },
    { fig: 'vcc', t: '引脚电压跟着供电走', d: '5V 供电时引脚也是 5V，直接接 3.3V 的模块可能会烧。要接 3.3V 模块，芯片就用 3.3V 供电。' },
    { fig: 'swd', t: '下载口被代码占了', d: '和 STM32 一样：SWD 引脚被代码占用后连不上，按住 RESET 再点下载就能救回来。' },
  ],
  ai: {
    level: 1, levelText: 'AI 对 PY32 不太熟，经常把 STM32 的函数名、寄存器名搬过来，编译不过或者运行不对。一定要附上官方例程。',
    tell: [
      ['完整型号', 'PY32F002AF15P6 这种，带封装后缀'],
      ['用的库', '普冉官方 HAL 库 / LL 库，Keil 还是 GCC'],
      ['参考代码', '把官方例程里最接近的那个 main.c 一起贴给它'],
      ['资源限制', '告诉它只有 20KB Flash、3KB RAM，让它写得省一点'],
    ],
    check: [
      'AI 用的函数名在官方库里真的存在（搜一下头文件）',
      '编译后的大小有没有超过 20KB',
      '引脚是不是在你这个封装上真的有',
      '供电电压和外接模块的电压是不是一致',
    ],
    prompt: `我用的是 PY32F002AF15P6（TSSOP20），Keil + 普冉官方 HAL 库，DAP-Link 下载。
芯片只有 20KB Flash、3KB RAM，3.3V 供电。
接线：LED → PA1（串 1kΩ 电阻），按键 → PA2（另一端接 GND）。
需求：按一下按键，LED 在 常亮 / 慢闪 / 熄灭 三种模式之间切换。
下面是官方例程 GPIO_Toggle 的 main.c，请严格按照这个库的写法来写，
不要用 STM32 的函数：
（这里粘贴例程代码）`,
  },
  quiz: [
    { q: 'PY32F002A 用 5V 供电，引脚输出高电平是多少伏？', a: ['3.3V', '5V', '1.8V', '看代码'], ok: 1, why: 'PY32 的引脚电压跟着供电电压走。5V 供电，高电平就是 5V。' },
    { q: '让 AI 写 PY32 的代码，最有效的做法是？', a: ['直接说"写个 PY32 程序"', '让它用 STM32 的库', '把官方例程和型号一起发给它', '用 Python 写'], ok: 2, why: 'AI 见过的 PY32 代码很少。给它一个能编译的官方例程当参照，它就能照着写对。' },
    { q: '为什么 PY32 上不建议用 printf 打印小数？', a: ['打印不出来', '会占掉好几 KB 的 Flash', '会烧芯片', '速度太快'], ok: 1, why: '浮点格式化的代码很大，而 PY32 一共只有 20KB Flash。' },
    { q: 'PY32 最适合下面哪个项目？', a: ['手机遥控的智能插座', '带彩屏的游戏机', '要做一万个的小夜灯', '录音笔'], ok: 2, why: '便宜、外围元件少、不用联网，正适合大批量的简单产品。联网的用 ESP32，复杂的用 STM32。' },
  ],
};
