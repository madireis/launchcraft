function esc(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Generates crisp adaptive SVG brand lockups (dark & light) with geometric emblem.
 */
export function buildLogoLockupSvg(config, theme = "dark") {
  const isDark = theme === "dark";
  const name = config.name || "LaunchCraft";
  const accentA = config.accent || "#34d399";
  const accentB = config.accentSecondary || "#38bdf8";
  const textFill = isDark ? "#f8fafc" : "#09090b";
  const subFill = isDark ? "#94a3b8" : "#52525b";
  const tag = config.badge || "OSS STUDIO";
  const textWidth = Math.round(name.length * 19.5);
  const pillX = 86 + textWidth + 16;
  const width = tag ? pillX + 108 : 86 + textWidth + 16;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="80" viewBox="0 0 ${width} 80" fill="none" role="img" aria-label="${esc(name)}">
  <defs>
    <linearGradient id="lc-grad-${theme}" x1="8" y1="8" x2="64" y2="72" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${accentA}" />
      <stop offset="100%" stop-color="${accentB}" />
    </linearGradient>
  </defs>
  <rect x="8" y="10" width="60" height="60" rx="16" fill="url(#lc-grad-${theme})" />
  <path d="M26 50V26H34V43H49V50H26Z" fill="#090d16" />
  <circle cx="49" cy="29" r="5" fill="#090d16" />
  <text x="86" y="51" fill="${textFill}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, Helvetica, Arial, sans-serif" font-size="38" font-weight="800" letter-spacing="-1.2">${esc(name)}</text>
  ${
    tag
      ? `<rect x="${pillX}" y="25" width="98" height="28" rx="14" fill="${isDark ? "rgba(52,211,153,0.14)" : "rgba(5,150,105,0.10)"}" stroke="${isDark ? "rgba(52,211,153,0.4)" : "rgba(5,150,105,0.35)"}" />
  <text x="${pillX + 49}" y="43" text-anchor="middle" fill="${subFill}" font-family="'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="11" font-weight="700" letter-spacing="0.6">${esc(tag)}</text>`
      : ""
  }
</svg>`;
}
