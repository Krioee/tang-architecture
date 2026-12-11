import { motion } from "framer-motion";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Calendar, MapPin, Building2, Ruler, Layers, Palette, BookOpen, Quote, Lightbulb } from "lucide-react";
import { useEffect } from "react";
import PixelDirectoryStrip from "@/components/common/PixelDirectoryStrip";
import { buildingsData } from "@/data/buildings";
import { changLePoems, Poem } from "@/data/poems";
import NotFound from "@/pages/NotFound";
import ImageZoom from "@/components/ui/ImageZoom";
import hanyuandianImage from "@/assets/含元殿展示图.webp";
import xuanzhengdianImage from "@/assets/宣政殿.webp";
import zichendianImage from "@/assets/紫宸殿.webp";
import xingqinggongImage from "@/assets/兴庆宫.webp";
import feishuangdianImage from "@/assets/飞霜殿2.webp";
import changshengdianImage from "@/assets/长生殿2.webp";
import xingqinggonglongchiImage from "@/assets/兴庆宫龙池.webp";
import jiulongqiaoImage from "@/assets/九龙桥.webp";
import minjuImage from "@/assets/常乐坊展示图.webp";
import guanshiImage from "@/assets/官式建筑展示图.webp";
import zhaidiImage from "@/assets/新昌坊展示图.webp";
import yuanlinImage from "@/assets/履道里展示图.webp";

// 宫殿图片映射 - 使用导入的图片资源
const palaceImages: Record<string, string> = {
    hanyuandian: hanyuandianImage,
    xuanzhengdian: xuanzhengdianImage,
    zichendian: zichendianImage,
    xingqinggong: xingqinggongImage,
    feishuangdian: feishuangdianImage,
    changshengdian: changshengdianImage,
    xingqinggonglongchi: xingqinggonglongchiImage,
    jiulongqiao: jiulongqiaoImage,
    // 四大建筑主题页（从收藏夹"查看详情"等入口可达）
    minju: minjuImage,
    guanshi: guanshiImage,
    zhaidi: zhaidiImage,
    yuanlin: yuanlinImage,
};

export default function PalaceDetail() {
    const { palaceId } = useParams<{ palaceId: string }>();
    const navigate = useNavigate();

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [palaceId]);

    // 查找对应的宫殿数据
    const building = Object.values(buildingsData).find(b => b.id === palaceId);

    if (!building) {
        return <NotFound />;
    }

    const imageUrl = palaceImages[building.id] || "/assets/placeholder.svg";

    // 根据建筑ID获取相关诗歌（每个建筑显示不同的诗歌）
    const getRelatedPoems = (buildingId: string): Poem[] => {
        // 如果是常乐坊，返回专属诗歌
        if (buildingId === 'minju') {
            return changLePoems;
        }
        
        // 其他建筑：根据建筑ID选择2首不同的诗歌
        // 使用简单的哈希算法确保每个建筑得到不同的索引
        const hash = buildingId.split('').reduce((acc, char) => {
            return ((acc << 5) - acc) + char.charCodeAt(0);
        }, 0);
        
        const absHash = Math.abs(hash);
        const poemCount = changLePoems.length;
        
        // 选择第一首诗歌的索引
        const index1 = absHash % poemCount;
        // 选择第二首诗歌的索引（与第一首不同）
        const index2 = (index1 + 1 + (absHash % (poemCount - 1))) % poemCount;
        
        // 确保两个索引不同且有效
        const selectedIndices = [index1, index2].sort((a, b) => a - b);
        
        return selectedIndices.map(index => changLePoems[index]);
    };

    const relatedPoems = getRelatedPoems(building.id);

    return (
        <div className="min-h-screen bg-gradient-to-b from-tang-white to-tang-ochre/5">
            <PixelDirectoryStrip />

            
            <section className="relative h-[70vh] md:h-[80vh] overflow-hidden">
                {/* 背景图 */}
                <motion.div
                    initial={{ scale: 1.1 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 1.2, ease: "easeOut" }}
                    className="absolute inset-0"
                >
                    <ImageZoom
                        src={imageUrl}
                        alt={building.title}
                        className="w-full h-full"
                        zoomClassName="rounded-lg shadow-2xl"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent pointer-events-none" />
                </motion.div>

                {/* 返回按钮（悬浮） */}
                <motion.button
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    onClick={() => navigate(-1)}
                    className="absolute top-6 left-4 md:left-8 z-10 flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-white hover:bg-white/20 transition-all"
                >
                    <ArrowLeft className="w-5 h-5" />
                    <span className="text-sm font-medium">返回</span>
                </motion.button>

                {/* 标题内容（底部） */}
                <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.3 }}
                        className="max-w-6xl mx-auto"
                    >
                        <h1 className="text-5xl md:text-7xl font-serif text-white mb-4 drop-shadow-lg">
                            {building.title}
                        </h1>
                        <div className="flex flex-wrap gap-4 md:gap-6 text-white/90">
                            <div className="flex items-center gap-2">
                                <Calendar className="w-5 h-5" />
                                <span className="text-sm md:text-base">{building.period}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <MapPin className="w-5 h-5" />
                                <span className="text-sm md:text-base">{building.location}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Building2 className="w-5 h-5" />
                                <span className="text-sm md:text-base">{building.type}</span>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            
            <main className="max-w-6xl mx-auto px-4 md:px-8 py-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* 左侧主内容 (8列) */}
                    <div className="lg:col-span-8 space-y-10">

                        {/* 宫殿简介 */}
                        <motion.section
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: "-100px" }}
                            transition={{ duration: 0.6 }}
                            className="prose prose-lg max-w-none"
                        >
                            <h2 className="text-3xl font-serif text-tang-red mb-4 flex items-center gap-3">
                                <BookOpen className="w-7 h-7" />
                                宫殿概述
                            </h2>
                            <p className="text-tang-black/80 leading-loose text-lg whitespace-pre-line">
                                {building.description}
                            </p>
                        </motion.section>

                        {/* 建筑特色（卡片网格） */}
                        <motion.section
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: "-100px" }}
                            transition={{ duration: 0.6, delay: 0.1 }}
                        >
                            <h2 className="text-3xl font-serif text-tang-red mb-6 flex items-center gap-3">
                                <Palette className="w-7 h-7" />
                                建筑特色
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {building.features.map((feature, index) => (
                                    <motion.div
                                        key={index}
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        whileInView={{ opacity: 1, scale: 1 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: index * 0.1 }}
                                        className="group p-5 bg-white rounded-lg border-2 border-tang-ochre/20 hover:border-tang-ochre hover:shadow-lg transition-all"
                                    >
                                        <div className="flex items-start gap-3">
                                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-tang-red to-tang-ochre flex items-center justify-center flex-shrink-0 text-white font-bold text-sm">
                                                {index + 1}
                                            </div>
                                            <p className="text-tang-black/80 group-hover:text-tang-red transition-colors">
                                                {feature}
                                            </p>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.section>

                        {/* 技术细节（手风琴式） */}
                        {building.techDetails && building.techDetails.length > 0 && (
                            <motion.section
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: "-100px" }}
                                transition={{ duration: 0.6, delay: 0.2 }}
                            >
                                <h2 className="text-3xl font-serif text-tang-red mb-6 flex items-center gap-3">
                                    <Layers className="w-7 h-7" />
                                    营造技艺
                                </h2>
                                <div className="space-y-4">
                                    {building.techDetails.map((detail, index) => (
                                        <motion.div
                                            key={index}
                                            initial={{ opacity: 0, x: -20 }}
                                            whileInView={{ opacity: 1, x: 0 }}
                                            viewport={{ once: true }}
                                            transition={{ delay: index * 0.1 }}
                                            className="bg-white rounded-lg border-l-4 border-tang-ochre p-6 shadow-sm hover:shadow-md transition-shadow"
                                        >
                                            <h3 className="text-xl font-serif text-tang-ochre mb-3">
                                                {detail.title}
                                            </h3>
                                            <p className="text-tang-black/70 leading-relaxed">
                                                {detail.description}
                                            </p>
                                        </motion.div>
                                    ))}
                                </div>
                            </motion.section>
                        )}

                        <motion.section
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: "-100px" }}
                            transition={{ duration: 0.6, delay: 0.3 }}
                            className="bg-gradient-to-br from-tang-red/5 to-tang-ochre/5 rounded-xl p-8 border-2 border-tang-red/20"
                        >
                            <h2 className="text-3xl font-serif text-tang-red mb-6 flex items-center gap-3">
                                <Quote className="w-7 h-7" />
                                相关诗文
                            </h2>
                            <div className="space-y-6">
                                {relatedPoems.slice(0, 2).map((poem, index) => (
                                    <motion.div
                                        key={poem.id}
                                        initial={{ opacity: 0 }}
                                        whileInView={{ opacity: 1 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: index * 0.15 }}
                                        className="bg-white/60 backdrop-blur-sm rounded-lg p-6 border border-tang-ochre/20"
                                    >
                                        <h3 className="text-lg font-serif text-tang-ochre mb-2">
                                            {poem.title}
                                        </h3>
                                        <p className="text-xs text-tang-black/50 mb-3">
                                            {poem.dynasty} · {poem.author}
                                        </p>
                                        <div className="space-y-1">
                                            {poem.content.map((line, lineIdx) => (
                                                <p key={lineIdx} className="text-tang-black/80 font-serif">
                                                    {line}
                                                </p>
                                            ))}
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                            <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-tang-black/50">
                                <Lightbulb className="h-3.5 w-3.5" />
                                <span>更多诗词请前往“诗居常乐”模块探索</span>
                            </p>
                        </motion.section>
                    </div>

                    
                    <aside className="lg:col-span-4">
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: 0.2 }}
                            className="sticky top-6 space-y-6"
                        >
                            {/* 关键信息卡 */}
                            <div className="bg-white rounded-xl shadow-lg border-2 border-tang-ochre/20 overflow-hidden">
                                <div className="bg-gradient-to-r from-tang-red to-tang-ochre p-4">
                                    <h3 className="text-white font-serif text-xl text-center">
                                        建筑档案
                                    </h3>
                                </div>

                                <div className="p-6 space-y-5">
                                    <InfoItem
                                        icon={<Calendar className="w-5 h-5" />}
                                        label="建造年代"
                                        value={building.period}
                                    />
                                    <InfoItem
                                        icon={<MapPin className="w-5 h-5" />}
                                        label="地理位置"
                                        value={building.location}
                                    />
                                    <InfoItem
                                        icon={<Building2 className="w-5 h-5" />}
                                        label="建筑类型"
                                        value={building.type}
                                    />
                                    <InfoItem
                                        icon={<Ruler className="w-5 h-5" />}
                                        label="建筑面积"
                                        value={building.area}
                                    />

                                    <div className="pt-4 border-t border-tang-ochre/20">
                                        <p className="text-xs text-tang-black/50 uppercase tracking-wide mb-2">建筑等级</p>
                                        <span className="inline-block px-4 py-2 bg-gradient-to-r from-tang-red/10 to-tang-ochre/10 text-tang-red rounded-lg text-sm font-bold border border-tang-red/30">
                                            {building.level}
                                        </span>
                                    </div>

                                    <div className="pt-2">
                                        <p className="text-xs text-tang-black/50 uppercase tracking-wide mb-2">结构形式</p>
                                        <p className="text-sm text-tang-black/80 font-medium">{building.structure}</p>
                                    </div>

                                    <div className="pt-2">
                                        <p className="text-xs text-tang-black/50 uppercase tracking-wide mb-2">主要材料</p>
                                        <p className="text-sm text-tang-black/80">{building.materials}</p>
                                    </div>
                                </div>
                            </div>

                            {/* 探索提示 */}
                            <div className="bg-gradient-to-br from-tang-ochre/10 to-tang-red/5 rounded-xl p-6 border border-tang-ochre/30">
                                <h4 className="font-serif text-tang-ochre mb-3 flex items-center gap-2">
                                    <Lightbulb className="h-5 w-5" />
                                    <span>探索建议</span>
                                </h4>
                                <p className="text-sm text-tang-black/70 leading-relaxed">
                                    这座宫殿见证了唐代的重要历史时刻。您可以返回宫殿列表，对比其他宫殿的建筑风格和技术特点，感受大唐建筑的博大精深。
                                </p>
                            </div>
                        </motion.div>
                    </aside>
                </div>
            </main>
        </div>
    );
}

// 信息项组件（复用）
function InfoItem({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
    return (
        <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-tang-ochre/10 flex items-center justify-center text-tang-ochre flex-shrink-0">
                {icon}
            </div>
            <div className="flex-1">
                <p className="text-xs text-tang-black/50 uppercase tracking-wide mb-1">{label}</p>
                <p className="text-sm text-tang-black/80 font-medium">{value}</p>
            </div>
        </div>
    );
}
