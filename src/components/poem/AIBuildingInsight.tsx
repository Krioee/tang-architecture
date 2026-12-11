import { motion } from "framer-motion";
import { useState, useEffect, useMemo } from "react";
import { Home, Ruler, Layers, MessageCircle } from "lucide-react";

// 导入建筑图片
import maoyanImage from '@/assets/茅檐.webp';
import lifangImage from '@/assets/里坊庭院.webp';
import sumuImage from '@/assets/素木夯土.webp';
import fangshiImage from '@/assets/坊市制度.webp';
import { getCurrentTopicKey } from '@/lib/demoStorage';

interface BuildingInsight {
    poem: string;
    poemTitle: string;
    architecturalElement: string;
    analysis: string;
    technicalDetails: string[];
    icon: 'home' | 'ruler' | 'layers';
    image?: string;  // 添加图片字段
}

export default function AIBuildingInsight() {
    const [currentInsight, setCurrentInsight] = useState<BuildingInsight | null>(null);
    const [loading, setLoading] = useState(false);
    const [activeTopic, setActiveTopic] = useState<string>('茅檐构造');
    const [hasTriggeredFirstBubble, setHasTriggeredFirstBubble] = useState(false);

    // 建筑细节全部参考《中国古代建筑史·隋唐五代卷》、唐《营缮令》、长安里坊考古发掘报告
    const insights = useMemo<Record<string, BuildingInsight>>(() => ({
        '茅檐构造': {
            poem: "茅屋四五间，一马二仆夫。",
            poemTitle: "《常乐里闲居偶题十六韵》",
            architecturalElement: "茅檐构造",
            analysis: '这句诗出自白居易32岁任秘书省校书郎时的作品，记录了他在长安常乐里租住的青年居所。诗中"茅屋"反映了中唐低层官吏与平民建筑最常见的茅茨坡屋顶构造，相比官式建筑的琉璃瓦顶，这种做法就地取材、成本低廉，也契合白居易早期淡泊自守的人生取向。',
            technicalDetails: [
                "唐代民间茅茨屋顶坡度多为30-45度，兼顾排水效率与防风性能，符合民间营造惯例",
                "茅草采用层叠铺法，成品厚度约15-25cm，需每年补葺、3-5年整体更换，维护成本低",
                "据唐《营缮令》，庶民与低层官吏屋舍仅禁止使用重栱、藻井及五色彩画，无瓦顶禁令，茅茨为民间低成本主流选择",
                "茅檐出挑多为50-70cm，可有效遮挡雨水，保护夯土墙体不受雨水侵蚀"
            ],
            icon: 'home',
            image: maoyanImage
        },
        '里坊庭院': {
            poem: "已觉庭宇内，稍稍有余清。",
            poemTitle: "《新栽竹》",
            architecturalElement: "里坊庭院布局",
            analysis: '此联出自白居易34岁任盩厔县尉时的《新栽竹》，展现唐代里坊制下民居合院的空间特质。"庭宇"对应合院内部核心庭院，是采光、通风与日常活动的中心；"有余清"传达出院落虽质朴却清雅的文人居住感受，体现了唐代民居"外闭内敞"的空间格局。',
            technicalDetails: [
                "唐代长安实行严格里坊制，全城划分为108坊，坊四周筑夯土坊墙，设坊门按时启闭，夜间实行宵禁",
                "普通官员与庶民的民居多采用单进合院布局，由门屋、正房、东西厢房围合而成，功能分区清晰",
                "正房固定坐北朝南，为主要起居空间，厢房多用作卧室、厨灶，庭院为日常活动、绿化种植的核心区域",
                "据长安里坊考古发掘，普通民居院落面积多在200-500平方米，庭院占地面积占比约30%-40%"
            ],
            icon: 'ruler',
            image: lifangImage
        },
        '素木夯土': {
            poem: "木斫而已，不加丹；墙圬而已，不加白。",
            poemTitle: "《庐山草堂记》",
            architecturalElement: "素木夯土工艺",
            analysis: '此句出自白居易46岁贬谪江州时所作的《庐山草堂记》，是唐代文人"尚素"营造审美的经典表述。木构件仅作基础砍削、不施朱漆彩画，墙体仅夯土抹平、不加粉饰——既贴合贬谪期间的经济现实，也体现了白居易"返璞归真"的精神追求，对后世文人园林影响深远。',
            technicalDetails: [
                "唐代民间民居墙体主流采用版筑夯土工艺，墙体厚度多为40-60cm，分层夯实，每层夯土厚度约10-15cm，保温隔热性能优异",
                "民居木构件多选用本地松木、柏木、榆木等，仅做基本砍削找平，不施髹漆彩画，完全符合唐《营缮令》对低层官吏与庶民的营造规制",
                "版筑夯土工艺可就地取材，无需长途运输建材，建造成本仅为砖木结构的30%-50%，是唐代民间最普及的营造方式",
                "素木构件不做额外装饰，可大幅减少后期维护成本，是中唐民间营造的通用做法"
            ],
            icon: 'layers',
            image: sumuImage
        },
        '坊市制度': {
            poem: "百千家似围棋局，十二街如种菜畦。",
            poemTitle: "《登观音台望城》",
            architecturalElement: "坊市制度与城市空间秩序",
            analysis: '这句诗出自白居易33岁的青年时期作品，是描写唐长安坊市格局的千古名句。诗句精准还原了长安城的规划逻辑：以朱雀大街为中轴，采用棋盘式路网划分出108个里坊与东西两市，"围棋局"形容里坊的规整方正，"十二街"指代长安全城的主干御道，清晰体现了唐代城市的等级秩序、坊市分离规则与社会阶层的空间分布。',
            technicalDetails: [
                "唐长安城以朱雀大街为界，分为万年县（东）与长安县（西），全城共设108个里坊，东西两市为官方指定的集中商业区，严格实行坊市分离",
                "里坊按区位分为三级：宫城旁坊、皇城侧坊、外郭坊，越靠近宫城皇城的里坊多为权贵宅邸，地价越高；外郭偏远里坊多为中下层官吏、庶民居住",
                "唐代坊市有严格的启闭制度，坊门与市门按时开关，正午开市、日落闭市，禁止里坊内沿街开设商铺，夜间宵禁禁止无故出行",
                "据唐《户令》与考古发掘，唐代屋舍有严格的等级规制：庶民住宅多为3-5间，六品以下官员宅邸不得超过5间，严禁逾制建造"
            ],
            icon: 'ruler',
            image: fangshiImage
        }
    }), []);

    // 初始化显示第一个主题
    useEffect(() => {
        setCurrentInsight(insights['茅檐构造']);
    }, [insights]);


    useEffect(() => {
        if (hasTriggeredFirstBubble) return; // 已经触发过则不再触发

        const handleScroll = () => {
            const element = document.querySelector('[data-component="ai-building-insight"]');
            if (!element) return;

            const rect = element.getBoundingClientRect();
            const windowHeight = window.innerHeight;

            // 当组件进入视口底部区域（80%位置）时触发
            if (rect.top < windowHeight * 0.8 && rect.bottom > 0) {
                // 触发第一个主题的气泡
                const firstTopic = '茅檐构造';
                const aiMessages: Record<string, string> = {
                    '茅檐构造': '您注意到了吗？这茅檐的构造颇有讲究。唐代律法规定庶民不得使用瓦顶，只能用茅草或树皮覆盖屋顶。想知道这种构造如何防水保温吗？',
                    '里坊庭院': '长安城的里坊布局体现了严格的等级秩序。我居住的常乐坊位于城东，远离皇城，地价低廉。您对这种空间规划背后的社会意义感兴趣吗？',
                    '素木夯土': '"木斫而已，不加丹；墙塓而已，不加粉。"这种素朴的工艺背后有着深刻的文化意义。不加漆饰可节省70%以上的建造成本，也体现了文人推崇的自然审美。想深入了解吗？',
                    '坊市制度': '我居住在常乐坊，这里远离皇城，地价低廉。长安城108个里坊，越靠近皇城地价越高，宅邸面积也反映了主人的社会地位。您想了解唐代的坊市制度与阶级分布吗？'
                };

                if (aiMessages[firstTopic]) {
                    window.dispatchEvent(new CustomEvent('aiBubbleTrigger', {
                        detail: { message: aiMessages[firstTopic] }
                    }));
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
    }, [hasTriggeredFirstBubble]);

    // 监听来自其他组件的主题切换事件
    useEffect(() => {
        const handleTopicChange = (event: CustomEvent) => {
            const topic = event.detail.topic;
            if (insights[topic]) {
                setActiveTopic(topic);
                setCurrentInsight(insights[topic]);
            }
        };

        window.addEventListener('buildingTopicChange', handleTopicChange as EventListener);
        return () => {
            window.removeEventListener('buildingTopicChange', handleTopicChange as EventListener);
        };
    }, [insights]);

    const getIcon = (iconName: string) => {
        switch (iconName) {
            case 'home': return <Home className="w-6 h-6" />;
            case 'ruler': return <Ruler className="w-6 h-6" />;
            case 'layers': return <Layers className="w-6 h-6" />;
            default: return <Home className="w-6 h-6" />;
        }
    };

    // 手动切换主题
    const handleTopicClick = (topic: string) => {
        setActiveTopic(topic);
        setCurrentInsight(insights[topic]);


        const aiMessages: Record<string, string> = {
            '茅檐构造': '您注意到了吗？这茅檐的构造颇有讲究。唐代律法规定庶民不得使用瓦顶，只能用茅草或树皮覆盖屋顶。想知道这种构造如何防水保温吗？',
            '里坊庭院': '长安城的里坊布局体现了严格的等级秩序。我居住的常乐坊位于城东，远离皇城，地价低廉。您对这种空间规划背后的社会意义感兴趣吗？',
            '素木夯土': '"木斫而已，不加丹；墙塓而已，不加粉。"这种素朴的工艺背后有着深刻的文化意义。不加漆饰可节省70%以上的建造成本，也体现了文人推崇的自然审美。想深入了解吗？',
            '坊市制度': '我居住在常乐坊，这里远离皇城，地价低廉。长安城108个里坊，越靠近皇城地价越高，宅邸面积也反映了主人的社会地位。您想了解唐代的坊市制度与阶级分布吗？'
        };

        if (aiMessages[topic]) {
            window.dispatchEvent(new CustomEvent('aiBubbleTrigger', {
                detail: { message: aiMessages[topic] }
            }));
        }


        window.dispatchEvent(new CustomEvent('buildingTopicChange', {
            detail: { topic: topic }
        }));


        sessionStorage.setItem(getCurrentTopicKey('minju'), topic);
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mt-8 py-12"
            data-component="ai-building-insight"
        >
            {/* 标题区 */}
            <div className="relative mb-6">
                <div className="flex items-center gap-4">
                    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-tang-ochre/30 to-transparent" />
                    <h2 className="text-3xl font-hand text-tang-red whitespace-nowrap">
                        诗中营造志
                    </h2>
                    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-tang-ochre/30 to-transparent" />
                </div>
                <p className="text-center text-sm text-tang-black/60 mt-2 flex items-center justify-center gap-2">
                    <MessageCircle className="w-4 h-4" />
                    从白居易诗中解读唐代民居建筑技术
                </p>
            </div>

            {/* 主题选择器 */}
            <div className="mb-4 flex flex-wrap justify-center gap-2">
                {Object.keys(insights).map((topic) => (
                    <button
                        key={topic}
                        onClick={() => handleTopicClick(topic)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${activeTopic === topic
                                ? 'bg-tang-ochre text-white shadow-lg'
                                : 'bg-tang-ochre/10 text-tang-black/70 hover:bg-tang-ochre/20'
                            }`}
                    >
                        {topic}
                    </button>
                ))}
            </div>

            {/* 主要内容区 - 左右布局卡片 */}
            {currentInsight && (
                <motion.div
                    key={activeTopic}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className="bg-gradient-to-br from-tang-white/60 to-tang-ochre/5 backdrop-blur-sm border border-tang-ochre/20 rounded-xl overflow-hidden hover:shadow-lg transition-shadow"
                >
                    <div className="flex flex-col md:flex-row gap-4 p-4">
                        {/* 左侧：图片展示区域 */}
                        {currentInsight.image && (
                            <div className="relative w-full md:w-2/5 lg:w-1/3 h-56 md:h-auto md:min-h-[320px] overflow-hidden rounded-lg bg-gradient-to-br from-tang-ochre/10 to-tang-red/5">
                                <img
                                    src={currentInsight.image}
                                    alt={currentInsight.architecturalElement}
                                    className="w-full h-full object-cover object-center"
                                />
                                {/* 图片遮罩渐变 */}
                                <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-black/30 via-transparent to-transparent rounded-lg" />
                                
                                {/* 建筑元素标签 - 悬浮在图片上 */}
                                <div className="absolute top-3 left-3 px-3 py-1.5 bg-tang-red/90 backdrop-blur-sm rounded-full text-white text-sm font-serif flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 bg-white rounded-full"></span>
                                    {currentInsight.architecturalElement}
                                </div>
                            </div>
                        )}

                        {/* 右侧：诗词与解析内容 */}
                        <div className="flex-1 space-y-5">
                            {/* 诗句引用区 */}
                            <div className="pb-4 border-b border-tang-ochre/20">
                                <div className="flex items-start gap-3 mb-3">
                                    <div className="w-10 h-10 bg-tang-ochre/10 rounded-full flex items-center justify-center text-tang-ochre flex-shrink-0">
                                        {getIcon(currentInsight.icon)}
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-xs text-tang-ochre font-medium mb-1">出自 {currentInsight.poemTitle}</p>
                                        <p className="text-lg font-serif text-tang-red leading-relaxed italic">
                                            "{currentInsight.poem}"
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* 建筑元素解析 */}
                            <div>
                                <h3 className="text-lg font-serif text-tang-ochre mb-3 flex items-center gap-2">
                                    <span className="w-2 h-2 bg-tang-ochre rounded-full"></span>
                                    诗意解读
                                </h3>
                                <p className="text-base text-tang-black/80 leading-relaxed">
                                    {currentInsight.analysis}
                                </p>
                            </div>

                            {/* 技术细节 */}
                            <div className="pt-4 border-t border-tang-ochre/20">
                                <h4 className="text-sm font-serif text-tang-ochre font-medium mb-3 flex items-center gap-2">
                                    <Layers className="w-4 h-4" />
                                    营造技法详解
                                </h4>
                                <ul className="space-y-2">
                                    {currentInsight.technicalDetails.map((detail, i) => (
                                        <motion.li
                                            key={i}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: i * 0.1 }}
                                            className="text-sm text-tang-black/70 flex items-start gap-2"
                                        >
                                            <span className="text-tang-ochre mt-0.5">◆</span>
                                            <span>{detail}</span>
                                        </motion.li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                </motion.div>
            )}

        </motion.div>
    );
}
