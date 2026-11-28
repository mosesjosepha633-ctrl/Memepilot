process.chdir(__dirname);
#!/usr/bin/env node
const { spawn } = require("child_process");
const p = spawn("npm", ["start"], { stdio: "inherit", shell: true });
p.on("exit", code => process.exit(code ?? 0));
