/**
 * 本地 AI 服务入口。
 * 职责：加载配置与知识库 → 组装依赖 → 监听 127.0.0.1。
 * createAIProxyServer / parsePort 从 app.mjs re-export，保持既有测试与脚本的导入路径。
 */

import dotenv from "dotenv";

dotenv.config({ quiet: true });

import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { createKnowledgeIndex, loadKnowledgeData } from "./knowledge/search.mjs";

export { createAIProxyServer, parsePort } from "./app.mjs";

const KNOWLEDGE_PATH = resolve(process.cwd(), "server/knowledge/data/knowledge.json");

async function buildKnowledgeIndex() {
  const data = await loadKnowledgeData(KNOWLEDGE_PATH);
  if (!data) {
    console.warn(`[AI server] 知识库文件缺失（${KNOWLEDGE_PATH}），Agent 工具将降级运行。可执行 npm run knowledge:export 生成。`);
    return createKnowledgeIndex({ data: {} });
  }
  return createKnowledgeIndex({ data });
}

function isMainModule() {
  return process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
}

if (isMainModule()) {
  const { createAIProxyServer, parsePort } = await import("./app.mjs");
  const port = parsePort();
  const knowledgeIndex = await buildKnowledgeIndex();

  const server = createAIProxyServer({ knowledgeIndex });
  server.listen(port, "127.0.0.1", () => {
    const tools = knowledgeIndex.docCount > 0 ? `知识库 ${knowledgeIndex.docCount} 条` : "知识库未加载";
    console.log(`本地 AI 服务已启动：http://127.0.0.1:${port}（${tools}）`);
  });

  const shutdown = () => server.close(() => process.exit(0));
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}
