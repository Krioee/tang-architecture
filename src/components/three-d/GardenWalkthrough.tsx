import { motion, AnimatePresence } from "framer-motion";
import { useState, useMemo, useCallback, memo, useEffect, useRef } from "react";
import { Waves, Trees, Mountain, CloudRain, Moon, Sun, Snowflake, Flower2, Leaf, Volume2, VolumeX } from "lucide-react";

import springBgm from "@/assets/bgm/（春）鸟鸣.mp3";
import summerBgm from "@/assets/bgm/（夏）蝉鸣.mp3";
import autumnBgm from "@/assets/bgm/（秋）树叶声.mp3";
import winterBgm from "@/assets/bgm/（冬）风.mp3";

interface GardenSpot {
    id: string;
    name: string;
    icon: React.ReactNode;
    description: string;
    season: 'spring' | 'summer' | 'autumn' | 'winter';
}

interface SeasonPoem {
    title: string;
    lines: string[];
}


const spots: GardenSpot[] = [
    {

        id: "pavilion",
        name: "水榭亭台",
        icon: <Mountain className="w-6 h-6" />,
        season: 'spring',
        description: "临水而建的素朴亭台，是唐代园林建筑的核心节点。亭为单檐歇山顶，榭则一半架于水上，底部以木柱支撑，不施彩画，完全符合白居易“木斫而已，不加丹”的营造理念。春日桃花盛开，建筑与水景相互映衬，白居易常在此与友人品茶论诗，其《春池闲泛》云：“泛滟春池满，参差绿树低。”生动描绘了唐代园林建筑“与自然共生”的美学追求。"
    },
    {
        id: "bamboo",
        name: "竹林幽径",
        icon: <Trees className="w-6 h-6" />,
        season: 'summer',
        description: "履道里园林广植翠竹，是唐代文人园林“以竹比德”的典型配置。竹子不仅遮阴避暑，更象征着文人的气节与品格。夏日小径以碎瓦与黄土铺设，曲折自然，无刻意雕琢痕迹。此处清幽寂静，是白居易夏日读书纳凉的绝佳之地，其《夏日作》云：“东窗晚无热，北户凉有风。尽日坐复卧，不离一室中。”"
    },
    {
        id: "pond",
        name: "池塘映月",
        icon: <Waves className="w-6 h-6" />,
        season: 'autumn',
        description: "园中引伊水支流入内，形成蜿蜒水系，是唐代洛阳私家园林“引水入园”的典型做法。池塘采用素土夯底、岸边以本地青石叠砌，不加雕琢，契合白居易“尚素”的造园理念。秋日池水平静，皓月当空，白居易常在此赏月，其《池上作》云：“泛滟月光寒，徘徊池上看。”展现了唐代文人园林“借月入景”的意境营造。"
    },
    {
        id: "bridge",
        name: "石桥卧波",
        icon: <CloudRain className="w-6 h-6" />,
        season: 'winter',
        description: "平桥横跨水面，桥身以本地条石砌筑，无过多纹饰，栏杆简洁古朴，体现了唐代民间桥梁的实用风格。冬日雪后，银装素裹，此桥不仅是连接两岸的交通要道，更是赏雪的绝佳位置，白居易《雪后过集贤裴令公旧宅有感》云：“桥寒金雁落，林曙碧鸡飞。”虽为咏裴令公旧宅，但可窥见唐代园林石桥的冬日景致。"
    }
];


const seasonPoems: Record<'spring' | 'summer' | 'autumn' | 'winter', SeasonPoem> = {
    spring: {
        title: "履道春居",
        lines: ["微雨洒园林，新晴好一寻。", "低风洗池面，斜日拆花心。"]
    },
    summer: {
        title: "池上早夏",
        lines: ["水积春塘晚，阴交夏木繁。", "舟船如野渡，篱落似江村。"]
    },
    autumn: {
        title: "池上早秋",
        lines: ["荷芰绿参差，新秋水满池。", "早凉生北槛，残照下东篱。"]
    },
    winter: {
        title: "冬日早起闲咏",
        lines: ["水塘耀初旭，风竹飘馀霰。", "幽境虽目前，不因闲不见。"]
    }
};


const seasonThemes = {
    spring: {

        bg: 'from-emerald-100 via-green-100 to-teal-100',
        accent: 'text-emerald-800',
        border: 'border-emerald-400/60',
        gradient: 'linear-gradient(135deg, rgba(209, 250, 229, 0.88) 0%, rgba(167, 243, 208, 0.86) 30%, rgba(110, 231, 183, 0.82) 60%, rgba(52, 211, 153, 0.78) 100%)',
        particleColor: '#34d399',
        icon: <Flower2 className="w-5 h-5" />,
        description: '春暖花开，万物复苏',
        atmosphere: '春风拂面，绿意盎然，园中生机勃勃'
    },
    summer: {
        bg: 'from-cyan-50 via-blue-50 to-teal-50',
        accent: 'text-cyan-700',
        border: 'border-cyan-300/50',
        gradient: 'linear-gradient(135deg, rgba(207, 250, 254, 0.78) 0%, rgba(219, 234, 254, 0.76) 50%, rgba(204, 251, 241, 0.74) 100%)',
        particleColor: '#22d3ee',
        icon: <Sun className="w-5 h-5" />,
        description: '夏日炎炎，荷香四溢',
        atmosphere: '蝉鸣阵阵，荷花绽放，清凉水榭避暑'
    },
    autumn: {
        bg: 'from-amber-50 via-orange-50 to-yellow-50',
        accent: 'text-amber-700',
        border: 'border-amber-300/50',
        gradient: 'linear-gradient(135deg, rgba(254, 243, 199, 0.8) 0%, rgba(254, 215, 170, 0.78) 50%, rgba(254, 249, 195, 0.72) 100%)',
        particleColor: '#fbbf24',
        icon: <Leaf className="w-5 h-5" />,
        description: '秋高气爽，丹桂飘香',
        atmosphere: '金风送爽，落叶纷飞，月色如水'
    },
    winter: {
        bg: 'from-slate-50 via-gray-50 to-blue-50',
        accent: 'text-slate-600',
        border: 'border-slate-300/50',
        gradient: 'linear-gradient(135deg, rgba(248, 250, 252, 0.82) 0%, rgba(226, 232, 240, 0.78) 48%, rgba(191, 219, 254, 0.62) 100%)',
        particleColor: '#94a3b8',
        icon: <Snowflake className="w-5 h-5" />,
        description: '冬日静谧，雪映园林',
        atmosphere: '寒风凛冽，白雪皑皑，梅香暗涌'
    }
};

export default function GardenWalkthrough() {
    const [currentSpot, setCurrentSpot] = useState(0);
    const [hasTriggeredBubble, setHasTriggeredBubble] = useState(false);
    const [isMusicPlaying, setIsMusicPlaying] = useState(false);
    const [musicError, setMusicError] = useState<string | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    const currentData = spots[currentSpot];

    const season = currentData.season;

    useEffect(() => {
        if (currentSpot === 0 && !hasTriggeredBubble) {
            window.dispatchEvent(new CustomEvent('aiBubbleTrigger', {
                detail: {
                    message: '履道里园林是我晚年心血的结晶。“十亩之宅，五亩之园。有水一池，有竹千竿。”您想从哪个景点开始游览？我可以为您详细讲解唐代园林的营造智慧。'
                }
            }));
            setHasTriggeredBubble(true);
        }
    }, [currentSpot, hasTriggeredBubble]);

    useEffect(() => {
        const audio = new Audio();
        audio.loop = true;
        const handlePlay = () => setIsMusicPlaying(true);
        const handlePause = () => setIsMusicPlaying(false);
        const handleError = () => {
            setIsMusicPlaying(false);
            setMusicError('背景音乐加载失败');
        };
        audio.addEventListener('play', handlePlay);
        audio.addEventListener('pause', handlePause);
        audio.addEventListener('error', handleError);
        audioRef.current = audio;

        return () => {
            audio.pause();
            audio.removeEventListener('play', handlePlay);
            audio.removeEventListener('pause', handlePause);
            audio.removeEventListener('error', handleError);
            audio.removeAttribute('src');
            audio.load();
            audioRef.current = null;
        };
    }, []);

    useEffect(() => {
        const bgmMap: Record<typeof season, string> = {
            spring: springBgm,
            summer: summerBgm,
            autumn: autumnBgm,
            winter: winterBgm
        };
        const volumeMap: Record<typeof season, number> = {
            spring: 0.09,
            summer: 0.09,
            autumn: 0.1,
            winter: 0.14
        };
        const audio = audioRef.current;

        if (!audio) {
            return;
        }

        audio.pause();
        setIsMusicPlaying(false);
        setMusicError(null);
        audio.src = bgmMap[season];
        audio.loop = true;
        audio.volume = volumeMap[season];
        audio.currentTime = 0;
        audio.load();

    }, [season]);

    const toggleMusic = () => {
        const audio = audioRef.current;
        if (!audio) return;
        setMusicError(null);
        if (audio.paused) {
            void audio.play().catch(() => {
                setIsMusicPlaying(false);
                setMusicError('浏览器未能播放背景音乐，请再次点击');
            });
        } else {
            audio.pause();
        }
    };


    const particleConfig = useMemo(() => ({
        spring: {
            count: 34,
            type: 'petal',

            colors: ['#34d399', '#10b981', '#059669', '#047857', '#6ee7b7'],
            size: { min: 10, max: 15 },
            duration: { min: 4, max: 7 },
            rotation: true,
            sway: { min: 30, max: 60 }
        },
        summer: {
            count: 30,
            type: 'firefly',
            colors: ['#fbbf24', '#f59e0b', '#fcd34d', '#fef3c7', '#ffffff'],
            size: { min: 6, max: 10 },
            duration: { min: 4, max: 7 },
            rotation: false,
            sway: { min: 25, max: 50 },
            pulse: true,
            verticalFloat: true
        },
        autumn: {
            count: 30,
            type: 'leaf',
            colors: ['#f59e0b', '#f97316', '#ef4444', '#dc2626'],
            size: { min: 12, max: 17 },
            duration: { min: 5, max: 8 },
            rotation: true,
            sway: { min: 40, max: 80 }
        },
        winter: {
            count: 48,
            type: 'snowflake',
            colors: ['#ffffff', '#f0f9ff', '#dbeafe', '#bae6fd', '#94a3b8', '#64748b'],
            size: { min: 7, max: 13 },
            duration: { min: 8, max: 12 },
            rotation: true,
            sway: { min: 20, max: 40 },
            drift: true,
            hexShape: true
        }
    }), []);


    const Particle = memo(({
        index,
        config,
        season
    }: {
        index: number;
        config: typeof particleConfig.spring;
        season: 'spring' | 'summer' | 'autumn' | 'winter';
    }) => {
        const randomX = useMemo(() => Math.random() * 100, []);
        const randomDelay = useMemo(() => Math.random() * 6, []);
        const randomDuration = useMemo(() =>
            config.duration.min + Math.random() * (config.duration.max - config.duration.min),
            [config]
        );
        const randomSize = useMemo(() =>
            config.size.min + Math.random() * (config.size.max - config.size.min),
            [config]
        );
        const randomColor = useMemo(() =>
            config.colors[Math.floor(Math.random() * config.colors.length)],
            [config]
        );
        const swayAmount = useMemo(() =>
            config.sway.min + Math.random() * (config.sway.max - config.sway.min),
            [config]
        );

        // 根据季节和类型生成不同的粒子形状
        const getParticleShape = useCallback(() => {
            switch (config.type) {
                case 'petal':
                    return (
                        <motion.div
                            style={{
                                width: `${randomSize}px`,
                                height: `${randomSize * 1.3}px`,
                                backgroundColor: randomColor,
                                borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
                                opacity: 0.82,
                                boxShadow: `0 0 ${randomSize}px ${randomColor}66`
                            }}
                            animate={{
                                y: [0, 450],
                                x: [0, Math.sin(index * 0.5) * swayAmount],
                                rotate: [0, 360],
                                opacity: [0, 0.82, 0.82, 0]
                            }}
                            transition={{
                                duration: randomDuration,
                                delay: randomDelay,
                                repeat: Infinity,
                                ease: "linear",
                                rotate: {
                                    duration: randomDuration * 0.8,
                                    repeat: Infinity,
                                    ease: "linear"
                                }
                            }}
                        />
                    );

                case 'firefly': {
                    const flickerSpeed = 1.5 + Math.random() * 1.5;
                    const floatAmplitude = 15 + Math.random() * 20;

                    return (
                        <motion.div
                            style={{
                                width: `${randomSize}px`,
                                height: `${randomSize}px`,
                                backgroundColor: randomColor,
                                borderRadius: '50%',
                                opacity: 0,
                                boxShadow: `
                                    0 0 ${randomSize}px ${randomColor},
                                    0 0 ${randomSize * 3}px ${randomColor}cc,
                                    0 0 ${randomSize * 6}px ${randomColor}66
                                `
                            }}
                            animate={{
                                y: [
                                    0,
                                    200 - floatAmplitude,
                                    200 + floatAmplitude,
                                    400
                                ],
                                x: [0, Math.sin(index * 0.4) * swayAmount],
                                opacity: [0, 1, 0.4, 1, 0.3, 1, 0],
                                scale: [0.8, 1.4, 0.9, 1.5, 1, 1.3, 0.8]
                            }}
                            transition={{
                                duration: randomDuration,
                                delay: randomDelay,
                                repeat: Infinity,
                                ease: "easeInOut",
                                opacity: {
                                    duration: flickerSpeed,
                                    repeat: Infinity,
                                    repeatType: "reverse",
                                    ease: "easeInOut"
                                },
                                scale: {
                                    duration: flickerSpeed * 1.2,
                                    repeat: Infinity,
                                    repeatType: "reverse",
                                    ease: "easeInOut"
                                }
                            }}
                        />
                    );
                }

                case 'leaf': {
                    return (
                        <motion.div
                            style={{
                                width: `${randomSize}px`,
                                height: `${randomSize * 0.8}px`,
                                backgroundColor: randomColor,
                                borderRadius: '0% 100% 0% 100% / 100% 0% 100% 0%',
                                opacity: 0.86,
                                clipPath: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)'
                            }}
                            animate={{
                                y: [0, 450],
                                x: [0, Math.sin(index * 0.7) * swayAmount],
                                rotate: [0, 720],
                                opacity: [0, 0.86, 0.86, 0],
                                scale: [1, 1.1, 0.9, 1]
                            }}
                            transition={{
                                duration: randomDuration,
                                delay: randomDelay,
                                repeat: Infinity,
                                ease: "linear",
                                rotate: {
                                    duration: randomDuration * 0.6,
                                    repeat: Infinity,
                                    ease: "linear"
                                }
                            }}
                        />
                    );
                }

                case 'snowflake': {
                    return (
                        <motion.div
                            style={{
                                width: `${randomSize}px`,
                                height: `${randomSize}px`,
                                backgroundColor: randomColor,
                                clipPath: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)',
                                opacity: 0,
                                filter: `drop-shadow(0 0 ${randomSize}px ${randomColor}) drop-shadow(0 1px 2px rgba(71,85,105,0.45))`
                            }}
                            animate={{
                                y: [0, 500],
                                x: [
                                    0,
                                    Math.sin(index * 0.3) * swayAmount,
                                    Math.sin(index * 0.3 + 1.5) * swayAmount * 1.5,
                                    Math.sin(index * 0.3 + 3) * swayAmount * 1.2,
                                    Math.sin(index * 0.3 + 4.5) * swayAmount
                                ],
                                opacity: [0, 0.72, 0.82, 0.72, 0.62, 0],
                                rotate: [0, 180]
                            }}
                            transition={{
                                duration: randomDuration,
                                delay: randomDelay,
                                repeat: Infinity,
                                ease: "linear",
                                x: {
                                    duration: randomDuration * 1.8,
                                    repeat: Infinity,
                                    ease: "easeInOut"
                                },
                                rotate: {
                                    duration: randomDuration * 2,
                                    repeat: Infinity,
                                    ease: "linear"
                                }
                            }}
                        />
                    );
                }

                default:
                    return null;
            }
        }, [config, index, randomColor, randomDelay, randomDuration, randomSize, swayAmount]);

        return (
            <div
                className="absolute"
                style={{
                    left: `${randomX}%`,
                    top: '-20px'
                }}
            >
                {getParticleShape()}
            </div>
        );
    });

    Particle.displayName = 'Particle';

    // 粒子动画组件（优化版）
    const SeasonParticles = memo(() => {
        const config = particleConfig[season];

        return (
            <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-lg">
                {[...Array(config.count)].map((_, i) => (
                    <Particle
                        key={`${season}-${i}`}
                        index={i}
                        config={config}
                        season={season}
                    />
                ))}
            </div>
        );
    });

    SeasonParticles.displayName = 'SeasonParticles';


    const SeasonDecoration = memo(() => {
        const theme = seasonThemes[season];

        return (
            <motion.div
                key={`deco-${season}`}
                initial={{ opacity: 0, scale: 0.5, rotate: -180 }}
                animate={{ opacity: 0.22, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.5, rotate: 180 }}
                transition={{ duration: 0.8, ease: "easeInOut" }}
                className="absolute top-4 right-4 text-9xl"
                style={{ color: theme.particleColor }}
            >
                {theme.icon}
            </motion.div>
        );
    });

    SeasonDecoration.displayName = 'SeasonDecoration';

    const theme = seasonThemes[season];
    const currentFeatures = (() => {
        switch (currentSpot) {
            case 0:
                return [
                    {
                        icon: <Waves className="w-4 h-4" />,
                        title: "洛水为引",
                        description: "引洛河支流构建自然水系，体现唐代园林「师法自然」的造园智慧，池塘、溪流、瀑布相得益彰"
                    },
                    {
                        icon: <Mountain className="w-4 h-4" />,
                        title: "夯土卵石",
                        description: "池塘采用夯土与卵石铺底，深约1.5米，岸边以太湖石叠砌，既稳固又美观"
                    },
                    {
                        icon: <Flower2 className="w-4 h-4" />,
                        title: "夏日荷花",
                        description: "粉白相间的荷花盛开时清香四溢，冬日水面结冰如镜，倒映月色"
                    }
                ];
            case 1:
                return [
                    {
                        icon: <Trees className="w-4 h-4" />,
                        title: "竹林千竿",
                        description: "翠竹环绕象征文人品格，与履道里建筑融为一体，展现唐代士大夫的精神追求"
                    },
                    {
                        icon: <Leaf className="w-4 h-4" />,
                        title: "青石小径",
                        description: "小径以青石板铺设，曲折通幽，石阶上青苔斑驳，显示出岁月的痕迹"
                    },
                    {
                        icon: <Moon className="w-4 h-4" />,
                        title: "读书冥想",
                        description: "此处清幽寂静，是白居易读书冥想的绝佳之地，《竹窗》诗即作于此"
                    }
                ];
            case 2:
                return [
                    {
                        icon: <Mountain className="w-4 h-4" />,
                        title: "亭台水榭",
                        description: "临水而建的四角攒尖亭与架空水榭，运用「借景」手法创造「人在画中游」的意境"
                    },
                    {
                        icon: <Sun className="w-4 h-4" />,
                        title: "飞檐翘角",
                        description: "雕梁画栋，飞檐翘角，建筑与水景相互映衬，体现唐代园林建筑美学"
                    },
                    {
                        icon: <CloudRain className="w-4 h-4" />,
                        title: "品茶论诗",
                        description: "白居易常在此与友人品茶论诗，《池畔闲坐》生动描绘了此处的功能与美学"
                    }
                ];
            default:
                return [
                    {
                        icon: <CloudRain className="w-4 h-4" />,
                        title: "石桥卧波",
                        description: "条石砌筑的拱桥展现唐代桥梁工艺，实现「步移景异」的空间设计理念"
                    },
                    {
                        icon: <Waves className="w-4 h-4" />,
                        title: "精美纹饰",
                        description: "桥身雕刻精美纹饰，栏杆古朴典雅，不仅是交通要道，更是重要景观节点"
                    },
                    {
                        icon: <Trees className="w-4 h-4" />,
                        title: "雨后观鱼",
                        description: "雨后桥上观鱼别有一番情趣，见证了诗人对自然与人生的深刻感悟"
                    }
                ];
        }
    })();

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
                    <h2 className="text-3xl font-hand text-tang-red whitespace-nowrap">
                        履道里园林漫步
                    </h2>
                    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-tang-ochre/30 to-transparent" />
                </div>
                <p className="text-center text-sm text-tang-black/60 mt-2">
                    四时之景不同，而乐亦无穷也
                </p>
                {musicError && (
                    <p className="mt-1 text-center text-xs text-tang-red" role="status">{musicError}</p>
                )}

                {/* BGM控制按钮 */}
                <div className="absolute right-10 top-8">
                    <motion.button
                        onClick={toggleMusic}
                        aria-label={isMusicPlaying ? '暂停背景音乐' : '播放背景音乐'}
                        className={`p-2 rounded-full border-2 transition-all ${isMusicPlaying
                                ? 'bg-tang-ochre/20 border-tang-ochre text-tang-ochre'
                                : 'bg-white/50 border-tang-ochre/30 text-tang-black/40'
                            }`}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        title={isMusicPlaying ? '暂停背景音乐' : '播放背景音乐'}
                    >
                        {isMusicPlaying ? (
                            <Volume2 className="w-5 h-5" />
                        ) : (
                            <VolumeX className="w-5 h-5" />
                        )}
                    </motion.button>
                </div>
            </div>

            <div className="relative overflow-hidden rounded-[2rem] border border-tang-ochre/25 bg-[rgba(248,244,233,0.66)] p-4 shadow-[0_26px_70px_rgba(80,20,16,0.12)] backdrop-blur-md md:p-6">
                <div
                    className="absolute inset-0 opacity-80"
                    style={{
                        background: theme.gradient
                    }}
                />
                <div className="absolute inset-0 bg-[rgba(248,244,233,0.34)]" />
                <div className="absolute left-6 right-6 top-8 h-px bg-gradient-to-r from-transparent via-tang-ochre/25 to-transparent" />
                <div className="absolute bottom-8 left-6 right-6 h-px bg-gradient-to-r from-transparent via-tang-ochre/20 to-transparent" />

                <SeasonParticles />
                <SeasonDecoration />

                <div className="relative z-10 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={`${currentSpot}-${season}`}
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -12 }}
                            transition={{ duration: 0.4, ease: "easeInOut" }}
                            className="min-h-[520px] rounded-[1.5rem] border border-tang-ochre/20 bg-[rgba(255,252,244,0.58)] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] md:p-8"
                        >
                            <motion.div
                                key={`atmosphere-${season}`}
                                initial={{ opacity: 0, y: -8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1, duration: 0.35 }}
                                className="mb-6 inline-flex max-w-full rounded-full border border-tang-ochre/20 bg-[rgba(248,244,233,0.72)] px-4 py-2 shadow-sm backdrop-blur-md"
                            >
                                <p className={`truncate text-xs font-serif ${theme.accent} italic`}>
                                    {theme.atmosphere}
                                </p>
                            </motion.div>

                            <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
                                <div className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-tang-ochre/20 bg-[rgba(248,244,233,0.84)] shadow-sm ${theme.accent}`}>
                                    {currentData.icon}
                                </div>

                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-end gap-3">
                                        <h3 className="font-serif text-3xl text-tang-black md:text-4xl">
                                            {currentData.name}
                                        </h3>
                                        <span className={`rounded-full border border-tang-ochre/20 bg-tang-white/55 px-3 py-1 text-xs font-serif ${theme.accent}`}>
                                            履道里园林 · {theme.description}
                                        </span>
                                    </div>

                                    <p className="mt-5 max-w-4xl text-base leading-loose text-tang-black/72">
                                        {currentData.description}
                                    </p>
                                </div>
                            </div>

                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={`features-${currentSpot}`}
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -12 }}
                                    transition={{ duration: 0.3 }}
                                    className="mt-8 grid gap-3 md:grid-cols-3"
                                >
                                    {currentFeatures.map((feature) => (
                                        <div
                                            key={feature.title}
                                            className="rounded-2xl border border-tang-ochre/18 bg-[rgba(248,244,233,0.56)] p-4 shadow-[0_10px_30px_rgba(80,20,16,0.06)] backdrop-blur-sm"
                                        >
                                            <div className="mb-2 flex items-center gap-2 text-tang-ochre">
                                                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-tang-ochre/10">
                                                    {feature.icon}
                                                </span>
                                                <p className="text-sm font-medium text-tang-black/82">{feature.title}</p>
                                            </div>
                                            <p className="text-xs leading-relaxed text-tang-black/58">{feature.description}</p>
                                        </div>
                                    ))}
                                </motion.div>
                            </AnimatePresence>

                            <motion.div
                                key={`poem-${season}`}
                                initial={{ opacity: 0, y: 16 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.16, duration: 0.35 }}
                                className="relative mt-8 overflow-hidden rounded-[1.35rem] border border-tang-ochre/18 bg-[rgba(255,252,244,0.66)] p-5 shadow-[0_14px_40px_rgba(80,20,16,0.08)] backdrop-blur-md md:p-6"
                            >
                                <div className="absolute -left-10 top-1/2 h-24 w-24 -translate-y-1/2 rounded-full border border-tang-ochre/10" />
                                <div className="absolute -right-5 -top-5 h-20 w-20 rounded-full border border-tang-red/10" />

                                <h4 className={`relative mb-3 flex items-center gap-2 text-sm font-serif ${theme.accent}`}>
                                    <Moon className="h-4 w-4" />
                                    相关诗作 · {theme.description}
                                </h4>
                                <p className="relative mb-3 font-serif text-base font-medium text-tang-black/80">
                                    《{seasonPoems[season].title}》
                                </p>
                                <div className="relative space-y-2">
                                    {seasonPoems[season].lines.map((line, idx) => (
                                        <motion.p
                                            key={idx}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: 0.22 + idx * 0.08 }}
                                            className="font-serif text-sm italic leading-relaxed text-tang-black/68"
                                        >
                                            {line}
                                        </motion.p>
                                    ))}
                                </div>

                                <motion.div
                                    key={`seal-${season}`}
                                    initial={{ opacity: 0, scale: 0 }}
                                    animate={{ opacity: 0.22, scale: 1 }}
                                    transition={{ delay: 0.45, type: "spring", stiffness: 200, damping: 15 }}
                                className="absolute bottom-4 right-4 flex h-16 w-16 items-center justify-center rounded-full border border-tang-red/35"
                                    style={{ transform: 'rotate(-15deg)' }}
                                >
                                    <span className={`font-serif text-2xl font-bold ${theme.accent}`}>
                                        {{ spring: '春', summer: '夏', autumn: '秋', winter: '冬' }[season]}
                                    </span>
                                </motion.div>
                            </motion.div>

                            <div className="mt-8 flex items-center justify-between border-t border-tang-ochre/18 pt-5">
                                <motion.button
                                    onClick={() => setCurrentSpot(prev => prev > 0 ? prev - 1 : spots.length - 1)}
                                    className="rounded-full border border-tang-ochre/20 bg-[rgba(248,244,233,0.58)] px-4 py-2 text-sm text-tang-black/64 transition-colors hover:bg-tang-ochre/10 hover:text-tang-red"
                                    whileHover={{ x: -3 }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    ← 上一景
                                </motion.button>
                                <span className="rounded-full bg-tang-ochre/10 px-3 py-1 font-serif text-xs text-tang-black/42">
                                    {currentSpot + 1} / {spots.length}
                                </span>
                                <motion.button
                                    onClick={() => setCurrentSpot(prev => prev < spots.length - 1 ? prev + 1 : 0)}
                                    className="rounded-full border border-tang-ochre/20 bg-[rgba(248,244,233,0.58)] px-4 py-2 text-sm text-tang-black/64 transition-colors hover:bg-tang-ochre/10 hover:text-tang-red"
                                    whileHover={{ x: 3 }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    下一景 →
                                </motion.button>
                            </div>
                        </motion.div>
                    </AnimatePresence>

                    <div className="flex gap-3 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
                        {spots.map((spot, index) => (
                            <motion.button
                                key={spot.id}
                                onClick={() => setCurrentSpot(index)}
                                className={`group flex min-w-[10rem] items-center gap-3 rounded-full border px-3 py-3 text-left backdrop-blur-md transition-all lg:min-w-0 ${currentSpot === index
                                    ? 'border-tang-red/35 bg-[rgba(158,42,43,0.16)] shadow-[0_12px_34px_rgba(80,20,16,0.13)]'
                                    : 'border-tang-ochre/18 bg-[rgba(248,244,233,0.52)] hover:border-tang-ochre/30 hover:bg-[rgba(139,69,19,0.08)]'
                                    }`}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors ${currentSpot === index ? 'bg-tang-red text-tang-white' : 'bg-tang-ochre/10 text-tang-ochre group-hover:bg-tang-ochre/15'
                                    }`}>
                                    {spot.icon}
                                </div>
                                <div className="min-w-0">
                                    <p className={`whitespace-nowrap font-serif text-base font-semibold ${currentSpot === index ? 'text-tang-red' : 'text-tang-black/80'}`}>
                                        {spot.name}
                                    </p>
                                    <p className="mt-0.5 whitespace-nowrap text-xs text-tang-black/48">
                                        第 {index + 1} 景
                                    </p>
                                </div>
                            </motion.button>
                        ))}

                        <div className="hidden rounded-[1.5rem] border border-tang-ochre/16 bg-[rgba(248,244,233,0.46)] p-4 lg:block">
                            <p className="text-xs italic leading-relaxed text-tang-black/48">
                                「十亩之宅，五亩之园。有水一池，有竹千竿。」
                            </p>
                            <p className="mt-2 text-xs text-tang-black/36">
                                — 白居易《池上篇》
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
