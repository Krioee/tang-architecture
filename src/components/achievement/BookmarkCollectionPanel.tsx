import { motion, AnimatePresence } from "framer-motion";
import { X, Scroll, CheckCircle2, Lock, PartyPopper } from "lucide-react";
import { useFavorites } from "@/contexts/FavoritesContext";
import VisualIcon from "@/components/common/VisualIcon";

interface BookmarkCollectionPanelProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export default function BookmarkCollectionPanel({ open, onOpenChange }: BookmarkCollectionPanelProps) {
    const { bookmarks, collectionReward } = useFavorites();
    
    const collectedCount = bookmarks.filter(b => b.collected).length;
    const allCollected = collectedCount === bookmarks.length;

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
                        className="fixed inset-0 bg-tang-black/60 backdrop-blur-sm z-[90]"
                    />

                    {/* 主面板 - 唐代书卷样式 */}
                    <motion.div
                        initial={{ x: "100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "100%" }}
                        transition={{ type: "spring", damping: 25, stiffness: 200 }}
                        className="fixed right-0 top-0 h-full w-full max-w-md bg-gradient-to-br from-[#FDF5E6] via-[#FAEBD7] to-[#F5DEB3] shadow-2xl z-[95] overflow-y-auto border-l-4 border-[#D4AF37]"
                    >
                        {/* 关闭按钮 */}
                        <button
                            onClick={() => onOpenChange(false)}
                            className="absolute top-4 right-4 z-10 w-10 h-10 bg-tang-red/10 hover:bg-tang-red/20 rounded-full flex items-center justify-center transition-colors"
                            aria-label="关闭书签收藏"
                        >
                            <X className="w-6 h-6 text-tang-red" />
                        </button>

                        {/* 内容区域 */}
                        <div className="p-8">
                            {/* 标题区 */}
                            <div className="mb-8 text-center">
                                <div className="inline-flex items-center gap-3 mb-3">
                                    <Scroll className="w-8 h-8 text-tang-ochre" />
                                    <h2 className="text-2xl md:text-3xl font-serif text-tang-red">建筑书签集</h2>
                                </div>
                                <p className="text-sm text-tang-ochre/80 font-sans">
                                    答对问答即可收集建筑构件书签
                                </p>
                                <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-white/60 rounded-full border border-[#D4AF37]/40">
                                    <span className="text-sm font-medium text-tang-black/80">
                                        已收集：{collectedCount} / {bookmarks.length}
                                    </span>
                                    {allCollected && (
                                        <CheckCircle2 className="w-5 h-5 text-green-600" />
                                    )}
                                </div>
                            </div>

                            {/* 书签列表 */}
                            <div className="space-y-4 mb-8">
                                {bookmarks.map((bookmark, index) => (
                                    <motion.div
                                        key={bookmark.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.1 }}
                                        className={`
                                            relative p-5 rounded-lg border-2 transition-all duration-300
                                            ${bookmark.collected 
                                                ? 'bg-white/80 border-[#D4AF37] shadow-md' 
                                                : 'bg-gray-100/50 border-gray-300/50 opacity-60'}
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
                                                <h3 className={`font-serif text-lg mb-1 ${
                                                    bookmark.collected ? 'text-tang-red' : 'text-gray-500'
                                                }`}>
                                                    {bookmark.name}
                                                </h3>
                                                <p className={`text-sm leading-relaxed ${
                                                    bookmark.collected ? 'text-tang-black/70' : 'text-gray-400'
                                                }`}>
                                                    {bookmark.description}
                                                </p>
                                                
                                                {/* 收集时间 */}
                                                {bookmark.collected && bookmark.collectedAt && (
                                                    <p className="text-xs text-tang-ochre/60 mt-2">
                                                        收集于 {new Date(bookmark.collectedAt).toLocaleDateString('zh-CN')}
                                                    </p>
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
