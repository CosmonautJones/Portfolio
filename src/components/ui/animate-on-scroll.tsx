"use client";

import { useRef } from "react";
import { m, useInView } from "motion/react";
import type { ReactNode } from "react";

type AnimationVariant =
  | "fade-up"
  | "fade-in"
  | "scale-in"
  | "slide-in-left"
  | "slide-in-right";

interface AnimateOnScrollProps {
  children: ReactNode;
  variant?: AnimationVariant;
  delay?: number;
  duration?: number;
  className?: string;
  once?: boolean;
  amount?: number;
}

/**
 * Content is visible at load: every variant keeps full opacity and moves only
 * by a small transform, so nothing sits blank while waiting to scroll into view.
 */
export const REVEAL_VARIANTS = {
  "fade-up": {
    hidden: { opacity: 1, y: 12 },
    visible: { opacity: 1, y: 0 },
  },
  "fade-in": {
    hidden: { opacity: 1, y: 6 },
    visible: { opacity: 1, y: 0 },
  },
  "scale-in": {
    hidden: { opacity: 1, scale: 0.985 },
    visible: { opacity: 1, scale: 1 },
  },
  "slide-in-left": {
    hidden: { opacity: 1, x: -12 },
    visible: { opacity: 1, x: 0 },
  },
  "slide-in-right": {
    hidden: { opacity: 1, x: 12 },
    visible: { opacity: 1, x: 0 },
  },
};

export function AnimateOnScroll({
  children,
  variant = "fade-up",
  delay = 0,
  duration = 0.28,
  className,
  once = true,
  amount = 0.2,
}: AnimateOnScrollProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once, amount });

  // Reduced motion is handled by <MotionConfig reducedMotion="user"> in
  // MotionProvider. Branching the markup here would diverge from the server
  // render and leave the content stuck at opacity 0 after hydration.
  return (
    <m.div
      ref={ref}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={REVEAL_VARIANTS[variant]}
      transition={{
        duration: Math.min(duration, 0.3),
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
    >
      {children}
    </m.div>
  );
}
