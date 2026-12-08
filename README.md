# chip-tour

用 3D 和动画图解 ESP32：板子上有什么、点下"上传"之后发生了什么、上电后芯片在干什么。
给用 AI 写嵌入式代码的你。

在线访问：https://0use-te.github.io/chip-tour/

## 内容

- **3D 开发板**：拖动旋转，点零件看说明，可以打开铁壳、高亮"别乱用 / 放心用"的引脚
- **上传**：编译 → 自动按键 → 写入 Flash → 重启运行
- **启动**：出厂程序 → 引导程序 → 你的程序，配串口日志逐行解读
- **按键**：亲手按 EN / BOOT
- **踩坑**和**与 AI 协作**的清单，以及一个小测验
- **深入**：系统架构、自动下载电路仿真、DTR 信号链、启动引脚、下载协议、JTAG

## 本地运行

```bash
npm install
npm run dev
```

技术栈：Vite + React + Ant Design + three.js。推送到 `main` 后由 GitHub Actions 自动部署到 GitHub Pages。
