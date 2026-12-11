/**
 * HTTP 基础设施：统一错误类型、JSON 响应与 SSE 流式读写。
 */

import { MAX_REQUEST_BYTES } from "../config.mjs";

export class HttpError extends Error {
  constructor(status, code, message, { headers } = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.headers = headers;
  }
}

export function sendJson(response, status, payload, headers = {}) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    ...headers,
  });
  response.end(JSON.stringify(payload));
}

export function sendError(response, error) {
  sendJson(response, error.status, {
    error: {
      code: error.code,
      message: error.message,
    },
  }, error.headers);
}

export function readJsonBody(request) {
  return new Promise((resolveBody, rejectBody) => {
    const contentLength = Number(request.headers["content-length"]);
    if (Number.isFinite(contentLength) && contentLength > MAX_REQUEST_BYTES) {
      request.resume();
      rejectBody(new HttpError(413, "REQUEST_TOO_LARGE", "请求内容过大。"));
      return;
    }

    const chunks = [];
    let receivedBytes = 0;

    request.on("data", (chunk) => {
      receivedBytes += chunk.length;
      if (receivedBytes > MAX_REQUEST_BYTES) {
        rejectBody(new HttpError(413, "REQUEST_TOO_LARGE", "请求内容过大。"));
        request.destroy();
        return;
      }
      chunks.push(chunk);
    });

    request.on("error", () => rejectBody(new HttpError(400, "INVALID_REQUEST", "请求读取失败。")));
    request.on("end", () => {
      try {
        const rawBody = Buffer.concat(chunks).toString("utf8");
        resolveBody(JSON.parse(rawBody));
      } catch {
        rejectBody(new HttpError(400, "INVALID_JSON", "请求体不是有效的 JSON。"));
      }
    });
  });
}

const SSE_COMMON_HEADERS = {
  "Content-Type": "text/event-stream; charset=utf-8",
  "Cache-Control": "no-store",
  Connection: "keep-alive",
  "X-Accel-Buffering": "no",
};

/**
 * 建立 SSE 连接。返回 { send, comment, close }：
 * - send(event, data)  写入一个具名事件
 * - comment(text)      写入心跳注释行（防止代理空闲断连）
 * - close()            结束响应
 */
export function openSse(response) {
  response.writeHead(200, SSE_COMMON_HEADERS);
  response.write(":connected\n\n");

  let closed = false;

  const send = (event, data) => {
    if (closed || response.writableEnded || response.destroyed) {
      return;
    }
    response.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  const comment = (text = "ping") => {
    if (closed || response.writableEnded || response.destroyed) {
      return;
    }
    response.write(`: ${text}\n\n`);
  };

  const close = () => {
    if (closed) {
      return;
    }
    closed = true;
    response.end();
  };

  return { send, comment, close };
}
