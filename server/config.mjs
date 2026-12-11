/**
 * 服务端配置：常量集中管理，环境变量只做覆盖。
 * 例外：对话模型在开发期锁定并验证，不提供环境变量覆盖（见 FIXED_AI_MODEL）。
 * 默认值必须与 README / DEPLOY-APACHE.md 中的描述保持一致。
 */

export const DEFAULT_AI_BASE_URL = "https://api.siliconflow.cn/v1";

/** 模型在开发期锁定并验证，演示与部署使用同一模型；如需更换须线下重新验证后修改此常量。 */
export const FIXED_AI_MODEL = "qwen/Qwen2.5-32B-Instruct";

/** 请求体与消息限制 */
export const MAX_REQUEST_BYTES = 32 * 1024;
export const MAX_MESSAGES = 8;
export const MAX_CONTENT_LENGTH = 4_000;
export const MAX_TOKENS = 500;

/** 非流式上游超时（与 README「AI 服务架构」一致：15 秒） */
export const DEFAULT_REQUEST_TIMEOUT_MS = 15_000;

/** 流式链路超时：首字节 / 相邻数据块 / 总时长 */
export const STREAM_FIRST_TOKEN_TIMEOUT_MS = 15_000;
export const STREAM_IDLE_TIMEOUT_MS = 30_000;
export const STREAM_TOTAL_TIMEOUT_MS = 60_000;

/** Agent 循环限制 */
export const AGENT_MAX_TOOL_ROUNDS = 3;
export const TOOL_RESULT_MAX_CHARS = 1_600;
export const RETRIEVAL_REFERENCE_MAX_CHARS = 2_400;

/** 内存限流默认值（可用环境变量覆盖） */
export const DEFAULT_RATE_LIMIT_PER_MINUTE = 10;
export const DEFAULT_RATE_LIMIT_CONCURRENCY = 2;

function readIntFromEnv(env, key, fallback, { minimum, maximum }) {
  const raw = env[key];
  if (raw === undefined || raw === "") {
    return fallback;
  }

  const value = Number(raw);
  if (!Number.isFinite(value) || !Number.isInteger(value) || value < minimum || value > maximum) {
    return fallback;
  }

  return value;
}

function readMsFromEnv(env, key, fallback, { minimum, maximum }) {
  const raw = env[key];
  if (raw === undefined || raw === "") {
    return fallback;
  }

  const value = Number(raw);
  if (!Number.isFinite(value) || value < minimum || value > maximum) {
    return fallback;
  }

  return value;
}

/**
 * 从环境变量解析运行配置。显式传入的 options（测试注入）优先于环境变量。
 */
export function resolveConfig(env = process.env, options = {}) {
  return {
    aiBaseUrl: env.AI_BASE_URL || DEFAULT_AI_BASE_URL,
    requestTimeoutMs: options.requestTimeoutMs
      ?? readMsFromEnv(env, "AI_REQUEST_TIMEOUT_MS", DEFAULT_REQUEST_TIMEOUT_MS, { minimum: 1_000, maximum: 120_000 }),
    streamFirstTokenTimeoutMs: readMsFromEnv(env, "AI_STREAM_FIRST_TOKEN_TIMEOUT_MS", STREAM_FIRST_TOKEN_TIMEOUT_MS, {
      minimum: 1_000,
      maximum: 120_000,
    }),
    streamIdleTimeoutMs: readMsFromEnv(env, "AI_STREAM_IDLE_TIMEOUT_MS", STREAM_IDLE_TIMEOUT_MS, {
      minimum: 1_000,
      maximum: 300_000,
    }),
    streamTotalTimeoutMs: readMsFromEnv(env, "AI_STREAM_TOTAL_TIMEOUT_MS", STREAM_TOTAL_TIMEOUT_MS, {
      minimum: 5_000,
      maximum: 600_000,
    }),
    rateLimitPerMinute: readIntFromEnv(env, "AI_RATE_LIMIT_PER_MINUTE", DEFAULT_RATE_LIMIT_PER_MINUTE, {
      minimum: 1,
      maximum: 10_000,
    }),
    rateLimitConcurrency: readIntFromEnv(env, "AI_RATE_LIMIT_CONCURRENCY", DEFAULT_RATE_LIMIT_CONCURRENCY, {
      minimum: 1,
      maximum: 100,
    }),
  };
}
