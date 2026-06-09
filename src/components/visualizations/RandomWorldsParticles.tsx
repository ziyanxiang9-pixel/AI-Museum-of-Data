"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useMemo, useRef, useState, useEffect } from "react";
import * as THREE from "three";
import GhostShard from "@/components/GhostShard";

// ============ 类型 ============

export type RandomWorldsProps = {
  /** 外部控制：当前关注的参数名（卡片联动） */
  focusParam?: string | null;
  /** 外部控制：参数值（卡片联动） */
  paramValue?: number;
};

/** 参数档位预设 */
const PARAM_PRESETS: Record<string, { label: string; values: number[] }> = {
  density: { label: "粒子密度", values: [500, 2000, 5000] },
  radius: { label: "扩散半径", values: [100, 400, 800] },
  chaos: { label: "混沌系数", values: [0.1, 0.5, 1.0] },
};

// ============ 3D 粒子场景 ============

function ParticleField({
  count,
  radius,
  chaos,
}: {
  count: number;
  radius: number;
  chaos: number;
}) {
  const pointsRef = useRef<THREE.Points>(null);

  const particles = useMemo(() => {
    const temp: {
      position: THREE.Vector3;
      velocity: THREE.Vector3;
      color: string;
    }[] = [];
    const palette = [
      "#60a5fa",
      "#22c55e",
      "#facc15",
      "#ec4899",
      "#f59e0b",
      "#a78bfa",
    ];
    for (let i = 0; i < count; i++) {
      temp.push({
        position: new THREE.Vector3(
          (Math.random() - 0.5) * radius,
          (Math.random() - 0.5) * radius,
          (Math.random() - 0.5) * radius,
        ),
        velocity: new THREE.Vector3(
          (Math.random() - 0.5) * chaos,
          (Math.random() - 0.5) * chaos,
          (Math.random() - 0.5) * chaos,
        ),
        color: palette[Math.floor(Math.random() * palette.length)],
      });
    }
    return temp;
    // 这些参数变化时需要重建粒子
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, radius]);

  const positions = useMemo(() => {
    const arr = new Float32Array(particles.length * 3);
    particles.forEach((p, i) => {
      arr[i * 3] = p.position.x;
      arr[i * 3 + 1] = p.position.y;
      arr[i * 3 + 2] = p.position.z;
    });
    return arr;
  }, [particles]);

  const colorArr = useMemo(() => {
    const arr = new Float32Array(particles.length * 3);
    particles.forEach((p, i) => {
      const c = new THREE.Color(p.color);
      arr[i * 3] = c.r;
      arr[i * 3 + 1] = c.g;
      arr[i * 3 + 2] = c.b;
    });
    return arr;
  }, [particles]);

  useFrame(() => {
    if (!pointsRef.current) return;
    const posArr = pointsRef.current.geometry.attributes.position
      .array as Float32Array;
    particles.forEach((p, i) => {
      const vel = p.velocity.clone().multiplyScalar(chaos * 2);
      p.position.add(vel);
      ["x", "y", "z"].forEach((axis) => {
        const a = axis as "x" | "y" | "z";
        if (Math.abs(p.position[a]) > radius / 2) {
          p.velocity[a] *= -1;
        }
      });
      posArr[i * 3] = p.position.x;
      posArr[i * 3 + 1] = p.position.y;
      posArr[i * 3 + 2] = p.position.z;
    });
    pointsRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colorArr, 3]} />
      </bufferGeometry>
      <pointsMaterial
        vertexColors
        size={3}
        sizeAttenuation
        transparent
        opacity={0.8}
        depthWrite={false}
      />
    </points>
  );
}

// ============ 主组件 ============

export default function RandomWorldsParticles({
  focusParam = null,
  paramValue = 0,
}: RandomWorldsProps) {
  // 内部状态（拖滑块时使用）
  const [count, setCount] = useState(2000);
  const [radius, setRadius] = useState(400);
  const [chaos, setChaos] = useState(0.5);

  // 当外部 paramValue 变化时同步内部状态
  useEffect(() => {
    if (!focusParam || paramValue === 0) return;
    switch (focusParam) {
      case "density":
        setCount(paramValue);
        break;
      case "radius":
        setRadius(paramValue);
        break;
      case "chaos":
        setChaos(paramValue);
        break;
    }
  }, [focusParam, paramValue]);

  // 用于 slider 循环取值的辅助函数
  const cycleNext = (
    current: number,
    presetKey: string,
    setter: (v: number) => void,
  ) => {
    const presets = PARAM_PRESETS[presetKey].values;
    const idx = presets.indexOf(current);
    const next = presets[(idx + 1) % presets.length];
    setter(next);
  };

  return (
    <div className="w-full h-[800px] rounded-2xl overflow-hidden border border-white/10 relative">
      <Canvas camera={{ position: [0, 50, 150], fov: 75 }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[50, 50, 50]} intensity={1} />
        <ParticleField count={count} radius={radius} chaos={chaos} />
        <GhostShard slug="random-worlds" position={[25, 20, 30]} scale={2.0} />
        <OrbitControls
          enableZoom
          enableRotate
          autoRotate
          autoRotateSpeed={0.3}
        />
      </Canvas>

      {/* 控制面板 */}
      <div className="absolute top-4 left-4 space-y-3 text-white z-10">
        {(["density", "radius", "chaos"] as const).map((key) => {
          const preset = PARAM_PRESETS[key];
          const currentVal = key === "density" ? count : key === "radius" ? radius : chaos;
          const isFocused = focusParam === key;
          const setter =
            key === "density"
              ? setCount
              : key === "radius"
                ? setRadius
                : setChaos;

          return (
            <div
              key={key}
              className={`rounded-lg px-3 py-2 transition-all duration-300 ${
                isFocused ? "bg-white/10 border border-white/20" : "bg-black/30"
              }`}
            >
              <div className="flex items-center justify-between gap-4">
                <span className="text-[0.65rem] font-light uppercase tracking-[0.14em] text-white/60">
                  {preset.label}
                </span>
                <span
                  className="text-[0.65rem] tabular-nums cursor-pointer text-white/80 hover:text-white"
                  onClick={() => cycleNext(currentVal, key, setter)}
                  title="点击切换档位"
                >
                  {currentVal}
                  {key === "chaos" ? "" : key === "density" ? " 粒" : " px"}
                </span>
              </div>
              <input
                type="range"
                min={preset.values[0]}
                max={preset.values[2]}
                step={key === "chaos" ? 0.01 : 1}
                value={currentVal}
                onChange={(e) => setter(Number(e.target.value))}
                className="mt-1 w-full h-1 appearance-none bg-white/10 rounded-full cursor-pointer
                  [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3
                  [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full
                  [&::-webkit-slider-thumb]:bg-white/80"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
