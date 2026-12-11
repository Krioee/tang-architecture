import { useState, useRef, useEffect, useCallback } from "react";
import { useFavorites } from "@/contexts/FavoritesContext";
import { Heart, MapPin } from "lucide-react";
import { buildingsData } from "@/data/buildings";
import PalaceModal from "../building/PalaceModal";

// 导入所有建筑图片

import hanyuandianImage from "@/assets/含元殿展示图.webp";
import xuanzhengdianImage from "@/assets/宣政殿.webp";
import zichendianImage from "@/assets/紫宸殿.webp";
import xingqinggongImage from "@/assets/兴庆宫.webp";
import feishuangdianImage from "@/assets/飞霜殿2.webp";
import changshengdianImage from "@/assets/长生殿2.webp";
import xingqinggonglongchiImage from "@/assets/兴庆宫龙池.webp";
import jiulongqiaoImage from "@/assets/九龙桥.webp";

const imageMap: Record<string, string> = {
    // 宫殿图片映射
    hanyuandian: hanyuandianImage,
    xuanzhengdian: xuanzhengdianImage,
    zichendian: zichendianImage,
    xingqinggong: xingqinggongImage,

    feishuangdian: feishuangdianImage,
    changshengdian: changshengdianImage,

    xingqinggonglongchi: xingqinggonglongchiImage,
    jiulongqiao: jiulongqiaoImage,
};

interface SimpleCardProps {
    building: typeof buildingsData.minju;
    onClick: () => void;
}

/**
 * 简单卡片组件 - 标准网格布局
 */
function SimpleCard({ building, onClick }: SimpleCardProps) {
    const { isFavorited, toggleFavorite } = useFavorites();
    const favorited = isFavorited(building.id);
    const image = imageMap[building.id];

    return (
        <div
            onClick={onClick}
            onMouseEnter={() => {

                const aiMessages: Record<string, string> = {
                    'hanyuandian': '含元殿是大明宫的正殿，地势高敞，视野开阔。每逢重大典礼，皇帝在此接受朝贺。其斗拱结构堪称唐代建筑之典范。',
                    'xuanzhengdian': '宣政殿是皇帝处理政务之所，庄严肃穆。我在这里曾多次进谏，见证了多少国家大事。您想知道这座殿堂的建筑规制吗？',
                    'zichendian': '紫宸殿是内朝正殿，皇帝日常办公之处。这里相对私密，常用于召见重臣，商议机密要事。',
                    'xingqinggong': '兴庆宫是玄宗皇帝常居之地，园林秀美，殿宇华丽。我曾在此参加宴会，见识了皇家园林的精妙布局。您对园林建筑感兴趣吗？',
                    'feishuangdian': '飞霜殿是华清宫的温泉寝宫，冬季温暖如春。玄宗与贵妃常在此沐浴温泉，度过寒冬。殿内引温泉水入室，设计精妙。',
                    'changshengdian': '长生殿是七夕盟誓之地，“七月七日长生殿，夜半无人私语时”。这里是爱情与誓言的见证，承载着千古传颂的浪漫故事。',
                    'xingqinggonglongchi': '兴庆宫龙池是唐代最大的皇家园林湖泊，湖面开阔，景色秀丽。李白曾在此奉诏作《清平调》，留下“云想衣裳花想容”的千古名句。',
                    'jiulongqiao': '九龙桥横跨华清宫温泉之上，九孔石拱设计独特，雕刻精美绝伦。从桥上可俯瞰整个华清池美景，是观赏温泉胜景的最佳位置。'
                };

                if (aiMessages[building.id]) {
                    window.dispatchEvent(new CustomEvent('aiBubbleTrigger', {
                        detail: { message: aiMessages[building.id] }
                    }));
                }
            }}
            className="block group cursor-pointer"
        >
            <div className="bg-tang-white/60 backdrop-blur-sm border-2 border-tang-ochre/30 rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 h-full flex flex-col">
                {/* 图片区域 */}
                <div className="relative h-56 overflow-hidden">
                    <img
                        src={image}
                        alt={building.title}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                    {/* 时期标签 */}
                    <span className="absolute top-3 right-3 px-3 py-1 bg-tang-red text-white text-sm font-serif rounded-full">
                        {building.period ? building.period.split(" ")[0] : '唐代'}
                    </span>

                    {/* 收藏按钮 */}
                    <button
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            e.nativeEvent.stopImmediatePropagation();
                            toggleFavorite(building.id);
                        }}
                        onMouseDown={(e) => {
                            e.stopPropagation();
                        }}
                        className="absolute top-3 left-3 p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-tang-ochre transition-all duration-200 shadow-md z-20"
                        aria-label={favorited ? "取消收藏" : "加入收藏"}
                        type="button"
                    >
                        <Heart
                            className={`w-5 h-5 transition-colors ${favorited ? "text-red-500 fill-current" : "text-gray-400"
                                }`}
                        />
                    </button>

                    {/* 标题覆盖层 */}
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                        <h3 className="text-xl font-serif text-white mb-1">{building.title}</h3>
                        <p className="text-sm text-white/80">{building.location}</p>
                    </div>
                </div>

                {/* 内容区域 */}
                <div className="p-4 flex-1">
                    <h3 className="text-lg font-serif text-tang-red mb-2 group-hover:text-tang-ochre transition-colors">
                        {building.title}
                    </h3>
                    <p className="mb-2 flex items-center gap-1.5 text-xs text-tang-black/50">
                        <MapPin className="h-3.5 w-3.5" />
                        <span>{building.location}</span>
                    </p>
                    <p className="text-sm font-sans text-tang-black/70 leading-relaxed line-clamp-2 mb-3">
                        {building.description}
                    </p>

                    {/* 特征标签 */}
                    <div className="flex flex-wrap gap-2">
                        {building.features && building.features.slice(0, 2).map((feature, i) => (
                            <span
                                key={i}
                                className="px-2 py-1 bg-tang-ochre/10 text-tang-ochre text-xs rounded-full"
                            >
                                {feature ? feature.split(",")[0] : feature}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

/**
 * 建筑画廊组件 - 水平滚动轮播布局
 * 特性：水平排列 + 悬停右侧自动左滑 + 模态框详情
 */
export default function StackedCardGallery() {

    const [selectedBuilding, setSelectedBuilding] = useState<typeof buildingsData.minju | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [scrollDirection, setScrollDirection] = useState<'left' | 'right' | null>(null); // 滚动方向

    // 准备画廊数据 - 8个宫殿展示
    const allBuildings = [
        buildingsData.hanyuandian,          // 含元殿
        buildingsData.xuanzhengdian,        // 宣政殿
        buildingsData.zichendian,           // 紫宸殿
        buildingsData.xingqinggong,         // 兴庆宫
        buildingsData.feishuangdian,        // 飞霜殿
        buildingsData.changshengdian,       // 长生殿
        buildingsData.xingqinggonglongchi,
        buildingsData.jiulongqiao,
    ].filter((building): building is NonNullable<typeof building> => building != null);

    // 自动滚动逻辑 - 支持双向滚动
    useEffect(() => {
        const container = containerRef.current;
        if (!container || !scrollDirection) return;

        let animationId: number;
        const scrollSpeed = 2; // 滚动速度（像素/帧）

        const autoScroll = () => {
            if (scrollDirection === 'right') {
                // 向右滚动：scrollLeft增加，显示右侧更多内容
                if (container.scrollLeft < container.scrollWidth - container.clientWidth) {
                    container.scrollLeft += scrollSpeed;
                    animationId = requestAnimationFrame(autoScroll);
                }
            } else if (scrollDirection === 'left') {
                // 向左滚动：scrollLeft减小，显示左侧更多内容
                if (container.scrollLeft > 0) {
                    container.scrollLeft -= scrollSpeed;
                    animationId = requestAnimationFrame(autoScroll);
                }
            }
        };

        animationId = requestAnimationFrame(autoScroll);

        return () => {
            cancelAnimationFrame(animationId);
        };
    }, [scrollDirection]);


    // 检测鼠标位置 - 双向滚动
    const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
        const container = containerRef.current;
        if (!container) return;

        const rect = container.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const containerWidth = rect.width;

        // 左侧20%区域：向左滚动，显示左侧更多内容
        if (mouseX < containerWidth * 0.2) {
            setScrollDirection('left');
        }
        // 右侧20%区域：向右滚动，显示右侧更多内容
        else if (mouseX > containerWidth * 0.8) {
            setScrollDirection('right');
        }
        // 中间60%区域：停止滚动
        else {
            setScrollDirection(null);
        }
    }, []);

    const handleMouseLeave = () => {
        setScrollDirection(null);
    };

    return (
        <div id="palace-gallery-section" className="py-14 bg-gradient-to-b from-tang-white to-tang-ochre/5">
            {/* 顶部区域：标题 */}
            <div className="px-[10px] mb-8">

                <div className="relative mb-6">
                    <div className="flex items-center gap-4">
                        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-tang-ochre/30 to-transparent" />
                        <h2 className="text-3xl font-hand text-tang-red whitespace-nowrap">
                            瞻大唐宫苑
                        </h2>
                        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-tang-ochre/30 to-transparent" />
                    </div>
                    <p className="text-center text-sm text-tang-black/60 mt-2">
                        点阅殿宇形制，悬于右侧可徐徐览之
                    </p>
                </div>


            </div>

            {/* 中部区域：水平滚动容器 */}
            <div className="relative px-[10px]">


                <div
                    ref={containerRef}
                    onMouseMove={handleMouseMove}
                    onMouseLeave={handleMouseLeave}
                    className="flex gap-6 overflow-x-auto scrollbar-hide scroll-smooth pb-4 cursor-grab active:cursor-grabbing"
                    style={{
                        scrollBehavior: scrollDirection ? 'auto' : 'smooth',
                    }}
                >
                    {allBuildings.map((building) => (
                        <div
                            key={building.id}
                            className="flex-shrink-0 w-80"
                        >
                            <SimpleCard
                                building={building}
                                onClick={() => {
                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                    setSelectedBuilding(building);
                                }}
                            />
                        </div>
                    ))}
                </div>
            </div>

            {/* 宫殿详情模态框 */}
            <PalaceModal
                building={selectedBuilding}
                onClose={() => setSelectedBuilding(null)}
            />
        </div>
    );
}
