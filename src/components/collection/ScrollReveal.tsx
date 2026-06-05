"use client";

import { CINEMATIC_EASE } from "@/lib/motion";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { useRef, type ReactNode } from "react";

type ScrollRevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
};

export function ScrollReveal({
  children,
  className,
  delay = 0,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px -5% 0px" });
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y: reduceMotion ? 0 : 40 }}
      animate={
        inView
          ? { opacity: 1, y: 0 }
          : { opacity: 0, y: reduceMotion ? 0 : 40 }
      }
      transition={{ duration: 1.2, delay, ease: CINEMATIC_EASE }}
    >
      {children}
    </motion.div>
  );
}
