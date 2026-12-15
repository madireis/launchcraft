function esc(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Generates a crisp Before vs. After comparison graphic in light or dark mode.
 */
export function buildBeforeAfterHtml(config, theme = "dark") {
  const isDark = theme === "dark";
  const title = config.title || "Before vs. After";
  const subtitle = config.subtitle || "Measured difference on the exact same repository.";
  const before = config.before || {
    badge: "WITHOUT",
    headline: "Manual launch assets",
    metric: "4+ hours",
    points: [
      "300 MB Playwright / Puppeteer download or manual Figma",
      "Single light PNG breaks on GitHub dark mode",
      "No structured viral readiness check",
      "Manual OBS recording and clunky GIF compression",
    ],
  };
  const after = config.after || {
    badge: "WITH LAUNCHCRAFT",
    headline: "One local command",
    metric: "3.2 sec",
    points: [
      "0 npm runtime dependencies — uses existing Chrome/Edge",
      "Adaptive dark + light 2x Retina PNGs + <picture> HTML",
      "Deterministic 25-point viral audit with JSON agent fixes",
      "Crisp 12 KB animated vector SVG terminal demos",
    ],
  };

  const bg = isDark ? "#0d1117" : "#ffffff";
  const fg = isDark ? "#f4f4f5" : "#09090b";
  const muted = isDark ? "#9ca3af" : "#52525b";
  const panelBeforeBg = isDark ? "rgba(239,68,68,0.06)" : "#fef2f2";
  const panelBeforeBorder = isDark ? "rgba(239,68,68,0.28)" : "#fecaca";
  const panelAfterBg = isDark ? "rgba(16,185,129,0.08)" : "#ecfdf5";
  const panelAfterBorder = isDark ? "rgba(16,185,129,0.38)" : "#a7f3d0";
  const red = isDark ? "#f87171" : "#dc2626";
  const green = isDark ? "#34d399" : "#059669";

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1200px;
    height: 580px;
    background: ${bg};
    color: ${fg};
    font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    padding: 44px 52px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .header { text-align: center; }
  .header h1 { font-size: 36px; font-weight: 800; letter-spacing: -0.035em; }
  .header p { margin-top: 8px; font-size: 16px; color: ${muted}; }
  .cols {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 28px;
    margin-top: 28px;
    flex: 1;
  }
  .panel {
    border-radius: 18px;
    padding: 30px 32px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .panel-before { background: ${panelBeforeBg}; border: 1.5px solid ${panelBeforeBorder}; }
  .panel-after { background: ${panelAfterBg}; border: 1.5px solid ${panelAfterBorder}; }
  .top {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .badge {
    font-family: "JetBrains Mono", Consolas, monospace;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.06em;
    padding: 5px 12px;
    border-radius: 999px;
  }
  .badge-b { background: rgba(239,68,68,0.16); color: ${red}; }
  .badge-a { background: rgba(16,185,129,0.18); color: ${green}; }
  .metric {
    font-size: 30px;
    font-weight: 800;
    letter-spacing: -0.03em;
  }
  .panel h2 {
    margin-top: 16px;
    font-size: 26px;
    font-weight: 800;
    letter-spacing: -0.025em;
  }
  ul {
    list-style: none;
    margin-top: 20px;
    display: flex;
    flex-direction: column;
    gap: 13px;
    flex: 1;
  }
  li {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    font-size: 16px;
    line-height: 1.45;
    color: ${isDark ? "#e4e4e7" : "#27272a"};
  }
  .sym {
    font-family: "JetBrains Mono", Consolas, monospace;
    font-weight: 800;
    font-size: 16px;
    flex-shrink: 0;
    margin-top: 1px;
  }
</style>
</head>
<body>
  <div class="header">
    <h1>${esc(title)}</h1>
    <p>${esc(subtitle)}</p>
  </div>
  <div class="cols">
    <div class="panel panel-before">
      <div>
        <div class="top">
          <span class="badge badge-b">${esc(before.badge)}</span>
          <span class="metric" style="color:${red}">${esc(before.metric)}</span>
        </div>
        <h2>${esc(before.headline)}</h2>
        <ul>
          ${(before.points || []).map((p) => `<li><span class="sym" style="color:${red}">✕</span><span>${esc(p)}</span></li>`).join("")}
        </ul>
      </div>
    </div>
    <div class="panel panel-after">
      <div>
        <div class="top">
          <span class="badge badge-a">${esc(after.badge)}</span>
          <span class="metric" style="color:${green}">${esc(after.metric)}</span>
        </div>
        <h2>${esc(after.headline)}</h2>
        <ul>
          ${(after.points || []).map((p) => `<li><span class="sym" style="color:${green}">✓</span><span>${esc(p)}</span></li>`).join("")}
        </ul>
      </div>
    </div>
  </div>
</body>
</html>`;
}
