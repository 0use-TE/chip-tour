import React, { useState } from 'react';
import { C, Fig, Seg, T } from '../../lessons/kit.jsx';

/* =========================================================
 * 1. 让 AI 看原理图
 * ========================================================= */
const CHATS = {
  bad: [
    ['me', '帮我看看这个原理图有没有问题。[一张模糊的截图]'],
    ['ai', '从图片来看，电路整体结构合理。建议检查电源部分是否有去耦电容，确保各元件连接正确，注意信号完整性……'],
  ],
  good: [
    ['me', '这是 ESP32-C3 + SHT30 + 按键的原理图，网表如下：\nU1 ESP32-C3: 3V3→3V3, GND→GND, GPIO9→BTN1, GPIO8→LED, GPIO4→SDA, GPIO5→SCL, EN→R1\nR1 10k: EN–3V3\nU2 SHT30: VDD→3V3, SDA→SDA, SCL→SCL\n请逐个网络检查，列出问题和依据。'],
    ['ai', '发现 4 个问题：\n1. EN 只有上拉，缺少 1µF 对地电容，上电可能启动不稳（见 ESP32-C3 硬件设计指南 2.3 节）。\n2. SDA / SCL 没有上拉电阻，建议各加 4.7kΩ 到 3V3。\n3. GPIO8、GPIO9 是启动相关引脚：GPIO9 接按键，按住上电会进入下载模式，这可以接受；GPIO8 上电时需为高电平，LED 的接法要确认。\n4. U1、U2 的电源脚都没有去耦电容，各加 100nF。\n不确定：SHT30 的 ADDR 脚没出现在网表里，它悬空会导致地址不确定，请确认。'],
  ],
};
function SchReviewFig() {
  const [k, setK] = useState('good');
  return (
    <Fig
      controls={<Seg label="怎么问" value={k} onChange={setK} options={[['bad', '扔一张截图'], ['good', '给网表 + 说清用途']]} />}
      caption={k === 'bad' ? <span className="bad">截图又小又糊，AI 只能说一些"正确的废话"。它根本看不清哪根线连到哪。</span> : <>给它<b>文字形式的连接关系</b>（网表），说清芯片型号，要求"逐个网络检查、给出依据"，AI 就能找出具体问题。<b>它说的依据，你要回手册核对一下。</b></>}
    >
      <div className="chat">
        {CHATS[k].map(([who, t], i) => <div key={i} className={`bubble ${who}`}><span className="who">{who === 'me' ? '你' : 'AI'}</span>{t}</div>)}
      </div>
    </Fig>
  );
}

/* =========================================================
 * 2. 让 AI 查 PCB
 * ========================================================= */
const MARKS = [
  { x: 330, y: 150, t: '去耦电容离芯片太远', d: 'C3 距 U1 的 VDD 脚约 15mm，建议移到 3mm 以内。', sure: true },
  { x: 700, y: 70, t: '天线下面有铜', d: '模组天线区域下方有地铜，会严重影响 Wi-Fi，按模组手册挖空。', sure: true },
  { x: 520, y: 225, t: '电源线偏细', d: '5V 输入到稳压芯片的线约 0.25mm，若电流超过 500mA 建议加宽到 0.6mm 以上。', sure: false },
  { x: 160, y: 95, t: 'USB 差分线', d: 'D+ / D- 两根线长度不一致，建议尽量等长、并排走。', sure: false },
];
function PcbReviewFig() {
  const [i, setI] = useState(0);
  const m = MARKS[i];
  return (
    <Fig
      controls={<span className="muted">AI 在截图上标出了 4 个问题，点数字看它说了什么</span>}
      caption={<><b>{i + 1}. {m.t}</b>：{m.d}　{m.sure ? <span style={{ color: 'var(--ok)' }}>（截图里能看清，比较可靠）</span> : <span className="bad">（AI 只能估计，需要你去软件里量一下确认）</span>}</>}
    >
      <svg viewBox="0 0 1000 300">
        <rect x="40" y="30" width="800" height="240" rx="12" fill="#1f6b45" />
        <rect x="60" y="80" width="60" height="50" rx="4" fill="#c9cdd0" />
        <path d="M120 98 H260 M120 112 H240 V130 H260" stroke="#c8894a" strokeWidth="3" fill="none" />
        <rect x="260" y="90" width="110" height="110" fill="#2b2823" />
        <rect x="140" y="230" width="24" height="12" fill="#c9a77a" /><path d="M164 236 H300 V200" stroke="#c8894a" strokeWidth="2" fill="none" />
        <rect x="620" y="40" width="200" height="150" fill="#c9cdd0" opacity=".9" />
        <rect x="620" y="40" width="200" height="50" fill="#b9773d" opacity=".55" />
        <path d="M630 80 h30 v-30 h16 v30 h16 v-30 h16 v30 h16 v-30 h16 v30" stroke="#d6ad5a" strokeWidth="3" fill="none" />
        <rect x="470" y="200" width="60" height="40" fill="#2b2823" />
        <path d="M60 225 H470" stroke="#c8894a" strokeWidth="2" />
        {MARKS.map((mk, k) => (
          <g key={k} className="hot" onClick={() => setI(k)} transform={`translate(${mk.x} ${mk.y})`}>
            <circle r="26" fill="none" stroke={k === i ? '#fff' : 'rgba(255,255,255,.5)'} strokeWidth="2.5" strokeDasharray="5 4" />
            <circle r="14" fill={mk.sure ? C.bad : C.ctl} className={k === i ? 'pulse' : ''} />
            <T x={0} y={5} c="#fff" w={700} fs={13}>{k + 1}</T>
          </g>
        ))}
        <g transform="translate(860 40)">
          <T x={0} y={14} a="start" c={C.ink2} fs={12} w={700}>AI 判断不了的</T>
          {['实际电流有多大', '板厂工艺能力', '外壳和装配', '会不会发热', '焊得好不好'].map((t, k) => <T key={t} x={0} y={42 + k * 24} a="start" fs={12}>· {t}</T>)}
        </g>
      </svg>
    </Fig>
  );
}

/* =========================================================
 * 3. 选型和查手册
 * ========================================================= */
const CHAPTERS = [
  ['概述 / 特性', 4, 'must', '先看这里：芯片能干什么、有多少引脚、多少内存，判断合不合适。'],
  ['引脚定义', 10, 'must', '每个引脚叫什么、能做什么。画原理图、选引脚全靠它。'],
  ['电气特性', 14, 'must', '供电范围、最大电流、高低电平的电压。决定能不能直接接你的模块。'],
  ['典型应用电路', 3, 'must', '厂家推荐的接法。照着画最不容易错，一定要看。'],
  ['外设详细说明', 120, 'ask', '几百页的寄存器说明，不用自己读。用到哪个外设，让 AI 帮你找对应的段落。'],
  ['封装尺寸', 6, 'ask', '画 PCB 时用。一般元件库里已经有了，自己画封装时才需要。'],
  ['订购信息', 2, 'ask', '型号后缀的含义（封装、温度、Flash 大小），买的时候核对一下。'],
];
function DatasheetFig() {
  const [i, setI] = useState(1);
  const total = CHAPTERS.reduce((s, c) => s + c[1], 0);
  let acc = 0;
  return (
    <Fig
      controls={<span className="muted">一本 160 页的数据手册，你真正要自己读的只有一小部分。点每一章看看</span>}
      caption={<><b>{CHAPTERS[i][0]}</b>（约 {CHAPTERS[i][1]} 页）：{CHAPTERS[i][3]}</>}
    >
      <svg viewBox="0 0 1000 220">
        {CHAPTERS.map(([t, n, kind], k) => {
          const x = 40 + (acc / total) * 920;
          const w = (n / total) * 920;
          acc += n;
          const must = kind === 'must';
          return (
            <g key={t} className={`hot ${k === i ? 'on' : ''}`} onClick={() => setI(k)}>
              <rect className="ring" x={x - 2} y={36} width={w + 4} height={88} rx="6" />
              <rect x={x + 1} y={40} width={Math.max(6, w - 2)} height={80} rx="4" fill={must ? C.acc : C.lo} opacity={k === i ? 1 : 0.85} />
              {w > 60 ? <T x={x + w / 2} y={86} c={must ? '#fff' : C.ink2} fs={12.5} w={600}>{t}</T> : (
                <g>
                  <line x1={x + w / 2} x2={x + w / 2} y1={124} y2={140 + (k % 2) * 24} stroke={C.rule} />
                  <T x={x + w / 2} y={154 + (k % 2) * 24} c={k === i ? C.acc : C.ink2} fs={11.5} w={k === i ? 700 : 400}>{t}</T>
                </g>
              )}
            </g>
          );
        })}
        <g transform="translate(40 200)"><rect width="14" height="14" rx="3" fill={C.acc} /><T x={22} y={12} a="start" fs={12}>自己要读（约 31 页）</T><rect x="190" width="14" height="14" rx="3" fill={C.lo} /><T x={212} y={12} a="start" fs={12}>用到再让 AI 帮你找</T></g>
      </svg>
    </Fig>
  );
}

/* ========================================================= */
export default {
  '/ai/schematic-review': {
    no: '看原理图', kicker: 'AI 协作', title: '让 AI 帮你检查原理图', Fig: SchReviewFig,
    one: 'AI 读不懂模糊的截图，但很擅长逐条核对文字。把原理图变成"谁连着谁"的文字（网表），说清楚芯片型号，它就能像一个细心的同事一样帮你查漏补缺。',
    points: [
      { t: '给文字，不给截图', d: '大部分 EDA 都能导出网表。或者自己按"芯片引脚 → 连到哪"一条条写出来。' },
      { t: '说清型号和用途', d: '具体到型号后缀。AI 才知道该对照哪份手册、哪些引脚有特殊要求。' },
      { t: '让它给出依据', d: '要求它说明每条意见来自手册哪一节。没有依据的，你要多打个问号。' },
      { t: '让它列出"不确定"', d: '明确要求它把拿不准的地方单独列出来，这些往往才是真问题。' },
    ],
    pits: [
      { bad: '发一张截图问"有没有问题"', good: '发网表 + 型号 + 用途，要求逐个网络检查' },
      { bad: 'AI 说没问题就直接下单', good: 'AI 能帮你漏掉的少一些，但最后还是要自己对一遍手册的典型电路' },
      { bad: '一次把整个大原理图丢进去', good: '按模块分开问：电源、MCU 最小系统、外设，每次一块' },
    ],
    ai: '我在设计一块[用途]的板子，主控是[完整型号]。下面是[电源 / MCU / 外设]部分的网表：\n[粘贴网表，或者每行写 "元件.引脚 → 网络名"]\n请：1）逐个网络检查是否正确；2）列出缺少的上拉/下拉/去耦/保护元件；\n3）检查启动相关引脚的用法；4）每条意见注明依据（手册章节）；5）把你不确定的单独列出来。',
    quiz: [
      { q: '让 AI 检查原理图，下面哪种方式最好？', a: ['发一张整板截图', '发网表并说明型号和用途', '只说"帮我看看"', '发 PCB 照片'], ok: 1, why: 'AI 读文字比读图准确得多，型号和用途让它知道该对照什么。' },
      { q: 'AI 给出的检查意见，你应该？', a: ['全部照做', '全部忽略', '对照手册核实关键的几条', '让另一个 AI 投票'], ok: 2, why: 'AI 可能说错，尤其是具体数值和引脚功能，要回手册确认。' },
    ],
  },
  '/ai/pcb-review': {
    no: '查 PCB', kicker: 'AI 协作', title: '让 AI 帮你查 PCB', Fig: PcbReviewFig,
    one: 'PCB 是图形，AI 看截图能发现"位置"类的明显问题：电容放远了、天线下面有铜、接口不在板边。但线宽、电流、工艺这些数字，它只能估计，需要你在软件里确认。',
    points: [
      { t: '分层截图', d: '顶层、底层分别截图，关掉丝印让画面干净，必要时放大局部。' },
      { t: '附上关键信息', d: '板子尺寸、层数、每路电源的电流、哪个是天线、哪个是晶振。' },
      { t: '让它按清单查', d: '去耦、晶振、天线、大电流路径、接口位置、散热，一项一项问。' },
      { t: 'DRC 先跑一遍', d: '线距、孔径这些规则问题，EDA 自带的 DRC 比 AI 更准。' },
    ],
    pits: [
      { bad: '一张缩略图让 AI 看整块板', good: '分层、分区域截图，配上文字说明' },
      { bad: '相信 AI 估计的线宽和距离', good: '在 EDA 里用测量工具量一下' },
      { bad: '用 AI 代替 DRC', good: 'DRC 查规则，AI 查"设计思路"，两个都要做' },
    ],
    ai: '这是我 PCB 的[顶层 / 底层]截图[附图]，两层板，尺寸[50×30mm]。\n关键信息：U1 是[ESP32-C3 模组，天线在右上角]，Y1 是晶振，5V 输入电流约[800mA]。\n请按以下清单逐项检查并标出位置：去耦电容、晶振、天线净空、大电流路径、\n接口位置、散热。对于需要量尺寸才能确定的，请告诉我要量什么。',
    quiz: [
      { q: '从 PCB 截图里，AI 最擅长发现哪类问题？', a: ['精确线宽', '元件位置是否合理（电容远近、天线净空）', '板厂工艺', '焊接质量'], ok: 1, why: '位置关系在图上一目了然，精确数值需要在软件里量。' },
      { q: '线距、孔径够不够这类规则问题，用什么查最可靠？', a: ['问 AI', 'EDA 的 DRC 检查', '目测', '打样试试'], ok: 1, why: 'DRC 按设定的规则逐一计算，不会漏。' },
    ],
  },
  '/ai/datasheet': {
    no: '查手册', kicker: 'AI 协作', title: '选型和查手册：让 AI 帮你读几百页', Fig: DatasheetFig,
    one: '数据手册动辄几百页，但真正要自己读的只有几十页：特性、引脚、电气参数、典型电路。剩下的寄存器细节，让 AI 帮你找到那一段、翻译成人话。',
    points: [
      { t: '选型先问需求', d: '告诉 AI 你要做什么、要哪些接口、预算多少，让它推荐 2~3 个型号并对比。' },
      { t: '四章必读', d: '特性、引脚定义、电气特性、典型应用电路。这些决定了能不能用、怎么接。' },
      { t: '把手册给 AI', d: '直接上传 PDF，或者粘贴相关章节。别让它"凭记忆"回答具体参数。' },
      { t: '核对关键数字', d: '电压范围、最大电流、引脚编号，AI 说完你翻到那一页看一眼。' },
    ],
    pits: [
      { bad: '问 AI "XX 芯片最大电流多少"不给手册', good: '附上手册，或者让它告诉你在哪一页，你自己看' },
      { bad: '只看商品页面的参数', good: '以官方数据手册为准，商品页经常写错' },
      { bad: '选了一颗没人用的冷门芯片', good: '优先选资料多、例程多的型号，AI 也更熟' },
    ],
    ai: '我要做[一个电池供电的温湿度记录器，要蓝牙，每 10 分钟记录一次，一节 CR2032 用半年]。\n请推荐 2~3 款主控芯片并对比：功耗、价格、开发难度、资料和例程多少。\n然后针对你最推荐的那颗，告诉我数据手册里我必须自己读的章节和页码。',
    quiz: [
      { q: '数据手册里，下面哪一章最应该自己仔细读？', a: ['寄存器详细说明', '典型应用电路', '修订历史', '版权声明'], ok: 1, why: '典型应用电路告诉你厂家推荐怎么接，照着画最不容易错。' },
      { q: '让 AI 回答芯片的具体参数，最可靠的做法是？', a: ['直接问', '把数据手册给它，并核对它引用的页码', '问三遍取多数', '看商品页'], ok: 1, why: 'AI 凭记忆可能记错，给它原文并自己核对最可靠。' },
    ],
  },
};
