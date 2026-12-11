import { motion } from "framer-motion";
import PixelDirectoryStrip from "@/components/common/PixelDirectoryStrip";

const sections = [
  {
    title: "项目概述",
    content: `「乐天行」是一个沉浸式唐代建筑文化交互可视化平台，以白居易的人生轨迹为叙事线索，
    将唐代四种典型建筑形态（民居、官式、宅邸、园林）融入诗人的生命旅程。

    网站名称取自白居易的字"乐天"，寓意以乐观豁达的心态行走于大唐的建筑之间。
    通过现代Web技术重现长安城与洛阳城的历史风貌，让用户在互动中感受盛唐建筑之美。

    最后更新：2026年6月`,
  },
  {
    title: "核心功能模块",
    content: `像素长街目录
    · 可收展的2D像素风格导航条，贯穿全站
    · 五种建筑图标对应首页及四大建筑类型
    · 角色人物行走动画，随页面切换不同时期的白居易形象
    · 滚动自动收展，键盘方向键与点击双模式导航

    首页 - 两京行旅地图
    · 长安/洛阳双城地图，白居易人生四幕依次展开
    · 像素角色在地图节点间行走，展示各时期建筑位置
    · 侧栏城市介绍与建筑特色说明
    · 内置唐代建筑知识问答互动

    四大建筑类型
    · 民居（常乐坊）：白居易29岁进士及第，初入长安的简朴茅屋
    · 官式（皇城）：36岁任左拾遗，出入大明宫含元殿等皇家宫殿
    · 宅邸（新昌坊）：50岁购置私宅，典型唐代官员四合院宅邸
    · 园林（履道里）：65岁归隐洛阳，营造水景园林，实践"中隐"理想

    互动功能
    · 成就系统：问答解锁五级成就，集齐书签触发彩蛋
    · 收藏功能：收藏建筑与诗歌，进度持久化存储
    · 乐天问答：白居易陪你聊建筑，回答会跟着当前场景走
    · 诗词意境：白居易诗作展示，建筑术语关键词注释
    · 问答闯关：每个建筑类型配有专属知识题库

    开发者工具（百工坊入口）
    · 乐天观筑：3D模型测试与预览
    · 丹青化境：PNG 转 WebP 格式批量转换
    · 经纬定位：图片热点百分比坐标精确获取
    · 素影清尘：图片背景一键去除`,
  },
  {
    title: "技术架构",
    content: `前端框架
    · React 18.3 + TypeScript 5.8
    · Vite 5.4（开发服务器与生产构建）
    · React Router DOM 6.30（客户端路由）

    UI 与动画
    · Tailwind CSS 3.4 + tailwindcss-animate
    · Shadcn/UI 组件体系（基于 Radix UI）
    · Framer Motion 11（交互动画与页面过渡）

    3D 渲染
    · Three.js 0.183 + @react-three/fiber 8.18
    · @react-three/drei 9.122（3D 辅助工具集）

    状态与数据
    · React Context API（收藏、成就、交互状态）
    · localStorage 持久化存储
    · TanStack Query 5.83（服务端状态管理）

    智能问答接入
    · 硅基流动 API（大语言模型对话）
    · 角色扮演对话系统（白居易人物模拟）
    · 个性化诗歌推荐引擎

    视觉设计
    · 字体：HYShangWeiShouShu（手书艺术字）+ Ma Shan Zheng（展示标题）+ Noto Serif SC（正文标题）+ Noto Sans SC（正文）
    · 色彩：唐代主题色系（tang-red / tang-ochre / tang-black / tang-white / tang-blue / tang-green）
    · 图标：Lucide React 0.462
    · 图像：WebP 优先，像素图使用 imageRendering: pixelated`,
  },
  {
    title: "历史考据",
    content: `本网站的建筑信息基于以下权威历史文献和考古研究成果：

    核心文献
    · 《唐两京城坊考》—— 徐松撰，记载唐代长安、洛阳两京的坊市布局
    · 《营造法式》—— 李诫撰，宋代建筑典籍，记录唐代建筑技术传承
    · 《长安志》《河南志》—— 地方志中的城市格局记载

    考古研究
    · 中国社会科学院考古研究所发掘报告
    · 大明宫遗址考古成果
    · 洛阳履道坊白居易故居遗址发掘资料

    诗文佐证
    · 白居易诗文集中关于居所的描写（《常乐里闲居偶题十六韵》《池上篇》等）
    · 唐代诗人笔下的建筑意象与园林审美

    图像资料
    · 敦煌壁画中的唐代建筑图像
    · 唐代墓葬壁画中的建筑场景
    · 《历代帝王图》等传世画作中的建筑元素

    说明：白居易四处居所信息主要来源于其诗文自述，建筑技术细节参考
    考古发掘成果与建筑史研究。部分复原存在合理推测成分，已在各页面标注。`,
  },
  {
    title: "版本信息",
    content: `当前版本：v1.1.0
    最后更新：2026年6月22日

    更新日志
    v1.1.0 (2026-06-22)
    · 重构：像素长街目录全面升级——2D像素建筑图标、角色行走动画、滚动自动收展
    · 优化：目录垂直空间大幅压缩，fixed定位消除页面跳动
    · 新增：目录图标全部替换为定制2D像素建筑图
    · 新增：乐天行入口金色标签 + 光晕视觉差异化
    · 优化：四个子页面交互按钮字数统一为四字
    · 优化：按钮热点区域重新布局，消除重叠
    · 优化：收起栏字体改用HYShangWeiShouShu手书体
    · 样式：目录背景色调减淡，过渡动画改为从上至下滑入
    · 清理：移除冗余资源文件，统一英文命名规范

    v1.0.0 (2026-04-11)
    · 首次发布：四大建筑类型完整展示
    · 成就系统、收藏功能、乐天问答、诗词墙
    · 3D模型预览、宫殿详情页
    · 开发者工具套件`,
  },
];

export default function Research() {
  return (
    <div className="min-h-screen bg-tang-white">
      <PixelDirectoryStrip />
      <main className="container mx-auto max-w-3xl px-4 pb-12 pt-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <h1 className="text-3xl md:text-4xl font-hand text-tang-red mb-2">藏书阁</h1>
          <p className="text-tang-ochre font-sans mb-10">项目说明 · 技术架构 · 历史考据 · 版本记录</p>
        </motion.div>

        <div className="space-y-10">
          {sections.map((section, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.4,
                delay: i * 0.05,
                ease: "easeOut"
              }}
              className="border-2 border-tang-ochre/30 rounded-lg p-6"
            >
              <h2 className="text-xl font-serif text-tang-red mb-4">{section.title}</h2>
              <p className="text-sm font-sans text-tang-black/70 leading-relaxed whitespace-pre-line">
                {section.content}
              </p>
            </motion.div>
          ))}
        </div>
      </main>
    </div>
  );
}
