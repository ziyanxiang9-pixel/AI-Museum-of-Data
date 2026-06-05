"use client";

import { ExhibitionAmbient } from "@/components/exhibition/ExhibitionAmbient";
import { ExhibitionNav } from "@/components/exhibition/ExhibitionNav";
import { ExhibitionPageContent } from "@/components/exhibition/ExhibitionPageContent";
import { InteractiveParticlesCanvas } from "@/components/fx/InteractiveParticlesCanvas";
import { ParallaxLayer } from "@/components/fx/ParallaxLayer";
import {
  MuseumAtmosphereProvider,
  useMuseumAtmosphere,
} from "@/context/MuseumAtmosphereContext";
import type { Exhibition } from "@/data/exhibitions";
import { useSubtleParallax } from "@/hooks/useSubtleParallax";

type ExhibitionPageShellProps = {
  exhibition: Exhibition;
};

export function ExhibitionPageShell({ exhibition }: ExhibitionPageShellProps) {
  return (
    <MuseumAtmosphereProvider>
      <ExhibitionPageInner exhibition={exhibition} />
    </MuseumAtmosphereProvider>
  );
}

function ExhibitionPageInner({ exhibition }: ExhibitionPageShellProps) {
  const { smoothX, smoothY, onPointerMove, resetParallax } =
    useSubtleParallax();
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
      className="relative min-h-[100dvh] overflow-x-hidden bg-[#08080c] text-museum-fg"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <ExhibitionAmbient
        exhibition={exhibition}
        parallaxX={smoothX}
        parallaxY={smoothY}
      />
      <ParallaxLayer
        parallaxX={smoothX}
        parallaxY={smoothY}
        layer="particles"
        className="fixed inset-0 z-[5] pointer-events-none"
      >
        <InteractiveParticlesCanvas density="medium" className="opacity-90" />
      </ParallaxLayer>
      <ExhibitionNav exhibition={exhibition} />
      <ExhibitionPageContent
        exhibition={exhibition}
        parallaxX={smoothX}
        parallaxY={smoothY}
      />
    </div>
  );
}
