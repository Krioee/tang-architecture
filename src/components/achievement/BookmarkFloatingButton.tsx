import { motion } from "framer-motion";
import { Scroll, CheckCircle2 } from "lucide-react";
import { useFavorites } from "@/contexts/FavoritesContext";

interface BookmarkFloatingButtonProps {
    onClick: () => void;
}

export default function BookmarkFloatingButton({ onClick }: BookmarkFloatingButtonProps) {
    const { bookmarks } = useFavorites();
    
    // 计算已收集的书签数量
    const collectedCount = bookmarks.filter(b => b.collected).length;
    const totalCount = bookmarks.length;
    const allCollected = collectedCount === totalCount;

    return (
        <motion.button
            initial={{ scale: 0.8, opacity: 0, x: 20 }}
            animate={{ scale: 1, opacity: 1, x: 0 }}
            transition={{ delay: 0.5, duration: 0.5, ease: "easeOut" }}
            whileHover={{ scale: 1.1, x: -5 }}
            whileTap={{ scale: 0.95 }}
            onClick={onClick}
            className="fixed top-[calc(50%-100px)] right-6 z-50 w-16 h-16 rounded-full bg-gradient-to-br from-yellow-500 via-tang-ochre to-red-600 shadow-2xl hover:shadow-yellow-500/50 transition-all duration-300 flex items-center justify-center group border-4 border-white/20"
            title="建筑书签集"
            aria-label="打开建筑书签收集面板"
        >
            {/* 背景光晕效果 */}
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-yellow-400/30 to-red-500/30 blur-md animate-pulse" />

            {/* 书卷图标 */}
            <Scroll className="relative w-8 h-8 text-white drop-shadow-lg group-hover:rotate-12 transition-transform duration-300" />

            {/* 收集进度徽章 - 圆角框框样式 */}
            {collectedCount > 0 && (
                <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", damping: 10 }}
                    className={`absolute -top-2 -right-2 min-w-[32px] h-6 flex items-center justify-center border-2 border-white shadow-lg px-2 text-xs font-bold rounded-md ${
                        allCollected
                            ? 'bg-gradient-to-br from-yellow-500 via-amber-500 to-orange-600 text-white'
                            : 'bg-gradient-to-br from-yellow-600 via-tang-ochre to-red-700 text-white'
                    }`}
                >
                    {allCollected ? (
                        <CheckCircle2 className="w-4 h-4" />
                    ) : (
                        `${collectedCount}/${totalCount}`
                    )}
                </motion.span>
            )}

            {/* 提示文字 - 悬停显示 */}
            <span className="absolute right-full mr-3 px-3 py-1.5 bg-tang-black/90 text-white text-sm rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                建筑书签集
            </span>
        </motion.button>
    );
}
