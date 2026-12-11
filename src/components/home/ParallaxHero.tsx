import { motion } from 'framer-motion';

export default function ParallaxHero({
    children,
    onScrollToMap
}: {
    children?: React.ReactNode;
    onScrollToMap: () => void;
}) {
    return (
        <section className="relative min-h-[100svh] overflow-hidden bg-transparent">
            {/* ===== 内容层 ===== */}
            <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 30 }}>
                <div className="container mx-auto h-full px-5 sm:px-8 lg:px-12">
                    <div className="flex h-full flex-col justify-center pb-28 md:pb-16">
                        <div className="pointer-events-auto -mt-[60px] w-full max-w-[34rem] text-left">
                            <motion.p
                                initial={{ opacity: 0, y: 18 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, ease: "easeOut" }}
                                className="mb-4 inline-flex border-l-4 border-tang-red/80 bg-tang-white/55 px-4 py-2 font-elegant text-sm text-tang-ochre shadow-sm backdrop-blur-sm md:text-base"
                            >
                                以乐天一生，见大唐一筑
                            </motion.p>

                            <motion.div
                                initial={{ opacity: 0, y: 22 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.65, delay: 0.1, ease: "easeOut" }}
                                className="flex items-end gap-4"
                            >
                                <h1 className="hero-title-art text-7xl leading-none tracking-normal sm:text-8xl lg:text-9xl">
                                    乐天行
                                </h1>
                                <div className="mb-2 hidden h-16 w-16 shrink-0 items-center justify-center border-2 border-tang-red/80 bg-tang-red/90 p-2 text-center font-elegant text-xs leading-tight text-tang-white shadow-lg sm:flex">
                                    唐筑
                                    <br />
                                    一卷
                                </div>
                            </motion.div>

                            <motion.p
                                initial={{ opacity: 0, y: 18 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.32, ease: "easeOut" }}
                                className="mt-5 inline-flex border-l-4 border-tang-red/80 bg-tang-white/55 px-4 py-2 font-elegant text-base leading-relaxed text-tang-black/80 shadow-sm backdrop-blur-sm md:text-lg"
                            >
                                探索白居易的人生轨迹，解锁藏在岁月里的唐代建筑成就
                            </motion.p>

                            {children && (
                                <motion.div
                                    initial={{ opacity: 0, y: 18 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.6, delay: 0.45, ease: "easeOut" }}
                                    className="mt-8 flex flex-wrap items-center gap-4"
                                >
                                    {children}
                                </motion.div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.65, ease: "easeOut" }}
                className="absolute bottom-[82px] left-0 right-0 z-40 mx-auto w-fit"
            >
                <button
                    onClick={onScrollToMap}
                    className="home-scroll-cue flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#b8860b]/70 bg-[#fef7e0]/80 text-[#8b6914] shadow-lg backdrop-blur-sm transition-transform duration-300"
                    aria-label="下滑探索两京地图"
                >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M6 9l6 6 6-6" />
                    </svg>
                </button>
            </motion.div>
        </section>
    );
}
