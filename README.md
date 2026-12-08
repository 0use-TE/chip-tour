# chip-tour

AI 时代的嵌入式入门：代码交给 AI 写，芯片、电路、板子你得看得懂。
用 3D、动画和可以点的图，把一块开发板拆开讲明白。

在线访问：https://0use.net/chip-tour/

## 栏目

| 栏目 | 内容 |
|---|---|
| 芯片 | ESP32 / STM32 / PY32 共用一套页面，在关键地方切换：零件、引脚、下载、启动、按键、踩坑、AI 提问示例、测验；外加"三颗怎么选" |
| 外围电路 | 自动下载电路仿真、DTR 信号链；电源、晶振、驱动等筹备中 |
| PCB | 筹备中 |
| 调试 | 排查流程图、下载协议、JTAG |
| AI 协作 | 和 AI 一轮一轮改代码的方法 |

内容在 `src/content/`：`tracks.js` 定义栏目和导航，`chips/*.jsx` 是每颗芯片的差异数据。新增一篇内容，先在 `tracks.js` 里把 `soon: true` 去掉并加上路由。

## 本地运行

```bash
npm install
npm run dev
```

技术栈：Vite + React + Ant Design + three.js。推送到 `main` 后由 GitHub Actions 自动部署到 GitHub Pages。
