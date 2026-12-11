// Builds the Star-AI web app for a desktop release and copies it into the
// Electron project's `web/` folder (frozen inside that release).
//
//   node scripts/build-desktop-web.mjs <path-to-electron-project> [version]
//
// Uses the exact same static build as GitHub Pages (base /star-ai-pmstudio/,
// API on the Star-AI production Cloudflare Worker), so behaviour matches the website.
import { execSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const [, , outArg, version = "", edition = "full"] = process.argv;
if (!outArg) {
  console.error("Usage: node scripts/build-desktop-web.mjs <electron-project-dir> [version]");
  process.exit(1);
}
const electronDir = resolve(outArg);
const webDir = join(electronDir, "web");

// Preserve the Electron-only 10-second updater watcher before replacing the
// frozen web directory with the freshly built website assets.
const updateWatchSource = join(electronDir, "web", "update-watch.js");
if (!existsSync(updateWatchSource)) {
  throw new Error(`Electron updater watcher missing: ${updateWatchSource}`);
}
const updateWatchContent = readFileSync(updateWatchSource, "utf8");
if (!updateWatchContent.includes("INTERVAL = 10 * 1000")) {
  throw new Error("Updater watcher does not contain the expected 10-second polling interval");
}

execSync("npm run build", {
  stdio: "inherit",
  env: {
    ...process.env,
    STAR_AI_BASE: "/star-ai-pmstudio/",
    VITE_STAR_AI_EDITION: edition,
    VITE_STAR_AI_API_BASE: process.env.VITE_STAR_AI_API_BASE || "https://star-ai-gemini-api.star-ai-official-2026.workers.dev",
  },
});

// Verified output of the static (STAR_AI_BASE) build in vite.config.ts.
const src = join(process.cwd(), "dist", "client");
const indexFile = join(src, "index.html");
if (!existsSync(indexFile)) throw new Error("dist/client/index.html missing after build");
const html = readFileSync(indexFile, "utf8");
if (!html.includes('"/star-ai-pmstudio/assets/')) {
  throw new Error("index.html does not reference /star-ai-pmstudio/assets/ — wrong base path");
}

rmSync(webDir, { recursive: true, force: true });
mkdirSync(webDir, { recursive: true });
cpSync(src, webDir, { recursive: true });

// Restore the Electron updater watcher after the web directory has been cleaned.
writeFileSync(join(webDir, "update-watch.js"), updateWatchContent, "utf8");

const builtIndex = join(webDir, "index.html");
let builtHtml = readFileSync(builtIndex, "utf8");
const hasUpdaterTag = /<script\b[^>]*src=["'][^"']*update-watch\.js(?:\?[^"']*)?["'][^>]*><\/script>/i.test(builtHtml);
if (!hasUpdaterTag) {
  if (!/<\/body>/i.test(builtHtml)) {
    throw new Error("Could not inject updater watcher: built index.html has no closing body tag");
  }
  builtHtml = builtHtml.replace(
    /<\/body>/i,
    '<script src="/star-ai-pmstudio/update-watch.js" defer></script>\n</body>',
  );
}
writeFileSync(builtIndex, builtHtml, "utf8");

// Fail the release build if the watcher is missing or not referenced by index.html.
const updaterTagPattern = /<script\b[^>]*src=["']\/star-ai-pmstudio\/update-watch\.js["'][^>]*><\/script>/i;
if (!existsSync(join(webDir, "update-watch.js")) || !updaterTagPattern.test(builtHtml)) {
  throw new Error("The desktop web build does not include the automatic updater watcher");
}

// Validate every same-origin asset referenced by the generated HTML before
// packaging. This prevents a Windows installer with missing CSS/JS chunks,
// which can otherwise appear as an empty or black window at startup.
const localAssetReferences = [...builtHtml.matchAll(/(?:src|href)=["']([^"']+)["']/gi)]
  .map((match) => match[1])
  .filter((value) => value.startsWith("/star-ai-pmstudio/"))
  .map((value) => value.split(/[?#]/, 1)[0]);
for (const assetUrl of localAssetReferences) {
  let relativeAsset;
  try {
    relativeAsset = decodeURIComponent(assetUrl.slice("/star-ai-pmstudio/".length));
  } catch {
    throw new Error(`Invalid encoded desktop asset URL: ${assetUrl}`);
  }
  const assetPath = join(webDir, relativeAsset);
  if (!existsSync(assetPath)) {
    throw new Error(`Desktop web build references a missing local asset: ${assetUrl}`);
  }
}

// Ensure the freshly built React bundle contains the listeners that receive
// the Electron main-process 10-second update decisions. This catches stale or
// incorrectly built web snapshots before a Windows installer is produced.
const assetsDir = join(webDir, "assets");
const builtJsFiles = existsSync(assetsDir)
  ? readdirSync(assetsDir).filter((file) => file.endsWith(".js"))
  : [];
const hasUpdateEventListeners = builtJsFiles.some((file) => {
  const source = readFileSync(join(assetsDir, file), "utf8");
  return source.includes("star-ai:update-detected") &&
    source.includes("star-ai:open-update-dialog");
});
if (!hasUpdateEventListeners) {
  throw new Error("Fresh desktop web build is missing the in-app update event listeners.");
}

// version.json stays live online — never freeze a copy inside the app.
rmSync(join(webDir, "version.json"), { force: true });
writeFileSync(
  join(webDir, "web-build.json"),
  JSON.stringify({ desktopVersion: version, builtAt: new Date().toISOString() }, null, 2),
);
console.log(`[desktop] web build copied to ${webDir} (edition=${edition}, 10-second updater watcher included)`);
