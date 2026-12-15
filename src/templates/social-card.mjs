function esc(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Generates a 1280x640 GitHub Social Preview / OpenGraph card with safe social-crop margins.
 */
export function buildSocialCardHtml(config) {
  const name = config.name || "LaunchCraft";
  const repo = config.repo || "owner/launchcraft";
  const tagline = config.tagline || "Local GitHub Launch Studio for Coding Agents";
  const install = config.install || "npx launchcraft audit .";
  const accent = config.accent || "#34d399";
  const stats = (config.stats || ["0 Runtime Deps", "2x Retina Dark+Light", "25-Point Viral Audit", "Native MCP"]).slice(0, 4);

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1280px;
    height: 640px;
    background: #090d16;
    background-image:
      radial-gradient(circle at 82% 20%, rgba(52,211,153,0.18), transparent 48%),
      radial-gradient(circle at 18% 85%, rgba(56,189,248,0.14), transparent 46%),
      linear-gradient(rgba(148,163,184,0.05) 1px, transparent 1px),
      linear-gradient(90deg, rgba(148,163,184,0.05) 1px, transparent 1px);
    background-size: 100% 100%, 100% 100%, 32px 32px, 32px 32px;
    color: #f8fafc;
    font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    padding: 68px 80px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .top {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 16px;
  }
  .badge-icon {
    width: 52px;
    height: 52px;
    border-radius: 14px;
    background: linear-gradient(135deg, ${accent}, #38bdf8);
    color: #030712;
    font-size: 26px;
    font-weight: 900;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .brand-name {
    font-size: 32px;
    font-weight: 800;
    letter-spacing: -0.03em;
  }
  .repo {
    font-family: "JetBrains Mono", Consolas, monospace;
    font-size: 18px;
    color: #94a3b8;
    padding: 8px 16px;
    border-radius: 999px;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.12);
  }
  .mid h1 {
    font-size: 58px;
    line-height: 1.1;
    font-weight: 800;
    letter-spacing: -0.04em;
    max-width: 1040px;
  }
  .stats {
    display: flex;
    flex-wrap: wrap;
    gap: 14px;
    margin-top: 28px;
  }
  .stat {
    font-family: "JetBrains Mono", Consolas, monospace;
    font-size: 15px;
    font-weight: 600;
    color: #e2e8f0;
    background: rgba(15,23,42,0.85);
    border: 1px solid rgba(52,211,153,0.32);
    border-radius: 10px;
    padding: 10px 18px;
  }
  .cmd {
    display: inline-flex;
    align-items: center;
    gap: 14px;
    background: rgba(15,23,42,0.92);
    border: 1px solid rgba(148,163,184,0.22);
    border-radius: 14px;
    padding: 16px 24px;
    font-family: "JetBrains Mono", Consolas, monospace;
    font-size: 21px;
    width: fit-content;
  }
  .prompt { color: ${accent}; font-weight: 800; }
</style>
</head>
<body>
  <div class="top">
    <div class="brand">
      <div class="badge-icon">${esc(name.slice(0, 1).toUpperCase())}</div>
      <div class="brand-name">${esc(name)}</div>
    </div>
    <div class="repo">github.com/${esc(repo)}</div>
  </div>
  <div class="mid">
    <h1>${esc(tagline)}</h1>
    <div class="stats">
      ${stats.map((s) => `<div class="stat">${esc(s)}</div>`).join("")}
    </div>
  </div>
  <div class="cmd"><span class="prompt">$</span><span>${esc(install)}</span></div>
</body>
</html>`;
}
