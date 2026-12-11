import { spawn } from "node:child_process";

const npmCommand = process.platform === "win32" ? "npm.cmd" : "npm";
const commands = [
  ["run", "dev:server"],
  ["run", "dev:client"],
];

const children = commands.map((args) => spawn(npmCommand, args, { stdio: "inherit" }));
let shuttingDown = false;

function shutdown(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  children.forEach((child) => {
    if (!child.killed) child.kill("SIGTERM");
  });
  process.exitCode = exitCode;
}

children.forEach((child) => {
  child.on("exit", (code, signal) => {
    if (!shuttingDown && (code !== 0 || signal)) {
      shutdown(code || 1);
    }
  });
  child.on("error", () => shutdown(1));
});

process.once("SIGINT", () => shutdown());
process.once("SIGTERM", () => shutdown());
