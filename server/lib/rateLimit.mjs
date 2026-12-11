/**
 * 内存限流器：每 IP 滑动窗口请求数 + 单 IP 并发数上限。
 * 纯内存实现（重启即清空），与「无自建业务后端」的定位一致；
 * 公网环境的深度防护仍由 Apache mod_evasive 承担。
 */

export function createRateLimiter({
  windowMs = 60_000,
  maxPerWindow = 20,
  maxConcurrent = 2,
  now = Date.now,
} = {}) {
  /** @type {Map<string, { hits: number[], inFlight: number }>} */
  const buckets = new Map();

  function prune(entry, currentTime) {
    while (entry.hits.length > 0 && currentTime - entry.hits[0] >= windowMs) {
      entry.hits.shift();
    }
  }

  /**
   * 尝试为一次 AI 请求占用配额。成功后必须调用 release()。
   * @returns {{ ok: true } | { ok: false, retryAfterMs: number, reason: "rate" | "concurrency" }}
   */
  function acquire(ip) {
    const currentTime = now();
    let entry = buckets.get(ip);
    if (!entry) {
      entry = { hits: [], inFlight: 0 };
      buckets.set(ip, entry);
    }

    prune(entry, currentTime);

    if (entry.hits.length >= maxPerWindow) {
      const retryAfterMs = windowMs - (currentTime - entry.hits[0]);
      return { ok: false, retryAfterMs: Math.max(1, Math.ceil(retryAfterMs / 1000)) * 1000, reason: "rate" };
    }

    if (entry.inFlight >= maxConcurrent) {
      return { ok: false, retryAfterMs: 1_000, reason: "concurrency" };
    }

    entry.hits.push(currentTime);
    entry.inFlight += 1;
    return { ok: true };
  }

  function release(ip) {
    const entry = buckets.get(ip);
    if (!entry) {
      return;
    }
    entry.inFlight = Math.max(0, entry.inFlight - 1);
    if (entry.inFlight === 0 && entry.hits.length === 0) {
      buckets.delete(ip);
    }
  }

  function snapshot() {
    const currentTime = now();
    let trackedIps = 0;
    let activeRequests = 0;
    for (const entry of buckets.values()) {
      prune(entry, currentTime);
      trackedIps += 1;
      activeRequests += entry.inFlight;
    }
    return { windowMs, maxPerWindow, maxConcurrent, trackedIps, activeRequests };
  }

  return { acquire, release, snapshot };
}
