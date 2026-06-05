"use client";

import { ParallaxLayer } from "@/components/fx/ParallaxLayer";
import { CINEMATIC_EASE } from "@/lib/motion";
import {
  motion,
  useReducedMotion,
  type MotionValue,
} from "framer-motion";
import { EnterButton } from "./EnterButton";

const container = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
      delayChildren: 0.45,
    },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 1.35, ease: CINEMATIC_EASE },
  },
};

type MuseumHeroProps = {
  parallaxX: MotionValue<number>;
  parallaxY: MotionValue<number>;
};

export function MuseumHero({ parallaxX, parallaxY }: MuseumHeroProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.main
      className="relative z-10 flex min-h-[100dvh] flex-col items-center justify-center px-6 pb-28 pt-32 sm:px-10 md:px-16 lg:px-20"
      initial={reduceMotion ? false : "hidden"}
      animate="visible"
      variants={container}
    >
      <ParallaxLayer
        parallaxX={parallaxX}
        parallaxY={parallaxY}
        layer="contentDeep"
        className="flex max-w-[min(100%,40rem)] flex-col items-center text-center"
      >
        <motion.h1
          variants={fadeUp}
          className="hero-title font-serif font-normal"
        >
          <span className="block">AI Museum</span>
          <span className="mt-[0.12em] block">of Data</span>
        </motion.h1>

        <motion.div
          variants={fadeUp}
          className="mt-[clamp(3rem,8vh,5.5rem)] h-px w-10 bg-gradient-to-r from-transparent via-white/15 to-transparent"
          aria-hidden
        />

        <motion.p
          variants={fadeUp}
          className="mt-[clamp(3rem,7vh,5rem)] max-w-[28rem] font-sans text-[clamp(1rem,2.1vw,1.25rem)] font-light leading-[1.7] tracking-[0.02em] text-museum-subtitle sm:max-w-[32rem]"
        >
          An Interactive Exhibition of Data, Insight and Imagination
        </motion.p>

        <motion.p
          variants={fadeUp}
          className="hero-manifesto mt-10 max-w-[22rem] font-serif text-museum-manifesto sm:mt-12 sm:max-w-[26rem]"
        >
          Data is not merely observed. It is experienced.
        </motion.p>

        <motion.p
          variants={fadeUp}
          className="mt-10 font-sans text-[0.6875rem] font-light leading-relaxed tracking-[0.14em] text-museum-caption sm:mt-12"
        >
          Curated with AI and Human Imagination
        </motion.p>

        <motion.div
          variants={fadeUp}
          className="mt-[clamp(3.5rem,9vh,6rem)]"
        >
          <EnterButton reduceMotion={!!reduceMotion} />
        </motion.div>
      </ParallaxLayer>
    </motion.main>
  );
}
