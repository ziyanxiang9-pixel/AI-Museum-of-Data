"use client";

import { useRef, useMemo, useState, useCallback, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useGhostShards } from "@/context/GhostShardContext";

// ============ 类型 ============

type GhostShardProps = {
  /** 所属展厅 slug */
  slug: string;
  /** 在 3D 空间中的位置 */
  position: [number, number, number];
  /** 整体缩放倍率（默认 1） */
  scale?: number;
};

type GhostState = "idle" | "hovered" | "capturing" | "captured";

// ============ 缓动 ============

function easeOutExpo(t: number): number {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

// ============ 粒子轨迹数据（缓存） ============

function generateTrailParticles(
  count: number,
  seed: number,
): { positions: Float32Array; speeds: Float32Array; phases: Float32Array } {
  const positions = new Float32Array(count * 3);
  const speeds = new Float32Array(count);
  const phases = new Float32Array(count);
  const rng = mulberry32(seed);
  for (let i = 0; i < count; i++) {
    const theta = rng() * Math.PI * 2;
    const phi = Math.acos(2 * rng() - 1);
    const radius = 2.2 + rng() * 2.8;
    positions[i * 3] = Math.sin(phi) * Math.cos(theta) * radius;
    positions[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * radius;
    positions[i * 3 + 2] = Math.cos(phi) * radius;
    speeds[i] = 0.3 + rng() * 0.9;
    phases[i] = rng() * Math.PI * 2;
  }
  return { positions, speeds, phases };
}

function mulberry32(a: number): () => number {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ============ 主组件 ============

export default function GhostShard({
  slug,
  position,
  scale = 1,
}: GhostShardProps) {
  const {
    capturedShards,
    captureShard,
    getExhibitionColor,
    getExhibitionEmoji,
  } = useGhostShards();

  const colorHex = getExhibitionColor(slug);
  const emoji = getExhibitionEmoji(slug);
  const alreadyCaptured = capturedShards.includes(slug);

  // ---- 状态 ----
  const [ghostState, setGhostState] = useState<GhostState>(
    alreadyCaptured ? "captured" : "idle",
  );
  const [hovered, setHovered] = useState(false);

  // ---- Refs ----
  const groupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const wireRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.PointLight>(null);
  const trailRef = useRef<THREE.Points>(null);
  const burstRef = useRef<THREE.Points>(null);
  const capturePhase = useRef({
    progress: 0,
    active: false,
    burstStartPositions: new Float32Array(80 * 3),
    burstVelocities: new Float32Array(80 * 3),
  });

  // ---- 每实例随机种子（仅客户端生成，避免 SSR hydration 不匹配） ----
  const [seed, setSeed] = useState(0);
  useEffect(() => {
    setSeed(Math.floor(Math.random() * 100000));
  }, []);

  // ---- 颜色对象 ----
  const color = useMemo(() => new THREE.Color(colorHex), [colorHex]);

  // ---- 轨迹粒子数据 ----
  const trailData = useMemo(
    () => generateTrailParticles(25, seed),
    [seed],
  );

  // ---- 爆炸粒子数据 ----
  const burstData = useMemo(() => {
    const count = 80;
    const rng = mulberry32(seed + 999);
    const initialPositions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      initialPositions[i * 3] = (rng() - 0.5) * 0.3;
      initialPositions[i * 3 + 1] = (rng() - 0.5) * 0.3;
      initialPositions[i * 3 + 2] = (rng() - 0.5) * 0.3;
      const speed = 3 + rng() * 12;
      const theta = rng() * Math.PI * 2;
      const phi = Math.acos(2 * rng() - 1);
      velocities[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
      velocities[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * speed;
      velocities[i * 3 + 2] = Math.cos(phi) * speed;
    }
    return { initialPositions, velocities };
  }, [seed]);

  // ---- 同步外部状态 ----
  useEffect(() => {
    if (alreadyCaptured && ghostState !== "captured") {
      setGhostState("captured");
    }
  }, [alreadyCaptured, ghostState]);

  // ---- 悬停光标 ----
  useEffect(() => {
    if (hovered) {
      const old = document.body.style.cursor;
      document.body.style.cursor = "pointer";
      return () => {
        document.body.style.cursor = old;
      };
    }
  }, [hovered]);

  // ---- 点击捕获 ----
  const handleCapture = useCallback(
    (e?: { stopPropagation: () => void }) => {
      e?.stopPropagation();
      if (ghostState !== "idle" && ghostState !== "hovered") return;
      captureShard(slug);
      setGhostState("capturing");
      capturePhase.current.progress = 0;
      capturePhase.current.active = true;
      // 保存当前世界位置用于爆炸粒子
      if (groupRef.current) {
        const wp = new THREE.Vector3();
        groupRef.current.getWorldPosition(wp);
        burstData.initialPositions.set(
          burstData.initialPositions.map(
            (_, i) =>
              (i % 3 === 0
                ? wp.x
                : i % 3 === 1
                  ? wp.y
                  : wp.z) +
              (Math.random() - 0.5) * 0.3,
          ),
        );
      }
    },
    [slug, ghostState, captureShard, burstData.initialPositions],
  );

  // ---- 每帧动画 ----
  useFrame((state3f, delta) => {
    const t = state3f.clock.elapsedTime;
    const group = groupRef.current;
    const core = coreRef.current;
    const wire = wireRef.current;
    const glow = glowRef.current;
    const trail = trailRef.current;
    const burst = burstRef.current;

    if (!group || !core || !glow) return;

    // ============================================================
    // CAPTURED：隐藏
    // ============================================================
    if (ghostState === "captured") {
      group.visible = false;
      return;
    }

    group.visible = true;

    const effectiveState: GhostState = hovered
      ? "hovered"
      : ghostState === "capturing"
        ? "capturing"
        : "idle";
    const cp = capturePhase.current;

    // ============================================================
    // IDLE / HOVERED：浮动 + 旋转 + 光效
    // ============================================================
    if (effectiveState === "idle" || effectiveState === "hovered") {
      const isHover = effectiveState === "hovered";

      // ---- 浮动动画 ----
      const baseY = position[1];
      const bobAmp = isHover ? 0.3 : 0.6;
      const bobSpeed = isHover ? 1.6 : 0.7;
      const swayAmp = isHover ? 0.2 : 0.4;
      const swaySpeed = isHover ? 1.1 : 0.5;

      group.position.set(
        position[0] + Math.sin(t * swaySpeed + seed * 0.01) * swayAmp,
        baseY + Math.sin(t * bobSpeed + seed * 0.001) * bobAmp,
        position[2] + Math.cos(t * swaySpeed * 0.7 + seed * 0.01) * swayAmp,
      );

      // ---- 旋转 ----
      const rotSpeed = isHover ? 1.8 : 0.6;
      core.rotation.y += delta * rotSpeed;
      core.rotation.x += delta * rotSpeed * 0.4;
      if (wire) {
        wire.rotation.y -= delta * rotSpeed * 0.7;
        wire.rotation.z += delta * rotSpeed * 0.3;
      }

      // ---- 缩放：悬停放大 ----
      const targetScale = isHover ? scale * 1.25 : scale;
      const currentScale = core.scale.x;
      core.scale.setScalar(
        THREE.MathUtils.lerp(currentScale, targetScale, 0.12),
      );
      if (wire) wire.scale.setScalar(core.scale.x * 1.25);

      // ---- 发光强度 ----
      const baseIntensity = 2.5;
      const hoverBoost = isHover ? 2.5 : 0;
      const pulse =
        Math.sin(t * 3.5 + seed * 0.01) * 0.6 +
        Math.sin(t * 7.1 + seed * 0.03) * 0.3;
      glow.intensity = baseIntensity + hoverBoost + pulse;
      glow.distance = isHover ? 20 : 12;

      // ---- 核心自发光 ----
      const mat = core.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = isHover
        ? 3.5 + pulse * 0.8
        : 1.8 + pulse * 0.5;

      // ---- 线框透明度 ----
      if (wire) {
        const wireMat = wire.material as THREE.MeshBasicMaterial;
        wireMat.opacity = isHover
          ? 0.7 + Math.sin(t * 6) * 0.15
          : 0.35 + Math.sin(t * 4) * 0.1;
      }
    }

    // ============================================================
    // 轨迹粒子（始终运行，除非 captured）
    // ============================================================
    if (trail && effectiveState !== "capturing") {
      const posArr = trail.geometry.attributes.position.array as Float32Array;
      const isHover = effectiveState === "hovered";
      const speedMul = isHover ? 1.8 : 1;
      for (let i = 0; i < 25; i++) {
        const i3 = i * 3;
        const theta =
          t * trailData.speeds[i] * 1.5 * speedMul + trailData.phases[i];
        const phi = trailData.phases[i] * 2;
        const radius = 2.5 + Math.sin(t * trailData.speeds[i] + trailData.phases[i]) * 1.2;
        posArr[i3] = Math.sin(phi) * Math.cos(theta) * radius;
        posArr[i3 + 1] = Math.sin(phi) * Math.sin(theta) * radius;
        posArr[i3 + 2] = Math.cos(phi) * radius;
      }
      trail.geometry.attributes.position.needsUpdate = true;
      const tMat = trail.material as THREE.PointsMaterial;
      tMat.opacity = isHover ? 0.85 : 0.55;
    }

    // ============================================================
    // CAPTURING：捕获动画（~0.7s）
    // ============================================================
    if (effectiveState === "capturing") {
      cp.progress += delta * 1.6; // ~0.625s 总时长
      const p = Math.min(cp.progress, 1);

      // 缩小核心
      const s = 1 - easeOutBack(p);
      core.scale.setScalar(Math.max(s * scale, 0.001));
      if (wire) wire.scale.setScalar(Math.max(s * scale * 1.25, 0.001));
      glow.intensity = 6 * (1 - easeOutExpo(p));

      // 爆炸粒子
      if (burst) {
        burst.visible = true;
        const bPosArr = burst.geometry.attributes.position.array as Float32Array;
        const eased = easeOutExpo(p);
        const wp = new THREE.Vector3();
        group.getWorldPosition(wp);
        for (let i = 0; i < 80; i++) {
          const i3 = i * 3;
          bPosArr[i3] =
            wp.x + burstData.velocities[i3] * eased;
          bPosArr[i3 + 1] =
            wp.y + burstData.velocities[i3 + 1] * eased;
          bPosArr[i3 + 2] =
            wp.z + burstData.velocities[i3 + 2] * eased;
        }
        burst.geometry.attributes.position.needsUpdate = true;
        const bMat = burst.material as THREE.PointsMaterial;
        bMat.opacity = 0.95 * (1 - eased);
      }

      // 旋转加速
      core.rotation.y += delta * 12;
      core.rotation.x += delta * 8;

      if (p >= 1) {
        setGhostState("captured");
        cp.active = false;
        if (burst) burst.visible = false;
      }
    }
  });

  // ---- 已捕获则不渲染 ----
  if (ghostState === "captured") return null;

  const coreScale = scale;
  const wireScale = coreScale * 1.25;
  const hitboxRadius = scale * 6;

  return (
    <group ref={groupRef} position={position}>
      {/* ======== 不可见大碰撞体（方便点击） ======== */}
      <mesh
        onClick={handleCapture}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
        visible={ghostState !== "capturing"}
      >
        <sphereGeometry args={[hitboxRadius, 16, 16]} />
        <meshBasicMaterial
          transparent
          opacity={0}
          depthWrite={false}
          depthTest={true}
        />
      </mesh>

      {/* ======== 核心晶体 ======== */}
      <mesh ref={coreRef} scale={coreScale}>
        <icosahedronGeometry args={[1.2, 0]} />
        <meshStandardMaterial
          color={color}
          roughness={0.12}
          metalness={0.05}
          emissive={color}
          emissiveIntensity={1.8}
          transparent
          opacity={0.92}
        />
      </mesh>

      {/* ======== 线框外壳 ======== */}
      <mesh ref={wireRef} scale={wireScale}>
        <icosahedronGeometry args={[1.2, 1]} />
        <meshBasicMaterial
          color={color}
          wireframe
          transparent
          opacity={0.35}
          depthWrite={false}
        />
      </mesh>

      {/* ======== 点光源发光 ======== */}
      <pointLight
        ref={glowRef}
        color={color}
        intensity={2.5}
        distance={12}
        decay={2}
      />

      {/* ======== 悬浮指示环 ======== */}
      {hovered && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[hitboxRadius * 0.85, hitboxRadius * 1.05, 64]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.35}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* ======== 轨道轨迹粒子 ======== */}
      <points ref={trailRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[trailData.positions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color={color}
          size={0.12}
          transparent
          opacity={0.55}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* ======== 捕获爆炸粒子 ======== */}
      <points ref={burstRef} visible={false}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[burstData.initialPositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color={color}
          size={0.25}
          transparent
          opacity={0.95}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
