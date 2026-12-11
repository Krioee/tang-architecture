import { motion, AnimatePresence } from "framer-motion";
import { X, Scroll, CheckCircle2, Lock, RefreshCw, Trash2, PartyPopper } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useFavorites } from "@/contexts/FavoritesContext";
import { buildingsData } from "@/data/buildings";
import VisualIcon from "@/components/common/VisualIcon";
import { getQuizHintKey, getQuizSeenKey } from "@/lib/demoStorage";

interface BookmarkDrawerProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export default function BookmarkDrawer({ open, onOpenChange }: BookmarkDrawerProps) {
    const navigate = useNavigate();
    const { bookmarks, collectionReward, resetBookmarks } = useFavorites();

    const collectedCount = bookmarks.filter(b => b.collected).length;
    const allCollected = collectedCount === bookmarks.length;

    // 清除所有书签并重置quiz状态
    const handleClearAllBookmarks = () => {
        if (window.confirm('确定要清除所有书签吗？\n\n此操作将：\n1. 清空所有已收集的书签\n2. 重置问答挑战状态\n3. 允许引导气泡再次显示')) {
            // 动态获取所有有问答配置的建筑ID，避免硬编码
            const buildingIds = Object.values(buildingsData)
                .filter(building => building.quizConfig)
                .map(building => building.id);

            // 清除所有建筑的 quiz_seen 和 quiz_hint_shown 标记
            buildingIds.forEach(buildingId => {
                sessionStorage.removeItem(getQuizSeenKey(buildingId));
                localStorage.removeItem(getQuizHintKey(buildingId));
            });

            // 重置书签
            resetBookmarks();
        }
    };


    const handleRetry = (bookmark: typeof bookmarks[0]) => {
        if (bookmark.collected) return; // 已收集的不需要重试

        // 显示确认对话框
        if (window.confirm(`是否重新挑战「${bookmark.name}」的问答题？\n\n答对即可获得此书签！`)) {
            // 清除该建筑的 quiz_seen 和 quiz_hint_shown 标记，确保引导气泡可以再次显示
            sessionStorage.removeItem(getQuizSeenKey(bookmark.buildingId));
            localStorage.removeItem(getQuizHintKey(bookmark.buildingId));

            // 关闭抽屉
            onOpenChange(false);

            navigate(`/${bookmark.buildingId}`);
        }
    };

    return (
        <AnimatePresence>
            {open && (
                <>
                    {/* 背景遮罩 */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => onOpenChange(false)}
                        className="fixed inset-0 bg-tang-black/60 backdrop-blur-sm z-[250]"
                    />

                    {/* 抽屉面板 - 唐代书卷样式 */}
                    <motion.div
                        initial={{ x: "100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "100%" }}
                        transition={{ type: "spring", damping: 25, stiffness: 200 }}
                        className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-gradient-to-br from-[#FDF5E6] via-[#FAEBD7] to-[#F5DEB3] shadow-2xl z-[260] overflow-hidden flex flex-col border-l-4 border-[#D4AF37]"
                    >
                        {/* 标题栏 */}
                        <div className="flex items-center justify-between p-6 border-b border-[#D4AF37]/30">
                            <div className="flex items-center gap-3">
                                <Scroll className="w-7 h-7 text-tang-ochre" />
                                <div>
                                    <h2 className="text-xl font-serif text-tang-red">建筑书签集</h2>
                                    <p className="text-xs text-tang-ochre/70 font-sans">答对问答即可收集</p>
                                </div>
                            </div>
                            <button
                                onClick={() => onOpenChange(false)}
                                className="p-2 hover:bg-tang-ochre/10 rounded-full transition-colors"
                                aria-label="关闭"
                            >
                                <X className="w-6 h-6 text-tang-black/70" />
                            </button>
                        </div>

                        {/* 内容区域 */}
                        <div className="flex-1 overflow-y-auto p-6">
                            {/* 收集进度 */}
                            <div className="mb-6 text-center">
                                <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/60 rounded-full border border-[#D4AF37]/40">
                                    <span className="text-sm font-medium text-tang-black/80">
                                        已收集：{collectedCount} / {bookmarks.length}
                                    </span>
                                    {allCollected && (
                                        <CheckCircle2 className="w-5 h-5 text-green-600" />
                                    )}
                                </div>
                            </div>

                            {/* 书签列表 */}
                            <div className="space-y-4 mb-6">
                                {bookmarks.map((bookmark, index) => (
                                    <motion.div
                                        key={bookmark.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.1 }}
                                        onClick={() => !bookmark.collected && handleRetry(bookmark)}
                                        className={`
                                            relative p-5 rounded-lg border-2 transition-all duration-300
                                            ${bookmark.collected
                                                ? 'bg-white/80 border-[#D4AF37] shadow-md'
                                                : 'bg-gray-100/50 border-gray-300/50 hover:border-amber-400/50 hover:bg-amber-50/30 cursor-pointer'}
                                        `}
                                    >
                                        {/* 书签图标和名称 */}
                                        <div className="flex items-start gap-4">
                                            <div className={`
                                                w-16 h-16 rounded-full flex items-center justify-center text-3xl
                                                ${bookmark.collected
                                                    ? 'bg-gradient-to-br from-[#D4AF37]/20 to-[#D4AF37]/40'
                                                    : 'bg-gray-200/50'}
                                            `}>
                                                {bookmark.collected ? (
                                                    <VisualIcon iconKey={bookmark.iconKey} className="h-8 w-8 text-tang-ochre" />
                                                ) : (
                                                    <Lock className="w-8 h-8 text-gray-400" />
                                                )}
                                            </div>

                                            <div className="flex-1">
                                                <h3 className={`font-serif text-lg mb-1 ${bookmark.collected ? 'text-tang-red' : 'text-gray-500'
                                                    }`}>
                                                    {bookmark.name}
                                                </h3>
                                                <p className={`text-sm leading-relaxed ${bookmark.collected ? 'text-tang-black/70' : 'text-gray-400'
                                                    }`}>
                                                    {bookmark.description}
                                                </p>

                                                {/* 收集时间 */}
                                                {bookmark.collected && bookmark.collectedAt && (
                                                    <p className="text-xs text-tang-ochre/60 mt-2">
                                                        收集于 {new Date(bookmark.collectedAt).toLocaleDateString('zh-CN')}
                                                    </p>
                                                )}


                                                {!bookmark.collected && (
                                                    <div className="mt-2 flex items-center gap-1 text-xs text-amber-600">
                                                        <RefreshCw className="w-3 h-3" />
                                                        <span>点击重新挑战</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* 已收集标记 */}
                                        {bookmark.collected && (
                                            <div className="absolute top-3 right-3">
                                                <CheckCircle2 className="w-5 h-5 text-green-600" />
                                            </div>
                                        )}
                                    </motion.div>
                                ))}
                            </div>

                            {/* 底部操作按钮 */}
                            <div className="space-y-2 pt-4 border-t border-[#D4AF37]/20">
                                <button
                                    onClick={handleClearAllBookmarks}
                                    className="w-full py-2.5 px-4 flex items-center justify-center gap-2 text-sm text-red-600 hover:text-red-700 hover:bg-red-50/50 rounded-lg border border-red-300/50 hover:border-red-400 transition-all duration-200"
                                >
                                    <Trash2 className="w-4 h-4" />
                                    <span>清除所有书签</span>
                                </button>
                                <p className="text-xs text-gray-500 text-center">
                                    清除后可重新挑战问答题目
                                </p>
                            </div>

                            {/* 集齐奖励 */}
                            <AnimatePresence>
                                {allCollected && collectionReward && (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.9 }}
                                        className="p-6 bg-gradient-to-br from-tang-ochre/20 via-tang-red/10 to-tang-ochre/20 rounded-lg border-2 border-tang-ochre shadow-lg"
                                    >
                                        <div className="text-center mb-4">
                                            <h3 className="text-xl font-serif text-tang-red mb-2">
                                                <span className="inline-flex items-center justify-center gap-2">
                                                    <PartyPopper className="h-5 w-5" />
                                                    {collectionReward.title}
                                                </span>
                                            </h3>
                                            <p className="text-sm text-tang-black/70">
                                                {collectionReward.description}
                                            </p>
                                        </div>

                                        {/* 彩蛋诗展示 */}
                                        {collectionReward.type === 'poem' && (
                                            <div className="bg-white/80 p-6 rounded-lg border border-tang-ochre/30">
                                                <pre className="font-serif text-base text-tang-black/90 whitespace-pre-wrap leading-relaxed">
                                                    {collectionReward.content}
                                                </pre>
                                            </div>
                                        )}


                                        {collectionReward.type === 'wallpaper' && (
                                            <div className="text-center text-sm text-tang-black/60">
                                                壁纸功能开发中...
                                            </div>
                                        )}
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* 未集齐提示 */}
                            {!allCollected && (
                                <div className="text-center p-4 bg-gray-100/50 rounded-lg border border-gray-300/50">
                                    <p className="text-sm text-gray-600">
                                        还差 {bookmarks.length - collectedCount} 枚书签即可解锁彩蛋诗
                                    </p>
                                    <p className="text-xs text-gray-500 mt-2">
                                        继续探索建筑，答对问答题目吧！
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* 底部装饰线 */}
                        <div className="h-2 bg-gradient-to-r from-[#D4AF37]/30 via-[#D4AF37]/60 to-[#D4AF37]/30" />
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
