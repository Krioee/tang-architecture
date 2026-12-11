import { motion, AnimatePresence } from "framer-motion";
import { X, Heart, ExternalLink, Award, Trophy, Scroll, Lightbulb } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import { useFavorites } from "@/contexts/FavoritesContext";
import type { Achievement } from "@/contexts/FavoritesContext";
import { buildingsData } from "@/data/buildings";
import AchievementDetailModal from "./AchievementDetailModal";
import BookmarkCollectionPanel from "./BookmarkCollectionPanel";
import VisualIcon from "@/components/common/VisualIcon";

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
    // 华清宫景观
    feishuangdian: feishuangdianImage,
    changshengdian: changshengdianImage,
    jiulongqiao: jiulongqiaoImage,
    // 兴庆宫景观
    xingqinggonglongchi: xingqinggonglongchiImage,
};

interface FavoritesDrawerProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

/**
 * 收藏抽屉组件
 * 侧边滑出面板，展示和管理用户的收藏列表
 */
export default function FavoritesDrawer({ open, onOpenChange }: FavoritesDrawerProps) {
    const { favorites, toggleFavorite, clearFavorites, achievements, resetAchievements } = useFavorites();


    const unlockedCount = achievements.filter(a => a.unlocked).length;
    const totalCount = achievements.length;


    const [selectedAchievement, setSelectedAchievement] = useState<Achievement | null>(null);


    const [showBookmarks, setShowBookmarks] = useState(false);

    // 获取收藏的建筑数据；过滤掉 localStorage 中已失效的陈旧 id，防止渲染时读到 undefined 而崩溃
    const favoritedBuildings = favorites
        .map(id => ({
            id,
            building: buildingsData[id],
            image: imageMap[id],
        }))
        .filter(item => Boolean(item.building));

    return (
        <>
            <AnimatePresence>
                {open && (
                    <>
                        {/* 背景遮罩 */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[250]"
                            onClick={() => onOpenChange(false)}
                        />

                        {/* 抽屉面板 */}
                        <motion.div
                            initial={{ x: "100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "100%" }}
                            transition={{ type: "spring", damping: 25, stiffness: 300 }}
                            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-tang-white shadow-2xl z-[260] overflow-hidden flex flex-col"
                        >
                            {/* 标题栏 */}
                            <div className="flex items-center justify-between p-6 border-b border-tang-ochre/20">
                                <div className="flex items-center gap-2">
                                    <Heart className="w-6 h-6 text-tang-red fill-current" />
                                    <h2 className="text-xl font-serif text-tang-red">
                                        我的收藏
                                    </h2>
                                    <span className="text-sm text-tang-black/50">
                                        ({favorites.length})
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => onOpenChange(false)}
                                        className="p-2 hover:bg-tang-ochre/10 rounded-full transition-colors"
                                        aria-label="关闭"
                                    >
                                        <X className="w-5 h-5 text-tang-black/70" />
                                    </button>
                                </div>
                            </div>

                            
                            <div className="px-6 py-4 bg-gradient-to-r from-tang-ochre/10 to-tang-ochre/5 border-b border-tang-ochre/20">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-center gap-2">
                                        <Trophy className="w-5 h-5 text-tang-ochre" />
                                        <h3 className="font-serif text-tang-ochre">收藏成就</h3>
                                    </div>
                                    <span className="text-xs text-tang-black/60">
                                        {unlockedCount}/{totalCount} 已解锁
                                    </span>
                                </div>
                                <div className="grid grid-cols-4 gap-2">
                                    {achievements.map((achievement) => (
                                        <motion.div
                                            key={achievement.id}
                                            whileHover={{ scale: achievement.unlocked ? 1.05 : 1.02 }}
                                            whileTap={{ scale: 0.95 }}
                                            onClick={() => setSelectedAchievement(achievement)}
                                            className={`relative aspect-square rounded-lg flex items-center justify-center text-2xl transition-all duration-300 cursor-pointer ${achievement.unlocked
                                                ? 'bg-gradient-to-br from-yellow-100 to-yellow-200 border-2 border-tang-ochre shadow-md hover:shadow-lg'
                                                : 'bg-tang-black/5 border border-tang-black/10 opacity-50 grayscale hover:opacity-70'
                                                }`}
                                            title={achievement.unlocked ? achievement.title : '点击查看'}
                                        >
                                            <VisualIcon iconKey={achievement.iconKey} className="h-7 w-7 text-tang-ochre" />
                                            {achievement.unlocked && (
                                                <motion.div
                                                    initial={{ scale: 0 }}
                                                    animate={{ scale: 1 }}
                                                    className="absolute -top-1 -right-1 w-4 h-4 bg-tang-green rounded-full flex items-center justify-center"
                                                >
                                                    <Award className="w-2.5 h-2.5 text-white" />
                                                </motion.div>
                                            )}
                                        </motion.div>
                                    ))}
                                </div>
                                {/* 显示第一个未解锁成就的提示 */}
                                {achievements.some(a => !a.unlocked) && (
                                    <p className="mt-2 flex items-center justify-center gap-1 text-xs text-tang-black/50">
                                        <Lightbulb className="h-3.5 w-3.5" />
                                        <span>{achievements.find(a => !a.unlocked)?.title}</span>
                                    </p>
                                )}
                            </div>

                            {/* 内容区 */}
                            <div className="flex-1 overflow-y-auto p-6">
                                {favorites.length === 0 ? (
                                    /* 空状态 */
                                    <div className="flex flex-col items-center justify-center h-full text-center py-12">
                                        <motion.div
                                            initial={{ scale: 0.8, opacity: 0 }}
                                            animate={{ scale: 1, opacity: 1 }}
                                            transition={{ delay: 0.2 }}
                                        >
                                            <Heart className="w-20 h-20 text-tang-ochre/30 mx-auto mb-4" />
                                            <p className="text-lg font-serif text-tang-black/50 mb-2">
                                                暂无收藏
                                            </p>
                                            <p className="text-sm text-tang-black/40">
                                                点击卡片左上角的心形按钮添加收藏
                                            </p>
                                        </motion.div>
                                    </div>
                                ) : (
                                    /* 收藏列表 */
                                    <div className="space-y-4">
                                        {favoritedBuildings.map((item, index) => (
                                            <motion.div
                                                key={item.id}
                                                initial={{ opacity: 0, x: 20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: index * 0.05 }}
                                                className="group flex gap-3 p-3 bg-tang-white border border-tang-ochre/20 rounded-lg hover:border-tang-ochre transition-all duration-200 hover:shadow-md"
                                            >
                                                {/* 图片 */}
                                                <img
                                                    src={item.image}
                                                    alt={item.building.title}
                                                    className="w-20 h-20 object-cover rounded flex-shrink-0"
                                                />

                                                {/* 信息 */}
                                                <div className="flex-1 min-w-0">
                                                    <h4 className="font-serif text-tang-red mb-1 truncate">
                                                        {item.building.title}
                                                    </h4>
                                                    <p className="text-xs text-tang-black/60 mb-2">
                                                        {item.building.period}
                                                    </p>
                                                    <div className="flex items-center gap-3">
                                                        <Link
                                                            to={`/palace/${item.id}`}
                                                            onClick={() => onOpenChange(false)}
                                                            className="text-xs text-tang-blue hover:text-tang-red flex items-center gap-1 transition-colors"
                                                        >
                                                            <ExternalLink className="w-3 h-3" />
                                                            查看详情
                                                        </Link>
                                                        <button
                                                            onClick={() => toggleFavorite(item.id)}
                                                            className="text-xs text-red-500 hover:text-red-700 transition-colors"
                                                        >
                                                            取消收藏
                                                        </button>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* 底部操作区 */}
                            {favorites.length > 0 && (
                                <div className="p-6 border-t border-tang-ochre/20 bg-tang-white/50 space-y-2">
                                    <button
                                        onClick={() => {
                                            if (confirm('确定要清空所有收藏吗？')) {
                                                clearFavorites();
                                            }
                                        }}
                                        className="w-full py-2 text-sm text-tang-black/60 hover:text-red-500 transition-colors border border-tang-ochre/30 rounded-lg hover:border-red-500"
                                    >
                                        清空所有收藏
                                    </button>
                                    
                                    <button
                                        onClick={() => {
                                            if (confirm('确定要重置所有成就吗？')) {
                                                resetAchievements();
                                            }
                                        }}
                                        className="w-full py-2 text-xs text-tang-black/40 hover:text-tang-ochre transition-colors"
                                    >
                                        重置成就进度
                                    </button>
                                </div>
                            )}
                        </motion.div>

                        
                        <BookmarkCollectionPanel
                            open={showBookmarks}
                            onOpenChange={setShowBookmarks}
                        />
                    </>
                )}
            </AnimatePresence>

            
            <AchievementDetailModal
                achievement={selectedAchievement}
                onClose={() => setSelectedAchievement(null)}
            />
        </>
    );
}
