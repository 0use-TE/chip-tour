// ESP32 DevKitC（V4 布局）教学模型数据。单位：毫米。
// 坐标系：X 沿板子长边（天线在 -X，USB 在 +X），Z 指向观察者，Y 向上。

export const PIN_PITCH = 2.54;
export const PIN_X0 = -23;
export const ROW_Z = { J2: 12.7, J3: -12.7 };

// tags: power | strap | flash | jtag | uart | input | adc | dac | touch | spi | i2c
export const J2 = [
  { name: '3V3', tags: ['power'], desc: 'LDO 输出的 3.3V，可以给外设供电，也可以从这里直接给板子供 3.3V。' },
  { name: 'EN', gpio: null, tags: ['power', 'reset'], desc: '芯片使能 / 复位（CHIP_PU）。低电平 = 复位，高电平 = 运行。板上有 10kΩ 上拉和 RC 电容，EN 按键和 Q1 三极管都接在这里。' },
  { name: 'VP', gpio: 36, tags: ['input', 'adc'], desc: 'GPIO36（SENSOR_VP），ADC1_CH0。只能输入，没有内部上下拉。' },
  { name: 'VN', gpio: 39, tags: ['input', 'adc'], desc: 'GPIO39（SENSOR_VN），ADC1_CH3。只能输入。' },
  { name: '34', gpio: 34, tags: ['input', 'adc'], desc: 'GPIO34，ADC1_CH6。只能输入。' },
  { name: '35', gpio: 35, tags: ['input', 'adc'], desc: 'GPIO35，ADC1_CH7。只能输入。' },
  { name: '32', gpio: 32, tags: ['adc', 'touch'], desc: 'GPIO32，ADC1_CH4，TOUCH9，可接 32.768kHz 晶振（XTAL_32K_P）。' },
  { name: '33', gpio: 33, tags: ['adc', 'touch'], desc: 'GPIO33，ADC1_CH5，TOUCH8，XTAL_32K_N。' },
  { name: '25', gpio: 25, tags: ['dac', 'adc'], desc: 'GPIO25，DAC1，ADC2_CH8。注意：ADC2 在 Wi-Fi 工作时不能使用。' },
  { name: '26', gpio: 26, tags: ['dac', 'adc'], desc: 'GPIO26，DAC2，ADC2_CH9。' },
  { name: '27', gpio: 27, tags: ['adc', 'touch'], desc: 'GPIO27，ADC2_CH7，TOUCH7。' },
  { name: '14', gpio: 14, tags: ['jtag', 'adc'], desc: 'GPIO14 = MTMS，JTAG 的 TMS。上电时会输出一段 PWM 信号。' },
  { name: '12', gpio: 12, tags: ['strap', 'jtag', 'adc'], desc: '⚠️ GPIO12 = MTDI，strapping 引脚：复位时为高 → Flash 电压被设为 1.8V → 3.3V 的 Flash 读不出来 → 无法启动。同时是 JTAG 的 TDI。' },
  { name: 'GND', tags: ['power'], desc: '地。' },
  { name: '13', gpio: 13, tags: ['jtag', 'adc'], desc: 'GPIO13 = MTCK，JTAG 的 TCK。' },
  { name: 'SD2', gpio: 9, tags: ['flash'], desc: 'GPIO9，连接模组内部 SPI Flash（SD2/WP），不要使用。' },
  { name: 'SD3', gpio: 10, tags: ['flash'], desc: 'GPIO10，连接模组内部 SPI Flash（SD3/HOLD），不要使用。' },
  { name: 'CMD', gpio: 11, tags: ['flash'], desc: 'GPIO11，连接模组内部 SPI Flash（CMD/CS），不要使用。' },
  { name: '5V', tags: ['power'], desc: 'USB 的 5V（经过二极管）。也可以从这里输入 5V 给板子供电。' },
];

export const J3 = [
  { name: 'GND', tags: ['power'], desc: '地。' },
  { name: '23', gpio: 23, tags: ['spi'], desc: 'GPIO23，VSPI MOSI。' },
  { name: '22', gpio: 22, tags: ['i2c'], desc: 'GPIO22，Arduino 默认的 I2C SCL。' },
  { name: 'TX', gpio: 1, tags: ['uart'], desc: 'GPIO1 = U0TXD。连接 CH340 的 RXD，启动日志、printf、下载协议都从这里发出去。' },
  { name: 'RX', gpio: 3, tags: ['uart'], desc: 'GPIO3 = U0RXD。连接 CH340 的 TXD，esptool 发来的命令从这里进来。' },
  { name: '21', gpio: 21, tags: ['i2c'], desc: 'GPIO21，Arduino 默认的 I2C SDA。' },
  { name: 'GND', tags: ['power'], desc: '地。' },
  { name: '19', gpio: 19, tags: ['spi'], desc: 'GPIO19，VSPI MISO。' },
  { name: '18', gpio: 18, tags: ['spi'], desc: 'GPIO18，VSPI SCK。' },
  { name: '5', gpio: 5, tags: ['strap', 'spi'], desc: 'GPIO5，strapping 引脚（和 MTDO 一起决定 SDIO 从机时序），VSPI CS。上电时会输出 PWM。' },
  { name: '17', gpio: 17, tags: [], desc: 'GPIO17，UART2 TX。WROVER 模组上被 PSRAM 占用。' },
  { name: '16', gpio: 16, tags: [], desc: 'GPIO16，UART2 RX。WROVER 模组上被 PSRAM 占用。' },
  { name: '4', gpio: 4, tags: ['adc', 'touch'], desc: 'GPIO4，ADC2_CH0，TOUCH0。' },
  { name: '0', gpio: 0, tags: ['strap'], desc: '⭐ GPIO0，启动模式引脚。复位释放时为低 → 下载模式；为高（内部上拉）→ 从 Flash 启动。BOOT 按键和 Q2 三极管都接在这里。' },
  { name: '2', gpio: 2, tags: ['strap', 'adc'], desc: 'GPIO2，strapping 引脚：进入下载模式时必须为低或悬空。很多板子在这里接了 LED。' },
  { name: '15', gpio: 15, tags: ['strap', 'jtag', 'adc'], desc: 'GPIO15 = MTDO，strapping 引脚：拉低后 ROM 不再输出启动日志。同时是 JTAG 的 TDO。' },
  { name: 'SD1', gpio: 8, tags: ['flash'], desc: 'GPIO8，连接模组内部 SPI Flash（SD1/MISO），不要使用。' },
  { name: 'SD0', gpio: 7, tags: ['flash'], desc: 'GPIO7，连接模组内部 SPI Flash（SD0/MOSI），不要使用。' },
  { name: 'CLK', gpio: 6, tags: ['flash'], desc: 'GPIO6，连接模组内部 SPI Flash（CLK），不要使用。' },
];

// 给新手用的两个分组：别乱用（启动 / Flash 相关）和放心用
for (const p of [...J2, ...J3]) {
  if (p.tags.includes('strap') || p.tags.includes('flash')) p.tags.push('avoid');
  else if (p.gpio != null && !p.tags.includes('input') && !p.tags.includes('uart')) p.tags.push('safe');
}

export const PIN_FILTERS = [
  { id: 'avoid', label: '别乱用', color: '#b24a2c' },
  { id: 'safe', label: '放心用', color: '#2c7a4b' },
  { id: 'none', label: '全部', color: null },
  { id: 'strap', label: 'Strapping', color: '#f5a524' },
  { id: 'flash', label: 'Flash 占用', color: '#f05252' },
  { id: 'jtag', label: 'JTAG', color: '#60a5fa' },
  { id: 'uart', label: 'UART0', color: '#2dd4bf' },
  { id: 'input', label: '仅输入', color: '#a78bfa' },
  { id: 'power', label: '电源', color: '#e5e7eb' },
];

export const COMPONENTS = {
  module: {
    short: '模组',
    name: 'ESP32-WROOM-32 模组',
    sub: 'U1 · 18 × 25.5 mm',
    html: `<p>板子的核心。金属屏蔽罩下面其实是一块<b>小电路板</b>，上面有：</p>
      <ul><li><b>ESP32-D0WD</b> 芯片：两个 Xtensa LX6 内核、ROM、SRAM、Wi-Fi/蓝牙</li>
      <li><b>4MB SPI Flash</b>：你的程序存放在这里，ESP32 芯片内部<b>没有</b> Flash</li>
      <li><b>40MHz 晶振</b>、射频匹配电路、PCB 天线</li></ul>
      <p>点击上方的「打开屏蔽罩」可以看到内部结构。</p>`,
    link: '/boot',
    linkText: '看看芯片上电后做了什么 →',
  },
  soc: {
    short: 'ESP32 芯片',
    name: 'ESP32-D0WD 芯片',
    sub: 'QFN48 · 5 × 5 mm',
    html: `<p>真正的 SoC。启动相关的部分：</p>
      <ul><li><b>ROM（448KB）</b>：出厂固化的一级 bootloader、下载模式程序、常用函数库。<b>无法修改</b></li>
      <li><b>SRAM（520KB）</b>：分为 IRAM（存放代码）和 DRAM（存放数据）</li>
      <li><b>Cache + MMU</b>：把外部 Flash 映射成 CPU 可以直接访问的地址，实现 XIP</li>
      <li><b>eFuse</b>：一次性编程的配置位（MAC 地址、Flash 加密、Flash 电压等）</li></ul>`,
    link: '/boot',
    linkText: '启动流程 →',
  },
  flash: {
    short: 'SPI Flash',
    name: 'SPI Flash（4MB）',
    sub: 'U3 · 通过 GPIO6–11 连接',
    html: `<p>存放 bootloader、分区表和程序的<b>外置</b>存储芯片，ESP32 通过 SPI 总线读取它。</p>
      <table><tr><td class="mono">0x1000</td><td>二级 bootloader</td></tr>
      <tr><td class="mono">0x8000</td><td>分区表</td></tr>
      <tr><td class="mono">0x9000</td><td>NVS</td></tr>
      <tr><td class="mono">0x10000</td><td>应用程序（factory）</td></tr></table>
      <p style="margin-top:10px">GPIO6–11 被它占用，所以排针上的 SD0–SD3、CMD、CLK <b>不能当作普通 IO 使用</b>。</p>`,
    link: '/boot',
    linkText: '看看 bootloader 怎么读取它 →',
  },
  xtal: {
    short: '晶振',
    name: '40MHz 晶振',
    sub: 'Y1',
    html: `<p>主时钟源。上电后芯片先用内部 RC 振荡器运行 ROM 代码，再切换到晶振 + PLL，CPU 可以跑到 160/240MHz。</p>
      <p>启动日志里打印的波特率是 115200，这是按 40MHz 晶振计算出来的。如果用的是 26MHz 晶振，日志波特率会变成 74880 左右。</p>`,
  },
  antenna: {
    short: '天线',
    name: 'PCB 天线',
    sub: '2.4GHz 倒 F 天线',
    html: `<p>直接用 PCB 铜箔走线做成的天线。为了保证信号，<b>天线下方不能铺铜，附近也不能放金属</b>，所以模组的天线部分会伸出板子边缘。</p>`,
  },
  usb: {
    short: 'USB 接口',
    name: 'Micro-USB 接口',
    sub: 'J1',
    html: `<p>同时负责<b>供电</b>（5V → LDO → 3.3V）和<b>通信</b>（D+/D− → CH340C）。</p>
      <p>注意：经典 ESP32 芯片本身<b>没有 USB 控制器</b>，所以必须经过 CH340 转换成串口。ESP32-S3/C3 内部集成了 USB-Serial-JTAG，可以直接接 USB。</p>`,
    link: '/chain',
    linkText: 'USB 上传输的是什么 →',
  },
  ch340: {
    short: 'CH340C',
    name: 'CH340C USB 转串口',
    sub: 'U2 · SOP-16',
    html: `<p>把 USB 转换成 UART。除了 TXD/RXD，它还有两个<b>由电脑控制的输出引脚</b>：</p>
      <ul><li><b>DTR#</b>、<b>RTS#</b>：低电平有效。esptool 调用 <code>setDTR()</code> 时，驱动发送 USB 厂商请求 <code>0xA4</code>，CH340 修改引脚电平</li></ul>
      <p>它不知道对面接的是 ESP32，只是忠实地执行电脑的指令。（DevKitC 官方版使用的是 CP2102N，原理相同。）</p>`,
    link: '/chain',
    linkText: '从 setDTR() 到引脚电平 →',
  },
  q1: {
    short: 'Q1',
    name: 'Q1 · 控制 EN',
    sub: 'NPN 三极管 · SOT-23',
    html: `<p>基极接 <b>DTR</b>（串 10kΩ），发射极接 <b>RTS</b>，集电极接 <b>EN</b>。</p>
      <p>只有在 <b>DTR 引脚为高、RTS 引脚为低</b>时，Q1 导通，把 EN 拉低，芯片复位。</p>`,
    link: '/autoreset',
    linkText: '在仿真器里拨动 DTR/RTS 试试 →',
  },
  q2: {
    short: 'Q2',
    name: 'Q2 · 控制 GPIO0',
    sub: 'NPN 三极管 · SOT-23',
    html: `<p>基极接 <b>RTS</b>（串 10kΩ），发射极接 <b>DTR</b>，集电极接 <b>GPIO0</b>。</p>
      <p>只有在 <b>RTS 引脚为高、DTR 引脚为低</b>时，Q2 导通，把 GPIO0 拉低。</p>
      <p>两个三极管交叉连接，DTR 和 RTS 同时为低（串口软件刚打开端口时常见）的情况下，两个三极管都不导通，芯片不会被误复位。</p>`,
    link: '/autoreset',
    linkText: '自动下载电路仿真 →',
  },
  cap_en: {
    short: 'EN 电容',
    name: 'EN 上的 RC 电容',
    sub: 'C · 约 1µF + 10kΩ 上拉',
    html: `<p>一个不起眼但关键的元件。它让 EN 的电压<b>缓慢上升</b>（τ = RC ≈ 10ms）：</p>
      <ul><li>上电时：等电源稳定后再释放复位</li>
      <li>自动下载时：esptool 的时序里有一个短暂的"漏洞"，EN 已经释放而 GPIO0 还没拉低。这个电容把复位释放的时刻往后推了几毫秒，盖住了这个漏洞</li></ul>
      <p>电容太小或者没焊，自动下载就会<b>时好时坏</b>。</p>`,
    link: '/autoreset',
    linkText: '调节电容大小看看效果 →',
  },
  btn_en: {
    short: 'EN 按键',
    name: 'EN 按键（复位）',
    sub: 'SW1',
    html: `<p>按下时把 EN 拉到地，芯片复位；松开后 EN 通过 RC 电路缓慢恢复为高电平，芯片重新启动。</p>`,
    link: '/autoreset',
    linkText: '手动按键时序 →',
  },
  btn_boot: {
    short: 'BOOT 按键',
    name: 'BOOT 按键',
    sub: 'SW2 · 接 GPIO0',
    html: `<p>按下时把 <b>GPIO0</b> 拉到地。</p>
      <p><b>按住 BOOT → 按一下 EN → 松开 BOOT</b>：复位释放的瞬间 GPIO0 为低，ROM 进入下载模式。</p>
      <p>程序运行后，GPIO0 就是普通 IO，BOOT 键可以当作用户按键使用。</p>`,
    link: '/strapping',
    linkText: 'Strapping 引脚详解 →',
  },
  ldo: {
    short: 'LDO',
    name: 'AMS1117-3.3 稳压芯片',
    sub: 'U4 · SOT-223',
    html: `<p>把 USB 的 5V 降到 3.3V。Wi-Fi 发射时 ESP32 的峰值电流可以达到 ~500mA，如果 LDO 或者 USB 线供电不足，会出现 <code>Brownout detector was triggered</code> 错误并不断重启。</p>`,
  },
  led: {
    short: '电源灯',
    name: '电源指示灯',
    sub: 'D1',
    html: `<p>接在 3.3V 上，亮了只说明 LDO 有输出，<b>不代表</b>芯片在运行。</p>`,
  },
};

// 信号路径（在板子坐标系中，y 自动加在 PCB 表面上方）
export const SIGNALS = [
  { id: 'usb', label: 'USB D+/D−', color: '#60a5fa', pts: [[26, 0.5], [18, 0.5], [12.6, 0.6]] },
  { id: 'uart', label: 'UART TX/RX', color: '#2dd4bf', pts: [[2.2, -1.2], [-2, -1.6], [-7, -2.2]] },
  { id: 'dtr', label: 'DTR', color: '#f5a524', pts: [[9.6, 2.4], [11.5, 3.4], [14.2, 4.6]] },
  { id: 'dtr2', label: 'DTR', color: '#f5a524', pts: [[9.6, 2.4], [12.5, 0.6], [14.8, -2.6], [16.6, -3.6]] },
  { id: 'rts', label: 'RTS', color: '#a78bfa', pts: [[10.6, -2.4], [11.8, -3.4], [14.2, -4.6]] },
  { id: 'rts2', label: 'RTS', color: '#a78bfa', pts: [[10.6, -2.4], [13.2, -0.6], [15, 2.6], [16.6, 3.6]] },
  { id: 'en', label: 'EN', color: '#f05252', pts: [[16.6, 5.4], [18.8, 7.8], [20.4, 7.8]] },
  { id: 'en2', label: 'EN', color: '#f05252', pts: [[18.3, 8.6], [17.6, 11.2], [0, 11.25], [-14, 11.25], [-20.46, 11.8]] },
  { id: 'en3', label: 'EN', color: '#f05252', pts: [[-6.5, 11.25], [-8.5, 9.6], [-10, 9.2]] },
  { id: 'gpio0', label: 'GPIO0', color: '#fb923c', pts: [[16.6, -5.4], [18.8, -7.8], [20.4, -7.8]] },
  { id: 'gpio02', label: 'GPIO0', color: '#fb923c', pts: [[18.8, -7.8], [17.5, -11.2], [12, -11.25], [10.02, -11.8]] },
  { id: 'gpio03', label: 'GPIO0', color: '#fb923c', pts: [[12, -11.25], [0, -11.25], [-6, -8.6], [-8, -7]] },
];
