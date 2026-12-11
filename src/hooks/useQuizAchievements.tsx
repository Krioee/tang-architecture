import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import VisualIcon, { type VisualIconKey } from '@/components/common/VisualIcon';
import { LOCAL_STORAGE_KEYS, readStoredArray, writeStoredValue } from '@/lib/demoStorage';
import { getQuizAchievementId } from '@/lib/quizScoring';

export interface QuizAchievement {
    id: string;
    title: string;
    description: string;
    iconKey: VisualIconKey;
    icon?: string;
    unlocked: boolean;
    unlockedAt?: number;
}

interface UseQuizAchievementsReturn {
    achievements: QuizAchievement[];
    checkAndUnlockAchievement: (score: number, totalQuestions: number) => QuizAchievement | null;
    resetAchievements: () => void;
}

const DEFAULT_ACHIEVEMENTS: QuizAchievement[] = [
    {
        id: 'quiz_starter',
        title: '初探唐风',
        description: '在问答中答对1题，开启唐代建筑探索之旅',
        iconKey: 'sprout',
        unlocked: false,
    },
    {
        id: 'quiz_learner',
        title: '小试牛刀',
        description: '在问答中答对2题，逐步了解唐代建筑文化',
        iconKey: 'book',
        unlocked: false,
    },
    {
        id: 'quiz_basic',
        title: '略知一二',
        description: '在问答中答对3题，展现唐代建筑基础知识',
        iconKey: 'library',
        unlocked: false,
    },
    {
        id: 'quiz_advanced',
        title: '融会贯通',
        description: '在问答中答对4题，深入理解唐代建筑精髓',
        iconKey: 'target',
        unlocked: false,
    },
    {
        id: 'quiz_expert',
        title: '博古通今',
        description: '在问答中答对5题，堪称唐代建筑专家',
        iconKey: 'trophy',
        unlocked: false,
    },
];

const quizAchievementIconKeys: Record<string, VisualIconKey> = {
    quiz_starter: 'sprout',
    quiz_learner: 'book',
    quiz_basic: 'library',
    quiz_advanced: 'target',
    quiz_expert: 'trophy',
};

const normalizeQuizAchievements = (items: QuizAchievement[]): QuizAchievement[] =>
    items.map((achievement) => ({
        ...achievement,
        iconKey: achievement.iconKey || quizAchievementIconKeys[achievement.id] || 'award',
    }));

/**
 * 独立的问答成就管理 Hook
 * 完全独立于 FavoritesContext，自成一体
 */
export function useQuizAchievements(): UseQuizAchievementsReturn {
    const [achievements, setAchievements] = useState<QuizAchievement[]>(() => {
        type QuizAchievementState = Pick<QuizAchievement, 'id' | 'unlocked' | 'unlockedAt'>;
        const saved = readStoredArray(
            localStorage,
            LOCAL_STORAGE_KEYS.quizAchievements,
            (value): value is QuizAchievementState => {
                if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
                const item = value as Partial<QuizAchievementState>;
                return typeof item.id === 'string' && typeof item.unlocked === 'boolean' &&
                    (item.unlockedAt === undefined || typeof item.unlockedAt === 'number');
            },
        );
        const savedById = new Map((saved ?? []).map((item) => [item.id, item]));
        return normalizeQuizAchievements(DEFAULT_ACHIEVEMENTS.map((item) => {
            const state = savedById.get(item.id);
            return state ? { ...item, unlocked: state.unlocked, unlockedAt: state.unlockedAt } : { ...item };
        }));
    });

    // 持久化保存到 localStorage
    useEffect(() => {
        try {
            writeStoredValue(localStorage, LOCAL_STORAGE_KEYS.quizAchievements, achievements);
        } catch (error) {
            if (import.meta.env.DEV) {
                console.error('Failed to save quiz achievements:', error);
            }
        }
    }, [achievements]);

    /**
     * 检查并解锁成就
     * @param score 答对题数
     * @param totalQuestions 总题数
     * @returns 返回应该展示的成就，如果没有则返回 null
     */
    const checkAndUnlockAchievement = useCallback((score: number, totalQuestions: number): QuizAchievement | null => {
        const achievementId = getQuizAchievementId(score, totalQuestions);
        const achievementToShow = DEFAULT_ACHIEVEMENTS.find(a => a.id === achievementId) || null;

        // 如果没有对应的成就，返回 null
        if (!achievementToShow || achievements.some(a => a.id === achievementToShow.id && a.unlocked)) {
            return null;
        }

        // 更新成就的解锁状态（持久化记录）
        setAchievements(prev => {
            const updated = prev.map(achievement => {
                if (achievement.id === achievementToShow!.id && !achievement.unlocked) {
                    return {
                        ...achievement,
                        unlocked: true,
                        unlockedAt: Date.now(),
                    };
                }
                return achievement;
            });
            return updated;
        });

        // 创建带有当前时间戳的成就副本用于展示
        const displayAchievement: QuizAchievement = {
            ...achievementToShow,
            unlockedAt: Date.now(),
        };

        // 显示 Toast 通知 - 根据成就等级调整样式
        const isExpert = displayAchievement.id === 'quiz_expert';
        const isAdvanced = displayAchievement.id === 'quiz_advanced';
        const duration = isExpert ? 6000 : (isAdvanced ? 5000 : 4000);
        const borderStyle = isExpert ? '3px solid #D4AF37' : (isAdvanced ? '3px solid #F59E0B' : '2px solid #D4AF37');
        const boxShadowStyle = isExpert ? '0 20px 60px rgba(212, 175, 55, 0.5)' : (isAdvanced ? '0 15px 45px rgba(245, 158, 11, 0.4)' : '0 10px 30px rgba(212, 175, 55, 0.3)');

        toast(
            <div className="flex items-center gap-3">
                <VisualIcon iconKey={displayAchievement.iconKey} className="h-10 w-10 text-tang-ochre" />
                <div>
                    <p className="font-bold text-tang-red text-lg">问答成就解锁</p>
                    <p className="text-base font-medium">{displayAchievement.title}</p>
                    <p className="text-sm text-tang-black/60">{displayAchievement.description}</p>
                </div>
            </div>,
            {
                duration: duration,
                style: {
                    background: isExpert
                        ? 'linear-gradient(135deg, #fef3c7 0%, #fbbf24 50%, #f59e0b 100%)'
                        : isAdvanced
                            ? 'linear-gradient(135deg, #fef3c7 0%, #fde68a 80%, #fbbf24 100%)'
                            : 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
                    border: borderStyle,
                    boxShadow: boxShadowStyle,
                }
            }
        );

        // 返回应该展示的成就
        return displayAchievement;
    }, [achievements]);

    /**
     * 重置所有成就
     */
    const resetAchievements = useCallback(() => {
        setAchievements(DEFAULT_ACHIEVEMENTS);
        localStorage.removeItem(LOCAL_STORAGE_KEYS.quizAchievements);
        toast.info('问答成就已重置');
    }, []);

    return {
        achievements,
        checkAndUnlockAchievement,
        resetAchievements,
    };
}
