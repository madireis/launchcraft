#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import {
  detectEnvironment,
  auditRepository,
  formatAuditReport,
  scaffoldManifests,
  generateKpiHero,
  generateMockup3d,
  generateBeforeAfter,
  generateSocialCard,
  generateLogoLockup,
  generateTermDemo,
  getMachineContract,
} from "../src/index.mjs";
import { startMcpServer } from "../src/mcp.mjs";

const VERSION = "1.0.0";

function parseArgs(argv) {
  const positionals = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith("--")) {
      const eq = token.indexOf("=");
      if (eq !== -1) {
        flags[token.slice(2, eq)] = token.slice(eq + 1);
      } else {
        const key = token.slice(2);
        const next = argv[i + 1];
        if (next && !next.startsWith("--")) {
          flags[key] = next;
          i++;
        } else {
          flags[key] = true;
        }
      }
    } else if (token === "-h") {
      flags.help = true;
    } else if (token === "-v") {
      flags.version = true;
    } else {
      positionals.push(token);
    }
  }
  return { cmd: positionals[0] || "help", positionals: positionals.slice(1), flags };
}

function loadJsonConfig(filePath) {
  if (!filePath) {
    throw new Error("Missing JSON config file path.");
  }
  const abs = path.resolve(filePath);
  if (!fs.existsSync(abs)) {
    throw new Error(`Config file not found: ${abs}`);
  }
  return JSON.parse(fs.readFileSync(abs, "utf8"));
}

function printHelp() {
  console.log(`launchcraft v${VERSION} — Zero-dependency local GitHub launch studio & MCP server

Usage:
  launchcraft <command> [args] [flags]

Commands:
  doctor                             Check local Chromium/Edge browser & environment
  audit [dir]                        Run the 25-point viral readiness audit
  kpi-hero <config.json>             Render dual dark/light 2x Retina KPI hero PNGs
  mockup-3d <config.json>            Render dual-theme angled 3D browser mockup PNG
  before-after <config.json>         Render dual dark/light Before vs. After PNGs
  social-card <config.json>          Render 1280x640 GitHub Social Preview OG card
  logo-lockup <config.json>          Generate adaptive dark/light SVG brand lockups
  term-demo <config.json>            Generate animated vector SVG terminal demo
  scaffold-manifests [dir]           Scaffold multi-agent manifests + .gitattributes
  contract                           Output machine-readable CLI/tool contract JSON
  mcp                                Start stdio Model Context Protocol (MCP) server

Shared flags:
  --out <path>                       Output file or directory
  --prefix <name>                    Filename prefix for dual dark/light outputs
  --scale <1|2>                      Device pixel ratio for PNG renders (default: 2)
  --json                             Emit machine-readable JSON output
  --dry-run                          Plan outputs without writing files
  --overwrite                        Overwrite existing files (scaffold-manifests)
  --help, -h                         Show help
  --version, -v                      Show version`);
}

function printOut(data, asJson, humanLines) {
  if (asJson) {
    console.log(JSON.stringify(data, null, 2));
  } else {
    console.log(humanLines.join("\n"));
  }
}

try {
  const { cmd, positionals, flags } = parseArgs(process.argv.slice(2));
  const asJson = Boolean(flags.json);
  const dryRun = Boolean(flags["dry-run"]);
  const scale = flags.scale ? Number(flags.scale) : 2;

  if (flags.version) {
    console.log(VERSION);
    process.exit(0);
  }
  if (flags.help || cmd === "help") {
    printHelp();
    process.exit(0);
  }

  switch (cmd) {
    case "doctor": {
      const env = detectEnvironment();
      printOut(env, asJson, [
        `launchcraft doctor (v${VERSION})`,
        `  Node:         ${env.node} (${env.platform})`,
        `  Browser:      ${env.browser.available ? `OK (${env.browser.path})` : "NOT FOUND — install Chrome/Edge/Chromium"}`,
        `  Git:          ${env.git.available ? "OK" : "not found"}`,
        `  FFmpeg (opt): ${env.ffmpeg.available ? "OK" : "not installed (SVG terminal demos still work)"}`,
        `  Runtime deps: 0`,
      ]);
      process.exit(env.ok ? 0 : 1);
      break;
    }

    case "audit": {
      const dir = positionals[0] || ".";
      const report = auditRepository(dir);
      if (asJson) {
        console.log(JSON.stringify(report, null, 2));
      } else {
        console.log(formatAuditReport(report));
      }
      if (flags["min-score"] && report.score < Number(flags["min-score"])) {
        process.exit(2);
      }
      break;
    }

    case "kpi-hero": {
      const cfg = loadJsonConfig(positionals[0]);
      const res = generateKpiHero(cfg, { outDir: flags.out || "assets", prefix: flags.prefix || "hero", scale, dryRun });
      printOut(res, asJson, dryRun
        ? [`[dry-run] Would write:\n  ${res.outputs.join("\n  ")}`]
        : [
            `✓ Rendered dark:  ${res.dark.path} (${res.dark.width}x${res.dark.height}, ${Math.round(res.dark.bytes / 1024)} KB, ${res.dark.ms}ms)`,
            `✓ Rendered light: ${res.light.path} (${res.light.width}x${res.light.height}, ${Math.round(res.light.bytes / 1024)} KB, ${res.light.ms}ms)`,
            `\nPaste into README.md:\n${res.markdownSnippet}`,
          ]);
      break;
    }

    case "mockup-3d": {
      const cfg = loadJsonConfig(positionals[0]);
      const res = generateMockup3d(cfg, { outPath: flags.out || "assets/mockup-3d.png", scale, dryRun });
      printOut(res, asJson, dryRun
        ? [`[dry-run] Would write: ${res.outputs[0]}`]
        : [
            `✓ Rendered 3D mockup: ${res.path} (${res.width}x${res.height}, ${Math.round(res.bytes / 1024)} KB, ${res.ms}ms)`,
            `\nPaste into README.md:\n${res.markdownSnippet}`,
          ]);
      break;
    }

    case "before-after": {
      const cfg = loadJsonConfig(positionals[0]);
      const res = generateBeforeAfter(cfg, { outDir: flags.out || "assets", prefix: flags.prefix || "before-after", scale, dryRun });
      printOut(res, asJson, dryRun
        ? [`[dry-run] Would write:\n  ${res.outputs.join("\n  ")}`]
        : [
            `✓ Rendered dark:  ${res.dark.path} (${Math.round(res.dark.bytes / 1024)} KB, ${res.dark.ms}ms)`,
            `✓ Rendered light: ${res.light.path} (${Math.round(res.light.bytes / 1024)} KB, ${res.light.ms}ms)`,
            `\nPaste into README.md:\n${res.markdownSnippet}`,
          ]);
      break;
    }

    case "social-card": {
      const cfg = loadJsonConfig(positionals[0]);
      const res = generateSocialCard(cfg, { outPath: flags.out || "assets/social-preview.png", scale: flags.scale ? Number(flags.scale) : 1, dryRun });
      printOut(res, asJson, dryRun
        ? [`[dry-run] Would write: ${res.outputs[0]}`]
        : [`✓ Rendered GitHub Social Preview: ${res.path} (${res.width}x${res.height}, ${Math.round(res.bytes / 1024)} KB, ${res.ms}ms)`]);
      break;
    }

    case "logo-lockup": {
      const cfg = loadJsonConfig(positionals[0]);
      const res = generateLogoLockup(cfg, { outDir: flags.out || "assets", prefix: flags.prefix || "logo", dryRun });
      printOut(res, asJson, dryRun
        ? [`[dry-run] Would write:\n  ${res.outputs.join("\n  ")}`]
        : [
            `✓ Generated dark lockup:  ${res.dark.path} (${res.dark.bytes} bytes)`,
            `✓ Generated light lockup: ${res.light.path} (${res.light.bytes} bytes)`,
            `\nPaste into README.md:\n${res.markdownSnippet}`,
          ]);
      break;
    }

    case "term-demo": {
      const cfg = loadJsonConfig(positionals[0]);
      const res = generateTermDemo(cfg, { outPath: flags.out || "assets/terminal-demo.svg", dryRun });
      printOut(res, asJson, dryRun
        ? [`[dry-run] Would write: ${res.outputs[0]}`]
        : [
            `✓ Generated animated SVG demo: ${res.path} (${(res.bytes / 1024).toFixed(1)} KB)`,
            `\nPaste into README.md:\n${res.markdownSnippet}`,
          ]);
      break;
    }

    case "scaffold-manifests": {
      const dir = positionals[0] || ".";
      const res = scaffoldManifests({
        targetDir: dir,
        name: flags.name,
        owner: flags.owner || "madireis",
        description: flags.description || "Developer tool and agent skill.",
        license: flags.license || "MIT",
        dryRun,
        overwrite: Boolean(flags.overwrite),
      });
      printOut(res, asJson, [
        `Scaffolded multi-agent manifests in ${res.target}:`,
        ...res.files.map((f) => `  [${f.action}] ${f.path}`),
      ]);
      break;
    }

    case "contract": {
      console.log(JSON.stringify(getMachineContract(), null, 2));
      break;
    }

    case "mcp": {
      startMcpServer();
      break;
    }

    default:
      console.error(`Unknown command: ${cmd}\nRun \`launchcraft --help\` for usage.`);
      process.exit(1);
  }
} catch (err) {
  console.error(`launchcraft error: ${err.message}`);
  process.exit(1);
}
