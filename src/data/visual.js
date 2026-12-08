// 首页各张"图"用到的数据（全部是大白话）
import { J2, J3 } from './board-data.js';

/* ---------------- 和电脑比一比 ---------------- */
export const ANALOGY = [
  { icon: 'cpu', pc: 'CPU', pcSpec: '约 3 GHz · 8 核', esp: 'ESP32 芯片', espSpec: '240 MHz · 2 核', part: 'soc', note: '慢十几倍，但控制灯和传感器绰绰有余' },
  { icon: 'disk', pc: '硬盘', pcSpec: '512 GB', esp: 'Flash', espSpec: '4 MB', part: 'flash', note: '只装一个程序，断电不丢' },
  { icon: 'ram', pc: '内存', pcSpec: '16 GB', esp: 'RAM', espSpec: '520 KB', part: 'soc', note: '运行时的草稿纸，断电就清空' },
  { icon: 'rom', pc: 'BIOS 开机自检', pcSpec: '主板自带', esp: '出厂程序 ROM', espSpec: '芯片自带', part: 'soc', note: '永远在，负责开机和接收新程序' },
  { icon: 'wifi', pc: '网卡', pcSpec: 'Wi-Fi / 网线', esp: 'Wi-Fi + 蓝牙', espSpec: '模组顶端的天线', part: 'antenna', note: '芯片自带，不用再买模块' },
  { icon: 'power', pc: '电源适配器', pcSpec: '220V → 19V', esp: '稳压芯片', espSpec: '5V → 3.3V', part: 'ldo', note: '电流有限，带不动电机' },
  { icon: 'io', pc: 'USB 口 · 键盘 · 屏幕', pcSpec: '连接外面的世界', esp: '引脚 GPIO', espSpec: '30 多个', part: null, note: '接灯、按钮、传感器、屏幕', link: 'pins' },
];

/* ---------------- 它能接什么 ---------------- */
export const PERIPHS = [
  {
    id: 'led', name: 'LED 灯', iface: 'GPIO 输出', color: 'var(--ok)', fig: 'out',
    how: '引脚输出高电平（3.3V）灯就亮，输出低电平（0V）灯就灭，就是一个能用程序控制的开关。',
    wires: '1 根信号线 + GND，记得串一个 220Ω 左右的电阻',
    pins: '任何"放心用"的引脚，比如 GPIO 4、16、17',
    ai: '用 GPIO 4 控制一个 LED，每秒闪烁一次',
  },
  {
    id: 'btn', name: '按钮', iface: 'GPIO 输入', color: 'var(--ok)', fig: 'in',
    how: '芯片读引脚是高电平还是低电平，就知道按钮有没有被按下。',
    wires: '1 根信号线 + GND，在代码里打开内部上拉',
    pins: 'GPIO 13、14、27 这类普通引脚',
    ai: '按钮接在 GPIO 13 和 GND 之间，用内部上拉，按下时串口打印一行字',
  },
  {
    id: 'servo', name: '舵机 · 调光', iface: 'PWM', color: 'var(--k-ctl)', fig: 'pwm',
    how: '让引脚飞快地开、关。"开"的时间占比越大，灯越亮、舵机转得越多。',
    wires: '1 根信号线；舵机要单独供电，并且和板子共地',
    pins: '几乎所有输出引脚都能 PWM，比如 GPIO 18、19',
    ai: '用 GPIO 18 控制 SG90 舵机在 0~180 度之间来回转',
  },
  {
    id: 'pot', name: '旋钮 · 光敏', iface: 'ADC 模拟输入', color: 'var(--k-com)', fig: 'adc',
    how: '把 0~3.3V 之间连续变化的电压，变成 0~4095 之间的一个数字。',
    wires: '1 根信号线 + 3.3V + GND',
    pins: 'GPIO 32~39（开着 Wi-Fi 也能读）',
    ai: '电位器接在 GPIO 34，每 100ms 读一次，换算成 0~100% 打印出来',
  },
  {
    id: 'oled', name: 'OLED 屏 · 传感器', iface: 'I2C', color: 'var(--k-dig)', fig: 'i2c',
    how: '两根线（SDA 数据、SCL 时钟）上可以挂好几个设备，每个设备有自己的"门牌号"（地址）。',
    wires: '2 根信号线 + 3.3V + GND',
    pins: 'SDA = GPIO 21，SCL = GPIO 22（默认）',
    ai: '用 I2C 接 SSD1306 OLED（SDA 21，SCL 22），在屏幕上显示温度',
  },
  {
    id: 'sd', name: 'SD 卡 · 彩屏', iface: 'SPI', color: 'var(--accent)', fig: 'spi',
    how: '4 根线，比 I2C 快得多，适合传大量数据。每个设备有一根"点名线"（CS），点到谁就和谁说话。',
    wires: '4 根信号线（SCK、MOSI、MISO、CS）+ 电源',
    pins: 'SCK 18 · MOSI 23 · MISO 19 · CS 5',
    ai: '用 SPI 接 microSD 卡模块（CS 接 GPIO 5），把数据存成 CSV 文件',
  },
  {
    id: 'gps', name: 'GPS · 另一块板', iface: 'UART 串口', color: 'var(--bad)', fig: 'uart',
    how: '一根线发（TX），一根线收（RX）。两边要交叉接：我的 TX 接你的 RX。',
    wires: '2 根信号线 + GND',
    pins: 'UART2：RX = GPIO 16，TX = GPIO 17（UART0 留给 USB）',
    ai: '用 UART2（RX 16，TX 17，9600 波特率）读取 GPS 模块的经纬度',
  },
  {
    id: 'phone', name: '手机 · 路由器', iface: 'Wi-Fi · 蓝牙', color: 'var(--ink-2)', fig: 'wifi',
    how: '不用接线。可以连家里的 Wi-Fi 上网，也可以自己开热点，或者用蓝牙连手机。',
    wires: '不需要接线',
    pins: '无，天线在模组顶端',
    ai: '连上 Wi-Fi 后开一个网页，手机打开就能看到温度',
  },
];

/* ---------------- 引脚地图 ---------------- */
export const PIN_CATS = {
  safe: { label: '放心用', color: '#2c7a4b', text: '普通引脚，输入输出都行，大胆用。' },
  strap: { label: '启动相关', color: '#d9822b', text: '能用，但芯片重启时会"看"它的电平。接外设时别让它在上电时被拉高或拉低。' },
  flash: { label: '不能用', color: '#b24a2c', text: '接着模组内部的 Flash，程序就存在那里。用了会直接死机。' },
  input: { label: '只能输入', color: '#7a4fb3', text: '只能读（传感器、按钮），不能输出（点灯）。也没有内部上拉。' },
  uart: { label: '串口占用', color: '#0d7d8a', text: 'USB 上传和串口打印都走这两根线，尽量别接别的东西。' },
  power: { label: '电源', color: '#7a7466', text: '电源和复位，不是普通信号引脚。' },
};

export function pinCat(p) {
  const t = p.tags || [];
  if (t.includes('flash')) return 'flash';
  if (t.includes('strap')) return 'strap';
  if (t.includes('power') || t.includes('reset')) return 'power';
  if (t.includes('uart')) return 'uart';
  if (t.includes('input')) return 'input';
  return 'safe';
}

const NOTE = {
  21: 'I2C 默认的 SDA（数据线），接屏幕、传感器常用。',
  22: 'I2C 默认的 SCL（时钟线）。',
  23: 'SPI 默认的 MOSI。',
  19: 'SPI 默认的 MISO。',
  18: 'SPI 默认的 SCK。',
  5: 'SPI 默认的 CS。上电时会输出一小段信号。',
  25: '能输出真正的模拟电压（DAC）。开 Wi-Fi 时不能做模拟输入。',
  26: '能输出模拟电压（DAC）。开 Wi-Fi 时不能做模拟输入。',
  27: '普通引脚，也能做触摸感应。开 Wi-Fi 时不能做模拟输入。',
  32: '模拟输入（开 Wi-Fi 也能用）、触摸感应。',
  33: '模拟输入（开 Wi-Fi 也能用）、触摸感应。',
  34: '模拟输入，适合接旋钮、光敏电阻。',
  35: '模拟输入，适合接旋钮、光敏电阻。',
  36: '模拟输入（板上丝印 VP）。',
  39: '模拟输入（板上丝印 VN）。',
  4: '普通引脚，也能做触摸感应。开 Wi-Fi 时不能做模拟输入。',
  2: '很多板子在这里接了一颗板载 LED。下载程序时要保持低电平。',
  0: 'BOOT 键就接在这里。重启时为低 → 进入下载模式。',
  12: '重启时如果是高电平，Flash 电压会被设错，板子起不来。别接上拉。',
  15: '重启时被拉低，启动日志就不打印了（不影响运行）。',
  13: '普通引脚，也能做触摸感应。',
  14: '普通引脚。上电时会输出一小段信号。',
  16: 'UART2 默认的 RX。',
  17: 'UART2 默认的 TX。',
  1: '串口 TX，电脑上看到的打印信息从这里发出。',
  3: '串口 RX，上传的程序从这里进来。',
};
const NAME_NOTE = {
  '3V3': '输出 3.3V，给传感器、屏幕供电。',
  GND: '地。所有设备的 GND 都要接在一起。',
  '5V': 'USB 的 5V，可以给 5V 的模块供电（信号线仍然是 3.3V）。',
  EN: '接复位键，拉低就重启。',
};
export function pinNote(p) {
  if (p.gpio != null && NOTE[p.gpio]) return NOTE[p.gpio];
  if (NAME_NOTE[p.name]) return NAME_NOTE[p.name];
  return '';
}
export const PIN_ROWS = { top: J3, bottom: J2 };

/* ---------------- 上传失败排查 ---------------- */
export const TREE = {
  q1: { x: 560, y: 64, kind: 'q', title: '电脑能识别到板子吗？', sub: 'Arduino IDE → 工具 → 端口，能看到 COM 口' },
  a1: { x: 200, y: 200, kind: 'a', title: '换线、装驱动', sub: '换一根能传数据的 USB 线；装 CH340 或 CP2102 驱动' },
  q2: { x: 760, y: 200, kind: 'q', title: '上传卡在 Connecting...... 吗？', sub: '进度一直是一串点' },
  a2: { x: 480, y: 336, kind: 'a', title: '手动进入下载模式', sub: '按住 BOOT 键再点上传，看到 Writing 再松开' },
  q3: { x: 920, y: 336, kind: 'q', title: '上传成功了，串口里看到什么？', sub: '打开串口监视器，波特率 115200' },
  a3: { x: 660, y: 472, kind: 'a', title: '一堆乱码', sub: '波特率和代码里的 Serial.begin() 对不上' },
  a4: { x: 920, y: 472, kind: 'a', title: '不停重启', sub: 'Brownout = 电不够；Guru Meditation = 程序崩了，日志贴给 AI' },
  a5: { x: 1180, y: 472, kind: 'a', title: '什么都没有', sub: '按一下 EN；拔掉外设，检查 GPIO 12 / 0 / 2' },
};
export const TREE_EDGES = [
  ['q1', 'a1', '不能'], ['q1', 'q2', '能'],
  ['q2', 'a2', '是'], ['q2', 'q3', '不是'],
  ['q3', 'a3', '乱码'], ['q3', 'a4', '重启'], ['q3', 'a5', '没输出'],
];

/* ---------------- 和 AI 一起改 ---------------- */
export const AI_LOOP = [
  { t: '说清需求', s: '板子型号、接线、想要的效果' },
  { t: 'AI 写代码', s: '顺便问它要装哪些库' },
  { t: '编译上传', s: '报错就整段复制' },
  { t: '看现象', s: '打开串口监视器，按 EN' },
  { t: '把日志贴回去', s: '附上看到的现象' },
];
