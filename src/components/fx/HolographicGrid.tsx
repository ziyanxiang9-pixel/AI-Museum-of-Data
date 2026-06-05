"use client";

export function HolographicGrid() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden opacity-[0.35]"
      aria-hidden
    >
      <svg
        className="holographic-grid h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <pattern
            id="holo-grid"
            width="72"
            height="72"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 72 0 L 0 0 0 72"
              fill="none"
              stroke="rgba(120, 160, 220, 0.12)"
              strokeWidth="0.5"
            />
          </pattern>
          <radialGradient id="holo-fade" cx="50%" cy="45%" r="65%">
            <stop offset="0%" stopColor="white" stopOpacity="0.12" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="100%" height="100%" fill="url(#holo-grid)" />
        <ellipse
          cx="50%"
          cy="42%"
          rx="55%"
          ry="40%"
          fill="url(#holo-fade)"
        />
      </svg>

      <svg
        className="absolute inset-0 h-full w-full opacity-60"
        viewBox="0 0 1000 800"
        preserveAspectRatio="xMidYMid slice"
      >
        <g
          fill="none"
          stroke="rgba(140, 170, 220, 0.06)"
          strokeWidth="0.6"
          className="holographic-lines"
        >
          <line x1="500" y1="380" x2="120" y2="120" />
          <line x1="500" y1="380" x2="880" y2="140" />
          <line x1="500" y1="380" x2="200" y2="680" />
          <line x1="500" y1="380" x2="820" y2="660" />
          <line x1="500" y1="380" x2="500" y2="60" />
          <line x1="120" y1="120" x2="880" y2="140" />
          <line x1="200" y1="680" x2="820" y2="660" />
        </g>
      </svg>
    </div>
  );
}
