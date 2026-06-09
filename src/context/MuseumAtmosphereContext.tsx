"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

export type MagneticTarget = {
  x: number;
  y: number;
  radius: number;
  strength: number;
};

export type AtmosphereState = {
  pointer: { x: number; y: number };
  pointerDelta: { x: number; y: number };
  magnetic: MagneticTarget | null;
};

type MuseumAtmosphereContextValue = {
  stateRef: React.RefObject<AtmosphereState>;
  updatePointer: (clientX: number, clientY: number) => void;
  setMagneticFromElement: (element: HTMLElement | null) => void;
  clearMagnetic: () => void;
  capturedShards: string[];
  captureShard: (id: string) => void;
};

const MuseumAtmosphereContext =
  createContext<MuseumAtmosphereContextValue | null>(null);

export function MuseumAtmosphereProvider({ children }: { children: ReactNode }) {
  const stateRef = useRef<AtmosphereState>({
    pointer: { x: 0.5, y: 0.5 },
    pointerDelta: { x: 0, y: 0 },
    magnetic: null,
  });
  const lastClient = useRef({ x: 0, y: 0 });

  const updatePointer = useCallback((clientX: number, clientY: number) => {
    stateRef.current.pointerDelta = {
      x: clientX - lastClient.current.x,
      y: clientY - lastClient.current.y,
    };
    lastClient.current = { x: clientX, y: clientY };
    stateRef.current.pointer = {
      x: clientX / window.innerWidth,
      y: clientY / window.innerHeight,
    };
  }, []);

  const setMagneticFromElement = useCallback((element: HTMLElement | null) => {
    if (!element) {
      stateRef.current.magnetic = null;
      return;
    }
    const rect = element.getBoundingClientRect();
    stateRef.current.magnetic = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
      radius: Math.max(rect.width, rect.height) * 0.75,
      strength: 0.85,
    };
  }, []);

  const clearMagnetic = useCallback(() => {
    stateRef.current.magnetic = null;
  }, []);

  const [capturedShards, setCapturedShards] = useState<string[]>([]);

  const captureShard = useCallback((id: string) => {
    setCapturedShards((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const value = useMemo(
    () => ({
      stateRef,
      updatePointer,
      setMagneticFromElement,
      clearMagnetic,
      capturedShards,
      captureShard,
    }),
    [updatePointer, setMagneticFromElement, clearMagnetic, capturedShards, captureShard],
  );

  return (
    <MuseumAtmosphereContext.Provider value={value}>
      {children}
    </MuseumAtmosphereContext.Provider>
  );
}

export function useMuseumAtmosphere() {
  const ctx = useContext(MuseumAtmosphereContext);
  if (!ctx) {
    throw new Error(
      "useMuseumAtmosphere must be used within MuseumAtmosphereProvider",
    );
  }
  return ctx;
}

export function useMuseumAtmosphereOptional() {
  return useContext(MuseumAtmosphereContext);
}
