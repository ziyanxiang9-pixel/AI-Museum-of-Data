"use client";

import { CardDepthLayers } from "@/components/collection/CardDepthLayers";
import { CardHologramCanvas } from "@/components/fx/CardHologramCanvas";
import { useMuseumAtmosphere } from "@/context/MuseumAtmosphereContext";
import { useCardTilt } from "@/hooks/useCardTilt";
import { CINEMATIC_EASE } from "@/lib/motion";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import Link from "next/link";
import { useRef, useState } from "react";
import type { Exhibition } from "@/data/exhibitions";

const item = {
  hidden: { opacity: 0, y: 44, scale: 0.96 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 1.15, ease: CINEMATIC_EASE },
  },
};

const AMBIENT_GLOW: Record<Exhibition["ambient"], string> = {
  "cool-blue":
    "radial-gradient(ellipse 90% 70% at 12% 8%, rgba(100, 165, 230, 0.18) 0%, transparent 58%)",
  silver:
    "radial-gradient(ellipse 85% 65% at 88% 12%, rgba(195, 200, 215, 0.15) 0%, transparent 55%)",
  violet:
    "radial-gradient(ellipse 88% 68% at 15% 85%, rgba(155, 145, 195, 0.16) 0%, transparent 56%)",
  "warm-white":
    "radial-gradient(ellipse 80% 60% at 85% 20%, rgba(220, 225, 235, 0.15) 0%, transparent 54%)",
};

const AMBIENT_HOVER: Record<Exhibition["ambient"], string> = {
  "cool-blue":
    "radial-gradient(ellipse 110% 90% at 50% 0%, rgba(120, 190, 255, 0.32) 0%, transparent 68%)",
  silver:
    "radial-gradient(ellipse 105% 85% at 50% 0%, rgba(220, 228, 240, 0.26) 0%, transparent 65%)",
  violet:
    "radial-gradient(ellipse 105% 88% at 50% 100%, rgba(180, 170, 220, 0.28) 0%, transparent 62%)",
  "warm-white":
    "radial-gradient(ellipse 100% 80% at 50% 50%, rgba(245, 248, 255, 0.24) 0%, transparent 60%)",
};

const EDGE_GLOW: Record<Exhibition["ambient"], string> = {
  "cool-blue": "rgba(120, 195, 255, 0.55)",
  silver: "rgba(220, 228, 240, 0.48)",
  violet: "rgba(185, 175, 225, 0.5)",
  "warm-white": "rgba(245, 250, 255, 0.45)",
};

type ExhibitionCardProps = {
  exhibition: Exhibition;
  className?: string;
  featured?: boolean;
  revealDelay?: number;
};

export function ExhibitionCard({
  exhibition,
  className = "",
  featured = false,
  revealDelay = 0,
}: ExhibitionCardProps) {
  const reduceMotion = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const cardRef = useRef<HTMLElement>(null);
  const linkRef = useRef<HTMLAnchorElement>(null);
  const { setMagneticFromElement, clearMagnetic } = useMuseumAtmosphere();
  const { rotateX, rotateY, liftY, onMouseMove, onEnter, onLeave } =
    useCardTilt();

  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start 0.95", "start 0.3"],
  });
  const scrollLift = useTransform(scrollYProgress, [0, 1], [48, 0]);

  const glow = AMBIENT_GLOW[exhibition.ambient];
  const hoverGlow = AMBIENT_HOVER[exhibition.ambient];
  const edgeGlow = EDGE_GLOW[exhibition.ambient];

  const handleEnter = () => {
    setHovered(true);
    onEnter();
    if (linkRef.current) setMagneticFromElement(linkRef.current);
  };

  const handleLeave = () => {
    setHovered(false);
    onLeave();
    clearMagnetic();
  };

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    onMouseMove(e);
  };

  const cardClassName = `exhibition-card exhibition-card-futuristic group relative flex h-full flex-col justify-between overflow-hidden rounded-[2px] p-7 sm:p-8 md:p-9 ${
    featured
      ? "min-h-[12rem] lg:min-h-[14rem]"
      : "min-h-[10rem] sm:min-h-[11rem]"
  } ${hovered ? "is-hovered" : ""}`;

  return (
    <motion.article
      ref={cardRef}
      variants={item}
      className={`${exhibition.spatial} ${className}`}
      style={reduceMotion ? undefined : { y: scrollLift }}
    >
      <Link
        ref={linkRef}
        href={exhibition.href}
        prefetch
        className="block h-full outline-none"
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        onFocus={handleEnter}
        onBlur={handleLeave}
      >
        <motion.div
          className={cardClassName}
          style={{
            ["--neon" as string]: exhibition.neon,
            ["--edge-glow" as string]: edgeGlow,
            ...(reduceMotion
              ? {}
              : {
                  transformPerspective: 1100,
                  rotateX,
                  rotateY,
                  y: liftY,
                }),
          }}
          onMouseMove={handleMove}
        >
        <CardDepthLayers neon={exhibition.neon} active={hovered} />

        <CardHologramCanvas
          visual={exhibition.visual}
          neon={exhibition.neon}
          active={hovered}
        />

        <span
          className="card-shimmer pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-[.is-hovered]:opacity-100"
          aria-hidden
        />

        <span
          className="card-edge-glow pointer-events-none absolute -inset-px rounded-[2px] opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-[.is-hovered]:opacity-100"
          aria-hidden
        />

        <span
          className="card-hover-bloom pointer-events-none absolute -inset-4 rounded-lg opacity-0 blur-2xl transition-opacity duration-600 group-hover:opacity-100 group-[.is-hovered]:opacity-100"
          style={{
            background: `radial-gradient(ellipse 70% 60% at 50% 50%, rgba(${exhibition.neon}, 0.2), transparent 70%)`,
          }}
          aria-hidden
        />

        <span
          className="pointer-events-none absolute inset-0 opacity-100 transition-opacity duration-500 group-hover:opacity-0 group-[.is-hovered]:opacity-0"
          style={{ background: glow }}
          aria-hidden
        />
        <span
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-[.is-hovered]:opacity-100"
          style={{ background: hoverGlow }}
          aria-hidden
        />

        <span
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.1] via-white/[0.03] to-transparent"
          aria-hidden
        />
        <span
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_100%_50%_at_50%_0%,rgba(255,255,255,0.08),transparent_55%)]"
          aria-hidden
        />
        <span
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/28 to-transparent"
          aria-hidden
        />

        <div className="relative z-10 flex items-start justify-between gap-6">
          <span className="shrink-0 font-serif text-[1.35rem] font-normal tracking-[-0.02em] text-white/24 transition-colors duration-500 group-hover:text-white/45 sm:text-[1.5rem]">
            {exhibition.number}
          </span>
          <span
            className="hidden font-sans text-[0.6rem] font-light uppercase tracking-[0.22em] text-white/28 transition-colors duration-500 group-hover:text-white/55 sm:inline"
            aria-hidden
          >
            Enter
          </span>
        </div>

        <div className="relative z-10 mt-8 sm:mt-10">
          <h3
            className={`font-serif font-normal leading-[1.15] tracking-[-0.02em] text-white/90 transition-colors duration-500 group-hover:text-white ${
              featured
                ? "text-[clamp(1.5rem,2.5vw,2rem)]"
                : "text-[clamp(1.35rem,2.2vw,1.75rem)]"
            }`}
          >
            {exhibition.title}
          </h3>
          <p className="mt-3 max-w-[28ch] font-sans text-[0.875rem] font-light leading-[1.65] tracking-[0.01em] text-museum-subtitle sm:text-[0.9375rem]">
            {exhibition.description}
          </p>
        </div>
        </motion.div>
      </Link>
    </motion.article>
  );
}
