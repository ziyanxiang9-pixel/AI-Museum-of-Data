"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { EXHIBITIONS } from "@/data/exhibitions";
import { ExhibitionCard } from "./ExhibitionCard";

const container = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.16, delayChildren: 0.3 },
  },
};

export function CollectionLobby() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-8% 0px" });

  return (
    <motion.div
      ref={ref}
      className="collection-lobby collection-spatial relative mt-16 sm:mt-20 md:mt-24"
      initial="hidden"
      animate={inView ? "visible" : "hidden"}
      variants={container}
    >
      <div
        className="pointer-events-none absolute left-[8%] top-[20%] h-[55%] w-[1px] bg-gradient-to-b from-transparent via-white/[0.05] to-transparent"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute right-[12%] top-[35%] h-[40%] w-[1px] bg-gradient-to-b from-transparent via-[rgba(120,160,220,0.12)] to-transparent"
        aria-hidden
      />

      <div className="relative grid grid-cols-1 gap-9 sm:gap-10 lg:grid-cols-12 lg:gap-x-12 lg:gap-y-11">
        {EXHIBITIONS.map((exhibition, index) => (
          <ExhibitionCard
            key={exhibition.number}
            exhibition={exhibition}
            featured={index === 0}
            revealDelay={index * 0.05}
          />
        ))}
      </div>
    </motion.div>
  );
}
