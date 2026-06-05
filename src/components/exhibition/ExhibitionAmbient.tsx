"use client";

import { CardHologramCanvas } from "@/components/fx/CardHologramCanvas";
import { HolographicGrid } from "@/components/fx/HolographicGrid";
import { ParallaxLayer } from "@/components/fx/ParallaxLayer";
import type { Exhibition } from "@/data/exhibitions";
import { motion, type MotionValue } from "framer-motion";

const TINT_GLOW: Record<Exhibition["ambient"], string> = {
  "cool-blue":
    "radial-gradient(ellipse 70% 50% at 30% 20%, rgba(100, 165, 230, 0.12), transparent 60%)",
  silver:
    "radial-gradient(ellipse 65% 55% at 70% 25%, rgba(195, 200, 215, 0.1), transparent 58%)",
  violet:
    "radial-gradient(ellipse 68% 52% at 25% 75%, rgba(155, 145, 195, 0.11), transparent 58%)",
  "warm-white":
    "radial-gradient(ellipse 60% 50% at 75% 30%, rgba(220, 225, 235, 0.1), transparent 55%)",
};

type ExhibitionAmbientProps = {
  exhibition: Exhibition;
  parallaxX: MotionValue<number>;
  parallaxY: MotionValue<number>;
};

export function ExhibitionAmbient({
  exhibition,
  parallaxX,
  parallaxY,
}: ExhibitionAmbientProps) {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
      <div className="absolute inset-0 bg-[#08080c]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#0e0e14_0%,#08080c_100%)]" />

      <ParallaxLayer parallaxX={parallaxX} parallaxY={parallaxY} layer="grid" className="absolute inset-0 opacity-50">
        <HolographicGrid />
      </ParallaxLayer>

      <ParallaxLayer parallaxX={parallaxX} parallaxY={parallaxY} layer="background" className="absolute inset-0">
        <div
          className="absolute inset-0"
          style={{ background: TINT_GLOW[exhibition.ambient] }}
        />
        <div className="ambient-orb absolute -left-[20%] top-[5%] h-[55vh] w-[55vh] rounded-full blur-[120px]"
          style={{
            background: `radial-gradient(circle, rgba(${exhibition.neon}, 0.14), transparent 70%)`,
          }}
        />
      </ParallaxLayer>

      <ParallaxLayer parallaxX={parallaxX} parallaxY={parallaxY} layer="midground" className="absolute inset-0">
        <motion.div
          className="absolute left-1/2 top-[30%] h-[60vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
          style={{
            background: `radial-gradient(ellipse, rgba(${exhibition.neon}, 0.07), transparent 70%)`,
          }}
          animate={{ opacity: [0.5, 0.75, 0.5] }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        />
      </ParallaxLayer>

      <div className="depth-vignette absolute inset-0" />
      <div className="grain-overlay absolute inset-0 opacity-[0.26] mix-blend-soft-light" />
    </div>
  );
}

export function ExhibitionAmbientCanvas({ exhibition }: { exhibition: Exhibition }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-sm opacity-40" aria-hidden>
      <CardHologramCanvas visual={exhibition.visual} neon={exhibition.neon} active />
    </div>
  );
}
