import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  generateKpiHero,
  generateMockup3d,
  generateBeforeAfter,
  generateSocialCard,
  generateLogoLockup,
  generateTermDemo,
} from "../src/index.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ex = (name) => JSON.parse(fs.readFileSync(path.join(root, "examples", name), "utf8"));
const outDir = path.join(root, "assets");

const t0 = performance.now();

const logo = generateLogoLockup(ex("logo-lockup.json"), { outDir, prefix: "logo" });
console.log("logo-lockup:", logo.dark.bytes, "B /", logo.light.bytes, "B");

const demo = generateTermDemo(ex("term-demo.json"), { outPath: path.join(outDir, "terminal-demo.svg") });
console.log("term-demo:", demo.bytes, "B");

const kpi = generateKpiHero(ex("kpi-hero.json"), { outDir, prefix: "hero", scale: 2 });
console.log("kpi-hero:", kpi.dark.ms, "ms dark,", kpi.light.ms, "ms light");

const mockup = generateMockup3d(ex("mockup-3d.json"), { outPath: path.join(outDir, "mockup-3d.png"), scale: 2 });
console.log("mockup-3d:", mockup.ms, "ms,", Math.round(mockup.bytes / 1024), "KB");

const ba = generateBeforeAfter(ex("before-after.json"), { outDir, prefix: "before-after", scale: 2 });
console.log("before-after:", ba.dark.ms, "ms dark,", ba.light.ms, "ms light");

const og = generateSocialCard(ex("social-card.json"), { outPath: path.join(outDir, "social-preview.png"), scale: 1 });
console.log("social-card:", og.ms, "ms,", Math.round(og.bytes / 1024), "KB");

const totalMs = Math.round(performance.now() - t0);
console.log(`\nAll 8 launch assets generated in ${(totalMs / 1000).toFixed(2)}s -> ${outDir}`);
