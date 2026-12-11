/**
 * 请求校验：消息结构、采样参数与人格白名单。
 * 客户端不允许携带 system 消息——人格 Prompt 一律由服务端注入，
 * 防止把本地 AI 服务当作通用大模型 API 白嫖或注入越权人格。
 */

import { MAX_MESSAGES, MAX_CONTENT_LENGTH, MAX_TOKENS } from "../config.mjs";
import { HttpError } from "./http.mjs";
import { resolvePersona } from "./personas.mjs";

const ALLOWED_ROLES = new Set(["system", "user", "assistant"]);
const CLIENT_ALLOWED_ROLES = new Set(["user", "assistant"]);
const ALLOWED_MODES = new Set(["agent", "chat"]);

function parseOptionalNumber(value, { name, minimum, maximum, integer = false, defaultValue }) {
  if (value === undefined) {
    return defaultValue;
  }

  if (typeof value !== "number" || !Number.isFinite(value) || (integer && !Number.isInteger(value))) {
    throw new HttpError(400, "INVALID_REQUEST", `${name} 参数格式不正确。`);
  }

  if (value < minimum || value > maximum) {
    throw new HttpError(400, "INVALID_REQUEST", `${name} 参数超出允许范围。`);
  }

  return value;
}

function validateMessages(payload) {
  const { messages } = payload;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_MESSAGES) {
    throw new HttpError(400, "INVALID_MESSAGES", `messages 必须包含 1 到 ${MAX_MESSAGES} 条消息。`);
  }

  return messages.map((message) => {
    if (!message || typeof message !== "object" || Array.isArray(message)) {
      throw new HttpError(400, "INVALID_MESSAGES", "消息格式不正确。");
    }

    const { role, content } = message;
    if (!ALLOWED_ROLES.has(role)) {
      throw new HttpError(400, "INVALID_MESSAGES", "消息角色不被支持。");
    }

    if (!CLIENT_ALLOWED_ROLES.has(role)) {
      throw new HttpError(400, "SYSTEM_PROMPT_FORBIDDEN", "人格设定由服务端管理，请使用 persona 参数选择角色。");
    }

    if (typeof content !== "string" || content.trim().length === 0 || content.length > MAX_CONTENT_LENGTH) {
      throw new HttpError(400, "INVALID_MESSAGES", `每条消息必须为 1 到 ${MAX_CONTENT_LENGTH} 个字符。`);
    }

    return { role, content };
  });
}

/**
 * 校验并规范化 AI 请求。options:
 * - withMode: 是否接受 mode 字段（仅流式端点）。
 */
export function validateChatRequest(payload, { withMode = false } = {}) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new HttpError(400, "INVALID_REQUEST", "请求体必须是 JSON 对象。");
  }

  const messages = validateMessages(payload);
  const persona = resolvePersona(payload.persona);

  const normalized = {
    persona,
    messages,
    temperature: parseOptionalNumber(payload.temperature, {
      name: "temperature",
      minimum: 0,
      maximum: 2,
      defaultValue: 0.7,
    }),
    maxTokens: parseOptionalNumber(payload.maxTokens, {
      name: "maxTokens",
      minimum: 1,
      maximum: MAX_TOKENS,
      integer: true,
      defaultValue: MAX_TOKENS,
    }),
    frequencyPenalty: parseOptionalNumber(payload.frequencyPenalty, {
      name: "frequencyPenalty",
      minimum: -2,
      maximum: 2,
      defaultValue: undefined,
    }),
    presencePenalty: parseOptionalNumber(payload.presencePenalty, {
      name: "presencePenalty",
      minimum: -2,
      maximum: 2,
      defaultValue: undefined,
    }),
  };

  if (withMode) {
    const mode = payload.mode === undefined ? "agent" : payload.mode;
    if (!ALLOWED_MODES.has(mode)) {
      throw new HttpError(400, "INVALID_REQUEST", 'mode 仅支持 "agent" 或 "chat"。');
    }
    normalized.mode = mode;
  }

  return normalized;
}
