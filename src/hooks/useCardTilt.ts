"use client";

import { HOVER_SPRING } from "@/lib/motion";
import { useMotionValue, useSpring, useTransform } from "framer-motion";
import { useCallback } from "react";

const MAX_TILT = 5;

export function useCardTilt() {
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const hoverLift = useMotionValue(0);

  const springX = useSpring(mouseX, HOVER_SPRING);
  const springY = useSpring(mouseY, HOVER_SPRING);
  const springLift = useSpring(hoverLift, HOVER_SPRING);

  const rotateX = useTransform(springY, [0, 1], [MAX_TILT, -MAX_TILT]);
  const rotateY = useTransform(springX, [0, 1], [-MAX_TILT, MAX_TILT]);
  const liftY = useTransform(springLift, [0, 1], [0, -8]);

  const onMouseMove = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      mouseX.set((e.clientX - rect.left) / rect.width);
      mouseY.set((e.clientY - rect.top) / rect.height);
    },
    [mouseX, mouseY],
  );

  const onEnter = useCallback(() => {
    hoverLift.set(1);
  }, [hoverLift]);

  const onLeave = useCallback(() => {
    hoverLift.set(0);
    mouseX.set(0.5);
    mouseY.set(0.5);
  }, [hoverLift, mouseX, mouseY]);

  return {
    rotateX,
    rotateY,
    liftY,
    onMouseMove,
    onEnter,
    onLeave,
  };
}
