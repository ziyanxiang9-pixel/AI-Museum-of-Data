"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";
import type { CardVisual } from "@/data/exhibitions";

type CardHologramCanvasProps = {
  visual: CardVisual;
  neon: string;
  active?: boolean;
};

type Node = { x: number; y: number; phase: number; drift: number };

export function CardHologramCanvas({
  visual,
  neon,
  active = false,
}: CardHologramCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let t = 0;
    const dpr = Math.min(window.devicePixelRatio, 2);
    let w = 0;
    let h = 0;

    const networkNodes: Node[] = Array.from({ length: 12 }, (_, i) => ({
      x: 0.1 + ((i * 19) % 78) / 100,
      y: 0.12 + ((i * 27) % 72) / 100,
      phase: i * 0.85,
      drift: 0.008 + (i % 4) * 0.003,
    }));

    const swirlParticles = Array.from({ length: 28 }, (_, i) => ({
      angle: (i / 28) * Math.PI * 2,
      radius: 0.12 + (i % 6) * 0.05,
      speed: 0.15 + (i % 5) * 0.04,
      wobble: i * 0.3,
    }));

    const chaosNodes: Node[] = Array.from({ length: 8 }, (_, i) => ({
      x: 0.18 + ((i * 29) % 58) / 100,
      y: 0.18 + ((i * 21) % 52) / 100,
      phase: i * 1.2,
      drift: 0.006 + (i % 3) * 0.002,
    }));

    const auraParticles = Array.from({ length: 20 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.0005,
      vy: (Math.random() - 0.5) * 0.0004,
      r: 0.018 + Math.random() * 0.028,
      phase: Math.random() * Math.PI * 2,
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const drawNetwork = (intensity: number) => {
      ctx.strokeStyle = `rgba(${neon}, ${0.03 * intensity})`;
      ctx.lineWidth = 0.4;
      const step = 28;
      for (let x = 0; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + Math.sin(t + x * 0.02) * 2, h);
        ctx.stroke();
      }

      const px = networkNodes.map((n) => {
        const driftX = Math.sin(t * 0.5 + n.phase) * w * n.drift;
        const driftY = Math.cos(t * 0.45 + n.phase) * h * n.drift;
        return {
          x: n.x * w + driftX,
          y: n.y * h + driftY,
          pulse: 0.45 + Math.sin(t * 0.9 + n.phase) * 0.3,
        };
      });

      for (let i = 0; i < px.length; i++) {
        for (let j = i + 1; j < px.length; j++) {
          const dist = Math.hypot(px[i].x - px[j].x, px[i].y - px[j].y);
          if (dist < w * 0.36) {
            const alpha =
              (1 - dist / (w * 0.36)) * 0.14 * intensity * px[i].pulse;
            ctx.strokeStyle = `rgba(${neon}, ${alpha})`;
            ctx.lineWidth = 0.55;
            ctx.beginPath();
            ctx.moveTo(px[i].x, px[i].y);
            ctx.lineTo(px[j].x, px[j].y);
            ctx.stroke();
          }
        }
      }

      for (const p of px) {
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 7);
        g.addColorStop(0, `rgba(${neon}, ${0.38 * intensity * p.pulse})`);
        g.addColorStop(1, `rgba(${neon}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawSwirl = (intensity: number) => {
      const cx = w * 0.68;
      const cy = h * 0.42;
      for (const p of swirlParticles) {
        const wobble = Math.sin(t * 0.6 + p.wobble) * 0.04;
        const angle = p.angle + t * p.speed;
        const r = (p.radius + wobble) * Math.min(w, h);
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r * 0.75;
        const g = ctx.createRadialGradient(x, y, 0, x, y, 3.5);
        g.addColorStop(0, `rgba(${neon}, ${0.22 * intensity})`);
        g.addColorStop(1, `rgba(${neon}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, 1.5 + Math.sin(t + p.wobble) * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      const fieldR = Math.min(w, h) * 0.22;
      ctx.fillStyle = `rgba(${neon}, ${0.025 * intensity})`;
      ctx.beginPath();
      ctx.arc(cx, cy, fieldR, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawNodes = (intensity: number) => {
      const px = chaosNodes.map((n) => ({
        x:
          n.x * w +
          Math.sin(t * 0.55 + n.phase) * w * n.drift * 2,
        y:
          n.y * h +
          Math.cos(t * 0.5 + n.phase) * h * n.drift * 2,
        pulse: 0.5 + Math.sin(t * 1.1 + n.phase) * 0.35,
      }));

      for (let i = 0; i < px.length; i++) {
        for (let j = i + 1; j < px.length; j++) {
          const dist = Math.hypot(px[i].x - px[j].x, px[i].y - px[j].y);
          if (dist < w * 0.5) {
            const alpha =
              (0.06 + (1 - dist / (w * 0.5)) * 0.1) * intensity;
            ctx.strokeStyle = `rgba(${neon}, ${alpha})`;
            ctx.lineWidth = 0.45;
            ctx.setLineDash([4, 6]);
            ctx.lineDashOffset = -t * 8;
            ctx.beginPath();
            ctx.moveTo(px[i].x, px[i].y);
            ctx.lineTo(px[j].x, px[j].y);
            ctx.stroke();
            ctx.setLineDash([]);
          }
        }
        ctx.strokeStyle = `rgba(${neon}, ${0.12 * intensity})`;
        ctx.lineWidth = 0.5;
        const size = 5 + px[i].pulse * 2;
        ctx.strokeRect(px[i].x - size / 2, px[i].y - size / 2, size, size);
      }
    };

    const drawAura = (intensity: number) => {
      const cx = w * 0.55;
      const cy = h * 0.45;
      const field = ctx.createRadialGradient(cx, cy, 0, cx, cy, w * 0.45);
      field.addColorStop(0, `rgba(${neon}, ${0.06 * intensity})`);
      field.addColorStop(1, `rgba(${neon}, 0)`);
      ctx.fillStyle = field;
      ctx.fillRect(0, 0, w, h);

      for (const p of auraParticles) {
        p.x += p.vx + Math.sin(t * 0.3 + p.phase) * 0.0002;
        p.y += p.vy + Math.cos(t * 0.28 + p.phase) * 0.00015;
        if (p.x < 0.05 || p.x > 0.95) p.vx *= -1;
        if (p.y < 0.05 || p.y > 0.95) p.vy *= -1;

        const x = p.x * w;
        const y = p.y * h;
        const pulse = 0.7 + Math.sin(t * 0.7 + p.phase) * 0.3;
        const g = ctx.createRadialGradient(x, y, 0, x, y, p.r * Math.min(w, h));
        g.addColorStop(0, `rgba(${neon}, ${0.2 * intensity * pulse})`);
        g.addColorStop(1, `rgba(${neon}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, p.r * Math.min(w, h) * 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const draw = () => {
      t += active ? 0.018 : 0.01;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const intensity = active ? 1.55 : 1;

      switch (visual) {
        case "network":
          drawNetwork(intensity);
          break;
        case "swirl":
          drawSwirl(intensity);
          break;
        case "nodes":
          drawNodes(intensity);
          break;
        case "aura":
          drawAura(intensity);
          break;
      }

      raf = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [visual, neon, active, reduceMotion]);

  if (reduceMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.6] mix-blend-screen transition-opacity duration-700"
      style={{ opacity: active ? 0.82 : 0.58 }}
      aria-hidden
    />
  );
}
