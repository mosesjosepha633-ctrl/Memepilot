#!/usr/bin/env node
const { spawnSync, spawn } = require("child_process");
const path = require("path");
const fs = require("fs");

const appDir = __dirname;

console.log(`Starting MemePilot from: ${appDir}`);

if (!fs.existsSync(path.join(appDir, "package.json"))) {
  console.error(`ERROR: package.json not found in ${appDir}`);
  process.exit(1);
}

const nextBinary = path.join(appDir, "node_modules", ".bin", "next");

if (!fs.existsSync(nextBinary)) {
  console.log("Dependencies not found. Installing...");
  const install = spawnSync("npm", ["install", "--no-audit", "--no-fund"], {
    cwd: appDir,
    stdio: "inherit",
    shell: true
  });

  if (install.status !== 0) {
    process.exit(install.status || 1);
  }
}

console.log("Starting MemePilot...");

const app = spawn("npm", ["start"], {
  cwd: appDir,
  stdio: "inherit",
  shell: true,
  env: {
    ...process.env,
    HOSTNAME: "0.0.0.0"
  }
});

app.on("exit", (code) => {
  process.exit(code ?? 1);
});

app.on("error", (err) => {
  console.error("Failed to start MemePilot:", err);
  process.exit(1);
});
