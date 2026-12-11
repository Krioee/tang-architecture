import { useState } from 'react';

/**
 * 坐标调试工具Hook
 * 帮助精确获取图片中构件的百分比坐标
 */
export function useCoordinateDebugger() {
    const [debugMode, setDebugMode] = useState(false);
    const [clickPosition, setClickPosition] = useState<{ x: number; y: number } | null>(null);
    const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });

    // 处理容器尺寸变化
    const handleContainerResize = (width: number, height: number) => {
        setContainerSize({ width, height });
    };

    // 处理点击事件，记录点击位置的百分比坐标
    const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!debugMode) return;

        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;

        setClickPosition({ x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100 });
    };

    // 切换调试模式
    const toggleDebugMode = () => {
        setDebugMode(!debugMode);
        setClickPosition(null);
    };

    return {
        debugMode,
        clickPosition,
        containerSize,
        handleContainerResize,
        handleClick,
        toggleDebugMode,
    };
}
