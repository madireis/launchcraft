function esc(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatMetricValue(val, accent) {
  const s = esc(val);
  // Highlight arrow deltas like "70K -> 817" or "70K → 817" with crisp contrast on the after value
  const m = s.match(/^(.+?)\s*(?:-&gt;|→)\s*(.+)$/);
  if (m) {
    return `<span class="val-before">${m[1]}</span><span class="val-arrow">→</span><span class="val-after" style="color:${accent}">${m[2]}</span>`;
  }
  return `<span class="val-after" style="color:${accent}">${s}</span>`;
}

/**
 * Generates an editorial typographic KPI hero banner in Light or Dark mode
 * (inspired by top-converting GitHub hero cards like context-mode).
 */
export function buildKpiHeroHtml(config, theme = "dark") {
  const isDark = theme === "dark";
  const accent = config.accent || (isDark ? "#34d399" : "#059669");
  const name = config.name || "Project Name";
  const repo = config.repo || "owner/repo";
  const headlinePrimary = config.headlinePrimary || "Ship faster without the noise.";
  const headlineSecondary = config.headlineSecondary || "Only the signal comes back.";
  const subtitle = config.subtitle || "Free and local. Zero telemetry. Zero cloud dependencies.";
  const compatibility = config.compatibility || "Works with Claude Code, Codex, Cursor, Gemini CLI, OpenCode, and MCP clients.";
  const metrics = (config.metrics && config.metrics.length ? config.metrics : [
    { label: "Output saved", value: "99.4%", note: "Measured across 36 real runs." },
    { label: "Session tokens", value: "70K -> 817", note: "281 KB raw output folded to 3.2 KB." },
    { label: "Cold start", value: "120 ms", note: "Zero runtime npm dependencies." },
  ]).slice(0, 4);

  const bg = isDark ? "#0d1117" : "#ffffff";
  const dot = isDark ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.06)";
  const fg = isDark ? "#f4f4f5" : "#09090b";
  const fgMuted = isDark ? "#9ca3af" : "#52525b";
  const fgSubtle = isDark ? "#71717a" : "#71717a";
  const cardBg = isDark ? "rgba(24,24,27,0.82)" : "#fafafa";
  const cardBorder = isDark ? "rgba(255,255,255,0.10)" : "#e4e4e7";
  const pillBg = isDark ? "rgba(52,211,153,0.12)" : "rgba(5,150,105,0.08)";
  const pillBorder = isDark ? "rgba(52,211,153,0.28)" : "rgba(5,150,105,0.22)";

  const cols = metrics.length === 4 ? "repeat(4, minmax(0, 1fr))" : `repeat(${metrics.length}, minmax(0, 1fr))`;
  const valFontSize = metrics.length === 4 ? "36px" : "44px";

  const cardsHtml = metrics
    .map(
      (m) => `
      <div class="card">
        <div class="card-label">${esc(m.label)}</div>
        <div class="card-value" style="font-size:${valFontSize}">${formatMetricValue(m.value, accent)}</div>
        <div class="card-note">${esc(m.note || "")}</div>
      </div>`
    )
    .join("");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1280px;
    height: 640px;
    background: ${bg};
    background-image: radial-gradient(${dot} 1px, transparent 1px);
    background-size: 24px 24px;
    color: ${fg};
    font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    padding: 52px 64px 48px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    position: relative;
    overflow: hidden;
  }
  .glow {
    position: absolute;
    top: -140px;
    right: -120px;
    width: 520px;
    height: 520px;
    background: radial-gradient(circle, ${isDark ? "rgba(52,211,153,0.14)" : "rgba(5,150,105,0.07)"} 0%, transparent 70%);
    pointer-events: none;
  }
  .topbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    position: relative;
    z-index: 1;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 24px;
    font-weight: 800;
    letter-spacing: -0.03em;
  }
  .brand-cursor {
    width: 10px;
    height: 24px;
    border-radius: 3px;
    background: ${accent};
    display: inline-block;
  }
  .repo-tag {
    font-family: "JetBrains Mono", "Cascadia Code", "SF Mono", Consolas, monospace;
    font-size: 15px;
    color: ${fgSubtle};
    background: ${cardBg};
    border: 1px solid ${cardBorder};
    padding: 6px 14px;
    border-radius: 999px;
  }
  .hero {
    position: relative;
    z-index: 1;
    margin-top: 8px;
  }
  .headline {
    font-size: 56px;
    line-height: 1.09;
    font-weight: 800;
    letter-spacing: -0.04em;
  }
  .headline-sub {
    color: ${fgMuted};
    display: block;
    margin-top: 4px;
  }
  .subtitle {
    margin-top: 20px;
    font-size: 20px;
    color: ${fgMuted};
    font-weight: 500;
  }
  .compat {
    margin-top: 12px;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-family: "JetBrains Mono", "Cascadia Code", Consolas, monospace;
    font-size: 13.5px;
    color: ${isDark ? "#a7f3d0" : "#065f46"};
    background: ${pillBg};
    border: 1px solid ${pillBorder};
    padding: 6px 14px;
    border-radius: 8px;
  }
  .grid {
    display: grid;
    grid-template-columns: ${cols};
    gap: 20px;
    position: relative;
    z-index: 1;
    margin-top: 26px;
  }
  .card {
    background: ${cardBg};
    border: 1px solid ${cardBorder};
    border-radius: 16px;
    padding: 24px 26px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-height: 176px;
  }
  .card-label {
    font-family: "JetBrains Mono", "Cascadia Code", Consolas, monospace;
    font-size: 13px;
    color: ${fgSubtle};
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .card-value {
    font-weight: 800;
    letter-spacing: -0.035em;
    margin: 12px 0;
    line-height: 1.05;
    display: flex;
    align-items: baseline;
    gap: 10px;
    flex-wrap: nowrap;
    white-space: nowrap;
  }
  .val-before { color: ${fg}; }
  .val-arrow { color: ${fgSubtle}; font-size: 0.72em; font-weight: 600; }
  .card-note {
    font-family: "JetBrains Mono", "Cascadia Code", Consolas, monospace;
    font-size: 12.5px;
    line-height: 1.45;
    color: ${fgSubtle};
  }
</style>
</head>
<body>
  <div class="glow"></div>
  <div class="topbar">
    <div class="brand">${esc(name)}<span class="brand-cursor"></span></div>
    <div class="repo-tag">github.com/${esc(repo)}</div>
  </div>
  <div class="hero">
    <div class="headline">
      ${esc(headlinePrimary)}
      <span class="headline-sub">${esc(headlineSecondary)}</span>
    </div>
    <div class="subtitle">${esc(subtitle)}</div>
    <div class="compat">${esc(compatibility)}</div>
  </div>
  <div class="grid">
    ${cardsHtml}
  </div>
</body>
</html>`;
}
