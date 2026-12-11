/**
 * 知识库导出脚本：把前端 src/data 的静态文化数据导出为服务端检索用 JSON。
 *
 * 运行：npm run knowledge:export
 * 产物：server/knowledge/data/knowledge.json（提交入库，服务端演示不依赖本脚本）
 *
 * 注意：只导入纯数据文件；baiJuyiJourney.ts / pixelDirectory.ts 引用了图片资源，不能在 Node 侧导入。
 * 白居易年表使用 buildings.ts 内的 baiJuyiTimeline。
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { baiJuyiTimeline, buildingsData } from "../src/data/buildings";
import { quizQuestions } from "../src/data/quizQuestions";
import { changLePoems } from "../src/data/poems";
import { tangPricesData } from "../src/data/tangPrices";

const here = dirname(fileURLToPath(import.meta.url));
const outputPath = resolve(here, "../server/knowledge/data/knowledge.json");

const knowledge = {
  generatedAt: new Date().toISOString(),
  source: "src/data/{buildings,poems,quizQuestions,tangPrices}.ts",
  buildings: Object.values(buildingsData).map((building) => ({
    id: building.id,
    title: building.title,
    type: building.type,
    period: building.period,
    location: building.location,
    level: building.level,
    area: building.area,
    structure: building.structure,
    materials: building.materials,
    features: building.features,
    techDetails: building.techDetails,
    description: building.description,
  })),
  poems: changLePoems.map((poem) => ({
    id: poem.id,
    title: poem.title,
    author: poem.author,
    dynasty: poem.dynasty,
    year: poem.year ?? "",
    location: poem.location ?? "",
    content: poem.content.join("\n"),
    background: poem.background,
    keywords: poem.keywords,
  })),
  journey: baiJuyiTimeline.map((item) => ({
    period: item.period,
    age: item.age,
    year: item.year,
    event: item.event,
    buildingId: item.buildingId,
    description: item.description,
  })),
  prices: Object.entries(tangPricesData).map(([key, periodPrices]) => ({
    key,
    period: periodPrices.period,
    year: periodPrices.year,
    buildingCostEstimate: periodPrices.buildingCostEstimate ?? null,
    items: periodPrices.prices.map((price) => ({
      item: price.item,
      category: price.category,
      price: price.price,
      unit: price.unit,
      description: price.description,
      note: price.note ?? "",
    })),
  })),
  quiz: quizQuestions.map((question) => ({
    id: question.id,
    question: question.question,
    options: question.options,
    correctAnswer: question.correctAnswer,
    explanation: question.explanation,
    aiExpertNote: question.aiExpertNote ?? "",
  })),
};

mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, `${JSON.stringify(knowledge, null, 2)}\n`, "utf8");

const counts = {
  buildings: knowledge.buildings.length,
  poems: knowledge.poems.length,
  journey: knowledge.journey.length,
  prices: knowledge.prices.length,
  quiz: knowledge.quiz.length,
};

console.log(`知识库已导出: ${outputPath}`);
console.log(`条目统计: ${JSON.stringify(counts)}`);
