import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, X, CheckCircle2, XCircle, Trophy, RefreshCw, MessageCircle, Send, ScrollText, ListChecks, Clock3, Lightbulb } from 'lucide-react';
import { getRandomQuestions, type QuizQuestion } from '@/data/quizQuestions';
import { useModalKeyboard, useClickOutside, useFocusTrap } from '@/hooks/useInteraction';
import { useQuizAchievements, type QuizAchievement } from '@/hooks/useQuizAchievements';
import EnhancedAchievementAnimation from '@/components/achievement/EnhancedAchievementAnimation';
import VisualIcon from '@/components/common/VisualIcon';
import scrollBg from '@/assets/卷轴抠图背景.webp';
import { AIChatRequestError, requestAIChat } from '@/lib/aiClient';
import { describeAIChatError, type AIChatErrorState } from '@/lib/aiErrorDisplay';
import { scoreSubmittedAnswer } from '@/lib/quizScoring';

interface QuizModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

type QuizState = 'intro' | 'answering' | 'result';

export default function QuizModal({ open, onOpenChange }: QuizModalProps) {
    // 使用独立的问答成就 Hook，完全解耦于 FavoritesContext
    const { achievements, checkAndUnlockAchievement } = useQuizAchievements();
    const modalRef = useRef<HTMLDivElement>(null);

    const [showAchievementAnimation, setShowAchievementAnimation] = useState(false);
    const [pendingAchievement, setPendingAchievement] = useState<QuizAchievement | null>(null);


    useModalKeyboard(() => {
        if (open) handleClose();
    });


    useClickOutside(modalRef, () => {
        if (open) handleClose();
    });


    useFocusTrap(open, modalRef);

    // 移除之前的监听逻辑，改为直接通过返回值触发

    // 状态管理
    const [quizState, setQuizState] = useState<QuizState>('intro');
    const [questions, setQuestions] = useState<QuizQuestion[]>([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
    const [score, setScore] = useState(0);
    const [showExplanation, setShowExplanation] = useState(false);


    const [aiInput, setAiInput] = useState('');
    const [aiMessages, setAiMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([]);
    const [isAILoading, setIsAILoading] = useState(false);
    const [isAISlow, setIsAISlow] = useState(false);
    const [aiError, setAIError] = useState<(AIChatErrorState & { retryKind: 'initial' | 'followup' }) | null>(null);
    const aiMessagesEndRef = useRef<HTMLDivElement>(null);
    const aiRequestRef = useRef<AbortController | null>(null);
    const expertNoteTimerRef = useRef<number | null>(null);
    const aiSlowTimerRef = useRef<number | null>(null);

    const cancelAIWork = () => {
        aiRequestRef.current?.abort();
        aiRequestRef.current = null;
        if (expertNoteTimerRef.current !== null) {
            window.clearTimeout(expertNoteTimerRef.current);
            expertNoteTimerRef.current = null;
        }
        if (aiSlowTimerRef.current !== null) {
            window.clearTimeout(aiSlowTimerRef.current);
            aiSlowTimerRef.current = null;
        }
        setIsAISlow(false);
    };

    useEffect(() => () => {
        aiRequestRef.current?.abort();
        if (expertNoteTimerRef.current !== null) {
            window.clearTimeout(expertNoteTimerRef.current);
        }
        if (aiSlowTimerRef.current !== null) {
            window.clearTimeout(aiSlowTimerRef.current);
        }
    }, []);

    // 初始化题目
    const startQuiz = () => {
        const randomQuestions = getRandomQuestions(5);
        setQuestions(randomQuestions);
        setCurrentQuestionIndex(0);
        setSelectedAnswers([]);
        setScore(0);
        setShowExplanation(false);
        setQuizState('answering');
    };

    // 选择答案
    const handleSelectAnswer = (answerIndex: number) => {
        if (showExplanation) return; // 已显示解析时不允许修改

        const newAnswers = [...selectedAnswers];
        newAnswers[currentQuestionIndex] = answerIndex;
        setSelectedAnswers(newAnswers);
    };

    // 提交答案
    const handleSubmitAnswer = () => {
        const currentQuestion = questions[currentQuestionIndex];
        const isCorrect = selectedAnswers[currentQuestionIndex] === currentQuestion.correctAnswer;

        setScore(prev => scoreSubmittedAnswer(
            prev,
            selectedAnswers[currentQuestionIndex],
            currentQuestion.correctAnswer,
        ));

        setShowExplanation(true);
    };

    // 下一题
    const handleNextQuestion = () => {
        cancelAIWork();
        setIsAILoading(false);
        setAiMessages([]);
        setAiInput('');
        setAIError(null);

        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
            setShowExplanation(false);
        } else {
            // 答题完成，计算成就
            calculateAchievements();
            setQuizState('result');
        }
    };

    // 计算成就 - 答题完成后自动触发
    const calculateAchievements = () => {
        // 调用独立的成就检查函数，获取应该展示的成就
        const achievementToShow = checkAndUnlockAchievement(score, questions.length);

        // 如果有成就需要展示，立即显示动画
        if (achievementToShow) {
            setPendingAchievement(achievementToShow);
            setShowAchievementAnimation(true);
        }
    };

    // 重置测验
    const resetQuiz = () => {
        cancelAIWork();
        setQuizState('intro');
        setQuestions([]);
        setCurrentQuestionIndex(0);
        setSelectedAnswers([]);
        setScore(0);
        setShowExplanation(false);
        setAiMessages([]);
        setAiInput('');
        setAIError(null);
        setIsAISlow(false);
        // 清理可能残留的成就动画状态，避免下次打开测验时直接叠加在首屏上
        setShowAchievementAnimation(false);
        setPendingAchievement(null);
    };

    // 关闭弹窗
    const handleClose = () => {
        resetQuiz();
        onOpenChange(false);
    };

    // 当前题目
    const currentQuestion = questions[currentQuestionIndex];
    const progress = ((currentQuestionIndex + 1) / questions.length) * 100;


    useEffect(() => {
        aiMessagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [aiMessages, isAILoading]);


    const handleAskAI = async (isRetry = false) => {
        if (!currentQuestion || isAILoading) return;

        // 如果已经有对话记录，不重复添加
        if (aiMessages.length === 0 || isRetry) {
            setAIError(null);

            if (currentQuestion.aiExpertNote) {
                setAiMessages([{ role: 'user', content: `请讲解：${currentQuestion.question}` }]);
                setIsAILoading(true);
                // 模拟打字机效果，延迟600ms显示
                expertNoteTimerRef.current = window.setTimeout(() => {
                    setAiMessages(prev => [...prev, { role: 'assistant', content: currentQuestion.aiExpertNote! }]);
                    setIsAILoading(false);
                    expertNoteTimerRef.current = null;
                }, 600);
                return;
            }


            const userDisplayMessage = `请讲解一下这道题涉及的知识点：${currentQuestion.question}`;


            const correctAnswerLetter = String.fromCharCode(65 + currentQuestion.correctAnswer);
            const correctOptionText = currentQuestion.options[currentQuestion.correctAnswer];


            const aiContextMessage = `题目：${currentQuestion.question}
选项：${currentQuestion.options.map((o, i) => `${String.fromCharCode(65 + i)}. ${o}`).join('，')}
正确答案：${correctAnswerLetter}（${correctOptionText}）`;

            // 用户端只显示简洁消息
            setAiMessages([{ role: 'user', content: userDisplayMessage }]);
            setIsAILoading(true);

            const controller = new AbortController();
            aiRequestRef.current = controller;
            aiSlowTimerRef.current = window.setTimeout(() => setIsAISlow(true), 8_000);
            try {
                // 讲解人格由服务端管理（persona: quiz-explainer），客户端不再传 system prompt。
                const assistantContent = await requestAIChat({
                    persona: "quiz-explainer",
                    messages: [
                        {
                            role: "user",
                            content: `题目：唐代木构建筑最主要的连接方式是？\n选项：A. 铁钉连接，B. 榫卯连接，C. 胶水粘合，D. 绳索捆绑\n正确答案：B（榫卯连接）`
                        },
                        {
                            role: "assistant",
                            content: `榫卯连接是唐代木构建筑的核心技术。

通过凸出的“榫头”和凹入的“卯眼”精确咬合，不用一钉一铆。这种方式不仅美观，更具有极强的抗震能力——地震时可以通过微小形变吸收能量，使建筑“晃而不倒”。`
                        },
                        { role: "user", content: aiContextMessage }
                    ],
                    temperature: 0.5,
                    frequencyPenalty: 0.3,
                    maxTokens: 180,
                }, { signal: controller.signal });

                let assistantMessage = assistantContent;

                assistantMessage = assistantMessage
                    // 1. 去掉开头可能出现的 A. B. 或 答案是：
                    .replace(/^(正确答案|答案|选项)?[:：\s]*[A-D][.。、\s]*/g, '')
                    // 2. 去掉重复的标点
                    .replace(/([，。！？,!?])\1+/g, '$1')
                    // 3. 去掉夹杂在文字中的孤立字母（如 D坊制 -> 坊制）
                    .replace(/\s[A-D]\s/g, '')
                    .replace(/([^\w])[A-D]([^\w])/g, '$1$2')
                    .trim();


                if (assistantMessage.length > 180) {
                    const lastPeriod = assistantMessage.lastIndexOf('。', 180);
                    if (lastPeriod > 80) {
                        assistantMessage = assistantMessage.substring(0, lastPeriod + 1);
                    } else {
                        assistantMessage = assistantMessage.substring(0, 180);
                    }
                }

                setAiMessages(prev => [...prev, { role: 'assistant', content: assistantMessage }]);
            } catch (error) {
                if (!controller.signal.aborted && !(error instanceof AIChatRequestError && error.code === 'REQUEST_CANCELLED')) {
                    setAIError({ ...describeAIChatError(error, userDisplayMessage), retryKind: 'initial' });
                }
            } finally {
                if (aiSlowTimerRef.current !== null) {
                    window.clearTimeout(aiSlowTimerRef.current);
                    aiSlowTimerRef.current = null;
                }
                if (aiRequestRef.current === controller) {
                    aiRequestRef.current = null;
                    setIsAILoading(false);
                    setIsAISlow(false);
                }
            }
        }
    };


    const handleSendAIMessage = async (retryMessage?: string) => {
        const isRetry = typeof retryMessage === 'string';
        const pendingMessage = isRetry ? retryMessage : aiInput.trim();
        if (!pendingMessage || isAILoading) return;

        const userMsg = pendingMessage;
        if (!isRetry) {
            setAiMessages(prev => [...prev, { role: 'user', content: userMsg }]);
            setAiInput('');
        }
        setAIError(null);
        setIsAILoading(true);

        const controller = new AbortController();
        aiRequestRef.current?.abort();
        aiRequestRef.current = controller;
        aiSlowTimerRef.current = window.setTimeout(() => setIsAISlow(true), 8_000);
        try {
            const recentMessages = aiMessages.slice(-4).map(m => ({
                role: m.role,
                content: m.content.substring(0, 100)
            }));

            const assistantContent = await requestAIChat({
                persona: "quiz-explainer",
                messages: [
                    ...recentMessages,
                    { role: "user", content: userMsg }
                ],
                temperature: 0.3,
                frequencyPenalty: 0.7,
                presencePenalty: 0.2,
                maxTokens: 180,
            }, { signal: controller.signal });

            let assistantMessage = assistantContent;

            assistantMessage = assistantMessage
                // 1. 去掉开头可能出现的 A. B. 或 答案是：
                .replace(/^(正确答案|答案|选项)?[:：\s]*[A-D][.。、\s]*/g, '')
                // 2. 去掉重复的标点
                .replace(/([，。！？,!?])\1+/g, '$1')
                // 3. 去掉夹杂在文字中的孤立字母
                .replace(/\s[A-D]\s/g, '')
                .replace(/([^\w])[A-D]([^\w])/g, '$1$2')
                .trim();


            if (assistantMessage.length > 180) {
                const lastPeriod = assistantMessage.lastIndexOf('。', 180);
                if (lastPeriod > 80) {
                    assistantMessage = assistantMessage.substring(0, lastPeriod + 1);
                } else {
                    assistantMessage = assistantMessage.substring(0, 180);
                }
            }

            setAiMessages(prev => [...prev, { role: 'assistant', content: assistantMessage }]);
        } catch (error) {
            if (!controller.signal.aborted && !(error instanceof AIChatRequestError && error.code === 'REQUEST_CANCELLED')) {
                setAIError({ ...describeAIChatError(error, userMsg), retryKind: 'followup' });
            }
        } finally {
            if (aiSlowTimerRef.current !== null) {
                window.clearTimeout(aiSlowTimerRef.current);
                aiSlowTimerRef.current = null;
            }
            if (aiRequestRef.current === controller) {
                aiRequestRef.current = null;
                setIsAILoading(false);
                setIsAISlow(false);
            }
        }
    };

    return (
        <AnimatePresence>
            {open && (
                <>
                    {/* 背景遮罩 */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={handleClose}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9998]"
                        style={{ pointerEvents: 'auto' }}
                    />

                    {/* 弹窗内容 */}
                    <motion.div
                        ref={modalRef}
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        transition={{ type: "spring", damping: 25, stiffness: 300 }}
                        className="fixed inset-2 md:inset-6 lg:inset-12 flex items-center justify-center z-[9999]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div
                            className="relative w-[750px] h-[680px] md:w-[850px] md:h-[750px] lg:w-[950px] lg:h-[820px] drop-shadow-2xl flex flex-col bg-transparent"
                            style={{ backgroundImage: `url(${scrollBg})`, backgroundSize: '100% 100%', backgroundPosition: 'center' }}
                        >
                            {/* 关闭按钮 */}
                            <button
                                onClick={handleClose}
                                className="absolute top-10 right-14 md:top-12 md:right-20 lg:top-16 lg:right-24 z-10 p-2 rounded-full bg-tang-red/80 hover:bg-tang-red transition-colors shadow-md"
                            >
                                <X className="w-5 h-5 text-white" />
                            </button>

                            {/* 内容区域 - 可滚动 */}
                            <div className="flex-1 overflow-y-auto px-16 pt-20 pb-14 md:px-24 md:pt-24 md:pb-16 lg:px-32 lg:pt-32 lg:pb-24">
                                <div className="max-w-3xl mx-auto">
                                    <AnimatePresence mode="wait">
                                        {/* 介绍页面 */}
                                        {quizState === 'intro' && (
                                            <motion.div
                                                key="intro"
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, x: 20 }}
                                                className="text-center space-y-6"
                                            >
                                                <ScrollText className="mx-auto mb-4 h-16 w-16 text-tang-ochre" />
                                                <h2 className="text-2xl md:text-3xl font-serif text-tang-red font-bold">
                                                    唐代建筑知识问答
                                                </h2>
                                                <p className="text-tang-black/70 text-lg leading-relaxed">
                                                    通过5道趣味题目，测试您对唐代建筑和白居易生平的了解程度。
                                                    <br />
                                                    答对越多，解锁的成就越丰富！
                                                </p>

                                                <div className="bg-tang-ochre/10 rounded-lg p-4 text-left space-y-2 max-w-md mx-auto">
                                                    <p className="text-sm text-tang-black/70">
                                                        <span className="inline-flex items-center gap-1.5 font-medium text-tang-ochre">
                                                            <ListChecks className="h-4 w-4" />
                                                            题目数量：
                                                        </span>5道题
                                                    </p>
                                                    <p className="text-sm text-tang-black/70">
                                                        <span className="inline-flex items-center gap-1.5 font-medium text-tang-ochre">
                                                            <Clock3 className="h-4 w-4" />
                                                            答题时间：
                                                        </span>不限时
                                                    </p>
                                                    <p className="text-sm text-tang-black/70">
                                                        <span className="inline-flex items-center gap-1.5 font-medium text-tang-ochre">
                                                            <Trophy className="h-4 w-4" />
                                                            成就奖励：
                                                        </span>根据得分解锁
                                                    </p>
                                                </div>

                                                <button
                                                    onClick={startQuiz}
                                                    className="px-8 py-3 bg-gradient-to-r from-tang-red to-tang-ochre text-white font-medium rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-300"
                                                >
                                                    开始答题
                                                </button>
                                            </motion.div>
                                        )}

                                        {/* 答题页面 */}
                                        {quizState === 'answering' && currentQuestion && (
                                            <motion.div
                                                key="answering"
                                                initial={{ opacity: 0, x: 20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, x: -20 }}
                                                className="grid grid-cols-1 lg:grid-cols-3 gap-6"
                                            >
                                                {/* 左侧：答题卡 */}
                                                <div className="lg:col-span-2 space-y-6">
                                                    {/* 进度条 */}
                                                    <div className="space-y-2">
                                                        <div className="flex justify-between text-sm text-tang-black/60">
                                                            <span>进度</span>
                                                            <span>{currentQuestionIndex + 1} / {questions.length}</span>
                                                        </div>
                                                        <div className="h-2 bg-tang-ochre/20 rounded-full overflow-hidden">
                                                            <motion.div
                                                                initial={{ width: 0 }}
                                                                animate={{ width: `${progress}%` }}
                                                                className="h-full bg-gradient-to-r from-tang-red to-tang-ochre"
                                                            />
                                                        </div>
                                                    </div>

                                                    {/* 题目 */}
                                                    <div className="space-y-4">
                                                        <div className="flex items-start justify-between gap-4">
                                                            <h3 className="text-xl font-serif text-tang-red font-medium leading-relaxed flex-1">
                                                                {currentQuestion.question}
                                                            </h3>

                                                            <button
                                                                onClick={() => void handleAskAI(false)}
                                                                disabled={isAILoading || aiMessages.length > 0}
                                                                className="flex-shrink-0 px-3 py-1.5 bg-gradient-to-r from-tang-ochre to-tang-red text-white rounded-lg hover:shadow-md transition-all duration-300 flex items-center gap-1.5 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                                                title="向乐天请教这道题"
                                                            >
                                                                <MessageCircle className="w-4 h-4" />
                                                                <span>问问乐天</span>
                                                            </button>
                                                        </div>

                                                        {/* 选项 */}
                                                        <div className="space-y-3">
                                                            {currentQuestion.options.map((option, index) => {
                                                                const isSelected = selectedAnswers[currentQuestionIndex] === index;
                                                                const isCorrect = index === currentQuestion.correctAnswer;
                                                                const showResult = showExplanation;

                                                                let buttonClass = "w-full p-4 text-left rounded-lg border-2 transition-all duration-300 ";

                                                                if (showResult) {
                                                                    if (isCorrect) {
                                                                        buttonClass += "border-green-500 bg-green-50";
                                                                    } else if (isSelected && !isCorrect) {
                                                                        buttonClass += "border-red-500 bg-red-50";
                                                                    } else {
                                                                        buttonClass += "border-tang-ochre/20 opacity-50";
                                                                    }
                                                                } else {
                                                                    buttonClass += isSelected
                                                                        ? "border-tang-red bg-tang-red/5"
                                                                        : "border-tang-ochre/20 hover:border-tang-ochre/50 hover:bg-tang-ochre/5";
                                                                }

                                                                return (
                                                                    <button
                                                                        key={index}
                                                                        onClick={() => handleSelectAnswer(index)}
                                                                        disabled={showResult}
                                                                        className={buttonClass}
                                                                    >
                                                                        <div className="flex items-center gap-3">
                                                                            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${showResult && isCorrect
                                                                                ? 'border-green-500 bg-green-500 text-white'
                                                                                : showResult && isSelected && !isCorrect
                                                                                    ? 'border-red-500 bg-red-500 text-white'
                                                                                    : isSelected
                                                                                        ? 'border-tang-red bg-tang-red text-white'
                                                                                        : 'border-tang-ochre/40'
                                                                                }`}>
                                                                                {showResult && isCorrect && <CheckCircle2 className="w-4 h-4" />}
                                                                                {showResult && isSelected && !isCorrect && <XCircle className="w-4 h-4" />}
                                                                                {!showResult && isSelected && <div className="w-2 h-2 bg-white rounded-full" />}
                                                                            </div>
                                                                            <span className="text-tang-black/80">{option}</span>
                                                                        </div>
                                                                    </button>
                                                                );
                                                            })}
                                                        </div>
                                                    </div>

                                                    {/* 答案解析 */}
                                                    {showExplanation && (
                                                        <motion.div
                                                            initial={{ opacity: 0, y: 10 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded"
                                                        >
                                                            <p className="text-sm text-blue-900">
                                                                <span className="inline-flex items-center gap-1.5 font-medium">
                                                                    <Lightbulb className="h-4 w-4" />
                                                                    解析：
                                                                </span>
                                                                {currentQuestion.explanation}
                                                            </p>
                                                        </motion.div>
                                                    )}

                                                    {/* 操作按钮 */}
                                                    <div className="flex justify-end gap-3 pt-4">
                                                        {!showExplanation ? (
                                                            <button
                                                                onClick={handleSubmitAnswer}
                                                                disabled={selectedAnswers[currentQuestionIndex] === undefined}
                                                                className="px-6 py-2 bg-tang-red text-white rounded-lg hover:bg-tang-red/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                                            >
                                                                提交答案
                                                            </button>
                                                        ) : (
                                                            <button
                                                                onClick={handleNextQuestion}
                                                                className="px-6 py-2 bg-tang-ochre text-white rounded-lg hover:bg-tang-ochre/90 transition-colors"
                                                            >
                                                                {currentQuestionIndex < questions.length - 1 ? '下一题' : '查看结果'}
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* 右侧：乐天问答区 */}
                                                <div className="lg:col-span-1 border-l border-tang-ochre/20 pl-0 lg:pl-6 flex flex-col h-[500px]">
                                                    <div className="flex items-center gap-2 mb-3 pb-2 border-b border-tang-ochre/20">
                                                        <MessageCircle className="w-5 h-5 text-tang-ochre" />
                                                        <h4 className="font-serif text-tang-red font-medium">与乐天对话</h4>
                                                    </div>

                                                    {/* 问答消息列表 */}
                                                    <div className="flex-1 overflow-y-auto space-y-3 mb-3">
                                                        {aiMessages.length === 0 ? (
                                                            <div className="text-center py-8 text-tang-black/40 text-sm">
                                                                <p>点击“问问乐天”按钮</p>
                                                                <p>向乐天请教这道题</p>
                                                            </div>
                                                        ) : (
                                                            aiMessages.map((msg, idx) => (
                                                                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                                                    <div className={`max-w-[90%] rounded-lg px-3 py-2 text-xs leading-relaxed ${msg.role === 'user'
                                                                        ? 'bg-tang-red text-tang-white'
                                                                        : 'bg-tang-ochre/10 text-tang-black/80 border border-tang-ochre/20'
                                                                        }`}>
                                                                        {msg.content}
                                                                    </div>
                                                                </div>
                                                            ))
                                                        )}
                                                        {isAILoading && (
                                                            <div className="flex justify-start">
                                                                <div className="bg-tang-ochre/10 rounded-lg px-3 py-2 text-xs text-tang-black/50 border border-tang-ochre/20">
                                                                    {isAISlow ? '响应较慢，仍在等待真实模型...' : '思考中...'}
                                                                </div>
                                                            </div>
                                                        )}
                                                        {aiError && !isAILoading && (
                                                            <div className="rounded-lg border border-tang-red/30 bg-tang-red/5 p-3" role="alert">
                                                                <div className="flex items-start gap-2">
                                                                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-tang-red" />
                                                                    <div className="min-w-0">
                                                                        <p className="text-xs font-semibold text-tang-red">{aiError.title}</p>
                                                                        <p className="mt-1 text-xs text-tang-black/60">{aiError.message}</p>
                                                                        <p className="mt-2 rounded bg-white/70 px-2 py-1.5 text-xs text-tang-black/65">原问题：{aiError.question}</p>
                                                                        <button
                                                                            type="button"
                                                                            className="mt-2 inline-flex items-center gap-1 rounded bg-tang-red px-2.5 py-1.5 text-xs text-white"
                                                                            onClick={() => void (aiError.retryKind === 'initial'
                                                                                ? handleAskAI(true)
                                                                                : handleSendAIMessage(aiError.question))}
                                                                        >
                                                                            <RefreshCw className="h-3 w-3" />
                                                                            重新提问
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        )}
                                                        <div ref={aiMessagesEndRef} />
                                                    </div>

                                                    {/* 输入框 */}
                                                    <div className="flex gap-2">
                                                        <input
                                                            value={aiInput}
                                                            onChange={(e) => setAiInput(e.target.value)}
                                                            onKeyDown={(e) => e.key === 'Enter' && void handleSendAIMessage()}
                                                            placeholder="继续提问..."
                                                            className="flex-1 bg-tang-white border border-tang-ochre/30 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-tang-red transition-colors"
                                                            disabled={isAILoading}
                                                        />
                                                        <button
                                                            onClick={() => void handleSendAIMessage()}
                                                            disabled={isAILoading || !aiInput.trim()}
                                                            className="px-3 py-2 bg-tang-red text-tang-white rounded-lg hover:bg-tang-red/90 disabled:opacity-50 transition-all"
                                                        >
                                                            <Send size={14} />
                                                        </button>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}

                                        {/* 结果页面 */}
                                        {quizState === 'result' && (
                                            <motion.div
                                                key="result"
                                                initial={{ opacity: 0, scale: 0.9 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                className="text-center space-y-6"
                                            >
                                                <VisualIcon
                                                    iconKey={score >= 4 ? 'trophy' : score >= 3 ? 'party' : 'library'}
                                                    className="mx-auto mb-4 h-16 w-16 text-tang-ochre"
                                                />

                                                <h2 className="text-2xl md:text-3xl font-serif text-tang-red font-bold">
                                                    答题完成！
                                                </h2>

                                                <div className="bg-gradient-to-br from-tang-ochre/10 to-tang-red/10 rounded-xl p-6 space-y-4">
                                                    <div className="text-5xl font-bold text-tang-red">
                                                        {score} / {questions.length}
                                                    </div>
                                                    <p className="text-tang-black/70">
                                                        {score >= 5 ? '太棒了！您是唐代建筑专家！' :
                                                            score >= 4 ? '非常出色！对唐代建筑很有了解！' :
                                                                score >= 3 ? '不错！继续探索会有更多收获！' :
                                                                    '加油！多逛逛各个页面会更了解哦！'}
                                                    </p>
                                                </div>

                                                {/* 成就提示 */}
                                                {score >= 1 && (
                                                    <div className="bg-yellow-50 border-2 border-yellow-400 rounded-lg p-4 flex items-center gap-3">
                                                        <Trophy className="w-8 h-8 text-yellow-600" />
                                                        <div className="text-left">
                                                            <p className="font-medium text-yellow-900">对应成就已记录</p>
                                                            <p className="text-sm text-yellow-700">
                                                                {score === 5 ? '恭喜获得「博古通今」专家成就！' :
                                                                    score === 4 ? '恭喜获得「融会贯通」进阶成就！' :
                                                                        score === 3 ? '恭喜获得「略知一二」基础成就！' :
                                                                            score === 2 ? '恭喜获得「小试牛刀」学习者成就！' :
                                                                                '恭喜获得「初探唐风」入门成就！'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                )}

                                                <div className="flex gap-3 justify-center">
                                                    <button
                                                        onClick={resetQuiz}
                                                        className="px-6 py-2 border-2 border-tang-ochre text-tang-ochre rounded-lg hover:bg-tang-ochre/10 transition-colors flex items-center gap-2"
                                                    >
                                                        <RefreshCw className="w-4 h-4" />
                                                        重新答题
                                                    </button>
                                                    <button
                                                        onClick={handleClose}
                                                        className="px-6 py-2 bg-tang-red text-white rounded-lg hover:bg-tang-red/90 transition-colors"
                                                    >
                                                        关闭
                                                    </button>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </div>

                            {/* 成就解锁动画 - 自动显示 */}
                            {showAchievementAnimation && pendingAchievement && (
                                <EnhancedAchievementAnimation
                                    achievement={pendingAchievement}
                                    onClose={() => {
                                        setShowAchievementAnimation(false);
                                        setPendingAchievement(null);
                                    }}
                                />
                            )}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
