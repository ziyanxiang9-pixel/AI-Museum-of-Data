"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";

const NAV_LINKS = [
  { label: "About", href: "/#about" },
  { label: "Collection", href: "/#collection" },
  { label: "Curator Notes", href: "/#curator-notes" },
] as const;

export function MuseumNav() {
  const reduceMotion = useReducedMotion();

  return (
    <motion.header
      className="fixed inset-x-0 top-0 z-30"
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.2, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="mx-auto flex max-w-[90rem] items-center justify-between gap-4 px-6 py-6 sm:px-10 md:px-14 lg:px-20">
        <Link
          href="/"
          className="shrink-0 font-sans text-[0.65rem] font-light tracking-[0.2em] text-white/48 transition-colors duration-500 hover:text-white/72 sm:text-[0.7rem]"
        >
          AI Museum of Data
        </Link>

        <nav
          className="flex items-center gap-5 sm:gap-8 md:gap-10"
          aria-label="Primary"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="nav-link relative font-sans text-[0.55rem] font-light tracking-[0.2em] text-white/32 transition-colors duration-500 hover:text-white/58 sm:text-[0.65rem] sm:tracking-[0.22em]"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/[0.04] to-transparent"
        aria-hidden
      />
    </motion.header>
  );
}
