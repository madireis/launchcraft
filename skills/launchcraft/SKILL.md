---
name: launchcraft
description: Local GitHub launch studio for coding agents. Audit any repo against 25 empirical trending-repo checks and render 2x Retina dark/light KPI hero banners, 3D dual-theme mockups, before/after graphics, social OG cards, SVG lockups, and animated terminal demos with zero runtime dependencies.
license: MIT
---

# LaunchCraft

Give any coding agent a local launch studio — no Figma, no OBS, no Playwright downloads, no cloud, no API keys.

## Quick start

```bash
npx launchcraft doctor --json
npx launchcraft audit . --json
```

## Available tools (CLI & MCP)

| Command | MCP Tool | Output |
| :--- | :--- | :--- |
| `launchcraft doctor` | `launchcraft_doctor` | Checks Chrome/Edge/Brave/Chromium, Node, git, optional FFmpeg |
| `launchcraft audit [dir]` | `launchcraft_audit` | 25-point viral readiness score + exact JSON fix list |
| `launchcraft kpi-hero <json>` | `launchcraft_kpi_hero` | Paired `hero-dark.png` + `hero-light.png` (2x Retina) + `<picture>` HTML |
| `launchcraft mockup-3d <json>` | `launchcraft_mockup_3d` | Angled dual-theme (dark + light) 3D macOS browser mockup |
| `launchcraft before-after <json>` | `launchcraft_before_after` | Paired dark/light Before vs. After comparison graphic |
| `launchcraft social-card <json>` | `launchcraft_social_card` | `1280x640` GitHub Social Preview / OG image |
| `launchcraft logo-lockup <json>` | `launchcraft_logo_lockup` | Adaptive dark/light SVG brand lockups |
| `launchcraft term-demo <json>` | `launchcraft_term_demo` | Lightweight looping animated vector SVG terminal demo |
| `launchcraft scaffold-manifests [dir]` | `launchcraft_scaffold_manifests` | Creates `.claude-plugin/`, `.codex-plugin/`, `.agents/`, `.cursor/`, `plugin.json`, `SKILL.md`, `.gitattributes` |

## Agent workflow

1. Run `launchcraft audit . --json` first to see exact gaps.
2. Inspect `failedFixes` and prioritize:
   - Broken local asset references (`no-broken-images`)
   - Dual dark/light hero banner (`kpi-hero` or `mockup-3d`)
   - Multi-agent manifests (`scaffold-manifests`)
   - Animated vector terminal demo (`term-demo`)
3. Always use `--dry-run` before overwriting existing repo files if unsure.
4. Re-run `launchcraft audit . --json` to confirm all fixes pass cleanly.
