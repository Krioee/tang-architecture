import { lazy, Suspense, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { createPortal } from 'react-dom';
import { useInteraction } from '@/contexts/InteractionContext';
import { useModalKeyboard, useClickOutside, useFocusTrap } from '@/hooks/useInteraction';

const ModelViewer = lazy(() => import('../three-d/ModelViewer'));

/**
 * 建筑术语详情模态框组件
 * 支持无障碍访问、键盘导航、点击外部关闭
 */
export default function ArchitectureModal() {
    const { state, closeModal } = useInteraction();
    const modalRef = useRef<HTMLDivElement>(null);

    // 键盘事件监听（Escape键关闭）
    useModalKeyboard(closeModal);

    // 点击外部关闭
    useClickOutside(modalRef, closeModal);

    // 焦点陷阱
    useFocusTrap(state.modalOpen, modalRef);

    if (!state.modalContent) return null;

    const { term, title, description, technicalDetails, imageUrl } = state.modalContent;


    if (!state.modalOpen || !state.modalContent) return null;

    const modalContent = (
        <AnimatePresence>
            {/* Portal层 - 背景遮罩 */}
            <motion.div
                className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-title"
                aria-describedby="modal-description"
            >
                {/* 毛玻璃背景 */}
                <div
                    className="absolute inset-0 bg-gray-900/60 backdrop-blur-md"
                    onClick={closeModal}
                />

                {/* 模态框内容 -  全屏优化 */}
                <motion.div
                    ref={modalRef}
                    className="relative w-full max-w-6xl bg-tang-white rounded-xl shadow-2xl overflow-hidden"
                    style={{
                        maxHeight: '95vh',
                        width: '95vw',
                        willChange: 'transform, opacity',
                    }}
                    initial={{ opacity: 0, scale: 0.9, y: 30 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 30 }}
                    transition={{
                        type: 'spring',
                        damping: 25,
                        stiffness: 350,
                    }}
                >
                    {/* 关闭按钮 -  提高z-index确保可点击 */}
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            closeModal();
                        }}
                        className="absolute top-4 right-4 z-[10000] p-3 rounded-full bg-tang-white/95 hover:bg-tang-red hover:text-white transition-all duration-200 pointer-events-auto cursor-pointer shadow-lg"
                        aria-label="关闭对话框"
                        style={{ pointerEvents: 'auto' }}
                    >
                        <X size={24} />
                    </button>

                    
                    <div className="overflow-y-auto" style={{ maxHeight: '95vh' }}>
                        {/* ===== 上层：3D模型展示区 -  增大高度 ===== */}
                        {(term === '层叠斗拱' || term === '琉璃碧瓦' || term === '朱红立柱') && (
                            <div className="w-full relative" style={{ height: '600px' }}>
                                <Suspense fallback={<div className="h-full w-full bg-[#f8f4e9]" aria-label="3D 查看器加载中" />}>
                                    <ModelViewer
                                        modelPath={
                                            term === '层叠斗拱' ? '/models/dougong.glb' :
                                                term === '琉璃碧瓦' ? '/models/liuliwa.glb' :
                                                    '/models/lizhu.glb'
                                        }
                                        height="100%"
                                        backgroundColor="#f8f4e9"
                                        scale={2}
                                        showGrid={true}
                                    />
                                </Suspense>
                                {/* 渐变遮罩，平滑过渡到下层 */}
                                <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-b from-transparent to-tang-white" />
                            </div>
                        )}

                        {/* ===== 下层：文字说明区 ===== */}
                        <div className="p-8 md:p-10 lg:p-12">
                            {/* 标题区域 - 带装饰线 */}
                            <div className="mb-8">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-tang-ochre/40 to-transparent" />
                                    <span className="text-sm font-sans text-tang-ochre/70 tracking-widest">建筑技艺详解</span>
                                    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-tang-ochre/40 to-transparent" />
                                </div>
                                <h2
                                    id="modal-title"
                                    className="text-3xl md:text-4xl lg:text-5xl font-serif text-tang-red text-center"
                                >
                                    {term}
                                </h2>
                                <p className="text-lg md:text-xl text-tang-ochre text-center mt-3 font-medium">
                                    {title}
                                </p>
                            </div>

                            {/* 描述区域 - 卡片式设计 */}
                            <div
                                id="modal-description"
                                className="bg-gradient-to-br from-tang-ochre/5 to-tang-red/5 rounded-xl p-8 border border-tang-ochre/20 mb-8"
                            >
                                <p className="text-lg md:text-xl text-tang-black/80 leading-relaxed text-justify indent-8">
                                    {description}
                                </p>
                            </div>

                            {/* 技术细节 - 网格布局 */}
                            {technicalDetails && technicalDetails.length > 0 && (
                                <div className="mt-8">
                                    <div className="flex items-center gap-2 mb-6">
                                        <div className="w-1.5 h-8 bg-gradient-to-b from-tang-red to-tang-ochre rounded-full" />
                                        <h3 className="text-xl font-serif text-tang-ochre font-bold">
                                            营造技艺
                                        </h3>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {technicalDetails.map((detail, index) => (
                                            <div
                                                key={index}
                                                className="group bg-white/80 backdrop-blur-sm border border-tang-ochre/20 rounded-xl p-5 hover:border-tang-ochre/50 hover:shadow-lg transition-all duration-300"
                                            >
                                                <div className="flex items-start gap-4">
                                                    <span className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-tang-red to-tang-ochre text-white text-sm font-bold flex items-center justify-center mt-0.5 group-hover:scale-110 transition-transform">
                                                        {index + 1}
                                                    </span>
                                                    <span className="text-base md:text-lg text-tang-black/75 leading-relaxed">
                                                        {detail}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* 底部装饰 */}
                            <div className="mt-10 pt-8 border-t border-tang-ochre/20">
                                <p className="text-sm text-tang-black/40 text-center italic">
                                    唐代建筑文化 · 匠心传承千年
                                </p>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );


    return createPortal(modalContent, document.body);
}
