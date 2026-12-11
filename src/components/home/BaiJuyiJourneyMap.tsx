import {
  type KeyboardEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, CornerDownLeft, MapPin, Route } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { buildingsData } from "@/data/buildings";
import {
  cityDescriptions,
  journeyStops,
  type JourneyCityId,
  type JourneyPhase,
} from "@/data/baiJuyiJourney";
import { SESSION_STORAGE_KEYS } from "@/lib/demoStorage";

const SESSION_KEY = SESSION_STORAGE_KEYS.journeyStop;
const SAME_CITY_DURATION = 650;
const CITY_TRANSITION_DURATION = 900;

function readStoredIndex() {
  if (typeof window === "undefined") return 0;

  const storedId = window.sessionStorage.getItem(SESSION_KEY);
  const storedIndex = journeyStops.findIndex((stop) => stop.id === storedId);
  return storedIndex >= 0 ? storedIndex : 0;
}

function wait(duration: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, duration));
}

export default function BaiJuyiJourneyMap() {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const initialIndex = useMemo(readStoredIndex, []);
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [visualIndex, setVisualIndex] = useState(initialIndex);
  const [activeCity, setActiveCity] = useState<JourneyCityId>(journeyStops[initialIndex].city);
  const [phase, setPhase] = useState<JourneyPhase>("idle");
  const [statusMessage, setStatusMessage] = useState(
    `当前位于${journeyStops[initialIndex].name}，${journeyStops[initialIndex].age}`,
  );
  const [failedAvatars, setFailedAvatars] = useState<Record<string, boolean>>({});
  const phaseRef = useRef<JourneyPhase>("idle");
  const currentIndexRef = useRef(initialIndex);
  const mountedRef = useRef(true);

  useEffect(() => {
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const currentStop = journeyStops[currentIndex];
  const visualStop = journeyStops[visualIndex];
  const currentBuilding = buildingsData[currentStop.id];
  const city = cityDescriptions[activeCity];
  const visibleStops = journeyStops.filter((stop) => stop.city === activeCity);
  const avatarFailed = currentStop.avatarSrc ? failedAvatars[currentStop.id] : true;

  const setJourneyPhase = useCallback((nextPhase: JourneyPhase) => {
    phaseRef.current = nextPhase;
    if (mountedRef.current) setPhase(nextPhase);
  }, []);

  const settleAt = useCallback((index: number) => {
    const stop = journeyStops[index];
    currentIndexRef.current = index;
    window.sessionStorage.setItem(SESSION_KEY, stop.id);

    if (!mountedRef.current) return;
    setCurrentIndex(index);
    setVisualIndex(index);
    setStatusMessage(`已抵达${stop.name}，${stop.age}，可按回车进入`);
  }, []);

  const travelOneStep = useCallback(
    async (nextIndex: number) => {
      const fromStop = journeyStops[currentIndexRef.current];
      const nextStop = journeyStops[nextIndex];
      const reducedDuration = prefersReducedMotion ? 120 : undefined;

      if (fromStop.city === nextStop.city) {
        setJourneyPhase("moving");
        setStatusMessage(`正在前往${nextStop.name}`);
        if (mountedRef.current) setVisualIndex(nextIndex);
        await wait(reducedDuration ?? SAME_CITY_DURATION);
      } else {
        setJourneyPhase("cityTransition");
        setStatusMessage(`正在从${cityDescriptions[fromStop.city].title}前往${cityDescriptions[nextStop.city].title}`);
        await wait(reducedDuration ?? CITY_TRANSITION_DURATION / 2);
        if (mountedRef.current) {
          setActiveCity(nextStop.city);
          setVisualIndex(nextIndex);
        }
        await wait(reducedDuration ?? CITY_TRANSITION_DURATION / 2);
      }

      settleAt(nextIndex);
    },
    [prefersReducedMotion, setJourneyPhase, settleAt],
  );

  const moveToIndex = useCallback(
    async (targetIndex: number) => {
      if (
        phaseRef.current !== "idle" ||
        targetIndex < 0 ||
        targetIndex >= journeyStops.length ||
        targetIndex === currentIndexRef.current
      ) {
        return;
      }

      const direction = targetIndex > currentIndexRef.current ? 1 : -1;

      while (currentIndexRef.current !== targetIndex && mountedRef.current) {
        const nextIndex = currentIndexRef.current + direction;
        await travelOneStep(nextIndex);
      }

      setJourneyPhase("idle");
    },
    [setJourneyPhase, travelOneStep],
  );

  const enterCurrentStop = useCallback(() => {
    if (phaseRef.current !== "idle") return;
    window.scrollTo({ top: 0, behavior: "smooth" });
    navigate(journeyStops[currentIndexRef.current].route);
  }, [navigate]);

  const handleMapKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") {
      event.preventDefault();
      void moveToIndex(currentIndexRef.current - 1);
      return;
    }

    if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") {
      event.preventDefault();
      void moveToIndex(currentIndexRef.current + 1);
      return;
    }

    if (event.key === "Enter" && event.target === event.currentTarget) {
      event.preventDefault();
      enterCurrentStop();
    }
  };

  const routePath = activeCity === "changan" ? "M 69 65 Q 59 48 50 53 Q 65 63 82 78" : "";
  const horizontalDelta = visualStop.position.x - currentStop.position.x;
  const movingRight = phase === "moving" && horizontalDelta > 0;
  const movingLeft = phase === "moving" && horizontalDelta < 0;
  const movementTilt = movingRight ? 1.5 : movingLeft ? -1.5 : 0;
  const avatarFacing = movingRight ? "east" : movingLeft ? "west" : "default";

  return (
    <div className="relative z-10 grid grid-cols-1 gap-4 md:grid-cols-12 md:gap-6">
      <aside className="order-3 h-full md:order-1 md:col-span-3" aria-label="当前城市介绍">
        <div className="overflow-hidden rounded-lg border-2 border-tang-ochre bg-tang-white/60 backdrop-blur-sm md:sticky md:top-24 md:h-[620px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCity}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: prefersReducedMotion ? 0.1 : 0.3 }}
              className="flex h-full flex-col"
            >
              <div className="border-b border-tang-ochre/20 bg-gradient-to-br from-tang-ochre/5 to-tang-red/5 p-5">
                <h3 className="mb-1 text-xl font-serif text-tang-red">{city.title}</h3>
                <p className="text-sm font-medium text-tang-ochre">{city.subtitle}</p>
              </div>

              <div className="border-b border-tang-ochre/20 p-5">
                <p className="text-sm leading-relaxed text-tang-black/70">{city.description}</p>
              </div>

              <div className="flex-1 overflow-y-auto p-5">
                <div className="mb-4 flex items-center gap-2">
                  <div className="h-5 w-1 rounded-full bg-gradient-to-b from-tang-red to-tang-ochre" />
                  <h4 className="text-base font-bold text-tang-ochre">建筑特色</h4>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-1">
                  {city.features.map((feature) => (
                    <div
                      key={feature.title}
                      className="rounded-lg border border-tang-ochre/20 bg-white/60 p-4 transition-colors hover:border-tang-ochre/40"
                    >
                      <h5 className="mb-2 flex items-center gap-2 text-sm font-medium text-tang-red">
                        <span className="h-1.5 w-1.5 rounded-full bg-tang-ochre" />
                        {feature.title}
                      </h5>
                      <p className="text-xs leading-relaxed text-tang-black/70">{feature.content}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-tang-ochre/20 bg-tang-white/40 px-5 py-3">
                <p className="text-center text-xs italic text-tang-red/50">{city.quotation}</p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </aside>

      <section className="order-1 md:order-2 md:col-span-6" aria-label="白居易两京行旅地图">
        <div
          className="relative flex h-[440px] items-center justify-center overflow-hidden rounded-lg border-2 border-tang-ochre/40 bg-[#dfc79b]/35 p-2 shadow-inner outline-none backdrop-blur-sm focus-visible:ring-4 focus-visible:ring-tang-red/25 md:h-[620px]"
          role="group"
          tabIndex={0}
          aria-label="行旅地图。使用左右方向键或A、D键移动，抵达后按回车进入。"
          onKeyDown={handleMapKeyDown}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeCity}
              initial={{ opacity: 0, x: activeCity === "luoyang" ? 40 : -40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: activeCity === "luoyang" ? -40 : 40 }}
              transition={{ duration: prefersReducedMotion ? 0.1 : 0.35 }}
              className="relative w-full overflow-hidden rounded-md shadow-[0_16px_40px_rgba(78,45,23,0.2)]"
              style={{ aspectRatio: city.aspectRatio }}
            >
              <img
                src={city.mapSrc}
                alt={city.mapAlt}
                className="absolute inset-0 h-full w-full object-contain"
                decoding="async"
              />

              {routePath && (
                <svg
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d={routePath}
                    fill="none"
                    stroke="rgba(115, 57, 35, 0.62)"
                    strokeWidth="0.7"
                    strokeDasharray="1.4 1.8"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              )}

              {visibleStops.map((stop) => {
                const stopIndex = journeyStops.findIndex((item) => item.id === stop.id);
                const isCurrent = stopIndex === currentIndex && phase === "idle";

                return (
                  <button
                    key={stop.id}
                    type="button"
                    onClick={() => void moveToIndex(stopIndex)}
                    className="group absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 rounded-md p-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-tang-red/60"
                    style={{ left: `${stop.position.x}%`, top: `${stop.position.y}%` }}
                    aria-label={`${stop.period}，${stop.name}，${stop.age}`}
                    aria-current={isCurrent ? "step" : undefined}
                  >
                    <span
                      className={`grid h-5 w-5 place-items-center rounded-full border-2 shadow-md transition-all duration-300 ${
                        isCurrent
                          ? "scale-110 border-tang-white bg-tang-red text-white ring-4 ring-tang-red/25"
                          : "border-tang-white/90 bg-tang-ochre/85 text-white group-hover:scale-110 group-hover:bg-tang-red"
                      }`}
                    >
                      <MapPin className="h-3 w-3" aria-hidden="true" />
                    </span>
                    <span className="whitespace-nowrap rounded-sm bg-tang-white/90 px-2 py-0.5 text-[10px] font-medium text-tang-red shadow-sm md:text-xs">
                      {stop.name}
                    </span>
                  </button>
                );
              })}

              <motion.div
                className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full"
                animate={{ left: `${visualStop.position.x}%`, top: `${visualStop.position.y}%` }}
                transition={{
                  duration:
                    phase === "moving" && !prefersReducedMotion ? SAME_CITY_DURATION / 1000 : 0.12,
                  ease: [0.4, 0, 0.2, 1],
                }}
                aria-hidden="true"
              >
                <motion.div
                  animate={
                    phase === "moving" && !prefersReducedMotion
                      ? { y: [0, -4, 0], rotate: [0, movementTilt, 0] }
                      : { y: 0, rotate: 0 }
                  }
                  transition={{ duration: 0.36, repeat: phase === "moving" ? Infinity : 0 }}
                  className="relative flex flex-col items-center"
                >
                  {currentStop.avatarSrc && !avatarFailed ? (
                    <img
                      src={currentStop.avatarSrc}
                      alt=""
                      data-facing={avatarFacing}
                      onError={() =>
                        setFailedAvatars((current) => ({ ...current, [currentStop.id]: true }))
                      }
                      className="h-16 w-16 object-contain drop-shadow-lg"
                      style={{
                        imageRendering: "pixelated",
                        transform: movingRight ? "scaleX(-1)" : "scaleX(1)",
                        transformOrigin: "bottom center",
                      }}
                    />
                  ) : (
                    <div className="relative grid h-12 w-12 place-items-center rounded-xl border-2 border-[#f2d28e] bg-gradient-to-br from-[#9f2e2f] to-[#6d171d] text-xl font-serif text-[#f8e7ba] shadow-[0_8px_16px_rgba(54,21,17,0.35)] md:h-14 md:w-14 md:text-2xl">
                      乐
                      <span className="absolute -right-2 -top-2 rounded-full border border-tang-white bg-tang-ochre px-1.5 py-0.5 text-[9px] font-sans text-white shadow-sm">
                        {currentStop.age}
                      </span>
                    </div>
                  )}
                  <span className="mt-1 h-2 w-8 rounded-full bg-black/20 blur-[1px]" />
                </motion.div>
              </motion.div>
            </motion.div>
          </AnimatePresence>

          <div className="absolute left-3 top-3 z-20 flex items-center gap-2 rounded-full border border-tang-ochre/25 bg-tang-white/90 px-3 py-1.5 text-xs text-tang-ochre shadow-sm backdrop-blur-sm">
            <Route className="h-3.5 w-3.5" aria-hidden="true" />
            第 {currentIndex + 1} 程 / 共 {journeyStops.length} 程
          </div>

          <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-tang-ochre/25 bg-tang-white/90 px-3 py-1.5 text-[10px] text-tang-black/65 shadow-sm backdrop-blur-sm sm:text-xs">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            A / D 或方向键移动
            <span className="h-3 w-px bg-tang-ochre/30" />
            Enter 进入
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </div>

          <AnimatePresence>
            {phase === "cityTransition" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: prefersReducedMotion ? 0.1 : 0.25 }}
                className="absolute inset-0 z-40 grid place-items-center bg-[#ead6aa]/90 backdrop-blur-sm"
                aria-live="polite"
              >
                <div className="mx-6 max-w-sm rounded-lg border border-tang-ochre/40 bg-tang-white/90 px-8 py-6 text-center shadow-2xl">
                  <p className="mb-2 text-xs tracking-[0.35em] text-tang-ochre">两京行旅</p>
                  <p className="text-xl font-serif text-tang-red">长安 · 洛阳</p>
                  <div className="mx-auto my-4 h-px w-28 bg-gradient-to-r from-transparent via-tang-ochre to-transparent" />
                  <p className="text-sm text-tang-black/65">一程山水，一段人生</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <p className="sr-only" aria-live="polite">
            {statusMessage}
          </p>
        </div>
      </section>

      <aside className="order-2 h-full md:order-3 md:col-span-3" aria-label="白居易当前时期档案">
        <div className="flex overflow-hidden rounded-lg border-2 border-tang-ochre bg-tang-white/65 backdrop-blur-sm md:sticky md:top-24 md:h-[620px] md:flex-col">
          <div className="relative hidden w-2/5 overflow-hidden border-r border-tang-ochre/20 bg-gradient-to-b from-tang-ochre/10 to-transparent sm:block md:h-48 md:w-full md:border-b md:border-r-0">
            <AnimatePresence mode="wait">
              <motion.img
                key={currentStop.id}
                src={currentStop.profileSrc}
                alt={`${currentStop.age}的白居易人物像`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: prefersReducedMotion ? 0.1 : 0.3 }}
                className="absolute inset-0 h-full w-full object-contain object-bottom"
              />
            </AnimatePresence>
            <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-tang-white/85 to-transparent" />
          </div>

          <div className="flex min-w-0 flex-1 flex-col p-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStop.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: prefersReducedMotion ? 0.1 : 0.25 }}
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="rounded bg-tang-ochre/10 px-2 py-1 text-xs font-medium text-tang-ochre">
                    {currentStop.period}
                  </span>
                  <span className="text-xs text-tang-black/45">{currentStop.year}</span>
                </div>
                <h3 className="mb-1 text-xl text-tang-red">{currentBuilding.title}</h3>
                <p className="mb-3 text-sm font-medium text-tang-ochre">
                  {currentStop.age} · {currentStop.event}
                </p>
                <p className="text-sm leading-relaxed text-tang-black/70">{currentStop.description}</p>
              </motion.div>
            </AnimatePresence>

            <div className="my-4 h-px bg-tang-ochre/20" />

            <div className="flex-1 overflow-y-auto">
              <p className="mb-3 text-xs font-medium tracking-[0.2em] text-tang-red/60">乐天四程</p>
              <ol className="space-y-2">
                {journeyStops.map((stop, index) => {
                  const isCurrent = index === currentIndex;
                  const isPassed = index < currentIndex;

                  return (
                    <li key={stop.id}>
                      <button
                        type="button"
                        onClick={() => void moveToIndex(index)}
                        disabled={phase !== "idle"}
                        aria-current={isCurrent ? "step" : undefined}
                        className={`flex w-full items-center gap-3 rounded-md border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tang-red/40 disabled:cursor-wait ${
                          isCurrent
                            ? "border-tang-red/35 bg-tang-red/10 text-tang-red"
                            : "border-transparent bg-tang-white/35 text-tang-black/60 hover:border-tang-ochre/25 hover:bg-tang-ochre/10"
                        }`}
                      >
                        <span
                          className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[10px] ${
                            isCurrent || isPassed
                              ? "bg-tang-red text-white"
                              : "border border-tang-ochre/30 bg-tang-white text-tang-ochre"
                          }`}
                        >
                          {index + 1}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-xs font-medium">{stop.period}</span>
                          <span className="block truncate text-[10px] opacity-70">{stop.age} · {stop.name}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>

            <button
              type="button"
              onClick={enterCurrentStop}
              disabled={phase !== "idle"}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-md bg-gradient-to-r from-tang-red to-tang-ochre px-4 py-3 text-sm font-medium text-white shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-tang-red/25 disabled:cursor-wait disabled:opacity-60 disabled:hover:translate-y-0"
            >
              <CornerDownLeft className="h-4 w-4" aria-hidden="true" />
              {phase === "idle" ? "进入此程" : "行旅途中"}
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
