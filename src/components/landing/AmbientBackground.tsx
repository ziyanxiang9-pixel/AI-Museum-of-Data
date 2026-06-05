"use client";

import { HolographicGrid } from "@/components/fx/HolographicGrid";
import { ParallaxLayer } from "@/components/fx/ParallaxLayer";
import {
  motion,
  useReducedMotion,
  type MotionValue,
} from "framer-motion";

type AmbientBackgroundProps = {
  parallaxX: MotionValue<number>;
  parallaxY: MotionValue<number>;
};

export function AmbientBackground({
  parallaxX,
  parallaxY,
}: AmbientBackgroundProps) {
  const reduceMotion = useReducedMotion();

  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden"
      aria-hidden
    >
      <div className="absolute inset-0 bg-[#08080c]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_130%_90%_at_50%_105%,#101018_0%,#08080c_50%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(100,140,220,0.04)_0%,transparent_35%,transparent_82%,rgba(0,0,0,0.4)_100%)]" />

      <ParallaxLayer
        parallaxX={parallaxX}
        parallaxY={parallaxY}
        layer="grid"
        className="absolute inset-0"
      >
        <HolographicGrid />
      </ParallaxLayer>

      <ParallaxLayer
        parallaxX={parallaxX}
        parallaxY={parallaxY}
        layer="background"
        className="absolute inset-0"
      >
        <div className="ambient-orb absolute -left-[22%] top-[8%] h-[62vh] w-[62vh] rounded-full bg-[radial-gradient(circle,rgba(70,120,200,0.14)_0%,transparent_70%)] blur-[120px]" />
        <div className="ambient-orb-delayed absolute -right-[18%] bottom-[2%] h-[58vh] w-[58vh] rounded-full bg-[radial-gradient(circle,rgba(130,110,180,0.1)_0%,transparent_72%)] blur-[130px]" />
      </ParallaxLayer>

      <ParallaxLayer
        parallaxX={parallaxX}
        parallaxY={parallaxY}
        layer="midground"
        className="absolute inset-0"
      >
        <motion.div
          className="ambient-pulse absolute left-1/2 top-[40%] h-[min(85vw,48rem)] w-[min(90vw,52rem)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(120,160,220,0.08)_0%,rgba(255,255,255,0.015)_40%,transparent_70%)] blur-3xl"
          animate={
            reduceMotion ? undefined : { opacity: [0.5, 0.78, 0.5] }
          }
          transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
        />
        <div className="absolute left-1/2 top-[36%] h-[36vh] w-[min(72vw,32rem)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(200,210,230,0.07)_0%,transparent_75%)] blur-[80px]" />
      </ParallaxLayer>

      <div className="depth-vignette absolute inset-0" />
      <div className="depth-vignette-outer absolute inset-0" />
      <div className="grain-overlay absolute inset-0 opacity-[0.28] mix-blend-soft-light" />
      <div className="grain-fine absolute inset-0 opacity-[0.12] mix-blend-overlay" />
    </div>
  );
}
