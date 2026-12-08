// 全站栏目结构：顶部导航、首页路线图、栏目页都从这里读。
// soon: true 表示还没做，只显示占位。

export const TRACKS = [
  {
    id: 'chip', label: '芯片', path: '/chip/esp32', prefix: '/chip',
    title: '认识单片机', icon: 'cpu',
    lede: '从一块开发板开始：上面有什么、程序怎么传进去、上电后怎么跑起来。',
    items: [
      { to: '/chip/esp32', t: 'ESP32', d: '自带 Wi-Fi 和蓝牙，入门首选' },
      { to: '/chip/stm32', t: 'STM32', d: '工业界最常见，资料最多' },
      { to: '/chip/py32', t: 'PY32', d: '几毛钱一颗，适合量产小玩意' },
      { to: '/chip/compare', t: '三颗怎么选', d: '一张表看懂差别' },
    ],
    deep: [
      { slug: 'arch', to: '/chip/esp32/arch', t: '系统架构图', d: '芯片里面都有什么，怎么连在一起' },
      { slug: 'boot', to: '/chip/esp32/boot', t: '启动流程', d: '复位以后，第一条指令从哪来' },
      { slug: 'strapping', to: '/chip/esp32/strapping', t: '启动引脚', d: '哪些引脚决定了启动方式' },
    ],
  },
  {
    id: 'circuit', label: '外围电路', path: '/circuit', prefix: '/circuit',
    title: '常用外围电路', icon: 'power',
    lede: '芯片自己什么都干不了，要靠周围一圈小电路：供电、复位、时钟、下载、驱动……这些 AI 看不见，得你自己懂。',
    items: [
      { to: '/circuit/autoreset', t: '自动下载电路', d: '两个三极管怎么"按键"，带波形仿真' },
      { to: '/circuit/chain', t: 'DTR 信号链', d: '一行代码怎么变成引脚上的电平' },
      { to: '/circuit/power', t: '电源电路', d: 'LDO 和 DC-DC，电从哪来、够不够用' },
      { to: '/circuit/reset-xtal', t: '复位和晶振', d: '芯片的"开关"和"节拍器"' },
      { to: '/circuit/led-button', t: 'LED 和按键', d: '限流电阻、上拉下拉、消抖' },
      { to: '/circuit/level-shift', t: '电平转换', d: '3.3V 和 5V 怎么安全地连在一起' },
      { to: '/circuit/mos-driver', t: '驱动大电流', d: '用 MOS 管控制电机、继电器、灯带' },
      { to: '/circuit/i2c-pullup', t: 'I2C 上拉', d: '为什么两根线要各接一个电阻' },
      { to: '/circuit/protection', t: '保护电路', d: 'TVS、保险丝、防反接' },
    ],
  },
  {
    id: 'pcb', label: 'PCB', path: '/pcb', prefix: '/pcb',
    title: '画一块自己的板子', icon: 'io',
    lede: '从原理图到拿到实物：每一步在干什么、哪里最容易出错、AI 能帮上什么忙。',
    items: [
      { to: '/pcb/flow', t: '从原理图到实物', d: '一张图走完整个流程' },
      { to: '/pcb/schematic', t: '原理图', d: '把电路"写"出来' },
      { to: '/pcb/footprint', t: '封装', d: '每个元件在板子上占多大地方' },
      { to: '/pcb/layout', t: '布局', d: '元件摆在哪，决定了一半的成败' },
      { to: '/pcb/routing', t: '走线和铺地', d: '线多宽、怎么拐、地怎么铺' },
      { to: '/pcb/decoupling', t: '去耦电容', d: '为什么每个芯片旁边都有小电容' },
      { to: '/pcb/antenna', t: '天线净空', d: 'Wi-Fi 模组下面为什么不能铺铜' },
      { to: '/pcb/fab-solder', t: '打样和焊接', d: '出 Gerber、下单、上锡' },
    ],
  },
  {
    id: 'debug', label: '调试', path: '/debug', prefix: '/debug',
    title: '出问题了怎么查', icon: 'rom',
    lede: '程序不跑、板子不停重启、传感器读不到……先别急着让 AI 重写代码，按顺序排查。',
    items: [
      { to: '/debug', t: '排查流程图', d: '上传或运行出问题，跟着图走', anchor: true },
      { to: '/debug/protocol', t: '下载协议', d: '上传时串口线上到底传了什么' },
      { to: '/debug/jtag', t: 'JTAG 调试', d: '打断点、单步调试的硬件原理' },
      { to: '/debug/serial-log', t: '串口日志', d: '怎么看、怎么复制给 AI' },
      { to: '/debug/multimeter', t: '万用表', d: '量电压、量通断，最该先买的工具' },
      { to: '/debug/logic-analyzer', t: '逻辑分析仪', d: '看清 I2C、SPI 线上到底发了什么' },
    ],
  },
  {
    id: 'ai', label: 'AI 协作', path: '/ai', prefix: '/ai',
    title: '和 AI 一起做嵌入式', icon: 'wifi',
    lede: 'AI 写代码又快又好，但它看不见你的板子。你负责把信息说清楚、把结果看明白。',
    items: [
      { to: '/ai', t: '写代码', d: '怎么提问、出错时贴什么', anchor: true },
      { to: '/ai/schematic-review', t: '让 AI 看原理图', d: '把电路描述清楚，让它帮你检查' },
      { to: '/ai/pcb-review', t: '让 AI 查 PCB', d: '截图 + 规则，让它找问题' },
      { to: '/ai/datasheet', t: '选型和查手册', d: '让 AI 帮你读几百页的数据手册' },
    ],
  },
];

export const ADV_CHIPS = [['esp32', 'ESP32'], ['stm32', 'STM32'], ['py32', 'PY32']];
export const ALL_DEEP = [
  ...ADV_CHIPS.flatMap(([c]) => TRACKS[0].deep.map((d) => ({ ...d, to: `/chip/${c}/${d.slug}`, chip: c, track: 'chip' }))),
  ...TRACKS.flatMap((t) => t.items.filter((i) => i.to && i.to.split('/').length > 2 && !i.to.startsWith('/chip')).map((i) => ({ ...i, track: t.id }))),
];

export const trackOf = (path) => TRACKS.find((t) => path === t.prefix || path.startsWith(`${t.prefix}/`));

// 旧网址 → 新网址
export const REDIRECTS = {
  '/arch': '/chip/esp32/arch', '/boot': '/chip/esp32/boot', '/strapping': '/chip/esp32/strapping',
  '/autoreset': '/circuit/autoreset', '/chain': '/circuit/chain',
  '/protocol': '/debug/protocol', '/jtag': '/debug/jtag',
};

// 首页 3D 板子：点零件之后可以去哪一章
export const PART_LINKS = {
  module: { to: '/chip/esp32', t: '芯片 · ESP32' },
  soc: { to: '/chip/esp32', t: '芯片 · ESP32' },
  flash: { to: '/chip/esp32/boot', t: '启动流程' },
  xtal: { to: '/circuit/reset-xtal', t: '复位和晶振' },
  antenna: { to: '/pcb/antenna', t: '天线净空（PCB）' },
  usb: { to: '/chip/esp32', t: '上传程序', sec: 'upload' },
  ch340: { to: '/circuit/chain', t: 'DTR 信号链' },
  q1: { to: '/circuit/autoreset', t: '自动下载电路' },
  q2: { to: '/circuit/autoreset', t: '自动下载电路' },
  cap_en: { to: '/circuit/autoreset', t: '自动下载电路' },
  btn_en: { to: '/chip/esp32', t: 'EN 和 BOOT 按键', sec: 'buttons' },
  btn_boot: { to: '/chip/esp32', t: 'EN 和 BOOT 按键', sec: 'buttons' },
  ldo: { to: '/circuit/power', t: '电源电路' },
  led: { to: '/circuit/led-button', t: 'LED 和按键' },
};
