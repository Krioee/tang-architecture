import { AIChatRequestError } from "@/lib/aiClient";

export interface AIChatErrorState {
  code: string;
  title: string;
  message: string;
  question: string;
}

export function describeAIChatError(error: unknown, question: string): AIChatErrorState {
  const code = error instanceof AIChatRequestError ? error.code : "UNKNOWN_ERROR";
  const details: Record<string, Pick<AIChatErrorState, "title" | "message">> = {
    AI_NOT_CONFIGURED: { title: "AI 密钥未配置", message: "请检查本地 .env 中的 AI 配置后重试。" },
    AI_LOCAL_SERVICE_UNAVAILABLE: { title: "本地服务未启动", message: "请通过 npm run demo 启动完整演示服务。" },
    NETWORK_OFFLINE: { title: "网络未连接", message: "联网后可沿用原问题重新提问。" },
    UPSTREAM_TIMEOUT: { title: "模型响应超时", message: "上游模型未在规定时间内返回，请重新提问。" },
    AI_TIMEOUT: { title: "模型响应超时", message: "15 秒内未收到回复，请重新提问。" },
    UPSTREAM_REQUEST_FAILED: { title: "上游服务异常", message: "真实 AI 服务暂时不可用，请稍后重试。" },
    UPSTREAM_INVALID_RESPONSE: { title: "AI 返回异常", message: "模型返回内容无法解析，请重新提问。" },
    INVALID_RESPONSE: { title: "服务返回异常", message: "本地服务返回了无法解析的内容。" },
  };
  const fallback = { title: "AI 请求失败", message: error instanceof Error ? error.message : "请稍后重试。" };
  return { code, question, ...(details[code] ?? fallback) };
}
