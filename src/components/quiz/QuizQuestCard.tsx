import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, ChevronRight, Lock, RefreshCw, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { getQuizHintKey } from "@/lib/demoStorage";

const bookmarkNames: Record<string, string> = {
  minju: "常乐坊租契",
  guanshi: "皇城门戟",
  zhaidi: "新昌坊借景窗",
  yuanlin: "履道里莲花石",
};

interface QuizQuestCardProps {
  buildingId: string;
  hasSeenQuiz?: boolean;
  onOpenQuiz: () => void;
  className?: string;
}

export default function QuizQuestCard({
  buildingId,
  hasSeenQuiz,
  onOpenQuiz,
  className,
}: QuizQuestCardProps) {
  const [showHint, setShowHint] = useState(false);
  const bookmarkName = bookmarkNames[buildingId] ?? "建筑书签";

  useEffect(() => {
    if (hasSeenQuiz) return;

    const hintShownKey = getQuizHintKey(buildingId);
    const hasShownHint = localStorage.getItem(hintShownKey);
    if (hasShownHint) return;

    const showTimer = window.setTimeout(() => {
      setShowHint(true);
    }, 1600);

    const hideTimer = window.setTimeout(() => {
      setShowHint(false);
      localStorage.setItem(hintShownKey, "true");
    }, 6600);

    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
    };
  }, [buildingId, hasSeenQuiz]);

  const handleClick = () => {
    setShowHint(false);
    onOpenQuiz();
  };

  return (
    <div className={cn("relative", className)}>
      <motion.button
        type="button"
        initial={{ opacity: 0, y: 8 }}
        animate={{
          opacity: 1,
          y: 0,
          ...(hasSeenQuiz
            ? {}
            : {
              boxShadow: [
                "0 0 0 0 rgba(216, 163, 57, 0.38)",
                "0 0 0 10px rgba(216, 163, 57, 0)",
                "0 0 0 0 rgba(216, 163, 57, 0)",
              ],
            }),
        }}
        transition={
          hasSeenQuiz
            ? { duration: 0.25 }
            : {
              opacity: { duration: 0.25 },
              y: { duration: 0.25 },
              boxShadow: {
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut",
              },
            }
        }
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.98 }}
        onClick={handleClick}
        className="group w-full overflow-hidden rounded-lg border border-[#d8a339]/45 bg-gradient-to-br from-tang-white/88 via-tang-white/70 to-[#ead7aa]/62 p-3 text-left shadow-lg backdrop-blur-md transition-colors hover:border-[#d8a339]/80"
        aria-label={`建筑知识问答，答对解锁：${bookmarkName}`}
      >
        <div className="flex items-start gap-3">
          <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-tang-red text-tang-white shadow-md">
            <BookOpen className="h-5 w-5" strokeWidth={1.9} />
            {!hasSeenQuiz && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#d8a339]">
                <Sparkles className="h-2.5 w-2.5 text-[#3a1f12]" strokeWidth={2.2} />
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-col items-start gap-1">
              <p className="whitespace-nowrap font-elegant text-base text-tang-red">建筑知识问答</p>
              <span
                className={cn(
                  "inline-flex shrink-0 items-center gap-1 rounded-sm px-2 py-0.5 text-[11px] font-medium",
                  hasSeenQuiz
                    ? "bg-tang-ochre/12 text-tang-ochre"
                    : "bg-tang-red/10 text-tang-red"
                )}
              >
                {hasSeenQuiz ? <RefreshCw className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                {hasSeenQuiz ? "再次挑战" : "待解锁"}
              </span>
            </div>

            <p className="mt-1 text-xs leading-5 text-tang-black/72">
              答对解锁：<span className="font-medium text-tang-black">{bookmarkName}</span>
            </p>
          </div>

          <ChevronRight className="mt-2 h-4 w-4 shrink-0 text-tang-ochre transition-transform group-hover:translate-x-0.5" />
        </div>
      </motion.button>

      <AnimatePresence>
        {showHint && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="absolute -top-3 right-3 rounded-sm border border-[#d8a339]/70 bg-[#2a160f]/92 px-2.5 py-1 text-xs text-tang-white shadow-lg"
          >
            完成问答可收入书签集
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
