import {
  type KeyboardEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Box,
  ChevronDown,
  Crosshair,
  Eraser,
  Image as ImageIcon,
  Wrench,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import {
  directoryShortcuts,
  getPixelDirectoryRouteState,
  journeyLandmarks,
  PIXEL_DIRECTORY_STEP_DURATION,
  PIXEL_DIRECTORY_WORLD_WIDTH,
  pixelDirectoryTools,
  type PixelDirectoryLandmark,
  type PixelDirectoryPhase,
  type PixelDirectoryShortcut,
} from "@/data/pixelDirectory";

const toolIcons = {
  model: Box,
  image: ImageIcon,
  coordinate: Crosshair,
  eraser: Eraser,
};

type TravelIntent = "preview" | "activate";

function wait(duration: number) {
  if (duration <= 0) return Promise.resolve();
  return new Promise<void>((resolve) => window.setTimeout(resolve, duration));
}

function PixelBuildingFallback({
  landmark,
  selected,
}: {
  landmark: PixelDirectoryLandmark;
  selected: boolean;
}) {
  const outline = selected ? "border-[#8d2f29]" : "border-[#4b3429]";

  if (landmark.fallbackKind === "cottage") {
    return (
      <span className="relative block h-[36px] w-[56px] origin-bottom-left scale-[0.6]" aria-hidden="true">
        <span className={cn("absolute bottom-1 left-3 h-7 w-16 border-[3px] bg-[#d8b87c]", outline)} />
        <span className="absolute bottom-[31px] left-1 h-3 w-20 skew-x-[-12deg] border-x-[3px] border-t-[3px] border-[#4b3429] bg-[#b78645]" />
        <span className="absolute bottom-1 left-[35px] h-5 w-4 border-2 border-[#4b3429] bg-[#79513b]" />
        <span className="absolute bottom-2 left-4 h-3 w-3 border-2 border-[#4b3429] bg-[#e7d49c]" />
        <span className="absolute bottom-0 left-0 h-1.5 w-10 bg-[#75633e]" />
      </span>
    );
  }

  if (landmark.fallbackKind === "garden") {
    return (
      <span className="relative block h-[36px] w-[56px] origin-bottom-left scale-[0.6]" aria-hidden="true">
        <span className="absolute bottom-1 left-1 h-8 w-8 rounded-t-full border-[3px] border-[#4b3429] bg-[#eadba9]" />
        <span className="absolute bottom-1 left-[13px] h-5 w-4 rounded-t-full bg-[#83a06b]" />
        <span className="absolute bottom-1 right-1 h-7 w-10 border-x-[3px] border-b-[3px] border-[#4b3429] bg-[#bd6547]" />
        <span className="absolute bottom-[30px] right-0 h-3 w-12 border-b-[3px] border-[#4b3429] bg-[#7c3d32] [clip-path:polygon(8%_100%,22%_15%,78%_15%,92%_100%)]" />
        <span className="absolute bottom-1 left-[42px] h-8 w-2 bg-[#4b6c4f]" />
        <span className="absolute bottom-7 left-[34px] h-5 w-5 bg-[#557b59] [clip-path:polygon(50%_0,100%_100%,0_100%)]" />
      </span>
    );
  }

  const wide = landmark.fallbackKind === "mansion";
  const gate = landmark.fallbackKind === "gate";
  return (
    <span className="relative block h-[36px] w-[56px] origin-bottom-left scale-[0.6]" aria-hidden="true">
      <span
        className={cn(
          "absolute bottom-1 left-1/2 -translate-x-1/2 border-[3px] bg-[#d6b775]",
          outline,
          wide ? "h-8 w-20" : "h-9 w-[68px]",
        )}
      />
      <span className="absolute bottom-[36px] left-0 h-4 w-[88px] border-b-[3px] border-[#4b3429] bg-[#82382e] [clip-path:polygon(5%_100%,18%_20%,50%_0,82%_20%,95%_100%)]" />
      <span className="absolute bottom-1 left-1/2 h-7 w-5 -translate-x-1/2 border-x-[3px] border-t-[3px] border-[#4b3429] bg-[#51362d]" />
      <span className="absolute bottom-2 left-[13px] h-5 w-2 bg-[#9f4637]" />
      <span className="absolute bottom-2 right-[13px] h-5 w-2 bg-[#9f4637]" />
      {gate && <span className="absolute bottom-2 left-1/2 h-4 w-3 -translate-x-1/2 bg-[#8cae9b]" />}
    </span>
  );
}

export default function PixelDirectoryStrip() {
  const location = useLocation();
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const routeState = useMemo(
    () => getPixelDirectoryRouteState(location.pathname),
    [location.pathname],
  );
  const isHomeDirectory = location.pathname === "/";
  const routeAnchorIndex = routeState.anchorIndex;
  const [currentIndex, setCurrentIndex] = useState(routeAnchorIndex);
  const [visualIndex, setVisualIndex] = useState(routeAnchorIndex);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const [phase, setPhase] = useState<PixelDirectoryPhase>("idle");
  const [statusMessage, setStatusMessage] = useState(`当前位于${routeState.pageLabel}`);
  const [viewportWidth, setViewportWidth] = useState(0);
  const [failedLandmarks, setFailedLandmarks] = useState<Record<string, boolean>>({});
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [shortcutMenuOpen, setShortcutMenuOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const viewportRef = useRef<HTMLElement>(null);
  const collapsedToggleRef = useRef<HTMLButtonElement>(null);
  const restoreToggleFocusRef = useRef(false);
  const currentIndexRef = useRef(routeAnchorIndex);
  const phaseRef = useRef<PixelDirectoryPhase>("idle");
  const travelTokenRef = useRef(0);
  const lastScrollYRef = useRef(0);
  const isExpandedRef = useRef(false);

  const setDirectoryPhase = useCallback((nextPhase: PixelDirectoryPhase) => {
    phaseRef.current = nextPhase;
    setPhase(nextPhase);
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const updateWidth = () => setViewportWidth(viewport.clientWidth);
    updateWidth();

    const observer = new ResizeObserver(updateWidth);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    travelTokenRef.current += 1;
    currentIndexRef.current = routeAnchorIndex;
    phaseRef.current = "idle";
    setCurrentIndex(routeAnchorIndex);
    setVisualIndex(routeAnchorIndex);
    setFocusedIndex(null);
    setPhase("idle");
    setToolsOpen(false);
    setShortcutMenuOpen(false);
    setIsExpanded(true);
    isExpandedRef.current = true;
    restoreToggleFocusRef.current = false;
    setAvatarFailed(false);
    setStatusMessage(`当前位于${routeState.pageLabel}`);
  }, [routeAnchorIndex, routeState.pageLabel]);

  useEffect(() => {
    return () => {
      travelTokenRef.current += 1;
    };
  }, []);

  useEffect(() => {
    if (isExpanded) {
      viewportRef.current?.focus();
      return;
    }

    if (restoreToggleFocusRef.current) {
      collapsedToggleRef.current?.focus();
      restoreToggleFocusRef.current = false;
    }
  }, [isExpanded]);

  const resetToRoute = useCallback(() => {
    travelTokenRef.current += 1;
    currentIndexRef.current = routeAnchorIndex;
    setCurrentIndex(routeAnchorIndex);
    setVisualIndex(routeAnchorIndex);
    setFocusedIndex(null);
    setAvatarFailed(false);
    setShortcutMenuOpen(false);
    setDirectoryPhase("idle");
    setStatusMessage(`当前位于${routeState.pageLabel}`);
  }, [routeAnchorIndex, routeState.pageLabel, setDirectoryPhase]);

  const collapseDirectory = useCallback(() => {
    if (phaseRef.current === "moving") return;
    resetToRoute();
    restoreToggleFocusRef.current = true;
    isExpandedRef.current = false;
    setIsExpanded(false);
  }, [resetToRoute]);

  const expandDirectory = useCallback(() => {
    resetToRoute();
    restoreToggleFocusRef.current = false;
    isExpandedRef.current = true;
    setIsExpanded(true);
    setStatusMessage("像素长街目录已展开");
  }, [resetToRoute]);

  // 滚动折叠/展开。依赖 collapseDirectory/expandDirectory 以便路由切换后
  // 监听器重新注册，避免闭包里残留旧路由的 resetToRoute（会把目录重置到错误地标）。
  // 注意：本 effect 必须放在这两个 useCallback 声明之后，否则依赖数组在渲染期求值会触发 TDZ 错误。
  useEffect(() => {
    lastScrollYRef.current = window.scrollY;

    const handleScroll = () => {
      try {
        const current = window.scrollY;
        const last = lastScrollYRef.current;
        const delta = current - last;
        lastScrollYRef.current = current;

        if (delta > 10 && isExpandedRef.current && phaseRef.current !== "moving") {
          collapseDirectory();
        } else if (delta < -10 && !isExpandedRef.current && phaseRef.current !== "moving") {
          expandDirectory();
        }
      } catch {
        // scroll handler must never throw
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [collapseDirectory, expandDirectory]);

  const activateLandmark = useCallback(
    (targetIndex: number) => {
      const target = journeyLandmarks[targetIndex];

      if (routeState.activeLandmarkId === target.id) {
        setStatusMessage(`当前页面即为${target.label}`);
        collapseDirectory();
        return;
      }

      setStatusMessage(`正在进入${target.label}`);
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
      navigate(target.route);
    },
    [collapseDirectory, navigate, prefersReducedMotion, routeState.activeLandmarkId],
  );

  const activateShortcut = useCallback(
    (shortcut: PixelDirectoryShortcut) => {
      if (phaseRef.current === "moving") return;
      setShortcutMenuOpen(false);

      if (shortcut.kind === "route") {
        if (routeState.activeShortcutId === shortcut.id) {
          setStatusMessage(`当前页面即为${shortcut.label}`);
          collapseDirectory();
          return;
        }

        setStatusMessage(`正在进入${shortcut.label}`);
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
        navigate(shortcut.route);
        return;
      }

      isExpandedRef.current = false;
      setIsExpanded(false);
      setDirectoryPhase("openingTools");
      setToolsOpen(true);
      setStatusMessage("百工坊已打开");
    },
    [collapseDirectory, navigate, prefersReducedMotion, routeState.activeShortcutId, setDirectoryPhase],
  );

  const moveToIndex = useCallback(
    async (targetIndex: number, intent: TravelIntent) => {
      if (
        phaseRef.current === "moving" ||
        phaseRef.current === "openingTools" ||
        targetIndex < 0 ||
        targetIndex >= journeyLandmarks.length
      ) {
        return;
      }

      if (targetIndex === currentIndexRef.current) {
        if (intent === "activate") {
          activateLandmark(targetIndex);
        } else {
          setStatusMessage(`已在${journeyLandmarks[targetIndex].label}`);
        }
        return;
      }

      const token = travelTokenRef.current + 1;
      travelTokenRef.current = token;
      const direction = targetIndex > currentIndexRef.current ? 1 : -1;
      setFocusedIndex(null);
      setDirectoryPhase("moving");

      while (currentIndexRef.current !== targetIndex && travelTokenRef.current === token) {
        const nextIndex = currentIndexRef.current + direction;
        const nextLandmark = journeyLandmarks[nextIndex];
        setStatusMessage(`正在前往${nextLandmark.label}`);
        setVisualIndex(nextIndex);
        await wait(prefersReducedMotion ? 0 : PIXEL_DIRECTORY_STEP_DURATION);

        if (travelTokenRef.current !== token) return;
        currentIndexRef.current = nextIndex;
        setCurrentIndex(nextIndex);
        setAvatarFailed(false);
      }

      if (travelTokenRef.current !== token) return;
      const target = journeyLandmarks[targetIndex];
      if (intent === "activate") {
        activateLandmark(targetIndex);
        return;
      }

      setDirectoryPhase("arrived");
      setStatusMessage(`已抵达${target.label}，可按回车进入`);
    },
    [activateLandmark, prefersReducedMotion, setDirectoryPhase],
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!isExpanded || event.target !== event.currentTarget) return;

    if (event.key === "Escape" && phaseRef.current !== "moving") {
      event.preventDefault();
      collapseDirectory();
      return;
    }

    if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") {
      event.preventDefault();
      void moveToIndex(currentIndexRef.current - 1, "preview");
      return;
    }

    if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") {
      event.preventDefault();
      void moveToIndex(currentIndexRef.current + 1, "preview");
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      activateLandmark(currentIndexRef.current);
    }
  };

  const handleToolsOpenChange = (open: boolean) => {
    setToolsOpen(open);
    if (open) {
      setDirectoryPhase("openingTools");
      return;
    }

    resetToRoute();
  };

  const currentLandmark = journeyLandmarks[currentIndex];
  const visualLandmark = journeyLandmarks[visualIndex];
  const cameraTarget = journeyLandmarks[focusedIndex ?? visualIndex];
  const desiredCameraX = viewportWidth / 2 - cameraTarget.x;
  const minimumCameraX = Math.min(0, viewportWidth - PIXEL_DIRECTORY_WORLD_WIDTH);
  const cameraX =
    viewportWidth >= PIXEL_DIRECTORY_WORLD_WIDTH
      ? (viewportWidth - PIXEL_DIRECTORY_WORLD_WIDTH) / 2
      : Math.max(minimumCameraX, Math.min(0, desiredCameraX));
  const horizontalDelta = visualLandmark.x - currentLandmark.x;
  const movingRight = phase === "moving" && horizontalDelta > 0;
  const movingLeft = phase === "moving" && horizontalDelta < 0;
  const avatarFacing = movingRight ? "east" : movingLeft ? "west" : "default";

  return (
    <>
      <nav
        ref={viewportRef}
        tabIndex={isExpanded ? 0 : -1}
        onKeyDown={handleKeyDown}
        aria-label="白居易像素长街目录"
        style={{
          height: isExpanded ? 62 : 46,
          transitionDuration: prefersReducedMotion ? "0ms" : "220ms",
        }}
        data-phase={phase}
        data-expanded={isExpanded}
        data-current-landmark={currentLandmark.id}
        data-facing={avatarFacing}
        data-camera-x={Math.round(cameraX)}
        className={cn(
          "pixel-directory fixed top-0 left-0 z-40 w-full overflow-hidden border-b-4 border-[#8b2e2b] text-tang-black shadow-[0_5px_14px_rgba(74,43,27,0.14)] outline-none transition-[height] ease-in-out focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-tang-ochre/70",
          isHomeDirectory
            ? "bg-[linear-gradient(180deg,#fff3c9_0%,#e8ecd2_48%,#cfe9ef_100%)]"
            : "bg-[#f5edc5]",
        )}
      >
        {!isExpanded ? (
          <button
            ref={collapsedToggleRef}
            type="button"
            onClick={expandDirectory}
            aria-expanded="false"
            aria-controls="pixel-directory-world"
            className={cn(
              "absolute inset-0 flex w-full items-center justify-center px-[6.5rem] text-[#5b3b2b] outline-none transition-colors focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-tang-ochre/70 md:px-[8.5rem]",
              isHomeDirectory
                ? "bg-[linear-gradient(180deg,#fff6d8_0%,#eaf0d9_52%,#d7eef4_100%)] hover:bg-[linear-gradient(180deg,#fff8dd_0%,#edf3de_52%,#dcf2f7_100%)]"
                : "bg-[linear-gradient(90deg,#faf3d8,#f2e5b8)] hover:bg-[#fdf7e4]",
            )}
          >
            <span className="font-hand text-base text-[#7f3028] sm:text-lg">{routeState.pageLabel}</span>
            <span
              className="absolute right-[6.5rem] inline-flex shrink-0 items-center gap-1 border-2 border-[#765039] bg-[#fff0c4] px-2.5 py-1 text-xs font-medium text-[#71362d] shadow-[2px_2px_0_rgba(70,43,28,0.2)] md:right-[8.5rem]"
            >
              展开目录
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </button>
        ) : (
          <>
            <motion.div
              id="pixel-directory-world"
              initial={{ opacity: 0, x: cameraX, y: -28 }}
              animate={{ x: cameraX, opacity: 1, y: 0 }}
              transition={{
                x: {
                  duration: prefersReducedMotion ? 0 : phase === "moving" ? 0.45 : 0.25,
                  ease: "easeInOut",
                },
                opacity: { duration: prefersReducedMotion ? 0 : 0.18 },
                y: { duration: prefersReducedMotion ? 0 : 0.28, ease: "easeOut" },
              }}
              className="absolute inset-y-0 left-0"
              style={{ width: PIXEL_DIRECTORY_WORLD_WIDTH }}
            >
              {journeyLandmarks.map((landmark, index) => {
                const selected = currentIndex === index;
                const activeRoute = routeState.activeLandmarkId === landmark.id;
                const imageFailed = !landmark.assetSrc || failedLandmarks[landmark.id];
                const isNewAsset = landmark.id === "minju" || landmark.id === "zhaidi" || landmark.id === "yuanlin";
                const isHome = landmark.id === "home";

                return (
                  <button
                    key={landmark.id}
                    type="button"
                    data-landmark={landmark.id}
                    aria-current={activeRoute ? "page" : undefined}
                    aria-label={`${landmark.label}，${landmark.subtitle}`}
                    onClick={() => void moveToIndex(index, "activate")}
                    onFocus={() => setFocusedIndex(index)}
                    onBlur={() => setFocusedIndex(null)}
                    className="group absolute bottom-0 flex h-[56px] w-[120px] -translate-x-1/2 items-end justify-center outline-none focus-visible:ring-4 focus-visible:ring-tang-red/65"
                    style={{ left: landmark.x }}
                  >
                    <span
                      className={cn(
                        "absolute z-20 min-w-[48px] -translate-y-1/2 border-2 px-1.5 py-0.5 text-center font-serif text-[10px] font-bold leading-none shadow-[2px_2px_0_rgba(74,43,27,0.24)]",
                        landmark.labelSide === "right" ? "left-[96px]" : "right-[96px]",
                        "top-[14px]",
                        selected
                          ? "border-tang-red bg-[#fff1c9] text-[#742f29]"
                          : isHome
                            ? "border-[#b8860b] bg-[#fef7e0]/95 text-[#8b6914]"
                            : "border-[#68432f] bg-[#f5e8bd]/95 text-[#742f29]",
                      )}
                    >
                      {landmark.label}
                    </span>

                    <span
                      className={cn(
                        "relative flex items-end justify-center transition-transform duration-200 group-hover:-translate-y-0.5",
                        isNewAsset ? "h-[36px] w-[56px] mb-[7px]" : "h-[42px] w-[64px]",
                        isHome && "drop-shadow-[0_0_5px_rgba(184,134,11,0.35)]",
                      )}
                    >
                      {imageFailed ? (
                        <PixelBuildingFallback landmark={landmark} selected={selected} />
                      ) : (
                        <img
                          src={landmark.assetSrc}
                          alt=""
                          draggable={false}
                          onError={() =>
                            setFailedLandmarks((failed) => ({ ...failed, [landmark.id]: true }))
                          }
                          className={cn(
                            "select-none object-contain drop-shadow-[2px_3px_0_rgba(70,43,28,0.2)]",
                            isNewAsset ? "h-[36px] w-[56px]" : "h-[42px] w-[64px]",
                          )}
                          style={{ imageRendering: "pixelated" }}
                        />
                      )}
                    </span>
                  </button>
                );
              })}

              <motion.div
                initial={false}
                animate={{
                  x: visualLandmark.x,
                  y: phase === "moving" && !prefersReducedMotion ? [0, -2, 0] : 0,
                  rotate: phase === "moving" ? (movingRight ? 1.5 : movingLeft ? -1.5 : 0) : 0,
                }}
                transition={{
                  x: {
                    duration: prefersReducedMotion ? 0 : PIXEL_DIRECTORY_STEP_DURATION / 1000,
                    ease: "easeInOut",
                  },
                  y: { duration: 0.3, repeat: phase === "moving" ? 1 : 0 },
                  rotate: { duration: prefersReducedMotion ? 0 : 0.2 },
                }}
                className="pointer-events-none absolute bottom-[2px] left-0 z-30"
              >
                <div className="relative -translate-x-1/2">
                  {avatarFailed ? (
                    <span className="flex h-9 w-9 items-center justify-center border-[3px] border-[#7f3028] bg-[#f1dfac] font-serif text-base font-bold text-[#7f3028] shadow-[2px_2px_0_rgba(73,42,27,0.28)]">
                      乐
                    </span>
                  ) : (
                    <img
                      key={currentLandmark.avatarSrc}
                      src={currentLandmark.avatarSrc}
                      alt=""
                      onError={() => setAvatarFailed(true)}
                      className="h-9 w-9 select-none object-contain drop-shadow-[2px_2px_0_rgba(73,42,27,0.24)]"
                      style={{
                        imageRendering: "pixelated",
                        transform: movingRight ? "scaleX(-1)" : "scaleX(1)",
                      }}
                    />
                  )}
                </div>
              </motion.div>
            </motion.div>

            <div className="absolute right-[6.5rem] top-1 z-50 flex items-center gap-1 md:right-[8.5rem]">
              <DropdownMenu.Root
                open={shortcutMenuOpen}
                onOpenChange={(open) => {
                  if (phaseRef.current === "moving" && open) return;
                  setShortcutMenuOpen(open);
                }}
              >
                <DropdownMenu.Trigger asChild>
                  <button
                    type="button"
                    disabled={phase === "moving"}
                    aria-label="打开典籍与工具入口"
                    className="inline-flex h-7 items-center gap-1 border-2 border-[#5f3d2c] bg-[#fff0c4]/95 px-2 font-serif text-[11px] font-bold text-[#71362d] shadow-[2px_2px_0_rgba(70,43,28,0.24)] outline-none focus-visible:ring-4 focus-visible:ring-tang-red/60 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    典籍与工具
                    <ChevronDown className="h-3 w-3" aria-hidden="true" />
                  </button>
                </DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                  <DropdownMenu.Content
                    align="end"
                    sideOffset={5}
                    className="z-[160] min-w-48 border-[3px] border-[#5f3d2c] bg-[#f5e8bd] p-1 text-[#5b3b2b] shadow-[5px_6px_0_rgba(70,43,28,0.25)]"
                  >
                    {directoryShortcuts.map((shortcut) => {
                      const Icon = shortcut.kind === "route" ? BookOpen : Wrench;
                      const active = routeState.activeShortcutId === shortcut.id;
                      return (
                        <DropdownMenu.Item
                          key={shortcut.id}
                          aria-current={active ? "page" : undefined}
                          onSelect={() => activateShortcut(shortcut)}
                          className="flex cursor-pointer items-start gap-2 border-2 border-transparent px-2 py-2 outline-none data-[highlighted]:border-[#8a4a36] data-[highlighted]:bg-[#fff1c9]"
                        >
                          <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#81372f]" aria-hidden="true" />
                          <span>
                            <span className="block font-serif text-sm font-bold text-[#7f3028]">
                              {shortcut.label}
                              {active ? " · 当前" : ""}
                            </span>
                            <span className="block text-[11px] text-[#685344]">
                              {shortcut.description}
                            </span>
                          </span>
                        </DropdownMenu.Item>
                      );
                    })}
                  </DropdownMenu.Content>
                </DropdownMenu.Portal>
              </DropdownMenu.Root>
            </div>

            <div className="absolute bottom-1 left-[6.5rem] z-50 flex items-center gap-1 sm:hidden">
              <button
                type="button"
                onClick={() => void moveToIndex(currentIndexRef.current - 1, "activate")}
                disabled={phase === "moving" || currentIndex === 0}
                className="flex h-7 w-7 items-center justify-center border-2 border-[#5f3d2c] bg-[#fff0c4]/95 text-[#73342c] shadow-[2px_2px_0_rgba(70,43,28,0.2)] disabled:opacity-35"
                aria-label="向左移动并进入上一站"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => void moveToIndex(currentIndexRef.current + 1, "activate")}
                disabled={phase === "moving" || currentIndex === journeyLandmarks.length - 1}
                className="flex h-7 w-7 items-center justify-center border-2 border-[#5f3d2c] bg-[#fff0c4]/95 text-[#73342c] shadow-[2px_2px_0_rgba(70,43,28,0.2)] disabled:opacity-35"
                aria-label="向右移动并进入下一站"
              >
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </>
        )}

        <p className="sr-only" aria-live="polite">
          {statusMessage}
        </p>
      </nav>

      <div
        aria-hidden="true"
        style={{
          height: isExpanded ? 62 : 46,
          transitionDuration: prefersReducedMotion ? "0ms" : "220ms",
        }}
        className="transition-[height] ease-in-out"
      />

      <Dialog open={toolsOpen} onOpenChange={handleToolsOpenChange}>
        <DialogContent className="max-w-xl border-4 border-[#6a432d] bg-[#f5e8bd] text-[#4d3629] shadow-[8px_10px_0_rgba(72,43,28,0.28)] sm:rounded-none">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl text-[#7f3028]">百工坊</DialogTitle>
            <DialogDescription className="text-[#685344]">
              选择一件趁手工具，处理模型、图像与坐标素材。
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            {pixelDirectoryTools.map((tool) => {
              const Icon = toolIcons[tool.icon];
              return (
                <Link
                  key={tool.route}
                  to={tool.route}
                  onClick={() => setToolsOpen(false)}
                  className="group border-2 border-[#806044] bg-[#fff4cf] p-4 shadow-[3px_3px_0_rgba(86,54,35,0.22)] outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-4 focus-visible:ring-tang-red/60"
                >
                  <span className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center border-2 border-[#806044] bg-[#d8bd79] text-[#7f3028]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block font-serif text-base font-bold text-[#7f3028]">
                        {tool.label}
                      </span>
                      <span className="mt-1 block text-xs leading-relaxed text-[#685344]">
                        {tool.description}
                      </span>
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
