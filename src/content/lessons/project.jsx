import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRightOutlined } from '@ant-design/icons';
import { C, Fig, Seg, T } from '../../lessons/kit.jsx';

/**
 * 项目案例：一张框图 + 一步一步走。每一步高亮相关的方块，列出要做的事和相关课程。
 */
function makeProjectFig(P) {
  return function ProjectFig() {
    const [k, setK] = useState(0);
    const nav = useNavigate();
    const st = P.steps[k];
    const hl = (id) => st.hl === 'all' || st.hl.includes(id);
    return (
      <Fig
        controls={<>
          <Seg label="步骤" value={k} onChange={setK} options={P.steps.map((s, i) => [i, `${i + 1} ${s.t}`])} />
        </>}
        caption={<><b>第 {k + 1} 步 · {st.t}</b>：{st.sum}</>}
      >
        <svg viewBox={`0 0 1000 ${P.h}`}>
          {P.wires.map(([a, b, d, lbl]) => {
            const on = hl(a) && hl(b);
            return (
              <g key={`${a}-${b}`}>
                <path d={d} fill="none" stroke={on ? C.acc : C.rule} strokeWidth={on ? 2.6 : 1.6} />
                {lbl && <T x={lbl[0]} y={lbl[1]} fs={10.5} c={on ? C.acc : C.mute}>{lbl[2]}</T>}
              </g>
            );
          })}
          {P.blocks.map((b) => {
            const on = hl(b.id);
            return (
              <g key={b.id} opacity={on ? 1 : 0.38} style={{ transition: 'opacity .25s' }}>
                <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="10" fill={b.dark ? C.dark : C.paper} stroke={on ? C.acc : C.rule} strokeWidth={on ? 2.2 : 1.2} />
                <T x={b.x + b.w / 2} y={b.y + b.h / 2 + (b.sub ? -3 : 5)} c={b.dark ? '#fff' : C.ink} w={700} fs={13}>{b.label}</T>
                {b.sub && <T x={b.x + b.w / 2} y={b.y + b.h / 2 + 14} c={b.dark ? '#d9cfbb' : C.mute} fs={10.5}>{b.sub}</T>}
              </g>
            );
          })}
        </svg>
        <div className="pj-panel">
          <div className="pj-rows">
            {st.rows.map(([a, b]) => <div key={a} className="pj-row"><b>{a}</b><span>{b}</span></div>)}
          </div>
          {st.links && (
            <div className="pj-links">
              <span>相关课程</span>
              {st.links.map(([to, t]) => <button key={to} type="button" className="pill small" onClick={() => nav(to)}>{t} <ArrowRightOutlined /></button>)}
            </div>
          )}
        </div>
        {P.bom && <Bom P={P} />}
      </Fig>
    );
  };
}

/* 物料清单：表格 + 下载 CSV（Excel 能直接打开） */
function Bom({ P }) {
  const [open, setOpen] = useState(false);
  const download = () => {
    const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
    const csv = [['类别', '型号 / 规格', '数量', '说明'], ...P.bom].map((r) => r.map(esc).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = `${P.file}-BOM.csv`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <div className="pj-bom">
      <div className="pj-bom-bar">
        <b>物料清单（BOM）</b><span>{P.bom.length} 项，按上面的选型整理</span>
        <button type="button" className="pill small" onClick={() => setOpen(!open)}>{open ? '收起' : '展开看看'}</button>
        <button type="button" className="pill small dark" onClick={download}>下载 CSV</button>
      </div>
      {open && (
        <div className="bk-wrap">
          <table className="bk-table pj-bom-table">
            <thead><tr><th>类别</th><th>型号 / 规格</th><th>数量</th><th>说明</th></tr></thead>
            <tbody>{P.bom.map((r) => <tr key={r[0] + r[1]}>{r.map((c, i) => <td key={i} className={i === 1 ? 'mono' : ''}>{c}</td>)}</tr>)}</tbody>
          </table>
          <p className="pj-bom-note">这是参考清单：芯片外围的电感、电容、电阻按各自数据手册的典型应用取，课程里对应芯片的卡片有写；下单前请按实际板子再核一遍。</p>
        </div>
      )}
    </div>
  );
}

/* =========================================================
 * 项目 1：24V RS485 温湿度采集器
 * ========================================================= */
const NODE = {
  h: 300,
  file: 'RS485温湿度采集器',
  bom: [
    ['主控', 'STM32F103C8T6（LQFP-48）', 1, '两个以上串口，SWD 下载'],
    ['主控', '8MHz 晶振 + 2 个负载电容', 1, '负载电容按晶振手册的 CL 算'],
    ['主控', '0.1µF 去耦电容', '每个电源脚 1 个', '贴着电源脚放'],
    ['主控', 'NRST：上拉电阻 + 0.1µF；BOOT0 下拉电阻', 1, '最小系统'],
    ['传感器', 'AHT20', 1, 'I2C，地址 0x38，2.0~5.5V'],
    ['传感器', '4.7kΩ 电阻', 2, 'I2C 上拉（SDA、SCL 各一个）'],
    ['通信', 'SP3485 或 MAX3485（3.3V 供电）', 1, 'RE、DE 并在一起接一个 GPIO'],
    ['通信', '120Ω 电阻 + 2P 排针 + 跳线帽', 1, '终端电阻，只在总线最末端插上'],
    ['通信', '485 端口保护管', 1, '按 485 口保护器件手册选'],
    ['电源', 'LMR16006X（SOT-23-6）', 1, '24V → 5V，0.6A，耐压 60V'],
    ['电源', '22µH 电感、2.2µF/50V、10µF、0.1µF、0.5~1A 肖特基、54.9k + 10k', '1 套', 'LMR16006 手册 9.2 设计示例的外围'],
    ['电源', 'ME6211C33M5G（SOT23-5）+ 2 个 1µF', 1, '5V → 3.3V'],
    ['保护', 'SS34', 1, '输入防反接，压降 0.5V 以内'],
    ['保护', 'TVS 二极管', 1, '反向截止电压略高于 24V'],
    ['接口', '4 位拨码开关', 1, '设 Modbus 地址，GPIO 内部上拉'],
    ['接口', 'LED + 限流电阻', 1, '运行指示'],
    ['接口', '2P 接线端子', 2, '24V 输入、485 的 A/B'],
    ['接口', '4P 排针', 1, 'SWD：3.3V、SWDIO、SWCLK、GND'],
  ],
  blocks: [
    { id: 'in', x: 20, y: 30, w: 110, h: 54, label: '24V 端子' },
    { id: 'prot', x: 160, y: 30, w: 140, h: 54, label: '防反接 + TVS', sub: '保护' },
    { id: 'buck', x: 330, y: 30, w: 160, h: 54, label: '降压 24V → 5V', sub: '小电流降压芯片' },
    { id: 'ldo', x: 520, y: 30, w: 150, h: 54, label: 'LDO 5V → 3.3V', sub: 'ME6211' },
    { id: 'mcu', x: 390, y: 150, w: 180, h: 90, label: 'STM32F103', sub: '主控', dark: true },
    { id: 'sens', x: 140, y: 150, w: 150, h: 54, label: 'AHT20 温湿度', sub: 'I2C' },
    { id: 'swd', x: 140, y: 230, w: 150, h: 46, label: 'SWD 下载口' },
    { id: 'io', x: 620, y: 240, w: 170, h: 46, label: 'LED + 地址拨码' },
    { id: 'rs', x: 640, y: 150, w: 140, h: 54, label: 'MAX3485', sub: 'RS485 收发' },
    { id: 'term', x: 820, y: 150, w: 160, h: 54, label: 'A / B 端子', sub: '120Ω 跳线 + 保护' },
  ],
  wires: [
    ['in', 'prot', 'M130 57 H160'], ['prot', 'buck', 'M300 57 H330'], ['buck', 'ldo', 'M490 57 H520'],
    ['ldo', 'mcu', 'M595 84 V115 H480 V150', [640, 112, '3.3V']], ['mcu', 'sens', 'M390 177 H290', [340, 170, 'I2C']],
    ['mcu', 'swd', 'M390 225 H330 V253 H290'], ['mcu', 'rs', 'M570 177 H640', [605, 170, 'UART']],
    ['rs', 'term', 'M780 177 H820'], ['mcu', 'io', 'M520 240 V263 H620'],
  ],
  steps: [
    {
      t: '需求', hl: 'all', sum: '先把要做什么写清楚，后面每一个选择都从这里来。这一步最适合和 AI 一起聊，让它帮你补漏。',
      rows: [['供电', '工业现场的 24V 直流电源，可能有接反、插拔尖峰'], ['测量', '温度、湿度，每秒更新一次'], ['通信', 'RS485 + Modbus RTU 从机，地址可以改，线长可能几十米'], ['安装', '装在电柜里，旁边有继电器和变频器，干扰大']],
    },
    {
      t: '框图选型', hl: 'all', sum: '按需求画框图，每个方块选一个具体型号。优先选资料多、好买、自己熟悉的。',
      rows: [['主控', 'STM32F103C8：两个以上串口、资料最多（PY32 等更便宜的芯片资源够也可以）'], ['传感器', 'AHT20（便宜）或 SHT30（更准），I2C 接口'], ['485', 'MAX3485 / SP3485（3.3V 供电）'], ['电源', '24V → 5V 小电流降压（如 LMR16006、TPS54360 一类），5V → 3.3V 用 ME6211'], ['保护', '输入串二极管防反接 + TVS；485 口加专用保护管']],
      links: [['/power/buck-ic', '降压芯片怎么选'], ['/parts/sensors', '传感器'], ['/bus/overview', '该用哪种通信']],
    },
    {
      t: '供电', hl: ['in', 'prot', 'buck', 'ldo'], sum: '先算电流再选芯片：单片机几十毫安、485 发送时多一点、传感器很小，总共一百毫安以内，按 200mA 留余量就很宽裕。',
      rows: [['电流估算', '主控约 30mA + 485 约 10~30mA + 传感器 1mA + LED 5mA ≈ 70mA'], ['降压', '24V 系统芯片耐压选 36V 以上；电流 0.5A 级别足够'], ['LDO', '5V → 3.3V 压差 1.7V × 70mA ≈ 0.12W，LDO 完全没问题'], ['保护', '防反接用肖特基（简单）或 P-MOS（压降小）；TVS 选反向截止电压略高于 24V 的']],
      links: [['/power/tree', '供电树'], ['/power/buck-parts', '外围元件'], ['/circuit/protection', '保护电路']],
    },
    {
      t: '主控和传感器', hl: ['mcu', 'sens', 'swd', 'io'], sum: '画最小系统：复位、晶振、BOOT 脚、去耦电容、下载口。传感器挂 I2C，地址拨码接几个 GPIO。',
      rows: [['最小系统', 'NRST 上拉 + 0.1µF；8MHz 晶振 + 两个负载电容；BOOT0 下拉；每个电源脚一个 0.1µF'], ['下载', 'SWD 四针：3.3V、SWDIO、SWCLK、GND，方便用 ST-Link 下载和调试'], ['传感器', 'I2C 两根线各 4.7kΩ 上拉；传感器离电源芯片远一点，放到板边'], ['地址', '4 位拨码开关接 GPIO（内部上拉），上电读一次就是 Modbus 地址']],
      links: [['/chip/stm32', 'STM32 是什么'], ['/circuit/reset-xtal', '复位和晶振'], ['/bus/i2c', 'I2C'], ['/mcu/gpio', 'GPIO 模式']],
    },
    {
      t: 'RS485 和 Modbus', hl: ['mcu', 'rs', 'term'], sum: '串口接 MAX3485，方向脚接一个 GPIO。软件上先把"寄存器表"定下来，主机按表读。',
      rows: [['接线', 'USART2 TX/RX → DI/RO；DE 和 /RE 并在一起接 PA1'], ['终端', '120Ω 用跳线帽选择，只有在总线最末端才接上'], ['寄存器表', '0 = 温度 ×10，1 = 湿度 ×10，2 = 本机地址（只读）'], ['功能码', '支持 03 读保持寄存器即可；想远程改参数再加 06']],
      links: [['/bus/rs485', 'RS485'], ['/bus/modbus', 'Modbus RTU']],
    },
    {
      t: '画 PCB', hl: 'all', sum: '两层板就够。先按"区域"摆：左边电源、中间主控、右边通信端子，传感器放板边。',
      rows: [['分区', '电源、主控、485 各占一块，端子都放在同一条边上'], ['电源', '按降压芯片手册的推荐布局，输入电容紧贴芯片'], ['地', '底层大面积铺地，少打断'], ['传感器', '放在板子边缘，旁边开槽，减少芯片发热的影响']],
      links: [['/pcb/layout', '布局'], ['/power/buck-layout', '电源布局'], ['/pcb/fab-solder', '打样和焊接']],
    },
    {
      t: '调试', hl: 'all', sum: '分步上电、分步验证：每一步都能单独确认，出问题范围就很小。代码交给 AI，验证的顺序你来定。',
      rows: [['① 电源', '先只焊电源部分，接 24V 用万用表量 5V、3.3V'], ['② 主控', '焊上主控，SWD 下载一个闪灯程序'], ['③ 传感器', '跑 I2C 扫描，看到 0x38，再读温湿度打印出来'], ['④ 通信', 'USB 转 485 接电脑，用串口助手发 01 03 00 00 00 02 C4 0B，看回复']],
      links: [['/debug/multimeter', '万用表'], ['/debug/serial-log', '串口日志'], ['/debug/logic-analyzer', '逻辑分析仪']],
    },
  ],
};

/* =========================================================
 * 项目 2：电池小车
 * ========================================================= */
const CAR = {
  file: '避障小车',
  bom: [
    ['主控', 'ESP32 模组（如 ESP32-WROOM-32）', 1, '自带蓝牙、Wi-Fi'],
    ['电机', 'N20 减速电机（6V 左右）', 2, '差速转向'],
    ['驱动', 'DRV8833', 1, '电机电压 2.7~10.8V，每路 1.5A RMS'],
    ['驱动', '0.1µF 电容', 2, '并在每个电机两端，降干扰'],
    ['驱动', '几百 µF 电解电容', 2, '电机驱动和舵机电源旁各一个'],
    ['电池', '18650 锂电池', 2, '串联，满电 8.4V'],
    ['电池', '2S 锂电保护板', 1, '过充、过放、短路保护'],
    ['电源', '3A 级降压芯片（如 TPS5430）+ 手册典型外围', 1, '8.4V → 5V，给舵机'],
    ['电源', 'AMS1117-3.3 + 22µF 输出电容', 1, '5V → 3.3V 给 ESP32'],
    ['电源', '拨动开关 + 保险丝', 1, '总开关后面加保险丝'],
    ['传感器', 'VL53L0X 模块', 1, 'I2C，地址 0x29，最远约 2 米'],
    ['执行', '9g 舵机', 1, '50Hz PWM，转动测距头'],
    ['电量', '100kΩ + 47kΩ 电阻', 1, '分压：8.4V × 47/147 ≈ 2.7V，接 ADC1 的引脚'],
    ['接口', '带锁端子（XH / PH 一类）', '若干', '电机、电池、舵机，防止颠掉'],
  ],
  h: 300,
  blocks: [
    { id: 'bat', x: 20, y: 30, w: 150, h: 54, label: '2 节 18650', sub: '7.4V · 带保护板' },
    { id: 'sw', x: 200, y: 30, w: 130, h: 54, label: '开关 + 保险丝' },
    { id: 'buck', x: 360, y: 30, w: 160, h: 54, label: '降压 → 5V', sub: '2~3A' },
    { id: 'ldo', x: 550, y: 30, w: 150, h: 54, label: 'LDO 5V → 3.3V' },
    { id: 'mcu', x: 400, y: 150, w: 180, h: 90, label: 'ESP32', sub: '主控 + 蓝牙/Wi-Fi', dark: true },
    { id: 'drv', x: 150, y: 150, w: 150, h: 54, label: 'DRV8833', sub: '双路 H 桥' },
    { id: 'mot', x: 20, y: 236, w: 170, h: 46, label: 'N20 电机 ×2' },
    { id: 'servo', x: 740, y: 30, w: 150, h: 54, label: 'SG90 舵机', sub: '5V 供电' },
    { id: 'tof', x: 660, y: 150, w: 150, h: 54, label: 'VL53L0X', sub: '测距 · I2C' },
    { id: 'adc', x: 660, y: 236, w: 170, h: 46, label: '电池电压分压 → ADC' },
  ],
  wires: [
    ['bat', 'sw', 'M170 57 H200'], ['sw', 'buck', 'M330 57 H360'], ['buck', 'ldo', 'M520 57 H550'],
    ['buck', 'servo', 'M440 30 V14 H815 V30', [620, 10, '5V']], ['ldo', 'mcu', 'M625 84 V115 H490 V150', [660, 112, '3.3V']],
    ['sw', 'drv', 'M265 84 V120 H225 V150', [300, 116, '电池直接给电机']], ['mcu', 'drv', 'M400 177 H300', [350, 170, 'PWM']],
    ['drv', 'mot', 'M225 204 V236 H105'], ['mcu', 'tof', 'M580 177 H660', [620, 170, 'I2C']], ['mcu', 'adc', 'M560 240 V259 H660'],
    ['mcu', 'servo', 'M580 160 H720 V70 H740'],
  ],
  steps: [
    {
      t: '需求', hl: 'all', sum: '一辆能用手机控制、会自己避障的两轮小车。先想清楚电机多大、跑多久、怎么控制。',
      rows: [['运动', '两个减速电机差速转向，速度可调'], ['控制', '手机蓝牙或网页遥控；前方有障碍自动停'], ['续航', '连续跑 1 小时以上'], ['其他', '一个舵机转动测距头；能显示电池电量']],
    },
    {
      t: '框图选型', hl: 'all', sum: '电机是用电大户，先按电机选电池和驱动，再选其他。',
      rows: [['主控', 'ESP32：自带蓝牙和 Wi-Fi，PWM、I2C、ADC 都够'], ['电机', 'N20 减速电机（6V 左右，堵转电流按手册，常见零点几安）'], ['驱动', 'DRV8833：电机电压最高约 10.8V，2S 锂电正好；TB6612 也可以'], ['电池', '2 节 18650 串联（满电 8.4V），带保护板'], ['传感器', 'VL53L0X 激光测距（I2C）']],
      links: [['/parts/motors', '电机'], ['/bus/wireless', '无线怎么选'], ['/parts/sensors', '传感器']],
    },
    {
      t: '供电', hl: ['bat', 'sw', 'buck', 'ldo', 'servo', 'drv'], sum: '三路电：电机直接吃电池电压，舵机吃 5V，ESP32 吃 3.3V。三路共地，但大电流不要从单片机那边绕。',
      rows: [['电机', '直接接电池（经过开关和保险丝），不经过稳压'], ['5V', '舵机转动电流大，用 2~3A 的降压芯片，别用 LDO'], ['3.3V', 'ESP32 开无线峰值几百毫安，从 5V 用 LDO 或小降压'], ['电容', '电机驱动和舵机电源旁边放几百 µF 电解电容，吸收冲击']],
      links: [['/power/tree', '供电树'], ['/power/battery', '锂电池供电'], ['/power/buck-ic', '降压芯片怎么选']],
    },
    {
      t: '电机驱动', hl: ['mcu', 'drv', 'mot'], sum: '每个电机两根控制线，PWM 调速、两根线的组合控制方向。',
      rows: [['接线', 'ESP32 四个 GPIO → DRV8833 的 AIN1/AIN2/BIN1/BIN2'], ['PWM', '用 20kHz 左右，听不到电机啸叫'], ['保护', '注意驱动芯片的电流上限，堵转时间别太长'], ['干扰', '电机两端并 0.1µF 电容，电机线绞在一起']],
      links: [['/parts/motors', '电机'], ['/mcu/timer-pwm', '定时器和 PWM']],
    },
    {
      t: '传感器和控制', hl: ['mcu', 'tof', 'servo', 'adc'], sum: '测距、舵机、电量监测，再加上手机控制。',
      rows: [['测距', 'VL53L0X 接 I2C，距离小于 20cm 自动停车'], ['舵机', '50Hz PWM 控制角度，左右扫描找出路'], ['电量', '电池电压用电阻分压到 3.3V 以内接 ADC1 的引脚'], ['遥控', 'BLE 串口或 Wi-Fi 网页，手机发方向和速度']],
      links: [['/mcu/adc', 'ADC'], ['/bus/i2c', 'I2C'], ['/bus/wireless', '无线']],
    },
    {
      t: '画板或搭线', hl: 'all', sum: '第一版可以用模块 + 洞洞板验证，稳定了再画 PCB。',
      rows: [['大电流线', '电池到驱动、电机的线要粗，PCB 上走宽线或铺铜'], ['分区', '电机驱动远离 ESP32 天线'], ['接口', '电机、电池、舵机用带锁的端子，防止颠掉'], ['开关', '总开关后面加保险丝']],
      links: [['/pcb/routing', '走线和铺地'], ['/pcb/antenna', '天线净空']],
    },
    {
      t: '调试', hl: 'all', sum: '把车架空（轮子离地）再调，避免一上电冲出去。',
      rows: [['① 电源', '量电池、5V、3.3V；电机全速时再量一次，看有没有被拉低'], ['② 电机', '单独测每个电机正反转，方向反了改代码或对调电机线'], ['③ 传感器', '打印测距和电池电压，和实际对比'], ['④ 整车', '先低速跑，确认避障，再加遥控']],
      links: [['/debug', '排查流程图'], ['/debug/multimeter', '万用表']],
    },
  ],
};

/* ========================================================= */
export default {
  '/project/sensor-node': {
    no: '项目 1', kicker: '项目', title: '做一个 24V RS485 温湿度采集器', Fig: makeProjectFig(NODE),
    one: '把前面学的串起来：工业 24V 供电、降压、STM32、I2C 传感器、RS485 + Modbus，最后画板、调试。点上面的步骤，一步一步走完一块板子。',
    points: [
      { t: '需求决定一切', d: '先写清楚供电、测什么、怎么通信、装在哪，后面的选型都有依据。' },
      { t: '先框图再原理图', d: '框图里每个方块对应一个具体型号，确认了再画细节。' },
      { t: '分步验证', d: '电源 → 主控 → 传感器 → 通信，每一步单独确认，出问题好查。' },
      { t: 'AI 写代码，你定规则', d: '寄存器表、引脚分配、调试顺序由你来定，AI 按这些写代码。' },
    ],
    pits: [
      { bad: '一次焊完全部元件再上电', good: '先焊电源测电压，没问题再焊主控，可以少烧很多东西' },
      { bad: '寄存器表没定好就开始写代码', good: '先写一张表：地址、含义、单位、读写，主机和从机都按它来' },
    ],
    ai: '我要做一个 RS485 温湿度采集器：[24V 供电，STM32F103C8，AHT20，MAX3485（DE/RE 接 PA1，USART2）]，\nModbus RTU 从机，地址由 PB12~PB15 的拨码开关决定，寄存器 0 = 温度×10，1 = 湿度×10。\n请用[HAL 库]写完整代码：串口用中断 + 3.5 字符超时判断帧结束，实现功能码 03，带 CRC 校验，\n并给出测试用的请求帧。',
    quiz: [
      { q: '这个项目里，第一个上电测试的应该是？', a: ['Modbus 通信', '电源部分的电压', '传感器', 'LED'], ok: 1, why: '电源不对，后面全都白搭。' },
      { q: '120Ω 终端电阻为什么做成跳线？', a: ['好看', '只有在总线末端的设备才需要接', '省钱', '用于调试'], ok: 1, why: '总线中间的设备不该接终端电阻。' },
    ],
  },
  '/project/car': {
    no: '项目 2', kicker: '项目', title: '做一辆电池供电的避障小车', Fig: makeProjectFig(CAR),
    one: '第二条路线：锂电池、多路供电、电机驱动、PWM、I2C 测距、无线遥控。和采集器相比，这里的难点在"电"：电机一转，电源要扛得住。',
    points: [
      { t: '按电机定电源', d: '电机的堵转电流决定电池、驱动芯片和线径。' },
      { t: '大电流和小信号分开', d: '电机直接从电池取电，单片机走稳压，只共一个地。' },
      { t: '先模块后 PCB', d: '第一版用现成模块搭，验证通过再画自己的板子。' },
      { t: '安全第一', d: '锂电池要有保护板和保险丝，调试时把车架空。' },
    ],
    pits: [
      { bad: '电机一转 ESP32 就重启', good: '电机和单片机分开供电，加大电容，检查共地走线' },
      { bad: '舵机接在 3.3V 或开发板 5V 引脚上', good: '舵机从降压后的 5V 直接取电' },
    ],
    ai: '我在做一辆小车：[ESP32 + DRV8833 + 两个 N20 电机 + SG90 舵机 + VL53L0X，2S 18650 供电]。\n引脚：[AIN1=25, AIN2=26, BIN1=27, BIN2=14, 舵机=13, SDA=21, SCL=22, 电池分压=34]。\n请写[Arduino]代码：BLE 接收手机指令控制前后左右和速度；前方小于 20cm 自动停车；\n每 5 秒上报一次电池电压。PWM 用 20kHz。',
    quiz: [
      { q: '小车的电机应该从哪里取电？', a: ['ESP32 的 3.3V', '经过开关和保险丝后直接从电池', 'USB 口', 'LDO 输出'], ok: 1, why: '电机电流大，直接从电池取电，不经过稳压芯片。' },
      { q: '电机一转单片机就重启，首先考虑？', a: ['换代码', '电源被电机拖垮了', 'Wi-Fi 太弱', '传感器坏了'], ok: 1, why: '电机启动电流大，会把供电电压拉低。' },
    ],
  },
};
