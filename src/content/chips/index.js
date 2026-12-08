import esp32 from './esp32.jsx';
import stm32 from './stm32.jsx';
import py32 from './py32.jsx';

export const CHIPS = { esp32, stm32, py32 };
export const CHIP_ORDER = ['esp32', 'stm32', 'py32'];

// "三颗怎么选"对比表。score 用 1~3 画小格子。
export const COMPARE = [
  { k: '一块板子多少钱', v: { esp32: '¥20 左右', stm32: '¥10~15', py32: '芯片几毛钱，小板几块钱' } },
  { k: '速度', v: { esp32: '240 MHz × 2 核', stm32: '72 MHz', py32: '24 MHz' }, score: { esp32: 3, stm32: 2, py32: 1 } },
  { k: '能放多少程序', v: { esp32: '4 MB', stm32: '64 KB', py32: '20 KB' }, score: { esp32: 3, stm32: 2, py32: 1 } },
  { k: 'Wi-Fi / 蓝牙', v: { esp32: '自带', stm32: '没有', py32: '没有' }, score: { esp32: 3, stm32: 0, py32: 0 } },
  { k: '怎么下载程序', v: { esp32: '一根 USB 线', stm32: 'ST-Link 下载器', py32: 'DAP-Link 下载器' } },
  { k: '常用开发方式', v: { esp32: 'Arduino / ESP-IDF', stm32: 'CubeIDE / Keil + HAL', py32: 'Keil + 官方 HAL' } },
  { k: 'AI 熟不熟', v: { esp32: '非常熟', stm32: '非常熟', py32: '不太熟，要喂例程' }, score: { esp32: 3, stm32: 3, py32: 1 } },
  { k: '上手难度', v: { esp32: '最简单', stm32: '中等', py32: '中等偏难' }, score: { esp32: 3, stm32: 2, py32: 1 } },
  { k: '供电', v: { esp32: '3.3V（板子上有稳压）', stm32: '3.3V（板子上有稳压）', py32: '1.7~5.5V 直接接' } },
];

export const PICK = [
  { q: '要联网：手机遥控、上传数据、智能家居', chip: 'esp32', why: '自带 Wi-Fi 和蓝牙，不用另外加模块。' },
  { q: '第一次玩单片机，想尽快看到效果', chip: 'esp32', why: '一根 USB 线就能下载，Arduino 例程最多，AI 也最熟。' },
  { q: '电机控制、工业设备、想找工作', chip: 'stm32', why: '工业界用得最多，定时器和外设很强，资料和教程最多。' },
  { q: '要做很多个、对成本很敏感的小东西', chip: 'py32', why: '一颗几毛钱，外围几乎不用元件，电池直接供电。' },
];
