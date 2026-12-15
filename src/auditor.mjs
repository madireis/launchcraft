import fs from "node:fs";
import path from "node:path";

function exists(root, rel) {
  return fs.existsSync(path.join(root, rel));
}

function existsAny(root, rels) {
  return rels.some((r) => exists(root, r));
}

function findLocalBrokenImages(root, readme) {
  const broken = [];
  const refs = new Set();
  for (const m of readme.matchAll(/!\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
    refs.add(m[1]);
  }
  for (const m of readme.matchAll(/(?:src|srcset)=["']([^"']+)["']/gi)) {
    refs.add(m[1]);
  }
  for (const raw of refs) {
    const clean = raw.split("#")[0].split("?")[0].trim();
    if (!clean || /^https?:\/\//i.test(clean) || clean.startsWith("data:") || clean.startsWith("mailto:")) {
      continue;
    }
    const target = path.resolve(root, clean);
    if (!fs.existsSync(target)) {
      broken.push(clean);
    }
  }
  return broken;
}

/**
 * Deterministic 25-point viral readiness audit derived from empirical analysis
 * of GitHub Trending Daily, Weekly, and Monthly repositories.
 */
export function auditRepository(targetDir = ".") {
  const root = path.resolve(targetDir);
  if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
    throw new Error(`Directory not found: ${root}`);
  }

  const readmeName = ["README.md", "readme.md", "Readme.md"].find((f) => exists(root, f)) || null;
  const readme = readmeName ? fs.readFileSync(path.join(root, readmeName), "utf8") : "";
  const low = readme.toLowerCase();
  const words = readme ? readme.trim().split(/\s+/).filter(Boolean).length : 0;

  const imgTags = [...readme.matchAll(/<img\b[^>]*src=["']([^"']+)["']/gi)].map((m) => m[1]);
  const mdImgs = [...readme.matchAll(/!\[[^\]]*\]\(([^)\s]+)/g)].map((m) => m[1]);
  const allImgs = [...new Set([...imgTags, ...mdImgs])];
  const badgeImgs = allImgs.filter((u) => /shields\.io|badgen\.net|badge|actions\/workflows|trendshift\.io|skills\.sh/i.test(u));
  const contentVisuals = allImgs.filter((u) => !badgeImgs.includes(u));
  const brokenImages = findLocalBrokenImages(root, readme);

  let pkg = null;
  if (exists(root, "package.json")) {
    try {
      pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
    } catch {
      pkg = null;
    }
  }

  const hasWorkflow =
    exists(root, ".github/workflows") &&
    fs.readdirSync(path.join(root, ".github/workflows")).some((f) => /\.ya?ml$/i.test(f));

  const agentCount = [
    /claude code/i,
    /\bcodex\b/i,
    /\bcursor\b/i,
    /gemini cli/i,
    /\bopencode\b/i,
    /\bcopilot\b/i,
    /\bantigravity\b/i,
    /\bkiro\b/i,
    /\bwindsurf\b/i,
  ].filter((re) => re.test(readme)).length;

  const hasSkillFile =
    exists(root, "SKILL.md") ||
    (exists(root, "skills") &&
      fs
        .readdirSync(path.join(root, "skills"), { withFileTypes: true })
        .some((d) => d.isDirectory() && exists(root, path.join("skills", d.name, "SKILL.md"))));

  const checks = [
    {
      id: "readme-present",
      category: "README",
      title: "README.md exists and has substantive depth (>= 400 words)",
      pass: Boolean(readmeName) && words >= 400,
      detail: readmeName ? `${readmeName} (${words} words)` : "Missing README.md",
      fix: "Write a scannable README (target 900-2,500 words) covering hook, visuals, quickstart, proof, and architecture.",
    },
    {
      id: "centered-hero",
      category: "README",
      title: "Centered above-the-fold HTML hero block",
      pass: /align=["']center["']/i.test(readme.slice(0, 1800)),
      detail: /align=["']center["']/i.test(readme.slice(0, 1800)) ? "Found centered hero block" : "No centered hero in top 1,800 chars",
      fix: 'Wrap your logo, 1-line hook, badges, and hero graphic in <div align="center"> at the top of README.md.',
    },
    {
      id: "dark-light-picture",
      category: "Visuals",
      title: "Adaptive dark/light <picture> media query",
      pass: /prefers-color-scheme:\s*dark/i.test(readme),
      detail: /prefers-color-scheme:\s*dark/i.test(readme) ? "Uses prefers-color-scheme dark/light switching" : "Missing dark/light <picture>",
      fix: "Run `launchcraft kpi-hero` or `launchcraft logo-lockup` to emit dual dark/light assets with a <picture> block.",
    },
    {
      id: "hero-visual",
      category: "Visuals",
      title: "At least 1 non-badge visual asset in README",
      pass: contentVisuals.length >= 1,
      detail: `${contentVisuals.length} visual asset(s) detected`,
      fix: "Generate a hero banner, 3D mockup, or animated terminal demo using `launchcraft` and embed it above the fold.",
    },
    {
      id: "multi-visuals",
      category: "Visuals",
      title: "Rich visual proof (>= 3 non-badge visuals)",
      pass: contentVisuals.length >= 3,
      detail: `${contentVisuals.length} visual asset(s) (target >= 3)`,
      fix: "Add a KPI hero, a before/after visual, and an animated terminal demo SVG.",
    },
    {
      id: "no-broken-images",
      category: "Visuals",
      title: "Zero broken local image/asset references in README",
      pass: brokenImages.length === 0,
      detail: brokenImages.length === 0 ? "All local asset paths exist" : `Broken: ${brokenImages.join(", ")}`,
      fix: "Generate or fix missing local asset paths referenced in README.md.",
    },
    {
      id: "badge-strip",
      category: "README",
      title: "Curated badge strip (2-12 badges)",
      pass: badgeImgs.length >= 2 && badgeImgs.length <= 14,
      detail: `${badgeImgs.length} badge(s)`,
      fix: "Add 4-7 uniform flat-square badges (License, CI, Version/npm, Agents supported, Zero Deps).",
    },
    {
      id: "quantified-metrics",
      category: "Copywriting",
      title: "Hard quantified metrics or benchmark numbers",
      pass: /(\d+(\.\d+)?x\b|\d+(\.\d+)?%|\b\d+\s*(ms|mb|kb|tools|skills|checks|agents)\b|benchmark)/i.test(readme),
      detail: "Checks for concrete numbers (%, ms, MB, tool counts, benchmarks)",
      fix: "Replace vague adjectives with concrete measured numbers (e.g., `0 runtime deps`, `480 ms render`, `25 checks`).",
    },
    {
      id: "markdown-table",
      category: "Copywriting",
      title: "Structured Markdown comparison or feature table",
      pass: /^\|.+\|\s*\r?\n\|[-: |]+\|/m.test(readme),
      detail: /^\|.+\|\s*\r?\n\|[-: |]+\|/m.test(readme) ? "Markdown table found" : "No Markdown table found",
      fix: "Add a crisp table comparing commands, features, or Before vs. After metrics.",
    },
    {
      id: "before-after-contrast",
      category: "Copywriting",
      title: "Explicit Before/After or Comparison framing",
      pass: /(before\s*[/&vs.]+\s*after|with\s+vs\.?\s+without|how it compares|without\s+\w+\s+vs)/i.test(readme),
      detail: "Checks for clear contrast framing",
      fix: "Add a `## Before / After` or `## How it compares` section showing concrete value.",
    },
    {
      id: "trust-signals",
      category: "Copywriting",
      title: "Preemptive trust & privacy line (local / zero telemetry / no cloud)",
      pass: /(zero telemetry|no cloud|no api key|local-first|100% local|runs locally|zero runtime dep|zero dep)/i.test(readme),
      detail: "Checks for explicit anti-objection trust phrasing",
      fix: "State clearly near the top: e.g., '100% local · Zero telemetry · No cloud · No API keys.'",
    },
    {
      id: "oneliner-install",
      category: "Conversion",
      title: "Copy-pasteable 1-line install command",
      pass: /(npx |npm i|pnpm |bunx |uvx |pip install|cargo install|brew install|curl -fsSL|irm |\/plugin )/i.test(readme),
      detail: "Checks for quick-start install command",
      fix: "Put a single copy-pasteable install/run command (`npx`, `uvx`, `/plugin`, or `curl | sh`) within the first 2 screens.",
    },
    {
      id: "multi-agent-compat",
      category: "Distribution",
      title: "Multi-agent compatibility (>= 3 major coding agents mentioned)",
      pass: agentCount >= 3,
      detail: `${agentCount} agent ecosystems mentioned`,
      fix: "Support and document Claude Code, Codex, Cursor, Gemini CLI, OpenCode, and generic MCP.",
    },
    {
      id: "multilingual-readme",
      category: "Distribution",
      title: "Multilingual README translations linked (e.g. 中文 / 日本語)",
      pass: /(readme[._-](zh|cn|ja|jp|ko|es|fr|de)|中文|日本語|한국어)/i.test(readme),
      detail: /(readme[._-](zh|cn|ja|jp|ko|es|fr|de)|中文|日本語|한국어)/i.test(readme) ? "Found i18n README links" : "English only",
      fix: "Add `docs/readme/README.zh-CN.md` and `README.ja.md` and link them in the top bar.",
    },
    {
      id: "license-file",
      category: "Repo Hygiene",
      title: "Open-source LICENSE file present",
      pass: existsAny(root, ["LICENSE", "LICENSE.md", "LICENSE.txt", "COPYING"]),
      detail: existsAny(root, ["LICENSE", "LICENSE.md", "LICENSE.txt", "COPYING"]) ? "LICENSE present" : "Missing LICENSE",
      fix: "Add an MIT or Apache-2.0 LICENSE file.",
    },
    {
      id: "gitattributes-linguist",
      category: "Repo Hygiene",
      title: ".gitattributes Linguist hygiene configured",
      pass: exists(root, ".gitattributes") && /linguist-/i.test(fs.readFileSync(path.join(root, ".gitattributes"), "utf8")),
      detail: exists(root, ".gitattributes") ? ".gitattributes present" : "Missing .gitattributes",
      fix: "Add `.gitattributes` marking `docs/**`, `site/**`, and `assets/**` as `linguist-documentation` or `linguist-vendored`.",
    },
    {
      id: "gitignore-clean",
      category: "Repo Hygiene",
      title: ".gitignore present",
      pass: exists(root, ".gitignore"),
      detail: exists(root, ".gitignore") ? ".gitignore present" : "Missing .gitignore",
      fix: "Add a clean `.gitignore`.",
    },
    {
      id: "claude-plugin-manifest",
      category: "Agent Packaging",
      title: "Claude Code plugin + marketplace manifests (.claude-plugin/)",
      pass: exists(root, ".claude-plugin/plugin.json") && exists(root, ".claude-plugin/marketplace.json"),
      detail: exists(root, ".claude-plugin/plugin.json") ? "Found .claude-plugin manifests" : "Missing .claude-plugin/",
      fix: "Run `launchcraft scaffold-manifests` to create `.claude-plugin/plugin.json` and `marketplace.json`.",
    },
    {
      id: "universal-plugin-schema",
      category: "Agent Packaging",
      title: "Cross-agent manifests (plugin.json / .codex-plugin / .agents)",
      pass: exists(root, "plugin.json") && existsAny(root, [".codex-plugin/plugin.json", ".agents/plugins/marketplace.json"]),
      detail: exists(root, "plugin.json") ? "Found cross-agent manifests" : "Missing root plugin.json / .codex-plugin",
      fix: "Run `launchcraft scaffold-manifests` to add `plugin.json`, `.codex-plugin/`, and `.agents/plugins/`.",
    },
    {
      id: "agent-skill-spec",
      category: "Agent Packaging",
      title: "Open Agent Skill file (SKILL.md)",
      pass: hasSkillFile,
      detail: hasSkillFile ? "SKILL.md present" : "Missing SKILL.md",
      fix: "Add `skills/<name>/SKILL.md` with YAML frontmatter (`name`, `description`) so `npx skills add` discovers it.",
    },
    {
      id: "agents-claude-md",
      category: "Agent Packaging",
      title: "Repository agent guidance (AGENTS.md or CLAUDE.md)",
      pass: existsAny(root, ["AGENTS.md", "CLAUDE.md"]),
      detail: existsAny(root, ["AGENTS.md", "CLAUDE.md"]) ? "Found AGENTS.md / CLAUDE.md" : "Missing AGENTS.md / CLAUDE.md",
      fix: "Add `AGENTS.md` (and `CLAUDE.md`) explaining project layout, test commands, and invariants.",
    },
    {
      id: "tests-present",
      category: "Engineering Proof",
      title: "Automated test suite present (tests/ or test/)",
      pass: existsAny(root, ["tests", "test", "__tests__"]),
      detail: existsAny(root, ["tests", "test", "__tests__"]) ? "Test directory found" : "No tests/ directory",
      fix: "Add runnable unit/smoke tests to prove reliability.",
    },
    {
      id: "benchmarks-present",
      category: "Engineering Proof",
      title: "Reproducible benchmarks/ or evals/ directory",
      pass: existsAny(root, ["benchmarks", "bench", "evals"]),
      detail: existsAny(root, ["benchmarks", "bench", "evals"]) ? "Benchmarks/evals directory found" : "Missing benchmarks/",
      fix: "Include a `benchmarks/` script so HN/Reddit readers can reproduce your headline metrics.",
    },
    {
      id: "ci-workflow",
      category: "Engineering Proof",
      title: "GitHub Actions CI workflow (.github/workflows/)",
      pass: hasWorkflow,
      detail: hasWorkflow ? "CI workflow found" : "Missing .github/workflows/*.yml",
      fix: "Add `.github/workflows/ci.yml` running your tests on push and PR.",
    },
    {
      id: "companion-site-or-homepage",
      category: "Distribution",
      title: "Companion landing site (site/) or package homepage configured",
      pass: existsAny(root, ["site/index.html", "website/index.html", "docs/index.html"]) || Boolean(pkg?.homepage && !/github\.com/i.test(pkg.homepage)),
      detail: existsAny(root, ["site/index.html", "website/index.html", "docs/index.html"]) ? "Local landing page found" : pkg?.homepage || "No companion site",
      fix: "Add a crisp 1-page static landing site in `site/index.html` deployable to GitHub Pages or Cloudflare Pages.",
    },
  ];

  const passed = checks.filter((c) => c.pass).length;
  const total = checks.length;
  const score = Math.round((passed / total) * 100);
  const grade =
    score >= 92 ? "A+ (Trending Ready)" :
    score >= 80 ? "A (Strong Launch)" :
    score >= 65 ? "B (Needs Polish)" :
    score >= 50 ? "C (High Bounce Risk)" : "D (Not Launch Ready)";

  return {
    target: root,
    passed,
    total,
    score,
    grade,
    stats: {
      readmeWords: words,
      contentVisuals: contentVisuals.length,
      badges: badgeImgs.length,
      brokenImages,
      agentEcosystemMentions: agentCount,
      hasContributing: exists(root, "CONTRIBUTING.md"),
      runtimeDependencies: pkg?.dependencies ? Object.keys(pkg.dependencies).length : null,
    },
    checks,
    failedFixes: checks.filter((c) => !c.pass).map((c) => ({ id: c.id, title: c.title, fix: c.fix })),
  };
}

export function formatAuditReport(report) {
  const lines = [];
  lines.push("");
  lines.push(`LaunchCraft Viral Readiness Audit — ${report.target}`);
  lines.push(`Score: ${report.passed}/${report.total} (${report.score}%) · Grade: ${report.grade}`);
  lines.push("─".repeat(72));
  for (const c of report.checks) {
    const icon = c.pass ? "[PASS]" : "[FAIL]";
    lines.push(`${icon} (${c.category.padEnd(17)}) ${c.title}`);
    if (!c.pass) {
      lines.push(`       -> Fix: ${c.fix}`);
    }
  }
  lines.push("─".repeat(72));
  lines.push(
    `README: ${report.stats.readmeWords} words | Visuals: ${report.stats.contentVisuals} | Badges: ${report.stats.badges} | Agents mentioned: ${report.stats.agentEcosystemMentions}`
  );
  return lines.join("\n");
}
