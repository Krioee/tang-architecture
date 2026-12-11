/**
 * 轻量知识库检索：中文 bigram 词频评分，零外部依赖。
 * 数据来自 server/knowledge/data/knowledge.json（由 npm run knowledge:export 从 src/data 导出）。
 * 用途：Agent 工具的数据底座 + 工具不可用时的降级检索注入（RAG-lite）。
 */

import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const CJK_REGEX = /[\u4e00-\u9fa5]/;

/** 中英混合分词：英文按词、中文按二元组（另保留单字兜底）。 */
export function tokenize(text) {
  if (typeof text !== "string" || text.length === 0) {
    return [];
  }

  const tokens = [];
  const asciiWords = text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
  tokens.push(...asciiWords);

  const cjk = text.match(/[\u4e00-\u9fa5]/g)?.join("") ?? "";
  if (cjk.length === 1) {
    tokens.push(cjk);
  } else {
    for (let i = 0; i < cjk.length - 1; i += 1) {
      tokens.push(cjk.slice(i, i + 2));
    }
  }

  return tokens;
}

function countTerms(tokens) {
  const counts = new Map();
  for (const token of tokens) {
    counts.set(token, (counts.get(token) ?? 0) + 1);
  }
  return counts;
}

/**
 * 创建检索索引。data 结构见 scripts/export-knowledge.ts。
 */
export function createKnowledgeIndex({ data } = {}) {
  /** @type {Array<{ type: string, id: string, title: string, terms: Map<string, number>, termCount: number, payload: object }>} */
  const docs = [];

  function addDoc(type, id, title, text, payload) {
    const tokens = tokenize(`${title} ${title} ${title} ${text}`);
    docs.push({
      type,
      id,
      title,
      terms: countTerms(tokens),
      termCount: tokens.length,
      payload,
    });
  }

  for (const building of data.buildings ?? []) {
    addDoc(
      "building",
      building.id,
      building.title,
      [
        building.type, building.period, building.location, building.level,
        building.structure, building.materials,
        ...(building.features ?? []),
        ...(building.techDetails ?? []).map((detail) => `${detail.title} ${detail.description}`),
        building.description,
      ].join(" "),
      building,
    );
  }

  for (const poem of data.poems ?? []) {
    addDoc(
      "poem",
      poem.id,
      poem.title,
      [poem.author, poem.year, poem.location, poem.content, poem.background,
        ...(poem.keywords ?? []).map((keyword) => `${keyword.word} ${keyword.explanation}`)].join(" "),
      poem,
    );
  }

  for (const stop of data.journey ?? []) {
    addDoc(
      "journey",
      `${stop.period}-${stop.age}`,
      `${stop.period}·${stop.age}`,
      [stop.year, stop.event, stop.description, stop.buildingId].join(" "),
      stop,
    );
  }

  for (const periodPrices of data.prices ?? []) {
    for (const item of periodPrices.items ?? []) {
      addDoc(
        "price",
        `${periodPrices.key}-${item.item}`,
        `${periodPrices.period}·${item.item}`,
        [periodPrices.year, item.category, item.description, item.note,
          periodPrices.buildingCostEstimate?.title ?? "",
          ...(periodPrices.buildingCostEstimate?.breakdown ?? [])].join(" "),
        { period: periodPrices.period, year: periodPrices.year, ...item },
      );
    }
  }

  for (const question of data.quiz ?? []) {
    addDoc(
      "quiz",
      question.id,
      question.question,
      [...question.options, question.explanation, question.aiExpertNote].join(" "),
      question,
    );
  }

  const docCount = docs.length;

  /**
   * 关键词检索。返回按相关度排序的 payload 数组。
   * @param {string} query 用户查询或工具入参
   * @param {{ type?: string | string[], limit?: number }} options
   */
  function search(query, { type, limit = 5 } = {}) {
    const queryTerms = countTerms(tokenize(query));
    if (queryTerms.size === 0 || docs.length === 0) {
      return [];
    }

    const acceptedTypes = Array.isArray(type) ? new Set(type) : type ? new Set([type]) : null;
    const scored = [];

    for (const doc of docs) {
      if (acceptedTypes && !acceptedTypes.has(doc.type)) {
        continue;
      }

      let score = 0;
      for (const [term, queryCount] of queryTerms) {
        const docCount = doc.terms.get(term);
        if (docCount) {
          score += (1 + Math.log(docCount)) * queryCount / doc.termCount;
        }
      }

      if (score > 0) {
        scored.push({ score, doc });
      }
    }

    scored.sort((a, b) => b.score - a.score);

    return scored.slice(0, Math.max(1, limit)).map(({ score, doc }) => ({
      score: Number(score.toFixed(4)),
      type: doc.type,
      payload: doc.payload,
    }));
  }

  /**
   * 抽取一道题：优先按主题匹配，否则随机。
   */
  function pickQuiz(topic, { excludeId } = {}) {
    const quizDocs = docs.filter((doc) => doc.type === "quiz" && doc.id !== excludeId);
    if (quizDocs.length === 0) {
      return null;
    }

    if (topic) {
      const matched = search(topic, { type: "quiz", limit: 3 });
      if (matched.length > 0) {
        return matched[0].payload;
      }
    }

    return quizDocs[Math.floor(Math.random() * quizDocs.length)].payload;
  }

  return {
    docCount,
    search,
    pickQuiz,
    stats() {
      const byType = {};
      for (const doc of docs) {
        byType[doc.type] = (byType[doc.type] ?? 0) + 1;
      }
      return byType;
    },
  };
}

/**
 * 从磁盘加载知识库文件。文件缺失时返回 null（服务照常启动，工具降级）。
 */
export async function loadKnowledgeData(filePath) {
  try {
    const raw = await readFile(filePath, "utf8");
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export const DEFAULT_KNOWLEDGE_PATH = resolve(process.cwd(), "server/knowledge/data/knowledge.json");
