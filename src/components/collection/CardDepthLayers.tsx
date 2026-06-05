"use client";

import { motion, useReducedMotion } from "framer-motion";

type CardDepthLayersProps = {
  neon: string;
  active?: boolean;
};

export function CardDepthLayers({ neon, active = false }: CardDepthLayersProps) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <span
        className="absolute inset-0 opacity-[0.35] transition-opacity duration-700"
        style={{
          background: `radial-gradient(ellipse 120% 80% at 50% 120%, rgba(${neon}, 0.08), transparent 55%)`,
          opacity: active ? 0.55 : 0.35,
        }}
      />
      <motion.span
        className="card-texture absolute inset-0 opacity-[0.04]"
        animate={
          reduceMotion
            ? undefined
            : { backgroundPosition: ["0% 0%", "100% 100%"] }
        }
        transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
        style={{
          backgroundImage: `linear-gradient(rgba(${neon}, 0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(${neon}, 0.08) 1px, transparent 1px)`,
          backgroundSize: "32px 32px",
        }}
      />
      {!reduceMotion && (
        <motion.span
          className="absolute -inset-[50%] opacity-[0.03]"
          style={{
            background: `conic-gradient(from 0deg at 50% 50%, transparent, rgba(${neon}, 0.4), transparent)`,
          }}
          animate={{ rotate: 360 }}
          transition={{ duration: 48, repeat: Infinity, ease: "linear" }}
        />
      )}
      <span className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-white/[0.02]" />
    </div>
  );
}
