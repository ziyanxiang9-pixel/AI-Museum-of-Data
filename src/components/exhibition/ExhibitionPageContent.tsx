"use client";

import { ExhibitionAmbientCanvas } from "@/components/exhibition/ExhibitionAmbient";
import { ParallaxLayer } from "@/components/fx/ParallaxLayer";
import { CINEMATIC_EASE } from "@/lib/motion";
import type { Exhibition } from "@/data/exhibitions";
import { motion, useReducedMotion, type MotionValue } from "framer-motion";

const container = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.14, delayChildren: 0.35 },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 1.1, ease: CINEMATIC_EASE },
  },
};

type ExhibitionPageContentProps = {
  exhibition: Exhibition;
  parallaxX: MotionValue<number>;
  parallaxY: MotionValue<number>;
};

export function ExhibitionPageContent({
  exhibition,
  parallaxX,
  parallaxY,
}: ExhibitionPageContentProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.main
      className="relative z-10 mx-auto max-w-[90rem] px-6 pb-24 pt-32 sm:px-10 md:px-14 lg:px-20 lg:pb-32 lg:pt-36"
      initial={reduceMotion ? false : "hidden"}
      animate="visible"
      variants={container}
    >
      <ParallaxLayer parallaxX={parallaxX} parallaxY={parallaxY} layer="content">
        <motion.header variants={fadeUp} className="max-w-3xl">
          <p className="font-sans text-[0.65rem] font-light uppercase tracking-[0.28em] text-white/30">
            Gallery {exhibition.number}
          </p>
          <h1 className="mt-6 font-serif text-[clamp(2.5rem,6vw,4.5rem)] font-normal leading-[1.05] tracking-[-0.03em] text-white/93">
            {exhibition.title}
          </h1>
          <p className="mt-6 font-sans text-[clamp(1rem,2vw,1.2rem)] font-light leading-relaxed tracking-[0.02em] text-museum-subtitle">
            {exhibition.pageSubtitle}
          </p>
        </motion.header>
      </ParallaxLayer>

      <motion.section variants={fadeUp} className="mt-16 sm:mt-20 md:mt-24">
        <div
          className="exhibition-card exhibition-card-futuristic relative min-h-[min(52vh,28rem)] overflow-hidden rounded-sm border p-1 sm:min-h-[min(58vh,32rem)]"
          style={
            {
              "--neon": exhibition.neon,
              "--edge-glow": `rgba(${exhibition.neon}, 0.4)`,
            } as Record<string, string>
          }
        >
          <ExhibitionAmbientCanvas exhibition={exhibition} />
          <div className="relative z-10 flex min-h-[min(50vh,26rem)] flex-col items-center justify-center px-8 py-16 text-center sm:min-h-[min(56vh,30rem)]">
            <p className="font-sans text-[0.65rem] font-light uppercase tracking-[0.24em] text-white/35">
              Installation
            </p>
            <p className="mt-6 max-w-md font-serif text-[clamp(1.25rem,2.5vw,1.75rem)] font-normal leading-snug tracking-[-0.02em] text-white/75">
              Exhibition experience forthcoming
            </p>
            <p className="mt-4 max-w-sm font-sans text-sm font-light leading-relaxed text-museum-manifesto">
              Interactive visualizations and immersive data works will be
              presented in this space.
            </p>
          </div>
        </div>
      </motion.section>

      <motion.section
        id="curator-notes"
        variants={fadeUp}
        className="mt-20 sm:mt-24 md:mt-28"
      >
        <div className="max-w-2xl">
          <p className="font-sans text-[0.65rem] font-light uppercase tracking-[0.28em] text-white/30">
            Curator Notes
          </p>
          <div className="mt-8 border-l border-white/[0.12] pl-8 sm:pl-10">
            <p className="font-serif text-[clamp(1rem,1.8vw,1.125rem)] font-normal leading-[1.85] tracking-[0.01em] text-museum-manifesto">
              {exhibition.curatorNotes}
            </p>
          </div>
        </div>
      </motion.section>

      <motion.footer
        variants={fadeUp}
        className="mt-20 flex flex-wrap items-center justify-between gap-6 border-t border-white/[0.06] pt-10 sm:mt-24"
      >
        <a
          href="/#collection"
          className="font-sans text-[0.7rem] font-light tracking-[0.16em] text-white/40 transition-colors hover:text-white/70"
        >
          ← Return to Collection
        </a>
        <span className="font-sans text-[0.65rem] font-light tracking-[0.14em] text-white/25">
          AI Museum of Data
        </span>
      </motion.footer>
    </motion.main>
  );
}
