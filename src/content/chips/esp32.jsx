import React from 'react';
import {
  PARTS, UPLOAD_STEPS, BOOT_STAGES, BOOT_LOG, buttonsResult, AI_TELL, YOU_CHECK, SAMPLE_PROMPT, QUIZ,
} from '../../data/simple.js';
import { ANALOGY, PIN_CATS, PIN_ROWS, pinCat, pinNote } from '../../data/visual.js';

export default {
  id: 'esp32',
  name: 'ESP32',
  board: 'ESP32 DevKitC',
  maker: '乐鑫 Espressif · 中国',
  tagline: '自带 Wi-Fi 和蓝牙的入门首选',
  facts: ['240 MHz 双核', '4 MB Flash', 'Wi-Fi + 蓝牙', '一根 USB 线搞定上传', 'AI 非常熟'],
  intro: 'ESP32 是一颗自带 Wi-Fi 和蓝牙的单片机。你可以把它想成一台缩小了很多倍的电脑：有“大脑”、有“硬盘”、有“网卡”，只是没有屏幕和键盘，靠引脚和外面的世界打交道。',
  has3d: true,
  analogy: ANALOGY,
  parts: PARTS,

  periph: {},
  pins: {
    lede: '板子两边一共 38 个引脚，并不是每个都能随便接。把鼠标移到引脚上看看，绿色的放心用。',
    rows: PIN_ROWS, cats: PIN_CATS, catOf: pinCat, noteOf: pinNote,
    label: (p) => (p.gpio != null ? `GPIO ${p.gpio}` : p.name),
    silk: (p) => p.gpio != null && p.name !== String(p.gpio),
    def: { row: 'top', i: 13 }, art: 'esp32',
  },

  upload: {
    lede: '你只按了一个按钮，背后其实走了四步。了解这四步，上传失败时就知道卡在了哪里。',
    steps: UPLOAD_STEPS,
    fig: { link1: 'USB 线', mid: ['翻译官', 'CH340 / CP2102'], link2: '串口', chip: 'ESP32', flash: 'Flash', keys: ['EN 复位', 'BOOT'], ctl: '自动替你按键' },
    tail: '整个过程大概 10~30 秒，你在 Arduino IDE 里点一下"上传"就全自动完成了。',
  },
  boot: {
    lede: '像接力赛一样跑三棒，最后一棒才轮到你的程序。整个过程不到半秒。',
    stages: BOOT_STAGES, log: BOOT_LOG, monitor: '串口监视器 · 115200', resetBtn: '按一下 EN 重启',
    tip: '小技巧：板子出问题时，先打开串口监视器按一下 EN，把这些日志整段复制给 AI，比描述现象有用得多。',
  },
  buttons: {
    lede: '板子上这两个小按键，决定了芯片是运行你的程序，还是等着你上传新程序。',
    reset: ['EN', '复位 / 重启'], boot: ['BOOT', '选择启动方式'],
    result: buttonsResult, auto: '让上传工具替我按', autoNote: '先按住 BOOT，再按 EN，然后松开 BOOT',
    rows: [['没按', '运行程序', '（平时都是这样）'], ['按住', '等待下载', '（上传前要这样）']],
    motto: <>记住一句话就够了：<b>BOOT 决定"去哪"，EN 负责"出发"</b>。芯片只在重启那一瞬间看 BOOT，启动后再按 BOOT 就没用了。</>,
  },
  cautions: [
    { fig: 'level', t: '引脚只认 3.3V', d: '5V 的信号直接接上去可能烧坏引脚。中间加一个电平转换模块。' },
    { fig: 'power', t: '电机、舵机单独供电', d: '它们启动时电流很大，会把板子拖到重启。用电池单独供电，GND 接在一起。' },
    { fig: 'pins', t: '有些引脚别乱用', d: '有的接着 Flash，有的影响启动，有的只能输入。接线前查一下。' },
    { fig: 'wifi', t: '只支持 2.4GHz Wi-Fi', d: '连不上网时，先看看是不是连成了 5G 的那个 Wi-Fi。' },
  ],
  ai: {
    level: 3, levelText: 'AI 对 ESP32 + Arduino 非常熟，网上例程多，大部分需求一次就能写对。',
    tell: AI_TELL, check: YOU_CHECK, prompt: SAMPLE_PROMPT,
  },
  quiz: QUIZ,
};
