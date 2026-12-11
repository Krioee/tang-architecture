import { motion, AnimatePresence } from 'framer-motion';
import { useInteraction } from '@/contexts/InteractionContext';
import { useInteractionHandler } from '@/hooks/useInteraction';
import type { ModalContent } from '@/contexts/InteractionContext';
import { useRef } from 'react';

interface InteractiveTextProps {
    term: string;
    description: string;
    targetId: string;
    modalContent: ModalContent;
    coordinates?: {
        x: number;
        y: number;
        width: number;
        height: number;
        unit?: 'pixel' | 'percent';
    };
    className?: string;
    variant?: 'text' | 'button';
}

/**
 * 可交互的建筑术语组件
 * variant="text": 内联文字样式（默认）
 * variant="button": 唐风按钮样式
 */
export default function InteractiveText({
    term,
    description: _description,
    targetId,
    modalContent,
    coordinates: _coordinates,
    className = '',
    variant = 'text',
}: InteractiveTextProps) {
    const { state, openModal } = useInteraction();
    const isHovered = state.hoveredTerm === targetId;
    const isActive = state.activeTerm === targetId;

    const { handleMouseEnter, handleMouseLeave, handleClick } = useInteractionHandler(
        targetId,
        () => openModal(modalContent)
    );

    const textRef = useRef<HTMLSpanElement>(null);

    if (variant === 'button') {
        return (
            <span className={`inline-block ${className}`}>
                <motion.button
                    ref={textRef as React.Ref<HTMLButtonElement>}
                    className={`
                        relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md
                        text-sm font-medium tracking-wide
                        border transition-all duration-300 ease-in-out
                        ${isHovered || isActive
                            ? 'text-[#D4AF37] border-[#D4AF37] bg-[rgba(212,175,55,0.08)] shadow-[0_0_12px_rgba(212,175,55,0.18)]'
                            : 'text-tang-ochre border-tang-ochre/35 bg-[rgba(248,244,233,0.6)]'
                        }
                    `}
                    style={{
                        cursor: "url('data:image/svg+xml;utf8,<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"12\" r=\"10\" fill=\"%23D4AF37\" opacity=\"0.3\"/><circle cx=\"12\" cy=\"12\" r=\"4\" fill=\"%23D4AF37\"/></svg>') 12 12, pointer",
                    }}
                    onMouseEnter={handleMouseEnter}
                    onMouseLeave={handleMouseLeave}
                    onClick={handleClick}
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.97 }}
                    initial={false}
                    animate={{
                        boxShadow: isHovered || isActive
                            ? '0 0 14px rgba(212, 175, 55, 0.22)'
                            : '0 0 0px rgba(212, 175, 55, 0)',
                    }}
                    transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                >
                    <span>{term}</span>
                </motion.button>

                <AnimatePresence>
                    {isHovered && !isActive && (
                        <motion.div
                            className="absolute z-[100] pointer-events-none"
                            style={{
                                left: '100%',
                                top: '50%',
                                transform: 'translate(8px, -50%)',
                                whiteSpace: 'nowrap',
                            }}
                            initial={{ opacity: 0, x: -5 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -5 }}
                            transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
                        >
                            <div
                                className="px-3 py-2 rounded-lg shadow-lg text-sm font-medium"
                                style={{
                                    backgroundColor: '#FEF3C7',
                                    color: '#92400E',
                                    border: '1px solid #FCD34D',
                                }}
                            >
                                点击查看详情
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </span>
        );
    }

    return (
        <span className={`inline-block ${className}`}>
            <motion.span
                ref={textRef}
                className={`
          relative inline-block cursor-pointer font-medium
          transition-all duration-300 ease-in-out
          ${isHovered || isActive ? 'text-[#D4AF37]' : 'text-tang-black/80'}
          hover:text-[#D4AF37]
        `}
                style={{
                    cursor: "url('data:image/svg+xml;utf8,<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"12\" r=\"10\" fill=\"%23D4AF37\" opacity=\"0.3\"/><circle cx=\"12\" cy=\"12\" r=\"4\" fill=\"%23D4AF37\"/></svg>') 12 12, pointer",
                }}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
                onClick={handleClick}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
                initial={false}
                animate={{
                    textShadow: isHovered || isActive
                        ? '0 0 8px rgba(212, 175, 55, 0.3)'
                        : 'none',
                }}
                transition={{
                    duration: 0.3,
                    ease: [0.4, 0, 0.2, 1],
                }}
            >
                {term}

                {/* 下划线动画 */}
                <motion.span
                    className="absolute bottom-0 left-0 h-0.5 bg-[#D4AF37]"
                    initial={{ width: 0 }}
                    animate={{
                        width: isHovered || isActive ? '100%' : '0%',
                    }}
                    transition={{
                        duration: 0.3,
                        ease: [0.4, 0, 0.2, 1],
                    }}
                />
            </motion.span>


            <AnimatePresence>
                {isHovered && !isActive && (
                    <motion.div
                        className="absolute z-[100] pointer-events-none"
                        style={{
                            left: '100%',
                            top: '50%',
                            transform: 'translate(8px, -50%)',
                            whiteSpace: 'nowrap',
                        }}
                        initial={{ opacity: 0, x: -5 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -5 }}
                        transition={{
                            duration: 0.2,
                            ease: [0.4, 0, 0.2, 1],
                        }}
                    >
                        <div
                            className="px-3 py-2 rounded-lg shadow-lg text-sm font-medium"
                            style={{
                                backgroundColor: '#FEF3C7',
                                color: '#92400E',
                                border: '1px solid #FCD34D',
                            }}
                        >
                            点击查看详情
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </span>
    );
}
