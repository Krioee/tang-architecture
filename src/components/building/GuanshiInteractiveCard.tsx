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

import guanshiImage from "@/assets/官式建筑展示图.webp";

interface GuanshiInteractiveCardProps {
    building: Building;
    showQuiz?: boolean;
    hasSeenQuiz?: boolean;
    onOpenQuiz?: () => void;
}

// 建筑术语配置
const architectureTerms = [
    {
        id: "dougong",
        term: "层叠斗拱",
        description: "层叠斗拱,气势恢宏",
        targetId: "dougong-highlight",
        coordinates: {
            x: 67,
            y: 35,
            width: 10,
            height: 10,
            unit: 'percent' as const,
        },
        modalContent: {
            term: "层叠斗拱",
            title: "唐代斗拱结构",
            description: "斗拱是中国古代木结构建筑特有的构件，位于柱顶与屋檐之间，既承担结构功能——将屋顶重量通过层层传递至柱基，又具有极高的装饰价值。唐代斗拱硕大雄健，出跳深远，反映了盛唐建筑雄浑大气的风格。",
            technicalDetails: [
                "唐代斗拱常用五铺作或七铺作，出跳可达四到六跳",
                "斗拱高度约占柱高的三分之一到二分之一",
                "采用榫卯连接，无需钉子即可稳固结合",
                "兼具抗震功能，可吸收地震能量",
            ],
        },
    },
    {
        id: "liuliwa",
        term: "琉璃碧瓦",
        description: "琉璃碧瓦,金碧辉煌",
        targetId: "liuliwa-highlight",
        coordinates: {
            x: 10,
            y: 30,
            width: 40,
            height: 40,
            unit: 'percent' as const,
        },
        modalContent: {
            term: "琉璃碧瓦",
            title: "唐代琉璃瓦工艺",
            description: "唐代琉璃瓦以铅釉为主，常见黄、绿二色。烧制温度约800-900℃，釉面光亮，色彩鲜艳，为官式建筑专用。琉璃瓦不仅美观，还具有良好的防水性能。",
            technicalDetails: [
                "黄色琉璃瓦专供皇家建筑使用",
                "绿色琉璃瓦用于王府和寺庙",
                "釉料配方包含铅、石英和金属氧化物",
                "每片瓦需经过选土、成型、晾干、素烧、上釉、釉烧等工序",
            ],
        },
    },
    {
        id: "zhuZhu",
        term: "朱红立柱",
        description: "朱红立柱,庄严肃穆",
        targetId: "zhuzhu-highlight",
        coordinates: {
            x: 41,
            y: 43,
            width: 10,
            height: 45,
            unit: 'percent' as const,
        },
        modalContent: {
            term: "朱红立柱",
            title: "朱红立柱工艺",
            description: "唐代官式建筑的立柱多采用朱红色，象征庄严与权威。朱漆由天然朱砂调制而成，色泽鲜艳持久，具有防腐防虫的功效。",
            technicalDetails: [
                "朱砂颜料来自天然矿物，色泽稳定不易褪色",
                "柱子多为楠木或松木，直径可达60-80厘米",
                "表面经过多层髹漆处理，光滑耐用",
                "柱础采用石材，雕刻莲瓣纹或覆盆纹",
            ],
        },
    },
];

export default function GuanshiInteractiveCard({ building, hasSeenQuiz, onOpenQuiz }: GuanshiInteractiveCardProps) {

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
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="overflow-hidden rounded-lg border border-tang-ochre/35 bg-tang-white/66 shadow-[0_24px_72px_rgba(58,34,20,0.24)] backdrop-blur-xl group"
        >
            <div className="grid grid-cols-1 md:grid-cols-5">
                {/* Left side - Image with Highlights (~80%) */}
                <div className="relative h-[500px] md:h-auto md:col-span-4">
                    <img
                        src={guanshiImage}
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
