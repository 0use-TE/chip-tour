import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button, Card, Segmented, Space, Steps, Tag, Tooltip, Typography } from 'antd';
import { CaretRightOutlined, LeftOutlined, PauseOutlined, RightOutlined } from '@ant-design/icons';
import PageHead from '../components/PageHead.jsx';

/* ---------------- memory layout ---------------- */
const FLASH = {
  factory: [
    { id: 'rsv', addr: 0x0, name: '（空）', h: 22 },
    { id: 'bl', addr: 0x1000, name: 'bootloader.bin', h: 44 },
    { id: 'pt', addr: 0x8000, name: '分区表', h: 32 },
    { id: 'nvs', addr: 0x9000, name: 'nvs', h: 28 },
    { id: 'phy', addr: 0xf000, name: 'phy_init', h: 24 },
    { id: 'app', addr: 0x10000, name: 'factory · app.bin', h: 110 },
    { id: 'free', addr: 0x110000, name: '未使用', h: 60 },
  ],
  ota: [
    { id: 'rsv', addr: 0x0, name: '（空）', h: 22 },
    { id: 'bl', addr: 0x1000, name: 'bootloader.bin', h: 40 },
    { id: 'pt', addr: 0x8000, name: '分区表', h: 30 },
    { id: 'nvs', addr: 0x9000, name: 'nvs', h: 24 },
    { id: 'otadata', addr: 0xd000, name: 'otadata', h: 28 },
    { id: 'phy', addr: 0xf000, name: 'phy_init', h: 22 },
    { id: 'ota_0', addr: 0x10000, name: 'ota_0 · app', h: 72 },
    { id: 'ota_1', addr: 0x110000, name: 'ota_1 · app', h: 72 },
    { id: 'free', addr: 0x210000, name: '未使用', h: 24 },
  ],
};
const CPU = [
  { id: 'drom', addr: '0x3F40_0000', name: 'DROM', desc: 'Flash 只读数据 · Cache 映射', ext: true },
  { id: 'dram', addr: '0x3FFB_0000', name: 'DRAM', desc: '片内 SRAM · 数据 / 栈 / 堆' },
  { id: 'rom', addr: '0x4000_0000', name: 'ROM', desc: '片内 ROM · 一级 bootloader', rom: true },
  { id: 'iram', addr: '0x4008_0000', name: 'IRAM', desc: '片内 SRAM · 代码' },
  { id: 'irom', addr: '0x400D_0000', name: 'IROM', desc: 'Flash 代码 · Cache 映射（XIP）', ext: true },
];

/* ---------------- logs ---------------- */
const L = (cls, ...lines) => lines.map((t) => ({ cls, t }));
const h8 = (n) => n.toString(16).padStart(8, '0');
const appBase = (s) => (s.scheme === 'ota' && s.ota === 1 ? 0x110000 : 0x10000);

function partLog(scheme) {
  const head = ['I (58) boot: Partition Table:', 'I (61) boot: ## Label            Usage          Type ST Offset   Length'];
  const rows = scheme === 'factory'
    ? ['I (69) boot:  0 nvs              WiFi data        01 02 00009000 00006000',
      'I (76) boot:  1 phy_init         RF data          01 01 0000f000 00001000',
      'I (84) boot:  2 factory          factory app      00 00 00010000 00100000']
    : ['I (69) boot:  0 nvs              WiFi data        01 02 00009000 00004000',
      'I (76) boot:  1 otadata          OTA data         01 00 0000d000 00002000',
      'I (84) boot:  2 phy_init         RF data          01 01 0000f000 00001000',
      'I (91) boot:  3 ota_0            OTA app          00 10 00010000 00100000',
      'I (99) boot:  4 ota_1            OTA app          00 11 00110000 00100000'];
  return L('boot', ...head, ...rows, 'I (106) boot: End of partition table');
}
function segLog(s) {
  const b = appBase(s);
  return L('boot',
    `I (95) esp_image: segment 0: paddr=${h8(b + 0x20)} vaddr=3f400020 size=0a0c4h ( 41156) map`,
    `I (118) esp_image: segment 1: paddr=${h8(b + 0xa0ec)} vaddr=3ffb0000 size=0232ch (  9004) load`,
    `I (122) esp_image: segment 2: paddr=${h8(b + 0xc420)} vaddr=40080000 size=03bf8h ( 15352) load`,
    `I (130) esp_image: segment 3: paddr=${h8(b + 0x10020)} vaddr=400d0020 size=1484ch ( 84044) map`,
    `I (162) esp_image: segment 4: paddr=${h8(b + 0x24874)} vaddr=40083bf8 size=0a7d4h ( 42964) load`);
}

/* ---------------- steps ---------------- */
function buildSteps(s) {
  const appId = s.scheme === 'factory' ? 'app' : `ota_${s.ota}`;
  const steps = [
    {
      title: '上电', cap: 'EN 经 RC 电容缓慢上升，芯片保持复位，CPU 还没有运行',
      points: ['只有内部 RC 振荡器在工作', '外部 40MHz 晶振还未使用'],
      flash: [], cpu: [], pc: null, arrows: [], log: [],
    },
    {
      title: '采样 Strapping', cap: `复位释放瞬间锁存 GPIO0 = ${s.gpio0} → ${s.gpio0 ? '从 SPI Flash 启动' : '进入下载模式'}`,
      points: ['硬件锁存 strapping 引脚，存入 GPIO_STRAP 寄存器', `GPIO0 = ${s.gpio0}：${s.gpio0 ? '内部上拉保持高电平' : '被 BOOT 键或 Q2 拉低'}`, '试试切换上方的 GPIO0 开关'],
      flash: [], cpu: [], pc: null, arrows: [], strap: true,
      log: L('rom', s.gpio0 ? 'rst:0x1 (POWERON_RESET),boot:0x13 (SPI_FAST_FLASH_BOOT)' : 'rst:0x1 (POWERON_RESET),boot:0x3 (DOWNLOAD_BOOT(UART0/UART1/SDIO_REI_REO_V2))'),
    },
  ];
  if (!s.gpio0) {
    steps.push({
      title: 'ROM 下载模式', cap: 'ROM 完全不访问 Flash，在 UART0 上等待 esptool 的 SYNC 包', branch: true,
      points: ['CPU0 从 ROM 复位向量 0x4000_0400 开始执行', '下载程序固化在 ROM 里，Flash 损坏也能重新烧录', '所以 ESP32 不会"变砖"'],
      flash: [], cpu: ['rom'], pc: 'rom', arrows: [], uart: true,
      log: L('rom', 'waiting for download'),
    });
    return steps;
  }
  steps.push(
    {
      title: 'ROM 运行', cap: 'CPU0 从 ROM 复位向量 0x4000_0400 开始执行一级 bootloader',
      points: ['只有 PRO_CPU 运行，APP_CPU 暂停', '读取复位原因、配置 Flash 的 SPI 引脚', '读取 0x1000 处镜像头：魔数 0xE9、SPI 模式'],
      flash: ['bl'], cpu: ['rom'], pc: 'rom', arrows: [],
      log: L('rom', 'configsip: 0, SPIWP:0xee', 'clk_drv:0x00,q_drv:0x00,d_drv:0x00,cs0_drv:0x00,hd_drv:0x00,wp_drv:0x00', 'mode:DIO, clock div:2'),
    },
    {
      title: '拷贝 bootloader', cap: 'Cache 还没配置，ROM 把 bootloader 整个拷进 IRAM / DRAM',
      points: ['日志里每一行 load:地址,len:长度 就是一次拷贝', '拷贝完成后校验 checksum', '跳转到入口 entry 0x40080640'],
      flash: ['bl'], cpu: ['dram', 'iram'], pc: 'rom', arrows: [['bl', 'dram', 'load'], ['bl', 'iram', 'load']],
      log: L('rom', 'load:0x3fff0030,len:7176', 'load:0x40078000,len:15564', 'load:0x40080400,len:4', 'load:0x40080404,len:3904', 'entry 0x40080640'),
    },
    {
      title: '二级 bootloader', cap: 'PC 跳到 IRAM，运行你项目里编译出来的 bootloader.bin',
      points: ['和 ROM 不同，这一级可以配置甚至修改', 'Flash 加密、安全启动校验都在这一步', '初始化 SPI 速度和模式'],
      flash: [], cpu: ['iram'], pc: 'iram', arrows: [],
      log: L('boot', 'I (31) boot: ESP-IDF v5.3 2nd stage bootloader', 'I (35) boot: chip revision: v3.0', 'I (39) boot.esp32: SPI Speed      : 40MHz', 'I (43) boot.esp32: SPI Mode       : DIO', 'I (48) boot.esp32: SPI Flash Size : 4MB'),
    },
    {
      title: '读分区表', cap: s.scheme === 'factory' ? '读取 0x8000 的分区表 → 只有一个 factory app' : `读取分区表 + otadata → 选择 ota_${s.ota}`,
      points: s.scheme === 'factory'
        ? ['每一项 32 字节：名字、类型、偏移、大小', '由项目里的 partitions.csv 生成']
        : ['otadata 记录当前该启动哪个 OTA 分区', 'OTA 升级 = 新固件写进另一个分区 + 修改 otadata'],
      flash: s.scheme === 'factory' ? ['pt'] : ['pt', 'otadata'], cpu: ['iram'], pc: 'iram', arrows: [],
      log: [...partLog(s.scheme), ...(s.scheme === 'ota' ? L('boot', `I (110) boot: Loaded OTA data, selected ota_${s.ota}`) : [])],
    },
    {
      title: '加载 app', cap: 'load 段拷进 RAM，map 段由 Cache/MMU 映射，代码留在 Flash 里执行',
      points: ['<b style="color:var(--teal)">load</b>：拷贝到 IRAM/DRAM（全局变量、IRAM_ATTR 函数）', '<b style="color:var(--purple)">map</b>：不拷贝，配置 MMU 把 Flash 映射到 IROM/DROM', '这就是 XIP：CPU 访问时 Cache 自动读 Flash'],
      flash: [appId], cpu: ['drom', 'dram', 'iram', 'irom'], pc: 'iram', cache: true,
      arrows: [[appId, 'drom', 'map'], [appId, 'dram', 'load'], [appId, 'iram', 'load'], [appId, 'irom', 'map']],
      log: segLog(s),
    },
    {
      title: '跳转 app', cap: 'bootloader 跳到 call_start_cpu0()，唤醒 CPU1，启动 FreeRTOS',
      points: ['清零 .bss、设置中断向量', '初始化堆、日志、看门狗、Flash 驱动', '相当于 STM32 的 Reset_Handler + SystemInit'],
      flash: [], cpu: ['iram'], pc: 'iram', arrows: [], cpu1: true,
      log: [
        ...L('boot', `I (186) boot: Loaded app from partition at offset 0x${appBase(s).toString(16)}`),
        ...L('app', 'I (198) cpu_start: Multicore app', 'I (207) cpu_start: Pro cpu start user code', 'I (214) heap_init: Initializing. RAM available for dynamic allocation:', 'I (240) main_task: Started on CPU0'),
      ],
    },
    {
      title: 'app_main()', cap: '你的代码开始运行，它位于 IROM：通过 Cache 从 Flash 里读取执行',
      points: ['ROM → bootloader → 分区表 → app → FreeRTOS → app_main', 'app_main() 返回后芯片不会复位，其它任务继续运行'],
      flash: [appId], cpu: ['irom'], pc: 'irom', arrows: [], cache: true, cpu1: true,
      log: L('app', 'I (250) main_task: Calling app_main()', 'Hello world!'),
    },
  );
  return steps;
}

/* ---------------- diagram ---------------- */
const FX = 30, FW = 250, CX = 610, CW = 300, TOP_Y = 64;
const CACHE = { x: 355, y: 236, w: 170, h: 72 };
const CHIPY = 12;

function MemMap({ s, step }) {
  let y = TOP_Y;
  const f = FLASH[s.scheme].map((r) => { const o = { ...r, y }; y += r.h + 4; return o; });
  const c = CPU.map((r, i) => ({ ...r, y: TOP_Y + i * 80, h: 64 }));
  const fById = Object.fromEntries(f.map((r) => [r.id, r]));
  const cById = Object.fromEntries(c.map((r) => [r.id, r]));
  const fOn = new Set(step.flash), cOn = new Set(step.cpu);
  const H = Math.max(y, TOP_Y + 5 * 80) + 30;

  return (
    <svg viewBox={`0 0 960 ${H}`} className="svg-text">
      <defs>
        {[['T', 'var(--teal)'], ['P', 'var(--purple)']].map(([k, c]) => (
          <marker key={k} id={`bArr${k}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill={c} /></marker>
        ))}
      </defs>
      {/* frames */}
      <rect x={FX - 14} y={CHIPY + 18} width={FW + 28} height={H - 40} rx="10" fill="var(--flash-fill)" fillOpacity=".5" stroke="var(--flash-line)" />
      <text x={FX} y={CHIPY + 42} fontSize="13" fontWeight="700" fill="var(--ink)">外置 SPI Flash · 物理地址</text>
      <rect x={CX - 14} y={CHIPY + 18} width={CW + 64} height={H - 40} rx="10" fill="var(--chip-fill)" fillOpacity=".5" stroke="var(--chip-line)" />
      <text x={CX} y={CHIPY + 42} fontSize="13" fontWeight="700" fill="var(--ink)">CPU 地址空间（ESP32 芯片内）</text>

      {f.map((r) => {
        const on = fOn.has(r.id);
        const free = r.id === 'free' || r.id === 'rsv';
        return (
          <g key={r.id}>
            <rect x={FX} y={r.y} width={FW} height={r.h} rx="4" fill={on ? 'color-mix(in srgb, var(--amber) 20%, var(--paper))' : free ? 'transparent' : 'var(--paper)'}
              stroke={on ? 'var(--amber)' : 'var(--line-2)'} strokeWidth={on ? 2 : 1} strokeDasharray={free ? '4 3' : undefined} />
            <text x={FX + 10} y={r.y + r.h / 2 + 4} fontSize="11" fill={on ? 'var(--amber)' : 'var(--ink-3)'} fontFamily="JetBrains Mono, monospace">0x{r.addr.toString(16).toUpperCase().padStart(6, '0')}</text>
            <text x={FX + FW - 10} y={r.y + r.h / 2 + 4} fontSize="12.5" textAnchor="end" fill={free ? 'var(--ink-3)' : 'var(--ink)'} fontWeight={on ? 700 : 500}>{r.name}</text>
          </g>
        );
      })}

      {/* cache */}
      <g>
        <rect x={CACHE.x} y={CACHE.y} width={CACHE.w} height={CACHE.h} rx="8" fill={step.cache ? 'color-mix(in srgb, var(--purple) 12%, var(--paper))' : 'var(--paper)'} stroke={step.cache ? 'var(--purple)' : 'var(--line-2)'} strokeWidth={step.cache ? 2 : 1} />
        <text x={CACHE.x + CACHE.w / 2} y={CACHE.y + 30} textAnchor="middle" fontSize="14" fontWeight="700" fill={step.cache ? 'var(--purple)' : 'var(--ink-3)'}>Cache + MMU</text>
        <text x={CACHE.x + CACHE.w / 2} y={CACHE.y + 51} textAnchor="middle" fontSize="11.5" fill="var(--ink-3)">{step.cache ? '已建立 Flash 映射' : '尚未启用'}</text>
      </g>

      {/* strap + uart indicators */}
      {step.strap && (
        <g>
          <rect x={CACHE.x} y={TOP_Y + 10} width={CACHE.w} height="70" rx="8" fill="color-mix(in srgb, var(--blue) 10%, var(--paper))" stroke="var(--blue)" strokeWidth="2" />
          <text x={CACHE.x + CACHE.w / 2} y={TOP_Y + 36} textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--blue)">GPIO_STRAP</text>
          <text x={CACHE.x + CACHE.w / 2} y={TOP_Y + 60} textAnchor="middle" fontSize="13" fontFamily="JetBrains Mono, monospace" fill="var(--ink)">GPIO0 = <tspan fill={s.gpio0 ? 'var(--hi)' : 'var(--lo)'} fontWeight="700">{s.gpio0}</tspan></text>
        </g>
      )}
      {step.uart && (
        <g>
          <rect x={CACHE.x} y={TOP_Y + 120} width={CACHE.w} height="56" rx="8" fill="color-mix(in srgb, var(--amber) 12%, var(--paper))" stroke="var(--amber)" strokeWidth="2" />
          <text x={CACHE.x + CACHE.w / 2} y={TOP_Y + 145} textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--amber)">UART0</text>
          <text x={CACHE.x + CACHE.w / 2} y={TOP_Y + 164} textAnchor="middle" fontSize="11" fill="var(--ink-2)">等待 SYNC …</text>
          <path d={`M${CACHE.x + CACHE.w} ${TOP_Y + 148} C ${CX - 40} ${TOP_Y + 148}, ${CX - 40} ${cById.rom.y + 32}, ${CX} ${cById.rom.y + 32}`} fill="none" stroke="var(--amber)" strokeWidth="2" strokeDasharray="8 6" className="flow-anim" />
        </g>
      )}

      {c.map((r) => {
        const on = cOn.has(r.id);
        const col = r.ext ? 'var(--purple)' : 'var(--teal)';
        return (
          <g key={r.id}>
            <rect x={CX} y={r.y} width={CW} height={r.h} rx="6" fill={on ? `color-mix(in srgb, ${col} 12%, var(--paper))` : 'var(--paper)'}
              stroke={on ? col : 'var(--line-2)'} strokeWidth={on ? 2 : 1} strokeDasharray={r.ext ? '6 3' : undefined} />
            <text x={CX + 14} y={r.y + 26} fontSize="15" fontWeight="700" fill={on ? col : 'var(--ink)'}>{r.name}</text>
            <text x={CX + 74} y={r.y + 26} fontSize="11" fill="var(--ink-3)" fontFamily="JetBrains Mono, monospace">{r.addr}</text>
            <text x={CX + 14} y={r.y + 48} fontSize="12" fill="var(--ink-2)">{r.desc}</text>
            {step.pc === r.id && (
              <g className="pc-mark">
                <path d={`M${CX + CW + 10} ${r.y + r.h / 2} l14 -10 v20 z`} fill="var(--red)" />
                <text x={CX + CW + 28} y={r.y + r.h / 2 + 4} fontSize="12" fontWeight="700" fill="var(--red)" fontFamily="JetBrains Mono, monospace">PC</text>
              </g>
            )}
          </g>
        );
      })}

      {step.arrows.map(([from, to, kind]) => {
        const a = fById[from], b = cById[to];
        if (!a || !b) return null;
        const y1 = a.y + a.h / 2, y2 = b.y + b.h / 2, x1 = FX + FW, x2 = CX;
        if (kind === 'map') {
          const cy = CACHE.y + CACHE.h / 2;
          return <path key={from + to} className="flow-anim" d={`M${x1} ${y1} C ${x1 + 40} ${y1}, ${CACHE.x - 40} ${cy}, ${CACHE.x} ${cy} M${CACHE.x + CACHE.w} ${cy} C ${CACHE.x + CACHE.w + 40} ${cy}, ${x2 - 40} ${y2}, ${x2} ${y2}`} fill="none" stroke="var(--purple)" strokeWidth="2" strokeDasharray="6 5" markerEnd="url(#bArrP)" />;
        }
        return <path key={from + to} className="flow-anim" d={`M${x1} ${y1} C ${x1 + 160} ${y1}, ${x2 - 160} ${y2}, ${x2} ${y2}`} fill="none" stroke="var(--teal)" strokeWidth="2.2" strokeDasharray="10 6" markerEnd="url(#bArrT)" />;
      })}

      {/* legend */}
      <g transform={`translate(${CACHE.x - 10}, ${H - 70})`} fontSize="11.5" fill="var(--ink-2)">
        <line x1="0" y1="0" x2="28" y2="0" stroke="var(--teal)" strokeWidth="2.2" strokeDasharray="10 6" /><text x="36" y="4">load：拷贝进 RAM</text>
        <line x1="0" y1="20" x2="28" y2="20" stroke="var(--purple)" strokeWidth="2" strokeDasharray="6 5" /><text x="36" y="24">map：Cache 映射</text>
        <path d="M2 40 l10 -7 v14 z" fill="var(--red)" /><text x="36" y="44">PC：CPU 正在执行</text>
      </g>
    </svg>
  );
}

/* ---------------- page ---------------- */
export default function Boot() {
  const [q] = useSearchParams();
  const [s, setS] = useState({ gpio0: 1, scheme: 'factory', ota: 1 });
  const [stepIdx, setStepIdx] = useState(+(q.get('step') || 0));
  const [playing, setPlaying] = useState(false);
  const termRef = useRef(null);

  const steps = useMemo(() => buildSteps(s), [s]);
  const idx = Math.min(stepIdx, steps.length - 1);
  const step = steps[idx];

  useEffect(() => {
    if (!playing) return undefined;
    const t = setInterval(() => setStepIdx((i) => {
      if (i >= steps.length - 1) { setPlaying(false); return i; }
      return i + 1;
    }), 2800);
    return () => clearInterval(t);
  }, [playing, steps.length]);

  useEffect(() => { if (termRef.current) termRef.current.scrollTop = termRef.current.scrollHeight; }, [idx, s]);

  const lines = steps.slice(0, idx + 1).flatMap((x, i) => x.log.map((l) => ({ ...l, cur: i === idx })));
  const update = (patch) => { setS((o) => ({ ...o, ...patch })); if ('gpio0' in patch && idx > 1) setStepIdx(1); };

  return (
    <div className="page">
      <PageHead kicker="02 · 步进演示" title="ESP32 上电启动流程"
        extra={(
          <Space wrap size={12}>
            <Space size={6}><Typography.Text type="secondary">复位时 GPIO0</Typography.Text>
              <Segmented value={s.gpio0} onChange={(v) => update({ gpio0: v })} options={[{ value: 1, label: '1 · 高' }, { value: 0, label: '0 · 低' }]} /></Space>
            <Space size={6}><Typography.Text type="secondary">分区方案</Typography.Text>
              <Segmented value={s.scheme} onChange={(v) => update({ scheme: v })} options={[{ value: 'factory', label: 'factory' }, { value: 'ota', label: 'OTA' }]} /></Space>
            {s.scheme === 'ota' && <Segmented value={s.ota} onChange={(v) => update({ ota: v })} options={[{ value: 0, label: 'ota_0' }, { value: 1, label: 'ota_1' }]} />}
          </Space>
        )} />

      <Card size="small" styles={{ body: { padding: '14px 16px 4px', overflowX: 'auto' } }} style={{ marginBottom: 14 }}>
        <Steps size="small" current={idx} onChange={(i) => { setPlaying(false); setStepIdx(i); }} labelPlacement="vertical"
          items={steps.map((x) => ({ title: x.title, status: x.branch ? 'error' : undefined }))} style={{ minWidth: 760 }} />
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 380px', gap: 14 }} className="boot-grid">
        <div className="sheet svg-wrap" style={{ padding: 8 }}>
          <MemMap s={s} step={step} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>
          <Card size="small"
            title={<span><Tag color={step.branch ? 'orange' : 'blue'} style={{ fontFamily: 'JetBrains Mono, monospace' }}>{idx + 1}/{steps.length}</Tag>{step.title}</span>}
            extra={(
              <Space size={4}>
                <Button size="small" icon={<LeftOutlined />} disabled={idx === 0} onClick={() => { setPlaying(false); setStepIdx(idx - 1); }} />
                <Tooltip title={playing ? '暂停' : '自动播放'}>
                  <Button size="small" icon={playing ? <PauseOutlined /> : <CaretRightOutlined />} onClick={() => { if (!playing && idx >= steps.length - 1) setStepIdx(0); setPlaying(!playing); }} />
                </Tooltip>
                <Button size="small" type="primary" icon={<RightOutlined />} disabled={idx === steps.length - 1} onClick={() => { setPlaying(false); setStepIdx(idx + 1); }} />
              </Space>
            )}>
            <Typography.Paragraph strong style={{ fontSize: 15, marginBottom: 8 }}>{step.cap}</Typography.Paragraph>
            <ul style={{ paddingLeft: 18, margin: 0, color: 'var(--ink-2)' }}>
              {step.points.map((p, i) => <li key={i} style={{ margin: '3px 0' }} dangerouslySetInnerHTML={{ __html: p }} />)}
            </ul>
          </Card>
          <Card size="small" title="串口输出 · 115200" styles={{ body: { padding: 8 } }}
            extra={<Space size={4}><Tag color="orange">ROM</Tag><Tag color="blue">boot</Tag><Tag color="green">app</Tag></Space>}>
            <div className="term" ref={termRef} style={{ height: 300, border: 0 }}>
              {lines.length ? lines.map((l, i) => <div key={i} className={`${l.cls} ${l.cur ? 'new' : ''}`}>{l.t}</div>) : <span className="dim">（还没有输出：CPU 尚未运行）</span>}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
