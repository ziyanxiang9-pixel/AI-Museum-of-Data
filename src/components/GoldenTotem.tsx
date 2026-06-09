"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// ============ 常量 ============

const PARTICLE_COUNT = 2500;
const TOTEM_HEIGHT = 80;
const MAX_RADIUS = 28;
const TOTAL_ROTATION = Math.PI * 10; // 5 圈螺旋

// ============ 金色漩涡图腾 ============

export default function GoldenTotem() {
  const pointsRef = useRef<THREE.Points>(null);
  const groupRef = useRef<THREE.Group>(null);
  const startTime = useRef(performance.now());

  // ---- 生成螺旋粒子位置 & 颜色 ----
  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(PARTICLE_COUNT * 3);
    const col = new Float32Array(PARTICLE_COUNT * 3);
    const tempColor = new THREE.Color();

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const t = i / PARTICLE_COUNT; // 0 (底部) → 1 (顶部)

      // 螺旋主体
      const height = t * TOTEM_HEIGHT - TOTEM_HEIGHT / 2;
      const radius =
        MAX_RADIUS * (1 - t * 0.7) * (1 + Math.sin(t * Math.PI * 6) * 0.25);
      const angle = t * TOTAL_ROTATION + (Math.random() - 0.5) * 0.6;

      pos[i * 3] = radius * Math.cos(angle);
      pos[i * 3 + 1] = height;
      pos[i * 3 + 2] = radius * Math.sin(angle);

      // 颜色：从底部深金 → 顶部亮金 → 中心白炽
      const brightness = 0.5 + t * 0.5 + (Math.random() - 0.5) * 0.35;
      const hueShift = (Math.random() - 0.5) * 0.08; // 金→琥珀微变化

      tempColor.setHSL(0.12 + hueShift, 0.95, THREE.MathUtils.clamp(brightness, 0.35, 1.0));
      col[i * 3] = tempColor.r;
      col[i * 3 + 1] = tempColor.g;
      col[i * 3 + 2] = tempColor.b;
    }

    return { positions: pos, colors: col };
  }, []);

  // ---- 中心光柱粒子（独立 layer） ----
  const pillarData = useMemo(() => {
    const count = 300;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const tempColor = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const t = i / count;
      const height = t * TOTEM_HEIGHT - TOTEM_HEIGHT / 2;
      const r = (Math.random() - 0.5) * 3.5;

      pos[i * 3] = r * Math.cos(Math.random() * Math.PI * 2);
      pos[i * 3 + 1] = height;
      pos[i * 3 + 2] = r * Math.sin(Math.random() * Math.PI * 2);

      // 中心更白更亮
      tempColor.setHSL(0.13, 0.6, 0.7 + Math.random() * 0.3);
      col[i * 3] = tempColor.r;
      col[i * 3 + 1] = tempColor.g;
      col[i * 3 + 2] = tempColor.b;
    }

    return { positions: pos, colors: col };
  }, []);

  // ---- 每帧动画 ----
  useFrame(() => {
    const elapsed = (performance.now() - startTime.current) * 0.001;
    const group = groupRef.current;

    if (group) {
      // 入场缩放（0→1，~2s）
      const entryT = Math.min(elapsed / 2.0, 1);
      const ease = 1 - Math.pow(1 - entryT, 3); // easeOutCubic
      group.scale.setScalar(ease);

      // 入场完成后持续缓慢旋转
      if (entryT >= 1) {
        group.rotation.y += 0.003;
        // 微微上下浮动
        group.position.y = Math.sin(elapsed * 0.5) * 1.5;
      }
    }

    // 粒子大小随入场 animation
    if (pointsRef.current) {
      const mat = pointsRef.current.material as THREE.PointsMaterial;
      const t = Math.min(elapsed / 2.0, 1);
      mat.opacity = t * 0.85;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* 主螺旋粒子层 */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
          />
          <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        </bufferGeometry>
        <pointsMaterial
          vertexColors
          size={0.55}
          sizeAttenuation
          transparent
          opacity={0.85}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* 中心光柱 */}
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[pillarData.positions, 3]}
          />
          <bufferAttribute
            attach="attributes-color"
            args={[pillarData.colors, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          vertexColors
          size={0.9}
          sizeAttenuation
          transparent
          opacity={0.6}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* 环境光晕点光源 */}
      <pointLight
        color="#ffb800"
        intensity={25}
        distance={60}
        decay={2}
        position={[0, 0, 0]}
      />
      <pointLight
        color="#ff8c00"
        intensity={15}
        distance={45}
        decay={2}
        position={[0, TOTEM_HEIGHT / 2, 0]}
      />
      <pointLight
        color="#ffd700"
        intensity={20}
        distance={40}
        decay={2}
        position={[0, -TOTEM_HEIGHT / 4, 0]}
      />
    </group>
  );
}
