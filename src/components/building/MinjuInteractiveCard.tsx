import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import type { Building } from "@/data/buildings";
import InteractiveText from "../three-d/InteractiveText";
import HighlightOverlay from "../three-d/HighlightOverlay";
import ArchitectureModal from "./ArchitectureModal";
import TangPricePanel from "../economy/TangPricePanel";
import { useInteraction } from "@/contexts/InteractionContext";
import { getPeriodPrices } from "@/data/tangPrices";
import { CircleDollarSign } from "lucide-react";
import LazyImage from "../common/LazyImage";
import BuildingMetaGrid from "./BuildingMetaGrid";
import QuizQuestCard from "@/components/quiz/QuizQuestCard";
import minjuImage from "@/assets/常乐坊展示图.webp";
import minjuInteriorImage from "@/assets/屋内展示.webp";


const DOOR_POSITIONS = {
    exterior: { top: 45, left: 50 },  // 屋外模式：进入屋内
    interior: { top: 50, left: 80 },  // 屋内模式：返回屋外（向右移动30px）
};


const PULSE_ANIMATION = {
    animate: {
        scale: [1, 1.2, 1],
        opacity: [0.5, 1, 0.5]
    },
    transition: {
        duration: 1.5,
        repeat: Infinity,
        ease: "easeInOut" as const
    }
};


const RIPPLE_ANIMATION = {
    animate: {
        scale: [1, 1.8],
        opacity: [0.4, 0]
    },
    transition: {
        duration: 2,
        repeat: Infinity,
        ease: "easeOut" as const
    }
};


interface MinjuInteractiveCardProps {
    building: Building;
    showQuiz?: boolean;
    hasSeenQuiz?: boolean;
    onOpenQuiz?: () => void;
}

// 民居建筑术语配置 - 屋外模式
const exteriorTerms = [
    {
        id: "maocao",
        term: "茅草覆顶",
        description: "茅草覆顶,冬暖夏凉",
        targetId: "maocao-highlight",
        coordinates: {
            x: 30,     // 中心偏上（屋顶区域）
            y: 10,     // 上部
            width: 40, // 覆盖整个屋顶
            height: 30,
            unit: 'percent' as const,
        },
        modalContent: {
            term: "茅草覆顶",
            title: "唐代民居屋顶工艺",
            description: "唐代庶民建筑的屋顶以茅草铺设，厚度达30厘米以上，具有良好的隔热防雨效果。茅草屋顶虽简朴，却冬暖夏凉，符合士人清雅之风。每隔数年需更换一次。",
            technicalDetails: [
                "茅草以厚层铺设于椽条之上，厚度30-40厘米",
                "底层铺设芦苇或稻草作为保温层",
                "茅草捆扎成束，从屋檐向屋脊层层铺设",
                "屋脊处以茅草加厚，防止雨水渗入",
                "使用寿命约3-5年，需定期更换",
            ],
        },
    },
    {
        id: "dongting",
        term: "东亭小院",
        description: "东亭小院,竹篱围合",
        targetId: "dongting-highlight",
        coordinates: {
            x: 70,     // 右侧（庭院区域）
            y: 55,     // 中下部
            width: 25,
            height: 35,
            unit: 'percent' as const,
        },
        modalContent: {
            term: "东亭小院",
            title: "唐代民居庭院布局",
            description: "常乐坊民居东侧设小亭，周围以竹篱围合，形成私密的小院空间。竹篱简朴清雅，既起到围合作用，又不遮挡视线，体现了士人追求自然的生活情趣。",
            technicalDetails: [
                "小院面积约20-30平方米，种植花草",
                "竹篱高约1.5米，以竹竿编织而成",
                "小亭为四角攒尖顶，供休憩观景",
                "院内铺设青砖小径，连接正房与小亭",
                "角落种植竹子，象征君子品格",
            ],
        },
    },
    {
        id: "hangtu",
        term: "土坯墙体",
        description: "土坯墙体,就地取材",
        targetId: "hangtu-highlight",
        coordinates: {
            x: 10,     // 左侧（墙体区域）
            y: 40,     // 中部
            width: 35,
            height: 40,
            unit: 'percent' as const,
        },
        modalContent: {
            term: "土坯墙体",
            title: "唐代夯土墙技术",
            description: "唐代民居墙体采用夯土技术，以黄土掺入石灰、碎陶片增强强度。分层夯筑，每层厚约8-12厘米，用木杵反复夯实。夯土墙就地取材，成本低廉，冬暖夏凉。",
            technicalDetails: [
                "黄土过筛后掺入石灰（比例约10:1）",
                "加入碎陶片或麦秸增强抗拉强度",
                "分层夯筑，每层8-12厘米厚",
                "每层需晾干2-3天后再夯筑下一层",
                "墙体厚度约40-50厘米，保温性能良好",
            ],
        },
    },
];

// 民居建筑术语配置 - 屋内模式
const interiorTerms = [
    {
        id: "neiqiang",
        term: "室内墙体",
        description: "夯土抹灰,防暑防水",
        targetId: "neiqiang-highlight",
        coordinates: {
            x: 45,     // 左侧墙面
            y: 25,     // 中部
            width: 30, // 覆盖左侧墙面区域
            height: 50,
            unit: 'percent' as const,
        },
        modalContent: {
            term: "室内墙体",
            title: "唐代民居内墙工艺",
            description: "常乐坊民居的室内墙体在夯土墙基础上，表面涂抹草泥和石灰混合层，既增强了墙体的防水性能，又改善了室内保温效果。墙面平整光滑，可悬挂字画装饰，体现了实用与美观的结合。",
            technicalDetails: [
                "底层：夯土墙厚40-50厘米，提供结构支撑",
                "中层：草泥抹面（黄土+麦秸+水），厚度2-3厘米",
                "表层：石灰浆涂刷，厚度0.5-1厘米，防水防潮",
                "墙角处以竹片加固，防止开裂",
                "墙面每年需重新涂刷石灰，保持洁白",
            ],
        },
    },
    {
        id: "muliang",
        term: "木梁结构",
        description: "素木抬梁,简洁稳固",
        targetId: "muliang-highlight",
        coordinates: {
            x: 35,     // 中心偏上（屋顶梁架）
            y: 7,     // 上部
            width: 60, // 覆盖整个梁架区域
            height: 25,
            unit: 'percent' as const,
        },
        modalContent: {
            term: "木梁结构",
            title: "唐代民居木构架体系",
            description: "屋内采用简化的抬梁式木构架，以两根主柱支撑横梁，上架椽条。木材选用松木或榆木，不施油漆，保留原木色泽，体现士人崇尚自然、简朴清雅的生活态度。结构简洁而稳固，用材节省。",
            technicalDetails: [
                "主柱直径约20-25厘米，深埋地下50厘米",
                "横梁截面约15×20厘米，跨度4-5米",
                "椽条间距约30厘米，上铺茅草或瓦片",
                "节点采用榫卯连接，不用铁钉",
                "木材经桐油浸泡处理，防腐防虫",
            ],
        },
    },
    {
        id: "chuangling",
        term: "窗棂格纹",
        description: "直棂方格,采光通风",
        targetId: "chuangling-highlight",
        coordinates: {
            x: 20,     //右侧（窗户区域）
            y: 25,     // 中上部
            width: 20,
            height: 30,
            unit: 'percent' as const,
        },
        modalContent: {
            term: "窗棂格纹",
            title: "唐代民居窗户设计",
            description: "常乐坊民居的窗户采用直棂或方格棂设计，窗框以木条制成简洁的几何图案。这种设计既保证了室内的采光和通风，又具有一定的装饰性。窗纸使用韧性较好的桑皮纸，透光柔和。",
            technicalDetails: [
                "窗框尺寸约80×100厘米，分上下两扇",
                "直棂间距约5-8厘米，垂直排列",
                "方格棂为3×3或4×4网格，边长约10厘米",
                "窗纸每年更换一次，雨季前加固",
                "冬季可在窗外加装木板窗扇，增强保温",
            ],
        },
    },
];


const interiorFeatures = [
    "室内墙体,夯土抹灰",
    "木梁结构,素木抬梁",
    "窗棂格纹,直棂方格",
];

export default function MinjuInteractiveCard({ building, hasSeenQuiz, onOpenQuiz }: MinjuInteractiveCardProps) {

    const { openModal, setHoveredTerm } = useInteraction();


    const [showPricePanel, setShowPricePanel] = useState(false);
    const periodPrices = getPeriodPrices(building.id);

    const [viewMode, setViewMode] = useState<'exterior' | 'interior'>('exterior');
    const [isAnimating, setIsAnimating] = useState(false);
    const topicTimerRef = useRef<number | null>(null);

    useEffect(() => () => {
        if (topicTimerRef.current !== null) window.clearTimeout(topicTimerRef.current);
    }, []);


    const architectureTerms = viewMode === 'exterior' ? exteriorTerms : interiorTerms;

    useEffect(() => {
        if (!isAnimating) return;

        const timeoutId = setTimeout(() => {
            setViewMode(prev => prev === 'exterior' ? 'interior' : 'exterior');
            setIsAnimating(false);
        }, 600);

        return () => clearTimeout(timeoutId);
    }, [isAnimating]);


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


    const handleDoorClick = () => {
        if (isAnimating) return;
        setIsAnimating(true);

        // 根据视图模式触发不同的建筑主题
        if (topicTimerRef.current !== null) window.clearTimeout(topicTimerRef.current);
        topicTimerRef.current = window.setTimeout(() => {
            const newMode = viewMode === 'exterior' ? 'interior' : 'exterior';

            // 切换到屋内时，触发“素木夯土”主题
            if (newMode === 'interior') {
                window.dispatchEvent(new CustomEvent('buildingTopicChange', {
                    detail: { topic: '素木夯土' }
                }));
            } else {
                // 切换到屋外时，触发“茅檐构造”主题
                window.dispatchEvent(new CustomEvent('buildingTopicChange', {
                    detail: { topic: '茅檐构造' }
                }));
            }
            topicTimerRef.current = null;
        }, 300);
    };

    return (
        <>
            {/* 自定义左右弹跳动画 */}
            <style>{`
                @keyframes bounceHorizontal {
                    0%, 100% { transform: translateX(0); }
                    50% { transform: translateX(-4px); }
                }
                .animate-bounce-horizontal {
                    animation: bounceHorizontal 1.5s ease-in-out infinite;
                }
            `}</style>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="overflow-hidden rounded-lg border border-tang-ochre/35 bg-tang-white/66 shadow-[0_24px_72px_rgba(58,34,20,0.24)] backdrop-blur-xl group"
            >
                <div className="grid grid-cols-1 md:grid-cols-5">
                    {/* Left side - Image with Highlights (~80%) */}
                    <div className="relative h-[400px] md:h-auto md:col-span-4">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={viewMode}
                                initial={{
                                    opacity: 0,
                                    scale: viewMode === 'interior' ? 1.1 : 0.9,
                                }}
                                animate={{
                                    opacity: 1,
                                    scale: 1,
                                }}
                                exit={{
                                    opacity: 0,
                                    scale: viewMode === 'exterior' ? 1.1 : 0.9,
                                }}
                                transition={{
                                    duration: 0.5,
                                    ease: "easeInOut"
                                }}
                                className="w-full h-full"
                            >
                                <LazyImage
                                    src={viewMode === 'exterior' ? minjuImage : minjuInteriorImage}
                                    alt={viewMode === 'exterior' ? building.title : `${building.title} - 屋内`}
                                    className="w-full h-full object-cover"
                                    placeholderColor="#F8F4E9"
                                />
                            </motion.div>
                        </AnimatePresence>

                        {/* 高亮覆盖层 - 根据视图模式显示 */}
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


                        {!isAnimating && (
                            <>
                                {/* 进入屋内按钮（屋外模式显示）*/}
                                {viewMode === 'exterior' && (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.8 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: 1, duration: 0.3 }}
                                        className="absolute"
                                        style={{
                                            top: `${DOOR_POSITIONS.exterior.top}%`,
                                            left: `${DOOR_POSITIONS.exterior.left}%`,
                                            transform: 'translate(-50%, -50%)'
                                        }}
                                    >
                                        <motion.button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleDoorClick();
                                            }}
                                            className="animate-bounce-horizontal whitespace-nowrap rounded-full border border-tang-ochre/25 bg-[rgba(248,244,233,0.68)] px-4 py-2 text-sm font-sans font-medium text-tang-red shadow-[0_8px_24px_rgba(58,34,20,0.18)] backdrop-blur-md transition-all duration-300 hover:border-tang-red/30 hover:bg-[rgba(248,244,233,0.8)] hover:shadow-[0_10px_28px_rgba(58,34,20,0.22)]"
                                            style={{ animationDuration: "1.8s" }}
                                            whileHover={{ scale: 1.04 }}
                                            whileTap={{ scale: 0.95 }}
                                            title="点击进入屋内"
                                            aria-label="点击进入屋内"
                                        >
                                            进入屋内
                                        </motion.button>
                                    </motion.div>
                                )}

                                {/* 返回屋外按钮（屋内模式显示）*/}
                                {viewMode === 'interior' && (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.8 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: 1, duration: 0.3 }}
                                        className="absolute"
                                        style={{
                                            top: `${DOOR_POSITIONS.interior.top}%`,
                                            left: `${DOOR_POSITIONS.interior.left}%`,
                                            transform: 'translate(-50%, -50%)'
                                        }}
                                    >
                                        <motion.button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleDoorClick();
                                            }}
                                            className="animate-bounce-horizontal whitespace-nowrap rounded-full border border-tang-ochre/25 bg-[rgba(248,244,233,0.68)] px-4 py-2 text-sm font-sans font-medium text-tang-red shadow-[0_8px_24px_rgba(58,34,20,0.18)] backdrop-blur-md transition-all duration-300 hover:border-tang-red/30 hover:bg-[rgba(248,244,233,0.8)] hover:shadow-[0_10px_28px_rgba(58,34,20,0.22)]"
                                            style={{ animationDuration: "1.8s" }}
                                            whileHover={{ scale: 1.04 }}
                                            whileTap={{ scale: 0.95 }}
                                            title="点击返回屋外"
                                            aria-label="点击返回屋外"
                                        >
                                            返回屋外
                                        </motion.button>
                                    </motion.div>
                                )}
                            </>
                        )}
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
                                {(viewMode === 'exterior' ? building.features : interiorFeatures).map((f, i) => {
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
        </>
    );
}
