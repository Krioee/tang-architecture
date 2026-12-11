import { useState, useEffect } from "react";
import PeriodPageShell from "@/components/period/PeriodPageShell";
import YuanlinInteractiveCard from "@/components/building/YuanlinInteractiveCard";
import GardenWalkthrough from "@/components/three-d/GardenWalkthrough";
import AIFloatingButton from "@/components/ai/AIFloatingButton";
import FavoritesDrawer from "@/components/achievement/FavoritesDrawer";
import BookmarkDrawer from "@/components/achievement/BookmarkDrawer";
import AchievementUnlockAnimation from "@/components/achievement/AchievementUnlockAnimation";
import SideNavigationBar from "@/components/common/SideNavigationBar";
import QuizRouteWrapper from "@/components/quiz/QuizRouteWrapper";
import { useFavorites } from "@/contexts/FavoritesContext";
import type { Achievement } from "@/contexts/FavoritesContext";
import { buildingsData } from "@/data/buildings";
import bjy4Char from "@/assets/bjy_4_rw.webp";

interface PageContentProps {
  showQuiz?: boolean;
  hasSeenQuiz?: boolean;
  onOpenQuiz?: () => void;
}

export default function Yuanlin() {
  const building = buildingsData.yuanlin;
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
        sequence="第四程"
        periodName="大和洛阳"
        era="大和五年 (831年)"
        lifeStage="六十五岁 · 中隐履道里"
        buildingName={building.title}
        afterContent={<GardenWalkthrough />}
      >
        <YuanlinInteractiveCard
          building={building}
          hasSeenQuiz={hasSeenQuiz}
          onOpenQuiz={onOpenQuiz}
        />
      </PeriodPageShell>

      <AIFloatingButton
        characterImage={bjy4Char}
        buildingId="yuanlin"
        persona="yuanlin"
        welcomeMessage={`老夫白乐天，见过贵客。如今我隐居洛阳履道里，在这方园林中度此残年。

我在诗中写道："十亩之宅，五亩之园。有水一池，有竹千竿。"这园林虽不大，却是我心血的结晶。引洛河支流入园，形成蜿蜒水系；池塘映月，竹林幽径；亭台水榭临水而建，石桥卧波，景随步移。

人生至此，我已看透官场浮沉，选择了"中隐"之道——不远遁山林，也不沉溺官场，在城市中营造属于自己的精神世界。每日在此观鱼赏荷，吟诗作画，其乐无穷。

您若对园林建筑有兴趣，老夫愿与您细细道来。`}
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
        pageTitle="园林建筑"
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
