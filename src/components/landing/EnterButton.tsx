"use client";

import { motion } from "framer-motion";

const ease = [0.22, 1, 0.36, 1] as const;

type EnterButtonProps = {
  reduceMotion: boolean;
};

export function EnterButton({ reduceMotion }: EnterButtonProps) {
  return (
    <motion.a
      href="#collection"
      className="enter-museum-btn group relative inline-flex min-w-[14.5rem] items-center justify-center rounded-full px-14 py-3 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[rgba(120,180,255,0.4)]"
      whileHover={reduceMotion ? undefined : { y: -2 }}
      whileTap={reduceMotion ? undefined : { y: 0 }}
      transition={{ duration: 0.65, ease }}
    >
      <span
        className="pointer-events-none absolute -inset-4 rounded-full opacity-0 blur-2xl transition-opacity duration-1000 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(ellipse 70% 50% at 50% 50%, rgba(100, 170, 240, 0.2), transparent 72%)",
        }}
        aria-hidden
      />

      <span
        className="pointer-events-none absolute inset-0 rounded-full border border-[rgba(120,170,230,0.15)] bg-gradient-to-b from-white/[0.07] via-[rgba(100,150,220,0.04)] to-transparent shadow-[0_1px_0_0_rgba(160,200,255,0.12)_inset,0_0_0_1px_rgba(100,160,230,0.06)] backdrop-blur-[20px] transition-[border-color,box-shadow,background] duration-700 group-hover:border-[rgba(140,190,255,0.35)] group-hover:shadow-[0_1px_0_0_rgba(180,220,255,0.2)_inset,0_0_56px_-12px_rgba(100,170,240,0.25),0_0_0_1px_rgba(120,180,255,0.12)]"
        aria-hidden
      />

      <span
        className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[rgba(160,210,255,0.35)] to-transparent"
        aria-hidden
      />

      <span className="relative z-10 font-sans text-[0.72rem] font-light tracking-[0.16em] text-white/78 transition-colors duration-700 group-hover:text-white/95">
        Enter Museum
      </span>
    </motion.a>
  );
}
