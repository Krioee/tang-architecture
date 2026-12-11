import { useState, useEffect } from "react";
import PeriodPageShell from "@/components/period/PeriodPageShell";
import GuanshiInteractiveCard from "@/components/building/GuanshiInteractiveCard";
import StackedCardGallery from "@/components/three-d/StackedCardGallery";
import AIFloatingButton from "@/components/ai/AIFloatingButton";
import FavoritesDrawer from "@/components/achievement/FavoritesDrawer";
import BookmarkDrawer from "@/components/achievement/BookmarkDrawer";
import AchievementUnlockAnimation from "@/components/achievement/AchievementUnlockAnimation";
import SideNavigationBar from "@/components/common/SideNavigationBar";
import QuizRouteWrapper from "@/components/quiz/QuizRouteWrapper";
import { useFavorites } from "@/contexts/FavoritesContext";
import type { Achievement } from "@/contexts/FavoritesContext";
import { buildingsData } from "@/data/buildings";
import bjy2Char from "@/assets/bjy_2_rw.webp";

interface PageContentProps {
  showQuiz?: boolean;
  hasSeenQuiz?: boolean;
  onOpenQuiz?: () => void;
}

export default function Guanshi() {
  const building = buildingsData.guanshi;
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
        sequence="第二程"
        periodName="元和皇城"
        era="元和三年 (808年)"
        lifeStage="三十六岁 · 直言进谏"
        buildingName={building.title}
        afterContent={<StackedCardGallery />}
      >
        <GuanshiInteractiveCard
          building={building}
          hasSeenQuiz={hasSeenQuiz}
          onOpenQuiz={onOpenQuiz}
        />
      </PeriodPageShell>

      <AIFloatingButton
        characterImage={bjy2Char}
        buildingId="guanshi"
        persona="guanshi"
        welcomeMessage={`老夫白乐天，现为左拾遗，每日出入皇城官署。

这大明宫含元殿、宣政殿、紫宸殿，气势恢宏，斗拱层叠，琉璃瓦顶，朱红立柱，尽显皇家威严。我在朝为官多年，深知这些建筑不仅是权力的象征，更是唐代工匠智慧的结晶。

斗拱层层出挑，既承重又装饰；鸱吻高耸屋脊，既防火又美观。每一处细节都蕴含着深刻的文化内涵。

您若对唐代官式建筑有兴趣，老夫愿与您细细道来。`}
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
        pageTitle="官式建筑"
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
