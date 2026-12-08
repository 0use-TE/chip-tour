// 首页用的"大白话"内容。专业细节放在"深入"页面里。

export const SPECS = [
  ['主频', '240 MHz', '双核'],
  ['程序空间', '4 MB', 'Flash'],
  ['内存', '520 KB', 'RAM'],
  ['无线', 'Wi-Fi + 蓝牙', '2.4 GHz'],
  ['引脚电压', '3.3 V', '不是 5V'],
  ['价格', '≈ ¥20', '开发板'],
];

// 板子上的零件，编号和 3D 模型上点击一致。id 对应 boardScene 里的可点击物体。
export const PARTS = [
  { id: 'module', name: '模组（带铁壳的那块）', role: '核心', text: '芯片、Flash、晶振都封在这块铁壳里面。平时说"买个 ESP32"，买到的就是带着这块模组的开发板。' },
  { id: 'soc', name: 'ESP32 芯片', role: '大脑', text: '藏在铁壳下面。负责执行你的程序，Wi-Fi 和蓝牙也是它自带的。打开铁壳就能看到。' },
  { id: 'flash', name: 'Flash 存储', role: '硬盘', text: '你上传的程序就存在这里，断电也不会丢。上电后芯片从这里读出程序来运行。' },
  { id: 'xtal', name: '晶振', role: '节拍器', text: '每秒稳定地振动 4000 万次，给芯片打拍子。Wi-Fi 能不能连上、串口会不会乱码，都靠它准不准。' },
  { id: 'antenna', name: '天线', role: '无线', text: '模组顶端弯弯曲曲的铜线就是 Wi-Fi / 蓝牙天线。别把它压在金属外壳或电池底下。' },
  { id: 'usb', name: 'USB 接口', role: '电源 + 数据', text: '一根线同时干三件事：给板子供电、上传程序、在电脑上看打印信息。注意：有些线只能充电，传不了数据。' },
  { id: 'ch340', name: 'USB 转串口芯片', role: '翻译官', text: '电脑只会说 USB，ESP32 只会说"串口"。这颗芯片在中间做翻译。Windows 上认不到板子，多半是缺它的驱动（CH340 / CP2102）。' },
  { id: 'q1', name: '自动按键三极管 Q1', role: '替你按 EN', text: '上传程序时，电脑通过它自动"按一下"复位键，你就不用手动按了。' },
  { id: 'q2', name: '自动按键三极管 Q2', role: '替你按 BOOT', text: '和 Q1 配合，在复位的同时"按住" BOOT 键，让芯片进入等待下载的状态。' },
  { id: 'cap_en', name: '复位电容', role: '延时', text: '让复位键"松开得慢一点"，保证 BOOT 键已经按好了再启动。少了它，有些电脑上自动下载会失败。' },
  { id: 'btn_en', name: 'EN 键（复位）', role: '重启', text: '按一下，程序从头开始跑，相当于重启。程序不会被删掉。' },
  { id: 'btn_boot', name: 'BOOT 键', role: '下载模式', text: '按住它再按一下 EN，芯片就会进入"等待下载"的状态。上传一直卡在 Connecting... 的时候就这么按。' },
  { id: 'ldo', name: '稳压芯片', role: '5V → 3.3V', text: '把 USB 的 5V 降到芯片需要的 3.3V。它的电流有限，带不动电机和舵机，这些需要另外供电。' },
  { id: 'led', name: '电源灯', role: '指示', text: '插上 USB 就会亮。不亮的话先换根线、换个 USB 口试试。' },
];

// 点击"上传"之后
export const UPLOAD_STEPS = [
  {
    k: 'compile', title: '编译', who: '电脑',
    text: '你（或者 AI）写的代码，被编译器翻译成一个 .bin 文件，里面是芯片能直接执行的机器码。',
    see: 'Compiling sketch...',
  },
  {
    k: 'reset', title: '自动按键', who: '电脑 → 板子',
    text: '上传工具通过 USB 发一个信号，板子上的两个三极管就会替你"按住 BOOT、按一下 EN"。芯片重启后进入等待下载的状态。',
    see: 'Connecting....',
  },
  {
    k: 'write', title: '写入 Flash', who: '板子',
    text: '程序被切成小块，一块一块经过 USB 线和转串口芯片送进 ESP32，再由芯片写进 Flash。进度条走的就是这一步。',
    see: 'Writing at 0x00010000... (42 %)',
  },
  {
    k: 'run', title: '重启运行', who: '板子',
    text: '写完后再自动"按一下 EN"。这次 BOOT 没被按住，芯片就从 Flash 启动，开始跑你的程序。',
    see: 'Hard resetting via RTS pin...',
  },
];

// 上电之后
export const BOOT_STAGES = [
  {
    k: 'rom', color: 'var(--k-ctl)', title: '出厂程序', tag: 'ROM · 芯片自带',
    text: '刻在芯片里的一小段程序，出厂就有、改不了、也永远坏不了。它先看 BOOT 键有没有按着：按着就等电脑发程序过来；没按就去 Flash 里找下一步要跑的程序。',
  },
  {
    k: 'boot', color: 'var(--k-dig)', title: '引导程序', tag: 'Bootloader · 在 Flash 开头',
    text: '存在 Flash 最前面，上传时一起写进去的。它会查一张"目录"（分区表），找到你的程序放在哪，然后把它准备好、交出控制权。',
  },
  {
    k: 'app', color: 'var(--ok)', title: '你的程序', tag: 'App · setup() / app_main()',
    text: '从这里开始才是你（或 AI）写的代码：setup() 跑一次，然后 loop() 一直循环。',
  },
];

export const BOOT_LOG = [
  { s: 'rom', t: 'rst:0x1 (POWERON_RESET),boot:0x13 (SPI_FAST_FLASH_BOOT)', note: '出厂程序：上电复位，BOOT 没按 → 从 Flash 启动' },
  { s: 'rom', t: 'load:0x3fff0030,len:1184', note: '把引导程序从 Flash 读出来' },
  { s: 'rom', t: 'entry 0x400805e4', note: '跳去执行引导程序' },
  { s: 'boot', t: 'I (29) boot: ESP-IDF v5.1 2nd stage bootloader', note: '引导程序开始工作' },
  { s: 'boot', t: 'I (45) boot: Partition Table:', note: '查看分区表（Flash 里的"目录"）' },
  { s: 'boot', t: 'I (64) boot: Loaded app from partition at offset 0x10000', note: '找到你的程序了' },
  { s: 'app', t: 'Hello from ESP32!', note: '你的 setup() 开始运行' },
  { s: 'app', t: 'WiFi connected: 192.168.1.23', note: '' },
];

// 两个按键的组合
export function buttonsResult(bootHeld) {
  return bootHeld
    ? { mode: 'download', title: '等待下载', text: '复位时 BOOT 是按下的 → 出厂程序不去 Flash，而是在串口上等电脑发新程序。', log: 'waiting for download' }
    : { mode: 'run', title: '运行你的程序', text: '复位时 BOOT 没按 → 从 Flash 启动，执行你上次上传的程序。', log: 'Hello from ESP32!' };
}

export const STRENGTHS = [
  '自带 Wi-Fi 和蓝牙，做联网小项目不用再加模块',
  '便宜，二十来块一块，烧坏了也不心疼',
  '性能够用：双核 240MHz，比经典 Arduino Uno 快得多',
  'Arduino 和 ESP-IDF 都支持，网上例子非常多，AI 也很熟悉',
];
export const WATCH_OUT = [
  '引脚是 3.3V 的，5V 的模块要加电平转换，不然可能烧引脚',
  '电机、舵机别从板子取电，单独供电，并且和板子"共地"（GND 接在一起）',
  'GPIO 6~11 接着 Flash，用了就死机；GPIO 34~39 只能做输入',
  'GPIO 0、2、12、15 会影响启动，接外设前先想一想',
  '只支持 2.4GHz Wi-Fi，连不上 5GHz',
];

// 症状 → 原因 → 怎么办
export const TROUBLES = [
  { sym: '上传卡在 Connecting......', why: '芯片没进入下载模式', fix: '按住 BOOT 键，等出现 Writing 再松开；换一根能传数据的线；装 CH340 / CP2102 驱动。' },
  { sym: '串口监视器全是乱码', why: '两边速度（波特率）对不上', fix: '把串口监视器的波特率改成和代码里 Serial.begin(115200) 一样。刚上电时几行乱码是正常的。' },
  { sym: '板子不停重启', why: '供电不够，或程序崩溃', fix: '看串口日志：有 Brownout 就是电压不够，给电机单独供电；有 Guru Meditation 就是程序崩了，把日志贴给 AI。' },
  { sym: '上传成功，但程序没反应', why: '启动引脚被外设拉住了', fix: '检查 GPIO 12 有没有接上拉，GPIO 0 / 2 有没有被外设拉低。先拔掉外设再试。' },
  { sym: '开了 Wi-Fi 后 analogRead 读不出来', why: 'ADC2 和 Wi-Fi 冲突', fix: '模拟信号改接 GPIO 32~39（这几个属于 ADC1）。' },
];

// 和 AI 协作
export const AI_TELL = [
  ['板子型号', 'ESP32 DevKitC（WROOM-32）/ ESP32-S3 / C3…… 不同型号引脚不一样'],
  ['开发方式', 'Arduino IDE、PlatformIO 还是 ESP-IDF'],
  ['接线', '每个模块接在哪个引脚，用什么供电'],
  ['想要的效果', '越具体越好：多久读一次、显示在哪、出错时怎么办'],
];
export const AI_PASTE = [
  ['完整的报错', '编译错误从第一行红字开始复制，不要只截最后一句'],
  ['串口日志', '从 rst: 那一行开始复制，崩溃时的 Backtrace 很关键'],
  ['现象', '灯亮不亮、有没有在重启、按了什么键'],
];
export const YOU_CHECK = [
  '接线有没有插对、插紧，GND 有没有接',
  '有没有用到"别乱用"的引脚（3D 模型里可以高亮查看）',
  '供电够不够，5V 模块有没有直接接到 3.3V 引脚上',
  'AI 给的引脚号和你实际接的是不是同一个',
];
export const SAMPLE_PROMPT = `我用的是 ESP32 DevKitC（WROOM-32），Arduino IDE。
接线：DHT22 数据脚 → GPIO 4，供电 3.3V；
      OLED（SSD1306, I2C）SDA → GPIO 21，SCL → GPIO 22。
需求：每 2 秒读一次温湿度，显示在 OLED 上，
      同时通过串口打印，读取失败时显示 "--"。
请给出完整代码，并说明需要安装哪些库。`;

export const QUIZ = [
  {
    q: '上传程序一直卡在 "Connecting......"，最先应该试什么？',
    a: ['重写一遍代码', '按住 BOOT 键再上传', '换一个 Wi-Fi', '把天线拆掉'], ok: 1,
    why: 'Connecting 说明芯片还没进入下载模式。按住 BOOT 就是手动让它进入下载模式。',
  },
  {
    q: '你上传的程序存在哪里？',
    a: ['ESP32 芯片的出厂程序（ROM）里', 'Flash 存储里', '转串口芯片里', '电脑上'], ok: 1,
    why: 'ROM 是出厂就固定的，改不了。你的程序写在 Flash 里，断电也不会丢。',
  },
  {
    q: '板子上那颗 CH340 / CP2102 芯片是干什么的？',
    a: ['给 ESP32 供电', '存放程序', '在 USB 和串口之间做翻译', '发射 Wi-Fi 信号'], ok: 2,
    why: '电脑只会说 USB，ESP32 只会说串口（UART）。它负责两边翻译。',
  },
  {
    q: '按一下 EN 键会发生什么？',
    a: ['程序被删掉', '芯片重启，程序从头开始跑', '进入下载模式', '关机'], ok: 1,
    why: 'EN 就是复位键。只有同时按住 BOOT 时，重启后才会进入下载模式。',
  },
  {
    q: '想接一个按钮，下面哪个引脚最稳妥？',
    a: ['GPIO 12', 'GPIO 6', 'GPIO 23', 'GPIO 0'], ok: 2,
    why: '12 和 0 会影响启动，6 接着 Flash。23 是普通引脚，随便用。',
  },
  {
    q: '接上舵机后板子不停重启，串口里出现 "Brownout"，最可能是？',
    a: ['供电不够', '代码太长了', 'Wi-Fi 密码错了', '晶振坏了'], ok: 0,
    why: 'Brownout 就是"电压掉下去了"。舵机启动电流很大，要单独供电并且共地。',
  },
];

export const DEEP = [
  ['/arch', '系统架构图', '从电脑到 Flash，一张图看清所有部件'],
  ['/boot', '启动流程', '出厂程序、引导程序、你的程序分别放在哪'],
  ['/autoreset', '自动下载电路', '两个三极管怎么"按键"，带波形仿真'],
  ['/chain', 'DTR 信号链', '一行代码怎么变成引脚上的电平'],
  ['/strapping', '启动引脚', '哪些引脚会影响启动，拨一拨就知道'],
  ['/protocol', '下载协议', '上传时串口线上到底传了什么'],
  ['/jtag', 'JTAG 调试', '打断点、单步调试的硬件原理'],
];
