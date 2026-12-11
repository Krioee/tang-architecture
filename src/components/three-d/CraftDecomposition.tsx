import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useMemo } from "react";
import { ChevronRight, Box, Layers, Home, Play, Pause, RotateCcw, Hammer, Droplets, Sun, Wind } from "lucide-react";
import type { Building } from "@/data/buildings";

interface CraftStep {
    id: string;
    title: string;
    icon: React.ReactNode;
    description: string;
    details: {
        title: string;
        description: string;
    };
    visualType: 'layers' | 'structure' | 'roof';
}

interface CraftDecompositionProps {
    building: Building;
}

export default function CraftDecomposition({ building }: CraftDecompositionProps) {
    const [activeStep, setActiveStep] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentProcessStep, setCurrentProcessStep] = useState(-1);


    const processSteps = useMemo<Record<string, Array<{ title: string; description: string; duration: number; icon: React.ReactNode }>>>(() => ({
        hangtu: [
            {
                title: "备料",
                description: "准备黄土、石灰、碎陶片，按7:2:1比例混合",
                duration: 2000,
                icon: <Layers className="w-4 h-4" />
            },
            {
                title: "铺土",
                description: "将混合好的土料均匀铺设，厚度控制在8-12厘米",
                duration: 1500,
                icon: <Wind className="w-4 h-4" />
            },
            {
                title: "洒水",
                description: "适量洒水，使土壤达到最佳湿度（手握成团，落地即散）",
                duration: 1200,
                icon: <Droplets className="w-4 h-4" />
            },
            {
                title: "夯实",
                description: "用木杵反复夯击30-50次，直到土层紧密坚实",
                duration: 3000,
                icon: <Hammer className="w-4 h-4" />
            },
            {
                title: "晾干",
                description: "自然晾干2-3天，待水分蒸发后继续下一层",
                duration: 2000,
                icon: <Sun className="w-4 h-4" />
            }
        ],
        maocao: [
            {
                title: "选材",
                description: "选择干燥的茅草，去除杂质，捆扎成束",
                duration: 1500,
                icon: <Home className="w-4 h-4" />
            },
            {
                title: "铺设底层",
                description: "从屋檐开始，由下至上逐层铺设茅草",
                duration: 2000,
                icon: <Layers className="w-4 h-4" />
            },
            {
                title: "固定茅草",
                description: "用竹篾或绳索将茅草固定在椽条上",
                duration: 1800,
                icon: <Hammer className="w-4 h-4" />
            },
            {
                title: "加厚覆盖",
                description: "重复铺设，直到总厚度达到30厘米以上",
                duration: 2500,
                icon: <Layers className="w-4 h-4" />
            },
            {
                title: "整理成型",
                description: "修剪边缘，使屋顶整齐美观",
                duration: 1500,
                icon: <Wind className="w-4 h-4" />
            }
        ],
        mugou: [
            {
                title: "选木",
                description: "选择松木或榆木，切割成所需尺寸的柱、梁、椽",
                duration: 1500,
                icon: <Box className="w-4 h-4" />
            },
            {
                title: "立东柱",
                description: "先竖立东侧主柱，确保垂直稳固",
                duration: 1200,
                icon: <Layers className="w-4 h-4" />
            },
            {
                title: "立西柱",
                description: "竖立西侧主柱，与东柱保持平行",
                duration: 1200,
                icon: <Layers className="w-4 h-4" />
            },
            {
                title: "架横梁",
                description: "在柱顶架设横梁，使用榫卯结构连接",
                duration: 2000,
                icon: <Box className="w-4 h-4" />
            },
            {
                title: "安椽条",
                description: "在横梁上均匀排列椽条，间距约30厘米",
                duration: 2500,
                icon: <Wind className="w-4 h-4" />
            }
        ]
    }), []);

    // 根据建筑数据生成分解步骤
    const steps = useMemo<CraftStep[]>(() => [
        {
            id: "hangtu",
            title: "夯土墙体",
            icon: <Layers className="w-5 h-5" />,
            description: building.techDetails[0]?.title || "分层夯筑工艺",
            details: building.techDetails[0] || {
                title: "夯土技术",
                description: "唐代夯土墙采用分层夯筑，每层厚约8-12厘米，以木杵反复夯实。"
            },
            visualType: 'layers'
        },
        {
            id: "maocao",
            title: "茅草屋顶",
            icon: <Home className="w-5 h-5" />,
            description: building.techDetails[1]?.title || "隔热防雨结构",
            details: building.techDetails[1] || {
                title: "茅草屋顶",
                description: "茅草以厚层铺设于椽条之上，厚度达30厘米以上，具有良好的隔热防雨效果。"
            },
            visualType: 'roof'
        },
        {
            id: "mugou",
            title: "木构架体系",
            icon: <Box className="w-5 h-5" />,
            description: building.techDetails[2]?.title || "抬梁式结构",
            details: building.techDetails[2] || {
                title: "木构架体系",
                description: "采用简化的抬梁式结构，以两根主柱支撑横梁，上架椽条。"
            },
            visualType: 'structure'
        }
    ], [building.techDetails]);


    useEffect(() => {
        if (!isPlaying || currentProcessStep === -1) return;

        const currentCraft = steps[activeStep].id;
        const craftSteps = processSteps[currentCraft];

        const timer = setTimeout(() => {
            if (currentProcessStep < craftSteps.length - 1) {
                setCurrentProcessStep(prev => prev + 1);
            } else {
                // 播放完成，停止
                setIsPlaying(false);
                setCurrentProcessStep(-1);
            }
        }, craftSteps[currentProcessStep]?.duration || 2000);

        return () => clearTimeout(timer);
    }, [isPlaying, currentProcessStep, activeStep, steps, processSteps]);

    // 切换工艺时重置播放状态
    useEffect(() => {
        setIsPlaying(false);
        setCurrentProcessStep(-1);
    }, [activeStep]);

    // 播放控制
    const handlePlay = () => {
        setIsPlaying(true);
        if (currentProcessStep === -1) {
            setCurrentProcessStep(0);
        }
    };

    const handlePause = () => {
        setIsPlaying(false);
    };

    const handleReset = () => {
        setIsPlaying(false);
        setCurrentProcessStep(-1);
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mt-8"
        >
            {/* 标题区 */}
            <div className="relative mb-6">
                <div className="flex items-center gap-4">
                    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-tang-ochre/30 to-transparent" />
                    <h2 className="text-2xl font-serif text-tang-red whitespace-nowrap flex items-center gap-2">
                        <Box className="w-6 h-6" />
                        建筑工艺分解
                    </h2>
                    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-tang-ochre/30 to-transparent" />
                </div>
                <p className="text-center text-sm text-tang-black/60 mt-2">
                    探索唐代民居的核心建造工艺
                </p>
            </div>

            {/* 步骤选择器 */}
            <div className="flex justify-center gap-3 mb-6">
                {steps.map((step, index) => (
                    <motion.button
                        key={step.id}
                        onClick={() => setActiveStep(index)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-full border-2 transition-all ${activeStep === index
                            ? 'bg-tang-red border-tang-red text-white shadow-lg'
                            : 'bg-white border-tang-ochre/30 text-tang-black/70 hover:border-tang-ochre'
                            }`}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        {step.icon}
                        <span className="text-sm font-serif">{step.title}</span>
                    </motion.button>
                ))}
            </div>

            {/* 内容展示区 */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={activeStep}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                    className="bg-tang-white/90 backdrop-blur-sm border-2 border-tang-ochre/30 rounded-lg p-6 shadow-lg"
                >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* 左侧：可视化展示 */}
                        <div className="relative h-80 bg-gradient-to-br from-tang-ochre/5 to-tang-red/5 rounded-lg overflow-hidden flex flex-col">
                            
                            <div className="flex-1 flex items-center justify-center p-4">
                                <CraftProcessAnimation
                                    craftId={steps[activeStep].id}
                                    currentStep={currentProcessStep}
                                    isPlaying={isPlaying}
                                />
                            </div>

                            
                            <div className="bg-white/80 backdrop-blur-sm border-t border-tang-ochre/20 p-3">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs font-serif text-tang-black/70">
                                        {isPlaying ? '播放中...' : '点击播放查看工艺流程'}
                                    </span>
                                    <div className="flex gap-2">
                                        {!isPlaying ? (
                                            <button
                                                onClick={handlePlay}
                                                className="p-1.5 bg-tang-red text-white rounded-full hover:bg-tang-red/80 transition-colors"
                                                title="播放"
                                            >
                                                <Play className="w-4 h-4" />
                                            </button>
                                        ) : (
                                            <button
                                                onClick={handlePause}
                                                className="p-1.5 bg-tang-ochre text-white rounded-full hover:bg-tang-ochre/80 transition-colors"
                                                title="暂停"
                                            >
                                                <Pause className="w-4 h-4" />
                                            </button>
                                        )}
                                        <button
                                            onClick={handleReset}
                                            className="p-1.5 bg-gray-400 text-white rounded-full hover:bg-gray-500 transition-colors"
                                            title="重置"
                                        >
                                            <RotateCcw className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>

                                {/* 进度条 */}
                                <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                    <motion.div
                                        className="h-full bg-gradient-to-r from-tang-red to-tang-ochre"
                                        initial={{ width: 0 }}
                                        animate={{
                                            width: `${((currentProcessStep + 1) / processSteps[steps[activeStep].id].length) * 100}%`
                                        }}
                                        transition={{ duration: 0.3 }}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* 右侧：详细说明 */}
                        <div className="space-y-4">
                            <div>
                                <h3 className="text-xl font-serif text-tang-red mb-2 flex items-center gap-2">
                                    {steps[activeStep].icon}
                                    {steps[activeStep].details.title}
                                </h3>
                                <p className="text-sm text-tang-black/70 leading-relaxed">
                                    {steps[activeStep].details.description}
                                </p>
                            </div>

                            {/* 技术要点 */}
                            <div className="bg-tang-ochre/5 rounded-lg p-4">
                                <h4 className="text-sm font-serif text-tang-ochre mb-2 font-medium">
                                    技术要点
                                </h4>
                                <ul className="space-y-2">
                                    {getTechnicalPoints(steps[activeStep].id).map((point, idx) => (
                                        <li key={idx} className="text-xs text-tang-black/70 flex items-start gap-2">
                                            <ChevronRight className="w-3 h-3 text-tang-red mt-0.5 flex-shrink-0" />
                                            <span>{point}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* 导航提示 */}
                            <div className="flex justify-between items-center pt-2">
                                <button
                                    onClick={() => setActiveStep(prev => prev > 0 ? prev - 1 : steps.length - 1)}
                                    className="text-xs text-tang-black/50 hover:text-tang-red transition-colors"
                                >
                                    ← 上一步
                                </button>
                                <span className="text-xs text-tang-black/40">
                                    {activeStep + 1} / {steps.length}
                                </span>
                                <button
                                    onClick={() => setActiveStep(prev => prev < steps.length - 1 ? prev + 1 : 0)}
                                    className="text-xs text-tang-black/50 hover:text-tang-red transition-colors"
                                >
                                    下一步 →
                                </button>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </AnimatePresence>
        </motion.div>
    );
}


function CraftProcessAnimation({
    craftId,
    currentStep,
    isPlaying
}: {
    craftId: string;
    currentStep: number;
    isPlaying: boolean;
}) {
    return (
        <div className="w-full h-full flex flex-col items-center justify-center">
            <AnimatePresence mode="wait">
                <motion.div
                    key={`${craftId}-${currentStep}`}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.4 }}
                    className="flex flex-col items-center"
                >
                    {/* 步骤图标 */}
                    <motion.div
                        initial={{ rotate: -180, opacity: 0 }}
                        animate={{ rotate: 0, opacity: 1 }}
                        transition={{ duration: 0.5 }}
                        className="w-16 h-16 rounded-full bg-gradient-to-br from-tang-red to-tang-ochre flex items-center justify-center mb-3 shadow-lg"
                    >
                        {getProcessIcon(craftId, currentStep)}
                    </motion.div>

                    {/* 步骤标题 */}
                    <h4 className="text-lg font-serif text-tang-red mb-2">
                        {getProcessTitle(craftId, currentStep)}
                    </h4>

                    {/* 步骤描述 */}
                    <p className="text-xs text-tang-black/70 text-center max-w-[200px] leading-relaxed">
                        {getProcessDescription(craftId, currentStep)}
                    </p>

                    {/* 动态视觉效果 */}
                    <div className="mt-4 w-full">
                        {craftId === 'hangtu' && <HangtuProcessVisual step={currentStep} />}
                        {craftId === 'maocao' && <MaocaoProcessVisual step={currentStep} />}
                        {craftId === 'mugou' && <MugouProcessVisual step={currentStep} />}
                    </div>
                </motion.div>
            </AnimatePresence>
        </div>
    );
}

// 获取步骤图标
function getProcessIcon(craftId: string, step: number): React.ReactNode {
    const icons: Record<string, JSX.Element[]> = {
        hangtu: [<Layers key="0" />, <Wind key="1" />, <Droplets key="2" />, <Hammer key="3" />, <Sun key="4" />],
        maocao: [<Home key="0" />, <Layers key="1" />, <Hammer key="2" />, <Layers key="3" />, <Wind key="4" />],
        mugou: [<Box key="0" />, <Layers key="1" />, <Layers key="2" />, <Box key="3" />, <Wind key="4" />]
    };
    return icons[craftId]?.[step] || <Box />;
}

// 获取步骤标题
function getProcessTitle(craftId: string, step: number): string {
    const titles: Record<string, string[]> = {
        hangtu: ["备料", "铺土", "洒水", "夯实", "晾干"],
        maocao: ["选材", "铺设底层", "固定茅草", "加厚覆盖", "整理成型"],
        mugou: ["选木", "立东柱", "立西柱", "架横梁", "安椽条"]
    };
    return titles[craftId]?.[step] || "未知步骤";
}

// 获取步骤描述
function getProcessDescription(craftId: string, step: number): string {
    const descriptions: Record<string, string[]> = {
        hangtu: [
            "准备黄土、石灰、碎陶片",
            "均匀铺设，厚度8-12厘米",
            "洒水至最佳湿度",
            "用木杵夯击30-50次",
            "自然晾干2-3天"
        ],
        maocao: [
            "选择干燥茅草，去除杂质",
            "从屋檐由下至上铺设",
            "用竹篾固定在椽条上",
            "重复铺设至30厘米厚",
            "修剪边缘，整齐美观"
        ],
        mugou: [
            "选择松木或榆木",
            "竖立东侧主柱",
            "竖立西侧主柱",
            "架设横梁，榫卯连接",
            "均匀排列椽条"
        ]
    };
    return descriptions[craftId]?.[step] || "";
}

// 夯土工艺视觉
function HangtuProcessVisual({ step }: { step: number }) {
    return (
        <div className="relative h-24 flex items-end justify-center gap-1">
            {[...Array(5)].map((_, i) => (
                <motion.div
                    key={i}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{
                        height: i <= step ? 16 + i * 2 : 0,
                        opacity: i <= step ? 1 : 0.2
                    }}
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                    className={`w-8 rounded ${i === step && step < 5 ? 'bg-tang-red animate-pulse' : 'bg-amber-700'
                        }`}
                    style={{
                        boxShadow: i <= step ? 'inset 0 2px 4px rgba(0,0,0,0.2)' : 'none'
                    }}
                />
            ))}
            {step === 3 && (
                <motion.div
                    initial={{ y: -20 }}
                    animate={{ y: [0, -10, 0] }}
                    transition={{ repeat: Infinity, duration: 0.3 }}
                    className="absolute top-0"
                >
                    <Hammer className="w-6 h-6 text-tang-ochre" />
                </motion.div>
            )}
        </div>
    );
}

// 茅草工艺视觉
function MaocaoProcessVisual({ step }: { step: number }) {
    return (
        <div className="relative w-40 h-24">
            <svg viewBox="0 0 160 100" className="w-full h-full">
                {/* 屋顶轮廓 */}
                <motion.path
                    d="M 20 70 L 80 20 L 140 70"
                    fill="none"
                    stroke="#8B4513"
                    strokeWidth="3"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.6 }}
                />

                {/* 茅草层 */}
                {[...Array(5)].map((_, i) => (
                    <motion.line
                        key={i}
                        x1={30 + i * 25}
                        y1={65 - Math.abs(i - 2) * 8}
                        x2={30 + i * 25}
                        y2={75}
                        stroke="#D2691E"
                        strokeWidth={i <= step ? "3" : "1"}
                        opacity={i <= step ? 1 : 0.3}
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: i <= step ? 1 : 0 }}
                        transition={{ duration: 0.4, delay: i * 0.1 }}
                    />
                ))}
            </svg>
        </div>
    );
}

// 木构架工艺视觉
function MugouProcessVisual({ step }: { step: number }) {
    return (
        <div className="relative w-40 h-32">
            <svg viewBox="0 0 160 130" className="w-full h-full">
                {/* 柱子 */}
                <motion.rect
                    x="30"
                    y="30"
                    width="8"
                    height="80"
                    fill="#8B4513"
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: step >= 1 ? 1 : 0 }}
                    transition={{ duration: 0.4 }}
                />
                <motion.rect
                    x="122"
                    y="30"
                    width="8"
                    height="80"
                    fill="#8B4513"
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: step >= 2 ? 1 : 0 }}
                    transition={{ duration: 0.4 }}
                />

                {/* 横梁 */}
                <motion.rect
                    x="30"
                    y="30"
                    width="100"
                    height="8"
                    fill="#A0522D"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: step >= 3 ? 1 : 0 }}
                    transition={{ duration: 0.4 }}
                />

                {/* 橡条 */}
                {[...Array(4)].map((_, i) => (
                    <motion.line
                        key={i}
                        x1={40 + i * 25}
                        y1="30"
                        x2={40 + i * 25}
                        y2="15"
                        stroke="#D2691E"
                        strokeWidth="3"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: step >= 4 ? 1 : 0 }}
                        transition={{ delay: i * 0.1, duration: 0.3 }}
                    />
                ))}
            </svg>
        </div>
    );
}

// 原有的可视化组件（保留作为备用）
function CraftVisualization({ type, stepIndex }: { type: string; stepIndex: number }) {
    return (
        <div className="w-full h-full flex items-center justify-center">
            <AnimatePresence mode="wait">
                <motion.div
                    key={`${type}-${stepIndex}`}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.4 }}
                    className="relative"
                >
                    {type === 'layers' && <LayersVisualization />}
                    {type === 'roof' && <RoofVisualization />}
                    {type === 'structure' && <StructureVisualization />}
                </motion.div>
            </AnimatePresence>
        </div>
    );
}

// 夯土层可视化
function LayersVisualization() {
    return (
        <div className="space-y-1">
            {[...Array(5)].map((_, i) => (
                <motion.div
                    key={i}
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: 120 + i * 8, opacity: 1 }}
                    transition={{ delay: i * 0.1, duration: 0.3 }}
                    className="h-6 bg-gradient-to-r from-amber-700 to-amber-600 rounded mx-auto relative"
                    style={{
                        boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.2)'
                    }}
                >
                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[8px] text-white/80">
                        第{i + 1}层
                    </span>
                </motion.div>
            ))}
            <p className="text-center text-xs text-tang-black/60 mt-2">分层夯筑示意图</p>
        </div>
    );
}

// 茅草屋顶可视化
function RoofVisualization() {
    return (
        <div className="relative w-48 h-32">
            {/* 屋顶轮廓 */}
            <motion.div
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.8 }}
                className="absolute inset-0"
            >
                <svg viewBox="0 0 200 120" className="w-full h-full">
                    {/* 屋顶形状 */}
                    <motion.path
                        d="M 20 80 L 100 20 L 180 80"
                        fill="none"
                        stroke="#8B4513"
                        strokeWidth="3"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.6 }}
                    />
                    {/* 茅草纹理 */}
                    {[...Array(8)].map((_, i) => (
                        <motion.line
                            key={i}
                            x1={30 + i * 20}
                            y1={75 - Math.abs(i - 3.5) * 8}
                            x2={30 + i * 20}
                            y2={85}
                            stroke="#D2691E"
                            strokeWidth="2"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ delay: 0.6 + i * 0.05, duration: 0.3 }}
                        />
                    ))}
                </svg>
            </motion.div>
            <p className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs text-tang-black/60 whitespace-nowrap">
                茅草屋顶结构
            </p>
        </div>
    );
}

// 木构架可视化
function StructureVisualization() {
    return (
        <div className="relative w-48 h-40">
            <svg viewBox="0 0 200 160" className="w-full h-full">
                {/* 柱子 */}
                <motion.rect
                    x="40"
                    y="40"
                    width="8"
                    height="100"
                    fill="#8B4513"
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ duration: 0.4 }}
                />
                <motion.rect
                    x="152"
                    y="40"
                    width="8"
                    height="100"
                    fill="#8B4513"
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ duration: 0.4, delay: 0.1 }}
                />

                {/* 横梁 */}
                <motion.rect
                    x="40"
                    y="40"
                    width="120"
                    height="8"
                    fill="#A0522D"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.4, delay: 0.3 }}
                />

                {/* 椽条 */}
                {[...Array(5)].map((_, i) => (
                    <motion.line
                        key={i}
                        x1={50 + i * 25}
                        y1="40"
                        x2={50 + i * 25}
                        y2="20"
                        stroke="#D2691E"
                        strokeWidth="3"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ delay: 0.5 + i * 0.08, duration: 0.3 }}
                    />
                ))}

                {/* 标注 */}
                <text x="25" y="90" className="text-[8px] fill-tang-black/60">柱</text>
                <text x="90" y="35" className="text-[8px] fill-tang-black/60">梁</text>
                <text x="160" y="30" className="text-[8px] fill-tang-black/60">椽</text>
            </svg>
            <p className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs text-tang-black/60 whitespace-nowrap">
                抬梁式木构架
            </p>
        </div>
    );
}

// 获取技术要点
function getTechnicalPoints(craftId: string): string[] {
    const points: Record<string, string[]> = {
        hangtu: [
            "每层厚度：8-12厘米",
            "夯实工具：木制夯杵",
            "材料配比：黄土 + 石灰 + 碎陶片",
            "夯实次数：每层需夯击30-50次",
            "干燥时间：每层需晾干2-3天"
        ],
        maocao: [
            "茅草厚度：30厘米以上",
            "铺设方式：层层叠压，由下至上",
            "固定方法：竹篾或绳索捆绑",
            "使用寿命：3-5年需更换",
            "优点：隔热、防雨、透气"
        ],
        mugou: [
            "结构形式：简化抬梁式",
            "主要构件：柱、梁、椽",
            "连接方式：榫卯结构，无需钉子",
            "用材：当地木材（松木、榆木）",
            "特点：结构简洁，用材节省"
        ]
    };

    return points[craftId] || [];
}
