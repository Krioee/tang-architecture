import { RotateCcw } from "lucide-react";
import { isDemoMode, resetDemoState } from "@/lib/demoStorage";

export default function DemoResetButton() {
  if (!isDemoMode()) return null;

  const handleReset = () => {
    const confirmed = window.confirm(
      "确定重置本项目的收藏、书签、成就、问答和本次会话进度吗？其他网站数据不会受到影响。",
    );
    if (!confirmed) return;

    resetDemoState();
    window.location.replace("/?demo=1");
  };

  return (
    <button
      type="button"
      onClick={handleReset}
      className="fixed bottom-4 left-4 z-[10000] inline-flex items-center gap-2 rounded-full border border-tang-ochre/40 bg-tang-white/95 px-4 py-2 text-sm text-tang-red shadow-lg backdrop-blur transition-colors hover:bg-tang-ochre/10"
      aria-label="重置演示状态"
    >
      <RotateCcw className="h-4 w-4" />
      重置演示状态
    </button>
  );
}
