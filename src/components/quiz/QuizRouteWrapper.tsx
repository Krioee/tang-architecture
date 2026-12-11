import { useState, useEffect, memo } from "react";
import * as React from "react";
import PreEntryQuiz from "@/components/quiz/PreEntryQuiz";
import { useFavorites } from "@/contexts/FavoritesContext";
import type { Building } from "@/data/buildings";
import { getQuizSeenKey } from "@/lib/demoStorage";

interface QuizRouteWrapperProps {
    building: Building;
    children: React.ReactNode;
}

interface QuizInjectedProps {
    showQuiz?: boolean;
    hasSeenQuiz?: boolean;
    onOpenQuiz?: () => void;
}

const QuizRouteWrapper = memo(function QuizRouteWrapper({ building, children }: QuizRouteWrapperProps) {
    const { collectBookmark } = useFavorites();
    const [showQuiz, setShowQuiz] = useState(false);
    const [hasSeenQuiz, setHasSeenQuiz] = useState(false);

    // 检查是否已经看过这个建筑的问答（使用 sessionStorage）
    useEffect(() => {
        const quizSeenKey = getQuizSeenKey(building.id);
        const hasSeen = sessionStorage.getItem(quizSeenKey);

        if (hasSeen) {
            setHasSeenQuiz(true);
        }
    }, [building.id]);

    const handleCorrect = () => {
        // 答对了，标记为已看过
        const quizSeenKey = getQuizSeenKey(building.id);
        sessionStorage.setItem(quizSeenKey, 'true');
        setHasSeenQuiz(true);
        setShowQuiz(false);


        const bookmarkMap: Record<string, string> = {
            'minju': 'minju-rent',
            'guanshi': 'guanshi-menji',
            'zhaidi': 'zhaidi-borrowed-scenery',
            'yuanlin': 'yuanlin-lotus-stone',
        };

        const bookmarkId = bookmarkMap[building.id];
        if (bookmarkId) {
            collectBookmark(bookmarkId);
        }
    };

    const handleWrong = () => {
        // 答错了，也标记为已看过（避免重复打扰）
        const quizSeenKey = getQuizSeenKey(building.id);
        sessionStorage.setItem(quizSeenKey, 'true');
        setHasSeenQuiz(true);
        setShowQuiz(false);
    };

    const handleClose = () => {
        // 关闭问答
        setShowQuiz(false);
    };

    const handleOpenQuiz = () => {
        // 打开问答
        setShowQuiz(true);
    };

    // 如果没有配置问答，直接显示子组件
    if (!building.quizConfig) {
        return <>{children}</>;
    }


    const enhancedChildren = React.Children.map(children, child => {
        if (React.isValidElement(child)) {
            return React.cloneElement(child as React.ReactElement<QuizInjectedProps>, {
                showQuiz,
                hasSeenQuiz,
                onOpenQuiz: handleOpenQuiz
            });
        }
        return child;
    });

    return (
        <>
            {/* 主内容 */}
            {enhancedChildren}

            {/* 问答浮层 */}
            {showQuiz && building.quizConfig && (
                <PreEntryQuiz
                    config={building.quizConfig}
                    onCorrect={handleCorrect}
                    onWrong={handleWrong}
                    onClose={handleClose}
                />
            )}
        </>
    );
});

export default QuizRouteWrapper;
