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

import yuanlinImage from "@/assets/履道里展示图.webp";

interface YuanlinInteractiveCardProps {
    building: Building;
    showQuiz?: boolean;
    hasSeenQuiz?: boolean;
    onOpenQuiz?: () => void;
}

// 园林建筑术语配置
const architectureTerms = [
    {
        id: "shuixi",
        term: "引水入园",
        description: "引水入园,池塘映月",
        targetId: "shuixi-highlight",
        coordinates: {
            x: 35,     // 中心偏下（水池区域）
            y: 68,     // 中下部
            width: 50, // 较大范围覆盖水面
            height: 35,
            unit: 'percent' as const,
        },
        modalContent: {
            term: "引水入园",
            title: "唐代园林水景艺术",
            description: "履道里园林以水为核心，引洛河支流入园，形成曲折的水系。池岸自然蜿蜒，不设硬质驳岸，体现'师法自然'的造园理念。水面开阔处可泛舟，狭窄处架设小桥，营造出丰富的空间层次。",
            technicalDetails: [
                "水池面积约占总园面积的三分之一",
                "水深控制在1.5-2米，适合种植荷花",
                "池底铺设青石板，防止渗漏",
                "水源来自洛河支流，通过暗渠引入",
                "水中养鱼种莲，增添生机与雅趣",
            ],
        },
    },
    {
        id: "tingxie",
        term: "亭台水榭",
        description: "亭台水榭,临水而建",
        targetId: "tingxie-highlight",
        coordinates: {
            x: 2,     // 左侧（亭台区域）
            y: 40,     // 中上部
            width: 35,
            height: 30,
            unit: 'percent' as const,
        },
        modalContent: {
            term: "亭台水榭",
            title: "唐代园林建筑小品",
            description: "园林中点缀亭、榭、桥等建筑小品，既实用又美观。亭供休憩观景，榭临水而建，桥连接两岸。这些建筑体量小巧，造型轻盈，与自然环境和谐统一。",
            technicalDetails: [
                "亭多为四角或六角攒尖顶，通透开敞",
                "榭建于水边，前半部架空于水面之上",
                "桥采用石拱或平桥形式，古朴典雅",
                "建筑材料以木、石为主，色彩素雅",
                "临水而建，便于观鱼赏荷",
            ],
        },
    },
    {
        id: "huashi",
        term: "竹林幽径",
        description: "竹林幽径,曲径通幽",
        targetId: "huashi-highlight",
        coordinates: {
            x: 35,     // 右侧（花木山石区域）
            y: 30,     // 中上部
            width: 20,
            height: 35,
            unit: 'percent' as const,
        },
        modalContent: {
            term: "竹林幽径",
            title: "唐代园林植物景观",
            description: "履道里园林注重植物配置，成片种植竹林，营造幽静雅致的氛围。竹径蜿蜒曲折，步移景异，体现了文人园林'虽由人作，宛自天开'的造园理念。",
            technicalDetails: [
                "竹林成片种植，象征君子气节",
                "小径以青砖或卵石铺就，自然弯曲",
                "路径宽度约1-1.5米，容两人并行",
                "沿途设置石凳，供人休憩",
                "四季有景，春竹夏荷秋菊冬梅",
            ],
        },
    },
];

export default function YuanlinInteractiveCard({ building, hasSeenQuiz, onOpenQuiz }: YuanlinInteractiveCardProps) {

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
                        src={yuanlinImage}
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
