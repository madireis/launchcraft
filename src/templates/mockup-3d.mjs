import { imageFileToDataUri } from "../browser.mjs";

function esc(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function defaultPreviewCanvas(config, mode) {
  const isDark = mode === "dark";
  const bg = isDark ? "#0c111d" : "#ffffff";
  const card = isDark ? "#131b2e" : "#f8fafc";
  const border = isDark ? "rgba(56,189,248,0.28)" : "#cbd5e1";
  const text = isDark ? "#e2e8f0" : "#0f172a";
  const sub = isDark ? "#94a3b8" : "#475569";
  const items = config.previewItems || [
    { group: "Input", title: "benchmark.json", sub: "3 KPI cards + repo metadata", accent: "#38bdf8" },
    { group: "Renderer", title: "Local Chromium 2x", sub: "Zero Playwright · Zero Cloud", accent: "#34d399" },
    { group: "Outputs", title: "hero-dark + light", sub: "Adaptive <picture> HTML", accent: "#a78bfa" },
    { group: "Audit", title: "25-Point Score", sub: "JSON fixes for coding agents", accent: "#fb923c" },
  ];
  return `
  <div style="width:100%;height:100%;background:${bg};background-image:radial-gradient(${isDark ? "rgba(148,163,184,0.12)" : "rgba(15,23,42,0.06)"} 1px, transparent 1px);background-size:18px 18px;padding:28px;display:flex;flex-direction:column;justify-content:space-between;color:${text};font-family:Inter,system-ui,sans-serif;">
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <div style="font-weight:700;font-size:15px;display:flex;align-items:center;gap:8px;">
        <span style="width:9px;height:9px;border-radius:99px;background:#34d399;display:inline-block;"></span>
        ${esc(config.canvasTitle || config.name || "Workspace Preview")}
      </div>
      <div style="display:flex;gap:8px;font-size:11px;font-family:monospace;">
        <span style="padding:4px 10px;border-radius:6px;background:${isDark ? "#1e293b" : "#e2e8f0"};color:${text};font-weight:700;">${isDark ? "Dark" : "Light"}</span>
        <span style="padding:4px 10px;border-radius:6px;border:1px solid ${border};color:${sub};">Export 2x PNG</span>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:16px 0;">
      ${items
        .slice(0, 4)
        .map(
          (it) => `
        <div style="background:${card};border:1px solid ${it.accent || border};border-radius:12px;padding:16px;box-shadow:0 6px 20px rgba(0,0,0,${isDark ? "0.25" : "0.05"});">
          <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:${it.accent || sub};font-family:monospace;font-weight:700;">${esc(it.group)}</div>
          <div style="font-size:17px;font-weight:700;margin-top:6px;">${esc(it.title)}</div>
          <div style="font-size:12px;color:${sub};margin-top:4px;">${esc(it.sub)}</div>
        </div>`
        )
        .join("")}
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;padding:12px 16px;background:${card};border:1px solid ${border};border-radius:10px;font-family:monospace;font-size:12px;color:${sub};">
      <span>$ ${esc(config.commandHint || "npx launchcraft audit . --json")}</span>
      <span style="color:#34d399;font-weight:700;">PASS · 25/25</span>
    </div>
  </div>`;
}

/**
 * Generates an archify-inspired dual-theme angled 3D macOS browser mockup hero.
 */
export function buildMockup3dHtml(config) {
  const name = config.name || "LaunchCraft";
  const headline = config.headline || "From plain repo to";
  const headlineAccent = config.headlineAccent || "trending launch kit.";
  const description =
    config.description ||
    "Generate dual dark/light hero graphics, KPI cards, and viral readiness audits locally with zero cloud dependencies.";
  const urlBar = config.urlBar || "launchcraft.dev";
  const accent = config.accent || "#38bdf8";
  const pills = (config.pills || ["Zero Deps", "2x Retina", "Dark + Light", "MCP Ready"]).slice(0, 4);

  const darkContent = config.darkImage
    ? `<img src="${imageFileToDataUri(config.darkImage)}" style="width:100%;height:100%;object-fit:cover;display:block;" />`
    : defaultPreviewCanvas(config, "dark");

  const lightContent = config.lightImage
    ? `<img src="${imageFileToDataUri(config.lightImage)}" style="width:100%;height:100%;object-fit:cover;display:block;" />`
    : defaultPreviewCanvas(config, "light");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1280px;
    height: 680px;
    background: radial-gradient(circle at 72% 42%, #112240 0%, #060b16 62%, #030712 100%);
    color: #f8fafc;
    font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    display: flex;
    align-items: center;
    padding: 52px 44px 52px 62px;
    overflow: hidden;
    position: relative;
  }
  .grid-bg {
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(rgba(148,163,184,0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(148,163,184,0.04) 1px, transparent 1px);
    background-size: 36px 36px;
    pointer-events: none;
  }
  .left {
    width: 390px;
    flex-shrink: 0;
    z-index: 2;
    padding-right: 26px;
  }
  .logo-row {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 28px;
  }
  .logo-mark {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    background: linear-gradient(135deg, ${accent}, #34d399);
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 900;
    color: #030712;
    font-size: 18px;
    box-shadow: 0 0 24px rgba(56,189,248,0.35);
  }
  .logo-text {
    font-size: 28px;
    font-weight: 800;
    letter-spacing: -0.03em;
  }
  h1 {
    font-size: 42px;
    line-height: 1.12;
    font-weight: 800;
    letter-spacing: -0.035em;
  }
  .accent {
    color: ${accent};
    display: block;
    margin-top: 4px;
  }
  .desc {
    margin-top: 20px;
    font-family: "JetBrains Mono", "Cascadia Code", Consolas, monospace;
    font-size: 14px;
    line-height: 1.65;
    color: #94a3b8;
  }
  .pills {
    margin-top: 30px;
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }
  .pill {
    font-family: "JetBrains Mono", Consolas, monospace;
    font-size: 12px;
    color: #e2e8f0;
    background: rgba(255,255,255,0.06);
    border: 1px solid rgba(255,255,255,0.12);
    border-radius: 999px;
    padding: 6px 12px;
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .dot {
    width: 7px;
    height: 7px;
    border-radius: 99px;
    background: ${accent};
  }
  .stage {
    flex: 1;
    height: 540px;
    position: relative;
    perspective: 1500px;
    z-index: 2;
  }
  .win {
    position: absolute;
    border-radius: 16px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  .win-light {
    width: 600px;
    height: 440px;
    top: 56px;
    left: 230px;
    background: #ffffff;
    border: 1px solid rgba(255,255,255,0.65);
    box-shadow: 0 30px 80px rgba(0,0,0,0.55);
    transform: rotateY(-10deg) rotateX(2deg);
    z-index: 1;
  }
  .win-dark {
    width: 660px;
    height: 475px;
    top: 30px;
    left: 14px;
    background: #0c111d;
    border: 1px solid rgba(148,163,184,0.28);
    box-shadow: 0 38px 90px rgba(0,0,0,0.75), 0 0 0 1px rgba(56,189,248,0.15);
    transform: rotateY(-11deg) rotateX(2.5deg);
    z-index: 2;
  }
  .chrome {
    height: 38px;
    padding: 0 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
  }
  .chrome-dark {
    background: #111827;
    border-bottom: 1px solid rgba(255,255,255,0.08);
  }
  .chrome-light {
    background: #f1f5f9;
    border-bottom: 1px solid #e2e8f0;
  }
  .lights {
    display: flex;
    gap: 7px;
  }
  .lights span {
    width: 11px;
    height: 11px;
    border-radius: 99px;
    display: inline-block;
  }
  .url {
    font-family: "JetBrains Mono", Consolas, monospace;
    font-size: 11.5px;
    padding: 4px 24px;
    border-radius: 6px;
  }
  .url-dark { background: rgba(255,255,255,0.06); color: #94a3b8; }
  .url-light { background: #ffffff; color: #475569; border: 1px solid #e2e8f0; }
  .viewport {
    flex: 1;
    overflow: hidden;
  }
</style>
</head>
<body>
  <div class="grid-bg"></div>
  <div class="left">
    <div class="logo-row">
      <div class="logo-mark">${esc(name.slice(0, 1).toUpperCase())}</div>
      <div class="logo-text">${esc(name)}</div>
    </div>
    <h1>${esc(headline)}<span class="accent">${esc(headlineAccent)}</span></h1>
    <div class="desc">${esc(description)}</div>
    <div class="pills">
      ${pills.map((p) => `<div class="pill"><span class="dot"></span>${esc(p)}</div>`).join("")}
    </div>
  </div>
  <div class="stage">
    <div class="win win-light">
      <div class="chrome chrome-light">
        <div class="lights">
          <span style="background:#ef4444"></span>
          <span style="background:#f59e0b"></span>
          <span style="background:#22c55e"></span>
        </div>
        <div class="url url-light">${esc(urlBar)} · light</div>
        <div style="width:40px"></div>
      </div>
      <div class="viewport">${lightContent}</div>
    </div>
    <div class="win win-dark">
      <div class="chrome chrome-dark">
        <div class="lights">
          <span style="background:#ef4444"></span>
          <span style="background:#f59e0b"></span>
          <span style="background:#22c55e"></span>
        </div>
        <div class="url url-dark">${esc(urlBar)}</div>
        <div style="width:40px"></div>
      </div>
      <div class="viewport">${darkContent}</div>
    </div>
  </div>
</body>
</html>`;
}
