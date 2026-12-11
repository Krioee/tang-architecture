import { useEffect, useCallback, useRef } from 'react';
import { useInteraction } from '@/contexts/InteractionContext';

/**
 * 交互事件处理Hook
 * 提供防抖的悬停事件处理和点击事件处理
 */
export function useInteractionHandler(termId: string, onClick?: () => void) {
    const { setHoveredTerm, setActiveTerm } = useInteraction();
    const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    // 防抖的悬停进入处理
    const handleMouseEnter = useCallback(() => {
        if (hoverTimeoutRef.current) {
            clearTimeout(hoverTimeoutRef.current);
        }
        // 立即设置悬停状态，无延迟以获得快速响应
        setHoveredTerm(termId);
    }, [termId, setHoveredTerm]);

    // 防抖的悬停离开处理
    const handleMouseLeave = useCallback(() => {
        // 添加小延迟避免快速移动时的闪烁
        hoverTimeoutRef.current = setTimeout(() => {
            setHoveredTerm(null);
        }, 50);
    }, [setHoveredTerm]);

    // 点击处理
    const handleClick = useCallback((e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setActiveTerm(termId);
        if (onClick) {
            onClick();
        }
    }, [termId, setActiveTerm, onClick]);

    // 清理定时器
    useEffect(() => {
        return () => {
            if (hoverTimeoutRef.current) {
                clearTimeout(hoverTimeoutRef.current);
            }
        };
    }, []);

    return {
        handleMouseEnter,
        handleMouseLeave,
        handleClick,
    };
}

/**
 * 模态框键盘事件Hook
 * 监听Escape键关闭模态框
 */
export function useModalKeyboard(closeCallback: () => void) {
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                closeCallback();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [closeCallback]);
}

/**
 * 点击外部关闭Hook
 * 检测点击是否在指定元素外部
 */
export function useClickOutside(ref: React.RefObject<HTMLElement>, callback: () => void) {
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (ref.current && !ref.current.contains(event.target as Node)) {
                callback();
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [ref, callback]);
}

/**
 * 焦点陷阱Hook
 * 确保焦点在模态框内循环
 */
export function useFocusTrap(isOpen: boolean, containerRef: React.RefObject<HTMLElement>) {
    useEffect(() => {
        if (!isOpen || !containerRef.current) return;

        const focusableElements = containerRef.current.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );

        if (focusableElements.length === 0) return;

        const firstElement = focusableElements[0] as HTMLElement;
        const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

        // 初始聚焦到第一个元素
        firstElement.focus();

        const handleTabKey = (e: KeyboardEvent) => {
            if (e.key !== 'Tab') return;

            if (e.shiftKey) {
                // Shift + Tab: 反向导航
                if (document.activeElement === firstElement) {
                    e.preventDefault();
                    lastElement.focus();
                }
            } else {
                // Tab: 正向导航
                if (document.activeElement === lastElement) {
                    e.preventDefault();
                    firstElement.focus();
                }
            }
        };

        document.addEventListener('keydown', handleTabKey);
        return () => {
            document.removeEventListener('keydown', handleTabKey);
        };
    }, [isOpen, containerRef]);
}
