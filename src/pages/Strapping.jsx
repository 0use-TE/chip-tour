import React, { useMemo, useState } from 'react';
import { Alert, Card, Col, Descriptions, Row, Segmented, Space, Switch, Tag, Typography } from 'antd';
import PageHead from '../components/PageHead.jsx';

/* side: l | b | r | t ; pos: 0..1 along that side */
const CHIPS = {
  esp32: {
    name: 'ESP32',
    pins: [
      { id: 'GPIO0', def: 1, pull: '上拉', side: 'r', pos: 0.30, role: '启动模式' },
      { id: 'GPIO2', def: 0, pull: '下拉', side: 'r', pos: 0.45, role: '启动模式（下载时须为 0）' },
      { id: 'MTDI', alias: 'GPIO12', def: 0, pull: '下拉', side: 'b', pos: 0.2, role: 'Flash 电压 VDD_SDIO' },
      { id: 'MTDO', alias: 'GPIO15', def: 1, pull: '上拉', side: 'b', pos: 0.64, role: 'ROM 日志开关' },
      { id: 'GPIO5', def: 1, pull: '上拉', side: 'r', pos: 0.62, role: 'SDIO 从机时序' },
    ],
    decode(v) {
      const boot = v.GPIO0 ? 'spi' : v.GPIO2 ? 'invalid' : 'download';
      const hexv = (v.MTDI ? 0x20 : 0) | (v.GPIO0 ? 0x10 : 0) | (v.GPIO2 ? 0x04 : 0) | 0x03;
      return {
        boot, flashV: v.MTDI ? '1.8V' : '3.3V', flashBad: !!v.MTDI && boot === 'spi', romLog: !!v.MTDO,
        bootLine: `rst:0x1 (POWERON_RESET),boot:0x${hexv.toString(16)} (${boot === 'download' ? 'DOWNLOAD_BOOT(UART0/UART1/SDIO_REI_REO_V2)' : 'SPI_FAST_FLASH_BOOT'})`,
      };
    },
  },
  s3: {
    name: 'ESP32-S3',
    pins: [
      { id: 'GPIO0', def: 1, pull: '上拉', side: 'r', pos: 0.35, role: '启动模式' },
      { id: 'GPIO46', def: 0, pull: '下拉', side: 'b', pos: 0.2, role: '启动模式（下载时须为 0）' },
      { id: 'GPIO45', def: 0, pull: '下拉', side: 'b', pos: 0.64, role: 'Flash 电压 VDD_SPI' },
      { id: 'GPIO3', def: 0, pull: '悬空', side: 'r', pos: 0.60, role: 'JTAG 信号来源' },
    ],
    decode(v) {
      const boot = v.GPIO0 ? 'spi' : v.GPIO46 ? 'invalid' : 'download';
      return {
        boot, flashV: v.GPIO45 ? '1.8V' : '3.3V', flashBad: !!v.GPIO45 && boot === 'spi', romLog: true,
        jtag: v.GPIO3 ? 'JTAG 引脚（MTMS…）' : '内置 USB-JTAG',
        bootLine: `rst:0x1 (POWERON),boot:0x${(v.GPIO0 ? 8 : 0).toString(16)} (${boot === 'download' ? 'DOWNLOAD(USB/UART0)' : 'SPI_FAST_FLASH_BOOT'})`,
      };
    },
  },
  c3: {
    name: 'ESP32-C3',
    pins: [
      { id: 'GPIO9', def: 1, pull: '上拉', side: 'r', pos: 0.35, role: '启动模式' },
      { id: 'GPIO8', def: 1, pull: '需外部上拉', side: 'r', pos: 0.50, role: '启动模式（下载时须为 1）' },
      { id: 'GPIO2', def: 1, pull: '建议上拉', side: 'b', pos: 0.40, role: 'Strapping，建议保持高' },
    ],
    decode(v) {
      const boot = v.GPIO9 ? 'spi' : v.GPIO8 ? 'download' : 'invalid';
      return {
        boot, flashV: '3.3V', flashBad: false, romLog: true,
        bootLine: `rst:0x1 (POWERON),boot:0x${(v.GPIO9 ? 0xc : 0x4).toString(16)} (${boot === 'download' ? 'DOWNLOAD(USB/UART0/1)' : 'SPI_FAST_FLASH_BOOT'})`,
      };
    },
  },
};

const BOOT_TXT = { spi: ['从 SPI Flash 启动', 'success'], download: ['下载模式', 'warning'], invalid: ['无效组合：不会进入下载模式', 'error'] };

function buildLog(d) {
  const out = [];
  if (d.romLog) out.push(['rom', d.bootLine]);
  else out.push(['dim', '（MTDO = 0：ROM 日志被关闭，下面是 bootloader 的输出）']);
  if (d.boot === 'download') { if (d.romLog) out.push(['rom', 'waiting for download']); return out; }
  if (d.boot === 'invalid') { out.push(['rom', '（芯片停在 ROM 中，无法正常启动或下载）']); return out; }
  if (d.flashBad) {
    if (d.romLog) out.push(['rom', 'flash read err, 1000'], ['rom', 'ets_main.c 371'], ['rom', 'ets Jun  8 2016 00:22:57'], ['dim', '…… 不断重复 ……']);
    else out.push(['dim', '（什么都没有输出，看起来像板子坏了）']);
    return out;
  }
  if (d.romLog) out.push(['rom', 'configsip: 0, SPIWP:0xee'], ['rom', 'mode:DIO, clock div:2'], ['rom', 'load:0x3fff0030,len:7176'], ['rom', 'entry 0x40080640']);
  out.push(['boot', 'I (31) boot: ESP-IDF v5.3 2nd stage bootloader'], ['boot', 'I (186) boot: Loaded app from partition at offset 0x10000'], ['app', 'I (250) main_task: Calling app_main()']);
  return out;
}

function ChipSvg({ chip, v, toggle }) {
  const X = 220, Y = 70, S = 300;
  const anchor = (p) => {
    if (p.side === 'r') return { x: X + S, y: Y + S * p.pos, dx: 1, dy: 0 };
    if (p.side === 'l') return { x: X, y: Y + S * p.pos, dx: -1, dy: 0 };
    if (p.side === 'b') return { x: X + S * p.pos, y: Y + S, dx: 0, dy: 1 };
    return { x: X + S * p.pos, y: Y, dx: 0, dy: -1 };
  };
  const deco = [];
  for (let i = 1; i < 12; i++) {
    const t = i / 12;
    deco.push([X + S, Y + S * t, 1, 0], [X, Y + S * t, -1, 0], [X + S * t, Y + S, 0, 1], [X + S * t, Y, 0, -1]);
  }
  const used = chip.pins.map((p) => anchor(p));
  return (
    <svg viewBox="0 0 780 520" className="svg-text">
      {deco.filter(([x, y]) => !used.some((u) => Math.abs(u.x - x) < 14 && Math.abs(u.y - y) < 14)).map(([x, y, dx, dy], i) => (
        <rect key={i} x={dx ? (dx > 0 ? x : x - 14) : x - 4} y={dy ? (dy > 0 ? y : y - 14) : y - 4} width={dx ? 14 : 8} height={dy ? 14 : 8} fill="var(--line-2)" rx="1.5" />
      ))}
      <rect x={X} y={Y} width={S} height={S} rx="14" fill="var(--ink)" fillOpacity=".92" />
      <circle cx={X + 26} cy={Y + 26} r="7" fill="var(--paper)" fillOpacity=".25" />
      <text x={X + S / 2} y={Y + S / 2 - 8} textAnchor="middle" fontSize="26" fontWeight="800" fill="var(--paper)">{chip.name}</text>
      <text x={X + S / 2} y={Y + S / 2 + 20} textAnchor="middle" fontSize="13" fill="var(--paper)" fillOpacity=".65">点击高亮引脚切换电平</text>
      {chip.pins.map((p) => {
        const a = anchor(p);
        const val = v[p.id];
        const col = val ? 'var(--hi)' : 'var(--lo)';
        const len = 70;
        const ex = a.x + a.dx * len, ey = a.y + a.dy * len;
        const changed = val !== p.def;
        return (
          <g key={p.id} style={{ cursor: 'pointer' }} onClick={() => toggle(p.id)}>
            <line x1={a.x} y1={a.y} x2={ex} y2={ey} stroke={col} strokeWidth="4" />
            <rect x={a.dx ? (a.dx > 0 ? a.x : a.x - 16) : a.x - 6} y={a.dy ? (a.dy > 0 ? a.y : a.y - 16) : a.y - 6} width={a.dx ? 16 : 12} height={a.dy ? 16 : 12} fill="var(--amber)" rx="2" />
            <g transform={`translate(${ex + (a.dx ? a.dx * 8 : -56)}, ${ey + (a.dy ? a.dy * 8 : -20)})`}>
              <rect width="112" height="40" rx="7" fill="var(--paper)" stroke={changed ? 'var(--amber)' : 'var(--line-2)'} strokeWidth={changed ? 2 : 1.2} />
              <text x="10" y="17" fontSize="12.5" fontWeight="700" fill="var(--ink)" fontFamily="JetBrains Mono, monospace">{p.id}</text>
              <text x="10" y="32" fontSize="10.5" fill="var(--ink-3)">{p.alias ? `${p.alias} · ` : ''}{p.pull}</text>
              <circle cx="94" cy="20" r="11" fill={col} />
              <text x="94" y="24.5" textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff" fontFamily="JetBrains Mono, monospace">{val}</text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}

export default function Strapping() {
  const [chipId, setChipId] = useState('esp32');
  const chip = CHIPS[chipId];
  const defaults = useMemo(() => Object.fromEntries(chip.pins.map((p) => [p.id, p.def])), [chip]);
  const [vals, setVals] = useState({});
  const v = { ...defaults, ...(vals[chipId] || {}) };
  const toggle = (id) => setVals((o) => ({ ...o, [chipId]: { ...(o[chipId] || {}), [id]: v[id] ? 0 : 1 } }));
  const d = chip.decode(v);
  const log = buildLog(d);
  const [bt, btType] = BOOT_TXT[d.boot];

  return (
    <div className="page">
      <PageHead kicker="05 · 启动引脚" title="Strapping 引脚"
        desc="复位释放的那一刻，芯片锁存这些引脚的电平来决定怎么启动；之后它们就变成普通 GPIO。"
        extra={<Segmented value={chipId} onChange={setChipId} options={[{ value: 'esp32', label: 'ESP32' }, { value: 's3', label: 'ESP32-S3' }, { value: 'c3', label: 'ESP32-C3' }]} />} />
      <Row gutter={[14, 14]}>
        <Col xs={24} xl={14}>
          <div className="sheet svg-wrap" style={{ padding: 8 }}><ChipSvg chip={chip} v={v} toggle={toggle} /></div>
        </Col>
        <Col xs={24} xl={10}>
          <Card size="small" title="锁存结果" style={{ marginBottom: 14 }}>
            <Descriptions size="small" column={1} bordered items={[
              { key: 'b', label: '启动模式', children: <Tag color={btType}>{bt}</Tag> },
              { key: 'f', label: 'Flash 电压', children: <Space><Tag color={d.flashBad ? 'error' : 'default'}>{d.flashV}</Tag>{d.flashBad && <Typography.Text type="danger">模组 Flash 是 3.3V 的，读不出来</Typography.Text>}</Space> },
              { key: 'r', label: 'ROM 日志', children: d.romLog ? '输出' : <Tag color="orange">关闭</Tag> },
              ...(d.jtag ? [{ key: 'j', label: 'JTAG', children: d.jtag }] : []),
            ]} />
            <div style={{ marginTop: 12 }}>
              {chip.pins.map((p) => (
                <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 0', borderBottom: '1px solid var(--line)' }}>
                  <span><b style={{ fontFamily: 'JetBrains Mono, monospace' }}>{p.id}</b> <Typography.Text type="secondary" style={{ fontSize: 12 }}>{p.role}</Typography.Text></span>
                  <Switch size="small" checked={!!v[p.id]} onChange={() => toggle(p.id)} checkedChildren="1" unCheckedChildren="0" />
                </div>
              ))}
            </div>
          </Card>
          <Card size="small" title="串口输出 · 复位后" styles={{ body: { padding: 8 } }}>
            <div className="term" style={{ border: 0, minHeight: 150 }}>
              {log.map(([c, t], i) => <div key={i} className={c}>{t}</div>)}
            </div>
          </Card>
        </Col>
      </Row>
      {chipId === 'esp32' && (
        <Alert style={{ marginTop: 14 }} type="info" showIcon
          message="画板经验：GPIO12 最危险"
          description="外接的传感器或模块如果在上电时把 GPIO12 拉高，Flash 会被按 1.8V 供电，板子反复重启或者没有任何输出。解决办法：换引脚，或者用 espefuse.py set_flash_voltage 3.3V 把电压固定在 eFuse 里。" />
      )}
      <Typography.Paragraph type="secondary" style={{ marginTop: 10, fontSize: 12 }}>
        注：日志中的 boot:0x.. 是示意值，由 strapping 引脚组合而成，不同芯片版本可能略有差异。
      </Typography.Paragraph>
    </div>
  );
}
