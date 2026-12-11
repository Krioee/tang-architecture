import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { MessageCircleQuestion } from "lucide-react";
import PixelDirectoryStrip from "@/components/common/PixelDirectoryStrip";
import BaiJuyiJourneyMap from "@/components/home/BaiJuyiJourneyMap";
import HomeDecorations from "@/components/home/HomeDecorations";
import ParallaxHero from "@/components/home/ParallaxHero";
import QuizModal from "@/components/quiz/QuizModal";
import homeUnifiedBg from "@/assets/home-unified-bg.webp";

export default function Home() {
  const mapRef = useRef<HTMLElement>(null);
  const [showQuiz, setShowQuiz] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const scrollToMap = () => {
    mapRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-tang-white">
      <div
        className="pointer-events-none absolute inset-0 z-0 bg-cover bg-top bg-no-repeat"
        style={{
          backgroundImage: `url(${homeUnifiedBg})`,
          backgroundAttachment: "scroll",
          backgroundPosition: "center top",
          backgroundSize: "cover",
        }}
      />
      <HomeDecorations />

      <div className="relative">
        <PixelDirectoryStrip />
        <ParallaxHero onScrollToMap={scrollToMap}>
          <div>
            <button
              type="button"
              onClick={() => setShowQuiz(true)}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-tang-ochre to-tang-red px-6 py-3 font-medium text-white shadow-xl shadow-tang-red/20 transition-all duration-300 hover:scale-105 hover:shadow-2xl"
            >
              <MessageCircleQuestion className="h-5 w-5" />
              <span>测测你的唐代建筑知识</span>
            </button>
          </div>
        </ParallaxHero>

        <motion.section
          ref={mapRef}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.8 }}
          className="relative overflow-hidden px-4 py-8"
        >
          <div className="container relative mx-auto">
            <div className="relative z-30 mx-auto mb-10 w-fit max-w-full px-6 py-3 text-center sm:px-10">
              <div
                className="absolute -inset-x-6 -inset-y-2 bg-tang-white/10 backdrop-blur-[8px] sm:-inset-x-10"
                style={{
                  maskImage: "radial-gradient(ellipse at center, black 48%, transparent 80%)",
                  WebkitMaskImage: "radial-gradient(ellipse at center, black 48%, transparent 80%)",
                }}
                aria-hidden="true"
              />
              <h2 className="relative mb-3 text-center text-2xl font-serif text-tang-red md:text-3xl">
                乐天四程・两京筑影卷
              </h2>
              <p className="relative text-center text-lg text-tang-ochre md:text-xl">
                人生四幕皆风景，一砖一瓦是盛唐
              </p>
            </div>

            <BaiJuyiJourneyMap />
          </div>
        </motion.section>

        <QuizModal open={showQuiz} onOpenChange={setShowQuiz} />
      </div>
    </div>
  );
}
