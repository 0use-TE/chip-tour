import React, { useMemo, useState } from 'react';
import { Button, Card, Col, Input, Row, Space, Tag, Typography } from 'antd';
import { LeftOutlined, RightOutlined } from '@ant-design/icons';
import PageHead from '../components/PageHead.jsx';

const hx = (n) => n.toString(16).toUpperCase().padStart(2, '0');
const le16 = (n) => [n & 0xff, (n >> 8) & 0xff];
const le32 = (n) => [n & 0xff, (n >> 8) & 0xff, (n >> 16) & 0xff, (n >>> 24) & 0xff];
const checksum = (data) => data.reduce((a, b) => a ^ b, 0xef);

/** command packet → array of { b, kind } (kind = hdr | cmd | len | chk | data) */
function cmdPacket(cmd, data, withChk = false) {
  const chk = withChk ? checksum(data.slice(16)) : 0;
  return [
    { b: 0x00, kind: 'dir' }, { b: cmd, kind: 'cmd' },
    ...le16(data.length).map((b) => ({ b, kind: 'len' })),
    ...le32(chk).map((b) => ({ b, kind: 'chk' })),
    ...data.map((b) => ({ b, kind: 'data' })),
  ];
}
function respPacket(cmd, value = 0, data = [0, 0, 0, 0]) {
  return [
    { b: 0x01, kind: 'dir' }, { b: cmd, kind: 'cmd' },
    ...le16(data.length).map((b) => ({ b, kind: 'len' })),
    ...le32(value).map((b) => ({ b, kind: 'chk' })),
    ...data.map((b) => ({ b, kind: 'data' })),
  ];
}
function slip(items) {
  const out = [{ b: 0xc0, kind: 'end' }];
  for (const it of items) {
    if (it.b === 0xc0) out.push({ b: 0xdb, kind: 'esc' }, { b: 0xdc, kind: 'esc' });
    else if (it.b === 0xdb) out.push({ b: 0xdb, kind: 'esc' }, { b: 0xdd, kind: 'esc' });
    else out.push(it);
  }
  out.push({ b: 0xc0, kind: 'end' });
  return out;
}

const SYNC_DATA = [0x07, 0x07, 0x12, 0x20, ...Array(32).fill(0x55)];
const fakeData = (n, seed) => Array.from({ length: n }, (_, i) => (i * 37 + seed * 11 + 0x3c) & 0xff);

const SEQ = [
  { phase: '① 建立连接' },
  { dir: 'r', name: 'SYNC', cmd: 0x08, desc: '同步包：固定的 36 字节，用来让 ROM 自动识别波特率。esptool 会连续发送好几次。', pkt: () => cmdPacket(0x08, SYNC_DATA) },
  { dir: 'l', name: 'SYNC 响应', cmd: 0x08, desc: 'ROM 回应同步。方向字节 0x01 表示这是响应，最后的状态字节 00 表示成功（ESP32 ROM 回 4 个状态字节，stub 回 2 个）。', pkt: () => respPacket(0x08) },
  { dir: 'r', name: 'READ_REG', cmd: 0x0a, desc: '读取芯片里的一个寄存器（魔数），esptool 据此判断是 ESP32、S3 还是 C3。', pkt: () => cmdPacket(0x0a, le32(0x40001000)) },
  { dir: 'l', name: 'READ_REG 响应', cmd: 0x0a, desc: '读到的寄存器值放在响应的 value 字段里（原本放校验和的 4 个字节）。', pkt: () => respPacket(0x0a, 0x00f01d83) },
  { phase: '② 上传 stub 到 RAM' },
  { dir: 'r', name: 'MEM_BEGIN', cmd: 0x05, desc: '准备往 RAM 写数据：总大小、包数、每包大小、目标地址。stub 是一个比 ROM 更快、功能更多的小程序。', pkt: () => cmdPacket(0x05, [...le32(0x1d00), ...le32(2), ...le32(0x1800), ...le32(0x40080000)]) },
  { dir: 'r', name: 'MEM_DATA ×n', cmd: 0x07, desc: '把 stub 写进 IRAM。数据包前 16 字节是头（长度、序号、填充），后面才是数据，校验和只对数据部分计算。', pkt: () => cmdPacket(0x07, [...le32(24), ...le32(0), ...le32(0), ...le32(0), ...fakeData(24, 1)], true) },
  { dir: 'r', name: 'MEM_END', cmd: 0x06, desc: '写完了，跳到 stub 的入口地址开始执行。', pkt: () => cmdPacket(0x06, [...le32(0), ...le32(0x4008e000)]) },
  { dir: 'l', name: '"OHAI"', cmd: null, desc: 'stub 启动后主动发出 4 个字节 "OHAI"，告诉 esptool：我已经接管了。', pkt: () => [0x4f, 0x48, 0x41, 0x49].map((b) => ({ b, kind: 'data' })) },
  { dir: 'r', name: 'CHANGE_BAUDRATE', cmd: 0x0f, desc: '把波特率提高到 460800 甚至 921600，之后的传输快得多。', pkt: () => cmdPacket(0x0f, [...le32(460800), ...le32(115200)]) },
  { phase: '③ 写入 Flash' },
  { dir: 'r', name: 'SPI_ATTACH', cmd: 0x0d, desc: '配置连接 Flash 的 SPI 引脚。', pkt: () => cmdPacket(0x0d, [...le32(0), ...le32(0)]) },
  { dir: 'r', name: 'FLASH_DEFL_BEGIN', cmd: 0x10, desc: '开始写入压缩数据：解压后大小、包数、每包大小、Flash 偏移（这里是 0x10000，也就是 app 分区）。会先擦除对应扇区。', pkt: () => cmdPacket(0x10, [...le32(0x2a000), ...le32(6), ...le32(0x4000), ...le32(0x10000)]) },
  { dir: 'r', name: 'FLASH_DEFL_DATA ×n', cmd: 0x11, desc: '发送 zlib 压缩过的固件数据，stub 在芯片里解压后写入 Flash。压缩让传输量少了一半左右。', pkt: () => cmdPacket(0x11, [...le32(20), ...le32(0), ...le32(0), ...le32(0), 0x78, 0x9c, 0xdb, 0xc0, ...fakeData(16, 3)], true) },
  { dir: 'r', name: 'SPI_FLASH_MD5', cmd: 0x13, desc: '让芯片计算刚写入区域的 MD5，esptool 和本地文件对比，确认写入无误。', pkt: () => cmdPacket(0x13, [...le32(0x10000), ...le32(0x2a000), ...le32(0), ...le32(0)]) },
  { dir: 'l', name: 'MD5 响应', cmd: 0x13, desc: '芯片返回 16 字节 MD5。日志里的 "Hash of data verified." 就是这一步。', pkt: () => respPacket(0x13, 0, [...fakeData(16, 7), 0, 0]) },
  { phase: '④ 复位运行' },
  { dir: 'r', name: '拉 RTS 复位', cmd: null, desc: '不是 UART 数据包：esptool 拉一下 RTS，通过 Q1 拉低 EN，芯片重启，此时 GPIO0 为高，于是运行新固件。日志："Hard resetting via RTS pin..."', pkt: () => [] },
];

const KIND = {
  end: ['SLIP 帧界 0xC0', 'var(--amber)'], esc: ['SLIP 转义', 'var(--purple)'], dir: ['方向 00=命令 01=响应', 'var(--ink-2)'],
  cmd: ['命令码', 'var(--blue)'], len: ['数据长度（小端）', 'var(--teal)'], chk: ['校验和 / 返回值', 'var(--red)'], data: ['数据', 'var(--ink-3)'],
};

function Bytes({ items, max = 64 }) {
  const shown = items.slice(0, max);
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
      {shown.map((it, i) => {
        const c = KIND[it.kind]?.[1] || 'var(--ink-3)';
        return (
          <span key={i} title={KIND[it.kind]?.[0]} style={{
            font: '600 12px JetBrains Mono, monospace', padding: '4px 6px', borderRadius: 4, minWidth: 30, textAlign: 'center',
            border: `1.5px solid ${c}`, color: c, background: `color-mix(in srgb, ${c} 8%, var(--paper))`,
          }}>{hx(it.b)}</span>
        );
      })}
      {items.length > max && <span style={{ alignSelf: 'center', color: 'var(--ink-3)', fontSize: 12 }}>… 共 {items.length} 字节</span>}
    </div>
  );
}

function SeqDiagram({ sel, setSel }) {
  const rowH = 30, W = 560, HX = 110, CX = 450;
  let y = 56;
  const rows = SEQ.map((s, i) => { const r = { ...s, i, y }; y += s.phase ? 34 : rowH; return r; });
  const H = y + 16;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="svg-text">
      <rect x={HX - 70} y="8" width="140" height="34" rx="6" fill="var(--paper)" stroke="var(--line-2)" />
      <text x={HX} y="30" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--ink)">esptool（电脑）</text>
      <rect x={CX - 70} y="8" width="140" height="34" rx="6" fill="var(--chip-fill)" stroke="var(--chip-line)" />
      <text x={CX} y="30" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--ink)">ESP32（ROM / stub）</text>
      <line x1={HX} x2={HX} y1="42" y2={H - 8} stroke="var(--line-2)" strokeDasharray="4 4" />
      <line x1={CX} x2={CX} y1="42" y2={H - 8} stroke="var(--line-2)" strokeDasharray="4 4" />
      {rows.map((r) => {
        if (r.phase) return <text key={r.i} x={W / 2} y={r.y + 20} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--ink-3)" letterSpacing=".05em">{r.phase}</text>;
        const on = sel === r.i;
        const col = on ? 'var(--blue)' : 'var(--ink-3)';
        const x1 = r.dir === 'r' ? HX : CX, x2 = r.dir === 'r' ? CX : HX;
        const ay = r.y + 18;
        return (
          <g key={r.i} style={{ cursor: 'pointer' }} onClick={() => setSel(r.i)}>
            <rect x={HX - 4} y={r.y + 2} width={CX - HX + 8} height={rowH - 4} rx="4" fill={on ? 'color-mix(in srgb, var(--blue) 9%, transparent)' : 'transparent'} />
            <line x1={x1} x2={x2 + (r.dir === 'r' ? -6 : 6)} y1={ay} y2={ay} stroke={col} strokeWidth={on ? 2.2 : 1.4} strokeDasharray={r.dir === 'l' ? '5 3' : undefined} />
            <path d={r.dir === 'r' ? `M${x2} ${ay} l-8 -5 v10 z` : `M${x2} ${ay} l8 -5 v10 z`} fill={col} />
            <text x={(HX + CX) / 2} y={ay - 5} textAnchor="middle" fontSize="12" fontWeight={on ? 700 : 500} fill={on ? 'var(--blue)' : 'var(--ink)'} fontFamily="JetBrains Mono, monospace">{r.name}</text>
            {r.cmd != null && <text x={r.dir === 'r' ? HX - 10 : CX + 10} y={ay + 4} textAnchor={r.dir === 'r' ? 'end' : 'start'} fontSize="10.5" fill="var(--ink-3)" fontFamily="JetBrains Mono, monospace">0x{hx(r.cmd)}</text>}
          </g>
        );
      })}
    </svg>
  );
}

export default function Protocol() {
  const idxs = SEQ.map((s, i) => (s.phase ? -1 : i)).filter((i) => i >= 0);
  const [sel, setSel] = useState(1);
  const [hexIn, setHexIn] = useState('01 C0 02 DB 03');
  const s = SEQ[sel];
  const raw = s.pkt();
  const framed = s.cmd != null ? slip(raw) : raw;
  const pos = idxs.indexOf(sel);

  const slipOut = useMemo(() => {
    const bytes = hexIn.split(/[\s,]+/).filter(Boolean).map((t) => parseInt(t.replace(/^0x/i, ''), 16)).filter((n) => !Number.isNaN(n) && n >= 0 && n < 256);
    return { bytes, out: slip(bytes.map((b) => ({ b, kind: b === 0xc0 || b === 0xdb ? 'chk' : 'data' }))) };
  }, [hexIn]);

  return (
    <div className="page">
      <PageHead kicker="06 · 协议" title="串口下载协议：esptool 和 ROM 在说什么" desc="点击左侧时序图中的任意一步，右侧会把这个数据包拆成一个个字节。" />
      <Row gutter={[14, 14]}>
        <Col xs={24} xl={11}>
          <div className="sheet svg-wrap" style={{ padding: 6 }}><SeqDiagram sel={sel} setSel={setSel} /></div>
        </Col>
        <Col xs={24} xl={13}>
          <Card size="small"
            title={<Space><Tag color={s.dir === 'r' ? 'blue' : 'green'}>{s.dir === 'r' ? '电脑 → 芯片' : '芯片 → 电脑'}</Tag><span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{s.name}</span>{s.cmd != null && <Tag>cmd 0x{hx(s.cmd)}</Tag>}</Space>}
            extra={<Space size={4}><Button size="small" icon={<LeftOutlined />} disabled={pos <= 0} onClick={() => setSel(idxs[pos - 1])} /><Button size="small" type="primary" icon={<RightOutlined />} disabled={pos >= idxs.length - 1} onClick={() => setSel(idxs[pos + 1])} /></Space>}>
            <Typography.Paragraph style={{ fontSize: 14.5 }}>{s.desc}</Typography.Paragraph>
            {framed.length > 0 ? (
              <>
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>线上实际传输的字节（{framed.length} 字节）</Typography.Text>
                <div style={{ marginTop: 6 }}><Bytes items={framed} /></div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 14px', marginTop: 14, fontSize: 12 }}>
                  {Object.entries(KIND).filter(([k]) => framed.some((f) => f.kind === k)).map(([k, [t, c]]) => (
                    <span key={k}><i style={{ display: 'inline-block', width: 10, height: 10, border: `2px solid ${c}`, borderRadius: 2, marginRight: 5, verticalAlign: -1 }} />{t}</span>
                  ))}
                </div>
              </>
            ) : <Tag color="orange">这一步没有 UART 数据，是控制 RTS 引脚</Tag>}
          </Card>

          <Card size="small" title="包结构" style={{ marginTop: 14 }}>
            <div className="svg-wrap">
              <svg viewBox="0 0 640 96" className="svg-text">
                {[['C0', 34, 'var(--amber)', '帧开始'], ['方向', 50, 'var(--ink-2)', '1B'], ['命令', 50, 'var(--blue)', '1B'], ['长度', 80, 'var(--teal)', '2B 小端'], ['校验 / 值', 120, 'var(--red)', '4B'], ['数据 …', 236, 'var(--ink-3)', 'N 字节'], ['C0', 34, 'var(--amber)', '帧结束']]
                  .reduce((acc, [t, w, c, sub]) => { const x = acc.x; acc.els.push(
                    <g key={t + x}><rect x={x} y="12" width={w - 4} height="40" rx="5" fill={`color-mix(in srgb, ${c} 10%, var(--paper))`} stroke={c} strokeWidth="1.5" />
                      <text x={x + (w - 4) / 2} y="37" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={c}>{t}</text>
                      <text x={x + (w - 4) / 2} y="72" textAnchor="middle" fontSize="11" fill="var(--ink-3)">{sub}</text></g>); acc.x += w; return acc; }, { x: 10, els: [] }).els}
              </svg>
            </div>
            <Typography.Text type="secondary" style={{ fontSize: 12.5 }}>
              数据里如果出现 0xC0 会和帧界混淆，所以 SLIP 把它转义成 DB DC，把 0xDB 转义成 DB DD。
            </Typography.Text>
          </Card>

          <Card size="small" title="SLIP 编码器 · 自己试试" style={{ marginTop: 14 }}>
            <Input value={hexIn} onChange={(e) => setHexIn(e.target.value)} placeholder="输入十六进制字节，例如 01 C0 02 DB" style={{ fontFamily: 'JetBrains Mono, monospace' }} />
            <div style={{ marginTop: 10 }}><Bytes items={slipOut.out} /></div>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
