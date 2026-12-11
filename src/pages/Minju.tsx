import { useState, useEffect } from "react";
import PeriodPageShell from "@/components/period/PeriodPageShell";
import MinjuInteractiveCard from "@/components/building/MinjuInteractiveCard";
import AIBuildingInsight from "@/components/poem/AIBuildingInsight";
import AIFloatingButton from "@/components/ai/AIFloatingButton";
import FavoritesDrawer from "@/components/achievement/FavoritesDrawer";
import BookmarkDrawer from "@/components/achievement/BookmarkDrawer";
import AchievementUnlockAnimation from "@/components/achievement/AchievementUnlockAnimation";
import SideNavigationBar from "@/components/common/SideNavigationBar";
import QuizRouteWrapper from "@/components/quiz/QuizRouteWrapper";
import { useFavorites } from "@/contexts/FavoritesContext";
import type { Achievement } from "@/contexts/FavoritesContext";
import { buildingsData } from "@/data/buildings";
import bjy1Char from "@/assets/bjy_1_rw.webp";

interface PageContentProps {
  showQuiz?: boolean;
  hasSeenQuiz?: boolean;
  onOpenQuiz?: () => void;
}

export default function Minju() {
  const building = buildingsData.minju;
  const { onAchievementUnlock, achievements, bookmarks } = useFavorites();

  const [unlockedAchievement, setUnlockedAchievement] = useState<Achievement | null>(null);

  const [showFavoritesDrawer, setShowFavoritesDrawer] = useState(false);

  const [showBookmarkDrawer, setShowBookmarkDrawer] = useState(false);

  const unlockedCount = achievements.filter(a => a.unlocked).length;


  useEffect(() => {
    return onAchievementUnlock((achievement) => {
      setUnlockedAchievement(achievement);
    });
  }, [onAchievementUnlock]);


  const PageContent = ({ hasSeenQuiz, onOpenQuiz }: PageContentProps) => (
    <>
      <PeriodPageShell
        sequence="第一程"
        periodName="贞元长安"
        era="贞元十六年 (800年)"
        lifeStage="二十九岁 · 初入仕途"
        buildingName={building.title}
        afterContent={<AIBuildingInsight />}
      >
        <MinjuInteractiveCard
          building={building}
          hasSeenQuiz={hasSeenQuiz}
          onOpenQuiz={onOpenQuiz}
        />
      </PeriodPageShell>

      <AIFloatingButton
        characterImage={bjy1Char}
        buildingId="minju"
        persona="minju"
        welcomeMessage={`在下白乐天，见过贵客。如今我初到长安，居于常乐坊陋室。

这茅屋虽简，却是我的安身之所。茅檐低矮，夯土为墙，素木为柱，不加漆饰。正如我在诗中所言：「茅屋四五间，一马二仆夫。」

长安城百千家似围棋局，十二街如种菜畦。我选择居住在这远离皇城的边缘里坊，地价低廉，却也清静自在。

您若对唐代民居建筑有兴趣，在下愿与您细细道来。`}
      />

      
      {unlockedAchievement && (
        <AchievementUnlockAnimation
          achievement={unlockedAchievement}
          onClose={() => setUnlockedAchievement(null)}
        />
      )}

      
      <SideNavigationBar
        unlockedCount={unlockedCount}
        bookmarkCount={bookmarks.length}
        onShowFavorites={() => setShowFavoritesDrawer(true)}
        onShowBookmarks={() => setShowBookmarkDrawer(true)}
        pageTitle="民居建筑"
      />

      
      <FavoritesDrawer
        open={showFavoritesDrawer}
        onOpenChange={setShowFavoritesDrawer}
      />

      
      <BookmarkDrawer
        open={showBookmarkDrawer}
        onOpenChange={setShowBookmarkDrawer}
      />
    </>
  );


  return (
    <QuizRouteWrapper building={building}>
      <PageContent />
    </QuizRouteWrapper>
  );
}
