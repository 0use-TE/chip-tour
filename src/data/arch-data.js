
/* ---------- layout (viewBox 1300 x 680) ---------- */
export const groups = [
  { id: 'g_pc', x: 20, y: 40, w: 220, h: 600, label: '电脑', sub: 'Windows / Linux', kind: 'pc' },
  { id: 'g_board', x: 268, y: 40, w: 302, h: 600, label: '开发板', sub: 'DevKitC', kind: 'board' },
  { id: 'g_chip', x: 598, y: 40, w: 462, h: 600, label: 'ESP32 芯片', sub: 'ESP32-D0WD', kind: 'chip' },
  { id: 'g_flash', x: 1090, y: 140, w: 190, h: 380, label: 'SPI Flash', sub: '4MB · 外置', kind: 'flash' },
];

export const nodes = [
  // PC
  { id: 'esptool', x: 40, y: 110, w: 180, h: 56, label: 'esptool', sub: '串口烧录工具', kind: 'pc' },
  { id: 'driver', x: 40, y: 250, w: 180, h: 64, label: 'USB 驱动', sub: 'CH340 / CDC', kind: 'pc' },
  { id: 'openocd', x: 40, y: 530, w: 180, h: 64, label: 'OpenOCD', sub: '调试服务器', kind: 'pc' },
  // board
  { id: 'ch340', x: 290, y: 250, w: 150, h: 64, label: 'CH340C', sub: 'USB ↔ UART', kind: 'board' },
  { id: 'autoreset', x: 290, y: 390, w: 150, h: 72, label: 'Q1 / Q2', sub: '自动下载电路', kind: 'board' },
  { id: 'probe', x: 290, y: 530, w: 150, h: 64, label: 'ESP-Prog', sub: '外接 JTAG', kind: 'ext', dashed: true },
  { id: 'rc', x: 470, y: 336, w: 80, h: 32, label: 'RC 延时', kind: 'board' },
  { id: 'btnEn', x: 470, y: 394, w: 80, h: 28, label: 'EN 键', kind: 'board' },
  { id: 'btnBoot', x: 470, y: 434, w: 80, h: 28, label: 'BOOT 键', kind: 'board' },
  // chip column A (left of bus)
  { id: 'rom', x: 620, y: 90, w: 110, h: 70, label: 'ROM', sub: '448KB · 固化', kind: 'mem' },
  { id: 'uart0', x: 620, y: 250, w: 110, h: 64, label: 'UART0', sub: 'GPIO1 / 3' },
  { id: 'strap', x: 620, y: 385, w: 110, h: 84, label: 'Strap 锁存', sub: 'EN · GPIO0' },
  { id: 'jtag', x: 620, y: 530, w: 110, h: 64, label: 'JTAG 模块', sub: 'GPIO12–15' },
  // bus spine
  { id: 'bus', x: 752, y: 80, w: 14, h: 520, label: '', kind: 'dim' },
  // chip column B
  { id: 'cpu0', x: 790, y: 80, w: 150, h: 60, label: 'CPU0', sub: 'PRO_CPU · LX6' },
  { id: 'iram', x: 790, y: 170, w: 150, h: 60, label: 'IRAM', sub: 'SRAM · 代码', kind: 'mem' },
  { id: 'dram', x: 790, y: 250, w: 150, h: 60, label: 'DRAM', sub: 'SRAM · 数据', kind: 'mem' },
  { id: 'cache', x: 790, y: 330, w: 150, h: 64, label: 'Cache + MMU', sub: 'Flash → 地址映射' },
  { id: 'spi', x: 790, y: 424, w: 150, h: 64, label: 'SPI0 / SPI1', sub: 'Flash 控制器' },
  { id: 'efuse', x: 790, y: 530, w: 150, h: 64, label: 'eFuse', sub: '一次性配置位' },
  // chip column D
  { id: 'cpu1', x: 960, y: 80, w: 80, h: 60, label: 'CPU1', sub: 'APP_CPU' },
  { id: 'radio', x: 960, y: 170, w: 80, h: 140, label: 'Wi-Fi', sub: '蓝牙 · 射频' },
  // flash partitions
  { id: 'f_bl', x: 1110, y: 190, w: 150, h: 50, label: 'bootloader', sub: '0x1000', kind: 'flash' },
  { id: 'f_pt', x: 1110, y: 250, w: 150, h: 44, label: '分区表', sub: '0x8000', kind: 'flash' },
  { id: 'f_nvs', x: 1110, y: 304, w: 150, h: 40, label: 'nvs', sub: '0x9000', kind: 'flash' },
  { id: 'f_app', x: 1110, y: 354, w: 150, h: 140, label: 'app', sub: '0x10000', kind: 'flash' },
];

export const edges = [
  { id: 'e_esp_drv', pts: [[130, 166], [130, 250]], label: 'setDTR()', labelAt: [168, 212] },
  { id: 'e_usb', pts: [[220, 282], [290, 282]], label: 'USB' },
  { id: 'e_dtr', pts: [[365, 314], [365, 390]], label: 'DTR / RTS', labelAt: [405, 356] },
  { id: 'e_uart', pts: [[440, 282], [620, 282]], label: 'TX / RX' },
  { id: 'e_en', pts: [[440, 408], [620, 408]], label: 'EN', labelAt: [592, 408] },
  { id: 'e_g0', pts: [[440, 448], [620, 448]], label: 'GPIO0', labelAt: [586, 448] },
  { id: 'e_rc', pts: [[510, 368], [510, 394]], noArrow: true },
  { id: 'e_ocd', pts: [[220, 562], [290, 562]], label: 'USB' },
  { id: 'e_probe', pts: [[440, 562], [620, 562]], label: 'TCK TMS TDI TDO', labelAt: [530, 562] },
  { id: 'e_strap_cpu', pts: [[730, 427], [742, 427], [742, 100], [790, 100]] },
  { id: 'e_jtag_cpu', pts: [[730, 548], [736, 548], [736, 90], [790, 90]] },
  // bus stubs
  { id: 's_rom', pts: [[730, 125], [752, 125]], noArrow: true },
  { id: 's_uart', pts: [[730, 282], [752, 282]], noArrow: true },
  { id: 's_jtag', pts: [[730, 575], [752, 575]], noArrow: true },
  { id: 's_cpu0', pts: [[766, 122], [790, 122]], noArrow: true },
  { id: 's_iram', pts: [[766, 200], [790, 200]], noArrow: true },
  { id: 's_dram', pts: [[766, 280], [790, 280]], noArrow: true },
  { id: 's_cache', pts: [[766, 362], [790, 362]], noArrow: true },
  { id: 's_spi', pts: [[766, 456], [790, 456]], noArrow: true },
  { id: 'e_cache_spi', pts: [[865, 394], [865, 424]], noArrow: true },
  // SPI → flash partitions
  { id: 'e_spi_bl', pts: [[940, 446], [1075, 446], [1075, 215], [1110, 215]] },
  { id: 'e_spi_pt', pts: [[940, 446], [1075, 446], [1075, 272], [1110, 272]] },
  { id: 'e_spi_app', pts: [[940, 456], [1080, 456], [1080, 424], [1110, 424]] },
];

export const decorSvg = `
  <text x="759" y="620" text-anchor="middle" font-size="11" fill="var(--ink-3)" font-family="var(--mono)">系统总线</text>
  <text x="1185" y="540" text-anchor="middle" font-size="11" fill="var(--amber)" font-family="var(--mono)">SPI · GPIO6–11</text>`;

/* ---------- flows ---------- */
const withBus = (s) => ({ ...s, nodes: s.edges.some((e) => e.startsWith('s_')) ? [...s.nodes, 'bus'] : s.nodes });
export const flows = [
  {
    id: 'boot', name: '上电启动', color: 'var(--blue)',
    steps: [
      { nodes: ['btnEn', 'rc'], edges: ['e_rc', 'e_en'], cap: '上电：EN 经过 RC 电容缓慢升高，芯片仍处于复位' },
      { nodes: ['strap', 'btnBoot'], edges: ['e_en', 'e_g0'], cap: '复位释放的瞬间：锁存 GPIO0 = 1（BOOT 未按下）' },
      { nodes: ['cpu0'], edges: ['e_strap_cpu'], cap: 'CPU0 从 ROM 的复位向量 0x4000_0400 开始执行' },
      { nodes: ['rom', 'cpu0'], edges: ['s_cpu0', 's_rom'], cap: 'ROM 里的一级 bootloader 开始运行' },
      { nodes: ['spi', 'f_bl'], edges: ['s_rom', 's_spi', 'e_spi_bl'], cap: 'ROM 通过 SPI 读取 Flash 0x1000 处的 bootloader' },
      { nodes: ['iram', 'dram', 'f_bl'], edges: ['e_spi_bl', 's_spi', 's_iram', 's_dram'], cap: 'bootloader 被拷贝进 IRAM / DRAM，然后跳转过去执行' },
      { nodes: ['iram', 'f_pt'], edges: ['s_iram', 's_spi', 'e_spi_pt'], cap: '二级 bootloader 读取 0x8000 的分区表，找到 app' },
      { nodes: ['cache', 'f_app', 'dram'], edges: ['e_spi_app', 'e_cache_spi', 's_spi', 's_dram'], cap: '加载 app：数据段拷进 RAM，代码段由 Cache/MMU 映射' },
      { nodes: ['cpu0', 'cpu1', 'cache', 'f_app'], edges: ['s_cache', 's_cpu0', 'e_cache_spi', 'e_spi_app'], cap: 'CPU 通过 Cache 执行 Flash 里的代码 → app_main()' },
    ].map(withBus),
  },
  {
    id: 'download', name: '串口下载', color: 'var(--amber)',
    steps: [
      { nodes: ['esptool'], edges: [], cap: 'esptool 调用 setDTR() / setRTS()' },
      { nodes: ['driver', 'ch340'], edges: ['e_esp_drv', 'e_usb'], cap: '驱动把它变成一条 USB 控制请求，发给 CH340' },
      { nodes: ['autoreset', 'ch340'], edges: ['e_dtr'], cap: 'CH340 改变 DTR# / RTS# 引脚电平' },
      { nodes: ['strap', 'autoreset'], edges: ['e_en', 'e_g0'], cap: 'Q1 拉低 EN 复位芯片，Q2 拉低 GPIO0' },
      { nodes: ['cpu0', 'rom'], edges: ['e_strap_cpu', 's_cpu0', 's_rom'], cap: '锁存到 GPIO0 = 0 → ROM 进入下载模式' },
      { nodes: ['uart0', 'rom', 'ch340', 'esptool'], edges: ['e_usb', 'e_uart', 's_uart', 's_rom'], cap: 'esptool 通过 UART 发送 SLIP 格式的命令' },
      { nodes: ['spi', 'f_app', 'f_bl', 'rom'], edges: ['s_rom', 's_spi', 'e_spi_bl', 'e_spi_app'], cap: 'ROM（或 stub）通过 SPI 擦除并写入 Flash' },
    ].map(withBus),
  },
  {
    id: 'jtag', name: 'JTAG 调试', color: 'var(--purple)',
    steps: [
      { nodes: ['openocd'], edges: [], cap: 'OpenOCD：运行在电脑上的调试服务器' },
      { nodes: ['probe'], edges: ['e_ocd'], cap: 'ESP-Prog：把 USB 转换成 JTAG 信号' },
      { nodes: ['jtag'], edges: ['e_probe'], cap: 'TCK / TMS / TDI / TDO 进入芯片内的调试模块' },
      { nodes: ['cpu0', 'cpu1'], edges: ['e_jtag_cpu'], cap: '暂停 CPU：读写寄存器、设置断点、单步执行' },
      { nodes: ['iram'], edges: ['s_jtag', 's_iram'], cap: '通过总线把烧录算法写进 IRAM 并运行' },
      { nodes: ['spi', 'f_app', 'iram'], edges: ['s_iram', 's_spi', 'e_spi_app'], cap: '算法通过 SPI 写 Flash：不需要进入下载模式' },
    ].map(withBus),
  },
];

/* ---------- click info ---------- */
export const info = {
  esptool: { kicker: '电脑 · Python', title: 'esptool', tags: [['串口下载', 'amber']], points: ['乐鑫官方的烧录工具，<code>idf.py flash</code> 底层就是调用它', '先控制 DTR/RTS 让芯片进入下载模式', '再通过 UART 发送 SLIP 命令写入 Flash'], link: '/protocol', linkText: '看看它发了什么' },
  driver: { kicker: '电脑 · 操作系统', title: 'USB 串口驱动', points: ['把 <code>setDTR()</code> 翻译成 USB 控制请求', 'CH340 使用厂商请求 <code>0xA4</code>', '标准 CDC 设备使用 <code>0x22</code>'], link: '/chain', linkText: '逐层拆解' },
  openocd: { kicker: '电脑 · 调试', title: 'OpenOCD', tags: [['JTAG', 'blue']], points: ['开源的片上调试服务器', '对上为 GDB 提供接口，对下通过调试器驱动 JTAG', '可以烧录、打断点、单步调试'], link: '/jtag', linkText: 'JTAG 调试' },
  ch340: { kicker: '开发板 · U2', title: 'CH340C', tags: [['USB 转串口', 'accent']], points: ['TXD / RXD：串口数据', '<b>DTR# / RTS#</b>：电脑可以直接控制的两个输出引脚', '只负责执行指令，不知道对面接的是 ESP32'], link: '/chain', linkText: 'DTR 信号链' },
  autoreset: { kicker: '开发板 · Q1 Q2', title: '自动下载电路', tags: [['两个 NPN 三极管', 'amber']], figure: truthFig(), points: ['Q1：DTR=1、RTS=0 时拉低 <b>EN</b>', 'Q2：DTR=0、RTS=1 时拉低 <b>GPIO0</b>', '两根同时为 0 或同时为 1 时都不导通'], link: '/autoreset', linkText: '打开电路仿真' },
  probe: { kicker: '外接调试器', title: 'ESP-Prog', tags: [['FT2232H', 'blue']], points: ['USB 转 JTAG（通道 A）+ USB 转串口（通道 B）', '接 GPIO12–15', 'ESP32-S3 / C3 自带 USB-JTAG，不需要它'], link: '/jtag', linkText: 'JTAG 调试' },
  rc: { kicker: '开发板 · EN 电容', title: 'RC 延时', tags: [['10kΩ + 1µF', 'red']], points: ['让 EN 电压缓慢上升（τ ≈ 10ms）', '上电时等电源稳定后再释放复位', '弥补 esptool 时序中的一个漏洞，太小会导致自动下载失败'], link: '/autoreset', linkText: '调节电容试试' },
  btnEn: { kicker: '开发板 · SW1', title: 'EN 按键', points: ['按下 → EN 接地 → 芯片复位', '松开 → EN 经 RC 慢慢升高 → 重新启动'], link: '/autoreset', linkText: '手动按键仿真' },
  btnBoot: { kicker: '开发板 · SW2', title: 'BOOT 按键', points: ['按下 → GPIO0 接地', '<b>按住 BOOT → 按一下 EN → 松开 BOOT</b>：进入下载模式', '程序运行后可以当作普通按键使用'], link: '/strapping', linkText: 'Strapping 引脚' },
  rom: { kicker: '芯片 · 0x4000_0000', title: 'ROM（448KB）', tags: [['出厂固化', 'red'], ['不可修改', '']], points: ['一级 bootloader：读 strapping、从 Flash 加载二级 bootloader', '下载模式程序：通过 UART 接收 esptool 的命令', '所以 ESP32 不会因为 Flash 损坏而"变砖"'], link: '/boot', linkText: '启动流程' },
  uart0: { kicker: '芯片 · 外设', title: 'UART0', points: ['TX = GPIO1，RX = GPIO3', '启动日志、<code>printf</code>、下载协议都走这里', 'ROM 日志的波特率是 115200'] },
  strap: { kicker: '芯片 · 复位逻辑', title: 'Strapping 锁存', tags: [['GPIO0', 'amber'], ['GPIO2', 'amber'], ['GPIO12', 'amber'], ['GPIO15', 'amber'], ['GPIO5', 'amber']], points: ['EN 上升沿时采样这几个引脚的电平', '结果存入 <code>GPIO_STRAP</code> 寄存器', 'GPIO0 = 0 → 下载模式；= 1 → 从 Flash 启动', '采样之后这些引脚就成为普通 GPIO'], link: '/strapping', linkText: '逐个引脚看' },
  jtag: { kicker: '芯片 · 调试', title: 'JTAG 调试模块', tags: [['MTDI · MTCK · MTMS · MTDO', 'blue']], points: ['独立于 CPU 运行的调试硬件', '可以暂停 CPU、访问内存、设置硬件断点', '不依赖 BOOT 引脚和下载模式'], link: '/jtag', linkText: 'TAP 状态机' },
  bus: { kicker: '芯片', title: '系统总线', points: ['CPU、调试模块、各类存储器和外设之间的连接', '谁是"主设备"，谁就能发起读写：CPU 和 JTAG 都是主设备'] },
  cpu0: { kicker: '芯片 · 核 0', title: 'CPU0（PRO_CPU）', tags: [['Xtensa LX6', ''], ['240MHz', '']], points: ['复位后只有它先运行', '从 ROM 的复位向量 <code>0x4000_0400</code> 取第一条指令', '启动完成后由它唤醒 CPU1'], link: '/boot', linkText: '启动流程' },
  cpu1: { kicker: '芯片 · 核 1', title: 'CPU1（APP_CPU）', points: ['启动阶段一直暂停', 'app 的启动代码 <code>call_start_cpu0</code> 唤醒它', '之后由 FreeRTOS 在两个核上调度任务'] },
  iram: { kicker: '芯片 · 0x4008_0000', title: 'IRAM（指令 RAM）', tags: [['片内 SRAM', 'accent']], points: ['bootloader 在这里运行', '中断处理函数、<code>IRAM_ATTR</code> 标记的函数放在这里', 'Flash 擦写期间 Cache 关闭，只有 IRAM 里的代码还能运行'] },
  dram: { kicker: '芯片 · 0x3FFB_0000', title: 'DRAM（数据 RAM）', tags: [['片内 SRAM', 'accent']], points: ['全局变量（.data / .bss）', '任务栈、堆（malloc）'] },
  cache: { kicker: '芯片 · XIP 的关键', title: 'Cache + MMU', tags: [['map', 'purple']], points: ['把 Flash 的某一段映射到 CPU 地址空间（IROM / DROM）', 'CPU 访问这些地址时，Cache 自动从 Flash 读取', '代码不需要拷贝进 RAM 就能运行：XIP'], link: '/boot', linkText: '看看 map 与 load 的区别' },
  spi: { kicker: '芯片 · Flash 接口', title: 'SPI0 / SPI1', points: ['SPI0：供 Cache 读取 Flash', 'SPI1：擦除、写入 Flash', '占用 GPIO6–11，这几个引脚不能挪作他用'] },
  efuse: { kicker: '芯片 · 一次性', title: 'eFuse', tags: [['只能写一次', 'red']], points: ['MAC 地址、芯片版本', 'Flash 加密、安全启动开关', '可以固定 Flash 电压，消除 GPIO12 的风险'] },
  radio: { kicker: '芯片', title: 'Wi-Fi / 蓝牙', points: ['和启动无关', '但发射时电流峰值可以达到 ~500mA，供电不足会触发 Brownout 复位'] },
  f_bl: { kicker: 'Flash · 0x1000', title: '二级 bootloader', tags: [['bootloader.bin', 'amber']], points: ['由你的项目编译生成，可以配置', 'ROM 把它整个拷进 RAM 运行', '负责读分区表、选择并加载 app'], link: '/boot', linkText: '启动流程' },
  f_pt: { kicker: 'Flash · 0x8000', title: '分区表', tags: [['partitions.csv', 'amber']], points: ['每一项 32 字节：名字、类型、偏移、大小', 'factory 方案：只有一个 app', 'OTA 方案：ota_0 / ota_1 + otadata'], link: '/boot', linkText: '切换分区方案看看' },
  f_nvs: { kicker: 'Flash · 0x9000', title: 'NVS', points: ['键值对存储', 'Wi-Fi 密码、校准数据、你自己的配置'] },
  f_app: { kicker: 'Flash · 0x10000', title: 'app.bin', tags: [['你的程序', 'amber']], points: ['由多个段组成', '<b>load</b> 段：拷贝进 IRAM / DRAM', '<b>map</b> 段：由 Cache 映射，直接在 Flash 里执行'], link: '/boot', linkText: '启动流程' },
};

function truthFig() {
  const rows = [[1, 1, 1, 1], [0, 0, 1, 1], [1, 0, 0, 1], [0, 1, 1, 0]];
  const c = (v) => `<tspan fill="${v ? 'var(--hi)' : 'var(--lo)'}" font-weight="700">${v}</tspan>`;
  return `<div class="mini-fig"><svg viewBox="0 0 280 120" font-family="var(--mono)" font-size="12">
    <text x="20" y="18" fill="var(--ink-3)">DTR  RTS  →  EN  GPIO0</text>
    ${rows.map((r, i) => `<text x="28" y="${42 + i * 22}" fill="var(--ink)">${c(r[0])}    ${c(r[1])}    →  ${c(r[2])}    ${c(r[3])}</text>
      <text x="200" y="${42 + i * 22}" fill="var(--ink-3)" font-size="11">${['运行', '运行', '复位', 'BOOT低'][i]}</text>`).join('')}
  </svg></div>`;
}

