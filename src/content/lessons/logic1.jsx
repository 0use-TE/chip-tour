import React, { useState } from 'react';
import { C, Fig, Seg, Toggle, Range, T } from '../../lessons/kit.jsx';

/*
 * 数电基础（上）：位运算、补码和字节序、逻辑电平、逻辑门和低电平有效、时序图
 * 引用的具体数值：
 *   MPU6050 加速度量程 ±2g 时灵敏度 16384 LSB/g，数据高字节在前（MPU-6000/6050 寄存器手册）；
 *   STM32F103 IO：VOL ≤ 0.4V、VOH ≥ VDD − 0.4V（8mA 负载，数据手册 I/O 端口特性）；
 *   TTL / 74HCT 输入：VIL ≤ 0.8V、VIH ≥ 2.0V；74HC 输入门限约 0.3 / 0.7 × VCC；
 *   3.3V CMOS 输入门限取 0.3 / 0.7 × VDD 是示意值，具体芯片看数据手册 VIL / VIH。
 *   时序图里的 tSU、tH 取 5ns，是示意值。
 */

const hx = (v, n = 2) => `0x${(v >>> 0).toString(16).toUpperCase().padStart(n, '0')}`;
const bin = (v, n) => (v >>> 0).toString(2).padStart(n, '0');

/* ---------------- 1. 位运算 ---------------- */
const OPS = [['set', '置 1'], ['clr', '清 0'], ['tog', '翻转'], ['read', '读一位']];
function BitsFig() {
  const [v, setV] = useState(0x00a5);
  const [op, setOp] = useState('set');
  const [n, setN] = useState(9);
  const [eq, setEq] = useState(false);
  const m = 1 << n;
  const res = eq && op !== 'read' ? m : op === 'set' ? v | m : op === 'clr' ? v & ~m & 0xffff : op === 'tog' ? v ^ m : v;
  const maskRow = op === 'clr' ? ~m & 0xffff : m;
  const code = {
    set: eq ? `REG = (1 << ${n});` : `REG |= (1 << ${n});`,
    clr: eq ? `REG = (1 << ${n});` : `REG &= ~(1 << ${n});`,
    tog: eq ? `REG = (1 << ${n});` : `REG ^= (1 << ${n});`,
    read: `bit = (REG >> ${n}) & 1;   // = ${(v >> n) & 1}`,
  }[op];
  const lost = eq && op !== 'read' ? bin(v & ~m & 0xffff, 16).split('').filter((c) => c === '1').length : 0;
  const X = (i) => 160 + i * 50 + Math.floor(i / 4) * 12; // i = 0 是最高位
  const row = (y, val, label, sub, click, col) => (
    <g>
      <T x={20} y={y + 20} a="start" fs={13} w={800} c={C.ink}>{label}</T>
      <T x={20} y={y + 38} a="start" fs={11.5} mono c={C.ink2}>{sub}</T>
      {Array.from({ length: 16 }, (_, i) => {
        const b = 15 - i, on = (val >> b) & 1, hot = b === n;
        return (
          <g key={i} onClick={click ? () => setV(v ^ (1 << b)) : undefined} style={click ? { cursor: 'pointer' } : undefined}>
            <rect x={X(i)} y={y} width="44" height="44" rx="7" fill={on ? col : C.paper} stroke={hot ? C.bad : C.rule} strokeWidth={hot ? 2.6 : 1.3} />
            <T x={X(i) + 22} y={y + 28} fs={16} w={800} mono c={on ? '#fff' : C.mute}>{on}</T>
          </g>
        );
      })}
    </g>
  );
  const capTxt = {
    set: <>「或」上一个只有第 {n} 位是 1 的掩码：那一位变成 1，<b>其余位和 0 相或保持原样</b>。</>,
    clr: <>先把掩码取反（只有第 {n} 位是 0），再「与」上去：那一位变成 0，<b>其余位和 1 相与保持原样</b>。</>,
    tog: <>「异或」上掩码：和 1 异或会翻转，和 0 异或不变。</>,
    read: <>右移 {n} 位，把要看的那一位挪到最低位，再「与」1 把其他位去掉。</>,
  }[op];
  return (
    <Fig
      controls={<>
        <Seg label="操作" value={op} onChange={setOp} options={OPS} />
        <Range label="第几位 n" value={n} onChange={setN} min={0} max={15} />
        {op !== 'read' && <Toggle on={eq} onChange={setEq}>错写成 = 而不是 {op === 'set' ? '|=' : op === 'clr' ? '&=' : '^='}</Toggle>}
        {op !== 'read' && <button type="button" className="tgl" onClick={() => setV(res)}>把结果写回 REG</button>}
      </>}
      caption={eq && op !== 'read'
        ? <><span className="bad">直接赋值会把整个寄存器改掉</span>：第 {n} 位以外原来是 1 的 {lost} 位全被清成了 0。改 GPIO 的 ODR 时，就是把同一组其他引脚全关了。所以改一位要用 |=、&=、^=（读-改-写），或者用 STM32 的 BSRR 寄存器只改指定位。</>
        : <>{capTxt} 上面一行可以直接点着改。四位一组正好是一个十六进制数字，所以寄存器值都写成十六进制。</>}
    >
      <svg viewBox="0 0 1000 300">
        {Array.from({ length: 16 }, (_, i) => <T key={i} x={X(i) + 22} y={18} fs={11} mono c={15 - i === n ? C.bad : C.mute} w={15 - i === n ? 800 : 400}>{15 - i}</T>)}
        {[0, 1, 2, 3].map((g) => <T key={g} x={X(g * 4) + 97} y={290} fs={12} mono c={C.ink2}>{`${bin(res >> ((3 - g) * 4) & 15, 4)} = ${((res >> ((3 - g) * 4)) & 15).toString(16).toUpperCase()}`}</T>)}
        {row(28, v, 'REG', `${hx(v, 4)} = ${v}`, true, C.acc)}
        {row(112, op === 'read' ? m : eq ? m : maskRow, op === 'clr' && !eq ? '~(1<<n)' : '1 << n', hx(op === 'clr' && !eq ? maskRow : m, 4), false, C.ctl)}
        {row(196, op === 'read' ? (v >> n) & 1 : res, op === 'read' ? '结果' : '新的 REG', op === 'read' ? `= ${(v >> n) & 1}` : `${hx(res, 4)} = ${res}`, false, eq && op !== 'read' ? C.bad : C.ok)}
        <T x={980} y={104} a="end" fs={13} mono w={700} c={C.ink}>{code}</T>
      </svg>
    </Fig>
  );
}

/* ---------------- 2. 补码和字节序 ---------------- */
const PRESETS = [['p1', '平放 +1g', 0x40, 0x00], ['m1', '倒扣 −1g', 0xc0, 0x00], ['mh', '−0.5g', 0xe0, 0x00], ['m0', '−1（最小的负数步进）', 0xff, 0xff]];
function SignedFig() {
  const [hi, setHi] = useState(0xc0);
  const [lo, setLo] = useState(0x00);
  const [swap, setSwap] = useState(false);
  const [uns, setUns] = useState(false);
  const raw = swap ? (lo << 8) | hi : (hi << 8) | lo;
  const val = uns ? raw : raw >= 0x8000 ? raw - 0x10000 : raw;
  const g = val / 16384;
  const right = (hi << 8) | lo, rightVal = right >= 0x8000 ? right - 0x10000 : right;
  const ok = !swap && !uns;
  const Byte = ({ x, y, b, t, s }) => (
    <g>
      <T x={x + 4} y={y - 10} a="start" fs={12.5} w={700} c={C.ink}>{t}</T>
      <T x={x + 8 * 34} y={y - 10} a="end" fs={11.5} mono c={C.ink2}>{s}</T>
      {Array.from({ length: 8 }, (_, i) => {
        const on = (b >> (7 - i)) & 1;
        return (
          <g key={i}>
            <rect x={x + i * 34} y={y} width="30" height="34" rx="5" fill={on ? C.acc : C.paper} stroke={C.rule} />
            <T x={x + i * 34 + 15} y={y + 23} fs={13} w={700} mono c={on ? '#fff' : C.mute}>{on}</T>
          </g>
        );
      })}
    </g>
  );
  return (
    <Fig
      controls={<>
        <Seg label="例子" value={PRESETS.find((p) => p[2] === hi && p[3] === lo)?.[0]} onChange={(k) => { const p = PRESETS.find((q) => q[0] === k); setHi(p[2]); setLo(p[3]); }} options={PRESETS.map((p) => [p[0], p[1]])} />
        <Range label="高字节 0x3B" value={hi} onChange={setHi} min={0} max={255} fmt={(x) => hx(x)} />
        <Range label="低字节 0x3C" value={lo} onChange={setLo} min={0} max={255} fmt={(x) => hx(x)} />
        <Toggle on={swap} onChange={setSwap}>拼反了（低字节在前）</Toggle>
        <Toggle on={uns} onChange={setUns}>当成无符号数</Toggle>
      </>}
      caption={ok
        ? <>MPU6050 的加速度 X 存在 0x3B（高字节）和 0x3C（低字节）两个寄存器里，拼起来是 16 位<b>有符号数</b>。最高位是 1 就是负数，按补码算：{hx(right, 4)} = {rightVal}。量程 ±2g 时 16384 = 1g，所以是 {(rightVal / 16384).toFixed(3)}g。</>
        : <><span className="bad">读数错了：</span>{swap && <>高低字节拼反，{hx(right, 4)} 变成了 {hx(raw, 4)}。</>}{uns && <>按无符号数理解，负数会变成一个很大的正数（{hx(raw, 4)} 被当成 {raw}）。</>}正确结果应该是 {rightVal}，即 {(rightVal / 16384).toFixed(3)}g，现在算出来是 {g.toFixed(3)}g。</>}
    >
      <svg viewBox="0 0 1000 290">
        <Byte x={40} y={44} b={hi} t="寄存器 0x3B（高字节）" s={hx(hi)} />
        <Byte x={420} y={44} b={lo} t="寄存器 0x3C（低字节）" s={hx(lo)} />
        <path d="M176 84 V120 M556 84 V120" stroke={C.ink2} strokeWidth="1.5" strokeDasharray="4 3" />
        <T x={500} y={112} fs={12} c={C.ink2}>{swap ? '（低 << 8）| 高' : '（高 << 8）| 低'}</T>
        {Array.from({ length: 16 }, (_, i) => {
          const on = (raw >> (15 - i)) & 1, sign = i === 0 && !uns;
          return (
            <g key={i}>
              <rect x={100 + i * 40 + (i >= 8 ? 10 : 0)} y={130} width="36" height="40" rx="6" fill={on ? (sign ? C.ctl : C.acc) : C.paper} stroke={sign ? C.ctl : C.rule} strokeWidth={sign ? 2.4 : 1.2} />
              <T x={100 + i * 40 + (i >= 8 ? 10 : 0) + 18} y={157} fs={14} w={700} mono c={on ? '#fff' : C.mute}>{on}</T>
            </g>
          );
        })}
        {!uns && <T x={118} y={190} fs={11.5} w={700} c={C.ctl}>符号位</T>}
        <T x={60} y={156} a="middle" fs={12.5} w={700} c={C.ink}>16 位</T>
        <T x={790} y={156} a="start" fs={13} mono w={700}>{hx(raw, 4)}</T>
        <T x={100} y={236} a="start" fs={13} c={C.ink2}>{uns ? '按无符号数（uint16_t）：' : '按有符号数（int16_t）：'}</T>
        <T x={330} y={238} a="start" fs={22} w={800} mono c={ok ? C.ok : C.bad}>{val}</T>
        <T x={460} y={236} a="start" fs={13} c={C.ink2}>÷ 16384 =</T>
        <T x={560} y={238} a="start" fs={22} w={800} mono c={ok ? C.ok : C.bad}>{`${g.toFixed(3)} g`}</T>
        {!uns && raw >= 0x8000 && <T x={100} y={272} a="start" fs={11.5} mono c={C.ink2}>{`负数的补码：${-val} = ${hx(-val, 4)} → 按位取反 ${hx(~(-val) & 0xffff, 4)} → 加 1 = ${hx(raw, 4)}`}</T>}
      </svg>
    </Fig>
  );
}

/* ---------------- 3. 逻辑电平 ---------------- */
const DRV = { d33: { name: '3.3V 芯片输出', vdd: 3.3 }, d5: { name: '5V 芯片输出', vdd: 5 } };
const RCV = {
  r33: { name: '3.3V 芯片输入', vil: 0.99, vih: 2.31, max: 3.6, note: '0.3 / 0.7 × 3.3V（示意）' },
  rft: { name: '3.3V 芯片 FT 引脚', vil: 0.99, vih: 2.31, max: 5.5, note: '标了 FT 的引脚能承受 5V' },
  rhct: { name: '5V TTL / 74HCT', vil: 0.8, vih: 2.0, max: 5.5, note: 'TTL 门限 0.8V / 2.0V' },
  rhc: { name: '5V CMOS / 74HC', vil: 1.5, vih: 3.5, max: 5.5, note: '约 0.3 / 0.7 × 5V' },
};
function LevelsFig() {
  const [d, setD] = useState('d33');
  const [r, setR] = useState('rhc');
  const [bit, setBit] = useState(1);
  const D = DRV[d], R = RCV[r];
  const voh = D.vdd - 0.4, vol = 0.4;
  const v = bit ? voh : vol;
  const Y = (x) => 270 - x * 42; // 0~5.5V
  let verdict, bad = false;
  if (v > R.max) { verdict = `超过输入最大值 ${R.max}V，可能损坏`; bad = true; }
  else if (v >= R.vih) verdict = `读成 1，余量 ${(v - R.vih).toFixed(2)}V`;
  else if (v <= R.vil) verdict = `读成 0，余量 ${(R.vil - v).toFixed(2)}V`;
  else { verdict = '落在中间的不确定区，读成什么都有可能'; bad = true; }
  const ticks = [0, 1, 2, 3, 4, 5];
  return (
    <Fig
      controls={<>
        <Seg label="发送方" value={d} onChange={setD} options={Object.entries(DRV).map(([k, x]) => [k, x.name])} />
        <Seg label="接收方" value={r} onChange={setR} options={Object.entries(RCV).map(([k, x]) => [k, x.name])} />
        <Seg label="发送" value={bit} onChange={setBit} options={[[1, '1'], [0, '0']]} />
      </>}
      caption={bad
        ? <><span className="bad">{verdict}。</span>{v > R.max ? '5V 信号直接接 3.3V 芯片的普通引脚，电流会经保护二极管灌进芯片电源。换 FT 引脚、加电平转换，或者串电阻分压。' : '3.3V 输出的高电平够不到 5V CMOS 的 3.5V 门限。换 74HCT 这类 TTL 门限的芯片，或者用电平转换（比如开漏 + 5V 上拉）。'}</>
        : <>{verdict}。<b>能不能直接接，看两件事</b>：发送方的高电平 VOH 要高于接收方的 VIH，低电平 VOL 要低于 VIL；电压还不能超过接收方能承受的最大值。差出来的那点余量叫噪声容限，线上的干扰要小于它才不会读错。</>}
    >
      <svg viewBox="0 0 1000 300">
        {ticks.map((t) => (
          <g key={t}>
            <path d={`M40 ${Y(t)} H930`} stroke={C.rule} strokeWidth="1" strokeDasharray={t ? '3 4' : undefined} />
            <T x={36} y={Y(t) + 4} a="end" fs={11} mono>{t}V</T>
          </g>
        ))}
        {/* 发送方 */}
        <T x={240} y={22} fs={13} w={800} c={C.ink}>{D.name}</T>
        <rect x={160} y={Y(D.vdd)} width="160" height={Y(voh) - Y(D.vdd)} fill={C.ok} opacity="0.25" />
        <rect x={160} y={Y(vol)} width="160" height={Y(0) - Y(vol)} fill={C.ok} opacity="0.25" />
        <T x={150} y={Y(voh) + 4} a="end" fs={11} mono>{`VOH ≥ ${voh.toFixed(1)}V`}</T>
        <T x={150} y={Y(vol) + 4} a="end" fs={11} mono>{`VOL ≤ ${vol}V`}</T>
        <circle cx="240" cy={Y(v)} r="9" fill={C.acc} />
        <path d={`M249 ${Y(v)} H620`} stroke={C.acc} strokeWidth="2.4" strokeDasharray="6 4" />
        {/* 接收方 */}
        <T x={720} y={22} fs={13} w={800} c={C.ink}>{R.name}</T>
        <rect x={640} y={Y(Math.min(R.max, 5.5))} width="160" height={Y(R.vih) - Y(Math.min(R.max, 5.5))} fill={C.acc} opacity="0.22" />
        <rect x={640} y={Y(R.vih)} width="160" height={Y(R.vil) - Y(R.vih)} fill={C.bad} opacity="0.13" />
        <rect x={640} y={Y(R.vil)} width="160" height={Y(0) - Y(R.vil)} fill={C.ink2} opacity="0.16" />
        {R.max < 5.5 && <rect x={640} y={Y(5.5)} width="160" height={Y(R.max) - Y(5.5)} fill={C.bad} opacity="0.45" />}
        {R.max < 5.5 && <T x={720} y={Y(4.6)} fs={12} w={800} c="#fff">超过耐压</T>}
        <T x={720} y={(Y(R.vih) + Y(Math.min(R.max, 5.5))) / 2 + 4} fs={12} w={700} c={C.acc}>读成 1</T>
        <T x={720} y={(Y(R.vih) + Y(R.vil)) / 2 + 4} fs={12} w={700} c={C.bad}>不确定</T>
        <T x={720} y={(Y(R.vil) + Y(0)) / 2 + 4} fs={12} w={700} c={C.ink2}>读成 0</T>
        <T x={810} y={Y(R.vih) + 4} a="start" fs={11} mono>{`VIH ${R.vih}V`}</T>
        <T x={810} y={Y(R.vil) + 4} a="start" fs={11} mono>{`VIL ${R.vil}V`}</T>
        <T x={720} y={292} fs={11} c={C.mute}>{R.note}</T>
        <circle cx="720" cy={Y(v)} r="9" fill={bad ? C.bad : C.ok} stroke="#fff" strokeWidth="2" />
        <T x={480} y={Y(v) - 10} fs={12.5} w={800} c={bad ? C.bad : C.ok}>{verdict}</T>
      </svg>
    </Fig>
  );
}

/* ---------------- 4. 逻辑门和低电平有效 ---------------- */
const GATES = {
  and: { n: '与 AND', f: (a, b) => a & b, use: '两个都是 1 才是 1。开漏总线（I2C）就是「线与」：任何一个设备拉低，整根线就是 0。', c: '&' },
  or: { n: '或 OR', f: (a, b) => a | b, use: '有一个是 1 就是 1。代码里 |= 置位就是拿「或」来做的。', c: '|' },
  not: { n: '非 NOT', f: (a) => 1 - a, use: '输入取反。引脚输出级那对 PMOS + NMOS 就是一个反相器（非门）。', c: '!' },
  nand: { n: '与非 NAND', f: (a, b) => 1 - (a & b), use: '先与再取反。用 4 个 MOS 管就能做出来，而且只用它就能搭出所有其他门，芯片里大量用它。', c: '!(&)' },
  nor: { n: '或非 NOR', f: (a, b) => 1 - (a | b), use: '先或再取反。和 NAND 一样，只用它也能搭出所有其他门。', c: '!(|)' },
  xor: { n: '异或 XOR', f: (a, b) => a ^ b, use: '两个不一样才是 1。代码里 ^= 翻转一位、串口的奇偶校验，用的都是它。', c: '^' },
};
function GateShape({ g, x, y }) {
  const st = { fill: C.paper, stroke: C.ink, strokeWidth: 2.2 };
  const bub = g === 'nand' || g === 'nor' || g === 'not';
  let body;
  if (g === 'and' || g === 'nand') body = <path d={`M${x} ${y} H${x + 50} A40 40 0 0 1 ${x + 50} ${y + 80} H${x} Z`} {...st} />;
  else if (g === 'not') body = <path d={`M${x} ${y} L${x + 80} ${y + 40} L${x} ${y + 80} Z`} {...st} />;
  else body = (
    <>
      {g === 'xor' && <path d={`M${x - 12} ${y} Q${x + 12} ${y + 40} ${x - 12} ${y + 80}`} fill="none" stroke={C.ink} strokeWidth="2.2" />}
      <path d={`M${x} ${y} Q${x + 24} ${y + 40} ${x} ${y + 80} Q${x + 70} ${y + 80} ${x + 92} ${y + 40} Q${x + 70} ${y} ${x} ${y} Z`} {...st} />
    </>
  );
  return (
    <g>
      {body}
      {bub && <circle cx={x + (g === 'not' ? 87 : 97)} cy={y + 40} r="7" fill={C.paper} stroke={C.ink} strokeWidth="2.2" />}
    </g>
  );
}
function GatesView() {
  const [g, setG] = useState('and');
  const [a, setA] = useState(1);
  const [b, setB] = useState(0);
  const G = GATES[g], one = g === 'not';
  const q = one ? G.f(a) : G.f(a, b);
  const wc = (v) => (v ? C.acc : C.ink2);
  const rows = one ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]];
  return (
    <Fig
      controls={<>
        <Seg label="门" value={g} onChange={setG} options={Object.entries(GATES).map(([k, x]) => [k, x.n])} />
        <Toggle on={!!a} onChange={(v) => setA(v ? 1 : 0)}>A = {a}</Toggle>
        {!one && <Toggle on={!!b} onChange={(v) => setB(v ? 1 : 0)}>B = {b}</Toggle>}
      </>}
      caption={<><b>{G.n}：</b>{G.use}</>}
    >
      <svg viewBox="0 0 1000 260">
        <path d={`M80 ${one ? 130 : 105} H300`} stroke={wc(a)} strokeWidth="3" />
        <T x={70} y={(one ? 130 : 105) + 5} a="end" fs={15} w={800} c={wc(a)}>A={a}</T>
        {!one && <path d="M80 155 H300" stroke={wc(b)} strokeWidth="3" />}
        {!one && <T x={70} y={160} a="end" fs={15} w={800} c={wc(b)}>B={b}</T>}
        <GateShape g={g} x={300} y={90} />
        <path d={`M${g === 'not' ? 394 : g === 'nand' || g === 'nor' ? 404 : 392} 130 H520`} stroke={wc(q)} strokeWidth="3" />
        <T x={530} y={136} a="start" fs={18} w={800} c={wc(q)}>Q={q}</T>
        <T x={340} y={220} fs={12} c={C.ink2}>{G.n}</T>
        {/* 真值表 */}
        <T x={800} y={40} fs={12.5} w={700} c={C.ink2}>真值表</T>
        {(one ? ['A', 'Q'] : ['A', 'B', 'Q']).map((h, i) => <T key={h} x={720 + i * 70 + (one ? 35 : 0)} y={70} fs={13} w={800} c={C.ink}>{h}</T>)}
        {rows.map((rw, k) => {
          const qq = one ? G.f(rw[0]) : G.f(rw[0], rw[1]);
          const hot = one ? rw[0] === a : rw[0] === a && rw[1] === b;
          return (
            <g key={k}>
              <rect x={690} y={82 + k * 36} width={one ? 200 : 210} height="32" rx="6" fill={hot ? C.acc : 'none'} opacity={hot ? 0.18 : 1} />
              {[...rw, qq].map((x, i) => <T key={i} x={720 + i * 70 + (one ? 35 : 0)} y={104 + k * 36} fs={15} mono w={i === rw.length ? 800 : 500} c={C.ink}>{x}</T>)}
            </g>
          );
        })}
      </svg>
    </Fig>
  );
}

const PINS = [
  { k: 'cs', chip: 'W25Q64 Flash', pin: 'CS', on: '被选中，开始听 SPI 上的命令', off: '没被选中，不理 SPI 上的数据，SPI 引脚松手' },
  { k: 'hold', chip: 'W25Q64 Flash', pin: 'HOLD', on: '暂停：SPI 通信冻结在当前位置', off: '正常工作' },
  { k: 'rst', chip: 'STM32', pin: 'NRST', on: '芯片一直处于复位状态，程序不跑', off: '正常运行' },
];
function ActiveLowView() {
  const [lv, setLv] = useState({ cs: 1, hold: 1, rst: 1 });
  return (
    <Fig
      controls={<>{PINS.map((p) => <Toggle key={p.k} on={!lv[p.k]} onChange={(v) => setLv({ ...lv, [p.k]: v ? 0 : 1 })}>{p.pin} 拉低</Toggle>)}</>}
      caption={<>名字上带横线、斜杠、# 或前缀 n 的引脚是<b>低电平有效</b>：拉到 0 时功能才生效。同一个 CS 在不同手册里会写成 <span className="svg-mono">CS̅</span>、/CS、CS#、nCS。平时用上拉电阻把它们固定在高电平，免得悬空时误触发。</>}
    >
      <svg viewBox="0 0 1000 250">
        {PINS.map((p, i) => {
          const y = 30 + i * 72, act = !lv[p.k];
          return (
            <g key={p.k}>
              <T x={40} y={y + 30} a="start" fs={12.5} c={C.ink2}>{p.chip}</T>
              <rect x={200} y={y + 6} width="150" height="44" rx="8" fill={C.paper} stroke={act ? C.acc : C.rule} strokeWidth={act ? 2.4 : 1.4} />
              <T x={275} y={y + 34} fs={16} w={800} mono c={C.ink}>{p.pin}</T>
              <path d={`M${275 - p.pin.length * 5.2} ${y + 15} h${p.pin.length * 10.4}`} stroke={C.ink} strokeWidth="1.6" />
              <path d={`M350 ${y + 28} H420`} stroke={C.ink} strokeWidth="2" />
              <rect x={420} y={y + 12} width="70" height="32" rx="6" fill={act ? C.ink : C.acc} />
              <T x={455} y={y + 33} fs={13} w={800} c="#fff">{act ? '0V' : '3.3V'}</T>
              <T x={520} y={y + 33} a="start" fs={13.5} w={act ? 800 : 500} c={act ? C.acc : C.ink2}>{act ? p.on : p.off}</T>
            </g>
          );
        })}
      </svg>
    </Fig>
  );
}
function GatesFig() {
  const [v, setV] = useState('gate');
  return (
    <div>
      <div className="clk-switch"><Seg label="看" value={v} onChange={setV} options={[['gate', '逻辑门'], ['low', '低电平有效']]} /></div>
      {v === 'gate' ? <GatesView /> : <ActiveLowView />}
    </div>
  );
}

/* ---------------- 5. 时序图 ---------------- */
const TSU = 5, TH = 5;
function TimingFig() {
  const [f, setF] = useState(10);
  const [dly, setDly] = useState(12);
  const P = 1000 / f; // ns
  const margin = P / 2 - TSU - dly;
  const ok = margin >= 0;
  const W = 820, X0 = 130, span = 3 * P, sx = (t) => X0 + (t / span) * W;
  const yC1 = 50, yC0 = 90, yD1 = 150, yD0 = 190;
  let clk = `M${X0} ${yC0}`;
  for (let k = 0; k < 3; k += 1) clk += ` H${sx(k * P + P / 2)} V${yC1} H${sx((k + 1) * P)} V${yC0}`;
  const bits = [1, 0, 1];
  const tr = (k) => sx(k * P + Math.min(dly, P * 0.9));
  return (
    <Fig
      controls={<>
        <Range label="时钟频率" value={f} onChange={setF} min={2} max={50} fmt={(x) => `${x}MHz`} />
        <Range label="对方的输出延迟" value={dly} onChange={setDly} min={0} max={40} fmt={(x) => `${x}ns`} />
      </>}
      caption={ok
        ? <>数据在时钟下降沿之后 {dly}ns 才变好，离上升沿还有 {(P / 2 - dly).toFixed(1)}ns，满足建立时间 tSU = {TSU}ns，<b>余量 {margin.toFixed(1)}ns</b>。读时序图就是找这几样：在哪个边沿采样、数据什么时候变、手册要求提前多久（tSU）和保持多久（tH）。</>
        : <><span className="bad">违反建立时间：</span>数据变化离采样边沿太近（差 {(-margin).toFixed(1)}ns），接收方可能读到旧值，也可能读到新值。频率越高，半个周期越短（{f}MHz 时只有 {(P / 2).toFixed(1)}ns），留给数据准备的时间就越少，这就是 SPI 跑不上去、长线要降速的原因。</>}
    >
      <svg viewBox="0 0 1000 280">
        <T x={40} y={78} a="start" fs={13} w={800} c={C.ink}>CLK</T>
        <T x={40} y={176} a="start" fs={13} w={800} c={C.ink}>DATA</T>
        {[0, 1, 2].map((k) => {
          const e = sx(k * P + P / 2);
          return (
            <g key={k}>
              <rect x={sx(k * P + P / 2 - TSU)} y={36} width={sx(TSU) - X0} height="172" fill={C.ctl} opacity="0.18" />
              <rect x={e} y={36} width={sx(TH) - X0} height="172" fill={C.bad} opacity="0.13" />
              <path d={`M${e} 30 V214`} stroke={C.ctl} strokeWidth="1.2" strokeDasharray="3 3" />
              <path d={`M${e} ${yC0 - 12} l-5 8 h10 z`} fill={C.ctl} />
              <T x={e} y={228} fs={11} c={C.ctl} w={700}>采样</T>
            </g>
          );
        })}
        <path d={clk} fill="none" stroke={C.ink} strokeWidth="2.4" />
        {/* 数据：用"总线画法"，交叉表示变化 */}
        {bits.map((b, k) => {
          const a = tr(k) + 6, z = Math.min(tr(k + 1) - 6, X0 + W);
          return (
            <g key={k}>
              <path d={`M${a} ${yD1} H${z} M${a} ${yD0} H${z}`} stroke={C.acc} strokeWidth="2.4" />
              <T x={(a + z) / 2} y={176} fs={13} mono w={800} c={C.acc}>{`D${k}=${b}`}</T>
            </g>
          );
        })}
        {[0, 1, 2].map((k) => <path key={k} d={`M${tr(k) - 6} ${yD1} L${tr(k) + 6} ${yD0} M${tr(k) - 6} ${yD0} L${tr(k) + 6} ${yD1}`} stroke={C.acc} strokeWidth="2.4" />)}
        <path d={`M${X0} ${yD1} H${tr(0) - 6} M${X0} ${yD0} H${tr(0) - 6}`} stroke={C.mute} strokeWidth="2" />
        {/* 尺寸标注 */}
        <path d={`M${sx(0)} 250 H${sx(dly)}`} stroke={C.ink2} strokeWidth="1.4" markerEnd="url(#tm-a)" markerStart="url(#tm-a)" />
        <T x={(sx(0) + sx(dly)) / 2} y={268} fs={11} mono>{`延迟 ${dly}ns`}</T>
        <defs><marker id="tm-a" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill={C.ink2} /></marker></defs>
        <rect x={720} y={240} width="14" height="12" fill={C.ctl} opacity="0.35" />
        <T x={740} y={251} a="start" fs={11}>{`tSU ${TSU}ns`}</T>
        <rect x={820} y={240} width="14" height="12" fill={C.bad} opacity="0.3" />
        <T x={840} y={251} a="start" fs={11}>{`tH ${TH}ns`}</T>
        {!ok && <T x={sx(P / 2)} y={24} fs={13} w={800} c={C.bad}>数据还没稳定就采样了</T>}
      </svg>
    </Fig>
  );
}

const K = '数电基础';
export default {
  '/logic/bits': {
    no: '位运算', kicker: K, title: '二进制、十六进制和位运算：怎么只改寄存器的一位', Fig: BitsFig,
    one: '寄存器就是一排存 0/1 的格子，每一位管一件事。写嵌入式代码，大部分时间是在「只改其中一位，别碰其他位」。这要靠二进制看位、十六进制写值、位运算去改。',
    points: [
      { t: '二进制和十六进制', d: '二进制每一位就是一个格子。四位一组正好是一个十六进制数字（0~F），所以 16 位寄存器写成 4 个十六进制数字，比 16 个 0/1 好读得多：0x00A5 = 0000 0000 1010 0101。' },
      { t: '掩码：1 << n', d: '把 1 左移 n 位，得到一个只有第 n 位是 1 的数，叫掩码。后面的操作都靠它挑出要改的那一位。' },
      { t: '置 1、清 0、翻转', d: 'REG |= (1<<n) 置 1；REG &= ~(1<<n) 清 0；REG ^= (1<<n) 翻转。原理分别是：任何数或 0 不变、与 1 不变、异或 0 不变，所以只有掩码里是 1 的那一位被改动。' },
      { t: '读一位、读一段', d: '(REG >> n) & 1 读第 n 位。读连续几位（比如一个 2 位的模式字段）：(REG >> n) & 0x3。改一段则先清再或：REG = (REG & ~(0x3 << n)) | (值 << n)。' },
      { t: '和硬件的关系', d: 'STM32F103 上 GPIOA->ODR |= (1 << 5) 就是让 PA5 输出高。HAL 的 HAL_GPIO_WritePin 底层用 BSRR 寄存器：写 1 的位被置位或清零，写 0 的位不受影响，一条写操作就完成，不会和中断里改同一个寄存器冲突。' },
    ],
    pits: [
      { bad: 'GPIOA->ODR = (1 << 5); 想点亮 PA5', good: '这样 PA0~PA15 里其他引脚全被清 0 了。用 |=，或者写 BSRR' },
      { bad: '清零写成 REG &= (1 << n)', good: '少了取反，结果是把第 n 位以外全清了。清零是 &= ~(1 << n)' },
      { bad: '1 << 31 在有的编译器上报警告或结果不对', good: '1 是有符号 int，移到符号位是未定义行为。写成 1U << 31' },
      { bad: '主程序和中断里都对同一个寄存器做 |=', good: '读-改-写不是一步完成的，中间被中断打断会丢修改。用 BSRR 这种只写不读的寄存器，或者临时关中断' },
    ],
    ai: '这是我读到的一段寄存器代码：[贴代码]。\n请逐行解释每个位运算在改寄存器的哪几位、改成了什么，并画出改之前和改之后的二进制。\n如果有会误改其他位的写法，请指出来并给出正确写法。',
    quiz: [
      { q: '0x3C 的二进制是？', a: ['0011 1100', '0011 1010', '1100 0011', '0010 1100'], ok: 0, why: '3 = 0011，C = 1100。' },
      { q: '只把第 3 位清 0，不动其他位，应该写？', a: ['REG = 0 << 3;', 'REG &= (1 << 3);', 'REG &= ~(1 << 3);', 'REG |= ~(1 << 3);'], ok: 2, why: '~(1<<3) 只有第 3 位是 0，与上去只清那一位。' },
      { q: 'REG = 0x00A5，执行 REG ^= (1 << 0) 之后是？', a: ['0x00A5', '0x00A4', '0x00A6', '0x0001'], ok: 1, why: '最低位原来是 1，异或 1 翻转成 0。' },
    ],
  },
  '/logic/signed': {
    no: '补码', kicker: K, title: '补码和字节序：传感器读数为什么会离谱', Fig: SignedFig,
    one: '传感器的数据常常是 16 位有符号数，还要分高、低两个字节读回来再拼。拼反了，或者把有符号数当成无符号数，读数就会离谱。这是传感器「明明通信正常、数却不对」的头号原因。',
    points: [
      { t: '补码：负数怎么存', d: '16 位有符号数里，最高位是符号位，1 表示负数。负数按补码存：先把绝对值按位取反，再加 1。例如 −16384：16384 = 0x4000，取反 0xBFFF，加 1 = 0xC000。' },
      { t: '为什么用补码', d: '用补码以后，加减法不用区分正负，电路直接按二进制加就对了。−1 + 1 = 0xFFFF + 0x0001 = 0x10000，溢出的最高位丢掉，正好是 0。' },
      { t: '范围', d: 'int16_t 范围是 −32768 ~ 32767，uint16_t 是 0 ~ 65535。同样的 0xC000，按 int16_t 是 −16384，按 uint16_t 是 49152。' },
      { t: '字节序：谁在前', d: '一个 16 位数要分两个字节传。高字节在前叫大端（MPU6050 就是：0x3B 高字节、0x3C 低字节），低字节在前叫小端（STM32、ESP32 内存里的存法）。拼的时候按手册来：(int16_t)((hi << 8) | lo)。' },
      { t: '换算成物理量', d: '拼出来的是原始读数，还要除以灵敏度。MPU6050 加速度量程 ±2g 时 16384 = 1g，量程换成 ±4g 就是 8192 = 1g，换量程要同时改灵敏度。' },
    ],
    pits: [
      { bad: 'uint16_t raw = (hi << 8) | lo; 倒扣时读出 3g', good: '负数被当成了大正数。用 int16_t 接收，或者强制转换 (int16_t)' },
      { bad: '直接用 memcpy 把两个字节拷进 int16_t', good: 'STM32/ESP32 是小端，内存里低字节在前；传感器发来的是高字节在前，直接拷会拼反。用移位拼' },
      { bad: '温度传感器读数正常，零下时突然变成几千度', good: '同样是有符号数被当成无符号数，零上时符号位是 0 所以看不出来' },
      { bad: '改了量程，读数变成原来的一半', good: '灵敏度要跟着量程改：±2g 是 16384 LSB/g，±4g 是 8192 LSB/g' },
    ],
    ai: '我用[ESP32]读[MPU6050]的加速度，代码是：[贴代码]。\n静止平放时 Z 轴读数是[XXX]。请检查我拼字节的顺序、数据类型（有符号/无符号）和灵敏度换算是否正确，\n对照寄存器手册说明每一步，并告诉我平放时理论上应该读到多少。',
    quiz: [
      { q: '16 位有符号数 0xFFFF 是多少？', a: ['65535', '−1', '−32768', '0'], ok: 1, why: '最高位是 1，是负数。取反加 1 得 1，所以是 −1。' },
      { q: 'MPU6050 的 0x3B = 0x40、0x3C = 0x00，±2g 量程下是多少 g？', a: ['+1g', '−1g', '+0.004g', '+4g'], ok: 0, why: '拼起来 0x4000 = 16384，除以 16384 = 1g。' },
      { q: '同样两个字节，如果拼反了（低字节在前）会得到？', a: ['0x4000', '0x0040，约 0.004g', '−1g', '一样'], ok: 1, why: '0x00 << 8 | 0x40 = 0x0040 = 64。' },
    ],
  },
  '/logic/levels': {
    no: '逻辑电平', kicker: K, title: '逻辑电平：3.3V 和 5V 能不能直接接', Fig: LevelsFig,
    one: '芯片之间传的 1 和 0，其实是电压。发送方保证输出的电压在某个范围内，接收方规定多高算 1、多低算 0。两边的范围对得上，才能直接接。',
    points: [
      { t: '四个参数', d: 'VOH：输出高电平至少多高；VOL：输出低电平最多多低；VIH：输入至少多高才算 1；VIL：输入最多多低才算 0。都在数据手册的电气特性表里。' },
      { t: '中间是不确定区', d: 'VIL 和 VIH 之间，芯片不保证读成什么，可能是 0、可能是 1，还可能来回跳。信号要尽快穿过这段，慢慢爬升的信号要用施密特触发器整形。' },
      { t: '噪声容限', d: 'VOH − VIH 和 VIL − VOL 就是能容忍多大的干扰。余量越大越抗干扰，长线、电机旁边的信号尤其要看这个。' },
      { t: '3.3V 驱动 5V', d: '3.3V 的高电平够得着 TTL / 74HCT 的 2.0V 门限，可以直接接；够不着 74HC 这类 5V CMOS 的 3.5V 门限，要换 HCT 型号或加电平转换。' },
      { t: '5V 驱动 3.3V', d: '主要问题是耐压。普通引脚输入超过 VDD + 0.3V 左右，电流会通过保护二极管灌进去。STM32 标了 FT 的引脚可以承受 5V；ESP32 的引脚都不能直接接 5V。' },
    ],
    pits: [
      { bad: '5V 模块的 TX 直接接 ESP32 的 RX', good: 'ESP32 引脚不耐 5V。用电阻分压（比如 1k + 2k）或电平转换模块' },
      { bad: '3.3V 单片机驱动 5V 的 74HC595，偶尔乱码', good: '3.3V 卡在 74HC 的不确定区附近。换 74HCT595，或者给 595 也用 3.3V 供电' },
      { bad: '以为所有 STM32 引脚都耐 5V', good: '只有数据手册引脚表里标 FT 的才行，ADC 引脚当模拟输入用时都不耐 5V' },
    ],
    ai: '我要把[3.3V 的 STM32F103]和[一个 5V 供电的模块，型号 XXX]用[UART]连起来。\n请帮我查两边的 VOH、VOL、VIH、VIL 和输入最大电压，判断每个方向能不能直接接；\n不能的话给出最简单的电平转换方案。不确定的参数请说明需要查数据手册哪一页。',
    quiz: [
      { q: '接收方 VIH = 2.0V，发送方 VOH = 2.9V，高电平的噪声容限是？', a: ['2.0V', '0.9V', '2.9V', '4.9V'], ok: 1, why: '2.9 − 2.0 = 0.9V。' },
      { q: '3.3V 单片机直接驱动 5V 供电的 74HC 芯片，主要问题是？', a: ['会烧坏单片机', '高电平可能够不到 74HC 的 VIH', '低电平太高', '没有问题'], ok: 1, why: '74HC 在 5V 时 VIH 约 3.5V，3.3V 输出够不到。' },
    ],
  },
  '/logic/gates': {
    no: '逻辑门', kicker: K, title: '逻辑门和低电平有效', Fig: GatesFig,
    one: '与、或、非、异或，是所有数字电路的积木。它们在嵌入式里随处可见：位运算用的就是它们，I2C 总线是一个「线与」，引脚输出级是一个「非门」。另外，手册里大量引脚是低电平有效，拉到 0 才起作用。',
    points: [
      { t: '四种基本门', d: '与：都是 1 才是 1；或：有 1 就是 1；非：取反；异或：不一样才是 1。C 语言的 & | ~ ^ 就是按位做这几种运算。' },
      { t: '门是 MOS 管搭的', d: '一个非门就是一个 PMOS 加一个 NMOS（就是引脚输出级那个结构）。与非门用 4 个 MOS 管。芯片里成千上万个门，都是这样搭出来的。' },
      { t: '线与', d: '多个开漏输出接在一根线上加上拉：任何一个拉低就是 0，全部松手才是 1，相当于一个与门。I2C、几个芯片共用的中断线都是这样。' },
      { t: '低电平有效', d: '名字带横线、/、# 或 n 的引脚（CS̅、/RESET、CS#、nCS）拉低才生效。好处是平时用上拉电阻固定在高电平，线断了、芯片没上电时也不会误触发。' },
      { t: '常见的低电平有效引脚', d: 'SPI 片选 CS：拉低选中；复位 NRST / EN：拉低复位；Flash 的 WP（写保护）、HOLD；很多芯片的中断输出 INT 也是拉低表示有事。' },
    ],
    pits: [
      { bad: 'SPI 设备的 CS 引脚悬空，偶尔被误选中', good: 'CS 低电平有效，要加上拉电阻（10k 左右）把它固定在高电平' },
      { bad: '把 nRESET 当成「高电平复位」，结果芯片一直不跑', good: '名字带 n 或横线就是低电平有效，平时要保持高电平' },
      { bad: '异或 ^ 和乘方搞混', good: 'C 语言里 ^ 是按位异或，没有乘方运算符，乘方用 pow()' },
    ],
    ai: '这是[某芯片]的引脚说明：[贴引脚表]。\n请帮我找出所有低电平有效的引脚，说明每个引脚拉低时芯片会怎样、平时应该接上拉还是下拉、\n上电时会不会因为引脚悬空而误动作。',
    quiz: [
      { q: 'I2C 总线上多个设备的 SDA 接在一起，在逻辑上相当于？', a: ['或门', '与门（线与）', '异或门', '非门'], ok: 1, why: '任何一个拉低就是 0，全松手才是 1。' },
      { q: '引脚名是 CS#，要选中这个设备应该？', a: ['拉高', '拉低', '悬空', '接 5V'], ok: 1, why: '# 表示低电平有效。' },
    ],
  },
  '/logic/timing': {
    no: '时序图', kicker: K, title: '怎么读时序图：建立时间和保持时间', Fig: TimingFig,
    one: '数据手册里一大块内容是波形图：时钟在哪个边沿采样、数据什么时候变、要提前多久准备好。看懂时序图，SPI 的四种模式、为什么频率上不去、为什么长线要降速，就都能自己分析了。',
    points: [
      { t: '先找采样边沿', d: '时序图里通常有一根时钟线，先看数据在上升沿还是下降沿被读取。SPI 的 CPOL、CPHA 就是在规定这个。' },
      { t: '图上的画法', d: '两条平行线中间写着 D0、D1 表示「这段时间里是某个值」；两条线交叉成 X 表示数据在这里变化；中间一条线表示高阻（没人驱动）；阴影或斜线表示不关心。' },
      { t: '建立时间 tSU', d: '采样边沿到来之前，数据必须已经稳定至少 tSU。就像拍照前要先站好。' },
      { t: '保持时间 tH', d: '采样边沿之后，数据还要再保持至少 tH 才能变。拍完照不能马上动。' },
      { t: '和频率的关系', d: '频率越高，一个周期越短，留给「对方输出延迟 + 走线延迟 + 建立时间」的时间就越少。时钟树那课说的「每一拍要处理完」，在芯片之间就是这个问题。' },
      { t: '手册里的表', d: '时序图旁边一般有张表，列出每个箭头的最小值、最大值。设计时要拿最坏情况算：对方的最大输出延迟 + 走线延迟 + 你的 tSU ≤ 半个周期（或一个周期，看采样方式）。' },
    ],
    pits: [
      { bad: 'SPI 屏幕短线能跑 40MHz，换成杜邦线就花屏', good: '长线增加了延迟和振铃，数据来不及在采样边沿前稳定。降低 SPI 频率' },
      { bad: 'SPI 读回来的数据整体错一位', good: '多半是 CPOL / CPHA 设错了，主从在不同的边沿采样。按从机手册的时序图设置模式' },
      { bad: '只看了时序图，没看旁边的参数表', good: '图只说明关系，具体能跑多快要看表里 tSU、tH、tCO 等的数值' },
    ],
    ai: '这是[某芯片]数据手册里的[SPI 时序图和参数表]：[贴图或参数]。\n请帮我说明：1）它在哪个边沿采样、对应 SPI 哪种模式；2）每个时间参数的含义；\n3）按最坏情况算，我用[STM32F103 SPI1]最高能跑多快。',
    quiz: [
      { q: '建立时间 tSU 指的是？', a: ['采样边沿之后数据要保持的时间', '采样边沿之前数据要稳定的时间', '时钟周期', '芯片上电时间'], ok: 1, why: '数据要在边沿到来前提前准备好。' },
      { q: '时序图里数据线画成 X 形交叉，表示？', a: ['出错', '数据在这里变化', '高阻', '时钟边沿'], ok: 1, why: '交叉表示从一个值变到下一个值。' },
      { q: 'SPI 频率提高后开始出错，最可能的原因？', a: ['电压太高', '半个周期太短，数据来不及在采样前稳定', '数据太多', '芯片坏了'], ok: 1, why: '频率越高，留给建立时间的余量越少。' },
    ],
  },
};
