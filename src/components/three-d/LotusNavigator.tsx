import { motion } from "framer-motion";
import { useLocation } from "react-router-dom";
import { useState, useEffect, useRef } from "react";

import lotusImage from "@/assets/lotus.webp";

const pages = [
  { path: "/minju" },
  { path: "/guanshi" },
  { path: "/zhaidi" },
  { path: "/yuanlin" },
];

export default function LotusNavigator() {
  const location = useLocation();
  const [currentRotation, setCurrentRotation] = useState(0);
  const prevIndexRef = useRef<number | null>(null);

  const currentIndex = pages.findIndex((page) => page.path === location.pathname);

  // Calculate rotation as linear timeline (no shortcuts)
  useEffect(() => {
    if (currentIndex === -1) return;

    if (prevIndexRef.current === null) {
      // First load: set initial rotation
      setCurrentRotation(-(currentIndex * 90));
    } else {
      const prevIndex = prevIndexRef.current;
      const indexDiff = currentIndex - prevIndex; // Positive = forward in time, Negative = backward

      // Calculate rotation based on index difference
      // Each step is 90 degrees
      // Forward in time (positive diff): counterclockwise (negative rotation)
      // Backward in time (negative diff): clockwise (positive rotation)
      const rotationDelta = -(indexDiff * 90);

      setCurrentRotation((prev) => prev + rotationDelta);
    }

    prevIndexRef.current = currentIndex;
  }, [currentIndex]);

  // Don't show on home page or other pages
  if (currentIndex === -1) return null;

  return (
    <motion.div
      className="pointer-events-none fixed z-40"
      style={{
        left: '50%',
        bottom: '-72px',
        x: '-50%',
      }}
      aria-hidden="true"
    >
      <motion.img
        src={lotusImage}
        alt="莲花导航"
        className="w-36 h-36 drop-shadow-xl"
        animate={{ rotate: currentRotation }}
        transition={{ duration: 0.8, ease: "easeInOut" }}
      />
    </motion.div>
  );
}
