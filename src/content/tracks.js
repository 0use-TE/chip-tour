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
      { slug: 'ota', to: '/chip/esp32/ota', t: '分区和 OTA', d: '程序放哪、远程升级时谁选版本' },
    ],
  },
  {
    id: 'logic', label: '数电', path: '/logic', prefix: '/logic',
    title: '数电基础：寄存器背后的那些事', icon: 'logic',
    lede: '位运算、补码、逻辑电平、触发器、计数器、移位寄存器、状态机……只挑嵌入式真正用得上的数字电路知识，每课都对应到寄存器和外设上。',
    items: [
      { to: '/logic/bits', t: '位运算', d: '二进制、十六进制，怎么只改寄存器的一位' },
      { to: '/logic/signed', t: '补码和字节序', d: '传感器读数为什么会离谱' },
      { to: '/logic/levels', t: '逻辑电平', d: '3.3V 和 5V 能不能直接接' },
      { to: '/logic/pull', t: '上拉下拉', d: '为什么都是弱的，阻值怎么选' },
      { to: '/logic/gates', t: '逻辑门', d: '与或非异或，还有低电平有效' },
      { to: '/logic/timing', t: '时序图', d: '建立时间、保持时间，手册波形怎么看' },
      { to: '/logic/flipflop', t: '触发器', d: '芯片怎么记住一个数，寄存器是什么' },
      { to: '/logic/counter', t: '计数器', d: '定时器、PWM、波特率都是数出来的' },
      { to: '/logic/shift', t: '移位寄存器', d: '串口怎么把一个字节变成一串位' },
      { to: '/logic/mux', t: '选择器和译码器', d: '引脚复用和寄存器地址' },
      { to: '/logic/fsm', t: '状态机', d: '按键消抖、协议解析的写法' },
    ],
  },
  {
    id: 'mcu', label: '外设', path: '/mcu', prefix: '/mcu',
    title: '片上外设：芯片里面的功能', icon: 'ram',
    lede: 'GPIO、中断、定时器、ADC、DMA、低功耗、看门狗……这些是 AI 写初始化代码时要配置的东西，配得对不对，你得看得懂。',
    items: [
      { to: '/mcu/gpio', t: 'GPIO 模式', d: '推挽、开漏、上拉、下拉、浮空' },
      { to: '/mcu/pin-inside', t: '引脚内部', d: '寄存器怎么变成高低电平，MOS 管怎么开关' },
      { to: '/mcu/periph-inside', t: '外设底层', d: 'STM32 和 ESP32 怎么把外设接到引脚上' },
      { to: '/mcu/clock-tree', t: '时钟树', d: '外设的时钟从哪来，为什么不能随便调高' },
      { to: '/mcu/interrupt', t: '中断', d: '和轮询比，为什么不会漏' },
      { to: '/mcu/timer-pwm', t: '定时器和 PWM', d: 'PSC、ARR、CCR 怎么算' },
      { to: '/mcu/adc', t: 'ADC', d: '电压变数字，高电压要分压' },
      { to: '/mcu/dma', t: 'DMA', d: '让数据自己搬家' },
      { to: '/mcu/lowpower', t: '低功耗', d: '睡眠模式和电池续航' },
      { to: '/mcu/watchdog', t: '看门狗', d: '程序卡死了，怎么自己恢复' },
      { to: '/mcu/rtos', t: 'FreeRTOS', d: '任务、优先级、队列，几件事同时做' },
    ],
  },
  {
    id: 'circuit', label: '外围电路', path: '/circuit', prefix: '/circuit',
    title: '常用外围电路', icon: 'circuit',
    lede: '芯片自己什么都干不了，要靠周围一圈小电路：供电、复位、时钟、下载、驱动……这些 AI 看不见，得你自己懂。',
    items: [
      { to: '/circuit/autoreset', t: '自动下载电路', d: '两个三极管怎么"按键"，带波形仿真' },
      { to: '/circuit/chain', t: 'DTR 信号链', d: '一行代码怎么变成引脚上的电平' },
      { to: '/circuit/reset-xtal', t: '复位和晶振', d: '芯片的"开关"和"节拍器"' },
      { to: '/circuit/crystal', t: '晶振电容', d: '负载电容怎么算，什么时候不用画' },
      { to: '/circuit/led-button', t: 'LED 和按键', d: '限流电阻、上拉下拉、消抖' },
      { to: '/circuit/debounce', t: '按键消抖', d: 'RC 滤波和施密特触发' },
      { to: '/circuit/level-shift', t: '电平转换', d: '3.3V 和 5V 怎么安全地连在一起' },
      { to: '/circuit/mos-driver', t: '驱动大电流', d: '用 MOS 管控制电机、继电器、灯带' },
      { to: '/circuit/i2c-pullup', t: 'I2C 上拉', d: '为什么两根线要各接一个电阻' },
      { to: '/circuit/protection', t: '保护电路', d: 'TVS、保险丝、防反接' },
    ],
  },
  {
    id: 'power', label: '供电', path: '/power', prefix: '/power',
    title: '供电：板子的一半', icon: 'power',
    lede: '画板子主要就两件事：供电和信号。这一栏讲电：先搞懂稳压和降压的原理，再选芯片、配外围、画板子，最后把它们组合成一整套供电方案。',
    items: [
      { to: '/power/ldo-dcdc', t: 'LDO 还是 DC-DC', d: '压差、电流和发热' },
      { to: '/power/caps', t: '输入输出电容', d: '为什么要、取多大' },
      { to: '/power/buck', t: '降压原理', d: '开关 + 电感，占空比和纹波' },
      { to: '/power/buck-parts', t: '外围元件', d: '反馈电阻、电感、电容怎么定' },
      { to: '/power/buck-ic', t: '降压芯片怎么选', d: '24V、12V、5V 输入常用型号' },
      { to: '/power/buck-layout', t: '电源布局', d: '大电流环越小越好' },
      { to: '/power/tree', t: '供电树', d: '把前面的组合起来：24V → 12V → 5V → 3.3V' },
      { to: '/power/battery', t: '锂电池供电', d: '低压差、升压和充电' },
    ],
  },
  {
    id: 'bus', label: '通信', path: '/bus', prefix: '/bus',
    title: '通信：芯片之间怎么说话', icon: 'bus',
    lede: '画板子的另一半是信号，说到底就是各种通信协议。从板内的串口、I2C、SPI，到拉长线的 RS485、Modbus、CAN，每一种都能看到线上真实的波形和数据。',
    items: [
      { to: '/bus/overview', t: '该用哪种', d: '按距离、设备数量和速度来选' },
      { to: '/bus/uart', t: 'UART 串口', d: '起始位、波特率和乱码' },
      { to: '/bus/i2c', t: 'I2C', d: '地址、ACK 和上拉' },
      { to: '/bus/spi', t: 'SPI', d: '四根线和四种模式' },
      { to: '/bus/rs485', t: 'RS485', d: '差分、终端电阻和方向切换' },
      { to: '/bus/modbus', t: 'Modbus RTU', d: '一问一答，帧和 CRC' },
      { to: '/bus/can', t: 'CAN', d: '多主机和 ID 仲裁' },
      { to: '/bus/wireless', t: '无线', d: 'Wi-Fi、蓝牙、LoRa、4G 怎么选' },
      { to: '/bus/usb', t: 'USB 和 Type-C', d: 'CC 电阻、USB 转串口' },
      { to: '/bus/ethernet', t: '以太网和 PHY', d: 'MAC、PHY、变压器怎么连' },
    ],
  },
  {
    id: 'parts', label: '器件', path: '/parts', prefix: '/parts',
    title: '常用器件', icon: 'parts',
    lede: '电阻电容、电感、管子、传感器、电机、屏幕、存储：每一种讲清楚怎么认、怎么选、怎么接。',
    items: [
      { to: '/parts/passive', t: '电阻电容', d: '看懂 103、104 和封装大小' },
      { to: '/parts/rating', t: '耐压和余量', d: '24V 输入该选多少伏的元件' },
      { to: '/parts/cap-pick', t: '电容怎么选', d: '材质、耐压、偏压掉容量' },
      { to: '/parts/inductor', t: '电感怎么选', d: '饱和电流、温升电流、DCR' },
      { to: '/parts/semis', t: '二极管和管子', d: '1N4148、SS34、AO3400 们' },
      { to: '/parts/diode-pick', t: '二极管怎么选', d: '肖特基、快恢复、稳压、TVS' },
      { to: '/parts/mos-pick', t: 'MOS 管怎么选', d: '栅压够不够、发热多少' },
      { to: '/parts/stock', t: '家里备料', d: '该备哪些、为什么、干什么用' },
      { to: '/parts/sensors', t: '传感器', d: '温湿度、姿态、测距怎么接' },
      { to: '/parts/motors', t: '电机', d: '直流、舵机、步进怎么驱动' },
      { to: '/parts/display', t: '屏幕', d: 'OLED、彩屏、数码管和内存' },
      { to: '/parts/storage', t: '存储', d: 'EEPROM、Flash 和 SD 卡' },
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
      { to: '/pcb/high-speed', t: '高速信号', d: '传输线、阻抗、回流和差分' },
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
      { to: '/debug/scope', t: '示波器', d: '看纹波、跌落、振铃，四个旋钮怎么调' },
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
  {
    id: 'project', label: '项目', path: '/project', prefix: '/project',
    title: '完整项目：从需求到板子', icon: 'flag',
    lede: '把前面的内容串起来：需求、框图、供电、主控、通信、画板、调试，一步一步做完一块板子。',
    items: [
      { to: '/project/sensor-node', t: 'RS485 温湿度采集器', d: '24V 供电、STM32、Modbus 从机' },
      { to: '/project/car', t: '避障小车', d: '锂电池、电机驱动、蓝牙遥控' },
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
  '/circuit/power': '/power/ldo-dcdc',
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
  ldo: { to: '/power/ldo-dcdc', t: 'LDO 还是 DC-DC' },
  led: { to: '/circuit/led-button', t: 'LED 和按键' },
};
