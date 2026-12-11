import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import type { Building } from "@/data/buildings";
import InteractiveText from "../three-d/InteractiveText";
import HighlightOverlay from "../three-d/HighlightOverlay";
import ArchitectureModal from "./ArchitectureModal";
import TangPricePanel from "../economy/TangPricePanel";
import { useInteraction } from "@/contexts/InteractionContext";
import { getPeriodPrices } from "@/data/tangPrices";
import { CircleDollarSign } from "lucide-react";
import BuildingMetaGrid from "./BuildingMetaGrid";
import QuizQuestCard from "@/components/quiz/QuizQuestCard";

import zhaidiImage from "@/assets/新昌坊展示图.webp";

interface ZhaidiInteractiveCardProps {
    building: Building;
    showQuiz?: boolean;
    hasSeenQuiz?: boolean;
    onOpenQuiz?: () => void;
}

// 宅邸建筑术语配置
const architectureTerms = [
    {
        id: "siheyuan",
        term: "四合院落",
        description: "四合院落,前堂后寝",
        targetId: "siheyuan-highlight",
        coordinates: {
            x: 25,
            y: 32,
            width: 50,
            height: 30,
            unit: 'percent' as const,
        },
        modalContent: {
            term: "四合院落",
            title: "唐代四合院布局",
            description: "唐代宅邸采用典型的四合院布局，沿中轴线对称分布。前为门厅，中为正堂，后为内寝，东西厢房对称排列。回廊连接各建筑，形成完整的院落空间，雨天行走其间，衣不沾湿。",
            technicalDetails: [
                "中轴线布局体现儒家礼制思想，主次分明",
                "前堂用于会客议事，后寝供家眷居住",
                "东西厢房对称分布，体现平衡美学",
                "回廊既是交通空间，也是观景赏园的场所",
                "院落中央常设天井，采光通风良好",
            ],
        },
    },
    {
        id: "huilang",
        term: "回廊连院",
        description: "回廊连院,雨天不湿",
        targetId: "huilang-highlight",
        coordinates: {
            x: 67,
            y: 47,
            width: 25,
            height: 12,
            unit: 'percent' as const,
        },
        modalContent: {
            term: "回廊连院",
            title: "唐代回廊设计",
            description: "回廊是唐代宅邸的重要组成，环绕庭院四周，连接各个建筑。不仅提供遮阳避雨的功能，更是观景赏园的理想场所。廊柱之间常设美人靠，供人休憩。",
            technicalDetails: [
                "回廊宽度通常为1.5-2米，足够两人并行",
                "廊顶采用单坡或双坡形式，利于排水",
                "廊柱间距约3-4米，结构稳固",
                "地面铺设青砖或石板，防滑耐用",
                "廊壁常绘山水花鸟，增添雅趣",
            ],
        },
    },
    {
        id: "zhaobi",
        term: "照壁影壁",
        description: "照壁影壁,风水讲究",
        targetId: "zhaobi-highlight",
        coordinates: {
            x: 32,     // 入口位置
            y: 36,     // 偏下（入口处）
            width: 5,
            height: 5,
            unit: 'percent' as const,
        },
        modalContent: {
            term: "照壁影壁",
            title: "唐代照壁文化",
            description: "照壁（又称影壁）位于宅邸大门内侧，起到遮挡视线、聚气纳财的风水作用。唐代照壁多采用砖雕或石雕工艺，题材包括吉祥图案、山水风景等，既实用又美观。",
            technicalDetails: [
                "照壁高度通常与大门相当，约2.5-3米",
                "材质多为青砖砌筑，表面施以砖雕",
                "常见图案有松鹤延年、福禄寿喜等",
                "具有阻挡邪气、保护隐私的双重功能",
                "夜间可投射灯笼光影，营造温馨氛围",
            ],
        },
    },
];

export default function ZhaidiInteractiveCard({ building, hasSeenQuiz, onOpenQuiz }: ZhaidiInteractiveCardProps) {

    const { openModal, setHoveredTerm } = useInteraction();


    const [showPricePanel, setShowPricePanel] = useState(false);
    const periodPrices = getPeriodPrices(building.id);

    const handleImageClick = (termId: string) => {
        const termConfig = architectureTerms.find(t => t.id === termId);
        if (termConfig) {
            openModal(termConfig.modalContent);
        }
    };


    const handleTriggerEnter = (targetId: string) => {
        setHoveredTerm(targetId);
    };


    const handleTriggerLeave = () => {
        setHoveredTerm(null);
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="overflow-hidden rounded-lg border border-tang-ochre/35 bg-tang-white/66 shadow-[0_24px_72px_rgba(58,34,20,0.24)] backdrop-blur-xl group"
        >
            <div className="grid grid-cols-1 md:grid-cols-5">
                {/* Left side - Image with Highlights (~80%) */}
                <div className="relative h-[400px] md:h-auto md:col-span-4">
                    <img
                        src={zhaidiImage}
                        alt={building.title}
                        className="w-full h-full object-cover"
                    />

                    {/* 高亮覆盖层 */}
                    {architectureTerms.map((termConfig) => (
                        <HighlightOverlay
                            key={termConfig.id}
                            targetId={termConfig.targetId}
                            coordinates={termConfig.coordinates}
                            showConnectionLine={true}
                        />
                    ))}

                    {architectureTerms.map((termConfig) => {

                        const centerX = termConfig.coordinates.x + termConfig.coordinates.width / 2;
                        const centerY = termConfig.coordinates.y + termConfig.coordinates.height / 2;

                        return (
                            <motion.div
                                key={`trigger-${termConfig.id}`}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                onHoverStart={() => handleTriggerEnter(termConfig.targetId)}
                                onHoverEnd={handleTriggerLeave}
                                onClick={() => handleImageClick(termConfig.id)}

                                className="group absolute w-32 h-32 cursor-pointer z-20"
                                style={{
                                    top: `${centerY}%`,
                                    left: `${centerX}%`,
                                    transform: 'translate(-50%, -50%)',
                                }}
                                aria-label={`点击查看${termConfig.term}详情`}
                            >
                                <span className="pointer-events-none absolute left-1/2 top-1/2 whitespace-nowrap rounded-lg border border-tang-ochre/20 bg-[rgba(248,244,233,0.68)] px-3 py-1.5 text-xs font-sans font-medium text-tang-black/82 opacity-0 shadow-[0_8px_24px_rgba(58,34,20,0.16)] backdrop-blur-md transition-all duration-200 -translate-x-1/2 translate-y-3 group-hover:translate-y-4 group-hover:opacity-100">
                                    {termConfig.term}
                                </span>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Right side - Content (~20%) */}
                <div className="p-4 flex flex-col md:col-span-1 relative bg-[rgba(248,244,233,0.92)] backdrop-blur-md">
                    {onOpenQuiz && (
                        <QuizQuestCard
                            buildingId={building.id}
                            hasSeenQuiz={hasSeenQuiz}
                            onOpenQuiz={onOpenQuiz}
                            className="mb-3"
                        />
                    )}

                    <h3 className="mb-2 rounded-md border border-tang-ochre/25 bg-[rgba(248,244,233,0.82)] px-2 py-1.5 text-xl font-hand text-tang-red shadow-sm">{building.title}</h3>
                    <BuildingMetaGrid building={building} className="mb-3" singleColumn />
                    <p className="text-xs font-sans text-tang-black/80 mb-3">{building.description}</p>

                    <div className="mb-3">
                        <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-hand text-tang-ochre text-base font-medium">建筑特征</h4>
                            <span className="text-[10px] text-tang-black/40">点按下列特征，图中同步定位</span>
                        </div>
                        <div className="flex flex-col gap-2">
                            {building.features.map((f, i) => {
                                const termConfig = architectureTerms.find(term => f.includes(term.term));
                                if (termConfig) {
                                    return (
                                        <InteractiveText
                                            key={i}
                                            term={termConfig.term}
                                            description={termConfig.description}
                                            targetId={termConfig.targetId}
                                            modalContent={termConfig.modalContent}
                                            coordinates={termConfig.coordinates}
                                            variant="button"
                                        />
                                    );
                                }
                                return (
                                    <span key={i} className="text-xs font-sans text-tang-black/60 px-2">{f}</span>
                                );
                            })}
                        </div>
                    </div>

                    <div className="flex-1">
                        <h4 className="font-hand text-tang-ochre text-base font-medium mb-2">技术详解</h4>
                        <div className="space-y-2">
                            {building.techDetails.map((td, i) => (
                                <div key={i} className="bg-tang-white/60 backdrop-blur-sm border border-tang-ochre/20 rounded p-2">
                                    <h5 className="text-xs font-serif text-tang-ochre font-medium mb-0.5">{td.title}</h5>
                                    <p className="text-[11px] font-sans text-tang-black/70 line-clamp-2">{td.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>


                    <button
                        onClick={() => setShowPricePanel(true)}
                        className="mt-3 w-full py-1.5 px-3 bg-gradient-to-r from-tang-ochre to-tang-red text-white rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-300 font-medium text-xs flex items-center justify-center gap-1.5"
                    >
                        <CircleDollarSign className="h-3.5 w-3.5" />
                        <span>实时物价</span>
                    </button>
                </div>
            </div>

            {/* 模态框 */}
            <ArchitectureModal />


            <AnimatePresence>
                {showPricePanel && (
                    <TangPricePanel
                        periodData={periodPrices}
                        onClose={() => setShowPricePanel(false)}
                    />
                )}
            </AnimatePresence>
        </motion.div>
    );
}
