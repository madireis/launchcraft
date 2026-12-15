import fs from "node:fs";
import path from "node:path";
import { detectEnvironment, renderHtmlToPng } from "./browser.mjs";
import { auditRepository, formatAuditReport } from "./auditor.mjs";
import { scaffoldManifests } from "./scaffolder.mjs";
import { buildKpiHeroHtml } from "./templates/kpi-hero.mjs";
import { buildMockup3dHtml } from "./templates/mockup-3d.mjs";
import { buildBeforeAfterHtml } from "./templates/before-after.mjs";
import { buildSocialCardHtml } from "./templates/social-card.mjs";
import { buildLogoLockupSvg } from "./templates/logo-lockup.mjs";
import { buildTermDemoSvg } from "./templates/term-demo.mjs";

export { detectEnvironment, auditRepository, formatAuditReport, scaffoldManifests };

export function generateKpiHero(config, { outDir = "assets", prefix = "hero", scale = 2, dryRun = false } = {}) {
  const dir = path.resolve(outDir);
  const darkPath = path.join(dir, `${prefix}-dark.png`);
  const lightPath = path.join(dir, `${prefix}-light.png`);
  const relDark = path.posix.join(outDir.replace(/\\/g, "/").replace(/\/$/, ""), `${prefix}-dark.png`);
  const relLight = path.posix.join(outDir.replace(/\\/g, "/").replace(/\/$/, ""), `${prefix}-light.png`);

  const snippet = `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="${relDark}" />
  <img src="${relLight}" alt="${config.name || "Hero"} — ${config.headlinePrimary || ""}" width="920" />
</picture>`;

  if (dryRun) {
    return { dryRun: true, outputs: [darkPath, lightPath], markdownSnippet: snippet };
  }

  const dark = renderHtmlToPng({
    html: buildKpiHeroHtml(config, "dark"),
    outPath: darkPath,
    width: 1280,
    height: 640,
    scale,
  });
  const light = renderHtmlToPng({
    html: buildKpiHeroHtml(config, "light"),
    outPath: lightPath,
    width: 1280,
    height: 640,
    scale,
  });

  return { ok: true, dark, light, markdownSnippet: snippet };
}

export function generateMockup3d(config, { outPath = "assets/mockup-3d.png", scale = 2, dryRun = false } = {}) {
  const abs = path.resolve(outPath);
  const rel = outPath.replace(/\\/g, "/");
  const snippet = `<p align="center">\n  <img src="${rel}" alt="${config.name || "Product"} — dual theme preview" width="920" />\n</p>`;

  if (dryRun) {
    return { dryRun: true, outputs: [abs], markdownSnippet: snippet };
  }

  const rendered = renderHtmlToPng({
    html: buildMockup3dHtml(config),
    outPath: abs,
    width: 1280,
    height: 680,
    scale,
  });
  return { ok: true, ...rendered, markdownSnippet: snippet };
}

export function generateBeforeAfter(config, { outDir = "assets", prefix = "before-after", scale = 2, dryRun = false } = {}) {
  const dir = path.resolve(outDir);
  const darkPath = path.join(dir, `${prefix}-dark.png`);
  const lightPath = path.join(dir, `${prefix}-light.png`);
  const relDark = path.posix.join(outDir.replace(/\\/g, "/").replace(/\/$/, ""), `${prefix}-dark.png`);
  const relLight = path.posix.join(outDir.replace(/\\/g, "/").replace(/\/$/, ""), `${prefix}-light.png`);

  const snippet = `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="${relDark}" />
  <img src="${relLight}" alt="${config.title || "Before vs. After"}" width="880" />
</picture>`;

  if (dryRun) {
    return { dryRun: true, outputs: [darkPath, lightPath], markdownSnippet: snippet };
  }

  const dark = renderHtmlToPng({
    html: buildBeforeAfterHtml(config, "dark"),
    outPath: darkPath,
    width: 1200,
    height: 580,
    scale,
  });
  const light = renderHtmlToPng({
    html: buildBeforeAfterHtml(config, "light"),
    outPath: lightPath,
    width: 1200,
    height: 580,
    scale,
  });

  return { ok: true, dark, light, markdownSnippet: snippet };
}

export function generateSocialCard(config, { outPath = "assets/social-preview.png", scale = 1, dryRun = false } = {}) {
  const abs = path.resolve(outPath);
  if (dryRun) {
    return { dryRun: true, outputs: [abs] };
  }
  const rendered = renderHtmlToPng({
    html: buildSocialCardHtml(config),
    outPath: abs,
    width: 1280,
    height: 640,
    scale,
  });
  return { ok: true, ...rendered };
}

export function generateLogoLockup(config, { outDir = "assets", prefix = "logo", dryRun = false } = {}) {
  const dir = path.resolve(outDir);
  const darkPath = path.join(dir, `${prefix}-dark.svg`);
  const lightPath = path.join(dir, `${prefix}-light.svg`);
  const relDark = path.posix.join(outDir.replace(/\\/g, "/").replace(/\/$/, ""), `${prefix}-dark.svg`);
  const relLight = path.posix.join(outDir.replace(/\\/g, "/").replace(/\/$/, ""), `${prefix}-light.svg`);

  const snippet = `<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="${relDark}" />
    <img src="${relLight}" alt="${config.name || "Logo"}" width="320" />
  </picture>
</p>`;

  if (dryRun) {
    return { dryRun: true, outputs: [darkPath, lightPath], markdownSnippet: snippet };
  }

  fs.mkdirSync(dir, { recursive: true });
  const darkSvg = buildLogoLockupSvg(config, "dark");
  const lightSvg = buildLogoLockupSvg(config, "light");
  fs.writeFileSync(darkPath, darkSvg, "utf8");
  fs.writeFileSync(lightPath, lightSvg, "utf8");

  return {
    ok: true,
    dark: { path: darkPath, bytes: Buffer.byteLength(darkSvg) },
    light: { path: lightPath, bytes: Buffer.byteLength(lightSvg) },
    markdownSnippet: snippet,
  };
}

export function generateTermDemo(config, { outPath = "assets/terminal-demo.svg", dryRun = false } = {}) {
  const abs = path.resolve(outPath);
  const rel = outPath.replace(/\\/g, "/");
  const snippet = `<p align="center">\n  <img src="${rel}" alt="${config.title || "Terminal demo"}" width="840" />\n</p>`;

  if (dryRun) {
    return { dryRun: true, outputs: [abs], markdownSnippet: snippet };
  }

  fs.mkdirSync(path.dirname(abs), { recursive: true });
  const svg = buildTermDemoSvg(config);
  fs.writeFileSync(abs, svg, "utf8");
  return {
    ok: true,
    path: abs,
    bytes: Buffer.byteLength(svg),
    markdownSnippet: snippet,
  };
}

export function getMachineContract() {
  return {
    name: "launchcraft",
    version: "1.0.0",
    zeroDependencies: true,
    tools: [
      { name: "doctor", description: "Check local Chromium/Edge, Node, git, and optional FFmpeg availability." },
      { name: "audit", description: "Score a repository against the 25-point viral GitHub readiness checklist." },
      { name: "kpi-hero", description: "Render paired dark & light 2x Retina typographic KPI hero PNGs + <picture> HTML." },
      { name: "mockup-3d", description: "Render a dual-theme angled 3D macOS browser mockup PNG." },
      { name: "before-after", description: "Render paired dark & light Before vs. After comparison PNGs." },
      { name: "social-card", description: "Render a 1280x640 GitHub Social Preview / OpenGraph PNG." },
      { name: "logo-lockup", description: "Generate crisp dark & light SVG brand lockups + <picture> HTML." },
      { name: "term-demo", description: "Generate a lightweight looping animated vector SVG terminal demo." },
      { name: "scaffold-manifests", description: "Scaffold multi-agent manifests (.claude-plugin, .codex-plugin, .agents, .cursor, SKILL.md, .gitattributes)." },
    ],
  };
}
