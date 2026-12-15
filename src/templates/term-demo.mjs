function esc(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const COLOR_MAP = {
  cmd: "#f8fafc",
  prompt: "#34d399",
  muted: "#94a3b8",
  ok: "#34d399",
  warn: "#fbbf24",
  err: "#f87171",
  accent: "#38bdf8",
  violet: "#c084fc",
};

/**
 * Builds a zero-dependency, ultra-crisp looping animated SVG terminal demo
 * that works natively inside GitHub READMEs (tiny KB footprint vs multi-MB blurry GIFs).
 */
export function buildTermDemoSvg(config) {
  const title = config.title || "launchcraft — terminal demo";
  const width = config.width || 880;
  const lineHeight = 26;
  const lines = config.lines && config.lines.length
    ? config.lines
    : [
        { type: "cmd", text: "npx launchcraft doctor", delay: 0.2 },
        { type: "ok", text: "✓ Browser detected: msedge (2x Retina headless) · 0 runtime deps", delay: 0.9 },
        { type: "cmd", text: "npx launchcraft audit .", delay: 1.8 },
        { type: "accent", text: "  Score: 25/25 (100%) — Trending Ready", delay: 2.5 },
        { type: "ok", text: "  ✓ Dual dark/light <picture> hero  ✓ Multi-agent manifests  ✓ Benchmarks", delay: 3.0 },
        { type: "cmd", text: "npx launchcraft kpi-hero examples/kpi-hero.json --out assets/", delay: 4.0 },
        { type: "ok", text: "✓ Rendered assets/hero-dark.png (2560x1280) in 480ms", delay: 4.8 },
        { type: "ok", text: "✓ Rendered assets/hero-light.png (2560x1280) in 460ms", delay: 5.3 },
      ];

  const height = Math.max(260, 74 + lines.length * lineHeight + 28);
  const maxDelay = Math.max(...lines.map((l) => l.delay ?? 0), 1);
  const totalDur = Number((maxDelay + 3.8).toFixed(2));

  const styles = [];
  const lineEls = [];

  lines.forEach((line, idx) => {
    const y = 78 + idx * lineHeight;
    const startSec = line.delay ?? idx * 0.65;
    const pctStart = Math.min(95, (startSec / totalDur) * 100);
    const pctVis = Math.min(96, pctStart + 1.2);
    const cls = `l${idx}`;
    styles.push(`
      .${cls} { opacity: 0; animation: show-${cls} ${totalDur}s linear infinite; }
      @keyframes show-${cls} {
        0%, ${pctStart.toFixed(2)}% { opacity: 0; }
        ${pctVis.toFixed(2)}%, 94% { opacity: 1; }
        98%, 100% { opacity: 0; }
      }`);

    if (line.type === "cmd") {
      lineEls.push(
        `<g class="${cls}"><text x="26" y="${y}" fill="${COLOR_MAP.prompt}" font-weight="700">$</text><text x="44" y="${y}" fill="${COLOR_MAP.cmd}" font-weight="600">${esc(line.text)}</text></g>`
      );
    } else {
      const fill = COLOR_MAP[line.type] || COLOR_MAP.muted;
      lineEls.push(
        `<g class="${cls}"><text x="26" y="${y}" fill="${fill}">${esc(line.text)}</text></g>`
      );
    }
  });

  const cursorY = 78 + lines.length * lineHeight - 13;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" role="img" aria-label="${esc(title)}">
  <style>
    text {
      font-family: "JetBrains Mono", "Cascadia Code", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 14px;
    }
    .cursor {
      animation: blink 1s step-end infinite;
    }
    @keyframes blink {
      0%, 50% { opacity: 1; }
      51%, 100% { opacity: 0; }
    }
    ${styles.join("")}
  </style>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="14" fill="#0b101b" stroke="#1e293b" />
  <path d="M1 14C1 6.82 6.82 1 14 1H${width - 14}C${width - 6.82} 1 ${width - 1} 6.82 ${width - 1} 14V40H1V14Z" fill="#111827" />
  <line x1="1" y1="40.5" x2="${width - 1}" y2="40.5" stroke="#1e293b" />
  <circle cx="24" cy="20" r="6" fill="#ef4444" />
  <circle cx="44" cy="20" r="6" fill="#f59e0b" />
  <circle cx="64" cy="20" r="6" fill="#22c55e" />
  <text x="${Math.round(width / 2)}" y="25" text-anchor="middle" fill="#94a3b8" font-size="12.5">${esc(title)}</text>
  ${lineEls.join("\n  ")}
  <rect class="cursor" x="26" y="${cursorY}" width="9" height="16" rx="2" fill="#34d399" />
</svg>`;
}
