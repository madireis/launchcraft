<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../../assets/logo-dark.svg" />
  <img src="../../assets/logo-light.svg" alt="LaunchCraft" width="320" />
</picture>

<h3>为你的 AI 编程助手配备本地 GitHub 发布工作室</h3>

<p>
  一行本地命令生成 2x Retina 深浅双色 KPI 头图、双主题 3D 浏览器样机、4 KB 矢量终端动画演示，以及 25 项 GitHub 爆款就绪度审计。<br />
  <strong>0 运行时依赖 · 无需 Figma · 无需下载 Playwright · 纯本地零遥测</strong>
</p>

<p>
  <a href="../../README.md">English</a> ·
  <strong>简体中文</strong> ·
  <a href="README.ja.md">日本語</a>
</p>

</div>

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-madireis-launchcraft-314a9986/badge.svg)](https://www.tensorblock.co/mcp/servers/github-madireis-launchcraft-314a9986)

## 核心能力

- **0 依赖本地渲染**：自动检测系统已安装的 Chrome / Edge / Brave / Chromium，直接输出 `2560x1280` 2x Retina PNG，无需 300 MB Playwright 依赖。
- **深浅模式自适应**：自动生成 `dark` + `light` 双版本图片及可直接粘贴的 `<picture>` 代码。
- **9 个 CLI 工具 & 原生 MCP 服务器**：全面支持 Claude Code、Codex、Cursor、Gemini CLI、OpenCode、Antigravity 与任意 MCP 客户端。
- **25 项病毒式传播就绪审计（2.5 ms）**：自动检测断链图片、暗色模式适配、多 Agent 清单、`.gitattributes` 语言归类、基准测试与 CI。

## 快速开始

```bash
npx github:madireis/launchcraft doctor
npx github:madireis/launchcraft audit .
npx github:madireis/launchcraft kpi-hero examples/kpi-hero.json --out assets/
npx github:madireis/launchcraft scaffold-manifests . --name my-repo
```

### 在 Claude Code / Codex 中安装

```bash
npx skills add madireis/launchcraft
/plugin marketplace add madireis/launchcraft
/plugin install launchcraft@launchcraft
```

完整文档请参见英文主页 [README.md](../../README.md)。
