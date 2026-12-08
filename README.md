# chip-tour

AI 时代的嵌入式入门：代码交给 AI 写，芯片、电路、板子你得看得懂。
用 3D、动画和可以点的图，把一块开发板拆开讲明白。

在线访问：https://0use.net/chip-tour/

## 栏目

| 栏目 | 内容 |
|---|---|
| 芯片 | ESP32 / STM32 / PY32 共用一套页面，在关键地方切换；进阶页（架构、启动、启动引脚）三颗芯片都有，带差异对照 |
| 外围电路 | 自动下载电路、DTR 信号链、复位晶振、LED 按键、电平转换、MOS 驱动、I2C 上拉、保护电路 |
| 供电 | 供电树、LDO 与 DC-DC、降压原理、24V/12V/5V 降压芯片选型、外围元件、电源布局、锂电池 |
| 通信 | 总线怎么选、UART、I2C、SPI、RS485、Modbus RTU（真实 CRC）、CAN 仲裁 |
| 器件 | 电阻电容、二极管和管子、传感器、电机、屏幕、存储 |
| PCB | 从原理图到实物、原理图、封装、布局、走线铺地、去耦、天线净空、打样焊接 |
| 调试 | 排查流程图、下载协议、JTAG、串口日志、万用表、逻辑分析仪 |
| AI 协作 | 写代码、看原理图、查 PCB、读手册 |

内容在 `src/content/`：`tracks.js` 定义栏目和导航，`chips/*.jsx` 是每颗芯片的差异数据，`lessons/*.jsx` 是每一篇课程（插图 + 要点 + 坑 + AI 提问 + 测验）。新增一篇：在对应的 `lessons/*.jsx` 里加一项，再在 `tracks.js` 里加上入口。

器件型号和参数取自数据手册的典型值，仅供入门参考，选型请以官方手册为准。

## 本地运行

```bash
npm install
npm run dev
```

技术栈：Vite + React + Ant Design + three.js。推送到 `main` 后由 GitHub Actions 自动部署到 GitHub Pages。
