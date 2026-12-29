import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const appApiDir = path.join(rootDir, "src", "app", "api");
const tempApiDir = path.join(rootDir, ".cf-api-backup");
const outDir = path.join(rootDir, "out");
const distDir = path.join(rootDir, "dist");
const workerEntry = path.join(rootDir, "cloudflare", "worker.ts");
const workerOut = path.join(distDir, "worker.mjs");

function run(command, args, env = process.env) {
  const result = spawnSync(command, args, {
    cwd: rootDir,
    env,
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  if (result.status !== 0) {
    throw new Error(`Command failed (${result.status ?? 1}): ${command} ${args.join(" ")}`);
  }
}

function getDirStats(dir) {
  let files = 0;
  let bytes = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const sub = getDirStats(full);
      files += sub.files;
      bytes += sub.bytes;
    } else if (entry.isFile()) {
      files += 1;
      bytes += fs.statSync(full).size;
    }
  }
  return { files, bytes };
}

function formatBytes(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${bytes} B`;
}

if (fs.existsSync(tempApiDir)) {
  throw new Error(
    `Temporary backup directory ${tempApiDir} already exists. Please inspect and restore src/app/api first.`
  );
}

const movedApi = fs.existsSync(appApiDir);
try {
  // Dynamic Route Handlers are served by cloudflare/worker.ts instead of static export.
  if (movedApi) {
    fs.renameSync(appApiDir, tempApiDir);
  }

  console.log("Building static Next.js export into out/ ...");
  run("npx", ["next", "build"], {
    ...process.env,
    CF_EXPORT: "1",
  });
} finally {
  if (movedApi && fs.existsSync(tempApiDir)) {
    fs.renameSync(tempApiDir, appApiDir);
  }
}

fs.mkdirSync(distDir, { recursive: true });
console.log("Bundling cloudflare/worker.ts into dist/worker.mjs ...");
run("npx", [
  "--yes",
  "esbuild",
  workerEntry,
  "--bundle",
  "--format=esm",
  "--platform=neutral",
  "--conditions=workerd,worker,browser",
  "--target=es2022",
  "--minify",
  `--outfile=${workerOut}`,
]);

const outStats = getDirStats(outDir);
const workerBytes = fs.statSync(workerOut).size;
console.log(
  `Cloudflare build complete: ${outStats.files} asset files (${formatBytes(outStats.bytes)}), dist/worker.mjs (${formatBytes(workerBytes)})`
);
