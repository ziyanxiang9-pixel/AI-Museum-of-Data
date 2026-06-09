"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useMemo, useRef, useEffect } from "react";
import * as THREE from "three";
import GhostShard from "@/components/GhostShard";

// ============ 类型 ============

export type ShapeType = "lorenz" | "fractal" | "emergence";

export type PatternsInChaosProps = {
  activeShape?: ShapeType;
};

/** 四阶段状态机：idle → building → exploding → morphing → idle */
type TransitionPhase = "idle" | "building" | "exploding" | "morphing";

// ============ 形状生成器：在三维空间中生成 5000 个目标点 ============

const PARTICLE_COUNT = 5000;

/** 洛伦兹吸引子 — 蝴蝶形轨迹 */
function generateLorenz(count: number): Float32Array {
  const arr = new Float32Array(count * 3);
  let x = 0.01, y = 0, z = 0;
  const dt = 0.005;
  const sigma = 10, rho = 28, beta = 8 / 3;

  for (let i = 0; i < count; i++) {
    const dx = sigma * (y - x) * dt;
    const dy = (x * (rho - z) - y) * dt;
    const dz = (x * y - beta * z) * dt;
    x += dx; y += dy; z += dz;
    arr[i * 3] = x * 1.5;
    arr[i * 3 + 1] = y * 1.5;
    arr[i * 3 + 2] = z * 1.5;
  }
  return arr;
}

/** 分形花 — 黄金角度三维斐波那契螺旋 */
function generateFractalFlower(count: number): Float32Array {
  const arr = new Float32Array(count * 3);
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i++) {
    const t = i / count;
    const petals = 5;
    const angle = i * goldenAngle;
    const baseR = Math.pow(t, 0.55) * 38;
    const roseMod = 1 + 0.35 * Math.cos(petals * (angle + Math.sin(t * Math.PI * 3) * 0.6));
    const r = baseR * roseMod;

    const tilt = Math.cos(t * Math.PI) * 0.7;
    const theta = angle + tilt * 0.4;

    const spiralX = r * Math.cos(theta);
    const spiralZ = r * Math.sin(theta);

    const waveY =
      Math.sin(r * 0.45 + angle * 2.5) * 8 * (1 - t * 0.5) +
      Math.cos(r * 0.3 + angle * 1.2) * 4;

    arr[i * 3] = spiralX;
    arr[i * 3 + 1] = waveY;
    arr[i * 3 + 2] = spiralZ;
  }
  return arr;
}

/** 涌现群集 — 多簇结构模拟群体行为 */
function generateSwarm(count: number): Float32Array {
  const arr = new Float32Array(count * 3);

  const clusterCount = 8;
  const centers: THREE.Vector3[] = [];
  const goldenRatio = (1 + Math.sqrt(5)) / 2;

  for (let c = 0; c < clusterCount; c++) {
    const phi = Math.acos(1 - 2 * (c + 0.5) / clusterCount);
    const theta = (2 * Math.PI * c) / goldenRatio;
    const cr = 18;
    centers.push(new THREE.Vector3(
      cr * Math.sin(phi) * Math.cos(theta),
      cr * Math.sin(phi) * Math.sin(theta),
      cr * Math.cos(phi),
    ));
  }

  for (let i = 0; i < count; i++) {
    const clusterIdx = i % clusterCount;
    const center = centers[clusterIdx];

    const spread = 5 + Math.random() * 4;
    const localPhi = Math.acos(2 * Math.random() - 1);
    const localTheta = Math.random() * Math.PI * 2;
    const localR = Math.abs(gaussianRandom()) * spread;

    arr[i * 3] = center.x + localR * Math.sin(localPhi) * Math.cos(localTheta);
    arr[i * 3 + 1] = center.y + localR * Math.sin(localPhi) * Math.sin(localTheta);
    arr[i * 3 + 2] = center.z + localR * Math.cos(localPhi);
  }
  return arr;
}

function gaussianRandom(): number {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

// ============ 确定性哈希 ============

function deterministicRand(seed: number): number {
  const s = Math.sin(seed) * 43758.5453123;
  return s - Math.floor(s);
}

// ============ 三种主题的爆炸偏移计算 ============

/**
 * 洛伦兹 · 蝴蝶双翼展开
 *
 * 洛伦兹吸引子的核心视觉特征是两个对称的"翅膀"（左右双叶）。
 * 爆炸时：粒子按当前位置的方位角分为左右两组，
 * 每组沿翼形弧线向外扇形展开，形成蝴蝶展翅的视觉冲击。
 */
function buildLorenzExplosion(
  fromPositions: Float32Array,
  out: Float32Array,
  count: number,
) {
  for (let i = 0; i < count; i++) {
    const ix = i * 3, iy = i * 3 + 1, iz = i * 3 + 2;
    const cx = fromPositions[ix];
    const cz = fromPositions[iz];

    // ---- 核心判定：左翼还是右翼 ----
    // 洛伦兹的两叶以 X=0 为对称轴，用 azimuth 区分
    const azimuth = Math.atan2(cz, cx);         // XZ 平面方位角
    const isLeft = Math.cos(azimuth * 0.85) > 0; // 余弦 >0 → 左翼

    // ---- 翼展参数 ----
    const wingSign = isLeft ? -1 : 1;           // 左翼向 -X，右翼向 +X
    const nearTip = Math.abs(Math.sin(azimuth)); // 翼尖（sin≈±1）= 展开最远
    const nearCenter = 1 - nearTip;              // 翼根（sin≈0）= 展开较近

    // 翼展半径：翼尖飞得最远，翼根稍近
    const baseSpan = 22 + nearTip * 28 + deterministicRand(i * 7 + 101) * 14;
    // 翼弧曲率：从翼根到翼尖的弧度
    const arcCurve = azimuth * 0.55 + wingSign * (1.1 + nearTip * 0.7);

    // ---- 计算爆炸目标坐标 ----
    // X: 左右翼向相反方向展开，翼尖展开更宽
    out[ix] = wingSign * (Math.cos(arcCurve) * baseSpan + deterministicRand(i + 201) * 6);

    // Y: 双翼向上扬起（蝴蝶展翅的优雅弧线），翼尖比翼根更高
    const wingRise = 6 + nearTip * 22 + nearCenter * 4;
    out[iy] = fromPositions[iy] * 0.15 + wingRise + deterministicRand(i + 301) * 8;

    // Z: 前后展开（让翼不是平面而是立体的），翼尖微微前/后错开
    const zSplay = Math.sin(arcCurve) * baseSpan * 0.55;
    out[iz] = zSplay + deterministicRand(i + 401) * 8 - 4;
  }
}

/**
 * 分形 · 递归分叉
 * 每个粒子沿黄金角度方向分裂出两个子偏移，模拟分形自相似的分叉结构。
 */
function buildFractalExplosion(
  fromPositions: Float32Array,
  out: Float32Array,
  count: number,
) {
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i++) {
    const ix = i * 3, iy = i * 3 + 1, iz = i * 3 + 2;
    const cx = fromPositions[ix];
    const cy = fromPositions[iy];
    const cz = fromPositions[iz];
    const dist = Math.sqrt(cx * cx + cy * cy + cz * cz) + 0.001;

    // 基于粒子索引计算分叉角度（模拟递归深度）
    const depth = Math.floor(i / (count / 5)) + 1;  // 1~5 层
    const branchAngle = i * goldenAngle + depth * 0.8;
    const branchR = 12 + depth * 6 + deterministicRand(i * 13 + 101) * 10;

    // 每个粒子向外扩张时沿其独特的分叉方向偏转
    const theta = Math.atan2(cz, cx) + Math.cos(branchAngle) * 0.7;
    const phi = Math.asin(cy / (dist + 1)) + Math.sin(branchAngle) * 0.5;

    const expandR = dist + branchR;
    out[ix] = expandR * Math.cos(phi) * Math.cos(theta);
    out[iy] = expandR * Math.sin(phi) + deterministicRand(i + 201) * 8 - 4;
    out[iz] = expandR * Math.cos(phi) * Math.sin(theta);
  }
}

/**
 * 涌现 · 随机散射 → 半程自组织
 * 粒子先向远处随机散射，但每个粒子已"知道"自己最终属于哪个簇。
 * 散射方向受簇中心引力微调，暗示自组织过程。
 */
function buildEmergenceExplosion(
  fromPositions: Float32Array,
  out: Float32Array,
  count: number,
) {
  const clusterCount = 8;
  const goldenRatio = (1 + Math.sqrt(5)) / 2;
  const clusterCenters: { x: number; y: number; z: number }[] = [];

  for (let c = 0; c < clusterCount; c++) {
    const phi = Math.acos(1 - 2 * (c + 0.5) / clusterCount);
    const theta = (2 * Math.PI * c) / goldenRatio;
    const r = 35;
    clusterCenters.push({
      x: r * Math.sin(phi) * Math.cos(theta),
      y: r * Math.sin(phi) * Math.sin(theta),
      z: r * Math.cos(phi),
    });
  }

  for (let i = 0; i < count; i++) {
    const ix = i * 3, iy = i * 3 + 1, iz = i * 3 + 2;
    const cx = fromPositions[ix];
    const cy = fromPositions[iy];
    const cz = fromPositions[iz];

    // 该粒子最终归属的簇
    const cluster = clusterCenters[i % clusterCount];

    // 散射方向：先向完全随机方向飞出
    const randTheta = deterministicRand(i * 17 + 101) * Math.PI * 2;
    const randPhi = Math.acos(2 * deterministicRand(i * 19 + 201) - 1);
    const scatterDist = 25 + deterministicRand(i * 23 + 301) * 30;

    // 轻微向簇中心偏移（暗示最终归宿）
    const pullToCluster = 0.25;
    const dx = (cluster.x - cx) * pullToCluster;
    const dy = (cluster.y - cy) * pullToCluster;
    const dz = (cluster.z - cz) * pullToCluster;

    out[ix] = cx + Math.sin(randPhi) * Math.cos(randTheta) * scatterDist + dx;
    out[iy] = cy + Math.sin(randPhi) * Math.sin(randTheta) * scatterDist + dy;
    out[iz] = cz + Math.cos(randPhi) * scatterDist + dz;
  }
}

// ============ 爆炸偏移缓存 ============

const explosionCache = new Map<string, Float32Array>();

function getExplosionPositions(
  fromShape: ShapeType,
  toShape: ShapeType,
  fromPositions: Float32Array,
  count: number,
): Float32Array {
  const key = `${fromShape}→${toShape}`;
  if (explosionCache.has(key)) return explosionCache.get(key)!;

  const arr = new Float32Array(count * 3);
  // 爆炸风格由"目标形状"的语义决定
  switch (toShape) {
    case "lorenz":
      buildLorenzExplosion(fromPositions, arr, count);
      break;
    case "fractal":
      buildFractalExplosion(fromPositions, arr, count);
      break;
    case "emergence":
      buildEmergenceExplosion(fromPositions, arr, count);
      break;
  }
  explosionCache.set(key, arr);
  return arr;
}

// ============ 形状缓存 ============

const shapeCache = new Map<ShapeType, Float32Array>();

function getShapePositions(shape: ShapeType): Float32Array {
  if (shapeCache.has(shape)) return shapeCache.get(shape)!;
  let arr: Float32Array;
  switch (shape) {
    case "lorenz":
      arr = generateLorenz(PARTICLE_COUNT);
      break;
    case "fractal":
      arr = generateFractalFlower(PARTICLE_COUNT);
      break;
    case "emergence":
      arr = generateSwarm(PARTICLE_COUNT);
      break;
  }
  shapeCache.set(shape, arr);
  return arr;
}

// ============ 颜色方案 ============

const SHAPE_COLORS: Record<ShapeType, THREE.Color> = {
  lorenz: new THREE.Color("#22c55e"),
  fractal: new THREE.Color("#a78bfa"),
  emergence: new THREE.Color("#60a5fa"),
};

// ============ 缓动函数 ============

function easeOutExpo(t: number): number {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}
function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}
function easeInOutSine(t: number): number {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

// ============ 阶段时长常量 ============

const BUILDUP_DURATION = 0.55;   // 蓄力：粒子颤抖/脉动
const EXPLODE_DURATION = 0.30;    // 爆炸：向外飞出
const MORPH_DURATION = 1.2;       // 聚合：收拢到目标形状

// ============ 3D Morphing 粒子场景 ============

function MorphingParticles({ activeShape = "lorenz" }: { activeShape?: ShapeType }) {
  const pointsRef = useRef<THREE.Points>(null);

  const stateRef = useRef({
    phase: "idle" as TransitionPhase,
    shape: "lorenz" as ShapeType,
    elapsed: 0,
    positions: new Float32Array(PARTICLE_COUNT * 3),
    fromPositions: new Float32Array(PARTICLE_COUNT * 3),
    explodedPositions: new Float32Array(PARTICLE_COUNT * 3),
    // 蓄力阶段每粒子的独立相位
    buildupPhases: new Float32Array(PARTICLE_COUNT),
    currentColor: SHAPE_COLORS.lorenz.clone(),
    targetColor: SHAPE_COLORS.lorenz.clone(),
  });

  const initialPositions = useMemo(() => getShapePositions("lorenz"), []);
  const seedsReady = useRef(false);

  // ---- 形状切换触发（进入蓄力阶段） ----
  useEffect(() => {
    const s = stateRef.current;
    if (s.shape === activeShape) return;

    const fromShape = s.shape;

    // 保存当前位置为过渡起点
    s.fromPositions.set(s.positions);

    // 生成每个粒子的蓄力相位（用于异步颤抖效果）
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      s.buildupPhases[i] = deterministicRand(i * 31 + Object.keys({ lorenz: 1, fractal: 2, emergence: 3 }).indexOf(fromShape) * 73) * Math.PI * 2;
    }

    // 计算爆炸目标（按目标形状的语义）
    const explosionTargets = getExplosionPositions(fromShape, activeShape, s.fromPositions, PARTICLE_COUNT);
    s.explodedPositions.set(explosionTargets);

    // 设置目标形状和颜色
    s.shape = activeShape;
    s.targetColor = SHAPE_COLORS[activeShape].clone();

    // 进入蓄力阶段（而非直接爆炸）
    s.phase = "building";
    s.elapsed = 0;
  }, [activeShape]);

  // ---- 每帧更新 ----
  useFrame((_, delta) => {
    const pts = pointsRef.current;
    if (!pts) return;

    const s = stateRef.current;
    const clampedDelta = Math.min(delta, 0.1);
    s.elapsed += clampedDelta;

    const posAttr = pts.geometry.attributes.position;
    const posArr = posAttr.array as Float32Array;

    // 首次初始化
    if (!seedsReady.current) {
      seedsReady.current = true;
      const init = getShapePositions("lorenz");
      s.positions.set(init);
      posArr.set(init);
    }

    // ============================================================
    // IDLE：静止呼吸
    // ============================================================
    if (s.phase === "idle") {
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const ix = i * 3, iy = i * 3 + 1, iz = i * 3 + 2;
        const drift = Math.sin(s.elapsed * 1.8 + i * 0.07) * 0.06;
        s.positions[ix] += drift * 0.3;
        s.positions[iy] += drift * 0.25;
        s.positions[iz] += drift * 0.2;
      }
      posArr.set(s.positions);
      pts.rotation.y += 0.0005;
      return;
    }

    // ============================================================
    // BUILDING：蓄力阶段（0 → 0.55s）
    // 粒子在原位颤抖/脉动，强度逐渐增加，制造"即将发生什么"的紧张感
    // ============================================================
    if (s.phase === "building") {
      const t = Math.min(s.elapsed / BUILDUP_DURATION, 1);
      // 颤抖强度先弱后强（easeInOutSine）
      const intensity = easeInOutSine(t);

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const ix = i * 3, iy = i * 3 + 1, iz = i * 3 + 2;
        // 每个粒子不同步颤抖（相位各异）
        const phase = s.buildupPhases[i];
        const shakeFreq = 25 + i * 0.003;

        // 颤抖幅度逐渐增大：0.02 → 1.2
        const amplitude = 0.02 + intensity * 1.2;

        // X/Y/Z 各方向不同频率的抖动
        s.positions[ix] = s.fromPositions[ix] + Math.sin(s.elapsed * shakeFreq + phase) * amplitude;
        s.positions[iy] = s.fromPositions[iy] + Math.cos(s.elapsed * shakeFreq * 1.3 + phase * 1.7) * amplitude * 0.8;
        s.positions[iz] = s.fromPositions[iz] + Math.sin(s.elapsed * shakeFreq * 0.8 + phase * 2.3) * amplitude * 0.7;
      }

      // 进度条到 1 → 进入爆炸阶段
      if (t >= 1) {
        s.phase = "exploding";
        s.elapsed = 0;
        // 重置当前位置为精确起点（消除颤抖偏移）
        s.positions.set(s.fromPositions);
      }

      posArr.set(s.positions);
      posAttr.needsUpdate = true;
      pts.rotation.y += 0.001 * intensity;
      return;
    }

    // ============================================================
    // EXPLODING：爆炸飞出（0 → 0.30s）
    // ============================================================
    const targetPositions = getShapePositions(s.shape);

    if (s.phase === "exploding") {
      const t = Math.min(s.elapsed / EXPLODE_DURATION, 1);
      const eased = easeOutExpo(t);

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const ix = i * 3, iy = i * 3 + 1, iz = i * 3 + 2;
        s.positions[ix] = lerp(s.fromPositions[ix], s.explodedPositions[ix], eased);
        s.positions[iy] = lerp(s.fromPositions[iy], s.explodedPositions[iy], eased);
        s.positions[iz] = lerp(s.fromPositions[iz], s.explodedPositions[iz], eased);
      }

      if (t >= 1) {
        s.phase = "morphing";
        s.elapsed = 0;
        s.fromPositions.set(s.positions);
      }
    }

    // ============================================================
    // MORPHING：聚拢成形（0 → 1.2s）
    // ============================================================
    if (s.phase === "morphing") {
      const t = Math.min(s.elapsed / MORPH_DURATION, 1);
      const eased = easeOutBack(t);

      s.currentColor.copy(s.targetColor);

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const ix = i * 3, iy = i * 3 + 1, iz = i * 3 + 2;
        s.positions[ix] = lerp(s.fromPositions[ix], targetPositions[ix], eased);
        s.positions[iy] = lerp(s.fromPositions[iy], targetPositions[iy], eased);
        s.positions[iz] = lerp(s.fromPositions[iz], targetPositions[iz], eased);
      }

      if (t >= 1) {
        s.phase = "idle";
        s.elapsed = 0;
        s.positions.set(targetPositions);
      }
    }

    posArr.set(s.positions);
    posAttr.needsUpdate = true;

    // 此处的 phase 一定是 exploding 或 morphing（idle/building 已提前 return）
    pts.rotation.y += 0.003;
  });

  // ---- 动态材质 ----
  const materialProps = useMemo(() => {
    const s = stateRef.current;
    if (s.phase === "idle") {
      return {
        color: SHAPE_COLORS[s.shape],
        size: s.shape === "lorenz" ? 0.11 : s.shape === "fractal" ? 0.10 : 0.12,
        opacity: 0.88,
      };
    }
    if (s.phase === "building") {
      return {
        color: s.currentColor,
        size: 0.10,
        opacity: 0.7 + easeInOutSine(Math.min(s.elapsed / BUILDUP_DURATION, 1)) * 0.25,
      };
    }
    return {
      color: s.targetColor,
      size: s.phase === "exploding" ? 0.22 : 0.14,
      opacity: s.phase === "exploding" ? 0.92 : 0.9,
    };
  }, [activeShape]);

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[initialPositions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color={materialProps.color}
        size={materialProps.size}
        transparent
        opacity={materialProps.opacity}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// ============ 工具函数 ============

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

// ============ 形状标签 ============

const SHAPE_LABELS: Record<ShapeType, string> = {
  lorenz: "蝴蝶吸引子",
  fractal: "分形之花",
  emergence: "涌现群集",
};

const SHAPE_SUBTITLE: Record<ShapeType, string> = {
  lorenz: "初始条件的微小差异，在时间中被指数级放大",
  fractal: "局部包含整体的信息，无限自相似的递归之美",
  emergence: "简单规则通过大量迭代，自发产生复杂集群行为",
};

// ============ 主组件 ============

export default function PatternsInChaos({
  activeShape = "lorenz",
}: PatternsInChaosProps) {
  return (
    <div className="relative w-full h-[800px] rounded-2xl overflow-hidden border border-white/[0.08]">
      {/* 当前形态信息 */}
      <div className="absolute top-5 left-5 z-10 pointer-events-none max-w-[280px]">
        <p className="font-sans text-[0.6rem] font-light uppercase tracking-[0.22em] text-white/25">
          Morphology
        </p>
        <p
          className="mt-1 font-serif text-[1.2rem] font-normal tracking-[-0.01em] transition-colors duration-700"
          style={{ color: `#${SHAPE_COLORS[activeShape].getHexString()}` }}
        >
          {SHAPE_LABELS[activeShape]}
        </p>
        <p className="mt-1.5 font-sans text-[0.7rem] font-light leading-relaxed text-white/35 transition-all duration-700">
          {SHAPE_SUBTITLE[activeShape]}
        </p>
      </div>

      <Canvas camera={{ position: [0, 0, 80], fov: 60 }}>
        <color attach="background" args={["#050510"]} />
        <ambientLight intensity={1} />
        <pointLight position={[30, 20, 40]} intensity={0.6} color="#ffffff" />
        <MorphingParticles activeShape={activeShape} />
        <GhostShard slug="patterns-in-chaos" position={[30, -8, 15]} scale={1.8} />
        <OrbitControls
          enableZoom
          enableRotate
          autoRotate
          autoRotateSpeed={0.4}
          enableDamping
          dampingFactor={0.08}
        />
      </Canvas>
    </div>
  );
}
