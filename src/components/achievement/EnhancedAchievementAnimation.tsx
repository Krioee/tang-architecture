import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Star } from "lucide-react";
import type { Achievement } from "@/contexts/FavoritesContext";
import VisualIcon from "@/components/common/VisualIcon";

interface EnhancedAchievementAnimationProps {
    achievement: Achievement;
    onClose: () => void;
}

export default function EnhancedAchievementAnimation({ achievement, onClose }: EnhancedAchievementAnimationProps) {
    const isExpertLevel = achievement.id === 'quiz_expert';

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
                <div className="absolute inset-0 bg-black/70 backdrop-blur-md" />

                {/* 粒子效果容器 - 专家级有更多粒子 */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    {[...Array(isExpertLevel ? 40 : 20)].map((_, i) => (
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
                                scale: [0, isExpertLevel ? 2 : 1.5, 0],
                                x: `${Math.random() * 100}%`,
                                y: `${Math.random() * 100}%`,
                            }}
                            transition={{
                                duration: isExpertLevel ? 2.5 : 2,
                                delay: Math.random() * (isExpertLevel ? 1 : 0.5),
                                ease: "easeOut",
                            }}
                            className={`absolute w-2 h-2 rounded-full ${isExpertLevel
                                    ? 'bg-gradient-to-r from-yellow-300 via-orange-400 to-red-500'
                                    : 'bg-yellow-400'
                                }`}
                        />
                    ))}
                </div>

                {/* 专家级额外装饰 - 旋转光环 */}
                {isExpertLevel && (
                    <>
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                            className="absolute w-[500px] h-[500px] border-2 border-dashed border-yellow-400/30 rounded-full pointer-events-none"
                        />
                        <motion.div
                            animate={{ rotate: -360 }}
                            transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                            className="absolute w-[400px] h-[400px] border border-yellow-300/20 rounded-full pointer-events-none"
                        />
                    </>
                )}

                {/* 成就卡片 */}
                <motion.div
                    initial={{ scale: 0.3, opacity: 0, y: 100 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.8, opacity: 0, y: -50 }}
                    transition={{
                        type: "spring",
                        damping: 12,
                        stiffness: 80,
                    }}
                    className={`relative rounded-2xl shadow-2xl p-8 max-w-md w-full text-center ${isExpertLevel
                            ? 'bg-gradient-to-br from-yellow-100 via-orange-100 to-red-100 border-4 border-yellow-500'
                            : 'bg-gradient-to-br from-yellow-50 via-yellow-100 to-orange-100 border-4 border-tang-ochre'
                        }`}
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* 装饰性光晕 - 专家级更强 */}
                    <motion.div
                        animate={{
                            scale: [1, isExpertLevel ? 1.3 : 1.2, 1],
                            opacity: [0.5, isExpertLevel ? 1 : 0.8, 0.5],
                        }}
                        transition={{
                            duration: isExpertLevel ? 1.5 : 2,
                            repeat: Infinity,
                            ease: "easeInOut",
                        }}
                        className={`absolute inset-0 rounded-2xl blur-xl ${isExpertLevel
                                ? 'bg-gradient-to-r from-yellow-400/30 via-orange-400/30 to-red-400/30'
                                : 'bg-gradient-to-r from-yellow-300/20 via-orange-300/20 to-yellow-300/20'
                            }`}
                    />

                    {/* 内容区域 */}
                    <div className="relative z-10">
                        {/* 奖杯图标 - 专家级更大更有特效 */}
                        <motion.div
                            initial={{ scale: 0, rotate: -180 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{
                                type: "spring",
                                delay: 0.3,
                                damping: 10,
                            }}
                            className={`inline-flex items-center justify-center mx-auto mb-6 rounded-full border-4 shadow-lg ${isExpertLevel
                                    ? 'w-32 h-32 bg-gradient-to-br from-yellow-300 via-orange-300 to-red-300 border-yellow-600'
                                    : 'w-24 h-24 bg-gradient-to-br from-yellow-200 to-orange-200 border-tang-ochre'
                                }`}
                        >
                            <VisualIcon
                                iconKey={achievement.iconKey}
                                className={isExpertLevel ? 'h-16 w-16 text-yellow-700' : 'h-12 w-12 text-tang-ochre'}
                            />
                        </motion.div>

                        {/* 专家级额外装饰 - 浮动星星 */}
                        {isExpertLevel && (
                            <>
                                {[...Array(6)].map((_, i) => (
                                    <motion.div
                                        key={i}
                                        animate={{
                                            y: [-10, 10, -10],
                                            rotate: [0, 180, 360],
                                            opacity: [0.6, 1, 0.6],
                                        }}
                                        transition={{
                                            duration: 3,
                                            delay: i * 0.2,
                                            repeat: Infinity,
                                            ease: "easeInOut",
                                        }}
                                        className="absolute text-yellow-500"
                                        style={{
                                            top: `${20 + Math.random() * 60}%`,
                                            left: `${10 + Math.random() * 80}%`,
                                        }}
                                    >
                                        <Star className="w-4 h-4 fill-current" />
                                    </motion.div>
                                ))}
                            </>
                        )}

                        {/* 闪光装饰 */}
                        <motion.div
                            animate={{
                                rotate: 360,
                                scale: [1, isExpertLevel ? 1.3 : 1.2, 1],
                            }}
                            transition={{
                                rotate: { duration: 10, repeat: Infinity, ease: "linear" },
                                scale: { duration: isExpertLevel ? 1.5 : 2, repeat: Infinity, ease: "easeInOut" },
                            }}
                            className={`absolute top-4 right-4 ${isExpertLevel ? 'text-yellow-600' : 'text-yellow-500'
                                }`}
                        >
                            <Sparkles className={isExpertLevel ? 'w-10 h-10' : 'w-8 h-8'} />
                        </motion.div>

                        {/* 标题 - 专家级更大 */}
                        <motion.h2
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.5 }}
                            className={`font-serif text-tang-red mb-2 ${isExpertLevel ? 'text-4xl' : 'text-3xl'
                                }`}
                        >
                            {isExpertLevel ? '卓越成就解锁！' : '成就解锁！'}
                        </motion.h2>

                        {/* 成就名称 */}
                        <motion.h3
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.6 }}
                            className={`font-bold text-tang-ochre mb-3 ${isExpertLevel ? 'text-3xl' : 'text-2xl'
                                }`}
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

                        {/* 关闭按钮 - 专家级更华丽 */}
                        <motion.button
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.9, type: "spring" }}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={onClose}
                            className={`px-8 py-3 rounded-lg font-medium shadow-lg hover:shadow-xl transition-all duration-300 ${isExpertLevel
                                    ? 'bg-gradient-to-r from-yellow-500 via-orange-500 to-red-500 text-white text-lg'
                                    : 'bg-gradient-to-r from-tang-ochre to-tang-red text-white'
                                }`}
                        >
                            {isExpertLevel ? '太厉害了！' : '太棒了！'}
                        </motion.button>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
