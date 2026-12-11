import { motion } from "framer-motion";
import j1 from "@/assets/j1.webp";
import j2 from "@/assets/j2.webp";
import j3 from "@/assets/j3.webp";
import j4 from "@/assets/j4.webp";
import { useInteraction } from "@/contexts/InteractionContext";

export default function CornerBorders() {
  const { state } = useInteraction();

  // 定义动画变体
  const cornerVariants = {
    hidden: (position: string) => ({
      opacity: 0,
      ...(position === 'topLeft' && { x: -100, y: -100 }),
      ...(position === 'topRight' && { x: 100, y: -100 }),
      ...(position === 'bottomRight' && { x: 100, y: 100 }),
      ...(position === 'bottomLeft' && { x: -100, y: 100 }),
    }),
    visible: {
      opacity: 1,
      x: 0,
      y: 0,
      transition: {
        duration: 0.8,
        ease: "easeOut",
      },
    },
    displaced: (position: string) => ({
      opacity: 1,
      ...(position === 'topLeft' && { x: "-110%", y: "-110%" }),
      ...(position === 'topRight' && { x: "110%", y: "-110%" }),
      ...(position === 'bottomRight' && { x: "110%", y: "110%" }),
      ...(position === 'bottomLeft' && { x: "-110%", y: "110%" }),
      transition: {
        duration: 0.45,
        ease: "easeInOut",
      },
    }),
  };

  return (
    <>
      {/* 左上角 */}
      <motion.div
        className="fixed top-0 left-0 z-[120] pointer-events-none"
        custom="topLeft"
        initial="hidden"
        animate={state.aiChatDrawerOpen ? "displaced" : "visible"}
        variants={cornerVariants}
      >
        <img
          src={j1}
          alt=""
          className="w-24 h-24 md:w-32 md:h-32 object-contain"
          aria-hidden="true"
        />
      </motion.div>

      {/* 右上角 */}
      <motion.div
        className="fixed top-0 right-0 z-[120] pointer-events-none"
        custom="topRight"
        initial="hidden"
        animate={state.aiChatDrawerOpen ? "displaced" : "visible"}
        variants={cornerVariants}
      >
        <img
          src={j2}
          alt=""
          className="w-24 h-24 md:w-32 md:h-32 object-contain"
          aria-hidden="true"
        />
      </motion.div>

      {/* 右下角 */}
      <motion.div
        className="fixed bottom-0 right-0 z-[120] pointer-events-none"
        custom="bottomRight"
        initial="hidden"
        animate={state.aiChatDrawerOpen ? "displaced" : "visible"}
        variants={cornerVariants}
      >
        <img
          src={j3}
          alt=""
          className="w-24 h-24 md:w-32 md:h-32 object-contain"
          aria-hidden="true"
        />
      </motion.div>

      {/* 左下角 */}
      <motion.div
        className="fixed bottom-0 left-0 z-[120] pointer-events-none"
        custom="bottomLeft"
        initial="hidden"
        animate={state.aiChatDrawerOpen ? "displaced" : "visible"}
        variants={cornerVariants}
      >
        <img
          src={j4}
          alt=""
          className="w-24 h-24 md:w-32 md:h-32 object-contain"
          aria-hidden="true"
        />
      </motion.div>
    </>
  );
}
