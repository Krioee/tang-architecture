import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import ChatDrawer from "./ChatDrawer";
import { cn } from "@/lib/utils";
import { useInteraction } from "@/contexts/InteractionContext";
import type { AIPersonaId } from "@/lib/aiClient";

interface AIFloatingButtonProps {
  characterImage?: string;
  /** 服务端人格 id（四阶段场景对应白居易不同年龄）。 */
  persona?: AIPersonaId;
  buildingId?: string;
  welcomeMessage?: string;
  placement?: "left" | "right";
  compact?: boolean;
  suppressWelcomeHint?: boolean;
}

export default function AIFloatingButton({
  characterImage,
  persona,
  buildingId,
  welcomeMessage,
  placement = "right",
  compact = false,
  suppressWelcomeHint = false,
}: AIFloatingButtonProps) {
  const { setAIChatDrawerOpen } = useInteraction();
  const [isOpen, setIsOpen] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [currentSegmentIndex, setCurrentSegmentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [dynamicMessage, setDynamicMessage] = useState<string | null>(null);
  const [hasShownWelcome, setHasShownWelcome] = useState(false);

  useEffect(() => {
    return () => {
      setAIChatDrawerOpen(false);
    };
  }, [setAIChatDrawerOpen]);

  // 欢迎语按空行拆段，读起来不挤。
  const segments = useMemo(
    () => dynamicMessage ? dynamicMessage.split('\n\n').filter(s => s.trim()) : [],
    [dynamicMessage]
  );

  // 先让页面站稳，再让乐天开口。
  useEffect(() => {
    if (!suppressWelcomeHint && welcomeMessage && !hasShownWelcome && !isOpen) {
      const timer = window.setTimeout(() => {
        setDynamicMessage(welcomeMessage);
        setShowHint(true);
        setCurrentSegmentIndex(0);
        setHasShownWelcome(true);
      }, 1500);
      return () => window.clearTimeout(timer);
    }
  }, [suppressWelcomeHint, welcomeMessage, hasShownWelcome, isOpen]);


  useEffect(() => {
    const triggerTimers = new Set<number>();
    const handleAITrigger = (event: CustomEvent) => {
      const message = event.detail.message;
      if (message && !isOpen) {

        setShowHint(false);
        
        // 先收起旧气泡，再露出新内容。
        const showTimer = window.setTimeout(() => {
          setDynamicMessage(message);
          setShowHint(true);
          setCurrentSegmentIndex(0);
        }, 100);
        triggerTimers.add(showTimer);
        
        const hideTimer = window.setTimeout(() => {
          setShowHint(false);
        }, 15100);
        triggerTimers.add(hideTimer);
      }
    };

    window.addEventListener('aiBubbleTrigger', handleAITrigger as EventListener);
    return () => {
      window.removeEventListener('aiBubbleTrigger', handleAITrigger as EventListener);
      triggerTimers.forEach((timer) => window.clearTimeout(timer));
      triggerTimers.clear();
    };
  }, [isOpen]);

  // 多段文案自动往后翻。
  useEffect(() => {
    if (!showHint || isOpen || segments.length <= 1 || isPaused) return;

    const currentText = segments[currentSegmentIndex];
    const displayTime = Math.min(Math.max(currentText.length * 240, 2000), 8000);

    const timer = setTimeout(() => {
      if (currentSegmentIndex < segments.length - 1) {
        setCurrentSegmentIndex((prev) => prev + 1);
      } else {
        setShowHint(false);
      }
    }, displayTime);

    return () => clearTimeout(timer);
  }, [showHint, isOpen, currentSegmentIndex, segments, isPaused]);

  const handleClick = () => {
    setShowHint(false);
    setAIChatDrawerOpen(true);
    setIsOpen(true);
  };

  const handleCloseDrawer = () => {
    setAIChatDrawerOpen(false);
    setIsOpen(false);
  };

  const handleMouseEnter = () => {
    setIsPaused(true);
  };

  const handleMouseLeave = () => {
    setIsPaused(false);
  };

  const handleBubbleClick = () => {
    if (currentSegmentIndex >= segments.length - 1) {
      setShowHint(false);
    } else {
      setCurrentSegmentIndex((prev) => prev + 1);
    }
  };

  const handleCloseBubble = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowHint(false);
  };

  const isLeftPlacement = placement === "left";
  const buttonPositionClass = isLeftPlacement ? "left-4 sm:left-6" : "right-6";
  const bubblePositionClass = isLeftPlacement
    ? compact
      ? "bottom-[92px] left-4 sm:bottom-[108px] sm:left-6"
      : "bottom-[220px] left-6"
    : compact
      ? "bottom-[92px] right-4 sm:bottom-[108px] sm:right-6"
      : "bottom-[220px] right-6";
  const buttonSizeClass = compact
    ? "h-16 w-16 sm:h-[72px] sm:w-[72px]"
    : "h-[180px] w-[180px]";
  const buttonBottomClass = compact ? "bottom-3 sm:bottom-4" : "bottom-6";

  return (
    <>
      {/* 欢迎气泡 */}
      <AnimatePresence mode="wait">
        {showHint && !isOpen && segments.length > 0 && (
          <motion.div
            key={dynamicMessage}
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className={cn("fixed z-30 max-w-[280px] cursor-pointer", bubblePositionClass)}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onClick={handleBubbleClick}
          >
            <div className="bg-tang-white border-2 border-tang-ochre rounded-lg p-3 shadow-lg relative hover:shadow-xl transition-shadow">
              <button
                onClick={handleCloseBubble}
                className="absolute -top-2 -right-2 w-6 h-6 bg-tang-red text-tang-white rounded-full flex items-center justify-center hover:bg-tang-red/90 transition-colors shadow-md z-20"
                title="关闭提示"
              >
                <X size={14} />
              </button>

              {/* 小尾巴对准头像按钮。 */}
              <div
                className="absolute -bottom-2 right-[calc(50%-8px)] w-4 h-4 bg-tang-white border-r-2 border-b-2 border-tang-ochre transform rotate-45"
                style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%)' }}
              />

              
              <div className="pb-1">
                <p className="text-xs font-sans text-tang-black/80 leading-relaxed">
                  {segments[currentSegmentIndex]}
                </p>
                {/* 分段进度 */}
                {segments.length > 1 && (
                  <div className="flex gap-1 mt-2 justify-center">
                    {segments.map((_, idx) => (
                      <div
                        key={idx}
                        className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${idx === currentSegmentIndex ? 'bg-tang-ochre scale-110' : 'bg-tang-ochre/30'
                          }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        className={cn(
          "fixed z-40 overflow-hidden rounded-full bg-transparent shadow-2xl transition-transform duration-300 hover:scale-105",
          buttonPositionClass,
          buttonSizeClass,
          buttonBottomClass
        )}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.98 }}
        onClick={handleClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        title="与乐天对话"
      >
        {characterImage ? (
          <img
            src={characterImage}
            alt="乐天讲解头像"
            className="w-full h-full object-cover object-center"
          />
        ) : (
          <div className="w-full h-full bg-tang-red flex items-center justify-center text-tang-white">
            <span className="text-xs">乐天</span>
          </div>
        )}
      </motion.button>

      <AnimatePresence>
        {isOpen && <ChatDrawer onClose={handleCloseDrawer} buildingId={buildingId} persona={persona} />}
      </AnimatePresence>
    </>
  );
}
