import { motion, AnimatePresence } from "framer-motion";
import { X, Lock, CheckCircle2, Calendar, Lightbulb } from "lucide-react";
import type { Achievement } from "@/contexts/FavoritesContext";
import VisualIcon from "@/components/common/VisualIcon";

interface AchievementDetailModalProps {
    achievement: Achievement | null;
    onClose: () => void;
}

/**
 * 成就详情模态框
 * 展示单个成就的完整信息，包括解锁状态、描述、解锁时间等
 */
export default function AchievementDetailModal({ achievement, onClose }: AchievementDetailModalProps) {
    if (!achievement) return null;

    const isUnlocked = achievement.unlocked;
    const unlockDate = achievement.unlockedAt
        ? new Date(achievement.unlockedAt).toLocaleDateString('zh-CN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        })
        : null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[280] flex items-center justify-center p-4"
                onClick={onClose}
            >
                {/* 背景遮罩 */}
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

                {/* 模态框内容 */}
                <motion.div
                    initial={{ scale: 0.8, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0, y: 10 }}
                    transition={{ type: "spring", damping: 25, stiffness: 300 }}
                    className="relative bg-tang-white rounded-xl shadow-2xl max-w-md w-full overflow-hidden"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* 关闭按钮 */}
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 z-10 p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-tang-red hover:text-white transition-all shadow-md"
                        aria-label="关闭"
                    >
                        <X className="w-5 h-5" />
                    </button>

                    {/* 顶部装饰条 */}
                    <div className={`h-2 ${isUnlocked ? 'bg-gradient-to-r from-yellow-400 via-tang-ochre to-yellow-400' : 'bg-gradient-to-r from-gray-300 via-gray-400 to-gray-300'}`} />

                    <div className="p-8">
                        {/* 成就图标区域 */}
                        <div className="flex flex-col items-center mb-6">
                            <motion.div
                                initial={{ scale: 0, rotate: -180 }}
                                animate={{ scale: 1, rotate: 0 }}
                                transition={{ type: "spring", delay: 0.1, damping: 15 }}
                                className={`relative w-28 h-28 rounded-full flex items-center justify-center text-6xl mb-4 ${isUnlocked
                                        ? 'bg-gradient-to-br from-yellow-100 via-yellow-200 to-orange-200 border-4 border-tang-ochre shadow-lg'
                                        : 'bg-gradient-to-br from-gray-100 via-gray-200 to-gray-300 border-4 border-gray-400 shadow-inner'
                                    }`}
                            >
                                <VisualIcon iconKey={achievement.iconKey} className={`h-14 w-14 ${isUnlocked ? 'text-tang-ochre' : 'text-gray-500'}`} />

                                {/* 状态标记 */}
                                <div className="absolute -bottom-2 -right-2">
                                    {isUnlocked ? (
                                        <motion.div
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            transition={{ delay: 0.3, type: "spring" }}
                                            className="bg-tang-green rounded-full p-1.5 shadow-md"
                                        >
                                            <CheckCircle2 className="w-5 h-5 text-white" />
                                        </motion.div>
                                    ) : (
                                        <motion.div
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            transition={{ delay: 0.3, type: "spring" }}
                                            className="bg-gray-500 rounded-full p-1.5 shadow-md"
                                        >
                                            <Lock className="w-5 h-5 text-white" />
                                        </motion.div>
                                    )}
                                </div>
                            </motion.div>

                            {/* 成就名称 */}
                            <motion.h2
                                initial={{ y: 10, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.2 }}
                                className={`text-2xl font-serif font-bold ${isUnlocked ? 'text-tang-ochre' : 'text-gray-500'}`}
                            >
                                {achievement.title}
                            </motion.h2>

                            {/* 状态标签 */}
                            <motion.div
                                initial={{ y: 10, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.25 }}
                                className={`mt-2 px-4 py-1 rounded-full text-sm font-medium ${isUnlocked
                                        ? 'bg-tang-green/10 text-tang-green border border-tang-green/30'
                                        : 'bg-gray-200 text-gray-600 border border-gray-300'
                                    }`}
                            >
                                <span className="inline-flex items-center gap-1.5">
                                    {isUnlocked ? <CheckCircle2 className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                                    {isUnlocked ? '已解锁' : '未解锁'}
                                </span>
                            </motion.div>
                        </div>

                        {/* 分隔线 */}
                        <div className="border-t border-tang-ochre/20 my-6" />

                        {/* 成就描述 */}
                        <motion.div
                            initial={{ y: 10, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.3 }}
                            className="mb-6"
                        >
                            <h3 className="text-sm font-medium text-tang-black/60 mb-2">成就描述</h3>
                            <p className={`text-base leading-relaxed ${isUnlocked ? 'text-tang-black/80' : 'text-gray-500'}`}>
                                {achievement.description}
                            </p>
                        </motion.div>

                        {/* 解锁时间（仅已解锁显示）*/}
                        {isUnlocked && unlockDate && (
                            <motion.div
                                initial={{ y: 10, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.35 }}
                                className="mb-6 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg border border-tang-ochre/20"
                            >
                                <div className="flex items-center gap-2 text-sm text-tang-black/70">
                                    <Calendar className="w-4 h-4 text-tang-ochre" />
                                    <span className="font-medium">解锁时间</span>
                                </div>
                                <p className="text-sm text-tang-black/60 mt-1 ml-6">
                                    {unlockDate}
                                </p>
                            </motion.div>
                        )}

                        {/* 未解锁提示 */}
                        {!isUnlocked && (
                            <motion.div
                                initial={{ y: 10, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.35 }}
                                className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200"
                            >
                                <p className="flex items-center justify-center gap-2 text-sm text-gray-600">
                                    <Lightbulb className="h-4 w-4" />
                                    <span>继续收藏建筑来解锁此成就！</span>
                                </p>
                            </motion.div>
                        )}

                        {/* 关闭按钮 */}
                        <motion.button
                            initial={{ y: 10, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.4 }}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={onClose}
                            className={`w-full py-3 rounded-lg font-medium transition-all duration-200 ${isUnlocked
                                    ? 'bg-gradient-to-r from-tang-ochre to-tang-red text-white shadow-md hover:shadow-lg'
                                    : 'bg-gray-300 text-gray-700 hover:bg-gray-400'
                                }`}
                        >
                            {isUnlocked ? '太棒了！' : '继续努力'}
                        </motion.button>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
