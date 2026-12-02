"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { useMotionValue, useSpring, useVelocity, useTransform } from "framer-motion";
import * as m from "framer-motion/m";

const EASING: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface PreviewItem {
  slug: string;
  title: string;
  screenshot: {
    src: string;
    alt: string;
    width: number;
    height: number;
  };
}

interface SelectedWorkDesktopPreviewProps {
  items: PreviewItem[];
  hoveredIndex: number | null;
  pointerPos: { x: number; y: number };
}

// Compact, golden-ratio proportioned preview card
const CARD_WIDTH = 320;
const CARD_HEIGHT = 200;

export default function SelectedWorkDesktopPreview({
  items,
  hoveredIndex,
  pointerPos,
}: SelectedWorkDesktopPreviewProps) {
  // Motion values for pointer position
  const mouseX = useMotionValue(-1000);
  const mouseY = useMotionValue(-1000);

  // Smooth spring for the circle following the pointer directly
  const circleSpringConfig = { damping: 30, stiffness: 260, mass: 0.35 };
  const smoothCircleX = useSpring(mouseX, circleSpringConfig);
  const smoothCircleY = useSpring(mouseY, circleSpringConfig);

  // Motion values for the floating card
  const cardX = useMotionValue(-1000);
  const cardY = useMotionValue(-1000);

  // Smooth spring for card movement - buttery smooth glide with subtle inertia
  const cardSpringConfig = { damping: 28, stiffness: 180, mass: 0.55 };
  const smoothCardX = useSpring(cardX, cardSpringConfig);
  const smoothCardY = useSpring(cardY, cardSpringConfig);

  // Velocity-based dynamic tilt: tilts organically into the cursor motion (-6deg to +4deg)
  const mouseVelocityX = useVelocity(mouseX);
  const rawTilt = useTransform(mouseVelocityX, [-1400, 0, 1400], [-6, -2, 4]);
  const smoothTilt = useSpring(rawTilt, { damping: 24, stiffness: 180 });

  const isInitialized = useRef(false);

  useEffect(() => {
    if (pointerPos.x > 0 && pointerPos.y > 0) {
      const winWidth = typeof window !== "undefined" ? window.innerWidth : 1440;
      const winHeight = typeof window !== "undefined" ? window.innerHeight : 900;

      // Position card beside pointer with smooth edge bounding
      let targetX = pointerPos.x + 28;
      // If card would overflow the right edge, flip to left of cursor
      if (targetX + CARD_WIDTH > winWidth - 20) {
        targetX = pointerPos.x - CARD_WIDTH - 28;
      }
      // Safety bounds within screen
      targetX = Math.max(16, Math.min(targetX, winWidth - CARD_WIDTH - 16));

      // Vertical centering with margin bounds
      let targetY = pointerPos.y - CARD_HEIGHT / 2;
      targetY = Math.max(20, Math.min(targetY, winHeight - CARD_HEIGHT - 20));

      if (!isInitialized.current) {
        // Prevent initial jump from -1000px off-screen
        mouseX.jump(pointerPos.x);
        mouseY.jump(pointerPos.y);
        cardX.jump(targetX);
        cardY.jump(targetY);
        isInitialized.current = true;
      } else {
        mouseX.set(pointerPos.x);
        mouseY.set(pointerPos.y);
        cardX.set(targetX);
        cardY.set(targetY);
      }
    }
  }, [pointerPos, mouseX, mouseY, cardX, cardY]);

  if (hoveredIndex === null || !items[hoveredIndex]) return null;

  const currentItem = items[hoveredIndex];

  return (
    <>
      {/* Floating Preview Card with dynamic organic tilt and layered glassmorphism */}
      <m.div
        initial={{ opacity: 0, scale: 0.92, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 10 }}
        transition={{ duration: 0.22, ease: EASING }}
        style={{
          position: "fixed",
          left: 0,
          top: 0,
          x: smoothCardX,
          y: smoothCardY,
          rotate: smoothTilt,
          transformOrigin: "center center",
          pointerEvents: "none",
          zIndex: 50,
        }}
        data-testid="selected-work-hover-card"
        className="relative group"
      >
        {/* Ambient Soft Glow aura matching accent tone */}
        <div className="absolute -inset-2 bg-gradient-to-r from-blue-500/20 via-indigo-500/15 to-sky-400/20 rounded-2xl blur-xl -z-10 pointer-events-none opacity-80" />

        {/* Floating Card Container */}
        <div className="w-[320px] h-[200px] rounded-xl bg-white/95 dark:bg-[#0c182c]/95 backdrop-blur-xl p-2.5 shadow-[0_20px_45px_-12px_rgba(15,23,42,0.25),0_0_0_1px_rgba(226,232,240,0.85)] dark:shadow-[0_25px_50px_-12px_rgba(0,0,0,0.85),0_0_0_1px_rgba(255,255,255,0.1)] flex flex-col transition-colors duration-200">
          {/* Window Chrome Header Bar */}
          <div className="flex items-center justify-between pb-2 px-1">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#FF5F56]/90 shadow-sm" />
              <span className="w-2 h-2 rounded-full bg-[#FFBD2E]/90 shadow-sm" />
              <span className="w-2 h-2 rounded-full bg-[#27C93F]/90 shadow-sm" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-mono font-medium text-slate-700 dark:text-slate-300 truncate max-w-[170px]">
                {currentItem.title}
              </span>
              <span className="text-[9px] font-mono font-semibold uppercase tracking-wider text-blue-600 dark:text-[#93C5FD] bg-blue-50 dark:bg-blue-950/70 px-1.5 py-0.5 rounded border border-blue-200/60 dark:border-blue-800/60">
                Preview
              </span>
            </div>
          </div>

          {/* Screenshot Container with object-fit for clean readability */}
          <div className="relative flex-1 w-full rounded-lg overflow-hidden border border-slate-200/80 dark:border-white/10 bg-slate-900 shadow-inner">
            <Image
              src={currentItem.screenshot.src}
              alt={currentItem.screenshot.alt}
              fill
              sizes="320px"
              priority
              className="object-cover object-top"
            />
          </div>
        </div>
      </m.div>

      {/* Sleek magnetic "VIEW" Badge Following Pointer Directly */}
      <m.div
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.7 }}
        transition={{ duration: 0.16, ease: EASING }}
        style={{
          position: "fixed",
          left: 0,
          top: 0,
          x: smoothCircleX,
          y: smoothCircleY,
          transform: "translate(-50%, -50%)",
          pointerEvents: "none",
          zIndex: 51,
        }}
        data-testid="selected-work-view-circle"
        className="w-12 h-12 rounded-full bg-[#1D5FD6] dark:bg-white text-white dark:text-[#0B1F38] text-[10px] font-black uppercase tracking-wider flex items-center justify-center shadow-[0_8px_20px_rgba(29,95,214,0.35)] dark:shadow-[0_8px_24px_rgba(255,255,255,0.25)] border border-white/20 dark:border-black/10 pointer-events-none"
      >
        VIEW
      </m.div>
    </>
  );
}
