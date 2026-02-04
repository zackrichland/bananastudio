"use client";

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface AppleGlowOverlayProps {
  generationTrigger: number; // Increments each time a new generation starts
}

export function AppleGlowOverlay({ generationTrigger }: AppleGlowOverlayProps) {
  const [showOrb, setShowOrb] = useState(false);
  const prevTriggerRef = useRef(0);

  // Show the pulsating orb animation each time a new generation starts
  useEffect(() => {
    // Trigger animation when the counter increases
    if (generationTrigger > prevTriggerRef.current) {
      setShowOrb(true);

      // Hide the animation after 1.5 seconds (it sweeps across and fades out)
      const timer = setTimeout(() => {
        setShowOrb(false);
      }, 1500);

      prevTriggerRef.current = generationTrigger;
      return () => clearTimeout(timer);
    }
  }, [generationTrigger]);

  return (
    <AnimatePresence>
      {showOrb && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 pointer-events-none z-50 overflow-hidden"
        >
          {/* Primary pulsating orb - starts from bottom center and expands */}
          <motion.div
            initial={{
              x: "calc(50vw - 300px)",
              y: "calc(100vh - 200px)",
              scale: 0.3,
              opacity: 0
            }}
            animate={{
              x: ["calc(50vw - 300px)", "calc(30vw - 300px)", "calc(70vw - 300px)", "calc(50vw - 300px)"],
              y: ["calc(100vh - 200px)", "calc(50vh - 300px)", "calc(30vh - 300px)", "-300px"],
              scale: [0.3, 1, 1.2, 0.8],
              opacity: [0, 0.8, 0.6, 0]
            }}
            transition={{
              duration: 1.4,
              ease: [0.22, 1, 0.36, 1],
              times: [0, 0.3, 0.7, 1]
            }}
            className="absolute w-[600px] h-[600px]"
            style={{
              background:
                "radial-gradient(circle, rgba(236,72,153,0.5) 0%, rgba(249,115,22,0.4) 25%, rgba(234,179,8,0.3) 50%, transparent 70%)",
              filter: "blur(60px)",
            }}
          />

          {/* Secondary orb - blue/purple trailing */}
          <motion.div
            initial={{
              x: "calc(50vw - 200px)",
              y: "calc(100vh - 100px)",
              scale: 0.2,
              opacity: 0
            }}
            animate={{
              x: ["calc(50vw - 200px)", "calc(60vw - 200px)", "calc(40vw - 200px)", "calc(50vw - 200px)"],
              y: ["calc(100vh - 100px)", "calc(60vh - 200px)", "calc(40vh - 200px)", "-200px"],
              scale: [0.2, 0.9, 1.1, 0.6],
              opacity: [0, 0.7, 0.5, 0]
            }}
            transition={{
              duration: 1.5,
              ease: [0.22, 1, 0.36, 1],
              delay: 0.05,
              times: [0, 0.3, 0.7, 1]
            }}
            className="absolute w-[400px] h-[400px]"
            style={{
              background:
                "radial-gradient(circle, rgba(59,130,246,0.5) 0%, rgba(139,92,246,0.4) 40%, transparent 70%)",
              filter: "blur(70px)",
            }}
          />

          {/* Tertiary orb - green accent */}
          <motion.div
            initial={{
              x: "calc(50vw - 150px)",
              y: "calc(100vh - 150px)",
              scale: 0.4,
              opacity: 0
            }}
            animate={{
              x: ["calc(50vw - 150px)", "calc(45vw - 150px)", "calc(55vw - 150px)", "calc(50vw - 150px)"],
              y: ["calc(100vh - 150px)", "calc(55vh - 150px)", "calc(35vh - 150px)", "-150px"],
              scale: [0.4, 1, 0.9, 0.5],
              opacity: [0, 0.6, 0.4, 0]
            }}
            transition={{
              duration: 1.3,
              ease: [0.22, 1, 0.36, 1],
              delay: 0.1,
              times: [0, 0.3, 0.7, 1]
            }}
            className="absolute w-[300px] h-[300px]"
            style={{
              background:
                "radial-gradient(circle, rgba(34,197,94,0.4) 0%, rgba(34,197,94,0.2) 50%, transparent 70%)",
              filter: "blur(50px)",
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// Separate component for the composer border glow
export function ComposerGlowBorder({ isGenerating }: { isGenerating: boolean }) {
  if (!isGenerating) return null;

  return (
    <div className="absolute -inset-[2px] rounded-2xl overflow-hidden pointer-events-none">
      <div
        className="absolute inset-0 glow-border opacity-80"
        style={{
          padding: "2px",
        }}
      />
      {/* Inner mask to show only the border */}
      <div className="absolute inset-[2px] bg-card rounded-[14px]" />
    </div>
  );
}
