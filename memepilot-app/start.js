#!/usr/bin/env node
const { spawn } = require("child_process");
const path = require("path");

const appDir = __dirname;
const npm = process.platform === "win32" ? "npm.cmd" : "npm";

const install = spawn(npm, ["install"], {
  cwd: appDir,
  stdio: "inherit",
  shell: false
});

install.on("exit", (code) => {
  if (code !== 0) process.exit(code || 1);

  const server = spawn(npm, ["start"], {
    cwd: appDir,
    stdio: "inherit",
    shell: false
  });

  server.on("exit", (serverCode) => {
    process.exit(serverCode || 0);
  });
});
