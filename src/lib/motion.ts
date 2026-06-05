/** Apple-inspired spring — responsive but stable */
export const CURSOR_SPRING = {
  stiffness: 58,
  damping: 24,
  mass: 0.85,
};

export const HOVER_SPRING = {
  stiffness: 320,
  damping: 28,
  mass: 0.6,
};

export const CINEMATIC_EASE = [0.22, 1, 0.36, 1] as const;

/** Cursor parallax range (px) — tuned ~35% above prior subtle values */
export const PARALLAX_RANGE = { x: 14, y: 9 } as const;

export const PARALLAX_LAYERS = {
  background: { x: 0.42, y: 0.42 },
  midground: { x: 0.72, y: 0.72 },
  grid: { x: 0.16, y: 0.16 },
  particles: { x: 0.58, y: 0.58 },
  content: { x: -0.24, y: -0.2 },
  contentDeep: { x: -0.32, y: -0.26 },
} as const;
