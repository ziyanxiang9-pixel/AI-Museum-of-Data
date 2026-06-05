"use client";

import { HolographicGrid } from "@/components/fx/HolographicGrid";

export function CollectionAmbience() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="collection-hall-base absolute inset-0" />

      <div className="absolute inset-0 opacity-35">
        <HolographicGrid />
      </div>

      <div className="collection-hall-overhead absolute inset-x-0 top-0 h-[55%]" />
      <div className="collection-hall-floor absolute inset-x-0 bottom-0 h-[45%]" />

      <div className="absolute left-1/2 top-[18%] h-[50vh] w-[min(100%,56rem)] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(110,155,220,0.07)_0%,transparent_68%)] blur-3xl" />
      <div className="absolute -left-[10%] top-[35%] h-[40vh] w-[45vw] rounded-full bg-[radial-gradient(circle,rgba(80,130,210,0.06)_0%,transparent_70%)] blur-[80px]" />
      <div className="absolute -right-[8%] top-[50%] h-[38vh] w-[42vw] rounded-full bg-[radial-gradient(circle,rgba(140,120,190,0.05)_0%,transparent_72%)] blur-[90px]" />

      <div className="collection-hall-vignette absolute inset-0" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[rgba(120,160,220,0.12)] to-transparent" />
    </div>
  );
}
