import { motion, AnimatePresence } from 'framer-motion';
import { useInteraction } from '@/contexts/InteractionContext';
import { useRef, useEffect, useState } from 'react';

interface HighlightOverlayProps {
    targetId: string;
    coordinates: {
        x: number;
        y: number;
        width: number;
        height: number;
        unit?: 'pixel' | 'percent';
    };
    showConnectionLine?: boolean;
}

/**
 * 建筑构件高亮覆盖层组件
 * 使用SVG手绘动画效果高亮显示建筑构件
 *  支持百分比坐标，自适应不同屏幕尺寸
 */
export default function HighlightOverlay({ targetId, coordinates, showConnectionLine = false }: HighlightOverlayProps) {
    const { state } = useInteraction();
    const isHighlighted = state.hoveredTerm === targetId || state.activeTerm === targetId;

    const containerRef = useRef<HTMLDivElement>(null);
    const [computedCoords, setComputedCoords] = useState({
        x: 0,
        y: 0,
        width: 0,
        height: 0,
    });


    useEffect(() => {
        if (!containerRef.current?.parentElement) return;

        const parent = containerRef.current.parentElement;
        const rect = parent.getBoundingClientRect();

        const unit = coordinates.unit || 'pixel';

        if (unit === 'percent') {
            // 百分比坐标：相对于父容器
            setComputedCoords({
                x: (coordinates.x / 100) * rect.width,
                y: (coordinates.y / 100) * rect.height,
                width: (coordinates.width / 100) * rect.width,
                height: (coordinates.height / 100) * rect.height,
            });
        } else {
            // 像素坐标：直接使用
            setComputedCoords({
                x: coordinates.x,
                y: coordinates.y,
                width: coordinates.width,
                height: coordinates.height,
            });
        }
    }, [coordinates, isHighlighted]); // 当高亮状态改变时重新计算

    // 计算圆心和半径
    const centerX = computedCoords.x + computedCoords.width / 2;
    const centerY = computedCoords.y + computedCoords.height / 2;
    const radius = Math.max(computedCoords.width, computedCoords.height) / 2 + 10;

    // 计算圆的周长用于stroke-dasharray
    const circumference = 2 * Math.PI * radius;

    return (
        <div
            ref={containerRef}
            className="absolute inset-0 w-full h-full pointer-events-none"
            style={{
                zIndex: 20,
            }}
        >
            <svg className="w-full h-full">
                
                <AnimatePresence>
                    {isHighlighted && (
                        <>
                            {/* 外发光效果 */}
                            <motion.circle
                                cx={centerX}
                                cy={centerY}
                                r={radius}
                                fill="rgba(212, 175, 55, 0.1)"
                                stroke="#D4AF37"
                                strokeWidth="2"
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 1.2, opacity: 0 }}
                                transition={{
                                    duration: 0.4,
                                    ease: [0.4, 0, 0.2, 1],
                                }}
                            />

                            {/* 手绘动画圆圈 */}
                            <motion.circle
                                cx={centerX}
                                cy={centerY}
                                r={radius}
                                fill="transparent"
                                stroke="#D4AF37"
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeDasharray={circumference}
                                strokeDashoffset={circumference}
                                initial={{ strokeDashoffset: circumference }}
                                animate={{ strokeDashoffset: 0 }}
                                exit={{ strokeDashoffset: circumference }}
                                transition={{
                                    duration: 0.8,
                                    ease: [0.4, 0, 0.2, 1],
                                }}
                                style={{
                                    filter: 'drop-shadow(0 0 6px rgba(212, 175, 55, 0.6))',
                                }}
                            />

                            {/* 四角标记 */}
                            {[
                                { x: computedCoords.x, y: computedCoords.y },
                                { x: computedCoords.x + computedCoords.width, y: computedCoords.y },
                                { x: computedCoords.x, y: computedCoords.y + computedCoords.height },
                                { x: computedCoords.x + computedCoords.width, y: computedCoords.y + computedCoords.height },
                            ].map((corner, index) => (
                                <motion.line
                                    key={index}
                                    x1={corner.x - 8}
                                    y1={corner.y}
                                    x2={corner.x + 8}
                                    y2={corner.y}
                                    stroke="#D4AF37"
                                    strokeWidth="2"
                                    initial={{ pathLength: 0, opacity: 0 }}
                                    animate={{ pathLength: 1, opacity: 1 }}
                                    exit={{ pathLength: 0, opacity: 0 }}
                                    transition={{
                                        delay: 0.2 + index * 0.1,
                                        duration: 0.4,
                                    }}
                                />
                            ))}

                            {[
                                { x: computedCoords.x, y: computedCoords.y },
                                { x: computedCoords.x + computedCoords.width, y: computedCoords.y },
                                { x: computedCoords.x, y: computedCoords.y + computedCoords.height },
                                { x: computedCoords.x + computedCoords.width, y: computedCoords.y + computedCoords.height },
                            ].map((corner, index) => (
                                <motion.line
                                    key={`v-${index}`}
                                    x1={corner.x}
                                    y1={corner.y - 8}
                                    x2={corner.x}
                                    y2={corner.y + 8}
                                    stroke="#D4AF37"
                                    strokeWidth="2"
                                    initial={{ pathLength: 0, opacity: 0 }}
                                    animate={{ pathLength: 1, opacity: 1 }}
                                    exit={{ pathLength: 0, opacity: 0 }}
                                    transition={{
                                        delay: 0.2 + index * 0.1,
                                        duration: 0.4,
                                    }}
                                />
                            ))}

                            
                            {showConnectionLine && (
                                <motion.line
                                    x1={centerX + radius}
                                    y1={centerY}
                                    x2={computedCoords.x + computedCoords.width + 50} // 延伸到右侧文字区域
                                    y2={centerY}
                                    stroke="#D4AF37"
                                    strokeWidth="2"
                                    strokeDasharray="8,4" // 虚线样式：8px实线，4px间隔
                                    initial={{ pathLength: 0, opacity: 0 }}
                                    animate={{ pathLength: 1, opacity: 0.8 }}
                                    exit={{ pathLength: 0, opacity: 0 }}
                                    transition={{
                                        delay: 0.6,
                                        duration: 0.5,
                                        ease: "easeOut"
                                    }}
                                    style={{
                                        filter: 'drop-shadow(0 0 3px rgba(212, 175, 55, 0.5))',
                                    }}
                                />
                            )}
                        </>
                    )}
                </AnimatePresence>
            </svg>
        </div>
    );
}
