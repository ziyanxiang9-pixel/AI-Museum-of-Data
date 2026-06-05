"use client";

import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useRef } from "react";
import { CollectionAmbience } from "./CollectionAmbience";
import { CollectionDepthLayers } from "./CollectionDepthLayers";
import { CollectionLobby } from "./CollectionLobby";
import { ScrollReveal } from "./ScrollReveal";

type CollectionSectionProps = {
  parallaxX?: MotionValue<number>;
  parallaxY?: MotionValue<number>;
};

export function CollectionSection({
  parallaxX,
  parallaxY,
}: CollectionSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 28,
    mass: 0.4,
  });

  const ambienceY = useTransform(smoothProgress, [0, 1], ["8%", "-8%"]);
  const contentY = useTransform(smoothProgress, [0, 1], [56, -40]);
  const headerOpacity = useTransform(smoothProgress, [0, 0.25], [0.6, 1]);

  return (
    <section
      ref={sectionRef}
      id="collection"
      className="collection-hall relative z-10 scroll-mt-24"
      aria-labelledby="collection-heading"
    >
      <motion.div className="absolute inset-0" style={{ y: ambienceY }}>
        <CollectionAmbience />
        {parallaxX && parallaxY && (
          <CollectionDepthLayers parallaxX={parallaxX} parallaxY={parallaxY} />
        )}
      </motion.div>

      <motion.div
        className="relative z-10 mx-auto max-w-[90rem] px-6 pb-28 pt-[clamp(5rem,14vh,9rem)] sm:px-10 md:px-14 lg:px-20 lg:pb-36"
        style={{ y: contentY }}
      >
        <ScrollReveal>
          <motion.header className="max-w-xl" style={{ opacity: headerOpacity }}>
            <h2
              id="collection-heading"
              className="font-serif text-[clamp(2.25rem,5vw,3.5rem)] font-normal leading-[1.06] tracking-[-0.03em] text-white/92"
            >
              Collection
            </h2>
            <p className="mt-5 font-sans text-[clamp(0.9375rem,1.8vw,1.0625rem)] font-light tracking-[0.02em] text-museum-subtitle">
              Explore the exhibition.
            </p>
            <p className="collection-intro mt-7 max-w-[36rem] font-serif text-[clamp(0.875rem,1.4vw,0.9375rem)] font-normal leading-[1.8] tracking-[0.015em] text-museum-manifesto">
              Each gallery explores a language of data — connection,
              uncertainty, pattern, and interpretation, visualized in a
              futuristic AI space.
            </p>
          </motion.header>
        </ScrollReveal>

        <CollectionLobby />
      </motion.div>
    </section>
  );
}
