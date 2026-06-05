"use client";

import { CURSOR_SPRING, PARALLAX_RANGE } from "@/lib/motion";
import { useMotionValue, useSpring } from "framer-motion";
import { useCallback } from "react";

export function useSubtleParallax() {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const smoothX = useSpring(x, CURSOR_SPRING);
  const smoothY = useSpring(y, CURSOR_SPRING);

  const onPointerMove = useCallback(
    (clientX: number, clientY: number) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const nx = (clientX / w - 0.5) * 2;
      const ny = (clientY / h - 0.5) * 2;
      x.set(nx * PARALLAX_RANGE.x);
      y.set(ny * PARALLAX_RANGE.y);
    },
    [x, y],
  );

  const resetParallax = useCallback(() => {
    x.set(0);
    y.set(0);
  }, [x, y]);

  return { smoothX, smoothY, onPointerMove, resetParallax };
}
