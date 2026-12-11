import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

interface LazyImageProps {
    src: string;
    alt: string;
    className?: string;
    width?: number | string;
    height?: number | string;
    placeholderColor?: string;
    style?: React.CSSProperties;
    onLoad?: () => void;
}

/**
 * 懒加载图片组件
 * - 使用Intersection Observer实现懒加载
 * - 显示加载占位符
 * - 加载完成后淡入效果
 */
export default function LazyImage({
    src,
    alt,
    className = '',
    width,
    height,
    placeholderColor = '#E8D5B7',
    style,
    onLoad
}: LazyImageProps) {
    const [isLoaded, setIsLoaded] = useState(false);
    const [isInView, setIsInView] = useState(false);
    const [hasError, setHasError] = useState(false);
    const imgRef = useRef<HTMLImageElement>(null);

    useEffect(() => {
        // 创建 Intersection Observer
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setIsInView(true);
                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                rootMargin: '50px', // 提前50px开始加载
                threshold: 0
            }
        );

        const imageContainer = imgRef.current;
        if (imageContainer) {
            observer.observe(imageContainer);
        }

        return () => {
            if (imageContainer) {
                observer.unobserve(imageContainer);
            }
            observer.disconnect();
        };
    }, []);

    const handleLoad = () => {
        setIsLoaded(true);
        onLoad?.();
    };

    const handleError = () => {
        setHasError(true);
        setIsLoaded(true); // 停止显示占位符
    };

    return (
        <div
            ref={imgRef}
            className={`relative overflow-hidden ${className}`}
            style={{
                backgroundColor: isLoaded ? 'transparent' : placeholderColor,
                minWidth: width,
                minHeight: height,
                ...style
            }}
        >
            {/* 占位符骨架屏 */}
            {!isLoaded && (
                <div
                    className="absolute inset-0 animate-pulse"
                    style={{
                        background: `linear-gradient(90deg, ${placeholderColor} 25%, ${adjustColor(placeholderColor, 20)} 50%, ${placeholderColor} 75%)`,
                        backgroundSize: '200% 100%'
                    }}
                />
            )}

            {/* 实际图片 */}
            {isInView && !hasError && (
                <motion.img
                    src={src}
                    alt={alt}
                    width={width}
                    height={height}
                    className={`w-full h-full object-cover ${isLoaded ? '' : 'opacity-0'}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: isLoaded ? 1 : 0 }}
                    transition={{ duration: 0.3 }}
                    onLoad={handleLoad}
                    onError={handleError}
                    loading="lazy"
                />
            )}

            {/* 错误状态 */}
            {hasError && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                    <span className="text-gray-400 text-sm">图片加载失败</span>
                </div>
            )}
        </div>
    );
}

/**
 * 调整颜色亮度
 */
function adjustColor(color: string, amount: number): string {
    // 简单的颜色调整（假设是十六进制颜色）
    if (color.startsWith('#')) {
        const hex = color.replace('#', '');
        const r = Math.min(255, Math.max(0, parseInt(hex.substr(0, 2), 16) + amount));
        const g = Math.min(255, Math.max(0, parseInt(hex.substr(2, 2), 16) + amount));
        const b = Math.min(255, Math.max(0, parseInt(hex.substr(4, 2), 16) + amount));
        return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
    }
    return color;
}
