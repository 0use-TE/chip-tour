/*
 * AMS1117-3.3 典型接法（固定电压版）
 * 引脚：1 GND/ADJ，2 VOUT，3 VIN，散热片（4）和 VOUT 相连 —— 见 AMS1117 数据手册 PIN CONNECTIONS
 * C2 22µF 钽电容：手册 Stability 一节的要求
 * C1 10µF：手册没有规定输入电容数值，这是常见做法（经验值）
 */
export const title = 'AMS1117-3.3：5V 转 3.3V';
export const size = { sch: [1100, 360], pcb: [900, 600] };

// autorouter 固定用本地的，不把电路发到云端服务
export default () => (
  <board width="30mm" height="20mm" autorouter="auto-local">
    <chip
      name="U1"
      manufacturerPartNumber="AMS1117-3.3"
      footprint="sot223"
      pinLabels={{ pin1: 'GND', pin2: 'VOUT', pin3: 'VIN', pin4: 'TAB' }}
      schPinArrangement={{ leftSide: { direction: 'top-to-bottom', pins: ['VIN'] }, rightSide: { direction: 'top-to-bottom', pins: ['VOUT', 'TAB'] }, bottomSide: { direction: 'left-to-right', pins: ['GND'] } }}
      schX={0} schY={0} pcbX={0} pcbY={0}
    />
    <pinheader name="J1" pinCount={2} footprint="pinrow2" pinLabels={['5V', 'GND']} schX={-5} schY={0} pcbX={-11.5} pcbY={0} />
    <capacitor name="C1" capacitance="10uF" footprint="0805" schX={-2.6} schY={-0.6} schRotation={-90} pcbX={-6.6} pcbY={-3.6} pcbRotation={90} />
    <capacitor name="C2" capacitance="22uF" footprint="1206" polarized schX={2.8} schY={-0.6} schRotation={-90} pcbX={7} pcbY={-4.2} pcbRotation={90} />
    <pinheader name="J2" pinCount={2} footprint="pinrow2" pinLabels={['3V3', 'GND']} schX={5.2} schY={0} schFacingDirection="left" pcbX={11.5} pcbY={0} />

    <net name="VIN" />
    <net name="VOUT" />
    <net name="GND" />
    <trace from=".J1 > .pin1" to="net.VIN" />
    <trace from=".U1 > .VIN" to="net.VIN" />
    <trace from=".C1 > .pin1" to="net.VIN" />
    <trace from=".U1 > .VOUT" to="net.VOUT" />
    <trace from=".U1 > .TAB" to="net.VOUT" />
    <trace from=".C2 > .pin1" to="net.VOUT" />
    <trace from=".J2 > .pin1" to="net.VOUT" />
    <trace from=".J1 > .pin2" to="net.GND" />
    <trace from=".U1 > .GND" to="net.GND" />
    <trace from=".C1 > .pin2" to="net.GND" />
    <trace from=".C2 > .pin2" to="net.GND" />
    <trace from=".J2 > .pin2" to="net.GND" />
  </board>
);
