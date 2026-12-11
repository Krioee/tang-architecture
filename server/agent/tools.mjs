/**
 * Agent 工具集：把答辩 PDF「探索→对话→答题→收集→推荐」闭环背后的
 * 文化知识（建筑志/诗词/年表/物价/题库）暴露为大模型可调用的工具。
 * 数据全部来自本地知识库，不产生任何额外外部请求。
 */

import { TOOL_RESULT_MAX_CHARS } from "../config.mjs";

function truncate(text, limit = TOOL_RESULT_MAX_CHARS) {
  if (text.length <= limit) {
    return text;
  }
  return `${text.slice(0, limit)}\n…(已截断)`;
}

function formatBuilding(building) {
  const lines = [
    `【${building.title}】(${building.type} · ${building.period} · ${building.location})`,
    `等级:${building.level}；规模:${building.area}`,
    `结构:${building.structure}；材料:${building.materials}`,
    `特色:${(building.features ?? []).join("、")}`,
    `概述:${building.description}`,
  ];
  for (const detail of building.techDetails ?? []) {
    lines.push(`- ${detail.title}:${detail.description}`);
  }
  return lines.join("\n");
}

function formatPoem(poem) {
  return [
    `《${poem.title}》${poem.author}(${poem.dynasty}${poem.year ? `·${poem.year}` : ""}${poem.location ? `·${poem.location}` : ""})`,
    poem.content,
    `背景:${poem.background}`,
    ...(poem.keywords ?? []).map((keyword) => `注「${keyword.word}」:${keyword.explanation}`),
  ].join("\n");
}

function formatQuiz(question) {
  const optionLetters = ["A", "B", "C", "D", "E", "F"];
  const options = (question.options ?? [])
    .map((option, index) => `${optionLetters[index]}. ${option}`)
    .join("\n");
  const correctLetter = optionLetters[question.correctAnswer] ?? "";
  return [
    `题目:${question.question}`,
    options,
    `正确答案:${correctLetter}`,
    `解析:${question.explanation}`,
    question.aiExpertNote ? `乐天点评:${question.aiExpertNote}` : "",
  ].filter(Boolean).join("\n");
}

const TOOL_LABELS = {
  search_buildings: "查阅建筑志",
  search_poems: "翻检诗集",
  get_journey: "回望平生",
  get_prices: "核对物价",
  get_quiz: "出题考校",
  recommend_poems: "荐诗",
};

export function getToolLabel(name) {
  return TOOL_LABELS[name] ?? name;
}

/**
 * 创建工具注册表。
 * @param {{ knowledgeIndex: object | null }} dependencies
 */
export function createToolRegistry({ knowledgeIndex } = {}) {
  const knowledgeAvailable = Boolean(knowledgeIndex && knowledgeIndex.docCount > 0);

  const specs = [
    {
      type: "function",
      function: {
        name: "search_buildings",
        description: "查询唐代建筑知识库：建筑形制、结构、材料、工艺细节（如斗拱、夯土、琉璃瓦、里坊、四合院、园林水系）。回答任何建筑技术问题前应先调用。",
        parameters: {
          type: "object",
          properties: {
            keyword: { type: "string", description: "检索关键词，如：斗拱、茅屋、大明宫、园林水系" },
          },
          required: ["keyword"],
        },
      },
    },
    {
      type: "function",
      function: {
        name: "search_poems",
        description: "检索白居易诗集：原文、创作背景、建筑相关词语注释。引用诗文佐证回答时调用。",
        parameters: {
          type: "object",
          properties: {
            keyword: { type: "string", description: "检索关键词，如：茅屋、长安、草、池上" },
          },
          required: ["keyword"],
        },
      },
    },
    {
      type: "function",
      function: {
        name: "get_journey",
        description: "查询白居易人生年表（29岁入仕/36岁为官/50岁归京/65岁归隐）与各阶段对应的建筑经历。",
        parameters: {
          type: "object",
          properties: {
            stage: { type: "string", description: "人生阶段或年份，如：入仕、为官、归隐、800年、65岁；留空返回全部阶段概览" },
          },
        },
      },
    },
    {
      type: "function",
      function: {
        name: "get_prices",
        description: "查询唐代建筑材料与人工物价（琉璃瓦、斗拱、夯土、工匠工钱等），用于营造成本类问题。",
        parameters: {
          type: "object",
          properties: {
            keyword: { type: "string", description: "材料或条目关键词，如：琉璃瓦、工匠、木材" },
          },
        },
      },
    },
    {
      type: "function",
      function: {
        name: "get_quiz",
        description: "从题库抽取一道唐代建筑知识题（含答案与解析）。当访客想被考校、或需要检验学习成果时调用。",
        parameters: {
          type: "object",
          properties: {
            topic: { type: "string", description: "出题主题，如：斗拱、城市规划；留空则随机" },
          },
        },
      },
    },
    {
      type: "function",
      function: {
        name: "recommend_poems",
        description: "根据访客的心情或偏好推荐诗作（智能诗词推荐），返回原诗与推荐理由素材。",
        parameters: {
          type: "object",
          properties: {
            mood: { type: "string", description: "访客的心情或偏好，如：闲适、思乡、壮志、田园" },
          },
          required: ["mood"],
        },
      },
    },
  ];

  function requireKnowledge() {
    if (!knowledgeAvailable) {
      return "知识库暂未加载，请依据你已有的知识谨慎作答，并说明无法核对馆藏资料。";
    }
    return null;
  }

  const executors = {
    search_buildings({ keyword }) {
      const unavailable = requireKnowledge();
      if (unavailable) {
        return unavailable;
      }
      const results = knowledgeIndex.search(keyword ?? "", { type: "building", limit: 2 });
      if (results.length === 0) {
        return `建筑志中未检索到「${keyword}」的相关条目。`;
      }
      return results.map(({ payload }) => formatBuilding(payload)).join("\n\n");
    },

    search_poems({ keyword }) {
      const unavailable = requireKnowledge();
      if (unavailable) {
        return unavailable;
      }
      const results = knowledgeIndex.search(keyword ?? "", { type: "poem", limit: 2 });
      if (results.length === 0) {
        return `诗集中未检索到与「${keyword}」相关的作品。`;
      }
      return results.map(({ payload }) => formatPoem(payload)).join("\n\n");
    },

    get_journey({ stage }) {
      const unavailable = requireKnowledge();
      if (unavailable) {
        return unavailable;
      }
      if (!stage) {
        const all = knowledgeIndex.search("进士 拾遗 贬 江州 履道里 长安", { type: "journey", limit: 4 });
        if (all.length === 0) {
          return "年表中暂无条目。";
        }
        return all
          .map(({ payload }) => `${payload.age}(${payload.year}·${payload.period}):${payload.event}——${payload.description}`)
          .join("\n");
      }
      const results = knowledgeIndex.search(stage, { type: "journey", limit: 2 });
      if (results.length === 0) {
        return `年表中未检索到「${stage}」阶段。`;
      }
      return results
        .map(({ payload }) => `${payload.age}(${payload.year}·${payload.period}):${payload.event}——${payload.description}`)
        .join("\n");
    },

    get_prices({ keyword }) {
      const unavailable = requireKnowledge();
      if (unavailable) {
        return unavailable;
      }
      const results = knowledgeIndex.search(keyword ?? "物价 材料", { type: "price", limit: 5 });
      if (results.length === 0) {
        return `物价志中未检索到「${keyword}」相关条目。`;
      }
      return results
        .map(({ payload }) => `${payload.period}(${payload.year})·${payload.item}:${payload.price} ${payload.unit}——${payload.description}${payload.note ? `(${payload.note})` : ""}`)
        .join("\n");
    },

    get_quiz({ topic }) {
      const unavailable = requireKnowledge();
      if (unavailable) {
        return unavailable;
      }
      const question = knowledgeIndex.pickQuiz(topic ?? "");
      if (!question) {
        return "题库暂无可用题目。";
      }
      return formatQuiz(question);
    },

    recommend_poems({ mood }) {
      const unavailable = requireKnowledge();
      if (unavailable) {
        return unavailable;
      }
      const results = knowledgeIndex.search(mood ?? "", { type: "poem", limit: 3 });
      if (results.length === 0) {
        const fallback = knowledgeIndex.search("闲居 池 竹", { type: "poem", limit: 1 });
        return fallback.length > 0
          ? `未找到与「${mood}」直接相关的诗，可推荐:\n${formatPoem(fallback[0].payload)}`
          : `诗集中未找到与「${mood}」相关的作品。`;
      }
      return results.map(({ payload }) => formatPoem(payload)).join("\n\n");
    },
  };

  /**
   * 执行一次工具调用，返回给模型的结果文本（已限长）。
   */
  async function execute(name, rawArguments) {
    const executor = executors[name];
    if (!executor) {
      return { ok: false, result: `未知工具:${name}` };
    }

    let args = {};
    if (typeof rawArguments === "string" && rawArguments.trim().length > 0) {
      try {
        args = JSON.parse(rawArguments);
      } catch {
        return { ok: false, result: `工具 ${name} 的参数不是合法 JSON。` };
      }
    } else if (rawArguments && typeof rawArguments === "object") {
      args = rawArguments;
    }

    try {
      const result = await executor(args ?? {});
      return { ok: true, result: truncate(String(result)) };
    } catch {
      return { ok: false, result: `工具 ${name} 执行失败。` };
    }
  }

  return { specs, execute, knowledgeAvailable, knowledgeIndex };
}
