/**
 * 日志包装：结构化一行式输出。
 * 铁律（有测试保证）：任何日志都不得包含用户提示词内容与上游密钥。
 * 注入的 logger 可能只实现 error（现有测试即如此），info/warn 需安全降级。
 */

export function createLogger(base = console) {
  const error = typeof base.error === "function" ? base.error.bind(base) : () => {};
  const warn = typeof base.warn === "function" ? base.warn.bind(base) : () => {};
  const info = typeof base.info === "function" ? base.info.bind(base) : () => {};

  return {
    info,
    warn,
    error,
    request({ requestId, method, path, status, durationMs, mode }) {
      const parts = [
        `[request]`,
        `id=${requestId}`,
        `${method} ${path}`,
        `status=${status}`,
        `duration=${durationMs}ms`,
      ];
      if (mode) {
        parts.push(`mode=${mode}`);
      }
      info(parts.join(" "));
    },
    agent({ requestId, round, tool }) {
      info(`[agent] id=${requestId} round=${round} tool=${tool}`);
    },
  };
}
