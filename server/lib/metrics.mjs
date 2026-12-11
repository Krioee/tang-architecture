/**
 * 进程内指标：请求计数、错误码分布、上游延迟分位数、Agent 工具调用统计。
 * 通过 GET /api/metrics 暴露（服务只监听 127.0.0.1，不暴露公网）。
 */

const MAX_LATENCY_SAMPLES = 500;

export function createMetrics({ startedAt = Date.now() } = {}) {
  const counters = {
    totalRequests: 0,
    aiChatRequests: 0,
    aiStreamRequests: 0,
    agentToolCalls: 0,
    agentFallbacks: 0,
    rateLimited: 0,
  };
  const statusCounts = new Map();
  const errorCodes = new Map();
  const upstreamLatencies = [];
  /** @type {Map<string, number>} Agent 工具调用次数（按工具名） */
  const toolUsage = new Map();

  function bump(map, key) {
    map.set(key, (map.get(key) ?? 0) + 1);
  }

  function recordRequest({ path, status }) {
    counters.totalRequests += 1;
    if (path === "/api/ai/chat") {
      counters.aiChatRequests += 1;
    }
    if (path === "/api/ai/chat/stream") {
      counters.aiStreamRequests += 1;
    }
    bump(statusCounts, String(status));
  }

  function recordError(code) {
    if (code) {
      bump(errorCodes, code);
    }
  }

  function recordUpstreamLatency(ms) {
    upstreamLatencies.push(ms);
    if (upstreamLatencies.length > MAX_LATENCY_SAMPLES) {
      upstreamLatencies.shift();
    }
  }

  function recordToolCall(name) {
    counters.agentToolCalls += 1;
    bump(toolUsage, name);
  }

  function recordRateLimited() {
    counters.rateLimited += 1;
  }

  function recordAgentFallback() {
    counters.agentFallbacks += 1;
  }

  function percentile(sorted, ratio) {
    if (sorted.length === 0) {
      return null;
    }
    const index = Math.min(sorted.length - 1, Math.ceil(sorted.length * ratio) - 1);
    return sorted[index];
  }

  function snapshot() {
    const sorted = [...upstreamLatencies].sort((a, b) => a - b);
    const avg = sorted.length > 0
      ? Math.round(sorted.reduce((sum, value) => sum + value, 0) / sorted.length)
      : null;

    return {
      startedAt: new Date(startedAt).toISOString(),
      uptimeSeconds: Math.round((Date.now() - startedAt) / 1000),
      counters: { ...counters },
      statusCounts: Object.fromEntries(statusCounts),
      errorCodes: Object.fromEntries(errorCodes),
      upstream: {
        samples: sorted.length,
        avgMs: avg,
        p95Ms: percentile(sorted, 0.95),
      },
      agentTools: Object.fromEntries(toolUsage),
    };
  }

  return {
    recordRequest,
    recordError,
    recordUpstreamLatency,
    recordToolCall,
    recordRateLimited,
    recordAgentFallback,
    snapshot,
  };
}
