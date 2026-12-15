# AGENTS.md — LaunchCraft Repository Guide

## Core Invariants
1. **Zero runtime npm dependencies.** Never add packages to `"dependencies"` in `package.json`. Use Node.js >=18 built-ins (`node:fs`, `node:child_process`, `node:path`, `node:test`) and system Chromium/Edge for PNG rasterization.
2. **Deterministic, local-first execution.** No external network requests during CLI execution, no telemetry, no API keys.
3. **Every CLI tool supports `--json` and `--dry-run`.** Keep stdout machine-readable when `--json` is passed.

## Layout
- `bin/launchcraft.mjs` — CLI entrypoint
- `src/browser.mjs` — Cross-platform Chrome/Edge/Brave/Chromium auto-detection + 2x Retina headless screenshot engine
- `src/auditor.mjs` — Deterministic 25-point GitHub viral readiness auditor
- `src/scaffolder.mjs` — Multi-agent manifest + `.gitattributes` scaffolder
- `src/mcp.mjs` — Stdio JSON-RPC 2.0 Model Context Protocol server
- `src/templates/` — Pure HTML/SVG visual studio templates
- `tests/launchcraft.test.mjs` — Built-in `node:test` test suite
- `benchmarks/run-bench.mjs` — Reproducible speed and footprint benchmark

## Verification Commands
```bash
npm test
npm run audit
npm run bench
```
