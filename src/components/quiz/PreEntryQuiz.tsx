import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { X, CheckCircle2, XCircle, Scroll, Lightbulb, Gift, BookOpen, Sparkles } from "lucide-react";
import scrollBg from '@/assets/卷轴抠图背景.webp';

interface QuizOption {
    id: string;
    text: string;
}

interface UnlockContent {
    title: string;
    description: string;
    type: '3d-model' | 'diagram' | 'annotation';
}

interface QuizQuestion {
    id: string;
    question: string;
    options: QuizOption[];
    correctAnswer: string;
    correctFeedback: string;
    wrongFeedback: string;
    hint?: string;
    unlockContent?: UnlockContent;
}

interface QuizOption {
    id: string;
    text: string;
}

interface QuizConfig {
    questions: QuizQuestion[];
}

interface PreEntryQuizProps {
    config: QuizConfig;
    onCorrect: () => void;
    onWrong: () => void;
    onClose: () => void;
}

export default function PreEntryQuiz({ config, onCorrect, onWrong, onClose }: PreEntryQuizProps) {

    const [currentQuestion] = useState(() => {
        const randomIndex = Math.floor(Math.random() * config.questions.length);
        return config.questions[randomIndex];
    });

    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [isAnswered, setIsAnswered] = useState(false);
    const [showResult, setShowResult] = useState(false);
    const [showHint, setShowHint] = useState(false);

    // 自动显示结果
    useEffect(() => {
        if (selectedOption && !isAnswered) {
            setIsAnswered(true);
            const timer = window.setTimeout(() => setShowResult(true), 300);
            return () => window.clearTimeout(timer);
        }
    }, [selectedOption, isAnswered]);

    const handleOptionClick = (optionId: string) => {
        if (isAnswered) return;
        setSelectedOption(optionId);
    };

    const handleContinue = () => {
        if (selectedOption === currentQuestion.correctAnswer) {
            onCorrect();
        } else {
            onWrong();
        }
        onClose();
    };

    const isCorrect = selectedOption === currentQuestion.correctAnswer;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[200] bg-tang-black/60 backdrop-blur-sm flex items-center justify-center p-4"
                onClick={onClose}
            >
                {/* 主容器 - 唐代书卷样式 */}
                <motion.div
                    initial={{ scale: 0.9, y: 20, opacity: 0 }}
                    animate={{ scale: 1, y: 0, opacity: 1 }}
                    exit={{ scale: 0.9, y: 20, opacity: 0 }}
                    transition={{ type: "spring", damping: 25, stiffness: 300 }}
                    className="relative w-[680px] h-[620px] shadow-2xl bg-transparent" style={{ backgroundImage: `url(${scrollBg})`, backgroundSize: '100% 100%', backgroundPosition: 'center' }}
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* 关闭按钮 */}
                    <button
                        onClick={onClose}
                        className="absolute top-10 right-14 z-10 p-2 rounded-full bg-tang-red/80 hover:bg-tang-red transition-colors shadow-md"
                        aria-label="关闭问答"
                    >
                        <X className="w-5 h-5 text-white" />
                    </button>

                    {/* 内部滚动区域 - 避开上下木轴，内容居中并保持原有宽度 */}
                    <div className="h-full overflow-y-auto mx-auto px-10 py-28 max-w-lg" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                        {/* 隐藏 WebKit 滚动条 */}
                        <style>{`.scroll-container::-webkit-scrollbar { display: none; }`}</style>
                        <div className="relative space-y-4">
                            {/* 标题区 */}
                            <div className="mb-6 text-center">
                                <h3 className="text-xl md:text-2xl font-serif text-tang-red leading-relaxed">
                                    {currentQuestion.question}
                                </h3>
                            </div>

                            {/* 选项区域 - 玉珏形状按钮 */}
                            <div className="space-y-3 mb-6">
                                {currentQuestion.options.map((option, index) => {
                                    const isSelected = selectedOption === option.id;
                                    const isCorrectOption = option.id === currentQuestion.correctAnswer;
                                    const showCorrectness = showResult && isSelected;

                                    return (
                                        <motion.button
                                            key={option.id}
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: index * 0.1 }}
                                            onClick={() => handleOptionClick(option.id)}
                                            disabled={isAnswered}
                                            className={`
                                            w-full px-6 py-4 rounded-full border-2 transition-all duration-300
                                            flex items-center justify-between group
                                            ${!isAnswered && !isSelected
                                                    ? 'bg-white/20 border-[#D4AF37]/40 hover:border-[#D4AF37] hover:bg-white/40 hover:shadow-md'
                                                    : ''}
                                            ${isSelected && !showResult
                                                    ? 'bg-[#D4AF37]/10 border-[#D4AF37] shadow-md'
                                                    : ''}
                                            ${showCorrectness && isCorrect
                                                    ? 'bg-green-500/20 border-green-500 shadow-lg'
                                                    : ''}
                                            ${showCorrectness && !isCorrect
                                                    ? 'bg-red-500/20 border-red-500 shadow-lg'
                                                    : ''}
                                            ${isAnswered && !isSelected && option.id === currentQuestion.correctAnswer
                                                    ? 'bg-green-500/10 border-green-400/50'
                                                    : ''}
                                            ${isAnswered ? 'cursor-default' : 'cursor-pointer'}
                                        `}
                                        >
                                            <span className={`font-serif text-base ${showCorrectness && isCorrect ? 'text-green-700' :
                                                    showCorrectness && !isCorrect ? 'text-red-700' :
                                                        'text-tang-black/80'
                                                }`}>
                                                {option.text}
                                            </span>

                                            {/* 状态图标 */}
                                            {showCorrectness && isCorrect && (
                                                <CheckCircle2 className="w-5 h-5 text-green-600" />
                                            )}
                                            {showCorrectness && !isCorrect && (
                                                <XCircle className="w-5 h-5 text-red-600" />
                                            )}
                                        </motion.button>
                                    );
                                })}
                            </div>

                            
                            {!isAnswered && currentQuestion.hint && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="mb-4"
                                >
                                    <button
                                        onClick={() => setShowHint(!showHint)}
                                        className="w-full py-2 px-4 bg-amber-50/80 hover:bg-amber-100/80 border border-amber-300/50 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 group"
                                    >
                                        <Lightbulb className={`w-5 h-5 transition-colors ${showHint ? 'text-amber-600' : 'text-amber-500 group-hover:text-amber-600'
                                            }`} />
                                        <span className={`text-sm font-medium transition-colors ${showHint ? 'text-amber-700' : 'text-amber-600 group-hover:text-amber-700'
                                            }`}>
                                            {showHint ? '隐藏提示' : '查看提示'}
                                        </span>
                                    </button>

                                    {/* 提示内容 */}
                                    <AnimatePresence>
                                        {showHint && (
                                            <motion.div
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: 'auto' }}
                                                exit={{ opacity: 0, height: 0 }}
                                                transition={{ duration: 0.3 }}
                                                className="mt-2 p-3 bg-amber-50/60 border border-amber-200/50 rounded-lg overflow-hidden"
                                            >
                                                <p className="text-sm text-amber-800 leading-relaxed">
                                                    {currentQuestion.hint}
                                                </p>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </motion.div>
                            )}

                            {/* 反馈区域 */}
                            <AnimatePresence mode="wait">
                                {showResult && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className={`p-4 rounded-lg mb-4 ${isCorrect ? 'bg-green-50/80 border border-green-200' : 'bg-amber-50/80 border border-amber-200'
                                            }`}
                                    >
                                        <p className={`text-sm font-serif leading-relaxed ${isCorrect ? 'text-green-800' : 'text-amber-800'
                                            }`}>
                                            {isCorrect ? currentQuestion.correctFeedback : currentQuestion.wrongFeedback}
                                        </p>

                                        {/* 解锁内容提示 */}
                                        {isCorrect && currentQuestion.unlockContent && (
                                            <div className="mt-3 pt-3 border-t border-green-200">
                                                <p className="text-xs font-medium text-green-700 mb-1">
                                                    <span className="inline-flex items-center gap-1">
                                                        <Gift className="h-3.5 w-3.5" />
                                                        已解锁隐藏内容：
                                                    </span>
                                                </p>
                                                <p className="text-xs text-green-600">
                                                    {currentQuestion.unlockContent.title}
                                                </p>
                                            </div>
                                        )}
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* 继续按钮 */}
                            <AnimatePresence>
                                {showResult && (
                                    <motion.button
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.9 }}
                                        onClick={handleContinue}
                                        className={`
                                        w-full py-3 rounded-full font-serif text-base transition-all duration-300
                                        ${isCorrect
                                                ? 'bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white shadow-lg hover:shadow-xl'
                                                : 'bg-gradient-to-r from-tang-ochre to-tang-red hover:from-tang-red hover:to-tang-ochre-dark text-white shadow-lg hover:shadow-xl'}
                                    `}
                                    >
                                        <span className="inline-flex items-center justify-center gap-2">
                                            {isCorrect ? <Sparkles className="h-4 w-4" /> : <BookOpen className="h-4 w-4" />}
                                            {isCorrect ? '进入探索' : '进入学习'}
                                        </span>
                                    </motion.button>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
