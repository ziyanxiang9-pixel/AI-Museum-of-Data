"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import type { Exhibition } from "@/data/exhibitions";
import { getAdjacentExhibitions } from "@/data/exhibitions";

type ExhibitionNavProps = {
  exhibition: Exhibition;
};

export function ExhibitionNav({ exhibition }: ExhibitionNavProps) {
  const reduceMotion = useReducedMotion();
  const { prev, next } = getAdjacentExhibitions(exhibition.slug);

  return (
    <motion.header
      className="fixed inset-x-0 top-0 z-30"
      initial={reduceMotion ? false : { opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="mx-auto flex max-w-[90rem] items-center justify-between gap-4 px-6 py-6 sm:px-10 md:px-14 lg:px-20">
        <Link
          href="/"
          className="shrink-0 font-sans text-[0.65rem] font-light tracking-[0.2em] text-white/48 transition-colors duration-500 hover:text-white/72 sm:text-[0.7rem]"
        >
          AI Museum of Data
        </Link>

        <nav
          className="flex items-center gap-5 sm:gap-8"
          aria-label="Exhibition"
        >
          <Link
            href="/#collection"
            className="nav-link relative font-sans text-[0.55rem] font-light tracking-[0.2em] text-white/32 transition-colors duration-500 hover:text-white/58 sm:text-[0.65rem]"
          >
            Collection
          </Link>
          {prev && (
            <Link
              href={prev.href}
              className="hidden font-sans text-[0.55rem] font-light tracking-[0.16em] text-white/28 transition-colors hover:text-white/55 sm:inline sm:text-[0.6rem]"
            >
              ← {prev.title}
            </Link>
          )}
          {next && (
            <Link
              href={next.href}
              className="hidden font-sans text-[0.55rem] font-light tracking-[0.16em] text-white/28 transition-colors hover:text-white/55 sm:inline sm:text-[0.6rem]"
            >
              {next.title} →
            </Link>
          )}
        </nav>
      </div>
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/[0.05] to-transparent"
        aria-hidden
      />
    </motion.header>
  );
}
