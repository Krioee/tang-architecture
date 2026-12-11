import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect } from "react";
import { ChevronLeft, ChevronRight, Play, Pause, Hammer, Home, Box, Layers } from "lucide-react";
import type { Building } from "@/data/buildings";
import { getCurrentTopicKey } from "@/lib/demoStorage";


import video1 from "@/assets/videos/1.mp4";  // 奠基
import video2 from "@/assets/videos/2.mp4";  // 立柱
import video3 from "@/assets/videos/3.mp4";  // 上梁
import video4 from "@/assets/videos/4.mp4";  // 落成

interface Stage {
    id: string;
    title: string;
    video: string;
    description: string;
    details: string[];
}

interface ZhaidiConstructionProps {
    building: Building;
}

const CONSTRUCTION_STAGES: Stage[] = [
    {
        id: "foundation",
        title: "夯实地基",
        video: video1,
        description: "唐代宅邸营造始于地基夯实。工匠先勘测地势，挖掘基槽，以黄土、石灰、碎砖混合分层夯筑。每层厚约15厘米，用木杵反复夯击30-50次，确保地基坚实稳固，可承载百年风雨。",
        details: ["地基深度：约1.2-1.5米", "夯土材料：黄土 + 石灰 + 碎砖瓦", "夯实工艺：分层夯筑，每层8-12厘米", "干燥时间：每层需晾干2-3天"]
    },
    {
        id: "pillars",
        title: "竖立梁柱",
        video: video2,
        description: "地基完成后，竖立主柱与檐柱。唐代宅邸多采用抬梁式木构架，柱子选用优质松木或榆木，柱础为石制覆盆式或鼓镜式，雕刻莲瓣纹饰。柱网布局严谨，体现中轴对称的礼制思想。",
        details: ["柱材选择：松木、榆木等硬木", "柱础样式：覆盆式、鼓镜式石础", "柱网布局：中轴对称，前后呼应", "榫卯连接：无需铁钉，结构稳固"]
    },
    {
        id: "beams",
        title: "架设斗拱",
        video: video3,
        description: "立柱之后，架设横梁与斗拱。梁枋之上常有彩绘或浅浮雕，题材以卷草纹、宝相花为主。斗拱层层出挑，既承重又装饰，是唐代建筑精髓所在。上梁时需举行仪式，祈求家宅平安。",
        details: ["梁架结构：抬梁式，层层叠加", "斗拱形制：五铺作或六铺作", "装饰工艺：彩绘、浅浮雕", "上梁仪式：择吉日，祭鲁班"]
    },
    {
        id: "completion",
        title: "院落落成",
        video: video4,
        description: "最后铺设青砖灰瓦，安装门窗隔扇，庭院植树置石。宅邸采用四合院布局，前堂后寝，东西厢房对称，回廊相连。雨天行走其间，衣不沾湿。至此，一座典型的唐代官员宅邸正式落成。",
        details: ["屋顶形式：悬山顶或歇山顶", "屋面材料：青砖、灰瓦", "院落布局：四合院，前堂后寝", "园林配置：古树、假山、石景"]
    }
];

const STAGE_MESSAGES: Record<string, string> = {
    foundation: '宅邸营造始于地基夯实。工匠以黄土、石灰、碎砖混合分层夯筑，每层需反复夯击30-50次。您想知道这种工艺如何确保百年稳固吗？',
    pillars: '地基完成后，竖立主柱与檐柱。柱子选用优质松木或榆木，柱础为石制覆盆式，雕刻莲瓣纹饰。榫卯连接无需铁钉，体现了唐代木构的智慧。想深入了解吗？',
    beams: '立柱之后，架设横梁与斗拱。斗拱层层出挑，既承重又装饰，是唐代建筑精髓所在。上梁时需举行仪式，择吉日祭鲁班，祈求家宅平安。您对斗拱结构感兴趣吗？',
    completion: '最后铺设青砖灰瓦，安装门窗隔扇。宅邸采用四合院布局，前堂后寝，回廊相连，雨天行走衣不沾湿。至此，一座典型的唐代官员宅邸正式落成。想看看庭院布局吗？'
};

export default function ZhaidiConstruction({ building }: ZhaidiConstructionProps) {
    const [currentStage, setCurrentStage] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isTransitioning, setIsTransitioning] = useState(false);
    const [hasVideoError, setHasVideoError] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);
    const transitionTimerRef = useRef<number | null>(null);
    const [hasTriggeredFirstBubble, setHasTriggeredFirstBubble] = useState(false);

    const stages = CONSTRUCTION_STAGES;

    // 切换阶段
    const handleStageChange = (index: number) => {
        if (index === currentStage || isTransitioning) return;

        setIsTransitioning(true);
        setIsPlaying(false);

        // 暂停当前视频
        if (videoRef.current) {
            videoRef.current.pause();
        }


        const stageId = stages[index].id;
        if (STAGE_MESSAGES[stageId]) {
            // 唤出乐天的小提示。
            window.dispatchEvent(new CustomEvent('aiBubbleTrigger', {
                detail: { message: STAGE_MESSAGES[stageId] }
            }));


            window.dispatchEvent(new CustomEvent('buildingTopicChange', {
                detail: { topic: stageId }
            }));


            sessionStorage.setItem(getCurrentTopicKey('zhaidi'), stageId);
        }

        // 延迟切换，模拟过渡动画
        if (transitionTimerRef.current !== null) {
            window.clearTimeout(transitionTimerRef.current);
        }
        transitionTimerRef.current = window.setTimeout(() => {
            setCurrentStage(index);
            setIsTransitioning(false);
            transitionTimerRef.current = null;
        }, 800);
    };

    // 下一步
    const handleNext = () => {
        const nextIndex = (currentStage + 1) % stages.length;
        handleStageChange(nextIndex);
    };

    // 上一步
    const handlePrev = () => {
        const prevIndex = currentStage === 0 ? stages.length - 1 : currentStage - 1;
        handleStageChange(prevIndex);
    };

    // 视频播放控制
    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;

        setHasVideoError(false);
        video.pause();
        video.currentTime = 0;
        video.muted = true;
        void video.play().catch(() => setIsPlaying(false));
    }, [currentStage]);

    useEffect(() => () => {
        if (transitionTimerRef.current !== null) {
            window.clearTimeout(transitionTimerRef.current);
        }
        videoRef.current?.pause();
    }, []);

    // 点击画面控制播放/暂停
    const handleVideoClick = () => {
        if (!videoRef.current) return;
        if (videoRef.current.paused) {
            void videoRef.current.play().catch(() => setIsPlaying(false));
        } else {
            videoRef.current.pause();
        }
    };


    useEffect(() => {
        if (hasTriggeredFirstBubble) return; // 已经触发过则不再触发

        const handleScroll = () => {
            const element = document.querySelector('[data-component="zhaidi-construction"]');
            if (!element) return;

            const rect = element.getBoundingClientRect();
            const windowHeight = window.innerHeight;

            // 当组件进入视口底部区域（80%位置）时触发
            if (rect.top < windowHeight * 0.8 && rect.bottom > 0) {
                // 触发第一个阶段的气泡
                const firstStage = stages[0];
                if (STAGE_MESSAGES[firstStage.id]) {
                    window.dispatchEvent(new CustomEvent('aiBubbleTrigger', {
                        detail: { message: STAGE_MESSAGES[firstStage.id] }
                    }));

                    // 同时发送主题变化事件
                    window.dispatchEvent(new CustomEvent('buildingTopicChange', {
                        detail: { topic: firstStage.id }
                    }));


                    sessionStorage.setItem(getCurrentTopicKey('zhaidi'), firstStage.id);

                    setHasTriggeredFirstBubble(true); // 标记已触发
                }

                // 移除监听器
                window.removeEventListener('scroll', handleScroll);
            }
        };

        // 初始检查
        handleScroll();

        // 添加滚动监听
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => {
            window.removeEventListener('scroll', handleScroll);
        };
    }, [hasTriggeredFirstBubble, stages]);

    // 监听视频实际播放状态（处理自动结束或缓冲）
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleVideoError = () => {
        setHasVideoError(true);
        setIsPlaying(false);
    };



    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mt-8 py-12"
            data-component="zhaidi-construction"
        >
            {/* 标题区 */}
            <div className="relative mb-6">
                <div className="flex items-center gap-4">
                    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-tang-ochre/30 to-transparent" />
                    <h2 className="text-3xl font-hand text-tang-red whitespace-nowrap">
                        匠心营造：宅邸四步
                    </h2>
                    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-tang-ochre/30 to-transparent" />
                </div>
                <p className="text-center text-sm text-tang-black/60 mt-2">
                    见证唐代宅邸从奠基到落成的完整营造过程
                </p>
            </div>

            {/* 阶段指示器 */}
            <div className="flex justify-center gap-3 mb-6">
                {stages.map((stage, index) => (
                    <motion.button
                        key={stage.id}
                        onClick={() => handleStageChange(index)}
                        disabled={isTransitioning}
                        className={`flex items-center gap-2 px-4 py-2 rounded-full border-2 transition-all ${currentStage === index
                            ? 'bg-tang-red border-tang-red text-white shadow-lg'
                            : 'bg-white border-tang-ochre/30 text-tang-black/70 hover:border-tang-ochre'
                            } ${isTransitioning ? 'opacity-50 cursor-not-allowed' : ''}`}
                        whileHover={!isTransitioning ? { scale: 1.05 } : {}}
                        whileTap={!isTransitioning ? { scale: 0.95 } : {}}
                    >
                        {index === 0 && <Layers className="w-4 h-4" />}
                        {index === 1 && <Box className="w-4 h-4" />}
                        {index === 2 && <Hammer className="w-4 h-4" />}
                        {index === 3 && <Home className="w-4 h-4" />}
                        <span className="text-sm font-serif">{stage.title}</span>
                    </motion.button>
                ))}
            </div>

            {/* 主展示区 */}
            <div className="bg-tang-white/60 backdrop-blur-sm border-2 border-tang-ochre/30 rounded-lg p-6 shadow-lg">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* 左侧：视频播放器 */}
                    <div className="lg:col-span-2">
                        <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
                            {/* 过渡动画层 */}
                            <AnimatePresence>
                                {isTransitioning && (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="absolute inset-0 z-10 bg-gradient-to-br from-tang-red/20 to-tang-ochre/20 flex items-center justify-center"
                                    >
                                        <motion.div
                                            animate={{
                                                rotate: 360,
                                                scale: [1, 1.2, 1]
                                            }}
                                            transition={{
                                                duration: 0.8,
                                                repeat: Infinity,
                                                ease: "easeInOut"
                                            }}
                                            className="w-16 h-16 border-4 border-tang-red border-t-transparent rounded-full"
                                        />
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* 视频播放器 */}
                            <button
                                type="button"
                                className="relative w-full h-full cursor-pointer group"
                                onClick={handleVideoClick}
                                aria-label={isPlaying ? '暂停建造视频' : '播放建造视频'}
                            >
                                <video
                                    ref={videoRef}
                                    key={stages[currentStage].video}
                                    src={stages[currentStage].video}
                                    className="w-full h-full object-contain"
                                    muted
                                    loop={false}
                                    controls={false}
                                    onEnded={() => setIsPlaying(false)}
                                    onPlay={handlePlay}
                                    onPause={handlePause}
                                    onError={handleVideoError}
                                    playsInline
                                />

                                {/* 播放/暂停叠加层 - 极简透明设计 */}
                                {!isPlaying && (
                                    <div className="absolute inset-0 flex items-center justify-center transition-opacity duration-300">
                                        <motion.div
                                            initial={{ scale: 0.9, opacity: 0 }}
                                            animate={{ scale: 1, opacity: 1 }}
                                            exit={{ scale: 0.9, opacity: 0 }}
                                            className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-[2px] flex items-center justify-center border border-white/30 shadow-lg group-hover:bg-white/30 group-hover:scale-110 transition-all"
                                        >
                                            <Play className="w-10 h-10 text-white drop-shadow-md ml-1" />
                                        </motion.div>
                                    </div>
                                )}
                            </button>

                            {/* 视频加载失败提示 */}
                            {hasVideoError && (
                                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-tang-ochre/10 to-tang-red/5 pointer-events-none">
                                    <div className="text-center p-6">
                                        <p className="text-tang-black/60 text-sm mb-2">视频加载失败</p>
                                        <p className="text-tang-black/30 text-xs">{stages[currentStage].title}阶段</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* 右侧：说明文字 */}
                    <div className="space-y-6 p-2">
                        <div>
                            <h3 className="text-2xl font-serif text-tang-red mb-4 flex items-center gap-3">
                                <span className="w-10 h-10 rounded-full bg-gradient-to-br from-tang-red to-tang-ochre text-white flex items-center justify-center text-base font-bold shadow-md">
                                    {currentStage + 1}
                                </span>
                                {stages[currentStage].title}
                            </h3>
                            <p className="text-base md:text-lg text-tang-black/80 leading-[1.8] text-justify indent-8">
                                {stages[currentStage].description}
                            </p>
                        </div>

                        {/* 技术要点 */}
                        <div className="bg-tang-ochre/5 rounded-xl p-5 border border-tang-ochre/10">
                            <h4 className="text-base font-serif text-tang-ochre mb-4 font-bold tracking-wide">
                                营造技艺
                            </h4>
                            <ul className="space-y-3">
                                {stages[currentStage].details.map((detail, idx) => (
                                    <li key={idx} className="text-sm text-tang-black/75 flex items-start gap-3 leading-relaxed">
                                        <span className="text-tang-red mt-1.5 shrink-0">◆</span>
                                        <span>{detail}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* 导航控制 */}
                        <div className="flex justify-between items-center pt-4 border-t border-tang-ochre/20">
                            <button
                                onClick={handlePrev}
                                disabled={isTransitioning}
                                className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-tang-black/70 bg-white border border-tang-ochre/30 rounded-full hover:bg-tang-ochre/10 hover:text-tang-red transition-colors disabled:opacity-50"
                            >
                                <ChevronLeft className="w-4 h-4" />
                                上一步
                            </button>
                            <span className="text-xs text-tang-black/50 font-mono">
                                {currentStage + 1} / {stages.length}
                            </span>
                            <button
                                onClick={handleNext}
                                disabled={isTransitioning}
                                className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-tang-black/70 bg-white border border-tang-ochre/30 rounded-full hover:bg-tang-ochre/10 hover:text-tang-red transition-colors disabled:opacity-50"
                            >
                                下一步
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
