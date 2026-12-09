import React, { useEffect, useRef, useState } from 'react';
import { C, Fig, Seg, Toggle, T, Mark } from '../lessons/kit.jsx';

// 进阶页"分区和 OTA"：三颗芯片共用一页，顶部切换芯片时高亮当前那一家。
// 讲的顺序：存储器在哪 → 上电谁先跑 → Flash 怎么分 → 为什么 ESP32 能 A/B 槽 → OTA 模拟器 → 对照表。

const NAMES = { esp32: 'ESP32', stm32: 'STM32', py32: 'PY32' };
const ORDER = ['esp32', 'stm32', 'py32'];

/* ================= 1. 存储器在哪：片内、片外 ================= */
const KIND = { cpu: '#3a372f', rom: '#7a4fb3', ram: '#2f6fb5', flash: '#c06a17' };
const MEM = {
  esp32: {
    pkg: 'ESP32-WROOM 模组（拆开铁壳）', die: 'ESP32 主芯片 = 片内',
    in: [
      { id: 'cpu', k: 'cpu', t: 'CPU', s: '双核 240MHz', d: 'CPU 不能直接从外部 Flash 执行程序，要靠缓存和 MMU 把 Flash 的内容"映射"成地址，再从映射后的地址取指令。' },
      { id: 'rom', k: 'rom', t: 'ROM', s: '448KB', d: '出厂固化，永远改不了。里面是一级引导程序、下载模式和一些库函数。每次上电都先跑它。' },
      { id: 'sram', k: 'ram', t: 'SRAM', s: '520KB', d: '放变量和栈，断电就丢。二级 bootloader 就是被 ROM 拷到这里运行的。' },
    ],
    ext: [
      { id: 'flash', k: 'flash', t: 'Flash', s: '4MB 等', d: '单独的一颗芯片，通过 SPI 接到主芯片上。bootloader、分区表、app、数据全在这里，断电不丢。有些型号（比如 C3FN4）把它塞进了同一个封装，但还是两块硅片，对 CPU 来说照样是外部 Flash。' },
      { id: 'psram', k: 'ram', t: 'PSRAM', s: '2MB / 8MB', opt: true, d: '片外的内存，用来扩充 SRAM，断电就丢。很多板子没有它也能正常跑。它和分区、OTA 没有关系。' },
    ],
  },
  stm32: {
    pkg: 'STM32F103C8T6（一颗芯片）', die: '一块硅片 = 片内',
    in: [
      { id: 'cpu', k: 'cpu', t: 'CPU', s: 'Cortex-M3 72MHz', d: '直接从片内 Flash 取指令，上电不需要任何准备。' },
      { id: 'rom', k: 'rom', t: '系统存储器', s: '0x1FFFF000', d: 'ST 出厂写好的串口下载程序，用户改不了。只有 BOOT0 = 1 时才会运行，平时完全不参与启动。' },
      { id: 'sram', k: 'ram', t: 'SRAM', s: '20KB', d: '放变量和栈，断电就丢。' },
      { id: 'flash', k: 'flash', t: 'Flash', s: '64KB · 从 0x08000000 开始', wide: true, d: '和 CPU 在同一块硅片上，上电就能直接执行。你的程序、自己写的 bootloader、参数区都在这里。' },
    ],
    ext: [],
  },
  py32: {
    pkg: 'PY32F002A（一颗芯片）', die: '一块硅片 = 片内',
    in: [
      { id: 'cpu', k: 'cpu', t: 'CPU', s: 'Cortex-M0+', d: '和 STM32 一样，直接从片内 Flash 取指令。' },
      { id: 'rom', k: 'rom', t: '系统存储器', s: '出厂 ISP', d: '普冉出厂写好的串口 ISP 程序，改不了。怎么进入、用哪个串口，不同型号不一样，查数据手册。' },
      { id: 'sram', k: 'ram', t: 'SRAM', s: '3KB', d: '放变量和栈，断电就丢。只有 3KB，栈和全局变量都要省着用。' },
      { id: 'flash', k: 'flash', t: 'Flash', s: '20KB · 从 0x08000000 开始', wide: true, d: '片内 Flash，原地执行。容量小，做远程升级只能用精简的方案。' },
    ],
    ext: [],
  },
};
function MemBlock({ b, x, y, w, h, sel, setSel, ext, off }) {
  const on = sel === b.id;
  return (
    <g className={`hot ${on ? 'on' : ''}`} onClick={() => setSel(b.id)} opacity={off ? 0.35 : 1}>
      <rect className="ring" x={x - 5} y={y - 5} width={w + 10} height={h + 10} rx="12" />
      <rect x={x} y={y} width={w} height={h} rx="8" fill={KIND[b.k]} stroke={on ? '#7fe3ea' : 'rgba(255,255,255,.15)'} strokeWidth={on ? 2 : 1} strokeDasharray={off ? '6 4' : undefined} />
      {ext && <g fill="#9a9384">{[0, 1, 2, 3].map((i) => <rect key={i} x={x + 22 + i * 44} y={y + h} width="8" height="7" />)}</g>}
      <T x={x + w / 2} y={y + h / 2 - 2} c="#f6f1e6" fs={14} w={700}>{b.t}</T>
      <T x={x + w / 2} y={y + h / 2 + 17} c="#e6dfd0" fs={11.5} mono>{b.s}</T>
    </g>
  );
}
export function MemFig({ chip }) {
  const [c, setC] = useState(chip);
  const [sel, setSel] = useState('flash');
  const [ps, setPs] = useState(true);
  const M = MEM[c];
  const all = [...M.in, ...M.ext];
  const b = all.find((x) => x.id === sel) || all[0];
  const row1 = M.in.filter((x) => !x.wide);
  const wide = M.in.find((x) => x.wide);
  return (
    <Fig
      controls={<>
        <Seg label="芯片" value={c} onChange={(v) => { setC(v); setSel('flash'); }} options={ORDER.map((k) => [k, NAMES[k]])} />
        {c === 'esp32' && <Toggle on={ps} onChange={setPs}>带 PSRAM</Toggle>}
        <span className="ota-legend">{[['rom', '出厂固化，改不了'], ['flash', '断电不丢，放程序'], ['ram', '断电就丢']].map(([k, t]) => <span key={k}><i style={{ background: KIND[k] }} />{t}</span>)}</span>
      </>}
      caption={<><b>{b.t}</b>：{b.d}</>}
    >
      <svg viewBox="0 0 1000 330">
        <rect x="20" y="14" width="960" height="300" rx="16" fill="none" stroke={C.rule} strokeWidth="1.5" strokeDasharray={c === 'esp32' ? '7 5' : undefined} />
        <T x={40} y={40} a="start" c={C.ink2} fs={13} w={600}>{M.pkg}</T>
        <rect x="50" y="58" width="510" height="236" rx="12" fill="#2b2823" />
        <T x={70} y={84} a="start" c="#b9b1a0" fs={12.5}>{M.die}</T>
        {row1.map((x, i) => <MemBlock key={x.id} b={x} x={78 + i * 160} y={104} w={145} h={76} sel={sel} setSel={setSel} />)}
        {wide ? <MemBlock b={wide} x={78} y={202} w={465} h={72} sel={sel} setSel={setSel} />
          : <T x={305} y={244} c="#8f887a" fs={12}>（外设、Wi-Fi 射频等，这里省略）</T>}
        {M.ext.length ? (
          <g>
            <T x={640} y={50} a="start" c={C.ink2} fs={13} w={600}>片外：单独的芯片</T>
            {M.ext.map((x, i) => {
              const y = 78 + i * 116;
              const off = x.opt && !ps;
              return (
                <g key={x.id}>
                  <path d={`M560 ${y + 38} H640`} stroke={off ? C.rule : C.ink2} strokeWidth="3" strokeDasharray={off ? '5 4' : undefined} />
                  <T x={600} y={y + 30} c={C.mute} fs={11} mono>SPI</T>
                  <MemBlock b={x} x={640} y={y} w={210} h={76} sel={sel} setSel={setSel} ext off={off} />
                  {off && <T x={745} y={y + 102} c={C.mute} fs={11.5}>这块板子没有 PSRAM</T>}
                </g>
              );
            })}
          </g>
        ) : (
          <g>
            <rect x="610" y="78" width="340" height="196" rx="12" fill="none" stroke={C.rule} strokeDasharray="7 5" />
            <T x={780} y={150} c={C.ink2} fs={15} w={600}>片外：不需要</T>
            <T x={780} y={178} c={C.mute} fs={12.5}>程序和数据都在片内，</T>
            <T x={780} y={198} c={C.mute} fs={12.5}>上电就能直接执行。</T>
            <T x={780} y={230} c={C.mute} fs={11.5}>（要存大量数据可以外挂 SPI Flash，</T>
            <T x={780} y={248} c={C.mute} fs={11.5}>但程序不放在那里）</T>
          </g>
        )}
      </svg>
    </Fig>
  );
}

/* ================= 2. 上电谁先跑 ================= */
const WHO = {
  hw: ['硬件电路', '#5f5a50'], rom: ['片内 ROM', '#7a4fb3'], sys: ['出厂下载程序', '#7a4fb3'],
  bl: ['bootloader', '#c06a17'], app: ['你的程序', '#2c7a4b'],
};
const BOOT = {
  run: {
    esp32: [
      ['hw', '复位，锁存启动引脚', 'GPIO0 等引脚的电平被存进一个寄存器，这时还没有任何代码在跑。'],
      ['rom', 'CPU 从 ROM 开始跑', '不管引脚是什么电平，第一条指令永远来自片内 ROM。'],
      ['rom', 'ROM 读引脚：正常启动', 'GPIO0 是高电平，所以去外部 Flash 找程序。'],
      ['rom', '把二级 bootloader 拷进 RAM', '从 Flash 的 0x1000（C3、S3 等是 0x0）读出来，校验通过后跳过去。'],
      ['bl', '读分区表', '在 Flash 的 0x8000，上面写着每个分区在哪。'],
      ['bl', '读 otadata，选槽', '决定这次进 ota_0 还是 ota_1。'],
      ['bl', '映射 app，跳进去', 'MMU 把选中的槽映射到固定的 CPU 地址。'],
      ['app', '你的程序开始跑', 'app_main() 或 Arduino 的 setup()。'],
    ],
    stm32: [
      ['hw', '复位，采样 BOOT0', 'BOOT0 = 0。'],
      ['hw', '主 Flash 挂到 0 地址', '是电路在选，没有任何代码参与。'],
      ['hw', 'CPU 读向量表', '第一个字是栈顶，第二个字是复位入口，读完直接跳。'],
      ['app', '你的程序开始跑', '做了 OTA 的话，这里跑的是你自己写的 bootloader，再由它跳进 app。'],
    ],
    py32: [
      ['hw', '复位，看 BOOT0 / 选项字节', '小封装可能没有单独的 BOOT0 脚，要配合选项字节，查手册。'],
      ['hw', '主 Flash 挂到 0 地址', '和 STM32 一样，是电路在选。'],
      ['hw', 'CPU 读向量表', '栈顶 + 复位入口。'],
      ['app', '你的程序开始跑', '同样，做了升级功能的话，先跑的是你自己的 bootloader。'],
    ],
  },
  dl: {
    esp32: [
      ['hw', '复位，锁存启动引脚', 'GPIO0 被拉低（按住 BOOT 键，或者自动下载电路拉的）。'],
      ['rom', 'CPU 从 ROM 开始跑', '和正常启动完全一样，还是 ROM 先跑。'],
      ['rom', 'ROM 读引脚：下载模式', 'GPIO0 是低电平，不去 Flash 了。'],
      ['rom', '留在 ROM 里等 esptool', '通过串口（新型号还能用 USB）收命令，往 Flash 里写东西的就是这段程序。'],
    ],
    stm32: [
      ['hw', '复位，采样 BOOT0', 'BOOT0 = 1、BOOT1 = 0。'],
      ['hw', '系统存储器挂到 0 地址', '还是电路在选，选的是另一块存储器。'],
      ['sys', '运行 ST 的下载程序', '0x1FFFF000 处，出厂写好的。'],
      ['sys', '在 USART1 等命令', 'PA9/PA10，格式 8E1，电脑先发 0x7F 让它识别波特率。'],
    ],
    py32: [
      ['hw', '复位，看 BOOT0 / 选项字节', '进入下载的条件查手册。'],
      ['hw', '系统存储器挂到 0 地址', '和 STM32 一样。'],
      ['sys', '运行普冉出厂 ISP', '出厂写好的下载程序。'],
      ['sys', '在串口等 ISP 工具', '用哪个串口、哪两个脚，不同型号不一样，查手册。'],
    ],
  },
};
export function BootFig({ chip }) {
  const [m, setM] = useState('run');
  const [k, setK] = useState(0);
  const lanes = BOOT[m];
  const max = Math.max(...ORDER.map((c) => lanes[c].length)) - 1;
  const go = (n) => setK(Math.max(0, Math.min(max, n)));
  return (
    <Fig
      controls={<>
        <Seg label="启动引脚设成" value={m} onChange={(v) => { setM(v); setK(0); }} options={[['run', '正常启动'], ['dl', '下载模式']]} />
        <button type="button" className="act ghost" onClick={() => go(k - 1)} disabled={k === 0}>上一步</button>
        <button type="button" className="act" onClick={() => go(k + 1)} disabled={k === max}>下一步</button>
        <button type="button" className="act ghost" onClick={() => setK(0)}>从头</button>
        <span className="ota-legend">{['hw', 'rom', 'bl', 'app'].map((w) => <span key={w}><i style={{ background: WHO[w][1] }} />{WHO[w][0]}</span>)}</span>
      </>}
      caption={m === 'run'
        ? <>两家都看引脚，<b>区别在谁来看</b>：STM32、PY32 是<b>硬件电路</b>看完直接选存储器，CPU 第一条指令就是你的程序；ESP32 是 <b>ROM 一定先跑</b>，由 ROM 去读引脚，还要再经过二级 bootloader 才轮到你的程序。原因是 ESP32 的程序在片外 Flash，上电时 CPU 没法直接执行它。</>
        : <>下载模式下三家都是"出厂程序在等电脑发数据"，所以都刷不成砖：ESP32 的在 ROM 里，STM32、PY32 的在系统存储器里。区别还是那一点：ESP32 是 ROM 先跑起来再判断，STM32、PY32 是硬件直接选了下载程序那块存储器。</>}
    >
      <div className="ota-lanes">
        {ORDER.map((c) => (
          <div key={c} className={`ota-lane ${c === chip ? 'me' : ''}`}>
            <div className="ota-lane-h">{NAMES[c]}<span>{lanes[c].length} 步</span></div>
            {lanes[c].map(([w, t, d], i) => (
              <div key={t + i} className={`ota-step ${i < k ? 'done' : i === k ? 'cur' : 'todo'}`}>
                <i style={{ background: WHO[w][1] }}>{i + 1}</i>
                <div><b>{t}</b><span className="who" style={{ color: WHO[w][1] }}>{WHO[w][0]}</span>{i === k && <p>{d}</p>}</div>
              </div>
            ))}
            {k >= lanes[c].length && <div className="ota-lane-end">{m === 'run' ? '已经在跑你的程序了' : '等着电脑发数据'}</div>}
          </div>
        ))}
      </div>
    </Fig>
  );
}

/* ================= 3. Flash 怎么分 ================= */
const SEGC = {
  boot: '#c06a17', table: '#7a4fb3', data: '#2f6fb5', app: '#2c7a4b', stage: '#8a7a3a', free: '#b9b1a0',
};
const LAYOUT = {
  esp32: {
    name: 'ESP32 · 4MB 外部 Flash', where: '分区表（Flash 的 0x8000）。bootloader 和 app 运行时都能查，代码里按名字找分区，不用写死地址。',
    plain: [
      ['0x0000', '空着', '4KB', 'free', 0.5, 'ESP32 的 ROM 从 0x1000 开始读，前 4KB 不用。C3、S3 等新型号的 bootloader 就从 0x0 开始。', true],
      ['0x1000', '二级 bootloader', '28KB', 'boot', 1.2, 'ROM 只认这个固定地址，它不在分区表里。最大到 0x8000 之前，放不下就要把分区表往后挪。', true],
      ['0x8000', '分区表', '4KB', 'table', 0.8, '每个分区 32 字节：类型、子类型、起始地址、大小、名字。由 partitions.csv 编译而来。它自己也不在表里。', true],
      ['0x9000', 'nvs', '24KB', 'data', 1, '键值存储，存 Wi-Fi 密码、配置。Arduino 的 Preferences 底层就是它。'],
      ['0xF000', 'phy_init', '4KB', 'data', 0.6, '射频校准数据。'],
      ['0x10000', 'factory（app）', '1MB', 'app', 3, '只有一个 app，不能 OTA。这是默认的分区表。'],
      ['0x110000', '空着', '剩余', 'free', 1.4, '默认分区表只用了一部分，剩下的可以自己划成 storage 等数据分区。'],
    ],
    ota: [
      ['0x0000', '空着', '4KB', 'free', 0.5, 'ESP32 的 ROM 从 0x1000 开始读，前 4KB 不用。C3、S3 等新型号的 bootloader 就从 0x0 开始。', true],
      ['0x1000', '二级 bootloader', '28KB', 'boot', 1.2, 'ROM 只认这个固定地址，它不在分区表里。OTA 一般不升级它：它只有一份，写坏了设备就起不来。', true],
      ['0x8000', '分区表', '4KB', 'table', 0.8, '每个分区 32 字节：类型、子类型、起始地址、大小、名字。它自己也不在表里。', true],
      ['0x9000', 'nvs', '16KB', 'data', 0.8, '键值存储。升级 app 不会动它，所以配置能保留下来。'],
      ['0xD000', 'otadata', '8KB', 'data', 0.9, '两个扇区各存一条记录（序号、状态、CRC），决定下次进哪个槽。两条轮流写，防掉电。'],
      ['0xF000', 'phy_init', '4KB', 'data', 0.5, '射频校准数据。'],
      ['0x10000', 'ota_0（A 槽）', '1.875MB', 'app', 2.2, 'app 槽，起始地址要按 64KB 对齐。'],
      ['0x1F0000', 'ota_1（B 槽）', '1.875MB', 'app', 2.2, '另一个 app 槽。新固件写进"没在跑"的那个。'],
      ['0x3D0000', 'storage', '192KB', 'data', 0.9, '自己的数据分区，比如 SPIFFS / LittleFS 文件系统。'],
    ],
  },
  stm32: {
    name: 'STM32F103RC · 256KB 片内 Flash', where: '没有表。只写在一个共用的头文件和两份链接脚本里，芯片自己完全不知道有这些划分。',
    plain: [
      ['0x08000000', '你的程序', '256KB', 'app', 6, '整片都是一个程序。链接脚本里一行：FLASH ORIGIN = 0x08000000, LENGTH = 256K。上电硬件直接跑它。'],
      ['末尾几页', '参数区（可选）', '2KB 起', 'data', 0.8, '想存配置，就约定最后一页或几页不放程序。代码里按地址直接读，写之前要先整页擦除。'],
    ],
    ota: [
      ['0x08000000', '你写的 bootloader', '16KB', 'boot', 1.2, '上电硬件直接跑它。它检查标志页，需要就搬运，然后跳进 app。它永远不被升级。'],
      ['0x08004000', 'app 运行区', '112KB', 'app', 2.6, 'app 的链接脚本 ORIGIN 要改成 0x08004000，启动时把 VTOR 也设成这个地址。'],
      ['0x08020000', '下载暂存区', '112KB', 'stage', 2.6, 'app 运行时把新固件下载到这里。只是暂存，不在这里运行（链接地址对不上）。'],
      ['0x0803C000', '参数区', '14KB', 'data', 0.8, '自己的配置数据。升级时不动它。'],
      ['0x0803F800', '标志页', '2KB', 'data', 0.6, '相当于 ESP32 的 otadata，格式自己定：魔数、长度、CRC、状态。'],
    ],
  },
  py32: {
    name: 'PY32F002A · 20KB 片内 Flash', where: '和 STM32 一样没有表，写在头文件和链接脚本里。',
    plain: [
      ['0x08000000', '你的程序', '20KB', 'app', 6, '整片都是一个程序，上电硬件直接跑。'],
    ],
    ota: [
      ['0x08000000', '你写的 bootloader', '4KB', 'boot', 1.2, '越小越好。只做三件事：看标志和 app 的 CRC、通过串口收新固件写进 app 区、跳进 app。'],
      ['0x08001000', 'app 区', '约 16KB', 'app', 4.4, '只有这一个槽。升级时直接被覆盖，所以不能回滚，但 bootloader 在，不会变砖。'],
      ['末尾一页', '标志', '1 页', 'data', 0.6, '"有升级请求"的标志。页大小以参考手册为准，边界要按擦除单位对齐。'],
    ],
  },
};
export function LayoutFig({ chip }) {
  const [ota, setOta] = useState(true);
  const [sel, setSel] = useState(['esp32', 1]);
  const pick = (c, i) => setSel([c, i]);
  const s = LAYOUT[sel[0]][ota ? 'ota' : 'plain'][sel[1]] || LAYOUT[sel[0]][ota ? 'ota' : 'plain'][0];
  return (
    <Fig
      controls={<>
        <Seg label="要不要远程升级" value={ota} onChange={(v) => { setOta(v); setSel([sel[0], 0]); }} options={[[false, '不做 OTA'], [true, '做 OTA']]} />
        <span className="muted">高度不按比例。点任意一段看说明。</span>
      </>}
      caption={<><b>{NAMES[sel[0]]} · {s[1]}</b>（{s[0]}，{s[2]}）：{s[5]}</>}
    >
      <div className="ota-maps">
        {ORDER.map((c) => {
          const L = LAYOUT[c];
          const segs = L[ota ? 'ota' : 'plain'];
          return (
            <div key={c} className={`ota-map ${c === chip ? 'me' : ''}`}>
              <div className="ota-map-h">{L.name}</div>
              <div className="ota-bar">
                {segs.map((g, i) => (
                  <button key={g[0] + g[1]} type="button" className={`ota-seg k-${g[3]} ${g[6] ? 'fixed' : ''} ${sel[0] === c && sel[1] === i ? 'on' : ''}`}
                    style={{ flexGrow: g[4], '--c': SEGC[g[3]] }} onClick={() => pick(c, i)}>
                    <span className="a">{g[0]}</span><b>{g[1]}</b><span className="z">{g[2]}</span>
                  </button>
                ))}
              </div>
              {sel[0] === c && <div className="ota-mdet"><b>{s[1]}</b>（{s[0]}，{s[2]}）：{s[5]}</div>}
              <div className="ota-where"><b>划分写在哪：</b>{L.where}</div>
            </div>
          );
        })}
      </div>
    </Fig>
  );
}

/* ================= 4. 同一份固件放到另一个槽 ================= */
export function MapFig({ chip }) {
  const [c, setC] = useState(chip === 'esp32' ? 'esp32' : 'stm32');
  const [slot, setSlot] = useState('B');
  const esp = c === 'esp32';
  const A = { y: 70, addr: esp ? '0x10000' : '0x08004000' };
  const B = { y: 210, addr: esp ? '0x1F0000' : '0x08020000' };
  const cur = slot === 'A' ? A : B;
  const oth = slot === 'A' ? B : A;
  const ok = esp || slot === 'A';
  return (
    <Fig
      controls={<>
        <Seg label="芯片" value={c} onChange={setC} options={[['esp32', 'ESP32'], ['stm32', 'STM32 / PY32']]} />
        <Seg label="新固件放在" value={slot} onChange={setSlot} options={[['A', 'A 槽'], ['B', 'B 槽']]} />
      </>}
      caption={esp
        ? <>ESP32 的 bootloader 用 MMU 把<b>选中的那个槽</b>映射到同一段 CPU 地址（代码从 0x400D0000 一带开始）。所以同一份 .bin 放 A 槽、B 槽都能跑，换槽只要改 otadata。这就是 ESP32 能做 A/B 槽轮流升级的原因。</>
        : slot === 'A'
          ? <>STM32、PY32 没有映射，程序<b>原地执行</b>。固件链接时就按 0x08004000 算好了所有地址，放在 0x08004000 正好对得上。</>
          : <>放在 B 槽就不行了：固件里的跳转、常量地址都是按 0x08004000 算的，CPU 一执行就跳回 A 槽的地址，那里是旧代码或者空白，<b>程序跑飞</b>。所以 STM32 一般先把新固件<b>搬</b>到运行区再跑；要真正的 A/B，得编两份不同链接地址的固件，或者用带双 bank 的型号。</>}
    >
      <svg viewBox="0 0 1000 370">
        <T x={200} y={36} c={C.ink2} fs={13} w={600}>Flash 里实际放在哪</T>
        {[A, B].map((s, i) => (
          <g key={s.addr}>
            <rect x="60" y={s.y} width="280" height="110" rx="10" fill={C.paper} stroke={C.ink} strokeWidth="1.5" />
            <T x={70} y={s.y + 20} a="start" c={C.mute} fs={11.5} mono>{s.addr}</T>
            <T x={330} y={s.y + 20} a="end" c={C.ink2} fs={12} w={600}>{i ? 'B 槽' : 'A 槽'}</T>
          </g>
        ))}
        <rect x="80" y={cur.y + 32} width="240" height="64" rx="8" fill={ok ? C.ok : C.bad} />
        <T x={200} y={cur.y + 58} c="#fff" fs={14} w={700}>新固件 v2</T>
        <T x={200} y={cur.y + 79} c="#f0ede4" fs={11.5} mono>{esp ? '同一份 .bin' : '链接地址 0x08004000'}</T>
        <rect x="80" y={oth.y + 32} width="240" height="64" rx="8" fill={C.lo} />
        <T x={200} y={oth.y + 70} c={C.ink2} fs={13}>{esp ? '旧固件 v1' : slot === 'B' ? '旧固件 v1（或者空白）' : '空着 / 暂存区'}</T>

        {esp ? (
          <g>
            <T x={790} y={36} c={C.ink2} fs={13} w={600}>CPU 看到的地址</T>
            <rect x="640" y="120" width="300" height="110" rx="10" fill="#2b2823" />
            <T x={790} y={162} c="#f6f1e6" fs={14} w={700}>代码窗口</T>
            <T x={790} y={186} c="#d8d2c4" fs={12} mono>0x400D0000 …</T>
            <T x={790} y={208} c="#b9b1a0" fs={11.5}>固件编译时用的就是这个地址</T>
            <path d={`M340 ${cur.y + 64} C 480 ${cur.y + 64}, 500 175, 636 175`} stroke={C.acc} strokeWidth="3" fill="none" markerEnd="url(#ota-arr)" className="dash-run" strokeDasharray="8 6" />
            <rect x="420" y={slot === 'A' ? 108 : 214} width="120" height="24" rx="12" fill={C.acc} />
            <T x={480} y={slot === 'A' ? 125 : 231} c="#fff" fs={12} w={700}>MMU 映射</T>
            <Mark x={790} y={280} ok />
            <T x={790} y={318} c={C.ok} fs={13.5} w={700}>跑起来了：A、B 都映射到同一个地址</T>
          </g>
        ) : (
          <g>
            <T x={720} y={36} c={C.ink2} fs={13} w={600}>CPU 执行时发生了什么</T>
            {(slot === 'A'
              ? [['1', 'bootloader 跳到 0x08004000'], ['2', '固件里的地址都按 0x08004000 算'], ['3', '实际位置和链接地址一致']]
              : [['1', 'bootloader 跳到 0x08020000'], ['2', '第一条跳转写着"去 0x08004120"'], ['3', '那里是 A 槽，不是这份固件']]
            ).map(([n, t], i) => (
              <g key={n}>
                <circle cx="490" cy={96 + i * 64} r="14" fill={ok ? C.ok : i === 2 ? C.bad : C.ink2} />
                <T x={490} y={101 + i * 64} c="#fff" fs={13} w={700}>{n}</T>
                <T x={516} y={101 + i * 64} a="start" c={C.ink} fs={14}>{t}</T>
              </g>
            ))}
            {!ok && <path d="M80 270 C 20 260, 20 150, 76 140" stroke={C.bad} strokeWidth="3" fill="none" markerEnd="url(#ota-arr-bad)" strokeDasharray="7 5" className="dash-run" />}
            <Mark x={500} y={300} ok={ok} />
            <T x={524} y={305} a="start" c={ok ? C.ok : C.bad} fs={14} w={700}>{ok ? '跑起来了' : '跑飞：同一份固件只能放在它的链接地址上'}</T>
          </g>
        )}
        <defs>
          <marker id="ota-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill={C.acc} /></marker>
          <marker id="ota-arr-bad" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill={C.bad} /></marker>
        </defs>
      </svg>
    </Fig>
  );
}

/* ================= 5. OTA 模拟器 ================= */
// 三套方案各是一个小状态机。每个动作返回新状态，并往日志里追加几行。
const BAD_ST = ['ABORTED', 'INVALID'];
const espActive = (e) => {
  let best = -1;
  e.forEach((x, i) => { if (x && x !== 'bad' && !BAD_ST.includes(x.st) && (best < 0 || x.seq > e[best].seq)) best = i; });
  return best;
};
const slotOf = (seq) => (seq - 1) % 2;

function espBoot(s0, log) {
  const s = { ...s0, e: s0.e.map((x) => (x && x !== 'bad' ? { ...x } : x)), slots: s0.slots.map((x) => (x ? { ...x } : x)) };
  log.push(['rom', 'ROM → 把二级 bootloader 拷进 RAM → 跳过去']);
  log.push(['bl', '读 0x8000 的分区表，再读 otadata 的两条记录']);
  s.e.forEach((x, i) => { if (x === 'bad') log.push(['bl', `记录 ${i} 的 CRC 不对（上次写到一半断电），丢掉它`]); });
  let ai = espActive(s.e);
  let trial = false;
  if (ai >= 0 && s.e[ai].st === 'PENDING_VERIFY') {
    const sl = slotOf(s.e[ai].seq);
    log.push(['bl', `记录 ${ai} 还是"待验证"：说明 ota_${sl} 上次启动后没确认自己正常就重启了`, 'bad']);
    log.push(['bl', `把它标成"作废"，ota_${sl} 不再启动`, 'bad']);
    s.e[ai].st = 'ABORTED';
    s.slots[sl] = { ...s.slots[sl], bad: true };
    ai = espActive(s.e);
  }
  let slot = ai >= 0 ? slotOf(s.e[ai].seq) : 0;
  if (ai >= 0) {
    log.push(['bl', `取序号最大的有效记录：序号 ${s.e[ai].seq} → (${s.e[ai].seq} − 1) % 2 = ${slot} → ota_${slot}`]);
    if (s.e[ai].st === 'NEW') {
      s.e[ai].st = 'PENDING_VERIFY'; trial = true;
      log.push(['bl', `ota_${slot} 是新固件（状态 NEW），改成"待验证"，给它一次机会`]);
    }
  } else log.push(['bl', '没有有效记录 → 默认进 ota_0']);
  if (!s.slots[slot] || s.slots[slot].half) {
    log.push(['bl', `ota_${slot} 镜像校验失败，换另一个槽`, 'bad']);
    slot = 1 - slot;
  }
  log.push(['app', `映射 ota_${slot}，跳进 app：${s.slots[slot].v} 开始运行`, 'ok']);
  return { ...s, run: slot, phase: trial ? 'trial' : 'run' };
}

function stmBoot(s, log) {
  log.push(['hw', '复位 → 硬件直接跑 0x08000000 的 bootloader']);
  if (s.flag && s.stage && !s.stage.half) {
    log.push(['bl', `标志页有"待更新"，暂存区 ${s.stage.v} 的 CRC 也对`]);
    log.push(['bl', '擦除运行区，开始一页一页搬……']);
    return { ...s, phase: 'copy', app: null };
  }
  if (s.flag) log.push(['bl', '有标志但暂存区校验不过，清掉标志，不搬', 'bad']);
  if (!s.app || s.app.half) {
    log.push(['bl', '运行区是空的或者坏的（栈顶不在 SRAM 里），留在 bootloader 等重新下载', 'bad']);
    return { ...s, flag: null, phase: 'stuck' };
  }
  log.push(['bl', '没有待更新的固件，检查 app 的栈顶正常']);
  log.push(['app', `设 MSP、VTOR，跳进 0x08004000：${s.app.v} 开始运行`, 'ok']);
  return { ...s, flag: null, phase: 'run' };
}

function pyBoot(s, log) {
  log.push(['hw', '复位 → 硬件直接跑 0x08000000 的 bootloader']);
  if (s.flag) {
    log.push(['bl', '标志还在："要升级"。擦掉 app 区，留在 bootloader 等串口发数据']);
    return { ...s, app: s.app && !s.app.half ? null : s.app, phase: 'bl' };
  }
  if (!s.app || s.app.half) {
    log.push(['bl', 'app 区的 CRC 不对，不跳，留在 bootloader 等重新下载', 'bad']);
    return { ...s, phase: 'bl' };
  }
  log.push(['app', `app 的 CRC 正确，跳进 0x08001000：${s.app.v} 开始运行`, 'ok']);
  return { ...s, phase: 'run' };
}

export const SCHEMES = {
  esp: {
    name: 'ESP32：A/B 槽 + 回滚',
    init: () => ({ slots: [{ v: 'v1' }, null], e: [{ seq: 1, st: 'VALID' }, null], run: 0, phase: 'run', next: 2 }),
    actions: (s) => ({
      run: [['dl', '下载新固件'], ['dlcut', '下载到一半断电'], ['otacut', '改 otadata 时断电']],
      pending: [['reboot', '重启']],
      trial: [['ok', '新固件自检通过'], ['crash', '新固件崩溃了']],
      off: [['power', '重新上电']],
    }[s.phase]),
    act: (s, a, log) => {
      const o = 1 - s.run;
      const v = `v${s.next}`;
      const ai = espActive(s.e);
      const w = (ai + 1) % 2;
      const slots = s.slots.map((x) => (x ? { ...x } : x));
      const e = s.e.map((x) => (x && x !== 'bad' ? { ...x } : x));
      if (a === 'dl' || a === 'otacut') {
        log.push(['app', `${s.slots[s.run].v} 正在跑 ota_${s.run}，新固件只能写进另一个槽 ota_${o}`]);
        log.push(['app', `esp_ota_begin 擦除 ota_${o} → esp_ota_write 边下载边写 → esp_ota_end 校验通过`]);
        slots[o] = { v };
        const seq = e[ai].seq + 1;
        if (a === 'otacut') {
          e[w] = 'bad';
          log.push(['app', `esp_ota_set_boot_partition：往 otadata 记录 ${w} 写序号 ${seq}……写到一半断电了`, 'bad']);
          return { ...s, slots, e, next: s.next + 1, phase: 'off' };
        }
        e[w] = { seq, st: 'NEW' };
        log.push(['app', `esp_ota_set_boot_partition：往 otadata 记录 ${w}（旧的那条）写序号 ${seq}、状态 NEW。另一条不动`]);
        log.push(['app', '准备重启']);
        return { ...s, slots, e, next: s.next + 1, phase: 'pending' };
      }
      if (a === 'dlcut') {
        slots[o] = { v, half: true };
        log.push(['app', `往 ota_${o} 写 ${v}，写到一半断电了`, 'bad']);
        log.push(['app', 'otadata 还没改过']);
        return { ...s, slots, next: s.next + 1, phase: 'off' };
      }
      if (a === 'ok') {
        e[ai].st = 'VALID';
        log.push(['app', `${s.slots[s.run].v} 自检通过 → esp_ota_mark_app_valid_cancel_rollback()，记录 ${ai} 改成 VALID`, 'ok']);
        return { ...s, e, phase: 'run' };
      }
      if (a === 'crash') {
        log.push(['app', `${s.slots[s.run].v} 还没来得及确认就崩溃了 → 重启`, 'bad']);
        return espBoot(s, log);
      }
      return espBoot(s, log);
    },
  },
  stm: {
    name: 'STM32：搬运式',
    init: () => ({ app: { v: 'v1' }, stage: null, flag: null, phase: 'run', next: 2, up: false }),
    actions: (s) => ({
      run: [['dl', '下载新固件'], ['dlcut', '下载到一半断电'], ...(s.up ? [['crash', '新固件死机了']] : [])],
      pending: [['reboot', '重启']],
      copy: [['copyok', '等它搬完'], ['copycut', '搬到一半断电']],
      off: [['power', '重新上电']],
      loop: [],
      stuck: [],
    }[s.phase]),
    act: (s, a, log) => {
      const v = `v${s.next}`;
      if (a === 'dl') {
        log.push(['app', `${s.app.v} 正在运行区跑，把新固件 ${v} 下载进暂存区`]);
        log.push(['app', '下载完算 CRC，对上了才写标志页（魔数、长度、CRC），然后重启']);
        return { ...s, stage: { v }, flag: { v }, next: s.next + 1, phase: 'pending' };
      }
      if (a === 'dlcut') {
        log.push(['app', `往暂存区写 ${v}，写到一半断电了`, 'bad']);
        log.push(['app', '标志页还没写（标志总是最后写）']);
        return { ...s, stage: { v, half: true }, next: s.next + 1, phase: 'off' };
      }
      if (a === 'copyok') {
        log.push(['bl', `搬完了，校验运行区 → 擦掉标志页（搬完才清标志）`]);
        log.push(['app', `跳进 0x08004000：${s.stage.v} 开始运行`, 'ok']);
        return { ...s, app: { v: s.stage.v }, flag: null, phase: 'run', up: true };
      }
      if (a === 'copycut') {
        log.push(['bl', '搬到一半断电了：运行区只有半截程序', 'bad']);
        log.push(['bl', '但 bootloader 没被动过，暂存区和标志也都还在']);
        return { ...s, app: { v: s.stage.v, half: true }, phase: 'off' };
      }
      if (a === 'crash') {
        log.push(['app', `${s.app.v} 有 bug，死机 → 看门狗复位`, 'bad']);
        log.push(['bl', '没有标志 → app 栈顶正常 → 照样跳进去 → 又死机 → 不停重启', 'bad']);
        log.push(['bl', '旧版本已经被覆盖了，退不回去。要回滚得把"搬运"改成"交换"（比如 MCUboot 的 swap 模式）', 'bad']);
        return { ...s, phase: 'loop' };
      }
      return stmBoot(s, log);
    },
  },
  py: {
    name: 'PY32：单槽覆盖',
    init: () => ({ app: { v: 'v1' }, flag: false, phase: 'run', next: 2, up: false }),
    actions: (s) => ({
      run: [['cmd', '收到升级命令'], ...(s.up ? [['crash', '新固件死机了']] : [])],
      bl: [['recvok', '串口发完新固件'], ['recvcut', '收到一半断电']],
      off: [['power', '重新上电']],
      loop: [['rescue', '上电时串口发升级命令']],
    }[s.phase]),
    act: (s, a, log) => {
      const v = `v${s.next}`;
      if (a === 'cmd') {
        log.push(['app', `${s.app.v} 收到"要升级"命令 → 写标志 → 重启`]);
        return pyBoot({ ...s, flag: true }, log);
      }
      if (a === 'recvok') {
        log.push(['bl', `一包一包收 ${v}，直接写进 app 区`]);
        log.push(['bl', '全部收完，CRC 对了 → 清标志']);
        log.push(['app', `跳进 0x08001000：${v} 开始运行`, 'ok']);
        return { ...s, app: { v }, flag: false, next: s.next + 1, phase: 'run', up: true };
      }
      if (a === 'recvcut') {
        log.push(['bl', `${v} 收到一半断电了，app 区只有半截`, 'bad']);
        return { ...s, app: { v, half: true }, phase: 'off' };
      }
      if (a === 'crash') {
        log.push(['app', `${s.app.v} 有 bug，一启动就死机，也就收不到升级命令了`, 'bad']);
        log.push(['bl', '旧版本早被覆盖了，不能回滚', 'bad']);
        log.push(['bl', '救法：bootloader 每次上电先等几百毫秒，看串口有没有"升级"命令，有就不跳 app']);
        return { ...s, phase: 'loop' };
      }
      if (a === 'rescue') {
        log.push(['bl', '上电后 bootloader 在等待窗口里收到了升级命令 → 留在 bootloader']);
        return { ...s, flag: true, app: null, phase: 'bl' };
      }
      return pyBoot(s, log);
    },
  },
};

const PHASE_TXT = {
  run: '程序正常运行中', pending: '新固件已写好，等重启', trial: '新固件试用中（待验证）', off: '断电了',
  copy: 'bootloader 正在搬运', stuck: '停在 bootloader 等重新下载', loop: '不停重启', bl: '停在 bootloader 收数据',
};
const ST_TXT = { VALID: '有效', NEW: '新', PENDING_VERIFY: '待验证', ABORTED: '作废' };

function Region({ t, addr, who, children, run, tone }) {
  return (
    <div className={`ota-rg ${run ? 'run' : ''} ${tone || ''}`}>
      <div className="ota-rg-h"><b>{t}</b><span className="a">{addr}</span>{who && <span className="who">{who}</span>}{run && <span className="runtag">▶ 正在跑</span>}</div>
      <div className="ota-rg-b">{children}</div>
    </div>
  );
}
const Fw = ({ f, empty = '空' }) => (!f ? <span className="ota-fw none">{empty}</span>
  : <span className={`ota-fw ${f.half ? 'half' : ''} ${f.bad ? 'bad' : ''}`}>{f.v}{f.half ? ' · 半截' : ''}{f.bad ? ' · 已作废' : ''}</span>);

function SimView({ k, s }) {
  if (k === 'esp') {
    return (
      <>
        <Region t="二级 bootloader" addr="0x1000" who="乐鑫提供，不升级" tone="boot" />
        <Region t="分区表" addr="0x8000" tone="table"><span className="muted">nvs · otadata · ota_0 · ota_1</span></Region>
        <Region t="otadata" addr="0xD000" tone="data">
          <div className="ota-recs">
            {s.e.map((x, i) => (
              <div key={i} className={`ota-rec ${espActive(s.e) === i ? 'cur' : ''} ${x === 'bad' ? 'bad' : ''}`}>
                <span>记录 {i}</span>
                {x === 'bad' ? <b>CRC 错</b> : x ? <><b>序号 {x.seq} → ota_{slotOf(x.seq)}</b><em className={`st-${x.st}`}>{ST_TXT[x.st]}</em></> : <b className="muted">空</b>}
              </div>
            ))}
          </div>
        </Region>
        {[0, 1].map((i) => (
          <Region key={i} t={`ota_${i}`} addr={i ? '0x1F0000' : '0x10000'} run={(s.phase === 'run' || s.phase === 'trial' || s.phase === 'pending') && s.run === i} tone="app"><Fw f={s.slots[i]} /></Region>
        ))}
      </>
    );
  }
  if (k === 'stm') {
    const blRun = ['copy', 'stuck'].includes(s.phase);
    return (
      <>
        <Region t="你写的 bootloader" addr="0x08000000" who="永不升级" run={blRun} tone="boot" />
        <Region t="app 运行区" addr="0x08004000" run={['run', 'pending', 'loop'].includes(s.phase)} tone="app"><Fw f={s.app} empty={s.phase === 'copy' ? '已擦除，搬运中…' : '空'} /></Region>
        <Region t="下载暂存区" addr="0x08020000" tone="stage"><Fw f={s.stage} /></Region>
        <Region t="标志页" addr="0x0803F800" tone="data">{s.flag ? <span className="ota-flag on">待更新 {s.flag.v} · CRC 已存</span> : <span className="ota-flag">空（全是 FF）</span>}</Region>
      </>
    );
  }
  return (
    <>
      <Region t="你写的 bootloader" addr="0x08000000" who="永不升级" run={s.phase === 'bl'} tone="boot" />
      <Region t="app 区（唯一的槽）" addr="0x08001000" run={['run', 'loop'].includes(s.phase)} tone="app"><Fw f={s.app} empty={s.phase === 'bl' ? '已擦除，等数据…' : '空'} /></Region>
      <Region t="标志" addr="末尾一页" tone="data">{s.flag ? <span className="ota-flag on">要升级</span> : <span className="ota-flag">空</span>}</Region>
    </>
  );
}

export function OtaSim({ chip }) {
  const k0 = { esp32: 'esp', stm32: 'stm', py32: 'py' }[chip];
  const [k, setK] = useState(k0);
  const [s, setS] = useState(() => SCHEMES[k0].init());
  const [log, setLog] = useState([['app', '上电，v1 正在运行', 'ok']]);
  const S = SCHEMES[k];
  const reset = (nk = k) => { setK(nk); setS(SCHEMES[nk].init()); setLog([['app', '上电，v1 正在运行', 'ok']]); };
  const doAct = (a) => {
    const add = [];
    const ns = S.act(s, a, add);
    setS(ns);
    setLog((l) => [...l, ['sep', ''], ...add].slice(-16));
  };
  const acts = S.actions(s) || [];
  const logRef = useRef(null);
  useEffect(() => { const el = logRef.current; if (el) el.scrollTop = el.scrollHeight; }, [log]);
  return (
    <Fig
      controls={<>
        <Seg label="方案" value={k} onChange={reset} options={Object.entries(SCHEMES).map(([id, v]) => [id, v.name])} />
        <button type="button" className="act ghost" onClick={() => reset()}>重来</button>
      </>}
      caption={k === 'esp'
        ? <>试试三种断电和"新固件崩溃"：<b>app 写决定</b>（改 otadata），<b>bootloader 读决定并兜底</b>。otadata 的两条记录轮流写，写坏的那条会被丢掉；新固件没确认就重启，会被标成作废，自动回到旧槽。</>
        : k === 'stm'
          ? <>关键顺序是<b>先写固件、最后写标志；先搬完、最后清标志</b>，所以任何时候断电都能接着来。缺点是旧版本被覆盖了，新固件有 bug 就退不回去，试试"新固件死机了"。</>
          : <>Flash 太小放不下两份程序，只能直接覆盖。<b>不能回滚，但不会变砖</b>：bootloader 永远在，app 坏了就停在 bootloader 等重新下载。</>}
    >
      <div className="ota-sim">
        <div className="ota-flash">
          <div className="ota-sim-h">Flash</div>
          <SimView k={k} s={s} />
        </div>
        <div className="ota-side">
          <div className={`ota-phase ph-${s.phase}`}>{PHASE_TXT[s.phase]}</div>
          <div className="ota-acts">
            {acts.length ? acts.map(([a, t]) => <button key={a} type="button" className={`act ${/cut|crash/.test(a) ? 'bad' : ''}`} onClick={() => doAct(a)}>{t}</button>)
              : <button type="button" className="act ghost" onClick={() => reset()}>{s.phase === 'loop' ? '只能拆回来用烧录器重刷 · 重来' : '重来'}</button>}
          </div>
          <div className="ota-log" ref={logRef}>
            {log.map(([w, t, tone], i) => (w === 'sep' ? <hr key={i} /> : (
              <div key={i} className={`ln ${tone || ''}`}><span style={{ color: WHO[w][1] }}>{WHO[w][0]}</span>{t}</div>
            )))}
          </div>
        </div>
      </div>
    </Fig>
  );
}

/* ================= 6. 对照表 ================= */
const ROWS = [
  ['上电第一个跑的', 'ROM，每次都跑', '硬件按 BOOT0 直接跳，不跑固化代码', '同 STM32'],
  ['谁看启动引脚', 'ROM 里的代码', '硬件电路', '硬件电路（或选项字节）'],
  ['出厂下载程序', 'ROM 里的下载模式', '系统存储器，BOOT0 = 1 才跑', '片内 ISP，进入条件查手册'],
  ['程序放在哪', '片外 Flash', '片内 Flash', '片内 Flash'],
  ['怎么执行', 'MMU 映射 + 缓存', '原地执行', '原地执行'],
  ['二级 bootloader', '有，乐鑫提供，可以改', '默认没有，自己写或用 MCUboot', '默认没有，自己写，越小越好'],
  ['分区表', '有，在 0x8000', '没有，写在头文件和链接脚本里', '同 STM32'],
  ['同一份固件能放任意槽', '能，靠映射', '不能，链接地址写死了', '不能'],
  ['OTA 常见做法', 'A/B 两个槽轮流用', '搬运或交换；双 bank 型号可以硬件换 bank', 'Flash 小，单槽覆盖'],
  ['谁选槽', 'app 写 otadata，bootloader 读', 'app 写标志页，你的 bootloader 读', '同 STM32'],
  ['回滚', '内置，menuconfig 打开就有', '自己做（交换 + 看门狗），或用 MCUboot', '一般做不了，只保证不变砖'],
  ['能不能直接烧 ELF', '不能，要先转成 .bin（idf.py 自动转）', 'SWD 工具能直接烧；串口工具多数要 bin / hex', '同 STM32'],
];
export function CmpTable({ chip }) {
  return (
    <div className="cmp-table frost ota-cmp">
      <table>
        <thead><tr><th />{ORDER.map((c) => <th key={c} className={c === chip ? 'me' : ''}>{NAMES[c]}</th>)}</tr></thead>
        <tbody>{ROWS.map(([k, ...v]) => <tr key={k}><th>{k}</th>{v.map((x, i) => <td key={i} className={ORDER[i] === chip ? 'me' : ''}>{x}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

/* ================= 页面 ================= */
function Block({ n, t, d, children }) {
  return (
    <div className="ota-block">
      <h3><span>{n}</span>{t}</h3>
      {d && <p className="ota-block-d">{d}</p>}
      {children}
    </div>
  );
}
function OtaPage({ chip }) {
  return (
    <div className="ota-page">
      <Block n="1" t="存储器在哪：片内和片外" d="片内是和 CPU 在同一块硅片上，片外是单独的一颗芯片，用几根线连过来。ESP32 的 Flash 一定在片外，STM32、PY32 的在片内。这一点决定了后面的一切。">
        <MemFig chip={chip} />
      </Block>
      <Block n="2" t="上电以后，谁先跑" d="一步一步点，三家并排看。注意每一步是谁在干活。">
        <BootFig chip={chip} />
      </Block>
      <Block n="3" t="Flash 怎么分" d="分区就是约定 Flash 的哪一段放什么。ESP32 把约定写成一张表存在 Flash 里；STM32、PY32 没有表，约定只写在你的代码里。">
        <LayoutFig chip={chip} />
      </Block>
      <Block n="4" t="为什么 ESP32 能 A/B 槽，STM32 一般要搬运" d="把同一份新固件放到 B 槽试试。">
        <MapFig chip={chip} />
      </Block>
      <Block n="5" t="OTA 模拟器：谁决定跑哪个版本" d="点下面的按钮走一遍升级，再故意在各个时刻断电、让新固件崩溃，看 bootloader 怎么兜底。">
        <OtaSim key={chip} chip={chip} />
      </Block>
      <Block n="6" t="三家放在一起">
        <CmpTable chip={chip} />
      </Block>
    </div>
  );
}

export function otaLesson(chip) {
  return {
    no: NAMES[chip], kicker: '进阶',
    title: '分区和 OTA：程序放哪、谁选版本',
    one: '程序在 Flash 的哪一段、上电先跑谁、远程升级时由谁决定跑新版还是旧版。三家的逻辑是一样的：ESP32 这套乐鑫都写好了，STM32 和 PY32 要自己搭。',
    Fig: () => <OtaPage chip={chip} />,
    points: [
      { t: '分区只是约定', d: 'Flash 就是一长排带地址的格子，分区是人约定"哪一段放什么"。芯片里没有隔板。有没有分区表，是另一回事。' },
      { t: '分区不等于要 bootloader', d: '只有一个程序加几块数据区，不需要 bootloader。要在两份程序里挑一份跑，或者启动前要做准备工作（ESP32 配外部 Flash），才需要它。' },
      { t: 'bootloader 是不动的那段', d: '程序不能安全地擦掉自己。升级时需要一段永远完好的代码守在上电地址，升级失败或断电后由它收拾残局。' },
      { t: 'app 写决定，bootloader 读', d: '下载、校验、改记录都是 app 干的；bootloader 只在上电时读记录、选槽、跳转，出问题时退回旧版。' },
      { t: '先写数据，最后改标志', d: '固件写完并校验通过，才去改 otadata 或标志页；搬运完成，才清标志。这样任何时刻断电都能接着来。' },
      { t: '映射决定能不能 A/B', d: 'ESP32 靠 MMU 把任意槽映射到同一个地址；STM32、PY32 原地执行，固件只能放在它的链接地址上。' },
    ],
    pits: [
      { bad: 'STM32 做了 bootloader，app 的链接脚本没改', good: 'app 的 FLASH ORIGIN 改成它实际所在的地址（比如 0x08004000），启动时把 VTOR 也设成这个地址。' },
      { bad: '跳转到 app 前没关 SysTick 和中断', good: '关中断、关 SysTick、清掉所有挂起的中断，再设 MSP 和 VTOR，最后跳转。否则 app 一开中断就跑进 bootloader 的中断函数。' },
      { bad: '先写标志，再下载固件', good: '标志永远最后写。下载到一半断电时标志还没写，bootloader 就不会去搬半截固件。' },
      { bad: 'ESP32 开了回滚，新固件里没调用确认函数', good: '自检通过后调用 esp_ota_mark_app_valid_cancel_rollback()。不确认的话，下次一重启就会被当成坏固件退回旧版。' },
      { bad: 'ESP32 自定义 bootloader 加了太多东西，超出 0x8000', good: '先调低 bootloader 日志等级；还不够就把分区表偏移往后挪。复杂功能做成单独的恢复 app，别塞进 bootloader。' },
      { bad: 'PY32 的 bootloader 上电就直接跳 app', good: '先检查标志和 app 的 CRC，再留一个几百毫秒的串口等待窗口。新固件一启动就死机时，还能从这里救回来。' },
    ],
    ai: `我用 [STM32F103RC]，想做 [通过串口 / 4G 模块] 的远程升级。
Flash 这样划分：
- bootloader：0x08000000，16KB
- app 运行区：0x08004000，112KB
- 下载暂存区：0x08020000，112KB
- 标志页：0x0803F800，2KB（魔数、长度、CRC32、状态）

请帮我写：
1. bootloader：检查标志页和暂存区的 CRC32，正确就擦除运行区并搬运，搬完再清标志；最后检查 app 栈顶是否在 SRAM 里，再跳转（跳转前关中断、关 SysTick、清挂起中断，设 VTOR 和 MSP）。
2. app：把收到的固件写进暂存区、校验后写标志页并重启的函数。
3. 两个工程的链接脚本和 system 文件分别要改哪里。
要求：用 HAL 库；任何时刻断电，重新上电都不能变砖。`,
    quiz: [
      { q: 'ESP32 上电后，谁去读 GPIO0 决定要不要进下载模式？', a: ['硬件电路直接选', '片内 ROM 里的代码', '二级 bootloader', '你的 app'], ok: 1, why: 'ESP32 上电永远先跑 ROM，由 ROM 读锁存下来的引脚电平。STM32 才是硬件电路直接选。' },
      { q: 'ESP32 的分区表存在哪？', a: ['片内 ROM', '外部 Flash 的 0x8000', 'otadata 分区里', '链接脚本里'], ok: 1, why: '分区表编译成二进制烧在 0x8000，由二级 bootloader 读取。ROM 并不看分区表。' },
      { q: 'OTA 时，谁决定"下次从哪个槽启动"？', a: ['bootloader 自己判断哪个版本新', 'app 写进 otadata，bootloader 照着执行', 'ROM 比较两个槽', '服务器直接写 Flash'], ok: 1, why: 'app 下载校验完调用 esp_ota_set_boot_partition 改 otadata；bootloader 每次上电读它。bootloader 只在回滚时自己做主。' },
      { q: 'STM32 上为什么一般不直接从 B 槽运行新固件？', a: ['B 槽的 Flash 速度慢', '固件链接时地址写死了，放到别处会跑飞', 'BOOT0 只能选 A 槽', 'ST 不允许'], ok: 1, why: 'STM32 原地执行、没有映射，固件只能放在它的链接地址上。所以一般先搬到运行区，或者编两份固件。' },
      { q: '下面哪个顺序能保证断电不变砖？', a: ['先写标志，再下载固件', '先下载并校验固件，最后写标志', '先擦掉 bootloader，再写新的', '边下载边跳过去运行'], ok: 1, why: '标志最后写：下载到一半断电，标志还没写，bootloader 就不会动运行区。' },
    ],
  };
}
