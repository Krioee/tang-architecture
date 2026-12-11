import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Trophy, BookOpen, ChevronLeft, ChevronRight, Package, Box, ImageIcon, Crosshair, Eraser } from "lucide-react";
import { Link } from "react-router-dom";


const toolLinks = [
    {
        path: "/model-test",
        label: "乐天观筑",
        icon: Box,
        description: "观其形制，察其精微"
    },
    {
        path: "/png-to-webp",
        label: "丹青化境",
        icon: ImageIcon,
        description: "丹青妙笔，化境新生"
    },
    {
        path: "/coordinate-debugger",
        label: "经纬定位",
        icon: Crosshair,
        description: "经纬天地，定位精准"
    },
    {
        path: "/background-remover",
        label: "素影清尘",
        icon: Eraser,
        description: "素影轻拂，清除尘埃"
    },
];

interface SideNavigationBarProps {
    unlockedCount: number;
    bookmarkCount?: number;
    onShowFavorites: () => void;
    onShowBookmarks: () => void;
    pageTitle?: string;
}

export default function SideNavigationBar({
    unlockedCount,
    bookmarkCount = 0,
    onShowFavorites,
    onShowBookmarks,
    pageTitle = "建筑探索"
}: SideNavigationBarProps) {
    const [isExpanded, setIsExpanded] = useState(false);
    const actionButtonClass = "relative flex h-16 w-16 flex-col items-center justify-center gap-1 overflow-visible rounded-full border border-tang-ochre/20 bg-[rgba(248,244,233,0.78)] text-tang-red shadow-[0_10px_28px_rgba(80,20,16,0.12)] backdrop-blur-md transition-all duration-300 hover:border-tang-ochre/35 hover:bg-[rgba(139,69,19,0.10)] hover:shadow-[0_14px_34px_rgba(80,20,16,0.16)] group";
    const actionIconClass = "relative h-6 w-6 text-tang-red drop-shadow-sm transition-transform duration-300 group-hover:scale-110";
    const actionLabelClass = "relative text-[10px] font-medium text-tang-black/70 group-hover:text-tang-red";
    const countBadgeClass = "absolute right-0 top-0 z-10 flex h-5 min-w-5 translate-x-1/4 -translate-y-1/4 items-center justify-center rounded-full border border-tang-white bg-tang-red px-1 text-[11px] font-bold text-tang-white shadow-md";


    const ToolboxButton = () => {
        const [isToolOpen, setIsToolOpen] = useState(false);

        return (
            <div
                className="relative"
                onMouseEnter={() => setIsToolOpen(true)}
                onMouseLeave={() => setIsToolOpen(false)}
            >
                {/* 工具箱主按钮 */}
                <motion.button
                    whileHover={{ scale: 1.05, x: -3 }}
                    whileTap={{ scale: 0.95 }}
                    className={actionButtonClass}
                    title="乐天锦囊"
                >
                    <Package className={actionIconClass} />
                    <span className={actionLabelClass}>锦囊</span>
                </motion.button>

                {/* 下拉菜单 */}
                <AnimatePresence>
                    {isToolOpen && (
                        <motion.div
                            initial={{ opacity: 0, x: 20, scale: 0.95 }}
                            animate={{ opacity: 1, x: 0, scale: 1 }}
                            exit={{ opacity: 0, x: 20, scale: 0.95 }}
                            transition={{ duration: 0.2 }}
                            className="absolute right-full top-0 z-50 mr-3 w-56 rounded-2xl border border-tang-ochre/25 bg-[rgba(248,244,233,0.96)] py-2 shadow-[0_18px_42px_rgba(80,20,16,0.16)] backdrop-blur-xl"
                        >
                            {toolLinks.map((tool) => {
                                const Icon = tool.icon;
                                return (
                                    <Link
                                        key={tool.path}
                                        to={tool.path}
                                        onClick={() => setIsToolOpen(false)}
                                        className="mx-2 block rounded-xl px-3 py-2.5 transition-colors hover:bg-tang-ochre/10"
                                    >
                                        <div className="flex items-start gap-3">
                                            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-tang-ochre/10">
                                                <Icon size={16} className="text-tang-ochre" />
                                            </div>
                                            <div>
                                                <div className="text-sm font-sans text-tang-black font-medium">{tool.label}</div>
                                                <div className="text-xs font-sans text-tang-black/50 mt-0.5">{tool.description}</div>
                                            </div>
                                        </div>
                                    </Link>
                                );
                            })}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        );
    };

    return (
        <>
            {/* 展开/收起按钮 -  向上调整位置 */}
            <motion.button
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.3 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsExpanded(!isExpanded)}

                className="fixed right-0 top-[35%] z-50 flex h-14 w-8 -translate-y-1/2 items-center justify-center rounded-l-full border border-r-0 border-tang-ochre/25 bg-[rgba(248,244,233,0.88)] shadow-[0_12px_30px_rgba(80,20,16,0.14)] backdrop-blur-md transition-colors duration-300 hover:bg-[rgba(139,69,19,0.10)] group"
                title={isExpanded ? "收起工具栏" : "展开工具栏"}
                aria-label={isExpanded ? "收起工具栏" : "展开工具栏"}
            >
                {/* 箭头图标 */}
                <AnimatePresence mode="wait">
                    {isExpanded ? (
                        <motion.div
                            key="close"
                            initial={{ rotate: -90, opacity: 0 }}
                            animate={{ rotate: 0, opacity: 1 }}
                            exit={{ rotate: 90, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                        >
                            <ChevronRight className="h-6 w-6 text-tang-red drop-shadow-sm" />
                        </motion.div>
                    ) : (
                        <motion.div
                            key="open"
                            initial={{ rotate: 90, opacity: 0 }}
                            animate={{ rotate: 0, opacity: 1 }}
                            exit={{ rotate: -90, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                        >
                            <ChevronLeft className="h-6 w-6 text-tang-red drop-shadow-sm" />
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* 悬停提示 */}
                <span className="pointer-events-none absolute right-full mr-2 whitespace-nowrap rounded-full border border-tang-ochre/20 bg-[rgba(248,244,233,0.96)] px-2.5 py-1 text-xs text-tang-black/70 opacity-0 shadow-md backdrop-blur-md transition-opacity duration-200 group-hover:opacity-100">
                    {isExpanded ? "收起" : "展开"}
                </span>
            </motion.button>

            {/* 侧边导航栏面板 */}
            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ x: 300, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: 300, opacity: 0 }}
                        transition={{ type: "spring", damping: 25, stiffness: 300 }}
                        className="fixed right-12 top-[35%] z-40 flex -translate-y-1/2 flex-col items-center gap-3 rounded-[2rem] border border-tang-ochre/20 bg-[rgba(248,244,233,0.86)] p-3 shadow-[0_18px_46px_rgba(80,20,16,0.14)] backdrop-blur-xl"
                    >
                        {/* 标题 */}
                        <div className="rounded-full border border-tang-ochre/20 bg-tang-white/55 px-3 py-2 text-center shadow-sm">
                            <h3 className="whitespace-nowrap text-xs font-serif font-bold text-tang-red">{pageTitle}</h3>
                            <p className="mt-0.5 whitespace-nowrap text-[10px] text-tang-black/50">探索与收藏</p>
                        </div>

                        {/* 成就按钮 */}
                        <motion.button
                            whileHover={{ scale: 1.05, x: -3 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => {
                                onShowFavorites();
                                setIsExpanded(false);
                            }}
                            className={actionButtonClass}
                            title="查看收藏与成就"
                        >
                            <Trophy className={actionIconClass} />
                            <span className={actionLabelClass}>成就</span>

                            {/* 成就数量徽章 */}
                            {unlockedCount > 0 && (
                                <motion.span
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    className={countBadgeClass}
                                >
                                    {unlockedCount}
                                </motion.span>
                            )}
                        </motion.button>

                        {/* 书签按钮 -  完全统一成就按钮的展示效果（包括渐变） */}
                        <motion.button
                            whileHover={{ scale: 1.05, x: -3 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => {
                                onShowBookmarks();
                                setIsExpanded(false);
                            }}

                            className={actionButtonClass}
                            title="建筑书签集"
                        >
                            <BookOpen className={actionIconClass} />
                            <span className={actionLabelClass}>书签</span>

                            {/* 书签数量徽章 -  与成就徽章完全一致 */}
                            {bookmarkCount > 0 && (
                                <motion.span
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    className={countBadgeClass}
                                >
                                    {bookmarkCount}
                                </motion.span>
                            )}
                        </motion.button>

                        {/* 工具箱按钮 -  新增 */}
                        <motion.div
                            className="relative"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                        >
                            <ToolboxButton />
                        </motion.div>


                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
