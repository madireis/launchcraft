import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const WINDOWS_BROWSER_CANDIDATES = [
  process.env.CHROME_PATH,
  process.env.LAUNCHCRAFT_BROWSER,
  path.join(process.env.ProgramFiles || "C:\\Program Files", "Google", "Chrome", "Application", "chrome.exe"),
  path.join(process.env["ProgramFiles(x86)"] || "C:\\Program Files (x86)", "Google", "Chrome", "Application", "chrome.exe"),
  path.join(process.env.LocalAppData || "", "Google", "Chrome", "Application", "chrome.exe"),
  path.join(process.env["ProgramFiles(x86)"] || "C:\\Program Files (x86)", "Microsoft", "Edge", "Application", "msedge.exe"),
  path.join(process.env.ProgramFiles || "C:\\Program Files", "Microsoft", "Edge", "Application", "msedge.exe"),
  path.join(process.env.ProgramFiles || "C:\\Program Files", "BraveSoftware", "Brave-Browser", "Application", "brave.exe"),
  path.join(process.env.LocalAppData || "", "BraveSoftware", "Brave-Browser", "Application", "brave.exe"),
].filter(Boolean);

const MAC_BROWSER_CANDIDATES = [
  process.env.CHROME_PATH,
  process.env.LAUNCHCRAFT_BROWSER,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
].filter(Boolean);

const LINUX_BROWSER_BINS = [
  process.env.CHROME_PATH,
  process.env.LAUNCHCRAFT_BROWSER,
  "google-chrome",
  "google-chrome-stable",
  "chromium",
  "chromium-browser",
  "microsoft-edge",
  "brave-browser",
].filter(Boolean);

function whichBin(name) {
  if (!name) return null;
  if (path.isAbsolute(name) && fs.existsSync(name)) return name;
  const cmd = process.platform === "win32" ? "where" : "which";
  const res = spawnSync(cmd, [name], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  if (res.status === 0 && res.stdout) {
    const first = res.stdout.split(/\r?\n/).map((s) => s.trim()).find(Boolean);
    if (first && fs.existsSync(first)) return first;
  }
  return null;
}

export function findBrowser() {
  if (process.platform === "win32") {
    for (const candidate of WINDOWS_BROWSER_CANDIDATES) {
      if (candidate && fs.existsSync(candidate)) return candidate;
    }
    return whichBin("chrome") || whichBin("msedge") || whichBin("brave");
  }
  if (process.platform === "darwin") {
    for (const candidate of MAC_BROWSER_CANDIDATES) {
      if (candidate && fs.existsSync(candidate)) return candidate;
    }
    return whichBin("google-chrome") || whichBin("chromium");
  }
  for (const bin of LINUX_BROWSER_BINS) {
    const resolved = whichBin(bin);
    if (resolved) return resolved;
  }
  return null;
}

export function detectEnvironment() {
  const browserPath = findBrowser();
  const ffmpegPath = whichBin("ffmpeg");
  const gitPath = whichBin("git");
  return {
    ok: Boolean(browserPath),
    node: process.version,
    platform: `${process.platform}/${process.arch}`,
    browser: browserPath ? { available: true, path: browserPath, name: path.basename(browserPath) } : { available: false, path: null, name: null },
    ffmpeg: ffmpegPath ? { available: true, path: ffmpegPath } : { available: false, path: null },
    git: gitPath ? { available: true, path: gitPath } : { available: false, path: null },
    zeroDependencies: true,
  };
}

/**
 * Render an HTML string or URL into a crisp 2x Retina PNG using local headless Chromium/Edge.
 */
export function renderHtmlToPng({
  html,
  url,
  outPath,
  width = 1280,
  height = 640,
  scale = 2,
  timeoutMs = 25000,
  waitMs = 0,
  browserPath = null,
}) {
  const bin = browserPath || findBrowser();
  if (!bin) {
    throw new Error(
      "No Chromium-based browser found (Chrome, Edge, Brave, or Chromium). Set LAUNCHCRAFT_BROWSER or install Chrome/Edge."
    );
  }

  const absOut = path.resolve(outPath);
  fs.mkdirSync(path.dirname(absOut), { recursive: true });

  let tmpDir = null;
  let targetUrl = url;
  if (!targetUrl) {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "launchcraft-"));
    const htmlFile = path.join(tmpDir, "render.html");
    fs.writeFileSync(htmlFile, html, "utf8");
    targetUrl = pathToFileURL(htmlFile).href;
  }

  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "launchcraft-profile-"));
  const args = [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--disable-dev-shm-usage",
    "--disable-extensions",
    "--disable-background-networking",
    "--disable-sync",
    "--hide-scrollbars",
    "--mute-audio",
    `--user-data-dir=${userDataDir}`,
    `--force-device-scale-factor=${scale}`,
    `--window-size=${width},${height}`,
    `--screenshot=${absOut}`,
  ];
  if (waitMs > 0) {
    args.push(`--virtual-time-budget=${waitMs}`);
  }
  args.push(targetUrl);

  const t0 = performance.now();
  try {
    execFileSync(bin, args, {
      timeout: timeoutMs,
      stdio: ["ignore", "pipe", "pipe"],
    });
  } catch (err) {
    // Some Chromium builds emit stderr warnings yet still write the screenshot cleanly.
    if (!fs.existsSync(absOut) || fs.statSync(absOut).size === 0) {
      throw new Error(`Browser render failed (${path.basename(bin)}): ${err.message}`);
    }
  } finally {
    if (tmpDir) fs.rmSync(tmpDir, { recursive: true, force: true });
    fs.rmSync(userDataDir, { recursive: true, force: true });
  }

  if (!fs.existsSync(absOut)) {
    throw new Error(`Screenshot was not written to ${absOut}`);
  }
  const bytes = fs.statSync(absOut).size;
  return {
    path: absOut,
    bytes,
    width: width * scale,
    height: height * scale,
    cssWidth: width,
    cssHeight: height,
    scale,
    ms: Math.round(performance.now() - t0),
    browser: path.basename(bin),
  };
}

export function imageFileToDataUri(filePath) {
  const abs = path.resolve(filePath);
  const ext = path.extname(abs).toLowerCase();
  const mime =
    ext === ".png"
      ? "image/png"
      : ext === ".jpg" || ext === ".jpeg"
        ? "image/jpeg"
        : ext === ".webp"
          ? "image/webp"
          : ext === ".svg"
            ? "image/svg+xml"
            : "application/octet-stream";
  const b64 = fs.readFileSync(abs).toString("base64");
  return `data:${mime};base64,${b64}`;
}
