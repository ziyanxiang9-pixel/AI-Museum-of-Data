"use client";

import { InteractiveParticlesCanvas } from "@/components/fx/InteractiveParticlesCanvas";
import { ParallaxLayer } from "@/components/fx/ParallaxLayer";
import { CollectionSection } from "@/components/collection/CollectionSection";
import {
  MuseumAtmosphereProvider,
  useMuseumAtmosphere,
} from "@/context/MuseumAtmosphereContext";
import { useSubtleParallax } from "@/hooks/useSubtleParallax";
import { AmbientBackground } from "./AmbientBackground";
import { MuseumHero } from "./MuseumHero";
import { MuseumNav } from "./MuseumNav";

export default function MuseumLanding() {
  const { smoothX, smoothY, onPointerMove, resetParallax } =
    useSubtleParallax();

  return (
    <MuseumAtmosphereProvider>
      <MuseumPage
        onPointerMove={onPointerMove}
        resetParallax={resetParallax}
        smoothX={smoothX}
        smoothY={smoothY}
      />
    </MuseumAtmosphereProvider>
  );
}

function MuseumPage({
  onPointerMove,
  resetParallax,
  smoothX,
  smoothY,
}: {
  onPointerMove: (x: number, y: number) => void;
  resetParallax: () => void;
  smoothX: ReturnType<typeof useSubtleParallax>["smoothX"];
  smoothY: ReturnType<typeof useSubtleParallax>["smoothY"];
}) {
  const { updatePointer, clearMagnetic } = useMuseumAtmosphere();

  const handlePointerMove = (e: React.PointerEvent) => {
    onPointerMove(e.clientX, e.clientY);
    updatePointer(e.clientX, e.clientY);
  };

  const handlePointerLeave = () => {
    resetParallax();
    clearMagnetic();
  };

  return (
    <div
      className="relative min-h-[100dvh] overflow-x-hidden bg-[#08080c] text-museum-fg selection:bg-white/10 selection:text-white"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <AmbientBackground parallaxX={smoothX} parallaxY={smoothY} />

      <ParallaxLayer
        parallaxX={smoothX}
        parallaxY={smoothY}
        layer="particles"
        className="fixed inset-0 z-[5] pointer-events-none"
      >
        <InteractiveParticlesCanvas density="medium" className="opacity-95" />
      </ParallaxLayer>

      <MuseumNav />
      <MuseumHero parallaxX={smoothX} parallaxY={smoothY} />
      <CollectionSection parallaxX={smoothX} parallaxY={smoothY} />
    </div>
  );
}
