"use client";

import { useMuseumAtmosphereOptional } from "@/context/MuseumAtmosphereContext";
import { useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  z: number;
  r: number;
  hue: number;
  baseAlpha: number;
  phase: number;
};

type InteractiveParticlesCanvasProps = {
  density?: "low" | "medium";
  className?: string;
};

function createParticles(count: number, w: number, h: number): Particle[] {
  return Array.from({ length: count }, (_, i) => ({
    x: Math.random() * w,
    y: Math.random() * h,
    vx: (Math.random() - 0.5) * 0.08,
    vy: -0.04 - Math.random() * 0.08,
    z: 0.15 + Math.random() * 0.85,
    r: 0.4 + Math.random() * (1 + (i % 3) * 0.35),
    hue: i % 3 === 0 ? 212 : i % 3 === 1 ? 258 : 225,
    baseAlpha: 0.11 + Math.random() * 0.18,
    phase: Math.random() * Math.PI * 2,
  }));
}

export function InteractiveParticlesCanvas({
  density = "medium",
  className = "",
}: InteractiveParticlesCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useReducedMotion();
  const atmosphere = useMuseumAtmosphereOptional();
  const count = density === "low" ? 36 : 62;

  useEffect(() => {
    if (reduceMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let particles: Particle[] = [];
    let w = 0;
    let h = 0;
    let t = 0;
    const dpr = Math.min(window.devicePixelRatio, 2);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      if (particles.length === 0) {
        particles = createParticles(count, w, h);
      }
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const draw = () => {
      t += 0.016;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const state = atmosphere?.stateRef.current;
      const ptr = state?.pointer ?? { x: 0.5, y: 0.5 };
      const delta = state?.pointerDelta ?? { x: 0, y: 0 };
      const magnetic = state?.magnetic ?? null;
      const parallaxX = (ptr.x - 0.5) * w;
      const parallaxY = (ptr.y - 0.5) * h;

      for (const p of particles) {
        const depthFactor = 0.3 + p.z * 0.7;
        const parallaxStrength = 0.055 + p.z * 0.035;

        p.vx += delta.x * 0.00035 * depthFactor;
        p.vy += delta.y * 0.00035 * depthFactor;

        if (magnetic) {
          const dx = magnetic.x - p.x;
          const dy = magnetic.y - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist < magnetic.radius && dist > 0.5) {
            const pull =
              (1 - dist / magnetic.radius) *
              magnetic.strength *
              0.038 *
              depthFactor;
            p.vx += (dx / dist) * pull;
            p.vy += (dy / dist) * pull;
          }
        }

        p.vx += Math.sin(t * 0.45 + p.phase) * 0.003 * depthFactor;
        p.vy += Math.cos(t * 0.4 + p.phase) * 0.0025 * depthFactor;
        p.vx *= 0.982;
        p.vy *= 0.982;

        p.x += p.vx;
        p.y += p.vy;

        if (p.y < -10) {
          p.y = h + 10;
          p.x = Math.random() * w;
        }
        if (p.y > h + 10) p.y = -10;
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;

        const px = p.x + parallaxX * parallaxStrength;
        const py = p.y + parallaxY * parallaxStrength;

        const breathe = 0.6 + Math.sin(t * 0.85 + p.phase) * 0.4;
        const alpha = p.baseAlpha * depthFactor * breathe;
        const radius = p.r * (0.75 + p.z * 1.1);

        const gradient = ctx.createRadialGradient(
          px,
          py,
          0,
          px,
          py,
          radius * 3.8,
        );
        gradient.addColorStop(0, `hsla(${p.hue}, 52%, 76%, ${alpha})`);
        gradient.addColorStop(1, `hsla(${p.hue}, 52%, 76%, 0)`);
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(px, py, radius * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }

      if (state) {
        state.pointerDelta = { x: 0, y: 0 };
      }

      raf = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [count, reduceMotion, atmosphere]);

  if (reduceMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      aria-hidden
    />
  );
}
