import type { ReactNode } from "react";
import { motion } from "framer-motion";
import PixelDirectoryStrip from "@/components/common/PixelDirectoryStrip";

interface PeriodPageShellProps {
  sequence: string;
  periodName: string;
  era: string;
  lifeStage: string;
  buildingName: string;
  children: ReactNode;
  afterContent?: ReactNode;
}

export default function PeriodPageShell({
  sequence,
  periodName,
  era,
  lifeStage,
  buildingName,
  children,
  afterContent,
}: PeriodPageShellProps) {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-tang-white text-tang-black">
      <PixelDirectoryStrip />

      <main className="relative z-10 px-4 pb-36 pt-6 sm:px-6 md:pt-8 lg:px-8 xl:px-10">
        <section className="mx-auto flex min-h-[calc(100vh-7rem)] max-w-[1500px] flex-col justify-center gap-4">
          <motion.header
            initial={{ opacity: 0, y: -18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="rounded-lg border border-tang-ochre/18 bg-[rgba(248,244,233,0.22)] px-4 py-4 text-center text-tang-black shadow-[0_14px_48px_rgba(146,55,33,0.10)] backdrop-blur-xl sm:px-5 sm:py-5"
          >
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="rounded-sm border border-tang-ochre/70 bg-tang-red px-2.5 py-1 text-xs font-medium tracking-[0.18em] text-tang-white">
                {sequence}
              </span>
              <span className="font-elegant text-sm text-tang-black/72">{periodName}</span>
              <span className="hidden h-3 w-px bg-tang-black/18 sm:inline-block" />
              <span className="font-elegant text-sm text-tang-ochre">{era}</span>
              <span className="hidden h-3 w-px bg-tang-black/18 sm:inline-block" />
              <span className="font-elegant text-sm text-tang-black/78">{lifeStage}</span>
            </div>

            <h1 className="mx-auto mt-2 font-display text-[2.2rem] leading-[0.98] text-tang-black drop-shadow-[0_4px_14px_rgba(217,179,106,0.24)] sm:mt-3 sm:text-5xl sm:leading-[0.95] lg:text-[3.35rem] xl:text-[3.6rem]">
              {buildingName}
            </h1>
          </motion.header>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: "easeOut" }}
            className="min-w-0"
          >
            {children}
          </motion.div>
        </section>

        {afterContent && (
          <section className="mx-auto mt-8 max-w-[1500px] lg:mt-10">
            {afterContent}
          </section>
        )}
      </main>
    </div>
  );
}
