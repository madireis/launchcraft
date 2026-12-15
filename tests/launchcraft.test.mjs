import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  detectEnvironment,
  auditRepository,
  scaffoldManifests,
  generateLogoLockup,
  generateTermDemo,
  generateKpiHero,
  getMachineContract,
} from "../src/index.mjs";
import { handleMcpRequest, MCP_TOOLS } from "../src/mcp.mjs";
import { buildKpiHeroHtml } from "../src/templates/kpi-hero.mjs";
import { buildBeforeAfterHtml } from "../src/templates/before-after.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const binPath = path.join(root, "bin", "launchcraft.mjs");

test("package.json maintains strict zero runtime dependencies", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  assert.deepEqual(pkg.dependencies || {}, {});
});

test("templates escape untrusted HTML characters cleanly", () => {
  const html = buildKpiHeroHtml({ name: "<script>alert(1)</script>", headlinePrimary: "A & B", metrics: [{ label: "x", value: "10 -> 1", note: "ok" }] }, "dark");
  assert.ok(!html.includes("<script>alert(1)</script>"));
  assert.ok(html.includes("&lt;script&gt;alert(1)&lt;/script&gt;"));
  assert.ok(html.includes("val-arrow"));

  const ba = buildBeforeAfterHtml({ title: "X < Y" }, "light");
  assert.ok(ba.includes("X &lt; Y"));
});

test("scaffoldManifests supports dry-run, creation, and skip-existing", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "lc-scaf-"));
  try {
    const dry = scaffoldManifests({ targetDir: tmp, name: "demo-tool", owner: "alice", dryRun: true });
    assert.ok(dry.files.every((f) => f.action === "would-write"));
    assert.equal(fs.existsSync(path.join(tmp, "plugin.json")), false);

    const created = scaffoldManifests({ targetDir: tmp, name: "demo-tool", owner: "alice", dryRun: false });
    assert.ok(created.files.every((f) => f.action === "created"));
    assert.equal(fs.existsSync(path.join(tmp, ".claude-plugin/marketplace.json")), true);
    assert.equal(fs.existsSync(path.join(tmp, ".codex-plugin/plugin.json")), true);
    assert.equal(fs.existsSync(path.join(tmp, "skills/demo-tool/SKILL.md")), true);

    const second = scaffoldManifests({ targetDir: tmp, name: "demo-tool", owner: "alice" });
    assert.ok(second.files.every((f) => f.action === "skipped (exists)"));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("auditRepository catches missing items and broken local image paths", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "lc-audit-"));
  try {
    fs.writeFileSync(path.join(tmp, "README.md"), "# Tiny\n![broken](assets/missing.png)\n", "utf8");
    const report = auditRepository(tmp);
    assert.equal(report.total, 25);
    assert.ok(report.score < 30);
    assert.deepEqual(report.stats.brokenImages, ["assets/missing.png"]);
    const brokenCheck = report.checks.find((c) => c.id === "no-broken-images");
    assert.equal(brokenCheck.pass, false);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("SVG generators produce valid dark/light lockups and animated terminal demo", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "lc-svg-"));
  try {
    const lockup = generateLogoLockup({ name: "Orbit", badge: "FAST" }, { outDir: tmp });
    assert.ok(lockup.ok);
    assert.ok(fs.readFileSync(lockup.dark.path, "utf8").includes("<svg"));
    assert.ok(lockup.markdownSnippet.includes("prefers-color-scheme: dark"));

    const demo = generateTermDemo({ title: "Demo", lines: [{ type: "cmd", text: "echo hi", delay: 0.2 }] }, { outPath: path.join(tmp, "demo.svg") });
    assert.ok(demo.ok);
    const svg = fs.readFileSync(demo.path, "utf8");
    assert.ok(svg.includes("@keyframes"));
    assert.ok(svg.includes("echo hi"));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("MCP JSON-RPC 2.0 handler responds to initialize, tools/list, and tools/call", () => {
  const init = handleMcpRequest({ jsonrpc: "2.0", id: 1, method: "initialize" });
  assert.equal(init.result.serverInfo.name, "launchcraft");

  const list = handleMcpRequest({ jsonrpc: "2.0", id: 2, method: "tools/list" });
  assert.equal(list.result.tools.length, MCP_TOOLS.length);
  assert.equal(list.result.tools.length, 9);

  const doc = handleMcpRequest({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "launchcraft_doctor", arguments: {} } });
  const parsed = JSON.parse(doc.result.content[0].text);
  assert.equal(parsed.zeroDependencies, true);

  const bad = handleMcpRequest({ jsonrpc: "2.0", id: 4, method: "unknown/method" });
  assert.equal(bad.error.code, -32601);
});

test("CLI commands execute cleanly with --json and contract", () => {
  const ver = execFileSync(process.execPath, [binPath, "--version"], { encoding: "utf8" }).trim();
  assert.equal(ver, "1.0.0");

  const contractOut = JSON.parse(execFileSync(process.execPath, [binPath, "contract"], { encoding: "utf8" }));
  assert.equal(contractOut.tools.length, getMachineContract().tools.length);

  const dryOut = JSON.parse(
    execFileSync(process.execPath, [binPath, "kpi-hero", path.join(root, "examples/kpi-hero.json"), "--dry-run", "--json"], {
      encoding: "utf8",
    })
  );
  assert.equal(dryOut.dryRun, true);
  assert.equal(dryOut.outputs.length, 2);
});

test("headless Chromium 2x Retina PNG render works when browser is present", (t) => {
  const env = detectEnvironment();
  if (!env.browser.available) {
    t.skip("No local Chromium/Edge binary available in this environment");
    return;
  }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "lc-png-"));
  try {
    const res = generateKpiHero(
      JSON.parse(fs.readFileSync(path.join(root, "examples/kpi-hero.json"), "utf8")),
      { outDir: tmp, scale: 1 }
    );
    assert.ok(res.ok);
    assert.ok(res.dark.bytes > 10_000);
    assert.ok(res.light.bytes > 10_000);
    // Check PNG magic bytes
    const sig = fs.readFileSync(res.dark.path).subarray(0, 8);
    assert.deepEqual([...sig], [137, 80, 78, 71, 13, 10, 26, 10]);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
