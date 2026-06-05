"use client";

import { PARALLAX_LAYERS } from "@/lib/motion";
import { motion, useReducedMotion, useTransform, type MotionValue } from "framer-motion";
import type { ReactNode } from "react";

type LayerKey = keyof typeof PARALLAX_LAYERS;

type ParallaxLayerProps = {
  children: ReactNode;
  parallaxX: MotionValue<number>;
  parallaxY: MotionValue<number>;
  layer: LayerKey;
  className?: string;
};

export function ParallaxLayer({
  children,
  parallaxX,
  parallaxY,
  layer,
  className = "",
}: ParallaxLayerProps) {
  const reduceMotion = useReducedMotion();
  const mult = PARALLAX_LAYERS[layer];
  const x = useTransform(parallaxX, (v) => v * mult.x);
  const y = useTransform(parallaxY, (v) => v * mult.y);

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div className={className} style={{ x, y }}>
      {children}
    </motion.div>
  );
}
