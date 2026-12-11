import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ZoomIn } from 'lucide-react';

interface ImageZoomProps {
    src: string;
    alt: string;
    className?: string;
    zoomClassName?: string;
}

/**
 * 图片点击放大组件
 * 支持点击图片全屏查看，再次点击或按ESC关闭
 */
export default function ImageZoom({ src, alt, className = '', zoomClassName = '' }: ImageZoomProps) {
    const [isZoomed, setIsZoomed] = useState(false);

    // 键盘ESC关闭
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Escape') {
            setIsZoomed(false);
        }
    };

    return (
        <>
            {/* 可点击的图片容器 */}
            <div
                className={`relative group cursor-zoom-in ${className}`}
                onClick={() => setIsZoomed(true)}
            >
                <img
                    src={src}
                    alt={alt}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />

                {/* 悬停提示图标 */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/20">
                    <div className="bg-white/90 backdrop-blur-sm rounded-full p-3 shadow-lg">
                        <ZoomIn className="w-6 h-6 text-tang-ochre" />
                    </div>
                </div>
            </div>

            {/* 全屏放大层 */}
            <AnimatePresence>
                {isZoomed && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="fixed inset-0 z-[9999] bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
                        onClick={() => setIsZoomed(false)}
                        onKeyDown={handleKeyDown}
                        tabIndex={0}
                        role="dialog"
                        aria-modal="true"
                        aria-label="图片放大查看"
                    >
                        {/* 关闭按钮 */}
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                setIsZoomed(false);
                            }}
                            className="absolute top-4 right-4 z-[10000] p-3 bg-white/10 backdrop-blur-sm rounded-full hover:bg-white/20 transition-all duration-200 group"
                            aria-label="关闭放大视图"
                        >
                            <X className="w-6 h-6 text-white group-hover:scale-110 transition-transform" />
                        </button>

                        {/* 放大图片 */}
                        <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.8, opacity: 0 }}
                            transition={{
                                type: "spring",
                                damping: 25,
                                stiffness: 300
                            }}
                            className="relative max-w-[90vw] max-h-[90vh]"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <img
                                src={src}
                                alt={alt}
                                className={`max-w-full max-h-[90vh] object-contain ${zoomClassName}`}
                            />

                            
                            <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/70 to-transparent">
                                <p className="text-white text-sm text-center drop-shadow-md">{alt}</p>
                            </div>
                        </motion.div>

                        
                        <div className="absolute top-4 left-4 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-white/80 text-sm">
                            点击任意位置关闭
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
