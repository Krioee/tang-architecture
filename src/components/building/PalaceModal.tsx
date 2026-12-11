import { motion, AnimatePresence } from "framer-motion";
import { X, Calendar, MapPin, Building2 } from "lucide-react";
import { Link } from "react-router-dom";
import type { Building } from "@/data/buildings";
import ImageZoom from "@/components/ui/ImageZoom";

import hanyuandianImage from "@/assets/含元殿展示图.webp";
import xuanzhengdianImage from "@/assets/宣政殿.webp";
import zichendianImage from "@/assets/紫宸殿.webp";
import xingqinggongImage from "@/assets/兴庆宫.webp";
import feishuangdianImage from "@/assets/飞霜殿2.webp";
import changshengdianImage from "@/assets/长生殿2.webp";
import xingqinggonglongchiImage from "@/assets/兴庆宫龙池.webp";
import jiulongqiaoImage from "@/assets/九龙桥.webp";

interface PalaceModalProps {
    building: Building | null;
    onClose: () => void;
}

/**
 * 宫殿详情模态框组件
 * 点击卡片后弹出，展示宫殿详细信息
 */
export default function PalaceModal({ building, onClose }: PalaceModalProps) {
    if (!building) return null;


    const imageMap: Record<string, string> = {
        hanyuandian: hanyuandianImage,
        xuanzhengdian: xuanzhengdianImage,
        zichendian: zichendianImage,
        xingqinggong: xingqinggongImage,
        feishuangdian: feishuangdianImage,
        changshengdian: changshengdianImage,
        xingqinggonglongchi: xingqinggonglongchiImage,
        jiulongqiao: jiulongqiaoImage,
    };

    const imageUrl = imageMap[building.id];

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[200] flex items-center justify-center p-4"
                onClick={onClose}
            >
                {/* 背景遮罩 */}
                <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

                {/* 模态框内容 */}
                <motion.div
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0, y: 20 }}
                    transition={{ type: "spring", damping: 25, stiffness: 300 }}
                    className="relative bg-tang-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
                    onClick={(e) => e.stopPropagation()}
                >
                    
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 z-10 p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-tang-red hover:text-white transition-all shadow-md group"
                        aria-label="关闭"
                        title="关闭模态框"
                    >
                        <X className="w-6 h-6 group-hover:scale-110 transition-transform" />
                    </button>

                    {/* 滚动容器 */}
                    <div className="overflow-y-auto max-h-[90vh]">
                        {/* 图片区域 -  使用ImageZoom组件 */}
                        <div className="relative h-80 md:h-96 overflow-hidden">
                            
                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none z-[1]" />

                            <ImageZoom
                                src={imageUrl}
                                alt={building.title}
                                className="w-full h-full relative z-[2]"
                                zoomClassName="rounded-lg shadow-2xl"
                            />

                            {/* 标题覆盖层 */}
                            <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
                                <h2 className="text-3xl md:text-4xl font-serif text-white mb-2">
                                    {building.title}
                                </h2>
                                <div className="flex flex-wrap gap-4 text-white/90 text-sm">
                                    <div className="flex items-center gap-2">
                                        <Calendar className="w-4 h-4" />
                                        <span>{building.period}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <MapPin className="w-4 h-4" />
                                        <span>{building.location}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Building2 className="w-4 h-4" />
                                        <span>{building.type}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* 内容区域 */}
                        <div className="p-6 md:p-8 space-y-6">
                            {/* 描述文字 */}
                            <div>
                                <h3 className="text-xl font-serif text-tang-red mb-3">宫殿简介</h3>
                                <p className="text-tang-black/70 leading-relaxed whitespace-pre-line">
                                    {building.description}
                                </p>
                            </div>

                            {/* 建筑特色 */}
                            <div>
                                <h3 className="text-xl font-serif text-tang-red mb-3">建筑特色</h3>
                                <div className="flex flex-wrap gap-2">
                                    {building.features.map((feature, index) => (
                                        <span
                                            key={index}
                                            className="px-4 py-2 bg-tang-ochre/10 text-tang-ochre rounded-full text-sm border border-tang-ochre/30"
                                        >
                                            {feature}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            {/* 技术细节（如果有）*/}
                            {building.techDetails && building.techDetails.length > 0 && (
                                <div>
                                    <h3 className="text-xl font-serif text-tang-red mb-3">技术细节</h3>
                                    <div className="space-y-3">
                                        {building.techDetails.map((detail, index) => (
                                            <div
                                                key={index}
                                                className="p-4 bg-tang-ochre/5 rounded-lg border border-tang-ochre/20"
                                            >
                                                <h4 className="font-medium text-tang-black mb-1">
                                                    {detail.title}
                                                </h4>
                                                <p className="text-sm text-tang-black/60">
                                                    {detail.description}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* 操作按钮 -  移除底部关闭按钮，仅保留详情页链接 */}
                            <div className="pt-4 border-t border-tang-ochre/20">
                                <Link
                                    to={`/palace/${building.id}`}
                                    onClick={onClose}
                                    className="block w-full px-6 py-3 bg-gradient-to-r from-tang-ochre to-tang-red text-white rounded-lg text-center hover:shadow-lg hover:scale-[1.02] transition-all font-medium"
                                >
                                    查看完整详情页 →
                                </Link>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
