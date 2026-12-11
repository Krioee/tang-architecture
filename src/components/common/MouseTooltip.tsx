import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';

interface MouseTooltipProps {
    visible: boolean;
    text?: string;
    offsetX?: number;
    offsetY?: number;
}

/**
 * 跟随鼠标的Tooltip提示组件
 * 显示在鼠标指针的左上角位置
 */
export default function MouseTooltip({
    visible,
    text = '点击查看详情',
    offsetX = 12,
    offsetY = -8,
}: MouseTooltipProps) {
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

    // 跟踪鼠标位置
    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            setMousePosition({
                x: e.clientX,
                y: e.clientY,
            });
        };

        if (visible) {
            window.addEventListener('mousemove', handleMouseMove);
        }

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
        };
    }, [visible]);

    // 计算Tooltip位置，确保不超出屏幕边界
    const calculatePosition = () => {
        const tooltipWidth = 120; // 预估宽度
        const tooltipHeight = 36; // 预估高度
        const padding = 8;

        let x = mousePosition.x + offsetX;
        let y = mousePosition.y + offsetY;

        // 检查右边界
        if (x + tooltipWidth > window.innerWidth - padding) {
            x = mousePosition.x - tooltipWidth - offsetX;
        }

        // 检查下边界
        if (y + tooltipHeight > window.innerHeight - padding) {
            y = mousePosition.y - tooltipHeight - offsetY;
        }

        // 检查左边界
        if (x < padding) {
            x = padding;
        }

        // 检查上边界
        if (y < padding) {
            y = padding;
        }

        return { x, y };
    };

    const position = calculatePosition();

    return (
        <AnimatePresence>
            {visible && (
                <motion.div
                    className="fixed z-[9999] pointer-events-none"
                    style={{
                        left: position.x,
                        top: position.y,
                    }}
                    initial={{ opacity: 0, scale: 0.8, y: 5 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.8, y: 5 }}
                    transition={{
                        duration: 0.2,
                        ease: [0.4, 0, 0.2, 1],
                    }}
                >
                    <div
                        className="px-3 py-2 rounded-lg shadow-lg whitespace-nowrap text-sm font-medium"
                        style={{
                            backgroundColor: '#FEF3C7',
                            color: '#92400E',
                            border: '1px solid #FCD34D',
                        }}
                    >
                        {text}
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
