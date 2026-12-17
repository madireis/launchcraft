<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/logo-dark.svg" />
  <img src="assets/logo-light.svg" alt="LaunchCraft" width="320" />
</picture>

<h3>Give your coding agent a local GitHub launch studio.</h3>

<p>
  Render 2x Retina dark/light KPI hero banners, dual-theme 3D mockups, animated vector terminal demos, and 25-point viral readiness audits locally.<br />
  <strong>0 runtime dependencies · No Figma · No Playwright download · No cloud · Zero telemetry</strong>
</p>

<p>
  <strong>English</strong> ·
  <a href="docs/readme/README.zh-CN.md">简体中文</a> ·
  <a href="docs/readme/README.ja.md">日本語</a>
</p>

<p>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-10b981?style=flat-square" alt="License: MIT" /></a>
  <img src="https://img.shields.io/badge/runtime%20deps-0-10b981?style=flat-square" alt="Zero runtime dependencies" />
  <img src="https://img.shields.io/badge/MCP%20tools-9-38bdf8?style=flat-square" alt="9 MCP tools" />
  <img src="https://img.shields.io/badge/works%20with-Claude%20Code%20%7C%20Codex%20%7C%20Cursor%20%7C%20Gemini%20CLI-111827?style=flat-square" alt="Works with major coding agents" />
  <img src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-334155?style=flat-square" alt="Cross-platform" />
</p>

<p>
  <a href="#quick-start"><strong>Quick Start</strong></a> ·
  <a href="#visual-studio-gallery"><strong>Visual Gallery</strong></a> ·
  <a href="#before--after"><strong>Before / After</strong></a> ·
  <a href="#25-point-viral-audit"><strong>25-Point Audit</strong></a> ·
  <a href="#mcp-server--agent-skills"><strong>MCP &amp; Agent Skills</strong></a> ·
  <a href="#benchmarks"><strong>Benchmarks</strong></a> ·
  <a href="https://madireis.github.io/launchcraft/"><strong>Website</strong></a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/hero-dark.png" />
  <img src="assets/hero-light.png" alt="LaunchCraft — 0 runtime deps, 2.4s dual 2x Retina KPI hero render, 2.5ms 25-point viral audit" width="920" />
</picture>

</div>

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-madireis-launchcraft-314a9986/badge.svg)](https://www.tensorblock.co/mcp/servers/github-madireis-launchcraft-314a9986)

---

## Why LaunchCraft Exists

Most great open-source repositories get scrolled past in three seconds—not because the code is weak, but because the launch surface looks unfinished: a single bright screenshot clashing on GitHub dark mode, an 8 MB blurry GIF, missing multi-agent manifests, or broken `.gitattributes` Linguist tagging.

Building those launch assets manually takes 4+ hours across Figma, OBS, and image compressors. Adding Playwright or Puppeteer to automate it pulls down a 300 MB browser binary.

**LaunchCraft solves this in 80.9 KB of pure Node.js ESM (`"dependencies": {}`).** It automatically discovers your existing system Chromium browser (Chrome, Edge, Brave, or Chromium) to render anti-aliased **2x Retina PNGs**, emits **4.3 KB looping animated vector SVG terminal demos**, audits any repo against **25 empirical GitHub Trending checks in 2.5 ms**, and exposes every tool natively over **Model Context Protocol (MCP)**.

> [!NOTE]
> Every visual in this README—the logo lockups, the KPI hero above, the 3D dual-theme mockup, the Before/After card, the animated terminal replay, and the `1280x640` GitHub social preview—was generated locally by LaunchCraft itself (`npm run dogfood`).

---

## Quick Start

### 1. Run instantly via CLI (`npx`)

```bash
# Check local Chrome/Edge/Brave environment
npx github:madireis/launchcraft doctor

# Audit your repository against all 25 viral readiness checks
npx github:madireis/launchcraft audit .

# Generate paired 2x Retina dark + light KPI hero banners + <picture> snippet
npx github:madireis/launchcraft kpi-hero examples/kpi-hero.json --out assets/

# Scaffold universal manifests (.claude-plugin, .codex-plugin, .agents, .cursor, SKILL.md, .gitattributes)
npx github:madireis/launchcraft scaffold-manifests . --name my-repo --owner my-handle
```

### 2. Install as an Agent Skill / Plugin (Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Antigravity)

```bash
# Open Agent Skills CLI (auto-detects installed agents)
npx skills add madireis/launchcraft

# Claude Code plugin marketplace
/plugin marketplace add madireis/launchcraft
/plugin install launchcraft@launchcraft

# OpenAI Codex CLI plugin marketplace
codex plugin marketplace add madireis/launchcraft
codex plugin add launchcraft@launchcraft

# Direct MCP registration (Claude Code / Codex / Cursor / OpenCode)
claude mcp add launchcraft -- npx -y github:madireis/launchcraft mcp
codex mcp add launchcraft -- npx -y github:madireis/launchcraft mcp
```

<p align="center">
  <img src="assets/terminal-demo.svg" alt="LaunchCraft animated SVG terminal replay (4.3 KB)" width="860" />
</p>

---

## Visual Studio Gallery

### Dual-Theme 3D Browser Mockup (`launchcraft mockup-3d`)

Wrap your own dark and light app screenshots—or structured workflow preview cards—into a tilted macOS showcase frame with zero Figma work.

<p align="center">
  <img src="assets/mockup-3d.png" alt="LaunchCraft 3D dual-theme browser mockup" width="900" />
</p>

### Before / After

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/before-after-dark.png" />
    <img src="assets/before-after-light.png" alt="Manual launch vs. LaunchCraft automated local studio" width="880" />
  </picture>
</p>

---

## All 9 CLI Commands & MCP Tools

Every command supports `--json` (compact structured output for coding agents) and `--dry-run` (plan without writing files). Run `launchcraft contract` for the machine-readable schema.

| CLI Command | MCP Tool Name | What It Produces |
| :--- | :--- | :--- |
| `launchcraft doctor` | `launchcraft_doctor` | Detects system Chrome/Edge/Brave/Chromium, Node, git, and optional FFmpeg |
| `launchcraft audit [dir]` | `launchcraft_audit` | Deterministic 25-point viral readiness score, broken image scan, and exact fix list |
| `launchcraft kpi-hero <json>` | `launchcraft_kpi_hero` | Paired `2560x1280` 2x Retina `hero-dark.png` + `hero-light.png` + `<picture>` HTML |
| `launchcraft mockup-3d <json>` | `launchcraft_mockup_3d` | Angled dual-theme (dark + light) 3D macOS browser showcase PNG |
| `launchcraft before-after <json>` | `launchcraft_before_after` | Paired dark/light side-by-side comparison PNGs + `<picture>` HTML |
| `launchcraft social-card <json>` | `launchcraft_social_card` | `1280x640` GitHub Social Preview / OpenGraph card PNG |
| `launchcraft logo-lockup <json>` | `launchcraft_logo_lockup` | Adaptive dark/light pure-SVG brand lockups + `<picture>` HTML |
| `launchcraft term-demo <json>` | `launchcraft_term_demo` | ~4 KB looping animated vector SVG terminal replay (razor-sharp at 4K) |
| `launchcraft scaffold-manifests [dir]` | `launchcraft_scaffold_manifests` | Scaffolds `.claude-plugin/`, `.codex-plugin/`, `.agents/`, `.cursor/`, `plugin.json`, `SKILL.md`, `.gitattributes` |

---

## 25-Point Viral Audit

`launchcraft audit .` inspects your repository locally across six empirical dimensions observed across top GitHub Trending projects:

| Category | Automated Checks |
| :--- | :--- |
| **README Structure** | Substantive README depth (≥400 words), centered above-the-fold hero block, curated badge strip (2–14 badges) |
| **Visual Polish** | Adaptive dark/light `<picture>` switching, ≥1 hero visual, ≥3 content visuals, **zero broken local image paths** |
| **Conversion Copy** | Hard quantified metrics/benchmarks, Markdown comparison tables, Before/After framing, preemptive local/privacy trust line, 1-line install command |
| **Multi-Agent Distribution** | Mentions ≥3 coding agent ecosystems, `.claude-plugin/` manifests, root `plugin.json` + `.codex-plugin/` / `.agents/`, `SKILL.md`, `AGENTS.md`/`CLAUDE.md` |
| **Engineering Proof** | Automated `tests/`, reproducible `benchmarks/` or `evals/`, GitHub Actions CI workflow |
| **Repo Hygiene & Reach** | Open-source `LICENSE`, `.gitattributes` Linguist hygiene, `.gitignore`, multilingual README links, companion static landing site |

Use `--min-score 95` in GitHub Actions to gate merges on launch readiness.

---

## MCP Server & Agent Skills

LaunchCraft ships a **zero-dependency stdio JSON-RPC 2.0 MCP server** (`src/mcp.mjs`) that works out of the box with Claude Code, OpenAI Codex, Cursor, Gemini CLI, OpenCode, Windsurf, Copilot, and Antigravity.

```json
{
  "mcpServers": {
    "launchcraft": {
      "command": "npx",
      "args": ["-y", "github:madireis/launchcraft", "mcp"]
    }
  }
}
```

Once connected, ask your coding agent:

> *"Audit this repository with LaunchCraft, fix every failing check, scaffold the multi-agent manifests, and generate dark/light KPI hero banners from our benchmark results."*

---

## Benchmarks

Reproduce every number locally with `npm run bench` (full output committed in [`benchmarks/results.json`](benchmarks/results.json)):

| Metric | Measured Result | Notes |
| :--- | ---: | :--- |
| **Runtime npm dependencies** | **0** | Pure Node.js ≥18 ESM (`node:fs`, `node:child_process`, `node:path`) |
| **Total source footprint** | **80.9 KB** | Complete CLI + templates + auditor + scaffolder + MCP server (`src/` + `bin/`) |
| **25-point viral audit latency** | **2.49 ms** | Median of 10 runs on this repository |
| **Vector SVG generation** | **2.44 ms** | Dark/light SVG lockups (`1.1 KB`) + animated terminal demo (`4.3 KB`) |
| **Dual 2x Retina KPI hero** | **2.43 s** | Both `2560x1280` dark (`368 KB`) + light (`324 KB`) PNGs via local Chromium/Edge |

---

## Privacy & Security

* **100% local execution** — LaunchCraft makes zero outbound network requests and sends zero telemetry.
* **Temporary browser profiles** — Headless renders use isolated `os.tmpdir()` profiles that are deleted immediately after each screenshot.
* **Safe HTML escaping** — All template config strings are escaped before rendering.

---

## Development

```bash
git clone https://github.com/madireis/launchcraft.git
cd launchcraft
npm test        # Built-in node:test unit, CLI, MCP, and PNG render tests
npm run dogfood # Re-render all assets/ locally
npm run bench   # Regenerate benchmarks/results.json
npm run audit   # Verify 25/25 viral readiness score
```

## Try on Glama

You can inspect [LaunchCraft on Glama](https://glama.ai/mcp/servers/@madireis/launchcraft) before installing locally to:

- browse the server's tools and check its quality score
- test the server online using [MCP Inspector](https://glama.ai/mcp/inspector)

<a href="https://glama.ai/mcp/servers/@madireis/launchcraft">
  <img width="380" height="200" src="https://glama.ai/mcp/servers/@madireis/launchcraft/badge" alt="LaunchCraft MCP server" />
</a>

## License

[MIT](LICENSE)
