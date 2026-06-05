"use client";

import { PARALLAX_LAYERS } from "@/lib/motion";
import { motion, type MotionValue, useTransform } from "framer-motion";

type CollectionDepthLayersProps = {
  parallaxX: MotionValue<number>;
  parallaxY: MotionValue<number>;
};

export function CollectionDepthLayers({
  parallaxX,
  parallaxY,
}: CollectionDepthLayersProps) {
  const l1x = useTransform(parallaxX, (v) => v * PARALLAX_LAYERS.background.x);
  const l1y = useTransform(parallaxY, (v) => v * PARALLAX_LAYERS.background.y);
  const l2x = useTransform(parallaxX, (v) => v * PARALLAX_LAYERS.midground.x);
  const l2y = useTransform(parallaxY, (v) => v * PARALLAX_LAYERS.midground.y);
  const l3x = useTransform(parallaxX, (v) => v * 1.05);
  const l3y = useTransform(parallaxY, (v) => v * 1.05);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <motion.div style={{ x: l1x, y: l1y }} className="absolute inset-0">
        <div className="absolute -left-[15%] top-[25%] h-[50vh] w-[50vw] rounded-full bg-[radial-gradient(circle,rgba(90,140,220,0.09)_0%,transparent_70%)] blur-[100px]" />
      </motion.div>
      <motion.div style={{ x: l2x, y: l2y }} className="absolute inset-0">
        <div className="absolute -right-[12%] top-[45%] h-[45vh] w-[45vw] rounded-full bg-[radial-gradient(circle,rgba(150,130,200,0.08)_0%,transparent_72%)] blur-[110px]" />
      </motion.div>
      <motion.div style={{ x: l3x, y: l3y }} className="absolute inset-0">
        <div className="absolute left-[30%] bottom-[10%] h-[35vh] w-[40vw] rounded-full bg-[radial-gradient(circle,rgba(180,190,210,0.06)_0%,transparent_75%)] blur-[90px]" />
        <div className="absolute left-[50%] top-[55%] h-[25vh] w-[30vw] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(100,160,220,0.06)_0%,transparent_80%)] blur-[70px]" />
      </motion.div>
    </div>
  );
}
