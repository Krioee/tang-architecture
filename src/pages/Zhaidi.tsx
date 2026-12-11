import { useState, useEffect } from "react";
import PeriodPageShell from "@/components/period/PeriodPageShell";
import ZhaidiInteractiveCard from "@/components/building/ZhaidiInteractiveCard";
import ZhaidiConstruction from "@/components/three-d/ZhaidiConstruction";
import AIFloatingButton from "@/components/ai/AIFloatingButton";
import FavoritesDrawer from "@/components/achievement/FavoritesDrawer";
import BookmarkDrawer from "@/components/achievement/BookmarkDrawer";
import AchievementUnlockAnimation from "@/components/achievement/AchievementUnlockAnimation";
import SideNavigationBar from "@/components/common/SideNavigationBar";
import QuizRouteWrapper from "@/components/quiz/QuizRouteWrapper";
import { useFavorites } from "@/contexts/FavoritesContext";
import type { Achievement } from "@/contexts/FavoritesContext";
import { buildingsData } from "@/data/buildings";
import bjy3Char from "@/assets/bjy_3_rw.webp";

interface PageContentProps {
  showQuiz?: boolean;
  hasSeenQuiz?: boolean;
  onOpenQuiz?: () => void;
}

export default function Zhaidi() {
  const building = buildingsData.zhaidi;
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
        sequence="第三程"
        periodName="长庆新昌"
        era="长庆元年 (821年)"
        lifeStage="五十岁 · 安居新昌坊"
        buildingName={building.title}
        afterContent={<ZhaidiConstruction building={building} />}
      >
        <ZhaidiInteractiveCard
          building={building}
          hasSeenQuiz={hasSeenQuiz}
          onOpenQuiz={onOpenQuiz}
        />
      </PeriodPageShell>

      <AIFloatingButton
        characterImage={bjy3Char}
        buildingId="zhaidi"
        persona="zhaidi"
        welcomeMessage={`吾乃乐天，如今定居新昌坊，营造这方宅邸。

历经宦海沉浮，我深知安居之可贵。这宅邸采用四合院布局，前堂后寝，回廊相连。影壁遮挡视线，垂花门分隔内外，抄手游廊贯通全院，雨天行走衣不沾湿。

我在池西亭中设置借景窗，将远处的慈恩寺塔影纳入园中，正所谓「窗含西岭千秋雪」的意境。

您若对唐代宅邸建筑有兴趣，我愿与您细细道来。`}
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
        pageTitle="宅邸建筑"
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
