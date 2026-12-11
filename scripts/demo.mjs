import { spawn } from "node:child_process";
import net from "node:net";
import process from "node:process";
import dotenv from "dotenv";

dotenv.config({ quiet: true });

const PORT_START = 8080;
const PORT_END = 8099;
let demoServer = null;

function run(command, args) {
  return new Promise((resolveRun, rejectRun) => {
    const child = spawn(command, args, { stdio: "inherit", shell: false });
    child.once("error", rejectRun);
    child.once("exit", (code, signal) => {
      if (code === 0) resolveRun();
      else rejectRun(new Error(`${command} 执行失败（${signal ?? code}）`));
    });
  });
}

function isPortAvailable(port) {
  return new Promise((resolvePort) => {
    const tester = net.createServer();
    tester.once("error", () => resolvePort(false));
    tester.once("listening", () => tester.close(() => resolvePort(true)));
    tester.listen(port, "127.0.0.1");
  });
}

async function findAvailablePort() {
  for (let port = PORT_START; port <= PORT_END; port += 1) {
    if (await isPortAvailable(port)) return port;
  }
  throw new Error(`端口 ${PORT_START}-${PORT_END} 均被占用，请释放其中一个端口后重试。`);
}

async function waitForHealth(url) {
  const deadline = Date.now() + 10_000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${url}/api/health`);
      if (response.ok) return response.json();
    } catch {
      // The server may still be starting.
    }
    await new Promise((resolveWait) => setTimeout(resolveWait, 200));
  }
  throw new Error("本地演示服务未能在 10 秒内启动。");
}

function openBrowser(url) {
  const commands = {
    darwin: ["open", [url]],
    win32: ["cmd", ["/c", "start", "", url]],
    linux: ["xdg-open", [url]],
  };
  const [command, args] = commands[process.platform] ?? commands.linux;
  const opener = spawn(command, args, { detached: true, stdio: "ignore", shell: false });
  opener.unref();
}

async function main() {
  const shouldOpenBrowser = !process.argv.includes("--no-open");
  const nodeMajor = Number(process.versions.node.split(".")[0]);
  if (!Number.isInteger(nodeMajor) || nodeMajor < 18) {
    throw new Error("演示服务需要 Node.js 18 或更高版本。");
  }

  console.log("正在生成本地生产构建...");
  await run(process.platform === "win32" ? "npm.cmd" : "npm", ["run", "build"]);

  const port = await findAvailablePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const server = spawn(process.execPath, ["server/index.mjs", "--port", String(port)], {
    stdio: "inherit",
    shell: false,
  });
  demoServer = server;

  const shutdown = () => {
    if (!server.killed) server.kill("SIGTERM");
  };
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
  process.once("exit", shutdown);

  server.once("exit", (code) => {
    if (code && code !== 0) process.exitCode = code;
  });

  const health = await waitForHealth(baseUrl);
  if (!health.buildReady) throw new Error("生产构建未就绪。");

  console.log(`演示入口：${baseUrl}/?demo=1`);
  console.log(health.aiConfigured ? "AI 配置：已就绪" : "AI 配置：未就绪（问答将显示明确提示）");
  if (shouldOpenBrowser) openBrowser(`${baseUrl}/?demo=1`);
}

main().catch((error) => {
  if (demoServer && !demoServer.killed) demoServer.kill("SIGTERM");
  console.error(`演示启动失败：${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
