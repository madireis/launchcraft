import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  detectEnvironment,
  auditRepository,
  generateKpiHero,
  generateTermDemo,
  generateLogoLockup,
} from "../src/index.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));

function dirBytes(dir) {
  let total = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    total += entry.isDirectory() ? dirBytes(p) : fs.statSync(p).size;
  }
  return total;
}

const env = detectEnvironment();
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "launchcraft-bench-"));

try {
  // 1. Audit latency (median of 10 runs)
  const auditTimes = [];
  for (let i = 0; i < 10; i++) {
    const t0 = performance.now();
    auditRepository(root);
    auditTimes.push(performance.now() - t0);
  }
  auditTimes.sort((a, b) => a - b);
  const auditMedianMs = Number(auditTimes[5].toFixed(2));

  // 2. Vector SVG generation (lockups + animated terminal demo)
  const tSvg0 = performance.now();
  const lockup = generateLogoLockup(
    JSON.parse(fs.readFileSync(path.join(root, "examples/logo-lockup.json"), "utf8")),
    { outDir: tmp }
  );
  const term = generateTermDemo(
    JSON.parse(fs.readFileSync(path.join(root, "examples/term-demo.json"), "utf8")),
    { outPath: path.join(tmp, "terminal-demo.svg") }
  );
  const svgMs = Number((performance.now() - tSvg0).toFixed(2));

  // 3. 2x Retina KPI hero render (dark + light)
  let kpiBench = null;
  if (env.browser.available) {
    const tPng0 = performance.now();
    const kpi = generateKpiHero(
      JSON.parse(fs.readFileSync(path.join(root, "examples/kpi-hero.json"), "utf8")),
      { outDir: tmp, scale: 2 }
    );
    kpiBench = {
      totalMs: Math.round(performance.now() - tPng0),
      darkMs: kpi.dark.ms,
      lightMs: kpi.light.ms,
      darkKb: Number((kpi.dark.bytes / 1024).toFixed(1)),
      lightKb: Number((kpi.light.bytes / 1024).toFixed(1)),
      resolution: `${kpi.dark.width}x${kpi.dark.height}`,
      browser: env.browser.name,
    };
  }

  const srcBytes = dirBytes(path.join(root, "src")) + dirBytes(path.join(root, "bin"));

  const results = {
    measuredAt: new Date().toISOString().slice(0, 10),
    node: process.version,
    platform: `${process.platform}/${process.arch}`,
    runtimeDependencies: Object.keys(pkg.dependencies || {}).length,
    sourceFootprintKb: Number((srcBytes / 1024).toFixed(1)),
    auditMedianMs,
    vectorAssetsMs: svgMs,
    animatedTermSvgKb: Number((term.bytes / 1024).toFixed(1)),
    logoLockupDarkBytes: lockup.dark.bytes,
    kpiHero2xRetina: kpiBench,
  };

  fs.writeFileSync(path.join(root, "benchmarks/results.json"), JSON.stringify(results, null, 2) + "\n", "utf8");
  console.log(JSON.stringify(results, null, 2));
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
