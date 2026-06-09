"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useRef, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import * as THREE from "three";

// ============ 自定义着色器材质 ============

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vPosition;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPos.xyz;
    vUv = uv;
    vNormal = normalize(mat3(modelMatrix) * normal);
    vPosition = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vPosition;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;

  uniform float uTime;
  uniform vec3 uViewPosition;

  float hash3D(vec3 p) {
    float h = dot(p, vec3(127.1, 311.7, 74.7));
    return fract(sin(h) * 43758.5453);
  }

  float noise3D(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash3D(i+vec3(0,0,0)), hash3D(i+vec3(1,0,0)), f.x),
          mix(hash3D(i+vec3(0,1,0)), hash3D(i+vec3(1,1,0)), f.x), f.y),
      mix(mix(hash3D(i+vec3(0,0,1)), hash3D(i+vec3(1,0,1)), f.x),
          mix(hash3D(i+vec3(0,1,1)), hash3D(i+vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  float fbm(vec3 p) {
    float value = 0.0;
    float amplitude = 0.5;
    float frequency = 1.0;
    for (int i = 0; i < 4; i++) {
      value += amplitude * noise3D(p * frequency);
      frequency *= 2.0;
      amplitude *= 0.55;
    }
    return value;
  }

  void main() {
    vec3 viewDir = normalize(uViewPosition - vWorldPosition);
    float fresnel = 1.0 - abs(dot(viewDir, vNormal));
    fresnel = pow(fresnel, 2.8) * 0.85 + 0.15;

    float t = uTime * 0.15;
    float plasma = 0.0;
    plasma += sin(vPosition.x * 2.5 + t) * cos(vPosition.y * 3.1 + t * 0.7);
    plasma += sin(vPosition.y * 2.8 - t * 1.1) * cos(vPosition.z * 3.3 + t * 0.6);
    plasma += sin(vPosition.z * 2.2 + t * 0.9) * cos(vPosition.x * 2.9 - t * 0.8);
    plasma += sin(vPosition.x * 5.5 + t * 1.4) * 0.3;
    plasma += sin(vPosition.y * 5.8 - t * 1.3) * 0.3;
    plasma = plasma * 0.15 + 0.5;

    float gridU = vUv.x * 18.0;
    float gridV = vUv.y * 14.0;
    float warpU = fbm(vPosition * 3.5 + uTime * 0.08) * 0.4;
    float warpV = fbm(vPosition * 3.7 - uTime * 0.06) * 0.4;
    float lineU = 1.0 - abs(fract(gridU + warpU) - 0.5) * 2.0;
    float lineV = 1.0 - abs(fract(gridV + warpV) - 0.5) * 2.0;
    float lineWidthU = 0.12 + fresnel * 0.06;
    float lineWidthV = 0.12 + fresnel * 0.06;
    float grid = 0.0;
    grid += smoothstep(lineWidthU, lineWidthU - 0.04, lineU) * 0.5;
    grid += smoothstep(lineWidthV, lineWidthV - 0.04, lineV) * 0.5;
    float node = lineU * lineV;
    float nodeGlow = smoothstep(0.75, 0.95, node) * 0.6;
    grid += nodeGlow;
    grid = clamp(grid, 0.0, 0.7);

    float dots = 0.0;
    for (int i = 0; i < 5; i++) {
      float fi = float(i);
      float phase = uTime * (0.3 + fi * 0.15) + fi * 1.7;
      float dotU = fract(vUv.x * 18.0 + phase * 0.7 + warpU);
      float dotV = fract(vUv.y * 14.0 + phase * 0.5 + warpV);
      float dist = length(vec2(dotU - 0.5, dotV - 0.5)) * 2.0;
      dots += exp(-dist * 4.5) * 0.18;
    }
    dots = clamp(dots, 0.0, 0.45);

    vec3 cyan    = vec3(0.0, 0.89, 1.0);
    vec3 purple  = vec3(0.49, 0.23, 0.93);
    vec3 deepBlue = vec3(0.12, 0.23, 0.37);
    vec3 white   = vec3(0.95, 0.97, 1.0);

    vec3 baseColor = mix(deepBlue, cyan, plasma);
    baseColor = mix(baseColor, purple, plasma * 0.55);
    vec3 color = baseColor * (0.25 + grid * 0.55 + dots * 0.5);
    color += cyan * fresnel * 0.5;
    color += white * fresnel * fresnel * 0.25;
    color += white * dots * 0.35;
    color += cyan * nodeGlow * 0.4;

    float alpha = 0.78 + fresnel * 0.22 + dots * 0.1;
    alpha = clamp(alpha, 0.0, 1.0);
    float luminance = dot(color, vec3(0.299, 0.587, 0.114));
    if (luminance < 0.08) {
      alpha *= 0.55 + luminance * 5.5;
    }

    gl_FragColor = vec4(color, alpha);
  }
`;

// ============ Props ============

type AICuratorBallProps = {
  onClick?: () => void;
  isChatOpen?: boolean;
};

// ============ 着色器球体 ============

function EnergySphere() {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uViewPosition: { value: new THREE.Vector3(0, 0, 5) },
    }),
    [],
  );

  useFrame(({ clock, camera }) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = clock.getElapsedTime();
      materialRef.current.uniforms.uViewPosition.value = camera.position;
    }
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.0015;
      meshRef.current.rotation.x += 0.0006;
    }
  });

  const geo = useMemo(() => new THREE.IcosahedronGeometry(1.85, 32), []);

  return (
    <mesh ref={meshRef} geometry={geo}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

// ============ 导出组件 ============

export default function AICuratorBall({
  onClick,
  isChatOpen = false,
}: AICuratorBallProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      className="fixed right-6 bottom-6 z-40 select-none"
      style={{ width: 200, height: 200 }}
      aria-hidden="true"
    >
      {/* ---- 脉冲光环（外圈） ---- */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div
          className="rounded-full"
          style={{
            width: 120,
            height: 120,
            border: "1.5px solid rgba(0,229,255,0.35)",
            animation: isChatOpen
              ? "none"
              : "oracle-pulse 2.5s cubic-bezier(0.22,1,0.36,1) infinite",
            opacity: isChatOpen ? 0 : undefined,
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            width: 120,
            height: 120,
            border: "1px solid rgba(124,58,237,0.3)",
            animation: isChatOpen
              ? "none"
              : "oracle-pulse 2.5s cubic-bezier(0.22,1,0.36,1) 0.8s infinite",
            opacity: isChatOpen ? 0 : undefined,
          }}
        />
      </div>

      {/* ---- 外层光晕 ---- */}
      <div
        className={`
          absolute inset-0 rounded-full blur-3xl
          transition-all duration-700
          ${isHovered ? "opacity-35 scale-110" : "opacity-20 scale-100"}
          ${isChatOpen ? "opacity-30" : ""}
        `}
        style={{
          background:
            "radial-gradient(circle, rgba(0,229,255,0.55) 0%, rgba(124,58,237,0.35) 40%, transparent 70%)",
          animation: "oracle-glow 3.5s ease-in-out infinite",
        }}
      />

      {/* ---- 旋转光带 ---- */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "conic-gradient(from 0deg, transparent, rgba(0,229,255,0.4), transparent, rgba(124,58,237,0.35), transparent)",
            opacity: isChatOpen ? 0.2 : 0.12,
            animation: "aurora-spin 12s linear infinite",
            transition: "opacity 0.5s",
          }}
        />
      </div>

      {/* ---- Canvas 3D 球 ---- */}
      <button
        type="button"
        onClick={onClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`
          absolute inset-0 cursor-pointer
          transition-transform duration-500 ease-out
          ${isHovered ? "scale-110" : "scale-100"}
          focus:outline-none
        `}
        aria-label="与数据先知对话"
        title="询问先知 · Oracle of Data"
      >
        <Canvas
          camera={{ position: [0, 0, 5.5], fov: 35 }}
          gl={{ antialias: true, alpha: true }}
          style={{ pointerEvents: "none" }}
        >
          <EnergySphere />
        </Canvas>
      </button>

      {/* ---- Tooltip ---- */}
      <AnimatePresence>
        {isHovered && !isChatOpen && (
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="
              absolute right-full mr-4 top-1/2 -translate-y-1/2
              pointer-events-none
              px-3.5 py-2 rounded-lg
              border border-white/[0.08] bg-[#0a0a12]/85
              backdrop-blur-xl
              whitespace-nowrap
            "
          >
            <p className="font-sans text-[0.7rem] font-light tracking-[0.12em] text-white/75">
              询问先知
            </p>
            <p className="font-sans text-[0.55rem] font-light tracking-[0.10em] text-white/30 mt-0.5">
              Oracle of Data
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ---- CSS 动画 ---- */}
      <style>{`
        @keyframes aurora-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes oracle-pulse {
          0% { transform: scale(1); opacity: 0.4; }
          100% { transform: scale(1.45); opacity: 0; }
        }
        @keyframes oracle-glow {
          0%, 100% { opacity: 0.2; }
          50% { opacity: 0.32; }
        }
      `}</style>
    </div>
  );
}
