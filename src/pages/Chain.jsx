import React, { useEffect, useState } from 'react';
import { Button, Card, Col, Row, Segmented, Space, Tag, Typography } from 'antd';
import { SendOutlined } from '@ant-design/icons';
import PageHead from '../components/PageHead.jsx';

const hx = (n, w = 2) => '0x' + n.toString(16).toUpperCase().padStart(w, '0');

const DRIVERS = {
  ch340: { name: 'CH340', win: 'ch341ser.sys', lin: 'ch341.ko' },
  cp210x: { name: 'CP2102', win: 'silabser.sys', lin: 'cp210x.ko' },
  cdc: { name: 'USB-Serial-JTAG', win: 'usbser.sys', lin: 'cdc_acm.ko' },
};

/** Build the USB SETUP packet for a modem-control change. */
function setupPacket(drv, st, changed) {
  if (drv === 'ch340') {
    const control = (st.dtr ? 0x20 : 0) | (st.rts ? 0x40 : 0);
    const wValue = ~control & 0xffff;
    return {
      req: '厂商请求 MODEM_CTRL', note: `控制位取反后发送：DTR=bit5，RTS=bit6 → control=${hx(control)}，~control=${hx(wValue, 4)}`,
      bytes: [[0x40, 'bmRequestType', '厂商/设备/OUT'], [0xa4, 'bRequest', 'MODEM_CTRL'], [wValue & 0xff, 'wValue L'], [wValue >> 8, 'wValue H'], [0, 'wIndex L'], [0, 'wIndex H'], [0, 'wLength L'], [0, 'wLength H']],
    };
  }
  if (drv === 'cp210x') {
    const wValue = (st.dtr ? 1 : 0) | (st.rts ? 2 : 0) | (changed === 'dtr' ? 0x100 : 0x200);
    return {
      req: 'SET_MHS（厂商请求 0x07）', note: `bit0=DTR，bit1=RTS；高字节是"本次要修改哪一位"的掩码 → ${hx(wValue, 4)}`,
      bytes: [[0x41, 'bmRequestType', '厂商/接口/OUT'], [0x07, 'bRequest', 'SET_MHS'], [wValue & 0xff, 'wValue L'], [wValue >> 8, 'wValue H'], [0, 'wIndex L', '接口 0'], [0, 'wIndex H'], [0, 'wLength L'], [0, 'wLength H']],
    };
  }
  const wValue = (st.dtr ? 1 : 0) | (st.rts ? 2 : 0);
  return {
    req: 'CDC SET_CONTROL_LINE_STATE（0x22）', note: `USB 标准类请求：bit0=DTR，bit1=RTS，两根线的状态一起发送 → ${hx(wValue, 4)}`,
    bytes: [[0x21, 'bmRequestType', '类/接口/OUT'], [0x22, 'bRequest', 'SET_CTRL_LINE'], [wValue & 0xff, 'wValue L'], [wValue >> 8, 'wValue H'], [0, 'wIndex L', '接口 0'], [0, 'wIndex H'], [0, 'wLength L'], [0, 'wLength H']],
  };
}

function osCall(os, line, assert) {
  if (os === 'win') {
    const v = { dtr: assert ? 'SETDTR /*5*/' : 'CLRDTR /*6*/', rts: assert ? 'SETRTS /*3*/' : 'CLRRTS /*4*/' }[line];
    return [`EscapeCommFunction(hCom, ${v});`, 'kernel32.dll → IOCTL_SERIAL_SET_DTR …'];
  }
  const bit = line === 'dtr' ? 'TIOCM_DTR /*0x002*/' : 'TIOCM_RTS /*0x004*/';
  return [`int bits = ${bit};`, `ioctl(fd, ${assert ? 'TIOCMBIS' : 'TIOCMBIC'}, &bits);`];
}

export default function Chain() {
  const [drv, setDrv] = useState('ch340');
  const [os, setOs] = useState('win');
  const [line, setLine] = useState('dtr');
  const [assert, setAssert] = useState(true);
  const [st, setSt] = useState({ dtr: false, rts: false }); // asserted state (True = 引脚低)
  const [active, setActive] = useState(-1);

  const native = drv === 'cdc';
  const next = { ...st, [line]: assert };
  const pkt = setupPacket(drv, next, line);
  const pins = { dtr: next.dtr ? 0 : 1, rts: next.rts ? 0 : 1 };
  const q1 = pins.dtr === 1 && pins.rts === 0, q2 = pins.rts === 1 && pins.dtr === 0;

  const LAYERS = [
    { k: 'app', name: '应用程序', sub: 'Python · pyserial' },
    { k: 'os', name: '操作系统 API', sub: os === 'win' ? 'Win32' : 'Linux tty' },
    { k: 'drv', name: 'USB 串口驱动', sub: os === 'win' ? DRIVERS[drv].win : DRIVERS[drv].lin },
    { k: 'usb', name: 'USB 控制传输', sub: '端点 0 · SETUP 包' },
    { k: 'chip', name: native ? 'ESP32 内部 USB 外设' : `${DRIVERS[drv].name} 芯片`, sub: native ? '没有物理引脚' : '修改 modem 寄存器' },
    { k: 'board', name: native ? '芯片内部复位逻辑' : '板上三极管', sub: native ? 'USB-Serial-JTAG' : 'Q1 / Q2' },
  ];

  useEffect(() => {
    if (active < 0) return undefined;
    if (active >= LAYERS.length) { setSt(next); return undefined; }
    const t = setTimeout(() => setActive(active + 1), 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  const send = () => setActive(0);
  const W = 960, LH = 92, GAP = 26, TOP = 16, LX = 16, LW = 210, CX = LX + LW + 40;
  const H = TOP + LAYERS.length * (LH + GAP);
  const yOf = (i) => TOP + i * (LH + GAP);
  const lit = (i) => active >= i;
  const cur = (i) => active === i;

  const content = (k, y) => {
    const mono = { fontFamily: 'JetBrains Mono, monospace' };
    switch (k) {
      case 'app':
        return <text x={CX} y={y + 52} fontSize="17" style={mono} fill="var(--ink)">port.<tspan fill="var(--blue)" fontWeight="700">set{line.toUpperCase()}</tspan>(<tspan fill="var(--amber)" fontWeight="700">{assert ? 'True' : 'False'}</tspan>)<tspan fill="var(--ink-3)" fontSize="13">{'   # '}{assert ? '有效 → 引脚拉低' : '无效 → 引脚拉高'}</tspan></text>;
      case 'os': {
        const [a, b] = osCall(os, line, assert);
        return <g style={mono} fontSize="14"><text x={CX} y={y + 40} fill="var(--ink)">{a}</text><text x={CX} y={y + 64} fill="var(--ink-2)">{b}</text></g>;
      }
      case 'drv':
        return <g fontSize="14"><text x={CX} y={y + 40} fill="var(--ink)">把"设置 {line.toUpperCase()}"翻译成</text><text x={CX} y={y + 64} fill="var(--blue)" fontWeight="700">{pkt.req}</text></g>;
      case 'usb':
        return (
          <g>
            {pkt.bytes.map(([v, name, hint], i) => {
              const x = CX + i * 82;
              const key = i < 2 || (i < 4);
              return (
                <g key={i}>
                  <rect x={x} y={y + 14} width="74" height="36" rx="5" fill={key ? 'color-mix(in srgb, var(--blue) 10%, var(--paper))' : 'var(--paper)'} stroke={key ? 'var(--blue)' : 'var(--line-2)'} />
                  <text x={x + 37} y={y + 38} textAnchor="middle" fontSize="15" fontWeight="700" style={mono} fill={key ? 'var(--blue)' : 'var(--ink)'}>{hx(v)}</text>
                  <text x={x + 37} y={y + 66} textAnchor="middle" fontSize="10.5" fill="var(--ink-3)">{name}</text>
                  {hint && <text x={x + 37} y={y + 80} textAnchor="middle" fontSize="10" fill="var(--ink-3)">{hint}</text>}
                </g>
              );
            })}
          </g>
        );
      case 'chip':
        if (native) return <text x={CX} y={y + 52} fontSize="14" fill="var(--ink)">请求直接进入 ESP32 内部，<tspan fontWeight="700" fill="var(--purple)">DTR/RTS 是芯片内部的虚拟信号</tspan>，不经过任何引脚</text>;
        return (
          <g>
            {[['DTR#', pins.dtr, 'dtr'], ['RTS#', pins.rts, 'rts']].map(([n, v, key], i) => {
              const x = CX + i * 330, yy = y + 22, changed = key === line;
              return (
                <g key={n}>
                  <text x={x} y={yy + 28} fontSize="14" fontWeight="700" style={mono} fill={changed ? 'var(--ink)' : 'var(--ink-3)'}>{n}</text>
                  <path d={`M${x + 60} ${yy + (st[key] ? 40 : 10)} H${x + 130} V${yy + (v ? 10 : 40)} H${x + 230}`} fill="none" stroke={v ? 'var(--hi)' : 'var(--lo)'} strokeWidth="2.4" />
                  <text x={x + 240} y={yy + 30} fontSize="13" fontWeight="700" fill={v ? 'var(--hi)' : 'var(--lo)'}>{v ? '高' : '低'}</text>
                </g>
              );
            })}
          </g>
        );
      case 'board':
        if (native) return <text x={CX} y={y + 52} fontSize="14" fill="var(--ink)">芯片内部按 DTR/RTS 的组合直接触发复位、选择下载模式。<tspan fill="var(--ink-3)">（硬件实现，程序崩溃也能用）</tspan></text>;
        return (
          <g fontSize="14">
            <text x={CX} y={y + 40} fill="var(--ink)">Q1 <tspan fontWeight="700" fill={q1 ? 'var(--blue)' : 'var(--ink-3)'}>{q1 ? '导通' : '截止'}</tspan> → EN = <tspan fontWeight="700" fill={q1 ? 'var(--lo)' : 'var(--hi)'}>{q1 ? '0（复位）' : '1'}</tspan></text>
            <text x={CX} y={y + 66} fill="var(--ink)">Q2 <tspan fontWeight="700" fill={q2 ? 'var(--blue)' : 'var(--ink-3)'}>{q2 ? '导通' : '截止'}</tspan> → GPIO0 = <tspan fontWeight="700" fill={q2 ? 'var(--lo)' : 'var(--hi)'}>{q2 ? '0' : '1'}</tspan></text>
          </g>
        );
      default: return null;
    }
  };

  return (
    <div className="page">
      <PageHead kicker="04 · 分层拆解" title="从 setDTR() 到引脚电平" desc="选择驱动芯片和要发送的命令，点击「发送」，看看这条指令在每一层变成了什么。" />
      <Row gutter={[14, 14]}>
        <Col xs={24} lg={7}>
          <Card size="small" title="发送什么">
            <Space direction="vertical" size={14} style={{ width: '100%' }}>
              <div><Typography.Text type="secondary">USB 串口芯片</Typography.Text><br />
                <Segmented block value={drv} onChange={(v) => { setDrv(v); setActive(-1); }} options={[{ value: 'ch340', label: 'CH340' }, { value: 'cp210x', label: 'CP2102' }, { value: 'cdc', label: 'S3/C3 原生' }]} /></div>
              <div><Typography.Text type="secondary">操作系统</Typography.Text><br />
                <Segmented block value={os} onChange={(v) => { setOs(v); setActive(-1); }} options={[{ value: 'win', label: 'Windows' }, { value: 'linux', label: 'Linux' }]} /></div>
              <div><Typography.Text type="secondary">信号线</Typography.Text><br />
                <Segmented block value={line} onChange={(v) => { setLine(v); setActive(-1); }} options={[{ value: 'dtr', label: 'DTR' }, { value: 'rts', label: 'RTS' }]} /></div>
              <div><Typography.Text type="secondary">状态</Typography.Text><br />
                <Segmented block value={assert} onChange={(v) => { setAssert(v); setActive(-1); }} options={[{ value: true, label: 'True（拉低）' }, { value: false, label: 'False（拉高）' }]} /></div>
              <Button type="primary" block size="large" icon={<SendOutlined />} onClick={send} loading={active >= 0 && active < LAYERS.length}>发送</Button>
              <div>
                <Typography.Text type="secondary">当前引脚状态</Typography.Text>
                <div style={{ marginTop: 6 }}>
                  <Tag color={st.dtr ? 'red' : 'green'}>DTR# {st.dtr ? '低' : '高'}</Tag>
                  <Tag color={st.rts ? 'red' : 'green'}>RTS# {st.rts ? '低' : '高'}</Tag>
                </div>
              </div>
            </Space>
          </Card>
          <Card size="small" style={{ marginTop: 14 }}>
            <Typography.Paragraph style={{ margin: 0, fontSize: 13 }} type="secondary">
              {pkt.note}
            </Typography.Paragraph>
          </Card>
        </Col>
        <Col xs={24} lg={17}>
          <div className="sheet svg-wrap" style={{ padding: 6 }}>
            <svg viewBox={`0 0 ${W} ${H}`} className="svg-text">
              {/* spine */}
              <line x1={LX + LW / 2} x2={LX + LW / 2} y1={TOP + LH / 2} y2={yOf(LAYERS.length - 1) + LH / 2} stroke="var(--line-2)" strokeWidth="2" />
              {active >= 0 && active < LAYERS.length && (
                <line x1={LX + LW / 2} x2={LX + LW / 2} y1={TOP + LH / 2} y2={yOf(active) + LH / 2} stroke="var(--blue)" strokeWidth="3" />
              )}
              {LAYERS.map((L, i) => {
                const y = yOf(i);
                return (
                  <g key={L.k} opacity={active < 0 || lit(i) ? 1 : 0.4} style={{ transition: 'opacity .3s' }}>
                    <rect x={LX + LW + 20} y={y} width={W - LX - LW - 36} height={LH} rx="8"
                      fill={cur(i) ? 'color-mix(in srgb, var(--blue) 7%, var(--paper))' : 'var(--paper)'} stroke={cur(i) ? 'var(--blue)' : 'var(--line)'} strokeWidth={cur(i) ? 2 : 1} />
                    <rect x={LX} y={y + 10} width={LW} height={LH - 20} rx="8" fill={lit(i) && active >= 0 ? 'var(--blue)' : 'var(--paper)'} stroke={lit(i) && active >= 0 ? 'var(--blue)' : 'var(--line-2)'} />
                    <text x={LX + 14} y={y + 40} fontSize="14.5" fontWeight="700" fill={lit(i) && active >= 0 ? '#fff' : 'var(--ink)'}>{i + 1}. {L.name}</text>
                    <text x={LX + 14} y={y + 60} fontSize="11.5" fill={lit(i) && active >= 0 ? 'rgba(255,255,255,.8)' : 'var(--ink-3)'} fontFamily="JetBrains Mono, monospace">{L.sub}</text>
                    {content(L.k, y)}
                  </g>
                );
              })}
              {active >= 0 && active < LAYERS.length && (
                <circle cx={LX + LW / 2} cy={yOf(active) + LH / 2} r="7" fill="var(--amber)" stroke="var(--paper)" strokeWidth="2">
                  <animate attributeName="r" values="6;9;6" dur=".7s" repeatCount="indefinite" />
                </circle>
              )}
            </svg>
          </div>
        </Col>
      </Row>
    </div>
  );
}
