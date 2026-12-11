import { motion, AnimatePresence } from "framer-motion";
import { Sparkles } from "lucide-react";
import type { Achievement } from "@/contexts/FavoritesContext";
import VisualIcon from "@/components/common/VisualIcon";

interface AchievementUnlockAnimationProps {
    achievement: Achievement;
    onClose: () => void;
}

/**
 * 成就解锁动画组件
 * 当用户解锁新成就时显示的全屏庆祝动画
 */
export default function AchievementUnlockAnimation({ achievement, onClose }: AchievementUnlockAnimationProps) {
    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[300] flex items-center justify-center p-4"
                onClick={onClose}
            >
                {/* 背景遮罩 */}
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

                {/* 粒子效果容器 */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    {[...Array(20)].map((_, i) => (
                        <motion.div
                            key={i}
                            initial={{
                                opacity: 0,
                                scale: 0,
                                x: "50%",
                                y: "50%",
                            }}
                            animate={{
                                opacity: [0, 1, 0],
                                scale: [0, 1.5, 0],
                                x: `${Math.random() * 100}%`,
                                y: `${Math.random() * 100}%`,
                            }}
                            transition={{
                                duration: 2,
                                delay: Math.random() * 0.5,
                                ease: "easeOut",
                            }}
                            className="absolute w-2 h-2 bg-yellow-400 rounded-full"
                        />
                    ))}
                </div>

                {/* 成就卡片 */}
                <motion.div
                    initial={{ scale: 0.5, opacity: 0, rotateY: -180 }}
                    animate={{ scale: 1, opacity: 1, rotateY: 0 }}
                    exit={{ scale: 0.8, opacity: 0, rotateY: 180 }}
                    transition={{
                        type: "spring",
                        damping: 15,
                        stiffness: 100,
                    }}
                    className="relative bg-gradient-to-br from-yellow-50 via-yellow-100 to-orange-100 border-4 border-tang-ochre rounded-2xl shadow-2xl p-8 max-w-md w-full text-center"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* 装饰性光晕 */}
                    <motion.div
                        animate={{
                            scale: [1, 1.2, 1],
                            opacity: [0.5, 0.8, 0.5],
                        }}
                        transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: "easeInOut",
                        }}
                        className="absolute inset-0 bg-gradient-to-r from-yellow-300/20 via-orange-300/20 to-yellow-300/20 rounded-2xl blur-xl"
                    />

                    {/* 内容区域 */}
                    <div className="relative z-10">
                        {/* 奖杯图标 */}
                        <motion.div
                            initial={{ scale: 0, rotate: -180 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{
                                type: "spring",
                                delay: 0.3,
                                damping: 10,
                            }}
                            className="inline-flex items-center justify-center w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-yellow-200 to-orange-200 rounded-full border-4 border-tang-ochre shadow-lg"
                        >
                            <VisualIcon iconKey={achievement.iconKey} className="h-12 w-12 text-tang-ochre" />
                        </motion.div>

                        {/* 闪光装饰 */}
                        <motion.div
                            animate={{
                                rotate: 360,
                                scale: [1, 1.2, 1],
                            }}
                            transition={{
                                rotate: { duration: 10, repeat: Infinity, ease: "linear" },
                                scale: { duration: 2, repeat: Infinity, ease: "easeInOut" },
                            }}
                            className="absolute top-4 right-4 text-yellow-500"
                        >
                            <Sparkles className="w-8 h-8" />
                        </motion.div>

                        {/* 标题 */}
                        <motion.h2
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.5 }}
                            className="text-3xl font-serif text-tang-red mb-2"
                        >
                            成就解锁
                        </motion.h2>

                        {/* 成就名称 */}
                        <motion.h3
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.6 }}
                            className="text-2xl font-bold text-tang-ochre mb-3"
                        >
                            {achievement.title}
                        </motion.h3>

                        {/* 成就描述 */}
                        <motion.p
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.7 }}
                            className="text-sm text-tang-black/70 mb-6 leading-relaxed"
                        >
                            {achievement.description}
                        </motion.p>

                        {/* 解锁时间 */}
                        {achievement.unlockedAt && (
                            <motion.p
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.8 }}
                                className="text-xs text-tang-black/50 mb-6"
                            >
                                解锁时间：{new Date(achievement.unlockedAt).toLocaleString('zh-CN')}
                            </motion.p>
                        )}

                        {/* 关闭按钮 */}
                        <motion.button
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.9, type: "spring" }}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={onClose}
                            className="px-8 py-3 bg-gradient-to-r from-tang-ochre to-tang-red text-white rounded-lg font-medium shadow-lg hover:shadow-xl transition-all duration-300"
                        >
                            太棒了！
                        </motion.button>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
