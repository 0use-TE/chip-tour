import React, { useState } from 'react';
import { C, Fig, Seg, T } from '../../lessons/kit.jsx';

/*
 * I2C 一次完整的读写（原版示意）
 * 例子取自公开的数据手册：
 *   SSD1306：I2C 地址 0x3C；控制字节 0x00 表示后面是命令；命令 0xAF = 打开显示。
 *   MPU6050：地址 0x68（AD0 接地）/ 0x69（AD0 接 VCC）；WHO_AM_I 寄存器 0x75，读出 0x68；
 *            ACCEL_XOUT_H 寄存器 0x3B。"同地址"场景里两个芯片的读数 0x12、0x3C 是举例用的数。
 */

const hex = (v) => `0x${v.toString(16).toUpperCase().padStart(2, '0')}`;
const M = 'm', S = 's', N = 'n';

// 一段：k = 类型，by = SDA 由谁控制，v = 字节值，who = 发数据的从机（同地址场景用）
const SCN = {
  write: {
    name: '写', dev: [['OLED', 0x3c], ['MPU6050', 0x68], ['AHT20', 0x38]],
    seq: [
      { k: 'S', by: M, note: '起始：SCL 为高时，主机把 SDA 拉低。所有从机都注意到了，准备听地址。' },
      { k: 'B', by: M, v: (0x3c << 1), tag: '地址+写', note: '主机发 0x3C 左移一位再加写位 0，线上是 0x78。所有从机都收到这 8 位，各自和自己的地址比较。' },
      { k: 'A', by: S, note: '只有 OLED 的地址对得上，它在第 9 拍把 SDA 拉低回 ACK。另外两个不碰 SDA，之后的数据一律不理，等 STOP。' },
      { k: 'B', by: M, v: 0x00, tag: '控制字', note: 'SSD1306 规定：地址后的第一个字节是控制字，0x00 表示后面跟的是命令。' },
      { k: 'A', by: S, note: 'OLED 收到，回 ACK。' },
      { k: 'B', by: M, v: 0xaf, tag: '命令', note: '0xAF 是 SSD1306 的「打开显示」命令。' },
      { k: 'A', by: S, note: 'OLED 收到，回 ACK。主机还可以接着发更多字节。' },
      { k: 'P', by: M, note: '停止：SCL 为高时，主机松开 SDA，SDA 被上拉电阻拉高。所有从机回到空闲。' },
    ],
  },
  read: {
    name: '读', dev: [['MPU6050', 0x68], ['OLED', 0x3c], ['AHT20', 0x38]],
    seq: [
      { k: 'S', by: M, note: '起始。读寄存器要分两段：先告诉它读哪个寄存器，再切换成读。' },
      { k: 'B', by: M, v: (0x68 << 1), tag: '地址+写', note: '先用「写」方向喊 MPU6050：0x68 << 1 | 0 = 0xD0。' },
      { k: 'A', by: S, note: 'MPU6050 回 ACK。OLED 和 AHT20 发现不是自己，开始忽略。' },
      { k: 'B', by: M, v: 0x75, tag: '寄存器号', note: '告诉它要访问 0x75 号寄存器（WHO_AM_I）。' },
      { k: 'A', by: S, note: '收到，回 ACK。' },
      { k: 'Sr', by: M, note: '重复起始：不发 STOP，直接再来一个 START。所有从机重新听地址。这样两段连成一次操作，别的主机插不进来。' },
      { k: 'B', by: M, v: (0x68 << 1) | 1, tag: '地址+读', note: '这次用「读」方向：0x68 << 1 | 1 = 0xD1。' },
      { k: 'A', by: S, note: 'MPU6050 回 ACK。从下一拍开始，SDA 交给从机。' },
      { k: 'B', by: S, v: 0x68, tag: '数据', note: '从机控制 SDA：发 0 就拉低，发 1 就松手。SCL 仍然是主机在打拍子，从机只是在每个 SCL 低的时候摆好下一位。读出 0x68，说明芯片接对了。' },
      { k: 'NA', by: M, note: '主机回 NACK（松手不拉低），意思是「够了」。如果回 ACK，从机会接着发下一个寄存器，一直占着 SDA。' },
      { k: 'P', by: M, note: '从机看到 NACK 后松开 SDA，主机才能做出 STOP。' },
    ],
  },
  nack: {
    name: '没人应', dev: [['MPU6050', 0x68], ['OLED', 0x3c], ['AHT20', 0x38]],
    seq: [
      { k: 'S', by: M, note: '起始。' },
      { k: 'B', by: M, v: (0x69 << 1), tag: '地址+写', note: '主机喊 0x69（比如代码以为 AD0 接了 VCC，实际接的是 GND）。' },
      { k: 'NA', by: N, note: '没有任何设备的地址是 0x69，第 9 拍没人拉低，SDA 被上拉电阻拉高，就是 NACK。NACK 不用谁主动发，没人回应时它自然就是 NACK。' },
      { k: 'P', by: M, note: '主机发现 NACK，发 STOP 结束，HAL 返回 HAL_ERROR，Arduino 的 endTransmission() 返回 2。' },
    ],
  },
  dup: {
    name: '地址冲突', dev: [['MPU6050 甲', 0x68], ['MPU6050 乙', 0x68], ['OLED', 0x3c]],
    seq: [
      { k: 'S', by: M, note: '起始。总线上接了两个 MPU6050，AD0 都接地，地址都是 0x68。' },
      { k: 'B', by: M, v: (0x68 << 1), tag: '地址+写', note: '主机喊 0xD0。' },
      { k: 'A', by: S, note: '两个都觉得在叫自己，同时拉低 SDA。线与的结果还是低，主机看到一个 ACK，分不出是一个还是两个在回应。' },
      { k: 'B', by: M, v: 0x3b, tag: '寄存器号', note: '要读 0x3B（加速度 X 的高字节）。两个都收下了。' },
      { k: 'A', by: S, note: '两个都回 ACK。' },
      { k: 'Sr', by: M, note: '重复起始。' },
      { k: 'B', by: M, v: (0x68 << 1) | 1, tag: '地址+读', note: '喊 0xD1。' },
      { k: 'A', by: S, note: '两个都回 ACK。' },
      { k: 'B', by: S, v: 0x12 & 0x3c, tag: '数据', dup: [0x12, 0x3c], note: '两个同时往 SDA 上发：甲发 0x12，乙发 0x3C（举例）。开漏下谁发 0 线上就是 0，主机读到的是两者按位「与」= 0x10，哪个都不是。好在开漏只能拉低，不会短路烧坏。' },
      { k: 'NA', by: M, note: '主机 NACK。解决办法：把其中一个的 AD0 接 VCC 改成 0x69，或者分到另一条 I2C 总线，或者用 TCA9548A 这类 I2C 多路开关。' },
      { k: 'P', by: M, note: '停止。' },
    ],
  },
};

const W = { S: 46, Sr: 46, P: 46, A: 46, NA: 46, B: 104 };
const LBL = { S: 'S', Sr: 'Sr', P: 'P', A: 'ACK', NA: 'NACK' };

/** 每个设备在第 i 步时的状态 */
function devState(seq, i, addr, dupIdx) {
  let phase = 'idle'; // idle / listen / sel / ign
  let tgt = null;
  for (let j = 0; j <= i; j += 1) {
    const s = seq[j];
    if (s.k === 'S' || s.k === 'Sr') phase = 'listen';
    else if (s.k === 'P') phase = 'idle';
    else if (s.k === 'B' && phase === 'listen') { tgt = s.v >> 1; phase = tgt === addr ? 'sel' : 'ign'; }
  }
  const s = seq[i];
  if (phase === 'idle') return [C.mute, s.k === 'P' ? '看到 STOP，回到空闲' : '空闲'];
  if (phase === 'listen') return [C.ink2, s.k === 'Sr' ? '重新听地址' : '注意，听地址'];
  if (phase === 'ign') return [C.mute, s.k === 'B' && seq[i - 1] && (seq[i - 1].k === 'S' || seq[i - 1].k === 'Sr') ? `${hex(tgt)} 不是我，开始忽略` : '忽略，等 STOP / 新的 START'];
  // 被选中
  if (s.k === 'B' && seq[i - 1] && (seq[i - 1].k === 'S' || seq[i - 1].k === 'Sr')) return [C.acc, `${hex(tgt)} 是我！`];
  if (s.k === 'A') return [C.ctl, '拉低 SDA，回 ACK'];
  if (s.k === 'B' && s.by === S) return [C.ctl, `往 SDA 上发 ${hex(s.dup ? s.dup[dupIdx] : s.v)}`];
  if (s.k === 'B') return [C.acc, `收下 ${hex(s.v)}`];
  if (s.k === 'NA') return [C.ink2, '看到 NACK，松开 SDA'];
  return [C.acc, '被选中'];
}

export function I2cTxnFig() {
  const [scn, setScn] = useState('read');
  const [i, setI] = useState(0);
  const { seq, dev } = SCN[scn];
  const step = Math.min(i, seq.length - 1);
  const cur = seq[step];
  const total = seq.reduce((a, s) => a + W[s.k], 0);
  const x0 = (1000 - total) / 2;
  let x = x0;
  const blocks = seq.map((s, j) => { const b = { ...s, x, w: W[s.k], j }; x += W[s.k]; return b; });
  const byCol = (by) => (by === M ? C.acc : by === S ? C.ctl : C.mute);
  const byTxt = (by) => (by === M ? '主机' : by === S ? '从机' : '没人');
  const go = (n) => setI(Math.max(0, Math.min(seq.length - 1, n)));

  return (
    <Fig
      controls={<>
        <Seg label="场景" value={scn} onChange={(v) => { setScn(v); setI(0); }} options={Object.entries(SCN).map(([k, v]) => [k, v.name])} />
        <div className="seg" role="group" aria-label="步骤">
          <span className="seg-lbl">第 {step + 1} / {seq.length} 步</span>
          <button type="button" onClick={() => go(step - 1)} disabled={step === 0}>上一步</button>
          <button type="button" className="on" onClick={() => go(step + 1)} disabled={step === seq.length - 1}>下一步</button>
        </div>
      </>}
      caption={<><b style={{ color: byCol(cur.by) }}>SDA：{byTxt(cur.by)}控制。</b>{cur.note}</>}
    >
      <svg viewBox="0 0 1000 330">
        <T x={20} y={30} a="start" fs={12} w={700} c={C.ink2}>线上的顺序（点任意一段跳过去）</T>
        <T x={980} y={30} a="end" fs={11.5} c={C.ink2}>SCL 全程由主机打拍子</T>
        {blocks.map((b) => {
          const on = b.j === step, past = b.j < step;
          const col = byCol(b.by);
          return (
            <g key={b.j} onClick={() => setI(b.j)} style={{ cursor: 'pointer' }} opacity={past || on ? 1 : 0.45}>
              <rect x={b.x + 2} y={44} width={b.w - 4} height={58} rx="7" fill={on ? col : C.paper} stroke={col} strokeWidth={on ? 2.6 : 1.5} strokeDasharray={b.by === N ? '4 3' : undefined} />
              <T x={b.x + b.w / 2} y={b.k === 'B' ? 68 : 78} fs={b.k === 'B' ? 14 : 12} w={800} mono c={on ? '#fff' : C.ink}>{b.k === 'B' ? hex(b.v) : LBL[b.k]}</T>
              {b.k === 'B' && <T x={b.x + b.w / 2} y={88} fs={10.5} c={on ? '#fff' : C.ink2}>{b.tag}</T>}
              <rect x={b.x + 2} y={108} width={b.w - 4} height={6} rx="3" fill={col} opacity={b.by === N ? 0.35 : 0.9} />
            </g>
          );
        })}
        <g>
          <rect x={x0} y={128} width="12" height="12" rx="3" fill={C.acc} />
          <T x={x0 + 18} y={139} a="start" fs={11.5}>主机控制 SDA</T>
          <rect x={x0 + 130} y={128} width="12" height="12" rx="3" fill={C.ctl} />
          <T x={x0 + 148} y={139} a="start" fs={11.5}>从机控制 SDA</T>
          <rect x={x0 + 260} y={128} width="12" height="12" rx="3" fill="none" stroke={C.mute} strokeDasharray="3 2" />
          <T x={x0 + 278} y={139} a="start" fs={11.5}>没人拉，上拉电阻给高</T>
        </g>

        {/* 设备 */}
        <path d="M40 186 H960" stroke={C.ink} strokeWidth="2.4" />
        <T x={40} y={178} a="start" fs={11.5} w={700}>SDA / SCL</T>
        {dev.map(([name, addr], d) => {
          const cx = 180 + d * 320;
          const dupIdx = scn === 'dup' ? d : 0;
          const [col, txt] = devState(seq, step, addr, dupIdx);
          const active = col === C.acc || col === C.ctl;
          return (
            <g key={name}>
              <path d={`M${cx} 186 V214`} stroke={C.ink} strokeWidth="2" />
              <rect x={cx - 130} y={214} width="260" height="96" rx="12" fill={active ? C.paper : C.lo} stroke={active ? col : C.rule} strokeWidth={active ? 2.4 : 1.4} />
              <T x={cx} y={240} fs={14} w={800} c={C.ink}>{name}</T>
              <T x={cx} y={259} fs={11.5} mono c={C.ink2}>地址 {hex(addr)}</T>
              <T x={cx} y={290} fs={13} w={700} c={col}>{txt}</T>
            </g>
          );
        })}
      </svg>
    </Fig>
  );
}
