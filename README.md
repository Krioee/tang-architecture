# 乐天筑迹：唐代建筑 AI 可视化

中国大学生计算机设计大赛参赛作品，2026 年第 19 届国家级二等奖。以白居易的人生轨迹为线索讲唐代建筑，React 18 + TypeScript + Three.js。

4 人团队，我是队长，承担约 70%：前端设计与实现、交互逻辑、按板块分人格的问答、素材搜寻与创作。

## 四个板块

民居（常乐坊）、官式（大明宫）、宅邸（新昌坊）、园林（履道里）。每一类配 3D 模型、建筑构件说明和相关诗文，另有整站问答和成就系统。

## 技术栈

- React 18 + TypeScript + Vite，React Router
- Tailwind + Radix UI + framer-motion
- Three.js（@react-three/fiber、@react-three/drei）
- Node 侧 `server/` 做 AI 代理：知识库检索 + SSE 流式输出，API key 只在服务端

## 问答怎么分层

前端只传 `persona`（民居、官式、宅邸、园林、讲解、答题解释）和对话消息，系统提示词一律在服务端，客户端传不进来，随便编一个 persona 会被 400 拒掉。服务端拿到问题先查知识库（`server/knowledge/search.mjs`），命中诗文或词条再拼进上下文，最后走 SSE 把增量吐回浏览器。

## 工程检查

```
npm run typecheck    # tsc --noEmit
npm run lint         # eslint
npm run test:unit    # vitest，问答打分、AI 客户端、存储
npm test             # node --test，AI 服务端
npm run test:e2e     # playwright，首页和核心流程
```

## 怎么跑

1. `npm install`
2. `cp .env.example .env`，填 `SILICONFLOW_API_KEY`
3. `npm run dev`，前端和 Node 服务一起起

## 边界

- 问答要联网调用模型，没 key 时这部分不可用，建筑浏览不受影响
- 图片和视频素材是公开资料整理，不随仓库授权再分发
- 团队作品：页面和交互是我写的，模型、文案和其余部分有队友参与
