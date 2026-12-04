"use client";

import { useRef } from "react";
import { m, useInView } from "motion/react";
import type { ReactNode } from "react";

interface StaggerChildrenProps {
  children: ReactNode;
  className?: string;
  staggerDelay?: number;
  once?: boolean;
  amount?: number;
}

export function StaggerChildren({
  children,
  className,
  staggerDelay = 0.05,
  once = true,
  amount = 0.15,
}: StaggerChildrenProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once, amount });

  // See AnimateOnScroll: reduced motion comes from MotionConfig, never from
  // a markup branch that would disagree with the server render.
  return (
    <m.div
      ref={ref}
      className={className}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={{
        visible: {
          transition: { staggerChildren: staggerDelay },
        },
      }}
    >
      {children}
    </m.div>
  );
}

/** Items stay fully visible; only a short transform plays as they enter. */
export const STAGGER_ITEM_VARIANTS = {
  hidden: { opacity: 1, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease: [0.16, 1, 0.3, 1] as const },
  },
};

export function StaggerItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <m.div
      className={className}
      variants={STAGGER_ITEM_VARIANTS}
    >
      {children}
    </m.div>
  );
}
