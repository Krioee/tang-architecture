/**
 * AI 对话引擎服务：
 * - POST /api/ai/chat          非流式对话（人格注入、限流、中断传播）
 * - POST /api/ai/chat/stream   SSE 流式对话（Agent 工具循环 + 检索降级）
 * - GET  /api/health           就绪探针（保持既有字段，供 demo 启动探测）
 * - GET  /api/metrics          进程内指标
 * - GET|HEAD /*                dist 静态托管 + SPA 回退
 */

import { randomUUID } from "node:crypto";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";

import { resolveConfig } from "./config.mjs";
import { createToolRegistry } from "./agent/tools.mjs";
import { runAgentStream } from "./agent/loop.mjs";
import { createKnowledgeIndex } from "./knowledge/search.mjs";
import { HttpError, openSse, readJsonBody, sendError, sendJson } from "./lib/http.mjs";
import { createLogger } from "./lib/logger.mjs";
import { createMetrics } from "./lib/metrics.mjs";
import { createRateLimiter } from "./lib/rateLimit.mjs";
import { createNativeToolProbe, requestCompletion } from "./lib/upstream.mjs";
import { validateChatRequest } from "./lib/validate.mjs";

const MIME_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".gif": "image/gif",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".mp3": "audio/mpeg",
  ".mp4": "video/mp4",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ttf": "font/ttf",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

function assertPost(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    throw new HttpError(405, "METHOD_NOT_ALLOWED", "仅支持 POST 请求。");
  }
}

function requireJsonContentType(request) {
  const contentType = request.headers["content-type"] || "";
  if (!contentType.toLowerCase().startsWith("application/json")) {
    throw new HttpError(415, "UNSUPPORTED_MEDIA_TYPE", "请求必须使用 application/json。");
  }
}

function getClientIp(request) {
  return request.socket?.remoteAddress || "unknown";
}

/**
 * 客户端提前断开的检测：必须挂在 response 的 close 上。
 * （request 的 close 在请求体读完后即触发，不能用来判断连接断开。）
 */
function abortWhenClientDisconnects(request, response, controller) {
  const abortOnClose = () => {
    if (!response.writableEnded) {
      controller.abort();
    }
  };
  response.on("close", abortOnClose);
  return () => response.off("close", abortOnClose);
}

async function handleChatRequest(request, response, dependencies) {
  assertPost(request, response);
  requireJsonContentType(request);

  const { rateLimiter, metrics } = dependencies;
  const ip = getClientIp(request);
  const admission = rateLimiter.acquire(ip);
  if (!admission.ok) {
    metrics.recordRateLimited();
    throw new HttpError(429, "RATE_LIMITED", "提问太频繁，请稍候再试。", {
      headers: { "Retry-After": String(Math.max(1, Math.ceil(admission.retryAfterMs / 1000))) },
    });
  }

  const controller = new AbortController();
  const removeDisconnectListener = abortWhenClientDisconnects(request, response, controller);

  try {
    const payload = await readJsonBody(request);
    const chatRequest = validateChatRequest(payload);
    const startedAt = Date.now();
    const content = await requestCompletion({
      chatRequest,
      env: dependencies.env,
      fetchImpl: dependencies.fetchImpl,
      requestTimeoutMs: dependencies.config.requestTimeoutMs,
      signal: controller.signal,
    });
    dependencies.metrics.recordUpstreamLatency(Date.now() - startedAt);
    sendJson(response, 200, { content });
  } finally {
    removeDisconnectListener();
    rateLimiter.release(ip);
  }
}

async function handleChatStreamRequest(request, response, dependencies) {
  assertPost(request, response);
  requireJsonContentType(request);

  const { rateLimiter, metrics } = dependencies;
  const ip = getClientIp(request);
  const admission = rateLimiter.acquire(ip);
  if (!admission.ok) {
    metrics.recordRateLimited();
    throw new HttpError(429, "RATE_LIMITED", "提问太频繁，请稍候再试。", {
      headers: { "Retry-After": String(Math.max(1, Math.ceil(admission.retryAfterMs / 1000))) },
    });
  }

  const requestId = randomUUID().slice(0, 8);
  const sse = openSse(response);
  const controller = new AbortController();
  const removeDisconnectListener = abortWhenClientDisconnects(request, response, controller);

  // 心跳注释：防止 Apache/Vite 等中间层因空闲断开连接。
  const heartbeat = setInterval(() => sse.comment("keep-alive"), 15_000);

  try {
    const payload = await readJsonBody(request);
    const chatRequest = validateChatRequest(payload, { withMode: true });

    sse.send("meta", {
      requestId,
      persona: chatRequest.persona.id,
      personaName: chatRequest.persona.name,
      mode: chatRequest.mode === "agent" ? "agent" : "chat",
    });

    const result = await runAgentStream({
      chatRequest,
      env: dependencies.env,
      fetchImpl: dependencies.fetchImpl,
      signal: controller.signal,
      timeouts: {
        firstTokenTimeoutMs: dependencies.config.streamFirstTokenTimeoutMs,
        idleTimeoutMs: dependencies.config.streamIdleTimeoutMs,
        totalTimeoutMs: dependencies.config.streamTotalTimeoutMs,
      },
      toolRegistry: dependencies.toolRegistry,
      nativeToolProbe: dependencies.nativeToolProbe,
      emit: (event) => {
        if (event.type === "delta") {
          sse.send("delta", { content: event.content });
        } else if (event.type === "tool") {
          sse.send("tool", {
            name: event.name,
            label: event.label,
            argument: event.argument,
            ok: event.ok,
          });
        }
      },
      metrics: dependencies.metrics,
      logger: dependencies.logger,
      requestId,
    });

    sse.send("done", {
      mode: result.mode,
      rounds: result.rounds,
      toolCalls: result.toolEvents.length,
      finishReason: result.finishReason,
    });
  } catch (error) {
    if (error instanceof HttpError && error.code === "CLIENT_DISCONNECTED") {
      // 客户端主动取消：安静收尾，不打扰、不告警。
    } else if (error instanceof HttpError) {
      sse.send("error", { code: error.code, message: error.message });
    } else {
      sse.send("error", { code: "INTERNAL_ERROR", message: "服务内部错误。" });
    }
  } finally {
    clearInterval(heartbeat);
    removeDisconnectListener();
    rateLimiter.release(ip);
    sse.close();
  }
}

async function handleHealthRequest(request, response, { env, distDir }) {
  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    throw new HttpError(405, "METHOD_NOT_ALLOWED", "仅支持 GET 请求。");
  }

  let buildReady = false;
  try {
    const indexStats = await stat(resolve(distDir, "index.html"));
    buildReady = indexStats.isFile();
  } catch {
    buildReady = false;
  }

  sendJson(response, 200, {
    status: buildReady ? "ready" : "not_ready",
    buildReady,
    aiConfigured: Boolean(env.SILICONFLOW_API_KEY),
  });
}

async function handleMetricsRequest(request, response, dependencies) {
  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    throw new HttpError(405, "METHOD_NOT_ALLOWED", "仅支持 GET 请求。");
  }

  sendJson(response, 200, {
    metrics: dependencies.metrics.snapshot(),
    rateLimiter: dependencies.rateLimiter.snapshot(),
    knowledge: dependencies.toolRegistry.knowledgeAvailable
      ? { available: true, docs: dependencies.knowledgeIndex.docCount, byType: dependencies.knowledgeIndex.stats() }
      : { available: false },
    agent: {
      enabled: dependencies.toolRegistry.knowledgeAvailable,
      tools: dependencies.toolRegistry.specs.map((spec) => spec.function.name),
    },
  });
}

function isPathInsideDirectory(filePath, directory) {
  return filePath === directory || filePath.startsWith(`${directory}${sep}`);
}

async function serveStaticFile(request, response, distDir) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.setHeader("Allow", "GET, HEAD");
    throw new HttpError(405, "METHOD_NOT_ALLOWED", "仅支持 GET 或 HEAD 请求。");
  }

  const requestUrl = new URL(request.url || "/", "http://127.0.0.1");
  let pathname;
  try {
    pathname = decodeURIComponent(requestUrl.pathname);
  } catch {
    throw new HttpError(400, "INVALID_PATH", "请求路径无效。");
  }

  const relativePath = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  const safeDistDir = resolve(distDir);
  let filePath = resolve(safeDistDir, relativePath);
  if (!isPathInsideDirectory(filePath, safeDistDir)) {
    throw new HttpError(400, "INVALID_PATH", "请求路径无效。");
  }

  let fileStats;
  try {
    fileStats = await stat(filePath);
  } catch {
    if (extname(relativePath)) {
      throw new HttpError(404, "NOT_FOUND", "资源不存在。");
    }
    filePath = resolve(safeDistDir, "index.html");
    try {
      fileStats = await stat(filePath);
    } catch {
      throw new HttpError(404, "BUILD_NOT_FOUND", "未找到构建产物，请先运行 npm run build。");
    }
  }

  if (!fileStats.isFile()) {
    throw new HttpError(404, "NOT_FOUND", "资源不存在。");
  }

  response.writeHead(200, {
    "Content-Type": MIME_TYPES[extname(filePath).toLowerCase()] || "application/octet-stream",
    "Content-Length": fileStats.size,
    "X-Content-Type-Options": "nosniff",
  });

  if (request.method === "HEAD") {
    response.end();
    return;
  }

  createReadStream(filePath).on("error", () => response.destroy()).pipe(response);
}

/**
 * 创建可测试的 AI 对话引擎服务。
 * 兼容既有签名：{ env, fetchImpl, logger, requestTimeoutMs, distDir }；
 * 并支持注入 { rateLimiter, metrics, knowledgeIndex } 供测试使用。
 */
export function createAIProxyServer({
  env = process.env,
  fetchImpl = globalThis.fetch,
  logger = console,
  requestTimeoutMs,
  distDir = resolve(process.cwd(), "dist"),
  rateLimiter,
  metrics,
  knowledgeIndex,
  nativeToolProbe,
} = {}) {
  if (typeof fetchImpl !== "function") {
    throw new Error("当前 Node.js 环境不支持 fetch。");
  }

  const config = resolveConfig(env, requestTimeoutMs === undefined ? {} : { requestTimeoutMs });
  const dependencies = {
    env,
    fetchImpl,
    config,
    logger: createLogger(logger),
    distDir,
    metrics: metrics ?? createMetrics(),
    rateLimiter: rateLimiter
      ?? createRateLimiter({
        maxPerWindow: resolveConfig(env).rateLimitPerMinute,
        maxConcurrent: resolveConfig(env).rateLimitConcurrency,
      }),
    knowledgeIndex: knowledgeIndex ?? createKnowledgeIndex({ data: {} }),
    nativeToolProbe: nativeToolProbe
      ?? createNativeToolProbe({ env, fetchImpl, requestTimeoutMs: 10_000 }),
  };
  dependencies.toolRegistry = createToolRegistry({ knowledgeIndex: dependencies.knowledgeIndex });

  return createServer(async (request, response) => {
    const startedAt = Date.now();
    const requestId = randomUUID().slice(0, 8);
    const pathname = new URL(request.url || "/", "http://127.0.0.1").pathname;

    response.on("finish", () => {
      dependencies.logger.request({
        requestId,
        method: request.method,
        path: pathname,
        status: response.statusCode,
        durationMs: Date.now() - startedAt,
      });
      dependencies.metrics.recordRequest({ path: pathname, status: response.statusCode });
    });

    try {
      if (pathname === "/api/ai/chat") {
        await handleChatRequest(request, response, dependencies);
        return;
      }

      if (pathname === "/api/ai/chat/stream") {
        await handleChatStreamRequest(request, response, dependencies);
        return;
      }

      if (pathname === "/api/health") {
        await handleHealthRequest(request, response, dependencies);
        return;
      }

      if (pathname === "/api/metrics") {
        await handleMetricsRequest(request, response, dependencies);
        return;
      }

      await serveStaticFile(request, response, dependencies.distDir);
    } catch (error) {
      const httpError = error instanceof HttpError
        ? error
        : new HttpError(500, "INTERNAL_ERROR", "服务内部错误。");

      if (httpError.status >= 500) {
        dependencies.logger.error(`[AI server] ${httpError.code}`);
      }
      dependencies.metrics.recordError(httpError.code);

      if (response.headersSent) {
        // SSE 场景：错误事件已在处理器内部推送；这里只确保连接关闭。
        if (!response.writableEnded) {
          response.end();
        }
        return;
      }

      sendError(response, httpError);
    }
  });
}

export function parsePort(argv = process.argv.slice(2), fallback = 8787) {
  const portIndex = argv.indexOf("--port");
  if (portIndex === -1) {
    return fallback;
  }

  const port = Number(argv[portIndex + 1]);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("端口必须是 1 到 65535 之间的整数。");
  }
  return port;
}
